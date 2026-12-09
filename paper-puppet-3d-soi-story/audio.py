# python3 audio.py  -> story/mix-nomusic.wav + story/mix-music.wav  (everything is synthesised here: soft SFX + music bed)
# Per story, rewrite the three blocks marked EPISODE (cue sheet, music sections, silent gates). Keep the sound makers and the mix.
import numpy as np, wave, json
from scipy.signal import butter, sosfilt
TL = json.load(open('story/tl.json')); SR = 48000; END = float(TL['end']); N = int(END * SR); T = np.arange(N) / SR
rs = np.random.default_rng(7)
def rd(p): w = wave.open(p); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768; return a if w.getnchannels() == 1 else a[::2]
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x).astype(np.float32)
def lpf(x, f): return sosfilt(butter(2, f, 'low', fs=SR, output='sos'), x).astype(np.float32)
def hp(x, f): return sosfilt(butter(2, f, 'high', fs=SR, output='sos'), x).astype(np.float32)
def env(n, a, d): e = np.ones(n, np.float32); na = int(a * SR); e[:na] = np.linspace(0, 1, na) if na else 1; e *= np.exp(-np.arange(n) / SR / max(d, 1e-3)); return e
def noise(d): return rs.standard_normal(int(d * SR)).astype(np.float32)
def win(n, a=.05, b=.1): e = np.ones(n, np.float32); na, nb = max(1, int(a * SR)), max(1, int(b * SR)); e[:na] = np.linspace(0, 1, na); e[-nb:] *= np.linspace(1, 0, nb); return e
tt = lambda d: np.arange(int(d * SR)) / SR
S = np.zeros(N, np.float32)
def put(t, x, g=1.0, buf=None):
    buf = S if buf is None else buf; i = int(t * SR); j = min(N, i + len(x))
    if 0 <= i < N: buf[i:j] += x[:j - i].astype(np.float32) * g
# ---------- sfx blocks ----------
def tick(t, g=.25): put(t, bp(noise(.02), 2500, 6000) * env(int(.02 * SR), .0005, .004), g)
def clock(t, g=.5): tick(t, g); d = .12; put(t, np.sin(2 * np.pi * 880 * tt(d)) * env(int(d * SR), .001, .03), g * .35); put(t + .09, np.sin(2 * np.pi * 660 * tt(d)) * env(int(d * SR), .001, .03), g * .25)
def swish(t, d=.5, g=.3, lo=500, hi=2600): n = int(d * SR); m = np.sin(np.linspace(0, np.pi, n)) ** 2 * (.7 + .3 * np.sin(2 * np.pi * 9 * tt(d))); put(t, bp(noise(d), lo, hi)[:n] * m, g)   # fin / water swish
def blup(t, g=.35, f=420): d = .16; x = np.sin(2 * np.pi * np.cumsum(f * (1 + 1.4 * tt(d) / d)) / SR) * env(int(d * SR), .004, .045); put(t, x, g)                      # bubble
def pop(t, g=.4): d = .12; x = np.sin(2 * np.pi * (300 + 900 * np.exp(-tt(d) * 40)) * tt(d)) * env(int(d * SR), .001, .03); put(t, x, g)
def thud(t, g=.8, f=70): d = .4; x = np.sin(2 * np.pi * (f + 60 * np.exp(-tt(d) * 25)) * tt(d)) * env(int(d * SR), .002, .1); put(t, x, g); put(t, bp(noise(.08), 200, 1500) * env(int(.08 * SR), .001, .02), g * .35)
def hollow(t, g=.3): put(t, bp(noise(.4), 250, 900) * env(int(.4 * SR), .002, .1), g); d = .5; put(t, np.sin(2 * np.pi * 150 * tt(d)) * env(int(d * SR), .002, .12), g * .8)
def paper(a, b, g=.2): d = b - a; n = int(d * SR); m = np.abs(np.sin(2 * np.pi * 4.1 * tt(d))) ** 4; put(a, bp(noise(d), 1500, 7000)[:n] * m * win(n), g)
def steps(a, b, rate=3, g=.3):
    t = a
    while t < b: put(t + rs.random() * .02, bp(noise(.09), 180, 1500) * env(int(.09 * SR), .003, .028), g * (.8 + rs.random() * .4)); t += 1 / rate
def bird(t, g=.1): d = .16; f = 3000 + 1100 * np.sin(np.linspace(0, np.pi, int(d * SR))) + rs.random() * 400; x = np.sin(np.cumsum(2 * np.pi * f / SR)) * win(int(d * SR), .02, .06); put(t, x, g)
def birds(a, b, g=.07, rate=.9):
    t = a
    while t < b:
        k = rs.integers(2, 5)
        for i in range(k): bird(t + i * .13, g * (.6 + rs.random() * .6))
        t += rs.exponential(1 / rate) + .5
def wind(a, b, g=.2, lo=150, hi=700): d = b - a; n = int(d * SR); m = .6 + .4 * np.sin(2 * np.pi * .23 * tt(d) + 1); put(a, bp(noise(d), lo, hi)[:n] * m * win(n, min(.8, d / 3), min(1.0, d / 3)), g)
def swell(a, b, g=.3, lo=300, hi=1800): d = b - a; n = int(d * SR); m = np.linspace(0, 1, n) ** 2; put(a, bp(noise(d), lo, hi)[:n] * m * win(n, .05, .25), g)
def rumble(a, b, g=.5, k0=.4, k1=1.0): d = b - a; n = int(d * SR); x = lpf(noise(d), 90)[:n] * 6 + .5 * np.sin(2 * np.pi * 38 * tt(d)) * (1 + .5 * np.sin(2 * np.pi * 3.1 * tt(d))); put(a, x * np.linspace(k0, k1, n) * win(n, min(.5, d / 4), min(.5, d / 4)), g)
def drone(a, b, g=.25, fs=(55, 82.4, 110.3)): d = b - a; n = int(d * SR); x = sum(np.sin(2 * np.pi * f * tt(d) + i) for i, f in enumerate(fs)) / len(fs) + .25 * lpf(noise(d), 200)[:n]; put(a, x * win(n, min(1.2, d / 3), min(1.0, d / 3)), g)
def bell(t, g=.3, f=392, d=3.2): x = tt(d); y = (np.sin(2 * np.pi * f * x) + .5 * np.sin(2 * np.pi * f * 2.76 * x) * np.exp(-x * 2.2) + .25 * np.sin(2 * np.pi * f * 5.4 * x) * np.exp(-x * 5)) * np.exp(-x * 1.3); y[:200] *= np.linspace(0, 1, 200); put(t, y, g)
def buzz(t, g=.25): 
    for k in (0, .2): d = .14; x = np.sign(np.sin(2 * np.pi * 150 * tt(d))) * win(int(d * SR), .005, .02); put(t + k, lpf(x, 900), g)
def flicker(a, b, g=.15):
    t = a
    while t < b: d = .03 + rs.random() * .08; put(t, hp(noise(d), 1500) * (np.sin(2 * np.pi * 100 * tt(d)) > 0), g * (.4 + rs.random())); t += d + rs.random() * .14
def heart(a, b, bpm=104, g=.6):
    t = a
    while t < b:
        for o, k in [(0, 1), (.16, .65)]: d = .25; x = np.sin(2 * np.pi * (45 + 20 * np.exp(-tt(d) * 30)) * tt(d)) * env(int(d * SR), .005, .08); put(t + o, x, g * k)
        t += 60 / bpm
def breath(t, d=1.6, g=.4): put(t, lpf(noise(d), 380) * win(int(d * SR), .5, .8), g)
def splashy(a, b, g=.3): d = b - a; n = int(d * SR); put(a, bp(noise(d), 400, 4500)[:n] * np.linspace(.2, 1, n) * (.7 + .3 * np.sin(2 * np.pi * 6 * tt(d))) * win(n, .2, .6), g)
def rattle(a, b, g=.2):
    t = a
    while t < b: put(t, bp(noise(.03), 900, 3500) * env(int(.03 * SR), .001, .008), g * (.5 + rs.random())); t += .05 + rs.random() * .07
def film(a, b, g=.06):
    t = a
    while t < b: tick(t, g); t += 1 / 16
def ping(t, g=.2, f=1320, dk=.25): d = .9; x = (np.sin(2 * np.pi * f * tt(d)) + .3 * np.sin(2 * np.pi * f * 2.01 * tt(d))) * env(int(d * SR), .003, dk); put(t, x, g)
# ---------- EPISODE: cue sheet (final clip time, seconds from story/tl.json) ----------
swish(.75, .7, .32); blup(1.55, .2)
birds(2.8, 7.9, .06); swish(2.9, .6, .22); swish(4.4, .5, .18); wind(5.28, 7.97, .1)
pop(8.0, .22); tick(8.4, .12)
swish(9.1, .6, .2); wind(9.03, 11.5, .08)
birds(11.5, 30.9, .05, .6); steps(11.6, 14.3, 3.2, .18); swish(12.6, .5, .18)
swish(14.5, .45, .25); blup(15.3, .22, 520)
steps(16.7, 18.4, 3.4, .2); swish(17.2, .4, .18)
bell(18.5, .1, 784, 1.2); pop(19.5, .22); swish(19.6, .4, .16); pop(20.42, .2); blup(20.7, .2, 300)
swish(21.5, .6, .22); blup(22.6, .2)
hollow(24.35, .5); swish(24.1, .3, .22)
paper(25.5, 27.9, .16); swish(26.0, .5, .16)
pop(28.1, .25); blup(29.0, .2, 600)
blup(29.9, .22, 700); ping(30.95, .1, 1175, .35); wind(30.92, 35.4, .09)
steps(32.6, 35.3, 3.0, .18); ping(32.55, .07, 880, .4)
thud(35.42, .5, 90); tick(35.45, .3); birds(35.5, 40.6, .04, .5)
buzz(38.0, .22); pop(38.02, .2); swish(39.5, .45, .16)
# night of choosing
for t0, lab in TL.get('hud', []) or []: pass
for t0 in [40.7, 47.05, 52.98, 56.42, 58.72, 60.98, 70.2]: clock(t0, .5)
for k in range(1, 7): tick(40.7 + k, .1)
wind(40.7, 48.3, .1); swish(42.0, .5, .14); paper(44.9, 46.6, .12)
bell(47.07, .3, 261.6, 4.0); bell(47.07, .12, 523.3, 3.0)
swell(48.4, 50.6, .26); wind(48.3, 56.4, .12, 300, 1400)
for i in range(46):
    t = 50.55 + rs.random() * 5.6; (swish(t, .25 + rs.random() * .35, .1 + rs.random() * .12, 600, 3200) if i % 3 else blup(t, .14 + rs.random() * .1, 350 + rs.random() * 500))
pop(54.4, .18); pop(55.0, .16); pop(55.6, .16)
wind(56.4, 61.0, .13, 150, 600); swish(57.0, .6, .14); swish(57.9, .6, .1)
pop(61.0, .12); blup(64.6, .16, 380)
film(65.78, 69.78, .05); rumble(67.2, 69.78, .22, .2, .8); wind(65.78, 69.78, .08)
# 02:41
rumble(71.3, 76.6, .32, .3, 1.0); ping(72.2, .05, 2200, .12); ping(72.9, .06, 2350, .12); ping(73.5, .06, 2100, .12)
blup(74.1, .25, 300); blup(74.9, .25, 260); blup(75.7, .28, 240); blup(76.3, .22, 280)
flicker(76.65, 77.7, .12)
drone(79.4, 83.6, .22); swell(80.6, 82.05, .16, 200, 900)
pop(82.1, .2); thud(82.3, .45, 55)
thud(83.6, .9, 48); drone(83.58, 92.3, .3, (41, 61.7, 82.6)); bell(83.62, .16, 130.8, 4.0)
splashy(86.0, 88.0, .3); rumble(86.0, 88.1, .5, .3, 1.0)
breath(88.05, 1.25, .5); blup(88.3, .15, 200)
rumble(89.33, 90.85, .6, .7, 1.0); rattle(89.35, 90.8, .2)
heart(90.85, 92.3, 112, .6)
thud(92.3, 1.0, 44); breath(92.5, 1.5, .35); drone(92.3, 95.5, .2, (36.7, 55, 73.4)); pop(94.15, .14)
swish(95.0, .45, .14)
birds(95.5, 100.5, .07, 1.1); wind(95.5, 100.5, .08); swish(96.0, .6, .16); pop(96.72, .32); blup(98.2, .16, 520)
ping(100.55, .12, 1047, .5); ping(100.7, .1, 1568, .5)
for k, ch in enumerate('ปลาของฉันชื่อ…'): tick(101.7 + k / 14, .16)
# ---------- music ----------
mus = np.zeros(N, np.float32); BPM = 96; beat = 60 / BPM; bar = beat * 4
def nf(n): return 440 * 2 ** ((n - 69) / 12)
def pluck(t, n, g=.25, dk=3.2, d=1.5):
    x = tt(d); f = nf(n); y = (np.sin(2 * np.pi * f * x) + .4 * np.sin(2 * np.pi * f * 2 * x) * np.exp(-x * 7) + .12 * np.sin(2 * np.pi * f * 4.02 * x) * np.exp(-x * 14)) * np.exp(-x * dk); y[:120] *= np.linspace(0, 1, 120); put(t, y, g, mus)
def padc(t0, d, notes, g=.05, cut=1300):
    n = int((d + .6) * SR); x = np.arange(n) / SR; y = np.zeros(n, np.float32)
    for m in notes:
        f = nf(m)
        for det in (-.25, .25): y += (np.sin(2 * np.pi * (f + det) * x) + .25 * np.sin(2 * np.pi * (f + det) * 2 * x + .4)).astype(np.float32)
    e = np.minimum(1, x / .7) * np.minimum(1, (n / SR - x) / .7); put(t0, lpf(y * e, cut), g, mus)
def bass(t, n, d, g=.16): x = tt(d); y = np.sin(2 * np.pi * nf(n) * x) * np.minimum(1, x / .03) * np.exp(-x * 1.2); put(t, y, g, mus)
MAJ = [[48, 52, 55, 59], [45, 48, 52, 55], [41, 45, 48, 52], [43, 47, 50, 53]]          # Cmaj7 Am7 Fmaj7 G
MIN = [[45, 48, 52, 57], [41, 45, 48, 52], [38, 41, 45, 50], [40, 44, 47, 52]]          # Am F Dm E
ARP = [0, 2, 1, 3, 2, 3, 1, 2]
MELA = [[84, 0, 79, 0, 76, 79, 0, 0], [81, 0, 76, 0, 72, 76, 0, 0], [81, 0, 77, 0, 72, 77, 79, 0], [83, 0, 79, 0, 74, 0, 0, 0]]
def secA(a, b, k0=1.0, mel=True, arp=True):
    t = a; bi = 0
    while t < b - .1:
        ch = MAJ[bi % 4]; padc(t, bar, [m for m in ch], .028 * k0); bass(t, ch[0] - 12, bar * .9, .13 * k0)
        for i in range(8):
            tn = t + i * beat / 2
            if tn >= b: break
            if arp: pluck(tn, ch[ARP[i]] + 12, (.2 if i % 4 == 0 else .13) * k0)
            if mel and bi % 2 == 0 and MELA[(bi // 2) % 4][i]: pluck(tn, MELA[(bi // 2) % 4][i], .12 * k0, 2.2, 2.0)
        t += bar; bi += 1
def secC(a, b, k0=1.0):
    t = a; bi = 0
    while t < b - .1:
        ch = MIN[bi % 4]; padc(t, bar, ch, .034 * k0, 1000); bass(t, ch[0] - 12, bar * .9, .12 * k0)
        for i in (0, 3, 6):
            tn = t + i * beat / 2
            if tn < b: pluck(tn, ch[[3, 1, 2][i // 3]] + 12, .15 * k0, 1.8, 2.4)
        t += bar; bi += 1
def secD(a, b, k0=1.0):
    t = a; i = 0
    while t < b: pluck(t, 45 if i % 8 else 33, (.14 if i % 2 == 0 else .08) * k0 * min(1, .5 + (t - a) / (b - a)), 6, .5); t += beat / 2; i += 1
    padc(a, b - a, [45, 52, 59, 60], .03 * k0, 900); padc((a + b) / 2, (b - a) / 2, [46, 53, 64], .022 * k0, 1100)
# ---------- EPISODE: music sections. secA = bright major arp (everyday world), secC = minor (something is wrong), secD = low pulse (the reveal) ----------
secA(.35, 35.4); secA(35.4, 40.7, .8, mel=False)
secA(40.7, 48.3, .75, mel=False); padc(48.3, 8.1, [60, 64, 67, 71, 74], .03, 2200); secA(48.3, 56.42, 1.0)
secC(56.42, 69.7); secC(70.25, 76.6, .8)
secD(79.4, 92.25)
secA(95.6, 100.6, .9); padc(100.6, 2.6, [48, 55, 60, 64, 67], .04); pluck(100.6, 72, .2, 1.4, 2.6); pluck(100.6, 60, .2, 1.4, 2.6); pluck(100.9, 76, .16, 1.4, 2.4); pluck(101.2, 79, .16, 1.4, 2.2)
# ---------- EPISODE: music gates [(from, to, level)] = build-up pauses where the music drops out ----------
gate = np.ones(N, np.float32)
for a0, b0, lvl in [(69.6, 70.25, 0), (76.55, 79.35, 0), (92.25, 95.5, 0), (65.78, 69.6, .6)]: g1 = np.clip(np.maximum((a0 - T) / .3, (T - b0) / .5), 0, 1); gate *= (lvl + (1 - lvl) * g1).astype(np.float32)
mus *= gate; mus *= np.clip((END - T) / 1.2, 0, 1).astype(np.float32)
# ---------- mix ----------
vo = rd('story/vo_final.wav')[:N]; vo = np.pad(vo, (0, N - len(vo)))
def rms(x, m=None): x = x if m is None else x[m]; x = x[np.abs(x) > 1e-4]; return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
ve = lpf(np.abs(vo), 6); vk = np.clip(ve / (ve.max() * .25 + 1e-9), 0, 1)
vdb = rms(vo); S *= 10 ** ((vdb - 11.5 - rms(S)) / 20); mus *= 10 ** ((vdb - 15.5 - rms(mus)) / 20)
sfx_bus = S * (1 - .3 * vk); music = mus * (1 - .4 * vk)
room = lpf(noise(END), 300)[:N] * .012
# EPISODE: the dead-silent black beat (set both times equal to disable)
black = np.clip(np.maximum((69.78 - T) / .08, (T - 70.18) / .04), 0, 1).astype(np.float32)   # the black beat is dead silent
print('rms dB  vo %.1f  sfx %.1f  music %.1f' % (vdb, rms(sfx_bus), rms(music)))
for name, extra in [('mix-nomusic', 0), ('mix-music', 1)]:
    mix = (vo + sfx_bus + room + extra * music) * black; mix = np.tanh(mix / max(1e-6, np.abs(mix).max()) * 1.05) * .92
    w = wave.open(f'story/{name}.wav', 'w'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); x2 = np.stack([mix, mix], 1); w.writeframes((np.clip(x2, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
print('ok')
