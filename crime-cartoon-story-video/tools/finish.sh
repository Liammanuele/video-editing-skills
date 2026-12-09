#!/usr/bin/env bash
# finish.sh PROJECT_DIR  (after render_all.sh + audio.py)
# -> final/<name> 16x9 (มีเพลง|ไม่มีเพลง).mp4, final/<name> 9x16 (มีเพลง|ไม่มีเพลง).mp4, ปก 16x9.jpg, ปก 9x16.jpg ; mixes at -14 LUFS
set -e; P=$(cd "$1"; pwd); T=$(cd "$(dirname "$0")"; pwd); B="$P/build"; mkdir -p "$P/final"
NAME=$(python3 -c "import json;print(json.load(open('$P/project.json'))['name'])")
DUR=$(python3 -c "import json;print(json.load(open('$P/sound.json'))['dur'])")
FR=$(python3 -c "import json;print(json.load(open('$P/project.json')).get('cover',{}).get('frame',300))")
mix(){ # $1 music weight, $2 out
  local G=0
  for pass in 1 2 3; do
    ffmpeg -v error -y -i "$P/vo.mp3" -i "$B/sfx.wav" -i "$B/amb.wav" -i "$B/mus.wav" -filter_complex "[0]aresample=48000,apad=whole_dur=$DUR[v];[v][1][2][3]amix=inputs=4:normalize=0:weights=1 0.8 1 $1,volume=${G}dB,alimiter=limit=0.89:level=false:attack=3:release=60[o]" -map "[o]" -ar 48000 -ac 2 -t $DUR "$2"
    I=$(ffmpeg -i "$2" -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1 | awk '{print $2}')
    G=$(python3 -c "print(round($G + (-14.0 - ($I)), 2))"); echo "  $2: $I LUFS"
  done; }
mix 0.3 "$B/mix_music.wav"; mix 0 "$B/mix_nomusic.wav"
node "$T/render.js" "$P" stills "$B/cv" $FR --nosub >/dev/null; cp "$B/cv/f$(printf %05d $FR).jpg" "$B/cover_bg.jpg"
node "$T/cover.js" "$P"
V="$B/video16x9_silent.mp4"; cd "$B"
ffmpeg -v error -y -i "$V" -c:v libx264 -preset slow -b:v 7M -pass 1 -an -f null /dev/null
ffmpeg -v error -y -i "$V" -i mix_music.wav -map 0:v -map 1 -c:v libx264 -preset slow -b:v 7M -pass 2 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "$P/final/$NAME 16x9 (มีเพลง).mp4"
ffmpeg -v error -y -i "$P/final/$NAME 16x9 (มีเพลง).mp4" -i mix_nomusic.wav -map 0:v -map 1 -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "$P/final/$NAME 16x9 (ไม่มีเพลง).mp4"
ffmpeg -v error -y -i "$V" -i letterbox.png -i mix_music.wav -filter_complex "[0]scale=1080:608:flags=lanczos[v];[1][v]overlay=0:656,format=yuv420p[o]" -map "[o]" -map 2 -c:v libx264 -preset slow -crf 20 -c:a aac -b:a 192k -shortest -movflags +faststart "$P/final/$NAME 9x16 (มีเพลง).mp4"
ffmpeg -v error -y -i "$P/final/$NAME 9x16 (มีเพลง).mp4" -i mix_nomusic.wav -map 0:v -map 1 -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "$P/final/$NAME 9x16 (ไม่มีเพลง).mp4"
rm -f ffmpeg2pass-0.log*; ls -la "$P/final"
