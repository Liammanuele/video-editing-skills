#!/usr/bin/env python3
"""cute-pastel-product-review-short audio. SFX = the viral-story palette (real files in sfx/, no synth SFX) + soft pluck music, mixed to -14 LUFS.
usage: audio.py project.json   -> sfx.wav, music.wav, mix_music.wav, mix_nomusic.wav
project.json "cues": [{"t": time expression (see engine/timing.py) where the sound LANDS, "sound": name, "gain"?}]
sound names: ding, riser, click, awkward, pokeball, awkward-spring, awkward-pause, breast-twitch, hollow-hit, duck-quack,
"whoosh" (auto-rotates whoosh/*.wav, never the same file twice in a row) or "whoosh:whoosh8.wav".
Every file is peak-normalised, sfx bus x0.7. Pattern: ding at 0.00 = the opening sound | riser lands on the
cut out of the hook into the first explanation shot | click on 3-5 topic turns | whoosh on section changes, not every cut |
awkward-spring/awkward-pause on a fail moment | awkward OR pokeball (alternate between clips) on the summary/reveal line |
breast-twitch only on punch-in zooms | duck-quack only when something is really funny."""
import json, os, sys, subprocess, numpy as np, wave, itertools
SKD = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(SKD, 'engine'))
from timing import Timing
PJ = os.path.abspath(sys.argv[1]); TM = Timing(PJ); ROOT = TM.root; P = TM.P; SK = os.path.join(SKD, 'assets')
SR = 44100; T = TM.end; N = int(SR * T)
GAIN = dict(ding=.45, riser=.5, click=.5, awkward=.6, pokeball=.6, whoosh=.55); GAIN.update(P.get('sfx_gains', {}))
def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True).stdout
    x = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
    return x / (np.abs(x).max() + 1e-9)          # peak-normalise every file like the viral engine (riser/pokeball files are -15/-21 dB)
def peak(x): return int(np.argmax(np.abs(x))) / SR
def onset(x): a = np.abs(x); return int(np.argmax(a > .3 * a.max())) / SR
WH = sorted(os.listdir(os.path.join(SK, 'sfx', 'whoosh'))); rot = itertools.cycle(WH); last = None
buf = np.zeros(N); log = []
for c in sorted([dict(c, t=TM.t(c['t'])) for c in P.get('cues', [])], key=lambda c: c['t']):
    s = c['sound']
    if s == 'whoosh':
        f = next(rot)
        if f == last: f = next(rot)
        s = 'whoosh:' + f
    path = os.path.join(SK, 'sfx', 'whoosh', s[7:]) if s.startswith('whoosh:') else os.path.join(SK, 'sfx', s + '.mp3')
    x = load(path)
    al = c.get('align', 'peak' if s == 'riser' else 'onset')   # viral engine: riser PEAKS on t, every other sound HITS (onset) on t
    if s.startswith('whoosh:') and 'align' not in c: start = c['t'] - .18
    else: start = c['t'] - (peak(x) if al == 'peak' else onset(x))
    g = c.get('gain', GAIN.get(s.split(':')[0], .6))
    if start < 0: x = x[int(-start * SR):]; start = 0
    i = int(start * SR); x = x[:N - i]; buf[i:i + len(x)] += x * g
    if s.startswith('whoosh:'): last = s[7:]
    log.append({'t': c['t'], 'sound': s, 'file_start': round(start, 2)})
json.dump(log, open(os.path.join(ROOT, 'sfx_cues.json'), 'w'), indent=1)
for l in log: print(f"cue {l['sound']:22s} lands {l['t']:.2f}s")
# music: soft pluck lofi bed (own-made), ducked under the VO
rng = np.random.default_rng(1)
def env(n, a, d): t = np.arange(n) / SR; return np.minimum(t / a, 1) * np.exp(-t / d)
def put(b, t0, x, g): i = int(t0 * SR); x = x[:len(b) - i]; b[i:i + len(x)] += x * g
M = P.get('music', {}); beat = 60 / M.get('bpm', 100); ch = [[48, 52, 55, 59, 64], [45, 48, 52, 55, 60], [41, 45, 48, 52, 57], [43, 47, 50, 52, 59]]; mus = np.zeros(N)
mt = lambda m: 440 * 2 ** ((m - 69) / 12)
def pluck(f, dur, g): n = int(dur * SR); t = np.arange(n) / SR; return g * (np.sin(2 * np.pi * f * t) + .3 * np.sin(4 * np.pi * f * t) + .1 * np.sin(6 * np.pi * f * t)) * env(n, .005, .35)
b = 0; t = 0.0
while t < T:
    c = ch[(b // 4) % 4]
    for k, m in enumerate(c[1:]):
        if b % 2 == 0 or k % 2: put(mus, t, pluck(mt(m + 12), .9, .12), 1)
    if b % 2 == 0:
        put(mus, t, pluck(mt(c[0]), 1.2, .25), 1); n = int(.25 * SR); tt = np.arange(n) / SR
        put(mus, t, np.sin(2 * np.pi * np.cumsum(60 + 80 * np.exp(-tt * 30)) / SR) * env(n, .001, .08), .5)
    put(mus, t + beat / 2, rng.normal(0, 1, int(.05 * SR)) * env(int(.05 * SR), .0005, .01), .06); b += 1; t += beat
mus[-int(1.2 * SR):] *= np.linspace(1, 0, int(1.2 * SR))
def save(x, p): x = np.clip(x, -1, 1); w = wave.open(p, 'w'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
j = lambda n: os.path.join(ROOT, n); save(buf, j('sfx.wav')); save(mus / max(1e-9, np.abs(mus).max()) * .5, j('music.wav'))
vo = os.path.join(ROOT, P['vo']); g = M.get('gain', .22)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', vo, '-i', j('sfx.wav'), '-filter_complex', f'[0]aresample=44100,apad=whole_dur={T}[v];[1]volume=0.7[s];[v][s]amix=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100[a]', '-map', '[a]', '-t', str(T), j('mix_nomusic.wav')], check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', vo, '-i', j('sfx.wav'), '-i', j('music.wav'), '-filter_complex', f'[0]aresample=44100,apad=whole_dur={T},asplit[v][sc];[2]volume={g}[m];[m][sc]sidechaincompress=threshold=0.05:ratio=4:attack=20:release=250[md];[1]volume=0.7[s];[v][s][md]amix=3:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100[a]', '-map', '[a]', '-t', str(T), j('mix_music.wav')], check=True)
print('mix_music.wav + mix_nomusic.wav ok')
