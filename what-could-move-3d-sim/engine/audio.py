"""Music bed + SFX for the elephant clip. python3 audio.py ../vo-tight.wav ../mix"""
import sys, numpy as np
from audio_lib import Mix
END = 59.7; m = Mix(END); SR = m.SR; t = m.t
BPM = 112; B = 60 / BPM
# ---- music: soft kick + offbeat hat + plucky arpeggio over C-Am-F-G (curious, light) ----
PROG = [[261.63, 329.63, 392.0], [220.0, 261.63, 329.63], [174.61, 220.0, 261.63], [196.0, 246.94, 293.66]]
def pluck(f, d=.32, k=.05):
    n = int(d * SR); x = np.arange(n) / SR; s = sum(np.sin(2 * np.pi * f * h * x) / h ** 1.3 for h in (1, 2, 3, 4)); return s * np.minimum(1, x / .004) * np.exp(-x / .09) * k
def kick(k=.5):
    n = int(.3 * SR); x = np.arange(n) / SR; f = 45 + 90 * np.exp(-x / .03); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x / .12) * k
beat = 0; t0m = .0
while t0m + beat * B < END - .4:
    at = t0m + beat * B; bar = int(beat // 4); ch = PROG[bar % 4]
    if beat >= 4: m.put(m.mus, at, kick(.32))
    if beat >= 4: n = int(.04 * SR); m.put(m.mus, at + B / 2, m.bpf(m.r.standard_normal(n), 6000, 12000) * m.env(n, .001, .012), .05)
    for j in range(2):
        f = ch[(beat * 2 + j) % 3] * (2 if (beat * 2 + j) % 6 >= 3 else 1); m.put(m.mus, at + j * B / 2, pluck(f))
    if beat % 4 == 0:   # bass note per bar
        n = int(4 * B * SR); x = np.arange(n) / SR; m.put(m.mus, at, np.sin(2 * np.pi * ch[0] / 4 * x) * np.minimum(1, x / .02) * np.exp(-x / 1.2) * .16)
    beat += 1
m.pad([(0, PROG[0]), (8 * B, PROG[2]), (16 * B, PROG[0]), (24 * B, PROG[3])] + [(32 * B + i * 8 * B, PROG[[0, 1, 2, 3][i % 4]]) for i in range(int((END - 32 * B) / (8 * B)) + 1)], end=END - .3, k=.035)
# ---- SFX ----
def fwip(at, g=.16, d=.17):   # phone-swipe style transition
    n = int(d * SR); x = np.arange(n) / SR; s = m.bpf(m.r.standard_normal(n), 1200, 7000) * np.sin(np.pi * x / d) ** 3; m.put(m.sfx, at - d * .6, s, g)
def thump(at, g=.35, f=60):
    n = int(.35 * SR); x = np.arange(n) / SR; m.put(m.sfx, at, np.sin(2 * np.pi * np.cumsum(f + 60 * np.exp(-x / .02)) / SR) * np.exp(-x / .09) + m.lpf(m.r.standard_normal(n), 700) * np.exp(-x / .03) * .4, g)
def squeak(at, g=.12, d=.28):
    n = int(d * SR); x = np.arange(n) / SR; f = 700 + 250 * np.sin(2 * np.pi * 7 * x) + 300 * x / d; m.put(m.sfx, at, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * x / d), g)
def clank(at, g=.2):
    n = int(.8 * SR); x = np.arange(n) / SR; s = sum(np.sin(2 * np.pi * f * x) * np.exp(-x / dd) for f, dd in ((523, .35), (1371, .2), (2210, .12), (3120, .08))); m.put(m.sfx, at, s / 3, g); thump(at, g * .9, 50)
def ticks(t0, t1, n, g=.09):
    u = np.linspace(0, 1, n); [m.tick(t0 + (t1 - t0) * (1 - (1 - v) ** 1.6), g) for v in u]
def rise(at, d=1.0, g=.06, f0=180, f1=520):
    n = int(d * SR); x = np.arange(n) / SR; f = f0 + (f1 - f0) * (x / d) ** 1.5; m.put(m.sfx, at, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * x / d) ** 2, g)
def buzz(t0, t1, g=.03, f=165):
    s = sum(np.sin(2 * np.pi * f * h * t * (1 + .002 * np.sin(2 * np.pi * .7 * t))) / h for h in (1, 2, 3, 5)); m.sfx += m.lpf(s, 2200) * g * m.win(t0, t1, .25)
def rotor(t0, t1, g=.12, hz=4.6):
    env = np.clip(np.sin(np.pi * np.mod(t * hz, 1)) ** 12, 0, 1); m.sfx += m.lpf(m.r.standard_normal(m.N), 260) * env * g * m.win(t0, t1, .5) * 3
for tw in (3.8, 8.87, 17.11, 25.47, 29.15, 33.43, 34.98, 38.78, 41.87, 49.53, 56.47): fwip(tw)
fwip(20.82, .2, .22); m.tick(20.82, .15)
rise(1.55, 1.6, .04, 200, 380)
m.pop(3.92); ticks(4.0, 5.6, 14); thump(7.45, .3); thump(7.8, .3); m.pop(7.62, .2)
squeak(9.0); squeak(10.6, .08); m.pop(11.76)
ticks(14.4, 16.8, 26, .07); rise(16.0, 1.1, .05, 160, 420); m.pop(14.45, .15)
for i, a in enumerate([17.3, 18.55, 19.05, 19.55, 20.05]): m.whoosh(a, .06, .45)
m.pop(20.22)
thump(22.35, .2, 70); m.pop(24.06)
ticks(25.55, 27.4, 18, .07); thump(27.72, .35, 55); m.pop(25.5, .15)
clank(31.25, .22); m.pop(31.86); clank(33.45, .18); m.pop(33.56)
buzz(34.98, 38.78, .025); buzz(38.78, 41.87, .045, 150); m.pop(36.86); ticks(38.85, 40.7, 16, .07); rise(40.85, 1.0, .05, 150, 360)
rotor(41.9, 49.55, .11); m.pop(46.42); m.pop(48.92, .28)
m.hit(49.56, .25)
m.whoosh(51.0, .05, .3); m.whoosh(51.5, .05, .3)
rise(53.9, 1.6, .03, 120, 240); thump(55.4, .12, 80); m.pop(55.32)
m.pop(57.42, .3)
m.mus *= .8
m.write(sys.argv[1], sys.argv[2], music_end=END - .25, duck=.55)
