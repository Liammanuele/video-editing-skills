# Generic Haier build (from build6): python build_fridge.py <config.py>
# config defines SRC, NAME, SIL, BROLL, TRANS_AFTER, TITLE, CAPS, TITLE_WORD, TITLE_LINE2 (template 05haier_TikTok).
# Last silence keeps TAIL s of quiet before the end card.
import json, os, copy, uuid, shutil, time, sys, glob
from PIL import ImageFont

ROOT = os.path.expandvars(r"%LOCALAPPDATA%\CapCut\User Data\Projects\com.lveditor.draft")
TPL = "06haier_TikTok"   # user's latest finished pass (11-29)
FONT = r"C:\Users\liamv\AppData\Local\Microsoft\Windows\Fonts\PSL245pro.otf"
US = 1_000_000; FR = US / 30
def q(s): return int(round(round(s * 30) * FR))          # seconds -> frame µs
def nid(): return str(uuid.uuid4()).upper()
TAIL = 0.8
exec(open(sys.argv[1], encoding="utf-8").read())
SIL = list(SIL); SIL[-1] = (SIL[-1][0] + TAIL - 0.06, SIL[-1][1] + 0.06)
ANIM_SFX = {"From Dream": "Shine 2.wav", "Typewriter": "typewriter.wav",
            "Buffer Text": "Retro Blop 18.wav", "Ghost Water": "Whoosh 03.wav"}
SFX_MAX = {"typewriter.wav": 0.9, "Shine 2.wav": 1.2, "Whoosh 03.wav": 1.0, "Retro Blop 18.wav": 0.6}

# ---------------- copy project ----------------
S, D, Tp = (os.path.join(ROOT, n) for n in (SRC, NAME, TPL))
INPLACE = "--inplace" in sys.argv   # rewrite an existing copy that the user has NOT edited (keeps draft_id / registry)
DRY = sys.argv[sys.argv.index("--dry") + 1] if "--dry" in sys.argv else None   # write the draft JSON here only (to diff vs the user's edit)
if DRY: INPLACE = True
if INPLACE and not DRY:
    for fn in ("draft_content.json",):
        shutil.copy2(os.path.join(D, fn), os.path.join(D, "draft_content.before_" + time.strftime("%H%M%S") + ".json"))
elif os.path.exists(D) and not DRY:
    if "--replace" not in sys.argv: sys.exit(NAME + " exists - stop")
    bk = os.path.join(os.environ.get("TEMP", "."), NAME + "_old_" + time.strftime("%H%M%S"))
    shutil.move(D, bk); print("old copy moved to", bk)
    rp0 = os.path.join(ROOT, "root_meta_info.json"); r0 = json.load(open(rp0, encoding="utf-8"))
    r0["all_draft_store"] = [x for x in r0["all_draft_store"] if x["draft_name"] != NAME]
    json.dump(r0, open(rp0, "w", encoding="utf-8"), ensure_ascii=False)
for dp, dn, fn in ([] if INPLACE else os.walk(S)):
    rel = os.path.relpath(dp, S); os.makedirs(os.path.join(D, rel), exist_ok=True)
    for f in fn:
        a, b = os.path.join(dp, f), os.path.join(D, rel, f)
        os.link(a, b) if f.lower().endswith(".mp4") else shutil.copy2(a, b)
for sub in ("video", "audio"):
    os.makedirs(os.path.join(D, "materials", sub), exist_ok=True)
    for f in glob.glob(os.path.join(Tp, "materials", sub, "*")):
        if not f.lower().endswith(".mp4"):
            dst = os.path.join(D, "materials", sub, os.path.basename(f))
            if not os.path.exists(dst): shutil.copy2(f, dst)

d = json.load(open(os.path.join(S, "draft_content.json"), encoding="utf-8"))
T = json.load(open(os.path.join(Tp, "draft_content.json"), encoding="utf-8"))
M, TM = d["materials"], T["materials"]
def index(mats):
    out = {}
    for k, v in mats.items():
        if isinstance(v, list):
            for x in v:
                if isinstance(x, dict) and "id" in x: out[x["id"]] = (k, x)
    return out
tid, did = index(TM), index(M)
ph_t = T["tracks"][0]["segments"][0]  # placeholder fix: template paths use the template's placeholder
ph_old = next(x["path"] for x in TM["videos"] if "draftpath_placeholder" in x["path"]).split("_##")[0]
ph_new = next(x["path"] for x in M["videos"] if "draftpath_placeholder" in x["path"]).split("_##")[0]
def clone_mat(mid):
    k, x = tid[mid]; y = copy.deepcopy(x); y["id"] = nid()
    if isinstance(y.get("path"), str): y["path"] = y["path"].replace(ph_old, ph_new)
    M.setdefault(k, []).append(y); return y
def clone_seg(s):
    n = copy.deepcopy(s); n["id"] = nid(); n["material_id"] = clone_mat(s["material_id"])["id"]
    n["extra_material_refs"] = [clone_mat(r)["id"] for r in s["extra_material_refs"] if r in tid]
    return n
def clone_own(s):  # clone a segment of THIS draft (split pieces)
    n = copy.deepcopy(s); n["id"] = nid(); refs = []
    for r in s["extra_material_refs"]:
        k, x = did.get(r, (None, None))
        if x is None: continue
        y = copy.deepcopy(x); y["id"] = nid(); M[k].append(y); refs.append(y["id"])
    n["extra_material_refs"] = refs; return n
def tname(s):
    k, x = tid.get(s["material_id"], (None, {}))
    if k == "texts": return k, json.loads(x["content"])["text"]
    if k == "audios": return k, x.get("name", "")
    return k, os.path.basename(x.get("path", "")) or x.get("name", "")

# ---------------- 1. dead air: split host track + time map ----------------
cuts = [(q(a + 0.06) if a > 0 else 0, q(b - 0.06)) for a, b in SIL]
cuts = [(a, b) for a, b in cuts if b - a >= FR]
def f(t):
    o = t
    for a, b in cuts:
        if t >= b: o -= b - a
        elif t > a: o -= t - a
    return o
main = d["tracks"][0]; new = []
def pieces(s):
    t0 = s["target_timerange"]["start"]; t1 = t0 + s["target_timerange"]["duration"]
    pcs, cur = [], t0
    for a, b in cuts:
        if b <= cur or a >= t1: continue
        if a > cur: pcs.append((cur, a))
        cur = max(cur, b)
    if cur < t1: pcs.append((cur, t1))
    return pcs
# scraps < 0.3 s (a 2-frame piece flashes on screen) become cuts too, so the time map stays exact
cuts = sorted(cuts + [(p0, p1) for s in main["segments"] for p0, p1 in pieces(s) if p1 - p0 < 0.3 * US])
for s in main["segments"]:
    t0 = s["target_timerange"]["start"]; t1 = t0 + s["target_timerange"]["duration"]; s0 = s["source_timerange"]["start"]
    pcs, cur = [], t0
    for a, b in cuts:
        if b <= cur or a >= t1: continue
        if a > cur: pcs.append((cur, a))
        cur = max(cur, b)
    if cur < t1: pcs.append((cur, t1))
    first = True
    for p0, p1 in pcs:
        if p1 - p0 < 0.3 * US: continue   # drop silence-border scraps (a 2-frame piece flashes on screen)
        n = s if first else clone_own(s); first = False
        n["source_timerange"] = {"start": s0 + (p0 - t0), "duration": p1 - p0}
        n["target_timerange"] = {"start": f(p0), "duration": p1 - p0}
        new.append(n)
pos = 0
for n in new: n["target_timerange"]["start"] = pos; pos += n["target_timerange"]["duration"]
HOST_END = pos
cut_pts = sorted({n["target_timerange"]["start"] for n in new} | {HOST_END})
def snap(t):
    best = min(cut_pts, key=lambda c: abs(c - t))
    return best if abs(best - t) <= 0.2 * US else t
def F(sec): return HOST_END if sec >= 90 else snap(f(q(sec)))
for i, n in enumerate(new):           # static punch-in jump cut
    z = 1.25 if i % 2 == 0 else 1.0
    n["clip"]["scale"] = {"x": z, "y": z}; n["clip"]["transform"] = {"x": 0.0, "y": 0.0}
# ---- keyframe zooms the way the user writes them (06haier_TikTok, 11-29) ----
# time_offset is in SOURCE time (source_timerange.start + offset); CapCut writes PositionX/Y, ScaleX, Rotation together.
def kf_seg(s, pts, ease=False):
    """pts = [(seconds into the segment, scale), ...]"""
    s0 = s["source_timerange"]["start"]; dmax = s["target_timerange"]["duration"] - FR
    def k(t, v, i):
        kk = {"id": nid(), "curveType": "FreeCurveInOut" if ease else "Line", "time_offset": s0 + int(min(q(t), dmax)),
              "left_control": {"x": 0.0, "y": 0.0}, "right_control": {"x": 0.0, "y": 0.0}, "values": [v],
              "string_value": "", "graphID": ""}
        return kk
    base = lambda typ, v: {"id": nid(), "material_id": "", "property_type": typ,
                           "keyframe_list": [k(pts[0][0], v, 0)]}
    s["common_keyframes"] = [base("KFTypePositionX", 0.0), base("KFTypePositionY", 0.0),
                             {"id": nid(), "material_id": "", "property_type": "KFTypeScaleX",
                              "keyframe_list": [k(t, v, i) for i, (t, v) in enumerate(pts)]},
                             base("KFTypeRotation", 0.0)]
    s["clip"]["scale"] = {"x": pts[0][1], "y": pts[0][1]}; s["clip"]["transform"] = {"x": 0.0, "y": 0.0}
covered = [(F(a), F(b)) for _, a, b, _ in BROLL] + [(F(TITLE[0]), F(TITLE[1]))]
def vis(n):
    s0 = n["target_timerange"]["start"]; s1 = s0 + n["target_timerange"]["duration"]
    return all(s1 <= a or s0 >= b for a, b in covered)
dur = lambda n: n["target_timerange"]["duration"] / US
used = set()
# 1) hook: quick eased punch-in 1.0 -> 1.2 over the first ~0.43 s of the opening shot
kf_seg(new[0], [(0, 1.0), (0.43, 1.2)], ease=True); used.add(0)
# 2) "in-scene" slow zoom across 2 back-to-back visible host pieces (same as the user's compound + ScaleX ramp):
#    piece A 1.0 -> m, piece B m -> Z, so the zoom keeps going through the jump cut. One in each half.
def pair_zoom(lo, hi, Z):
    free = lambda j: j not in used and j - 1 not in used and j + 1 not in used
    c = [i for i in range(max(1, lo), hi - 1) if free(i) and i + 1 not in used and i + 2 not in used
         and vis(new[i]) and vis(new[i + 1])
         and new[i]["target_timerange"]["start"] + new[i]["target_timerange"]["duration"] == new[i + 1]["target_timerange"]["start"]]
    if not c:   # fallback: slow zoom inside one long visible shot
        c1 = [i for i in range(max(1, lo), hi) if free(i) and vis(new[i]) and dur(new[i]) >= 1.8]
        if c1:
            i = max(c1, key=lambda j: dur(new[j])); kf_seg(new[i], [(0, 1.0), (dur(new[i]), Z)]); used.add(i)
        return
    i = max(c, key=lambda j: dur(new[j]) + dur(new[j + 1]))
    a, b = dur(new[i]), dur(new[i + 1]); m = 1.0 + (Z - 1.0) * a / (a + b)
    kf_seg(new[i], [(0, 1.0), (a, m)]); kf_seg(new[i + 1], [(0, m), (b, Z)]); used.update({i, i + 1})
half = len(new) // 2
pair_zoom(1, half, 1.2); pair_zoom(half, len(new), 1.25)
# 3) one quick eased punch-in mid-shot (1.0 -> 1.2 in 0.3 s, ~1/3 into a visible shot) for emphasis
c = [i for i in range(1, len(new)) if i not in used and i - 1 not in used and i + 1 not in used and vis(new[i]) and dur(new[i]) >= 1.5]
if c:
    i = c[len(c) // 2]; t0 = round(dur(new[i]) / 3, 2)
    kf_seg(new[i], [(t0, 1.0), (t0 + 0.3, 1.2)], ease=True); used.add(i)
print("keyframed pieces", sorted(used))
# end card after the last host shot (from the template's main track)
endcard = next(s for s in T["tracks"][0]["segments"] if tname(s)[1] == "จบ ขาว.mp4")
ec = clone_seg(endcard); ec["target_timerange"] = {"start": HOST_END, "duration": endcard["target_timerange"]["duration"]}
new.append(ec); main["segments"] = new
END = HOST_END + ec["target_timerange"]["duration"]

# ---------------- 2. B-roll overlay, gap-free on host cut points ----------------
vid = {x["id"]: x for x in M["videos"]}
over = d["tracks"][1]
bym = {os.path.basename(vid[s["material_id"]]["path"])[20:23]: s for s in over["segments"]}
tr_tpl = {x["name"]: x for x in TM["transitions"]}
ob = []
seen_b = set()
for num, a, b, src in BROLL:
    s = clone_own(bym[num]) if num in seen_b else bym[num]; seen_b.add(num); st, en = F(a), F(b)
    s["target_timerange"] = {"start": st, "duration": en - st}
    s["source_timerange"] = {"start": q(src), "duration": en - st}
    s["volume"] = 0.0; s["clip"]["scale"] = {"x": 1.0, "y": 1.0}
    if num in globals().get("BROLL_KF", {}):   # user 07: slow zoom-out 1.2 -> 1.0 over one B-roll shot
        v0, v1 = BROLL_KF[num]; kf_seg(s, [(0, v0), ((en - st) / US, v1)])
    if num in TRANS_AFTER:
        t = copy.deepcopy(tr_tpl[TRANS_AFTER[num]]); t["id"] = nid(); M.setdefault("transitions", []).append(t)
        s["extra_material_refs"].append(t["id"])
    ob.append(s)
over["segments"] = ob
trans_times = [s["target_timerange"]["start"] + s["target_timerange"]["duration"] for s in ob if os.path.basename(vid[s["material_id"]]["path"])[20:23] in TRANS_AFTER]

# ---------------- 3. whole-clip tracks from template: filter, logo, title compound ----------------
_font = ImageFont.truetype(FONT, 100)
def retitle(mat, dur):
    """Swap the compound's 'ทีวี' / 'QLED รุ่น 65H6F' texts, keep the word's right edge, fit line 2, set length."""
    dr = mat["draft"]; dr["duration"] = dur
    kpx = 551.0 / (_font.getlength("QLED รุ่น 65H6F") * 11 / 100 * 1.6)
    segs = {s["material_id"]: s for t in dr["tracks"] for s in t["segments"]}
    for t in dr["tracks"]:
        for s in t["segments"]:
            s["target_timerange"] = {"start": 0, "duration": dur}
            if s.get("source_timerange"): s["source_timerange"] = {"start": 0, "duration": dur}
    for tx in dr["materials"]["texts"]:
        c = json.loads(tx["content"]); old = c["text"]; sg = segs[tx["id"]]; sc = sg["clip"]["scale"]["x"]
        st = copy.deepcopy(c["styles"][0])
        new = TITLE_WORD if old == "ทีวี" else TITLE_LINE2
        st["range"] = [0, len(new)]; c["styles"] = [st]; c["text"] = new
        tx["content"] = json.dumps(c, ensure_ascii=False)
        w_old = _font.getlength(old) * st["size"] / 100 * kpx * sc
        if old == "ทีวี":
            w_new = _font.getlength(new) * st["size"] / 100 * kpx * sc
            sg["clip"]["transform"]["x"] -= (w_new - w_old) / 1080
        else:
            w_new = _font.getlength(new) * st["size"] / 100 * kpx
            ns = round(min(sc, 660 / w_new), 3); sg["clip"]["scale"] = {"x": ns, "y": ns}
extra_tracks = []
for t in T["tracks"]:
    segs = t["segments"]
    if not segs: continue
    k, nm = tname(segs[0])
    comp = any(tid.get(r, (None,))[0] == "drafts" for r in segs[0]["extra_material_refs"])  # compound clip = video seg + drafts ref
    keep = (t["type"] == "filter") or (nm == "Logo มุมบน.png") or comp
    if not keep: continue
    nt = copy.deepcopy(t); nt["id"] = nid(); s = clone_seg(segs[0])
    if comp: st, en = F(TITLE[0]), F(TITLE[1])
    else: st, en = 0, HOST_END
    s["target_timerange"] = {"start": st, "duration": en - st}
    if s.get("source_timerange"): s["source_timerange"] = {"start": 0, "duration": en - st}
    if comp:
        dm = next(x for x in M["drafts"] if x["id"] in s["extra_material_refs"]); retitle(dm, en - st)
        next(x for x in M["videos"] if x["id"] == s["material_id"])["duration"] = en - st
    nt["segments"] = [s]; extra_tracks.append(nt)

# ---------------- 4. captions (template styles from the user's final) ----------------
ttr = next(t for t in T["tracks"] if t["type"] == "text")
def tpl_text(place, two):
    for s in ttr["segments"]:
        txt = tname(s)[1]; y = s["clip"]["transform"]["y"]
        if ("\n" in txt) == two and ((y > 0) == (place == "top")): return s
    return ttr["segments"][0]
anim_by_name = {}   # prefer the user's in+out pairs (Fade Out / Flip Fall added by the user in 06)
for x in sorted(TM["material_animations"], key=lambda x: -len(x["animations"])):
    for a in x["animations"]:
        if a["type"] == "in": anim_by_name.setdefault(a["name"], x["id"])
font = ImageFont.truetype(FONT, 100)
k_px = 551.0 / (font.getlength("QLED รุ่น 65H6F") * 11 / 100 * 1.6)
tt = copy.deepcopy(ttr); tt["id"] = nid(); tt["segments"] = []
cap_starts = []
for cap in CAPS:
    a, b, text, place, anim = cap[:5]; snd = cap[5] if len(cap) > 5 else None
    two = "\n" in text; ts = tpl_text(place, two)
    s = clone_seg({**ts, "extra_material_refs": [anim_by_name[anim]]})
    m = did_m = next(x for x in M["texts"] if x["id"] == s["material_id"])
    c = json.loads(m["content"]); st0 = c["styles"][0]
    if two:
        n1 = text.index("\n") + 1
        s1 = copy.deepcopy(st0); s1["range"] = [0, n1]; s1["size"] = 15
        s2 = copy.deepcopy(c["styles"][-1]); s2["range"] = [n1, len(text)]; s2["size"] = 13.5
        c["styles"] = [s1, s2]
    else:
        s1 = copy.deepcopy(st0); s1["range"] = [0, len(text)]; s1["size"] = 15; c["styles"] = [s1]
    c["text"] = text; m["content"] = json.dumps(c, ensure_ascii=False)
    widest = max(font.getlength(text[x["range"][0]:x["range"][1]].strip("\n")) * x["size"] / 100 * k_px for x in c["styles"])
    sc = round(min(1.35, 720 / widest), 3)
    s["clip"]["scale"] = {"x": sc, "y": sc}
    s["clip"]["transform"]["y"] = {"top": 0.505, "cta": -0.48}.get(place, -0.373 if two else -0.42)
    st, en = F(a), F(b)
    s["target_timerange"] = {"start": st, "duration": en - st}
    tt["segments"].append(s); cap_starts.append((st, snd, text))

# ---------------- 5. audio: music, hook, caption SFX (sparse), transitions, Ka-ching ----------------
# Sounds are chosen per clip in the config (user 11-29: not one fixed sound per animation, not the same BGM
# every time). Pool = every audio segment in every CapCut project, template projects first.
import re
aud_t = [t for t in T["tracks"] if t["type"] == "audio"]
PH = re.compile(r"##_draftpath_placeholder_[0-9A-Fa-f-]+_##")
pool = {}
for pj in [TPL, "05haier_TikTok"] + sorted(os.listdir(ROOT)):
    fp = os.path.join(ROOT, pj, "draft_content.json")
    if not os.path.isfile(fp): continue
    try: P = json.load(open(fp, encoding="utf-8"))
    except Exception: continue
    pidx = index(P["materials"])
    for t in P["tracks"]:
        if t["type"] != "audio": continue
        for s in t["segments"]:
            x = pidx[s["material_id"]][1]; p = x.get("path", "")
            local = os.path.join(ROOT, pj, PH.sub("", p).lstrip("/\\")) if PH.search(p) else p
            if x.get("name") and x["name"] not in pool and os.path.exists(local):
                pool[x["name"]] = (pj, pidx, s, local)
def pseg(name_start):
    for k, v in pool.items():
        if k.startswith(name_start): return k, v
    raise KeyError(name_start)
def clone_pool(name_start):
    k, (pj, pidx, s, local) = pseg(name_start)
    def cm(mid):
        kk, x = pidx[mid]; y = copy.deepcopy(x); y["id"] = nid()
        if isinstance(y.get("path"), str) and PH.search(y["path"]):
            y["path"] = PH.sub(ph_new + "_##", y["path"])
            dst = os.path.join(D, "materials", "audio", os.path.basename(local))
            if not os.path.exists(dst): shutil.copy2(local, dst)
        M.setdefault(kk, []).append(y); return y
    n = copy.deepcopy(s); n["id"] = nid(); n["material_id"] = cm(s["material_id"])["id"]
    n["extra_material_refs"] = [cm(r)["id"] for r in s["extra_material_refs"] if r in pidx and pidx[r][0] != "audio_fades"]
    return n, pidx[s["material_id"]][1].get("duration", 2 * US)
events = []   # (start, sound name, max dur s, vol or None, must)
events.append((0, HOOK_SFX[0], 6.0, HOOK_SFX[1], True))
events.append((max(0, F(TITLE[0]) - q(0.2)), TITLE_SFX, 2.3, 0.22, True))
for st, snd, text in cap_starts:
    if "สั่งซื้อ" in text or "ตะกร้า" in text: events.append((st, "Ka-ching", 2.1, 0.23, True)); continue
    if snd: events.append((st + q(snd[2] if len(snd) > 2 else 0), snd[0], 0.77 if snd[0].startswith("typewriter") else 2.5, snd[1], False))
for t in trans_times: events.append((max(0, t - q(0.3)), TRANS_SFX, 1.2, 0.47, False))   # user 07: typewriter 0.77 s, swipe 0.47
events.sort(key=lambda e: e[0])
kept, last, last_by = [], -1e18, {}
for e in events:
    if not e[4] and (e[0] - last < 2 * US or e[0] - last_by.get(e[1], -1e18) < 6 * US): continue
    kept.append(e); last = e[0]; last_by[e[1]] = e[0]
atracks = []
for e in kept:
    s, mdur = clone_pool(e[1]); dd = int(min(e[2] * US, mdur, END - e[0]) // FR * FR)
    s["target_timerange"] = {"start": e[0], "duration": dd}; s["source_timerange"] = {"start": 0, "duration": dd}
    if e[3] is not None: s["volume"] = e[3]
    for t in atracks:
        if all(e[0] >= x["target_timerange"]["start"] + x["target_timerange"]["duration"] for x in t["segments"]):
            t["segments"].append(s); break
    else:
        nt = copy.deepcopy(aud_t[0]); nt["id"] = nid(); nt["segments"] = [s]; atracks.append(nt)
music, mdur = clone_pool(MUSIC[0]); music["volume"] = MUSIC[1]
music["target_timerange"] = {"start": 0, "duration": min(END, mdur)}; music["source_timerange"] = {"start": 0, "duration": min(END, mdur)}
fade = copy.deepcopy(next(x for x in TM["audio_fades"])); fade["id"] = nid(); fade["fade_in_duration"] = 0
fade["fade_out_duration"] = int(1.8 * US); M.setdefault("audio_fades", []).append(fade); music["extra_material_refs"].append(fade["id"])
mt = copy.deepcopy(aud_t[0]); mt["id"] = nid(); mt["segments"] = [music]; atracks.append(mt)

d["tracks"] = [main, over] + extra_tracks + [tt] + atracks
d["duration"] = END

# ---------------- 6. write + register ----------------
out = json.dumps(d, ensure_ascii=False)
if DRY: open(DRY, "w", encoding="utf-8").write(out); print("dry ->", DRY); sys.exit(0)
tl = os.path.join(D, "Timelines", d["id"])
for p in (D, tl):
    for fn in ("draft_content.json", "draft_content.json.bak", "template-2.tmp"):
        if fn == "draft_content.json" or os.path.exists(os.path.join(p, fn)):
            open(os.path.join(p, fn), "w", encoding="utf-8").write(out)
if INPLACE:
    mi = json.load(open(os.path.join(D, "draft_meta_info.json"), encoding="utf-8")); mi["tm_duration"] = END
    json.dump(mi, open(os.path.join(D, "draft_meta_info.json"), "w", encoding="utf-8"), ensure_ascii=False)
    print("rewrote in place", NAME, "len %.2f s" % (END / US), "sfx", len(kept))
    for e in kept: print("  %6.2f %s" % (e[0] / US, e[1]))
    sys.exit(0)
new_draft = nid(); dp = D.replace("\\", "/")
mi = json.load(open(os.path.join(D, "draft_meta_info.json"), encoding="utf-8"))
mi.update({"draft_id": new_draft, "draft_name": NAME, "draft_fold_path": dp, "tm_duration": END})
for k in list(mi):
    if k.startswith("tm_draft_cloud") or k == "cloud_package_completed_time": mi[k] = "" if isinstance(mi[k], str) else 0
json.dump(mi, open(os.path.join(D, "draft_meta_info.json"), "w", encoding="utf-8"), ensure_ascii=False)
rp = os.path.join(ROOT, "root_meta_info.json"); shutil.copy2(rp, rp + ".before_" + NAME)
r = json.load(open(rp, encoding="utf-8"))
e = copy.deepcopy(next(x for x in r["all_draft_store"] if x["draft_name"] == SRC))
e.update({"draft_id": new_draft, "draft_name": NAME, "draft_fold_path": dp, "draft_cover": dp + "\\draft_cover.jpg",
          "draft_json_file": dp + "\\draft_content.json", "tm_duration": END, "tm_draft_modified": int(time.time() * 1e6)})
for k in list(e):
    if k.startswith("tm_draft_cloud"): e[k] = "" if isinstance(e[k], str) else 0
r["all_draft_store"].insert(0, e)
json.dump(r, open(rp, "w", encoding="utf-8"), ensure_ascii=False)
print("built", NAME, "len %.2f s" % (END / US), "host pieces", len(new) - 1, "captions", len(tt["segments"]), "sfx", len(kept))
for e in kept: print("  %6.2f %s" % (e[0] / US, e[1]))
