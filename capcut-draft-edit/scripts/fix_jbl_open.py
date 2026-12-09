"""4 dec_TikTok: client's new opening (11-30).
Empty room -> model walks in, turns the PartyBox on -> same framing, friends pop up shouting "JBL PARTYBOX!".
Replaces the 4 flash shots (0-1.333) + their hook clicks, ripples everything else by SHIFT,
swaps the two later shots that would repeat the new opening footage.
Run with CapCut closed:  python fix_jbl_open.py ["4 dec_TikTok"]
"""
import json, os, sys, copy, uuid, shutil, time

PROJ = sys.argv[1] if len(sys.argv) > 1 else '4 dec_TikTok'
ROOT = os.path.join(os.environ['LOCALAPPDATA'], r'CapCut\User Data\Projects\com.lveditor.draft', PROJ)
F = 33333.333
def fr(t): return int(round(t * 1e6 / F) * F + 0.5) if t else 0   # seconds -> frame-snapped us

OLD_HOOK_END = 1333333
# new opening shots: (file key, src start s, target dur s, speed)
OPEN = [('ACA5F7F0', 1.6, 0.6, 1.0),      # empty room
        ('ACA5F7F0', 6.6, 2.1333, 2.5),   # walks in, presses, light on at src 11.4
        ('D9DA9790', 4.6, 2.0, 1.0)]      # friends pop up
OPEN_END = fr(0.6) + fr(2.1333) + fr(2.0)
SHIFT = OPEN_END - OLD_HOOK_END
POP = fr(0.6) + fr(2.1333)                 # cut to friends
SHOUT_AT = POP + fr(0.0667)
# later shots that reuse the opening footage -> other footage (same length)
SWAP = {('D9DA9790', 4766666): ('81FB67F1', 6.5),     # under PARTYBOX / 15% (friend lifts glowing speaker; not the wide sofa angle)
        ('ACA5F7F0', 8000000): ('9454C45E', 3.0)}     # under PARTYBOX 720 (people shot, not a model)
AUD_DIR = os.path.join(ROOT, 'materials', 'audio')
SHOUT_SRC = sys.argv[2] if len(sys.argv) > 2 else None
SFX_LIGHT = r'D:/Tools/ใช้บ่อย/ใช้บ่อย/SFX pack vol.1/SFX pack vol.1/Cool SFX/Light Startup.mp3'
SFX_CHEER = r'D:/Tools/sound/sound effect 2026-20260630T064845Z-3-001/sound effect 2026/Party Sound Fx/AMB_CollegePartyCheersLivelyYells_SDLX.wav'

d = json.load(open(os.path.join(ROOT, 'draft_content.json'), encoding='utf-8'))
M = {}
for k, v in d['materials'].items():
    if isinstance(v, list):
        for m in v:
            if isinstance(m, dict) and 'id' in m: M[m['id']] = (k, m)
def nid(): return str(uuid.uuid4()).upper()
def clone_mat(mid):
    k, m = M[mid]; c = copy.deepcopy(m); c['id'] = nid()
    d['materials'][k].append(c); M[c['id']] = (k, c); return c
def clone_seg(s):
    c = copy.deepcopy(s); c['id'] = nid()
    c['extra_material_refs'] = [clone_mat(r)['id'] if r in M else r for r in s['extra_material_refs']]
    return c
def vmat(key):
    for v in d['materials']['videos']:
        if key in v['path'] and v['type'] == 'video': return v
    raise KeyError(key)
def speed_mat(s):
    for r in s['extra_material_refs']:
        if M.get(r, ('',))[0] == 'speeds': return M[r][1]
def set_kf_src(s, old_src, new_src):
    for kf in s.get('common_keyframes', []):
        for x in kf['keyframe_list']: x['time_offset'] += new_src - old_src
tr = d['tracks']
V = tr[0]

# ---- 1. drop flash shots + hook clicks, ripple the rest
flash = [s for s in V['segments'] if s['target_timerange']['start'] < OLD_HOOK_END]
tmpl = flash[0]
V['segments'] = [s for s in V['segments'] if s['target_timerange']['start'] >= OLD_HOOK_END]
clicks = None
for t in tr:
    if t['type'] == 'audio' and t['segments'] and all('Tactile Click' in M[s['material_id']][1].get('name', '') for s in t['segments']):
        clicks = t; t['segments'] = []
total_old = d['duration']
for t in tr:
    for s in t['segments']:
        st = s['target_timerange']
        if st['start'] >= OLD_HOOK_END - 250000 and not (st['start'] == 0):
            st['start'] += SHIFT
        elif st['start'] == 0 and st['duration'] >= total_old - 40000:
            st['duration'] += SHIFT                       # whole-clip filter / BGMs
            if t['type'] == 'audio': s['source_timerange']['duration'] += SHIFT
riser = None
for t in tr:
    for s in t['segments']:
        n = M.get(s['material_id'], ('', {}))[1].get('name', '') or ''
        if t['type'] == 'effect' and s['target_timerange']['start'] == 0 and s['target_timerange']['duration'] <= OLD_HOOK_END:
            s['target_timerange']['duration'] = POP              # VHS Tape over empty room + turn-on
        if 'riser' in n and s['target_timerange']['start'] == 0:
            riser = (t, s)
# riser builds up into the pop (move it to track of CameraWhoosh which is free there)
t_r, s_r = riser
t_r['segments'].remove(s_r)
s_r['target_timerange']['start'] = POP - s_r['target_timerange']['duration']

# ---- 2. new opening shots on the main track
cur = 0; new = []
for key, ss, dur, sp in OPEN:
    s = clone_seg(tmpl); vm = vmat(key)
    s['material_id'] = vm['id']
    td = fr(dur); s['target_timerange'] = {'start': cur, 'duration': td}
    s['source_timerange'] = {'start': fr(ss), 'duration': int(round(td * sp))}
    s['speed'] = sp; speed_mat(s)['speed'] = sp
    s['clip']['scale'] = {'x': 1.0, 'y': 1.0}
    src0 = fr(ss)
    s['common_keyframes'] = []
    if key == 'D9DA9790':     # eased punch on the pop 1.0 -> 1.15 in 0.3 s
        k0 = copy.deepcopy(tmpl['common_keyframes'])
        for kf in k0:
            kf['id'] = nid()
            for x in kf['keyframe_list']:
                x['id'] = nid(); x['time_offset'] = src0 + (x['time_offset'] - tmpl['source_timerange']['start'])
            if kf['property_type'] == 'KFTypeScaleX':
                kf['keyframe_list'][0]['values'] = [1.0]; kf['keyframe_list'][1]['values'] = [1.15]
                kf['keyframe_list'][0]['time_offset'] = src0 + 100000
                kf['keyframe_list'][1]['time_offset'] = src0 + 400000
        s['common_keyframes'] = k0
    else:
        s['keyframe_refs'] = []
    # no transition / effect refs carried from the flash shot
    s['extra_material_refs'] = [r for r in s['extra_material_refs'] if M.get(r, ('',))[0] not in ('transitions', 'effects')]
    new.append(s); cur += td
V['segments'] = new + V['segments']

# ---- 3. swap later repeats of the opening footage
for s in V['segments'][len(new):]:
    for (key, src), (nkey, nsrc) in SWAP.items():
        if key in M[s['material_id']][1]['path'] and abs(s['source_timerange']['start'] - src) < 40000:
            old = s['source_timerange']['start']; s['material_id'] = vmat(nkey)['id']
            s['source_timerange']['start'] = fr(nsrc); set_kf_src(s, old, fr(nsrc))

# ---- 4. "JBL PARTYBOX!" title
T8 = tr[8]
pb = next(s for s in T8['segments'] if json.loads(M[s['material_id']][1]['content'])['text'] == 'PARTYBOX')
ts = clone_seg(pb); tm = clone_mat(pb['material_id']); ts['material_id'] = tm['id']
c = json.loads(tm['content']); st = c['styles'][0]
white = copy.deepcopy(st); white['fill']['content']['solid']['color'] = [1.0, 1.0, 1.0]; white['range'] = [0, 4]
st['range'] = [4, 13]; c['text'] = 'JBL PARTYBOX!'; c['styles'] = [white, st]
tm['content'] = json.dumps(c, ensure_ascii=False)
ts['target_timerange'] = {'start': SHOUT_AT, 'duration': OPEN_END - SHOUT_AT}
ts['clip']['transform'] = {'x': 0.0, 'y': 0.42}
ts['clip']['scale'] = {'x': 0.86, 'y': 0.86}
ts['common_keyframes'] = []
T8['segments'].insert(0, ts)

# ---- 5. sounds
def add_audio(track, path, start, dur, src=0, vol=0.4, name=None):
    base = next(s for t in tr if t['type'] == 'audio' for s in t['segments'] if 'Glitch2' in M[s['material_id']][1].get('name', ''))
    s = clone_seg(base); am = clone_mat(base['material_id'])
    am['path'] = path.replace('\\', '/'); am['name'] = name or os.path.basename(path)
    am['duration'] = max(am.get('duration', 0), src + dur)
    s['material_id'] = am['id']; s['volume'] = vol
    s['source_timerange'] = {'start': src, 'duration': dur}; s['target_timerange'] = {'start': start, 'duration': dur}
    track['segments'].append(s); track['segments'].sort(key=lambda x: x['target_timerange']['start'])
os.makedirs(AUD_DIR, exist_ok=True)
shout = os.path.join(AUD_DIR, 'jbl_partybox_shout.wav')
if SHOUT_SRC: shutil.copy2(SHOUT_SRC, shout)
T13 = next(t for t in tr if t['type'] == 'audio' and any('CameraWhoosh' in M[s['material_id']][1].get('name', '') for s in t['segments']))
T13['segments'].insert(0, s_r)
light_track = next(t for t in tr if t['type'] == 'audio' and any('bass-impact' in M[s['material_id']][1].get('name', '') for s in t['segments']))
add_audio(light_track, SFX_LIGHT, POP - fr(0.3), fr(1.0), src=fr(2.6), vol=0.45)     # hit at the light-on
add_audio(clicks, shout, SHOUT_AT, fr(1.6667), vol=1.0, name='JBL PARTYBOX shout (AI)')
cheer_t = copy.deepcopy(clicks); cheer_t['id'] = nid(); cheer_t['segments'] = []
tr.append(cheer_t)
add_audio(cheer_t, SFX_CHEER, POP, OPEN_END - POP + fr(0.3), src=fr(1.0), vol=0.22)

d['duration'] = max(s['target_timerange']['start'] + s['target_timerange']['duration'] for t in tr for s in t['segments'])
for t in tr: t['segments'].sort(key=lambda x: x['target_timerange']['start'])

# ---- write (backup first)
stamp = time.strftime('%H%M%S')
shutil.copy2(os.path.join(ROOT, 'draft_content.json'), os.path.join(ROOT, f'draft_content.before_open_{stamp}.json'))
txt = json.dumps(d, ensure_ascii=False)
tl = json.load(open(os.path.join(ROOT, 'Timelines', 'project.json'), encoding='utf-8'))['main_timeline_id']
assert tl == d['id'], (tl, d['id'])
for folder in (ROOT, os.path.join(ROOT, 'Timelines', tl)):
    for n in ('draft_content.json', 'draft_content.json.bak', 'template-2.tmp'):
        p = os.path.join(folder, n)
        if os.path.exists(p) or n == 'draft_content.json':
            open(p, 'w', encoding='utf-8').write(txt)
print('shift', SHIFT / 1e6, 'new duration', d['duration'] / 1e6, 'pop', POP / 1e6)
