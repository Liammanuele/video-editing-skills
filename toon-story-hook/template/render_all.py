# python render_all.py [workers=4] [start end]  -> engine/out/full.mp4 (GPU headless, 30 fps)
import subprocess, sys, os
HERE = os.path.dirname(os.path.abspath(__file__)); E = os.path.join(HERE, 'engine'); O = os.path.join(E, 'out'); os.makedirs(O, exist_ok=True)
N = int(sys.argv[1]) if len(sys.argv) > 1 else 4; F = round(47.0 * 30)
env = dict(os.environ, GPU='1'); ps = []
for i in range(N):
    a, b = F * i // N, F * (i + 1) // N
    ps.append(subprocess.Popen(['node', 'render.js', 'video', os.path.join(O, f'part{i}.mp4'), str(a), str(b)], cwd=E, env=env, stdout=open(os.path.join(O, f'r{i}.log'), 'w'), stderr=subprocess.STDOUT))
for p in ps: p.wait()
open(os.path.join(O, 'list.txt'), 'w').write(''.join(f"file 'part{i}.mp4'\n" for i in range(N)))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', os.path.join(O, 'list.txt'), '-c', 'copy', os.path.join(O, 'full.mp4')])
for i in range(N):
    for l in open(os.path.join(O, f'r{i}.log'), encoding='utf-8', errors='replace'):
        if 'PAGEERR' in l or 'Error' in l: print('part', i, l.strip())
print('frames', subprocess.run(['ffprobe', '-v', 'error', '-count_frames', '-select_streams', 'v', '-show_entries', 'stream=nb_read_frames', '-of', 'csv=p=0', os.path.join(O, 'full.mp4')], capture_output=True, text=True).stdout.strip(), '/', F)
