# python finish.py -> toon_story.mp4 (1080x1920 H.264 SDR bt709, AAC 48k, -14 LUFS two-pass, TP -1.5) + toon_story_preview_720.mp4
import subprocess, json, os, re
H = os.path.dirname(os.path.abspath(__file__)); V = os.path.join(H, 'engine', 'out', 'full.mp4'); A = os.path.join(H, 'mix', 'mix-raw.wav')
OUT = os.path.join(H, 'toon_story.mp4'); PRE = os.path.join(H, 'toon_story_preview_720.mp4')
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', A, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
j = json.loads(r[r.rindex('{'):r.rindex('}') + 1])
ln = f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true"
col = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-bsf:v', 'h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1:video_full_range_flag=0']
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', V, '-i', A, '-map', '0:v', '-map', '1:a', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-tune', 'animation', '-profile:v', 'high', '-r', '30', *col,
                '-af', ln + ',aresample=48000', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', OUT], check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', OUT, '-vf', 'scale=720:1280', '-c:v', 'libx264', '-crf', '24', '-preset', 'medium', *col, '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', PRE], check=True)
m = subprocess.run(['ffmpeg', '-hide_banner', '-i', OUT, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
s = m[m.rindex('Summary'):]; print('LUFS', re.search(r'I:\s+(-?[\d.]+) LUFS', s).group(1), 'LRA', re.search(r'LRA:\s+(-?[\d.]+)', s).group(1), 'TruePeak', re.search(r'Peak:\s+(-?[\d.]+)', s).group(1))
print(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_name,width,height,r_frame_rate,pix_fmt,color_space,color_transfer,color_primaries,sample_rate:format=duration,size', '-of', 'compact', OUT], capture_output=True, text=True).stdout)
