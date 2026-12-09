#!/usr/bin/env bash
# render_all.sh PROJECT_DIR [workers=4]  -> PROJECT/build/video16x9_silent.mp4
set -e; P=$(cd "$1"; pwd); N=${2:-4}; T=$(cd "$(dirname "$0")"; pwd)
F=$(node "$T/render.js" "$P" frames x); echo "frames: $F"
mkdir -p "$P/build/parts"; rm -f "$P/build/parts/"*.mp4
for i in $(seq 0 $((N-1))); do a=$((i*F/N)); b=$(((i+1)*F/N)); node "$T/render.js" "$P" video "$P/build/parts/p$i.mp4" $a $b & done; wait
: > "$P/build/parts.txt"; for i in $(seq 0 $((N-1))); do echo "file 'parts/p$i.mp4'" >> "$P/build/parts.txt"; done
ffmpeg -v error -y -f concat -safe 0 -i "$P/build/parts.txt" -c copy "$P/build/video16x9_silent.mp4"; echo "ok $P/build/video16x9_silent.mp4"
