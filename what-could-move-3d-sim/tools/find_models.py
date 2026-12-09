"""Find + download free realistic 3D models (GLB) for the engine. Run on a Mac/PC with normal internet
(the cloud container can't reach Sketchfab / Hugging Face). Python 3 standard library only.

  python3 find_models.py <out_dir> "elephant:asian elephant,elephant rigged" "drone:quadcopter,DJI" [--per 8] [--max-mb 60]

For every category: Sketchfab search API (downloadable, sorted by likes and by views) -> keep CC0 / CC-BY only ->
download the GLB from the Objaverse mirror on Hugging Face when that uid exists there (most popular Sketchfab models do).
Writes <out_dir>/<category>/<uid>.glb + <uid>.jpg (thumbnail) + list.json, and <out_dir>/SUMMARY.md with the credit lines.
"""
import sys, os, json, gzip, urllib.request, urllib.parse, argparse

UA = {'User-Agent': 'Mozilla/5.0 model-finder'}
HF = 'https://huggingface.co/datasets/allenai/objaverse/resolve/main/'

def get(url, out=None, tries=3):
    for k in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120) as r:
                if out is None: return r.read()
                with open(out + '.part', 'wb') as f:
                    while True:
                        b = r.read(1 << 20)
                        if not b: break
                        f.write(b)
                os.replace(out + '.part', out); return True
        except Exception as e:
            if k == tries - 1: print('  ! failed', url[:90], e); return None

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('out'); ap.add_argument('cats', nargs='+')
    ap.add_argument('--per', type=int, default=8); ap.add_argument('--max-mb', type=float, default=60); a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    idx = os.path.join(a.out, 'object-paths.json.gz')
    if not os.path.exists(idx): print('downloading Objaverse index (~10 MB)…'); get(HF + 'object-paths.json.gz', idx)
    paths = json.loads(gzip.open(idx).read())
    summary = ['# 3D models', '', 'CC-BY models need a credit line in the video description / CREDITS.txt: "<name>" by <author> (Sketchfab), CC BY 4.0.', '']
    for spec in a.cats:
        cat, qs = spec.split(':', 1); d = os.path.join(a.out, cat); os.makedirs(d, exist_ok=True)
        seen, rows = set(), []
        for q in [s.strip() for s in qs.split(',') if s.strip()]:
            for sort in ('-likeCount', '-viewCount'):
                url = 'https://api.sketchfab.com/v3/search?' + urllib.parse.urlencode(dict(type='models', downloadable='true', q=q, count=24, sort_by=sort))
                raw = get(url)
                if not raw: continue
                for m in json.loads(raw).get('results', []):
                    uid = m['uid']; lic = (m.get('license') or {}).get('slug') or (m.get('license') or {}).get('label', '')
                    if uid in seen: continue
                    seen.add(uid)
                    if not any(s in str(lic).lower() for s in ('cc0', 'by')) or any(s in str(lic).lower() for s in ('nc', 'nd', 'sa')): continue
                    if m.get('isAgeRestricted'): continue
                    row = dict(uid=uid, name=m['name'], user=m['user']['username'], profile=m['user'].get('profileUrl'), license=lic,
                               faces=m.get('faceCount'), anims=m.get('animationCount'), url=m.get('viewerUrl'), downloaded=False)
                    if uid in paths and sum(r['downloaded'] for r in rows) < a.per:
                        f = os.path.join(d, uid + '.glb')
                        ok = os.path.exists(f) or get(HF + paths[uid], f)
                        if ok and os.path.getsize(f) > a.max_mb * 1e6: os.remove(f); ok = False
                        if ok:
                            row['downloaded'] = True; row['mb'] = round(os.path.getsize(f) / 1e6, 1)
                            imgs = sorted((m.get('thumbnails') or {}).get('images', []), key=lambda i: i.get('width', 0))
                            if imgs: get(imgs[-1]['url'], os.path.join(d, uid + '.jpg'))
                            print(f'  {cat}: {m["name"][:50]} ({row["mb"]} MB, {row["faces"]} faces, {lic})')
                    rows.append(row)
        json.dump(rows, open(os.path.join(d, 'list.json'), 'w'), ensure_ascii=False, indent=1)
        got = [r for r in rows if r['downloaded']]
        summary += [f'## {cat} ({len(got)} GLBs)', '', '| file | name | author | license | faces | anims | MB |', '|---|---|---|---|---|---|---|']
        summary += [f'| {cat}/{r["uid"]}.glb | [{r["name"]}]({r["url"]}) | {r["user"]} | {r["license"]} | {r["faces"]} | {r["anims"]} | {r["mb"]} |' for r in got] + ['']
        print(cat, len(got), 'GLBs')
    open(os.path.join(a.out, 'SUMMARY.md'), 'w').write('\n'.join(summary)); print('->', os.path.join(a.out, 'SUMMARY.md'))

main()
