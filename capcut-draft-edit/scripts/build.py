# Build 05haier_TikTok from 05haier: B-roll over talk, ref-style captions, Haier logo.
import json, os, copy, uuid, shutil, time, sys

ROOT = os.path.expandvars(r"%LOCALAPPDATA%\CapCut\User Data\Projects\com.lveditor.draft")
SRC = os.path.join(ROOT, "05haier")
DST = os.path.join(ROOT, "05haier_TikTok")
TPL = os.path.join(ROOT, "04HaierNov26 (1)")
US = 1_000_000
FR = 1_000_000 / 30

def T(s):  # seconds -> whole-frame microseconds
    return int(round(round(s * 30) * FR))

def nid():
    return str(uuid.uuid4()).upper()

# ---------- copy project folder (hard-link the big videos) ----------
if os.path.exists(DST):
    sys.exit("05haier_TikTok already exists - stop")
for dp, dn, fn in os.walk(SRC):
    rel = os.path.relpath(dp, SRC)
    os.makedirs(os.path.join(DST, rel), exist_ok=True)
    for f in fn:
        a, b = os.path.join(dp, f), os.path.join(DST, rel, f)
        if f.lower().endswith(".mp4"):
            os.link(a, b)
        else:
            shutil.copy2(a, b)
shutil.copy2(os.path.join(TPL, "materials", "video", "Logo มุมบน.png"),
             os.path.join(DST, "materials", "video", "Logo มุมบน.png"))

d = json.load(open(os.path.join(SRC, "draft_content.json"), encoding="utf-8"))
tpl = json.load(open(os.path.join(TPL, "draft_content.json"), encoding="utf-8"))
M, TM = d["materials"], tpl["materials"]

def find(mats, i):
    for k, v in mats.items():
        if isinstance(v, list):
            for x in v:
                if isinstance(x, dict) and x.get("id") == i:
                    return k, x
    return None, None

def clone_ref(i):
    k, x = find(TM, i)
    y = copy.deepcopy(x); y["id"] = nid()
    M.setdefault(k, []).append(y)
    return y

# ---------- B-roll: move chosen clips over the talk, muted ----------
END = T(44.033333)
broll = [  # (clip number, timeline start, timeline end, source start)
    ("272", 4.84, 9.533, 0.5),   # TV Haier QLED 65H6F
    ("276", 12.733, 15.2, 0.5),  # 65 inch screen
    ("274", 15.2, 17.333, 0.3),  # thin bezel design
    ("279", 17.333, 19.133, 0.5),# fits every room
    ("275", 22.367, 23.833, 0.3),# QLED panel close-up
    ("284", 23.833, 25.933, 0.3),# 4K detail
    ("289", 25.933, 28.7, 0.3),  # sharp, vivid colour
    ("286", 28.7, 30.567, 0.3),  # every detail
    ("283", 30.567, 33.267, 1.0),# full experience (host sings)
    ("292", 39.8, 44.033333, 0.0),# order CTA
]
vid = {x["id"]: x for x in M["videos"]}
over = d["tracks"][1]
bymat = {os.path.basename(vid[s["material_id"]]["path"])[20:23]: s for s in over["segments"]}
newsegs = []
for num, a, b, src in broll:
    s = bymat[num]
    st, en = T(a), (END if b > 44 else T(b))
    s["target_timerange"] = {"start": st, "duration": en - st}
    s["source_timerange"] = {"start": T(src), "duration": en - st}
    s["volume"] = 0.0
    newsegs.append(s)
over["segments"] = newsegs

# ---------- Haier logo on top, whole clip ----------
ltrack = next(t for t in tpl["tracks"] if t["type"] == "video" and
              find(TM, t["segments"][0]["material_id"])[1]["path"].endswith(".png"))
lseg = copy.deepcopy(ltrack["segments"][0])
_, lmat = find(TM, lseg["material_id"])
lmat = copy.deepcopy(lmat); lmat["id"] = nid()
lmat["path"] = lmat["path"].split("/materials/")[0].replace(
    "0E685133-18CE-45ED-8CB8-2904A212EC80", "0E685133-18CE-45ED-8CB8-2904A212EC80") + "/materials/video/Logo มุมบน.png"
lmat["path"] = vid[newsegs[0]["material_id"]]["path"].rsplit("/", 1)[0] + "/Logo มุมบน.png"
M["videos"].append(lmat)
lseg["id"] = nid(); lseg["material_id"] = lmat["id"]
lseg["extra_material_refs"] = [clone_ref(r)["id"] for r in lseg["extra_material_refs"]]
lseg["target_timerange"] = {"start": 0, "duration": END}
lseg["source_timerange"] = {"start": 0, "duration": END}
lseg["render_index"] = 2; lseg["track_render_index"] = 2
lt = copy.deepcopy(ltrack); lt["id"] = nid(); lt["segments"] = [lseg]

# ---------- captions: ref style (Kittithada 75, Haier blue fill, white stroke) ----------
ttrack = next(t for t in tpl["tracks"] if t["type"] == "text")
tseg0 = ttrack["segments"][1]                     # scale 1.26 template
_, tmat0 = find(TM, tseg0["material_id"])
anims = ["567E4DA7", "603C6241", "B7ED812D", "8E537FD1"]
anim_ids = [next(a["id"] for a in TM["material_animations"] if a["id"].startswith(p)) for p in anims]
TOP, LOW = 0.541, -0.413
caps = [  # start, end, text, y   (second line after \n is smaller, like the ref)
    (0.10, 2.30, "โบนัสสิ้นปีออกทั้งที", LOW),
    (4.84, 9.533, "ทีวี Haier\nQLED รุ่น 65H6F", TOP),
    (9.60, 12.733, "เติมเต็มความสุข\nให้ทุกคนในบ้าน", LOW),
    (12.80, 15.2, "หน้าจอขนาด 65 นิ้ว", TOP),
    (15.24, 17.333, "ดีไซน์ขอบบาง เรียบหรู", TOP),
    (19.20, 22.367, "ยกระดับห้องรับแขก\nให้ดูโดดเด่นยิ่งขึ้น", LOW),
    (22.40, 23.833, "เทคโนโลยี QLED", TOP),
    (23.85, 25.933, "ความละเอียดระดับ\n4K Ultra HD", TOP),
    (26.10, 28.7, "ภาพคมชัด สีสันสดใส", TOP),
    (30.567, 33.267, "เต็มอรรถรสทุกการรับชม", TOP),
    (37.30, 39.8, "ทีวีจอใหญ่จาก Haier", LOW),
    (39.85, 44.033333, "กดสั่งซื้อที่ตะกร้าได้เลย", TOP),
]
BIG, SMALL = 15, 11
tsegs = []
for i, (a, b, text, y) in enumerate(caps):
    tm = copy.deepcopy(tmat0); tm["id"] = nid()
    c = json.loads(tm["content"]); st0 = c["styles"][0]
    styles = []
    if "\n" in text:
        n1 = text.index("\n") + 1
        s1 = copy.deepcopy(st0); s1["range"] = [0, n1]; s1["size"] = BIG
        s2 = copy.deepcopy(st0); s2["range"] = [n1, len(text)]; s2["size"] = SMALL
        styles = [s1, s2]
    else:
        s1 = copy.deepcopy(st0); s1["range"] = [0, len(text)]; s1["size"] = BIG
        styles = [s1]
    c["text"] = text; c["styles"] = styles
    tm["content"] = json.dumps(c, ensure_ascii=False)
    M["texts"].append(tm)
    an = copy.deepcopy(find(TM, anim_ids[i % len(anim_ids)])[1]); an["id"] = nid()
    M["material_animations"].append(an)
    s = copy.deepcopy(tseg0); s["id"] = nid(); s["material_id"] = tm["id"]
    s["extra_material_refs"] = [an["id"]]
    st, en = T(a), (END if b > 44 else T(b))
    s["target_timerange"] = {"start": st, "duration": en - st}
    s["clip"]["transform"]["y"] = y
    s["clip"]["transform"]["x"] = 0.0
    tsegs.append(s)
tt = copy.deepcopy(ttrack); tt["id"] = nid(); tt["segments"] = tsegs

d["tracks"] = [d["tracks"][0], over, lt, tt]
d["duration"] = END
d["id"] = nid()

out = json.dumps(d, ensure_ascii=False)
for p in [os.path.join(DST, "draft_content.json"),
          os.path.join(DST, "Timelines", "F9313028-C15B-479A-9A32-21C1753D885A", "draft_content.json")]:
    for extra in ["", ".bak"]:
        open(p + extra, "w", encoding="utf-8").write(out)
    tmp = os.path.join(os.path.dirname(p), "template-2.tmp")
    if os.path.exists(tmp):
        open(tmp, "w", encoding="utf-8").write(out)

# ---------- meta: new draft id, not a cloud draft ----------
new_draft = nid()
mi = json.load(open(os.path.join(DST, "draft_meta_info.json"), encoding="utf-8"))
dstp = DST.replace("\\", "/")
mi["draft_id"] = new_draft; mi["draft_name"] = "05haier_TikTok"; mi["draft_fold_path"] = dstp
for k in list(mi):
    if k.startswith("tm_draft_cloud") or k == "cloud_package_completed_time":
        mi[k] = "" if isinstance(mi[k], str) else 0
mi["tm_duration"] = END
json.dump(mi, open(os.path.join(DST, "draft_meta_info.json"), "w", encoding="utf-8"), ensure_ascii=False)

rp = os.path.join(ROOT, "root_meta_info.json")
shutil.copy2(rp, rp + ".before_05haier_TikTok")
r = json.load(open(rp, encoding="utf-8"))
e = copy.deepcopy(next(x for x in r["all_draft_store"] if x["draft_name"] == "05haier"))
e.update({"draft_id": new_draft, "draft_name": "05haier_TikTok", "draft_fold_path": dstp,
          "draft_cover": dstp + "\\draft_cover.jpg", "draft_json_file": dstp + "\\draft_content.json",
          "tm_duration": END})
for k in list(e):
    if k.startswith("tm_draft_cloud"):
        e[k] = "" if isinstance(e[k], str) else 0
now = int(time.time() * 1e6); e["tm_draft_modified"] = now
r["all_draft_store"].insert(0, e)
if isinstance(r.get("draft_ids"), int): r["draft_ids"] += 1
json.dump(r, open(rp, "w", encoding="utf-8"), ensure_ascii=False)
print("built", DST, "captions", len(tsegs), "broll", len(newsegs), "dur", END / US)
