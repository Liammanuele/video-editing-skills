#!/bin/bash
# bash finish.sh <video.mp4> <mix-music-raw.wav> <mix-nomusic-raw.wav> <out_dir> "<name>" [max_MB=24]
# -> "<name> (มีเพลง).mp4" + "<name> (ไม่มีเพลง).mp4": x264 crf 22 (raised until each file < max_MB), AAC 192k, loudness -14 LUFS / -1.5 dBTP
set -e
V=$1; M=$2; NM=$3; O=$4; NAME=$5; MAX=${6:-24}; mkdir -p "$O"
crf=22
while :; do
  ffmpeg -v error -y -i "$V" -c:v libx264 -preset slow -crf $crf -tune animation -pix_fmt yuv420p -movflags +faststart -an "$O/.v.mp4"
  sz=$(python3 -c "import os;print(os.path.getsize('$O/.v.mp4')/1e6+1.7)")
  python3 -c "import sys;sys.exit(0 if $sz < $MAX else 1)" && break; crf=$((crf+2)); echo "too big ($sz MB) -> crf $crf"
done
for pair in "มีเพลง:$M" "ไม่มีเพลง:$NM"; do lab=${pair%%:*}; a=${pair#*:}
  ffmpeg -v error -y -i "$O/.v.mp4" -i "$a" -map 0:v -map 1:a -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart "$O/$NAME ($lab).mp4"
done
rm -f "$O/.v.mp4"; ls -la "$O"
