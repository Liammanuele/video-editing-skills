#!/usr/bin/env bash
# Full build: base -> text -> audio -> mux -> cover.  usage: render_all.sh path/to/project.json
# text_style "brow" (default look) -> text_brow.py + audio_viral.py ; otherwise the plain white text.py + audio.py
set -e
J="$(cd "$(dirname "$1")" && pwd)/$(basename "$1")"; R="$(dirname "$J")"; T="$(dirname "$0")"
NAME=$(python3 -c "import json;print(json.load(open('$J')).get('out_name','clip'))")
STY=$(python3 -c "import json;print(json.load(open('$J')).get('text_style','plain'))")
python3 "$T/base.py" "$J"
if [ "$STY" = brow ]; then python3 "$T/text_brow.py" "$J"; python3 "$T/audio_viral.py" "$J"; else python3 "$T/text.py" "$J"; python3 "$T/audio.py" "$J"; fi
mkdir -p "$R/final"
ffmpeg -v error -y -i "$R/video.mp4" -i "$R/mix_music.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "$R/final/$NAME (มีเพลง).mp4"
ffmpeg -v error -y -i "$R/video.mp4" -i "$R/mix_nomusic.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "$R/final/$NAME (ไม่มีเพลง).mp4"
python3 "$T/cover.py" "$J"; ls -la "$R/final"
