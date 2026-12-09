---
name: pastel-life-review
description: >-
  "คลิปคนขายของ" (user's name, 12-03) = ป้ายยาไลฟ์สไตล์พาสเทล (Pastel Life Review) — THE DEFAULT for every selling / ปักตะกร้า clip (replaces tiktok-affiliate-clip's motion-graphic style). Make a finished 9:16, 30–40 s Thai TikTok Shop / Shopee affiliate SELLING clip: real-looking MOVING footage of one girl living the problem (Veo/Gemini or stock), cut 1.5–2.5 s per voice phrase, under a cute pastel graphic layer (rounded white Kanit titles + pink keyword, bubbles, scalloped stamps, sparkles, star wipe), with an animated premium product showcase (real cut-out swaying in 3D, recreated screen UI showing each feature), native-Thai ElevenLabs voice (Mind), s3-style SFX and light funky BGM, ending on "กดดูในตะกร้า". Use whenever the user says "คลิปคนขายของ", wants a selling / ปักตะกร้า / ป้ายยา clip "แบบพาสเทล", "แบบคลิป 3+4", "สไตล์ไลฟ์สไตล์", or asks for the selling style they approved, for any product — even if they only send product photos and say "ทำคลิปขายตัวนี้".
---

# คลิปคนขายของ — Pastel Life Review (ป้ายยาไลฟ์สไตล์พาสเทล)

User 12-03: this style is called **"คลิปคนขายของ"** and is the default selling clip, replacing the older tiktok-affiliate-clip look.

The user's approved SELLING style (12-01): s3 UGC's moving people footage + SFX rhythm, s4 pastel's graphic look, plus a much stronger animated product showcase. Reference build: `E:\VideoStudio\01_Affiliate\goojodoq_fb058\styles_v2\a_pastel_life\` (GOOJODOQ FB058 watch, 39.9 s) — watch its `fb058_pastel_life_preview_720.mp4` and `contact_sheet.jpg` before starting.

**Read `references/STYLE.md` first** — it is the full recipe (story shape, cut rhythm, caption sizes/colours/positions, showcase rules, voice settings, SFX pattern, mix levels). `references/example_script.txt` is a shot table that worked; `references/example_caption.txt` a post caption.

## Hook first (the user's #1 priority)
The first 3 s must stop the scroll. Read STYLE.md "Hook (first 3 s) — most important" before writing the script. Use one of three techniques: **H1 pattern interrupt / mid-action**, **H2 curiosity gap**, or **H3 relatable POV callout**. If time allows, make 2–3 openings on the same body and add a side-by-side 3 s comparison.
**Default = H3 POV (user's favourite, 12-01: "ดึงดูดได้ดีมาก")**: a real motion shot of the person's face reacting (smile → shock, hand over mouth) at frame 0 + "POV:" pill + one-line relatable pain in big text + a small stamp. Keep the wording consistent between screen and voice (both "คุณ" or both "เรา"), and don't show the product on her before the story introduces it. Use H1/H2 as alternatives across a product's 5 clips.
Rules for every opening:
- Frame 0 shows the picture and the text; never fade in or open on black.
- Something moves within 0.3 s.
- The text is 7 words or fewer, big, and readable in 1 s.
- A sound hits on frame 0.
- The voice starts by 0.2 s.
- Music plays at full level from 0.

## Why these choices (what the user said)
- Footage must MOVE. A still with a slow zoom reads as cheap; the user explicitly asked for clip-3-style motion. Every people shot = real motion video.
- Font: no handwriting fonts (Itim was rejected). Kanit Bold/SemiBold/ExtraBold, Mitr only for big titles.
- Voice: only native-Thai voices. b4vqHPFcFt5Q1FqfFhVe was rejected as "not Thai". Use Mind `gbZNaSxK771GgOTJIKRB`.
- Product part must SHOW features working (screen UI animating), not static official photos on pink.
- Users hate empty space and a dead bottom; keep graphics full but leave the bottom 300 px and the TikTok right rail (x > 960) free of text.

## Workflow
1. **Product facts**: only facts from the listing/official page. No price, no claims you cannot source (e.g. waterproof if sources disagree). Use the `affiliate-script-room` skill for angle + hook + compliance.
2. **Script**: one benefit story (see STYLE.md "Story shape"), 12–16 phrases, "|" = caption break. Phonetic spelling for brand/model/numbers in the TTS text. Check every line + caption.txt with `references/thai_spoken.md` (spoken Thai, not written Thai) before TTS.
3. **Project**: copy `template/` (this skill) to `E:\VideoStudio\01_Affiliate\<product>\pastel_life\`. It holds `work/` scripts (tts.py, build.py, render.py, audio.py, stage/index.html + timeline.js, fonts). Edit `vo_groups.json`, the shot list in `build.py`, and the showcase scenes in `stage/index.html` (screen UI per feature).
   - Hard-coded paths to update: `audio.py` (SFX dirs `styles\_engine_ugc\sfx`, `D:\Tools\sound`, BGM path) and `build.py` (footage dir).
4. **Footage**: one consistent person. Gemini Pro web in the user's Chrome (stills → Veo image-to-video, short prompts "Animate this photo as a vertical handheld phone video: … No text."); grab only NEW downloads; on "full capacity" retry once later then fall back to Pexels (check `color_transfer`, tone-map HLG/PQ). Write prompts/sources to `ai/SOURCES.txt`.
5. **Product cut-outs**: official photos → rembg → PNG with alpha; recreate the screen as HTML so it can animate.
6. **Build**: `python tts.py --model eleven_v4 --tempo 1.1` → `python build.py` → `python render.py --stills ...` (review) → `python render.py` → `python audio.py` → mux + 720p preview. Key in Windows User env `ELEVENLABS_API_KEY` (never print it). Thai text is rendered by Chromium (Playwright) — never draw Thai with PIL (no raqm).
7. **Checks before sending** (fix, don't just report): contact sheet; zoom crops of every caption/card (broken vowels/tone marks, cut text); black-frame scan; whisper on the final; ffprobe = H.264, 1080x1920, 30 fps, bt709 SDR; loudness −14 LUFS, TP ≤ −1.5. Listening isn't possible for you — tell the user to check the voice by ear.

## Output
`<product>\pastel_life\<name>.mp4` + `_preview_720.mp4` + `caption.txt` (soft-sell + hashtags) + `script.txt`. Remind the user to tick TikTok's AI-generated label when Veo footage is used.
