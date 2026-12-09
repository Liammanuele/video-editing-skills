# Two-pass EBU R128 loudness normalisation to -14 LUFS / -1.5 dBTP, AAC 192k: python3 loudnorm.py in.wav out.m4a
import sys, json, subprocess
src, dst = sys.argv[1], sys.argv[2]; I, TP, LRA = -14, -1.5, 11
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', src, '-af', f'loudnorm=I={I}:TP={TP}:LRA={LRA}:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
m = json.loads(r[r.rindex('{'):r.rindex('}') + 1])
af = (f"loudnorm=I={I}:TP={TP}:LRA={LRA}:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
      f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-af', af, '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', dst], check=True)
print(dst, 'measured', m['input_i'], 'LUFS ->', I)
