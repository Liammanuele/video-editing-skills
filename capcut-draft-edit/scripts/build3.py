# v3: remove dead air (ripple everything), thinner stroke, captions kept inside a safe width.
import json, os, copy, uuid, glob, sys
from PIL import ImageFont

ROOT = os.path.expandvars(r"%LOCALAPPDATA%\CapCut\User Data\Projects\com.lveditor.draft")
P = os.path.join(ROOT, "05haier_TikTok")
FONT = r"C:\Users\liamv\AppData\Local\Microsoft\Windows\Fonts\PSL245pro.otf"
STROKE, MAXW, SCALE0 = 0.09, 760.0, 1.5
US = 1_000_000; FR = US / 30
def q(us): return int(round(round(us / FR) * FR))
def nid(): return str(uuid.uuid4()).upper()

# silences from ffmpeg-skill silence.py (talk.mp4, -30 dB, min 0.25 s); keep 0.06 s each side
sil = [(2.06, 2.47), (4.16, 4.63), (6.79, 7.06), (7.44, 7.71), (9.2, 9.7), (11.06, 11.4), (12.39, 12.81),
       (14.98, 15.26), (17.11, 17.45), (18.82, 19.14), (20.63, 20.89), (22.12, 22.38), (23.59, 23.99),
       (25.62, 26.21), (27.01, 27.36), (28.47, 28.73), (30.23, 30.62), (32.89, 33.29), (33.91, 34.17),
       (35.15, 35.59), (39.27, 39.84), (40.71, 41.03), (41.97, 43.2)]   # end: keep ~0.8 s for the CTA
cuts = [(q((a + 0.06) * US), q((b - 0.06) * US)) for a, b in sil]
cuts = [(a, b) for a, b in cuts if b - a >= FR]

def f(t):  # old timeline µs -> new timeline µs
    out = t
    for a, b in cuts:
        if t >= b: out -= (b - a)
        elif t > a: out -= (t - a)
    return out

d = json.load(open(os.path.join(P, "draft_content.json"), encoding="utf-8"))
M = d["materials"]
def find(i):
    for k, v in M.items():
        if isinstance(v, list):
            for x in v:
                if isinstance(x, dict) and x.get("id") == i: return k, x
    return None, None
def clone_seg(s):
    n = copy.deepcopy(s); n["id"] = nid(); refs = []
    for r in s["extra_material_refs"]:
        k, x = find(r)
        if x is None: refs.append(r); continue
        y = copy.deepcopy(x); y["id"] = nid(); M[k].append(y); refs.append(y["id"])
    n["extra_material_refs"] = refs
    return n

OLD_END = d["duration"]
# ---- host track: split around cuts ----
main = d["tracks"][0]; new = []
for s in main["segments"]:
    t0 = s["target_timerange"]["start"]; t1 = t0 + s["target_timerange"]["duration"]
    src0 = s["source_timerange"]["start"]
    pieces = []; cur = t0
    for a, b in cuts:
        if b <= cur or a >= t1: continue
        if a > cur: pieces.append((cur, a))
        cur = max(cur, b)
    if cur < t1: pieces.append((cur, t1))
    for j, (p0, p1) in enumerate(pieces):
        if p1 - p0 < 2 * FR: continue
        n = s if j == 0 else clone_seg(s)
        n["source_timerange"] = {"start": src0 + (p0 - t0), "duration": p1 - p0}
        n["target_timerange"] = {"start": f(p0), "duration": p1 - p0}
        new.append(n)
pos = 0   # close rounding gaps
for n in new:
    n["target_timerange"]["start"] = pos; pos += n["target_timerange"]["duration"]
for i, n in enumerate(new):   # jump cut: alternate punch-in on every cut
    z = 1.25 if i % 2 == 0 else 1.0
    n["clip"]["scale"] = {"x": z, "y": z}; n["clip"]["transform"] = {"x": 0.0, "y": 0.0}
main["segments"] = new
END = pos

# ---- everything else: remap start/end ----
for t in d["tracks"][1:]:
    keep = []
    for s in t["segments"]:
        a = s["target_timerange"]["start"]; b = a + s["target_timerange"]["duration"]
        na = f(a); nb = END if b >= OLD_END - FR else min(f(b), END)
        if t["type"] == "audio": nb = min(na + s["target_timerange"]["duration"], END)
        if nb - na < 3 * FR: continue
        s["target_timerange"] = {"start": na, "duration": nb - na}
        if "source_timerange" in s and s["source_timerange"]:
            s["source_timerange"]["duration"] = nb - na
        keep.append(s)
    t["segments"] = keep

# ---- captions: thinner stroke, fit inside safe width ----
tx = {x["id"]: x for x in M["texts"]}
ttrack = next(t for t in d["tracks"] if t["type"] == "text")
# calibration from the v2 CapCut screenshot: "QLED รุ่น 65H6F" size 11, scale 1.6 -> ~551 px wide on 1080
ref_font = ImageFont.truetype(FONT, 100)
def wpx(text, size): return ref_font.getlength(text) * size / 100.0
k = 551.0 / (wpx("QLED รุ่น 65H6F", 11) * 1.6)
for s in ttrack["segments"]:
    m = tx[s["material_id"]]; c = json.loads(m["content"]); txt = c["text"]
    for st in c["styles"]:
        for sk in st.get("strokes", []): sk["width"] = STROKE
    m["border_width"] = STROKE
    widest = 0
    for st in c["styles"]:
        part = txt[st["range"][0]:st["range"][1]].strip("\n")
        widest = max(widest, wpx(part, st["size"]) * k)
    sc = min(SCALE0, MAXW / widest)
    s["clip"]["scale"] = {"x": sc, "y": sc}
    m["content"] = json.dumps(c, ensure_ascii=False)
    print(f"{txt!r:45} width@1.5={widest*1.5:5.0f}px -> scale {sc:.2f}")

d["duration"] = END
out = json.dumps(d, ensure_ascii=False)
files = [P + "/draft_content.json", P + "/draft_content.json.bak", P + "/template-2.tmp"] + \
    [x for x in glob.glob(P + "/Timelines/F9313028-C15B-479A-9A32-21C1753D885A/*")
     if os.path.basename(x) in ("draft_content.json", "draft_content.json.bak", "template-2.tmp")]
for x in files: open(x, "w", encoding="utf-8").write(out)
mi = json.load(open(P + "/draft_meta_info.json", encoding="utf-8")); mi["tm_duration"] = END
json.dump(mi, open(P + "/draft_meta_info.json", "w", encoding="utf-8"), ensure_ascii=False)
print("new length", END / US, "host cuts", len(new), [(t["type"], len(t["segments"])) for t in d["tracks"]])
