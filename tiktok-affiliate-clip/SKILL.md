---
name: tiktok-affiliate-clip
description: OLDER motion-graphic selling style — the default selling clip is now pastel-life-review ("คลิปคนขายของ", user 12-03); use this one only when the user asks for this older style or its tools. Make TikTok affiliate / "ปักตะกร้า" (TikTok Shop basket) clips end to end — research the product, write a soft-sell story script in Thai, AI voice-over, captions, zooms, music, SFX, price/CTA card — and render a ready-to-post 9:16 MP4. The user only posts it and pins the basket. Use whenever the user mentions คลิปปักตะกร้า, คลิป affiliate, ป้ายยา, คลิปขายของ TikTok, TikTok Shop, รีวิวสินค้า clip, sends product photos/links to "make a clip", or asks for a short sales/story video for a product — even if they don't say "affiliate".
---

# TikTok affiliate clip (ปักตะกร้า) — full production

The user's split: **I do all of Pre-Pro + Production** (research, story, script, voice, visuals,
edit, render). **The user does Post** (uploads to their own TikTok, pins the product, ticks the
AI-content label). So the deliverable is always a finished MP4, not a draft or a CapCut project.

## The style the user wants: ป้ายยาเนียนๆ, not hard sell

Viewers scroll past ads. They stop for a *story* or a *relatable problem*. The product should feel
like the natural answer that showed up in the story, not the reason the clip exists.

- **Open with life, not the product** (0–3 s): a relatable moment, a small confession, a
  question, a surprising fact. "เมื่อวานโดนแฟนทักว่าหน้าดูเหนื่อย…" beats "เซรั่มลดราคา!".
- **Story beats** (typical 20–40 s, 5–8 scenes):
  1. Hook — a feeling/problem/curiosity, first person, conversational.
  2. Context — why it matters, a small detail that makes it real.
  3. The "found this" moment — product enters casually ("ลองเปลี่ยนมาใช้ตัวนี้ดู").
  4. 1–2 concrete benefits shown, not listed (texture, before/after feeling, how it's used).
  5. Honest touch — a small caveat or who it suits (builds trust, avoids sounding like an ad).
  6. Soft close — "ใครสนใจ ลิงก์อยู่ตะกร้านะ" / "ไว้ในตะกร้าให้แล้ว". Price only if it's
     genuinely a good deal; never shout.
- **Voice**: friend talking, short sentences, everyday Thai, particles (นะ, เลย, อ่ะ) in moderation.
  No "ด่วน!! ของมีจำนวนจำกัด!!!", no ALL-CAPS energy, no fake urgency.
- **Honesty rules** (also TikTok Shop policy): no medical/cure claims, no invented
  results/reviews/stats, no fake "before/after", don't claim personal use unless the user said so —
  phrase as "ตัวนี้เค้าว่ากันว่า…/รีวิวส่วนใหญ่บอกว่า…" when it's second-hand. Prices/promos must
  come from the user or the product page, never guessed.

## Workflow

Script work (angle, hooks, script, storyboard, VO direction, claim check, A/B variants) lives in
the **`affiliate-script-room`** skill — run it first; it writes `brief.md`, `script.md` and
`spec_v1.json` into `E:\VideoStudio\01_Affiliate\<product>\`, then render here. Read
`E:\VideoStudio\01_Affiliate\_learnings.md` at the start of every new job. Steps 1–3 below are the short
version for when that skill isn't available.

1. **Brief** — from the user: product (name/link), photos/videos, price/promo, target viewer,
   any must-say points. If missing something essential (what the product is, any visuals), ask once.
   Read the product page if a link is given (built-in browser) for real features/specs.
2. **Concept** — write 2–3 hook/angle options in one line each (e.g. problem story, "สิ่งที่ไม่มีใครบอก",
   day-in-the-life). Pick the best one yourself unless the user wants to choose; during the
   testing phase, make the alternatives as extra clips rather than asking.
3. **Script + shot list** — per scene: what is said (`say`), the on-screen caption (`caption`,
   shorter than speech, 1–2 lines, keyword in `*stars*`), and which visual. Read the whole thing
   aloud in your head: does it sound like a person, not an ad?
4. **Visuals** — the user's product photos/videos first. For story scenes without footage,
   options: crop/reframe the same photos differently (detail shots, `fit: "cover"` close-ups),
   or AI-generated lifestyle images (HF tools) — but never AI images of *the product itself*
   that could misrepresent it. Put everything in the job folder.
5. **Spec + render** — write `spec.json` (format below) and run
   `python <skill>/scripts/make_clip.py spec.json`.
6. **QA before sending** (don't skip — the user can't fix it, they only post):
   - grab frames at each scene (`ffmpeg -ss T -i clip.mp4 -frames:v 1 f.png`) and look at them:
     caption readable, Thai marks correct (นี้, ฉ่ำ), nothing covered, product visible;
   - transcribe the audio (whisper `medium` or larger, language th — `small` misreads Thai a lot and can drop whole spans) and compare to the script — TTS can
     misread numbers, English brand names, abbreviations; rewrite those phonetically in `say`
     (e.g. "199" → "ร้อยเก้าสิบเก้า", "SPF50" → "เอสพีเอฟห้าสิบ") while the caption keeps the real form;
   - loudness ~ -14 LUFS (script does it), length 15–60 s.
7. **Deliver** — MP4 into `E:\VideoStudio\01_Affiliate\<product>\` with `caption.txt` (TikTok post text:
   1–2 casual lines + 3–5 hashtags) next to it. Send with SendUserFile. Remind: pin the basket,
   tick "AI-generated content" (voice is AI).

## 3D mode (default style the user wants) — `scripts/render3d.py`

The user's reference (`E:\VideoStudio\01_Affiliate\_refs\ขายของ 3D · ตัวบล็อกปักตะกร้า · ตัดไม่เป็น.mp4`) is a fully
animated 3D clip: blocky office guy + the product as a 3D object, a new action every ~1.5 s, orange/yellow
sticker tags, ✓ chips, confetti, CTA button with basket icon. Photo slideshows (make_clip.py) were
"คนละขั้ว" — use 3D mode unless the user asks otherwise.

Engine: `stage3d/stage.html` (three.js, Kanit fonts, local node_modules) rendered frame-by-frame in
headless Chromium on the GPU (`--use-angle=d3d11`), ~45 s per 25 s clip.

```
python <skill>/scripts/render3d.py spec3d.json --preview   # one JPG per beat -> look first
python <skill>/scripts/render3d.py spec3d.json             # full MP4 (yuv420p BT.709, -14 LUFS, stereo)
```

spec3d.json (example: `E:\VideoStudio\01_Affiliate\_test3d\spec3d.json`):
- `product`: `shape` `bar` (rounded box with label on front+top), `bottle` (cylinder + cap, label wraps),
  or `image` (`"image": "cutout.png"` — transparent PNG card, for shapes we can't model);
  `size` [w,h,d] in scene units (bar ≈ [2.6,0.85,0.85]); `color`; `label` {text, sub, corner, small, color}.
- `beats`: one line of voice each (keep `say` short → ~1–2.5 s per beat, 10–35 beats). Per beat:
  - `shot`: `desk` (office wide: guy + monitor + product), `desk_close` (product on desk), `face` (guy close,
    product bottom-left), `studio` (pedestal + sunburst), `studio_wide`.
  - `action`: `idle`, `drop`, `pop`, `squeeze` (a blocky hand comes down and presses, product squashes then
    slowly rises; `"hand": false` = no hand), `spin`, `float`, `measure` (ruler),
    `sizes` (+ `big`: size ratio of the second one), `bag`, `gift`, `pile` (heap + confetti), `knife` (joke),
    `stress` (dark clouds), `happy`.
  - `face`: `neutral` `surprised` `happy` `stressed`; `confetti`/`sparkle`: true.
  - overlays: `caption` (`|` = next chunk, `*word*` = orange), `tag` (+ `tagStyle: "yellow"` for the tilted
    sticker), `title` (big headline under the tag), `checks` [..] (✓ chips), `cta` {kicker, text with `|`},
    `sticker` (sound word like "ยุบ!" / "ดึ๋ง~", pops beside the product; `stickerAt` = seconds into the beat),
    `fine` (small-print line, e.g. "เด็กเล็กเล่นต้องมีผู้ใหญ่ดูแล").
  - Script formulas (F1 "ของแปลกบนโต๊ะ" etc.) live in `affiliate-script-room/references/formulas.md`.
  - `sfx`: override; default = swoosh on shot change + a sound per action (synth squish/boing/drop,
    pops from `D:\Tools\sound`), cart pop on the CTA beat.
- top level: `music`, `music_vol`, `shirt` colour, and the voice:
  - **Gemini 3.8 Flash TTS (default when GEMINI_API_KEY exists in env or the Windows User env)** —
    `scripts/gemini_tts.py`. `gemini_voice` (Puck = lively male, tested; others: Kore, Zephyr, Leda…),
    `voice_style` (whole-clip delivery, English), per beat `style` ("genuinely startled, then confused",
    "teasing warning, holding back a laugh") and inline tags in `say` (`<sigh>`, `<laugh>`, `<short pause>`,
    `<gasp>`). Write `say` with real Thai punctuation/interjections (เฮ้ย! / อ้าว! / ...) — it drives the acting.
    `say_tts` = phonetic version for the voice only (numbers, English). Silence is trimmed per line.
  - `"tts": "edge"` = old flat edge-tts (`voice` th-TH-NiwatNeural, `rate`) — fallback only.
  - Example: `E:\VideoStudio\01_Affiliate\_test3d\spec3d_v2.json`. QA with whisper medium.

Pacing like the reference: switch `shot` or `action` every beat; studio beats for features (tag + checks),
desk/face beats for the story; end on `pile` + `cta`. Adding a new action = add a branch in `renderAt()`
in stage.html (all motion is a pure function of time, so renders are deterministic).

## 2D mode — flat cartoon explainer (style of genhaha "เรื่องสยองเรื่องเล่า" ref in E:\VideoStudio\01_Affiliate\_refs)

Same renderer: `python scripts/render3d.py spec2d.json [--preview]` — a spec with `"scenes"` uses
`stage3d/stage2d.html`. Example: `E:\VideoStudio\01_Affiliate\_test2d\spec2d.json`.
- Why it can look polished: one consistent art set (Microsoft **Fluent Emoji Flat**, MIT licence, fetched
  on demand by `scripts/fluent.py` → `E:\VideoStudio\01_Affiliate\_assets2d\fluent`; `python fluent.py find fridge`),
  a code-drawn stick-figure guy (glasses, yellow shirt) with faces/poses, and something moving every ~0.5 s.
- `scenes[]`: `bg` colour (dotted pattern auto), optional `title`, `items[]`, `lines[]` (voice lines like 3D
  beats: `say`, `caption`, `style`). Scene length = its lines.
- item: `kind` `icon` (`src: "fluent:Mobile phone"` or a PNG path) | `guy` (`face` neutral/happy/shock/
  worried/sad, `pose` stand/point/armsup/shrug/think/cheer, `faces: [[sec, face, pose], …]` to change over time;
  mouth moves while the voice talks, blinks) | `pill` (`text`, `color: "yellow"`) | `counter` (`from`,`to`,
  `suffix`) | `meter` (thermometer `from`/`to` 0–1) | `fx` (`type` stink/drops/sparkle/shock/cross/check/arrow/zzz)
  | `wipe` (red line sweep). Common: `x`,`y` (0–1 of frame), `size` px, `at` sec into scene, `enter`
  pop/drop/slide-l/slide-r/rise/fade/stamp, `loop` bob(default)/shake/pulse/sway/spin/float/none, `until`, `rot`.
- Captions appear **word by word** (browser Thai word segmentation), current word yellow, `*word*` yellow.
- Auto SFX: pop when a prop/label appears, swoosh on scene change.
- Art via Gemini image models needs billing (free-tier quota = 0, tested 11-29) — `scripts/gen_sprite.py` is
  ready for when billing is on (flat style prompt + white-background cut-out).

### 2D house style (use this, not emoji) — `stage3d/props.js`
The ref uses NO AI images: everything is code-drawn SVG under one strict style. `props.js` holds the rules
(no black outlines on objects, darker-tone edges, muted pastel PAL, black only for the guy's glasses/limbs,
white round hands, 200×200 boxes standing on y≈190, moving parts as params) + props: fridge(door,rot),
phone(screen,battery), thermometer(level), faucet(flow), bucket(fill), flashlight(on), fan(speed), battery(level),
wifi(off), box(open), bag, bottle(color,label), plant(wilt), clock(h,m), bulb(on), bed, photo(src = real product
photo in a card) + `guy()` (faces/poses incl. point, hold, wave). Item: `{"kind":"prop","name":"fridge",
"params":{"door":0},"anim":[[0.8,{"door":1}],[2.0,{"rot":1}]]}`. Fluent emoji only as a last resort (style clash).
- New prop = add a function in props.js following the rules, then check `python scripts/propsheet.py out.png`.
- Composition: one big hero object (~45–60% width) in a cluster with the guy (guy looks at it) + one meter/label;
  caption right under the cluster. `scale` 1.55 in the spec (example `_test2d\spec2d_v2.json`).
- Before sending: frame-by-frame strip next to the ref frame (see `_test2d\compare_v2.png`) — same look or fix.

## Extra animated overlays — Remotion overlay kit (optional)

`E:\VideoStudio\01_Affiliate\_kit\overlay-kit` (read its README.md; built by the script-room session):
`python apply_overlay.py overlay_events.json clip.mp4 out.mp4` renders a transparent layer and
composites it, audio untouched (~4 s render per 1 s of clip). Types: sound, title, feature, label,
checks, smallprint, cross, cta, confetti. affiliate-script-room hands over `overlay_events.json`.
- Photo mode: run it after make_clip.py — it is the main source of stickers there.
- 3D mode: stage.html already draws tags, checks, sticker, fine print, confetti and CTA — use the kit
  only for what 3D lacks (e.g. `cross`, numbered `feature` badges). Never put the same item in both
  (e.g. a kit `cta` on a clip that has a 3D/make_clip CTA or hook banner).

## spec.json (photo slideshow mode, `make_clip.py`)

```json
{
  "out": "clip_v1.mp4",
  "voice": "th-TH-PremwadeeNeural",     // or th-TH-NiwatNeural (male); auto-falls back
  "rate": "+12%",                         // speaking speed; TikTok likes a bit fast
  "music": "bgm.mp3", "music_vol": 0.18,  // optional; auto-ducked under the voice
  "hook_banner": "ทำไมไม่มีใครบอก *เรื่องนี้*",  // optional top banner for the first ~3 s
  "caption_size": 92, "caption_y": 0.64, "highlight": "#FFE600",
  "font": "Kanit-Black.ttf", "font_name": "Kanit Black",
  "scenes": [
    {"media": "photo1.jpg", "say": "speech text", "caption": "short|*keyword* line"},
    {"media": "clip.mp4", "start": 2.0, "say": "...", "fit": "cover"},
    {"media": "photo2.jpg", "audio": "my_recorded_line.wav"}   // own voice instead of TTS
  ],
  "cta": {"price": "฿199", "old_price": "ปกติ ฿390", "text": "อยู่ในตะกร้าแล้วนะ", "seconds": 3}
}
```

- Scene length = its voice length (+0.12 s). A scene with no `say`/`audio` uses `duration`.
- `caption`: `|` = new screen chunk, `*word*` = highlight colour. Defaults to `say`.
- `fit`: `contain` (default: whole product visible on a blurred fill) or `cover` (full-bleed crop).
- Images get a slow Ken-Burns zoom (alternating in/out); videos get a gentle punch-in.
- Cut whoosh + CTA pop come from `D:\Tools\sound` (override with `"sfx": {"cut": ..., "cta": ...}`,
  disable cuts with `"cut_sfx": false`).
- `cta` is optional — for the soft style, often just a gentle last line is enough; keep `price`
  out unless the deal is the point.
- `keep_work: true` keeps the temp folder (voice files, subs.ass) for debugging.

## Caption ↔ voice sync (user caught drift 11-29 — never ship without the number)

- **Captions must reuse the spoken words** (`caption` = the `say` words, you may drop words, add `*`/`|`,
  but not rephrase). A caption saying "ไว้ในตะกร้า…" over a voice saying "ใครยังไม่มี…" runs ahead of
  the voice. The renderer prints `WARNING caption words not spoken` — fix the caption, don't ignore it
  (numbers like `1%` vs spoken "หนึ่งเปอร์เซ็นต์" are fine: they're interpolated).
- Timing comes from the real voice file (`scripts/sync.py`: spoken characters spread over voiced frames,
  pauses skipped) in all modes (2D, 3D, photo). 2D reveals word by word with those times.
- After every render, render3d runs `sync.qa` (whisper medium, word timestamps) and prints
  `SYNC QA: … median drift …s, max …s -> PASS/FAIL` (limits 0.25 s / 0.6 s). Quote that line in the report;
  FAIL = fix before sending. Manual: `python scripts/sync.py qa clip.mp4 clip.captions.json`.
- Before sending, look at a contact sheet for caption *chunks* too (no 1-word orphans, nothing cut mid-word).
- **Best timing source = ElevenLabs word times** (idea from kelano86/what-if-animation, MIT; user approved
  11-30, key in Windows User env `ELEVENLABS_API_KEY`, voice b4vqHPFcFt5Q1FqfFhVe, eleven_v3):
  `python E:\VideoStudio\_tools\voice_words.py lines.json <out_dir>` → `vo.wav` + `timing.json`
  (beat start/dur, caption chunk times, `cuts` = beat start − 2 frames, pauses tightened to 0.2 s,
  speed 1.1×). Use those times for captions AND scene cuts instead of guessing from silence. lines.json:
  `say` with " " = spoken pause + caption break, "|" = caption break only; `cap` = one entry per chunk;
  `join` keeps neighbouring beats in one TTS call so the voice flows. Cached per text, so re-runs are free.
  Measured 11-30: chunk times land 0.1–0.2 s before the word (good for reading). It warns when a beat
  runs over 3 s.

## Storyboard check before animating or rendering (from what-if-animation, user approved 11-30)

Make one still per scene first (HyperFrames: `snapshot --at t1,t2,...`; contact sheet), then check
every frame. Any "no" = fix before the render:
1. All text exactly centred horizontally (boxes full-width + `text-align:center`, never `left:120`).
2. No big empty band: the scene reaches the caption line (~y 1490 of 1920); below it only the TikTok UI zone.
3. Captions: one natural phrase per chunk, no orphan word ("แต่เป็น" alone), nothing cut mid-word, ≤ 1 line.
4. One idea per scene; something new on screen at least every ~3 s (cut, sticker, zoom).
5. The product is clearly visible in every product scene and looks like the real one.
6. Stickers/labels don't cover the face, the product or another label.
7. Top label + tag readable with sound off (says what the scene is about).
8. Colours: text has enough contrast on its background.
9. Nothing sticks out of the frame edges (stickers clamped inside).
10. TikTok bottom safe zone (user 11-30, with a screenshot of the TikTok UI): everything that must be read
    (captions, basket button, arrow, footnote) ends above y ≈ 1640 of 1920; the name/description
    block covers the rest. The right-side buttons and the top bar may overlap art (user doesn't mind).
    Tumbler v3 CTA: button top 1290, arrow at the left 1440–1570, scene shrunk/lifted to make room.
11. Total length 20–25 s unless the user asked otherwise.

## Known gotchas

- **edge-tts Premwadee (female) refuses some Thai sentences** (NoAudioReceived). The script retries
  phrase-by-phrase, then switches the *whole clip* to Niwat so voices never mix. If the user
  wants a specific voice reliably, suggest an ElevenLabs/Gemini key (user sets it in `.env`).
  edge-tts is free but it is Microsoft's web voice — fine for tests; for paid brand work prefer
  a licensed TTS.
- Captions use the `ass` filter with `shaping=complex`; the plain `subtitles` filter drops stacked
  Thai marks.
- Keep text out of TikTok's UI zones: right ~170 px (buttons), bottom ~25% (caption/basket),
  top ~10% (tabs). Captions sit at 64% height, CTA at 45%.
- Music must be licensed for commercial use (TikTok Commercial Music Library or royalty-free);
  otherwise basket videos can get muted. If no safe track is on hand, render without music —
  the user can add a CML sound in the TikTok app.
