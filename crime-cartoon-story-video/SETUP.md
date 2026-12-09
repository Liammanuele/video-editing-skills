# Setup (for the AI to run)

The user opened this folder in Claude Code and typed something like "ติดตั้งสกิล" (or "อ่าน SETUP.md แล้วติดตั้งทุกอย่างให้หน่อย").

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

## 1. Skill-specific tools
If `setup-done.json` was found, the machine already has Node + Playwright (Chromium), ffmpeg, Python 3 + numpy + scipy and the Thai Whisper turbo model
(`~/asr/sherpa-onnx-whisper-turbo`), so usually nothing else is needed. Fonts ship in `engine/fonts/`.
If `node -e "require('playwright')"` fails in this folder, run `npm init -y && npm i playwright` here once.
If the shared tools are missing (no `setup-done.json`): Node 18+, `npm i playwright && npx playwright install chromium`, ffmpeg, `python3 -m pip install numpy scipy`,
and (optional, for `--asr`) `bash tools/setup_asr.sh` (~560 MB from GitHub).
Test (optional): `bash tools/render_all.sh example/room404 4`, `python3 tools/audio.py example/room404`, `bash tools/finish.sh example/room404`.

## 2. Install the skill
Copy this folder so every new Claude Code session knows it, from any folder:
- Mac: `mkdir -p ~/.claude/skills && cp -R <this folder> ~/.claude/skills/crime-cartoon-story-video`
- Windows: copy the folder to `%USERPROFILE%\.claude\skills\crime-cartoon-story-video`

## 3. Finish
Tell the user in Thai, in 2-3 short lines, that the skill is ready and what to type next (see HOW-TO-USE.md if present).
