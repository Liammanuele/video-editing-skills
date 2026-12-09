#!/usr/bin/env python3
"""cute-pastel-product-review-short engine (cute pastel review style).
usage: render.py project.json [out.mp4]            -> video only (audio.py mixes the sound)
       render.py project.json --stills 1.0,6.5,..  -> preview_<t>.png contact sheet in the project folder
project.json: see SKILL.md (cuts, shots, overlays, starwipe, sparkles, keytimes)."""
import json, sys, subprocess, math, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from timing import Timing

SKILL = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TM = Timing(sys.argv[1]); P = TM.P; ROOT = TM.root
W, H, FPS = 1080, 1920, P.get("fps", 30)
F = lambda n, s: ImageFont.truetype(os.path.join(SKILL, "assets", "fonts", n), s)
PINK = tuple(P.get("pink", (255, 170, 205))); PINK_D = tuple(P.get("pink_dark", (236, 92, 150))); INK = (60, 52, 70)
END = TM.end; cuts = TM.cuts + [END] if len(TM.cuts) == len(P["shots"]) else TM.cuts
assert len(cuts) == len(P["shots"]) + 1, "cuts must have one entry per shot (end is appended automatically)"
shots = [(cuts[k], cuts[k + 1], sh["src"], sh["in"], sh["out"], sh) for k, sh in enumerate(P["shots"])]

class Reader:
    """streams one shot's source span, retimed to the shot length, at output fps"""
    def __init__(self, src, a, b, dur):
        k = dur / (b - a)
        self.p = subprocess.Popen(["ffmpeg", "-v", "error", "-ss", f"{a:.3f}", "-to", f"{b:.3f}", "-i", os.path.join(ROOT, P.get("src_dir", "src"), src + ".mp4"),
              "-vf", f"setpts=(PTS-STARTPTS)*{k:.5f},fps={FPS}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
        self.last = None
    def next(self):
        buf = self.p.stdout.read(W * H * 3)
        if len(buf) == W * H * 3: self.last = np.frombuffer(buf, np.uint8).reshape(H, W, 3)
        return self.last
CUR = {"k": None, "r": None}

def ease(x): x = min(max(x, 0), 1); return 1 - (1 - x) ** 3

def shot_frame(t):
    for (t0, t1, src, a, b, z) in shots:
        if t0 <= t < t1: break
    u = (t - t0) / (t1 - t0)
    if CUR["k"] != t0:
        if CUR["r"]: CUR["r"].p.kill()
        CUR["k"] = t0; CUR["r"] = Reader(src, a, b, t1 - t0)
    img = Image.fromarray(CUR["r"].next())
    s, cx, cy = 1.0, .5, .5
    zk = z.get("zoom", "drift"); cx, cy = z.get("cx", .5), z.get("cy", .5)
    if zk == "drift": s = 1.0 + z.get("amount", .035) * u
    elif zk == "punch":  # fast punch-in at the shot start (pair with breast-twitch)
        s = 1.0 + z.get("amount", .22) * ease(u / .12)
    elif zk == "push":   # slow push towards a detail (e.g. FDA number)
        s = z.get("from", 1.08) + (z.get("to", 1.38) - z.get("from", 1.08)) * ease(u / .7)
    elif zk == "none": s = 1.0
    if s != 1.0:
        w, h = W / s, H / s
        x0 = min(max(cx * W - w / 2, 0), W - w); y0 = min(max(cy * H - h / 2, 0), H - h)
        img = img.resize((W, H), Image.LANCZOS, box=(x0, y0, x0 + w, y0 + h))
    return img, (t0, t1)

# ---------------- graphics helpers -------------
def text_img(txt, font, fill, stroke=0, sc=(255, 255, 255), shadow=None):
    b = font.getbbox(txt, stroke_width=stroke)
    pad = 30; w, h = b[2] - b[0] + pad * 2, b[3] - b[1] + pad * 2
    im = Image.new("RGBA", (w, h))
    d = ImageDraw.Draw(im)
    if shadow:
        sh = Image.new("RGBA", (w, h)); ImageDraw.Draw(sh).text((pad - b[0] + shadow[0], pad - b[1] + shadow[1]), txt, font=font, fill=shadow[2], stroke_width=stroke, stroke_fill=shadow[2])
        im = Image.alpha_composite(im, sh.filter(ImageFilter.GaussianBlur(shadow[3]))); d = ImageDraw.Draw(im)
    d.text((pad - b[0], pad - b[1]), txt, font=font, fill=fill, stroke_width=stroke, stroke_fill=sc)
    return im

def hstack(parts, gap=10):
    w = sum(p.width for p in parts) + gap * (len(parts) - 1); h = max(p.height for p in parts)
    im = Image.new("RGBA", (w, h)); x = 0
    for p in parts: im.alpha_composite(p, (x, (h - p.height) // 2)); x += p.width + gap
    return im

def star(size, col, pts=4, inner=.32):
    im = Image.new("RGBA", (size, size)); d = ImageDraw.Draw(im); c = size / 2
    poly = []
    for k in range(pts * 2):
        r = c * (1 if k % 2 == 0 else inner); a = math.pi * k / pts - math.pi / 2
        poly.append((c + r * math.cos(a), c + r * math.sin(a)))
    d.polygon(poly, fill=col); return im

def title(l1, l2_parts, l2_font=88):
    """title: white rounded Thai, dark thin outline; pink keyword white stroke"""
    f1 = F("Mitr-Bold.ttf", 92); f2 = F("Mitr-Bold.ttf", l2_font)
    a = text_img(l1, f1, (255, 255, 255), 5, INK, (0, 4, (0, 0, 0, 90), 6))
    parts = []
    for txt, pink in l2_parts:
        parts.append(text_img(txt, f2, PINK if pink else (255, 255, 255), 7 if pink else 5,
                              (255, 255, 255) if pink else INK, (0, 4, (0, 0, 0, 90), 6)))
    b = hstack(parts, -40)
    w = max(a.width, b.width); im = Image.new("RGBA", (w, a.height + b.height - 70))
    im.alpha_composite(a, ((w - a.width) // 2, 0)); im.alpha_composite(b, ((w - b.width) // 2, a.height - 70))
    return im

def caption(txt, size=56):  # small thin white feature caption, soft shadow
    return text_img(txt, F("Prompt-Medium.ttf", size), (255, 255, 255), 3, INK, (0, 3, (0, 0, 0, 120), 4))

def bubble(txt, size=50, fill=(255, 255, 255), col=INK, tail=True, font="Mali-Bold.ttf"):
    t = text_img(txt, F(font, size), col)
    w, h = t.width + 20, t.height + 4
    im = Image.new("RGBA", (w + 20, h + 46)); d = ImageDraw.Draw(im)
    sh = Image.new("RGBA", im.size); ImageDraw.Draw(sh).rounded_rectangle((10, 14, w + 10, h + 14), 44, fill=(0, 0, 0, 70))
    im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(7)))
    d.rounded_rectangle((10, 8, w + 10, h + 8), 44, fill=fill)
    if tail: d.polygon([(60, h + 4), (100, h + 4), (52, h + 40)], fill=fill)
    im.alpha_composite(t, (20, 8)); return im

def note(lines_, size=44):  # cream sticky note + black binder clip, tilted
    ts = [text_img(x, F("Mali-Bold.ttf", size), INK) for x in lines_]
    w = max(t.width for t in ts) + 30; h = sum(t.height - 26 for t in ts) + 60
    im = Image.new("RGBA", (w + 40, h + 80)); d = ImageDraw.Draw(im)
    sh = Image.new("RGBA", im.size); ImageDraw.Draw(sh).rectangle((24, 50, w + 24, h + 50), fill=(0, 0, 0, 80))
    im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(8)))
    d.rectangle((16, 40, w + 16, h + 40), fill=(255, 248, 228))
    y = 70
    for t in ts: im.alpha_composite(t, (30, y - 30)); y += t.height - 26
    cx = (w + 32) // 2  # binder clip
    d.rounded_rectangle((cx - 50, 22, cx + 50, 58), 6, fill=(30, 30, 34))
    d.arc((cx - 36, 0, cx - 6, 40), 180, 360, fill=(120, 120, 128), width=5)
    d.arc((cx + 6, 0, cx + 36, 40), 180, 360, fill=(120, 120, 128), width=5)
    s2 = star(34, (150, 200, 240)); im.alpha_composite(s2, (w - 30, h + 10))
    return im.rotate(6, Image.BICUBIC, expand=True)

def stamp(txt, size=120, col=PINK_D):  # scalloped white stamp badge
    im = Image.new("RGBA", (size, size)); d = ImageDraw.Draw(im); c = size / 2
    poly = [(c + (c - 4 - (6 if k % 2 else 0)) * math.cos(math.pi * k / 12), c + (c - 4 - (6 if k % 2 else 0)) * math.sin(math.pi * k / 12)) for k in range(24)]
    sh = Image.new("RGBA", im.size); ImageDraw.Draw(sh).polygon([(x, y + 4) for x, y in poly], fill=(0, 0, 0, 70))
    im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(4)))
    d.polygon(poly, fill=(255, 255, 255)); d.ellipse((c * .32, c * .32, c * 1.68, c * 1.68), outline=(255, 205, 225), width=4)
    f = F("Mitr-Bold.ttf", int(size * (.42 if len(txt) < 3 else .34)))
    t = text_img(txt, f, col); im.alpha_composite(t, (int(c - t.width / 2), int(c - t.height / 2) + 2))
    return im

OV = []  # (t0, t1, img, x_center, y_center, anim)
def add(t0, t1, img, x, y, anim="pop"): OV.append((TM.t(t0), TM.t(t1), img, x, y, anim))
for o in P.get("overlays", []):
    k = o["type"]
    if k == "title":
        img = title(o.get("l1", ""), [tuple(p) for p in o["l2"]], o.get("size2", 110)); anim = "pop"
    elif k == "caption": img = caption(o["text"], o.get("size", 56)); anim = "type"
    elif k == "bubble": img = bubble(o["text"], o.get("size", 50), tuple(o.get("fill", (255, 255, 255)))); anim = "pop"
    elif k == "note": img = note(o["lines"], o.get("size", 44)); anim = "pop"
    elif k == "stamp": img = stamp(o["text"], o.get("size", 150)); anim = "pop"
    else: raise SystemExit("unknown overlay type " + k)
    add(o["t0"], o["t1"], img, o.get("x", 540), o.get("y", 250), o.get("anim", anim))
STARWIPE = TM.t(P["starwipe"]) if P.get("starwipe") is not None else -99
SPARK = [(TM.t(s["t0"]), TM.t(s["t1"]), s["pts"]) for s in P.get("sparkles", [])]

def paste_anim(base, img, x, y, u_in, u_out, anim):
    if anim == "pop":
        k = min(u_in / 0.23, 1)
        s = (k * 1.12) if k < .7 else 1.12 - .12 * (k - .7) / .3
        s = max(s, .01) * (1 - ease(u_out))
        if s < .02: return
        im = img.resize((max(1, int(img.width * s)), max(1, int(img.height * s))), Image.BICUBIC)
    else:  # typewriter: left-to-right reveal over 0.35 s
        k = min(u_in / .35, 1); im = img.copy()
        if k < 1:
            m = Image.new("L", im.size, 0); ImageDraw.Draw(m).rectangle((0, 0, int(im.width * k), im.height), fill=255)
            a = im.getchannel("A"); im.putalpha(Image.fromarray(np.minimum(np.array(a), np.array(m))))
        if u_out > 0: im.putalpha(im.getchannel("A").point(lambda v: int(v * (1 - u_out))))
    base.alpha_composite(im, (int(x - im.width / 2), int(y - im.height / 2)))

def render(out):
    n = int(END * FPS)
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
                          "-i", "-", "-c:v", "libx264", "-crf", "17", "-preset", "medium", "-pix_fmt", "yuv420p",
                          "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", out], stdin=subprocess.PIPE)
    big = star(900, (255, 182, 214, 255), 5, .45)
    for i in range(n):
        t = i / FPS
        img, _ = shot_frame(t); base = img.convert("RGBA")
        for (t0, t1, im, x, y, anim) in OV:
            if t0 <= t < t1:
                paste_anim(base, im, x, y, t - t0, max(0, (t - (t1 - .12)) / .12), anim)
        for (t0, t1, pts) in SPARK:
            if t0 <= t < t1:
                for j, (x, y, s) in enumerate(pts):
                    a = .55 + .45 * math.sin(t * 7 + j * 1.9)
                    st = star(int(s * (0.8 + .3 * a)), (255, 255, 255, int(255 * a)))
                    base.alpha_composite(st, (int(x - st.width / 2), int(y - st.height / 2)))
        dt = t - (STARWIPE - .2)
        if 0 <= dt < .4:  # star pops big over the cut then shrinks away
            k = dt / .4; s = math.sin(k * math.pi) * 1.15
            if s > .02:
                st = big.resize((int(900 * s), int(900 * s)), Image.BICUBIC).rotate(k * 40, Image.BICUBIC)
                base.alpha_composite(st, (int(540 - st.width / 2), int(860 - st.height / 2)))
        p.stdin.write(base.convert("RGB").tobytes())
    p.stdin.close(); p.wait()

if __name__ == "__main__":
    json.dump({"cuts": cuts, "starwipe": STARWIPE, "end": END}, open(os.path.join(ROOT, "cuts.json"), "w"))
    if len(sys.argv) > 3 and sys.argv[2] == "--stills":
        ims = []
        for t in map(float, sys.argv[3].split(",")):
            CUR["k"] = None
            img, _ = shot_frame(t); base = img.convert("RGBA")
            for (t0, t1, im, x, y, anim) in OV:
                if t0 <= t < t1: paste_anim(base, im, x, y, t - t0, 0, anim)
            ims.append(base.convert("RGB").resize((360, 640)))
        cols = min(5, len(ims)); S = Image.new("RGB", (360 * cols, 640 * ((len(ims) + cols - 1) // cols)))
        for i, im in enumerate(ims): S.paste(im, ((i % cols) * 360, (i // cols) * 640))
        S.save(os.path.join(ROOT, "preview_stills.jpg")); print("preview_stills.jpg")
    else:
        render(sys.argv[2] if len(sys.argv) > 2 else os.path.join(ROOT, "video.mp4")); print("video ok")
# build vpa0fh3bg7
