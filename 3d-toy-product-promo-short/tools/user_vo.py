#!/usr/bin/env python3
"""Turn the user's own ElevenLabs audio into per-line files: OUTDIR/L01.mp3 + L01.json (character timing), like tts.py makes.

usage: python3 tools/user_vo.py OUTDIR TEXTFILE AUDIO [AUDIO ...] [--cuts "a,b,..."]

TEXTFILE = the script lines in order: either "L01 text" rows (lines.txt) or script.txt (blank lines and lines starting
with "[" are skipped, inline [tags] are removed). The words must match what was recorded: if the user changed the
wording in ElevenLabs, fix the text file first.
AUDIO = what the user sent: usually ONE file with the whole voice-over. Several files (any names) are joined in natural
name order (1, 2, ... 10) first. Never ask the user to rename or split files.

Timing (best available is used):
1. ElevenLabs forced alignment of the whole file (if an API key is set and allowed),
2. local Whisper word times matched to the script (`pip install openai-whisper`; model WHISPER_MODEL, default "small"),
3. pauses only: cuts at the pauses that best fit each line's text length; character times are spread over the voiced parts.
Prints every line with its time span. Check them; if a cut is wrong, re-run with --cuts (seconds in the joined audio).
"""
import difflib, json, os, re, subprocess, sys, tempfile
import numpy as np

SR = 16000


def natural(s): return [int(t) if t.isdigit() else t.lower() for t in re.split(r'(\d+)', os.path.basename(s))]


def load(f):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768


def write(x, f):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-',
                    '-c:a', 'libmp3lame', '-b:a', '192k', f], input=x.astype(np.float32).tobytes(), check=True)


def read_lines(p):
    out = []
    for row in open(p, encoding='utf-8'):
        row = row.strip()
        if not row or row.startswith('#') or row.startswith('['): continue
        m = re.match(r'^L\d+\s+(.*)$', row)
        t = m.group(1) if m else row
        t = re.sub(r'\s+', ' ', re.sub(r'\[[^\]]*\]', '', t)).strip().strip('"“”')
        if t: out.append(t)
    return out


def envelope(x):
    hop = int(0.02 * SR); n = len(x) // hop
    if not n: return np.zeros(0), 1.0
    e = np.sqrt(np.mean(x[:n * hop].reshape(n, hop) ** 2, 1))
    return e, max(np.percentile(e, 95) * 0.04, 10 ** (-50 / 20))


def api_key():
    k = os.environ.get('ELEVENLABS_API_KEY', '')
    for cmd in (['zsh', '-lc', 'echo -n $ELEVENLABS_API_KEY'], ['security', 'find-generic-password', '-s', 'elevenlabs', '-w']):
        if k: break
        try: k = subprocess.run(cmd, capture_output=True, text=True, timeout=10).stdout.strip()
        except Exception: k = ''
    return k


# ---- whole-file character times: list of (char, start, end) for ' '.join(lines), or None ----
def eleven_chars(mp3, text):
    k = '' if os.environ.get('NO_ALIGN') else api_key()
    if not k: return None
    r = subprocess.run(['curl', '-s', '-X', 'POST', 'https://api.elevenlabs.io/v1/forced-alignment', '-H', f'xi-api-key: {k}',
                        '-F', f'file=@{mp3}', '--form-string', f'text={text}'], capture_output=True, text=True)
    try: d = json.loads(r.stdout)
    except Exception: d = {}
    if 'characters' not in d: print('ElevenLabs alignment unavailable:', str(d)[:120]); return None
    ch = [(c['text'], c['start'], c['end']) for c in d['characters']]
    if ''.join(c for c, _, _ in ch) != text: print('ElevenLabs alignment text differs, not used'); return None
    return ch


def whisper_chars(mp3, text, total):
    if os.environ.get('NO_WHISPER'): return None
    try: import whisper
    except Exception: print('local Whisper not installed (pip install openai-whisper), cutting at pauses'); return None
    m = whisper.load_model(os.environ.get('WHISPER_MODEL', 'small'))
    r = m.transcribe(mp3, language=os.environ.get('VO_LANG', 'th'), word_timestamps=True)
    rc = []
    for seg in r['segments']:
        for wd in seg.get('words', []):
            t = re.sub(r'\s+', '', wd['word']); n = max(1, len(t))
            for i, c in enumerate(t): rc.append((c, wd['start'] + (wd['end'] - wd['start']) * i / n, wd['start'] + (wd['end'] - wd['start']) * (i + 1) / n))
    sc = [c for c in text if c != ' ']; rt = ''.join(c for c, _, _ in rc)
    st = [None] * len(sc); en = [None] * len(sc)
    for a, b, n in difflib.SequenceMatcher(None, ''.join(sc), rt, autojunk=False).get_matching_blocks():
        for j in range(n): st[a + j] = rc[b + j][1]; en[a + j] = rc[b + j][2]
    known = [i for i in range(len(sc)) if st[i] is not None]
    print(f'Whisper matched {len(known)}/{len(sc)} script characters')
    if len(known) < 0.35 * len(sc): print('too few matches, cutting at pauses instead'); return None
    for i in range(len(sc)):
        if st[i] is None:
            lo = max([j for j in known if j < i], default=None); hi = min([j for j in known if j > i], default=None)
            a = en[lo] if lo is not None else 0.0; b = st[hi] if hi is not None else total
            i0 = lo if lo is not None else -1; i1 = hi if hi is not None else len(sc)
            st[i] = a + (b - a) * (i - i0 - 1) / max(1, i1 - i0 - 1); en[i] = a + (b - a) * min(1, (i - i0) / max(1, i1 - i0 - 1))
    out = []; j = 0
    for c in text:
        if c == ' ': t = en[j - 1] if j else 0.0; out.append((c, t, t))
        else: out.append((c, st[j], en[j])); j += 1
    return out


def snap(t, e, thr, reach=0.8):
    """move a cut into the best real pause (>= 0.1 s) near t: long pauses win, distance costs"""
    i0 = max(0, int((t - reach) / 0.02)); i1 = min(len(e), int((t + reach) / 0.02)); best = None; j = i0
    while j < i1:
        if e[j] < thr:
            a = j
            while a > 0 and e[a - 1] < thr: a -= 1
            b = j
            while b < len(e) - 1 and e[b + 1] < thr: b += 1
            ln = (b - a + 1) * 0.02; mid = (a + b) / 2 * 0.02
            if ln >= 0.1:
                sc = ln - 0.6 * abs(mid - t)
                if best is None or sc > best[0]: best = (sc, mid)
            j = b + 1
        else: j += 1
    return best[1] if best else t


def pause_cuts(e, thr, L):
    n = len(e); q = e < thr; N = len(L); gaps = []; i = 0
    while i < n:
        if q[i]:
            j = i
            while j < n and q[j]: j += 1
            if (j - i) * 0.02 >= 0.12 and i > 0 and j < n: gaps.append(((i + j) / 2 * 0.02, (j - i) * 0.02))
            i = j
        else: i += 1
    if len(gaps) < N - 1: sys.exit(f'found only {len(gaps)} pauses for {N} lines: set the cut points with --cuts')
    sp = np.where(~q)[0]; t0, t1 = sp[0] * 0.02, (sp[-1] + 1) * 0.02
    w = np.array([max(len(re.sub(r'[\s!?.,…"\'“”]', '', t)), 1) for t in L], float)
    bounds = np.concatenate([[0], np.cumsum(w) / w.sum()]) * (t1 - t0) + t0
    G = len(gaps); pos = np.array([g[0] for g in gaps]); ln = np.array([g[1] for g in gaps]); avg = (t1 - t0) / N
    c = lambda k, g: ((pos[g] - bounds[k]) / avg) ** 2 * 1.5 - ln[g] / ln.max()
    INF = 1e18; cost = np.full((N, G), INF); back = np.zeros((N, G), int)
    for g in range(G): cost[1, g] = c(1, g)
    for k in range(2, N):
        best = INF; bi = -1
        for g in range(G):
            if g > 0 and cost[k - 1, g - 1] < best: best = cost[k - 1, g - 1]; bi = g - 1
            if bi >= 0: cost[k, g] = best + c(k, g); back[k, g] = bi
    g = int(np.argmin(cost[N - 1])); sel = [g]
    for k in range(N - 1, 1, -1): g = back[k, g]; sel.append(g)
    return sorted(pos[sel])


def spread(y, text):
    e, thr = envelope(y); frames = np.where(e >= thr)[0]; chars = list(text)
    if not len(frames): frames = np.arange(max(1, len(y) // 320))
    w = np.array([0.35 if c == ' ' else (0.0 if c in '!?.,…' else 1.0) for c in chars])
    pos = np.concatenate([[0], np.cumsum(w)]) / max(w.sum(), 1e-6) * (len(frames) - 1)
    t = [float(frames[int(round(p))] * 0.02) for p in pos]
    return {'characters': chars, 'character_start_times_seconds': t[:-1], 'character_end_times_seconds': t[1:]}


def main():
    a = sys.argv[1:]; cuts = None
    if '--cuts' in a:
        i = a.index('--cuts'); cuts = [float(v) for v in a[i + 1].split(',') if v.strip()]; del a[i:i + 2]
    if len(a) < 3: sys.exit(__doc__)
    out, textf, files = a[0], a[1], sorted(a[2:], key=natural)
    L = read_lines(textf); N = len(L); os.makedirs(out, exist_ok=True)
    if len(files) > 1: print('joining in this order:', ', '.join(os.path.basename(f) for f in files))
    gap = np.zeros(int(0.5 * SR), np.float32)
    x = np.concatenate(sum([[load(f), gap] for f in files], [])[:-1]) if len(files) > 1 else load(files[0])
    total = len(x) / SR; e, thr = envelope(x)
    text = ' '.join(L); chars = None; how = 'pauses only (character times estimated)'
    if cuts is None:
        with tempfile.TemporaryDirectory() as td:
            mp3 = os.path.join(td, 'all.mp3'); write(x, mp3)
            chars = eleven_chars(mp3, text); how = 'ElevenLabs forced alignment'
            if chars is None: chars = whisper_chars(mp3, text, total); how = 'local Whisper matched to the script'
        if chars is None: how = 'pauses only (character times estimated)'
    if cuts is None and chars:
        cuts = []; off = 0
        for t in L[:-1]:
            a_end = chars[off + len(t) - 1][2]; off += len(t) + 1; b_start = chars[off][1]
            cuts.append(snap((a_end + b_start) / 2, e, thr))
    elif cuts is None:
        cuts = pause_cuts(e, thr, L)
    if len(cuts) != N - 1: sys.exit(f'need {N - 1} cut points, got {len(cuts)}')
    edges = [0.0] + list(cuts) + [total]; off = 0
    for k, t in enumerate(L):
        a0, b0 = int(edges[k] * SR), int(edges[k + 1] * SR); y = x[a0:b0]
        ee, th = envelope(y); on = np.where(ee >= th)[0]; s = 0
        if len(on): s = max(0, on[0] * 320 - int(0.05 * SR)); y = y[s:min(len(y), (on[-1] + 1) * 320 + int(0.1 * SR))]
        lid = f'L{k + 1:02d}'; write(y, os.path.join(out, lid + '.mp3'))
        if chars:
            sh = edges[k] + s / SR; seg = chars[off:off + len(t)]
            al = {'characters': [c for c, _, _ in seg],
                  'character_start_times_seconds': [round(min(max(st - sh, 0), len(y) / SR), 3) for _, st, _ in seg],
                  'character_end_times_seconds': [round(min(max(en - sh, 0), len(y) / SR), 3) for _, _, en in seg]}
        else: al = spread(y, t)
        off += len(t) + 1
        json.dump({'alignment': al, 'text': t, 'source': 'user audio'}, open(os.path.join(out, lid + '.json'), 'w', encoding='utf-8'), ensure_ascii=False)
        print(f'{lid} {edges[k]:6.2f}-{edges[k + 1]:6.2f}s  {t[:60]}')
    print('cuts:', ','.join(f'{v:.2f}' for v in cuts))
    print('timing:', how)


if __name__ == '__main__':
    main()
