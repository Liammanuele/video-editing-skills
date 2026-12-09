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
The starter kit already has ffmpeg, Node, Playwright Chromium, Python 3 + numpy/soundfile, sherpa-onnx and the Whisper turbo
model in `~/asr/sherpa-onnx-whisper-turbo` (optional, for draft captions in `engine/caps_from_vo.py`). Fonts (Kanit, OFL) and
the swooshes are bundled; ambience and cues are synthesized in `engine/story/audio.py`. Install the Playwright package in
`engine/`: `cd engine && npm i playwright@1` (or reuse a global install).
Without the starter kit: Node 18+, ffmpeg and Python 3 (Mac `brew install node ffmpeg python`, Windows
`winget install Gyan.FFmpeg OpenJS.NodeJS Python.Python.3.12`), `pip3 install numpy soundfile`,
`cd engine && npm i playwright@1 && npx playwright install chromium`.

## 2. Install the skill
Copy this folder so every new Claude Code session knows it, from any folder:
- Mac: `mkdir -p ~/.claude/skills && cp -R <this folder> ~/.claude/skills/dof-hud-survival-story-2d`
- Windows: copy the folder to `%USERPROFILE%\.claude\skills\dof-hud-survival-story-2d`

## 3. Finish
Tell the user in Thai, in 2-3 short lines, that the skill is ready and what to type next (see HOW-TO-USE.md if present).
