# Synth sound design + score for ink-line clips. Used by WORK/audio.py (run from WORK; render_all.sh puts engine on PYTHONPATH):
#   from audio_lib import *          -> SR, L (lines.json), S(i), HOOK, TOTAL, N, buffers sfx / amb / mus
#   add(sfx, t, crack(), 0.8) ...    -> place sounds (t in seconds of the final video)
#   mix()                            -> mix-music-raw.wav + mix-nomusic-raw.wav (render_all.sh normalises to -14 LUFS)
import numpy as np, soundfile as sf, json, re
from scipy.signal import butter, sosfilt
SR = 48000
L = json.load(open('lines.json', encoding='utf-8')); S = lambda i: L[i]['s']
HOOK = S(0); TOTAL = float(re.search(r'TOTAL=([\d.]+)', open('lines.js', encoding='utf-8').read()).group(1)); N = int(TOTAL * SR)
rng = np.random.default_rng(5)
sfx = np.zeros(N); amb = np.zeros(N); mus = np.zeros(N)
# ---------------- building blocks ----------------
def T(d): return np.arange(int(d * SR)) / SR
def noise(d): return rng.standard_normal(int(d * SR))
def lp(x, c, o=2): return sosfilt(butter(o, min(c, SR / 2 - 100) / (SR / 2), 'low', output='sos'), x)
def hp(x, c, o=2): return sosfilt(butter(o, c / (SR / 2), 'high', output='sos'), x)
def bp(x, a, b, o=2): return sosfilt(butter(o, [a / (SR / 2), b / (SR / 2)], 'band', output='sos'), x)
def env(n, a, r):
    e = np.ones(n); a = max(1, int(a * SR)); r = max(1, int(r * SR)); e[:a] = np.linspace(0, 1, a); e[-r:] *= np.linspace(1, 0, r); return e
def add(buf, t, x, g=1.0):
    i = int(t * SR)
    if i < 0: x = x[-i:]; i = 0
    j = min(len(buf), i + len(x))
    if j > i: buf[i:j] += x[:j - i] * g
# ---------------- sounds ----------------
def sweep(d, f0, f1):  # filtered-noise whoosh, f0 -> f1 Hz
    n = noise(d); out = np.zeros_like(n); B = 1024; k = np.linspace(0, 1, len(n))
    for s in range(0, len(n), B): out[s:s + B] = lp(n[s:s + B], f0 * (f1 / f0) ** k[s], 1)
    return out * np.sin(np.pi * k) ** 1.5
def boom(f=42, d=2.5): t = T(d); ph = 2 * np.pi * np.cumsum(f * (1 + 0.6 * np.exp(-t * 6))) / SR; return np.sin(ph) * np.exp(-t * 1.6) + 0.4 * lp(noise(d), 160) * np.exp(-t * 3)
def crack(d=0.25): t = T(d); return hp(noise(d), 1200) * np.exp(-t * 30) + 0.5 * bp(noise(d), 300, 2000) * np.exp(-t * 12)
def clank(f=900, d=0.4): t = T(d); return (np.sin(2 * np.pi * f * t) + 0.6 * np.sin(2 * np.pi * f * 2.76 * t) + 0.4 * np.sin(2 * np.pi * f * 5.4 * t)) * np.exp(-t * 14) + 0.3 * hp(noise(d), 3000) * np.exp(-t * 60)
def ping(f, d=1.6): t = T(d); return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 2 * t)) * np.exp(-t * 3)
def beep(f, d=0.12): t = T(d); return np.sin(2 * np.pi * f * t) * env(len(t), 0.005, 0.03)
def braam(d=3.0, root=55):  # cinematic low brass hit
    t = T(d); x = np.zeros_like(t)
    for f, g in [(root, 1), (root * 1.5, 0.6), (root * 2, 0.5), (root * 1.189, 0.4)]: x += g * (2 * ((t * f + 0.3 * np.sin(t * 3)) % 1) - 1)
    k = np.exp(-t * 1.5); return (lp(x, 1500, 2) * k + lp(x, 600, 2) * (1 - k)) * np.exp(-t * 0.9) * env(len(t), 0.02, 0.8)
def piano(f, d=2.2): t = T(d); return sum(g * np.sin(2 * np.pi * f * h * t) * np.exp(-t * (2 + h)) for h, g in [(1, 1), (2, 0.4), (3, 0.2), (4, 0.1)]) * env(len(t), 0.004, 0.3)
def pad(freqs, d, cut=900, lfo=0.08):
    t = T(d); x = np.zeros_like(t)
    for i, f in enumerate(freqs):
        for det in (-0.6, 0.6): x += np.sin(2 * np.pi * (f + det) * t + i) * (0.7 + 0.3 * np.sin(2 * np.pi * lfo * t + i))
    return lp(x / len(freqs), cut) * env(len(t), 1.5, 1.5)
def bubbles(d, n=20, seed=0):
    r = np.random.default_rng(seed); x = np.zeros(int(d * SR))
    for _ in range(n):
        tt = r.random() * d; f = 400 + r.random() * 900; dd = 0.06 + r.random() * 0.08; t = T(dd)
        add(x, tt, np.sin(2 * np.pi * np.cumsum(f * (1 + t * 6)) / SR) * np.exp(-t * 40), 0.3 + r.random() * 0.5)
    return x
# ---------------- ready-made cues (shortcuts) ----------------
def amb_under(a, b, g=0.5):   # deep-water rumble bed
    d = b - a; x = lp(noise(d), 220, 2) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.1 * T(d))) + 0.25 * bp(noise(d), 300, 700) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.13 * T(d)))
    add(amb, a, x * env(len(x), 0.3, 0.4), g)
def amb_air(a, b, g=0.35):    # wind / sea surface / open sky
    d = b - a; t = T(d); x = bp(noise(d), 200, 1400) * (0.55 + 0.45 * np.sin(2 * np.pi * 0.18 * t) ** 2) + 0.3 * lp(noise(d), 120)
    add(amb, a, x * env(len(x), 0.2, 0.3), g)
def amb_room(a, b, g=0.25):   # quiet low hum (paper / map / studio scenes)
    d = b - a; t = T(d); x = lp(np.sin(2 * np.pi * 55 * t) + 0.5 * np.sin(2 * np.pi * 110 * t), 300) + 0.15 * lp(noise(d), 400)
    add(amb, a, x * env(len(x), 0.4, 0.4), g)
def hit(t, g=1.0):            # snap / impact: crack + low boom + debris
    add(sfx, t, crack(0.3), g); add(sfx, t, boom(38, 3.0), g); add(sfx, t + 0.05, lp(noise(2.5), 900) * np.exp(-T(2.5) * 1.8), 0.5 * g)
    for _ in range(8): add(sfx, t + 0.05 + rng.random() * 0.6, crack(0.08), 0.15 * g)
def cut_tick(t, g=0.25):      # tiny click + swish on a hard cut
    add(sfx, t, hp(noise(0.05), 2000) * np.exp(-T(0.05) * 80), g); add(sfx, t, sweep(0.35, 800, 3500), 0.4 * g)
def whoosh(t, d=0.8, up=True, g=0.3): add(sfx, t - d / 2, sweep(d, 300, 3500) if up else sweep(d, 3500, 300), g)
def splash(t, g=0.6): add(sfx, t, lp(noise(1.2), 1500) * np.exp(-T(1.2) * 3), g); add(sfx, t, boom(60, 1.5), 0.6 * g); add(sfx, t + 0.05, lp(bubbles(2.5, 40, 1), 2500), g)
def alarm(t, g=0.25): add(sfx, t, beep(880), g); add(sfx, t + 0.17, beep(880), g); add(sfx, t + 0.34, beep(660, 0.25), g * 0.9)
def paper(t, g=0.35): add(sfx, t - 0.3, sweep(0.6, 1500, 6000), g)   # paper sheet slide
def counter(t0, t1, g=0.035, f0=1200): [add(sfx, t0 + k * (t1 - t0) / 8, ping(f0 + k * 90, 0.8), g) for k in range(8)]
CH = {'Dm': [73.4, 110, 146.8, 174.6], 'Bb': [58.3, 116.5, 146.8, 174.6], 'F': [87.3, 130.8, 174.6, 220], 'C': [65.4, 98, 130.8, 164.8],
      'Gm': [49, 98, 146.8, 196], 'Am': [55, 110, 130.8, 164.8], 'Em': [41.2, 82.4, 123.5, 164.8], 'G': [49, 98, 123.5, 146.8]}
def score(prog, g=0.55):      # prog = [(t0, t1, 'Dm', cutoffHz), ...] pads under the whole clip
    for a, b, ch, cut in prog: add(mus, a - 0.5, pad(CH[ch] if isinstance(ch, str) else ch, b - a + 1.0, cut), g)
def hook_drone(snap=None):    # rising tension under the cold open, brass hit on the snap
    add(mus, 0, pad([36.7, 55, 73.4], HOOK + 0.6, 300) * np.linspace(0.3, 1, int((HOOK + 0.6) * SR)), 0.9); add(mus, 0.4, sweep(1.9, 80, 900), 0.25)
    if snap is not None: add(mus, snap, braam(3.2, 55), 0.55)
def motif(t0, t1, notes=(293.7, 349.2, 440, 392, 349.2, 293.7), step=2.6, g=0.22):
    for i, tt in enumerate(np.arange(t0, t1, step)): add(mus, tt, piano(notes[i % len(notes)]), g); add(mus, tt + step / 2, piano(notes[(i + 2) % len(notes)] * 0.75), g * 0.64)
def pulse(t0, t1, bpm=72, g=0.22): [add(mus, tt, boom(52, 0.5), g) for tt in np.arange(t0, t1, 60 / bpm)]
def ticking(t0, t1, bpm=144, g=0.06): [add(mus, tt, hp(noise(0.03), 5000) * np.exp(-T(0.03) * 90), g) for tt in np.arange(t0, t1, 60 / bpm)]
def ending(t, g=0.25): add(mus, t, piano(293.7, 4), g); add(mus, t + 0.4, piano(440, 4), g * 0.72); add(mus, t + 0.8, piano(587.3, 4), g * 0.6)
# ---------------- mix ----------------
def mix(sfx_g=0.55, amb_g=0.5, mus_g=0.33, fade_out=1.5):
    vo, sr = sf.read('vo48.wav'); assert sr == SR
    voice = np.zeros(N); add(voice, HOOK, vo, 1.0)
    e = np.abs(voice); k = int(0.2 * SR); e = np.convolve(e, np.ones(k) / k, 'same'); e = e / (e.max() + 1e-9)
    duck = 1 - 0.45 * np.clip(e * 4, 0, 1)   # music and ambience dip under the voice
    fade = np.ones(N); fade[-int(fade_out * SR):] = np.linspace(1, 0, int(fade_out * SR))
    def save(n, x): x = x * fade; x = x / np.abs(x).max() * 0.9; sf.write(n, np.stack([x, x], 1).astype(np.float32), SR)
    save('mix-music-raw.wav', voice + sfx_g * sfx + amb_g * amb * duck + mus_g * mus * duck)
    save('mix-nomusic-raw.wav', voice + sfx_g * sfx + amb_g * amb * duck)
    print('mix written', round(TOTAL, 2), 's')
