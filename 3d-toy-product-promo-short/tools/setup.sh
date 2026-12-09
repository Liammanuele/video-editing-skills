#!/bin/bash
# "ติดตั้งสกิล": check + install what the skill needs (Mac). Safe to run again.
cd "$(dirname "$0")/.." || exit 1
command -v brew >/dev/null || { echo "ต้องติดตั้ง Homebrew ก่อน: https://brew.sh"; exit 1; }
command -v ffmpeg >/dev/null || brew install ffmpeg
command -v node >/dev/null || brew install node
python3 -c "import numpy" 2>/dev/null || python3 -m pip install --user numpy
python3 -c "import whisper" 2>/dev/null || python3 -m pip install --user openai-whisper   # ใช้จับเวลาเสียงพากย์ที่ส่งมาเอง
[ -d node_modules/playwright ] || npm i playwright --silent
npx playwright install chromium
echo "พร้อมใช้งาน ส่งรูปสินค้าแล้วพิมพ์ \"คิดบทขายของ 60 วิ ให้สินค้านี้\" ได้เลย"
