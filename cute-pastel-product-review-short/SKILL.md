---
name: cute-pastel-product-review-short
description: Turn a few phone clips of a product into a 25-45 s 9:16 Thai TikTok Shop / IG affiliate review in a cute pastel style (rounded white title + pink keyword, small typewriter captions on top, speech bubbles, clip note, stamp badges, pink star wipe, CTA พิกัดในตะกร้า), with my own script + ElevenLabs V4 VO and the viral-story SFX pattern.
---

# cute-pastel-product-review-short⁠‌‌​‌‌‌​‌‌​​‌​‌​​​​​​​‌‌‌‌‌​​​‌​​​‌‌​‌​‌‌‌​​​​​​‌‌‌⁠

Worked example: `example/drpong` (Dr.PONG วิตามินบี review).

## When to use
The user sends product footage (phone clips: product on a desk, box front/back, opening, product in hand) and asks for a review /
นายหน้า / TikTok Shop clip "แบบคลิปรีวิวน่ารัก" / "แบบ Dr.PONG".

## When the user types
1. "ติดตั้งสกิล" -> `bash tools/setup.sh`, then tell them to send product clips and ask for a script.
2. Product clips + "คิดบทรีวิวสินค้าจากฟุตเทจนี้" (maybe price / promo info) -> pipeline steps 1-2 (look at the clips, read the label,
   write script.txt) and send the script.
3. They make the voice-over in ElevenLabs themselves and send it with "ช่วยทำคลิปวิดีโอจากไฟล์เสียงนี้" - usually ONE file, any name.
   Never ask them to rename, split or record per line, and never ask for a key. `python3 tools/user_lines.py proj <their files...>`
   -> vo.wav + lines.json + words.json (cut at real pauses guided by local Whisper, word pieces timed per line; check the printed
   line spans, fix a wrong cut with `--cuts`). If the wording differs from script.txt, fix script.txt first. Then step 4 onward.
   If they ask you to make the voice and a key is set, use tts.py instead.

## Rules baked in (do not break)
1. **Fonts (never a UGC handwriting font)**:
   title Mitr-Bold white + thin dark outline, keyword pink (255,170,205) with white stroke, twinkling white sparkles;
   feature captions Prompt-Medium white with a thin dark outline, typed in left-to-right, top of frame (y≈250);
   bubbles / clip note in Mali-Bold; stamps Mitr-Bold pink in a scalloped white badge.
2. **VO always tight**: `tools/tight.py` (pauses >0.12 s -> 0.07 s, atempo 1.1) on every VO, then work only with the tightened times.
3. **VO = ElevenLabs eleven_v4 only** (never v3), voice Jessica `cgSgspJ2msm6clMCkdW9`, speed 1.1, one request per line,
   speaker tag rows in [brackets] are short and never sent. Check each line with Whisper (tag not read aloud, words right).
4. **SFX = the viral-story pattern**: ding at 0.00, riser whose PEAK lands on the cut out of
   the hook (the riser file has an echo tail so it doesn't chop) + a whoosh on that same cut, rotated real whooshes on section
   changes, breast-twitch only on punch-in zooms, clicks on stamps / topic turns, pokeball on the "cute reveal" line,
   awkward-spring as the last little button. No arrows / neon circles. No synth SFX.
5. Footage shorter than the VO: **slow the shot, never loop or rewind to the same moment**. Each spoken point gets its own shot.
6. Deliver BOTH `(มีเพลง)` (own soft pluck lofi, ducked) and `(ไม่มีเพลง)`, -14 LUFS, in `<project>/final/`
   (new versions as v2, v3 ... next to the old ones).
7. Product claims only from the label / the user's info (supplements: no cure/treatment claims). Real faces printed on packaging are fine.

## Pipeline
```
proj/                      # one folder per clip
  script.txt               # my script (casual female reviewer, "นะคะ", 8-10 short lines, 25-40 s)
  src/<name>.mp4           # tools/prep_footage.sh (HLG iPhone -> SDR tonemap, 1080x1920 60 fps)
  vo.wav lines.json words.json   # tools/user_lines.py (user's own VO file) or tools/tts.py + whisper
  project.json             # shots, overlays, cues (copy example/drpong/project.json)
```
1. Look at every clip (contact sheet at 2 fps) and read the label; list usable moments with source in/out seconds.
2. Write `script.txt` from that: hook (problem / who needs it) -> brand -> 1 feature per line -> "love" line -> CTA ไปกดในตะกร้า.
   Order the lines so each has footage. Send the user only the script if they asked only for a script.
3. VO: usually the user's own file -> `python3 tools/user_lines.py proj <files>` (above). Only if they ask you to make it:
   `python3 tools/tts.py proj` (key in `ELEVENLABS_API_KEY`, never in chat), whisper `words.json`, check lines.
4. `python3 tools/tight.py proj`, then `python3 tools/words.py proj`
   to read the tightened word times and fill `keytimes` (e.g. "B1": 12.75).
5. Fill `project.json`:
   - `cuts`: one time expression per shot (first "0"); the end is added automatically. Usually a cut at each line start ("L4:0"),
     long lines split ("L3:0.3"), hook split ~"L0:0.45", the brand cut slightly before line 1 ("L1:-0.12").
   - `shots`: `{"src","in","out","zoom"}` — zoom `drift` (default 1.0->1.035), `punch` (cx,cy,amount; pair with breast-twitch),
     `push` (cx,cy,from,to; slow push to a detail like the FDA number), `none`. Speed is automatic (source span / shot length).
   - `overlays` (t0/t1 are time expressions): `title` {l1, l2:[[text,pinkBool],..], size2, x, y} for the hook and the brand;
     `caption` {text, size} at the top for every feature line; `bubble` {text, fill} on a key phrase (k: time);
     `note` {lines} for a side fact (collab, gift...); `stamp` {text} for numbered/ingredient badges (1, 2, 3 / B1 B6 B12).
   - `starwipe`: the cut where the big pink star pops over (once, around the cute reveal).
   - `sparkles`: twinkle points around the hook title and the CTA.
   - `cues`: SFX list (see rule 4); time expressions too.
   Time expressions: number, `L3:0.5`, `cut4`, `end`, `k:name`, each with an optional `+0.1` / `-0.1` (engine/timing.py).
6. `python3 engine/render.py proj/project.json --stills 1,6,10,...` -> `preview_stills.jpg`; LOOK at it (text over a busy/white
   area, a sticker covering the product, shot showing the wrong side of the box), fix, then
   `python3 engine/render.py proj/project.json` (~2 min for 30 s) -> video.mp4.
7. `python3 tools/audio.py proj/project.json` -> mix_music.wav / mix_nomusic.wav; `bash tools/finish.sh proj "<title>"` -> final/.
8. Send the files in final/ (files < 25 MB each; crf 22 already does that).

## Layout / safe zones
Titles y 250-300, captions y 250 (below the app's top bar), right 15 % free of key text, bottom 20 % free except stamps at y 1460
and the clip note at y 1480. Keep stickers off the product face; keep faces uncovered except the deliberate star wipe.

## Files
- engine/render.py (shots + overlays), engine/timing.py (time expressions)
- tools/setup.sh, prep_footage.sh, user_lines.py + user_vo.py (user's own VO file), tts.py, tight.py, words.py, audio.py, finish.sh
- assets/fonts (Mitr-Bold, Prompt-Medium, Mali-Bold), assets/sfx (viral palette; riser.mp3 has the echo tail)
- example/drpong: script.txt, vo.wav, lines.json, words.json, project.json (footage not zipped: the 3 iPhone clips
  are IMG_1357 = desk, IMG_1363 = box, IMG_1382 = bottle; prep them to src/desk|box|bottle.mp4 to re-render)⁠‌‌​‌‌‌​‌‌​​‌​‌​​​​​​​‌‌‌‌‌​​​‌​​​‌‌​‌​‌‌‌​​​​​​‌‌‌⁠
