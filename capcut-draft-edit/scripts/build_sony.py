# Sony VO lifestyle clip (12-01, "SONY NOV01" -> "SONY NOV01_TikTok"). Style = user's exports D:\Genplus\2026\12 DEC\SONY\SONY_NOV02-04.mp4:
# EN title (SST Bold, white, thin black outline) + small Thai line (DB Helvethaica X Med) centred top (block y ~0.575),
# end/CTA lines lower third. Footage cut + VO kept as the user placed them; spare tail clips dropped (2 used as inserts).
#   python build_sony.py [--replace] [--dry out.json]      (CapCut must be closed)
import json, os, sys, copy, uuid, shutil, time, re, subprocess
from PIL import ImageFont
ROOT = os.path.expandvars(r"%LOCALAPPDATA%\CapCut\User Data\Projects\com.lveditor.draft")
SRC, NAME, REF = "SONY NOV01", "SONY NOV01_TikTok", "18 dec"
US = 1_000_000; FR = US / 30
def q(s): return int(round(round(s * 30) * FR))
def nid(): return str(uuid.uuid4()).upper()
FONTS = "C:/Users/liamv/AppData/Local/Microsoft/Windows/Fonts/"
F_EN, F_TH, F_REF = FONTS + "SSTBold.TTF", FONTS + "DB Helvethaica X Med v3.2.ttf", FONTS + "DB Helvethaica X Bd v3.2.ttf"
END = 51.4
LIB = "D:/Tools/sound/sound effect 2026-20260630T064845Z-3-001/sound effect 2026/"
KACHING = "C:/Users/liamv/AppData/Local/CapCut/User Data/Cache/music/c025f0aaa7f9c656ea6067de522a1d48.mp3"
# (timeline start, source segment index, source start, zoom)   zoom: ("slow", a, b) | ("punch", a, b, at, dur)
SHOTS = [
    (0.000, 0, 2.200, ("punch", 1.0, 1.15, 0.0, 0.43)),
    (3.633, 1, 0.000, None), (6.533, 2, 0.000, ("slow", 1.0, 1.12)), (7.900, 3, 0.000, None),
    (11.600, 4, 0.000, ("slow", 1.0, 1.12)), (16.300, 5, 0.000, ("slow", 1.0, 1.1)),   # r2: C1053 insert dropped (wild camera)
    (21.767, 6, 1.700, ("slow", 1.0, 1.12)), (26.167, 7, 0.000, None), (28.767, 8, 1.200, None),
    (30.600, 9, 0.000, ("slow", 1.12, 1.0)), (32.333, 10, 0.000, None),
    # r2: C9470 src 2.2-7.5 was mostly a flailing sleeve -> fold close-up + bag + calm blue C9385
    (34.367, 11, 5.800, None), (36.567, 11, 0.000, None), (38.067, 18, 0.500, ("slow", 1.0, 1.1)),
    (39.633, 12, 4.367, None), (42.967, 13, 1.467, ("punch", 1.0, 1.15, 0.5, 0.3)),
    (45.167, 19, 1.000, ("slow", 1.0, 1.12)),   # insert C9383: 3-colour line-up (r2: calm part from src 1.0)
    (47.267, 14, 0.000, None),
]
TRANS = {34.367: ("Faded Swipe", 0.4), 42.967: ("Blissful Flare", 0.5)}
TOP, BOT = 0.575, 0.55   # r2 (user): all text at the top, there is empty space up there
LINE_SP = -0.23          # r2 (user): gap too big (was 0.02); -0.23 = the user's own value on 2 captions
STABLE = {"stable_level": 2, "matrix_path": "", "time_range": {"start": 0, "duration": 0}}   # r2: footage handheld, stabilize all
# r2 (user): more CapCut effects + cinematic warm café grade. (name, source project, start, end)
EFFECTS = [("Bling Aura", "9 dec_TikTok", 6.533, 7.900), ("Musical Notes", "4 dec_TikTok", 21.767, 25.833),
           ("Twinkly Fireflies", "1125", 39.633, 45.167), ("Golden Ribbon", "11haier_TikTok", 47.267, None)]
# r3 (user: colour still not pretty, host face dark): footage is backlit (windows clip at 255, face ~70-75 luma)
# -> lift shadows, pull whites down, warm; plus per-clip brightness on the dark shots (centre luma measured).
ADJUST = {"temperature": 0.25, "contrast": 0.05, "shadow": 0.35, "white": -0.20, "brightness": 0.05}
ADJ_FROM = {"temperature": "0521", "brightness": "0521", "contrast": "07haier_TikTok", "shadow": "4 dec_TikTok", "white": "4 dec_TikTok"}
GLOW = 0.25
CLIP_BRIGHT = {"C1041.MP4": 0.30, "C1039.MP4": 0.30, "C1040.MP4": 0.30, "C9386.MP4": 0.25, "C9385.MP4": 0.25,
               "C1055.MP4": 0.15, "C1047.MP4": 0.10, "C1054.MP4": 0.10}
CLIP_BRIGHT_SRC = {("C9470.MP4", 0.0): 0.35}   # the dark bag shot only
VO_VOL = 4.371183395385742                       # user's r1 pass: VO volume on every piece
TEXT_OVERRIDE = {"Shop Now": (0.5772727272727272, 1.4246336633663368)}   # user's r1 pass: CTA y + scale
# (start, end, [lines], y, in-anim)  line 1 = EN title; Thai lines in DB Med; latin-only extra lines in SST small
TEXTS = [
    (0.20, 3.63, ["Café Day", "แต่เสียงรอบข้างไม่เป็นใจ"], TOP, "Bounce In"),
    (4.37, 7.90, ["SONY CH730N", "ต้องตัวนี้เลย!"], TOP, "Sweet Nova"),
    (7.90, 11.60, ["Noise Cancelling", "ลดเสียงรบกวน เพิ่มสมาธิในการอ่าน"], TOP, "Slide Up"),
    (11.60, 16.30, ["Dual Noise Sensor", "ลดเสียงรอบข้าง ให้ Focus ได้มากขึ้น"], TOP, "Typewriter"),
    (16.33, 21.77, ["Lightweight 207g", "น้ำหนักเบา ใส่สบาย อ่านเพลินได้ยาว ๆ"], TOP, "Up"),
    (21.77, 25.83, ["DSEE Technology", "เติมรายละเอียดเสียง ฟังเพลงได้เพลินกว่าเดิม"], TOP, "Soundwave"),
    (25.83, 30.60, ["Battery 50H", "สูงสุด 50 ชม. เปิด Noise Cancelling ก็ฟังได้ยาว ๆ"], TOP, "Rising Blur-In"),
    (30.60, 35.80, ["Foldable Structure", "โครงสร้างแบบพับเก็บได้"], TOP, "Inhale"),
    (39.57, 45.17, ["With SONY CH730N", "My Cozy Café Moment", "อ่านหนังสือชิล ๆ ในโลกส่วนตัว"], BOT, "From Dream"),
    (47.27, END, ["Shop Now", "กดพิกัดในตะกร้าได้เลย"], BOT, "Zoom Out"),
]
# (start, file, max len, volume) - cute/fun set, >=2 s apart
# r3 (user: text sounds don't fit, no fun) -> CapCut library sounds (name = material name in another project) matched
# to each caption's in-animation / effect; a local file path still works.
SFX = [
    (0.00, LIB + "Book Sound Fx/open_book.wav", 1.2, 0.40),
    (0.20, "【Pop motion 23-4】(75889)", 0.8, 0.35),                                   # Café Day: Bounce In
    (4.37, "Kiran / Shakin ☆ star, light, magic sound effect 1", 1.3, 0.28),           # SONY CH730N: Sweet Nova
    (6.53, "Sparkling opening sound_3(1462420)", 1.3, 0.25),                           # Bling Aura effect
    (7.90, "Swipe sound, slide sound series(161542)", 0.7, 0.30),                      # Noise Cancelling: Slide Up
    (11.60, "Continuous Typing Sound on an Ordinary Keyboard", 1.0, 0.30),             # Dual Noise Sensor: Typewriter
    (16.33, "Cute system Pyui", 0.4, 0.40),                                            # Lightweight 207g: Up
    (21.77, "A short ringtone that received a message (Xylophone)(136557)", 1.2, 0.28),  # DSEE: Soundwave + Musical Notes
    (25.83, "Level up / ability up / cute", 1.6, 0.28),                                # Battery 50H: Rising Blur-In
    (30.60, "Twirl/Turn/Rotate(857109)", 1.2, 0.30),                                   # Foldable: Inhale
    (34.20, "Rapid swish", 0.5, 0.28),                                                 # Faded Swipe transition
    (39.57, "Kiran. Metallophone. Transformation and appearance etc.", 2.0, 0.26),     # end card: From Dream + Fireflies
    (42.80, "Shun! / Passing / Magic / Wind", 1.2, 0.22),                              # Blissful Flare transition
    (47.27, KACHING, 1.5, 0.25),                                                       # Shop Now + Golden Ribbon
]
ANIM_MAX = {"Typewriter": 1.0, "From Dream": 0.8, "Sweet Nova": 0.7}   # longer in-anims so the effect reads
BGM, BGM_VOL, BGM_FROM, BGM_SS = "Bossa Nova / Fun Holiday Shopping", 0.12, "09haier_TikTok", 0.0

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
            os.link(a, b) if f.lower().endswith((".mp4", ".mov", ".m4a", ".aac")) else shutil.copy2(a, b)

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

# ================= 1. video =================
vt = d["tracks"][0]; src_segs = list(vt["segments"])
kp_proto = {"id": "", "curveType": "Line", "time_offset": 0, "left_control": {"x": 0.0, "y": 0.0}, "right_control": {"x": 0.0, "y": 0.0},
            "values": [0.0], "string_value": "", "graphID": ""}
def kft(ptype, pts, curve="Line"):
    t = {"id": nid(), "material_id": "", "property_type": ptype, "keyframe_list": []}
    for off, v in pts:
        k = copy.deepcopy(kp_proto); k["id"] = nid(); k["time_offset"] = int(off); k["values"] = [v]; k["curveType"] = curve; t["keyframe_list"].append(k)
    return t
new_v = []
for i, (st, ci, ss, zoom) in enumerate(SHOTS):
    en = SHOTS[i + 1][0] if i + 1 < len(SHOTS) else END
    s = copy.deepcopy(src_segs[ci]); s["id"] = nid()
    s["extra_material_refs"] = [clone_from(did, r)["id"] for r in s["extra_material_refs"] if r in did and did[r][0] not in ("material_animations", "transitions")]
    mat = did[s["material_id"]][1]
    assert q(ss) + q(en) - q(st) <= mat["duration"] + 2, ("clip too short", i, ci)
    s["target_timerange"] = {"start": q(st), "duration": q(en) - q(st)}
    s["source_timerange"] = {"start": q(ss), "duration": q(en) - q(st)}
    s["volume"] = 0.0; s["speed"] = 1.0; s["common_keyframes"] = []
    mat["stable"] = copy.deepcopy(STABLE)
    br = CLIP_BRIGHT_SRC.get((mat["material_name"], ss), CLIP_BRIGHT.get(mat["material_name"]))
    if br:   # clip-level Adjust brightness (as the user's 11haier pass stores it)
        P0 = json.load(open(os.path.join(ROOT, "0521", "draft_content.json"), encoding="utf-8"))
        bm0 = copy.deepcopy(next(m for m in P0["materials"]["effects"] if m.get("type") == "brightness"))
        bm0["id"] = nid(); bm0["value"] = br; M.setdefault("effects", []).append(bm0); s["extra_material_refs"].append(bm0["id"])
    if zoom and abs(s["clip"]["scale"]["x"] - 1.0) < 1e-6:
        s0 = q(ss); dur = q(en) - q(st)
        if zoom[0] == "slow": pts, curve = [(s0, zoom[1]), (s0 + dur - q(1 / 30), zoom[2])], "Line"
        else: pts, curve = [(s0 + q(zoom[3]), zoom[1]), (s0 + q(zoom[3]) + q(zoom[4]), zoom[2])], "FreeCurveInOut"
        s["common_keyframes"] = [kft("KFTypePositionX", [(pts[0][0], 0.0)]), kft("KFTypePositionY", [(pts[0][0], 0.0)]),
                                 kft("KFTypeScaleX", pts, curve), kft("KFTypeRotation", [(pts[0][0], 0.0)])]
        s["clip"]["scale"] = {"x": pts[0][1], "y": pts[0][1]}; s["clip"]["transform"] = {"x": 0.0, "y": 0.0}
    new_v.append(s)
for s in new_v:
    for t0, (nm, td) in TRANS.items():
        if q(t0) == seg_end(s):
            t = copy.deepcopy(TRP[nm]); t["id"] = nid(); t["duration"] = q(td); M.setdefault("transitions", []).append(t)
            s["extra_material_refs"].append(t["id"])
for a, b in zip(new_v, new_v[1:]): assert seg_end(a) == b["target_timerange"]["start"], "gap"
vt["segments"] = new_v

# ================= 2. texts =================
reft = next(t for t in T["tracks"] if t["type"] == "text")
tpl = next(s for s in reft["segments"] if "กะทัดรัด" in json.loads(tid[s["material_id"]][1]["content"])["text"])
s0 = json.loads(tid[tpl["material_id"]][1]["content"])["styles"][0]["size"]
def pil_w(font, text, size=100): return ImageFont.truetype(font, size).getlength(text)
K = 410 / (1.42 * pil_w(F_REF, "เล็ก กะทัดรัด")) / s0           # px on 1080 per (pil width * size * scale)
SZ1 = 15.0; SCALE = 480 / (K * SZ1 * pil_w(F_EN, "WH-1000XM6"))  # ref title "WH-1000XM6" = 480 px wide
SZ2 = 820 / (K * SCALE * pil_w(F_TH, "Minimal & Classy สวยเท่พร้อมเสียงระดับเรือธง"))   # ref Thai line = 820 px
SZ3 = SZ1 * 0.62                                                   # latin 2nd line on the end card
is_th = lambda t: bool(re.search(r"[\u0E00-\u0E7F]", t))
ttrack = copy.deepcopy(reft); ttrack["id"] = nid(); ttrack["segments"] = []
for st, en, lines, y, ain in TEXTS:
    s = clone_seg(tid, tpl, keep=lambda k: k != "material_animations")
    mat = next(x for x in M["texts"] if x["id"] == s["material_id"])
    c = json.loads(mat["content"]); base = c["styles"][0]
    text = "\n".join(lines); styles = []; pos = 0; widest = 0
    for li, ln in enumerate(lines):
        font, size = (F_EN, SZ1) if li == 0 else ((F_TH, SZ2) if is_th(ln) else (F_EN, SZ3))
        stl = copy.deepcopy(base); end = pos + len(ln) + (1 if li < len(lines) - 1 else 0)
        stl["range"] = [pos, end]; stl["font"]["path"] = font; stl["size"] = round(size, 2)
        stl["fill"]["content"]["solid"]["color"] = [1, 1, 1]
        for k in stl.get("strokes") or []:   # CTA stroke = user's r1 value (UI ~15)
            k["width"] = 0.029658902436494827 if lines[0] in TEXT_OVERRIDE else 0.025; k["content"]["solid"]["color"] = [0, 0, 0]
        stl["shadows"] = [{"thickness_projection_angle": -45, "thickness_projection_enable": False, "diffuse": 0, "alpha": 0.35,
                           "distance": 4.0, "content": {"render_type": "solid", "solid": {"color": [0, 0, 0]}}, "angle": -45, "thickness_projection_distance": 0}]
        styles.append(stl); pos = end; widest = max(widest, K * size * pil_w(font, ln))
    c["text"] = text; c["styles"] = styles; mat["content"] = json.dumps(c, ensure_ascii=False)
    mat["has_shadow"] = True; mat["line_spacing"] = LINE_SP
    sc = min(SCALE, SCALE * 860 / (widest * SCALE)) if widest * SCALE > 860 else SCALE
    if lines[0] in TEXT_OVERRIDE: y, sc = TEXT_OVERRIDE[lines[0]]
    s["clip"]["transform"] = {"x": 0.0, "y": y}; s["clip"]["scale"] = {"x": round(sc, 4), "y": round(sc, 4)}
    s["target_timerange"] = {"start": q(st), "duration": q(en) - q(st)}
    anims = []
    for nm, ty in ((ain, "in"), ("Fade Out", "out")):
        a = copy.deepcopy(ANIM[(nm, ty)]); a["start"] = 0
        cap = ANIM_MAX.get(nm, 0.5) if ty == "in" else 0.25
        a["duration"] = int(min(a["duration"], cap * US) // FR * FR); anims.append(a)
    am = {"id": nid(), "type": "sticker_animation", "animations": anims, "multi_language_current": "none"}
    M.setdefault("material_animations", []).append(am); s["extra_material_refs"].append(am["id"])
    assert not ttrack["segments"] or seg_end(ttrack["segments"][-1]) <= q(st), ("text overlap", lines[0])
    ttrack["segments"].append(s)
old_text = [t for t in d["tracks"] if t["type"] == "text"]   # user's plain captions -> replaced

# ================= 3. SFX + BGM =================
auds = [t for t in d["tracks"] if t["type"] == "audio"]
H = json.load(open(os.path.join(ROOT, "11haier_TikTok", "draft_content.json"), encoding="utf-8")); hid = index(H["materials"])
loc_seg = next(x for t in H["tracks"] if t["type"] == "audio" for x in t["segments"] if hid[x["material_id"]][1].get("category_name") == "local")
def dur_of(p):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], capture_output=True, text=True).stdout)
sfx_t = copy.deepcopy(auds[0]); sfx_t["id"] = nid(); sfx_t["segments"] = []; sfx_ts = []
LIBSND = {}
for pj in sorted(os.listdir(ROOT)):
    p = os.path.join(ROOT, pj, "draft_content.json")
    if not os.path.isfile(p): continue
    try: P = json.load(open(p, encoding="utf-8"))
    except Exception: continue
    pix = index(P["materials"])
    for t in P["tracks"]:
        if t["type"] != "audio": continue
        for x in t["segments"]:
            am = pix.get(x["material_id"], (None, {}))[1]
            if am.get("type") == "sound" and os.path.exists(am.get("path", "")): LIBSND.setdefault(am["name"], (pix, x))
for st, path, mx, vol in SFX:
    if path in LIBSND:   # CapCut library sound: clone its segment + material from the project that has it
        pix, x = LIBSND[path]; s = clone_seg(pix, x, keep=lambda k: k not in ("audio_fades",))
        m = next(y for y in M["audios"] if y["id"] == s["material_id"]); fd = m["duration"]
    else:
        assert os.path.exists(path), path
        s = clone_seg(hid, loc_seg); m = next(x for x in M["audios"] if x["id"] == s["material_id"])
        fd = int(dur_of(path) * US // FR * FR)
        m.update({"name": os.path.basename(path), "path": path, "duration": fd, "unique_id": "", "local_material_id": ""})
    s["speed"] = 1.0
    dd = min(fd, q(mx), q(END) - q(st))
    s["target_timerange"] = {"start": q(st), "duration": dd}; s["source_timerange"] = {"start": 0, "duration": dd}; s["volume"] = vol
    for tt in sfx_ts:
        if all(seg_end(y) <= q(st) for y in tt["segments"]): tt["segments"].append(s); break
    else:
        nt = copy.deepcopy(sfx_t); nt["id"] = nid(); nt["segments"] = [s]; sfx_ts.append(nt)
B = json.load(open(os.path.join(ROOT, BGM_FROM, "draft_content.json"), encoding="utf-8")); bid = index(B["materials"])
bgm_t = next(t for t in B["tracks"] if t["type"] == "audio" and any(bid[x["material_id"]][1].get("name", "").startswith(BGM) for x in t["segments"]))
bseg = next(x for x in bgm_t["segments"] if bid[x["material_id"]][1].get("name", "").startswith(BGM))
bs = clone_seg(bid, bseg, keep=lambda k: k != "audio_fades"); bs["target_timerange"] = {"start": 0, "duration": q(END)}
bs["source_timerange"] = {"start": q(BGM_SS), "duration": q(END)}; bs["volume"] = BGM_VOL; bs["speed"] = 1.0
bm = next(x for x in M["audios"] if x["id"] == bs["material_id"]); assert os.path.exists(bm["path"]), bm["path"]
assert bm["duration"] >= q(BGM_SS) + q(END), "BGM too short"
fade = {"id": nid(), "type": "audio_fade", "fade_in_duration": 0, "fade_out_duration": q(1.8), "fade_type": 0}
M.setdefault("audio_fades", []).append(fade); bs["extra_material_refs"].append(fade["id"])
mt = copy.deepcopy(auds[0]); mt["id"] = nid(); mt["segments"] = [bs]
for t in auds:
    for x in t["segments"]: x["volume"] = VO_VOL
for t in auds: assert all(seg_end(x) <= q(END) + q(0.1) for x in t["segments"]), "VO past end"

# ================= 4. effects, Glow filter, Adjust grade =================
PJ = {}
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
fx_tracks = []
for nm, pj, st, en in EFFECTS:
    t, x, ix = find_seg(pj, "effect", lambda m: m.get("name") == nm)
    assert os.path.exists(ix[x["material_id"]][1]["path"]), nm
    s = clone_seg(ix, x); en = END if en is None else en
    s["target_timerange"] = {"start": q(st), "duration": q(en) - q(st)}
    for tt in fx_tracks:
        if all(seg_end(y) <= q(st) for y in tt["segments"]): tt["segments"].append(s); break
    else:
        nt = copy.deepcopy(t); nt["id"] = nid(); nt["segments"] = [s]; fx_tracks.append(nt)
t, x, ix = find_seg("0521", "filter", lambda m: m.get("name") == "Glow")
glow_t = copy.deepcopy(t); glow_t["id"] = nid(); gs = clone_seg(ix, x); gs["target_timerange"] = {"start": 0, "duration": q(END)}
next(m for m in M["effects"] if m["id"] == gs["material_id"])["value"] = GLOW; glow_t["segments"] = [gs]
t, x, ix = find_seg("0521", "adjust", lambda m: True)
adj_t = copy.deepcopy(t); adj_t["id"] = nid()
a = copy.deepcopy(x); a["id"] = nid(); a["material_id"] = clone_from(ix, x["material_id"])["id"]; a["extra_material_refs"] = []
for k, v in ADJUST.items():
    P, pix = proj(ADJ_FROM[k])
    src = next(m for m in P["materials"]["effects"] if m.get("type") == k)
    m = copy.deepcopy(src); m["id"] = nid(); m["value"] = v; M.setdefault("effects", []).append(m); a["extra_material_refs"].append(m["id"])
a["target_timerange"] = {"start": 0, "duration": q(END)}; adj_t["segments"] = [a]

d["tracks"] = [vt] + fx_tracks + [glow_t, adj_t, ttrack] + auds + sfx_ts + [mt]
d["duration"] = q(END)

# ================= write + register =================
out = json.dumps(d, ensure_ascii=False)
print("scale %.3f  size2 %.2f  texts %d  sfx %d  shots %d" % (SCALE, SZ2, len(TEXTS), len(SFX), len(new_v)))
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
print("built", NAME, "len %.2f s" % END)
