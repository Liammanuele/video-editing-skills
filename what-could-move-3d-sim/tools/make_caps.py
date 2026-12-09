"""Build engine/caps.js (1-3 word pop captions) from phrases.json.
usage: python3 make_caps.py <phrases.json> <capsplit.txt> <engine/caps.js>
capsplit.txt: one line per phrase (same order as phrases.json), pieces separated by | , e.g.  ช้างพลาย|โตเต็มวัย|หนักราว|4,000 กิโลกรัม
Missing file -> it is written with one piece per phrase so you can edit the splits and run again.
Each phrase's time (start -> next phrase start) is shared between its pieces by visible character count."""
import json, sys, os, unicodedata
pj, cs, out = sys.argv[1:4]
P = json.load(open(pj))
if not os.path.exists(cs):
    open(cs, 'w').write('\n'.join(p[2] for p in P) + '\n'); print('wrote', cs, '- edit the | splits, then run again')
lines = [l.strip() for l in open(cs) if l.strip()]
if len(lines) != len(P): sys.exit(f'{cs} has {len(lines)} lines but there are {len(P)} phrases')
vis = lambda s: sum(1 for c in s if not unicodedata.category(c).startswith('M')) or 1   # Thai vowel/tone marks take no width
caps = []
for k, (a, b, txt) in enumerate(P):
    if lines[k].replace('|', '').replace(' ', '') != txt.replace(' ', ''): print('! line', k + 1, 'differs from phrase (fine if only numbers are written as digits):', txt)
    end = P[k + 1][0] if k + 1 < len(P) else b + .3
    if end - b > .6: end = b + .25   # long pause after the phrase: don't keep the caption on screen
    parts = lines[k].split('|'); tot = sum(vis(p) for p in parts); t = a
    for p in parts:
        d = (end - a) * vis(p) / tot; caps.append([round(t, 3), round(t + d, 3), p]); t += d
open(out, 'w').write('const CAPS=' + json.dumps(caps, ensure_ascii=False) + ';\n'); print(len(caps), 'captions ->', out)
