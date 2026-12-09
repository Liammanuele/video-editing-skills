# Rough ffmpeg preview of a CapCut draft JSON (main video track cuts + keyframe-less static scale, all audio, captions
# drawn with the real fonts/colours at their y). For checking rhythm, captions and faces WITHOUT opening CapCut.
#   python preview_draft.py <draft_content.json> <project dir for placeholders> <out.mp4> [--w 540]
import json, os, re, sys, subprocess, tempfile
from PIL import Image, ImageDraw, ImageFont
src, pdir, out = sys.argv[1:4]
W = int(sys.argv[sys.argv.index("--w") + 1]) if "--w" in sys.argv else 540; H = W * 16 // 9
d = json.load(open(src, encoding="utf-8")); US = 1e6
M = {}
for k, v in d["materials"].items():
    if isinstance(v, list):
        for m in v:
            if isinstance(m, dict) and "id" in m: M[m["id"]] = (k, m)
PH = re.compile(r"##_draftpath_placeholder_[0-9A-Fa-f-]+_##")
ALT = [sys.argv[i + 1] for i, a in enumerate(sys.argv) if a == "--alt"]   # extra dirs to resolve placeholder paths (dry runs)
def lp(p):
    if not PH.search(p): return p
    for base in [pdir] + ALT:
        c = os.path.join(base, PH.sub("", p).lstrip("/\\"))
        if os.path.exists(c): return c
    return os.path.join(pdir, PH.sub("", p).lstrip("/\\"))
tmp = tempfile.mkdtemp(prefix="pv_")
END = d["duration"] / US
# ---- video: main track only ----
vt = d["tracks"][0]; parts = []
for i, s in enumerate(vt["segments"]):
    k, m = M[s["material_id"]]; p = lp(m["path"]); st = s["source_timerange"]["start"] / US; du = s["target_timerange"]["duration"] / US
    kf = {kl["property_type"]: kl["keyframe_list"] for kl in s.get("common_keyframes", [])}
    sc = s["clip"]["scale"]["x"]
    z = ""
    if "KFTypeScaleX" in kf and len(kf["KFTypeScaleX"]) == 2:   # linear approx of the zoom ramp
        a, b = kf["KFTypeScaleX"]; t0 = (a["time_offset"] / US) - st; t1 = (b["time_offset"] / US) - st; v0, v1 = a["values"][0], b["values"][0]
        z = f"min(max({v0}+({v1}-{v0})*(t-{t0})/{max(t1 - t0, 0.01)},min({v0},{v1})),max({v0},{v1}))"
    zexpr = z or str(sc)
    o = os.path.join(tmp, f"v{i:03d}.mp4")
    sp = s.get("speed", 1.0) or 1.0
    vf = (f"setpts=PTS/{sp},scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},"
          f"scale=w='trunc({W}*({zexpr})/2)*2':h='trunc({H}*({zexpr})/2)*2':eval=frame,crop={W}:{H},setsar=1,fps=30")
    if not m.get("path"):   # compound clip: no file -> grey placeholder
        subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "lavfi", "-i", f"color=gray:s={W}x{H}:r=30:d={du:.3f}",
                        "-c:v", "libx264", "-preset", "veryfast", "-crf", "26", o], check=True)
    elif m.get("type") == "photo" or p.lower().endswith((".jpg", ".jpeg", ".png")):   # still: loop it
        subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-loop", "1", "-framerate", "30", "-i", p, "-an", "-vf", vf.replace(f"setpts=PTS/{sp},", ""),
                        "-t", f"{du:.3f}", "-pix_fmt", "yuv420p", "-c:v", "libx264", "-preset", "veryfast", "-crf", "26", o], check=True)
    else:
        subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-ss", f"{st:.3f}", "-i", p, "-t", f"{du * sp:.3f}", "-an", "-vf", vf,
                        "-t", f"{du:.3f}", "-c:v", "libx264", "-preset", "veryfast", "-crf", "26", o], check=True)
    parts.append(o)
lst = os.path.join(tmp, "l.txt"); open(lst, "w").write("".join(f"file '{p}'\n" for p in parts))
vid = os.path.join(tmp, "video.mp4")
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", vid], check=True)
# ---- captions as PNG overlays ----
ov = []
for t in d["tracks"]:
    if t["type"] != "text": continue
    for s in t["segments"]:
        c = json.loads(M[s["material_id"]][1]["content"]); text = c["text"]
        sc = s["clip"]["scale"]["x"]; y = s["clip"]["transform"]["y"]
        img = Image.new("RGBA", (W, H), (0, 0, 0, 0)); dr = ImageDraw.Draw(img)
        # size: CapCut size 15 * scale ~= 4.6 px per unit at 1080 wide (measured on the JBL ref)
        lines = text.split("\n"); fs = int(15 * sc * 4.6 * W / 1080)
        def style_at(ix):
            for st in c["styles"]:
                if st["range"][0] <= ix < st["range"][1]: return st
            return c["styles"][0]
        lh = fs * 1.15; y0 = H / 2 - y * H / 2 - lh * len(lines) / 2; ix = 0
        for li, line in enumerate(lines):
            runs = []; cur = None
            for ch in line:
                st = style_at(ix); ix += 1
                key = (st["font"]["path"], tuple(st["fill"]["content"]["solid"]["color"]), st.get("size", 15))
                if cur and cur[0] == key: cur[1] += ch
                else: cur = [key, ch]; runs.append(cur)
            ix += 1
            fonts = [ImageFont.truetype(r[0][0], int(fs * r[0][2] / 15)) for r in runs]
            tw = sum(f.getlength(r[1]) for f, r in zip(fonts, runs)); x = (W - tw) / 2
            for f, r in zip(fonts, runs):
                col = tuple(int(v * 255) for v in r[0][1]) + (255,)
                dr.text((x, y0 + li * lh), r[1], font=f, fill=col, stroke_width=1, stroke_fill=(0, 0, 0, 160)); x += f.getlength(r[1])
        pth = os.path.join(tmp, f"t{len(ov):03d}.png"); img.save(pth)
        ov.append((pth, s["target_timerange"]["start"] / US, (s["target_timerange"]["start"] + s["target_timerange"]["duration"]) / US))
# ---- audio ----
ains, af = [], []
for t in d["tracks"]:
    if t["type"] != "audio": continue
    for s in t["segments"]:
        m = M[s["material_id"]][1]; p = lp(m["path"])
        if not os.path.exists(p): print("missing audio", p); continue
        st = s["target_timerange"]["start"] / US; du = s["target_timerange"]["duration"] / US; ss = s["source_timerange"]["start"] / US
        ains += ["-ss", f"{ss:.3f}", "-t", f"{du:.3f}", "-i", p]
        af.append((len(af), st, s.get("volume", 1.0)))
cmd = ["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", vid]
for p, a, b in ov: cmd += ["-i", p]
cmd += ains
fc = []; last = "0:v"
for j, (p, a, b) in enumerate(ov):
    fc.append(f"[{last}][{j + 1}:v]overlay=enable='between(t,{a:.3f},{b:.3f})'[o{j}]"); last = f"o{j}"
base = 1 + len(ov)
for j, st, vol in af:
    fc.append(f"[{base + j}:a]volume={vol},adelay={int(st * 1000)}|{int(st * 1000)}[a{j}]")
fc.append("".join(f"[a{j}]" for j, _, _ in af) + f"amix=inputs={len(af)}:normalize=0,atrim=0:{END:.3f}[aout]")
cmd += ["-filter_complex", ";".join(fc), "-map", f"[{last}]", "-map", "[aout]", "-c:v", "libx264", "-preset", "veryfast", "-crf", "24",
        "-c:a", "aac", "-b:a", "160k", "-t", f"{END:.3f}", out]
subprocess.run(cmd, check=True)
print("preview ->", out)
