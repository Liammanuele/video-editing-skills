#!/usr/bin/env python3
"""timing.py PROJECT_DIR [--asr]
Reads PROJECT/vo.mp3 (+ script.txt). Writes:
  build/env.js         VO loudness per frame (lip-sync: mouthAt(t))
  build/islands.json   speech islands [start,end] split at pauses >=0.18 s
  build/subs_draft.js  window.SUBS draft: script phrases spread over islands by character count
  build/asr.txt        (--asr) Whisper text per island, to check/adjust the draft
Phrases = script lines split at 2+ spaces or '|' ; text in [brackets] is ignored (speaker notes).
"""
import sys, os, re, json, subprocess, numpy as np
P = sys.argv[1]; B = os.path.join(P, 'build'); os.makedirs(B, exist_ok=True)
vo = os.path.join(P, 'vo.mp3')
a = subprocess.run(['ffmpeg', '-v', 'error', '-i', vo, '-ac', '1', '-ar', '48000', '-f', 'f32le', '-'], capture_output=True).stdout
x = np.frombuffer(a, np.float32); n = 1600
e = np.array([np.sqrt(np.mean(x[i*n:(i+1)*n]**2)) for i in range(len(x)//n)]); e = e / (e.max() or 1)
open(os.path.join(B, 'env.js'), 'w').write('window.ENV=' + json.dumps([round(float(v), 3) for v in e]) + ';')
dur = len(x) / 48000
o = subprocess.run(['ffmpeg', '-i', vo, '-af', 'silencedetect=n=-35dB:d=0.18', '-f', 'null', '-'], capture_output=True, text=True).stderr
ss = [float(v) for v in re.findall(r'silence_start: ([\d.]+)', o)]; se = [float(v) for v in re.findall(r'silence_end: ([\d.]+)', o)]
isl = []; cur = 0.0
for s0, s1 in zip(ss, se + [dur] * (len(ss) - len(se))):
    if s0 - cur > 0.12: isl.append([round(cur, 2), round(s0, 2)])
    cur = s1
if dur - cur > 0.12: isl.append([round(cur, 2), round(dur, 2)])
json.dump(isl, open(os.path.join(B, 'islands.json'), 'w'))
print(f'VO {dur:.2f}s, {len(isl)} islands')
sp = os.path.join(P, 'script.txt')
if os.path.exists(sp):
    txt = re.sub(r'\[.*?\]', '', open(sp, encoding='utf-8').read())
    ph = [p.strip() for l in txt.splitlines() for p in re.split(r'\s+|\|', l) if p.strip()]
    tot_c = sum(len(p) for p in ph); T0 = [b - a for a, b in isl]; tot_t = sum(T0)
    groups = [[] for _ in isl]; c = 0; acc = 0; k = 0
    for i, (a_, b_) in enumerate(isl):
        acc += b_ - a_
        while k < len(ph) and (c + len(ph[k]) / 2) / tot_c <= acc / tot_t + 1e-6:
            groups[i].append(ph[k]); c += len(ph[k]); k += 1
    groups[-1] += ph[k:]
    out = []
    for (a_, b_), g in zip(isl, groups):
        if not g:
            if out: out[-1][1] = round(b_ + .1, 2)
            continue
        # split long groups (> 30 chars) into chunks by char share
        chunks, cur = [], []
        for w in g:
            if cur and len(''.join(cur + [w])) > 30: chunks.append(cur); cur = []
            cur.append(w)
        chunks.append(cur); n_ = sum(len(''.join(x)) for x in chunks); t = a_
        for ch in chunks:
            d = (b_ - a_) * len(''.join(ch)) / n_; out.append([round(t - .05, 2), round(t + d + .1, 2), ' '.join(ch)]); t += d
    for i in range(len(out) - 1): out[i][1] = max(out[i][0] + .3, min(out[i][1], out[i + 1][0]))
    out[0][0] = max(0, out[0][0])
    open(os.path.join(B, 'subs_draft.js'), 'w', encoding='utf-8').write('window.SUBS = [\n' + ',\n'.join('  ' + json.dumps(o_, ensure_ascii=False) for o_ in out) + '\n];\n')
    print(f'{len(out)} subtitle phrases -> build/subs_draft.js (check against build/asr.txt / islands)')
if '--asr' in sys.argv:
    import wave, glob, sherpa_onnx
    d = os.path.expanduser('~/asr/sherpa-onnx-whisper-turbo')
    r = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=d + '/turbo-encoder.int8.onnx', decoder=d + '/turbo-decoder.int8.onnx', tokens=d + '/turbo-tokens.txt', language='th', task='transcribe', num_threads=4)
    a16 = subprocess.run(['ffmpeg', '-v', 'error', '-i', vo, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout
    y = np.frombuffer(a16, np.float32); f = open(os.path.join(B, 'asr.txt'), 'w', encoding='utf-8')
    for a_, b_ in isl:
        s = r.create_stream(); s.accept_waveform(16000, y[int(max(0, a_ - .1) * 16000):int((b_ + .1) * 16000)]); r.decode_stream(s)
        f.write(f'{a_:6.2f}-{b_:6.2f} {s.result.text}\n')
    print('ASR -> build/asr.txt')
