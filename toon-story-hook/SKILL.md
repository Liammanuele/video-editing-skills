---
name: toon-story-hook
description: >-
  เรื่องเล่าการ์ตูนเรียกยอดวิว (Toon Story Hook) — make a finished 9:16, 40–55 s Thai TikTok STORY clip for views and followers that sells nothing: second-person "ถ้าคุณ…" light survival-comedy told in a 2D cartoon world (slim jointed girl, blurred DOF backgrounds, cream HUD with clock/battery/status) plus a punchy pop layer (yellow tags, tick/cross capsules, comic starbursts, bold Kanit Black captions), native-Thai ElevenLabs voice with suspense pauses, clean low SFX with no noise, synth BGM, and a cliff-hanger A/B/C comment question + "ตอนหน้ามาเฉลย กดติดตาม". Use whenever the user wants a story clip / คลิปเล่าเรื่อง / คลิปปั้มยอดวิว / ปั้มผู้ติดตาม / "ถ้าคุณ…" story / cartoon story series / ep.2 of the mall story — even if no product is involved.
---

# เรื่องเล่าการ์ตูนเรียกยอดวิว — Toon Story Hook

The user's approved VIEWS style (12-01): the s2 `dof-hud-survival-story-2d` world as base + the s1 3D-toy pop layer as accents. Goal is reach and follows, not sales — no product, no basket, no buy CTA. Reference build (episode 1 "ถ้าคุณเผลอหลับในห้าง ตื่นมาตอนห้างปิด", 47 s): `E:\VideoStudio\01_Affiliate\goojodoq_fb058\styles_v2\b_toon_story\` — watch `toon_story_preview_720.mp4` first.

**Read `references/STYLE.md` first** — look, shot grammar, layout, 3 caption tiers, pop-layer API, story formula, voice settings and the sound-mix rules. `references/example_script.txt` is a full episode script.

## Why these choices (what the user said)
- s2 had loud SFX and "a lot of noise". The noise came from synthesized crowd/room/sizzle beds → never use noise beds; clean samples + tonal synths only; SFX ≥ 12 dB under the voice. Verify with `mixcheck.py`, don't assume.
- A photo pasted onto a drawn arm looked ugly. Every object is drawn in the same 2D style.
- Frame 0 must already be the hook (scene + caption + tag + HUD); story clips live or die on the first second.
- Ending = a question viewers answer in comments + promise of the next episode; that is what drives follows.

## Workflow
1. **Story**: follow the 9-beat formula in STYLE.md (hook → worse ×3 → silence → scare → twist + comedy flip → payoff joke → relief → "แต่…" cliff-hanger → A/B/C question). Family-friendly, no real brands, no religious/ritual imagery. Use `thai-story-narration` skill for Thai phrasing. For a series, keep the same girl and HUD so episodes read as one show.
2. **Project**: copy `template/` (this skill) to `E:\VideoStudio\02_Story\<episode>\` (or under 01_Affiliate if the user says). Then `cd engine; npm install` (Playwright; Chromium headless shell path is hard-coded in `engine/render.js` — update if Playwright's version changes).
3. **Write**: `lines.json` (groups, "|" caption breaks, `*yellow*`, `[red pill]`) → `python vo.py` → `python make_caps.py`. Draw new sets in a story kit (copy `engine/story/mallkit.js` as pattern), shots in `shotsA.js`/`shotsB.js`, HUD + pops + end card in `ui-story.js`, list in `shots.js`. Outfit in `engine/puppet.js` (`HC`).
4. **Render**: stills check (`node render.js stills ../st <t…>` + `python engine/sheet.py`) → `python render_all.py 4` → `python audio.py` → `python mixcheck.py` → `python finish.py` → `python mixcheck.py <final>.mp4`.
5. **Checks before sending** (fix yourself): contact sheet; zoom on captions/HUD/end card (Thai marks, cut text, x 130–950, nothing in bottom 300 px); whisper on the final; noise floor in gaps ≤ −70 dBFS above 8 kHz; −14 LUFS; ffprobe bt709 SDR. You can't listen — ask the user to check pacing by ear.

## Output
`<episode>.mp4` + `_preview_720.mp4` + `caption.txt` (question hook + hashtags, no selling) + `script.txt`.
