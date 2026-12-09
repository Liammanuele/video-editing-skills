#!/usr/bin/env bash
# Contact sheets to review AI clips: one row per clip, 1 frame/s.  usage: sheet.sh clips_dir out_prefix
# Also: sheet.sh --strip clip.mp4 start dur out.png   (4 fps strip with timestamps, to find exact action moments)
set -e
if [ "$1" = "--strip" ]; then
  ffmpeg -v error -y -ss "$3" -t "$4" -i "$2" -vf "fps=4,scale=90:-1,drawtext=text='%{pts\:flt}':x=2:y=2:fontsize=12:fontcolor=yellow:box=1" -f image2pipe -vcodec png - | ffmpeg -v error -y -f image2pipe -i - -vf tile=16x1 -frames:v 1 "$5"; exit; fi
D="$1"; P="$2"; T=$(mktemp -d); n=0
for f in "$D"/*.mp4; do b=$(basename "$f" .mp4); ffmpeg -v error -y -i "$f" -vf "fps=1,scale=120:-1,tile=8x1,pad=iw+70:ih:70:0:black,drawtext=text='$b':x=4:y=10:fontsize=18:fontcolor=yellow" -frames:v 1 "$T/$(printf %03d $n).png"; n=$((n+1)); done
i=0; ls "$T"/*.png | split -l 6 - "$T/grp_"
for g in "$T"/grp_*; do args=""; c=0; for r in $(cat $g); do args="$args -i $r"; c=$((c+1)); done
  if [ $c -gt 1 ]; then ffmpeg -v error -y $args -filter_complex vstack=$c "${P}_$i.jpg"; else cp $(cat $g) "${P}_$i.jpg"; fi; i=$((i+1)); done
ls "${P}"_*.jpg
