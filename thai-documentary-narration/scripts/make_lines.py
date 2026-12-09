"""Per-line Thai TTS with self-placed gaps (thai-documentary-narration).
usage: python make_lines.py script.txt OUTDIR --name NAME --provider eleven|vdo --voice ID [--female] [--tag "[conversational] "]
       [--instruct "calm documentary narrator"] [--redo 3 7]
script.txt rows: "gap | text"  ({p} particle, {q} question particle; lines starting # are comments)
ElevenLabs key: env ELEVENLABS_API_KEY. VDO Studio key: read from ~/.claude.json at run time, never printed.
Writes OUTDIR/vo_NAME.mp3, OUTDIR/islands_NAME.json, OUTDIR/lines_NAME.json (the exact spoken texts) and caches parts in OUTDIR/parts_NAME/."""
import os, sys, json, time, hashlib, argparse, subprocess, urllib.request
import numpy as np
ap = argparse.ArgumentParser()
ap.add_argument('script'); ap.add_argument('out'); ap.add_argument('--name', required=True)
ap.add_argument('--provider', default='eleven'); ap.add_argument('--voice', required=True)
ap.add_argument('--female', action='store_true'); ap.add_argument('--tag', default='')
ap.add_argument('--instruct', default=''); ap.add_argument('--redo', nargs='*', type=int, default=[])
ap.add_argument('--model', default='eleven_v3'); ap.add_argument('--stability', type=float, default=0.5)
a = ap.parse_args()
P, Q = ('ค่ะ', 'คะ') if a.female else ('ครับ', 'ครับ')
rows = []; TAGS = []; cur = a.tag   # '# @tag [low voice] ' switches the ElevenLabs style tag for the lines below ('# @tag -' = back to --tag)
for l in open(a.script, encoding='utf-8'):
    l = l.strip()
    if l.startswith('# @tag'):
        v = l[6:].strip(); cur = a.tag if v in ('', '-') else v + ' '; continue
    if not l or l.startswith('#'): continue
    g, t = l.split('|', 1)
    rows.append((float(g), t.strip().replace('{p}', P).replace('{q}', Q))); TAGS.append(cur)
pd = os.path.join(a.out, f'parts_{a.name}'); os.makedirs(pd, exist_ok=True)
rr_f = os.path.join(pd, 'reroll.json'); RR = json.load(open(rr_f)) if os.path.exists(rr_f) else {}
for k in a.redo: RR[str(k)] = RR.get(str(k), 0) + 1
json.dump(RR, open(rr_f, 'w'))

def eleven(text, out, seed, tag):
    body = json.dumps({'text': tag + text, 'model_id': a.model, 'language_code': 'th', 'seed': seed,
                       'voice_settings': {'stability': a.stability, 'similarity_boost': 0.8}}).encode()
    r = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{a.voice}?output_format=mp3_44100_128', body,
                               {'xi-api-key': os.environ['ELEVENLABS_API_KEY'], 'Content-Type': 'application/json'})
    open(out, 'wb').write(urllib.request.urlopen(r, timeout=180).read())

_vdo = {}
def _vinit():
    if _vdo: return
    _vdo['auth'] = json.load(open(os.path.expanduser('~/.claude.json'), encoding='utf-8'))['mcpServers']['vdo-studio']['headers']['Authorization']
    _vdo['url'] = 'https://159-65-6-213.sslip.io/mcp'; _vdo['sid'] = None; _vdo['id'] = 0
    rpc('initialize', {'protocolVersion': '2025-03-26', 'capabilities': {}, 'clientInfo': {'name': 'narration', 'version': '1'}})
    rpc('notifications/initialized', None, True)
def _tool(name, args):
    return [json.loads(c['text']) for c in rpc('tools/call', {'name': name, 'arguments': args})['result']['content']]
def vdo_batch(todo):
    """todo: list of (text, out, seed). The server is a shared FIFO queue (video jobs too), so submit every
    missing line at once, reuse finished jobs with the same text+voice, and wait for status 'done' only
    (audio_url can be present before the job runs)."""
    _vinit()
    done = {(j.get('text'), j.get('params', {}).get('voice_id')): j for j in _tool('list_jobs', {})
            if j.get('kind') == 'tts' and j.get('status') in ('done', 'queued', 'running')}
    jobs = {}
    for text, out, seed in todo:
        j = done.get((text, a.voice))
        if not j:
            args = {'text': text, 'voice_id': a.voice, 'seed': seed}
            if a.instruct: args['instruct'] = a.instruct
            j = _tool('make_voice', args)[0]
        jobs[j['id']] = out
    t0 = time.time()
    while jobs and time.time() - t0 < 90 * 60:
        for jid, out in list(jobs.items()):
            j = _tool('get_job', {'job_id': jid})[0]
            if j.get('status') == 'done':
                open(out, 'wb').write(urllib.request.urlopen(j['audio_url'], timeout=120).read()); del jobs[jid]
                print('vdo done', os.path.basename(out), flush=True)
            elif j.get('status') in ('error', 'failed', 'cancelled'): raise RuntimeError(f'vdo job {jid}: {j.get("error")}')
        if jobs: time.sleep(20)
    if jobs: raise RuntimeError(f'vdo: {len(jobs)} job(s) still waiting after 90 min; run again later (finished jobs are reused)')

def rpc(method, params, notify=False):
    body = {'jsonrpc': '2.0', 'method': method}
    if params is not None: body['params'] = params
    if not notify: _vdo['id'] += 1; body['id'] = _vdo['id']
    h = {'Authorization': _vdo['auth'], 'Content-Type': 'application/json', 'Accept': 'application/json, text/event-stream'}
    if _vdo['sid']: h['Mcp-Session-Id'] = _vdo['sid']
    r = urllib.request.urlopen(urllib.request.Request(_vdo['url'], json.dumps(body).encode(), h), timeout=300)
    _vdo['sid'] = r.headers.get('Mcp-Session-Id') or _vdo['sid']; txt = r.read().decode('utf-8')
    if notify or not txt.strip(): return None
    if r.headers.get('Content-Type', '').startswith('text/event-stream'):
        txt = [l[5:].strip() for l in txt.splitlines() if l.startswith('data:')][-1]
    return json.loads(txt)

def part(k, txt):
    n = RR.get(str(k), 0); ext = 'wav' if a.provider == 'vdo' else 'mp3'
    return os.path.join(pd, f'L{k:02d}_{hashlib.sha1((a.voice + TAGS[k] + a.instruct + txt + str(n)).encode()).hexdigest()[:8]}.{ext}'), n * 101 + k + 1
if a.provider == 'vdo':
    todo = [(txt, *part(k, txt)) for k, (g, txt) in enumerate(rows)]
    todo = [x for x in todo if not os.path.exists(x[1])]
    if todo: vdo_batch(todo)
SR = 48000; segs = []; isl = []; t = 0.0
for k, (g, txt) in enumerate(rows):
    f, seed = part(k, txt)
    if not os.path.exists(f): eleven(txt, f, seed, TAGS[k])
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
    e = np.convolve(np.abs(x), np.ones(480) / 480, 'same'); on = np.where(e > 10 ** (-40 / 20))[0]
    x = x[max(0, on[0] - 480):min(len(x), on[-1] + 2400)]
    g = g if k else 0.0
    segs.append(np.zeros(int(g * SR), np.float32)); t += g
    isl.append([round(t, 3), round(t + len(x) / SR, 3), txt]); segs.append(x); t += len(x) / SR
    print(f'{k:2d} gap {g:4.2f}  {len(x) / SR:5.2f}s  {TAGS[k].strip() or "-":18s} {txt}', flush=True)
y = np.concatenate(segs); y = y / max(1e-6, np.abs(y).max()) * 0.89
raw = os.path.join(pd, 'all.f32'); y.astype(np.float32).tofile(raw)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', raw, '-c:a', 'libmp3lame', '-b:a', '192k',
                os.path.join(a.out, f'vo_{a.name}.mp3')], check=True); os.remove(raw)
json.dump(isl, open(os.path.join(a.out, f'islands_{a.name}.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
json.dump([r[1] for r in rows], open(os.path.join(a.out, f'lines_{a.name}.json'), 'w', encoding='utf-8'), ensure_ascii=False)
print(f'total {t:.2f}s  chars/s {sum(len(r[1]) for r in rows) / t:.1f}')
