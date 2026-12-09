# Restyle an existing (user-touched) TikTok draft IN PLACE: caption in/out animations, caption + transition SFX,
# B-roll transitions, stabilize shaky B-roll. Keeps every cut/time the user set.
#   python restyle.py <cfg_restyle.py>       (CapCut must be closed)
# cfg: NAME, ANIMS=[(in, out|None, sfx|None, vol)], one per caption in time order (sfx None = no sound),
#      TRANS={broll_num: (transition name, dur s, sfx, vol)}, TITLE_SFX, HOOK_SFX=(name, vol), STAB=[broll nums], STAB_LEVEL
import json, os, re, sys, copy, uuid, shutil, time
ROOT = os.path.expandvars(r"%LOCALAPPDATA%\CapCut\User Data\Projects\com.lveditor.draft")
US = 1_000_000; FR = US / 30
def q(s): return int(round(round(s * 30) * FR))
def nid(): return str(uuid.uuid4()).upper()
exec(open(sys.argv[1], encoding="utf-8").read())
D = os.path.join(ROOT, NAME); fp = os.path.join(D, "draft_content.json")
d = json.load(open(fp, encoding="utf-8")); M = d["materials"]
def index(mats):
    out = {}
    for k, v in mats.items():
        if isinstance(v, list):
            for x in v:
                if isinstance(x, dict) and "id" in x: out[x["id"]] = (k, x)
    return out
did = index(M)
ph_new = next(x["path"] for x in M["videos"] if "draftpath_placeholder" in x["path"]).split("_##")[0]
PH = re.compile(r"##_draftpath_placeholder_[0-9A-Fa-f-]+_##")
# ---- pools from every project: animations / transitions with their cache file present, audio by name ----
A, TR, pool = {}, {}, {}
for pj in [NAME] + sorted(os.listdir(ROOT)):
    p = os.path.join(ROOT, pj, "draft_content.json")
    if not os.path.isfile(p): continue
    try: P = json.load(open(p, encoding="utf-8"))
    except Exception: continue
    for x in P["materials"].get("material_animations", []):
        for a in x["animations"]:
            if a.get("material_type") == "sticker" and os.path.exists(a.get("path", "")): A.setdefault((a["name"], a["type"]), a)
    for x in P["materials"].get("transitions", []):
        if os.path.exists(x.get("path", "")): TR.setdefault(x["name"], x)
    pidx = index(P["materials"])
    for t in P["tracks"]:
        if t["type"] != "audio": continue
        for s in t["segments"]:
            x = pidx[s["material_id"]][1]; pa = x.get("path", "")
            local = os.path.join(ROOT, pj, PH.sub("", pa).lstrip("/\\")) if PH.search(pa) else pa
            if x.get("name") and x["name"] not in pool and os.path.exists(local): pool[x["name"]] = (pidx, s, local)
def clone_pool(name_start):
    k = next(k for k in pool if k.startswith(name_start)); pidx, s, local = pool[k]
    def cm(mid):
        kk, x = pidx[mid]; y = copy.deepcopy(x); y["id"] = nid()
        if isinstance(y.get("path"), str) and PH.search(y["path"]):
            y["path"] = PH.sub(ph_new + "_##", y["path"])
            dst = os.path.join(D, "materials", "audio", os.path.basename(local))
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            if not os.path.exists(dst): shutil.copy2(local, dst)
        M.setdefault(kk, []).append(y); return y
    n = copy.deepcopy(s); n["id"] = nid(); n["material_id"] = cm(s["material_id"])["id"]
    n["extra_material_refs"] = [cm(r)["id"] for r in s["extra_material_refs"] if r in pidx and pidx[r][0] != "audio_fades"]
    return n, pidx[s["material_id"]][1].get("duration", 2 * US)
seg_end = lambda s: s["target_timerange"]["start"] + s["target_timerange"]["duration"]
# ---- 1. caption animations ----
tt = next(t for t in d["tracks"] if t["type"] == "text"); caps = sorted(tt["segments"], key=lambda s: s["target_timerange"]["start"])
assert len(caps) == len(ANIMS), (len(caps), len(ANIMS))
cap_ev = []
for s, (ain, aout, snd, vol) in zip(caps, ANIMS):
    s["extra_material_refs"] = [r for r in s["extra_material_refs"] if did.get(r, ("",))[0] != "material_animations"]
    dur = s["target_timerange"]["duration"]; anims = []
    for nm, ty in ((ain, "in"), (aout, "out")):
        if not nm: continue
        a = copy.deepcopy(A[(nm, ty)]); a["start"] = 0
        a["duration"] = int(min(a["duration"], 0.5 * US, dur * (0.4 if ty == "in" else 0.3)) // FR * FR); anims.append(a)
    m = {"id": nid(), "type": "sticker_animation", "animations": anims, "multi_language_current": "none"}
    M["material_animations"].append(m); s["extra_material_refs"].append(m["id"])
    txt = json.loads(did[s["material_id"]][1]["content"])["text"]
    if snd or "สั่งซื้อ" in txt or "ตะกร้า" in txt: cap_ev.append((s["target_timerange"]["start"], snd, vol, txt))
# ---- 2. transitions + stabilize on the B-roll track ----
vid = {x["id"]: x for x in M["videos"]}
over = d["tracks"][1]; ob = sorted(over["segments"], key=lambda s: s["target_timerange"]["start"])
num = lambda s: os.path.basename(vid[s["material_id"]]["path"])[20:23]
trans_ev = []
for i, s in enumerate(ob):
    s["extra_material_refs"] = [r for r in s["extra_material_refs"] if did.get(r, ("",))[0] != "transitions"]
    n = num(s)
    if n in STAB: vid[s["material_id"]]["stable"] = {"stable_level": STAB_LEVEL, "matrix_path": "", "time_range": {"start": 0, "duration": 0}}
    if n in TRANS:
        nx = ob[i + 1] if i + 1 < len(ob) else None
        if not nx or nx["target_timerange"]["start"] != seg_end(s): print("!! no touching clip after", n); continue
        name, tdur, snd, vol = TRANS[n]; t = copy.deepcopy(TR[name]); t["id"] = nid()
        t["duration"] = int(min(q(tdur), 0.5 * min(s["target_timerange"]["duration"], nx["target_timerange"]["duration"])) // FR * FR)
        M.setdefault("transitions", []).append(t); s["extra_material_refs"].append(t["id"])
        trans_ev.append((seg_end(s) - t["duration"] // 2 - q(0.15), snd, vol))
# ---- 3. SFX: keep the music track, rebuild every short sound ----
END = d["duration"]
auds = [t for t in d["tracks"] if t["type"] == "audio"]
music_t = max(auds, key=lambda t: max(x["target_timerange"]["duration"] for x in t["segments"]))
title_seg = next(t["segments"][0] for t in d["tracks"] if t["type"] == "video" and t["segments"]
                 and any(did.get(r, ("",))[0] == "drafts" for r in t["segments"][0]["extra_material_refs"]))
ev = [(0, HOOK_SFX[0], 6.0, HOOK_SFX[1], True), (max(0, title_seg["target_timerange"]["start"] - q(0.2)), TITLE_SFX[0], 2.3, TITLE_SFX[1], True)]
for st, snd, vol, txt in cap_ev:
    if "สั่งซื้อ" in txt or "ตะกร้า" in txt: ev.append((st, "Ka-ching", 2.1, 0.23, True))
    else: ev.append((st, snd, 0.77 if snd.startswith("typewriter") else 1.6, vol, False))
for st, snd, vol in trans_ev: ev.append((max(0, st), snd, 1.2, vol, False))
ev.sort(key=lambda e: e[0]); kept, last, last_by = [], -1e18, {}
for e in ev:
    if not e[4] and (e[0] - last < 1.8 * US or e[0] - last_by.get(e[1], -1e18) < 6 * US): print("  drop", round(e[0] / US, 2), e[1]); continue
    kept.append(e); last = e[0]; last_by[e[1]] = e[0]
atr = []
for e in kept:
    s, mdur = clone_pool(e[1]); dd = int(min(e[2] * US, mdur, END - e[0]) // FR * FR)
    s["target_timerange"] = {"start": int(e[0] // FR * FR), "duration": dd}; s["source_timerange"] = {"start": 0, "duration": dd}; s["volume"] = e[3]
    for t in atr:
        if all(s["target_timerange"]["start"] >= seg_end(x) for x in t["segments"]): t["segments"].append(s); break
    else:
        nt = copy.deepcopy(music_t); nt["id"] = nid(); nt["segments"] = [s]; atr.append(nt)
d["tracks"] = [t for t in d["tracks"] if t["type"] != "audio"] + atr + [music_t]
# ---- write (backup first) ----
if "--dry" in sys.argv: print("dry ok"); sys.exit(0)
shutil.copy2(fp, os.path.join(D, "draft_content.before_restyle_" + time.strftime("%H%M%S") + ".json"))
out = json.dumps(d, ensure_ascii=False)
for p in (D, os.path.join(D, "Timelines", d["id"])):
    for fn in ("draft_content.json", "draft_content.json.bak", "template-2.tmp"):
        if fn == "draft_content.json" or os.path.exists(os.path.join(p, fn)): open(os.path.join(p, fn), "w", encoding="utf-8").write(out)
print("restyled", NAME, "sfx:")
for e in kept: print("  %6.2f %-40s v%.2f" % (e[0] / US, e[1], e[3]))
