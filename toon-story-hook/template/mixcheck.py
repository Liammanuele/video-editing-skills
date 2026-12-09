# python mixcheck.py [final.mp4] -> stem balance (400 ms windows) + noise floor of the final in the quiet gaps + HF (>8 kHz) level
import sys, subprocess, json, numpy as np, soundfile as sf
from numpy.fft import rfft, irfft, rfftfreq
SR = 48000; w = int(.4 * SR)
def rms_db(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
def wins(x): n = len(x) // w; return np.array([rms_db(x[i * w:(i + 1) * w]) for i in range(n)])
v, _ = sf.read('mix/voice.wav'); s, _ = sf.read('mix/sfx.wav'); b, _ = sf.read('mix/bgm.wav')
V, S, B = wins(v), wins(s), wins(b); talk = V > -35
print('voice RMS (talking windows) median %.1f dBFS' % np.median(V[talk]))
print('SFX loudest 400ms window %.1f dBFS -> %.1f dB under voice median' % (S.max(), np.median(V[talk]) - S.max()))
print('SFX windows louder than (voice median - 10 dB): %d of %d' % ((S > np.median(V[talk]) - 10).sum(), len(S)))
print('BGM under voice (talking windows) median %.1f dB, min gap %.1f dB' % (np.median(V[talk] - B[talk]), (V[talk] - B[talk]).min()))
print('BGM loudest window %.1f dBFS (%.1f dB under voice median)' % (B.max(), np.median(V[talk]) - B.max()))
if len(sys.argv) > 1:
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True); m = np.frombuffer(r.stdout, np.float32).astype(float)
    T = json.load(open('timing.json', encoding='utf-8')); g = T['groups']
    gaps = [(g[i][2] + .05, g[i + 1][1] - .05) for i in range(len(g) - 1) if g[i + 1][1] - g[i][2] > .3]
    X = rfft(m); f = rfftfreq(len(m), 1 / SR); hf = irfft(X * (f > 8000), len(m)); lf = irfft(X * (f < 60), len(m))
    print('quiet gaps (between voice groups): start-end  full RMS  >8kHz RMS  <60Hz RMS')
    for a, z in gaps:
        i, j = int(a * SR), int(z * SR); print('  %5.2f-%5.2f  %6.1f  %6.1f  %6.1f dBFS' % (a, z, rms_db(m[i:j]), rms_db(hf[i:j]), rms_db(lf[i:j])))
    i, j = int(46.75 * SR), int(46.95 * SR); print('  tail 46.75-46.95 full RMS %.1f dBFS' % rms_db(m[i:j]))
