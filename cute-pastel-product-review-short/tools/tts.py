#!/usr/bin/env python3
"""Only when the user asks you to make the voice (needs ELEVENLABS_API_KEY in env). ElevenLabs eleven_v4 ONLY (never v3), one request per line.
usage: tts.py <project_dir>  [--voice cgSgspJ2msm6clMCkdW9] [--speed 1.1]
script.txt: one spoken line per row; rows in [brackets] are speaker tags and are NOT sent.
writes vo/L01.mp3.., vo.wav (48 kHz mono, lines trimmed to ~0.03 s, 0.12 s gaps), lines.json. Then run whisper word timestamps -> words.json
and check each line (no tag words read aloud, text matches); regenerate a single line with --only 4."""
import os, sys, json, argparse, subprocess, urllib.request, numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('dir'); ap.add_argument('--voice', default='cgSgspJ2msm6clMCkdW9')  # Jessica, bright female
ap.add_argument('--speed', type=float, default=1.1); ap.add_argument('--only', type=int, default=0); a = ap.parse_args()
key = os.environ['ELEVENLABS_API_KEY']; j = lambda n: os.path.join(a.dir, n); os.makedirs(j('vo'), exist_ok=True)
lines = [l.strip() for l in open(j('script.txt'), encoding='utf-8') if l.strip() and not l.strip().startswith('[')]
for i, txt in enumerate(lines, 1):
    if a.only and i != a.only: continue
    body = json.dumps({"text": txt, "model_id": "eleven_v4", "voice_settings": {"stability": .5, "similarity_boost": .75, "speed": a.speed}}).encode()
    rq = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{a.voice}", body, {"xi-api-key": key, "Content-Type": "application/json", "Accept": "audio/mpeg"})
    open(j(f'vo/L{i:02d}.mp3'), 'wb').write(urllib.request.urlopen(rq).read()); print('L%02d' % i, txt)
sr = 48000; out = []; meta = []; t = 0.0; gap = np.zeros(int(.12 * sr), np.float32)
for i, txt in enumerate(lines, 1):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', j(f'vo/L{i:02d}.mp3'), '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
    nz = np.where(np.abs(x) > .01)[0]; x = x[max(0, nz[0] - int(.03 * sr)):nz[-1] + int(.03 * sr)]
    if out: out.append(gap); t += len(gap) / sr
    meta.append({"id": f"L{i:02d}", "text": txt, "start": round(t, 3), "end": round(t + len(x) / sr, 3)}); out.append(x); t += len(x) / sr
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', j('vo.wav')], input=np.concatenate(out).tobytes())
json.dump({"duration": round(t, 3), "lines": meta}, open(j('lines.json'), 'w'), ensure_ascii=False, indent=1); print(f"vo.wav {t:.2f}s")
