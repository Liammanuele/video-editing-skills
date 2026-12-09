# 15 dec_TikTok round 3 (user 12-03): ON TOP of the user's own edits.
#  1. New hook: 4 flash shots x 0.333 s (rider / Go 4 / Clip 5 / Wind 3S to camera) with one big word each
#     "สายซิ่ง / สายคาเฟ่ / สายลุย / คุณสายไหน?" (echo of the VO's "ไม่ว่าจะเป็นสายไหน"), eased punch zoom per flash,
#     VHS Tape effect, shutter clicks + impact; everything after the old 1st shot rippled +0.30 s.
#  2. Text style = the user's own r2 fixes: spec numbers in Roc Grotesk ExtraBold (not Wide), label 0.12 above spec,
#     specs moved up off the bottom (-0.345/-0.223), names at the top (0.622, scale 1.6), no blank gap between captions.
#   python hook15_r3.py [--dry out.json]          (CapCut must be closed to write)
import json, os, sys, copy, uuid, subprocess, shutil, re
from PIL import ImageFont
ROOT = os.path.expandvars(r"%LOCALAPPDATA%\CapCut\User Data\Projects\com.lveditor.draft")
NAME = "15 dec_TikTok"; P = os.path.join(ROOT, NAME)
US = 1_000_000; FR = US / 30
def q(s): return int(round(round(s * 30) * FR))
def nid(): return str(uuid.uuid4()).upper()
DRY = sys.argv[sys.argv.index("--dry") + 1] if "--dry" in sys.argv else None
if not DRY:
    assert not subprocess.run(["powershell", "-NoProfile", "-Command", "Get-Process *CapCut* -ErrorAction SilentlyContinue"],
                              capture_output=True, text=True).stdout.strip(), "CapCut is open - close it first"
d = json.load(open(os.path.join(P, "draft_content.json"), encoding="utf-8")); M = d["materials"]
def index(mats):
    o = {}
    for k, v in mats.items():
        if isinstance(v, list):
            for x in v:
                if isinstance(x, dict) and "id" in x: o[x["id"]] = (k, x)
    return o
idx = index(M)
def clone_mat(src_idx, mid):
    k, x = src_idx[mid]; y = copy.deepcopy(x); y["id"] = nid(); M.setdefault(k, []).append(y); idx[y["id"]] = (k, y); return y
def clone_seg(src_idx, s, keep=lambda k: True):
    n = copy.deepcopy(s); n["id"] = nid(); n["material_id"] = clone_mat(src_idx, s["material_id"])["id"]
    n["extra_material_refs"] = [clone_mat(src_idx, r)["id"] for r in s["extra_material_refs"] if r in src_idx and keep(src_idx[r][0])]
    return n
st_ = lambda s: s["target_timerange"]["start"]; en_ = lambda s: s["target_timerange"]["start"] + s["target_timerange"]["duration"]
def txt(s): return json.loads(idx[s["material_id"]][1]["content"])["text"]
FLASH = q(1 / 3); HOOK = 4 * FLASH
vt = d["tracks"][0]; assert vt["type"] == "video"
first = vt["segments"][0]; OLD = en_(first); SHIFT = HOOK - OLD       # 1.0333 -> 1.3333 : +0.30 s
assert st_(first) == 0 and abs(SHIFT - q(0.3)) < FR, (OLD, SHIFT)

# ---------- 1. ripple everything from the old 2nd shot on ----------
for t in d["tracks"]:
    for s in t["segments"]:
        if s is first: continue
        if st_(s) >= OLD - FR // 2: s["target_timerange"]["start"] += SHIFT
        elif en_(s) > OLD + q(5): s["target_timerange"]["duration"] += SHIFT          # whole-clip filter / BGM
d["duration"] += SHIFT

# ---------- 2. flash shots ----------
def shot_from(iosid):
    return next(s for s in vt["segments"] if iosid in idx[s["material_id"]][1]["path"])
FL = [("64FBBB12", 0.20, "สายซิ่ง"), ("2E82C41A", 0.50, "สายคาเฟ่"), ("BB0D49F3", 1.00, "สายลุย"), ("0BACF390", 8.00, "คุณสายไหน?")]
kp = None
for s in vt["segments"]:
    for kl in s.get("common_keyframes", []):
        if kl["keyframe_list"]: kp = kl["keyframe_list"][0]; break
    if kp: break
def kft(ptype, pts, curve):
    t = {"id": nid(), "material_id": "", "property_type": ptype, "keyframe_list": []}
    for off, v in pts:
        k = copy.deepcopy(kp); k["id"] = nid(); k["time_offset"] = int(off); k["values"] = [v]; k["curveType"] = curve; t["keyframe_list"].append(k)
    return t
flashes = []
for i, (iosid, ss, word) in enumerate(FL):
    tpl = first if i == 0 else shot_from(iosid)
    s = copy.deepcopy(tpl); s["id"] = nid()
    s["extra_material_refs"] = [clone_mat(idx, r)["id"] for r in tpl["extra_material_refs"] if r in idx and idx[r][0] not in ("transitions", "material_animations")]
    s["material_id"] = clone_mat(idx, tpl["material_id"])["id"]
    s["target_timerange"] = {"start": i * FLASH, "duration": FLASH}; s["source_timerange"] = {"start": q(ss), "duration": FLASH}
    s0 = q(ss)
    s["common_keyframes"] = [kft("KFTypePositionX", [(s0, 0.0)], "Line"), kft("KFTypePositionY", [(s0, 0.0)], "Line"),
                             kft("KFTypeScaleX", [(s0, 1.0), (s0 + q(0.27), 1.15)], "FreeCurveInOut"), kft("KFTypeRotation", [(s0, 0.0)], "Line")]
    s["clip"]["scale"] = {"x": 1.0, "y": 1.0}; s["clip"]["transform"] = {"x": 0.0, "y": 0.0}; s["volume"] = 0.0
    flashes.append(s)
vt["segments"] = flashes + vt["segments"][1:]

# ---------- 3. VHS Tape effect over the hook (from any project where its cache exists) ----------
fx = None
for pj in sorted(os.listdir(ROOT)):
    p = os.path.join(ROOT, pj, "draft_content.json")
    if pj == NAME or not os.path.isfile(p): continue
    try: D = json.load(open(p, encoding="utf-8"))
    except Exception: continue
    di = index(D["materials"])
    for t in D["tracks"]:
        if t["type"] != "effect": continue
        for s in t["segments"]:
            m = di.get(s["material_id"], ("", {}))[1]
            if m.get("name") == "VHS Tape" and os.path.exists(m.get("path", "")): fx = (D, di, t, s); break
        if fx: break
    if fx: break
assert fx, "VHS Tape not cached"
_, di, et, es = fx
e = clone_seg(di, es); e["target_timerange"] = {"start": 0, "duration": HOOK}
fxt = next((t for t in d["tracks"] if t["type"] == "effect" and all(st_(x) >= HOOK for x in t["segments"])), None)
if fxt: fxt["segments"].insert(0, e)
else:
    nt = copy.deepcopy(et); nt["id"] = nid(); nt["segments"] = [e]; d["tracks"].insert(1, nt)

# ---------- 4. hook words ----------
F_TH = "C:/Users/liamv/AppData/Local/Microsoft/Windows/Fonts/DB Helvethaica X Bd v3.2.ttf"
pw = lambda t: ImageFont.truetype(F_TH, 100).getlength(t)
tt0 = next(t for t in d["tracks"] if t["type"] == "text")
tpl = next(s for s in tt0["segments"] if txt(s) == "พาไปด้วยทุกที่")
K = 400 / (1.42 * pw("พาไปด้วยทุกที่"))               # px on 1080 per (scale * pil width), measured on the preview
wt = copy.deepcopy(tt0); wt["id"] = nid(); wt["segments"] = []
for i, (_, _, word) in enumerate(FL):
    s = clone_seg(idx, tpl, keep=lambda k: k != "material_animations")
    m = idx[s["material_id"]][1]; c = json.loads(m["content"]); stl = c["styles"][0]; stl["range"] = [0, len(word)]
    if i == 3:                                             # the question: JBL orange, white outline (user's 6 โปร rule)
        stl["fill"]["content"]["solid"]["color"] = [0.992, 0.267, 0.071]
        for k in stl.get("strokes", []): k["content"]["solid"]["color"] = [1, 1, 1]; k["width"] = max(k.get("width", 0), 0.06)
    c["text"] = word; c["styles"] = [stl]; m["content"] = json.dumps(c, ensure_ascii=False)
    sc = round(min(4.2, (860 if i == 3 else 760) / (K * pw(word))), 3)
    s["clip"]["scale"] = {"x": sc, "y": sc}; s["clip"]["transform"] = {"x": 0.0, "y": [-0.30, -0.42, -0.40, -0.56][i]}    # under faces + products
    s["target_timerange"] = {"start": i * FLASH, "duration": FLASH}
    wt["segments"].append(s)
d["tracks"].insert(d["tracks"].index(tt0), wt)

# ---------- 5. hook sounds ----------
SH = "D:/Tools/ใช้บ่อย/ใช้บ่อย/SFX pack vol.1/SFX pack vol.1/"
aud_tpl_t = next(t for t in d["tracks"] if t["type"] == "audio" and any(idx[s["material_id"]][1].get("name") == "Whoosh.wav" for s in t["segments"]))
aud_tpl = next(s for s in aud_tpl_t["segments"] if idx[s["material_id"]][1].get("name") == "Whoosh.wav")
def dur_of(p): return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], capture_output=True, text=True).stdout)
ht = copy.deepcopy(aud_tpl_t); ht["id"] = nid(); ht["segments"] = []
for t0, f, mx, vol in [(FLASH, "Shutters and other camera sounds/shutter1.wav", 0.3, 0.40), (2 * FLASH, "Shutters and other camera sounds/shutter2.wav", 0.3, 0.40),
                       (3 * FLASH, "Risers+Hits/Impact1.wav", 1.0, 0.35)]:
    p = SH + f; assert os.path.exists(p), p
    s = clone_seg(idx, aud_tpl); m = idx[s["material_id"]][1]
    m.update({"name": os.path.basename(p), "path": p, "duration": int(dur_of(p) * US // FR * FR), "unique_id": "", "local_material_id": ""})
    dd = min(m["duration"], q(mx)); s["target_timerange"] = {"start": t0, "duration": dd}; s["source_timerange"] = {"start": 0, "duration": dd}; s["volume"] = vol
    ht["segments"].append(s)
d["tracks"].append(ht)
for t in d["tracks"]:                      # moto pull-away only under the rider flash
    for s in t["segments"]:
        if t["type"] == "audio" and idx[s["material_id"]][1].get("name") == "SMMOTOGO.WAV":
            s["target_timerange"]["duration"] = s["source_timerange"]["duration"] = q(0.6)

# ---------- 6. text style like the user's own r2 fixes ----------
F_EB = "C:/Users/liamv/AppData/Local/Microsoft/Windows/Fonts/Kostic - Roc Grotesk ExtraBold.otf"
texts = [(s, t) for t in d["tracks"] if t["type"] == "text" and t is not wt for s in t["segments"]]
by = {txt(s): s for s, _ in texts}
def style(s, y=None, sc=None, font=None, col=None):
    m = idx[s["material_id"]][1]; c = json.loads(m["content"])
    for x in c["styles"]:
        if font: x["font"]["path"] = font
        if col: x["fill"]["content"]["solid"]["color"] = col
    m["content"] = json.dumps(c, ensure_ascii=False)
    if y is not None: s["clip"]["transform"]["y"] = y
    if sc is not None: s["clip"]["scale"] = {"x": sc, "y": sc}
style(by["IP67"], y=-0.345, font=F_EB); style(by["กันน้ำกันฝุ่น"], y=-0.223)
style(by["5 HOURS"], y=-0.345, sc=1.39, font=F_EB); style(by["แบตใช้งานได้"], y=-0.223)
style(by["CLIP 5"], y=0.622, sc=1.606)
# no blank between captions (user closed them: next caption starts where the previous ends)
order = sorted({st_(s) for s, _ in texts})
groups = [[s for s, _ in texts if st_(s) == t0] for t0 in order]
for a, b in zip(groups, groups[1:]):
    ea = max(en_(x) for x in a); sb = st_(b[0])
    if HOOK <= ea < sb and sb - ea <= q(0.7):
        for x in b: x["target_timerange"]["duration"] += sb - ea; x["target_timerange"]["start"] = ea

# ---------- validate + write ----------
ids = set(index(M))
for t in d["tracks"]:
    segs = sorted(t["segments"], key=st_)
    for a, b in zip(segs, segs[1:]):
        assert en_(a) <= st_(b) or t["type"] == "audio", ("overlap", t["type"], txt(a) if t["type"] == "text" else "", st_(a) / US)
    for s in segs:
        assert s["material_id"] in ids and all(r in ids for r in s["extra_material_refs"]), "missing ref"
out = json.dumps(d, ensure_ascii=False)
if DRY: open(DRY, "w", encoding="utf-8").write(out); print("dry ->", DRY, "dur %.2f" % (d["duration"] / US)); sys.exit()
bk = os.path.join(P, "draft_content.before_hook_r3.json"); shutil.copy2(os.path.join(P, "draft_content.json"), bk)
for p in [P, os.path.join(P, "Timelines", d["id"])]:
    if not os.path.isdir(p): continue
    for fn in ("draft_content.json", "draft_content.json.bak", "template-2.tmp"):
        if fn == "draft_content.json" or os.path.exists(os.path.join(p, fn)): open(os.path.join(p, fn), "w", encoding="utf-8").write(out)
mi = json.load(open(os.path.join(P, "draft_meta_info.json"), encoding="utf-8")); mi["tm_duration"] = d["duration"]
json.dump(mi, open(os.path.join(P, "draft_meta_info.json"), "w", encoding="utf-8"), ensure_ascii=False)
print("written", NAME, "dur %.2f" % (d["duration"] / US), "backup", bk)
