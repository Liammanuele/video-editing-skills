"""Draft captions + shot boundaries from the voice-over.
python3 caps_from_vo.py <vo.mp3|wav> <out_dir> [min_silence=0.15]
-> out_dir/timing.txt   one phrase per line: start  end  dur  text
-> out_dir/caps_draft.js   const CAPS = [[start, end, 'text'], ...]  (copy into engine/story/caps.js after fixing)
Splits at pauses >= min_silence (-35 dB), transcribes each phrase alone with Whisper turbo via sherpa-onnx
(model dir $WHISPER_DIR, default ~/asr/sherpa-onnx-whisper-turbo). Without the model you still get the times (text empty).
Thai ASR misspells: ALWAYS replace the text with the user's script wording, keep the times. Then mark *keyword* (yellow) / [warning] (red pill),
merge tiny phrases, split captions longer than ~22 Thai chars or ~2.6 s at a natural break, and end each caption ~0.05 s before the next starts."""
import sys, os, re, json, subprocess, numpy as np
vo, out = sys.argv[1], sys.argv[2]; ms = float(sys.argv[3]) if len(sys.argv) > 3 else .15
os.makedirs(out, exist_ok=True); wav = os.path.join(out, 'vo16.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', vo, '-ac', '1', '-ar', '16000', wav], check=True)
log = subprocess.run(['ffmpeg', '-i', wav, '-af', f'silencedetect=n=-35dB:d={ms}', '-f', 'null', '-'], capture_output=True, text=True).stderr
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav], capture_output=True, text=True).stdout)
ss = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', log)]; se = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
segs, cur = [], 0.0
for a, b in zip(ss, se + [dur] * (len(ss) - len(se))):
    if a - cur > .12: segs.append([cur, a])
    cur = b
if dur - cur > .12: segs.append([cur, dur])
rec = None
try:
    import sherpa_onnx, soundfile as sf
    d = os.path.expanduser(os.environ.get('WHISPER_DIR', '~/asr/sherpa-onnx-whisper-turbo'))
    pre = [f for f in os.listdir(d) if f.endswith('-encoder.int8.onnx')][0].replace('-encoder.int8.onnx', '')
    rec = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=f'{d}/{pre}-encoder.int8.onnx', decoder=f'{d}/{pre}-decoder.int8.onnx', tokens=f'{d}/{pre}-tokens.txt',
                                                     language='th', task='transcribe', num_threads=os.cpu_count() or 4, tail_paddings=2000)
    audio, sr = sf.read(wav, dtype='float32')
except Exception as e: print('no ASR (', e, ') -> times only, fill the text from the script')
res = []
for a, b in segs:
    txt = ''
    if rec:
        x = np.concatenate([np.zeros(8000, 'float32'), audio[int(max(0, a - .05) * sr):int(min(dur, b + .05) * sr)], np.zeros(48000, 'float32')])
        q = rec.create_stream(); q.accept_waveform(sr, x); rec.decode_stream(q); txt = q.result.text.strip()
    res.append([round(max(0, a - .05), 2), round(b + .05, 2), txt])
with open(f'{out}/timing.txt', 'w') as f:
    for a, b, t in res: f.write(f'{a:7.2f} {b:7.2f} {b - a:5.2f}  {t}\n')
with open(f'{out}/caps_draft.js', 'w') as f:
    f.write('const CAPS = [\n' + ''.join(f"  [{a}, {b}, '{t}'],\n" for a, b, t in res) + '];\n')
json.dump(res, open(f'{out}/timing.json', 'w'), ensure_ascii=False)
print(open(f'{out}/timing.txt').read()); print(f'VO {dur:.2f} s, {len(res)} phrases -> {out}/caps_draft.js')
