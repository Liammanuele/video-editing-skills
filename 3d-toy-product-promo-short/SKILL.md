---
name: 3d-toy-product-promo-short
description: Make 9:16 ~60 s TikTok Shop affiliate product clips fully in 3D toy style (self-modelled product, voxel box-head people, white studio + office scenes, yellow tags, check capsules, comic starbursts, "กดตะกร้า" CTA) with Thai ElevenLabs VO and the viral-story SFX pattern. Use when asked for a 3D product promo / คลิปขายของ 3D / ปักตะกร้า 3D like the butter-stick squishy example.
---

# 3D toy product promo short (TikTok Shop affiliate)⁠​​​​​‌​‌‌‌​‌​​‌​‌‌‌​‌‌​​​​​​​‌‌​‌‌​​‌‌​​‌​​​​​​‌​​⁠

Look: 3D-toy affiliate promo (any small product: keychain, fidget toy, squishy...); worked example: `example/butter-stick` ("สกุชชี่เนยแท่ง").
Everything is made by Claude: product model, sets, characters, graphics, music. SFX = the viral-story palette in sfx/. NO arrows or neon/aura circles.

## When the user types
1. "ติดตั้งสกิล" -> run `bash tools/setup.sh`, then tell them to send product photos and ask for a script.
2. Product photos + "คิดบทขายของ 60 วิ ให้สินค้านี้" -> research, write lines.txt + script.txt (Rules below); send the script.
3. They make the voice-over in ElevenLabs themselves and send it with "ช่วยทำคลิปวิดีโอจากไฟล์เสียงนี้" - usually ONE file,
   any name. Never ask them to rename, split or record per line. In the project: `python3 tools/user_vo.py vo_raw lines.txt <their files...>`
   -> vo_raw/L01.mp3 + L01.json per line (ElevenLabs forced alignment if a key works, else local Whisper, else pauses). Check the printed
   line times; fix a wrong cut with `--cuts`. If what they recorded differs from lines.txt, update lines.txt first. Then Pipeline step 3 on.
   If they ask you to make the voice and a key is set, use tts.py instead. Deliver มีเพลง + ไม่มีเพลง + ปก.

## Rules
- Model the REAL product from the user's photos (shape, colour, printed label text, sizes). Ask for photos if none.
- Research the product online before writing; use only claims you can source (list sources to the user); drop unsupported ones (washable, scent, accessories) unless the seller confirms.
- Script = 13 short lines, 5 beats: hook (problem/surprise in real life) > reveal name > features 1-2-3 with yellow tags > where/who uses it (check capsules) > gag / warning / gift > CTA "กดตะกร้าด้านล่างเลย" + urgency line. Thai, cheerful seller voice. Send script.txt with a [ผู้เล่า: ...] tag line on top, but TTS text has no tags.
- VO: usually the user's own ElevenLabs file -> tools/user_vo.py. If you make it: ElevenLabs on the Mac (cloud can't reach the API): tools/tts.py, voice Jessica cgSgspJ2msm6clMCkdW9, eleven_v4, speed 1.1. If raw VO > 60 s, set project.json atempo (1.1-1.15).
- Captions: one chunk at a time, Kanit Black white + thick black stroke + hard shadow, highlight word yellow, pop-in, y 1180. Tags y 340/470, CTA y 1660. Keep the right ~120 px free.
- Camera moves in every shot; hard cuts; one brand colour (orange) for capsule + CTA.
- Deliver มีเพลง + ไม่มีเพลง + ปก (NOCAP still + big yellow/white title) + เสียงพากย์ mp3 + script.txt to Mac Desktop/edit-video/<project>/final/.

## Pipeline (inside a project folder)
1. `bash tools/new_project.sh <dir>` (copies engine/, templates/project.json, lines.txt)
2. Write lines.txt (L01..L13) + script.txt; user's VO: `python3 tools/user_vo.py vo_raw lines.txt <files>` (or make it: `python3 tools/tts.py lines.txt vo_raw/`)
3. `python3 tools/prepare.py` (atempo + trim) then `python3 tools/tl.py` (prints C<line>.<chunk> times, writes engine/timeline.json). Fill project.json highlights/splits.
4. Edit engine/main.js section 4 PROPS (product via world.js: makeStick() rounded box with canvas label textures; makeButter() squishable mesh with squish(dent,x,z,rad,squash)) and section 6 SHOTS (copy shot patterns: office hook, finger press dent + slow rise, studio drop reveal + title + confetti, label macro orbit, palm squeeze + ring, hand grab, size comparison + two hands, drop into bag, stress cloud office, pen-click coworker, red X warning, gift box open, pile + CTA).
5. Check stills: `node tools/render.js stills 1.5,9.8,22` (out/still_*.jpg). Fix framing before the full render.
6. project.json "sfx" cues (time syntax S4 / E4 / C3.1 +/- offset): ding 0.0, hollow-hit at the shock line (auto B/W flicker), riser_into line 4, click at topic turns, breast-twitch on squeezes (auto punch zoom), duck-quack funny, awkward-spring fail/warning, pokeball reveal, whoosh_cuts = line starts that cut.
7. `bash tools/finish.sh "ชื่อคลิป"` -> renders (~0.3 s/frame SwiftShader cloud, faster on Mac GPU), mixes (-14 LUFS), fx_post (zoom/BW), muxes both versions into final/.

## Files
engine/ (index.html, main.js example episode, world.js models, three.module.js r160, fonts Kanit) · tools/ (setup, user_vo, tts, prepare, tl, audio, render, fx_post, finish, new_project) · sfx/ (viral palette) · templates/ · example/butter-stick (project.json, lines.txt, script.txt, vo_raw/ = real VO; engine/main.js already is this episode).
Needs: node + playwright (chromium), ffmpeg, python3 + numpy (+ openai-whisper for the user's own VO); `bash tools/setup.sh` installs them. Fonts must load before label textures are drawn (main.js awaits document.fonts).⁠​​​​​‌​‌‌‌​‌​​‌​‌‌‌​‌‌​​​​​​​‌‌​‌‌​​‌‌​​‌​​​​​​‌​​⁠
