"""Mix VO + SFX cues + ducked BGM -> mix.wav (-14 LUFS). Every SFX file used once (asserted).
Each SFX: loaded, trimmed to its active part (tail below -45 dB cut, 20 ms fade) so no hiss tails, peak-normalised, x gain.
python audio.py  -> mix.wav, sfx.wav, cues_used.json, prints noise-floor report per SFX"""
import os, json, subprocess, re, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
SR = 48000
TL = json.loads(open(os.path.join(HERE, 'stage', 'timeline.js'), encoding='utf-8').read().split('=', 1)[1].rstrip().rstrip(';'))
END = TL['end']; N = int(END * SR)
P = TL['phrases']; ps = lambda i: P[i]['start']
cut = {s.get('name') or f"{s['src']}@{s['t0']}": s['t0'] for s in TL['shots']}
T = [s['t0'] for s in TL['shots']]
sc = lambda n: next(s['t0'] for s in TL['shots'] if s.get('name') == n)
E = r'E:\VideoStudio\01_Affiliate\goojodoq_fb058\styles\_engine_ugc\sfx'
D = r'D:\Tools\sound'; DS = D + r'\sound effect 2026-20260630T064845Z-3-001\sound effect 2026'
B = D + r'\effect\button'; TR = D + r'\effect\transition'
MUSIC = r'E:\VideoStudio\01_Affiliate\goojodoq_fb058\music\cand\playful_funky.mp3'
snap = sc('charge') + max(.45, ps(14) + .95 - sc('charge'))
cta = sc('cta')
# (time sound LANDS, file, gain, align)  align: onset | peak | start
CUES = [
    (0.00, E + r'\ding.mp3', .30, 'start'),
    (0.05, DS + r'\cell phone vibration sound effect\cell phone vibration sound effect.wav', .22, 'start', 1.5),
    (ps(1), E + r'\breast-twitch.mp3', .30, 'onset'),
    (ps(1) + .35, E + r'\awkward-pause.mp3', .22, 'onset'),
    (T[1], E + r'\whoosh\whoosh41.wav', .26, 'whoosh'),
    (T[2], E + r'\click.mp3', .30, 'onset'),
    (T[3], E + r'\riser.mp3', .30, 'peak'),
    (T[3], E + r'\whoosh\whoosh3.wav', .26, 'whoosh'),
    (T[3] + .55, DS + r'\BELLS\CHIME2.WAV', .16, 'onset'),
    (T[4], E + r'\whoosh\whoosh42.wav', .26, 'whoosh'),
    (T[5], TR + r'\Swoosh SFX 1.mp3', .22, 'whoosh'),
    (ps(6) + .6, B + r'\pop 1.mp3', .26, 'onset'),
    (T[6], E + r'\whoosh\whoosh43.wav', .24, 'whoosh'),
    (T[6] + .12, B + r'\Pop up 1.mp3', .22, 'onset'),
    (T[6] + .62, B + r'\Pop up 2.mp3', .22, 'onset'),
    (T[6] + 1.10, B + r'\Pop up 3.mp3', .22, 'onset'),
    (T[7], E + r'\whoosh\whoosh44.wav', .24, 'whoosh'),
    (T[7] + .6, B + r'\HIGHPOP.WAV', .22, 'onset'),
    (T[8], E + r'\whoosh\whoosh49.wav', .24, 'whoosh'),
    (ps(9), B + r'\pop 2.mp3', .22, 'onset'),
    (ps(9) + .75, B + r'\pop 3.mp3', .22, 'onset'),
    (ps(9) + 1.45, B + r'\pop 4.mp3', .22, 'onset'),
    (T[9], TR + r'\Swoosh SFX 2.mp3', .22, 'whoosh'),
    (T[10], E + r'\whoosh\whoosh7.wav', .20, 'whoosh'),
    (T[10] + .25, DS + r'\BELLS\CHIME1.WAV', .12, 'onset'),
    (T[11], TR + r'\Swip 01.wav', .22, 'whoosh'),
    (T[12], TR + r'\Swoosh SFX 3.mp3', .22, 'whoosh'),
    (T[12] + 1.15, DS + r'\BELLS\CHIME3.WAV', .14, 'onset'),
    (T[13], TR + r'\Swoosh SFX 4.mp3', .22, 'whoosh'),
    (snap, E + r'\hollow-hit.mp3', .30, 'onset'),
    (T[14], TR + r'\Swoosh SFX 5.mp3', .22, 'whoosh'),
    (T[14] + .08, B + r'\DBLPOP.WAV', .20, 'onset'),
    (T[14] + .45, B + r'\CARTPOP.WAV', .20, 'onset'),
    (T[15], E + r'\whoosh\whoosh8.wav', .20, 'whoosh'),
    (ps(17) + .35, E + r'\pokeball.mp3', .30, 'onset'),
    (T[17], TR + r'\Swoosh SFX 6.mp3', .22, 'whoosh'),
    (cta, TR + r'\Swoosh SFX 7.mp3', .26, 'whoosh'),
    (cta + .1, DS + r'\BELLS\CHIME0.WAV', .16, 'onset'),
    (cta + .25, B + r'\Click 1.mp3', .24, 'onset'),
    (END - .5, E + r'\awkward-spring.mp3', .26, 'onset'),
]

def load(p, maxdur=None):
    a = ['ffmpeg', '-v', 'error', '-i', p]
    if maxdur: a += ['-t', str(maxdur)]
    x = np.frombuffer(subprocess.run(a + ['-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).copy()
    return x
def lufs(path):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', path, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1])

files = [c[1] for c in CUES]
dup = {f for f in files if files.count(f) > 1}
assert not dup, f'SFX used twice: {dup}'
sfx = np.zeros(N, np.float32); used = []
for c in CUES:
    t, f, g, al = c[:4]; md = c[4] if len(c) > 4 else None
    x = load(f, md)
    x /= (np.abs(x).max() + 1e-9)
    a = np.abs(x); thr = 10 ** (-45 / 20)
    nzi = np.where(a > thr)[0]; x = x[nzi[0]:nzi[-1] + 1]
    # noise floor: 10th percentile of 20 ms RMS windows inside the kept part
    F = int(.02 * SR); rms = np.array([np.sqrt(np.mean(x[i:i + F] ** 2)) for i in range(0, max(1, len(x) - F), F)])
    floor = 20 * np.log10(np.percentile(rms, 10) + 1e-9)
    fo = min(len(x), int(.02 * SR)); x[-fo:] *= np.linspace(1, 0, fo)
    if md: fo2 = int(.25 * SR); x[-fo2:] *= np.linspace(1, 0, fo2)
    a = np.abs(x)
    if al == 'peak': off = int(np.argmax(a))
    elif al == 'onset': off = int(np.argmax(a > .3 * a.max()))
    elif al == 'whoosh': off = int(np.argmax(a)) if np.argmax(a) < .35 * SR else int(.18 * SR)
    else: off = 0
    i = int(t * SR) - off
    if i < 0: x = x[-i:]; i = 0
    x = x[:N - i]; sfx[i:i + len(x)] += x * g
    used.append({'t': round(t, 2), 'file': os.path.basename(f), 'gain': g, 'floor_db': round(float(floor), 1)})
for u in used: print(f"{u['t']:6.2f}  {u['file']:28s} g{u['gain']:.2f} floor {u['floor_db']} dBFS")
json.dump(used, open(os.path.join(HERE, 'cues_used.json'), 'w'), indent=1)

vo = load(os.path.join(ROOT, 'vo.wav')); v = np.zeros(N, np.float32); v[:min(N, len(vo))] = vo[:N]
mus = load(MUSIC); m = np.zeros(N, np.float32); m[:min(N, len(mus))] = mus[:N]
fo = int(1.2 * SR); m[-fo:] *= np.linspace(1, 0, fo)
# loudness-match stems: VO -> -16 LUFS, music -> -31 LUFS, then duck music 4 dB under speech
def wav(path, x):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'pcm_s16le', path], input=x.astype(np.float32).tobytes())
tmp = os.path.join(HERE, '_tmp.wav')
wav(tmp, v); v *= 10 ** ((-16 - lufs(tmp)) / 20)
wav(tmp, m); m *= 10 ** ((-29 - lufs(tmp)) / 20)
F = int(.05 * SR); env = np.repeat([np.sqrt(np.mean(v[i:i + F] ** 2)) for i in range(0, N, F)], F)[:N]
speech = (env > 10 ** (-40 / 20)).astype(np.float32)
k = int(.25 * SR); sm = np.convolve(speech, np.ones(k) / k, 'same')
m *= 10 ** (-4 * sm / 20)
# SFX bus: keep its loudest moments ~8 dB under the VO peaks
sfx *= 0.55
mix = v + m + sfx
wav(os.path.join(HERE, 'sfx.wav'), sfx); wav(tmp, mix)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:linear=true', '-ar', str(SR), '-ac', '2',
                os.path.join(HERE, 'mix_pre.wav')], check=True)
# second pass to land exactly
l = lufs(os.path.join(HERE, 'mix_pre.wav'))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(HERE, 'mix_pre.wav'), '-af', f'volume={-14 - l:.2f}dB,alimiter=limit=0.89:level=false',
                '-c:a', 'pcm_s16le', os.path.join(HERE, 'mix.wav')], check=True)
os.remove(tmp)
print('mix LUFS', lufs(os.path.join(HERE, 'mix.wav')))
