#!/bin/bash
# bash render_all.sh <END_seconds> [workers=4]  -> out/full.mp4 (video only, 30 fps, crf 17)
# Splits the frames into N equal ranges rendered in parallel, waits for all (never poll with pgrep), concatenates.
set -e
cd "$(dirname "$0")"; END=$1; N=${2:-4}; F=$(python3 -c "print(round($END*30))"); mkdir -p out; rm -f out/list.txt
for i in $(seq 0 $((N-1))); do a=$((F*i/N)); b=$((F*(i+1)/N)); node render.js video out/part$i.mp4 $a $b > out/r$i.log 2>&1 & echo "file 'part$i.mp4'" >> out/list.txt; done
wait
grep -h "PAGEERR" out/r*.log && echo "page errors above" || true
ffmpeg -v error -y -f concat -safe 0 -i out/list.txt -c copy out/full.mp4
echo "frames: $(ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames -of csv=p=0 out/full.mp4) / $F"
