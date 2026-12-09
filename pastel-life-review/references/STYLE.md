# Style A — "ป้ายยาไลฟ์สไตล์พาสเทล" (Pastel Life Review)

Selling clip, 9:16, 30–40 s. Real-looking moving footage of one girl (story) cut with a premium pastel product showcase, under a cute pastel graphic layer. Merges s3_ugc (footage + SFX rhythm) and s4_pastel (graphic look).

## Hook (first 3 s) — most important
The user's #1 priority: the first 3 s must make people STOP scrolling (not buy — just stop and watch). Plan the hook before anything else and, when time allows, make 2–3 openings and splice each onto the same body (reference: `styles_v2\a_pastel_life\hooks\` H1/H2/H3 + `hooks_compare_3s.mp4` + `hooks.md`).
Three techniques (pick one per version, never mix them into mush):
- **H1 Pattern interrupt / mid-action** — start INSIDE the most dramatic moment, no build-up: e.g. close-up of the phone buzzing in the bag, hard punch-in (1.32 -> 1.16 in 0.18 s) + white flash (≤ 0.35 opacity, gone in 0.17 s — the picture must stay readable on frame 0) + shake pulsing with the buzz, a big 2-word title that slams in (scale 1.25 -> 1 in 0.12 s, ~190 px): "สายที่ 5!".
- **H2 Curiosity gap** — an odd picture or a question the viewer must stay to resolve; the answer lands only after 3 s. e.g. her wrist lights up with "แม่ กำลังโทรเข้า..." (pulse rings on the watch) while no phone is in sight; title "แม่โทรมา… / มือถืออยู่ไหน?"; the next line answers it ("…จมอยู่ก้นกระเป๋า").
- **H3 Relatable callout / POV** — big "POV:" pill + "แม่โทรมา 5 สาย / แล้วคุณไม่ได้ยิน" over her reaction face (shock, hand over mouth) so viewers see themselves.
Rules for every hook:
- Frame 0 already shows picture + text (no fade-in, no black/grey frame, no title card alone).
- Something moves within 0.3 s (real footage motion + punch/shake/pulse).
- Text readable in 1 s: ≤ 6–7 words on screen, big (≥ 110 px titles), white + pink keyword as usual.
- A sound hit on frame 0 (impact/ding + a matching real sound such as phone vibration); voice starts by 0.2 s; music at full level from 0 (no fade-in).
- Same fonts/colours/voice as the body; reuse footage, new Veo only if quick (a reaction shot like "smile turns to shock" took one ~2 min Veo run from a frame of an existing clip).
- Join to the body on a whoosh at a real cut; the body stays unchanged.

## Story shape (one benefit, soft sell)
1. Hook 0–3.5 s: the pain in her life (moving shot, frame 0 already shows the problem + a big title + a UI card).
2. Bridge 1 shot: why it happens.
3. "เลยลองใส่ตัวนี้" (her wrist) -> brand reveal showcase (name spoken + shown).
4. Main benefit on footage (2 shots, with a UI card overlay).
5. Feature run = showcase scenes, one feature per phrase (~2 s each); put one footage shot in the middle so it is not graphics-only for >10 s.
6. Payoff on footage ("ตอนนี้... รับตั้งแต่สายแรก") + stamp.
7. Callback line + star wipe -> CTA card "กดดูในตะกร้า".

## Cut rhythm
- One cut per VO phrase, 1.5–2.5 s; cut 0.04 s before the phrase starts (0.12 s before the brand phrase).
- Each footage moment used once; speed fitted to the slot (no loops, no rewinds).
- Camera moves are done in the graphics layer: hook push 1.04->1.07 then punch 1.16 on line 2; shake 0.5 s on the "buzz" cut; punch 1.12 on the payoff; every other shot drifts +3.5 %.

## Footage
- One consistent woman (cream oversized tee, pink scrunchie, black square watch). Veo image-to-video from Gemini stills (Gemini web, 9:16). Short prompts work better ("Animate this photo as a vertical handheld phone video: ... No text."); long prompts were refused. Quota is flaky ("full capacity") — retry once later, then fall back.
- Grade: eq saturation 1.06, brightness +0.015, gamma 1.02, colorbalance rh/bh +0.02 (slightly warm-pink). Any stock clip: check color_transfer, tone-map HLG/PQ before use.

## Graphic layer (HTML, rendered per frame by Playwright = correct Thai shaping)
- Fonts: Kanit Bold (captions/titles), Kanit SemiBold (cards, pills, bubbles), Kanit ExtraBold (numbers). OFL. No handwriting fonts.
- Captions: centred, box x 120–960 (TikTok right rail free), top y 190–250, 88–124 px, 1–2 lines. White + soft dark halo (text-shadow 0 0 3px / 0 3px 10px / 0 10px 28px, plum rgba(45,18,40)). Keyword pink #FF7FB8 with 7 px white stroke (paint-order stroke). On pastel scenes the caption gets a pink 3D drop (0 6px 0 #E98BBB) instead.
- Pop-in: scale 0.6 -> 1 easeOutBack(2.2) in 0.22 s; nothing is typed letter by letter.
- Bubbles: white pill, Kanit Bold pink #E2468F, tail, rotated ±3–8°. Stamps: white scalloped badge with dashed pink ring, slam 1.8 -> 1 in 0.2 s, rotated −8…−10°. Sparkles: 4-point white stars twinkling.
- UI cards on footage (missed-call counter, incoming call, stat pills counting up): white 96 %, radius 44–50, soft plum shadow, y 1180–1550.
- Nothing important below y 1620 (bottom 300 px free).

## Product showcase (the part that sells)
- Background: pink -> lavender gradient (#FFC9E0 / #F8C6E4 / #DCC8FF) + drifting white dot grid + soft bokeh; night variant (#3C3170 -> #8A6FB8) for sleep.
- Real cut-out (official photo, rembg) with soft floor shadow + drop shadow; 3D sway (rotateY ±4–7°) and slow push-in in every scene; light sweep masked to the watch on the reveal and CTA.
- The screen is replaced by a recreated UI (HTML) so features are SHOWN: chat cards slide up, clock + stats, sport names cycling in a progress ring + timer, sleep bars growing, 6 faces swiping, battery 0->100 % + 700mAh, charging bolt after the magnetic puck rises and snaps (magnet arcs + kick).
- Screen-focus scenes centre the SCREEN (not the image) at ~1.2x so the UI is readable; strap may leave the frame.
- Extras per scene: corner brackets + dashed diagonal + "2.01"" pill; scrolling sport chips; counter 0->100+ แบบ; 15 day dots; 4 colours fan out of the centre with name pills.
- CTA: pink star wipe (0.28 s in, 0.3 s out), two watches (rose gold + black) tilted, title "กดดูใน[ตะกร้า]", pulsing pink cart button.

## Voice
- ElevenLabs eleven_v4, native Thai voice Mind gbZNaSxK771GgOTJIKRB, stability 0.5, similarity 0.75, speed 1.0, language_code th, /with-timestamps.
- Sentences grouped (one request per 2–4 phrases, "|" = caption break only) so it flows; inner pauses > 0.26 s cut to 0.18 s; 0.16 s between groups; atempo 1.10.
- Phonetic spelling: brand "กูโจด็อก", model "เอฟ-บี-ศูนย์-ห้า-แปด", numbers in words. Soft-sell girl tone with ค่ะ/นะ/เลย. No price, no waterproof.
- **Fallback when ElevenLabs can't be used**: Gemini TTS (`tiktok-affiliate-clip/scripts/gemini_tts.py`, cached) voice **Leda** (user pick 12-01), style prompt "ผู้หญิงไทยวัยยี่สิบกว่า เล่าให้เพื่อนฟังแบบเป็นกันเอง สดใส ยิ้มในน้ำเสียง จังหวะเร็วนิดๆ ไม่อ่านแบบโฆษณา". Free tier ~10 calls/day → one call per sentence group.
- **Spoken Thai only**: run every VO line and caption.txt through `references/thai_spoken.md` (friend test, ค่ะ only at the end of a thought, banned written words, TikTok caption rules) before TTS.

## SFX pattern (every file once, all clearly under the voice)
ding at 0.00 · phone vibration under the hook (−) · breast-twitch on the hook punch-in · awkward-pause on the "didn't hear" line · whoosh on every cut (rotate s3 whooshes + D:\Tools\sound transition swooshes, never the same file twice) · riser peaking on the brand cut + chime on the light sweep · button pops for UI cards / stamps / stat pills · soft chime on night + battery full · hollow-hit on the magnet snap · pokeball on the payoff stamp · whoosh + chime + click on star wipe / cart button · awkward-spring 0.5 s before the end.
Each SFX is peak-normalised, its tail cut below −45 dB with a 20 ms fade (no hiss tails), gain 0.12–0.30, bus x0.55.

## Music + mix
Light funky Pixabay track (playful_funky). Stems: VO −16 LUFS, music −29 LUFS and ducked 4 dB under speech, SFX bus x0.25 (user 12-03: every effect quieter, VO must always be clearly on top; no SFX hit at the hook louder than the voice); final −17 LUFS (user 12-03: −14 felt too loud), true peak −1.5 dB, stereo 48 kHz. Check: momentary loudness of 0–2 s must not exceed the clip body. 12-04 (user: "music loud and voice very loud, nothing fits"): set EACH STEM's level, never push the whole mix up afterwards — voice stem −19 LUFS, music stem 17 dB under the voice (−36), SFX keep their ratio to the voice; final ≈ −18.5 LUFS with only a −1.5 dBTP limiter. SFX check per hit (user 12-04: "SFX cut through the voice"): measure each SFX event's peak and 400 ms loudness and cap it ~10–12 dB under the voice at that moment — integrated LUFS hides short hits.

## Pipeline (work/)
1. vo_groups.json -> `python tts.py --model eleven_v4 --tempo 1.1` -> vo.wav + phrases.json (cached per group).
2. `python build.py` -> stage/timeline.js (shots from phrase starts) + base.mp4 + frames.
3. `python render.py --stills t1,t2,...` (review sheet) -> `python render.py` -> video_noaudio.mp4.
4. `python audio.py` -> mix.wav (-14 LUFS). 5. mux + 720p preview; checks: contact sheet, text zooms, Whisper, ffprobe, loudness.
