#!/usr/bin/env bash
# tools/finish.sh <project> [jobs=4]  -> <project>/out/<name> (มีเพลง).mp4 + (ไม่มีเพลง).mp4 + ปก.jpg
set -e
HERE="$(cd "$(dirname "$0")/.." && pwd)"; P="$(cd "$1" && pwd)"; J=${2:-4}; OUT="$P/out"; mkdir -p "$OUT/parts"
NAME=$(python3 -c "import json;print(json.load(open('$P/project.json'))['name'])")
node "$HERE/engine/render.js" "$P" --info > "$OUT/info.json"
FR=$(python3 -c "import json,math;print(math.ceil(json.load(open('$OUT/info.json'))['dur']*30))")
echo "frames: $FR  jobs: $J"
python3 "$HERE/tools/audio.py" "$P" "$OUT/info.json" &
for i in $(seq 0 $((J-1))); do a=$((FR*i/J)); b=$((FR*(i+1)/J)); node "$HERE/engine/render.js" "$P" "$OUT/parts/p$i.mp4" $a $b & done
wait
: > "$OUT/parts/list.txt"; for i in $(seq 0 $((J-1))); do echo "file p$i.mp4" >> "$OUT/parts/list.txt"; done
ffmpeg -v error -y -f concat -i "$OUT/parts/list.txt" -c:v libx264 -preset slow -crf 23 -pix_fmt yuv420p "$OUT/video.mp4"
# loudness: one gain for both versions (measured on the music mix) -> about -16 LUFS, limiter -1.5 dBFS
L=$(ffmpeg -nostats -i "$OUT/mix_music.wav" -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1 | awk '{print $2}')
GAIN=$(python3 -c "print(round(-16-($L),2))")
for v in music nomusic; do
  [ $v = music ] && LBL="มีเพลง" || LBL="ไม่มีเพลง"
  ffmpeg -v error -y -i "$OUT/video.mp4" -i "$OUT/mix_$v.wav" -filter:a "volume=${GAIN}dB,alimiter=limit=0.84:level=false" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "$OUT/$NAME ($LBL).mp4"
done
python3 "$HERE/tools/cover.py" "$P" "$OUT/video.mp4" "$OUT/ปก $NAME.jpg"
rm -rf "$OUT/parts" "$OUT"/stem_*.wav
ls -la "$OUT"
