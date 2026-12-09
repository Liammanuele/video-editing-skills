# ติดตั้งเพื่อรันในเครื่องตัวเอง (Mac / Windows / Linux)

## 0. Shared tools — check what this machine already has (do this first)
Everything this skill needs is installed from this file. Never send the user to a website or another download for setup.
- Look for `~/.tadmaipen/setup-done.json` (Windows: `%USERPROFILE%\.tadmaipen\setup-done.json`).
- **Found:** the shared tools are already installed. Skip every step below that only installs Homebrew/winget, ffmpeg,
  Node, Python, Git/Git LFS, libraqm, numpy, scipy, pillow, soundfile, opencv-python-headless, pythainlp, sherpa-onnx,
  the Whisper turbo model in `~/asr/sherpa-onnx-whisper-turbo`, Playwright Chromium or the HyperFrames plugin.
  Do only what is specific to this skill.
- **Not found:** install what this skill needs yourself, right here, using the steps below — don't ask the user to
  download anything else. Check each tool first (`ffmpeg -version`, `node -v`, `python3 --version`,
  `python3 -m pip show <package>`, `npx playwright --version` …) and install only what is missing.
  If `SKILL.md` needs a tool this file doesn't cover, install it the usual way (Mac `brew`, Windows `winget`, `pip`, `npm`).
  Don't create `~/.tadmaipen/setup-done.json` — that file means every shared tool is installed, not just this skill's.
- The self-test / example render (if this file has one) is optional: skip it unless the user asks for a test clip.

ถ้าใช้ผ่าน Claude บนคลาวด์ ไม่ต้องติดตั้งอะไร ข้ามไฟล์นี้ได้

1. **Node.js 18+** จาก https://nodejs.org แล้วในโฟลเดอร์ `engine/` รัน
   `npm init -y && npm i playwright && npx playwright install chromium`
2. **FFmpeg**: Mac `brew install ffmpeg` / Windows `winget install ffmpeg`
3. **Python 3** + แพ็กเกจ: `pip3 install numpy pillow soundfile`
4. ทดสอบ: `cd engine && node render.js stills ../test 2 16 45` แล้วเปิดดูภาพใน `test/`
5. เครื่องที่มีการ์ดจอ: ใส่ `GPU=1` หน้าคำสั่ง เช่น `GPU=1 bash render_all.sh 59.7 4` เร็วกว่าเรนเดอร์ด้วย CPU หลายเท่า

ค้นหาโมเดล 3D ใหม่ (`tools/find_models.py`) ใช้แค่ Python 3 ไม่ต้องลงอะไรเพิ่ม
บีบไฟล์โมเดล (`tools/compress_glb.sh`) ต้องมี Node.js (โหลด gltf-transform ให้อัตโนมัติครั้งแรก)
