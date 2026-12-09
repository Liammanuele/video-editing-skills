// td-validate.js — Teardown data checks, IN THE PAGE (an error becomes the red card in preview_frame) and in node
// (td-sync.mjs runs the same file in a vm). Every unknown name gets a "did you mean" from the live catalog.
//   TDV.catalog()              every valid name (palettes, shot types, cameras, parts, presets, materials, keys)
//   TDV.validate(SCENE, caps)  → [{ level: "error"|"warn", path, msg, fix }]   (caps = window.CAPTIONS, for time keys)
(function () {
  const W = typeof window !== "undefined" ? window : {};
  const PALETTES = W.TDL ? Object.keys(W.TDL.PALETTES) : ["studio", "slate", "workbench", "white"];
  const MATS = W.TDL ? Object.keys(W.TDL.MAT) : [];
  const PARTS = W.TDP ? W.TDP.list().concat(Object.keys(W.TDP.ALIAS)) : [];
  const PRESETS = W.TDP ? Object.keys(W.TDP.PRESETS) : ["watch", "phone", "earbuds", "controller", "drone", "kettle"];
  const TYPES = ["hero", "explode", "focus", "motion", "grid", "compare", "assemble", "verdict"];
  const CAMERAS = ["hold", "push", "pull", "orbit", "rise", "dive"];
  const DOS = ["spin", "swing", "tick", "press", "squeeze", "glow"];
  const TOP_KEYS = ["palette", "product", "names", "title", "tag", "model", "source", "pitch", "yaw", "spread", "seed", "shots", "note"];
  const SHOT_KEYS = ["id", "type", "captions", "camera", "explode", "labels", "side", "focus", "specs", "dim", "n", "acts", "grid", "compare", "rows", "verdict", "verdictAt", "title", "sub", "note"];
  const CAMERA_KEYS = ["move", "amount", "on", "pitch", "yaw"];
  const LABEL_KEYS = ["layer", "at", "until", "text", "spec", "n", "part"];
  const ACT_KEYS = ["layer", "at", "dur", "until", "speed", "do", "arrows"];
  const EXPLODE_KEYS = ["at", "dur", "to", "stagger", "order"];
  const PRODUCT_KEYS = ["preset", "name", "tag", "names", "layers"];
  const LAYER_KEYS = ["id", "name", "spec", "parts", "note"];
  const PART_KEYS = ["part", "x", "y", "w", "h", "r", "d", "mat", "rot", "n", "spin", "rate", "ang", "seed", "shape", "round", "window", "speed", "mark", "t", "radius", "jewels", "noButtons", "spokes", "count", "note"];
  const SIDE_KEYS = ["product", "names", "title", "labels", "explode", "spread"];
  const EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}]/u;
  const BRANDS = /\b(apple|iphone|samsung|galaxy|rolex|omega|seiko|sony|playstation|xbox|nintendo|dji|airpods|pixel|huawei|xiaomi|swatch|casio|philips|tefal)\b/i;
  const cps = (s) => [...String(s == null ? "" : s)].length;
  const catalog = () => ({ palettes: PALETTES, types: TYPES, cameras: CAMERAS, parts: PARTS, presets: PRESETS, materials: MATS, dos: DOS,
    keys: { top: TOP_KEYS, shot: SHOT_KEYS, camera: CAMERA_KEYS, label: LABEL_KEYS, act: ACT_KEYS, explode: EXPLODE_KEYS, product: PRODUCT_KEYS, layer: LAYER_KEYS, part: PART_KEYS, compareSide: SIDE_KEYS },
    layersOf: W.TDP ? Object.fromEntries(Object.entries(W.TDP.PRESETS).map(([k, v]) => [k, v.layers.map((l) => l.id)])) : {},
    timeSpec: "\"<captionKey>\" | \"<captionKey>+1.2\" | \"<captionKey>-0.3\" | number (s)" });
  const near = (v, list) => { let best = null, bd = 1e9; const a = String(v).toLowerCase(); for (const b0 of list) { const b = String(b0).toLowerCase(); const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]); for (let j = 1; j <= b.length; j++) dp[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (dp[a.length][b.length] < bd) { bd = dp[a.length][b.length]; best = b0; } } return bd <= Math.max(2, a.length / 2) ? best : null; };

  function validate(S, caps) {
    const out = [], E = (p, msg, fix) => out.push({ level: "error", path: p, msg, fix }), Wn = (p, msg, fix) => out.push({ level: "warn", path: p, msg, fix });
    const enumCheck = (p, v, list, what, err = true) => { if (v == null || list.includes(v)) return true; const n = near(v, list); (err ? E : Wn)(p, `unknown ${what} "${v}"`, `use one of: ${list.join(", ")}${n ? ` (did you mean "${n}"?)` : ""}`); return false; };
    const keyCheck = (p, obj, list) => { if (!obj || typeof obj !== "object" || Array.isArray(obj)) return; for (const k of Object.keys(obj)) if (!list.includes(k)) { const n = near(k, list); Wn(`${p}.${k}`, `unknown key "${k}" (ignored)`, n ? `did you mean "${n}"?` : `keys: ${list.join(", ")}`); } };
    const keys = new Map((caps || []).map((c) => [c.key, c]));
    const timeCheck = (p, v) => { if (v == null || typeof v === "number") return; if (typeof v !== "string") return E(p, "time must be a string or a number", catalog().timeSpec); const m = v.match(/^([A-Za-z0-9_]+)([+-]\d*\.?\d+)?$/); if (!m) return E(p, `bad time "${v}"`, catalog().timeSpec); if (keys.size && !keys.has(m[1])) { const n = near(m[1], [...keys.keys()]); E(p, `no caption with key "${m[1]}"`, `keys: ${[...keys.keys()].join(", ")}${n ? ` (did you mean "${n}"?)` : ""}`); } };
    const textCheck = (p, t, max, what) => { if (t == null) return; if (typeof t !== "string") return E(p, `${what} must be a string`, `${what}: "…"`); if (EMOJI.test(t)) E(p, "emoji in text", "no emoji: write the word"); if (BRANDS.test(t)) E(p, `brand name in text ("${t.match(BRANDS)[0]}")`, "keep the product generic: no brand or model names, no logos"); if (max && cps(t) > max) Wn(p, `${what} is ${cps(t)} characters (> ${max}) — short labels read better on a phone`, `keep ${what} ≤ ${max}`); };
    if (!S || typeof S !== "object") { E("SCENE", "no data", "window.TD_SCENE = { palette: \"studio\", product: \"watch\", shots: [ … ] };"); return out; }
    keyCheck("SCENE", S, TOP_KEYS); enumCheck("palette", S.palette, PALETTES, "palette");
    textCheck("title", S.title, 24, "title"); textCheck("tag", S.tag, 24, "tag"); textCheck("model", S.model, 34, "model note");
    if (S.pitch != null && (S.pitch < 12 || S.pitch > 70)) Wn("pitch", `pitch ${S.pitch}° — layers read best between 20° and 45°`, "pitch: 30");
    // product → layer ids
    let layerIds = [], layerSet;
    const checkLayers = (P, layers) => { const ids = []; (layers || []).forEach((l, i) => { const Q = `${P}[${i}]${l && l.id ? " (" + l.id + ")" : ""}`; if (!l || typeof l !== "object") return E(Q, "layer must be an object", "{ id: \"board\", name: \"แผงวงจร\", parts: [ { part: \"pcb\", w: 60, h: 40 } ] }"); keyCheck(Q, l, LAYER_KEYS); if (!l.id) E(`${Q}.id`, "layer needs an id", "id: \"board\""); else if (ids.includes(l.id)) E(`${Q}.id`, `duplicate layer id "${l.id}"`, "ids must be unique"); ids.push(l.id); textCheck(`${Q}.name`, l.name, 14, "layer name"); textCheck(`${Q}.spec`, l.spec, 22, "spec");
      if (!Array.isArray(l.parts) || !l.parts.length) E(`${Q}.parts`, "layer needs parts", "parts: [ { part: \"pcb\", w: 60, h: 40 } ]");
      (l.parts || []).forEach((p, j) => { const R = `${Q}.parts[${j}]`; keyCheck(R, p, PART_KEYS); if (!p || !p.part) E(`${R}.part`, "part needs a part name", `part: one of ${PARTS.slice(0, 14).join(", ")}, …`); else enumCheck(`${R}.part`, p.part, PARTS, "part"); enumCheck(`${R}.mat`, p.mat, MATS, "material"); if (/#[0-9a-fA-F]{3,6}\b/.test(JSON.stringify(p))) Wn(R, "hex colour in a part", "use mat: one of the materials (colours come from the kit)"); }); });
      if (ids.length > 9) Wn(P, `${ids.length} layers — more than 8 gets small on a phone`, "merge layers (a layer can hold many parts)"); return ids; };
    if (S.product == null) Wn("product", "no product — the watch preset is used", `product: one of ${PRESETS.join(", ")}, or { name, layers: [ … ] }`);
    if (typeof S.product === "string") { if (enumCheck("product", S.product, PRESETS, "product preset") && W.TDP) layerIds = W.TDP.PRESETS[S.product].layers.map((l) => l.id); }
    else if (S.product && typeof S.product === "object") { keyCheck("product", S.product, PRODUCT_KEYS); textCheck("product.name", S.product.name, 24, "product name"); if (S.product.preset) enumCheck("product.preset", S.product.preset, PRESETS, "product preset"); if (S.product.layers) layerIds = checkLayers("product.layers", S.product.layers); else if (S.product.preset && W.TDP && W.TDP.PRESETS[S.product.preset]) layerIds = W.TDP.PRESETS[S.product.preset].layers.map((l) => l.id); else E("product.layers", "a custom product needs layers", "product: { name: \"…\", layers: [ { id, name, parts: [ … ] } ] }  (or product: \"phone\")"); }
    else if (W.TDP) layerIds = W.TDP.PRESETS.watch.layers.map((l) => l.id);
    layerSet = new Set(layerIds);
    const layerCheck = (p, id, set = layerSet, ids = layerIds) => { if (id == null) return E(p, "needs a layer id", `layers: ${ids.join(", ")}`); if (set.size && !set.has(id)) { const n = near(id, ids); E(p, `no layer "${id}"`, `layers: ${ids.join(", ")}${n ? ` (did you mean "${n}"?)` : ""}`); } };
    if (S.names) for (const [k, v] of Object.entries(S.names)) { layerCheck(`names.${k}`, k); keyCheck(`names.${k}`, v, ["name", "spec"]); textCheck(`names.${k}.name`, v && v.name, 14, "layer name"); textCheck(`names.${k}.spec`, v && v.spec, 22, "spec"); }
    if (!Array.isArray(S.shots) || !S.shots.length) { E("shots", "no shots", "shots: [ { id: \"s1\", type: \"hero\", captions: [\"a1\"] } ]"); return out; }
    const ids = new Set();
    const labelList = (P, list, set, lids) => { if (list === "all") return; if (!Array.isArray(list)) return E(P, "labels must be a list or \"all\"", "labels: [ { layer: \"barrel\", at: \"b1+0.4\" } ]"); if (list.length > 6) Wn(P, `${list.length} labels — more than 6 crowd the column`, "split into two shots"); list.forEach((lb, i) => { const Q = `${P}[${i}]`; keyCheck(Q, lb, LABEL_KEYS); layerCheck(`${Q}.layer`, lb && lb.layer, set, lids); timeCheck(`${Q}.at`, lb && lb.at); timeCheck(`${Q}.until`, lb && lb.until); textCheck(`${Q}.text`, lb && lb.text, 14, "label"); textCheck(`${Q}.spec`, lb && lb.spec, 22, "spec"); }); };
    S.shots.forEach((s, si) => {
      const P = `shots[${si}]${s && s.id ? " (" + s.id + ")" : ""}`;
      if (!s || typeof s !== "object") return E(P, "shot must be an object", "{ id, type, captions }");
      keyCheck(P, s, SHOT_KEYS); if (!s.id) E(`${P}.id`, "shot needs an id (= the shot id in captions.js)", "id: \"s1\""); else if (ids.has(s.id)) E(`${P}.id`, `duplicate id "${s.id}"`, "ids must be unique"); ids.add(s.id);
      enumCheck(`${P}.type`, s.type, TYPES, "shot type"); if (!s.type) Wn(`${P}.type`, "no type — hero is used", `type: one of ${TYPES.join(", ")}`);
      if (!Array.isArray(s.captions) || !s.captions.length) E(`${P}.captions`, "shot needs captions: [keys]", "captions: [\"a1\", \"a2\"] — the spoken lines of this shot");
      else s.captions.forEach((k, i) => { if (keys.size && !keys.has(k)) { const n = near(k, [...keys.keys()]); E(`${P}.captions[${i}]`, `no caption with key "${k}"`, `keys: ${[...keys.keys()].join(", ")}${n ? ` (did you mean "${n}"?)` : ""}`); } });
      if (typeof s.camera === "string") enumCheck(`${P}.camera`, s.camera, CAMERAS, "camera");
      else if (s.camera) { keyCheck(`${P}.camera`, s.camera, CAMERA_KEYS); enumCheck(`${P}.camera.move`, s.camera.move, CAMERAS, "camera"); if (s.camera.move === "dive") layerCheck(`${P}.camera.on`, s.camera.on); if (s.camera.amount != null && s.camera.move !== "orbit" && s.camera.amount > 1.6) Wn(`${P}.camera.amount`, "zoom amount > 1.6 — the subject leaves the frame", "amount ≤ 1.2"); }
      if (s.explode) { keyCheck(`${P}.explode`, s.explode, EXPLODE_KEYS); timeCheck(`${P}.explode.at`, s.explode.at); enumCheck(`${P}.explode.order`, s.explode.order, ["top", "bottom"], "order"); }
      enumCheck(`${P}.side`, s.side, ["left", "right"], "side");
      if (s.labels != null) labelList(`${P}.labels`, s.labels);
      textCheck(`${P}.title`, s.title, 22, "title"); textCheck(`${P}.sub`, s.sub, 30, "sub");
      if (s.type === "focus") { layerCheck(`${P}.focus`, s.focus); if (s.specs && (!Array.isArray(s.specs) || s.specs.length > 3)) Wn(`${P}.specs`, "specs: up to 3 rows fit under the part", "specs: [ { k: \"ROLE\", v: \"…\" } ]"); (s.specs || []).forEach((r, i) => { keyCheck(`${P}.specs[${i}]`, r, ["k", "v", "at"]); textCheck(`${P}.specs[${i}].k`, r.k, 12, "spec key"); textCheck(`${P}.specs[${i}].v`, r.v, 24, "spec value"); timeCheck(`${P}.specs[${i}].at`, r.at); }); if (s.dim) { keyCheck(`${P}.dim`, s.dim, ["text", "at"]); textCheck(`${P}.dim.text`, s.dim.text, 16, "dimension"); } }
      else if (s.focus || s.specs) Wn(P, "focus/specs only work in a focus shot", "type: \"focus\"");
      if (s.type === "motion" && !(Array.isArray(s.acts) && s.acts.length)) E(`${P}.acts`, "motion needs acts", "acts: [ { layer: \"train\", at: \"c1\", speed: 2, arrows: true } ]");
      (s.acts || []).forEach((a, i) => { const Q = `${P}.acts[${i}]`; keyCheck(Q, a, ACT_KEYS); layerCheck(`${Q}.layer`, a.layer); timeCheck(`${Q}.at`, a.at); timeCheck(`${Q}.until`, a.until); enumCheck(`${Q}.do`, a.do, DOS, "motion"); });
      if (s.type === "grid" && s.grid) { keyCheck(`${P}.grid`, s.grid, ["title", "at", "dur", "cols"]); textCheck(`${P}.grid.title`, s.grid.title, 24, "grid title"); timeCheck(`${P}.grid.at`, s.grid.at); }
      if (s.type === "compare") { const cp = s.compare; if (!cp || !cp.a || !cp.b) E(`${P}.compare`, "compare needs a and b", "compare: { a: { product: \"phone\", title: \"…\" }, b: { product: \"earbuds\" } }");
        else for (const k of ["a", "b"]) { const sd = cp[k], Q = `${P}.compare.${k}`; keyCheck(Q, sd, SIDE_KEYS); textCheck(`${Q}.title`, sd.title, 22, "title"); let lids = [];
          if (typeof sd.product === "string") { if (enumCheck(`${Q}.product`, sd.product, PRESETS, "product preset") && W.TDP) lids = W.TDP.PRESETS[sd.product].layers.map((l) => l.id); }
          else if (sd.product && sd.product.layers) lids = checkLayers(`${Q}.product.layers`, sd.product.layers); else if (sd.product && sd.product.preset && W.TDP && W.TDP.PRESETS[sd.product.preset]) lids = W.TDP.PRESETS[sd.product.preset].layers.map((l) => l.id);
          if (sd.labels) { labelList(`${Q}.labels`, sd.labels, new Set(lids), lids); if (sd.labels.length > 4) Wn(`${Q}.labels`, "half a screen fits 4 labels", "keep ≤ 4"); } } }
      if (s.type === "verdict") { if (!(s.rows || s.verdict)) Wn(P, "verdict without rows or verdict text", "rows: [ { k: \"PARTS\", v: \"…\" } ], verdict: \"…\""); (s.rows || []).forEach((r, i) => { keyCheck(`${P}.rows[${i}]`, r, ["k", "v", "at"]); textCheck(`${P}.rows[${i}].k`, r.k, 12, "row key"); textCheck(`${P}.rows[${i}].v`, r.v, 24, "row value"); }); if ((s.rows || []).length > 3) Wn(`${P}.rows`, "more than 3 rows do not fit under the product", "≤ 3 rows"); textCheck(`${P}.verdict`, s.verdict, 22, "verdict"); timeCheck(`${P}.verdictAt`, s.verdictAt); }
    });
    if (S.shots.length < 3) Wn("shots", "fewer than 3 shots", "hero → explode → focus/motion → assemble/verdict");
    (caps || []).forEach((c) => { const t = c.cap || c.text; if (t == null) return; if (EMOJI.test(String(t))) E(`captions.${c.key}`, "emoji in a caption", "no emoji"); if (BRANDS.test(String(t))) E(`captions.${c.key}`, "brand name in a caption", "keep the product generic"); if (cps(t) > 64) Wn(`captions.${c.key}`, `caption ${cps(t)} characters (> 2 lines)`, "split the line"); });
    return out;
  }
  const api = { catalog, validate };
  if (typeof window !== "undefined") window.TDV = api;
  if (typeof module !== "undefined") module.exports = api;
})();
// genhaha:af4ccaa76026
