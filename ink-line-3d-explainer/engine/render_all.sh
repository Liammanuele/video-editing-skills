#!/bin/bash
# Full render: build -> 30 fps frames on N parallel workers -> concat -> audio.py -> -14 LUFS -> 2 mp4 + cover
# bash render_all.sh WORK NAME [WORKERS=4]      outputs: WORK/out/NAME.mp4, NAME-no-music.mp4, NAME-cover.jpg
set -e
ENG=$(cd "$(dirname "$0")" && pwd); WORK=$(cd "$1" && pwd); NAME=${2:-video}; NW=${3:-4}
cd "$WORK"
python3 "$ENG/build.py" "$WORK"
TOTAL=$(python3 -c "import re;print(re.search(r'TOTAL=([\d.]+)',open('lines.js',encoding='utf-8').read()).group(1))")
FR=$(python3 -c "import math;print(math.ceil($TOTAL*30))")
mkdir -p chunks out; rm -f chunks/c*.mp4 chunks/list.txt
echo "frames: $FR  workers: $NW"
for i in $(seq 0 $((NW-1))); do
  s=$((FR*i/NW)); e=$((FR*(i+1)/NW))
  node render.js video chunks/c$i.mp4 $s $e > chunks/c$i.log 2>&1 &
done
wait   # waits only for this script's own render jobs (never pgrep/pkill on "node render")
if grep -l "^ERR" chunks/c*.log; then echo "page errors - see chunks/*.log"; exit 1; fi
for i in $(seq 0 $((NW-1))); do echo "file 'c$i.mp4'" >> chunks/list.txt; done
ffmpeg -v error -y -f concat -safe 0 -i chunks/list.txt -c copy video.mp4
PYTHONPATH="$ENG" python3 audio.py
for m in music nomusic; do
  python3 "$ENG/loudnorm.py" mix-$m-raw.wav mix-$m.m4a
done
ffmpeg -v error -y -i video.mp4 -i mix-music.m4a -map 0:v -map 1:a -c copy -shortest -movflags +faststart "out/$NAME.mp4"
ffmpeg -v error -y -i video.mp4 -i mix-nomusic.m4a -map 0:v -map 1:a -c copy -shortest -movflags +faststart "out/$NAME-no-music.mp4"
node render.js cover "out/$NAME-cover.jpg"
ffmpeg -i "out/$NAME.mp4" -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1
ls -la out
