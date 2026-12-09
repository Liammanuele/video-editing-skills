#!/usr/bin/env python3
"""ALWAYS run: cut dead air + speed up the VO, and remap line/word times.
usage: tight.py <project_dir> [--keep 0.07] [--tempo 1.1] [--db -38]
reads  vo.wav, lines.json ({"lines":[{id,text,start,end}]}), words.json (whisper words, optional)
writes vo_tight.wav, lines_tight.json, words_tight.json"""
import numpy as np, subprocess, re, json, os, argparse
ap = argparse.ArgumentParser(); ap.add_argument('dir'); ap.add_argument('--keep', type=float, default=.07)
ap.add_argument('--tempo', type=float, default=1.1); ap.add_argument('--db', type=float, default=-38); a = ap.parse_args()
j = lambda n: os.path.join(a.dir, n); sr = 48000; src = j('vo.wav')
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
log = subprocess.run(['ffmpeg', '-nostats', '-i', src, '-af', f'silencedetect=n={a.db}dB:d=0.12', '-f', 'null', '-'], capture_output=True, text=True).stderr
ss = [float(v) for v in re.findall(r'silence_start: ([\d.]+)', log)]; se = [float(v) for v in re.findall(r'silence_end: ([\d.]+)', log)]
se += [len(x) / sr] * (len(ss) - len(se)); segs = []; t = 0.0
for s, e in zip(ss, se):
    if s < .05: t = max(0, e - .03); continue
    segs.append((t, s + a.keep / 2)); t = e - a.keep / 2
segs.append((t, len(x) / sr)); segs = [(p, q) for p, q in segs if q > p]
acc = 0; M = []
for p, q in segs: M.append((p, q, acc)); acc += q - p
def mp(t):
    for p, q, o in M:
        if t < p: return o / a.tempo
        if t <= q: return (o + t - p) / a.tempo
    return acc / a.tempo
f = int(.006 * sr); parts = []
for p, q in segs:
    c = x[int(p * sr):int(q * sr)].copy()
    if len(c) > 2 * f: c[:f] *= np.linspace(0, 1, f); c[-f:] *= np.linspace(1, 0, f)
    parts.append(c)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-af', f'atempo={a.tempo}', '-ar', str(sr), j('vo_tight.wav')], input=np.concatenate(parts).tobytes())
L = json.load(open(j('lines.json')))
for l in L['lines']: l['start'] = round(mp(l['start']), 3); l['end'] = round(mp(l['end']), 3)
L['duration'] = round(acc / a.tempo, 3); json.dump(L, open(j('lines_tight.json'), 'w'), ensure_ascii=False, indent=1)
if os.path.exists(j('words.json')):
    w = json.load(open(j('words.json'))); w = w.get('words', w) if isinstance(w, dict) else w
    json.dump([{'word': q['word'], 'start': round(mp(q['start']), 3)} for q in w], open(j('words_tight.json'), 'w'), ensure_ascii=False)
print(f"{len(x)/sr:.2f}s -> {L['duration']:.2f}s, {len(segs)} pieces")
