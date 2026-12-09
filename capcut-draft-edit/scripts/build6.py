# 06haier -> 06haier_TikTok, using the user's finished 05haier_TikTok as the template for every material.
import json, os, copy, uuid, shutil, time, sys, glob
from PIL import ImageFont

ROOT = os.path.expandvars(r"%LOCALAPPDATA%\CapCut\User Data\Projects\com.lveditor.draft")
SRC, NAME, TPL = "06haier", "06haier_TikTok", "05haier_TikTok"
FONT = r"C:\Users\liamv\AppData\Local\Microsoft\Windows\Fonts\PSL245pro.otf"
US = 1_000_000; FR = US / 30
def q(s): return int(round(round(s * 30) * FR))          # seconds -> frame µs
def nid(): return str(uuid.uuid4()).upper()

# ---------------- job config (old = timeline of 06haier) ----------------
SIL = [(0.0, 0.53), (2.18, 2.43), (5.09, 5.38), (9.51, 9.77), (13.07, 13.46), (15.81, 16.09), (17.4, 17.67),
       (21.25, 21.54), (22.65, 22.99), (25.52, 25.95), (27.79, 28.06), (31.94, 32.29), (33.37, 33.63),
       (38.11, 38.44), (39.84, 40.14), (40.79, 41.06), (42.64, 42.95), (45.81, 46.12), (47.68, 49.5)]
BROLL = [("272", 5.333, 9.733, 0.5), ("285", 13.433, 18.5, 2.0), ("283", 21.467, 25.833, 1.0),
         ("276", 25.833, 27.967, 0.5), ("284", 27.967, 30.6, 0.3), ("289", 30.6, 32.233, 0.3),
         ("290", 32.233, 34.9, 0.3), ("291", 34.9, 37.1, 0.0), ("292", 46.1, 99, 0.0)]
TRANS_AFTER = {"276": "Glare II", "284": "Chromatic Exposure", "290": "Glare II"}
TITLE = (5.333, 9.733)                                  # compound "ทีวี [Haier logo] / QLED รุ่น 65H6F"
CAPS = [  # old start, old end, text, place (low/top), in-animation
    (0.56, 2.40, "ปาร์ตี้ส่งท้ายปี", "low", "From Dream"),
    (9.733, 13.433, "เติมเต็มทุกโมเมนต์\nแห่งความสนุกในบ้าน", "low", "Buffer Text"),
    (13.46, 18.5, "ระบบเสียง Dolby Audio\nเสียงคมชัด มีพลัง", "top", "Typewriter"),
    (21.467, 25.833, "ร้องคาราโอเกะได้เต็มที่", "top", "Ghost Water"),
    (25.86, 27.967, "หน้าจอขนาด 65 นิ้ว", "top", "From Dream"),
    (28.04, 30.6, "ความละเอียด\n4K Ultra HD", "top", "Buffer Text"),
    (30.68, 32.233, "HDR10", "top", "Ghost Water"),
    (34.94, 37.1, "Refresh Rate 120Hz", "top", "Typewriter"),
    (40.06, 42.9, "เปลี่ยนบ้านให้เป็น\nพื้นที่แห่งความสนุก", "low", "From Dream"),
    (46.12, 99, "กดสั่งซื้อที่ตะกร้าได้เลย", "top", "Ghost Water"),
]
ANIM_SFX = {"From Dream": "Shine 2.wav", "Typewriter": "typewriter.wav",
            "Buffer Text": "Retro Blop 18.wav", "Ghost Water": "Whoosh 03.wav"}
SFX_MAX = {"typewriter.wav": 0.9, "Shine 2.wav": 1.2, "Whoosh 03.wav": 1.0, "Retro Blop 18.wav": 0.6}

# ---------------- copy project ----------------
S, D, Tp = (os.path.join(ROOT, n) for n in (SRC, NAME, TPL))
if os.path.exists(D): sys.exit(NAME + " exists - stop")
for dp, dn, fn in os.walk(S):
    rel = os.path.relpath(dp, S); os.makedirs(os.path.join(D, rel), exist_ok=True)
    for f in fn:
        a, b = os.path.join(dp, f), os.path.join(D, rel, f)
        os.link(a, b) if f.lower().endswith(".mp4") else shutil.copy2(a, b)
for sub in ("video", "audio"):
    os.makedirs(os.path.join(D, "materials", sub), exist_ok=True)
    for f in glob.glob(os.path.join(Tp, "materials", sub, "*")):
        if not f.lower().endswith(".mp4"):
            dst = os.path.join(D, "materials", sub, os.path.basename(f))
            if not os.path.exists(dst): shutil.copy2(f, dst)

d = json.load(open(os.path.join(S, "draft_content.json"), encoding="utf-8"))
T = json.load(open(os.path.join(Tp, "draft_content.json"), encoding="utf-8"))
M, TM = d["materials"], T["materials"]
def index(mats):
    out = {}
    for k, v in mats.items():
        if isinstance(v, list):
            for x in v:
                if isinstance(x, dict) and "id" in x: out[x["id"]] = (k, x)
    return out
tid, did = index(TM), index(M)
ph_t = T["tracks"][0]["segments"][0]  # placeholder fix: template paths use the template's placeholder
ph_old = next(x["path"] for x in TM["videos"] if "draftpath_placeholder" in x["path"]).split("_##")[0]
ph_new = next(x["path"] for x in M["videos"] if "draftpath_placeholder" in x["path"]).split("_##")[0]
def clone_mat(mid):
    k, x = tid[mid]; y = copy.deepcopy(x); y["id"] = nid()
    if isinstance(y.get("path"), str): y["path"] = y["path"].replace(ph_old, ph_new)
    M.setdefault(k, []).append(y); return y
def clone_seg(s):
    n = copy.deepcopy(s); n["id"] = nid(); n["material_id"] = clone_mat(s["material_id"])["id"]
    n["extra_material_refs"] = [clone_mat(r)["id"] for r in s["extra_material_refs"] if r in tid]
    return n
def clone_own(s):  # clone a segment of THIS draft (split pieces)
    n = copy.deepcopy(s); n["id"] = nid(); refs = []
    for r in s["extra_material_refs"]:
        k, x = did.get(r, (None, None))
        if x is None: continue
        y = copy.deepcopy(x); y["id"] = nid(); M[k].append(y); refs.append(y["id"])
    n["extra_material_refs"] = refs; return n
def tname(s):
    k, x = tid.get(s["material_id"], (None, {}))
    if k == "texts": return k, json.loads(x["content"])["text"]
    if k == "audios": return k, x.get("name", "")
    return k, os.path.basename(x.get("path", "")) or x.get("name", "")

# ---------------- 1. dead air: split host track + time map ----------------
cuts = [(q(a + 0.06) if a > 0 else 0, q(b - 0.06)) for a, b in SIL]
cuts = [(a, b) for a, b in cuts if b - a >= FR]
def f(t):
    o = t
    for a, b in cuts:
        if t >= b: o -= b - a
        elif t > a: o -= t - a
    return o
main = d["tracks"][0]; new = []
for s in main["segments"]:
    t0 = s["target_timerange"]["start"]; t1 = t0 + s["target_timerange"]["duration"]; s0 = s["source_timerange"]["start"]
    pcs, cur = [], t0
    for a, b in cuts:
        if b <= cur or a >= t1: continue
        if a > cur: pcs.append((cur, a))
        cur = max(cur, b)
    if cur < t1: pcs.append((cur, t1))
    first = True
    for p0, p1 in pcs:
        if p1 - p0 < 2 * FR: continue
        n = s if first else clone_own(s); first = False
        n["source_timerange"] = {"start": s0 + (p0 - t0), "duration": p1 - p0}
        n["target_timerange"] = {"start": f(p0), "duration": p1 - p0}
        new.append(n)
pos = 0
for n in new: n["target_timerange"]["start"] = pos; pos += n["target_timerange"]["duration"]
HOST_END = pos
cut_pts = sorted({n["target_timerange"]["start"] for n in new} | {HOST_END})
def snap(t):
    best = min(cut_pts, key=lambda c: abs(c - t))
    return best if abs(best - t) <= 0.2 * US else t
def F(sec): return HOST_END if sec >= 90 else snap(f(q(sec)))
for i, n in enumerate(new):           # static punch-in jump cut
    z = 1.25 if i % 2 == 0 else 1.0
    n["clip"]["scale"] = {"x": z, "y": z}; n["clip"]["transform"] = {"x": 0.0, "y": 0.0}
# keyframe zoom on 2 shots: opening 125->100, longest late visible shot 100->125
def kf_seg(s, v0, v1):
    end = int((s["target_timerange"]["duration"] - FR) // FR * FR)
    k = lambda t, v: {"id": nid(), "curveType": "Line", "time_offset": t, "left_control": {"x": 0.0, "y": 0.0},
                      "right_control": {"x": 0.0, "y": 0.0}, "values": [v], "string_value": "", "graphID": ""}
    s["common_keyframes"] = [{"id": nid(), "material_id": "", "property_type": "KFTypeScaleX",
                              "keyframe_list": [k(0, v0), k(end, v1)]}]
    s["clip"]["scale"] = {"x": v0, "y": v0}
kf_seg(new[0], 1.25, 1.0)
late = [n for n in new if n["target_timerange"]["start"] >= f(q(37.1)) and n["target_timerange"]["start"] < f(q(46.1))]
kf_seg(max(late, key=lambda n: n["target_timerange"]["duration"]), 1.0, 1.25)
# end card after the last host shot (from the template's main track)
endcard = next(s for s in T["tracks"][0]["segments"] if tname(s)[1] == "จบ ขาว.mp4")
ec = clone_seg(endcard); ec["target_timerange"] = {"start": HOST_END, "duration": endcard["target_timerange"]["duration"]}
new.append(ec); main["segments"] = new
END = HOST_END + ec["target_timerange"]["duration"]

# ---------------- 2. B-roll overlay, gap-free on host cut points ----------------
vid = {x["id"]: x for x in M["videos"]}
over = d["tracks"][1]
bym = {os.path.basename(vid[s["material_id"]]["path"])[20:23]: s for s in over["segments"]}
tr_tpl = {x["name"]: x for x in TM["transitions"]}
ob = []
for num, a, b, src in BROLL:
    s = bym[num]; st, en = F(a), F(b)
    s["target_timerange"] = {"start": st, "duration": en - st}
    s["source_timerange"] = {"start": q(src), "duration": en - st}
    s["volume"] = 0.0; s["clip"]["scale"] = {"x": 1.0, "y": 1.0}
    if num in TRANS_AFTER:
        t = copy.deepcopy(tr_tpl[TRANS_AFTER[num]]); t["id"] = nid(); M.setdefault("transitions", []).append(t)
        s["extra_material_refs"].append(t["id"])
    ob.append(s)
over["segments"] = ob
trans_times = [s["target_timerange"]["start"] + s["target_timerange"]["duration"] for s in ob if os.path.basename(vid[s["material_id"]]["path"])[20:23] in TRANS_AFTER]

# ---------------- 3. whole-clip tracks from template: filter, logo, title compound ----------------
extra_tracks = []
for t in T["tracks"]:
    segs = t["segments"]
    if not segs: continue
    k, nm = tname(segs[0])
    keep = (t["type"] == "filter") or (nm == "Logo มุมบน.png") or (k == "drafts")
    if not keep: continue
    nt = copy.deepcopy(t); nt["id"] = nid(); s = clone_seg(segs[0])
    if k == "drafts": st, en = F(TITLE[0]), F(TITLE[1])
    else: st, en = 0, HOST_END
    s["target_timerange"] = {"start": st, "duration": en - st}
    if s.get("source_timerange"): s["source_timerange"] = {"start": 0, "duration": en - st}
    nt["segments"] = [s]; extra_tracks.append(nt)

# ---------------- 4. captions (template styles from the user's final) ----------------
ttr = next(t for t in T["tracks"] if t["type"] == "text")
def tpl_text(place, two):
    for s in ttr["segments"]:
        txt = tname(s)[1]; y = s["clip"]["transform"]["y"]
        if ("\n" in txt) == two and ((y > 0) == (place == "top")): return s
    return ttr["segments"][0]
anim_by_name = {}
for x in TM["material_animations"]:
    for a in x["animations"]:
        if a["type"] == "in": anim_by_name.setdefault(a["name"], x["id"])
font = ImageFont.truetype(FONT, 100)
k_px = 551.0 / (font.getlength("QLED รุ่น 65H6F") * 11 / 100 * 1.6)
tt = copy.deepcopy(ttr); tt["id"] = nid(); tt["segments"] = []
cap_starts = []
for a, b, text, place, anim in CAPS:
    two = "\n" in text; ts = tpl_text(place, two)
    s = clone_seg({**ts, "extra_material_refs": [anim_by_name[anim]]})
    m = did_m = next(x for x in M["texts"] if x["id"] == s["material_id"])
    c = json.loads(m["content"]); st0 = c["styles"][0]
    if two:
        n1 = text.index("\n") + 1
        s1 = copy.deepcopy(st0); s1["range"] = [0, n1]; s1["size"] = 15
        s2 = copy.deepcopy(c["styles"][-1]); s2["range"] = [n1, len(text)]; s2["size"] = 13.5
        c["styles"] = [s1, s2]
    else:
        s1 = copy.deepcopy(st0); s1["range"] = [0, len(text)]; s1["size"] = 15; c["styles"] = [s1]
    c["text"] = text; m["content"] = json.dumps(c, ensure_ascii=False)
    widest = max(font.getlength(text[x["range"][0]:x["range"][1]].strip("\n")) * x["size"] / 100 * k_px for x in c["styles"])
    sc = round(min(1.35, 720 / widest), 3)
    s["clip"]["scale"] = {"x": sc, "y": sc}
    s["clip"]["transform"]["y"] = 0.505 if place == "top" else (-0.373 if two else -0.42)
    st, en = F(a), F(b)
    s["target_timerange"] = {"start": st, "duration": en - st}
    tt["segments"].append(s); cap_starts.append((st, anim, text))

# ---------------- 5. audio: music, hook, caption SFX (sparse), transitions, Ka-ching ----------------
aud_t = [t for t in T["tracks"] if t["type"] == "audio"]
def tseg(name_start):
    for t in aud_t:
        for s in t["segments"]:
            if tname(s)[1].startswith(name_start): return s
    raise KeyError(name_start)
events = []   # (start, template seg, max dur s, vol, must)
events.append((0, tseg("CINEMATIC"), 6.0, 0.36, True))
events.append((max(0, F(TITLE[0]) - q(0.2)), tseg("swoosh sci-fi"), 2.3, 0.22, True))
for st, anim, text in cap_starts:
    if "สั่งซื้อ" in text or "ตะกร้า" in text: events.append((st, tseg("Ka-ching"), 2.1, 0.23, True)); continue
    fn = ANIM_SFX[anim]; events.append((st, tseg(fn), SFX_MAX[fn], tseg(fn)["volume"], False))
for t in trans_times: events.append((max(0, t - q(0.3)), tseg("Swipe"), 1.2, 0.35, False))
events.sort(key=lambda e: e[0])
kept, last, last_by = [], -1e18, {}
for e in events:
    nm = tname(e[1])[1]
    if not e[4] and (e[0] - last < 2 * US or e[0] - last_by.get(nm, -1e18) < 6 * US): continue
    kept.append(e); last = e[0]; last_by[nm] = e[0]
atracks = []
for e in kept:
    s = clone_seg(e[1]); dur = int(min(e[2] * US, END - e[0]) // FR * FR)
    s["target_timerange"] = {"start": e[0], "duration": dur}; s["source_timerange"] = {"start": 0, "duration": dur}
    s["volume"] = e[3]
    for t in atracks:
        if all(e[0] >= x["target_timerange"]["start"] + x["target_timerange"]["duration"] for x in t["segments"]):
            t["segments"].append(s); break
    else:
        nt = copy.deepcopy(aud_t[0]); nt["id"] = nid(); nt["segments"] = [s]; atracks.append(nt)
music = clone_seg(tseg("Cool and upbeat"))
music["target_timerange"] = {"start": 0, "duration": END}; music["source_timerange"]["duration"] = END
mt = copy.deepcopy(aud_t[0]); mt["id"] = nid(); mt["segments"] = [music]; atracks.append(mt)

d["tracks"] = [main, over] + extra_tracks + [tt] + atracks
d["duration"] = END

# ---------------- 6. write + register ----------------
out = json.dumps(d, ensure_ascii=False)
tl = os.path.join(D, "Timelines", d["id"])
for p in (D, tl):
    for fn in ("draft_content.json", "draft_content.json.bak", "template-2.tmp"):
        if fn == "draft_content.json" or os.path.exists(os.path.join(p, fn)):
            open(os.path.join(p, fn), "w", encoding="utf-8").write(out)
new_draft = nid(); dp = D.replace("\\", "/")
mi = json.load(open(os.path.join(D, "draft_meta_info.json"), encoding="utf-8"))
mi.update({"draft_id": new_draft, "draft_name": NAME, "draft_fold_path": dp, "tm_duration": END})
for k in list(mi):
    if k.startswith("tm_draft_cloud") or k == "cloud_package_completed_time": mi[k] = "" if isinstance(mi[k], str) else 0
json.dump(mi, open(os.path.join(D, "draft_meta_info.json"), "w", encoding="utf-8"), ensure_ascii=False)
rp = os.path.join(ROOT, "root_meta_info.json"); shutil.copy2(rp, rp + ".before_" + NAME)
r = json.load(open(rp, encoding="utf-8"))
e = copy.deepcopy(next(x for x in r["all_draft_store"] if x["draft_name"] == SRC))
e.update({"draft_id": new_draft, "draft_name": NAME, "draft_fold_path": dp, "draft_cover": dp + "\\draft_cover.jpg",
          "draft_json_file": dp + "\\draft_content.json", "tm_duration": END, "tm_draft_modified": int(time.time() * 1e6)})
for k in list(e):
    if k.startswith("tm_draft_cloud"): e[k] = "" if isinstance(e[k], str) else 0
r["all_draft_store"].insert(0, e)
json.dump(r, open(rp, "w", encoding="utf-8"), ensure_ascii=False)
print("built", NAME, "len %.2f s" % (END / US), "host pieces", len(new) - 1, "captions", len(tt["segments"]), "sfx", len(kept))
for e in kept: print("  %6.2f %s" % (e[0] / US, tname(e[1])[1][:40]))
