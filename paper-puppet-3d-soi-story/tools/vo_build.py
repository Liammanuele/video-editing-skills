#!/usr/bin/env python3
"""python3 tools/vo_build.py   -> story/vo_final.wav + story/tl.json  (prints every phrase with its final time)

Reads project.json:
  "lines": [ { "isl": 4, "cap": "ลอง*นึกภาพ*ว่า", "gap": 0.6 }, ... ]   in story order
     isl  island id from work/islands.json (or [first, last] to join neighbouring islands into one phrase)
     cap  caption text: | splits it into chunks shown one after another (1-4 words each), *word* = the lime keyword
     gap  optional pause in seconds BEFORE this phrase (a build-up beat). Without it the natural pause is kept, max 0.25 s
  "tempo" speed-up (1.0-1.08), "lead" silence before the first word, "tail" seconds after the last word (end card)
Islands that are not listed are dropped: that is how repeated takes and misread words get cut.
tl.json = { end, lead, voEnd, caps: [[t0, t1, text]], ph: [[isl, t0, t1, text]] }   (clip seconds)
"""
import json, subprocess, re, os
import numpy as np
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
P = json.load(open('project.json')); SR = 48000; TEMPO = P.get('tempo', 1.05); LEAD = P.get('lead', .35); TAIL = P.get('tail', 3.4)
isl = json.load(open('work/islands.json'))
x = np.frombuffer(subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', P['vo'], '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
PAD = .05; fade = int(.012 * SR); res = []; T = 0; out = []; prevb = None
for n, L in enumerate(P['lines']):
    ii = L['isl']; i0, i1 = (ii, ii) if isinstance(ii, int) else ii; a, b = isl[i0][0], isl[i1][1]
    if prevb is not None:
        raw = a - prevb; g = L.get('gap', min(raw, .25) if 0 < raw < 5 else .3); g = max(g - 2 * PAD, .02)
        res.append(np.zeros(int(g * SR), np.float32)); T += g
    seg = x[int((a - PAD) * SR):int((b + PAD) * SR)].copy(); seg[:fade] *= np.linspace(0, 1, fade); seg[-fade:] *= np.linspace(1, 0, fade)
    out.append([i0, T + PAD, T + PAD + (b - a), L['cap']]); res.append(seg); T += len(seg) / SR; prevb = b
os.makedirs('story', exist_ok=True); os.makedirs('work', exist_ok=True)
np.concatenate(res).tofile('work/.t.f32')
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', 'work/.t.f32', '-af', f'atempo={TEMPO}', 'work/vo_tight.wav'], check=True)
tight = T / TEMPO; END = round(LEAD + tight + TAIL, 1)
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', 'work/vo_tight.wav', '-af', f'adelay={int(LEAD * 1000)},apad=whole_dur={END}', '-ar', '48000', '-ac', '1', 'story/vo_final.wav'], check=True)
os.remove('work/.t.f32')
vis = lambda s: len(re.sub('[ัิ-ฺ็-๎*“”…?]', '', s))
caps = []; ph = []
for i, a, b, cap in out:
    a = a / TEMPO + LEAD; b = b / TEMPO + LEAD; ch = cap.split('|'); n = [max(1, vis(c)) for c in ch]; tot = sum(n); t = a
    ph.append([i, round(a, 2), round(b, 2), cap.replace('*', '').replace('|', '')])
    for c, k in zip(ch, n): d = (b - a) * k / tot; caps.append([round(t, 3), round(t + d, 3), c]); t += d
for j, c in enumerate(caps):      # hold each caption until the next one starts (max 0.9 s past its own end)
    nx = caps[j + 1][0] if j + 1 < len(caps) else c[1] + .6
    c[1] = round(min(nx, c[1] + .9), 3)
json.dump({'end': END, 'lead': LEAD, 'voEnd': round(LEAD + tight, 2), 'caps': caps, 'ph': ph}, open('story/tl.json', 'w'), ensure_ascii=False)
for k, p in enumerate(ph): print(f'{k:3d}  isl {p[0]:3d}  {p[1]:7.2f}-{p[2]:7.2f}  {p[3]}')
print('END', END, ' phrases', len(ph), ' caption chunks', len(caps), ' (cut a shot about 0.08 s before its phrase starts)')
