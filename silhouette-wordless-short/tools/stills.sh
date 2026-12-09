#!/usr/bin/env bash
# tools/stills.sh <project> [step=2]  -> <project>/out/stills/sheet.jpg (contact sheet every <step> s) + timeline.json
set -e
HERE="$(cd "$(dirname "$0")/.." && pwd)"; P="$(cd "$1" && pwd)"; STEP=${2:-2}
DUR=$(node "$HERE/engine/render.js" "$P" --info | python3 -c "import json,sys;print(json.load(sys.stdin)['dur'])")
TS=$(python3 -c "print(','.join(str(round(t*$STEP+.5,2)) for t in range(int($DUR/$STEP))))")
rm -rf "$P/out/stills"; node "$HERE/engine/render.js" "$P" --stills "$TS" "$P/out/stills"
python3 - "$P/out/stills" <<'P'
import sys, glob, os; from PIL import Image, ImageDraw
d = sys.argv[1]; fs = sorted(glob.glob(d + '/t*.jpg'), key=lambda f: float(os.path.basename(f)[1:-4]))
cols = 5; rows = (len(fs) + cols - 1) // cols; sh = Image.new('RGB', (384 * cols, 216 * rows))
for i, f in enumerate(fs):
    im = Image.open(f).resize((384, 216)); ImageDraw.Draw(im).text((6, 4), os.path.basename(f)[1:-4] + 's', fill=(255, 230, 0)); sh.paste(im, ((i % cols) * 384, (i // cols) * 216))
sh.save(d + '/sheet.jpg', quality=85); print(d + '/sheet.jpg')
P
