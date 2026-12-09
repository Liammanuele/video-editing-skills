#!/bin/bash
# bash fix_clip.sh <t0_sec> <t1_sec> <final (มีเพลง).mp4> <out_dir>
# Re-render only t0..t1 after editing the story and cut the matching audio from the delivered file -> out_dir/แก้_MMmSSs-MMmSSs.mp4
# (same size/fps/audio as the full clip; the user splices it over the old part). Pick t0/t1 on shot boundaries.
set -e
cd "$(dirname "$0")"; T0=$1; T1=$2; FULL=$3; O=$4; mkdir -p "$O" out
a=$(python3 -c "print(round($T0*30))"); b=$(python3 -c "print(round($T1*30))")
tc() { python3 -c "t=$1; print('%02dm%02ds'%(int(t)//60,int(t)%60))"; }
node render.js video out/fix.mp4 $a $b
NAME="แก้_$(tc $T0)-$(tc $T1).mp4"
ffmpeg -v error -y -i out/fix.mp4 -ss $T0 -to $T1 -i "$FULL" -map 0:v -map 1:a -c:v libx264 -crf 20 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest "$O/$NAME"
echo "$O/$NAME"
