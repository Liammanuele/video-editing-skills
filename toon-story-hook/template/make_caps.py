# timing.json -> engine/story/caps.js (first caption visible from frame 0; captions held until the next one when the gap is short)
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
T = json.load(open(os.path.join(HERE, 'timing.json'), encoding='utf-8'))
caps = T['caps']; out = []
caps[0][0] = -0.3
for i, (a, b, s, g) in enumerate(caps):
    nxt = caps[i + 1][0] if i + 1 < len(caps) else b + .6
    b2 = nxt - .02 if nxt - b < .5 else b + .15
    out.append(f"  [{a:.2f}, {b2:.2f}, {json.dumps(s, ensure_ascii=False)}],")
out = [o for o, c in zip(out, caps) if c[0] < 40.4]  # end card shows the question itself
open(os.path.join(HERE, 'engine', 'story', 'caps.js'), 'w', encoding='utf-8').write('// captions: [start, end, text] · *word* = yellow · [text] = red pill\nconst CAPS = [\n' + '\n'.join(out) + '\n];\n')
print(len(out), 'captions')
