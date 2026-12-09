---
name: storybook-3d-sprite-story
description: Make 9:16 Thai storybook story clips (นิทาน/เรื่องเล่า ~60-75 s) from a VO in a bright 3D-that-looks-2D toon world with ink lines, where the characters are Flow-made 2D head+costume sprites and the code adds faces, stick limbs, lip-sync, captions, synth SFX, a music bed and the cover.
---

# Storybook 3D world + Flow 2D sprite characters (คลิปนิทานฉาก 3D ตัวละคร 2D)⁠‌​​​‌‌​‌‌‌​‌​‌‌​‌‌​​​​‌‌‌‌​​‌​​‌‌​​​‌‌​​​​‌‌​‌‌​‌‌⁠

Use this for short narrated stories such as "ระฆังที่ตีเร็วไป": a hook, a little world, a character who cheats or makes a
mistake, the consequence, and a closing moral or idiom. The included example `example/ship-bell/` (70 s, 37 shots)
rebuilds the delivered clip.

## Look (keep every point)
- **3D that reads as 2D.** Flat toon shading (3-step ramp), screen-space ink lines (#1c1420), bright saturated grade,
  soft colour leaks and light bloom. Even night scenes stay a readable blue, never dark.
- **Characters are 2D sprites made in Flow by the user.**
  - Each sprite is a white ball HEAD (hat included) plus a COSTUME torso, with no face and no limbs, in 4 views
    (F/Q/S/B) on green.
  - The engine puts both pieces on camera-facing planes and picks the view from the camera angle (mirrored on the
    other side).
  - It draws the face onto the ball (eyes, brows, mouth, cheeks, beard/moustache/glasses options) and adds thin black
    3D stick arms and legs with ball hands.
  - The head sits SUNK into the collar and is anchored there in 2D, so the neck hole never shows. The user flagged this
    in v3; don't lift the head.
- **Camera is fast and always moving.** About 1.7 s median shots, with push-ins, orbits, cranes and motion-blur whips.
  One dissolve or light sweep per time jump.
- **Before the climax, a silent build-up pause** (`pause` in project.json): slow shots, no music, then the hit.
- **Captions:** one 1-4 syllable chunk at a time, white Prompt Bold with a dark stroke at y 1350, kept in a band that
  never covers a face.
- **Props never clip** through tables or bodies. Check stills at the props' moments (tilted props: `rotation.order='YXZ'`).
- **Audio:**
  - The VO leads the mix.
  - Synth SFX sit about 13 dB under it, and the story motif (the bell) has its own bus about 7 dB under.
  - The ambience bed is about 24 dB under.
  - The music bed (an original synth waltz written per section) is about 12 dB under, ducked under speech, and
    silent in the build-up.
  - Master to -14 LUFS / -1.5 dBTP.
- **ALWAYS deliver both** `<title> (มีเพลง).mp4` and `<title> (ไม่มีเพลง).mp4`, plus `ปก.jpg`.

## What the user gives / what you give back
- **The user gives** the story idea or script, the ElevenLabs VO mp3, and the Flow images (zip of C01-F ... C0N-B).
- **You write** the script if asked: about 800 Thai chars per 60 s, short sentences, one hook line, a twist, and a
  closing idiom/moral. Tag speakers as the user's VO rules say.
- **You give back** the Flow agent prompt for the characters. Fill `templates/agent-prompt-template.md`:
  - Keep every CRITICAL RULE, including both ORIGINALITY rules, and keep "Q CLEARLY 45°".
  - Attach `templates/STYLE-faceless-cast.jpg` + `templates/STYLE-views-FQSB.jpg`. These are the user's own images,
    the only style refs that ship in this skill.
  - If the user wants refs cut from an original video, cut them in that project. Never put them in the skill.
  - Write every costume colour as hex, never green or teal.

## Workflow (project root = this folder or a copy of it)
1. **Setup once:** follow `SETUP.md` (node 18+ with playwright Chromium, python3 with numpy, scipy, pillow and pythainlp, ffmpeg).
2. **Sprites:**
   - Run `python3 tools/sprites.py <flow_dir>`. It keys the green, upscales 2x and splits head/body at the gap →
     `src/sprites/*.png` + `sprites.json`.
   - Then run `python3 tools/headmask.py` (ball mask + fit for face drawing).
   - Check that every C0x has F/Q/S/B. Report missing or wrong views (e.g. Q not turned, a face drawn, a limb drawn,
     green on the costume) and send a one-character redo line: `Only generate C0x (4 views) this time.`
3. **project.json:**
   - `title`, `vo`.
   - `pause` `{at: s in the VO, len: s}`, `tail`.
   - `lines`: one per spoken sentence/island; `|` sets caption chunks, or leave them out for auto-chunking.
   - `cast` (ids, sprite C0x, size s, face options: see templates/engine-cheatsheet.md).
   - `cover` `{sub, l1, l2, opts:{cam, tgt}}`.
4. **Timing:** run `python3 tools/timing.py`. It writes `aud/vo.wav` (pause inserted) and `src/timing.json`
   (islands, captions, mouth envelope).
   - If it prints MISMATCH, merge or split `lines` to match the islands, or change `silence_db`/`silence_min`.
5. **World + shots:**
   - Keep world.js lines 1-120 (sky, sea, lights). Build the new story's sets below with the kit (toon/mesh/rbox/
     canvasTex). Add each set to `reset()` in shots.js.
   - Write the shot list in shots.js: one `S(id, t0, transition, fn)` per setup, times taken from the islands
     that timing.py prints (or `src/timing.json` `islands`/`caps`). Write `COVER` too.
   - Read `templates/engine-cheatsheet.md` first.
   - In `initShots`, swap the hand prop (`Wd.makeSandglass`) for the story's prop if it has one.
6. **Check stills before rendering:**
   - Run `node src/render.js stills out/chk <t...>` (2-3 per shot, plus every prop contact and every lean/nod), then
     `bash tools/sheet.sh out/chk out/sheet_`, and look at the sheets.
   - Check for: no neck gap, no clipping, faces facing the right way, captions off faces, light bright enough.
   - Also run the BENCH line-up: `node src/render.js bench out/bench.jpg`.
7. **Render:** `bash tools/render_all.sh 4`. It takes about 4.5 s per frame per worker, so about 45 min for 70 s with
   4 workers. Run it in the background and keep working.
8. **Audio:**
   - Edit the EPISODE blocks in `tools/audio.py` (ambience levels, SFX + motif events) and `tools/music.py`
     (sections re-timed to the new beats; keep silence in the build-up).
   - Run `python3 tools/music.py .` then `STEMS=1 python3 tools/audio.py .`.
   - Listen to or measure each stem; the motif must be clearly audible (+8 dB or more over the bed at each hit).
9. **Finish:**
   - Run `bash tools/finish.sh <out_dir> "<title>" 26` → both mp4s at -14 LUFS (crf raised until each file is under
     the MB limit).
   - Then `bash tools/cover.sh <out_dir>/ปก.jpg`. Keep the big title line clear of tall Thai tone marks from the line
     below.
10. **Deliver:**
    - On the user's computer put the files in `~/Desktop/edit-video/<project>/<version>/` and open the clip for them.
    - On a phone, send the files back in the chat (lower the bitrate if a file is too big to send).
11. **Fix rounds:**
    - Re-render only the changed frame ranges: `node src/render.js video fix/s_A_B.mp4 A B`.
    - Then `python3 tools/splice.py` → out/full2.mp4, then `SRC=out/full2.mp4 bash tools/finish.sh ...`.

## Rules
- Characters and sets must be original. Never copy a reference video's characters, ship, colours or shots.
- Never bundle third-party reference crops into the skill or into the agent prompt's STYLE refs.
- Both music versions every time. Captions never on faces. No text inside the 3D world except story props (map,
  slate, log, sign) drawn in canvasTex.
- Change one thing per fix round and verify it with stills at the reported timecode before re-rendering.

## Files
- `src/`: the engine (three.js r169, MIT, pruned to the 3 files used) + fonts (Prompt, Itim, Mali; OFL).
- `tools/`:
  - sprites, headmask: Flow → sprites.
  - timing: VO → timing.json.
  - render_all, sheet, strip: rendering and contact sheets.
  - audio, music: synth mix.
  - finish, cover.sh, cover.js: output files.
  - splice: fix rounds.
- `templates/`:
  - agent-prompt-template.md: the Flow prompt.
  - STYLE-*.jpg: the user's own style refs.
  - LOOK-final-frames.jpg: the target look.
  - engine-cheatsheet.md: the API.
- `example/ship-bell/`: script.txt/.md, vo-elevenlabs.mp3, flow/ (24 Flow images). Run steps 2, 4, 7, 8 and 9 to
  rebuild the example.

## Phone / iPad (cloud)
Works from a phone or iPad, but slowly. Tell the user in Thai before rendering: "เรนเดอร์บนมือถือ (คลาวด์) ใช้เวลาราว 45-60 นาทีต่อคลิป 70 วินาที".
The user attaches the voice-over and the Flow zip in the chat; send the clips and cover back through the session.

## Running on the user's own computer
When Claude Code runs on the user's Mac or Windows PC, install with `SETUP.md`, work in a copy of this folder under
`~/Desktop/edit-video/<topic>/` and open the finished clip for them.⁠‌​​​‌‌​‌‌‌​‌​‌‌​‌‌​​​​‌‌‌‌​​‌​​‌‌​​​‌‌​​​​‌‌​‌‌​‌‌⁠
