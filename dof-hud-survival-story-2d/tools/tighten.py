import subprocess, re, json, numpy as np, soundfile as sf
subprocess.run('ffmpeg -v error -y -i vo-raw.mp3 -ac 1 -ar 44100 vo-raw.wav', shell=True)
a, sr = sf.read('vo-raw.wav')
log = subprocess.run('ffmpeg -hide_banner -i vo-raw.wav -af silencedetect=n=-38dB:d=0.12 -f null -', shell=True, capture_output=True, text=True).stderr
st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', log)]; en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
dur = len(a) / sr; sil = list(zip(st, en + [dur]))
isl = []; p = 0.0
for s, e in sil:
    if s > p + .02: isl.append([p, s])
    p = e
if p < dur - .05: isl.append([p, dur])
out = []; t = 0; newisl = []; PAD = .04
for i, (s, e) in enumerate(isl):
    s0 = max(0, s - PAD); e0 = min(dur, e + PAD)
    seg = a[int(s0 * sr):int(e0 * sr)].copy(); n = int(.012 * sr); seg[:n] *= np.linspace(0, 1, n); seg[-n:] *= np.linspace(1, 0, n)
    newisl.append([t + (s - s0), t + (s - s0) + (e - s)]); out.append(seg); t += len(seg) / sr
    if i < len(isl) - 1:
        g = isl[i + 1][0] - e; ng = .06 if g < .3 else (.12 if g < .5 else .2)
        out.append(np.zeros(int(ng * sr))); t += ng
y = np.concatenate(out); sf.write('vo-gap.wav', y, sr)
SP = 1.1
subprocess.run(f'ffmpeg -v error -y -i vo-gap.wav -af atempo={SP} -ar 44100 vo-tight.wav', shell=True)
newisl = [[round(s / SP, 3), round(e / SP, 3)] for s, e in newisl]
json.dump(newisl, open('islands.json', 'w'))
print(len(isl), 'islands; tight dur', round(t / SP, 2))
for i, (s, e) in enumerate(newisl): print(i, s, e)
