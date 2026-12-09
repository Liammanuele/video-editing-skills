#!/usr/bin/env python3
"""python3 tools/islands.py [--no-asr]   -> work/islands.json  + a printed list:  id  start-end  text

Splits the voice-over (project.json "vo") into spoken islands at every silence, and transcribes each island
(Thai Whisper via sherpa-onnx or faster-whisper, whichever is installed) so repeated takes are easy to spot.
ElevenLabs often repeats a sentence: keep the LAST complete take, leave the earlier ids out of project.json "lines".
"""
import subprocess, re, json, sys, os
import numpy as np
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
P = json.load(open('project.json')); f = P['vo']; sil = P.get('silence', {}); th = sil.get('db', -38); dd = sil.get('min', .22)
log = subprocess.run(['ffmpeg', '-nostdin', '-hide_banner', '-i', f, '-af', f'silencedetect=n={th}dB:d={dd}', '-f', 'null', '-'], capture_output=True, text=True).stderr
st = [float(v) for v in re.findall(r'silence_start: ([\d.]+)', log)]; en = [float(v) for v in re.findall(r'silence_end: ([\d.]+)', log)]
x = np.frombuffer(subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', f, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32); D = len(x) / 16000
isl = []; c = 0
for s, e in zip(st, en):
    if s > c: isl.append((c, s))
    c = e
if c < D - .05: isl.append((c, D))
isl = [i for i in isl if i[1] - i[0] > .25]
asr = None
if '--no-asr' not in sys.argv:
    try:
        import sherpa_onnx
        d = os.path.expanduser(os.environ.get('ASR_DIR', '~/asr/sherpa-onnx-whisper-turbo'))
        r = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=d + '/turbo-encoder.int8.onnx', decoder=d + '/turbo-decoder.int8.onnx', tokens=d + '/turbo-tokens.txt', language='th', task='transcribe', num_threads=4)
        def asr(seg): s = r.create_stream(); s.accept_waveform(16000, seg); r.decode_stream(s); return s.result.text.strip()
    except Exception as e1:
        try:
            from faster_whisper import WhisperModel
            m = WhisperModel(os.environ.get('WHISPER', 'large-v3-turbo'), device='cpu', compute_type='int8', cpu_threads=4)
            def asr(seg): return ''.join(s.text for s in m.transcribe(seg, language='th', vad_filter=False, condition_on_previous_text=False, temperature=0)[0]).strip()
        except Exception as e2:
            print('(no ASR installed: listing islands without text; see SETUP.md)', file=sys.stderr)
out = []
for a0, b0 in isl:
    t = asr(x[int(max(0, a0 - .05) * 16000):int((b0 + .05) * 16000)]) if asr else ''
    out.append([round(a0, 2), round(b0, 2), t]); print(f'{len(out) - 1:3d} {a0:7.2f}-{b0:7.2f}  {t}', flush=True)
os.makedirs('work', exist_ok=True); json.dump(out, open('work/islands.json', 'w'), ensure_ascii=False)
print(f'{len(out)} islands -> work/islands.json   (VO {D:.1f} s)')
