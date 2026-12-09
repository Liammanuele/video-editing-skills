# เรื่องเล่าการ์ตูนเรียกยอดวิว — Toon Story Hook (recipe for a future skill)

Goal: views + followers. Sells nothing (no product, no basket, no buy CTA). Second-person "ถ้าคุณ…" light survival-comedy, 40–55 s, ends on a cliff-hanger question + "ตอนหน้ามาเฉลย".
Built from: s2 `dof-hud-survival-story-2d` world (base) + s1 `3d-toy-product-promo-short` pop layer (accents). Reference build: this folder (episode 1 "ติดในห้างตอนห้างปิด", 47.0 s).

## Look
- World = s2 engine (canvas 2D multiplane, headless Chromium): slim jointed cartoon girl with gradient shading, every surface gradient-filled, blurred far layers (auto blur Z ≥ 30), blurred foreground objects at Z 7–9 (plants, cone, OTS back of head), tilt-shift DOF + bloom + haze per shot.
- Night palettes: dark blue-violet base + ONE motivated accent light per beat (green exit sign, warm torch, sodium lot lamps). Characters get the ambient tint via `hikerL(Z, {amb, ambA})`.
- Outfit per story: edit `HC` in `engine/puppet.js` (here: mustard cardigan, cream tee, jeans). Side characters via `o.colors` (AUNT guard, FRIEND). Extra props drawn in a story kit (`story/mallkit.js`: shutters, exit sign, display bed, escalator, back door, torch, guard cap, parking lot, cone).
- RULE: every real object is DRAWN in the same 2D style (phone, padlock, price tag, torch…). Never paste a photo onto a drawn character.
- No real brands, no religious/ritual imagery, family-friendly.

## Shots / camera
- 1.0–2.5 s per shot, cut on caption/voice-group boundaries; 20–25 shots per ~45 s.
- Mix angles: wide establishing, OTS (blurred back of head, `drawFront(..., {back:1})` scaled 3–4x below frame), POV phone + `pointHand`, ECU (padlock, price tag, empty bay), low angle (silhouette + flare), profile head close-up (`headSide` x4.4), front head close-up (`bigHead` x4.4–5.2), two-shot side view.
- Always `camKeys` push/drift; accent moments add `CAM.z += punch(lt, at, .35–.6)` (zoom punch) + `speedLines` / `flashW`.
- Frame 0 must already be the hook: scene + first caption + a yellow tag + full HUD visible (first caption start = -0.3 s).

## Layout (1080x1920)
- HUD top at y 172 (below phone status bar): cream card top-left x 60–480 (battery % with icon + "ทางออก" status pill that changes colour/pops), dark clock pill top-right ending at x 1000. HUD hides on the end card.
- Pop accents (tags / starbursts) around y 520–600; check capsules at y 1410; captions centred at y 1240. Nothing with text below y 1620 (bottom 300 px) and captions/accents kept inside x 130–950.
- Faces sit above y ~1150 (caption band), bodies may run behind captions.

## Captions (3 tiers, s1 style)
- Font Kanit Black (`KB`), 92 px max, fitted to 760 px width, white fill + 0.24·size dark outline (#141414) + offset drop shadow. No glow/halo.
- `*keyword*` = yellow #FFD23F; `[warning]` = red gradient pill with dark rim (put trailing "!" INSIDE the brackets); plain = white.
- One phrase per caption, cut by "|" in the script; pop-in scale (back ease, 0.18 s). Captions held to the next one when the gap < 0.5 s. End card: captions off (the card shows the question).
- Thai numbers spoken as words in TTS, shown as digits on screen (`SHOW` map in vo.py: เก้าเปอร์เซ็นต์ → 9%, สามหมื่น → 30,000).

## Pop layer (engine/popfx.js)
- `ytag(text, x, y, rot, t, t0, t1)`: yellow tilted tag with hard dark drop (hook line, comic asides).
- `checkCap(text, x, y, t, t0, t1, bad)`: white capsule with green tick / red cross (progress beats).
- `starburst(text, x, y, t, t0, dur, col)`: comic burst for the 4–5 biggest beats only (twist, scream, punchline). Red #FF5A3C default, purple #7A5CFF for spooky.
- `speedLines`, `flashW`, `punch` for impact frames. Use accents ~1 per 3–4 s, never two at once.

## Story beats (formula)
1 hook "ถ้าคุณ…" (frame 0) → 2 situation gets worse ×3 (lights out, door locked, battery 9%, friend asleep) → 3 silence build-up "แล้วจู่ๆ..." → 4 scare escalates (escalator moves, torch rises step by step) → 5 twist (just the night-guard auntie) + comedy flip (she screams louder) → 6 payoff joke (bed price) → 7 relief → 8 "แต่..." cliff-hanger (car gone) → 9 question card A/B/C + "คอมเมนต์มาเลย" + "ตอนหน้ามาเฉลย · กดติดตามไว้".

## Voice (ElevenLabs)
- Model eleven_v3, voice Mind gbZNaSxK771GgOTJIKRB, language th, stability 0.5, similarity 0.8, `/with-timestamps` (char alignment → caption times). Key from Windows User env ELEVENLABS_API_KEY (never printed).
- Grouped sentences: one TTS call per beat group (2–5 phrases) so the voice flows; "|" = caption break only (not spoken), " " = spoken phrase break. Cached by md5 (re-runs are free).
- Each group trimmed at -42 dB, 10 ms fades, then a designed gap: 0.25–0.4 s normal, 0.5–0.8 s after suspense lines ("...", "แต่...", "แล้วจู่ๆ..."). Tempo 1.0 (1.08 felt rushed).

## Sound mix rules (the s2 fix)
- NO noise beds: no synthesized crowd/room tone/hiss/sizzle/wind. Ambience is carried by music + silence.
- SFX = clean samples only (s1 sfx set: ding, click, shock-sting, hollow-hit, riser, whoosh7/8, awkward, awkward-spring) + tonal synths (sine blips, beeps, low thumps, inharmonic metal rattle). Each sample: trimmed at -40 dB, HPF 120 Hz, LPF 11 kHz, 10 ms in / 50 ms out fades, normalised, then placed at SFX_PEAK -18 dBFS + per-cue offset (voice normalised to -1 dBFS peak).
- Target: loudest 400 ms SFX window ≥ 12 dB under the voice RMS median; zero SFX windows within 10 dB of the voice (checked by `mixcheck.py`).
- BGM = tonal synth only (A-minor sneaky pizzicato 104 BPM + bass → tonal tension drone + high ticks for the scare → playful major pizz after the twist → hard cut to silence on "แต่..." → dim sting chord → soft sneaky loop on the end card). BGM -4 dB, ducked ~8.5 dB under the voice (50 ms RMS envelope, 250 ms smoothing). Result: BGM 15.8 dB under the voice while talking.
- Master: two-pass loudnorm -14 LUFS / TP -1.5, AAC 192k 48 kHz. Verify with spectrogram (qa/spectrogram.png) + gap noise floor (>8 kHz band in the quiet gaps must be ≤ -70 dBFS; true silence gap = digital silence).

## Pipeline (this folder)
1. `lines.json` → `python vo.py` (VO_TEMPO=1.0) → vo-final.wav + timing.json
2. `python make_caps.py` → engine/story/caps.js
3. Shots: `engine/story/shotsA.js`, `shotsB.js`, kit `mallkit.js`, HUD/pops/end card `ui-story.js`, list `shots.js` (END)
4. Stills check: `node render.js stills ../st <t…>` + `python engine/sheet.py st qa/sheet.jpg 7`
5. `python render_all.py 4` (GPU, ~2 min for 47 s) → engine/out/full.mp4
6. `python audio.py` → mix/voice|sfx|bgm|mix-raw.wav ; `python mixcheck.py` (balance)
7. `python finish.py` → toon_story.mp4 (H.264 High, yuv420p, bt709 tagged in the bitstream, -14 LUFS) + _preview_720 ; `python mixcheck.py toon_story.mp4` (gap noise floor)
8. QA: contact sheet, zoom crops of captions/HUD/end card, whisper on the final.
