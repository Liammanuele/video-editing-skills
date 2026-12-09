"""Per-line ASR check (thai-documentary-narration). usage: python asr_check.py OUTDIR NAME [NAME...]
Reads OUTDIR/vo_NAME.mp3 + islands_NAME.json, transcribes each line with faster-whisper large-v3 (CPU int8)
and prints expected | heard | similarity; lines under 0.80 are marked !! (respell + --redo them).
Writes OUTDIR/asr_NAME.json."""
import sys, os, json, subprocess, difflib
import numpy as np
from faster_whisper import WhisperModel
out = sys.argv[1]; m = WhisperModel('large-v3', device='cpu', compute_type='int8', cpu_threads=4)
import re
D = 'ศูนย์ หนึ่ง สอง สาม สี่ ห้า หก เจ็ด แปด เก้า'.split()
def thai_num(n):  # full Thai reading of an int (< 10 million)
    if n == 0: return D[0]
    u = ['', 'สิบ', 'ร้อย', 'พัน', 'หมื่น', 'แสน', 'ล้าน']; s = str(n); o = ''
    for i, c in enumerate(s):
        d = int(c); pos = len(s) - 1 - i
        if d == 0: continue
        if pos == 1 and d == 1: o += 'สิบ'
        elif pos == 1 and d == 2: o += 'ยี่สิบ'
        elif pos == 0 and d == 1 and len(s) > 1: o += 'เอ็ด'
        else: o += D[d] + u[pos]
    return o
def variants(heard):  # ASR writes digits; try full reading and digit-by-digit reading
    a = re.sub(r'\d+', lambda m: thai_num(int(m.group())), heard.replace(',', ''))
    b = re.sub(r'\d+', lambda m: ''.join(D[int(c)] for c in m.group()), heard.replace(',', ''))
    return [a, b]
norm = lambda s: ''.join(c for c in s if c.isalnum())
for name in sys.argv[2:]:
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(out, f'vo_{name}.mp3'), '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'],
                                     capture_output=True).stdout, np.float32)
    res = []; bad = 0
    for k, (t0, t1, txt) in enumerate(json.load(open(os.path.join(out, f'islands_{name}.json'), encoding='utf-8'))):
        seg = x[int(max(0, t0 - .05) * 16000):int((t1 + .1) * 16000)]
        s, _ = m.transcribe(seg, language='th', beam_size=5, temperature=0, condition_on_previous_text=False)
        heard = ''.join(z.text for z in s).strip()
        sim = max(difflib.SequenceMatcher(None, norm(txt), norm(v)).ratio() for v in variants(heard)); bad += sim < .8
        res.append({'k': k, 'text': txt, 'heard': heard, 'sim': round(sim, 2)})
        print(f'{name} {k:2d} {"!!" if sim < .8 else "  "} {sim:.2f} | {txt} | {heard}', flush=True)
    print(f'{name}: {bad} line(s) under 0.80 of {len(res)}')
    json.dump(res, open(os.path.join(out, f'asr_{name}.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
