#!/bin/bash
# bash tools/finish.sh <out_dir> "<title>" [crf=24] [LUFS=-14]
# -> "<title> (มีเพลง).mp4" + "<title> (ไม่มีเพลง).mp4" + "ปก <title>.jpg"   (x264 slow, AAC 192k, loudnorm, -1 dBTP)
set -e
cd "$(dirname "$0")/.."; O=$1; NAME=$2; CRF=${3:-24}; LU=${4:--14}; V=${SRC:-out/full.mp4}; mkdir -p "$O"
ffmpeg -nostdin -v error -y -i "$V" -c:v libx264 -preset slow -crf $CRF -tune animation -pix_fmt yuv420p -movflags +faststart -an out/v_final.mp4
for pair in "มีเพลง:story/mix-music.wav" "ไม่มีเพลง:story/mix-nomusic.wav"; do lab=${pair%%:*}; a=${pair#*:}
  ffmpeg -nostdin -v error -y -i out/v_final.mp4 -i "$a" -map 0:v -map 1:a -c:v copy -af loudnorm=I=$LU:TP=-1.0:LRA=11 -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart "$O/$NAME ($lab).mp4"
done
node render.js cover "$O/ปก $NAME.jpg"
ls -la "$O"
# build d8gyfjxp7w
