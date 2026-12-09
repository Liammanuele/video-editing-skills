# Time the captions: VO + script -> WORK/vo48.wav, WORK/lines.js (LINES + TOTAL for the page), WORK/lines.json (for audio.py)
#   python3 align.py WORK voice.mp3 script.txt [--hook 3.6] [--tight] [--speed 1.0]
#   python3 align.py WORK voice.mp3 --transcribe      (no script yet: writes WORK/script-draft.txt with WHISPER_DIR)
# script.txt: 1 line = 1 caption (a sentence or a short phrase). "|" = line break inside the caption (max 2 lines),
#   *word* = the one red keyword of that caption, blank lines and lines starting with # are ignored.
# --hook  seconds of wordless cold-open before the voice starts (S(0) == HOOK in scenes.js)
# --tight cut pauses (keep 0.09 s long / 0.05 s short). Default keeps the natural pacing.
import sys, os, json, re, subprocess, wave, base64, numpy as np
args = sys.argv[1:]
def opt(name, default):
    if name in args: i = args.index(name); v = args[i + 1]; del args[i:i + 2]; return v
    return default
HOOK = float(opt('--hook', 3.6)); SPEED = float(opt('--speed', 1.0))
TIGHT = '--tight' in args; TRANS = '--transcribe' in args
args = [a for a in args if not a.startswith('--')]
WORK, VOICE = args[0], args[1]; SCRIPT = args[2] if len(args) > 2 else None
os.makedirs(WORK, exist_ok=True)
SR = 48000
orig = os.path.join(WORK, '.orig.wav')
af = ['-af', f'atempo={SPEED}'] if abs(SPEED - 1) > 1e-3 else []
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', VOICE, *af, '-ac', '1', '-ar', str(SR), orig], check=True)
w = wave.open(orig); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32); T = len(x) / SR

# loudness envelope (10 ms) -> speech / silence
hop = int(SR * 0.01); n = len(x) // hop
db = np.array([20 * np.log10(np.sqrt(np.mean(x[i * hop:(i + 1) * hop] ** 2)) + 1e-9) for i in range(n)]) - 90.3
quiet = db < -40
on = int(np.argmax(~quiet)) * 0.01; off = (n - int(np.argmax(~quiet[::-1]))) * 0.01
runs = []; s = None
for i, v in enumerate(quiet):
    if v and s is None: s = i
    if (not v or i == n - 1) and s is not None: runs.append((s * 0.01, i * 0.01)); s = None
sil = [(a, b) for a, b in runs if b - a >= 0.10 and a > on + 0.05 and b < off - 0.05]   # pauses inside the speech

def asr_model():
    M = os.environ.get('WHISPER_DIR')
    if not (M and os.path.isdir(M)): return None
    import sherpa_onnx
    # whisper tokens that hold half a Thai character are dropped by sherpa-onnx: rewrite them as hex markers, rebuild bytes after decoding
    fixed = os.path.join(WORK, '.tokens-fixed.txt')
    with open(os.path.join(M, 'turbo-tokens.txt')) as f, open(fixed, 'w') as g:
        for ln in f:
            b64, i = ln.rstrip('\n').rsplit(' ', 1); raw = base64.b64decode(b64)
            try: raw.decode('utf-8')
            except UnicodeDecodeError: b64 = base64.b64encode(('⦃' + raw.hex() + '⦄').encode()).decode()
            g.write(f'{b64} {i}\n')
    return sherpa_onnx.OfflineRecognizer.from_whisper(encoder=M + '/turbo-encoder.int8.onnx', decoder=M + '/turbo-decoder.int8.onnx',
                                                      tokens=fixed, language='th', task='transcribe', num_threads=4)
def asr(rec, a, b, sig):
    st = rec.create_stream(); st.accept_waveform(SR, sig[int(a * SR):int(b * SR)] / 32768); rec.decode_stream(st)
    out = b''
    for part in re.split('(⦃[0-9a-f]*⦄)', st.result.text):
        out += bytes.fromhex(part[1:-1]) if part.startswith('⦃') else part.encode()
    return out.decode('utf-8', 'replace').strip()

if TRANS:  # draft script from the voice: one line per pause-separated chunk
    rec = asr_model()
    if not rec: sys.exit('set WHISPER_DIR to the sherpa-onnx-whisper-turbo folder')
    cuts = [on] + [c for a, b in sil if b - a >= 0.25 for c in (a, b)] + [off]
    lines = [asr(rec, max(0, cuts[i] - 0.05), cuts[i + 1] + 0.05, x) for i in range(0, len(cuts), 2)]
    p = os.path.join(WORK, 'script-draft.txt'); open(p, 'w', encoding='utf-8').write('\n'.join(l for l in lines if l) + '\n')
    print(open(p, encoding='utf-8').read()); print('-> fix the words, add | and *key*, save as script.txt'); sys.exit()

# parse script (caption width = visible Thai characters: tone marks and upper/lower vowels take no width)
def vis(s): return sum(1 for ch in s if not ('\u0e31' == ch or '\u0e34' <= ch <= '\u0e3a' or '\u0e47' <= ch <= '\u0e4e'))
caps = []
for raw in open(SCRIPT, encoding='utf-8'):
    l = raw.strip()
    if not l or l.startswith('#'): continue
    m = re.search(r'\*([^*|]+)\*', l); key = m.group(1) if m else None
    txt = [p.strip() for p in l.replace('*', '').split('|') if p.strip()]
    if len(txt) == 1 and vis(txt[0]) > 24:
        sp = [i for i, c in enumerate(txt[0]) if c == ' ']
        sp = [i for i in sp if i >= 8 and len(txt[0]) - i >= 9]
        if sp: k = min(sp, key=lambda i: abs(i - len(txt[0]) / 2)); txt = [txt[0][:k], txt[0][k + 1:]]
        else: print('WARNING long caption, add | :', txt[0])
    caps.append(dict(text=txt, key=key))
N = len(caps)

# choose N-1 pauses as caption boundaries: segment lengths ~ character count, prefer long pauses (DP)
# not enough pauses for the captions: also allow the quietest moments between words (zero-length cut points)
if len(sil) < len(caps) - 1:
    sm = np.convolve(db, np.ones(5) / 5, 'same'); cand = []
    for i in range(3, n - 3):
        tt = i * 0.01
        if on + 0.3 < tt < off - 0.3 and sm[i] == sm[i - 3:i + 4].min() and all(abs(tt - a) > 0.3 and abs(tt - b) > 0.3 for a, b in sil): cand.append((sm[i], tt))
    cand.sort(); extra = []
    for v, tt in cand:
        if all(abs(tt - e) > 0.35 for e in extra): extra.append(tt)
        if len(extra) >= 3 * (len(caps) - 1 - len(sil)) + 6: break
    sil = sorted(sil + [(tt, tt) for tt in extra])
wch = np.array([len(''.join(c['text']).replace(' ', '')) for c in caps], float)
def spk(t): return t - sum(max(0, min(b, t) - a) for a, b in sil)
rate = (spk(off) - spk(on)) / wch.sum()
pts = [on] + [(a + b) / 2 for a, b in sil] + [off]; plen = [0] + [b - a for a, b in sil] + [0]
spts = [spk(p) for p in pts]; P = len(pts); INF = 1e18
if P - 1 < N: print(f'WARNING only {P - 1} pause-separated chunks for {N} captions: some captions will share a chunk')
dp = np.full((N + 1, P), INF); bk = np.zeros((N + 1, P), int); dp[0][0] = 0
for i in range(1, N + 1):
    for j in range(1, P):
        for k in range(j):
            if dp[i - 1][k] >= INF: continue
            exp = wch[i - 1] * rate; c = dp[i - 1][k] + ((spts[j] - spts[k] - exp) / max(exp, 0.3)) ** 2 * 10 - plen[j] * 3
            if c < dp[i][j]: dp[i][j] = c; bk[i][j] = k
if dp[N][P - 1] >= INF: sys.exit('could not place the captions: check that script.txt matches the voice')
j = P - 1; b = [j]
for i in range(N, 0, -1): j = bk[i][j]; b.append(j)
b = b[::-1]
def start(j): return on if j == 0 else sil[j - 1][1]
def end(j): return off if j == P - 1 else sil[j - 1][0]
for i, c in enumerate(caps): c['t0'] = start(b[i]); c['t1'] = end(b[i + 1])

# audio: trim leading/trailing silence (and pauses if --tight), keep a time map
if TIGHT:
    segs = []; last = max(0, on - 0.03)
    for a, c in sil:
        keep = 0.09 if c - a > 0.22 else 0.05
        if c - a > keep + 0.03: segs.append((last, a + keep / 2)); last = c - keep / 2
    segs.append((last, min(T, off + 0.25)))
else:
    segs = [(max(0, on - 0.03), min(T, off + 0.25))]
parts = []
for s0, e0 in segs:
    p = x[int(s0 * SR):int(e0 * SR)].copy(); f = int(0.004 * SR); p[:f] *= np.linspace(0, 1, f); p[-f:] *= np.linspace(1, 0, f); parts.append(p)
y = np.concatenate(parts)
def tmap(t):
    acc = 0
    for a, c in segs:
        if t < a: return acc
        if t <= c: return acc + t - a
        acc += c - a
    return acc
VL = len(y) / SR; TOTAL = round(HOOK + VL + 0.6, 2)
wo = wave.open(os.path.join(WORK, 'vo48.wav'), 'w'); wo.setnchannels(1); wo.setsampwidth(2); wo.setframerate(SR); wo.writeframes(np.clip(y, -32768, 32767).astype(np.int16).tobytes()); wo.close()
out = []
for i, c in enumerate(caps):
    out.append(dict(s=round(HOOK + tmap(c['t0']), 2), e=round(HOOK + tmap(c['t1']), 2), text=c['text'], key=c['key']))
out[0]['s'] = HOOK
for i, c in enumerate(out): c['next'] = out[i + 1]['s'] if i + 1 < N else round(TOTAL - 0.6, 2)
out = [dict(s=c['s'], e=c['e'], next=c['next'], text=c['text'], key=c['key']) for c in out]
json.dump(out, open(os.path.join(WORK, 'lines.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(os.path.join(WORK, 'lines.js'), 'w', encoding='utf-8').write('const LINES=' + json.dumps(out, ensure_ascii=False) + f';\nconst TOTAL={TOTAL};\n')
for i, c in enumerate(out): print(f"S({i:2d}) {c['s']:6.2f}-{c['e']:6.2f}  {' | '.join(c['text'])}" + (f"   [{c['key']}]" if c['key'] else ''))
print(f"voice {VL:.2f}s ({'tight' if TIGHT else 'natural'}, speed {SPEED})  hook {HOOK}s  TOTAL {TOTAL}s")

rec = asr_model()   # optional check: each caption's audio should say the caption's words
if rec:
    yv = y
    for i, c in enumerate(out):
        heard = asr(rec, max(0, c['s'] - HOOK - 0.05), c['e'] - HOOK + 0.05, yv)
        print(f'ASR {i:2d} | {heard[:34]:34s} || {"".join(c["text"])[:34]}')
# build j4882rgjbq
