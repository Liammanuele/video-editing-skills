#!/bin/bash
# usage: bash tools/new_project.sh ~/Desktop/edit-video/my-product-60s
# copies the engine (edit engine/main.js SHOTS + engine/world.js models) + an empty project.json/lines.txt
set -e; K=$(cd "$(dirname "$0")/.." && pwd); D="$1"; mkdir -p "$D/vo_raw" "$D/out"
cp -r "$K/engine" "$D/"; cp "$K/templates/project.json" "$D/project.json"; cp "$K/templates/lines.txt" "$D/lines.txt"
[ -d "$K/node_modules" ] && ln -sfn "$K/node_modules" "$D/node_modules" || true
echo "project ready: $D"
