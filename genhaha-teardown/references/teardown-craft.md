# Teardown craft — exploded product layers in a dark studio (local skill)

One generic product on a dark studio sweep. Its layers lift apart on one axis, numbered labels run to a column on the free side, the camera pushes into the part that matters with a thin-line spec card, a part really works once, the parts are laid out to be counted, two products can be compared, and it closes back together with a verdict. Everything is painted by code on one 2D canvas as a pure function of time (fake depth: thick edges, a fixed light gradient, baked soft shadows; no WebGL, no blur filter; about 0.8 s of render per clip second).
Good for: "what is inside / how does it work" clips about everyday things (watch, phone, earbuds, game controller, drone, kettle, or your own object from the parts library). Not for: real branded products or models, things that must be turned 360° (a real 3D look), engineering section drawings (a blueprint look), number-heavy data (a chart look). **Vertical 9:16 only** (1080x1920). Thai or English.
**You write only data**: `captions.js` (the spoken script) and `scene.js` (`window.TD_SCENE = {...}`, ONE assignment, no functions). Every name is checked by `node "$TD" lint`: a mistake prints the path, a "did you mean" and a fix. `node "$TD" catalog` prints every valid name and the layer ids of each preset.

> **Facts first.** Explain the product the way a reliable source does. The model on screen is illustrative (the header says so: `model`); never claim it is a real model's exact part count or size. A number on screen gets a `SOURCE` spec row, or stays off. Notes go in `video.json -> story.fact_notes` and `publish.sources`.
> **No brands.** No brand, model name or logo in `title`, `tag`, labels, specs or captions (the validator rejects the common ones; chips carry no text).
> **User look wins.** If the user names a palette or says "same as before", keep `palette` across clips. Otherwise `studio`.

## 1. Script (captions.js)
```js
const SHOTS = [
  { id: "s1", start: 0.3, end: 3.8, chunks: [
    { t: "นาฬิกาจักรกล ไม่มีแบตเตอรี่สักก้อน", key: "a1", sfx: "whoosh@0.1" },
    { t: "แล้วมันเดินได้ยังไง", key: "a2" } ] },
  { id: "s2", start: 4.1, end: 7.6, chunks: [ { t: "ลองแยกออกเป็นชั้นๆ ดู", key: "b1", sfx: "whoosh@0.1" }, { t: "…", key: "b2" } ] },
];
```
One chunk = one spoken line: `{ t, key, say?, sfx?, pause? }`. `t` is the subtitle (≤ 2 lines, about ≤ 40 Thai characters); `say` is what the voice reads when it differs (numbers as Thai words). **Unique `key` per line.** A shot id equals a shot id in `scene.js`; the shot lists its keys in `captions: [...]`. A shot cuts in at its first line − 0.3 s (the first shot at 0) and lasts until the next one: keep each **2.5–5 s** (2 short lines). 6–8 shots for 25–35 s. Thai speaks at 14.4 characters per second. Hook first; a natural, different closing every clip. `start` / `end` are estimates until `voice` retimes them.

A good arc: **hero** (the question) → **explode** (the layers + 3–4 labels) → **focus** (the key part + specs) → **motion** (it works, often with a `dive`) → **focus** or **compare** → **grid** (count the parts) → **verdict** (it closes, rows + verdict). A shot under 2.5 s: merge it — e.g. put `explode: { to: 0 }` inside the verdict instead of a separate `assemble`.

## 2. Scene (scene.js)
```js
window.TD_SCENE = {
  palette: "studio",                 // studio · slate · workbench · white
  product: "watch",                  // preset, or { name, tag, layers: [ … ] }
  title: "นาฬิกาจักรกล เดินยังไง",    // header title (≤ 24 characters)
  tag: "MECHANICAL WATCH",           // header tag after "TEARDOWN ·" (Latin caps, ≤ 24)
  model: "โมเดลภาพประกอบ ไม่ใช่ขนาดจริง",
  pitch: 30, spread: 0.3,            // camera pitch 20–45° · gap between lifted layers (× product radius)
  shots: [
    { id: "s1", type: "hero", captions: ["a1", "a2"], camera: "orbit" },
    { id: "s2", type: "explode", captions: ["b1", "b2"], camera: "pull", explode: { at: "b1", dur: 1.2, stagger: 0.12 },
      labels: [ { layer: "dial", n: 4, at: "b1+1.4" }, { layer: "train", n: 2, at: "b2" }, { layer: "barrel", n: 1, at: "b2+0.5" } ] },
    { id: "s3", type: "focus", captions: ["c1", "c2"], focus: "barrel", n: 1, camera: "push",
      acts: [ { layer: "barrel", at: "c2", speed: 4, do: "spin" } ],
      specs: [ { k: "ROLE", v: "เก็บพลังงาน", at: "c1+0.8" }, { k: "FORM", v: "สปริงเหล็กขดในกระปุก", at: "c2" } ] },
    { id: "s4", type: "motion", captions: ["d1", "d2"], camera: { move: "dive", on: "train", amount: 0.9 },
      acts: [ { layer: "train", at: "d1+0.2", speed: 1.6, arrows: true }, { layer: "hands", at: "d2" } ] },
    { id: "s6", type: "grid", captions: ["f1", "f2"], grid: { title: "{n} ชิ้นในโมเดลนี้", dur: 2.2 } },
    { id: "s7", type: "verdict", captions: ["g1", "h1"], camera: "orbit", explode: { to: 0, at: "g1-0.1", dur: 0.9 },
      rows: [ { k: "POWER", v: "สปริงลาน", at: "h1" } ], verdict: "ไม่ใช้แบตเตอรี่", verdictAt: "h1+1.1" },
  ],
};
```

### Products
| preset | layer ids (bottom → top) |
|---|---|
| `watch` นาฬิกาจักรกล | back rotor barrel train escape dial hands case |
| `phone` สมาร์ตโฟน | back coil battery board frame display glass |
| `earbuds` หูฟังไร้สาย | tip driver board battery shell |
| `controller` จอยเกม | back battery motors board sticks top |
| `drone` โดรน | battery frame board motors props |
| `kettle` กาต้มน้ำไฟฟ้า | base control element seal body lid |
- Rename a label without changing the product: `names: { battery: { name: "แบตลิเธียม", spec: "LI-ION" } }` (top level, or inside `product: { preset, names }`).
- Your own product: `product: { name: "ไฟฉาย", tag: "FLASHLIGHT", layers: [ { id: "cap", name: "ฝาท้าย", spec: "END CAP", parts: [ { part: "housing", w: 60, round: true, mat: "alu" } ] }, … ] }` — bottom layer first, ≤ 6 layers (8 at most), a layer may hold several parts placed with `x`, `y`, `rot` in product units (radius ≈ 60–90).
- Parts (49 + aliases): screw gear pinion escape balance mainspring spring bridge plate rotor hands dial case caseback crystal strap pcb chip shield battery coincell camera lens speaker mic led display glass frame housing button connector cable coil motor fan propeller arm heatsink element thermostat gasket magnet stick dpad trigger tip budshell lid. Aliases: bolt cog wheel spiral barrel board ic cell coin cam screen cover bezel shell key port usb ribbon … Common options: `w h r d rot mat round seed n spin`.
- Materials `mat` (23): steel alu brass gold copper dark plate ruby black white grey red blue teal orange navy rubber leather pcb pcbblack flex glass screen.
- Meshed gears in your own layer: give `spin` rates in inverse proportion to the radii (r 30 at spin 1 drives r 15 at spin −2).

### Shot types (8)
| type | what it shows | its keys |
|---|---|---|
| `hero` | the assembled product + a big title and tag | `title`, `sub` (override) |
| `explode` | the layers lift as a wave + numbered labels | `explode: { at, dur, stagger, to, order: top|bottom }`, `labels` |
| `focus` | one layer large in the upper third, the others fade and move apart, a spec card under it | `focus: <layer>`, `n`, `specs: [{ k, v, at }]` (≤ 3), `dim: { text }` |
| `motion` | parts work | `acts: [{ layer, at, dur|until, speed, do, arrows }]` (required) |
| `grid` | every part laid out and counted (knolling) | `grid: { title: "{n} ชิ้น…", at, dur, cols }` |
| `compare` | two products top / bottom | `compare: { a: { product, title, labels, explode, spread }, b: { … } }` (≤ 4 labels each) |
| `assemble` | the layers close, the bottom one first | `explode: { to: 0, at, dur }` |
| `verdict` | the product (top 56 %) + rows + one verdict in the accent | `rows: [{ k, v, at }]` (≤ 3), `verdict`, `verdictAt`; add `explode: { to: 0 }` to close it here |
`labels`: `[{ layer, at, text, spec, n, part }]` or `"all"`; `side: "left"` moves the column to the left. Labels sort by the real height of their anchor and push apart, so leaders never cross. ≤ 4–5 per shot. A label whose anchor leaves the view during a `dive` hides on purpose.
`acts.do`: spin · swing · tick · press · squeeze · glow (default = the part's own motion). `arrows: true` draws turning arrows.

### Time, camera
- Time is `"b1"` (line b1 starts), `"b1+0.4"`, `"b1-0.3"` or a number of seconds.
- `camera`: `"hold" | "push" | "pull" | "orbit" | "rise" | "dive"` or `{ move, amount, on, pitch, yaw }` — orbit turns ±`amount`° (default 28), rise climbs the stack, dive zooms into `on: <layer>`. Defaults: focus pitch 52°, hero / verdict 38°. The framing follows the real stack height every frame, so lifting layers pulls the camera back by itself.

## 3. Pitfalls
- **Product too small in explode shots with labels** (~35–40 % of the width with 8 layers): use ≤ 6 layers, `spread` 0.26–0.3, `pitch` 30–35, and follow at once with a `focus` or `dive`.
- A focused layer whose parts are far apart (escape wheel + balance) looks scattered: say so in the line, or focus a compact layer.
- `compare` halves the picture: small products (earbuds) get small. Keep ≤ 3 labels per side.
- `grid` starts with an empty lower half while parts drop in: give the shot 3 s or more.
- 2D: the camera turns only about ±20° and parts are top views squashed by pitch (tall parts like motors have no real sides). Keep pitch 20–45°.
- `scene.js` with a function or `=>` is refused. No `#hex` colours: use a palette and `mat`.
- Brand names in any text are an error. Emoji are an error.

## 4. Sound
`sfx` on caption lines: `whoosh` layers lift · `tick` labels / count lands · `swish` push into one part · `clock_tick` gears or escapement run · `tuk` a layer lands / a button is pressed · `pop` grid / a glow · `chime` the verdict. ≤ 10 per 30 s, none closer than 0.2 s. `video.json → music { mood: "calm", level: 0.1 }` (dry and curious suits this look).
<!-- genhaha:af4ccaa76026 -->
