#!/usr/bin/env python3
"""audio.py PROJECT_DIR  -> build/sfx.wav, build/amb.wav, build/mus.wav (48 kHz mono, synthesized, no samples needed)
Reads PROJECT/sound.json:
{ "dur": 64.5,
  "fluor": [[a,b],...],             # fluorescent-tube hum ranges (corridor shots)
  "events": [ {"t":6.4,"type":"pop"}, {"t":45.2,"type":"knock"}, {"t":13,"type":"footsteps","d":1.9}, ... ],
  "music": {"duck": [[a,b,0.35]], "cut": 59.6, "key": "dm"} }
event types: pop, thud, knock, footsteps(d), wheels(d), paper, marker, pencil, clink, ticks(d), buzz(d), msg,
             creak, hit, riser(d: ends at t+d), drone(d), heartbeat(d)
"""
import sys, os, json, numpy as np
from scipy.signal import lfilter, butter, sosfilt
P = sys.argv[1]; cfg = json.load(open(os.path.join(P, 'sound.json'))); B = os.path.join(P, 'build'); os.makedirs(B, exist_ok=True)
SR = 48000; D = cfg['dur']; N = int(SR * D); rng = np.random.default_rng(3)
T = lambda t: int(t * SR)
def env(n, a=.005, r=.1):
    e = np.ones(n); A = min(n, int(a * SR)); R = min(n - A, int(r * SR)); e[:A] = np.linspace(0, 1, A)
    if R > 0: e[-R:] = np.linspace(1, 0, R) ** 2
    return e
lp = lambda x, k: lfilter([k], [1, k - 1], x)
bp = lambda x, lo, hi: sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)
sfx = np.zeros(N); amb = np.zeros(N); mus = np.zeros(N); tt = np.arange(N) / SR
def add(buf, t, x, g=1.0):
    i = T(t); j = min(N, i + len(x));
    if j > i: buf[i:j] += x[:j - i] * g
def pop(f=900, d=.09, g=.25):
    k = np.arange(T(d)) / SR; return np.sin(2 * np.pi * f * k * (1 - k * 3)) * np.exp(-k * 45) * g
def thud(f=70, d=.35, g=.8):
    n = T(d); k = np.arange(n) / SR; return (np.sin(2 * np.pi * f * k * np.exp(-k * 6)) * np.exp(-k * 14) + lp(rng.standard_normal(n), .15) * np.exp(-k * 40) * .6) * g
def nb(d, lo, hi, g, a=.01, r=.1): n = T(d); return bp(rng.standard_normal(n), lo, hi) * env(n, a, r) * g
amb += bp(rng.standard_normal(N), 60, 600) * .05 + np.sin(2 * np.pi * 48 * tt) * .03 * (1 + .3 * np.sin(2 * np.pi * .07 * tt))
for a, b in cfg.get('fluor', []):
    n = T(b) - T(a); k = np.arange(n) / SR; add(amb, a, (np.sin(2 * np.pi * 120 * k) + .4 * np.sin(2 * np.pi * 240 * k)) * .012 * env(n, .3, .3))
for e in cfg.get('events', []):
    t, ty, d = e['t'], e['type'], e.get('d', 1.0)
    if ty == 'pop': add(sfx, t, pop(780 + rng.integers(0, 300)), .8)
    elif ty == 'thud': add(sfx, t, thud(70, .35, .8))
    elif ty == 'knock': add(sfx, t, thud(95, .4, 1.0))
    elif ty == 'footsteps':
        for s in np.arange(t, t + d, .42): add(sfx, s, thud(140, .15, .25))
    elif ty == 'wheels': add(sfx, t, nb(d, 200, 900, .05, .2, .3))
    elif ty == 'paper': add(sfx, t, nb(.5, 1500, 6000, .18, .02, .3))
    elif ty == 'marker': add(sfx, t, nb(.7, 2000, 5000, .08, .05, .2))
    elif ty == 'pencil':
        for k in range(3): add(sfx, t + k * .45, nb(.4, 2500, 7000, .07, .03, .1))
    elif ty == 'clink': k = np.arange(T(.4)) / SR; add(sfx, t, (np.sin(2 * np.pi * 2400 * k) + np.sin(2 * np.pi * 3170 * k)) * np.exp(-k * 12) * .06)
    elif ty == 'ticks':
        for s in np.arange(t, t + d, .31): add(sfx, s, pop(3000, .03, .12))
    elif ty == 'buzz':
        for s in np.arange(t, t + d, .6): n = T(.35); k = np.arange(n) / SR; add(sfx, s, np.sign(np.sin(2 * np.pi * 170 * k)) * env(n, .01, .05) * .06)
    elif ty == 'msg': add(sfx, t, pop(1300, .12, .3))
    elif ty == 'creak': n = T(.8); k = np.arange(n) / SR; add(sfx, t, np.sin(2 * np.pi * (300 + 200 * k) * k + 3 * np.sin(2 * np.pi * 23 * k)) * env(n, .05, .3) * .08 + nb(.8, 800, 2500, .05, .05, .3))
    elif ty == 'hit': add(sfx, t, thud(48, 2.5, 1.0)); add(sfx, t, nb(1.5, 80, 2000, .25, .005, 1.4))
    elif ty == 'riser': n = T(d); k = np.arange(n) / SR; add(sfx, t, bp(rng.standard_normal(n), 300, 3000) * (k / k[-1]) ** 3 * .12)
    elif ty == 'drone': n = T(d); k = np.arange(n) / SR; add(amb, t, (np.sin(2 * np.pi * 37 * k) + .5 * np.sin(2 * np.pi * 55.5 * k)) * env(n, .6, .8) * .12)
    elif ty == 'heartbeat':
        for s in np.arange(t, t + d, .62): add(sfx, s, thud(55, .2, .45)); add(sfx, s + .18, thud(50, .2, .3))
    else: print('unknown event type', ty)
# music: slow dark pad + sparse music-box notes (D minor)
M = cfg.get('music', {}); cut = M.get('cut', D)
f = lambda m: 440 * 2 ** ((m - 69) / 12); chords = [[50, 53, 57], [46, 50, 53], [43, 46, 50], [45, 49, 52]]
for i in range(int(cut / 8.0) + 1):
    a = i * 8.0; n = min(T(9.5), N - T(a))
    if n <= 0: break
    k = np.arange(n) / SR; x = sum(np.sin(2 * np.pi * f(m) * (1 + dt / 100) * k + np.sin(2 * np.pi * .3 * k)) for m in chords[i % 4] for dt in (-.15, .15))
    add(mus, a, lp(x, .08) * env(n, 2.0, 1.5) * .035)
notes = [74, 77, 81, 79, 77, 74, 73, 74]
for i, t in enumerate(np.arange(0.5, cut - 1.5, 3.6)):
    k = np.arange(T(1.8)) / SR; add(mus, t, np.sin(2 * np.pi * f(notes[i % 8]) * k) * np.exp(-k * 3.5) * .05 + np.sin(2 * np.pi * f(notes[i % 8]) * 2 * k) * np.exp(-k * 6) * .015)
mute = np.ones(N)
for a, b, g in M.get('duck', []): mute[T(a):T(b)] *= g
mute[T(cut):] = 0; mus *= mute
fo = np.ones(N); fo[T(D - 1.3):] = np.linspace(1, 0, N - T(D - 1.3))
for name, b in [('sfx', sfx), ('amb', amb), ('mus', mus)]:
    import subprocess
    p = os.path.join(B, name + '.f32'); open(p, 'wb').write(np.clip(b * fo, -1, 1).astype(np.float32).tobytes())
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', '48000', '-ac', '1', '-i', p, os.path.join(B, name + '.wav')]); os.remove(p)
print('ok build/sfx.wav amb.wav mus.wav')
