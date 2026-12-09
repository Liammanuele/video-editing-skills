#!/bin/bash
# bash tools/review.sh [pos=0.6] [dir=out/review]   -> one still per shot (at pos of the shot's length) + contact sheets <dir>/sheet_N.jpg
# Look at EVERY sheet before the full render. Run twice (0.2 and 0.7) to see the start and the end of each move.
cd "$(dirname "$0")/.."; POS=${1:-0.6}; D=${2:-out/review}; mkdir -p "$D"
node render.js review "$D" $POS | grep -v "^t " ; python3 - "$D" <<'PY'
import glob, os, sys, subprocess
d = sys.argv[1]; fs = sorted(glob.glob(d + '/t*.jpg'), key=lambda f: float(os.path.basename(f)[1:-4]))
for i in range(0, len(fs), 8): subprocess.run(['python3', 'tools/sheet.py', f'{d}/sheet_{i // 8}.jpg', '880'] + fs[i:i + 8], check=True)
print(len(fs), 'stills ->', d)
PY
