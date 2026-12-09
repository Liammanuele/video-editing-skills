# Setup (for the AI to run)

The user opened this folder in Claude Code and typed something like "ติดตั้งสกิล" (or "อ่าน SETUP.md แล้วติดตั้งทุกอย่างให้หน่อย").

## 0. Shared tools — check what this machine already has (do this first)
Everything this skill needs is installed from this file. Never send the user to a website or another download for setup.
- Look for `~/.tadmaipen/setup-done.json` (Windows: `%USERPROFILE%\.tadmaipen\setup-done.json`).
- **Found:** the shared tools are already installed (ffmpeg, Node, Python, numpy, scipy, pillow, sherpa-onnx, the
  Whisper turbo model in `~/asr/sherpa-onnx-whisper-turbo`, Playwright Chromium). Do only what is specific to this skill.
- **Not found:** install what this skill needs yourself, right here, using the steps below — don't ask the user to
  download anything else. Check each tool first (`ffmpeg -version`, `node -v`, `python3 --version`,
  `python3 -m pip show <package>`, `npx playwright --version` …) and install only what is missing.
  If `SKILL.md` needs a tool this file doesn't cover, install it the usual way (Mac `brew`, Windows `winget`, `pip`, `npm`).
  Don't create `~/.tadmaipen/setup-done.json` — that file means every shared tool is installed, not just this skill's.

## 1. Skill-specific tools
three.js and the Kanit fonts ship in this folder, so usually nothing else is needed.
- If `node -e "require('playwright')"` fails in this folder, run `npm init -y && npm i playwright` here once.
- If the shared tools are missing (no `setup-done.json`): Node 18+, `npm i playwright && npx playwright install chromium`, ffmpeg,
  `python3 -m pip install numpy scipy pillow`.
- Speech-to-text for `tools/islands.py` (optional but very useful to spot repeated takes): either
  `python3 -m pip install sherpa-onnx` plus the model
  `https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-whisper-turbo.tar.bz2` unpacked to
  `~/asr/sherpa-onnx-whisper-turbo`, or `python3 -m pip install faster-whisper`. Without either, run
  `python3 tools/islands.py --no-asr` and listen to the islands yourself.
- In the Claude cloud (phone/iPad) Chromium and Playwright are preinstalled: do not install them again.
- A computer with a graphics card renders much faster with `GPU=1` in front of the render commands.
Test (optional): `node render.js stills out/chk 23 88.8` and look at the two pictures.

## 2. Install the skill
Copy this folder so every new Claude Code session knows it, from any folder:
- Mac: `mkdir -p ~/.claude/skills && cp -R <this folder> ~/.claude/skills/paper-puppet-3d-soi-story`
- Windows: copy the folder to `%USERPROFILE%\.claude\skills\paper-puppet-3d-soi-story`

## 3. Finish
Tell the user in Thai, in 2-3 short lines, that the skill is ready and what to type next (see HOW-TO-USE.md).
