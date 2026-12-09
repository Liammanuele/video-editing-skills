"""4 dec_TikTok after fix_jbl_open.py: swap every wide-sofa shot (same angle as the new opening) for other footage,
and enlarge the JBL PARTYBOX! title. Run with CapCut closed."""
import json, os, sys, copy, uuid, shutil, time, subprocess

PROJ = sys.argv[1] if len(sys.argv) > 1 else '4 dec_TikTok'
ROOT = os.path.join(os.environ['LOCALAPPDATA'], r'CapCut\User Data\Projects\com.lveditor.draft', PROJ)
F = 33333.333
def fr(t): return int(round(t * 1e6 / F) * F + 0.5)
# (track, file key, current src start s) -> (new file key, new src start s)
SWAP = [(0, 'FE4163BB', 7.0, '083CC7C1', 2.4),
        (0, '1890BE49', 27.0, 'B48ED693', 0.5),
        (0, '894583F1', 23.0, '2A8521AF', 0.3),
        (2, '894583F1', 41.8, '2CCE8FE9', 11.6),
        (0, '1890BE49', 40.0, 'BA54B3DF', 2.0)]
TITLE_SCALE = 1.7

d = json.load(open(os.path.join(ROOT, 'draft_content.json'), encoding='utf-8'))
M = {m['id']: (k, m) for k, v in d['materials'].items() if isinstance(v, list) for m in v if isinstance(m, dict) and 'id' in m}
def vmat(key):
    for v in d['materials']['videos']:
        if key in v['path'] and v['type'] == 'video': return v
    # unused file -> new material cloned from any clip
    base = next(v for v in d['materials']['videos'] if v['type'] == 'video' and 'IOS_ALBUM' in v['path'])
    vdir = os.path.join(ROOT, 'video'); fn = next(f for f in os.listdir(vdir) if key in f)
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0',
                                os.path.join(vdir, fn)], capture_output=True, text=True).stdout)
    c = copy.deepcopy(base); c['id'] = str(uuid.uuid4()).upper()
    c['path'] = base['path'].rsplit('/', 1)[0] + '/' + fn; c['duration'] = int(dur * 1e6)
    c['material_name'] = fn; c['local_material_id'] = ''
    d['materials']['videos'].append(c); M[c['id']] = ('videos', c); return c
for ti, key, src, nkey, nsrc in SWAP:
    hit = [s for s in d['tracks'][ti]['segments'] if key in M[s['material_id']][1]['path'] and abs(s['source_timerange']['start'] - src * 1e6) < 40000]
    assert len(hit) == 1, (ti, key, src, len(hit))
    s = hit[0]; old = s['source_timerange']['start']; new = fr(nsrc)
    vm = vmat(nkey); assert new + s['source_timerange']['duration'] <= vm['duration'], nkey
    s['material_id'] = vm['id']; s['source_timerange']['start'] = new
    for kf in s.get('common_keyframes', []):
        for x in kf['keyframe_list']: x['time_offset'] += new - old
for s in d['tracks'][8]['segments']:
    if json.loads(M[s['material_id']][1]['content'])['text'] == 'JBL PARTYBOX!':
        s['clip']['scale'] = {'x': TITLE_SCALE, 'y': TITLE_SCALE}

stamp = time.strftime('%H%M%S')
shutil.copy2(os.path.join(ROOT, 'draft_content.json'), os.path.join(ROOT, f'draft_content.before_open2_{stamp}.json'))
txt = json.dumps(d, ensure_ascii=False)
tl = json.load(open(os.path.join(ROOT, 'Timelines', 'project.json'), encoding='utf-8'))['main_timeline_id']
assert tl == d['id']
for folder in (ROOT, os.path.join(ROOT, 'Timelines', tl)):
    for n in ('draft_content.json', 'draft_content.json.bak', 'template-2.tmp'):
        p = os.path.join(folder, n)
        if os.path.exists(p) or n == 'draft_content.json': open(p, 'w', encoding='utf-8').write(txt)
print('ok')
