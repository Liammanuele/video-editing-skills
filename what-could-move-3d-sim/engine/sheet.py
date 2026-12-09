"""python3 sheet.py <stills_dir> <out.jpg> [cols=6]  -> contact sheet of t*.jpg sorted by time (to review shots before rendering)"""
import sys, glob, os
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]; cols = int(sys.argv[3]) if len(sys.argv) > 3 else 6
fs = sorted(glob.glob(f'{d}/t*.jpg'), key=lambda f: float(os.path.basename(f)[1:-4]))
w, h = 360, 640; rows = (len(fs) + cols - 1) // cols; c = Image.new('RGB', (cols * w, rows * h), 'black'); dr = ImageDraw.Draw(c)
for i, f in enumerate(fs):
    x, y = (i % cols) * w, (i // cols) * h; c.paste(Image.open(f).resize((w, h)), (x, y)); dr.text((x + 8, y + 8), os.path.basename(f)[1:-4] + ' s', fill='yellow')
c.save(out, quality=85); print(out, len(fs), 'frames')
