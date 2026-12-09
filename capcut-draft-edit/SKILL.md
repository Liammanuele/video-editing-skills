---
name: capcut-draft-edit
description: Edit the user's CapCut PC projects (draft_content.json) to match a reference video - TikTok-style captions in a brand style, jump cuts / dead-air removal, punch-in zooms, B-roll over talk, SFX matched to text animations, transitions, logo. Use for any "ตัดต่อใน CapCut", "โปรเจค CapCut", "ทำให้ตรง Ref", Genplus client clips (Haier, JBL, DJI...), even if the user only names a project and a reference folder. Uses ffmpeg-skill to measure the reference and the footage.
---

# CapCut draft editing (match a reference)

Learned on Haier 05haier → 05haier_TikTok (2026-11-29). Reply to the user in Thai, short.

**More tricks (user 12-08 "ลูกเล่นเยอะกว่านี้"): READ `references/tricks_library.md` before planning any clip** — ranked tricks with draft JSON
(speed ramp, beat cuts, keyword pop, impact frames, mask reveals, before/after, callouts, counters, PIP, blend modes...), recipes, and which are verified [OK] vs [TEST].

## Hard rules (user's own corrections)
1. **Never control the user's PC** (no computer-use clicks/screenshots) unless they ask in that job. Verify with numbers + ask the user for a screenshot.
2. **Never overwrite the user's draft.** Make `<name>_TikTok` copy. Before every write: CapCut must be closed (`Get-Process *CapCut*` empty); back up `draft_content.json` (e.g. `draft_content.<step>_backup.json`).
3. **The user edits between rounds.** Always re-read the current draft first and build ON TOP of their edits (length, cuts, values). Never re-run an earlier build script that would wipe their work.
4. **Talk in CapCut UI numbers, set values from known numbers — never guess from pixel crops.**
   - Stroke "Thickness" UI = JSON `strokes[].width` × 500 (0.078 = 39, 0.09 = 45, 0.02 = 10). Exported mp4 refs don't contain the value: ask the user, or read it from their old project JSON.
5. **No gaps** between host clips and inserts (B-roll must butt against each other / the host cut exactly).
6. **SFX not repeated, not dense**: ≥2 s apart, same sound not again within ~6 s. Order / basket / "กดสั่งซื้อ" lines = **Ka-ching** (user's CapCut Favourite "Ka-ching (shopping / cash register sound)(1243277)", file `Cache/music/c025f0aaa7f9c656ea6067de522a1d48.mp3`, template in project `01HaierNov26_TikTok`).
7. **Keyframe zooms (user's 06 pass, 11-29 — my earlier ones never showed):** `time_offset` is in **SOURCE time** (`source_timerange.start + offset`), and write 4 property tracks like CapCut (PositionX 0, PositionY 0, ScaleX ramp, Rotation 0). Per clip:
   - **Hook**: opening shot quick eased zoom 1.0 → 1.2 in ~0.43 s (`FreeCurveInOut`), then hold.
   - **In-scene zoom** ×2: slow 1.0 → 1.2/1.25 running across 2 back-to-back host pieces (user groups them as a Compound clip and ramps ScaleX over it; I ramp piece A 1.0→m, piece B m→Z = same picture).
   - **Punch** ×1: quick eased 1.0 → 1.2 in 0.3 s ~1/3 into a visible host shot.
   - Other host cuts keep the static 1.25/1.0 jump cut. Never touch the user's own keyframed shots.
0. **Nothing here is fixed** (user 11-29): every value below is an example of what fitted one clip. Judge each clip and change sounds, zooms, positions, transitions to fit it; the user's own edits are taste per clip, not new hard rules.
10. **User's 07 pass (11-29, "ทำดีมาก แก้นิดหน่อย")** — good defaults: title B-roll starts at the door-opening moment (254 src 6.3); no transition between two near-identical shots (freezer → freezer door); one B-roll gets a slow zoom-out 1.2→1.0 over the shot; end shot = close-up of the Haier logo + energy label (266 src ~1.5) with the CTA caption at the **bottom** (y -0.48); typewriter SFX trimmed to 0.77 s; swipe SFX vol 0.47; SFX may sit on the spoken key word instead of the caption start (bell moved +1.9 s onto "ข้ามปี"); 2-line captions: short big line 1, longer small line 2 ("ใครชอบตุน / ของกิน ติดตู้เย็น"). Drop host scraps < 0.3 s after dead-air cuts (a 2-frame piece flashes). Diff method: `build_fridge.py cfg --dry out.json` rebuilds my version, then dump both and compare.
9. **Sounds are chosen per clip, not a fixed map** (user 11-29): pick each caption SFX and the BGM for that clip's mood from the whole pool of sounds in the user's projects (`build_fridge.py` pools every project's audio by name). Different BGM per clip. Captions get an out-animation too (Fade Out / Flip Fall).
8. Fix every point the user lists in one round; report in a short list with the UI values used.
6. Measuring tools must not litter: `loudness.py` writes `*_loudnorm.wav` next to the input — copy the file to scratchpad first (or delete only the files you just made).

11. **Clips of one batch must differ (user 11-29, 08 vs 09 "ซ้ำกัน")**: each clip gets its own set of caption in-animations, SFX, transitions and hook/title sounds, matched to its mood; don't reuse one set across sibling clips. Restyle a user-touched draft without touching cuts: `scripts/restyle.py scripts/cfg_restyle_08.py`. Only use effects whose cache file still exists (`Cache/effect/<id>/...`); many old ones were cleared.
14. **Caption must never cover the host's face (user 11-29, 10haier "ถังซักใหญ่")**: the top spot (+0.505) is only for shots with no face up there. If the host's head/face is inside the caption box at any moment of the caption (host leans in, holds clothes up close), move the caption DOWN (2-line -0.373, 1-line -0.42) over chest/clothes/product. Check after every build: `python scripts/capfaces.py <project> <outdir>` = frames at 15/50/85 % of each caption from the top visible video, cropped by its clip scale, caption box drawn red; tile them and look.
15. **User's 10 pass (11-29)**: removed one face-covering caption + its SFX, moved another down; first B-roll got a slow zoom 1.0→1.2 (no transition); host→B-roll transition done by grouping host+B-roll into a Compound clip on the host track (transitions only work same-track) — "Buzz Sweep"; feature name ("Shower Rinse") as a small separate caption ABOVE the 1-line feature caption (scale 0.86) with "Path Writing"; Typewriter caption → "Continuous Typing Sound" 0.7 s; last B-roll dropped → end on the host, CTA y -0.37; BGM louder (0.46 on a -22.5 LUFS track ≈ -29 LUFS effective).
16. **"More fun" pass (user 11-29 for 11)**: new upbeat BGM (Funny Clowns Groove, vol 0.18 ≈ -27 LUFS), ~8 extra keyframe zooms (slow in/out on B-roll, eased punches 0.3 s), confetti overlay = `scripts/assets/confetti_burst.mov` (self-made ProRes 4444 alpha, 2.4 s, `assets/confetti.py` renders it; CapCut cache has no confetti effect) on a track above the logo + "Party Popper Explode 01.wav" (LIB\Party Sound Fx) vol 0.4 replacing that caption's SFX. Script: `scripts/fun11.py` (config at top).
17. **User's 11 pass on my fun pass (11-29)** — kept every zoom, the face fix, CTA on host and the confetti mov (alpha works in CapCut) + popper at the year-end climax. Changed: (a) **product title compound moved down** (outer y 0 → -0.75) because it sat on the host's head in B-roll 224 — the face rule covers the title too; `capfaces.py` now checks compound titles. (b) BGM Funny Clowns 0.18 → **0.12** (≈ -31 LUFS effective; busy funk needs lower than a soft track). (c) Only ONE confetti: the 2nd spot (7.23 "ดีที่มีตัวช่วย") became CapCut video effect **"Golden Ribbon"** (effect_id 7399471517320416518, cached; speed 0.4, luminance 0.33, filter 0.25) over that whole host shot + SFX "Kiran. Metallophone. Transformation" vol 0.43 — vary the celebration effects, don't repeat one. (d) Dark B-roll 236 got Adjust brightness 0.13.
13. **Product-name title (user 11-29, MOST important text)**: when the host says the product name, "ตู้เย็น 1 ประตู" + Haier LOGO png sit on ONE line (logo right of the text), "รุ่น EHRA147ONL" small below. "Haier" is never typed — logo only. Copy the user's 07 layout: `scripts/title_from.py 07haier_TikTok <targets...>` (build_fridge's TITLE_WORD/LINE2 split was wrong for this). **Model name = what the host SAYS, not the box/label code** (user 11-29: host said "1217 Series", I wrote "รุ่น HTW110-1217BS" from the label = wrong; user fixed line 2 to just "1217 Series"). Check the whisper transcript for the name before writing line 2. New product: add `--line1 "เครื่องซักผ้า 2 ถัง" --line2 "1217 Series"` (shrinks text+logo together to ≤800 px, centred). Full new-clip flow (10/11haier): talk wav from the host track → whisper → silencedetect → B-roll contact sheet → cfg → build_fridge → shake measure → restyle → title_from.
12. **Stabilize shaky footage**: video material `stable = {"stable_level": 2, "matrix_path": "", "time_range": {"start":0,"duration":0}}` (the user's own 07 setting). Measure first (phase-correlation jitter after 0.5 s smoothing; ≥3 px on 1080 = shaky; tripod host shots ~1 px).

## Draft file facts (CapCut PC 9.x)
- Projects: `%LOCALAPPDATA%\CapCut\User Data\Projects\com.lveditor.draft\<name>\`. Plain JSON.
- Write the same JSON to: `draft_content.json`, `.bak`, `template-2.tmp` in the root AND in `Timelines\<main_timeline_id>\`.
- `draft_content.json` field `"id"` MUST equal `Timelines/project.json` `main_timeline_id` (= the Timelines sub-folder name). A new uuid there = project silently won't open.
- New project copy: copy folder (hard-link the big mp4s with `os.link`), new `draft_id` in `draft_meta_info.json` + new entry at top of `root_meta_info.json` `all_draft_store` (back that file up), clear `tm_draft_cloud_*` fields. Media paths use `##_draftpath_placeholder_<uuid>_##/materials/...` → put extra files (logo png, sfx wav) in the copy's `materials/video|audio`.
- Times in µs; keep every time on a whole frame (multiple of 33333 at 30 fps).
- Splitting/cloning a segment: clone each `extra_material_refs` material with a new id (speeds, canvases, animations...). Transitions live in the **earlier** segment's `extra_material_refs` and only work between touching clips on the SAME track.
- Text: `materials.texts[].content` is a JSON string (`text`, `styles[]` with `range`, `size`, `fill`, `strokes`, `shadows`, `font.path`). Two-size lines = two styles with ranges split at `\n`. Also mirror `border_width`, `has_shadow`, `line_spacing` on the material. Position/size = segment `clip.transform` (y: +1 top … -1 bottom) and `clip.scale`.
- Zoom: static `clip.scale` x=y (uniform). If keyframes: ScaleX only (ScaleY is hidden in UI and breaks uniform scale), x/y transform 0 so the person stays centred.
- Template sources: copy text/animation/transition/audio materials from the user's older projects of the same client (scan all drafts for `materials.texts` fonts/colours and `materials.transitions` names).

## Workflow
1. **Read**: draft tracks (types, segment times, source ranges, volumes), what's done already. Read the ref folder.
2. **Measure the ref with ffmpeg-skill** (`look.py --tiles`, `look.py --at T`, `cut.py` a section, `scenes.py`): caption text, centre y, width in px on 1080, line gap, 2nd-line size ratio, colours (sample pixels), jump-cut rhythm (punch-in alternation), transitions, logo. If the same product's finished ref exists, follow its caption wording/style.
3. **Footage**: render the talk track with `cut.py --segments` (source ranges), transcribe with whisper medium Thai (`word_timestamps=True`), find dead air with `silence.py --threshold -30 --min-silence 0.25 --dry-run --json`.
4. **Build** (python script in scratchpad, args for tunable values):
   - Dead air: cut silences with 0.06 s margin, keep ~0.8 s at the end for the CTA; ripple every other track via an old→new time map.
   - Jump cut + smooth zoom: keyframe each host piece 100→125% (rule 7); check face framing by cropping frames at 125%.
   - B-roll on an overlay track over matching lines, volume 0.
   - Captions = short key phrases (not full subs), brand style, keep widest line ≤ ~720 px of 1080 (TikTok safe zone), ref positions.
   - SFX = one per caption, **matched to its in-animation**; whoosh/swipe on transitions; volumes from measured LUFS (~0.25–0.45).
5. **Validate**: every `material_id`/ref exists, no overlaps per track, files/paths exist, re-run silence check on the new cut. Then ask the user for a CapCut screenshot; never claim "ตรง Ref" unseen.
6. Save a STATUS file / memory note with values used.

## What the user's own finished pass added (05haier_TikTok, 11-29) — do these by default
Diffed my v4 against the user's final project. My misses:
1. **Alignment**: B-roll in/out and caption in/out snapped exactly to host cut points (my ripple left 1–3 frame offsets/gaps). After any ripple, snap every overlay/text edge to the nearest host cut within 0.2 s.
2. **Product title = real logo**: "ทีวี" text + `D:/Genplus/PNG NEW/Haier Blue.png` (scale 0.31) + "QLED รุ่น 65H6F" (size 13.5) grouped as a compound clip with **Fade In** — never type the brand name as text.
3. **End card**: `D:/Genplus/PNG NEW/Haier/CI/จบ ขาว.mp4` (~0.97 s white Haier logo) appended after the last host shot; CTA caption ends before it.
4. **Background music**: CapCut "Cool and upbeat R&B/funky(1699379)" vol 0.13, whole clip, fade-out ~1.8 s.
5. **Look**: a whole-clip filter/adjust track ("Glow", value 1.0).
6. **Opening hook sound**: "CINEMATIC SF FX_04" at 0.0 (vol 0.36) + "swoosh sci-fi door transition 1" / "Pyrroline" into the first B-roll/title (~3.4–3.8 s) — all from the user's CapCut Favourites (Audio > Sound effects > Yours > Favorites).
7. **Fewer captions**: dropped redundant ones (title line now a graphic; "ทีวีจอใหญ่จาก Haier" removed). ~9–10 captions per 37 s.
8. **Fewer SFX**: removed my duplicate swipes; SFX volumes 0.22–0.36.
9. **Keyframe zoom on 2 shots only**: opening shot 125→100 (zoom-out reveal) and one long late host shot 100→125 (keyframes on PositionX/Y, ScaleX, Rotation as CapCut writes them).
10. **Transitions on some joins only** (kept 4 of my 6).

## Sony (12-01, "SONY NOV01" → `scripts/build_sony.py`)
Style = user's exports `D:\Genplus\2026\12 DEC\SONY\SONY_NOV02-04.mp4`: EN title SSTBold + Thai line DB Helvethaica X Med, white, black outline, ALL text at the TOP (user r2), line_spacing -0.23 (user's value).
User r2 notes = defaults for every clip: **always stabilize** (handheld footage; measure jitter, ≥5 px = shaky), never insert/keep shots with wild camera moves (scan per-0.5 s motion, keep calm parts), add CapCut video effects on key lines, and a cinematic warm grade (no warm filter cached → Adjust temperature/contrast/shadow + Glow; ask user to download a film filter in CapCut if Adjust isn't enough).

**Sony v2 (12-08, NOV 05/06/09 storyboard cuts) -> `scripts/build_sony2.py cfg_sony_XX.py`**: user's VO kept, shots re-ordered to the
storyboard image, + split-screen strips (`PANELS`: Rectangle mask w=1/n, x=-1+w+2wk, staggered video in-anim), `EFFECTS` (any cached
effect incl. inside compounds), `FILTERS`, `LOOKS` (time-limited Adjust = "filter", e.g. Y2K: temp +.3 black +.25 contrast -.15),
photo bursts (photo scale 1.19 for 4000x6000), big number texts ("1979" -> "2026"). Status `E:\VideoStudio\STATUS_sony_nov05-09.md`.
preview_draft.py: stills now loop; its final mix can hang on long multi-input VO (05/09) - kill own PID, don't wait.

**User's own pass on SONY NOV 06_TikTok (12-08 13:26, "ศึกษาจากที่ผมแก้") = defaults for every Sony clip** (diff of our 13:14 build vs theirs):
- **BGM matches the clip's theme + is LOUD enough**: our "Bright fun cute pop" 0.06 → "70's retro funky soul BGM(1216831)" for the Y2K/retro
  headphone; **0.31 in the hook (0-5.2 s), 0.20 under the VO**, and the music after the hook is cut to a later part of the song (src 32.33).
  Our BGM levels (0.04-0.11) were too low in all 5 clips.
- **SFX much louder**: ours 0.11-0.18 → theirs 0.30-0.45 (swipe 1.59, pop/typing 1.0). Typing trimmed to 0.87 s.
- **Rhythmic SFX**: one 1.1 s "High swishes" → three 0.37 s copies back to back (0.36 each) = a triple swish on the beat.
- **Shutter click "click (camera shutter sound single)(930981)" vol 0.42 on a photo cut** (camera brand!). Marimba 2.mp3 0.17 instead of a cartoon whoosh.
- **Effects only where the line is about them, short**: Retro DV 2 only over the "Retro Vibes, Y2K Style" line (3.2 s), not 7 s from the earlier line;
  Concert Pulse + its cut-out copy removed (too much); end effect Party Pop → **Star Cubes**.
- **Fewer big words**: our giant "Y2K" text (scale 2.95) deleted; "Retro Vibes" caption moved to the TOP (y 0.63, scale 0.81).
- **CTA line 2 = Thai selling line "พิกัดในตะกร้าด้านล่าง"**, not an English slogan; CTA scale 1.15; **End Credit.png 2.13 s appended at the end**.
- Caption scales tuned per line (1.06 / 0.81 / 1.15) — don't use one fixed 0.92 for every line.

**User's own pass on SONY NOV 05_TikTok r6 (12-09 13:18, "อยากให้คุณเรียนรู้") = defaults for every clip** (diff vs before_r6 + r6 notes):
1. **Frames/callout boxes must read as CLOSED shapes.** My corner-bracket box (r6_box.png, thin 6 px corners, line touching its right
   edge) looked broken ("ขาดๆหายๆ"). Use a full frame with a solid right side, or put a CapCut **Sticker shape** (rectangle) behind as the box.
2. **The user's own saved sounds = CapCut "Yours > My presets"** (Media panel) — table + paths in `references/user_presets_sfx.md`.
   In a draft they show as audio named "My presetsN##<uuid>". Prefer these over library guesses for caption/hook hits.
3. **SFX sync = start ON the animation start** (0 to -0.2 s early, never late). User moved: typing 16.40 → preset16 at the caption start 15.93;
   Pyui 21.20 → preset15 at 21.00 (0.2 s before a 0.5 s Slide Up); Crisp click → preset7 at 11.00 (caption 11.03); preset7 also on the
   4.37 caption; end sting preset18 at 34.30 (0.2 s before End Credit). Split-screen: 3× "Tap sound, slide, swoosh(1194478)" 0.27 s vol 0.42
   at EXACTLY each panel's slide-in (24.93/25.20/25.53) instead of my Rapid swish ×3. Shot change in hook = "Swipe sound, slide sound series"
   0.35 at the cut. Glitch1 dropped. Shutter: Canon50D shutter 0.30 + VHS rewind 0.45 at the 1979 cut. Preset vols 0.55-1.0.
4. **Animation In = from the user's Favorites** (cloud list, not in local files; ask for a screenshot if needed). Most-used in their own
   projects: Fade In, Flash Gather, Showing Up, **Slide Up**, Hardened Fluid, Rapid Unfurl, Project 2x, Wave in, Inhale, Luminous Flip,
   Radiant Echo. User changed "Up" (0 s) → **Slide Up 0.5 s**; split-screen panels Shake Down → **Slide Up / Slide Down / Slide Up**.
5. **Stabilize per shot**: `stable_level 1` = **Minimum** (user set it on C1070, C1074, C1069 + the hook shot), level 2 = normal. Normal on
   shots that are only a little shaky makes them wobble/sway too much → Minimum there; level 2 only on clearly shaky shots.
6. Also: BGM retro → "R & B / Soul in the golden age of the early 9…" 0.12 whole clip (theme again); giant "1979" + its cut-out removed;
   hook grouped into 2 Compound clips (0-2.2, 2.2-5.27, hook +0.9 s); last CTA host shot removed (C1069 runs to the End Credit).

**Remove BG (user 12-08 "หัดลงใช้ Remove bg", learned from GO5 Christmas / 8 JBL / 9 dec / 4 dec)** = the user's favourite depth trick:
copy the main shot onto a video track ABOVE a big word (scale 3-5, e.g. "GO 5", "ได้ทุกที่") and/or a video effect (Confetti, Zap & Boom,
Anime Bigbang, Gold Coins, Musical Notes) so the person stands in front of them; captions, Glow/filters and Adjust stay above the person.
Whole-frame looks (Retro DV, VHS) also go above. Product photos work too (4 dec: cut-out PNG over Starforce + Blur).
JSON: video material `matting.flag = 3`, `matting.path = <placeholder>/matting\<md5(absolute video path with '/')>`, `extra_type_option 1`.
Masks are local files we can write ourselves: `scripts/cut_masks.py "<project>"` (rembg isnet-general-use, ~1 s/frame) ->
`matting/<md5>/2/mask/<source us>` raw 256x448 uint8 + `maskinfo/<us>` bbox + `mocf` + `matting_result.json`.
In build_sony2: `CUTOUTS = [(t0, t1)]` inside one main shot (keep clear of transitions), texts `{"behind": True}`, effects 4th field "top".
No-board clips (NOV 07/08): order shots by the VO + the user's rough; `KEEP = (until_s, {file: vol})` keeps the user's own opening (live talk) untouched.
Upper bodies cut cleanly; legs/dresses can come out half see-through - put the behind-word up at head height.

## JBL — READ `references/jbl_product_review.md` FIRST for any JBL clip
The user's own 14 JBL clips of Oct 2026 (product review/feature clips + one 10.10 sale clip) and the client's
re-export fixes. That file = the user's real JBL style; the Dec party notes below are one campaign only.
Never download the user's CapCut Space projects to this PC and never drive CapCut on screen — study exports.

## JBL text spacing (user 12-03 "เว้นช่องว่างน่าเกลียด" + "ไม่ได้ใช้สกิลเลยหรอ")
- 2-line Thai captions: material `line_spacing` -0.18 … -0.23 (user's 15 dec / 9 dec). NEVER positive (+0.12 = huge gap).
- Model names: words ALL ExtraBold (MEGA DEAL, JBL SMART TX, BUNDLE SET, SING & GO); Light only for a trailing number ("PARTYBOX 330", "CHARGE 5"). Light words in the middle = ugly wide gaps.
- Names stacked as a pair (SING & GO / SING & PARTY) = same scale. Never put a caption over the product's logo.
- Before inventing ANY text value, scan the user's own projects of that client for it (line_spacing, fonts per range, scale).

## JBL Dec party campaign (ref "18 dec" + D:\Genplus\2026\12 DEC\JBL, 11-29)
- **Model names: ALL CAPS, colour JBL orange [0.992,0.267,0.071] (#FD4412) or white ONLY (brand rule).** Font Kostic Roc Grotesk Wide ExtraBold for the word + Roc Grotesk Wide (light) for the number ("CHARGE 5"), size 15, scale ~1.39, no stroke/shadow, centre y 0 on product shots (lower on people shots).
- Thai captions: DB Helvethaica X Bd, white, thin black stroke, scale ~1.42, y -0.457 or +0.62.
- Fast montage 0.3-1.8 s shots, transitions Heat Leak / Mid Split / Burning Hole / Debut Show, Glow filter, BGM low (0.09), hi-tech SFX from `D:\Tools\ใช้บ่อย\ใช้บ่อย\SFX pack vol.1\...` (Glitch, Ui, Data_counting_graphs, Risers+Hits, Transition Whoosh).
- VO-driven clips: footage muted, VO m4a pieces on audio tracks → `scripts/build_jbl.py` (SHOTS/TEXTS/SFX config). Identify which product is in which shot before placing a name; never put a model name over a different model.
- **User's JBL round-2 notes (11-29)**: (1) dark shots need Adjust brightness — user's own: brightness 0.47 (+contrast 0.25) on the party room shots, 0.32-0.41 on others; rule now = every shot with mean luma Y < 90 gets brightness 0.25-0.45. (2) Captions must have READ time: in-anim ≤ 0.3 s, out 0.2 s (user's own Slide Up 0.25 / Fade Out 0.21), hold ≥ ~1 s, ≥1.5 s on screen; short ones start ≤0.4 s earlier (with their sound) or run on a 2nd text track over the next caption when placed apart on screen. (3) EVERY transition and EVERY caption in-animation gets a sound. User also moved model names to the top (y 0.6), "PARTYBOX" + big "ลดสูงสุด 15%" stacked on one long zooming shot. Script: `scripts/fix_jbl_r2.py`.
- **User's own JBL cut "6 โปร 11.11" (export `D:\Genplus\2026\11 NOV\JBL\6 โปร 11.11.mp4`) = the bar for "เฟี้ยว / hi-tech / fun":**
  - **Graphics mixed with footage**: compound clips that put PNG graphics over the host — promo board ("PROMOTION 11.11" product cards with prices), full-screen red price board (product PNG + name + "ราคา x,xxx.-", Film Wave effect), product hero PNG floating above the host's head with the model name + small feature line, small product PNG row at the bottom. Product images: `D:\Genplus\PNG NEW\JBL\` (+ Product/, PNG/, campaign folders 11, 12.12...). PartyBox: only 330 images there (webp).
  - **Big/small text hierarchy**: huge number (scale 5, "11.11", "50%", "2,789.-") with a small Thai label above ("เตรียมกดช้อป", "ราคาเริ่มต้น", scale ~2); model name big in Roc Grotesk (orange [1,0.28,0.07] or white, scale 2-2.7) + a small white Thai feature line under it (DB Helvethaica X **Med**, scale 1.3-1.5, e.g. "เบสแน่น กันน้ำกันฝุ่น IP67"); a suffix like "NC" set small beside the name. Thai/numbers in orange get a WHITE outline (stroke 0.023-0.056).
  - **Tricks**: freeze frame + sticker animation (toggle switch "Sticky Note") in the hook, confetti on "ลดสูงสุด 50%", text anims Hardened Fluid in / Sparkle Duo-O out, Project 2x in / Ghost Pass out, Silent Panic in, Handprint Cuts loop; transitions Glare II, Cinematic Flare, Heat Leak, Hot Beam Scan.
  - **Sound**: a glitch sound ("Glitch sound that matches th...", vol 0.33) on EVERY text in, shutter click on cuts, Ka-ching (0.19) on prices, game-UI sounds ("Game Click Start", "Get items, get coins"); TWO BGMs layered ("Cute Playful Game Party (Hip-hop)" 0.24 + "Stylish, cool, bright and fun" 0.11).
- **Copyright (user 11-29: "อย่าให้เพลงติดลิขสิทธิ์")**: BGM only from CapCut's library (material has `music_id`, `copyright_limit_type: "none"`) or royalty-free files; NEVER YouTube rips (e.g. PURPEECH, James Brown, Radiohead, Djo files in old projects) and NO Epidemic Sound "ES_" files (subscription licence) — use Pixabay-named files (dragon-studio, universfield, underpixel...) instead. Round 3 for 4 dec: `scripts/fix_jbl_r3.py` (15% big/small, name + feature line, 330 cut-out PNG `assets/partybox330_cutout.png`, confetti, Ka-ching, 2nd BGM).
- **Hook must grab (user 11-29 "Hook ยังไม่น่าสนใจ")**: use CapCut video effects on the hook (effect track, clone from a project that has it + cache file exists). Cached now: VHS Tape, DV Tape, Musical Notes, Golden Ribbon, Twinkly Fireflies, Film Wave, Blur (others need downloading inside CapCut first). 4 dec: VHS Tape on the 4 flash shots, Musical Notes under MEGA DEAL. Plus word-by-word hook text like ref 18 dec ("ลำโพง / รุ่นพี่ / ที่ได้ไปต่อ"): one big word per 0.33 s flash shot (DB Helvethaica Bd white scale 5, y 0.55, thin black outline, no animation = hard cut), words taken from the VO ("ปาร์ตี้ / ปลายปี / ต้องมี / JBL"), a Tactile Click (vol 0.45) on each word.
- **Client "story opening" change (11-30, 4 dec)**: `scripts/fix_jbl_open.py` = replace the hook with new shots at 0 and ripple every track by the length difference (whole-clip filter/BGM stretched, VHS/riser retimed), speed-up via segment `speed` + speeds material; then swap EVERY later shot of the same scene/camera angle, overlay tracks too (user: "หาซีนมาแทนที่ช็อตที่เป็นซีนเดียวกันกับตอนเปิด") — `fix_jbl_open2.py`. A group shout nobody recorded = ElevenLabs 5 voices, atempo to equal length, layered 10-40 ms apart.
- `scripts/preview_draft.py <draft.json> <project dir> out.mp4 [--alt dir]` (handles speed + compound placeholders) = rough ffmpeg render of any draft (cuts, zoom ramps, captions, audio) to check rhythm/faces without CapCut.

## DJI montage (no-VO, 11-30, project "DJI 1" → "DJI 1_cut")
- **DJI = user allows overwriting, and wants everything INSIDE the one project** (11-30): each clip = its own Timeline in "DJI 1" (CapCut multi-timeline: `Timelines/project.json` timelines[] + `timeline_layout.json` dockItems + `Timelines/<id>/draft_content.json` with `"id" = <id>`); `scripts/merge_timelines.py`. Style ref = user's July cuts `D:\Genplus\2026\7 July\DJI\DJI 1..8.mp4`: calm 2-4 s shots → SHOT 3.0 s, no beat matching; too little clean footage → slow-mo (speed 0.35-0.75, segment `speed` + speeds material).
- **ONE finished clip PER source footage** (user corrected 11-30: NOT all footage merged into one). Each = that footage's clean scenes cut + shuffled, muted, own BGM, logo end. `scripts/build_multi.py` (JOBS: clip → clean scene ranges, hook, BGM, transition) builds "DJI 1-01..11"; `prev_all.py` renders rough previews. Chinese-text finding: scdet cuts + 1 fps sheets + subtitle-band crops at 2 fps (no OCR installed; pip install was blocked). 星星很温柔o skipped (subtitles almost whole clip); HUD overlays with Chinese labels (ZXMOTO) count as text.
- (old, wrong reading) Job: re-order the Chinese creator clips from Import (`D:\Genplus\Brands\DJI\drive-download-...`), mute, drop ANY shot with Chinese on-screen text (subtitles come and go - check 5 fps strips of each chosen piece), landscape → `clip.rotation` 90 + scale w/h (1.778) so it fills 9:16 without crop (user: rotate, never zoom-crop), user's logo compound (2.4 s) at the end with a transition (Cinematic Flare), CapCut-library BGM with 2 s fade-out.
- `scripts/build_dji.py`: SHOTS list (clip, src start, len), 1.92 s shots = 4 beats of lo-fi "night city" BGM (125 bpm, src start 0.8); needs names.json (cNN → file name). Old July DJI exports: `D:\Genplus\2026\7 July\DJI\EXPORT 30 CLIPS`.

## Haier house style (from the user's projects + DEC refs)
- Font Kittithada Bold 75 = `C:/Users/liamv/AppData/Local/Microsoft/Windows/Fonts/PSL245pro.otf`, size 15 (2nd line 13.5), fill `#005BAA` [0,0.357,0.667], white stroke UI 39, no shadow.
- Caption centre y: over B-roll/top +0.505; host 2-line -0.373; host 1-line -0.42. Scale ≤1.35, line_spacing -0.22 for 2 lines.
- Logo: `Logo มุมบน.png` (full-frame 1080x1920 PNG, top-left logo) on its own track over the whole clip — from project `04HaierNov26 (1)/materials/video`.
- Text animations in use: From Dream, Typewriter, Buffer Text, Ghost Water (+ Fade Out / Flip Fall out).
- Transitions: Glare II, Chromatic Exposure (0.5 s) from `05HaierNov26`.

## SFX map (local library)
`D:\Tools\sound\sound effect 2026-20260630T064845Z-3-001\sound effect 2026\` = LIB
| In-animation | File |
|---|---|
| Typewriter | LIB\typewriter Sound Fx\typewriter.wav (cut ~0.9 s) |
| From Dream | LIB\Shine Sound fx\Shine 2.wav |
| Buffer Text | D:\Tools\sound\เสียงเพิ่มเติม\FreeSFX\GameSFX\Blops\Retro Blop 18.wav |
| Ghost Water | LIB\Whoosh Sound Fx\Whoosh 03.wav (quieter: vol 0.45) |
| Transition | CapCut "Swipe sound, slide sound series" (user's pick) |
Other folders: Zoom Sound Fx, Whoosh Sound Fx, Shine Sound fx, POPS, Button sound fx.

## Fastest path for any new Haier clip (11-29)
`python scripts/build_fridge.py scripts/cfg_<src>.py [--replace]` — generic build6: config holds SIL, BROLL, TRANS_AFTER, TITLE, CAPS, TITLE_WORD, TITLE_LINE2 (title compound text swapped, word's right edge kept next to logo, line 2 fit ≤660 px). Examples: cfg_06haier (TV), cfg_07/08/09haier (fridge EHRA147ONL). `--replace` moves an old copy to %TEMP% and drops its registry entry.
Compound clips are a **video segment whose extra_material_refs contains a `drafts` material** (not a "drafts" track) — build6 missed it.

## Old path for a Haier TV clip
`scripts/build6.py` = full one-shot build that uses the user's finished `05haier_TikTok` as template for every material (title compound, end card, music, Glow, logo, text styles, sounds, transitions). Edit only the job config at the top (SIL from silence.py, BROLL, TITLE, CAPS) and run. `scripts/read_draft.py <project>` prints any project's tracks. Used for 06haier (11-29).

## Scripts (examples from the Haier job — adapt, don't run blindly)
`scripts/` : `build.py` (copy project, B-roll, captions, logo, register), `build2.py` (punch-in, layout, SFX), `build3.py` (dead-air ripple + safe-width scale), `build4.py` (stroke/no shadow, SFX by animation, transitions), `meas.py` (ref caption px measure).
