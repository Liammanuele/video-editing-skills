"""Pastel Life Review — step 1: timeline + base footage track.
python build.py            -> stage/timeline.js + base.mp4 (footage shots, black under showcase scenes) + frames/
Shot cut points come from phrases.json (VO phrase starts). Showcase scenes ("scene": name) are drawn by stage/index.html.
"""
import json, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
P = json.load(open(os.path.join(HERE, 'phrases.json'), encoding='utf-8'))['phrases']
S = lambda i: P[i]['start']; E = lambda i: P[i]['end']
TAIL = 0.85
END = round(E(len(P) - 1) + TAIL, 3)
FPS = 30
AI = os.path.join(ROOT, 'ai'); S3 = r'E:\VideoStudio\01_Affiliate\goojodoq_fb058\styles\s3_ugc\ai'
SRC = {'bag': os.path.join(AI, 'v_bag.mp4'), 'walk': os.path.join(AI, 'v_walk.mp4'),
       'wrist': os.path.join(S3, 'U_wrist.mp4'), 'cafe': os.path.join(S3, 'U_cafe.mp4'),
       'sleep': os.path.join(AI, 'v_sleep.mp4'), 'bagstill': os.path.join(HERE, 'bag_still.mp4')}
have = lambda k: os.path.exists(SRC[k])

# (start, kind, args) — each shot runs until the next start
shots = [
    (0.0,          'clip', dict(src='bag', a=0.3, b=4.3, fx='hook') if have('bag') else dict(src='bagstill', a=0.0, b=3.6, fx='hook')),
    (S(2) - 0.06,  'clip', dict(src='walk', a=4.3, b=6.2)),
    (S(3) - 0.04,  'clip', dict(src='wrist', a=0.0, b=1.9)),
    (S(4) - 0.12,  'scene', dict(name='reveal')),
    (S(5) - 0.04,  'clip', dict(src='cafe', a=0.0, b=2.2, fx='shake')),
    (S(6) - 0.04,  'clip', dict(src='cafe', a=2.4, b=4.6)),
    (S(7) - 0.04,  'scene', dict(name='chat')),
    (S(8) - 0.04,  'scene', dict(name='screen')),
    (S(9) - 0.04,  'clip', dict(src='walk', a=0.0, b=3.0)),
    (S(10) - 0.04, 'scene', dict(name='sport')),
    (S(11) - 0.04, 'clip', dict(src='sleep', a=0.5, b=3.0)) if have('sleep') else (S(11) - 0.04, 'scene', dict(name='sleep')),
    (S(12) - 0.04, 'scene', dict(name='faces')),
    (S(13) - 0.04, 'scene', dict(name='battery')),
    (S(14) - 0.04, 'scene', dict(name='charge')),
    (S(15) - 0.04, 'scene', dict(name='colors')),
    (S(16) - 0.04, 'clip', dict(src='cafe', a=4.6, b=6.0)),
    (S(17) - 0.04, 'clip', dict(src='cafe', a=6.0, b=7.6, fx='punch')),
    (S(18) - 0.04, 'clip', dict(src='walk', a=6.4, b=9.0)),
    (S(19) - 0.04, 'scene', dict(name='cta')),
]
shots = [(round(max(0, t) * FPS) / FPS, k, a) for t, k, a in shots]   # snap cuts to the frame grid
tl = []
for i, (t, k, a) in enumerate(shots):
    t1 = shots[i + 1][0] if i + 1 < len(shots) else END
    tl.append(dict(t0=t, t1=t1, kind=k, **a))

if __name__ == '__main__':
    os.makedirs(os.path.join(HERE, 'stage'), exist_ok=True)
    with open(os.path.join(HERE, 'stage', 'timeline.js'), 'w', encoding='utf-8') as f:
        f.write('window.TL = ' + json.dumps({'end': END, 'fps': FPS, 'shots': tl, 'phrases': P}, ensure_ascii=False) + ';\n')
    for s in tl: print(f"{s['t0']:6.2f}-{s['t1']:6.2f} {s['kind']:5s} {s.get('src', s.get('name'))}")
    print('END', END)
    if '--no-base' in sys.argv: sys.exit()
    # base footage: every clip scaled to 1080x1920, speed fitted to its slot; scenes = black
    inputs, fl, n = [], [], 0
    grade = 'eq=saturation=1.06:brightness=0.015:gamma=1.02,colorbalance=rh=0.025:bh=0.02'
    for s in tl:
        nf = round(s['t1'] * FPS) - round(s['t0'] * FPS)   # frame-exact slots (no concat drift)
        d = nf / FPS
        if s['kind'] == 'clip':
            inputs += ['-i', SRC[s['src']]]
            span = s['b'] - s['a']
            fl.append(f"[{n}:v]trim={s['a']}:{s['b']},setpts=(PTS-STARTPTS)*{d / span:.5f},"
                      f"scale=1080:1920:flags=lanczos:force_original_aspect_ratio=increase,crop=1080:1920,"
                      f"{grade},fps={FPS},tpad=stop_mode=clone:stop=10,trim=end_frame={nf},setpts=N/{FPS}/TB,setsar=1,format=yuv420p[v{len(fl)}]")
            n += 1
        else:
            fl.append(f"color=c=black:s=1080x1920:r={FPS},trim=end_frame={nf},setpts=N/{FPS}/TB,format=yuv420p,setsar=1[v{len(fl)}]")
    fl.append(''.join(f'[v{i}]' for i in range(len(tl))) + f'concat=n={len(tl)}:v=1:a=0[out]')
    cmd = ['ffmpeg', '-v', 'error', '-y'] + inputs + ['-filter_complex', ';'.join(fl), '-map', '[out]',
           '-c:v', 'libx264', '-crf', '14', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-t', str(END), os.path.join(HERE, 'base.mp4')]
    subprocess.run(cmd, check=True)
    fr = os.path.join(HERE, 'stage', 'frames'); os.makedirs(fr, exist_ok=True)
    for f in os.listdir(fr): os.remove(os.path.join(fr, f))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(HERE, 'base.mp4'), '-q:v', '2',
                    os.path.join(fr, 'b_%05d.jpg')], check=True)
    print('frames', len(os.listdir(fr)))
