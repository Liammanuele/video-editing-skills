# 11haier "make it more fun" pass (user 11-29): face fix, user's 10 lessons, more zooms, new BGM, confetti + popper.
#   python fun11.py [--dry]      (CapCut must be closed)
import json, os, sys, copy, uuid, shutil, time, re, glob
ROOT = os.path.expandvars(r"%LOCALAPPDATA%\CapCut\User Data\Projects\com.lveditor.draft")
NAME = "11haier_TikTok"
US = 1_000_000; FR = US / 30
SCR = os.path.dirname(os.path.abspath(__file__))
CONFETTI = sys.argv[sys.argv.index("--confetti") + 1] if "--confetti" in sys.argv else os.path.join(SCR, "assets", "confetti_burst.mov")
POPPER = r"D:\Tools\sound\sound effect 2026-20260630T064845Z-3-001\sound effect 2026\Party Sound Fx\Party Popper Explode 01.wav"
BGM, BGM_VOL = "Funny Clowns Groove", 0.18          # -12.5 LUFS * 0.18 ~ -27 LUFS (user's 10 BGM sits at ~-29)
FACE_DOWN = {"ต้องเคลียร์": -0.373}                  # captions that covered the host's face
CTA_Y = -0.373                                         # end on the host like the user's 10 (no last B-roll)
DROP_LAST_BROLL = True
CONFETTI_AT = [7.23, 39.93]                            # "ดีที่มีตัวช่วย" (helper arrives), "ส่งท้ายปี" (year-end)
# zooms on the B-roll track by clip number / host pieces by start time: (kind, args)
#   slow a b = ramp a->b over the whole shot; punch a b at dur = quick eased jump at offset s; out = same as slow
ZB = {"221": ("slow", 1.0, 1.15), "227a": ("punch", 1.0, 1.2, 0.9, 0.3), "226": ("punch", 1.25, 1.0, 0.0, 0.5),
      "235": ("slow", 1.2, 1.0), "238": ("punch", 1.0, 1.2, 0.3, 0.3), "223": ("slow", 1.0, 1.2), "227b": ("punch", 1.2, 1.0, 0.0, 0.4)}
ZH = {7.23: ("punch", 1.0, 1.2, 0.0, 0.3)}

def q(s): return int(round(round(s * 30) * FR))
def nid(): return str(uuid.uuid4()).upper()
D = os.path.join(ROOT, NAME); fp = os.path.join(D, "draft_content.json")
d = json.load(open(fp, encoding="utf-8")); M = d["materials"]
def index(mats):
    o = {}
    for k, v in mats.items():
        if isinstance(v, list):
            for x in v:
                if isinstance(x, dict) and "id" in x: o[x["id"]] = (k, x)
    return o
did = index(M)
st = lambda s: s["target_timerange"]["start"]; du = lambda s: s["target_timerange"]["duration"]
end = lambda s: st(s) + du(s)
near = lambda a, b: abs(a - b) < q(0.1)
vtracks = [t for t in d["tracks"] if t["type"] == "video"]
host, over = vtracks[0], vtracks[1]
texts = next(t for t in d["tracks"] if t["type"] == "text")
TXT = lambda s: json.loads(did[s["material_id"]][1]["content"])["text"]
log = []

# ---- 1. captions off the face + CTA on the host ----
for s in texts["segments"]:
    for k, y in FACE_DOWN.items():
        if TXT(s).startswith(k): s["clip"]["transform"]["y"] = y; log.append(f"caption '{k}' y -> {y}")
    if "ตะกร้า" in TXT(s): s["clip"]["transform"]["y"] = CTA_Y; log.append(f"CTA y -> {CTA_Y}")

# ---- 2. drop the last B-roll (end on the host, user's 10) ----
num = lambda s: os.path.basename(did[s["material_id"]][1]["path"])[20:23]
ob = sorted(over["segments"], key=st)
if DROP_LAST_BROLL and end(ob[-1]) >= end(max(texts["segments"], key=end)) - q(0.2):
    log.append(f"removed last B-roll {num(ob[-1])} at {st(ob[-1])/US:.2f}"); over["segments"].remove(ob[-1])
    # a transition sitting on the clip before it would have nothing to go into
    ob = sorted(over["segments"], key=st)

# ---- 3. keyframe zooms (time_offset = SOURCE time) ----
tmpl = next(s for s in host["segments"] if s.get("common_keyframes"))["common_keyframes"]
def kf_track(ptype, pts, curve):
    t = copy.deepcopy(next(k for k in tmpl if k["property_type"] == ptype)); t["id"] = nid()
    base = t["keyframe_list"][0]; t["keyframe_list"] = []
    for off, v in pts:
        k = copy.deepcopy(base); k["id"] = nid(); k["time_offset"] = int(off); k["values"] = [v]; k["curveType"] = curve; t["keyframe_list"].append(k)
    return t
def zoom(s, spec):
    src0 = s["source_timerange"]["start"]; D_ = du(s)
    if spec[0] == "slow":
        a, b = spec[1], spec[2]; pts = [(src0, a), (src0 + D_ - q(1 / 30), b)]; curve = "Line"
    else:
        a, b, at, ln = spec[1:]; t0 = src0 + q(at); pts = [(t0, a), (t0 + q(ln), b)]; curve = "FreeCurveInOut"
    s["common_keyframes"] = [kf_track("KFTypePositionX", [(pts[0][0], 0.0)], "Line"), kf_track("KFTypePositionY", [(pts[0][0], 0.0)], "Line"),
                             kf_track("KFTypeScaleX", pts, curve), kf_track("KFTypeRotation", [(pts[0][0], 0.0)], "Line")]
    s["clip"]["scale"] = {"x": pts[0][1], "y": pts[0][1]}; s["clip"]["transform"]["x"] = 0.0; s["clip"]["transform"]["y"] = 0.0
seen = {}
for s in ob:
    n = num(s); seen[n] = seen.get(n, 0) + 1
    key = n if n in ZB else n + "ab"[seen[n] - 1] if (n + "ab"[seen[n] - 1]) in ZB else None
    if key and not s.get("common_keyframes"): zoom(s, ZB[key]); log.append(f"zoom B-roll {n} at {st(s)/US:.2f}: {ZB[key]}")
for s in host["segments"]:
    for t0, spec in ZH.items():
        if near(st(s), q(t0)) and not s.get("common_keyframes"): zoom(s, spec); log.append(f"zoom host at {t0}: {spec}")

# ---- 4. BGM swap ----
auds = [t for t in d["tracks"] if t["type"] == "audio"]
music_t = max(auds, key=lambda t: max(du(x) for x in t["segments"])); ms = music_t["segments"][0]
newm = None
for f in glob.glob(ROOT + r"\*\draft_content.json"):
    try: P = json.load(open(f, encoding="utf-8"))
    except Exception: continue
    for m in P["materials"].get("audios", []):
        if m.get("name", "").startswith(BGM) and os.path.exists(m.get("path", "")): newm = copy.deepcopy(m); break
    if newm: break
assert newm, BGM
assert newm["duration"] >= du(ms), "BGM too short"
newm["id"] = nid(); M["audios"].append(newm)
old = did[ms["material_id"]][1]["name"]; ms["material_id"] = newm["id"]; ms["volume"] = BGM_VOL
ms["source_timerange"] = {"start": 0, "duration": du(ms)}
log.append(f"BGM {old} -> {newm['name']} vol {BGM_VOL}")

# ---- 5. confetti overlay (ProRes 4444 alpha) + party popper SFX ----
vmat_t = did[ob[0]["material_id"]][1]
ph = vmat_t["path"].split("_##")[0] + "_##"
dst = os.path.join(D, "materials", "video", "confetti_burst.mov"); os.makedirs(os.path.dirname(dst), exist_ok=True)
logo_t = next(t for t in vtracks[2:] if t["segments"] and "Logo" in did[t["segments"][0]["material_id"]][1].get("path", ""))
ctrack = copy.deepcopy(logo_t); ctrack["id"] = nid(); ctrack["segments"] = []
CDUR = q(2.4)
for t0 in CONFETTI_AT:
    vm = copy.deepcopy(vmat_t); vm.update({"id": nid(), "path": ph + "/materials/video/confetti_burst.mov", "material_name": "confetti_burst.mov",
              "duration": CDUR, "width": 1080, "height": 1920, "has_audio": False, "stable": None, "local_material_id": ""})
    vm.pop("stable", None); M["videos"].append(vm)
    s = copy.deepcopy(logo_t["segments"][0]); s["id"] = nid(); s["material_id"] = vm["id"]
    refs = []
    for r in s["extra_material_refs"]:
        k, x = did[r]
        if k == "material_animations": continue
        y = copy.deepcopy(x); y["id"] = nid(); M[k].append(y); refs.append(y["id"])
    s["extra_material_refs"] = refs; s["common_keyframes"] = []
    s["target_timerange"] = {"start": q(t0), "duration": CDUR}; s["source_timerange"] = {"start": 0, "duration": CDUR}
    s["clip"]["scale"] = {"x": 1.0, "y": 1.0}; s["clip"]["transform"] = {"x": 0.0, "y": 0.0}
    ctrack["segments"].append(s)
d["tracks"].insert(d["tracks"].index(logo_t) + 1, ctrack)
log.append(f"confetti at {CONFETTI_AT}")
# popper replaces the caption SFX that starts within 0.2 s of the confetti
sfx_t = [t for t in auds if t is not music_t]
amt = next(did[x["material_id"]][1] for t in sfx_t for x in t["segments"] if did[x["material_id"]][1].get("category_name") == "local")
tmpl_seg = next(x for t in sfx_t for x in t["segments"] if did[x["material_id"]][1] is amt)
import wave
with wave.open(POPPER) as w: pdur = int(w.getnframes() / w.getframerate() * US // FR * FR)
for t0 in CONFETTI_AT:
    for t in sfx_t:
        for x in list(t["segments"]):
            if abs(st(x) - q(t0)) < q(0.25): log.append(f"  SFX {did[x['material_id']][1]['name']} at {st(x)/US:.2f} -> popper"); t["segments"].remove(x)
    am = copy.deepcopy(amt); am.update({"id": nid(), "name": os.path.basename(POPPER), "path": POPPER.replace("\\", "/"), "duration": pdur,
                                        "unique_id": "", "local_material_id": ""}); M["audios"].append(am)
    s = copy.deepcopy(tmpl_seg); s["id"] = nid(); s["material_id"] = am["id"]
    refs = []
    for r in s["extra_material_refs"]:
        k, x = did[r]; y = copy.deepcopy(x); y["id"] = nid(); M[k].append(y); refs.append(y["id"])
    s["extra_material_refs"] = refs
    dd = min(pdur, q(2.0)); s["target_timerange"] = {"start": max(0, q(t0) - q(0.03)), "duration": dd}; s["source_timerange"] = {"start": 0, "duration": dd}; s["volume"] = 0.4
    for t in sfx_t:
        if all(end(x) <= st(s) or st(x) >= end(s) for x in t["segments"]): t["segments"].append(s); t["segments"].sort(key=st); break
    else:
        nt = copy.deepcopy(sfx_t[0]); nt["id"] = nid(); nt["segments"] = [s]; d["tracks"].insert(d["tracks"].index(music_t), nt); sfx_t.append(nt)
log.append(f"popper {os.path.basename(POPPER)} ({pdur/US:.2f}s) vol 0.4")

for l in log: print(l)
if "--dry" in sys.argv: print("dry ok"); sys.exit(0)
shutil.copy2(CONFETTI, dst)
shutil.copy2(fp, os.path.join(D, "draft_content.before_fun_" + time.strftime("%H%M%S") + ".json"))
out = json.dumps(d, ensure_ascii=False)
for p in (D, os.path.join(D, "Timelines", d["id"])):
    for fn in ("draft_content.json", "draft_content.json.bak", "template-2.tmp"):
        if fn == "draft_content.json" or os.path.exists(os.path.join(p, fn)): open(os.path.join(p, fn), "w", encoding="utf-8").write(out)
print("written", NAME)
