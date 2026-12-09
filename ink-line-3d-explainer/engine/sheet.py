# Tile preview frames into one contact sheet: python3 sheet.py preview_dir out.jpg [cols]
import sys, os, glob
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]; cols = int(sys.argv[3]) if len(sys.argv) > 3 else 6
fs = sorted(glob.glob(os.path.join(d, 't*.jpg'))); w, h = 270, 480
rows = (len(fs) + cols - 1) // cols; S = Image.new('RGB', (cols * w, rows * (h + 28)), (20, 19, 17)); D = ImageDraw.Draw(S)
for i, f in enumerate(fs):
    x, y = (i % cols) * w, (i // cols) * (h + 28)
    S.paste(Image.open(f).resize((w, h)), (x, y + 28)); D.text((x + 6, y + 8), os.path.basename(f)[1:-4] + ' s', fill=(237, 233, 219))
S.save(out, quality=88); print(out, len(fs), 'frames')
