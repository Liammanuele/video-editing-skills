# rough previews of the DJI NN timelines inside project "DJI 1" (rotation + speed + BGM fade; logo = black)
import json, subprocess, os, sys
S = os.path.dirname(os.path.abspath(__file__)); O = os.path.join(S, 'prev2'); os.makedirs(O, exist_ok=True)
P = os.path.expandvars(r'%LOCALAPPDATA%\CapCut\User Data\Projects\com.lveditor.draft\DJI 1')
pj = json.load(open(P + '/Timelines/project.json', encoding='utf-8'))
for tl in pj['timelines']:
    n = tl['name']
    if not n.startswith('DJI '): continue
    d = json.load(open(f"{P}/Timelines/{tl['id']}/draft_content.json", encoding='utf-8'))
    ids = {x['id']: x for k, v in d['materials'].items() if isinstance(v, list) for x in v if isinstance(x, dict) and 'id' in x}
    parts = []; vl = 0
    for i, g in enumerate(d['tracks'][0]['segments'][:-1]):
        v = ids[g['material_id']]; st = g['source_timerange']['start'] / 1e6; sd = g['source_timerange']['duration'] / 1e6
        td = g['target_timerange']['duration'] / 1e6; vl += td
        vf = ('transpose=1,' if g['clip']['rotation'] == 90 else '') + f"setpts=PTS/{g['speed']},scale=540:960:force_original_aspect_ratio=decrease,pad=540:960:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=30"
        o = f'{O}/_p{i:02d}.mp4'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(st), '-t', str(sd), '-i', v['path'], '-an', '-vf', vf, '-t', str(td), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '27', o], check=True)
        parts.append(o)
    open(O + '/_l.txt', 'w').write(''.join("file '%s'\n" % x.replace('\\', '/') for x in parts))
    a = next(s for t in d['tracks'] if t['type'] == 'audio' for s in t['segments']); am = ids[a['material_id']]
    end = d['duration'] / 1e6; out = f'{O}/{n}.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', O + '/_l.txt', '-ss', str(a['source_timerange']['start'] / 1e6), '-i', am['path'],
                    '-filter_complex', f"[0:v]tpad=stop_mode=add:stop_duration={end - vl}:color=black[v];[1:a]atrim=0:{end},volume={a['volume']},afade=t=out:st={end - 2}:d=2[a]",
                    '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '27', '-c:a', 'aac', '-shortest', out], check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', out, '-vf', 'fps=1,scale=80:-2,tile=22x1', '-frames:v', '1', f'{O}/{n}_sheet.jpg'], check=True)
    print(n, round(end, 1), len(parts))
from PIL import Image; import glob
ims = [Image.open(f) for f in sorted(glob.glob(O + '/DJI *_sheet.jpg'))]
c = Image.new('RGB', (max(i.width for i in ims), sum(i.height for i in ims))); y = 0
for i in ims: c.paste(i, (0, y)); y += i.height
c.save(O + '/all.jpg', quality=85)
