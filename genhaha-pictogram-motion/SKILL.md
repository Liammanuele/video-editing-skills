---
name: genhaha-pictogram-motion
description: "ทำคลิปอธิบายแนวตั้ง 9:16 แบบแฟลชการ์ดพิกโตแกรม การ์ดละหนึ่งเรื่อง พื้นหลังกริดลายวงกลมห้าโทนของสีเดียวที่ขยับตามบีต เวทีจานกลม พิกโตแกรมไร้หน้า 61 แบบวาดจากโค้ด การ์ด 9 แบบ (หัวเรื่อง นับจำนวน เทียบ เส้นทาง 1 ใน 10 ไทม์ไลน์ ก่อน-หลัง ตัวเลขใหญ่ กำแพงไอคอน) พาเลต 4 ชุด ตัดการ์ดด้วยกริด ตัวเลขต้องมีที่มา หรือติดป้าย ตัวอย่างสมมติ เหมาะกับขั้นตอน เส้นทาง สัดส่วน เปรียบเทียบจำนวน ซับคาราโอเกะ เสียงพากย์ไทยฟรี (edge-tts) เพลงและเสียงประกอบจากโค้ด ฟรี ทำงานบนคอมของคุณใน Claude Code ไม่ต้องมี API key. English: make a vertical 9:16 pictogram flash-card explainer (faceless pictograms drawn in code on a rotating pattern grid, 9 card types, 4 palettes, grid transitions on the beat; every number carries a source or an on-screen made-up-example label), karaoke subtitles, free edge-tts voice, synthesized music. Free, runs locally, no API key."
---
<!-- genhaha:b9906f21b23c -->
# Pictogram motion: flash cards on a pattern grid (runs locally, free)

## วิธีใช้ (สำหรับผู้ใช้ — Claude ข้ามส่วนนี้ได้)

**ทำอะไรได้:** ทำคลิปแนวตั้ง 25–40 วินาทีแบบแฟลชการ์ด การ์ดละหนึ่งเรื่อง พื้นหลังเป็นลายกริดวงกลมและครึ่งวงกลมสีเดียวห้าโทนที่เลื่อนตามจังหวะ ตรงกลางเป็นจานกลมที่มีพิกโตแกรม (คนไร้หน้า ของใช้ ยานพาหนะ ธรรมชาติ เครื่องมือ สัญลักษณ์ รวม 61 แบบ) หัวเรื่องหนาไหลขึ้นจากแถบ เปลี่ยนการ์ดด้วยกริดเลื่อน เหมาะกับเส้นทางของสิ่งหนึ่ง สัดส่วนแบบ "1 ใน 10" นับจำนวน ก่อนและหลัง รายการ N อย่าง และหนึ่งวันของบางสิ่ง ตัวเลขทุกตัวต้องระบุที่มา ถ้าเป็นตัวเลขสมมติ ป้าย "ที่มา: ตัวอย่างสมมติ" จะขึ้นบนจอ

**ต้องมีอะไร:** Claude Code บนคอม พร้อม Node.js 22+, ffmpeg, Python กับ edge-tts (หรือ uv) และ Chrome หรือ Edge (ตัวใดตัวหนึ่ง) และต่ออินเทอร์เน็ตได้ตอนสร้างเสียงพากย์กับครั้งแรกที่ใช้ HyperFrames (GSAP กับฟอนต์มากับสกิลแล้ว) ถ้าเครื่องไม่มี Chrome ให้รัน `pictogram-motion chrome`

**ติดตั้ง:** แตก zip ลงโฟลเดอร์สกิล เช่น `mkdir -p ~/.claude/skills && unzip -o ~/Downloads/genhaha-pictogram-motion.zip -d ~/.claude/skills/` แล้วเปิด Claude Code ใหม่ พิมพ์ `/skills` จะเห็นสกิลนี้ ครั้งแรกบอก Claude ว่า "เช็กเครื่องให้หน่อย" (รันคำสั่ง doctor)

**พิมพ์สั่งอย่างไร:** เช่น
- "ทำคลิป 30 วินาที แนวพิกโตแกรม เรื่องเส้นทางของจดหมายหนึ่งฉบับ"
- "ทำคลิปพิกโตแกรมโทนทะเล เปรียบเทียบการเดินทางไปทำงานสามแบบ ใช้ตัวเลขสมมติ"
- "ทำคลิปพิกโตแกรม เรื่องหนึ่งวันของเรา เป็นไทม์ไลน์"
- "แก้คลิปเมื่อกี้ ให้การ์ดที่สามเป็นกริด 1 ใน 10 แล้วเรนเดอร์ใหม่"

**ได้อะไรกลับมา:** MP4 1080×1920 พร้อมเสียงพากย์ เพลง และเสียงประกอบ ไฟล์ซับ SRT และสรุปงาน (มีบรรทัดแจ้งว่าใช้เสียง AI ให้แปะในโพสต์) อยู่ใน `./videos/<วันที่>_<ชื่อ>/renders/` เฟรมแรกของคลิปคือภาพปก ยังไม่มีใครฟังเสียงหรือดูการเคลื่อนไหวของคลิปสาธิตจริง ลองดูและฟังก่อนโพสต์

**เสียงให้ดีขึ้น (ไม่บังคับ):** ใช้เสียงฟรี edge-tts ได้เลย ถ้าอยากได้เสียงธรรมชาติขึ้น ใส่ key ของ Gemini, ElevenLabs, OpenAI หรือ Cloudflare ได้ ดู `references/ai-providers.md` (key อยู่ในเครื่องคุณเท่านั้น ห้ามพิมพ์ในแชต) ถ้าไม่มี key หรือเรียกไม่สำเร็จ จะใช้แบบฟรีให้อัตโนมัติ

**ถ้าติดปัญหา:** รัน doctor ซ้ำ หรือดู `references/troubleshooting.md`

You write the script (`captions.js`) and the picture data (`scene.js`: palette, motion, shots, each shot a card type with its fields; plain data, no engine code); `scripts/pictogram-motion.mjs` does validation, voice, timing, sound, snapshots, cover, SRT and render. Everything is free and stays on the user's computer.

```bash
PG="<this skill's folder>/scripts/pictogram-motion.mjs"    # e.g. ~/.claude/skills/genhaha-pictogram-motion/scripts/pictogram-motion.mjs (quote it)
node "$PG" doctor                                          # Node 22+, ffmpeg, bundled kit, Chrome, HyperFrames, edge-tts
```
If `doctor` shows something missing, tell the user the exact install line it printed and wait. Every command takes `--project <dir>` (default: current directory).

## Look
- Canvas 1080×1920 (9:16 only), one 2D canvas painted as a pure function of time (no GPU, no filter, no blend-mode), GSAP clock. The background is a square grid of circles, half circles and pattern cells in five tones of ONE colour; rows shift by a sliver of a cell on every beat (`bpm`, default 96).
- A round stage plate centred at (540, 1000), radius 330, holds the pictograms. HUD at the top (card index, tick bar, a mono tag chip), a heavy title that slides up from a mask, subtitles on a solid band at the bottom (y 1385–1485), the card's `source` line just under the stage (y 1352).
- **9 card types:** `title`, `count`, `compare`, `flow`, `grid`, `timeline`, `beforeafter`, `number`, `wall`. **61 pictograms** (faceless, no brands, no emoji) in 6 groups. **4 palettes** (`festival` `coastal` `kitchen` `nightline`) × 5 hues. **6 motions** (`pop` `bands` `slide` `rise` `cascade` `cut`) and **6 transitions** into a card (`rows` `cols` `push` `iris` `quarter` `cut`).
- **Numbers carry a source.** Any card that shows numbers needs `source`: the real source name, or `"ตัวอย่างสมมติ"` for made-up numbers (drawn as "ที่มา: …"); the check fails without it. Never present made-up numbers as statistics.
- Phone safe area: text only inside y 250–1520 and left of x 960 below y 900 (the layout is built for it).
- Style grammar after the LemoLab style prompts (MIT) bundled in sarpstar/cinecode; all code and pictograms are original.
- Never: emoji, glass cards, camera shake, letter-spaced Thai, photos or AI pictures, real people or brands, a name or slug chip, an empty card (every card has pictograms or a number as its hero).

## Step 0 — ask the user first (once)
Ask **once**, in one short friendly message in the user's language; skip what is already answered; "ตามสะดวก" = defaults.
1. **The topic** — a route, a process, a share ("1 in N"), a count, a before/after, a list of N things or one day; 2. **Length** (default 30 s) and language (Thai default); 3. **Numbers**: real ones with a named source, or made-up ones labelled as such; 4. **Look**: palette (festival default) and, if they care, the motion.

## Steps
1. **Brief** — topic, language (`th` default), length, palette, motion. 6–9 cards of 3–5 s. Facts only when sure; list every number with where it comes from (`video.json → story.fact_notes`, `publish.sources`). Never invent statistics: use real figures from a named source, or made-up ones labelled `"ตัวอย่างสมมติ"` (also for times of day, quantities and "most/some/few" claims).
2. **Craft** — read `references/pictogram-motion-craft.md` (script rules, the 9 card types and their fields, pictograms, palettes, layout, weaknesses). A new clip = rewrite `captions.js` and `scene.js`; never `pg-*.js`.
3. **Scaffold** — `node "$PG" new <slug> --title "…" [--blank] [--lang en] [--silent]` → `./videos/<date>_<slug>/` with the working 28 s demo to edit (`--blank` = 2 cards; `--silent` = no voice).
4. **Script** — `captions.js`: one chunk per spoken line (35–60 Thai characters, a unique `key` equal to the shot id, numbers as Thai words, `[highlight word]`, `sfx`, `pause`). Thai ≈ 14.4 characters per second. Hook in the first line.
5. **Scene** — `scene.js`: set `palette` / `motion` / `transition`; per shot pick the card type that fits the idea (route → `flow`, share → `grid`, quantity → `count`/`number`, this vs that → `compare`, day → `timeline`, change → `beforeafter`, end → `wall`); digits on screen through `lines.<key>.cap` `["shown", "as spoken"]`; vary `hue`, `motion` and `transition` from card to card.
6. **Sync + lint** — `node "$PG" sync` (lints, then writes the `<section data-shot>` list from `captions.js`; run it again after adding or removing shots). Every error names the path and the fix; a missing `source`, text that is too long, off the safe area or overlapping is an error.
7. **Voice** — `node "$PG" voice` (free edge-tts, cached per line; if throttled wait a minute and retry once, never loop) → `assets/voice/voiceover.wav`, `timing.js`, every `<section>` retimed. If edge-tts keeps failing: a Pro key (`references/ai-providers.md`) or a silent clip (`sync --silent`), and say which you used.
8. **Check** — `node "$PG" check`: scene errors, script warnings, `publish.ai_disclosure`, page opens, HyperFrames check, safe area. Fix every error.
9. **Look at the cards** — `node "$PG" snapshot` (one frame near the END of every shot, built) and `--at 1.5,6,…` for mid-animation frames, then Read `renders/frames/sheet.jpg`. Check: the `source` label is visible on every number card, pictograms sit on the plate, nothing overlaps, text is clear of the subtitle band, the people pictograms are not tiny.
10. **Cover** — `node "$PG" cover --at 2.6` (a frame where card 1 is fully built, subtitle hidden; it becomes the first 0.1 s).
11. **Sound** — `video.json → music { mood: playful|bright|warm|calm|none, level 0.12 }`; `node "$PG" sfx --list` for optional `tick`/`pop`/`whoosh` on key words or a soft cut sound (`sfx.scene_cut`). Quiet beats loud.
12. **Render** — `node "$PG" render` → `renders/<slug>-final.mp4`, `<slug>.th_TH.srt`, `-summary.md`. Intermediates are deleted.
13. **Verify** — `node "$PG" frames --video renders/<slug>-final.mp4 --every 3` and Read the sheet; `ffprobe` for size and duration. You cannot listen: tell the user which numbers, names and English words to check by ear.

## Rules that matter
- Real facts only; say "about" for approximate numbers; made-up numbers are labelled `"ตัวอย่างสมมติ"` on screen and in your message; no real brands, people or private victims drawn; `video.json → publish.ai_disclosure` must be filled (`check` fails without it).
- 14.4 Thai characters per second, hook in the first line, shots 3–5 s (never under 2.5 s), one idea per card, a natural different closing each clip, no stock "comment below".
- Text only inside y 250–1520 and left of x 960 below y 900.
- Everything is a function of time: no `Math.random` / `Date.now` / timers; keep GSAP and fonts local.
- Say what you could not check: nobody has listened to the audio or watched the motion unless the user says so.
- Ship only `renders/<slug>-final.mp4` + `.th_TH.srt` + `-summary.md`. Do not publish or upload anything unless the user asks. Keys are optional and only for voices; never print or store them; if a call fails use the free voice.
