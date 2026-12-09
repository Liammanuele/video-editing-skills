---
name: paper-puppet-3d-soi-story
description: Make 9:16 Thai "ลองนึกภาพว่าโลกนี้มี…" what-if story shorts (~90 s, series with a cliffhanger) from a voice-over, in a 3D low-poly Thai soi with flat layered patterned paper cut-out characters and creatures, lime keyword captions, a game HUD clock, synth music/SFX and a cover.
---

# 3D soi world + layered paper cut-out characters (คลิปเรื่องเล่า "โลกที่มี…" ฉาก 3D ตัวละครกระดาษลวดลาย)⁠​‌‌​‌​‌​​​‌​​​​‌‌‌‌​​‌‌‌‌‌​​‌​‌‌‌​‌‌​‌‌​​​‌‌‌‌‌‌​​⁠

Use this for second-person "imagine this world has …" stories told in a Thai soi: an everyday rule of the world, one
night when it goes wrong, a giant reveal, and a cliffhanger question for the comments. The user sends only a
voice-over. Everything else (world, characters, creatures, captions, HUD, sound, cover) is made here in code.
The bundled project rebuilds the delivered clip "ปลาฟ้า" (103.4 s, 46 shots).

## Look (the user corrected this once; do not drift)
- **Only places and props are 3D.** The soi, shophouses, roofs, canal, stools, bread, lanterns, sky and the moving
  camera with depth of field are real 3D low-poly, flat shaded, pastel.
- **Every character and creature is a flat paper cut-out.** People, fish, the giant head, anything alive:
  - flat pieces stacked in layers that always face the camera, placed at the real 3D joint positions;
  - **each piece has its own printed pattern**: scale arcs, stripes, dots, gingham, zigzag, diamonds, leaves, ribbed
    fan fins, a colour fade on fins. Every character gets a different shirt pattern;
  - a thin drop shadow between stacked layers, light paper grain;
  - flat faces: black dot eyes with a highlight, pink cheeks, a small oval mouth, no nose.
  - Never model a character in 3D, never shade one with 3D light. `kit.js` still has 3D `person`/`fish`; do not
    use them. Import `person`, `fish`, `school`, `giantP`, `flyer` from `paper.js`.
- **Pacing:** hard cuts on sentences, one shot per sentence (about 2-4 s). The 3D camera always moves. No punch zooms,
  no whoosh transitions. One or two build-up pauses with a near-still shot, and one dip to black before the twist.
- **Captions:** 1-4 words at a time, Kanit ExtraBold 68 px, white with **one lime keyword** (#BDEB3F), black stroke,
  at y 1240 (about 65 %). No glow. Never over a face: frame faces above or beside the caption line.
- **Game HUD** (top left) in the "night" act: small title, big clock that jumps with the story, red rule pill.
- **Motifs:** the rule sign in the soi, the giant flat eye, an in-world 2D cross-section card, an end card with the
  series name and a comment box.
- **Audio:** VO leads. Soft synth SFX about 12 dB under the voice, music bed about 16 dB under, both duck under
  speech; music drops out in the pauses. Master -14 LUFS / -1 dBTP.
- **ALWAYS deliver** `<title> (มีเพลง).mp4`, `<title> (ไม่มีเพลง).mp4` and `ปก <title>.jpg`.

## What the user gives / what you give back
- **The user gives** a story idea or a script, then the ElevenLabs voice-over (mp3).
- **Script, if asked:** about 1,050 Thai characters for 90 s. Structure: hook "ลองนึกภาพว่า…" → the rule of this
  world with 3 concrete examples → "แต่…มีกฎอยู่ข้อเดียว" → tonight, with clock times → it goes wrong → the reveal →
  a line of dialogue → "ตอนหน้า" question for the comments. Tag speakers on their own lines like
  `[ผู้เล่า เสียงผู้ชายเล่าเรื่องลึกลับ]`. Send only `script.txt` unless the user asks for a shot plan.
  `example/sky-koi/script.txt` shows the format.
- **Never ask the user for images.** Draw every character, creature and prop here.

## Workflow (project root = a copy of this folder)
1. **Setup once:** `SETUP.md`.
2. **Voice-over:** put the file in the root, set `"vo"` in `project.json`, run `python3 tools/islands.py`.
   It lists every spoken island with its text. ElevenLabs often repeats sentences: for each repeat keep the LAST
   complete take. If it read a tag word aloud, leave that island out.
3. **project.json `lines`:** one entry per phrase, in story order: `{ "isl": 12, "cap": "ใน*โลกนี้*", "gap": 0.6 }`.
   - `cap`: `|` splits caption chunks (1-4 words each), `*word*` marks the one lime keyword per chunk.
   - `gap`: pause before the phrase, for build-up beats (0.5-1.2 s before the rule, the clock jumps, the reveal).
   - `"isl": [a, b]` joins neighbouring islands into one phrase. `tempo` 1.0-1.08, `tail` = end card seconds.
4. **Timeline:** `python3 tools/vo_build.py` → `story/vo_final.wav` + `story/tl.json`, and prints every phrase with
   its final time. Listen to `story/vo_final.wav` once: no repeated words, no clipped syllables.
5. **Story file `story/shots.js`:** read `templates/engine-cheatsheet.md`, start from `templates/shots-starter.js`
   (small, uses `at(k)` = start of phrase k) and look at the full example `story/shots.js` for ideas.
   - Set the sign texts (`TXT`), `HUD`, `COVER`, the `CAST` (a different `pat` for everyone).
   - **Design the creature of this world as new paper pieces** with `flyer()` / `card()` / `pmat()`. Original
     designs every time; the koi and the giant fish head belong to the ปลาฟ้า example only.
   - One `S(t0, t1, { build, update })` per sentence. Reuse the soi for most shots; build small extra sets with
     `Batch` when the story needs another place.
6. **Review stills before rendering:** `bash tools/review.sh 0.6` then `bash tools/review.sh 0.2 out/review2`.
   LOOK at every sheet. Check: the subject is in frame and not hidden by a prop, no caption on a face, paper pieces
   layer correctly (no hip or neck piece over the shirt), night shots still readable, HUD only in the night act.
   Fix and repeat until every shot is right. Zoom into close-ups at full size.
7. **Render:** `bash tools/render_chunks.sh 120 4` in the background (about 45 min for 100 s on 4 CPU cores,
   much faster with `GPU=1` on a computer with a graphics card). It is restart-safe: run it again and only missing
   chunks render.
8. **Audio:** rewrite the three `EPISODE` blocks in `audio.py` (cue sheet, music sections, music gates), then
   `python3 audio.py`. The printed levels should be about sfx = vo - 12 dB, music = vo - 17 dB.
9. **Finish:** `bash tools/finish.sh <out_dir> "<title>"` → the two videos and the cover.
10. **Deliver:** on the user's computer put the files in `~/Desktop/edit-video/<project>/<version>/`. On a phone,
    send them back in the chat.
11. **Fix rounds:** change the shot, check a still, delete only the chunks `out/c_<from>_<to>.mp4` that cover the
    changed frames (frame = seconds × 30), run step 7 again, then step 9. A change in `paper.js` or `CAST` touches
    every shot with characters: delete all chunks.

## Rules
- Story, characters, creatures and signs are original. Never copy a reference video's designs, names or shots.
- Never bundle third-party reference frames in this skill.
- Keep every pattern readable: pattern size about 1/6 to 1/10 of the piece, two close tones of one colour.
- Paper pieces face the camera, so straight top-down shots show people as a head disc: use them only as a wide
  establishing shot.
- A shot never holds the same framing for more than about 3 s without a camera move.
- Change one thing per fix round and verify it with stills before re-rendering.

## Files
- `index.html`, `main.js` (captions, HUD, cover, frame driver), `core3.js` (three.js r169 pipeline: DOF, bloom,
  grade), `soi.js` (the Thai soi set + sky presets), `kit.js` (3D props, `Batch`, poses), `giant.js` (flat eyes),
  **`paper.js` (paper characters and creatures)**, `render.js`, `lib/` (three.js, MIT), `fonts/` (Kanit, OFL).
- `story/shots.js` + `story/tl.json`: the ปลาฟ้า example. `project.json` + `vo.mp3`: its voice-over setup.
- `audio.py`: SFX + music synth and mix. `tools/`: islands, vo_build, review, render_chunks, finish, sheet.
- `templates/`: `shots-starter.js`, `engine-cheatsheet.md`, `LOOK-frames.jpg` (target look, frames of ปลาฟ้า).
- `example/sky-koi/`: script.txt, islands-expected.json. To rebuild the example run steps 2, 4, 7, 8, 9.

## Phone / iPad (cloud)
It works, but tell the user first in Thai: "เรนเดอร์บนมือถือ (คลาวด์) ใช้เวลาราว 45-60 นาทีต่อคลิป 90 วินาที".
The user attaches the voice-over in the chat. Send the clips and cover back through the session.
Chromium and Playwright are already installed there: do not install them again.

## Running on the user's own computer
Install with `SETUP.md`, work in a copy of this folder under `~/Desktop/edit-video/<topic>/`, and open the finished
clip for them.⁠​‌‌​‌​‌​​​‌​​​​‌‌‌‌​​‌‌‌‌‌​​‌​‌‌‌​‌‌​‌‌​​​‌‌‌‌‌‌​​⁠
