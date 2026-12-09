# python vo.py  -> vo/<md5>.mp3 cache (ElevenLabs, one call per sentence GROUP so the voice flows),
#                  vo-final.wav (trimmed groups + build-up gaps, atempo) + timing.json (caption spans from char alignment)
# lines.json: say = "|" caption break (not spoken), " " = spoken phrase break, *gold*, [red pill]; gap = silence after the group (s)
import json, os, sys, base64, hashlib, subprocess, urllib.request, urllib.error, winreg
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
VOICE = 'gbZNaSxK771GgOTJIKRB'; MODEL = os.environ.get('VO_MODEL', 'eleven_v3'); SR = 44100
TEMPO = float(os.environ.get('VO_TEMPO', '1.08')); LEAD = .15; TAIL = .9
SHOW = {'เก้าเปอร์เซ็นต์': '9%', 'สามหมื่น': '30,000'}   # caption display for spoken numbers
def key():
    k = os.environ.get('ELEVENLABS_API_KEY')
    if k: return k
    with winreg.OpenKey(winreg.HKEY_CURRENT_USER, 'Environment') as r: return winreg.QueryValueEx(r, 'ELEVENLABS_API_KEY')[0]
def tts(text):
    h = hashlib.md5((MODEL + VOICE + text).encode()).hexdigest()[:12]; mp, js = f'vo/{h}.mp3', f'vo/{h}.json'
    if not os.path.isfile(mp):
        body = {'text': text, 'model_id': MODEL, 'language_code': 'th', 'voice_settings': {'stability': 0.5, 'similarity_boost': 0.8}}
        rq = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_192',
                                    data=json.dumps(body).encode(), headers={'xi-api-key': key(), 'Content-Type': 'application/json'})
        try: r = json.load(urllib.request.urlopen(rq, timeout=180))
        except urllib.error.HTTPError as e: print('HTTP', e.code, e.read()[:300]); sys.exit(1)
        open(mp, 'wb').write(base64.b64decode(r['audio_base64']))
        json.dump(r.get('alignment') or r.get('normalized_alignment'), open(js, 'w', encoding='utf-8'), ensure_ascii=False)
        print('tts', h, text)
    return mp, json.load(open(js, encoding='utf-8'))
def load(p):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True)
    return np.frombuffer(r.stdout, np.float32).copy()
def trim(a):
    w = int(.01 * SR); e = np.sqrt(np.convolve(a * a, np.ones(w) / w, 'same')); on = np.where(e > 10 ** (-42 / 20))[0]
    return max(0, on[0] - int(.03 * SR)), min(len(a), on[-1] + int(.08 * SR))
plain = lambda s: s.replace('*', '').replace('[', '').replace(']', '')
os.makedirs('vo', exist_ok=True)
lines = json.load(open('lines.json', encoding='utf-8'))
out = [np.zeros(int(LEAD * SR), np.float32)]; t = LEAD; T = {'groups': [], 'caps': []}
for L in lines:
    segs = L['say'].split('|'); text = plain(''.join(segs))
    mp, al = tts(text); a = load(mp); s, e = trim(a); seg = a[s:e].copy(); n = int(.01 * SR); seg[:n] *= np.linspace(0, 1, n); seg[-n:] *= np.linspace(1, 0, n)
    st = al['character_start_times_seconds']; chars = ''.join(al['characters'])
    if chars != text: print('WARN alignment differs', L['id'], repr(chars))
    d = len(seg) / SR; pos = 0; starts = []
    for sg in segs:
        p = plain(sg); i = pos + (len(p) - len(p.lstrip())); starts.append(i); pos += len(p)
    cs = [max(0., st[min(i, len(st) - 1)] - s / SR) for i in starts]; cs[0] = 0.
    for j, sg in enumerate(segs):
        cap = sg.strip()
        for k, v in SHOW.items(): cap = cap.replace(k, v)
        T['caps'].append([t + cs[j], t + (cs[j + 1] if j + 1 < len(segs) else d), cap, L['id']])
    T['groups'].append([L['id'], t, t + d]); out.append(seg); t += d
    g = L.get('gap', .2); out.append(np.zeros(int(g * SR), np.float32)); t += g
out.append(np.zeros(int(TAIL * SR), np.float32)); y = np.concatenate(out); sf.write('vo-gap.wav', y, SR)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'vo-gap.wav', '-af', f'atempo={TEMPO}', '-ar', '48000', 'vo-final.wav'], check=True)
sc = lambda v: round(v / TEMPO, 3)
T['groups'] = [[i, sc(a), sc(b)] for i, a, b in T['groups']]; T['caps'] = [[sc(a), sc(b), c, g] for a, b, c, g in T['caps']]
T['dur'] = sc(len(y) / SR); json.dump(T, open('timing.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('dur', T['dur'])
for c in T['caps']: print(f'{c[0]:6.2f} {c[1]:6.2f} {c[3]} {c[2]}')
