# พี่การ์ตูนอธิบาย (Toon Explainer) — style recipe

9:16 Thai product explainer: cartoon presenter (bottom, lip-synced) + karaoke subtitles (middle) + one **toon infographic board** per beat (top).
Base = skill `genhaha-presenter-explainer`; this style adds `toon.js` and a fixed board look. Reference build: this folder (GOOJODOQ FB058, 42.4 s).

## Layout (1080×1920)
- Top strip y 96: hook question at frame 0 ("ใครเคยเป็นบ้าง?"), brand pill from the reveal on.
- Stage y 196–960: ONE board 1020×760 (left 30), radius 46, navy radial gradient + faint dot grid, 6 px near-black outline, 12 px hard drop shadow.
- Subtitles y 975 (62 px, karaoke), presenter y 1130+. Nothing in the board goes below its own edge, so no overlap with captions/presenter.

## Board grammar
- **Title tab** top-left (88 px pill, beat colour, icon in a white circle, 48 px Thai). Skip it on hook / reveal / end (hero beats).
- One beat colour per board: hook red, reveal/end amber, call green, chat blue, screen purple, fit orange, sleep violet, faces teal, colours pink, battery lime, charge cyan.
- Toon look everywhere: 5–7 px #070b18 outlines, hard offset shadows (0 6–9 px), cream cards (#f4f1ea) for light info, dark cards (#10173a) for charts.
- Text: Kanit 800. Minimum 34 px on axis labels, 42–56 px labels, 110–210 px hero numbers (amber with 8 px dark stroke). Never smaller.
- Fill the board: every board has a main graphic (≥ 50 % of the area) + 1–2 supporting cards. No single small card on navy.
- Every beat a different purpose-built graphic (never the same layout twice in a row).

## Parts (toon.js)
- `TN.icon(name)` — one 24-box round-stroke icon set: phone, missed, chat, bell, bt, steps, flame, pin, moon, sun, batt, magnet, cart, watch, palette, grid, warn, check, raise, bag, ruler + 18 sport pictograms.
- `TN.board(stage, {tab, ic, c})` — the board + animated tab.
- `TN.watch(board, {x,y,w,inner})` — front-facing watch mock; screen is an SVG with viewBox 240×296 (= the real panel), `pt(sx,sy)` maps screen units to board pixels (for tap ripples / dimension lines).
- `TN.face(kind)` — analog, digital, stripes, rings, sunset, mono. `TN.callFace(prefix)` — incoming-call UI with `-in` / `-on` states, pulse rings, timer, voice bars.
- `TN.callout(box, svg, {px,py,ex,ey,lx,ly,text,at})` — dot on a real part of the product photo, line draws out, white label pops.

## Beat recipes (pick per feature)
| feature | graphic |
|---|---|
| pain hook | x-ray bag with the ringing phone at the bottom + red counter badge + caller chips; then wrist with the watch slides in |
| reveal | real cut-out big, floor shadow + hard drop shadow, slow push-in, 3–4 callouts on real parts, name slam |
| calls | call UI on the watch screen → tap ripple → talking timer; Bluetooth dotted link to "phone in bag" card |
| notifications | speech bubbles burst out of the watch, badge counts up, "no phone" stamp |
| screen size | diagonal drawn on the screen + giant number + ruler marker sliding to the cm value; raise-to-wake = screen dark → glow on |
| daily counters | 3 tiles with progress rings + rolling numbers + 7-day bars |
| N modes | giant counter + grid of icons popping in (staggered 0.05 s) |
| sleep | stepped chart (awake / light / deep) revealed left→right with time axis |
| faces | face cycling on the mock (0.28 s) + thumbnails fanning in + counter |
| colours | real cut-outs carousel: active one centred, others 0.56× dim; swatch dots + names, active highlighted on the spoken word |
| battery | cell filling + count-up mAh; day calendar filling; honest compare bars (light use vs heavy use) |
| charging | product back + charger snaps on with magnet arcs, battery fill, charge time card |
| CTA | colour line-up + 4 recap chips + red basket button tapped |

## Rules
- Time every reveal to the spoken word: `B("key","word")`. If a word comes < 0.6 s before the next idea, start the visual at scene start instead.
- Real specs only (listing / spec page). Example UI numbers are fine, but never a spec, price or waterproof claim.
- Deterministic only (no Math.random / Date.now). Pass DOM elements (not selectors) to `K.count`.
- Images must be referenced literally in index.html (HyperFrames ships only files it sees in the HTML).

## Build + checks
1. Copy a presenter project; keep `captions.js` / `timing.js` / voice if the script is unchanged (no `voice` re-run).
2. Write scenes in index.html with toon.js. Preview: `python -m http.server` in the project, seek with `tl.seek(t)` in the browser.
3. `node explainer.mjs render --project fb058` (~50 s) → `python mix_audio.py` (BGM −19 dB, SFX, loudnorm −14 LUFS, 720p preview).
4. Check: contact sheet every 2 s; full-res stills per beat (cut text, overlaps, tiny text, empty boards); ffprobe bt709 SDR; ebur128 ≈ −14 LUFS.
