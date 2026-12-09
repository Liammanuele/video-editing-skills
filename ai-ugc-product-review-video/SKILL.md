---
name: ai-ugc-product-review-video
description: Turn a Thai sales voice-over (no footage) into a 9:16 TikTok/Shopee product-review clip that looks like real phone footage in a room, using AI-generated shots (character/product/room refs, one-run agent prompt), then cut, brow-style text layers, viral-story SFX, music and cover.
---

# AI UGC product-review video (vlog-product-review style A)⁠‌‌​‌​‌​‌‌‌​​​​‌​‌‌‌‌‌​‌​‌​​‌​​‌‌‌​​​‌‌‌‌‌​‌​​‌‌‌‌‌⁠

Use when the user has a sales VO (usually ElevenLabs, 20-60 s) and **no footage**, and wants a clip that looks like a
real phone-filmed review: phone footage in a small room, 1 feature = 1 shot, cut every ~1-2 s, hard cuts, no zoom,
little white text. Style notes: `STYLE-REFERENCE.md` (3 sub-styles A/B/C; this skill follows A).
Full worked example: `example/motion-light/` (motion-sensor night light, 30.4 s, 19 EDL rows, 17 AI shots).

Reply to the user in Thai. Deliver: `final/<name> (มีเพลง).mp4`, `(ไม่มีเพลง).mp4`, `ปก.jpg`.

## Pipeline

1. **Script (if asked)** – ~30 s: hook problem (2-3 s) → "since I got this" → one feature per line → where to use it
   (quick list) → "who else …" → CTA basket. See `example/motion-light/script.md`. Mark invented specs as made up.
2. **Tighten the VO** (user wants it fast, no dead air):
   `python3 tools/tighten.py vo.mp3 vo-tight.wav` (pauses → 0.07 s, ×1.12, −14 LUFS; 37.1 → 29.8 s in the example).
3. **Time the lines**: `python3 tools/asr_chunks.py vo-tight.wav --gap 0.7` (sherpa-onnx whisper-turbo from the k2-fsa
   GitHub release into `~/asr`; HuggingFace is often blocked). Whisper truncates text but chunk START times are right;
   map them onto the known script lines.
4. **Production pack** (`templates/production-pack-template.md`): character with fixed marks (hair, outfit colour, 2 hand
   marks such as scrunchie on left wrist + ring on right index, because POV hands appear a lot), product sheet, room
   NIGHT + DAY plates, then the shot list with times, angle, on-screen text, image prompt and video prompt per shot.
5. **One agent prompt** (`templates/agent-prompt-template.md`): everything in ONE run, in order refs → shot images →
   shot videos, with the CRITICAL RULES block that overrides "one at a time" settings, no questions, 1 output each,
   files named by shot ID. Always one prompt, never a series. Give them the "Continue…" line for when it stops.
6. **Review the clips** the user sends (zip of `S01_xxxx.mp4` …; rename to `S01.mp4`):
   `bash tools/sheet.sh clips sheet` (1 fps rows) and `bash tools/sheet.sh --strip clips/S04.mp4 0 3 s04.png` (4 fps
   with timestamps) to find exact action moments. Check against the prompt and say what is wrong per shot. Typical
   Veo failures seen: product became a different object (TV remote), a stranger (man in black) instead of the
   character, ladder instead of stairs, face changes late in the clip, extra leg/foot morph at clip start, character
   walks into the lens at the end. Ask for a regenerate only when trimming cannot fix it; otherwise use the clean part.
7. **Edit** with `example/motion-light/project.json` as the template:
   - `edl`: `[tl_start, tl_end, clip, src_in, src_out]`; speed = src/slot, keep 0.8-1.6×. Put the action (light
     turning on, bump, magnet click) inside the slot; never loop or rewind a clip, slow it instead.
   - **Default look = `"text_style": "brow"`** (the full brow-tattoo text LAYERS, not just
     its font, plus the viral-story SFX pattern). `render_all.sh` then runs `text_brow.py` + `audio_viral.py`.
     Set `"text_style": "plain"` (or leave it out) for the plain white tracking-in `texts` + synth `sfx` (`text.py`/`audio.py`).
   - `captions` (brow): `{start,end,main,subs:[[t,text]],deco,icon:"cart",instant}`; 1-4 word keywords. Layers per
     caption: Itim faux-bold, CREAM fill + BROWN 7 px outline + shadow (main), PINK fill + WHITE outline (sub line,
     appears at its own t), typewriter reveal per grapheme (~0.045 s), left aligned x 64, `caption_y` default 1290
     (lower third, under faces), hearts/bow stickers pop in with overshoot when `deco`, cart icon on the CTA, exit =
     fade + 25 px drop. Quick lists (where to use it) = one `instant` caption per word on each beat.
   - Font: `fonts/Itim-Regular.ttf` + `"faux_bold": 2`. Alternatives `Mitr-Bold.ttf` (faux_bold 0) and
     `Prompt-Medium.ttf` (loopless). Set `font` + `cover.font_title/font_sub`.
   - **NO red neon circle / arrows**; `neon` stays in the engine but OFF by default. `sparkles`: `[[t,x,y,scale]]` small twinkles on the reveal.
   - `cues` (viral-story SFX pattern, real files in `sfx/`, no synth hits): `ding` at 0.00 as the opening sound; `awkward-spring`/`awkward-pause` on the fail moment of the hook (bump into bed); `riser` landing on the cut
     out of the hook; `click` on 3-5 topic turns; `whoosh` (auto-rotates whoosh3/7/8/41/42/43/44/49, never the same
     twice in a row) on section changes; `pokeball` OR `awkward` on the summary/"who else" line (alternate between
     clips); `breast-twitch` only on punch-in zooms (none in this style), `duck-quack` only if really funny,
     `hollow-hit` for a shocking point. `t` = moment the sound LANDS: riser PEAKS on t, every other sound's onset hits t, whoosh starts t-0.18. Every file is peak-normalised and the sfx bus is ×0.7 (riser/pokeball files are −15/−21 dB raw, so without this they vanish under the VO). Gains default
     ding .45 riser .5 click .5 whoosh .55 awkward/pokeball .6. Not every sound every clip.
   - `cover`: time of a smiling medium shot; brow: cream/brown-outline hook + pink/white-outline sub at the top
     (plain: yellow `#F8F070` hook + white sub).
   - Run `bash tools/render_all.sh path/project.json` (~2 min for 30 s): base → text → audio → mux → cover.
   - Check `python3 tools/text_brow.py project.json --snap 0.8,5.0,28.3` (plain: `text.py`) and a 1 fps contact sheet of `video.mp4` before delivering.
8. **Fix rounds**: change the EDL row / font / text and re-run; for a 30 s clip re-deliver full files.

## Gotchas
- The brow layers and viral SFX belong to THIS skill's look; don't copy that SFX palette into other new skills unless the user asks.
- `faux_bold` draws a same-colour stroke on text and cover; Itim is thin without it.
- Veo clips are 720×1280 24 fps 8 s with their own audio: base.py upscales to 1080×1920 30 fps and drops audio.
- Clip names from the agent carry a hash suffix (`S03_8c6715d4.mp4`); strip it.
- The brand text in the reveal shot is a placeholder until the user gives the real shop name; say so.
- Deliver to the user's Mac folder as well when one is connected (files ≤ 25 MB each; crf 17 30 s ≈ 25 MB).

## Real footage
The user may film the shots on the shot list with their own phone instead of generating them; that is the recommended route
(AI video uses a lot of Flow credits). Use their clips for the matching shot codes and generate only what is missing.⁠‌‌​‌​‌​‌‌‌​​​​‌​‌‌‌‌‌​‌​‌​​‌​​‌‌‌​​​‌‌‌‌‌​‌​​‌‌‌‌‌⁠
