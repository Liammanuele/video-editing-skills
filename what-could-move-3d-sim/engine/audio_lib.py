"""Synth sound bed for survival-scenario clips: ambience (wind, crickets, birds), tense pad music + pulse, UI/action SFX.
No samples, no copyright. Used by story/audio.py:
    from audio_lib import Mix
    m = Mix(65.0)                       # clip length in s
    m.wind(); m.birds(0.5, 31); m.crickets(33.6, 61.3)
    m.pad([(0, 'Dm'), (8, 'Bb'), ...], end=57.85); m.pulse(33.9, 57.85)
    m.pop(2.75); m.step(4.5); m.hit(9.4); ...
    m.write('vo.mp3', 'outdir', amb_end=61.4, music_end=57.95)   -> outdir/mix-music-raw.wav, mix-nomusic-raw.wav (finish.sh normalises to -14 LUFS)
"""
import numpy as np, soundfile as sf, subprocess, os, tempfile
from numpy.fft import rfft, irfft, rfftfreq

CHORDS = {  # root-position triads, low register (Hz)
    'Dm': [146.83, 220.0, 174.61], 'Bb': [116.54, 174.61, 233.08], 'C': [130.81, 196.0, 261.63], 'Am': [110.0, 164.81, 220.0],
    'Cmaj7': [130.81, 196.0, 246.94], 'C#dim': [138.59, 207.65, 277.18], 'F': [174.61, 220.0, 261.63], 'Gm': [98.0, 146.83, 233.08], 'Em': [164.81, 246.94, 196.0]}

class Mix:
    def __init__(self, dur, sr=48000, seed=3):
        self.SR, self.DUR, self.N = sr, dur, int(sr * dur); self.r = np.random.default_rng(seed)
        self.t = np.arange(self.N) / sr; self.amb = np.zeros(self.N); self.mus = np.zeros(self.N); self.sfx = np.zeros(self.N)
    # ---- dsp helpers ----
    def env(self, n, a=.005, d=.2): x = np.arange(n) / self.SR; return np.minimum(1, x / a) * np.exp(-x / d)
    def put(self, buf, at, sig, g=1.0):
        i = int(at * self.SR); j = min(self.N, i + len(sig))
        if j > i: buf[i:j] += sig[:j - i] * g
    def lpf(self, x, hz): X = rfft(x); f = rfftfreq(len(x), 1 / self.SR); X *= 1 / (1 + (f / hz) ** 4); return irfft(X, len(x))
    def bpf(self, x, lo, hi): X = rfft(x); f = rfftfreq(len(x), 1 / self.SR); X *= ((f > lo) & (f < hi)); return irfft(X, len(x))
    def win(self, t0, t1, fade=1.0): t = self.t; return np.clip((t - t0) / fade, 0, 1) * np.clip((t1 - t) / max(fade * .4, .05), 0, 1)
    # ---- ambience ----
    def wind(self, k=.06, period=7.3, t0=0, t1=None):
        t1 = t1 or self.DUR; w = self.lpf(self.r.standard_normal(self.N), 400) * (.5 + .5 * np.sin(2 * np.pi * self.t / period) ** 2); self.amb += w * k * self.win(t0, t1, .5)
    def crickets(self, t0, t1, k=.012, voices=5):
        t = self.t; cr = np.zeros(self.N)
        for i in range(voices):
            f0 = 4200 + i * 330; ph = self.r.uniform(0, 6)
            chirp = (np.sin(2 * np.pi * 28 * t + ph) > .3) * (np.sin(2 * np.pi * (.7 + i * .13) * t + ph) > .2)
            cr += np.sin(2 * np.pi * f0 * t) * self.lpf(chirp.astype(float), 200) * k
        self.amb += cr * self.win(t0, t1, 1.0)
    def birds(self, t0, t1, n=14, k=.02):
        for at in self.r.uniform(t0, t1, n):
            m = int(.12 * self.SR); x = np.arange(m) / self.SR; f = 2600 + 900 * np.sin(np.pi * x / .12)
            self.put(self.amb, at, np.sin(2 * np.pi * np.cumsum(f) / self.SR) * np.sin(np.pi * x / .12) * k)
    def rain(self, t0, t1, k=.05): self.amb += self.bpf(self.r.standard_normal(self.N), 800, 9000) * k * self.win(t0, t1, 1.5)
    def water(self, t0, t1, k=.04): self.amb += self.bpf(self.r.standard_normal(self.N), 200, 2500) * (.6 + .4 * np.sin(2 * np.pi * self.t * 1.7) ** 2) * k * self.win(t0, t1, .6)
    # ---- music ----
    def pad(self, chords, end, k=.09):
        """chords = [(start_s, 'Dm' | [f1,f2,f3]), ...]; each holds until the next one (last until end) with 1.2 s fade-in / 1.5 s tail"""
        for i, (a, c) in enumerate(chords):
            fs = CHORDS[c] if isinstance(c, str) else c; b = chords[i + 1][0] if i + 1 < len(chords) else end
            n = int((b - a + 1.5) * self.SR); x = np.arange(n) / self.SR; e = np.minimum(1, x / 1.2) * np.clip((b - a + 1.5 - x) / 1.5, 0, 1)
            s = sum(np.sin(2 * np.pi * f * x * (1 + d)) for f in fs for d in (-.003, .003)) / 6 + .5 * np.sin(2 * np.pi * fs[0] / 2 * x)
            self.put(self.mus, a, s * e * k)
    def pulse(self, t0, t1, period=.5, k=.12, hz=55):
        t = self.t; beat = (np.mod(t - t0, period) < .06) * np.sin(2 * np.pi * hz * t); self.mus += self.lpf(beat * np.clip((t - t0) / 2, 0, 1) * (t < t1), 300) * k
    # ---- SFX (all synthesized) ----
    def pop(self, at, g=.25):   # UI card / label appears
        n = int(.12 * self.SR); x = np.arange(n) / self.SR; f = 900 + 1400 * np.exp(-x / .02); self.put(self.sfx, at, np.sin(2 * np.pi * np.cumsum(f) / self.SR) * self.env(n, .002, .035), g)
    def tick(self, at, g=.18):  # checkbox / tap / clock tick
        n = int(.05 * self.SR); self.put(self.sfx, at, self.bpf(self.r.standard_normal(n), 2500, 7000) * self.env(n, .001, .008), g * 3)
    def step(self, at, g=.25):  # footstep on leaves
        n = int(.22 * self.SR); self.put(self.sfx, at, self.bpf(self.r.standard_normal(n), 300, 4000) * self.env(n, .004, .05), g)
        n2 = int(.08 * self.SR); self.put(self.sfx, at, np.sin(2 * np.pi * 70 * np.arange(n2) / self.SR) * self.env(n2, .002, .03), g * .8)
    def steps(self, t0, t1, every=.35, g=.16, grow=0): [self.step(a, g + i * grow) for i, a in enumerate(np.arange(t0, t1, every))]
    def beep(self, at, f, g=.15, d=.12):  # phone key / tone (DTMF: pass the key frequency)
        n = int(d * self.SR); i = np.arange(n); self.put(self.sfx, at, np.sin(2 * np.pi * f * i / self.SR) * np.minimum(1, i / 200) * np.clip((n - i) / 400, 0, 1), g)
    def hit(self, at, g=.6):    # low cinematic impact (warnings, twist)
        n = int(2.2 * self.SR); x = np.arange(n) / self.SR; f = 70 * np.exp(-x / 1.2) + 35
        self.put(self.sfx, at, np.sin(2 * np.pi * np.cumsum(f) / self.SR) * self.env(n, .005, .7) + self.lpf(self.r.standard_normal(n), 900) * self.env(n, .002, .12) * .5, g)
    def whoosh(self, at, g=.18, d=.45):
        n = int(d * self.SR); x = np.arange(n) / self.SR; self.put(self.sfx, at, self.bpf(self.r.standard_normal(n), 500, 5000) * np.sin(np.pi * x / d) ** 2, g)
    def whistle(self, at, g=.12, d=.28):
        n = int(d * self.SR); x = np.arange(n) / self.SR; f = 3000 * (1 + .02 * np.sin(2 * np.pi * 45 * x))
        self.put(self.sfx, at, np.sin(2 * np.pi * np.cumsum(f) / self.SR) * np.minimum(1, x / .01) * np.clip((d - x) / .03, 0, 1), g)
    def breath(self, at, g=.05, d=.6):
        n = int(d * self.SR); self.put(self.sfx, at, self.lpf(self.r.standard_normal(n), 1200) * np.sin(np.pi * np.arange(n) / n) ** 2, g)
    # ---- output ----
    def write(self, vo_path, out, amb_end=None, music_end=None, duck=.45):
        t = self.t
        if amb_end: self.amb *= np.clip((amb_end - t) / .3, 0, 1)
        mus = self.lpf(self.mus, 2500)
        if music_end: mus *= np.clip((music_end - t) / .1, 0, 1)
        tmp = os.path.join(tempfile.gettempdir(), 'vo48.wav'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', vo_path, '-ac', '1', '-ar', str(self.SR), tmp], check=True)
        vo, _ = sf.read(tmp); voice = np.zeros(self.N); voice[:min(len(vo), self.N)] = vo[:self.N]
        venv = self.lpf(np.abs(voice), 8); dk = 1 - duck * np.clip(venv / (venv.max() * .15 + 1e-9), 0, 1)   # music ducks under the voice
        os.makedirs(out, exist_ok=True)
        for name, mix in [('music', voice + mus * dk + self.amb + self.sfx), ('nomusic', voice + self.amb + self.sfx)]:
            sf.write(f'{out}/mix-{name}-raw.wav', np.stack([mix, mix], 1).astype(np.float32), self.SR)
        print('wrote', out)
# build 69vxf5pm3n
