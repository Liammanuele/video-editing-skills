# Round-2 fixes on the user's edited "4 dec_TikTok" (user 11-29):
#  1 dark shots -> Adjust brightness (clone of the user's own brightness material, value by measured luma)
#  2 captions readable: in-anim <= 0.3 s, out-anim 0.2 s (user's own: Slide Up 0.25 / Fade Out 0.21), stretch short ones into free time
#  3 every transition + every caption in-animation has a sound
#   python fix_jbl_r2.py [--dry]      (CapCut must be closed)
import json, os, sys, copy, uuid, shutil, time, subprocess, re
ROOT = os.path.expandvars(r"%LOCALAPPDATA%\CapCut\User Data\Projects\com.lveditor.draft")
NAME = "4 dec_TikTok"; D = os.path.join(ROOT, NAME); fp = os.path.join(D, "draft_content.json")
US = 1_000_000; FR = US / 30
def q(s): return int(round(round(s * 30) * FR))
def nid(): return str(uuid.uuid4()).upper()
SFXD = "D:/Tools/ใช้บ่อย/ใช้บ่อย/SFX pack vol.1/SFX pack vol.1/"
ANIM_SFX = {   # caption in-animation -> sound (file, max len, vol)
    "Typewriter": (SFXD + "Ui/dragon-studio-keyboard-typing-sound-effect-335503.mp3", 0.7, 0.35),
    "Inhale": (SFXD + "Small Whoosh/Short Whoosh3.wav", 0.4, 0.35),
    "Abrupt Glow In": (SFXD + "Ui/Bright Popup copy.mp3", 0.8, 0.30),
    "Slide Up": (SFXD + "Small Whoosh/Digital Small whoosh.wav", 0.8, 0.30),
    "Quirky Spelling": (SFXD + "Glitch/Glitch3.wav", 0.7, 0.30),
}
TRANS_SFX = {"Heat Leak": (SFXD + "Transition Whoosh/CameraWhoosh.wav", 0.9, 0.35), "Pixel Corrode": (SFXD + "Glitch/Glitch1.wav", 0.9, 0.30),
             "_": (SFXD + "Transition Whoosh/Whoosh.wav", 1.0, 0.30)}
IN_MAX, OUT_LEN = 0.3, 0.2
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
END = d["duration"]; log = []
lp = lambda p: os.path.join(D, p.split("_##/", 1)[1]) if "placeholder" in p else p

# ---- 0. Glow filter covers the whole (now longer) clip ----
for t in d["tracks"]:
    if t["type"] == "filter":
        for s in t["segments"]:
            if end_(s) < END and end_(s) > END - q(4): s["target_timerange"]["duration"] = END - st_(s); log.append("Glow filter -> full length")

# ---- 1. brightness on dark shots ----
tmpl_b = next(x for x in M["effects"] if x.get("type") == "brightness")
def luma(m, s):
    ys = []
    for f in (0.2, 0.5, 0.8):
        t = (s["source_timerange"]["start"] + s["source_timerange"]["duration"] * f) / US
        e = subprocess.run(["ffmpeg", "-v", "info", "-ss", f"{t:.2f}", "-i", lp(m["path"]), "-frames:v", "1", "-vf",
                            "scale=270:-2,signalstats,metadata=print:key=lavfi.signalstats.YAVG", "-f", "null", "-"], capture_output=True, text=True).stderr
        r = re.findall(r"YAVG=([\d.]+)", e); ys.append(float(r[0]) if r else 128)
    return sum(ys) / len(ys)
for ti, t in enumerate(d["tracks"]):
    if t["type"] != "video": continue
    for s in t["segments"]:
        k, m = did[s["material_id"]]
        if k != "videos" or not m.get("path") or m["path"].lower().endswith((".png", ".mov")) and "IOS_ALBUM" not in m["path"]: continue
        if any(did.get(r, ("",))[0] == "effects" and did[r][1].get("type") == "brightness" for r in s["extra_material_refs"]): continue
        y = luma(m, s)
        if y >= 90: continue
        v = round(min(0.45, max(0.25, 0.25 + (90 - y) / 100)), 2)
        b = copy.deepcopy(tmpl_b); b["id"] = nid(); b["value"] = v; M["effects"].append(b); s["extra_material_refs"].append(b["id"])
        log.append(f"brightness {v} on track {ti} {st_(s)/US:.2f} (Y {y:.0f})")

# ---- 2. caption timing ----
texts = [t for t in d["tracks"] if t["type"] == "text"]
cap_ev = []
for t in texts:
    segs = sorted(t["segments"], key=st_)
    for i, s in enumerate(segs):
        txt = json.loads(did[s["material_id"]][1]["content"])["text"]
        want = q(max(1.5, 0.085 * len(txt.replace("\n", ""))))
        room = (st_(segs[i + 1]) if i + 1 < len(segs) else END) - st_(s)
        if s["target_timerange"]["duration"] < want and room > s["target_timerange"]["duration"]:
            old = s["target_timerange"]["duration"]; s["target_timerange"]["duration"] = min(want, room)
            log.append(f"'{txt[:18]}' {old/US:.2f} -> {s['target_timerange']['duration']/US:.2f} s")
        # still short: start up to 0.4 s earlier into free time, then move to the 2nd text track and run on top of the
        # next caption when they sit apart on screen (|dy| > 0.5), e.g. two gifts shown together
        if s["target_timerange"]["duration"] < q(1.5):
            prev_end = end_(segs[i - 1]) if i else 0
            early = min(q(0.4), max(0, st_(s) - prev_end))
            if early:
                for at in d["tracks"]:   # its sound moves with it
                    if at["type"] == "audio":
                        for x in at["segments"]:
                            if abs(st_(x) - st_(s)) <= q(0.15) and x["target_timerange"]["duration"] < q(5) and "บรรยาย" not in did[x["material_id"]][1].get("name", ""):
                                if all(end_(y) <= st_(x) - early or st_(y) >= end_(x) - early for y in at["segments"] if y is not x):
                                    x["target_timerange"]["start"] -= early
                s["target_timerange"]["start"] -= early; s["target_timerange"]["duration"] += early; log.append(f"'{txt[:18]}' starts {early/US:.2f} s earlier (+ its sound)")
        if s["target_timerange"]["duration"] < q(1.5) and i + 1 < len(segs) and len(texts) > 1:
            nxt = segs[i + 1]; other = texts[1] if t is texts[0] else texts[0]
            if abs(nxt["clip"]["transform"]["y"] - s["clip"]["transform"]["y"]) > 0.5:
                new_end = min(end_(nxt), st_(s) + q(2.0))
                if all(end_(x) <= st_(s) or st_(x) >= new_end for x in other["segments"]):
                    t["segments"].remove(s); other["segments"].append(s); other["segments"].sort(key=st_)
                    s["target_timerange"]["duration"] = new_end - st_(s); log.append(f"'{txt[:18]}' -> 2nd text track, stays to {new_end/US:.2f}")
        dur = s["target_timerange"]["duration"]
        for r in s["extra_material_refs"]:
            if did.get(r, ("",))[0] != "material_animations": continue
            for a in did[r][1]["animations"]:
                if a["type"] == "in":
                    a["duration"] = int(min(a["duration"], q(IN_MAX), dur * 0.3) // FR * FR); cap_ev.append((st_(s), a["name"], txt))
                elif a["type"] == "out": a["duration"] = int(min(q(OUT_LEN), dur * 0.2) // FR * FR)
        log.append(f"   hold '{txt[:18]}' = {(dur - sum(a['duration'] for r in s['extra_material_refs'] if did.get(r,('',))[0]=='material_animations' for a in did[r][1]['animations']))/US:.2f} s")

# ---- 3. sounds on transitions + caption ins ----
auds = [t for t in d["tracks"] if t["type"] == "audio"]
starts = sorted(st_(x) for t in auds for x in t["segments"] if x["target_timerange"]["duration"] < q(10) and "บรรยาย" not in did[x["material_id"]][1].get("name", ""))
def has_near(t0, win): return any(abs(x - t0) <= q(win) for x in starts)
need = []
for t in d["tracks"]:
    if t["type"] != "video": continue
    for s in t["segments"]:
        for r in s["extra_material_refs"]:
            if did.get(r, ("",))[0] == "transitions":
                nm = did[r][1]["name"]; tt = end_(s) - did[r][1]["duration"] // 2
                if not has_near(tt, 0.4): need.append((tt - q(0.15), TRANS_SFX.get(nm, TRANS_SFX["_"]), "transition " + nm))
for t0, an, txt in sorted(set(cap_ev)):
    if not has_near(t0, 0.2) and an in ANIM_SFX: need.append((t0, ANIM_SFX[an], f"text '{txt[:16]}' ({an})"))
loc_seg = next(x for t in auds for x in t["segments"] if did[x["material_id"]][1].get("category_name") == "local" and "บรรยาย" not in did[x["material_id"]][1].get("name", ""))
def clone_seg(s):
    n = copy.deepcopy(s); n["id"] = nid()
    k, m = did[s["material_id"]]; m2 = copy.deepcopy(m); m2["id"] = nid(); M[k].append(m2); n["material_id"] = m2["id"]; did[m2["id"]] = (k, m2)
    refs = []
    for r in s["extra_material_refs"]:
        if r in did: kk, x = did[r]; y = copy.deepcopy(x); y["id"] = nid(); M[kk].append(y); refs.append(y["id"])
    n["extra_material_refs"] = refs; return n, m2
def dur_of(p): return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], capture_output=True, text=True).stdout)
for t0, (path, mx, vol), why in sorted(need):
    assert os.path.exists(path), path
    s, m = clone_seg(loc_seg); fd = int(dur_of(path) * US // FR * FR)
    m.update({"name": os.path.basename(path), "path": path, "duration": fd, "unique_id": "", "local_material_id": ""})
    dd = min(fd, q(mx), END - t0); t0 = max(0, int(t0 // FR * FR))
    s["target_timerange"] = {"start": t0, "duration": dd}; s["source_timerange"] = {"start": 0, "duration": dd}; s["volume"] = vol
    for t in auds:
        if all(end_(x) <= t0 or st_(x) >= t0 + dd for x in t["segments"]) and "บรรยาย" not in json.dumps([did[x["material_id"]][1].get("name") for x in t["segments"]], ensure_ascii=False):
            t["segments"].append(s); t["segments"].sort(key=st_); break
    else:
        nt = copy.deepcopy(auds[0]); nt["id"] = nid(); nt["segments"] = [s]; d["tracks"].insert(d["tracks"].index(auds[-1]), nt); auds.append(nt)
    log.append(f"sfx {t0/US:6.2f} {os.path.basename(path)} v{vol} <- {why}")

for l in log: print(l)
if "--dry" in sys.argv: print("dry ok"); sys.exit(0)
shutil.copy2(fp, os.path.join(D, "draft_content.before_r2_" + time.strftime("%H%M%S") + ".json"))
out = json.dumps(d, ensure_ascii=False)
for p in (D, os.path.join(D, "Timelines", d["id"])):
    for fn in ("draft_content.json", "draft_content.json.bak", "template-2.tmp"):
        if fn == "draft_content.json" or os.path.exists(os.path.join(p, fn)): open(os.path.join(p, fn), "w", encoding="utf-8").write(out)
print("written", NAME)
