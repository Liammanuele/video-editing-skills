# v2 on 05haier_TikTok: punch-in jump cuts, ref caption layout, SFX. Args: line_spacing scale size2
import json, os, copy, uuid, shutil, glob, sys

ROOT = os.path.expandvars(r"%LOCALAPPDATA%\CapCut\User Data\Projects\com.lveditor.draft")
P = os.path.join(ROOT, "05haier_TikTok")
TPL = os.path.join(ROOT, "04HaierNov26 (1)")
LS = float(sys.argv[1]); SCALE = float(sys.argv[2]); SIZE2 = float(sys.argv[3])
STROKE = float(sys.argv[4]) if len(sys.argv) > 4 else None
FR = 1_000_000 / 30
def T(s): return int(round(round(s * 30) * FR))
def nid(): return str(uuid.uuid4()).upper()

d = json.load(open(os.path.join(P, "draft_content.json"), encoding="utf-8"))
tpl = json.load(open(os.path.join(TPL, "draft_content.json"), encoding="utf-8"))
M, TM = d["materials"], tpl["materials"]

def find(mats, i):
    for k, v in mats.items():
        if isinstance(v, list):
            for x in v:
                if isinstance(x, dict) and x.get("id") == i: return k, x
    return None, None

# ---- 1. jump cuts: alternate punch-in on the host track (static uniform scale, centred) ----
for i, s in enumerate(d["tracks"][0]["segments"]):
    z = 1.25 if i % 2 == 0 else 1.0
    s["clip"]["scale"] = {"x": z, "y": z}
    s["clip"]["transform"] = {"x": 0.0, "y": 0.0}

# ---- 2. captions: ref layout ----
tx = {x["id"]: x for x in M["texts"]}
ttrack = next(t for t in d["tracks"] if t["type"] == "text")
for s in ttrack["segments"]:
    m = tx[s["material_id"]]
    c = json.loads(m["content"])
    two = "\n" in c["text"]
    top = s["clip"]["transform"]["y"] > 0
    if len(c["styles"]) == 2:
        c["styles"][1]["size"] = SIZE2
    if STROKE is not None:
        for st in c["styles"]:
            for k in st.get("strokes", []): k["width"] = STROKE
        m["border_width"] = STROKE
    for st in c["styles"]:   # soft grey halo outside the white stroke, like the ref
        st["shadows"] = [{"thickness_projection_angle": -45, "thickness_projection_enable": False,
                          "diffuse": 0.15, "alpha": 0.35, "distance": 2.0,
                          "content": {"render_type": "solid", "solid": {"color": [0, 0, 0]}},
                          "angle": -45, "thickness_projection_distance": 0}]
    m.update({"has_shadow": True, "shadow_color": "#000000", "shadow_alpha": 0.35,
              "shadow_smoothing": 0.15, "shadow_distance": 2.0})
    m["content"] = json.dumps(c, ensure_ascii=False)
    m["line_spacing"] = LS if two else 0.02
    s["clip"]["scale"] = {"x": SCALE, "y": SCALE}
    s["clip"]["transform"]["y"] = 0.505 if top else (-0.373 if two else -0.42)

# ---- 3. SFX (the user's own picks from 04HaierNov26 (1)) ----
d["tracks"] = [t for t in d["tracks"] if t["type"] != "audio"]
M["audios"] = [a for a in M.get("audios", []) if not a.get("_sfx")]
tsfx = {}
for t in tpl["tracks"]:
    if t["type"] == "audio":
        for s in t["segments"]:
            a = find(TM, s["material_id"])[1]
            if a["type"] in ("sound", "extract_music"):
                tsfx[a["name"].split(" ")[0].split("(")[0]] = (t, s, a)
os.makedirs(os.path.join(P, "materials", "audio"), exist_ok=True)
plan = [  # time, key, track no
    (0.10, "click", 0), (4.84, "Swipe", 1), (9.60, "Colon", 0), (12.733, "Swipe", 1),
    (15.24, "Colon", 0), (19.20, "Keyboard", 1), (22.367, "Swipe", 0), (23.85, "Colon", 1),
    (26.10, "Colon", 0), (30.567, "Keyboard", 1), (37.30, "Colon", 0), (39.85, "Notification", 1),
]
atr = []
for n in range(2):
    t0 = copy.deepcopy(next(t for t in tpl["tracks"] if t["type"] == "audio"))
    t0["id"] = nid(); t0["segments"] = []; atr.append(t0)
for when, key, tn in plan:
    t, s, a = tsfx[key]
    src = os.path.join(TPL, "materials", "audio", a["path"].rsplit("/", 1)[1])
    dst = os.path.join(P, "materials", "audio", os.path.basename(src))
    if not os.path.exists(dst): shutil.copy2(src, dst)
    na = copy.deepcopy(a); na["id"] = nid()
    M["audios"].append(na)
    ns = copy.deepcopy(s); ns["id"] = nid(); ns["material_id"] = na["id"]
    refs = []
    for r in s["extra_material_refs"]:
        k, x = find(TM, r)
        if x is None: continue
        y = copy.deepcopy(x); y["id"] = nid(); M.setdefault(k, []).append(y); refs.append(y["id"])
    ns["extra_material_refs"] = refs
    st = T(when); dur = s["target_timerange"]["duration"]
    ns["target_timerange"] = {"start": st, "duration": min(dur, d["duration"] - st)}
    ns["source_timerange"]["duration"] = ns["target_timerange"]["duration"]
    atr[tn]["segments"].append(ns)
for t in atr: t["segments"].sort(key=lambda s: s["target_timerange"]["start"])
d["tracks"] += atr

out = json.dumps(d, ensure_ascii=False)
files = [P + "/draft_content.json", P + "/draft_content.json.bak", P + "/template-2.tmp"] + \
    [f for f in glob.glob(P + "/Timelines/F9313028-C15B-479A-9A32-21C1753D885A/*")
     if os.path.basename(f) in ("draft_content.json", "draft_content.json.bak", "template-2.tmp")]
for f in files: open(f, "w", encoding="utf-8").write(out)
print("ok", [(t["type"], len(t["segments"])) for t in d["tracks"]])
