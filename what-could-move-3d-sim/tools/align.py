"""Match script phrases to the speech chunks of the tightened VO (no ASR needed when the VO reads the script verbatim).
usage: python3 align.py <vo-tight-chunks.json> <script.txt> <phrases.json>
script.txt: the VO text with a SPACE between phrases (Thai has no word spaces, so each space = one phrase boundary).
Dynamic programming: every 1-4 phrases map to 1-2 chunks so the char count matches the chunk duration best.
Prints each group (chunk index, chunk duration, expected duration, text) so mismatches are easy to spot."""
import json, sys, functools
cj, sj, out = sys.argv[1:4]
ch = [c for c in json.load(open(cj)) if c['e'] - c['s'] > .1]
ph = open(sj).read().split()
L = [len(p) for p in ph]; D = [c['e'] - c['s'] for c in ch]
rate = sum(D) / sum(L); n, m = len(ph), len(ch); INF = 1e9
sys.setrecursionlimit(10000)
@functools.lru_cache(None)
def f(i, j):   # phrases i.., chunks j..
    if i == n and j == m: return (0, [])
    if i == n or j == m: return (INF, [])
    res = (INF, [])
    for k in range(i + 1, min(n, i + 4) + 1):
        for g in (1, 2):
            if j + g > m: continue
            dd = ch[j + g - 1]['e'] - ch[j]['s'] - (ch[j + g - 1]['s'] - ch[j]['e'] if g == 2 else 0)
            c = abs(dd - sum(L[i:k]) * rate) ** 2 + (0.05 if k - i > 1 else 0) + (0.15 if g == 2 else 0)
            r = f(k, j + g)
            if c + r[0] < res[0]: res = (c + r[0], [(i, k, j, g)] + r[1])
    return res
cost, a = f(0, 0)
if cost >= INF: sys.exit('could not align: check that script.txt matches the VO')
res = []
for (i, k, j, g) in a:
    s0 = ch[j]['s']; e0 = ch[j + g - 1]['e']; tot = sum(L[i:k]); t = s0
    for q in range(i, k):
        d = (e0 - s0) * L[q] / tot; res.append((round(t, 3), round(t + d, 3), ph[q])); t += d
    print(j, g, round(e0 - s0, 2), round(tot * rate, 2), ' '.join(ph[i:k]))
json.dump(res, open(out, 'w'), ensure_ascii=False, indent=0); print(len(res), 'phrases ->', out)
