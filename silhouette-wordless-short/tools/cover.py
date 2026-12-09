#!/usr/bin/env python3
"""tools/cover.py <project> <video.mp4> <out.jpg> — frame at project.json cover.t + big serif title + orange sub."""
import sys, os, json, subprocess
from PIL import Image, ImageDraw, ImageFont, ImageFilter
P, V, O = sys.argv[1:4]; F = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'engine', 'fonts')
cfg = json.load(open(os.path.join(P, 'project.json'))); cv = cfg.get('cover', {})
tmp = O + '.png'; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(cv.get('t', 1)), '-i', V, '-frames:v', '1', tmp], check=True)
im = Image.open(tmp).convert('RGB'); os.remove(tmp)
f1 = ImageFont.truetype(os.path.join(F, 'Trirong-Regular.ttf'), 190); f2 = ImageFont.truetype(os.path.join(F, 'Mali-Bold.ttf'), 62)
x, y = cv.get('x', 120), cv.get('y', 330); title, sub = cv.get('title', cfg['name']), cv.get('sub', '')
sh = Image.new('L', im.size, 0); ds = ImageDraw.Draw(sh); ds.text((x, y), title, font=f1, fill=200); ds.text((x + 10, y + 270), sub, font=f2, fill=200)
im.paste((10, 8, 6), (0, 0), sh.filter(ImageFilter.GaussianBlur(14)))
d = ImageDraw.Draw(im); d.text((x, y), title, font=f1, fill=(250, 246, 236))
d.text((x + 10, y + 270), sub, font=f2, fill=(243, 162, 79), stroke_width=4, stroke_fill=(35, 26, 18))
im.save(O, quality=90); print('cover', O)
