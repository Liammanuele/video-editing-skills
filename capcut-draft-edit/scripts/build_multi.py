# One CapCut project per source clip: shuffle its clean scenes (no Chinese text), mute, rotate landscape,
# BGM (CapCut library) with fade-out, user's DJI logo compound at the end + transition.
# usage: python build_multi.py [--replace] [only cNN ...]
import json, os, copy, uuid, shutil, time, sys, subprocess, random
ROOT = os.path.expandvars(r"%LOCALAPPDATA%\CapCut\User Data\Projects\com.lveditor.draft")
SRC = "DJI 1"
SRCDIR = "D:/Genplus/Brands/DJI/drive-download-20261123T073656Z-1-001"
SCR = os.path.dirname(os.path.abspath(__file__))
US = 1_000_000; FR = US / 30
def q(s): return int(round(round(s * 30) * FR))
def nid(): return str(uuid.uuid4()).upper()
NAMES = json.load(open(os.path.join(SCR, "names.json"), encoding="utf-8"))
BGMS = json.load(open(os.path.join(SCR, "bgms.json"), encoding="utf-8"))
MAXLEN = 20.0; FADE_OUT = 2.0; TARGET_LUFS = -14.0
# clip: (project no, clean scene ranges, hook start, BGM name prefix, transition)
JOBS = {
 "c15": (1, [(0.1, 1.7), (1.9, 3.2), (3.4, 5.7), (5.9, 7.3), (7.5, 9.2), (9.45, 12.7), (12.95, 19.2)], 14.0, "For tutorials", ("05haier_TikTok", "Glare II")),
 "c16": (2, [(5.4, 6.95), (20.8, 22.0)], 20.8, "Bright, fun", ("1125", "Circle Spread"), 0.35),
 "c17": (3, [(0.1, 11.4), (11.6, 18.7), (18.9, 24.4), (24.6, 30.1)], 25.0, "Cool and upbeat", ("09haier_TikTok", "Cinematic Flare")),
 "c18": (4, [(1.65, 2.85), (5.4, 7.55), (13.85, 15.65)], 5.4, "Mid-tempo jazz", ("08haier_TikTok", "Debut Show"), 0.5),
 "c19": (5, [(0.05, 1.45), (1.55, 2.5), (2.6, 5.7), (5.8, 7.45), (7.6, 9.6), (9.75, 15.2), (15.35, 18.5), (18.65, 20.0), (20.1, 21.85), (22.0, 26.35)], 15.35, "Happy Groove", ("10haier_TikTok", "Bottom Ripple")),
 "c20": (6, [(0.05, 2.45), (2.55, 3.65), (3.75, 4.38), (5.42, 5.9), (5.98, 7.12), (7.22, 12.25), (12.35, 15.85), (15.95, 20.35)], 7.22, "Lo-fi game", ("09haier_TikTok", "Heat Leak")),
 "c21": (7, [(12.4, 16.25), (16.35, 39.1)], 30.0, "Bossa Nova", ("05haier_TikTok", "Chromatic Exposure")),
 "c22": (8, [(2.6, 12.05)], 3.2, "For kids and animals", ("1125", "Jello Star"), 0.6),
 "c23": (9, [(0.05, 6.0), (6.12, 7.62), (7.72, 12.88), (12.98, 15.28), (15.38, 17.6)], 6.12, "Bright, fun", ("08haier_TikTok", "Wind Lines")),
 "c24": (10, [(135.3, 148.5)], 140.0, "Cute Playful", ("1112", "Woosh"), 0.75),
 "c25": (11, [(97.0, 117.0), (136.0, 141.0), (144.5, 151.0), (158.5, 169.5), (255.0, 260.3), (264.0, 271.0), (327.0, 354.0)], 255.0, "Funny Clowns", ("18 dec", "Mid Split")),
 "c26": (12, [(0.2, 6.95), (7.05, 9.25), (9.35, 10.95), (11.05, 13.38), (14.82, 17.72), (17.82, 20.82), (20.92, 31.1)], 17.82, "Lo-fi game", ("6 โปร 11.11", "Hot Beam Scan")),
}
SHOT = 3.0   # timeline seconds per shot (user's July DJI cuts: calm 2-4 s shots); no beat matching
only = [a for a in sys.argv[1:] if a.startswith("c")]

def load(n): return json.load(open(os.path.join(ROOT, n, "draft_content.json"), encoding="utf-8"))
def index(mats):
    return {x["id"]: (k, x) for k, v in mats.items() if isinstance(v, list) for x in v if isinstance(x, dict) and "id" in x}
H = load("05haier_TikTok"); HM = H["materials"]; hid = index(HM)
vt = next(t for t in H["tracks"] if t["type"] == "video")
tseg = next(s for s in vt["segments"] if hid[s["material_id"]][1].get("type") == "video")
at = next(tk for tk in H["tracks"] if tk["type"] == "audio" and any(hid[s["material_id"]][1].get("type") == "music" for s in tk["segments"]))
aseg = next(s for s in at["segments"] if hid[s["material_id"]][1].get("type") == "music")
TR_CACHE = {}
def trans(proj, name):
    if proj not in TR_CACHE: TR_CACHE[proj] = load(proj)
    return copy.deepcopy(next(x for x in TR_CACHE[proj]["materials"]["transitions"] if x["name"] == name))
def bgm_mat(prefix):
    n = next(k for k in BGMS if k.startswith(prefix)); b = BGMS[n]
    a = copy.deepcopy(next(x for x in load(b["proj"])["materials"]["audios"] if x.get("music_id") == b["music_id"]))
    return a, b
def probe(p):
    r = json.loads(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                                   "stream=width,height:format=duration", "-of", "json", p], capture_output=True, text=True, encoding="utf-8").stdout)
    return r["streams"][0]["width"], r["streams"][0]["height"], float(r["format"]["duration"])

def plan(scenes, hook, L, maxlen, seed):
    """cut every clean scene into L-long chunks, open on the hook chunk, then alternate scenes (shuffled)."""
    rnd = random.Random(seed); chunks = []
    if sum(b - a for a, b in scenes) < 8:   # very little clean footage -> use every clean scene whole
        order = [(i, a, b - a) for i, (a, b) in enumerate(scenes)]
        hk = min(order, key=lambda c: abs(c[1] - hook)); order.remove(hk); return [hk] + order
    for si, (a, b) in enumerate(scenes):
        n = int((b - a) / L)
        if n == 0:
            if b - a >= L / 2: chunks.append((si, a + (b - a - L / 2) / 2, L / 2))
            continue
        off = a + ((b - a) - n * L) / 2
        for k in range(n): chunks.append((si, off + k * L, L))
    hk = min(chunks, key=lambda c: abs(c[1] - hook) if c[1] <= hook + L else 1e9)
    rest = [c for c in chunks if c is not hk]
    total = sum(c[2] for c in chunks)
    if total > maxlen:  # keep chunks spread over all scenes
        keep = int((maxlen - hk[2]) / L)
        by = {}
        for c in rest: by.setdefault(c[0], []).append(c)
        sel = []
        while len(sel) < keep and any(by.values()):
            for si in list(by):
                if by[si] and len(sel) < keep:
                    lst = by[si]; sel.append(lst.pop(rnd.randrange(len(lst))))
        rest = sel
    order = [hk]; pool = rest[:]; rnd.shuffle(pool)
    while pool:  # avoid the same scene twice in a row, and avoid source-continuous neighbours
        prev = order[-1]
        cand = [c for c in pool if c[0] != prev[0]] or pool
        c = cand[0]; pool.remove(c); order.append(c)
    return order

meta = json.load(open(os.path.join(ROOT, SRC, "draft_meta_info.json"), encoding="utf-8"))
metaid = {v["file_Path"]: v["id"] for g in meta["draft_materials"] for v in g["value"] if v.get("file_Path")}
summary = []
for c, job in JOBS.items():
    no, scenes, hook, bgm_prefix, tr_src = job[:5]; SPD = job[5] if len(job) > 5 else 1.0
    if only and c not in only: continue
    NAME = "DJI 1-%02d" % no
    S, D = os.path.join(ROOT, SRC), os.path.join(ROOT, NAME)
    if os.path.exists(D):
        if "--replace" not in sys.argv: print(NAME, "exists - skip"); continue
        bk = os.path.join(os.environ.get("TEMP", "."), NAME + "_old_" + time.strftime("%H%M%S")); shutil.move(D, bk)
        rp0 = os.path.join(ROOT, "root_meta_info.json"); r0 = json.load(open(rp0, encoding="utf-8"))
        r0["all_draft_store"] = [x for x in r0["all_draft_store"] if x["draft_name"] != NAME]
        json.dump(r0, open(rp0, "w", encoding="utf-8"), ensure_ascii=False)
    shutil.copytree(S, D)
    d = load(SRC); M = d["materials"]
    def clone_from(idx, mid):
        k, x = idx[mid]; y = copy.deepcopy(x); y["id"] = nid(); M.setdefault(k, []).append(y); return k, y
    amat, b = bgm_mat(bgm_prefix)
    L = SHOT * SPD   # source seconds per shot
    fn = NAMES[[k for k in NAMES if k.startswith(c)][0]]; p = SRCDIR + "/" + fn
    w, h, dur = probe(p)
    _, m = clone_from(hid, tseg["material_id"])
    m.update({"path": p, "material_name": fn, "width": w, "height": h, "duration": int(dur * US), "local_material_id": metaid.get(p, ""), "has_audio": True})
    if isinstance(m.get("stable"), dict): m["stable"] = {"stable_level": 0, "matrix_path": "", "time_range": {"start": 0, "duration": 0}}
    order = plan(scenes, hook, L, MAXLEN * SPD, no)
    main = d["tracks"][0]; logo = main["segments"][0]; segs = []; t = 0.0
    for si, ss, srcln in order:
        ln = srcln / SPD   # timeline length (slow motion stretches it)
        s = copy.deepcopy(tseg); s["id"] = nid(); s["material_id"] = m["id"]; refs = []
        for r in tseg["extra_material_refs"]:
            if r in hid and hid[r][0] in ("speeds", "canvases", "placeholder_infos", "sound_channel_mappings", "material_colors", "vocal_separations"):
                k, y = clone_from(hid, r)
                if k == "speeds": y["speed"] = SPD; y["mode"] = 0; y["curve_speed"] = None
                refs.append(y["id"])
        s["extra_material_refs"] = refs
        s["common_keyframes"] = []; s["keyframe_refs"] = []
        dd = q(t + ln) - q(t)
        s["target_timerange"] = {"start": q(t), "duration": dd}
        s["source_timerange"] = {"start": int(ss * US), "duration": int(round(dd * SPD))}
        s["speed"] = SPD; s["volume"] = 0.0; s["last_nonzero_volume"] = 1.0
        s["clip"] = {"scale": {"x": 1.0, "y": 1.0}, "rotation": 0.0, "rotation3d": [], "transform": {"x": 0.0, "y": 0.0},
                     "flip": {"vertical": False, "horizontal": False}, "alpha": 1.0}
        if w > h:  # landscape: Rotate 90 so it stands up; scale only what the turn needs to fill 9:16 (nothing cropped)
            s["clip"]["rotation"] = 90.0; sc = w / h; s["clip"]["scale"] = {"x": sc, "y": sc}
        segs.append(s); t += ln
    tr = trans(*tr_src); tr["id"] = nid(); M.setdefault("transitions", []).append(tr)
    segs[-1]["extra_material_refs"].append(tr["id"])
    logo["target_timerange"] = {"start": q(t), "duration": logo["target_timerange"]["duration"]}
    END = q(t) + logo["target_timerange"]["duration"]
    main["segments"] = segs + [logo]
    # BGM
    amat["id"] = nid(); M.setdefault("audios", []).append(amat)
    a = copy.deepcopy(aseg); a["id"] = nid(); a["material_id"] = amat["id"]; refs = []
    for r in aseg["extra_material_refs"]:
        if r not in hid or hid[r][0] == "beats": continue
        k, y = clone_from(hid, r)
        if k == "audio_fades": y["fade_in_duration"] = 0; y["fade_out_duration"] = int(FADE_OUT * US)
        refs.append(y["id"])
    a["extra_material_refs"] = refs
    bstart = 0.0
    a["target_timerange"] = {"start": 0, "duration": END}; a["source_timerange"] = {"start": int(bstart * US), "duration": END}
    vol = round(min(1.5, 10 ** ((TARGET_LUFS - b["lufs"]) / 20)), 3)
    a["volume"] = vol; a["common_keyframes"] = []; a["keyframe_refs"] = []
    atk = copy.deepcopy(at); atk["id"] = nid(); atk["segments"] = [a]; d["tracks"].append(atk)
    d["duration"] = END
    ids = index(M)
    for tk in d["tracks"]:
        prev = -1
        for s in tk["segments"]:
            assert s["material_id"] in ids
            for r in s["extra_material_refs"]: assert r in ids, r
            st = s["target_timerange"]["start"]; assert st >= prev; prev = st + s["target_timerange"]["duration"]
    out = json.dumps(d, ensure_ascii=False)
    tl = json.load(open(os.path.join(D, "Timelines", "project.json"), encoding="utf-8"))["main_timeline_id"]
    assert d["id"] == tl
    for pp in (D, os.path.join(D, "Timelines", tl)):
        for f in ("draft_content.json", "draft_content.json.bak", "template-2.tmp"):
            if f == "draft_content.json" or os.path.exists(os.path.join(pp, f)):
                open(os.path.join(pp, f), "w", encoding="utf-8").write(out)
    new_draft = nid(); dp = D.replace("\\", "/")
    mi = json.load(open(os.path.join(D, "draft_meta_info.json"), encoding="utf-8"))
    mi.update({"draft_id": new_draft, "draft_name": NAME, "draft_fold_path": dp, "tm_duration": END})
    for k in list(mi):
        if k.startswith("tm_draft_cloud") or k == "cloud_package_completed_time": mi[k] = "" if isinstance(mi[k], str) else 0
    json.dump(mi, open(os.path.join(D, "draft_meta_info.json"), "w", encoding="utf-8"), ensure_ascii=False)
    rp = os.path.join(ROOT, "root_meta_info.json")
    if not os.path.exists(rp + ".before_DJI_multi"): shutil.copy2(rp, rp + ".before_DJI_multi")
    r = json.load(open(rp, encoding="utf-8"))
    e = copy.deepcopy(next(x for x in r["all_draft_store"] if x["draft_name"] == SRC))
    e.update({"draft_id": new_draft, "draft_name": NAME, "draft_fold_path": dp, "draft_cover": dp + "\\draft_cover.jpg",
              "draft_json_file": dp + "\\draft_content.json", "tm_duration": END, "tm_draft_modified": int(time.time() * 1e6)})
    for k in list(e):
        if k.startswith("tm_draft_cloud"): e[k] = "" if isinstance(e[k], str) else 0
    r["all_draft_store"].insert(0, e)
    json.dump(r, open(rp, "w", encoding="utf-8"), ensure_ascii=False)
    line = f"{NAME} | {fn} | {END / US:.1f}s | {len(segs)} shots x {L:.2f}s | BGM {next(k for k in BGMS if k.startswith(bgm_prefix))[:40]} vol {vol} | {tr_src[1]}"
    summary.append(line); print(line, flush=True)
json.dump(summary, open(os.path.join(SCR, "summary.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
