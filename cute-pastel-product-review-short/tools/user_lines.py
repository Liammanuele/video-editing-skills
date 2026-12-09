#!/usr/bin/env python3
"""The user's own ElevenLabs voice-over -> PROJ/vo.wav + lines.json + words.json, the same files tts.py (+ whisper) makes.

usage: python3 tools/user_lines.py PROJ AUDIO [AUDIO ...] [--cuts "a,b,..."]

Usually ONE file with the whole voice-over, any name (several files are joined in natural name order). Never ask the user to
rename or split anything, and never ask for a key. The words must match script.txt (fix script.txt first if they changed the wording).
Lines are cut at the real pauses (guided by local Whisper), word times come from Whisper per line (tools/user_vo.py).
Then as usual: python3 tools/tight.py PROJ
"""
import json, os, shutil, subprocess, sys, tempfile
import numpy as np

SR = 48000
if len(sys.argv) < 3: sys.exit(__doc__)
P = os.path.abspath(sys.argv[1]); here = os.path.dirname(os.path.abspath(__file__))
tmp = tempfile.mkdtemp(prefix='user_lines_')
subprocess.run([sys.executable, os.path.join(here, 'user_vo.py'), tmp, os.path.join(P, 'script.txt')] + sys.argv[2:], check=True)
ids = sorted(f[:-5] for f in os.listdir(tmp) if f.endswith('.json'))
gap = np.zeros(int(.12 * SR), np.float32); out, meta, words, t = [], [], [], 0.0
for k, lid in enumerate(ids):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(tmp, lid + '.mp3'), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                                     capture_output=True, check=True).stdout, np.float32)
    if out: out.append(gap); t += len(gap) / SR
    d = json.load(open(os.path.join(tmp, lid + '.json'), encoding='utf-8')); al = d['alignment']
    meta.append({'id': f'L{k + 1:02d}', 'text': d['text'], 'start': round(t, 3), 'end': round(t + len(x) / SR, 3)})
    # words = short pieces (<= 4 base letters, never across a space) timed from the character times, like Whisper's Thai pieces
    cur, cs, ce, nb = '', None, None, 0
    def flush():
        if cur: words.append({'word': cur, 'start': round(t + cs, 3), 'end': round(t + ce, 3)})
    for c, a, b in zip(al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']):
        if c in ' \n':
            flush(); cur, cs, nb = '', None, 0; continue
        base = not ('\u0e31' <= c <= '\u0e3a' or '\u0e47' <= c <= '\u0e4e')   # vowel / tone marks stay with their letter
        if base and nb >= 4 and c not in 'ะาำๆ':
            flush(); cur, cs, nb = '', None, 0
        if cs is None: cs = a
        cur += c; ce = b; nb += base
    flush()
    out.append(x); t += len(x) / SR
for f in ('vo.wav', 'lines.json', 'words.json'):   # replace old files even if read-only
    q = os.path.join(P, f)
    if os.path.exists(q): os.remove(q)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', os.path.join(P, 'vo.wav')],
               input=np.concatenate(out).tobytes(), check=True)
json.dump({'duration': round(t, 3), 'lines': meta}, open(os.path.join(P, 'lines.json'), 'w'), ensure_ascii=False, indent=1)
json.dump({'text': ' '.join(m['text'] for m in meta), 'words': words}, open(os.path.join(P, 'words.json'), 'w'), ensure_ascii=False)
shutil.rmtree(tmp, ignore_errors=True)
print(f'vo.wav {t:.2f}s, {len(meta)} lines, {len(words)} words. Next: python3 tools/tight.py {P}')
