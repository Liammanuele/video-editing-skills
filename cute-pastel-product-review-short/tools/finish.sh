#!/bin/bash
# mux video.mp4 + both mixes -> final/<title> (มีเพลง|ไม่มีเพลง).mp4  (crf 22 keeps a 30-40 s clip under ~22 MB for the Mac transfer)
set -e; P=$1; T=${2:-clip}; mkdir -p "$P/final"
for m in "music:มีเพลง" "nomusic:ไม่มีเพลง"; do k=${m%%:*}; n=${m#*:}
  ffmpeg -v error -y -i "$P/video.mp4" -i "$P/mix_$k.wav" -c:v libx264 -crf 22 -preset slow -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 \
    -c:a aac -b:a 192k -shortest -movflags +faststart "$P/final/$T ($n).mp4"; echo "final/$T ($n).mp4"; done
