---
name: toon-explainer
description: >-
  พี่การ์ตูนอธิบาย (Toon Explainer) — make a finished 9:16 Thai explainer clip: a cartoon presenter (bottom, lip-synced) talks the viewer through a topic with karaoke subtitles (middle) and ONE big purpose-built toon infographic board per beat (top): thick outlines, hard shadows, beat colours, giant animated numbers, charts building, calendars filling, callouts. The user sees this talking-character style as best for STORYTELLING (a narrator character telling a story, true-story / "รู้ไหมว่า…" / how-it-happened explainers); product features are a secondary use. Use whenever the user wants คลิปพิธีกรเล่าเรื่อง / ตัวละครพูดเล่าเรื่อง / พี่การ์ตูนอธิบาย / คลิปแบบตัวละครพูด / an explainer with infographics — even if they don't say "presenter".
---

# พี่การ์ตูนอธิบาย — Toon Explainer

The user liked the storytelling and editing of the presenter style but wanted much better infographics (12-01). This skill = `genhaha-presenter-explainer` (presenter, lip-sync, karaoke, render) + a fixed toon-board look and a parts library (`toon.js`). Reference build: `E:\VideoStudio\01_Affiliate\goojodoq_fb058\styles_v2\c_toon_explainer\` (GOOJODOQ FB058, 42.4 s) — watch `fb058_toon_explainer_preview_720.mp4` first.

**Read `references/STYLE.md` first** — layout, board grammar, parts API (`TN.board`, `TN.watch`, `TN.face`, `TN.callFace`, `TN.callout`, `TN.icon`), a beat-recipe table (feature → graphic), rules and the build/check steps. `references/example_script.txt` lists each beat with its graphic.

**Main use = storytelling (user, 12-01):** "the talking-character clip is its own style, but it suits telling stories more." So default to a narrator character telling a story (hook question → story beats → twist/lesson → follow/comment ending), with each board illustrating the story moment (scene, timeline, number, map, before/after). Use it for selling only when the user asks; then the FB058 build below is the pattern.

## Why these choices
- The old boards were small plain boxes on empty navy. The user notices empty space every time → every board has a main graphic ≥ 50 % of its area, text ≥ 34 px, hero numbers 110–210 px, and no two beats share a layout.
- Reveals are timed to the spoken word (`B("key","word")`), so the picture lands when the presenter says it.
- Prefer the real product cut-out where the product is the subject; the code-drawn mock is for showing UI states. (Known weakness of v1: 4 beats used only the drawn mock.)

## Workflow
1. **Topic + facts**: product listing / spec page only; example UI numbers are fine, never invented specs, price or waterproof claims. Still undecided what to use this style for? Good fits: feature walkthrough of one product, "3 ข้อต้องดูก่อนซื้อ X" with the product as the example, A vs B comparison, "ทำไมแบตหมดไว" type explainers.
2. **Project**: create a presenter project with the `genhaha-presenter-explainer` skill (script → `node explainer.mjs voice`), then copy this skill's `template/fb058/toon.js`, `kit.js`, `look.css`, `motion.js` and use `template/fb058/index.html` as the scene pattern. `template/mix_audio.py` mixes BGM/SFX (update the BGM path inside).
3. **Scenes**: one board per beat; pick the graphic from the STYLE.md recipe table; deterministic animation only; reference every image literally in index.html.
4. **Render**: `node explainer.mjs render --project <dir>` → `python mix_audio.py` (−14 LUFS + 720p preview).
5. **Checks before sending** (fix yourself): contact sheet every 2 s; full-res still per beat (cut/tiny text, overlaps with subtitles/presenter, empty boards); ffprobe bt709 SDR; loudness ≈ −14 LUFS.

## Output
`<name>.mp4` + `_preview_720.mp4` + `caption.txt` + `script.txt` in the project folder.
