#!/bin/bash
# bash tools/render_chunks.sh [chunk_frames=120] [workers=4]   -> out/full.mp4 (video only, 30 fps, crf 17)
# Restart-safe: every finished chunk is kept (out/c_<from>_<to>.mp4). Run it again and only the missing chunks render.
# After changing a shot, delete the chunks that cover its frames (or all of out/) and run again.
cd "$(dirname "$0")/.."; CH=${1:-120}; N=${2:-4}; END=$(python3 -c "import json;print(json.load(open('story/tl.json'))['end'])"); F=${FRAMES:-$(python3 -c "print(round($END*30))")}; mkdir -p out   # FRAMES=90 = quick test of the first 3 s
one() { a=$1; b=$2; f=out/c_$(printf %05d $a)_$b.mp4; [ -s "$f" ] && exit 0; node render.js video out/tmp_$a.mp4 $a $b > out/log_$a.txt 2>&1 && mv out/tmp_$a.mp4 "$f"; }
export -f one
for ((a=0; a<F; a+=CH)); do b=$((a+CH)); [ $b -gt $F ] && b=$F; echo "$a $b"; done | xargs -P $N -L 1 bash -c 'one $0 $1'
grep -l "PAGEERR" out/log_*.txt 2>/dev/null && echo "^ page errors in these logs"
ls out/c_*.mp4 | sort | sed "s|out/|file '|;s|$|'|" > out/list.txt
n=$(ls out/c_*.mp4 | wc -l); need=$(( (F+CH-1)/CH )); [ $n -eq $need ] || { echo "MISSING chunks: $n / $need (run again)"; exit 1; }
ffmpeg -nostdin -v error -y -f concat -safe 0 -i out/list.txt -c copy out/full.mp4
echo "frames: $(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 out/full.mp4) / $F"
