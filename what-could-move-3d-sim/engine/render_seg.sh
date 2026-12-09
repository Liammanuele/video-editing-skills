#!/bin/bash
# bash render_seg.sh <name> <startFrame> <endFrame> [workers=4]  -> out/seg_<name>.mp4 (frames [start,end), 30 fps)
set -e
cd "$(dirname "$0")"; NM=$1; A=$2; B=$3; N=${4:-4}; mkdir -p out; L=out/list_$NM.txt; rm -f $L
for i in $(seq 0 $((N-1))); do a=$((A+(B-A)*i/N)); b=$((A+(B-A)*(i+1)/N)); node render.js video out/p_${NM}_$i.mp4 $a $b > out/r_${NM}_$i.log 2>&1 & echo "file 'p_${NM}_$i.mp4'" >> $L; done
wait
grep -h "PAGEERR" out/r_${NM}_*.log && echo "page errors above" || true
ffmpeg -v error -y -f concat -safe 0 -i $L -c copy out/seg_$NM.mp4
echo "seg $NM frames: $(ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames -of csv=p=0 out/seg_$NM.mp4) / $((B-A))"
