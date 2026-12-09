---
name: thai-story-narration
description: Thai viral-story narration style for TikTok/affiliate clips (from the user's 3 reference clips, 11-30) — how to order sentences, pick words, break phrases, pace the voice and show captions one short phrase at a time. Use when writing or rewriting any Thai voice-over script (บทพากย์, บทพูด, เล่าเรื่อง, การเว้นวรรค, จังหวะพูด) for an affiliate/ปักตะกร้า clip or a story clip, and when timing captions to a voice — even if the user only says "เล่าให้ลื่นขึ้น" or "เว้นวรรคให้ดี".
---

# Thai story narration (ref style "เล่าเรื่องไวรัล 60 วิ")

Measured from the user's 3 reference clips (2 animal-news stories, 1 first-person village story, ~60 s each).
The refs were deleted after study at the user's request; these notes are the record.

## Story order (every clip follows it)
1. **Hook = a concrete subject + a twist in the first 3 s.** "เสือดาวตัวนี้ คิดว่าเหยื่ออยู่ในกำมือแล้ว / แต่มันไม่รู้เลยว่า…".
   Name *this* thing ("ตัวนี้"), then break the expectation with แต่.
2. **Ground it with specifics:** place, number, who ("ที่อุทยานครูเกอร์ แอฟริกาใต้", "บาบูน 50 ตัว", "ปี 1965").
3. **Escalate in quick beats** with time/sequence words: "ไม่กี่วินาที…", "ตามด้วย…", "ทั้งกัด ทั้งตบ ทั้งข่วน".
4. **Explain why** ("ปกติ… แต่ตอนกลางวัน…") — one short fact that makes the viewer feel smart.
5. **Resolution** short and plain ("สุดท้าย…", "มันรอดมาได้ แค่มีแผลถลอกนิดหน่อย").
6. **Reflective line + question/CTA to the viewer:** "ถ้าเป็นคุณ จะกล้า…ไหม?", "ถ้าคุณชอบ… กดไลค์ให้มันหน่อยนะ".
   For affiliate: "ถ้าคุณอยากรู้ว่า… ไว้ในตะกร้าให้แล้วนะ".

## Words
- Spoken Thai, narrator voice (not ad voice): มัน / ตัวนี้ / เรา / คุณ; particles only at line ends (นะ, หน่อย).
- Connectors carry the flow: แต่, แต่มันไม่รู้เลยว่า, ส่วน, ปกติ, ตอนนั้นเอง, ไม่กี่วินาที, ตามด้วย, สุดท้าย, ตั้งแต่นั้นมา.
- Lists in triples: "ทั้ง… ทั้ง… ทั้ง…". Contrast pairs: "ผมไม่เข้าใจ / และไม่อยากเข้าใจ".
- One idea per phrase; no long noun stacks; no formal words (ดังกล่าว, ทำการ, สามารถ).

## Phrase breaks and pace (เว้นวรรค / จังหวะ)
- Each spoken phrase lasts **1.3–2.8 s** (median ~1.8 s), roughly 4–10 Thai syllables.
- Break *between* meaning units, never inside a compound word: "เสือดาวตัวผู้ตัวใหญ่ / ซุ่มอยู่ในพงหญ้าริมถนน".
- Speech rate ~11–13 spoken characters per second, about the same speed as normal talk.
- **No dead air.** Phrases run back to back. Gaps between lines are under ~0.15 s; only the twist gets a beat ("แต่มันไม่รู้เลยว่า…").
- In the TTS text, put a space at every phrase break. The voice pauses briefly there, and the captions split there too.

## Captions
- **Only 1–3 words (one phrase) on screen at a time**, in step with the voice. They are never full sentences.
- White, bold, centred, around 64–70 % of the frame height, with a soft shadow. The keyword can be a highlight colour.
- In the affiliate pipeline: write `say` with spaces at the phrase breaks, and give `cap` the same number of items (one per phrase, showing the written form: "หนึ่งเก้าหกห้า" → "1965").
  The voice script then times each caption to the real start time of its phrase (ElevenLabs alignment).

## Visuals that go with it
- Cut or change the shot every 2–3 s, following the phrases.
- Point at the subject with a red arrow or circle when the voice names it.
- In refs 1 and 2, the footage sits centred with a blurred copy of itself filling the top and bottom. Never leave empty bands.

## Voice
- ElevenLabs `eleven_v3`, voice `b4vqHPFcFt5Q1FqfFhVe` (the user's choice, 11-30, native Thai).
- Brand names: spell them in Thai for the TTS ("กูโจด็อก") and read model codes letter by letter with hyphens ("เอฟ-บี-ศูนย์-ห้า-แปด"). Check with whisper medium.
