#!/usr/bin/env python3
"""tools/audio.py <project> <info.json> -> <project>/out/mix_music.wav + mix_nomusic.wav
Runs <project>/cues.py with the timeline, then balances stems to fixed LUFS targets
(music bed -21, SFX -19, ambience -33) so the no-music version keeps identical SFX levels."""
import sys, os, json, struct, subprocess, re
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'engine'))
import numpy as np, audio_lib as A
proj, info = sys.argv[1], json.load(open(sys.argv[2]))
A.setdur(info['dur']); shots = info['shots']
out = os.path.join(proj, 'out'); os.makedirs(out, exist_ok=True)
ns = {k: getattr(A, k) for k in dir(A) if not k.startswith('__')}
ns.update(dict(shots=shots, music=A.z(), sfx=A.z(), amb=A.z(), N=A.N, DUR=A.DUR,
               S=lambda i: shots[i]['s'], find=lambda sc, k=0: [s for s in shots if s['scene'] == sc][k]['s']))
exec(open(os.path.join(proj, 'cues.py')).read(), ns)
def write(name, x):
    d = x.astype('<f4').T.copy().tobytes()
    with open(name, 'wb') as fh:
        fh.write(b'RIFF' + struct.pack('<I', 36 + len(d)) + b'WAVEfmt ' + struct.pack('<IHHIIHH', 16, 3, 2, A.SR, A.SR * 8, 8, 32) + b'data' + struct.pack('<I', len(d)) + d)
def lufs(path):
    r = subprocess.run(['ffmpeg', '-nostats', '-i', path, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    m = re.findall(r'I:\s+(-?[\d.]+) LUFS', r); return float(m[-1]) if m else -70
G = {}
for name, target in (('music', -21), ('sfx', -19), ('amb', -33)):
    p = os.path.join(out, f'stem_{name}.wav'); write(p, ns[name]); l = lufs(p)
    G[name] = 10 ** ((target - l) / 20) if l > -60 else 1.0; print(f'{name}: {l:.1f} LUFS -> {target}')
write(os.path.join(out, 'mix_music.wav'), ns['music'] * G['music'] + ns['sfx'] * G['sfx'] + ns['amb'] * G['amb'])
write(os.path.join(out, 'mix_nomusic.wav'), ns['sfx'] * G['sfx'] + ns['amb'] * G['amb'])
print('audio ok')
