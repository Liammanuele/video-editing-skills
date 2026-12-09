# DJI montage: copy "DJI 1" -> NAME, cut source clips to the beat, mute, rotate landscape, logo end + transition, BGM fade.
import json, os, copy, uuid, shutil, time, sys, subprocess
ROOT = os.path.expandvars(r"%LOCALAPPDATA%\CapCut\User Data\Projects\com.lveditor.draft")
SRC, NAME = "DJI 1", "DJI 1_cut"
SRCDIR = "D:/Genplus/Brands/DJI/drive-download-20261123T073656Z-1-001"
SCR = os.path.dirname(os.path.abspath(__file__))
US = 1_000_000; FR = US / 30
def q(s): return int(round(round(s * 30) * FR))
def nid(): return str(uuid.uuid4()).upper()
NAMES = json.load(open(os.path.join(SCR, "names.json"), encoding="utf-8"))
B = 1.92  # 4 beats of the BGM (125 bpm)
# (clip, source start s, length s)
SHOTS = [("c22", 3.2, B), ("c17", 0.3, B), ("c19", 7.6, B), ("c26", 0.3, B), ("c23", 2.8, B),
         ("c21", 17.3, B), ("c16", 5.4, 1.44), ("c15", 9.4, B), ("c19", 12.0, B), ("c20", 0.8, B),
         ("c25", 136.0, B), ("c17", 12.2, B), ("c20", 7.3, B), ("c26", 17.8, B), ("c19", 15.5, B),
         ("c21", 30.0, B), ("c22", 8.5, B)]
TRANS = ("09haier_TikTok", "Cinematic Flare")
BGM_SRC = ("0521", "7426806239752374289"); BGM_START = 0.8; BGM_VOL = 1.0; FADE_OUT = 2.0

S, D = os.path.join(ROOT, SRC), os.path.join(ROOT, NAME)
if os.path.exists(D):
    if "--replace" not in sys.argv: sys.exit(NAME + " exists - stop")
    bk = os.path.join(os.environ.get("TEMP", "."), NAME + "_old_" + time.strftime("%H%M%S")); shutil.move(D, bk)
    rp0 = os.path.join(ROOT, "root_meta_info.json"); r0 = json.load(open(rp0, encoding="utf-8"))
    r0["all_draft_store"] = [x for x in r0["all_draft_store"] if x["draft_name"] != NAME]
    json.dump(r0, open(rp0, "w", encoding="utf-8"), ensure_ascii=False)
shutil.copytree(S, D)

def load(n): return json.load(open(os.path.join(ROOT, n, "draft_content.json"), encoding="utf-8"))
d = load(SRC); M = d["materials"]
H = load("05haier_TikTok"); HM = H["materials"]
def index(mats):
    return {x["id"]: (k, x) for k, v in mats.items() if isinstance(v, list) for x in v if isinstance(x, dict) and "id" in x}
hid = index(HM)
def clone_from(idx, mid):
    k, x = idx[mid]; y = copy.deepcopy(x); y["id"] = nid(); M.setdefault(k, []).append(y); return k, y

# template host video segment (plain, on track 0)
vt = next(t for t in H["tracks"] if t["type"] == "video")
tseg = next(s for s in vt["segments"] if hid[s["material_id"]][1].get("type") == "video")
meta = json.load(open(os.path.join(S, "draft_meta_info.json"), encoding="utf-8"))
metaid = {v["file_Path"]: v["id"] for g in meta["draft_materials"] for v in g["value"] if v.get("file_Path")}

def probe(p):
    r = json.loads(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                                   "stream=width,height:format=duration", "-of", "json", p], capture_output=True, text=True, encoding="utf-8").stdout)
    return r["streams"][0]["width"], r["streams"][0]["height"], float(r["format"]["duration"])
vmat = {}
main = d["tracks"][0]; logo = main["segments"][0]
segs, t = [], 0
for c, ss, ln in SHOTS:
    fn = NAMES[[k for k in NAMES if k.startswith(c)][0]]; p = SRCDIR + "/" + fn
    if c not in vmat:
        w, h, dur = probe(p)
        _, m = clone_from(hid, tseg["material_id"])
        m.update({"path": p, "material_name": fn, "width": w, "height": h, "duration": int(dur * US),
                  "local_material_id": metaid.get(p, ""), "crop": copy.deepcopy(m.get("crop")),
                  "has_audio": True})
        for k in ("stable", "video_algorithm", "matting"):
            if k in m and isinstance(m[k], dict) and k == "stable": m[k] = {"stable_level": 0, "matrix_path": "", "time_range": {"start": 0, "duration": 0}}
        vmat[c] = (m, w, h)
    m, w, h = vmat[c]
    s = copy.deepcopy(tseg); s["id"] = nid(); s["material_id"] = m["id"]
    s["extra_material_refs"] = [clone_from(hid, r)[1]["id"] for r in tseg["extra_material_refs"]
                                if r in hid and hid[r][0] in ("speeds", "canvases", "placeholder_infos", "sound_channel_mappings", "material_colors", "vocal_separations")]
    s["common_keyframes"] = []; s["keyframe_refs"] = []
    s["target_timerange"] = {"start": q(t), "duration": q(t + ln) - q(t)}
    s["source_timerange"] = {"start": int(ss * US), "duration": q(t + ln) - q(t)}
    s["speed"] = 1.0; s["volume"] = 0.0; s["last_nonzero_volume"] = 1.0
    land = w > h
    s["clip"] = {"scale": {"x": 1.0, "y": 1.0}, "rotation": 0.0, "rotation3d": [], "transform": {"x": 0.0, "y": 0.0},
                 "flip": {"vertical": False, "horizontal": False}, "alpha": 1.0}
    if land:  # rotate 90 so it stands up; scale = only what the rotation needs to fill the 9:16 frame (no crop)
        s["clip"]["rotation"] = 90.0; sc = w / h; s["clip"]["scale"] = {"x": sc, "y": sc}
    segs.append(s); t += ln
# transition from the last shot into the logo card
T2 = load(TRANS[0]); tr = next(x for x in T2["materials"]["transitions"] if x["name"] == TRANS[1])
tr = copy.deepcopy(tr); tr["id"] = nid(); M.setdefault("transitions", []).append(tr)
segs[-1]["extra_material_refs"].append(tr["id"])
logo["target_timerange"] = {"start": q(t), "duration": logo["target_timerange"]["duration"]}
END = q(t) + logo["target_timerange"]["duration"]
main["segments"] = segs + [logo]

# BGM: template segment (with fade) from 05haier_TikTok, audio swapped to the CapCut library lo-fi track
at = next(tk for tk in H["tracks"] if tk["type"] == "audio" and any(hid[s["material_id"]][1].get("type") == "music" for s in tk["segments"]))
aseg = next(s for s in at["segments"] if hid[s["material_id"]][1].get("type") == "music")
O = load(BGM_SRC[0]); amat = copy.deepcopy(next(x for x in O["materials"]["audios"] if x.get("music_id") == BGM_SRC[1]))
amat["id"] = nid(); M.setdefault("audios", []).append(amat)
a = copy.deepcopy(aseg); a["id"] = nid(); a["material_id"] = amat["id"]; refs = []
for r in aseg["extra_material_refs"]:
    if r not in hid: continue
    k, y = clone_from(hid, r)
    if k == "audio_fades": y["fade_in_duration"] = 0; y["fade_out_duration"] = int(FADE_OUT * US)
    if k == "beats": continue
    refs.append(y["id"])
if not any(index(M)[r][0] == "audio_fades" for r in refs): print("WARN no fade material in template")
a["extra_material_refs"] = refs
a["target_timerange"] = {"start": 0, "duration": END}; a["source_timerange"] = {"start": int(BGM_START * US), "duration": END}
a["volume"] = BGM_VOL; a["common_keyframes"] = []; a["keyframe_refs"] = []
atk = copy.deepcopy(at); atk["id"] = nid(); atk["segments"] = [a]
d["tracks"].append(atk)
d["duration"] = END

# validate
ids = index(M)
for tk in d["tracks"]:
    prev = -1
    for s in tk["segments"]:
        assert s["material_id"] in ids, s["material_id"]
        for r in s["extra_material_refs"]: assert r in ids, r
        st = s["target_timerange"]["start"]; assert st >= prev; prev = st + s["target_timerange"]["duration"]
out = json.dumps(d, ensure_ascii=False)
tl = json.load(open(os.path.join(D, "Timelines", "project.json"), encoding="utf-8"))["main_timeline_id"]
assert d["id"] == tl
for p in (D, os.path.join(D, "Timelines", tl)):
    for fn in ("draft_content.json", "draft_content.json.bak", "template-2.tmp"):
        if fn == "draft_content.json" or os.path.exists(os.path.join(p, fn)):
            open(os.path.join(p, fn), "w", encoding="utf-8").write(out)
new_draft = nid(); dp = D.replace("\\", "/")
mi = json.load(open(os.path.join(D, "draft_meta_info.json"), encoding="utf-8"))
mi.update({"draft_id": new_draft, "draft_name": NAME, "draft_fold_path": dp, "tm_duration": END})
for k in list(mi):
    if k.startswith("tm_draft_cloud") or k == "cloud_package_completed_time": mi[k] = "" if isinstance(mi[k], str) else 0
json.dump(mi, open(os.path.join(D, "draft_meta_info.json"), "w", encoding="utf-8"), ensure_ascii=False)
rp = os.path.join(ROOT, "root_meta_info.json"); shutil.copy2(rp, rp + ".before_" + NAME.replace(" ", "_"))
r = json.load(open(rp, encoding="utf-8"))
e = copy.deepcopy(next(x for x in r["all_draft_store"] if x["draft_name"] == SRC))
e.update({"draft_id": new_draft, "draft_name": NAME, "draft_fold_path": dp, "draft_cover": dp + "\\draft_cover.jpg",
          "draft_json_file": dp + "\\draft_content.json", "tm_duration": END, "tm_draft_modified": int(time.time() * 1e6)})
for k in list(e):
    if k.startswith("tm_draft_cloud"): e[k] = "" if isinstance(e[k], str) else 0
r["all_draft_store"].insert(0, e)
json.dump(r, open(rp, "w", encoding="utf-8"), ensure_ascii=False)
print("built", NAME, "len %.2f s" % (END / US), "shots", len(segs))
