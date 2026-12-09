"""Cut dead air (every pause -> GAP s) then speed up.
usage: python3 tighten.py in.mp3 out.wav [GAP=0.08] [SPEED=1.12]   -> out.wav + out-chunks.json (speech chunk times in the output)"""
import subprocess, sys, re, numpy as np
src, out = sys.argv[1:3]; SR = 44100; PAD = .03
GAP = float(sys.argv[3]) if len(sys.argv) > 3 else .08; SPEED = float(sys.argv[4]) if len(sys.argv) > 4 else 1.12
x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout, np.float32)
log = subprocess.run(["ffmpeg", "-i", src, "-af", "silencedetect=n=-40dB:d=0.1", "-f", "null", "-"], capture_output=True, text=True).stderr
st = [float(v) for v in re.findall(r"silence_start: ([\d.]+)", log)]; en = [float(v) for v in re.findall(r"silence_end: ([\d.]+)", log)]
dur = len(x) / SR; speech = []; t = 0.0
for a, b in zip(st, en):
    if a > t: speech.append((max(0, t - PAD), min(dur, a + PAD)))
    t = b
if t < dur: speech.append((max(0, t - PAD), dur))
fade = int(.008 * SR); parts = []
for a, b in speech:
    s = x[int(a * SR):int(b * SR)].copy(); s[:fade] *= np.linspace(0, 1, fade); s[-fade:] *= np.linspace(1, 0, fade)
    parts += [s, np.zeros(int(GAP * SR), np.float32)]
y = np.concatenate(parts[:-1])
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", f"atempo={SPEED}", out], input=y.tobytes(), check=True)
import json
tt=0.0;ch=[]
for k,(a,b) in enumerate(speech):
    gap_after=(speech[k+1][0]-b) if k+1<len(speech) else 0
    ch.append(dict(s=round(tt/SPEED,3),e=round((tt+b-a)/SPEED,3),gap=round(gap_after,3))); tt+=b-a+GAP
json.dump(ch,open(out.rsplit(".",1)[0]+"-chunks.json","w"),indent=0)
print(len(speech), "chunks", round(dur, 2), "->", round(len(y) / SR / SPEED, 2))
