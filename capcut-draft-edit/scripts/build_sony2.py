# Sony storyboard clip builder v2 (12-08, "SONY NOV 05/06/09"). Grown from build_sony.py (NOV01 r3) + more CapCut tricks:
#   shots placed to a storyboard over the user's VO, split-screen montage (Rectangle masks), video in-animations,
#   CapCut video effects per section, short local Adjust "looks", filters, keyframe zooms, per-clip SFX/BGM.
#   python build_sony2.py cfg_sony_06.py [--replace] [--dry out.json]      (CapCut must be closed)
# cfg = python file defining SRC, NAME, END, VO_VOL, SHOTS, PANELS, TRANS, TEXTS, SFX, BGM..., EFFECTS, LOOKS, ADJUST...
import json, os, sys, copy, uuid, shutil, time, re, subprocess
from PIL import ImageFont
CFG = {}; exec(open(sys.argv[1], encoding="utf-8").read(), CFG)
ROOT = os.path.expandvars(r"%LOCALAPPDATA%\CapCut\User Data\Projects\com.lveditor.draft")
SRC, NAME, REF = CFG["SRC"], CFG["NAME"], "18 dec"
END = CFG["END"]
US = 1_000_000; FR = US / 30
def q(s): return int(round(round(s * 30) * FR))
def nid(): return str(uuid.uuid4()).upper()
FONTS = "C:/Users/liamv/AppData/Local/Microsoft/Windows/Fonts/"
F_EN, F_TH, F_REF = FONTS + "SSTBold.TTF", FONTS + "DB Helvethaica X Med v3.2.ttf", FONTS + "DB Helvethaica X Bd v3.2.ttf"
TOP = CFG.get("TOP", 0.575); LINE_SP = -0.23
STABLE = {"stable_level": 2, "matrix_path": "", "time_range": {"start": 0, "duration": 0}}

S, D = os.path.join(ROOT, SRC), os.path.join(ROOT, NAME)
DRY = sys.argv[sys.argv.index("--dry") + 1] if "--dry" in sys.argv else None
if not DRY:
    if os.path.exists(D):
        if "--replace" not in sys.argv: sys.exit(NAME + " exists - stop")
        bk = os.path.join(os.environ.get("TEMP", "."), NAME.replace(" ", "_") + "_old_" + time.strftime("%H%M%S"))
        shutil.move(D, bk); print("old copy moved to", bk)
        rp0 = os.path.join(ROOT, "root_meta_info.json"); r0 = json.load(open(rp0, encoding="utf-8"))
        r0["all_draft_store"] = [x for x in r0["all_draft_store"] if x["draft_name"] != NAME]
        json.dump(r0, open(rp0, "w", encoding="utf-8"), ensure_ascii=False)

d = json.load(open(os.path.join(S, "draft_content.json"), encoding="utf-8")); M = d["materials"]
T = json.load(open(os.path.join(ROOT, REF, "draft_content.json"), encoding="utf-8"))
def index(mats):
    o = {}
    for k, v in mats.items():
        if isinstance(v, list):
            for x in v:
                if isinstance(x, dict) and "id" in x: o[x["id"]] = (k, x)
    return o
did, tid = index(M), index(T["materials"])
def clone_from(idx, mid):
    k, x = idx[mid]; y = copy.deepcopy(x); y["id"] = nid(); M.setdefault(k, []).append(y); return y
def clone_seg(idx, s, keep=lambda k: True):
    n = copy.deepcopy(s); n["id"] = nid(); n["material_id"] = clone_from(idx, s["material_id"])["id"]
    n["extra_material_refs"] = [clone_from(idx, r)["id"] for r in s["extra_material_refs"] if r in idx and keep(idx[r][0])]
    return n
seg_end = lambda s: s["target_timerange"]["start"] + s["target_timerange"]["duration"]

# ---- pools from every project: text/video anims, transitions, masks, effects, filters, sounds ----
ANIM, TRP, MASK, PJ = {}, {}, {}, {}
FX, FILT, LIBSND = {}, {}, {}
for pj in sorted(os.listdir(ROOT)):
    p = os.path.join(ROOT, pj, "draft_content.json")
    if not os.path.isfile(p) or pj == NAME: continue
    try: P = json.load(open(p, encoding="utf-8"))
    except Exception: continue
    pix = index(P["materials"])
    for mm in [P["materials"]] + [dr["draft"]["materials"] for dr in P["materials"].get("drafts", []) if dr.get("draft")]:
        for x in mm.get("material_animations", []):
            for a in x["animations"]:
                if os.path.exists(a.get("path", "")): ANIM.setdefault((a.get("material_type"), a["name"], a["type"]), a)
        for x in mm.get("transitions", []):
            if os.path.exists(x.get("path", "")): TRP.setdefault(x["name"], x)
        for x in mm.get("common_mask", []) + mm.get("masks", []):
            if os.path.exists(x.get("path", "")): MASK.setdefault((x.get("name"), [k for k in ("common_mask", "masks") if x in mm.get(k, [])][0]), x)
    subs = [(P["tracks"], pix)] + [(dr["draft"]["tracks"], index(dr["draft"]["materials"])) for dr in P["materials"].get("drafts", []) if dr.get("draft")]
    for trs, pix in subs:
      for t in trs:
        for x in t["segments"]:
            if x["material_id"] not in pix: continue
            m = pix[x["material_id"]][1]
            if t["type"] == "effect" and os.path.exists(m.get("path", "")): FX.setdefault(m.get("name"), (t, x, pix))
            if t["type"] == "filter" and os.path.exists(m.get("path", "")): FILT.setdefault(m.get("name"), (t, x, pix))
            if t["type"] == "audio" and m.get("type") in ("sound", "music") and os.path.exists(m.get("path", "")): LIBSND.setdefault(m["name"], (pix, x))
def proj(n):
    if n not in PJ:
        P = json.load(open(os.path.join(ROOT, n, "draft_content.json"), encoding="utf-8")); PJ[n] = (P, index(P["materials"]))
    return PJ[n]
def find_seg(n, ttype, pred):
    P, ix = proj(n)
    for t in P["tracks"]:
        if t["type"] != ttype: continue
        for x in t["segments"]:
            if x["material_id"] in ix and pred(ix[x["material_id"]][1]): return t, x, ix
    raise SystemExit(f"no {ttype} in {n}")

# ================= 1. video =================
vtracks = [t for t in d["tracks"] if t["type"] == "video"]
SRCSEG = {}   # material_name -> a user segment that uses it (any video track)
for t in vtracks:
    for s in t["segments"]:
        SRCSEG.setdefault(did[s["material_id"]][1]["material_name"], s)
kp_proto = {"id": "", "curveType": "Line", "time_offset": 0, "left_control": {"x": 0.0, "y": 0.0}, "right_control": {"x": 0.0, "y": 0.0},
            "values": [0.0], "string_value": "", "graphID": ""}
def kft(ptype, pts, curve="Line"):
    t = {"id": nid(), "material_id": "", "property_type": ptype, "keyframe_list": []}
    for off, v in pts:
        k = copy.deepcopy(kp_proto); k["id"] = nid(); k["time_offset"] = int(off); k["values"] = [v]; k["curveType"] = curve; t["keyframe_list"].append(k)
    return t
BRIGHT_TPL = next(m for m in proj("0521")[0]["materials"]["effects"] if m.get("type") == "brightness")
RAMP = next(m for m in proj("Present งานแต่ง")[0]["materials"]["speeds"] if m.get("mode") == 1)   # "Flash in" curve
def make_shot(st, en, f, ss, zoom=None, o=None):
    o = o or {}
    s = copy.deepcopy(SRCSEG[f]); s["id"] = nid()
    s["extra_material_refs"] = [clone_from(did, r)["id"] for r in s["extra_material_refs"]
                                if r in did and did[r][0] not in ("material_animations", "transitions", "common_mask", "masks")]
    vm = clone_from(did, s["material_id"]); s["material_id"] = vm["id"]
    # 12-08 tricks: o["ramp"] = CapCut speed curve "Flash in" (user's own "Present งานแต่ง": fast -> slow-mo, avg speed 0.297,
    # source = target x 0.297). Source duration shrinks, keyframes stay in SOURCE time.
    sp = RAMP["speed"] if o.get("ramp") else 1.0
    sdur = int(round((q(en) - q(st)) * sp))
    if vm.get("type") != "photo":
        assert q(ss) + sdur <= vm["duration"] + 2, ("clip too short", f, ss, en - st, vm["duration"] / US)
        vm["stable"] = copy.deepcopy(STABLE)
    s["target_timerange"] = {"start": q(st), "duration": q(en) - q(st)}
    s["source_timerange"] = {"start": q(ss), "duration": sdur}
    s["volume"] = 0.0; s["speed"] = sp; s["common_keyframes"] = []
    if o.get("ramp"):
        for r in s["extra_material_refs"]:
            m_ = index(M).get(r)
            if m_ and m_[0] == "speeds":
                keep_id = m_[1]["id"]; m_[1].clear(); m_[1].update(copy.deepcopy(RAMP)); m_[1]["id"] = keep_id
    s["clip"]["scale"] = {"x": o.get("scale", 1.0), "y": o.get("scale", 1.0)}; s["clip"]["transform"] = {"x": o.get("x", 0.0), "y": o.get("y", 0.0)}
    s["clip"]["rotation"] = 0.0
    if o.get("bright"):
        bm = copy.deepcopy(BRIGHT_TPL); bm["id"] = nid(); bm["value"] = o["bright"]; M.setdefault("effects", []).append(bm); s["extra_material_refs"].append(bm["id"])
    if o.get("shake"):   # impact frame (tricks #4): eased punch + 7-frame uneven shake at shot time t (s), all in SOURCE time
        t_ = q(ss) + int(q(o["shake"]) * sp); base = o.get("scale", 1.0); F1 = int(FR * sp) or 1
        jx, jy, jr = [0, .035, -.03, .022, -.014, .007, 0], [0, -.025, .028, -.016, .01, -.004, 0], [0, 1.6, -1.3, .9, -.5, .2, 0]
        s["common_keyframes"] = [kft("KFTypePositionX", [(t_ + k * F1, o.get("x", 0.0) + v) for k, v in enumerate(jx)], "FreeCurveInOut"),
                                 kft("KFTypePositionY", [(t_ + k * F1, o.get("y", 0.0) + v) for k, v in enumerate(jy)], "FreeCurveInOut"),
                                 kft("KFTypeScaleX", [(t_, base), (t_ + 2 * F1, base * 1.14), (t_ + 9 * F1, base * 1.06)], "FreeCurveOut"),
                                 kft("KFTypeRotation", [(t_ + k * F1, v) for k, v in enumerate(jr)], "FreeCurveInOut")]
        zoom = None
    if zoom:
        s0 = q(ss); dur = sdur; base = o.get("scale", 1.0)
        # tricks #14: every zoom eased (slow zooms were Line before 12-08)
        if zoom[0] == "slow": pts, curve = [(s0, zoom[1] * base), (s0 + dur - q(1 / 30), zoom[2] * base)], "FreeCurveInOut"
        else: pts, curve = [(s0 + q(zoom[3]), zoom[1] * base), (s0 + q(zoom[3]) + q(zoom[4]), zoom[2] * base)], "FreeCurveInOut"
        s["common_keyframes"] = [kft("KFTypePositionX", [(pts[0][0], o.get("x", 0.0))]), kft("KFTypePositionY", [(pts[0][0], o.get("y", 0.0))]),
                                 kft("KFTypeScaleX", pts, curve), kft("KFTypeRotation", [(pts[0][0], 0.0)])]
        s["clip"]["scale"] = {"x": pts[0][1], "y": pts[0][1]}
    if o.get("vin"):   # video in-animation (name, seconds)
        a = copy.deepcopy(ANIM[("video", o["vin"][0], "in")]); a["start"] = 0; a["duration"] = q(o["vin"][1])
        am = {"id": nid(), "type": "sticker_animation", "animations": [a], "multi_language_current": "none"}
        M.setdefault("material_animations", []).append(am); s["extra_material_refs"].append(am["id"])
    if o.get("mask"):  # (width, height) as fraction of the clip, centred
        key = next(k for k in MASK if k[0] == "Rectangle"); mk = copy.deepcopy(MASK[key]); mk["id"] = nid()
        mk["config"].update({"width": o["mask"][0], "height": o["mask"][1], "centerX": 0.0, "centerY": 0.0, "rotation": 0.0,
                             "feather": 0.0, "roundCorner": 0.0, "invert": False})
        M.setdefault(key[1], []).append(mk); s["extra_material_refs"].append(mk["id"])
    return s
SHOTS = CFG["SHOTS"]
new_v = []
for i, sh in enumerate(SHOTS):
    st, f, ss = sh[0], sh[1], sh[2]; zoom = sh[3] if len(sh) > 3 else None; o = sh[4] if len(sh) > 4 else {}
    en = SHOTS[i + 1][0] if i + 1 < len(SHOTS) else END
    o = dict(o); o.setdefault("bright", CFG.get("BRIGHT", {}).get(f))
    new_v.append(make_shot(st, en, f, ss, zoom, o))
# KEEP = (until_s, {material_name: volume}): the user's own main-track cut before until_s stays as it is (live talk/sound,
# 12-08 NOV 08 street-interview opening); SHOTS then start at until_s.
if CFG.get("KEEP"):
    kept = []
    for s in vtracks[0]["segments"]:
        if seg_end(s) <= q(CFG["KEEP"][0]) + 2:
            s = copy.deepcopy(s); nm = did[s["material_id"]][1]["material_name"]
            if nm in CFG["KEEP"][1]: s["volume"] = CFG["KEEP"][1][nm]
            kept.append(s)
    f0 = new_v[0]["target_timerange"]; dlt = seg_end(kept[-1]) - f0["start"]
    assert abs(dlt) <= 2, ("KEEP end != first shot", seg_end(kept[-1]))
    f0["start"] += dlt; f0["duration"] -= dlt; new_v[0]["source_timerange"]["duration"] -= dlt; new_v = kept + new_v
for s in new_v:
    for t0, (nm, td) in CFG.get("TRANS", {}).items():
        if q(t0) == seg_end(s):
            t = copy.deepcopy(TRP[nm]); t["id"] = nid(); t["duration"] = q(td); M.setdefault("transitions", []).append(t)
            s["extra_material_refs"].append(t["id"])
for a, b in zip(new_v, new_v[1:]): assert seg_end(a) == b["target_timerange"]["start"], "gap"
vt = vtracks[0]; vt["segments"] = new_v
# split-screen montage: N vertical strips, each its own overlay track, staggered in with a video in-anim
panel_tracks = []
for t0, t1, items, stagger, vin in CFG.get("PANELS", []):
    n = len(items); w = 1.0 / n
    for k, (f, ss, zoom) in enumerate(items):
        x = -1 + w + 2 * w * k
        st = t0 + stagger * k
        s = make_shot(st, t1, f, ss + stagger * k, zoom, {"x": round(x, 4), "mask": (w, 1.0), "vin": vin, "bright": CFG.get("BRIGHT", {}).get(f)})
        if k >= len(panel_tracks):
            nt = copy.deepcopy(vtracks[1] if len(vtracks) > 1 else vt); nt["id"] = nid(); nt["segments"] = []; nt["flag"] = 2; panel_tracks.append(nt)
        panel_tracks[k]["segments"].append(s)
# tricks #6 mask reveal: REVEALS = [(t, dur)] -> the shot that starts at t is laid on an overlay track from t-dur, inside a
# Rectangle mask whose width opens 0 -> 1 from the centre (eased). Mask keyframes as in the user's 15 dec_TikTok (SOURCE time,
# all 6 KFTypeCommonMask* tracks). The main track cuts to the same frame at t = seamless.
rev_track = None
for t0, dur in CFG.get("REVEALS", []):
    base = next(s for s in new_v if s["target_timerange"]["start"] == q(t0))
    s = copy.deepcopy(base); s["id"] = nid()
    s["extra_material_refs"] = [clone_from(index(M), r)["id"] for r in base["extra_material_refs"]
                                if index(M)[r][0] not in ("material_animations", "transitions")]
    s["material_id"] = clone_from(index(M), base["material_id"])["id"]
    s0r = base["source_timerange"]["start"] - q(dur); assert s0r >= 0, ("reveal needs earlier source", t0)
    s["target_timerange"] = {"start": q(t0) - q(dur), "duration": q(dur)}; s["source_timerange"] = {"start": s0r, "duration": q(dur)}
    for kl in s.get("common_keyframes", []):
        kl["id"] = nid()
        for k in kl["keyframe_list"]: k["id"] = nid()
    key = next(k for k in MASK if k[0] == "Rectangle"); mk = copy.deepcopy(MASK[key]); mk["id"] = nid()
    mk["config"].update({"width": 0.02, "height": 1.2, "centerX": 0.0, "centerY": 0.0, "rotation": 0.0, "feather": 0.12, "roundCorner": 0.0, "invert": False})
    M.setdefault(key[1], []).append(mk); s["extra_material_refs"].append(mk["id"])
    e_ = s0r + q(dur) - q(1 / 30)
    s["common_keyframes"] = s.get("common_keyframes", []) + [
        kft("KFTypeCommonMaskSizeWidth", [(s0r, 0.02), (e_, 1.0)], "FreeCurveInOut"), kft("KFTypeCommonMaskSizeHeight", [(s0r, 1.2)]),
        kft("KFTypeCommonMaskPositionX", [(s0r, 0.0)]), kft("KFTypeCommonMaskPositionY", [(s0r, 0.0)]),
        kft("KFTypeCommonMaskRotation", [(s0r, 0.0)]), kft("KFTypeCommonMaskFeather", [(s0r, 0.12)])]
    if rev_track is None:
        rev_track = copy.deepcopy(vtracks[1] if len(vtracks) > 1 else vt); rev_track["id"] = nid(); rev_track["segments"] = []; rev_track["flag"] = 2
    rev_track["segments"].append(s)
if rev_track: panel_tracks.append(rev_track)
# tricks #17 progress bar: PROGRESS = (r, g, b) -> a full-width 14 px bar png (written into the copy) slides in from the left over
# the whole clip (PositionX -2 -> 0, Line; x unit = half the canvas width) so it fills left -> right. Own top video track.
prog_track = None; PROG_PNG = None
if CFG.get("PROGRESS"):
    pm_src = next((m for m in M["videos"] if m.get("type") == "photo"), None) or next(m for m in proj("SONYNOV 09")[0]["materials"]["videos"] if m.get("type") == "photo")
    pm = copy.deepcopy(pm_src); pm["id"] = nid()
    ph0 = re.match(r"##_draftpath_placeholder_[0-9A-Fa-f-]+_##", next(m["path"] for m in M["videos"] if m["path"].startswith("##_draftpath"))).group(0)
    PROG_PNG = "progress_bar.png"
    pm.update({"path": ph0 + "/materials/video/" + PROG_PNG, "material_name": PROG_PNG, "width": 1080, "height": 14, "type": "photo",
               "duration": 10800000000, "matting": {**pm.get("matting", {}), "flag": 0, "path": ""}, "extra_type_option": 0})
    M["videos"].append(pm)
    ps = copy.deepcopy(new_v[-1]); ps["id"] = nid(); ps["material_id"] = pm["id"]
    ps["extra_material_refs"] = [clone_from(index(M), r)["id"] for r in ps["extra_material_refs"] if index(M)[r][0] in ("speeds", "canvases")]
    ps["target_timerange"] = {"start": 0, "duration": q(END)}; ps["source_timerange"] = {"start": 0, "duration": q(END)}
    ps["speed"] = 1.0; ps["volume"] = 0.0; ps["clip"]["scale"] = {"x": 1.0, "y": 1.0}; ps["clip"]["transform"] = {"x": -2.0, "y": 0.985}
    ps["clip"]["rotation"] = 0.0; ps["clip"]["alpha"] = 0.9
    ps["common_keyframes"] = [kft("KFTypePositionX", [(0, -2.0), (q(END) - q(1 / 30), 0.0)]), kft("KFTypePositionY", [(0, 0.985)]),
                              kft("KFTypeScaleX", [(0, 1.0)]), kft("KFTypeRotation", [(0, 0.0)])]
    prog_track = copy.deepcopy(vtracks[1] if len(vtracks) > 1 else vt); prog_track["id"] = nid(); prog_track["segments"] = [ps]; prog_track["flag"] = 2
# Remove BG (user's GO5 / 8 JBL / 9 dec recipe, 12-08): the main shot copied onto a track ABOVE "behind" texts/effects, with
# CapCut auto cut-out (matting flag 3). CapCut keeps masks in <draft>/matting/<md5(abs video path, '/')>/2/: mask/<src us> =
# raw 256x448 uint8, maskinfo/<src us> = bbox json, mocf = timestamp list, matting_result.json = covered source range.
# We write those masks ourselves (rembg isnet-general-use) after the copy -> see make_masks() at the end.
GO5M = next(m for m in proj("GO5 Christmas 23 dec (JBL) ฟุต")[0]["materials"]["videos"] if m.get("matting", {}).get("flag") == 3)["matting"]
cut_track = None; CUTJOBS = []
for t0, t1 in CFG.get("CUTOUTS", []):
    base = next(s for s in new_v if s["target_timerange"]["start"] <= q(t0) and q(t1) <= seg_end(s))
    s = copy.deepcopy(base); s["id"] = nid()
    s["extra_material_refs"] = [clone_from(index(M), r)["id"] for r in base["extra_material_refs"]
                                if index(M)[r][0] not in ("material_animations", "transitions")]
    vm = clone_from(index(M), base["material_id"]); s["material_id"] = vm["id"]
    off = q(t0) - base["target_timerange"]["start"]
    s["target_timerange"] = {"start": q(t0), "duration": q(t1) - q(t0)}
    bsp = base.get("speed", 1.0)   # speed-ramped base (tricks #1): source range scales with the segment speed
    s["source_timerange"] = {"start": base["source_timerange"]["start"] + int(off * bsp), "duration": int((q(t1) - q(t0)) * bsp)}
    for kl in s.get("common_keyframes", []):
        kl["id"] = nid()
        for k in kl["keyframe_list"]: k["id"] = nid()
    rel = re.sub(r"##_draftpath_placeholder_[0-9A-Fa-f-]+_##", "", vm["path"]).lstrip("/\\")
    ph = re.match(r"##_draftpath_placeholder_[0-9A-Fa-f-]+_##", vm["path"]).group(0)
    absf = (D + "/" + rel).replace("\\", "/"); h = __import__("hashlib").md5(absf.encode("utf-8")).hexdigest()
    mt_ = copy.deepcopy(GO5M); mt_.update({"path": ph + "/matting\\" + h, "custom_matting_id": nid()})
    vm["matting"] = mt_; vm["extra_type_option"] = 1
    CUTJOBS.append((absf, h, s["source_timerange"]["start"], s["source_timerange"]["duration"]))
    if cut_track is None:
        cut_track = copy.deepcopy(vtracks[1] if len(vtracks) > 1 else vt); cut_track["id"] = nid(); cut_track["segments"] = []; cut_track["flag"] = 2
    cut_track["segments"].append(s)

# ================= 2. texts =================
reft = next(t for t in T["tracks"] if t["type"] == "text")
tpl = next(s for s in reft["segments"] if "กะทัดรัด" in json.loads(tid[s["material_id"]][1]["content"])["text"])
s0 = json.loads(tid[tpl["material_id"]][1]["content"])["styles"][0]["size"]
def pil_w(font, text, size=100): return ImageFont.truetype(font, size).getlength(text)
K = 410 / (1.42 * pil_w(F_REF, "เล็ก กะทัดรัด")) / s0
SZ1 = 15.0; SCALE = 480 / (K * SZ1 * pil_w(F_EN, "WH-1000XM6"))
SZ2 = 820 / (K * SCALE * pil_w(F_TH, "Minimal & Classy สวยเท่พร้อมเสียงระดับเรือธง"))
SZ3 = SZ1 * 0.62
is_th = lambda t: bool(re.search(r"[\u0E00-\u0E7F]", t))
# tricks #15 number counter: COUNTERS = [(t0, t1, from, to, "{:.0f}MP", y, opts)] -> one text per 2 frames counting up (eased out)
# over ~0.6 s, the last number holds to t1. Own text track (5 / 105 if behind).
for t0, t1, a, b, fmt, y, oo in CFG.get("COUNTERS", []):
    n = 10
    for i in range(n):
        st_ = t0 + i * 2 / 30; en_ = t0 + (i + 1) * 2 / 30 if i < n - 1 else t1
        v = a + (b - a) * (1 - (1 - (i + 1) / n) ** 2)
        CFG["TEXTS"].append((st_, en_, [fmt.format(v)] + oo.get("lines2", []), y, None,
                             dict(oo, out=(oo.get("out", "Fade Out") if i == n - 1 else None), track=5)))
ttracks = {}
for row in CFG["TEXTS"]:
    st, en, lines, y, ain = row[:5]; o = row[5] if len(row) > 5 else {}
    s = clone_seg(tid, tpl, keep=lambda k: k != "material_animations")
    mat = next(x for x in M["texts"] if x["id"] == s["material_id"])
    c = json.loads(mat["content"]); base = c["styles"][0]
    text = "\n".join(lines); styles = []; pos = 0; widest = 0
    for li, ln in enumerate(lines):
        font, size = (F_EN, SZ1) if li == 0 and not is_th(ln) else ((F_TH, SZ2 * (1.45 if li == 0 else 1)) if is_th(ln) else (F_EN, SZ3))
        stl = copy.deepcopy(base); end = pos + len(ln) + (1 if li < len(lines) - 1 else 0)
        stl["range"] = [pos, end]; stl["font"]["path"] = font; stl["size"] = round(size, 2)
        stl["fill"]["content"]["solid"]["color"] = o.get("color", [1, 1, 1]) if li == 0 else [1, 1, 1]
        for k in stl.get("strokes") or []:
            k["width"] = 0.03 if o.get("big") else 0.025; k["content"]["solid"]["color"] = [0, 0, 0]
        stl["shadows"] = [{"thickness_projection_angle": -45, "thickness_projection_enable": False, "diffuse": 0, "alpha": 0.35,
                           "distance": 4.0, "content": {"render_type": "solid", "solid": {"color": [0, 0, 0]}}, "angle": -45, "thickness_projection_distance": 0}]
        kw = o.get("kw")   # tricks #3 keyword pop: (word, colour, size x) - one word of the caption coloured + bigger
        if kw and kw[0] in ln:
            a_ = pos + ln.index(kw[0]); b_ = a_ + len(kw[0]); parts = []
            for r0, r1, hot in ((pos, a_, False), (a_, b_, True), (b_, end, False)):
                if r1 <= r0: continue
                p_ = copy.deepcopy(stl); p_["range"] = [r0, r1]
                if hot: p_["fill"]["content"]["solid"]["color"] = kw[1]; p_["size"] = round(size * kw[2], 2)
                parts.append(p_)
            styles.extend(parts); widest = max(widest, K * size * (pil_w(font, ln) + (kw[2] - 1) * pil_w(font, kw[0]))); pos = end; continue
        styles.append(stl); pos = end; widest = max(widest, K * size * pil_w(font, ln))
    c["text"] = text; c["styles"] = styles; mat["content"] = json.dumps(c, ensure_ascii=False)
    mat["has_shadow"] = True; mat["line_spacing"] = LINE_SP
    sc = SCALE * o.get("scale", 1.0); lim = o.get("maxw", 860)
    if widest * sc > lim: sc = lim / widest
    s["clip"]["transform"] = {"x": o.get("x", 0.0), "y": y}; s["clip"]["scale"] = {"x": round(sc, 4), "y": round(sc, 4)}
    s["target_timerange"] = {"start": q(st), "duration": q(en) - q(st)}
    anims = []
    for nm, ty in ((ain, "in"), (o.get("out", "Fade Out"), "out")):
        if not nm: continue
        a = copy.deepcopy(ANIM[("sticker", nm, ty)]); a["start"] = 0
        cap = o.get("in_dur", 0.5) if ty == "in" else 0.25
        a["duration"] = int(min(a["duration"], cap * US) // FR * FR)
        anims.append(a)
    am = {"id": nid(), "type": "sticker_animation", "animations": anims, "multi_language_current": "none"}
    M.setdefault("material_animations", []).append(am); s["extra_material_refs"].append(am["id"])
    tk = o.get("track", 0) + (100 if o.get("behind") else 0)   # behind = under the Remove BG cut-out
    if tk not in ttracks:
        nt = copy.deepcopy(reft); nt["id"] = nid(); nt["segments"] = []; ttracks[tk] = nt
    assert not ttracks[tk]["segments"] or seg_end(ttracks[tk]["segments"][-1]) <= q(st), ("text overlap", lines[0])
    ttracks[tk]["segments"].append(s)

# ================= 3. VO, SFX, BGM =================
auds = [t for t in d["tracks"] if t["type"] == "audio"]
# 12-08 r2 (user: "เสียงพากย์แตก ให้ลดเสียง ใช้ isolate voice + Noise"): original VO files, volume VO_VOL chosen so each file's
# sample peak stays <= -1 dB, CapCut Isolate voice (vocal_separations choice 2, result left empty for CapCut to compute)
# + Noise reduction (realtime_denoise, rate 0.85 as in the user's project 0221). SFX/BGM volumes scaled by MIX_SCALE to keep the balance.
VO_JOBS = []
APPS = os.path.expandvars(r"%LOCALAPPDATA%\CapCut\Apps")
APPV = sorted(v for v in os.listdir(APPS) if os.path.isdir(os.path.join(APPS, v, "Resources")))[-1]
DN_PATH = f"C:/Users/liamv/AppData/Local/CapCut/Apps/{APPV}/Resources/audiosami/unet_denoise_44k_music_model_v1.0.model"
assert os.path.exists(DN_PATH), DN_PATH
for t in auds:
    for x in t["segments"]:
        x["volume"] = CFG["VO_VOL"]
        m = did[x["material_id"]][1]
        refs = []
        for r in x["extra_material_refs"]:
            if r in did and did[r][0] == "vocal_separations":
                vs = copy.deepcopy(did[r][1]); vs["id"] = nid()
                vs.update({"choice": 2, "enter_from": "instruments_splitter", "final_algorithm": "vocal_separate", "production_path": "",
                           "removed_sounds": [], "time_range": {"start": 0, "duration": m["duration"]}})
                M["vocal_separations"].append(vs); r = vs["id"]
            if r in did and did[r][0] == "realtime_denoises": continue
            refs.append(r)
        dn = {"denoise_mode": 1.0, "denoise_rate": 0.85, "id": nid(), "is_denoise": True, "path": DN_PATH, "sami_name": "denoise_v2",
              "sami_type": 2, "sami_version": "1.0", "type": "realtime_denoise"}
        M.setdefault("realtime_denoises", []).append(dn); refs.append(dn["id"])
        assert any(r in did and did[r][0] == "vocal_separations" for r in x["extra_material_refs"]), "VO seg without vocal_separations"
        x["extra_material_refs"] = refs
MIX = CFG.get("MIX_SCALE", 1.0)
H = json.load(open(os.path.join(ROOT, "11haier_TikTok", "draft_content.json"), encoding="utf-8")); hid = index(H["materials"])
loc_seg = next(x for t in H["tracks"] if t["type"] == "audio" for x in t["segments"] if hid[x["material_id"]][1].get("category_name") == "local")
def dur_of(p):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], capture_output=True, text=True).stdout)
sfx_t = copy.deepcopy(auds[0]); sfx_t["id"] = nid(); sfx_t["segments"] = []; sfx_ts = []
for st, path, mx, vol in CFG["SFX"]:
    if path in LIBSND:
        pix, x = LIBSND[path]; s = clone_seg(pix, x, keep=lambda k: k not in ("audio_fades",))
        m = next(y for y in M["audios"] if y["id"] == s["material_id"]); fd = m["duration"]
    else:
        assert os.path.exists(path), path
        s = clone_seg(hid, loc_seg); m = next(x for x in M["audios"] if x["id"] == s["material_id"])
        fd = int(dur_of(path) * US // FR * FR)
        m.update({"name": os.path.basename(path), "path": path, "duration": fd, "unique_id": "", "local_material_id": ""})
    s["speed"] = 1.0
    dd = min(fd, q(mx), q(END) - q(st))
    s["target_timerange"] = {"start": q(st), "duration": dd}; s["source_timerange"] = {"start": 0, "duration": dd}; s["volume"] = round(vol * MIX, 4)
    for tt in sfx_ts:
        if all(seg_end(y) <= q(st) for y in tt["segments"]): tt["segments"].append(s); break
    else:
        nt = copy.deepcopy(sfx_t); nt["id"] = nid(); nt["segments"] = [s]; sfx_ts.append(nt)
pix, bseg = LIBSND[CFG["BGM"]]
bs = clone_seg(pix, bseg, keep=lambda k: k != "audio_fades"); bs["target_timerange"] = {"start": 0, "duration": q(END)}
bs["source_timerange"] = {"start": q(CFG.get("BGM_SS", 0)), "duration": q(END)}; bs["volume"] = round(CFG["BGM_VOL"] * MIX, 4); bs["speed"] = 1.0
bm = next(x for x in M["audios"] if x["id"] == bs["material_id"]); assert bm["duration"] >= q(CFG.get("BGM_SS", 0)) + q(END), "BGM too short"
fade = {"id": nid(), "type": "audio_fade", "fade_in_duration": 0, "fade_out_duration": q(1.8), "fade_type": 0}
M.setdefault("audio_fades", []).append(fade); bs["extra_material_refs"].append(fade["id"])
mt = copy.deepcopy(auds[0]); mt["id"] = nid(); mt["segments"] = [bs]
# tricks #13 BGM duck (KFTypeVolume, user's 4 dec_TikTok format = absolute volume, SOURCE time): BGM stays at its set level under
# speech, rises x DUCK_UP in pauses >= 1 s and after the last word (CTA tail). Speech = VO tracks + kept live-sound video (KEEP).
if CFG.get("DUCK_UP"):
    sp_ = sorted([(x["target_timerange"]["start"], seg_end(x)) for t in auds for x in t["segments"]] +
                 [(x["target_timerange"]["start"], seg_end(x)) for x in new_v if x.get("volume", 0) > 0])
    mg = []
    for a, b in sp_:
        if mg and a - mg[-1][1] < q(1.0): mg[-1][1] = max(mg[-1][1], b)
        else: mg.append([a, b])
    lo, hi, r_, s0 = bs["volume"], round(bs["volume"] * CFG["DUCK_UP"], 4), q(0.25), q(CFG.get("BGM_SS", 0))
    pts = [(0, hi if mg[0][0] > q(0.6) else lo)]
    for a, b in mg:
        if a > r_: pts += [(a - r_, pts[-1][1]), (a, lo)] if pts[-1][1] != lo else []
        pts += [(b, lo), (min(b + r_, q(END)), hi)]
    pts = sorted({t_: v for t_, v in pts if t_ <= q(END)}.items())
    bs["common_keyframes"] = [kft("KFTypeVolume", [(s0 + t_, v) for t_, v in pts])]
for t in auds: assert all(seg_end(x) <= q(END) + q(0.1) for x in t["segments"]), "VO past end"

# ================= 4. effects, filters, Adjust looks =================
def place(tracks, proto_t, s, st):
    for tt in tracks:
        if all(seg_end(y) <= q(st) for y in tt["segments"]): tt["segments"].append(s); return
    nt = copy.deepcopy(proto_t); nt["id"] = nid(); nt["segments"] = [s]; tracks.append(nt)
fx_tracks = []
fx_top = []   # effects that must also cover the cut-out person (whole-frame looks like Retro DV / VHS)
for e in CFG.get("EFFECTS", []):
    nm, st, en = e[:3]
    t, x, ix = FX[nm]; s = clone_seg(ix, x); en = END if en is None else en
    s["target_timerange"] = {"start": q(st), "duration": q(en) - q(st)}; place(fx_top if len(e) > 3 and e[3] == "top" else fx_tracks, t, s, st)
filt_tracks = []
for nm, st, en, val in [("Glow", 0, END, CFG.get("GLOW", 0.25))] + CFG.get("FILTERS", []):
    t, x, ix = FILT[nm]; s = clone_seg(ix, x); en = END if en is None else en
    next(m for m in M["effects"] if m["id"] == s["material_id"])["value"] = val
    s["target_timerange"] = {"start": q(st), "duration": q(en) - q(st)}; place(filt_tracks, t, s, st)
ADJ_FROM = {"temperature": "0521", "brightness": "0521", "contrast": "07haier_TikTok", "shadow": "4 dec_TikTok", "white": "4 dec_TikTok", "black": None}
def adj_src(k):
    for pj in [ADJ_FROM.get(k)] + sorted(os.listdir(ROOT)):
        if not pj or not os.path.isfile(os.path.join(ROOT, pj, "draft_content.json")): continue
        try: P, _ = proj(pj)
        except Exception: continue
        m = next((m for m in P["materials"].get("effects", []) if m.get("type") == k), None)
        if m: return m
    raise SystemExit("no adjust " + k)
t0_, x0_, ix0_ = find_seg("0521", "adjust", lambda m: True)
adj_tracks = []
for st, en, vals in [(0, END, CFG["ADJUST"])] + CFG.get("LOOKS", []):
    a = copy.deepcopy(x0_); a["id"] = nid(); a["material_id"] = clone_from(ix0_, x0_["material_id"])["id"]; a["extra_material_refs"] = []
    for k, v in vals.items():
        m = copy.deepcopy(adj_src(k)); m["id"] = nid(); m["value"] = v; M.setdefault("effects", []).append(m); a["extra_material_refs"].append(m["id"])
    a["target_timerange"] = {"start": q(st), "duration": q(en) - q(st)}; place(adj_tracks, t0_, a, st)

beh = [ttracks[k] for k in sorted(ttracks) if k >= 100]; front = [ttracks[k] for k in sorted(ttracks) if k < 100]
d["tracks"] = [vt] + panel_tracks + fx_tracks + beh + ([cut_track] if cut_track else []) + fx_top + filt_tracks + adj_tracks + ([prog_track] if prog_track else []) + front + auds + sfx_ts + [mt]
if cut_track:
    ci = d["tracks"].index(cut_track)
    for s in cut_track["segments"]: s["track_render_index"] = ci; s["render_index"] = ci; s["track_attribute"] = 0
d["duration"] = q(END)
# id check
allids = set(index(M))
for t in d["tracks"]:
    for s in t["segments"]:
        assert s["material_id"] in allids, ("missing mat", t["type"])
        for r in s["extra_material_refs"]: assert r in allids, ("missing ref", t["type"], r)

out = json.dumps(d, ensure_ascii=False)
print("texts %d sfx %d shots %d panels %d fx %d" % (len(CFG["TEXTS"]), len(CFG["SFX"]), len(new_v), sum(len(t["segments"]) for t in panel_tracks), len(CFG.get("EFFECTS", []))))
if DRY: open(DRY, "w", encoding="utf-8").write(out); print("dry ->", DRY); sys.exit(0)
for dp, dn, fn in os.walk(S):
    rel = os.path.relpath(dp, S); os.makedirs(os.path.join(D, rel), exist_ok=True)
    for f in fn:
        a, b = os.path.join(dp, f), os.path.join(D, rel, f)
        os.link(a, b) if f.lower().endswith((".mp4", ".mov", ".m4a", ".aac", ".jpg")) else shutil.copy2(a, b)
os.makedirs(os.path.join(D, "materials", "audio"), exist_ok=True)
if PROG_PNG:
    from PIL import Image as _I
    os.makedirs(os.path.join(D, "materials", "video"), exist_ok=True)
    _I.new("RGBA", (1080, 14), tuple(int(c * 255) for c in CFG["PROGRESS"]) + (255,)).save(os.path.join(D, "materials", "video", PROG_PNG))
G = 20 * __import__("math").log10(CFG["VO_VOL"])
for src, dst in dict((dst, (src, dst)) for src, dst in VO_JOBS).values():
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-v", "error", "-i", src, "-af",
                    f"highpass=f=70,acompressor=threshold=-24dB:ratio=3:attack=4:release=90:makeup=1,volume={G:.2f}dB,alimiter=limit=0.84:attack=2:release=40:level=false",
                    "-ar", "48000", "-ac", "2", dst], check=True)
    print("VO processed", os.path.basename(dst))
for p in (D, os.path.join(D, "Timelines", d["id"])):
    for fn in ("draft_content.json", "draft_content.json.bak", "template-2.tmp"):
        if fn == "draft_content.json" or os.path.exists(os.path.join(p, fn)): open(os.path.join(p, fn), "w", encoding="utf-8").write(out)
new_draft = nid(); dp = D.replace("\\", "/")
mi = json.load(open(os.path.join(D, "draft_meta_info.json"), encoding="utf-8"))
mi.update({"draft_id": new_draft, "draft_name": NAME, "draft_fold_path": dp, "tm_duration": q(END)})
for k in list(mi):
    if k.startswith("tm_draft_cloud") or k == "cloud_package_completed_time": mi[k] = "" if isinstance(mi[k], str) else 0
json.dump(mi, open(os.path.join(D, "draft_meta_info.json"), "w", encoding="utf-8"), ensure_ascii=False)
rp = os.path.join(ROOT, "root_meta_info.json"); shutil.copy2(rp, rp + ".before_" + NAME.replace(" ", "_"))
r = json.load(open(rp, encoding="utf-8"))
e = copy.deepcopy(next(x for x in r["all_draft_store"] if x["draft_name"] == SRC))
e.update({"draft_id": new_draft, "draft_name": NAME, "draft_fold_path": dp, "draft_cover": dp + "\\draft_cover.jpg",
          "draft_json_file": dp + "\\draft_content.json", "tm_duration": q(END), "tm_draft_modified": int(time.time() * 1e6)})
for k in list(e):
    if k.startswith("tm_draft_cloud"): e[k] = "" if isinstance(e[k], str) else 0
r["all_draft_store"].insert(0, e)
json.dump(r, open(rp, "w", encoding="utf-8"), ensure_ascii=False)
print("built", NAME, "len %.2f s" % END)

# ================= 5. Remove BG masks (CapCut format) =================
if CUTJOBS:
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import cut_masks; cut_masks.run(NAME)
