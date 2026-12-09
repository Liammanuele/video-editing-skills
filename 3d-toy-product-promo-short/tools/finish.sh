#!/bin/bash
# usage (inside project folder): bash ../tools/finish.sh "ชื่อคลิป"   -> final/<name> (มีเพลง|ไม่มีเพลง).mp4
set -e; T=$(cd "$(dirname "$0")" && pwd); NAME="${1:-clip}"
python3 "$T/tl.py" >/dev/null && python3 "$T/audio.py"
[ -f out/video.mp4 ] || node "$T/render.js" video out/video.mp4 30
python3 "$T/fx_post.py"; mkdir -p final
for v in "มีเพลง:mix_music" "ไม่มีเพลง:mix_nomusic"; do n=${v%%:*}; a=${v##*:}
  ffmpeg -v error -y -i out/video_fx.mp4 -i out/$a.wav -c:v copy -c:a aac -b:a 192k -shortest "final/$NAME ($n).mp4"; done
ls -la final
