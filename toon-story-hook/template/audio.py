# python audio.py -> mix/voice.wav, mix/sfx.wav, mix/bgm.wav (stems) + mix/mix-raw.wav
# MIX RULES (user fix vs s2): no noise beds at all (no crowd/roomtone/hiss synths); SFX = clean samples (trimmed, HPF 120 Hz, LPF 11 kHz)
# + tonal synth only; every SFX sits 12-16 dB under the voice peak; BGM = tonal synth (pizzicato/bass/pad), ducked under the voice.
import os, subprocess, json, numpy as np, soundfile as sf
from numpy.fft import rfft, irfft, rfftfreq
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
SR = 48000; D = 47.0; N = int(SR * D); t = np.arange(N) / SR
db = lambda x: 10 ** (x / 20)
def filt(x, lo=None, hi=None):
    X = rfft(x); f = rfftfreq(len(x), 1 / SR)
    if lo: X *= 1 / np.sqrt(1 + (lo / np.maximum(f, 1)) ** 8)
    if hi: X *= 1 / np.sqrt(1 + (f / hi) ** 8)
    return irfft(X, len(x))
def load(p):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True); return np.frombuffer(r.stdout, np.float32).astype(np.float64)
SFXD = os.path.join(HERE, 'sfx')
def sample(name):
    a = load(os.path.join(SFXD, name)); e = np.abs(a); on = np.where(e > e.max() * db(-40))[0]; a = a[on[0]:on[-1] + 1]
    a = filt(a, 120, 11000); n = min(len(a) // 4, int(.01 * SR)); a[:n] *= np.linspace(0, 1, n); m = min(len(a) // 3, int(.05 * SR)); a[-m:] *= np.linspace(1, 0, m)
    return a / (np.abs(a).max() + 1e-9)
sfx = np.zeros(N); mus = np.zeros(N)
def put(buf, at, sig, g):
    i = int(at * SR); j = min(N, i + len(sig))
    if j > i: buf[i:j] += sig[:j - i] * g
SFX_PEAK = -18.0      # dBFS peak for a "full" cue; voice is normalised to -1 dBFS peak (so cues sit ~17 dB under the peak, >=12 dB under the voice RMS)
def cue(name, at, rel=0.0): put(sfx, at, sample(name), db(SFX_PEAK + rel))
def env(n, a=.005, d=.2): x = np.arange(n) / SR; return np.minimum(1, x / a) * np.exp(-x / d)
def tone(at, f, d=.12, rel=0, dec=.06, harm=(1, .3)):   # clean sine blip / beep
    n = int(d * SR); x = np.arange(n) / SR; s = sum(h * np.sin(2 * np.pi * f * (k + 1) * x) for k, h in enumerate(harm)); put(sfx, at, s / sum(harm) * env(n, .003, dec), db(SFX_PEAK + rel))
def thump(at, rel=0, f0=90):                              # tonal low clunk (no noise)
    n = int(.35 * SR); x = np.arange(n) / SR; f = f0 * np.exp(-x / .15) + 40; put(sfx, at, np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .002, .09), db(SFX_PEAK + rel))
def metal(at, rel=0):                                     # shutter rattle hit: inharmonic partials
    n = int(.22 * SR); x = np.arange(n) / SR; s = sum(np.sin(2 * np.pi * f * x) * a for f, a in [(310, 1), (743, .6), (1187, .4), (1730, .25)]); put(sfx, at, s / 2.25 * env(n, .002, .05), db(SFX_PEAK + rel))
# ---------------- cues (all on visible events) ----------------
thump(0.0, -2); cue('ding.mp3', 0.05, -10)                                  # hook lands on frame 0
cue('shock-sting.mp3', 1.76, -6)                                              # eyes snap open
for a in [2.33]: thump(a, -1); cue('click.mp3', a, -8)                         # "ห้างปิด!" burst
for i, a in enumerate([3.85, 4.12, 4.39, 4.66]): thump(a, -4 - i, 70)          # lights clunk off one by one
cue('whoosh8.wav', 3.72, -6); cue('whoosh8.wav', 7.42, -6)
tone(5.45, 660, .5, -8, .25, (1, .2)); tone(5.6, 990, .5, -12, .25, (1, .2))   # exit sign appears: soft chime
for k in range(5): metal(9.78 + k * .12, -3 - k)                               # shutter yank rattle
cue('click.mp3', 9.9, -9)
for a in [12.1, 12.35]: tone(a, 880, .14, -7, .05)                              # low battery beeps
tone(12.55, 660, .2, -7, .08)
cue('click.mp3', 13.25, -10)                                                    # thumb taps call
for a in [13.5, 13.95]: tone(a, 425, .32, -10, .5, (1,))                        # ringback
tone(14.05, 520, .1, -8, .04); tone(14.15, 390, .16, -8, .06)                   # call fails
cue('whoosh7.wav', 14.42, -8)
for a in [14.7, 15.05, 15.4]: tone(a, 520, .2, -16, .08, (1,))                  # friend's phone buzz-blips (tiny)
# 15.92-17.30 near silence: build-up pause (only a soft drone in the music)
thump(18.05, 0, 60); cue('riser.mp3', 17.45, -9)                                # escalator wakes up
for a in np.arange(18.3, 19.6, .33): tone(a, 1500, .03, -18, .01, (1,))         # step clacks
cue('click.mp3', 19.66, -9)                                                     # torch on
for i, a in enumerate(np.arange(21.85, 23.3, .38)): thump(a, -9 + i * 1.2, 110)  # steps getting closer
cue('shock-sting.mp3', 23.2, -5)
cue('ding.mp3', 23.6, -8)                                                       # "แค่ป้ายาม" tick
cue('hollow-hit.mp3', 25.98, -6)                                                # auntie freezes
cue('awkward-spring.mp3', 27.48, -2); thump(27.5, -1)                           # both scream (comic boing)
cue('whoosh8.wav', 29.08, -6); cue('ding.mp3', 29.4, -8)
cue('click.mp3', 31.05, -8)                                                     # door bar push
cue('awkward.mp3', 33.3, -4)                                                    # the price
cue('whoosh7.wav', 34.86, -8); cue('ding.mp3', 36.15, -9)
cue('hollow-hit.mp3', 39.06, -2); cue('shock-sting.mp3', 39.06, -6)             # car gone
cue('whoosh8.wav', 40.4, -7)
for a in [40.47, 41.0, 41.55, 41.9, 42.25]: tone(a, 1180, .1, -9, .04)          # end card pops
cue('ding.mp3', 42.45, -9); tone(43.45, 1320, .12, -9, .05)
# ---------------- BGM: clean synth, A minor sneaky pizzicato -> tension drone -> playful -> cut -> sting -> end loop ----------------
BPM = 104; B = 60 / BPM; NOTE = lambda m: 440 * 2 ** ((m - 69) / 12)
def pluck(at, m, g):
    n = int(.4 * SR); x = np.arange(n) / SR; f = NOTE(m); s = (np.sin(2 * np.pi * f * x) + .35 * np.sin(4 * np.pi * f * x) + .12 * np.sin(6 * np.pi * f * x)) * np.minimum(1, x / .004) * np.exp(-x / .11); put(mus, at, s, g)
def bass(at, m, g, d):
    n = int(d * SR); x = np.arange(n) / SR; f = NOTE(m); s = (np.sin(2 * np.pi * f * x) + .2 * np.sin(4 * np.pi * f * x)) * np.minimum(1, x / .01) * np.exp(-x / (d * .6)); put(mus, at, s, g)
def pad(a, b, ms, g, fade=.6):
    n = int((b - a) * SR); x = np.arange(n) / SR; s = sum(np.sin(2 * np.pi * NOTE(m) * x * (1 + d)) for m in ms for d in (-.002, .002)) / (2 * len(ms)); s *= np.clip(x / fade, 0, 1) * np.clip((b - a - x) / fade, 0, 1); put(mus, a, s, g)
SNEAK = [57, 60, 64, 60, 57, 60, 63, 60]        # A C E C A C Eb C (sneaky)
def sneak(a, b, g, prog=((45, 57), (45, 57), (41, 53), (40, 52))):
    i = 0; tt = a
    while tt < b - .05:
        bar = int(i // 8) % len(prog); root = prog[bar][1] - 57; pluck(tt, SNEAK[i % 8] + root, g * (1.0 if i % 2 == 0 else .7))
        if i % 4 == 0: bass(tt, prog[bar][0], g * 1.4, B * 1.8)
        i += 1; tt += B / 2
sneak(0.0, 15.85, .16)
pad(15.6, 23.3, [45, 52, 57], .10, 1.2)                                         # tension drone (tonal)
for i, a in enumerate(np.arange(17.3, 23.2, B)): pluck(a, 81, .03 + i * .002)    # ticking (high pizz)
PLAY = [((41, 53), [65, 69, 72, 69]), ((48, 60), [64, 67, 72, 67]), ((43, 55), [62, 67, 71, 67]), ((45, 57), [64, 69, 72, 69])]
i = 0; tt = 23.4
while tt < 37.0:
    (bm, _), pat = PLAY[(i // 8) % 4]; pluck(tt, pat[i % 4], .14 * (1 if i % 2 == 0 else .7))
    if i % 4 == 0: bass(tt, bm, .2, B * 1.8)
    i += 1; tt += B / 2
pad(38.45, 40.4, [44, 51, 56, 59], .12, .2)                                     # sting chord (dim colour) after the cut
sneak(40.5, 46.6, .12)
mus *= np.clip((46.8 - t) / .6, 0, 1)
mus = filt(mus, 45, 7000) * db(-4)
# ---------------- voice + ducking + write ----------------
v = load('vo-final.wav'); voice = np.zeros(N); voice[:min(N, len(v))] = v[:N]; voice = filt(voice, 80, None); voice /= np.abs(voice).max() / db(-1)
win = int(.05 * SR); venv = np.sqrt(np.convolve(voice ** 2, np.ones(win) / win, 'same')); act = np.clip(venv / (db(-30)), 0, 1)
act = np.convolve(act, np.ones(int(.25 * SR)) / int(.25 * SR), 'same'); duck = 1 - .62 * np.clip(act, 0, 1)   # ~-8.5 dB under the voice
mus *= duck
os.makedirs('mix', exist_ok=True)
for nm, x in [('voice', voice), ('sfx', sfx), ('bgm', mus)]: sf.write(f'mix/{nm}.wav', x.astype(np.float32), SR)
mix = voice + sfx + mus
sf.write('mix/mix-raw.wav', np.stack([mix, mix], 1).astype(np.float32), SR)
print('peaks dBFS: voice %.1f sfx %.1f bgm %.1f mix %.1f' % tuple(20 * np.log10(np.abs(x).max() + 1e-12) for x in (voice, sfx, mus, mix)))
