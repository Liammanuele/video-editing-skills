# v5 on the user's latest 05haier_TikTok: smooth keyframe zoom 100->125 per host shot,
# fewer SFX (no repeats / not too dense), Ka-ching on order/basket lines. Keeps the user's own keyframes.
import json, os, copy, uuid, glob, sys

ROOT = os.environ.get("CAPCUT_ROOT") or os.path.expandvars(r"%LOCALAPPDATA%\CapCut\User Data\Projects\com.lveditor.draft")
P = os.path.join(ROOT, sys.argv[1] if len(sys.argv) > 1 else "05haier_TikTok")
KACHING_SRC = os.path.join(ROOT, "01HaierNov26_TikTok")   # has the user's favourite Ka-ching
Z0, Z1 = 1.0, 1.25
MIN_GAP = 2.0          # s between two SFX
SAME_GAP = 6.0         # s before the same sound may repeat
ORDER_WORDS = ("สั่งซื้อ", "ตะกร้า", "สั่งเลย", "กดสั่ง")
US = 1_000_000; FR = US / 30
def nid(): return str(uuid.uuid4()).upper()
def fl(x): return int(x // FR * FR)

d = json.load(open(P + "/draft_content.json", encoding="utf-8"))
M = d["materials"]
def index(mats):
    out = {}
    for k, v in mats.items():
        if isinstance(v, list):
            for x in v:
                if isinstance(x, dict) and "id" in x: out[x["id"]] = (k, x)
    return out
ids = index(M)

# ---- 1. smooth punch-in: ScaleX keyframes 100% -> 125% over each host shot ----
MAX_KF_SCENES = 2      # user: smooth keyframe zoom on only 1-2 scenes per clip
kf_added = 0
host = d["tracks"][0]["segments"]
has_kf = [s for s in host if any(k["property_type"].startswith("KFTypeScale") for k in s.get("common_keyframes", []))]
# B-roll covers the host there -> not visible; pick the longest visible host shots
cover = [(x["target_timerange"]["start"], x["target_timerange"]["start"] + x["target_timerange"]["duration"])
         for x in d["tracks"][1]["segments"]]
def visible(s):
    a = s["target_timerange"]["start"]; b = a + s["target_timerange"]["duration"]
    return b - a - sum(max(0, min(b, y) - max(a, x)) for x, y in cover)
cands = sorted([s for s in host if s not in has_kf], key=visible, reverse=True)
todo = cands[:max(0, MAX_KF_SCENES - len(has_kf))]
for s in todo:
    dur = s["target_timerange"]["duration"]
    end = max(FR, fl(dur - FR))
    def kf(t, v): return {"id": nid(), "curveType": "Line", "time_offset": int(round(t)),
                          "left_control": {"x": 0.0, "y": 0.0}, "right_control": {"x": 0.0, "y": 0.0},
                          "values": [v], "string_value": "", "graphID": ""}
    s.setdefault("common_keyframes", []).append({"id": nid(), "material_id": "", "property_type": "KFTypeScaleX",
                                                  "keyframe_list": [kf(0, Z0), kf(end, Z1)]})
    s["clip"]["scale"] = {"x": Z0, "y": Z0}; s["clip"]["transform"] = {"x": 0.0, "y": 0.0}
    kf_added += 1

# ---- 2. Ka-ching on order/basket captions ----
texts = {}
for t in d["tracks"]:
    if t["type"] == "text":
        for s in t["segments"]:
            texts[s["target_timerange"]["start"]] = json.loads(ids[s["material_id"]][1]["content"])["text"]
order_starts = [st for st, tx in texts.items() if any(w in tx for w in ORDER_WORDS)]
src = json.load(open(KACHING_SRC + "/draft_content.json", encoding="utf-8"))
sids = index(src["materials"])
ka_mat = next(x for x in src["materials"]["audios"] if x["name"].startswith("Ka-ching"))
ka_seg = next(s for t in src["tracks"] if t["type"] == "audio" for s in t["segments"] if s["material_id"] == ka_mat["id"])

aud = [t for t in d["tracks"] if t["type"] == "audio"]
events = []   # (start, track, seg, sound name)
for t in aud:
    for s in t["segments"]:
        events.append([s["target_timerange"]["start"], t, s, ids[s["material_id"]][1]["name"]])
for st in order_starts:   # replace whatever sound sits on the order caption
    for e in events:
        if abs(e[0] - st) < 0.3 * US: e[3] = "DROP"
    m = copy.deepcopy(ka_mat); m["id"] = nid(); M["audios"].append(m)
    s = copy.deepcopy(ka_seg); s["id"] = nid(); s["material_id"] = m["id"]; refs = []
    for r in ka_seg["extra_material_refs"]:
        k, x = sids.get(r, (None, None))
        if x is None: continue
        y = copy.deepcopy(x); y["id"] = nid(); M.setdefault(k, []).append(y); refs.append(y["id"])
    s["extra_material_refs"] = refs
    dur = min(ka_mat["duration"], d["duration"] - st)
    s["target_timerange"] = {"start": st, "duration": fl(dur)}
    s["source_timerange"] = {"start": 0, "duration": fl(dur)}
    s["volume"] = 0.25
    events.append([st, aud[0], s, "Ka-ching", True])

# ---- 3. thin out: min gap, no quick repeats (Ka-ching always kept) ----
events.sort(key=lambda e: e[0])
kept, last_t, last_by = [], -1e18, {}
for e in events:
    if e[3] == "DROP": continue
    mine = e[3] in ("Shine 2.wav", "typewriter.wav", "Retro Blop 18.wav", "Whoosh 03.wav") or e[3].startswith("Swipe")
    must = len(e) > 4 or not mine      # Ka-ching + sounds the user placed themselves are never dropped
    if not must and (e[0] - last_t < MIN_GAP * US or e[0] - last_by.get(e[3], -1e18) < SAME_GAP * US):
        continue
    kept.append(e); last_t = e[0]; last_by[e[3]] = e[0]
for t in aud: t["segments"] = []
for e in kept:   # put back, alternating tracks if they would overlap
    for t in aud:
        if all(e[0] >= x["target_timerange"]["start"] + x["target_timerange"]["duration"] or
               e[0] + e[2]["target_timerange"]["duration"] <= x["target_timerange"]["start"] for x in t["segments"]):
            t["segments"].append(e[2]); break
for t in aud: t["segments"].sort(key=lambda s: s["target_timerange"]["start"])

out = json.dumps(d, ensure_ascii=False)
files = [P + "/draft_content.json", P + "/draft_content.json.bak", P + "/template-2.tmp"] + \
    [x for x in glob.glob(P + "/Timelines/*/*")
     if os.path.basename(x) in ("draft_content.json", "draft_content.json.bak", "template-2.tmp")
     and os.path.basename(os.path.dirname(x)) == d["id"]]
for x in files: open(x, "w", encoding="utf-8").write(out)
print("keyframed shots", kf_added, "| SFX before", len(events) - len(order_starts), "after", len(kept))
for e in kept: print(f"  {e[0]/US:6.2f}s {e[3]}")
