#!/bin/bash
# iPhone/phone clips -> src/<name>.mp4 (1080x1920, 60 fps, SDR bt709, no audio). HLG/HDR is tone-mapped (hable), SDR is just scaled.
# usage: prep_footage.sh <project_dir> <clip> <name> [<clip> <name> ...]     e.g. prep_footage.sh proj IMG_1357.MOV desk
set -e; P=$1; shift; mkdir -p "$P/src"
TM="zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p,eq=saturation=1.08"
while [ $# -ge 2 ]; do
  trc=$(ffprobe -v error -select_streams v -show_entries stream=color_transfer -of csv=p=0 "$1")
  if [[ "$trc" == arib-std-b67 || "$trc" == smpte2084 ]]; then VF="$TM,"; else VF=""; fi
  ffmpeg -v error -y -i "$1" -vf "${VF}scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920" -r 60 \
    -c:v libx264 -crf 14 -preset fast -an "$P/src/$2.mp4" && echo "src/$2.mp4 ($trc)"
  shift 2
done
