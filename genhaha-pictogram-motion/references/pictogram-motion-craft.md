# Pictogram motion craft — flash cards on a rotating pattern grid (local skill)

One explainer card per idea. The background is a square grid of circles, half circles and pattern cells in five tones of one colour; rows shift by a sliver of a cell on every beat. The card sits on a round stage plate. Pictograms (faceless figures, objects, vehicles, nature, tools, symbols) are drawn in code and stand on the plate. A heavy title slides up from a mask, a mono HUD (index, tick bar, tag chip) frames the top, Thai subtitles sit on a solid band. Cards are joined by grid transitions (rows, columns, push, iris, quarter).
Good for: a route or process (a thing, a person, a product), "1 in 10" shares, counting a quantity, before/after, a list of N things, one day as a timeline. Not for: stories with emotion or characters with faces, photos, detailed charts, anything that needs a motif of its own (the grid is generic geometry). 9:16 only (1080x1920). Thai or English.
Style grammar after the LemoLab style prompts (MIT) bundled in sarpstar/cinecode; all code and pictograms here are original.

You write only DATA: `captions.js` (the script) and `scene.js` (one `window.PG_SCENE = {…}`). No functions, no engine code. `lint` checks every name: a mistake prints the path, a "did you mean" and the valid names.

## 1. Script (`captions.js`)
One chunk = one spoken line with a unique `key` (use the shot id: `s1 s2 …`). One shot = one card = **3–5 s (never under 2.5 s)**, 35–60 Thai characters, usually ONE line per shot; 6–9 shots for 25–40 s. Narration is 14.4 Thai characters per second by default. Numbers are written as Thai words in `t`; show digits through `lines.<key>.cap`. `[word]` in `t` highlights a keyword in the subtitle. Hook in the first line; end with a natural, different closing each clip.

| beat | card type |
|---|---|
| hook (first shot) | `title` (big pictogram + title + a question in `sub`) |
| a route, a process | `flow` (2–5 nodes, a token travels node to node) |
| "1 in 10", a share | `grid` (a grid of pictograms coloured by group) |
| a quantity | `count` (a crowd of n pictograms + a counting capsule) or `number` |
| which is more | `compare` (2–4 stacks scaled to the values) |
| a day, a history | `timeline` (2–6 steps) |
| change | `beforeafter` (two sides split along a grid line) |
| end | `wall` (up to 16 pictograms, turning one colour at the end) |

## 2. Data (`scene.js`)
```js
window.PG_SCENE = {
  palette: "festival", motion: "pop", transition: "rows", bpm: 96,
  lines: { s3: { cap: [["ลองสมมติว่ามี 10 ถุง", "ลองสมมติว่ามีสิบถุง"], "ถูกคัดแยกออกเป็นสามทาง"], hi: ["10 ถุง"] } },
  shots: {
    s1: { type: "title", hue: 0, title: "ถุงขยะ 1 ใบ", sub: "ทิ้งแล้วไปไหนต่อ?", picto: "bag", tag: "START", motion: "bands" },
    s2: { type: "flow", hue: 1, title: "เส้นทางของขยะ", nodes: [{ picto: "bin", label: "ถังหน้าบ้าน" }, { picto: "truck", label: "รถเก็บขยะ" }, { picto: "factory", label: "โรงคัดแยก" }], token: "bag", transition: "push", motion: "slide" },
    s3: { type: "grid", hue: 2, title: "สมมติมี 10 ถุง", picto: "bag", total: 10, groups: [{ n: 6, label: "ฝังกลบ" }, { n: 3, label: "รีไซเคิล", c: "cream" }, { n: 1, label: "ปุ๋ยหมัก", c: "dark" }], source: "ตัวอย่างสมมติ", transition: "cols", motion: "cascade" },
  },
};
```
**Scene level:** `palette` (`festival` tomato violet teal ochre forest · `coastal` navy lagoon coral sand sky · `kitchen` tomato basil saffron aubergine flour · `nightline` charcoal slate graphite plum amber) · `motion` and `transition` (defaults for every card) · `bpm` 50–200 (the grid hops on the beat, default 96) · `seed` · `hud: false` · `caption: { size, max, en: false, show: false }`. `lines.<key>`: `cap` (phrases in spoken order; `["shown", "as spoken"]` shows digits while the voice says words) · `en` (English line per phrase) · `hi` (highlight words).
**Every card:** `type` · `hue` (0–4 or a colour name of the palette; default cycles with the card order) · `title` ≤ 44 characters (one line first, shrinks to 96 px, then two lines) · `sub` ≤ 40 · `tag` mono chip ≤ 18 · `motion` (`pop` `bands` `slide` `rise` `cascade` `cut`) · `transition` (how THIS card is entered: `rows` `cols` `push` `iris` `quarter` `cut`) · `c` / `c2` pictogram colour (`ink cream dark deep base light pale accent`) · `subs: false` hides the subtitle on this card · `dur` seconds override.
**Numbers need a source.** A `count`, `compare`, `grid`, `number` card (and `beforeafter` with values) must carry `source`: the real source name, or `"ตัวอย่างสมมติ"` for made-up numbers. It is drawn under the stage as "ที่มา: …" (the word ที่มา is fixed Thai; for an English clip write the whole source in English). The validator refuses a number card without it. Made-up numbers and made-up times of day must carry the "ตัวอย่างสมมติ" label; never present them as statistics.

| type | fields |
|---|---|
| `title` | `picto`, `size` 120–480 |
| `count` | `picto`, `n` ≤ 60, `value`, `unit` |
| `compare` | `items` 2–4 `{label, value, picto, unit, c}`, `unit` |
| `flow` | `nodes` 2–5 `{picto, label, c}`, `token`, `tokenC` |
| `grid` | `picto`, `total` ≤ 100, `groups` ≤ 5 `{n, label, picto, c}`, `restC`, `restLabel` |
| `timeline` | `steps` 2–6 `{label, picto, time, c}` |
| `beforeafter` | `before`, `after` `{picto, n ≤ 16, title, label, value, unit, c}` |
| `number` | `value`, `unit`, `label`, `picto` |
| `wall` | `pictos` 1–16, `c2` (end colour) |

### Pictograms (61; `pictogram-motion catalog`)
**people** person walk run sit wave carry jump cycle child worker pair elder · **objects** bag bin box bottle cup phone book house building factory bed chair lamp coin clock letter · **transport** truck car bus train plane boat bike · **nature** tree leaf sun cloud rain drop mountain fish bird flower · **tools** hammer wrench gear shovel scissors pencil · **symbols** check cross arrow star heart plus question recycle warning pin. If the exact object is missing, use the closest and say what it is in the label.

## 3. Layout (text inside y 250–1520)
HUD y 262–318 · title y 372–660 · stage plate centred (540, 1000) radius 330 (picture y 670–1330) · source line y 1352 · subtitle band y 1385–1485 · below 1520 only empty grid (the app's UI zone). The validator knows these boxes.

## 4. Known weaknesses (say them to the user when they matter)
- Thin person pictograms (`worker`, `child`, `elder`) read as small lines below about 100 px: prefer `title`/`beforeafter` sizes for them, objects for crowds.
- Thai title weight is 700 (IBM Plex Sans Thai), not as heavy as the Latin 800. Long Thai titles wrap by dictionary: prefer a short single line.
- The grid motif is generic geometry; no grain, no motion blur. The first fraction of a second of some cards (`rise`, `cascade`) shows an empty plate before the pictograms arrive.
- Subtitles are drawn on the canvas, so there is no DOM text for the safe-area script to measure: the validator and the contact sheet are the checks.
- The demo's numbers and times are made up and labelled so. Nobody has listened to the demo audio or watched the motion at speed; only stills were reviewed.
<!-- genhaha:b9906f21b23c -->
