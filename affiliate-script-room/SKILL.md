---
name: affiliate-script-room
description: Writer's room for Thai TikTok Shop / Shopee affiliate clips — deep pre-production before rendering: product angle research, hook bank, story formulas, soft-sell sales talk, shot-by-shot storyboard built only from the photos/clips on hand, voice-over direction (pace, phonetic rewrites for Thai TTS), Thai ad-claim compliance check, and 2–3 A/B script variants scored against a checklist. Outputs scenes ready for the tiktok-affiliate-clip spec.json. Use whenever writing or improving a script, hook, storyboard, บทพูด, บทพากย์, สคริปต์ป้ายยา, มุมขาย, or caption for an affiliate/ปักตะกร้า/Shopee clip, when a clip "doesn't sell / no views", or when planning a batch of clips for several products — even if the user only says "ทำคลิปสินค้านี้".
---

# Affiliate script room (ห้องเขียนบท)

Companion to **tiktok-affiliate-clip**: that skill renders; this one makes the words and the plan
strong enough to be worth rendering. The user only posts — so nobody fixes a weak script after
you. The script is the product; spend the effort here.

Flow: **Brief → Angle → Hooks → Script → Storyboard → Voice direction → Compliance → Score → Hand-off.**

## 1. Brief (fill what you can yourself)

Collect into `brief.md` in the job folder (`E:\VideoStudio\01_Affiliate\<product>\`):
- product, platform (TikTok Shop / Shopee Video / both), price + promo **from the page or user only**
- what the product *really* does — read the product page and 5–10 real buyer reviews (built-in
  browser). Reviews give you the real words buyers use and the real complaints → best hook material.
- who buys it (one specific person: "สาวออฟฟิศผิวมัน นั่งแอร์ทั้งวัน", not "ผู้หญิง")
- assets on hand: list every photo/clip with a 3-word description — the storyboard can only use these.

## 2. Angle — pick one feeling, not a feature list

Write 3 angles, one line each, then pick. See `references/hooks.md` for the angle menu
(pain, curiosity, mistake, comparison, day-in-life, gift, price-shock, "ของมันต้องมี" for a niche).
One clip = one angle = one main benefit. Two benefits max; the rest go in other clips.

Then pick a **formula** from `references/formulas.md` (beat sheets from reference clips the user
chose, e.g. F1 "ของแปลกบนโต๊ะ": misdirection hook → reveal → numbered features 1/2/3 → real-life
use → joke warning → gift → pun CTA). A formula overrides the default beat order in step 4. If
the user sends a new reference clip, break it down (transcribe with whisper `medium`+, frame grid,
compare to on-screen captions) and add it there as F2, F3….

Extra reading (MIT, from Affitor/affiliate-skills, US-market): `references/external-affitor/`
(tiktok-script-writer, viral-frameworks, platform-specs). Borrow structures only — ignore its FTC/US
rules (use compliance-th.md), its "Powered by Affitor" branding, and any version-check/curl steps.

## 3. Hooks — write 5, keep the best

First 1–2 seconds decide everything. Write 5 hooks from different patterns in
`references/hooks.md`, then cut ones that: name the product first, sound like an ad, or need the
picture to make sense with sound off. The winning hook should work as both speech (`say`) and
the top banner (`hook_banner`, ≤ 22 Thai chars).

## 4. Script — the soft-sell shape

Use the beat order in tiktok-affiliate-clip (hook → context → found it → show 1–2 benefits →
honest touch → soft close). Writing rules that make Thai voice-over sound human:
- **concise (user 11-30: "กระชับ"; rules from kelano86/what-if-animation, MIT):** a spoken line is
  3–8 Thai words; every line must be something you can SHOW (if it can't be drawn, cut it);
  one idea per scene; whole clip ≈ 45–65 words / 20–25 s. Cut beats that only re-prove the same point
  (tumbler v1 had shake + touch + cut-open + sweat all proving "cold" → keep one).
- **caption chunks = natural phrases:** break only at a real phrase/clause, never leave a small
  word alone ("แต่เป็น", "ที่", "ก็") and never split a compound ("แก้วเก็บความเย็น", "แบต 700mAh").
  Mark breaks in `say` with " " (spoken pause) or "|" (caption break only) — see voice_words.py in
  tiktok-affiliate-clip.
- pacing: something new on screen every ≤ 3 s; aim ~25+ cuts a minute in the opening.
- one idea per sentence, ≤ ~12 words; a scene's `say` is 1–2 sentences
- talk *to* one person ("เคยเป็นมั้ย…", "แกลองดู…") — pick ระดับภาษา to fit the buyer
  (เพื่อนสนิท / พี่สาวแนะนำ / คนรีวิวสุภาพ) and keep it the same all clip
- show, don't list: "ทาแล้วไม่เหนียวเลย ใส่แมสก์ต่อได้เลย" > "เนื้อบางเบา ซึมไว"
- the honest touch is a sales tool: "ใครผิวแห้งมาก อาจไม่ใช่ตัวนี้นะ" makes the rest believable
- close with one action only (ตะกร้า), no stacked CTAs
- length target: 20–25 s by default (user 11-30), ≤ 35 s max for TikTok, ≤ 30 s for Shopee Video

## 5. Storyboard — match the production mode

First check which mode the job uses (ask the production chat/user if not set):

**3D animation mode** (whole clip animated: character + 3D product model, like the reference
`E:\VideoStudio\01_Affiliate\_refs\ขายของ 3D · ตัวบล็อกปักตะกร้า · ตัดไม่เป็น.mp4`): storyboard is one row
per sentence, ~1.5–3 s each, and the shot is an *action list*, not a file:
`# | seconds | say | caption (keyword) | character action / expression | product action (squeeze, bounce, size compare…) | camera | on-screen extras (sound-word sticker, numbered feature tag, check-chip, CTA button) | SFX`.
Every spec/number gets a visual (e.g. "กำมือเดียว" → one hand around the small bar).
Production's 3D engine (render3d, `spec3d.json`, one object per beat — shot/action list in
tiktok-affiliate-clip/SKILL.md "3D mode", example `E:\VideoStudio\01_Affiliate\_test3d\spec3d.json`) has the
F1 on-screen kit built in, so map columns straight to its fields: shot → `shot`, product/character
action → `action`, expression → `face`, sound-word → `sticker` (+`stickerAt` s), numbered feature →
`tag` + `tagStyle:"yellow"`, tick list → `checks`, safety line → `fine`, gift/party → action
`gift`/`pile` + `confetti`, basket button → `cta {kicker, text}`, keyword → `*word*` in `caption`.
Not available yet: character arms/hands holding the product, and acted/emotional voice (edge-tts
Niwat only) — write those beats so they still work with a flat voice and no hands (product acts
alone, sticker carries the emotion). In 3D mode the overlay kit adds only what the stage lacks — `cross` and numbered
`feature` cards — in an `overlay_events.json`; never repeat sticker/fine/tag/checks/confetti/cta there.

**Photo/footage mode** (default for tiktok-affiliate-clip) — only what exists:
Table per scene: `# | seconds | visual (which file + framing) | say | caption | why this shot`.
Make variety from few photos: full product (`contain`) → detail crop (`cover`) → texture/hand →
packaging/price. Change the shot at least every 2–3 s. A scene with no matching asset is a
problem to solve now (re-crop, reorder, or note "need photo of X" for the user) — never invent a
product image. AI lifestyle backgrounds are OK only without the product in them.

## 6. Voice direction

For each `say` line, check it out loud:
- numbers, English, brand names, units → phonetic Thai in `say`, real form in `caption`
  (`199` → `ร้อยเก้าสิบเก้า`, `Vit C` → `วิตซี`, `ml` → `มิล`)
- break long lines into two scenes rather than speeding the voice
- mark emphasis words with `*stars*` in `caption`, not in `say`
- choose voice by buyer: female for beauty/home, male fine for gadgets/tools; pace `+8%`…`+15%`
- if the user wants their own voice: export a `voice_script.txt` with one numbered line per scene
  and the file names they should record (`s01.wav`…), which plug into the spec `audio` field.

## 7. Compliance — run `references/compliance-th.md` on every script

Any hit = rewrite before rendering. Health, beauty, supplements, and baby products carry the
most risk. When unsure if a claim is allowed, use the softer phrasing.

## 8. Score and A/B

Write 2–3 variants that differ in **hook/angle only** (same storyboard where possible, cheap to
render). Score each 1–5 on: stops the scroll · sounds like a person · one clear benefit ·
believable · clear next step · compliant (must be 5). Render all that score ≥ 4 average; the
user posts them on different days and the views tell you which angle wins. Log results the user
reports in `E:\VideoStudio\01_Affiliate\_learnings.md` (angle, hook, views, sales) and read that file at the
start of every new job — over time it becomes the best hook bank you have.

## 9. Hand-off

3D mode: the extras live inside `spec3d.json` (step 5). Photo/footage mode: every
"on-screen extras" cell of the storyboard maps to an event type of the overlay kit
`E:\VideoStudio\01_Affiliate\_kit\overlay-kit` (read its README.md): sound-word → `sound`, numbered feature →
`feature`, spec pill → `label`, tick list → `checks`, safety line → `smallprint`, "no!" → `cross`,
basket button → `cta`, party → `confetti`. Write them as `overlay_events.json` (times filled after
the voice is rendered); production burns it on with `python apply_overlay.py overlay_events.json clip.mp4 clip_final.mp4`.

Produce in the job folder:
- `brief.md`, `script.md` (chosen + variants + scores + storyboard table)
- `spec_v1.json` (`spec_v2.json`…) in the tiktok-affiliate-clip format — `scenes[].media/say/caption/fit`,
  `hook_banner`, optional `cta` — then continue with that skill to render and QA.
- `caption.txt`: post text 1–2 casual lines + 3–5 hashtags (mix of product, problem, broad).

## Batch mode (several products / a week of clips)

Make a plan table: day · product · angle · hook. Don't repeat an angle two days running. Then run
steps 3–9 per row. Keep one folder per product.
