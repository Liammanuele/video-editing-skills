#!/usr/bin/env python3
"""Burn brow-tattoo text layers onto base.mp4 -> video.mp4 (default text look).
usage: text_brow.py project.json [--snap 0.3,3.6]
Layers:
  main  = Itim faux-bold, cream-yellow (250,242,150) fill + brown (92,52,40) 7 px outline + soft drop shadow, typed in
          grapheme by grapheme, left aligned at x 64, y 1290 (~67 %), right 15 % kept free for TikTok buttons
  sub   = pink (255,95,165) + white 7 px outline, typed 0.04 s/cluster under the main line
  deco  = vector hearts + bow pop in (overshoot) when the line is complete
  exit  = fade + 25 px drop in the last 0.12 s
Extra layers: "neon" opener (red glowing circle that draws itself around the subject at 0.00,
pairs with the ding), "sparkles" [[t,x,y,scale]], "cart" icon in front of a main line (icon: "cart").
project.json keys: font, captions[{start,end,main,subs:[[t,text]],deco,icon,instant}], neon{start,end,x,y,r,path}, sparkles."""
import json, os, re, subprocess, sys, math, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
PJ = os.path.abspath(sys.argv[1]); ROOT = os.path.dirname(PJ); P = json.load(open(PJ)); SK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H = 1080, 1920; FPS = P.get('fps', 30); DUR = P['total']
FONT = os.path.join(ROOT, P.get('font', '../../fonts/Itim-Regular.ttf'))
CREAM = (250, 242, 150); PINK = (255, 95, 165); WHITE = (255, 255, 255); BROWN = (92, 52, 40)
X0 = 64; Y_MAIN = P.get('caption_y', 1290); MAIN_SZ, SUB_SZ = 112, 74
CL = re.compile(r'.[ัิ-ฺ็-๎]*'); clusters = lambda s: CL.findall(s)
def clamp(v): return min(max(v, 0.0), 1.0)
def back(u, s=1.9): u = clamp(u) - 1; return 1 + u * u * ((s + 1) * u + s)

def text_img(txt, size, fill, outline, ow, bold=3, shadow=True):
    f = ImageFont.truetype(FONT, size); bb = f.getbbox(txt or ' ', stroke_width=ow); pad = ow + 24
    im = Image.new('RGBA', (bb[2] - bb[0] + pad * 2, int(size * 1.75) + pad), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    x, y = pad - bb[0], pad // 2 + int(size * .1)
    d.text((x, y), txt, font=f, fill=outline + (255,), stroke_width=ow, stroke_fill=outline + (255,))
    d.text((x, y), txt, font=f, fill=fill + (255,), stroke_width=bold, stroke_fill=fill + (255,))
    if shadow:
        a = im.split()[3].filter(ImageFilter.GaussianBlur(7)); sh = Image.new('RGBA', im.size, (60, 20, 30, 0))
        sh.putalpha(a.point(lambda v: int(v * .45))); base = Image.new('RGBA', im.size, (0, 0, 0, 0))
        base.alpha_composite(sh, (0, 5)); base.alpha_composite(im); im = base
    return im
def fit(txt, size, maxw):
    while size > 40 and ImageFont.truetype(FONT, size).getlength(txt) > maxw: size -= 4
    return size
_c = {}
def typed(txt, n, kind):
    k = (txt, n, kind)
    if k not in _c:
        part = ''.join(clusters(txt)[:n])
        _c[k] = text_img(part, fit(txt, MAIN_SZ, W - X0 - 170), CREAM, BROWN, 7) if kind == 'main' else \
                text_img(part, fit(txt, SUB_SZ, W - X0 - 260), PINK, WHITE, 7, bold=2)
    return _c[k]
def png(name, size):
    im = Image.open(os.path.join(SK, 'stickers', name + '.png')).convert('RGBA'); return im.resize((size, int(size * im.height / im.width)), Image.LANCZOS)
HEART, HEART2, BOW, SPK, SPKF = png('heart', 96), png('heart2', 84), png('bow', 130), png('sparkle', 150), png('sparkle-face', 170)
def cart_img(s=118):
    k = 4; Z = s * k; im = Image.new('RGBA', (Z, Z), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for col, w in ((BROWN, 0.16), (CREAM, 0.08)):
        c = col + (255,); lw = int(Z * w)
        d.line([(0.08 * Z, 0.2 * Z), (0.24 * Z, 0.2 * Z), (0.36 * Z, 0.68 * Z), (0.86 * Z, 0.68 * Z)], fill=c, width=lw, joint='curve')
        d.rounded_rectangle([0.30 * Z - lw / 3, 0.30 * Z - lw / 3, 0.92 * Z + lw / 3, 0.58 * Z + lw / 3], int(0.06 * Z), fill=c)
        for x in (0.42, 0.80): d.ellipse([(x - 0.07) * Z - lw / 3, 0.76 * Z - lw / 3, (x + 0.07) * Z + lw / 3, 0.90 * Z + lw / 3], fill=c)
    return im.resize((s, s), Image.LANCZOS)
CART = cart_img()

def blit(L, img, x, y, alpha=1.0, scale=1.0, rot=0.0):
    if alpha <= 0.01 or scale <= 0.01: return
    if scale != 1.0: img = img.resize((max(1, int(img.width * scale)), max(1, int(img.height * scale))), Image.LANCZOS)
    if rot: w0, h0 = img.size; img = img.rotate(rot, resample=Image.BICUBIC, expand=True); x -= (img.width - w0) / 2; y -= (img.height - h0) / 2
    if alpha < 1: img = img.copy(); img.putalpha(img.split()[3].point(lambda v: int(v * alpha)))
    L.alpha_composite(img, (int(round(x)), int(round(y)))) if 0 <= x and 0 <= y and x + img.width <= W and y + img.height <= H else _clip(L, img, int(round(x)), int(round(y)))
def _clip(L, img, x, y):
    xa, ya = max(0, -x), max(0, -y); xb, yb = min(img.width, W - x), min(img.height, H - y)
    if xa < xb and ya < yb: L.alpha_composite(img.crop((xa, ya, xb, yb)), (x + xa, y + ya))
def scaled(img, s, cx, cy):  # scale around centre
    return img, cx - img.width * s / 2, cy - img.height * s / 2

def caption(L, c, t):
    a, b = c['start'], c['end']
    if not a <= t < b: return
    out, dy = 1.0, 0
    if b - t < .12 and b < DUR - .05: out = (b - t) / .12; dy = 25 * (1 - out)
    x0 = X0 + (130 if c.get('icon') == 'cart' else 0)
    cm = clusters(c['main']); spd = min(.045, .55 / len(cm)); n = len(cm) if c.get('instant') else min(len(cm), int((t - a) / spd) + 1)
    im = typed(c['main'], n, 'main'); blit(L, im, x0 - 24, Y_MAIN - im.height / 2 + dy, out)
    if c.get('icon') == 'cart': blit(L, CART, X0 - 10, Y_MAIN - CART.height / 2 + dy, out, back((t - a) / .3), rot=6 * math.sin(t * 5))
    sub = None
    for st, txt in c.get('subs', []):
        if t >= st: sub = (st, txt)
    sy = Y_MAIN + 92
    if sub:
        st, txt = sub; cs = clusters(txt); n2 = min(len(cs), int((t - st) / .04) + 1); im2 = typed(txt, n2, 'sub')
        sx = X0 + (60 if c.get('deco') else 0); blit(L, im2, sx - 24, sy - im2.height / 2 + dy, out)
        if c.get('deco') and n2 == len(cs):
            full = typed(txt, len(cs), 'sub'); u = t - st - len(cs) * .04
            for k, (ix, iy, img) in enumerate([(X0 - 44, sy - 52, HEART), (X0 + 4, sy - 10, HEART2)]):
                blit(L, img, ix, iy + dy, out, back((u - .06 * k) / .3) * (.75 if k else 1), rot=(-14 if k else 10) + 4 * math.sin(t * 5 + k))
            blit(L, BOW, sx + full.width - 30, sy - 70 + dy, out, back((u - .12) / .3), rot=8 * math.sin(t * 4))
    elif c.get('deco') and n == len(cm):
        full = typed(c['main'], len(cm), 'main'); u = t - a - len(cm) * spd
        blit(L, BOW, x0 + full.width - 50, Y_MAIN - 120 + dy, out, back(u / .3), rot=8 * math.sin(t * 4))
        blit(L, HEART2, x0 + full.width - 70, Y_MAIN + 20 + dy, out, back((u - .08) / .3) * .8, rot=-12)

def track(n, t):
    p = n.get('path')
    if not p: return n['x'], n['y']
    if t <= p[0][0]: return p[0][1], p[0][2]
    if t >= p[-1][0]: return p[-1][1], p[-1][2]
    for (t0, x0, y0), (t1, x1, y1) in zip(p, p[1:]):
        if t0 <= t <= t1: q = (t - t0) / max(1e-6, t1 - t0); q = q * q * (3 - 2 * q); return x0 + (x1 - x0) * q, y0 + (y1 - y0) * q
def neon(L, n, t):  # neon circle draw-on (canvas pixels)
    if not n['start'] <= t < n['end']: return
    u = t - n['start']; q = clamp(u / n.get('draw', 0.45)); q = 0.15 + 0.85 * (1 - (1 - q) ** 3); o = clamp((n['end'] - t) / 0.18)
    cx, cy = track(n, t); r = n.get('r', 300) * (1 + 0.03 * math.sin(u * 9) * (q >= 1)); wd = n.get('width', 12)
    col = tuple(n.get('color', [255, 40, 60])); pad = int(wd * 6); box = int(2 * r + 2 * pad)
    lay = Image.new('RGBA', (box, box), (0, 0, 0, 0)); d = ImageDraw.Draw(lay); a0 = -90; sweep = 360 * q; bb = [pad, pad, pad + 2 * r, pad + 2 * r]
    d.arc(bb, a0, a0 + sweep, fill=col + (255,), width=int(wd * 2.4)); glow = lay.filter(ImageFilter.GaussianBlur(wd * 1.6))
    core = Image.new('RGBA', lay.size, (0, 0, 0, 0)); dc = ImageDraw.Draw(core); dc.arc(bb, a0, a0 + sweep, fill=col + (255,), width=wd)
    dc.arc([bb[0] + wd * .3, bb[1] + wd * .3, bb[2] - wd * .3, bb[3] - wd * .3], a0, a0 + sweep, fill=(255, 235, 235, 255), width=max(2, wd // 3))
    lay = Image.alpha_composite(Image.alpha_composite(glow, glow), core)
    if q < 1:
        ang = math.radians(a0 + sweep); px, py = pad + r + r * math.cos(ang), pad + r + r * math.sin(ang)
        tip = Image.new('RGBA', lay.size, (0, 0, 0, 0)); ImageDraw.Draw(tip).ellipse([px - wd * 1.6, py - wd * 1.6, px + wd * 1.6, py + wd * 1.6], fill=WHITE + (255,))
        lay = Image.alpha_composite(lay, tip.filter(ImageFilter.GaussianBlur(wd * .8)))
    if o < 1: lay.putalpha(lay.split()[3].point(lambda v: int(v * o)))
    _clip(L, lay, int(cx - r - pad), int(cy - r - pad))
def sparkle(L, t0, x, y, s, t):
    d = t - t0
    if not 0 <= d <= .75: return
    k = math.sin(math.pi * d / .75); img = SPKF if s >= .45 else SPK; sc = (s + .25) * (.5 + .6 * k)
    blit(L, img.resize((max(1, int(img.width * sc)), max(1, int(img.height * sc)))), x - img.width * sc / 2, y - img.height * sc / 2, k, rot=d * 60)

def layer(t):
    L = Image.new('RGBA', (W, H), (0, 0, 0, 0)); hit = False
    if P.get('neon') and P['neon']['start'] <= t < P['neon']['end']: neon(L, P['neon'], t); hit = True
    for c in P.get('captions', []):
        if c['start'] <= t < c['end']: caption(L, c, t); hit = True
    for s in P.get('sparkles', []):
        if 0 <= t - s[0] <= .75: sparkle(L, *s, t); hit = True
    return L if hit else None

def frame(t):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t), '-i', os.path.join(ROOT, 'base.mp4'), '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], capture_output=True).stdout
    return Image.frombytes('RGBA', (W, H), raw)
if len(sys.argv) > 2 and sys.argv[2] == '--snap':
    for t in map(float, sys.argv[3].split(',')):
        bg = frame(t); l = layer(t); bg = Image.alpha_composite(bg, l) if l else bg
        bg.convert('RGB').resize((360, 640)).save(os.path.join(ROOT, f'snap_{t}.png')); print('snap', t)
    sys.exit()
dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', os.path.join(ROOT, 'base.mp4'), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p', os.path.join(ROOT, 'video.mp4')], stdin=subprocess.PIPE)
n = 0
while True:
    buf = dec.stdout.read(W * H * 3)
    if len(buf) < W * H * 3: break
    l = layer(n / FPS)
    if l is None: enc.stdin.write(buf)
    else:
        fr = np.frombuffer(buf, np.uint8).reshape(H, W, 3).astype(np.float32); la = np.asarray(l).astype(np.float32); al = la[..., 3:] / 255
        enc.stdin.write((fr * (1 - al) + la[..., :3] * al).astype(np.uint8).tobytes())
    n += 1
enc.stdin.close(); enc.wait(); print('video.mp4 frames', n)
