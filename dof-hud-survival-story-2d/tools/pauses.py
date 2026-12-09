import json, numpy as np, soundfile as sf
a, sr = sf.read('vo-tight.wav'); isl = json.load(open('islands.json'))
import sys
P = {int(k): v for k, v in json.load(open(sys.argv[1])).items()} if len(sys.argv) > 1 else {}
out = []; prev = 0; shift = 0; new = []
for i, (s, e) in enumerate(isl):
    new.append([round(s + shift, 3), round(e + shift, 3)])
    if i in P and i + 1 < len(isl):
        cut = (e + isl[i + 1][0]) / 2; ci = int(cut * sr); out.append(a[prev:ci]); out.append(np.zeros(int(P[i] * sr))); prev = ci; shift += P[i]
out.append(a[prev:]); y = np.concatenate(out); sf.write('vo-final.wav', y, sr)
json.dump(new, open('islands-final.json', 'w')); print(round(len(y) / sr, 2))
for i, x in enumerate(new): print(i, x)
