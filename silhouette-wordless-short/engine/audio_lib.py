# audio library for silhouette-wordless-short: tiny numpy synth (piano, pad, reverb) + foley SFX
import numpy as np
SR = 48000
DUR = 60.0; N = int(SR * DUR)
def setdur(d):
    global DUR, N
    DUR = d; N = int(SR * d)
rng = np.random.default_rng(7)
def z(): return np.zeros((2, N))

def add(bus, sig, t, gain=1.0, pan=0.0):
    if sig.ndim == 1: sig = np.vstack([sig * np.sqrt((1 - pan) / 2), sig * np.sqrt((1 + pan) / 2)])
    i = int(t * SR); n = min(sig.shape[-1], N - i)
    if n <= 0 or i < 0: return
    bus[:, i:i + n] += sig[:, :n] * gain
def env(n, a, r):
    e = np.ones(n); A = max(1, int(a * SR)); R = max(1, int(r * SR))
    e[:A] = np.linspace(0, 1, A); e[-R:] *= np.linspace(1, 0, R); return e
def mtof(m): return 440 * 2 ** ((m - 69) / 12)
def piano(m, dur=2.5, vel=.6):
    n = int(dur * SR); t = np.arange(n) / SR; f = mtof(m)
    s = sum((.6 / k ** 1.3) * np.sin(2 * np.pi * f * k * t * (1 + .0004 * k * k)) * np.exp(-t * (1.2 + .9 * k)) for k in range(1, 8))
    s += .02 * rng.standard_normal(n) * np.exp(-t * 60)
    return s * vel * env(n, .004, .3)
def pad(ms, dur, vel=.15):
    n = int(dur * SR); t = np.arange(n) / SR; s = np.zeros(n)
    for m in ms:
        for d in (-.12, 0, .12):
            f = mtof(m + d * .1)
            s += np.sin(2 * np.pi * f * t + np.sin(2 * np.pi * .3 * t)) + .3 * np.sin(2 * np.pi * 2 * f * t)
    return s / (len(ms) * 3) * vel * env(n, 1.2, 1.5)
def noise(n): return rng.standard_normal(n)
def lp(x, a):  # one-pole lowpass, a in (0,1)
    y = np.empty_like(x); acc = 0.0
    for i in range(len(x)): acc += a * (x[i] - acc); y[i] = acc
    return y
def bp_fft(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[(f < lo) | (f > hi)] = 0; return np.fft.irfft(X, len(x))
def reverb(bus, sec=2.2, wet=.3):
    n = int(sec * SR); t = np.arange(n) / SR
    out = np.empty_like(bus)
    for ch in range(2):
        ir = rng.standard_normal(n) * np.exp(-t * 6.9 / sec); ir[0] = 0
        L = bus.shape[1] + n; F = 1 << int(np.ceil(np.log2(L)))
        w = np.fft.irfft(np.fft.rfft(bus[ch], F) * np.fft.rfft(ir, F), F)[:bus.shape[1]]
        w /= np.max(np.abs(ir)) * np.sqrt(n) * .02 + 1e-9
        out[ch] = bus[ch] + wet * w * .05
    return out

# ---------- foley / motif SFX ----------
def chime():  # shop door bell
    n = int(1.6 * SR); t = np.arange(n) / SR
    return sum(np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, d in [(1568, 3), (2093, 4), (2637, 5)]) * .25
def ping(m=84):  # music-box motif (calendar day)
    n = int(1.2 * SR); t = np.arange(n) / SR; f = mtof(m)
    return (np.sin(2 * np.pi * f * t) + .3 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t * 9)) * np.exp(-t * 4) * .35
def tear():
    n = int(.35 * SR); x = noise(n); x = bp_fft(x, 1500, 7000) * (np.abs(np.sin(np.arange(n) / SR * 2 * np.pi * 40)) ** 2)
    return x * env(n, .02, .1) * .5
def dig(d):
    n = int(d * SR); x = bp_fft(noise(n), 300, 3500); t = np.arange(n) / SR
    am = (np.sin(2 * np.pi * 6.5 * t) > .2).astype(float); am = lp(am, .002)
    return x * am * env(n, .05, .1) * .45
def thud():
    n = int(.4 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 90 * t) * np.exp(-t * 18) + .3 * bp_fft(noise(n), 200, 1200) * np.exp(-t * 30)) * .6
def pour(d):
    n = int(d * SR); x = bp_fft(noise(n), 600, 4000); t = np.arange(n) / SR
    x *= .6 + .4 * np.sin(2 * np.pi * 9 * t + 3 * np.sin(2 * np.pi * 1.3 * t))
    bl = np.zeros(n)
    for k in range(int(d * 14)):
        i = rng.integers(0, n - 4000); f = rng.uniform(500, 1300); tt = np.arange(3000) / SR
        bl[i:i + 3000] += np.sin(2 * np.pi * f * tt * (1 + 3 * tt)) * np.exp(-tt * 60) * .4
    return (x * .3 + bl) * env(n, .1, .2) * .6
def slide():
    n = int(.5 * SR); return bp_fft(noise(n), 800, 5000) * env(n, .05, .25) * .25
def marker(d):
    n = int(d * SR); t = np.arange(n) / SR; x = bp_fft(noise(n), 2500, 8000)
    am = lp((np.sin(2 * np.pi * 3.2 * t) > -.3).astype(float), .003)
    sq = np.sin(2 * np.pi * (2400 + 300 * np.sin(2 * np.pi * 5 * t)) * t) * .05
    return (x * .35 + sq) * am * env(n, .05, .1)
def tick():
    n = int(.05 * SR); t = np.arange(n) / SR; return bp_fft(noise(n), 2000, 6000) * np.exp(-t * 150) * .5
def pok():
    n = int(.5 * SR); t = np.arange(n) / SR; f = 520 * (1 + 2 * np.exp(-t * 40))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 14) * .45
def thump_low():
    n = int(1.5 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * 55 * t) * np.exp(-t * 3) * .5
def bird():
    n = int(.25 * SR); t = np.arange(n) / SR; f = 3200 + 1200 * np.sin(2 * np.pi * 14 * t)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-((t - .1) / .06) ** 2) * .12
# build zg4217wyqj
