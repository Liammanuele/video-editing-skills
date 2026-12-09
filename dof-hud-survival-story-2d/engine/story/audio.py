"""ZOMBIE-CONDO sound cues (60.3 s). python3 story/audio.py <vo> <out_dir>. Every cue sits on a visible event."""
import sys, os, subprocess, tempfile; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from audio_lib import Mix
import numpy as np, soundfile as sf
m = Mix(60.3)
t = m.t; SR = m.SR; R = m.r
def env(n, a, d): return m.env(n, a, d)
# ---- ambience ----
def hum(t0, t1, hz, k):  # room / corridor electrical hum
    m.amb += (np.sin(2 * np.pi * hz * t) + .4 * np.sin(2 * np.pi * hz * 2 * t)) * k * m.win(t0, t1, .3)
def roomtone(t0, t1, k): m.amb += m.lpf(R.standard_normal(m.N), 500) * k * m.win(t0, t1, .3)
def siren(t0, t1, k):    # distant city siren (wailing)
    f = 700 + 220 * np.sin(2 * np.pi * .35 * t); s = np.sin(2 * np.pi * np.cumsum(f) / SR); m.amb += m.lpf(s, 1500) * k * m.win(t0, t1, .8)
roomtone(0, 60.3, .03); siren(0, 7.56, .018); hum(0, 2.2, 15734 / 160, .004)     # TV whine-ish
hum(5.7, 18.1, 120, .006); roomtone(5.7, 18.1, .03)                                # corridor fluorescent hum
hum(18.1, 27.2, 60, .004)                                                          # fridge hum until the blackout
m.wind(.02, t0=37.6, t1=56.9)
def groans(t0, t1, k, n=6, seed=1):  # zombie groans: low band noise with slow wobble
    rr = np.random.default_rng(seed)
    for i in range(n):
        a = t0 + rr.random() * (t1 - t0 - 1.2); d = 1.0 + rr.random() * .8; nn = int(d * SR); x = np.arange(nn) / SR
        f0 = 90 + rr.random() * 60; s = np.sin(2 * np.pi * np.cumsum(f0 * (1 + .15 * np.sin(2 * np.pi * 5 * x))) / SR); s = s * .6 + m.bpf(rr.standard_normal(nn), 150, 700) * .8
        m.put(m.sfx, a, s * np.sin(np.pi * x / d) ** 2, k)
groans(2.2, 3.45, .05, 4, 1); groans(11.6, 14.0, .035, 3, 2); groans(23.9, 25.75, .06, 4, 3); groans(41.9, 45.7, .045, 6, 4)
# ---- music bed (soft, tense) ----
m.pad([(0, 'Dm'), (5.7, 'Bb'), (12.9, 'C#dim'), (18.1, 'Dm'), (25.75, 'Am'), (33.45, 'F'), (37.65, 'Dm'), (45.7, 'Bb'), (48.6, 'C#dim')], end=56.9, k=.06)
m.pulse(12.9, 14.0, .45, .1); m.pulse(41.9, 45.7, .5, .1); m.pulse(48.6, 56.9, .55, .14)
# ---- events ----
for a in [3.6, 7.7, 15.5, 18.3, 28.6, 33.6, 40.3, 49.5, 57.0]: m.pop(a)                       # HUD cards
for a in [4.88, 9.3, 12.9, 16.8, 31.05, 32.4, 43.75]: m.pop(a, .15)                            # tags / pills
for a in [19.45, 20.3, 21.3, 22.95, 34.2, 34.35, 34.65, 34.95, 35.25]: m.tick(a, .22)          # checks / bucket counter
m.tick(7.53, .3); m.tick(7.64, .2)                                                                # pressing the lift button
m.beep(7.64, 1320, .22, .5); m.beep(7.95, 1050, .2, .7)                                       # ding
def slide(at, d, g):  # lift doors sliding
    n = int(d * SR); x = np.arange(n) / SR; m.put(m.sfx, at, m.bpf(R.standard_normal(n), 200, 1800) * np.sin(np.pi * x / d) * (1 + .3 * np.sin(2 * np.pi * 30 * x)), g)
slide(8.35, .7, .12)
def rattle(t0, t1, g):  # door shaking in its frame
    for a in np.arange(t0, t1, .07): n = int(.06 * SR); m.put(m.sfx, a + R.random() * .02, m.lpf(R.standard_normal(n), 900) * env(n, .001, .02), g * (.6 + .4 * R.random()))
rattle(12.85, 14.0, .25)
m.hit(13.0, .35); m.hit(16.75, .3); m.hit(43.75, .35); m.hit(47.25, .3); m.hit(55.5, .5)
m.beep(16.55, 220, .1, .35)                                                                     # power-off X on the diagram
def clunk(at, g):  # bolt / chain / switch
    n = int(.12 * SR); m.put(m.sfx, at, m.bpf(R.standard_normal(n), 400, 3000) * env(n, .001, .02), g); n2 = int(.1 * SR); m.put(m.sfx, at, np.sin(2 * np.pi * 180 * np.arange(n2) / SR) * env(n2, .001, .03), g * .6)
clunk(19.62, .5); clunk(20.05, .3); m.tick(20.5, .25); clunk(21.45, .3); m.beep(21.45, 6000, .03, .15)   # lock, chain, silent switch, TV off
for a in [22.05, 22.2]: clunk(a, .2)                                                            # sneakers dropping
for a in np.arange(22.75, 23.9, .45): m.step(a, .05)                                            # soft barefoot steps
for a in [24.6, 24.75]: m.tick(a, .12)                                                          # the sound they hear
def powerdown(at, g):  # hum dying + click
    n = int(1.0 * SR); x = np.arange(n) / SR; f = 120 * np.exp(-x / .4) + 20; m.put(m.sfx, at, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x / .5), g); clunk(at, g * .8)
for a in [26.3, 26.55, 26.75]: m.tick(a, .12)                                                   # flicker
powerdown(27.5, .3); powerdown(31.05, .22)                                                       # building blackout, pump stops
m.water(28.4, 31.4, .03)                                                                        # water in the pipe
m.water(33.45, 36.6, .07)                                                                       # tap running into the tub
def plop(at, g):
    n = int(.25 * SR); x = np.arange(n) / SR; f = 600 + 900 * np.exp(-x / .03); m.put(m.sfx, at, np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .002, .06), g)
for a in [36.95, 38.15]: plop(a, .2)                                                            # the last drops
for a, g in [(51.15, .7), (51.45, .7), (51.75, .75)]:                                          # three knocks
    n = int(.25 * SR); x = np.arange(n) / SR; s = np.sin(2 * np.pi * np.cumsum(110 * np.exp(-x / .1) + 60) / SR) * env(n, .001, .06) + m.lpf(R.standard_normal(n), 1200) * env(n, .001, .015) * 1.2; m.put(m.sfx, a, s, g)
m.breath(52.1, .06); m.breath(54.3, .05)
# bundled swooshes on the scene jumps (news -> condo, day -> night, into the end card)
def swoosh(path, at, g=.35):
    tmp = os.path.join(tempfile.gettempdir(), 'sw.wav'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', path, '-ac', '1', '-ar', '48000', tmp], check=True); x, _ = sf.read(tmp); m.put(m.sfx, at, x / (np.abs(x).max() + 1e-9), g)
import os
U = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'sfx') + '/'
swoosh(U + 'swoosh-1', 3.4, .2); swoosh(U + 'swoosh-2', 37.6, .2); swoosh(U + 'swoosh-1', 56.85, .2)
m.write(sys.argv[1], sys.argv[2], amb_end=57.2, music_end=59.9)
