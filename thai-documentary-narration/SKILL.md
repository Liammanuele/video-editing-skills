---
name: thai-documentary-narration
description: Thai documentary / case-file narration for long-form true-story YouTube (16:9, 8–30 min, channel ซอยสมมติ "แฟ้มคดี") and its teaser cuts — how to order the story, write spoken (not written) Thai, place connectors, pauses and repeated key words, spell numbers/years/foreign names so Thai TTS reads them right, then generate the voice ONE LINE AT A TIME and place the gaps yourself, and check every take with ASR. Use whenever writing, rewriting or voicing a Thai true-story / history / mystery / สารคดี / แฟ้มคดี / เล่าเรื่องจริง script, choosing or comparing Thai narrator voices (ElevenLabs, VDO Studio), or when the user says the narration sounds read-aloud, unnatural, badly paced ("เว้นวรรคไม่ดี", "เรียบเรียงคำพูด", "เสียงพากย์ไม่ธรรมชาติ") — even if they don't say "documentary". For 60 s viral shorts use thai-story-narration instead.
---

# Thai documentary narration (แฟ้มคดี / สารคดีเรื่องจริง)

Built from the study of the user's reference long-form clip (DuckAlert, AWiqAEWuEeI, 34 min, 287k views —
notes in `references/ref_study.md`) plus the short-form rules of `thai-story-narration`.
The reference is a live human narrator; we use TTS, so the goal is: **write so a TTS sounds like a person
telling a friend a true story, not a newsreader.**

## 1. Story order (long form)
1. **Cold open = the most tense / strange moment first** (20–40 s). Point at the picture: "ภาพที่ทุกท่านเห็นอยู่นี้…",
   "ไฟแดงดวงนี้…". Name details one by one, then stop just before the answer.
2. **Bridge line → title:** "และนี่ก็คือเรื่องราวของ …" then 1–2 s of music + the channel sting. No channel greeting before it.
3. **Go back to the start** (place, year, who the person is) and tell it in order.
4. **A turn every 2–4 minutes**, opened by a turn connector (table below).
5. **Ask–then–answer** every 3–5 minutes: "ทุกท่านลองทายดูครับว่า…" → one beat → the answer.
6. **Loop back to the cold open** at about 2/3: "…จะเกิดเหตุการณ์ที่ผมเล่าไว้ตอนต้น".
7. **Separate fact from theory out loud:** "ข้อมูลทางการบอกว่า…", "แต่ก็มีคนไม่เชื่อ…".
8. **End:** one-sentence summary → ask for comments → the channel goodbye ("เจอกันแฟ้มคดีต่อไป").

Rules of the channel stay on top: no accusing living people, no violent detail, finished well-documented stories.

## 2. Spoken Thai, not written Thai
- Narrator talks to "ทุกท่าน"; ends some lines with a particle (male ครับ / female ค่ะ, questions คะ). About one line in
  three, not every line — the reference used ครับ/นะฮะ a lot because it was live; in TTS too many sound fake.
- Light fillers from the reference, sparingly (≤1 per 4 lines): "เนี่ย", "นั่นเอง", "ทีนี้", "ปรากฏว่า".
- No written-only words: ดังกล่าว, ทำการ, สามารถ, ซึ่ง, โดยที่, อย่างไรก็ตาม, ณ. Say it the way people say it.
- Close comparisons Thai viewers know ("ใหญ่ประมาณสนามฟุตบอล", "เหมือนรถติดไฟแดง").

## 3. Line length and rhythm
- One TTS line = one breath = **1.5–4 s**, about 6–16 Thai syllables. Mix short and long; never three long in a row.
- Hook and twists use very short lines (1–1.5 s). Explanations can run 3–4 s.
- **Repeat the key word** to land it: "ห้าลูก… ห้าลูกพร้อมกัน", or count up "สองลูก สามลูก สี่ลูก ห้าลูก".
- Pace target ≈ 11–13 Thai characters per second overall (hook a little slower).

## 4. Connectors (use these to move the story)
| job | say |
|---|---|
| turn | แต่ทีนี้…, แต่หารู้ไม่ว่า…, ปรากฏว่า…, แล้วจู่ๆ… |
| time jump | ไม่กี่นาทีต่อมา…, อีกสามปีต่อมา…, คืนนั้นเอง… |
| ask the viewer | ทุกท่านลองทายดูครับว่า…, รู้มั้ยครับว่า… |
| explain | เพราะว่า…, ที่เป็นแบบนี้ก็เพราะ… |
| loop back | …ก็คือเหตุการณ์ที่เล่าไว้ตอนต้นนั่นเอง |
| land a fact | นั่นเอง, แค่นั้นเลย |

## 5. TTS-safe writing (the voice must not mis-say anything)
Write the *spoken* form in the TTS text; the on-screen text keeps digits.
- **Years:** "ปี หนึ่งเก้าแปดสาม" (digit by digit, like Thais say Western years) — never "1983".
  Thai years: "พ.ศ. สองพันห้าร้อยยี่สิบหก".
- **Numbers:** write in words: "ยี่สิบหก", "ห้าลูก". Isolate a number that must be heard with spaces: "มาตั้ง ห้า ลูก".
- **Dates:** "วันที่ ยี่สิบหก กันยายน" (full month name, never ก.ย.).
- **Foreign names:** write them as Thai sounds with the stress you want, split long ones:
  "สตานิสลาฟ เปตรอฟ", "เซอร์ปูคอฟ สิบห้า", "เอล ชาโป". Check the first take with ASR; if it is misheard, respell.
- **Acronyms:** letter by letter with spaces: "ซี ไอ เอ", "เอฟ บี ไอ".
- **Words that sound like other words** in a short line ("ลูก" → "รูก", "ไฟแดง" → "ไฟได้") — give them context
  in the same line ("ขีปนาวุธอีกลูก") or put them mid-line, not at the very start or end.
- No ellipsis "…" or "?" inside the TTS text of ElevenLabs v3 — it changes the tone unpredictably; place pauses yourself (§6).
- No speaker tags in the text (TTS reads them aloud). ElevenLabs v3 style tag goes in the `TAG` setting only.

## 6. Make the voice one line at a time (never one long take)
A single long take rushes, merges lines and can't be fixed in one spot. So:
1. Write `script.txt` in this format (one TTS line per row):
   ```
   # gap-seconds | spoken text   ({p} = particle: ครับ/ค่ะ, {q} = question particle: ครับ/คะ)
   0    | ไฟแดงดวงที่ทุกท่านเห็นอยู่นี้{p}
   0.15 | มันสว่างขึ้นตอนเกือบเที่ยงคืน
   0.6  | แต่ถ้าระบบผิดล่ะ{q}
   ```
   Tone per section: a line `# @tag [low voice]` switches the ElevenLabs v3 style tag for every line below it
   (`# @tag -` = back to `--tag`). A whole 10-min take in `[dramatic]` tires the ear: use `[dramatic] [low voice]`
   for the cold open, the tense night and the ending; plain `[low voice]` for background/explanation chapters.
   Gap guide: 0.1–0.2 between lines of one thought · 0.35–0.5 between thoughts · 0.6–0.9 before a twist or answer ·
   1.0–1.5 before the title bridge. Dead air elsewhere sounds like a broken file.
2. Run `scripts/make_lines.py` — generates each line separately (ElevenLabs or VDO Studio), trims silence,
   joins with your gaps, writes `vo_<name>.mp3` + `islands_<name>.json` (start/end/text per line, for cutting pictures).
3. Run `scripts/asr_check.py` on the result — whisper hears each line; it prints a table expected vs heard and marks
   mishears. Respell and re-roll only the bad lines (`make_lines.py ... --redo 3 7`).
4. Listen to the whole file once: no line repeated, no clipped start/end, no flat "reading list" melody across 3+ lines
   (if so, rephrase one of them shorter or as a question).

## Default voice for long-form (LOCKED by the user 2026-12-09)
User after watching แฟ้มคดี EP.1: "เสียง ผมชอบมาก บันทึกเสียงนี้ไว้ใช้สำหรับคลิปยาว". Use this for EVERY long-form
episode without re-comparing voices (shorts keep their own voices — this lock is long-form only):
- Provider ElevenLabs · voice id `b4vqHPFcFt5Q1FqfFhVe` (native Thai male) · model `eleven_v3` · `language_code th`
- `voice_settings`: stability **0.5**, similarity_boost **0.8** (make_lines.py defaults — don't change)
- Tags: `--tag "[dramatic] [low voice] "` (cold open) and in script.txt
  `# @tag [dramatic] [low voice]` for cold open / tense build-up chapters / ending,
  `# @tag [low voice]` for calm background/explanation chapters. Male particles (ครับ).
- Command: `python scripts/make_lines.py script.txt vo --name main --provider eleven --voice b4vqHPFcFt5Q1FqfFhVe --tag "[dramatic] [low voice] "`
  then `asr_check.py` (EP.1: 149/149 pass after re-rolling 3 lines).
- Reference episode: E:\VideoStudio\08_StoryClips\long01_casefile\v7 (script.txt shows the tag layout).

## Default music for long-form (LOCKED by the user 2026-12-09)
User rejected code-synthesised beds ("เพลงอะไร ฟังไม่รู้เรื่องเลย") and picked Pixabay slow piano horror:
"ใช้พวก piano horror เพลงกล่อมให้ตั้งใจฟัง". So every long-form episode:
- REAL music only — never synthesise music/drones in code (light code SFX whoosh/thud/beep are fine).
- Source: Pixabay Music, slow dark/mystery/horror piano that lulls and doesn't fight the voice. Check the licence on the
  real page, virus-scan, log title/artist/URL/licence/Content-ID in sources.txt. Shield icon = Content ID registered →
  YouTube claim possible (not a strike), disputable; prefer non-shield tracks when equal.
- EP.1 set (E:\VideoStudio\08_StoryClips\long01_casefile\music_pixabay): Spooky Horror Piano (leberch, user's pick = theme),
  Investigation Piano, Slowly To Darkness (leberch), Dark Mystery Piano (Universfield).
- Place one track per chapter, switch at chapter cards with 3 s equal-power cross-fades, don't loop one track until
  it's recognisable; open + end on the theme. Level each segment the same.
- Levels (K-weighted vs VO in speech): pauses/title/cards about -9 dB, under speech about -13 dB (user asked quieter 12-09) (duck 6 dB on a VO
  envelope), mix → limiter → loudness -14 LUFS / TP ≤ -1. Script: long01_casefile/v7/audio_px.py.

## 7. Choosing a voice (shorts / new formats only — long-form uses the locked voice above)
Compare 2–3 voices on the *same* script with §6, then pick by: ASR mishears (fewest wins), natural Thai
(native accent beats a foreign voice speaking Thai), fit (case file = calm low voice; male uses ครับ, female ค่ะ).
Known voices (2026-12): ElevenLabs `b4vqHPFcFt5Q1FqfFhVe` native Thai male (the user's 11-30 pick),
`gbZNaSxK771GgOTJIKRB` Mind native Thai female, `onwK4e9ZLuTAKqWW03F9` Daniel (English voice, many Thai mishears),
VDO Studio `v_7d1a9e0264` "ผู้บรรยายชายเสียงทุ้ม" (Thai male narrator, deep calm; key from ~/.claude.json, never print it).
Report the choice as a table: voice · mishears · length · why.

## Files
- `scripts/make_lines.py` — per-line TTS + gaps (providers: `eleven`, `vdo`).
- `scripts/asr_check.py` — faster-whisper large-v3 per-line check against the script.
- `references/ref_study.md` — the reference clip study (structure, counts, what to borrow, what not).
