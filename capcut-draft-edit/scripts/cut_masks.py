# Write CapCut "Remove background" masks for every cut-out clip (video material matting.flag == 3) of a project.
#   python cut_masks.py "<project name>"          (CapCut closed; used by build_sony2.py after it writes a copy)
# CapCut format (from the user's GO5 / 8 JBL projects, 12-08): <draft>/matting/<md5(abs video path, '/' slashes)>/2/
#   mask/<source us>     raw 256x448 uint8 alpha per frame (display orientation)
#   maskinfo/<source us> {"boundingBox": {left, top, right, bottom (0..1), width 256, height 448}}
#   mocf                 {"desc": {"num": N}, "data": "t1,t2,..."}     matting_result.json {"result_time_range": [{start, end}]}
import json, os, re, sys, subprocess, hashlib
import numpy as np
from PIL import Image
US = 1_000_000
ROOT = os.path.expandvars(r"%LOCALAPPDATA%\CapCut\User Data\Projects\com.lveditor.draft")
PH = re.compile(r"##_draftpath_placeholder_[0-9A-Fa-f-]+_##")
def frame_times(f, a, b):
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-read_intervals", f"{a / US:.3f}%{b / US:.3f}",
                          "-show_entries", "frame=best_effort_timestamp_time", "-of", "csv=p=0", f], capture_output=True, text=True).stdout
    ts = [int(round(float(x.split(",")[0]) * US)) for x in out.split() if x.split(",")[0].strip()]
    return sorted(t for t in set(ts) if a <= t <= b)
def run(name, margin=0.2):
    from rembg import new_session, remove
    D = os.path.join(ROOT, name); d = json.load(open(os.path.join(D, "draft_content.json"), encoding="utf-8"))
    V = {m["id"]: m for m in d["materials"]["videos"]}; jobs = {}
    for t in d["tracks"]:
        for s in t["segments"]:
            m = V.get(s["material_id"])
            if not m or m.get("matting", {}).get("flag") != 3: continue
            absf = (D + "/" + PH.sub("", m["path"]).lstrip("/\\")).replace("\\", "/")
            h = m["matting"]["path"].replace("/", "\\").split("\\")[-1]
            assert h == hashlib.md5(absf.encode("utf-8")).hexdigest(), ("hash", absf)
            st = s["source_timerange"]
            jobs.setdefault((absf, h), []).append((st["start"], st["duration"]))
    sess = new_session("isnet-general-use")
    import cv2, mediapipe as mp
    from mediapipe.tasks.python import vision, BaseOptions
    seg = vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(output_confidence_masks=True,
        base_options=BaseOptions(model_asset_path=os.path.expanduser(r"~\.claude\skills\effects\models\selfie_segmenter.tflite"))))
    for (absf, h), rngs in jobs.items():
        out = os.path.join(D, "matting", h, "2")
        for sub in ("mask", "maskinfo"): os.makedirs(os.path.join(out, sub), exist_ok=True)
        allts, res = [], []
        for ss, du in rngs:
            a, b = max(0, ss - int(margin * US)), ss + du + int(margin * US)
            pts = frame_times(absf, a, b); assert pts, ("no frames", absf, a, b)
            raw = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-ss", f"{pts[0] / US:.6f}", "-i", absf, "-frames:v", str(len(pts)),
                                  "-vf", "scale=540:960", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
            fr = np.frombuffer(raw, np.uint8).reshape(-1, 960, 540, 3); prev = None
            for i, t in enumerate(pts[:len(fr)]):
                m = np.asarray(remove(Image.fromarray(fr[i]), session=sess, only_mask=True).resize((256, 448), Image.BILINEAR), np.float32)
                m = np.clip((m - 25) * 1.35, 0, 255)               # firm up half-transparent bodies, drop faint halo
                # fill see-through holes (faces/dresses) with the person model's ERODED body, so its blocky edge never shows
                r = seg.segment(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(fr[i])))
                sb = (cv2.resize(np.squeeze(r.confidence_masks[0].numpy_view()), (256, 448)) > 0.5).astype(np.uint8)
                sb = cv2.erode(sb, np.ones((9, 9), np.uint8))
                m = np.maximum(m, cv2.GaussianBlur(sb.astype(np.float32) * 255, (5, 5), 0))
                # keep only the main person (largest blob + anything touching it): drops speakers/plates in the background
                n_, lab, st_, _ = cv2.connectedComponentsWithStats((m > 100).astype(np.uint8), 8)
                if n_ > 2:
                    keep = 1 + int(np.argmax(st_[1:, cv2.CC_STAT_AREA]))
                    big = cv2.dilate((lab == keep).astype(np.uint8), np.ones((7, 7), np.uint8)).astype(np.float32)
                    m = m * cv2.GaussianBlur(big, (9, 9), 0)
                if prev is not None: m = 0.65 * m + 0.35 * prev  # light temporal smoothing against edge flicker
                prev = m; mb = m.astype(np.uint8); mb.tofile(os.path.join(out, "mask", str(t)))
                ys, xs = np.nonzero(mb > 128)
                bb = ({"left": round(xs.min() / 256, 6), "top": round(ys.min() / 448, 6), "right": round((xs.max() + 1) / 256, 6),
                       "bottom": round((ys.max() + 1) / 448, 6)} if len(xs) else {"left": 0, "top": 0, "right": 0, "bottom": 0})
                bb.update({"width": 256, "height": 448})
                open(os.path.join(out, "maskinfo", str(t)), "w").write(json.dumps({"boundingBox": bb}, indent="\t"))
                allts.append(t)
            res.append({"end": pts[len(fr) - 1], "start": pts[0]})
            print("masks", name, os.path.basename(absf), len(fr), "frames", flush=True)
        allts = sorted(set(allts))
        open(os.path.join(out, "mocf"), "w").write(json.dumps({"desc": {"num": len(allts)}, "data": ",".join(map(str, allts))}, indent="\t"))
        json.dump({"result_time_range": res}, open(os.path.join(out, "matting_result.json"), "w"))
if __name__ == "__main__":
    for n in sys.argv[1:]: run(n)
