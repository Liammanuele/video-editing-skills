# rough ffmpeg preview of each DJI 1-NN project (shots + rotation + BGM fade; logo card shown as black) + 2fps sheet
import json, subprocess, os, sys
S = os.path.dirname(os.path.abspath(__file__)); O = os.path.join(S, 'prev'); os.makedirs(O, exist_ok=True)
ROOT = os.path.expandvars(r'%LOCALAPPDATA%\CapCut\User Data\Projects\com.lveditor.draft')
for no in range(1, 12):
    n = 'DJI 1-%02d' % no
    if len(sys.argv) > 1 and str(no) not in sys.argv[1:]: continue
    d = json.load(open(os.path.join(ROOT, n, 'draft_content.json'), encoding='utf-8'))
    ids = {x['id']: x for k, v in d['materials'].items() if isinstance(v, list) for x in v if isinstance(x, dict) and 'id' in x}
    parts = []
    for i, g in enumerate(d['tracks'][0]['segments'][:-1]):
        v = ids[g['material_id']]; st = g['source_timerange']['start'] / 1e6; du = g['target_timerange']['duration'] / 1e6
        vf = ('transpose=1,' if g['clip']['rotation'] == 90 else '') + 'scale=540:960:force_original_aspect_ratio=decrease,pad=540:960:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=30'
        o = f'{O}/_p{i:02d}.mp4'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(st), '-i', v['path'], '-t', str(du), '-an', '-vf', vf, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '27', o], check=True)
        parts.append(o)
    open(O + '/_l.txt', 'w').write(''.join("file '%s'\n" % x.replace('\\', '/') for x in parts))
    a = next(s for t in d['tracks'] if t['type'] == 'audio' for s in t['segments'])
    am = ids[a['material_id']]; vid_len = sum(ids and [s['target_timerange']['duration'] for s in d['tracks'][0]['segments'][:-1]]) / 1e6
    end = d['duration'] / 1e6
    out = f'{O}/{n}.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', O + '/_l.txt', '-ss', str(a['source_timerange']['start'] / 1e6), '-i', am['path'],
                    '-filter_complex', f"[0:v]tpad=stop_mode=add:stop_duration={end - vid_len}:color=black[v];[1:a]atrim=0:{end},volume={a['volume']},afade=t=out:st={end - 2}:d=2[a]",
                    '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '27', '-c:a', 'aac', '-shortest', out], check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', out, '-vf', 'fps=2,scale=96:-2,tile=22x2', '-frames:v', '1', f'{O}/{n}_sheet.jpg'], check=True)
    print(n, round(end, 1))
