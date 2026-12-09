#!/bin/bash
# "ติดตั้งสกิล" (Mac): check + install what the skill needs. Safe to run again.
cd "$(dirname "$0")/.." || exit 1
command -v brew >/dev/null || { echo "ต้องติดตั้ง Homebrew ก่อน: https://brew.sh"; exit 1; }
command -v ffmpeg >/dev/null || brew install ffmpeg
brew list libraqm >/dev/null 2>&1 || brew install libraqm        # Thai shaping for the captions
python3 -c "import PIL, numpy" 2>/dev/null || python3 -m pip install --user pillow numpy
python3 -c "from PIL import features; import sys; sys.exit(0 if features.check('raqm') else 1)" || echo "Pillow ยังไม่รองรับ raqm (ตัวไทยอาจเพี้ยน): python3 -m pip install --user --force-reinstall --no-binary pillow pillow"
python3 -c "import whisper" 2>/dev/null || python3 -m pip install --user openai-whisper   # จับเวลาเสียงพากย์ที่ส่งมา
echo "พร้อมใช้งาน ส่งคลิปสินค้ามาแล้วพิมพ์ \"คิดบทรีวิวสินค้าจากฟุตเทจนี้\" ได้เลย"
