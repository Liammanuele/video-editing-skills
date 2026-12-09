# JBL VO-driven montage build (11-29, "4 dec" -> "4 dec_TikTok"), style from ref project "18 dec" + D:\Genplus\2026\12 DEC\JBL.
#   python build_jbl.py [--replace] [--dry out.json]      (CapCut must be closed)
# Source draft = muted footage clips on track 0 + VO .m4a pieces on audio tracks. Footage is re-cut into SHOTS,
# VO is kept as the user placed it (shifted by VO_SHIFT), model names in Roc Grotesk Wide (caps, orange/white only).
import json, os, sys, copy, uuid, shutil, time, re, glob, subprocess
from PIL import ImageFont
ROOT = os.path.expandvars(r"%LOCALAPPDATA%\CapCut\User Data\Projects\com.lveditor.draft")
SRC, NAME, REF = "4 dec", "4 dec_TikTok", "18 dec"
US = 1_000_000; FR = US / 30
def q(s): return int(round(round(s * 30) * FR))
def nid(): return str(uuid.uuid4()).upper()
FONTS = "C:/Users/liamv/AppData/Local/Microsoft/Windows/Fonts/"
F_WIDE_B, F_WIDE, F_TH = FONTS + "Kostic - Roc Grotesk Wide ExtraBold.otf", FONTS + "Kostic - Roc Grotesk Wide.otf", FONTS + "DB Helvethaica X Bd v3.2.ttf"
ORANGE, WHITE = [0.992, 0.267, 0.071], [1, 1, 1]          # JBL orange sampled from the Authentics 300 ref (#FD4412)
VO_SHIFT = -1.5
END = 30.4
SFXD = "D:/Tools/ใช้บ่อย/ใช้บ่อย/SFX pack vol.1/SFX pack vol.1/"
# ---- shots: (start, clip index in the source track 0, source sec, zoom) zoom: None | ("slow",a,b) | ("punch",a,b,at,len)
SHOTS = [
    (0.000, 2, 2.0, ("punch", 1.15, 1.0, 0.0, 0.2)), (0.333, 3, 3.0, ("punch", 1.15, 1.0, 0.0, 0.2)),
    (0.667, 5, 0.3, ("punch", 1.15, 1.0, 0.0, 0.2)), (1.000, 1, 1.0, ("punch", 1.15, 1.0, 0.0, 0.2)),
    (1.333, 0, 0.0, ("slow", 1.0, 1.15)), (2.400, 7, 0.3, ("slow", 1.2, 1.0)), (3.300, 17, 1.0, None),
    (3.700, 20, 0.0, ("punch", 1.0, 1.25, 0.47, 0.25)), (5.367, 13, 0.3, None), (6.033, 9, 0.6, ("slow", 1.0, 1.1)),
    (6.967, 24, 4.0, ("slow", 1.0, 1.2)), (8.200, 10, 0.0, ("punch", 1.0, 1.2, 0.0, 0.3)), (8.900, 8, 0.3, ("slow", 1.15, 1.0)),
    (9.667, 15, 0.2, None), (10.400, 6, 0.4, ("slow", 1.0, 1.15)), (11.400, 12, 5.8, ("punch", 1.0, 1.2, 0.0, 0.3)),
    (12.400, 16, 2.0, None), (13.600, 21, 0.5, ("slow", 1.0, 1.15)), (15.000, 19, 0.3, None), (16.000, 13, 4.0, ("slow", 1.15, 1.0)),
    (16.933, 9, 4.0, None), (17.933, 16, 8.0, ("slow", 1.0, 1.15)), (19.300, 22, 8.0, ("slow", 1.0, 1.1)),
    (20.400, 23, 7.0, ("punch", 1.25, 1.0, 0.0, 0.3)), (21.100, 25, 27.0, ("punch", 1.25, 1.0, 0.0, 0.3)),
    (21.767, 26, 23.0, ("punch", 1.25, 1.0, 0.0, 0.3)), (22.467, 14, 3.0, ("slow", 1.0, 1.15)),
    (24.000, 4, 3.5, ("punch", 1.0, 1.2, 0.5, 0.3)), (25.567, 19, 3.0, None), (26.433, 25, 40.0, ("slow", 1.0, 1.1)),
    (27.800, 1, 2.5, None), (28.700, 18, 0.5, ("slow", 1.0, 1.2)),
]
TRANS = {1.333: ("Heat Leak", 0.4), 6.967: ("Mid Split", 0.4), 12.400: ("Burning Hole", 0.4), 20.400: ("Debut Show", 0.4), 24.000: ("Pixel Corrode", 0.4)}
# ---- texts: (start, end, kind, text, colour, y, anim_in, anim_out) kind: name = Roc Grotesk caps / th = Thai caption
TEXTS = [
    (1.800, 3.700, "name", "MEGA DEAL", WHITE, 0.0, "Quirky Spelling", "Fade Out"),
    (3.700, 5.367, "th", "ลดสูงสุด 15%", WHITE, -0.40, "Abrupt Glow In", "Fade Out"),
    (7.033, 8.200, "name", "JBL PARTYBOX", ORANGE, 0.0, "Slide Up", "Fade Out"),
    (10.433, 11.400, "name", "ENCORE 2", WHITE, 0.0, "Quirky Spelling", "Fade Out"),
    (11.433, 12.400, "name", "CLUB 120", ORANGE, 0.0, "Quirky Spelling", "Fade Out"),
    (13.700, 15.000, "name", "PARTYBOX 330", ORANGE, -0.45, "Slide Up", "Fade Out"),
    (15.000, 16.933, "th", "ลำโพงรุ่นใหญ่ เสียงดังสะใจ", WHITE, -0.457, "Typewriter", "Fade Out"),
    (18.000, 19.300, "name", "PARTYBOX 720", ORANGE, -0.45, "Slide Up", "Fade Out"),
    (19.333, 20.400, "th", "ตัวตึงสายปาร์ตี้", WHITE, -0.457, "Inhale", "Fade Out"),
    (20.733, 22.467, "th", "เปิดทีสะเทือนทั้งงาน", WHITE, 0.62, "Abrupt Glow In", "Fade Out"),
    (22.600, 24.000, "th", "ซื้อปุ๊บ รับไปเลย", WHITE, -0.457, "Inhale", "Fade Out"),
    (24.500, 25.567, "name", "EASYSING MIC", WHITE, 0.45, "Quirky Spelling", "Fade Out"),
    (25.600, 26.433, "name", "PARTY\nLIGHTSTICK", WHITE, -0.42, "Slide Up", "Fade Out"),
    (26.800, END, "th", "ปลายปีนี้ ปาร์ตี้ไหน\nก็ต้องมี JBL", WHITE, 0.58, "Typewriter", "Fade Out"),
]
# ---- SFX: (start, file or pool name, max len, vol)   spaced >= ~1 s, heavier ones >= 2 s
SFX = [
    (0.000, SFXD + "Ui/ES_Oscilliating Riser - Epidemic Sound copy.mp3", 1.5, 0.30),
    (1.800, SFXD + "Ui/underpixel1475-bass-impact-327529.mp3", 1.5, 0.35),
    (3.700, SFXD + "Data_counting_graphs/glitchy counter.mp3", 1.0, 0.35),
    (6.867, SFXD + "Transition Whoosh/Click to Whoosh.wav", 0.9, 0.35),
    (10.433, SFXD + "Glitch/Glitch2.wav", 0.8, 0.30),
    (11.433, SFXD + "Interface Sounds/Notification4.wav", 0.7, 0.35),
    (12.300, SFXD + "Transition Whoosh/Whoosh.wav", 1.0, 0.30),
    (13.700, "D:/Tools/sound/เสียงเพิ่มเติม/FreeSFX/GameSFX/HiTech/Retro HiTech 08.wav", 1.2, 0.25),
    (18.000, SFXD + "Glitch/Glitch5.wav", 1.2, 0.30),
    (20.700, SFXD + "Risers+Hits/Impact2.wav", 2.0, 0.40),
    (22.600, SFXD + "Ui/updatepelgo-success-221935.mp3", 1.4, 0.30),
    (24.500, SFXD + "Ui/ui-sound-374228 copy.mp3", 0.9, 0.35),
    (25.600, SFXD + "Ui/olenchic-electric-155027.mp3", 0.8, 0.25),
    (28.900, SFXD + "Risers+Hits/Revealer.wav", 1.5, 0.30),
]
BGM, BGM_VOL = "A bright and cheerful song, perfect for Christmas", 0.09     # the ref's own track + volume

# ================= copy project =================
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
    for dp, dn, fn in os.walk(S):
        rel = os.path.relpath(dp, S); os.makedirs(os.path.join(D, rel), exist_ok=True)
        for f in fn:
            a, b = os.path.join(dp, f), os.path.join(D, rel, f)
            if f.startswith("draft_content.before"): continue
            os.link(a, b) if f.lower().endswith((".mp4", ".mov", ".m4a")) else shutil.copy2(a, b)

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
                if a.get("material_type") == "sticker" and os.path.exists(a.get("path", "")): ANIM.setdefault((a["name"], a["type"]), a)
        for x in mm.get("transitions", []):
            if os.path.exists(x.get("path", "")): TRP.setdefault(x["name"], x)
seg_end = lambda s: s["target_timerange"]["start"] + s["target_timerange"]["duration"]

# ================= 1. video track: re-cut the footage =================
vt = d["tracks"][0]; src_segs = list(vt["segments"])
kf_proto = {"id": "", "material_id": "", "property_type": "", "keyframe_list": []}
kp_proto = {"id": "", "curveType": "Line", "time_offset": 0, "left_control": {"x": 0.0, "y": 0.0}, "right_control": {"x": 0.0, "y": 0.0},
            "values": [0.0], "string_value": "", "graphID": ""}
def kft(ptype, pts, curve="Line"):
    t = copy.deepcopy(kf_proto); t["id"] = nid(); t["property_type"] = ptype
    for off, v in pts:
        k = copy.deepcopy(kp_proto); k["id"] = nid(); k["time_offset"] = int(off); k["values"] = [v]; k["curveType"] = curve; t["keyframe_list"].append(k)
    return t
new_v = []
for i, (st, ci, ss, zoom) in enumerate(SHOTS):
    en = SHOTS[i + 1][0] if i + 1 < len(SHOTS) else END
    s = copy.deepcopy(src_segs[ci]); s["id"] = nid()
    s["extra_material_refs"] = [clone_from(did, r)["id"] for r in s["extra_material_refs"] if r in did and did[r][0] != "material_animations"]
    mat = did[s["material_id"]][1]
    assert q(ss) + q(en) - q(st) <= mat["duration"], ("clip too short", i, ci)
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
for i, s in enumerate(new_v):   # transitions sit on the earlier clip
    st = s["target_timerange"]["start"]
    for t0, (nm, td) in TRANS.items():
        if q(t0) == seg_end(s):
            t = copy.deepcopy(TRP[nm]); t["id"] = nid(); t["duration"] = q(td); M.setdefault("transitions", []).append(t)
            s["extra_material_refs"].append(t["id"])
vt["segments"] = new_v
# glow filter track from the ref
ft = copy.deepcopy(next(t for t in T["tracks"] if t["type"] == "filter")); ft["id"] = nid()
ft["segments"] = [clone_seg(tid, ft["segments"][0])]; ft["segments"][0]["target_timerange"] = {"start": 0, "duration": q(END)}

# ================= 2. VO: shift =================
auds = [t for t in d["tracks"] if t["type"] == "audio"]
for t in auds:
    for s in t["segments"]: s["target_timerange"]["start"] = max(0, s["target_timerange"]["start"] + q(VO_SHIFT))

# ================= 3. texts =================
ttrack = copy.deepcopy(next(t for t in T["tracks"] if t["type"] == "text")); ttrack["id"] = nid(); ttrack["segments"] = []
tpl_name = next(s for s in next(t for t in T["tracks"] if t["type"] == "text")["segments"] if "CHARGE" in json.loads(tid[s["material_id"]][1]["content"])["text"])
tpl_th = next(s for s in next(t for t in T["tracks"] if t["type"] == "text")["segments"] if "กะทัดรัด" in json.loads(tid[s["material_id"]][1]["content"])["text"])
def pil_w(font, text, size=100):
    f = ImageFont.truetype(font, size); return max(f.getlength(l) for l in text.split("\n"))
# ref measure: "CHARGE 5" at scale 1.39 = ~850 px wide; "เล็ก กะทัดรัด" at 1.42 = ~410 px (on 1080)
K_NAME = 850 / (1.39 * pil_w(F_WIDE_B, "CHARGE 5")); K_TH = 410 / (1.42 * pil_w(F_TH, "เล็ก กะทัดรัด"))
def mk_anim(ain, aout, dur):
    anims = []
    for nm, ty in ((ain, "in"), (aout, "out")):
        if not nm: continue
        a = copy.deepcopy(ANIM[(nm, ty)]); a["start"] = 0
        a["duration"] = int(min(a["duration"], 0.5 * US, dur * (0.45 if ty == "in" else 0.3)) // FR * FR); anims.append(a)
    m = {"id": nid(), "type": "sticker_animation", "animations": anims, "multi_language_current": "none"}
    M.setdefault("material_animations", []).append(m); return m["id"]
for st, en, kind, text, col, y, ain, aout in TEXTS:
    tpl = tpl_name if kind == "name" else tpl_th
    s = clone_seg(tid, tpl, keep=lambda k: k != "material_animations")
    mat = did_m = M["texts"][-1] if False else None
    mat = next(x for x in M["texts"] if x["id"] == s["material_id"])
    c = json.loads(mat["content"]); base = c["styles"][0]
    styles = []
    if kind == "name":
        cut = text.rfind(" ") + 1 if " " in text and text.split(" ")[-1][:1].isdigit() else len(text)   # number part in the light weight
        for a, b, font in ((0, cut, F_WIDE_B), (cut, len(text), F_WIDE)):
            if b <= a: continue
            stl = copy.deepcopy(base); stl["range"] = [a, b]; stl["font"]["path"] = font; stl["fill"]["content"]["solid"]["color"] = col; styles.append(stl)
        w = pil_w(F_WIDE_B, text) * K_NAME; scale = min(1.39, 860 / w)
    else:
        th_cut = text.find("15%")
        for x in [base]:   # thicker black outline than the ref (UI 10): the party room walls are bright
            for k in x.get("strokes") or []: k["width"] = 0.02
        stl = copy.deepcopy(base); stl["range"] = [0, len(text)]; stl["fill"]["content"]["solid"]["color"] = col; styles = [stl]
        if th_cut > 0:   # the number in JBL orange, wide bold
            a = copy.deepcopy(base); a["range"] = [0, th_cut]; b = copy.deepcopy(base); b["range"] = [th_cut, len(text)]
            b["font"]["path"] = F_WIDE_B; b["fill"]["content"]["solid"]["color"] = ORANGE; b["size"] = 12; styles = [a, b]
        w = pil_w(F_TH, text) * K_TH; scale = min(1.8 if th_cut > 0 else 1.42, 860 / w)
    c["text"] = text; c["styles"] = styles; mat["content"] = json.dumps(c, ensure_ascii=False)
    s["clip"]["transform"] = {"x": 0.0, "y": y}; s["clip"]["scale"] = {"x": round(scale, 3), "y": round(scale, 3)}
    s["target_timerange"] = {"start": q(st), "duration": q(en) - q(st)}
    s["extra_material_refs"].append(mk_anim(ain, aout, q(en) - q(st)))
    ttrack["segments"].append(s)

# ================= 4. SFX + BGM =================
H = json.load(open(os.path.join(ROOT, "11haier_TikTok", "draft_content.json"), encoding="utf-8")); hid = index(H["materials"])
loc_seg = next(x for t in H["tracks"] if t["type"] == "audio" for x in t["segments"] if hid[x["material_id"]][1].get("category_name") == "local")
def dur_of(p):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], capture_output=True, text=True).stdout)
sfx_tracks = []
for st, path, mx, vol in SFX:
    assert os.path.exists(path), path
    s = clone_seg(hid, loc_seg); m = next(x for x in M["audios"] if x["id"] == s["material_id"])
    fd = int(dur_of(path) * US // FR * FR)
    m.update({"name": os.path.basename(path), "path": path, "duration": fd, "unique_id": "", "local_material_id": ""})
    dd = min(fd, q(mx), q(END) - q(st))
    s["target_timerange"] = {"start": q(st), "duration": dd}; s["source_timerange"] = {"start": 0, "duration": dd}; s["volume"] = vol
    for t in sfx_tracks:
        if all(seg_end(x) <= q(st) for x in t["segments"]): t["segments"].append(s); break
    else:
        nt = copy.deepcopy(auds[0]); nt["id"] = nid(); nt["segments"] = [s]; sfx_tracks.append(nt)
bgm_t = next(t for t in T["tracks"] if t["type"] == "audio" and any(tid[x["material_id"]][1].get("name", "").startswith(BGM) for x in t["segments"]))
bs = clone_seg(tid, bgm_t["segments"][0]); bs["target_timerange"] = {"start": 0, "duration": q(END)}
bs["source_timerange"] = {"start": 0, "duration": q(END)}; bs["volume"] = BGM_VOL
mt = copy.deepcopy(bgm_t); mt["id"] = nid(); mt["segments"] = [bs]
bm = next(x for x in M["audios"] if x["id"] == bs["material_id"])
PHR = re.compile(r"##_draftpath_placeholder_[0-9A-Fa-f-]+_##")
if PHR.search(bm["path"]):   # ref-local file -> copy into this project, rewrite to this project's placeholder
    rel = PHR.sub("", bm["path"]).lstrip("/\\"); srcf = os.path.join(ROOT, REF, rel)
    ph_new = next(x["path"] for x in M["videos"] if PHR.search(x["path"])).split("_##")[0] + "_##"
    if not DRY:
        os.makedirs(os.path.dirname(os.path.join(D, rel)), exist_ok=True); shutil.copy2(srcf, os.path.join(D, rel))
    assert os.path.exists(srcf), srcf; bm["path"] = ph_new + "/" + rel
else: assert os.path.exists(bm["path"]), bm["path"]
fade = {"id": nid(), "type": "audio_fade", "fade_in_duration": 0, "fade_out_duration": q(1.5), "fade_type": 0}
M.setdefault("audio_fades", []).append(fade); bs["extra_material_refs"] = [r for r in bs["extra_material_refs"] if did.get(r, ("",))[0] != "audio_fades"] + [fade["id"]]

d["tracks"] = [vt, ft, ttrack] + auds + sfx_tracks + [mt]
d["duration"] = q(END)

# ================= write + register =================
out = json.dumps(d, ensure_ascii=False)
if DRY: open(DRY, "w", encoding="utf-8").write(out); print("dry ->", DRY); sys.exit(0)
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
print("built", NAME, "len %.2f s" % END, "shots", len(new_v), "texts", len(TEXTS), "sfx", len(SFX))
