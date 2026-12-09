---
name: genhaha-teardown
description: "ทำคลิปแนวตั้ง 9:16 แกะดูข้างในของใช้หนึ่งชิ้น สินค้าไม่มีแบรนด์บนพื้นสตูดิโอมืด ชั้นต่างๆ ยกแยกขึ้นตามแกนเดียว ป้ายเลข 01 02 โยงเส้นไปคอลัมน์ข้าง ซูมดูชิ้นสำคัญพร้อมการ์ดสเปก ชิ้นส่วนทำงานจริง วางเรียงนับชิ้น เทียบสองสินค้า แล้วประกอบกลับพร้อมคำสรุป ความลึกปลอมแบบ 2D มีแสง วัสดุ และเงา พรีเซ็ตสินค้า 6 แบบ (นาฬิกา มือถือ หูฟัง จอยเกม โดรน กาต้มน้ำ) หรือประกอบเองจากชิ้นส่วน 49 แบบ ฉาก 8 แบบ กล้อง 6 แบบ 4 พาเลตต์ เสียงพากย์ไทยฟรี (edge-tts) ดาวน์โหลดฟรี ทำบนคอมของคุณใน Claude Code ไม่ต้องมี API key. English: a vertical 9:16 teardown explainer of one generic product: layers lift apart on one axis in a dark studio, numbered leader labels, a close-up with a spec card, parts that really move, a counted parts grid, an A/B compare, then it reassembles with a verdict. 2D fake depth, 6 product presets or your own from 49 code-drawn parts, free edge-tts voice. Free download, runs on your own computer, no API key. No brand names or logos."
---
<!-- genhaha:af4ccaa76026 -->
# Teardown — exploded product layers in a dark studio (runs locally, free)

## วิธีใช้ (สำหรับผู้ใช้ — Claude ข้ามส่วนนี้ได้)

**ทำอะไรได้:** ทำคลิปแนวตั้ง 20–60 วินาที แบบ "แกะดูข้างใน" ของของใช้หนึ่งชิ้น สินค้า (ไม่มีแบรนด์) ลอยบนพื้นสตูดิโอมืด ชั้นต่างๆ ยกแยกขึ้นเป็นคลื่นตามแกนเดียว ป้ายเลข "01 สปริงลาน / 02 ชุดเฟือง" โยงเส้นจากชิ้นไปคอลัมน์ข้างๆ ซูมเข้าดูชิ้นที่สำคัญพร้อมการ์ดสเปก ชิ้นส่วนทำงานจริงหนึ่งครั้ง (เฟืองหมุนเข้ากัน จักรกรอกแกว่ง จอติด ขดลวดร้อน ปุ่มกด) วางเรียงให้นับชิ้น เทียบสองสินค้าบน-ล่าง แล้วประกอบกลับพร้อมคำตัดสิน ทุกอย่างวาดด้วยโค้ด มีแสง วัสดุ (โลหะ พลาสติก แผงวงจร กระจก ยาง) และเงานุ่ม ไม่มีภาพ AI ไม่มีรูปถ่าย ฟรีสำหรับทุกคน ไม่ต้องมี key

**ต้องมีอะไร:** Claude Code บนคอม พร้อม Node.js 22+, ffmpeg, Python กับ edge-tts (หรือ uv) และ Chrome หรือ Edge (ตัวใดตัวหนึ่ง) ต่ออินเทอร์เน็ตได้ตอนสร้างเสียงพากย์กับครั้งแรกที่ใช้ HyperFrames (GSAP และฟอนต์ IBM Plex Sans Thai, JetBrains Mono มากับสกิลแล้ว) ไม่ต้องมีการ์ดจอ ทดสอบบน macOS เท่านั้น ยังไม่ได้ลองบน Windows หรือ Linux ใช้บน claude.ai เว็บไม่ได้ เพราะต้องเรนเดอร์บนเครื่องของคุณ

**ติดตั้ง:** แตก zip ลงโฟลเดอร์สกิล เช่น `mkdir -p ~/.claude/skills && unzip -o ~/Downloads/genhaha-teardown.zip -d ~/.claude/skills/` แล้วเปิด Claude Code ใหม่ พิมพ์ `/skills` จะเห็นสกิลนี้ ครั้งแรกบอก Claude ว่า “เช็กเครื่องให้หน่อย” (รันคำสั่ง doctor)

**พิมพ์สั่งอย่างไร:** เช่น
- “ทำคลิป 30 วินาที แกะดูข้างในมือถือ ว่ามีกี่ชั้น แต่ละชั้นทำอะไร”
- “อธิบายว่ากาต้มน้ำไฟฟ้าตัดไฟเองตอนน้ำเดือดได้ยังไง พาเลตต์ white”
- “เทียบข้างในหูฟังไร้สายกับจอยเกม แบบบน-ล่าง แล้ววางชิ้นส่วนเรียงนับให้ดู”
- “แก้คลิปเมื่อกี้ ให้ซูมเข้าแบตเตอรี่นานขึ้น แล้วเรนเดอร์ใหม่”

**ได้อะไรกลับมา:** MP4 1080×1920 พร้อมเสียงพากย์ เพลง และเสียงประกอบ ไฟล์ซับ SRT และสรุปงาน (มีบรรทัดแจ้งว่าใช้เสียง AI ให้แปะในโพสต์) อยู่ใน `./videos/<วันที่>_<ชื่อ>/renders/` เฟรมแรกของคลิปคือภาพปก

**เสียงให้ดีขึ้น (ไม่บังคับ):** ใช้เสียงฟรี edge-tts ได้เลย ถ้าอยากได้เสียงธรรมชาติขึ้น ใส่ key ของ Gemini, ElevenLabs, OpenAI หรือ Cloudflare ได้ ดู `references/ai-providers.md` (key อยู่ในเครื่องคุณเท่านั้น ห้ามพิมพ์ในแชต) ถ้าไม่มี key หรือเรียกไม่สำเร็จ จะใช้แบบฟรีให้อัตโนมัติ

**ข้อควรรู้:** สินค้าในคลิปเป็น "โมเดลภาพประกอบ ไม่ใช่ขนาดจริง" (เขียนไว้มุมขวาบนตลอด) ไม่ใช่สินค้ารุ่นจริง ห้ามชื่อแบรนด์และโลโก้ (ตัวตรวจจะปฏิเสธชื่อแบรนด์ที่พบบ่อย) กลไกในคลิปสาธิต (นาฬิกาจักรกล) ตรวจกับ Wikipedia "Mechanical watch" แล้วเมื่อ 22 พ.ย. 2026 พรีเซ็ตอื่น (มือถือ โดรน กาต้มน้ำ ฯลฯ) เป็นการจัดชั้นแบบภาพประกอบ ยังไม่ได้เทียบกับสินค้าจริง สกิลไม่ได้ตรวจข้อเท็จจริงของเรื่องคุณให้ ผู้ทำคลิปต้องหาที่มาและตรวจเอง ยังไม่มีใครฟังเสียงและดูการเคลื่อนไหวของคลิปสาธิตจริง เฟรมนิ่งเท่านั้นที่ถูกตรวจ

**ถ้าติดปัญหา:** รัน doctor ซ้ำ หรือดู `references/troubleshooting.md`

You write the script (`captions.js`) and the scene (`scene.js`: a product preset or your own layers of parts, then shots with labels, explode, focus, acts, grid, compare and verdict; plain data, no engine code); `scripts/teardown.mjs` does validation, voice, timing, sound, snapshots, cover, SRT and render. Everything is free and stays on the user's machine. This skill is free for everyone (no account, no key, no payment). Cost per clip: $0. No AI images, no downloaded models, no CDN at render time (the kit, GSAP and two SIL OFL font families are bundled, see `template/THIRD-PARTY.md`). Style grammar after the LemoLab "Exploded Teardown" style prompt (MIT) in the open-source cinecode project; no text or code copied, the engine is new.

```bash
TD="<this skill's folder>/scripts/teardown.mjs"     # e.g. ~/.claude/skills/genhaha-teardown/scripts/teardown.mjs (quote it)
node "$TD" doctor                                   # Node 22+, ffmpeg, bundled kit, Chrome, HyperFrames, edge-tts
```
If `doctor` shows something missing, tell the user the exact install line it printed and wait. Every command takes `--project <dir>` (default: current directory).

## Look
- Canvas 1080×1920 (9:16 only), ONE 2D canvas painted as a pure function of time (no GPU, no WebGL, no blur filter, no blend-mode), GSAP clock. Fixed layout inside the phone safe area: header `TEARDOWN · TAG` + shot n/N, the title + "โมเดลภาพประกอบ ไม่ใช่ขนาดจริง" (y 258–346), the product view (y 352–1302; a label column at x 712–952 when a shot has labels, the product moves left by itself), subtitles ≤ 2 balanced lines with a dark outline, no box (y 1360–1470). Nothing right of x 960.
- Fake depth: every layer is a plane at a height; the camera is pitch + yaw + scale. Thick edges, a light gradient fixed in the world, rim lines, a soft floor shadow per layer (baked once from the real silhouette) and a contact shadow on the layer below that fades as the layers part.
- Palettes: `studio` graphite + orange · `slate` blue-grey + yellow · `workbench` warm wood (code-drawn grain) + teal · `white` white studio + red. One accent for indices and measured things. No hex colours in the data.
- 6 product presets (`watch phone earbuds controller drone kettle`) or your own `{ name, tag, layers: [...] }` from 49 parts and 23 materials. Parts know their motion (fans / motors / propellers spin, a balance swings, an escape wheel ticks, a display / coil / element / LED glows, a button / trigger presses, a spring squeezes).
- 8 shot types: hero · explode · focus · motion · grid · compare · assemble · verdict. 6 cameras: hold · push · pull · orbit · rise · dive (+ pitch / yaw per shot). Stack shots blend the camera over 0.9 s (no cut to black); grid / compare cross-fade 0.45 s.
- Never: emoji, glass cards, camera shake, letter-spaced Thai, photos or AI pictures, brand names, model names or logos (no text on chips), invented specifications, numbers on screen without a source.

## Step 0 — ask the user first (once)
Ask **once**, in one short friendly message in the user's language; skip what is already answered; "ตามสะดวก" = defaults.
1. **The product** — which everyday thing and which question ("what is inside", "how does it work", "A vs B"); a preset or a custom one; 2. **Length** (default 30 s) and language (Thai default); 3. **Palette** (`studio` default, `slate`, `workbench`, `white`). Narrated Thai by default (edge-tts voice, free).

## Steps
1. **Brief** — the question and 5–7 beats (hero → explode + labels → focus on the key part → it works → grid / compare → reassemble + verdict). Find how the product really works from a reliable source and write it in `video.json → story.fact_notes` and `publish.sources`, and on screen as a `SOURCE` spec row when you show a number. If you cannot verify a detail, leave it out. The model is illustrative: never claim a real part count or size for a real model.
2. **Craft** — read `references/teardown-craft.md` (script rules, the scene format, every shot type, preset layer id, part, camera, timing, pitfalls). A new clip = rewrite `captions.js` and `scene.js`; never `td-*.js`.
3. **Scaffold** — `node "$TD" new <slug> --title "…" [--blank] [--lang en] [--silent]` → `./videos/<date>_<slug>/` with the working ~27 s demo (inside a mechanical watch, 7 shots) to edit (`--blank` = 3 shots, electric kettle; `--silent` = no voice).
4. **Script** — `captions.js`: one chunk per spoken line (a unique `key`, numbers as Thai words in `say`, `sfx` like `"tick@0.4"`). Thai ≈ 14.4 characters per second. Each line 1.5–4 s; subtitle ≤ 2 lines; each shot 2.5–5 s on screen (2 lines).
5. **Scene** — `scene.js`: `palette`, `product`, `title`, `tag`, `model`, `pitch`, `spread`, then `shots` (`id`, `type`, `captions`, `camera`, `explode`, `labels`, `focus` + `specs`, `acts`, `grid`, `compare`, `rows` + `verdict`). Times are `"<key>+seconds"`. `node "$TD" catalog` lists every name and the layer ids of each preset.
6. **Sync + lint** — `node "$TD" sync` (lints, then writes the `<section data-shot>` list; run it again after adding or removing shots). Every error names the path, a "did you mean" and the fix.
7. **Voice** — `node "$TD" voice` (free edge-tts, cached per line; if throttled wait a minute and retry once, never loop) → `assets/voice/voiceover.wav`, `timing.js`, shots retimed. If edge-tts keeps failing: a Pro key (`references/ai-providers.md`) or a silent clip (`sync --silent`), and tell the user.
8. **Check** — `node "$TD" check`: scene errors, brand names, script warnings, `publish.ai_disclosure`, the page opens (a red "SCENE data error" card = fix the data), HyperFrames check, safe area. Fix every error.
9. **Look at the shots** — `node "$TD" snapshot` (one frame near the END of every shot) and `--at 6.5,13,19` for mid-move frames, then Read `renders/frames/sheet.jpg`. Check: the product is large enough (in explode shots with labels it is ~40 % of the width — follow with a focus or dive), labels do not cross, the focused layer is the one the line names, moving parts move, the grid is filled, nothing important tiny. Fix and re-check.
10. **Cover** — `node "$TD" cover --at 2.4` (the hero with its big title; it becomes the first 0.1 s).
11. **Sound** — `video.json → music { mood: calm|warm|bright|playful|none, level 0.1 }`; `sfx:` cues on caption lines (`whoosh` when layers lift, `tick` for labels, `swish` for a push into one part, `clock_tick` when gears run, `tuk` when a layer lands or a button is pressed, `pop` for the grid, `chime` for the verdict; `node "$TD" sfx --list`). Quiet beats loud, ≤ 10 cues per 30 s.
12. **Render** — `node "$TD" render` → `renders/<slug>-final.mp4`, `<slug>.th_TH.srt`, `-summary.md`. About 0.8 s of render per clip second plus about 10 s for check and mix. Intermediates are deleted.
13. **Verify** — `node "$TD" frames --video renders/<slug>-final.mp4 --every 2` and Read the sheet; `ffprobe` for size and duration. You cannot listen: tell the user which part names, numbers and English words to check by ear.

## Rules that matter
- Generic products only: no brand, model name or logo anywhere (title, tag, labels, captions; the validator rejects common brand names). The header always says the model is illustrative (`model`), keep it. Numbers on screen need a source (`SOURCE` row) or stay off.
- Real facts only, explained the way a reliable source does; no invented specs; `video.json → publish.ai_disclosure` must be filled (`check` fails without it). Electrical products (kettles, chargers, batteries) are general information, not repair or opening instructions; say so if the user asks how to open one.
- 14.4 Thai characters per second, hook in the first line, a natural different closing each clip, no stock "comment below".
- ≤ 6 layers per product reads best on a phone (8 is the most); ≤ 4–5 labels per shot; label names ≤ 14 characters; specs ≤ 3 rows, verdict rows ≤ 3.
- Everything is a function of time: no `Math.random` / `Date.now` / timers; keep GSAP and fonts local. `scene.js` is ONE assignment of plain data, no functions.
- Ship only `renders/<slug>-final.mp4` + `.th_TH.srt` + `-summary.md`. Do not publish or upload anything unless the user asks. Keys are optional and only for voices; never print or store them; if a call fails use the free voice.
