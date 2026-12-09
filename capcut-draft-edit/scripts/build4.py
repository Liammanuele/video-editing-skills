# v4 on the user's edited 05haier_TikTok: stroke UI 39, no shadow, SFX matched to in-animation, transitions.
import json, os, copy, uuid, glob, shutil, wave, contextlib

ROOT = os.path.expandvars(r"%LOCALAPPDATA%\CapCut\User Data\Projects\com.lveditor.draft")
P = os.path.join(ROOT, "05haier_TikTok")
LIB = r"D:\Tools\sound\sound effect 2026-20260630T064845Z-3-001\sound effect 2026"
SFX = {  # in-animation -> (file, max seconds, volume)
    "From Dream": (LIB + r"\Shine Sound fx\Shine 2.wav", 1.2, 0.30),
    "Typewriter": (LIB + r"\typewriter Sound Fx\typewriter.wav", 0.9, 0.35),
    "Buffer Text": (r"D:\Tools\sound\เสียงเพิ่มเติม\FreeSFX\GameSFX\Blops\Retro Blop 18.wav", 0.6, 0.25),
    "Ghost Water": (LIB + r"\Whoosh Sound Fx\Whoosh 03.wav", 1.0, 0.30),
}
STROKE = 39 / 500.0
US = 1_000_000; FR = US / 30
def nid(): return str(uuid.uuid4()).upper()
def wav_len(p):
    with contextlib.closing(wave.open(p)) as w: return w.getnframes() / w.getframerate()

d = json.load(open(P + "/draft_content.json", encoding="utf-8"))
t5 = json.load(open(ROOT + "/05HaierNov26/draft_content.json", encoding="utf-8"))
M = d["materials"]
ids = {}
for k, v in M.items():
    if isinstance(v, list):
        for x in v:
            if isinstance(x, dict) and "id" in x: ids[x["id"]] = (k, x)

# ---- 1. stroke UI 39, no shadow ----
ttrack = next(t for t in d["tracks"] if t["type"] == "text")
caps = []
for s in ttrack["segments"]:
    m = ids[s["material_id"]][1]; c = json.loads(m["content"])
    for st in c["styles"]:
        for k in st.get("strokes", []): k["width"] = STROKE
        st.pop("shadows", None)
    m["border_width"] = STROKE; m["has_shadow"] = False
    m["content"] = json.dumps(c, ensure_ascii=False)
    anim = next((a["name"] for r in s["extra_material_refs"] if ids.get(r, ("",))[0] == "material_animations"
                 for a in ids[r][1]["animations"] if a["type"] == "in"), None)
    caps.append((s["target_timerange"]["start"], anim, json.loads(m["content"])["text"][:16]))

# ---- 2. transitions between back-to-back B-roll clips (overlay track) ----
tr_tpl = {t["name"]: t for t in t5["materials"]["transitions"]}
names = ["Glare II", "Chromatic Exposure"]
M.setdefault("transitions", [])
over = d["tracks"][1]; trans_times = []; n = 0
for a, b in zip(over["segments"], over["segments"][1:]):
    a_end = a["target_timerange"]["start"] + a["target_timerange"]["duration"]
    if abs(b["target_timerange"]["start"] - a_end) > FR: continue
    a["extra_material_refs"] = [r for r in a["extra_material_refs"] if ids.get(r, ("",))[0] != "transitions"]
    t = copy.deepcopy(tr_tpl[names[n % 2]]); t["id"] = nid(); t["duration"] = 500000
    M["transitions"].append(t); a["extra_material_refs"].append(t["id"])
    trans_times.append((a_end, t["name"])); n += 1

# ---- 3. SFX: one per caption, matched to its in-animation; Swipe on each transition ----
tpl_local = next(x for x in M["audios"] if x["name"] == "Keyboard 1.mp3")
tpl_swipe = next(x for x in M["audios"] if x["name"].startswith("Swipe"))
aud_tracks = [t for t in d["tracks"] if t["type"] == "audio"]
seg_tpl = copy.deepcopy(next(s for t in aud_tracks for s in t["segments"]
                             if s["material_id"] == tpl_local["id"]))
swipe_seg = copy.deepcopy(next(s for t in aud_tracks for s in t["segments"]
                               if s["material_id"] == tpl_swipe["id"]))
old_ids = {s["material_id"] for t in aud_tracks for s in t["segments"]}
M["audios"] = [x for x in M["audios"] if x["id"] not in old_ids or x in (tpl_local, tpl_swipe)]
adir = P + "/materials/audio"; os.makedirs(adir, exist_ok=True)
place = tpl_local["path"].rsplit("/", 1)[0]

def add(track, seg_template, mat, start, dur_us, vol):
    s = copy.deepcopy(seg_template); s["id"] = nid(); s["material_id"] = mat["id"]
    refs = []
    for r in s["extra_material_refs"]:
        k, x = ids.get(r, (None, None))
        if x is None: continue
        y = copy.deepcopy(x); y["id"] = nid(); M[k].append(y); refs.append(y["id"])
    s["extra_material_refs"] = refs
    s["target_timerange"] = {"start": start, "duration": dur_us}
    s["source_timerange"] = {"start": 0, "duration": dur_us}
    s["volume"] = vol
    track["segments"].append(s)

tA = copy.deepcopy(aud_tracks[0]); tA["id"] = nid(); tA["segments"] = []
tB = copy.deepcopy(aud_tracks[0]); tB["id"] = nid(); tB["segments"] = []
mats = {}
for name, (src, mx, vol) in SFX.items():
    dst = os.path.join(adir, os.path.basename(src)); shutil.copy2(src, dst)
    m = copy.deepcopy(tpl_local); m["id"] = nid(); m["name"] = os.path.basename(src)
    m["path"] = place + "/" + os.path.basename(src)
    m["duration"] = int(wav_len(src) * US); M["audios"].append(m)
    mats[name] = (m, mx, vol)
END = d["duration"]
for start, anim, txt in caps:
    m, mx, vol = mats.get(anim, mats["From Dream"])
    dur = int(min(m["duration"], mx * US, END - start) // FR * FR)
    add(tA, seg_tpl, m, start, dur, vol)
for t_end, _ in trans_times:
    st = max(0, int(t_end - 0.3 * US))
    dur = int(min(tpl_swipe["duration"], 1.2 * US, END - st) // FR * FR)
    add(tB, swipe_seg, tpl_swipe, st, dur, 0.35)
for t in (tA, tB): t["segments"].sort(key=lambda s: s["target_timerange"]["start"])
# drop the unused Keyboard template material if no segment uses it
used = {s["material_id"] for t in (tA, tB) for s in t["segments"]}
M["audios"] = [x for x in M["audios"] if x["id"] in used]
d["tracks"] = [t for t in d["tracks"] if t["type"] != "audio"] + [tA, tB]

out = json.dumps(d, ensure_ascii=False)
files = [P + "/draft_content.json", P + "/draft_content.json.bak", P + "/template-2.tmp"] + \
    [x for x in glob.glob(P + "/Timelines/F9313028-C15B-479A-9A32-21C1753D885A/*")
     if os.path.basename(x) in ("draft_content.json", "draft_content.json.bak", "template-2.tmp")]
for x in files: open(x, "w", encoding="utf-8").write(out)
for c in caps: print(round(c[0] / US, 2), c[1], "->", os.path.basename(SFX.get(c[1], SFX["From Dream"])[0]), c[2])
print("transitions", [(round(t / US, 2), n) for t, n in trans_times])
print([(t["type"], len(t["segments"])) for t in d["tracks"]])
