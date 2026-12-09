# "15 dec_TikTok" round 2 (user 12-03): tighter voice (cut the dead air inside/between VO pieces), more read time and
# slower text in/out, gap between label and big spec text, wider 2-line spacing, scene ambience (motorbike / cafe / birds).
# Built on cfg_15dec.py: every time is moved through an old->new map anchored on the speech of each VO piece.
import os, runpy
_B = runpy.run_path(os.path.join(os.path.dirname(os.path.abspath(__file__)), "cfg_15dec.py"))
SRC, NAME, VO_SHIFT, STABLE, BGM = _B["SRC"], _B["NAME"], _B["VO_SHIFT"], _B["STABLE"], _B["BGM"]
ANIM_IN, ANIM_OUT, LINE_SPACING = 0.6, 0.45, -0.18   # 12-03: user's own value in 15 dec r2 (my 0.12 was ugly-wide)
# VO pieces as placed in round 1: (timeline start, speech starts after, speech ends at)  - silencedetect -35 dB / 0.12 s
VO = [(0.70, 0.77, 2.90), (3.90, 0.73, 2.71), (6.63, 0.74, 3.61), (10.33, 0.79, 2.53), (12.87, 0.51, 2.73),
      (15.87, 0.62, 3.01), (18.93, 0.61, 2.37), (21.30, 0.58, 2.13), (23.53, 0.55, 3.33), (26.93, 0.53, 3.07),
      (30.20, 0.62, 2.10), (32.47, 0.56, 2.20), (34.57, 0.89, 2.65), (37.10, 0.60, 3.75), (41.13, 0.70, 4.10)]
SCENE_PIECES = {6, 10, 14}           # piece that opens a new product (cafe Go 4 / outdoor Clip 5 / wrap-up)
GAP, GAP_SCENE, HEAD, TAIL, FIRST = 0.22, 0.40, 0.06, 0.10, 1.25
VO_EDIT, ANCH = {}, [(0.0, 0.0)]
t = FIRST
for i, (st, lead, se) in enumerate(VO):
    if i: t = prev_end + (GAP_SCENE if i in SCENE_PIECES else GAP)
    old_s, old_e = st + lead, st + se
    VO_EDIT[round(st, 2)] = (t - HEAD, lead - HEAD, (se - lead) + HEAD + TAIL)
    ANCH += [(old_s, t), (old_e, t + se - lead)]
    prev_end = t + se - lead
OLD_END = _B["END_F"]
END_F = round((prev_end + 0.45) * 30) / 30           # short hold after the last word before the END card
ANCH.append((OLD_END, END_F))
def mp(x):
    for (a, A), (b, B) in zip(ANCH, ANCH[1:]):
        if a <= x <= b: return round((A + (x - a) * (B - A) / (b - a)) * 30) / 30
    return round((x - ANCH[-1][0] + ANCH[-1][1]) * 30) / 30

SHOTS = [(mp(st), ci, ss, z) for st, ci, ss, z in _B["SHOTS"]]
TRANS = {mp(k): v for k, v in _B["TRANS"].items()}
PNGS = [(mp(a), mp(b), *r) for a, b, *r in _B["PNGS"]]
EFFECTS = [(mp(a), mp(b), n) for a, b, n in _B["EFFECTS"]]

# ---- texts: map, then give read time (>= 1.6 s where room), 0.25 s blank between captions, never across a scene cut
LBL_GAP = 0.16                       # label sits this much above its big spec text (was 0.12-0.13 = touching)
scene_cuts = [mp(x) for x in (18.91, 30.20, 41.12, OLD_END)]
groups = {}
for st, en, kind, text, y, ain, aout in _B["TEXTS"]:
    groups.setdefault(st, []).append([mp(st), mp(en), kind, text, y, ain, aout, st])
G = [groups[k] for k in sorted(groups)]
for gi, g in enumerate(G):
    spec = next((x for x in g if x[2] == "spec"), None)
    if spec:
        for x in g:
            if x[2] == "lbl": x[4] = round(spec[4] + LBL_GAP, 3)
    s0, e0 = g[0][0], g[0][1]
    nxt = G[gi + 1][0][0] if gi + 1 < len(G) else END_F + 0.25
    cut = min(c for c in scene_cuts if c > s0 + 0.05)
    prv = G[gi - 1][0][1] if gi else 0.3
    e = min(max(e0, s0 + 1.6), nxt - 0.25, cut)
    s = s0
    if e - s < 1.6: s = max(prv + 0.25, e - 1.6, max([c for c in scene_cuts + [0.0] if c <= s0 + 0.05]))
    if e - s < 1.5 and gi and (G[gi - 1][0][4] > 0) != (g[0][4] > 0):     # other half of the screen: may come in
        s = max(e - 1.6, G[gi - 1][0][0] + 0.8)                              # while the previous one is still up
    for x in g: x[0], x[1] = round(s * 30) / 30, round(e * 30) / 30
TEXT_MOVE = {g[0][7]: g[0][0] for g in G}          # old text start -> new start (its SFX follows it)
Y_FIX = {"4.2 W": 0.63, "กำลังขับ": 0.79}          # Go 4 rises into the text at the shot cut 22.6
TEXTS = [tuple(x[:4]) + (Y_FIX.get(x[3], x[4]),) + tuple(x[5:7]) for g in G for x in g]

SFX = []
for sx in _B["SFX"]:
    st = sx[0]
    SFX.append((TEXT_MOVE[st] if st in TEXT_MOVE else mp(st),) + tuple(sx[1:]))
# scene ambience, quiet (bed ~ -40 LUFS under VO); files from the user's LIB
LIB = "D:/Tools/sound/sound effect 2026-20260630T064845Z-3-001/sound effect 2026/"
MOTO = LIB + "Sound Effects   4000 กว่าเสียง/EQUPMENT/"
bike0, bike1 = mp(6.61), mp(18.91)
SFX += [
    (0.00, MOTO + "SMMOTOGO.WAV", mp(1.20) + 0.6, 0.10, 0.0, (0.0, 0.5)),            # hook: rider pulls away
    (bike0, MOTO + "MOTORGO.WAV", min(bike1 - bike0, 13.0), 0.12, 0.0, (0.6, 0.8)),  # idle engine under the bike scene
    (mp(14.40), MOTO + "MOTOREV.WAV", 1.6, 0.07, 0.0, (0.1, 0.4)),                   # small rev on the helmet shot
    (mp(18.91), LIB + "Dinner Sound/Bars_Restaurants_Cafe_Restaurant_Background_Dinner_Walla_Quiet_Voice_SDHOLLW_08060.wav",
     mp(30.20) - mp(18.91), 0.40, 20.0, (0.5, 0.6)),                                  # cafe walla
    (mp(30.20), LIB + "Sound FX bird/birds.wav", mp(41.12) - mp(30.20), 0.20, 5.0, (0.6, 0.8)),   # outdoor birds
]

END_TPL = r"E:\VideoStudio\JBL_MegaDeal_Dec\backup\15dec_TikTok_r1_draft_content.json"   # Mahajak END card as in round 1


END_PNG = r"D:\Genplus\PNG NEW\JBL\12.12\MHJF-20261130T054018Z-1-001\JBL TH-20261202T162902Z-1-001\JBL TH\JBL-SPEAKERS-MEGA-DEAL-2026.png"   # 12-03 user: end like 9 dec (Echo of Childhood + MEGA DEAL)

