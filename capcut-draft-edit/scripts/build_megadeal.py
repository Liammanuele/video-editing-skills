# JBL "MEGA DEAL / Echo of Childhood" Dec-2026 clips (12-03: "15 dec", "8 JBL").
#   python build_megadeal.py cfg_xxx.py [--replace] [--dry out.json]          (CapCut must be closed to write)
# Style = the user's own finished cuts "9 dec_TikTok" + "4 dec_TikTok" (12-02): footage re-cut into SHOTS with keyframe
# zooms, names in Roc Grotesk Wide (1st word ExtraBold, rest Light, white / JBL orange), Thai DB Helvethaica Bd white,
# campaign PNG (JBL-SPEAKERS-MEGA-DEAL) with Criss-cross Paint, CapCut video effects, Glow filter, Mahajak END card 7.63 s.
# Every material is cloned from those two projects (text styles, anims, transitions, effects, png, end card, CapCut sounds).
import json, os, sys, copy, uuid, shutil, time, re, subprocess, runpy
from PIL import Image, ImageFont
ROOT = os.path.expandvars(r"%LOCALAPPDATA%\CapCut\User Data\Projects\com.lveditor.draft")
C = runpy.run_path(sys.argv[1])
SRC, NAME = C["SRC"], C["NAME"]
US = 1_000_000; FR = US / 30
def q(s): return int(round(round(s * 30) * FR))
def nid(): return str(uuid.uuid4()).upper()
FONTS = "C:/Users/liamv/AppData/Local/Microsoft/Windows/Fonts/"
F_WIDE_B, F_WIDE, F_TH = FONTS + "Kostic - Roc Grotesk Wide ExtraBold.otf", FONTS + "Kostic - Roc Grotesk Wide.otf", FONTS + "DB Helvethaica X Bd v3.2.ttf"
ORANGE, WHITE = [0.992, 0.267, 0.071], [1, 1, 1]
SFXD = "D:/Tools/ใช้บ่อย/ใช้บ่อย/SFX pack vol.1/SFX pack vol.1/"
END_F = C["END_F"]
seg_end = lambda s: s["target_timerange"]["start"] + s["target_timerange"]["duration"]

# ================= copy project =================
S, D = os.path.join(ROOT, SRC), os.path.join(ROOT, NAME)
DRY = sys.argv[sys.argv.index("--dry") + 1] if "--dry" in sys.argv else None
if not DRY:
    assert not subprocess.run(["powershell", "-NoProfile", "-Command", "Get-Process *CapCut* -ErrorAction SilentlyContinue"],
                              capture_output=True, text=True).stdout.strip(), "CapCut is open - close it first"
    if os.path.exists(D):
        if "--replace" not in sys.argv: sys.exit(NAME + " exists - stop")
        bk = os.path.join(os.environ.get("TEMP", "."), NAME.replace(" ", "_") + "_old_" + time.strftime("%H%M%S"))
        shutil.move(D, bk); print("old copy moved to", bk)
        rp0 = os.path.join(ROOT, "root_meta_info.json"); r0 = json.load(open(rp0, encoding="utf-8"))
        r0["all_draft_store"] = [x for x in r0["all_draft_store"] if x["draft_name"] != NAME]
        json.dump(r0, open(rp0, "w", encoding="utf-8"), ensure_ascii=False)
    for dp, dn, fn in os.walk(S):
        rel = os.path.relpath(dp, S); os.makedirs(os.path.join(D, rel), exist_ok=True)
        for f in fn:
            a, b = os.path.join(dp, f), os.path.join(D, rel, f)
            os.link(a, b) if f.lower().endswith((".mp4", ".mov", ".m4a")) else shutil.copy2(a, b)

d = json.load(open(os.path.join(S, "draft_content.json"), encoding="utf-8")); M = d["materials"]
def index(mats):
    o = {}
    for k, v in mats.items():
        if isinstance(v, list):
            for x in v:
                if isinstance(x, dict) and "id" in x: o[x["id"]] = (k, x)
    return o
def load(n):
    P = json.load(open(os.path.join(ROOT, n, "draft_content.json"), encoding="utf-8")); return P, index(P["materials"])
did = index(M)
T, tid = load("9 dec_TikTok"); E, eid = load("4 dec_TikTok")
def clone_from(idx, mid):
    k, x = idx[mid]; y = copy.deepcopy(x); y["id"] = nid(); M.setdefault(k, []).append(y); return y
def clone_seg(idx, s, keep=lambda k: True):
    n = copy.deepcopy(s); n["id"] = nid(); n["material_id"] = clone_from(idx, s["material_id"])["id"]
    n["extra_material_refs"] = [clone_from(idx, r)["id"] for r in s["extra_material_refs"] if r in idx and keep(idx[r][0])]
    return n
def mat_name(idx, s):
    k, m = idx.get(s["material_id"], ("?", {}))
    if k == "texts": return json.loads(m["content"])["text"]
    return m.get("name") or os.path.basename(m.get("path", ""))
def find_seg(P, idx, pred, ttype=None):
    for t in P["tracks"]:
        if ttype and t["type"] != ttype: continue
        for s in t["segments"]:
            if s["material_id"] in idx and pred(mat_name(idx, s)): return t, s
    raise KeyError("no seg")
# pools (cache file must exist)
ANIM, TRP = {}, {}
for pj in sorted(os.listdir(ROOT)):
    p = os.path.join(ROOT, pj, "draft_content.json")
    if not os.path.isfile(p): continue
    try: P = json.load(open(p, encoding="utf-8"))
    except Exception: continue
    for mm in [P["materials"]] + [dr["draft"]["materials"] for dr in P["materials"].get("drafts", []) if dr.get("draft")]:
        for x in mm.get("material_animations", []):
            for a in x["animations"]:
                if os.path.exists(a.get("path", "")): ANIM.setdefault((a["name"], a["type"], a.get("material_type")), a)
        for x in mm.get("transitions", []):
            if os.path.exists(x.get("path", "")): TRP.setdefault(x["name"], x)

# ================= 1. video track: re-cut the footage =================
vt = next(t for t in d["tracks"] if t["type"] == "video"); src_segs = list(vt["segments"])
kp_proto = {"id": "", "curveType": "Line", "time_offset": 0, "left_control": {"x": 0.0, "y": 0.0}, "right_control": {"x": 0.0, "y": 0.0},
            "values": [0.0], "string_value": "", "graphID": ""}
def kft(ptype, pts, curve="Line"):
    t = {"id": nid(), "material_id": "", "property_type": ptype, "keyframe_list": []}
    for off, v in pts:
        k = copy.deepcopy(kp_proto); k["id"] = nid(); k["time_offset"] = int(off); k["values"] = [v]; k["curveType"] = curve; t["keyframe_list"].append(k)
    return t
SHOTS = C["SHOTS"]; new_v = []
for i, (st, ci, ss, zoom) in enumerate(SHOTS):
    en = SHOTS[i + 1][0] if i + 1 < len(SHOTS) else END_F
    s = copy.deepcopy(src_segs[ci]); s["id"] = nid()
    s["extra_material_refs"] = [clone_from(did, r)["id"] for r in s["extra_material_refs"] if r in did and did[r][0] not in ("material_animations", "transitions")]
    vm = clone_from(did, s["material_id"]); s["material_id"] = vm["id"]          # own material per shot (stabilize per shot)
    if C.get("STABLE"): vm["stable"] = {"stable_level": 2, "matrix_path": "", "time_range": {"start": 0, "duration": 0}}
    assert q(ss) + q(en) - q(st) <= vm["duration"], ("clip too short", i, ci, ss, en - st, vm["duration"] / US)
    s["target_timerange"] = {"start": q(st), "duration": q(en) - q(st)}
    s["source_timerange"] = {"start": q(ss), "duration": q(en) - q(st)}
    s["volume"] = 0.0; s["speed"] = 1.0; s["clip"]["transform"] = {"x": 0.0, "y": 0.0}; s["common_keyframes"] = []
    sc = 1.0
    if zoom:
        s0 = q(ss); dur = q(en) - q(st)
        if zoom[0] == "slow": pts, curve = [(s0, zoom[1]), (s0 + dur - q(1 / 30), zoom[2])], "Line"
        else: pts, curve = [(s0 + q(zoom[3]), zoom[1]), (s0 + q(zoom[3]) + q(zoom[4]), zoom[2])], "FreeCurveInOut"
        sc = pts[0][1]
        s["common_keyframes"] = [kft("KFTypePositionX", [(pts[0][0], 0.0)]), kft("KFTypePositionY", [(pts[0][0], 0.0)]),
                                 kft("KFTypeScaleX", pts, curve), kft("KFTypeRotation", [(pts[0][0], 0.0)])]
    s["clip"]["scale"] = {"x": sc, "y": sc}
    new_v.append(s)
for s in new_v:   # transitions sit on the earlier clip
    for t0, (nm, td) in C["TRANS"].items():
        if q(t0) == seg_end(s):
            t = copy.deepcopy(TRP[nm]); t["id"] = nid(); t["duration"] = q(td); M.setdefault("transitions", []).append(t)
            s["extra_material_refs"].append(t["id"])
# END card (Mahajak, with its own sound) cloned from the user's 9 dec_TikTok
if C.get("END_TPL"):          # user changed 9 dec's end (12-03): take the Mahajak card from a saved copy of a draft
    _P = json.load(open(C["END_TPL"], encoding="utf-8")); ET, etid = _P, index(_P["materials"])
else: ET, etid = T, tid
END_KEY = "Mahajak"
if C.get("END_PNG"):          # user's 9 dec end (12-03): "Echo of Childhood.mp4" + MEGA DEAL png (Shake 2) on top
    ET, etid, END_KEY = T, tid, "Echo of"
_, es = find_seg(ET, etid, lambda n: END_KEY in n, "video")
ec = clone_seg(etid, es); ec["target_timerange"] = {"start": q(END_F), "duration": es["target_timerange"]["duration"]}
new_v.append(ec); vt["segments"] = new_v
END = END_F + es["target_timerange"]["duration"] / US
eat, eas = find_seg(ET, etid, lambda n: END_KEY in n, "audio")
ea = clone_seg(etid, eas); ea["target_timerange"] = {"start": q(END_F), "duration": eas["target_timerange"]["duration"]}
end_audio_t = copy.deepcopy(eat); end_audio_t["id"] = nid(); end_audio_t["segments"] = [ea]
# Glow filter over the footage
ft0 = next(t for t in T["tracks"] if t["type"] == "filter")
ft = copy.deepcopy(ft0); ft["id"] = nid(); ft["segments"] = [clone_seg(tid, ft0["segments"][0])]
ft["segments"][0]["target_timerange"] = {"start": 0, "duration": q(END_F)}

# ================= 2. VO: keep the user's placement, shift =================
auds = [t for t in d["tracks"] if t["type"] == "audio"]; VO_HIT = []
for t in auds:
    for s in t["segments"]:
        s["target_timerange"]["start"] = max(0, s["target_timerange"]["start"] + q(C.get("VO_SHIFT", 0)))
        _t = s["target_timerange"]["start"] / US      # tighten: VO_EDIT {old start: (new start, trim head, new dur)}, ±0.06 s
        ve = next((v for k, v in C.get("VO_EDIT", {}).items() if abs(k - _t) < 0.06), None)
        if ve:
            VO_HIT.append(_t)
            s["target_timerange"] = {"start": q(ve[0]), "duration": q(ve[2])}
            s["source_timerange"] = {"start": s["source_timerange"]["start"] + q(ve[1]), "duration": q(ve[2])}
    t["segments"].sort(key=lambda s: s["target_timerange"]["start"])
if C.get("VO_EDIT"):
    assert len(VO_HIT) == len(C["VO_EDIT"]) == sum(len(t["segments"]) for t in auds), ("VO_EDIT does not match every VO piece", VO_HIT)

# ================= 3. overlays: campaign PNG + video effects =================
ov_tracks = []
_, png_tpl = find_seg(T, tid, lambda n: "MEGA-DEAL" in n, "video")
for st, en, path, y, scale, ain in C.get("PNGS", []):
    s = clone_seg(tid, png_tpl, keep=lambda k: k != "material_animations")
    m = next(x for x in M["videos"] if x["id"] == s["material_id"]); w, h = Image.open(path).size
    m.update({"path": path.replace("\\", "/"), "material_name": os.path.basename(path), "width": w, "height": h})
    s["target_timerange"] = {"start": q(st), "duration": q(en) - q(st)}
    s["clip"]["transform"] = {"x": 0.0, "y": y}; s["clip"]["scale"] = {"x": scale, "y": scale}
    if ain:
        a = copy.deepcopy(ANIM[(ain, "in", "video")]); a["start"] = 0; a["duration"] = min(a["duration"], q(1.2))
        am = {"id": nid(), "type": "sticker_animation", "animations": [a], "multi_language_current": "none"}
        M.setdefault("material_animations", []).append(am); s["extra_material_refs"].append(am["id"])
    for t in ov_tracks:
        if all(seg_end(x) <= q(st) for x in t["segments"]): t["segments"].append(s); break
    else:
        nt = copy.deepcopy(vt); nt["id"] = nid(); nt["segments"] = [s]; nt["flag"] = 0; ov_tracks.append(nt)
if C.get("END_PNG"):
    ep = next(s for t in T["tracks"] if t["type"] == "video" for s in t["segments"]
              if s["material_id"] in tid and "MEGA" in mat_name(tid, s) and abs(s["target_timerange"]["start"] - es["target_timerange"]["start"]) < US)
    s = clone_seg(tid, ep); m = next(x for x in M["videos"] if x["id"] == s["material_id"]); w, h = Image.open(C["END_PNG"]).size
    m.update({"path": C["END_PNG"].replace("\\", "/"), "material_name": os.path.basename(C["END_PNG"]), "width": w, "height": h})
    s["target_timerange"] = {"start": q(END_F), "duration": ec["target_timerange"]["duration"]}
    for t in ov_tracks:
        if all(seg_end(x) <= q(END_F) for x in t["segments"]): t["segments"].append(s); break
    else:
        nt = copy.deepcopy(vt); nt["id"] = nid(); nt["segments"] = [s]; nt["flag"] = 0; ov_tracks.append(nt)
fx_tracks = []
for st, en, nm in C.get("EFFECTS", []):
    for P, idx in ((T, tid), (E, eid)):
        try: et, es_ = find_seg(P, idx, lambda n: n == nm, "effect"); break
        except KeyError: continue
    else: raise KeyError("effect " + nm)
    s = clone_seg(idx, es_); s["target_timerange"] = {"start": q(st), "duration": q(en) - q(st)}
    for t in fx_tracks:
        if all(seg_end(x) <= q(st) for x in t["segments"]): t["segments"].append(s); break
    else:
        nt = copy.deepcopy(et); nt["id"] = nid(); nt["segments"] = [s]; fx_tracks.append(nt)

# ================= 4. texts =================
def tseg(txt):
    return find_seg(T, tid, lambda n: n == txt, "text")
ttrack0, TPL_NAME = tseg("TOUR ONE M3"); _, TPL_TH = tseg("ส่งสัญญาณลื่นไหล"); _, TPL_SPEC = tseg("70 HOURS"); _, TPL_LBL = tseg("แบตใช้งานได้สูงสุด")
def pil_w(font, text, size=100):
    f = ImageFont.truetype(font, size); return max(f.getlength(l) for l in text.split("\n"))
W_NAME = pil_w(F_WIDE_B, "TOUR ONE M3") * 1.049; W_TH = pil_w(F_TH, "ส่งสัญญาณลื่นไหล") * 1.42; W_SPEC = pil_w(F_WIDE_B, "70 HOURS") * 1.39
def mk_anim(ain, aout, dur):
    anims = []
    for nm, ty in ((ain, "in"), (aout, "out")):
        if not nm: continue
        a = copy.deepcopy(ANIM[(nm, ty, "sticker")]); a["start"] = 0
        a["duration"] = int(min(a["duration"], (C.get("ANIM_IN", 0.4) if ty == "in" else C.get("ANIM_OUT", 0.43)) * US,
                                dur * (0.45 if ty == "in" else 0.3)) // FR * FR); anims.append(a)
    m = {"id": nid(), "type": "sticker_animation", "animations": anims, "multi_language_current": "none"}
    M.setdefault("material_animations", []).append(m); return m["id"]
def name_cut(text):
    """User's JBL projects (12-03 check): MEGA DEAL / JBL SMART TX / SPORT & BASS = all ExtraBold; PARTYBOX 330 /
    CHARGE 5 = word + space ExtraBold, number Light. Mixing Light words in (BUNDLE SET, SING & GO) = ugly wide gaps."""
    last = text.rsplit(" ", 1)
    if len(last) == 2 and any(ch.isdigit() for ch in last[1]): return len(last[0]) + 1
    return len(text)
ttracks = []
for st, en, kind, text, y, ain, aout in C["TEXTS"]:
    tpl = {"name": TPL_NAME, "name_o": TPL_NAME, "th": TPL_TH, "spec": TPL_SPEC, "lbl": TPL_LBL}[kind]
    s = clone_seg(tid, tpl, keep=lambda k: k != "material_animations")
    mat = next(x for x in M["texts"] if x["id"] == s["material_id"])
    c = json.loads(mat["content"]); base = c["styles"][0]
    if kind.startswith("name"):
        col = ORANGE if kind == "name_o" else WHITE
        cut = name_cut(text)                                          # words ExtraBold; only a trailing model number Light
        styles = []
        for a, b, font in ((0, cut, F_WIDE_B), (cut, len(text), F_WIDE)):
            if b <= a: continue
            stl = copy.deepcopy(base); stl["range"] = [a, b]; stl["font"]["path"] = font; stl["fill"]["content"]["solid"]["color"] = col; styles.append(stl)
        scale = min(1.4, W_NAME / pil_w(F_WIDE_B, text))
    elif kind == "spec":
        stl = copy.deepcopy(base); stl["range"] = [0, len(text)]; styles = [stl]; scale = min(1.7, W_SPEC / pil_w(F_WIDE_B, text))
    else:
        stl = copy.deepcopy(base); stl["range"] = [0, len(text)]; styles = [stl]
        scale = min(1.42 if kind == "th" else 1.1, (1.15 if kind == "th" else 0.8) * W_TH / pil_w(F_TH, text))
    c["text"] = text; c["styles"] = styles; mat["content"] = json.dumps(c, ensure_ascii=False)
    if "\n" in text and "LINE_SPACING" in C: mat["line_spacing"] = C["LINE_SPACING"]   # room for Thai tone marks
    s["clip"]["transform"] = {"x": 0.0, "y": y}; s["clip"]["scale"] = {"x": round(scale, 3), "y": round(scale, 3)}
    s["target_timerange"] = {"start": q(st), "duration": q(en) - q(st)}
    s["extra_material_refs"].append(mk_anim(ain, aout, q(en) - q(st)))
    for tt in ttracks:
        if all(seg_end(x) <= q(st) for x in tt["segments"]): tt["segments"].append(s); break
    else:
        nt = copy.deepcopy(ttrack0); nt["id"] = nid(); nt["segments"] = [s]; ttracks.append(nt)

# ================= 5. SFX + BGM =================
_, loc_tpl = find_seg(T, tid, lambda n: n == "Whoosh.wav", "audio")
def dur_of(p):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], capture_output=True, text=True).stdout)
sfx_tracks = []
for sx in C["SFX"]:
    st, src, mx, vol = sx[:4]; sss = sx[4] if len(sx) > 4 else 0.0; fio = sx[5] if len(sx) > 5 else None   # opt: src start, (fade in, out)
    if src.startswith("cc:"):         # CapCut library sound used in the user's own projects
        for P, idx in ((T, tid), (E, eid)):
            try: _, cs = find_seg(P, idx, lambda n: n.startswith(src[3:]), "audio"); break
            except KeyError: continue
        else: raise KeyError(src)
        s = clone_seg(idx, cs); m = next(x for x in M["audios"] if x["id"] == s["material_id"]); fd = m["duration"]
        assert os.path.exists(m["path"]), m["path"]
    else:
        path = src if os.path.isabs(src) else SFXD + src; assert os.path.exists(path), path
        s = clone_seg(tid, loc_tpl); m = next(x for x in M["audios"] if x["id"] == s["material_id"])
        fd = int(dur_of(path) * US // FR * FR)
        m.update({"name": os.path.basename(path), "path": path, "duration": fd, "unique_id": "", "local_material_id": ""})
    dd = min(fd - q(sss), q(mx), q(END) - q(st))
    s["target_timerange"] = {"start": q(st), "duration": dd}; s["source_timerange"] = {"start": q(sss), "duration": dd}; s["volume"] = vol; s["speed"] = 1.0
    if fio:
        fm = {"id": nid(), "type": "audio_fade", "fade_in_duration": q(fio[0]), "fade_out_duration": q(fio[1]), "fade_type": 0}
        olds = {f["id"] for f in M.get("audio_fades", [])}
        M.setdefault("audio_fades", []).append(fm)
        s["extra_material_refs"] = [r for r in s["extra_material_refs"] if r not in olds] + [fm["id"]]
    for t in sfx_tracks:
        if all(seg_end(x) <= q(st) for x in t["segments"]): t["segments"].append(s); break
    else:
        nt = copy.deepcopy(auds[0]); nt["id"] = nid(); nt["segments"] = [s]; sfx_tracks.append(nt)
BGM, BGM_FROM, BGM_VOL, BGM_SS = C["BGM"]
B, bid = load(BGM_FROM)
bgm_t, bgm_s = find_seg(B, bid, lambda n: n.startswith(BGM), "audio")
bs = clone_seg(bid, bgm_s); bs["target_timerange"] = {"start": 0, "duration": q(END_F + 0.6)}
bs["source_timerange"] = {"start": q(BGM_SS), "duration": q(END_F + 0.6)}; bs["volume"] = BGM_VOL; bs["speed"] = 1.0
mt = copy.deepcopy(bgm_t); mt["id"] = nid(); mt["segments"] = [bs]
bm = next(x for x in M["audios"] if x["id"] == bs["material_id"])
PHR = re.compile(r"##_draftpath_placeholder_[0-9A-Fa-f-]+_##")
if PHR.search(bm["path"]):
    rel = PHR.sub("", bm["path"]).lstrip("/\\"); srcf = os.path.join(ROOT, BGM_FROM, rel)
    ph_new = next(x["path"] for x in M["videos"] if PHR.search(x["path"])).split("_##")[0] + "_##"
    assert os.path.exists(srcf), srcf
    if not DRY: os.makedirs(os.path.dirname(os.path.join(D, rel)), exist_ok=True); shutil.copy2(srcf, os.path.join(D, rel))
    bm["path"] = ph_new + "/" + rel
else: assert os.path.exists(bm["path"]), bm["path"]
assert bm["duration"] >= q(BGM_SS) + q(END_F + 0.6), "BGM too short"
old_f = {f["id"] for f in M.get("audio_fades", [])}
fade = {"id": nid(), "type": "audio_fade", "fade_in_duration": 0, "fade_out_duration": q(1.5), "fade_type": 0}
M.setdefault("audio_fades", []).append(fade); bs["extra_material_refs"] = [r for r in bs["extra_material_refs"] if r not in old_f] + [fade["id"]]

d["tracks"] = [vt] + ov_tracks + fx_tracks + [ft] + ttracks + auds + [end_audio_t] + sfx_tracks + [mt]
d["duration"] = q(END)

# ================= validate =================
ids = set(index(M))
for t in d["tracks"]:
    segs = sorted(t["segments"], key=lambda s: s["target_timerange"]["start"])
    for a, b in zip(segs, segs[1:]):
        assert seg_end(a) <= b["target_timerange"]["start"] or t["type"] == "audio" and t in auds, ("overlap", t["type"], a["target_timerange"], b["target_timerange"])
    for s in segs:
        assert s["material_id"] in ids, ("missing material", t["type"])
        for r in s["extra_material_refs"]: assert r in ids, ("missing ref", t["type"])

# ================= write + register =================
out = json.dumps(d, ensure_ascii=False)
if DRY: open(DRY, "w", encoding="utf-8").write(out); print("dry ->", DRY, "len %.2f" % END); sys.exit(0)
for p in [D] + ([os.path.join(D, "Timelines", d["id"])] if os.path.isdir(os.path.join(D, "Timelines", d["id"])) else []):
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
e.update({"draft_id": new_draft, "draft_name": NAME, "draft_fold_path": dp, "draft_cover": dp + "/draft_cover.jpg",
          "draft_json_file": dp + "/draft_content.json", "tm_duration": q(END), "tm_draft_modified": int(time.time() * 1e6)})
for k in list(e):
    if k.startswith("tm_draft_cloud"): e[k] = "" if isinstance(e[k], str) else 0
r["all_draft_store"].insert(0, e)
json.dump(r, open(rp, "w", encoding="utf-8"), ensure_ascii=False)
print("built", NAME, "len %.2f s" % END, "shots", len(SHOTS), "texts", len(C["TEXTS"]), "sfx", len(C["SFX"]))
