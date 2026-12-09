# Round 3 on the user's "4 dec_TikTok": style of the user's own "6 โปร 11.11" (big/small text, product graphic, confetti, 2 BGMs)
#   python fix_jbl_r3.py [--dry]      (CapCut must be closed)
import json, os, sys, copy, uuid, shutil, time, glob, subprocess
ROOT = os.path.expandvars(r"%LOCALAPPDATA%\CapCut\User Data\Projects\com.lveditor.draft")
NAME = "4 dec_TikTok"; D = os.path.join(ROOT, NAME); fp = os.path.join(D, "draft_content.json")
SCR = os.path.dirname(os.path.abspath(__file__)); ASSET = os.path.join(SCR, "assets")
US = 1_000_000; FR = US / 30
def q(s): return int(round(round(s * 30) * FR))
def nid(): return str(uuid.uuid4()).upper()
F = "C:/Users/liamv/AppData/Local/Microsoft/Windows/Fonts/"
F_BD, F_MED = F + "DB Helvethaica X Bd v3.2.ttf", F + "DB Helvethaica X Med v3.2.ttf"
ORANGE, WHITE = [1, 0.28, 0.07], [1, 1, 1]        # the user's own orange in "6 โปร 11.11"
d = json.load(open(fp, encoding="utf-8")); M = d["materials"]
def index(mats):
    o = {}
    for k, v in mats.items():
        if isinstance(v, list):
            for x in v:
                if isinstance(x, dict) and "id" in x: o[x["id"]] = (k, x)
    return o
did = index(M)
st_ = lambda s: s["target_timerange"]["start"]; end_ = lambda s: st_(s) + s["target_timerange"]["duration"]
def clone(s, idx=None):
    idx = idx or did; n = copy.deepcopy(s); n["id"] = nid()
    k, m = idx[s["material_id"]]; m2 = copy.deepcopy(m); m2["id"] = nid(); M.setdefault(k, []).append(m2); did[m2["id"]] = (k, m2); n["material_id"] = m2["id"]
    refs = []
    for r in s["extra_material_refs"]:
        if r in idx: kk, x = idx[r]; y = copy.deepcopy(x); y["id"] = nid(); M.setdefault(kk, []).append(y); did[y["id"]] = (kk, y); refs.append(y["id"])
    n["extra_material_refs"] = refs; return n, m2
texts = [t for t in d["tracks"] if t["type"] == "text"]
TXT = lambda s: json.loads(did[s["material_id"]][1]["content"])["text"]
def find(prefix, tracks=texts):
    for t in tracks:
        for s in t["segments"]:
            if TXT(s).startswith(prefix): return t, s
    raise SystemExit("not found: " + prefix)
def restyle(s, text, font, size, col, stroke_col, stroke_w, y, scale):
    m = did[s["material_id"]][1]; c = json.loads(m["content"]); stl = copy.deepcopy(c["styles"][0])
    stl["range"] = [0, len(text)]; stl["font"]["path"] = font; stl["size"] = size; stl["fill"]["content"]["solid"]["color"] = col
    stl["strokes"] = [{"content": {"render_type": "solid", "solid": {"color": stroke_col}}, "width": stroke_w, "mode": 0}] if stroke_w else []
    c["text"] = text; c["styles"] = [stl]; m["content"] = json.dumps(c, ensure_ascii=False)
    s["clip"]["transform"]["y"] = y; s["clip"]["scale"] = {"x": scale, "y": scale}
def free(t, a, b): return all(end_(x) <= a or st_(x) >= b for x in t["segments"])
def put(seg, a, b):
    for t in texts:
        if free(t, a, b): t["segments"].append(seg); t["segments"].sort(key=st_); return
    nt = copy.deepcopy(texts[0]); nt["id"] = nid(); nt["segments"] = [seg]; d["tracks"].insert(d["tracks"].index(texts[-1]) + 1, nt); texts.append(nt)
log = []

# ---- 1. "ลดสูงสุด 15%" (first one, 3.70): small label above + huge number, like "ราคาเริ่มต้น / 2,789.-" ----
t15, s15 = find("ลดสูงสุด 15%")
a, b = st_(s15), end_(s15)
num, _ = clone(s15); num["target_timerange"] = dict(s15["target_timerange"])
restyle(s15, "ลดสูงสุด", F_BD, 10.25, ORANGE, WHITE, 0.055, 0.71, 2.36)
restyle(num, "15%", F_BD, 10.25, ORANGE, WHITE, 0.031, 0.52, 5.0)
t15["segments"].remove(s15)
put(s15, a, b); put(num, a, b); log.append("15%: label ลดสูงสุด (2.36) over huge 15% (5.0), orange + white outline, top")

# ---- 2. model name + small white feature line (VO words only) ----
for name, feat in (("PARTYBOX 330", "ลำโพงรุ่นใหญ่ เสียงดังสะใจ"), ("PARTYBOX 720", "ตัวตึงสายปาร์ตี้")):
    tn, sn = find(name); tf, sf = find(feat)
    nxt = min([st_(x) for x in tn["segments"] if st_(x) > st_(sn) and x is not sf] + [d["duration"]])
    new_end = min(max(end_(sn), end_(sf)), nxt)
    sn["target_timerange"]["duration"] = new_end - st_(sn)
    tf["segments"].remove(sf)
    sf["target_timerange"] = {"start": st_(sn), "duration": new_end - st_(sn)}
    restyle(sf, feat, F_MED, 8.67, WHITE, [0, 0, 0], 0.0, sn["clip"]["transform"]["y"] - 0.075, 1.45)
    put(sf, st_(sf), end_(sf)); log.append(f"{name}: + feature line '{feat}' under it, both {st_(sn)/US:.2f}-{new_end/US:.2f}")

# ---- 3. overlays: PartyBox 330 product image over the 330 line, confetti on 15% ----
vts = [t for t in d["tracks"] if t["type"] == "video"]
proto_seg = vts[0]["segments"][0]; proto_mat = did[proto_seg["material_id"]][1]
ph = next(x["path"] for x in M["videos"] if "placeholder" in x["path"]).split("_##")[0] + "_##"
os.makedirs(os.path.join(D, "materials", "video"), exist_ok=True)
def overlay(fname, kind, a, dur, y, scale):
    src = os.path.join(ASSET, fname); dst = os.path.join(D, "materials", "video", fname)
    if "--dry" not in sys.argv: shutil.copy2(src, dst)
    s, m = clone(proto_seg)
    m.update({"path": ph + "/materials/video/" + fname, "material_name": fname, "type": kind, "width": 1080, "height": 1920,
              "duration": q(10800) if kind == "photo" else dur, "has_audio": False, "local_material_id": ""})
    m.pop("stable", None)
    s["extra_material_refs"] = [r for r in s["extra_material_refs"] if did[r][0] not in ("effects", "hsl", "transitions", "material_animations")]
    s["target_timerange"] = {"start": a, "duration": dur}; s["source_timerange"] = {"start": 0, "duration": dur}
    s["clip"]["transform"] = {"x": 0.0, "y": y}; s["clip"]["scale"] = {"x": scale, "y": scale}; s["common_keyframes"] = []; s["volume"] = 0.0
    tr = copy.deepcopy(vts[1] if len(vts) > 1 else vts[0]); tr["id"] = nid(); tr["segments"] = [s]; tr["flag"] = 2
    d["tracks"].insert(d["tracks"].index(texts[0]), tr); return s
_, s330 = find("PARTYBOX 330")
overlay("partybox330_cutout.png", "photo", st_(s330), s330["target_timerange"]["duration"], 0.42, 0.55)
overlay("confetti_burst.mov", "video", a, q(2.4), 0.0, 1.0)
log.append("PartyBox 330 cut-out image top during the 330 line; confetti burst on 15%")

# ---- 4. sounds: Ka-ching on 15%, 2nd BGM layered ----
auds = [t for t in d["tracks"] if t["type"] == "audio"]
music_t = max(auds, key=lambda t: max(x["target_timerange"]["duration"] for x in t["segments"]))
def pool(name):
    for p in glob.glob(ROOT + r"\*\draft_content.json"):
        try: P = json.load(open(p, encoding="utf-8"))
        except Exception: continue
        pidx = index(P["materials"])
        for t in P["tracks"]:
            if t["type"] != "audio": continue
            for x in t["segments"]:
                m = pidx[x["material_id"]][1]
                pa = m.get("path", ""); loc = os.path.join(os.path.dirname(p), pa.split("_##/", 1)[1]) if "_##/" in pa else pa
                if m.get("name", "").startswith(name) and os.path.exists(loc):
                    if "_##/" in pa and "--dry" not in sys.argv:   # project-local file -> copy into this project
                        dst = os.path.join(D, pa.split("_##/", 1)[1]); os.makedirs(os.path.dirname(dst), exist_ok=True)
                        if not os.path.exists(dst): shutil.copy2(loc, dst)
                    return x, pidx
    raise SystemExit("no pool sound " + name)
kx, kidx = pool("Ka-ching"); s, _ = clone(kx, kidx); dd = min(q(2.0), did[s["material_id"]][1]["duration"])
s["target_timerange"] = {"start": a + q(0.1), "duration": dd}; s["source_timerange"] = {"start": 0, "duration": dd}; s["volume"] = 0.19
for t in auds:
    if t is not music_t and all(end_(x) <= st_(s) or st_(x) >= end_(s) for x in t["segments"]) and not any("บรรยาย" in did[x["material_id"]][1].get("name", "") for x in t["segments"]):
        t["segments"].append(s); t["segments"].sort(key=st_); break
else:
    nt = copy.deepcopy(music_t); nt["id"] = nid(); nt["segments"] = [s]; d["tracks"].insert(d["tracks"].index(music_t), nt)
bx, bidx = pool("Cute Playful Game Party"); b2, _ = clone(bx, bidx)
b2["extra_material_refs"] = [r for r in b2["extra_material_refs"] if did[r][0] != "audio_fades"]
fade = {"id": nid(), "type": "audio_fade", "fade_in_duration": 0, "fade_out_duration": q(1.5), "fade_type": 0}; M.setdefault("audio_fades", []).append(fade); b2["extra_material_refs"].append(fade["id"])
b2["target_timerange"] = {"start": 0, "duration": d["duration"]}; b2["source_timerange"] = {"start": 0, "duration": d["duration"]}; b2["volume"] = 0.18
assert did[b2["material_id"]][1]["duration"] >= d["duration"]
mt2 = copy.deepcopy(music_t); mt2["id"] = nid(); mt2["segments"] = [b2]; d["tracks"].append(mt2)
log.append("Ka-ching 0.19 on 15%; 2nd BGM 'Cute Playful Game Party' 0.18 layered under the Christmas song 0.09")

for l in log: print(l)
if "--dry" in sys.argv: print("dry ok"); sys.exit(0)
shutil.copy2(fp, os.path.join(D, "draft_content.before_r3_" + time.strftime("%H%M%S") + ".json"))
out = json.dumps(d, ensure_ascii=False)
for p in (D, os.path.join(D, "Timelines", d["id"])):
    for fn in ("draft_content.json", "draft_content.json.bak", "template-2.tmp"):
        if fn == "draft_content.json" or os.path.exists(os.path.join(p, fn)): open(os.path.join(p, fn), "w", encoding="utf-8").write(out)
print("written", NAME)
