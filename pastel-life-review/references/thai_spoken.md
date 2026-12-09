# Thai spoken check (VO script + post caption)

Rules taken from two GitHub skills (read 2026-12-01) and cut down to what fits a soft-sell girl VO:
- dvcrn/openclaw-skills-marketplace → plugins/ivangdavila--thai (Natural Thai Writer)
- Boom-Vitt/claude-thai-skills → skills/thai-social-caption (MIT)
Plus the user's own rule: the VO must be words people really SAY. ("จมอยู่ก้นกระเป๋า" was rejected as written Thai.)

## A. VO script (what the voice says)

1. **Friend test, line by line.** Read each line out loud: would a girl say this to a friend at a café? If it sounds like a caption, an ad or a book → rewrite.
2. **Register: casual polite.** Speaker = "เรา" (not ดิฉัน/ฉัน/ชั้น). Address the viewer as "ใคร…" / "แก" only if the clip tone is very close; default = no "you" at all.
3. **ค่ะ only at the ends of thoughts**, about 1 per 2–3 lines (hook end, payoff, CTA). A ค่ะ on every line = robotic. Lines in the middle end with นะ / เลย / อ่ะ / แล้ว, or with no particle.
4. **Use softeners and fillers that people really use** (no more than 1 per line): ก็, แบบ, คือ, นะ, เลย, อ่ะ, ล่ะ, เหรอ/หรอ, ใช่ป่ะ. "คือแบบ…" works well at the start of the problem line.
5. **Real reactions** for the turn/payoff: อ้าว, โอ้โห, เฮ้ย, จริงดิ, ดีอ่ะ, ชอบเลย, เจ๋งอ่ะ. Pick stronger words than ดี/สะดวก (ดีมากกก → "ดีเกิน", "ชอบมาก").
6. **Banned written-style words** (swap them):
   | written | say instead |
   |---|---|
   | ทำให้…สะดวกยิ่งขึ้น | …ง่ายขึ้นเยอะเลย |
   | ไม่ว่าจะเป็น… | จะ…หรือ…ก็ได้ |
   | ด้วยฟีเจอร์ / มาพร้อมกับ | มัน…ได้ด้วยนะ / มี…ด้วย |
   | สามารถ…ได้ | …ได้ (drop สามารถ) |
   | อย่างมีประสิทธิภาพ / ตอบโจทย์ | (cut) / ใช่เลย, เหมาะเลย |
   | จมอยู่ก้นกระเป๋า | อยู่ในกระเป๋า ไม่ได้ยินเลย |
   | ณ ตอนนี้ / ในขณะที่ | ตอนนี้ / ตอนที่ |
   | ซึ่ง / โดย / อีกทั้ง | แล้วก็ / แถม |
   | พวกเราตื่นเต้นที่จะ… (English ad grammar) | (cut) |
7. **Short phrases:** one breath = 1 caption phrase (≈ 1.5–2.5 s). Split long sentences with "|" in vo_groups.json instead of joining with ซึ่ง/โดย.
8. **No text-only devices in the VO:** no 555, no stretched letters (มากกก), no ๆ for words TTS reads oddly; write the word twice if needed ("เร็วเร็ว").
9. **One CTA only** at the end ("ไปกดดูในตะกร้าได้เลยค่ะ"). No hard push ("รีบสั่งเลย!!!"), no price, no fake stock count.

## B. On-screen captions / stamps (text only)
- Stretched vowels and cute spellings are OK here when short: "ดีมากกก", "น่ารักอ่ะ", "ปังงง".
- The caption may be shorter than the VO, but never more formal than it.

## C. Post caption (caption.txt) — TikTok
- 30–100 characters, **hook first** (POV / question / result), playful.
- 2–5 hashtags: 1–2 product/niche Thai tags + #รีวิวtiktok / #ของดีบอกต่อ style + #fyp. Mix Thai + English. No hashtag pile.
- ≤ 3–5 emoji; 🥺😭🔥✨💯 read native; don't use 👍 alone (reads cold).
- One action only (ดูในตะกร้า). No literal English marketing.

## D. Last check before TTS
Read the whole script out loud at speed 1.1: anything that makes you stumble, sounds like a book, or would be screenshotted as "AI wrote this" → rewrite that line and check again.
