#!/usr/bin/env bash
# tools/new_project.sh <new_dir> "<ชื่อเรื่อง>"  -> copies the seed example as a starting point
set -e
HERE="$(cd "$(dirname "$0")/.." && pwd)"; mkdir -p "$1"; cp "$HERE/examples/seed/"{scenes.js,timeline.js,cues.py} "$1/"
python3 -c "import json;json.dump({'name':'$2','cover':{'t':1,'title':'$2','sub':''}},open('$1/project.json','w'),ensure_ascii=False,indent=1)"
echo "created $1 — edit timeline.js (shots + captions), scenes.js (sets), cues.py (sound), then tools/stills.sh and tools/finish.sh"
