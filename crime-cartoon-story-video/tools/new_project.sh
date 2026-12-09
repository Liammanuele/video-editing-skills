#!/usr/bin/env bash
# new_project.sh DIR  -> copies the room404 example as a starting point (episode.js / project.json / sound.json); add vo.mp3 + script.txt
set -e; S=$(cd "$(dirname "$0")/.."; pwd); mkdir -p "$1"; cp "$S/example/room404/"{episode.js,project.json,sound.json} "$1/"; cp "$S/templates/script-template.txt" "$1/script.txt"
echo "created $1 — put vo.mp3 there, edit script.txt, then: python3 tools/timing.py $1 --asr"
