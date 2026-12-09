"""Grouped ElevenLabs TTS with char timestamps -> vo.wav + phrases.json
usage: python tts.py [--model eleven_v4] [--speed 1.0] [--tempo 1.08] [--gap 0.16] [--only G3]
Each group = one request (voice flows). '|' in the text = caption break only (removed before sending).
Cache: vo/<id>_<md5>.json (audio b64 + alignment) so re-runs are free."""
import os, sys, json, argparse, hashlib, base64, subprocess, urllib.request, urllib.error, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
ap = argparse.ArgumentParser(); ap.add_argument('--model', default='eleven_v4'); ap.add_argument('--speed', type=float, default=1.0)
ap.add_argument('--tempo', type=float, default=1.08); ap.add_argument('--gap', type=float, default=0.16)
ap.add_argument('--stab', type=float, default=0.5); a = ap.parse_args()
key = os.environ.get('ELEVENLABS_API_KEY')
if not key:
    import winreg
    key = winreg.QueryValueEx(winreg.OpenKey(winreg.HKEY_CURRENT_USER, 'Environment'), 'ELEVENLABS_API_KEY')[0]
cfg = json.load(open(os.path.join(HERE, 'vo_groups.json'), encoding='utf-8'))
os.makedirs(os.path.join(HERE, 'vo'), exist_ok=True)
SR = 48000

def tts(text, model):
    body = json.dumps({"text": text, "model_id": model, "language_code": "th",
                       "voice_settings": {"stability": a.stab, "similarity_boost": .75, "speed": a.speed}}).encode()
    rq = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{cfg['voice']}/with-timestamps", body,
                                {"xi-api-key": key, "Content-Type": "application/json"})
    return json.loads(urllib.request.urlopen(rq, timeout=180).read())

out = []; phrases = []; t = 0.0; gap = np.zeros(int(a.gap * SR), np.float32)
for g in cfg['groups']:
    parts = [p.strip() for p in g['text'].split('|')]
    spoken = ' '.join(parts)
    h = hashlib.md5(json.dumps([spoken, a.model, a.speed, a.stab, cfg['voice']]).encode()).hexdigest()[:10]
    cp = os.path.join(HERE, 'vo', f"{g['id']}_{h}.json")
    if not os.path.exists(cp):
        try: r = tts(spoken, a.model)
        except urllib.error.HTTPError as e:
            print(g['id'], 'HTTP', e.code, e.read()[:300]); sys.exit(1)
        json.dump(r, open(cp, 'w', encoding='utf-8')); print(g['id'], 'tts ok')
    r = json.load(open(cp, encoding='utf-8'))
    mp3 = base64.b64decode(r['audio_base64'])
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', '-', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                                     input=mp3, capture_output=True).stdout, np.float32)
    al = r.get('normalized_alignment') or r['alignment']
    chars, cs, ce = al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']
    nz = np.where(np.abs(x) > .012)[0]; s0 = max(0, nz[0] - int(.03 * SR)); s1 = min(len(x), nz[-1] + int(.06 * SR))
    x = x[s0:s1]; off = s0 / SR
    # tighten inner pauses: silent runs > MAXP -> KEEP (time map keeps captions in sync)
    MAXP, KEEP, F = 0.26, 0.18, int(.01 * SR)
    rms = np.array([np.sqrt(np.mean(x[i:i + F] ** 2)) for i in range(0, len(x) - F, F)])
    sil = rms < 0.006; cuts = []; i = 0
    while i < len(sil):
        if sil[i]:
            j2 = i
            while j2 < len(sil) and sil[j2]: j2 += 1
            if (j2 - i) * .01 > MAXP: cuts.append((i * .01 + KEEP / 2, j2 * .01 - KEEP / 2))
            i = j2
        else: i += 1
    keep = []; last = 0.0
    for c0, c1 in cuts: keep.append(x[int(last * SR):int(c0 * SR)]); last = c1
    keep.append(x[int(last * SR):]); x = np.concatenate(keep)
    def tm(tt):
        tt = tt - off; d = 0.0
        for c0, c1 in cuts:
            if tt >= c1: d += c1 - c0
            elif tt > c0: d += tt - c0
        return tt - d
    # map phrase boundaries via char index in the spoken string
    txt = ''.join(chars); pos = 0
    if out: out.append(gap); t += a.gap
    for p in parts:
        i0 = txt.find(p, pos); i1 = i0 + len(p) - 1; pos = i1 + 1
        st = max(0.0, tm(cs[i0])); en = min(len(x) / SR, tm(ce[i1]))
        phrases.append({"g": g['id'], "text": p, "start": round(t + st, 3), "end": round(t + en, 3)})
    out.append(x); t += len(x) / SR
raw = np.concatenate(out)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-',
                '-af', f'atempo={a.tempo}', os.path.join(ROOT, 'vo.wav')], input=raw.tobytes())
for p in phrases: p['start'] = round(p['start'] / a.tempo, 3); p['end'] = round(p['end'] / a.tempo, 3)
dur = round(t / a.tempo, 3)
json.dump({"duration": dur, "model": a.model, "tempo": a.tempo, "phrases": phrases},
          open(os.path.join(HERE, 'phrases.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for i, p in enumerate(phrases): print(i, p['g'], p['start'], p['end'], p['text'])
print('dur', dur)
