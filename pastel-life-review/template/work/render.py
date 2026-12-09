"""Render stage/index.html frame by frame with Playwright (Chrome shaping = correct Thai).
python render.py --stills 0,2.5,8 -> work/stills/*.jpg + stills_sheet.jpg
python render.py                  -> work/out/f_%05d.jpg -> video_noaudio.mp4"""
import os, sys, json, subprocess, time, pathlib
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
STAGE = os.path.join(HERE, 'stage')
TL = json.loads(open(os.path.join(STAGE, 'timeline.js'), encoding='utf-8').read().split('=', 1)[1].rstrip().rstrip(';'))
FPS, END = TL['fps'], TL['end']
stills = None
for i, a in enumerate(sys.argv):
    if a == '--stills': stills = [float(x) for x in sys.argv[i + 1].split(',')]
rng = None
if '--range' in sys.argv:
    k = sys.argv.index('--range'); rng = [float(x) for x in sys.argv[k + 1].split(',')]

with sync_playwright() as p:
    try: b = p.chromium.launch(headless=True)
    except Exception: b = p.chromium.launch(headless=True, channel='chrome')
    pg = b.new_page(viewport={'width': 1080, 'height': 1920}, device_scale_factor=1)
    pg.goto(pathlib.Path(os.path.join(STAGE, 'index.html')).as_uri())
    pg.evaluate("""async()=>{await document.fonts.ready;
      const fams=['KB','KS','KX'];for(const f of fams){await document.fonts.load('40px '+f,'กขค');}
      const L=['black','gold','silver','rosegold'].map(c=>{const i=new Image();i.src='../assets/img/watch_'+c+'.png';return i.decode();});await Promise.all(L);}""")
    def frame(t, path, q=90):
        n = min(int(round(t * FPS)), int(END * FPS) - 1)
        pg.evaluate("async(a)=>{await window.setBase(a[0]); window.renderAt(a[1]); await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));}",
                    [f'frames/b_{n + 1:05d}.jpg', t])
        pg.screenshot(path=path, type='jpeg', quality=q)
    if stills:
        od = os.path.join(HERE, 'stills'); os.makedirs(od, exist_ok=True)
        fs = []
        for t in stills:
            fp = os.path.join(od, f's_{t:06.2f}.jpg'); frame(t, fp, 88); fs.append(fp)
        b.close()
        cols = min(6, len(fs)); rows = (len(fs) + cols - 1) // cols
        args = []
        for f in fs: args += ['-i', f]
        fl = ''.join(f'[{i}:v]scale=270:480,drawtext=text=\'{stills[i]:.2f}\':x=8:y=8:fontsize=26:fontcolor=yellow:box=1:boxcolor=black@0.6[s{i}];' for i in range(len(fs)))
        lay = '|'.join(f'{(i % cols) * 270}_{(i // cols) * 480}' for i in range(len(fs)))
        fl += ''.join(f'[s{i}]' for i in range(len(fs))) + f'xstack=inputs={len(fs)}:layout={lay}:fill=black'
        if len(fs) == 1: fl = '[0:v]scale=270:480'
        subprocess.run(['ffmpeg', '-v', 'error', '-y'] + args + ['-filter_complex', fl, os.path.join(HERE, 'stills_sheet.jpg')], check=True)
        print('sheet ok'); sys.exit()
    od = os.path.join(HERE, 'out'); os.makedirs(od, exist_ok=True)
    N = int(END * FPS); t0 = time.time()
    a, z = (0, N) if not rng else (int(rng[0] * FPS), min(N, int(rng[1] * FPS)))
    for n in range(a, z):
        frame(n / FPS, os.path.join(od, f'f_{n + 1:05d}.jpg'), 93)
        if n % 150 == 0: print(n, N, f'{time.time() - t0:.0f}s', flush=True)
    b.close()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(FPS), '-i', os.path.join(od, 'f_%05d.jpg'), '-frames:v', str(N),
                '-c:v', 'libx264', '-crf', '15', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709',
                '-color_trc', 'bt709', '-color_range', 'tv', os.path.join(HERE, 'video_noaudio.mp4')], check=True)
print('video_noaudio.mp4 done')
