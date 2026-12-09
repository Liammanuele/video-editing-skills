// pg-validate.js — pictogram-motion data checks, IN THE PAGE (MCP: an error becomes the red card in preview_frame) and in node (tools/pictogram-motion-sync.mjs).
//   PGV.catalog()                        every valid name, read from the loaded kit (pg-lib.js PALETTES/MOTIONS/TRANSITIONS + pg-art.js PICTOS)
//   PGV.validate(SCENE, caps, shotIds)   → [{ level: "error"|"warn", path, msg, fix }]  (unknown names come with "did you mean")
//   PGV.expand(SCENE, shotIds, caps)     → scene for PG.build (shots object → array in section order); merges SCENE.lines into caps
// Form: const SCENE = { palette, motion, transition, bpm, seed, hud, caption, lines: { <key>: { cap, en, hi } }, shots: { <shotId>: { type, title, sub, tag, hue, source, … } } }
(function (K) {
  "use strict";
  const TYPES = ["title", "count", "compare", "flow", "grid", "timeline", "beforeafter", "number", "wall"];
  const COLORS = ["ink", "cream", "dark", "deep", "base", "light", "pale", "accent"];
  const TOP_KEYS = ["palette", "motion", "transition", "bpm", "seed", "hud", "caption", "lines", "shots", "title", "note"];
  const COMMON = ["type", "hue", "title", "sub", "tag", "source", "motion", "transition", "picto", "c", "c2", "dur", "subs", "note"];
  const TYPE_KEYS = {
    title: ["size"], count: ["n", "count", "value", "unit"], compare: ["items", "unit"], flow: ["nodes", "token", "tokenC"], grid: ["total", "groups", "restC", "restLabel"],
    timeline: ["steps"], beforeafter: ["before", "after"], number: ["value", "unit", "label"], wall: ["pictos"],
  };
  const SUB_KEYS = { items: ["label", "value", "picto", "unit", "c"], nodes: ["picto", "label", "c"], groups: ["n", "label", "picto", "c"], steps: ["label", "picto", "time", "c"], side: ["picto", "n", "label", "title", "value", "unit", "c"] };
  const NEEDS_SOURCE = { count: (sh) => true, compare: () => true, grid: () => true, number: () => true, beforeafter: (sh) => sh.before?.value != null || sh.after?.value != null };
  const EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}]/u;
  const LIMITS = { count: 60, grid: 100, compareMin: 2, compareMax: 4, flowMin: 2, flowMax: 5, stepsMin: 2, stepsMax: 6, wall: 16, side: 16, groups: 5, title: 44, sub: 40, label: 26, source: 48 };

  function catalog() {
    const P = K.PICTOS || {}, byGroup = {};
    for (const [n, p] of Object.entries(P)) (byGroup[p.g] ||= []).push(n);
    return { types: TYPES, pictos: Object.keys(P), pictosByGroup: byGroup, palettes: Object.keys(K.PALETTES || {}), hues: Object.fromEntries(Object.entries(K.PALETTES || {}).map(([k, v]) => [k, v.hues.map((h) => h.n)])),
      motions: K.MOTIONS || [], transitions: K.TRANSITIONS || [], colors: COLORS, topKeys: TOP_KEYS, shotKeys: COMMON, typeKeys: TYPE_KEYS, subKeys: SUB_KEYS, limits: LIMITS,
      sourceRule: "count / compare / grid / number (and beforeafter with values) must carry `source`: the real source, or \"ตัวอย่างสมมติ\" for made-up numbers" };
  }
  const near = (v, list) => {
    let best = null, bd = 1e9; const a = String(v);
    for (const b of list) { const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]); for (let j = 1; j <= b.length; j++) dp[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (dp[a.length][b.length] < bd) { bd = dp[a.length][b.length]; best = b; } }
    return bd <= Math.max(2, a.length / 2) ? best : null;
  };
  const plain = (t) => String(t || "").replace(/[\[\]]/g, "");
  const shotList = (S, shotIds) => {
    if (Array.isArray(S.shots)) return S.shots.map((s, i) => ({ ...s, id: s.id || `s${i + 1}` }));
    const o = S.shots || {}, ids = shotIds && shotIds.length ? shotIds : Object.keys(o);
    return ids.map((id) => ({ ...(o[id] || {}), id }));
  };
  const len = (s) => [...String(s || "")].length;

  function validate(S, caps, shotIds) {
    const C = catalog(), out = [], E = (p, msg, fix) => out.push({ level: "error", path: p, msg, fix }), Wn = (p, msg, fix) => out.push({ level: "warn", path: p, msg, fix });
    if (!S || typeof S !== "object") { E("SCENE", "no data", "const SCENE = { palette: \"festival\", shots: { <shotId>: { type: \"title\", title: \"…\", picto: \"person\" } } };"); return out; }
    if (!S.shots || (Array.isArray(S.shots) ? !S.shots.length : !Object.keys(S.shots).length)) { E("shots", "no shots", "shots: { <shotId>: { type: \"title\", title: \"…\" }, … } — one entry per script shot"); return out; }
    const keys = new Map((caps || []).map((c) => [c.key, plain(c.text)]));
    const enumCheck = (p, v, list, what) => { if (v != null && !list.includes(v)) { const n = near(v, list); E(p, `unknown ${what} "${v}"`, `use one of: ${list.join(", ")}${n ? ` (did you mean "${n}"?)` : ""}`); return false; } return true; };
    const keyCheck = (p, obj, allowed) => { for (const k of Object.keys(obj)) if (!allowed.includes(k)) { const n = near(k, allowed); Wn(`${p}.${k}`, `unknown key "${k}" (ignored)`, n ? `did you mean "${n}"?` : `keys: ${allowed.join(", ")}`); } };
    const textCheck = (p, s, max, what, level = "error") => { if (s == null) return; if (typeof s !== "string") return E(p, `${what} must be text`, `${what}: "…"`); if (EMOJI.test(s)) E(p, "emoji in text", "no emoji: the fonts have none (they render as boxes); use a pictogram instead"); if (len(s) > max) (level === "error" ? E : Wn)(p, `${what} too long (${len(s)} > ${max} chars)`, `shorten it: ${what} ≤ ${max} characters so it fits the frame`); };
    const num = (p, v, what, min, max) => { if (v == null) return true; if (typeof v !== "number" || !isFinite(v)) { E(p, `${what} must be a number`, `${what}: 10`); return false; } if (min != null && (v < min || v > max)) { E(p, `${what} ${v} out of range`, `${what} between ${min} and ${max}`); return false; } return true; };
    const pictoCheck = (p, v) => { if (v != null) enumCheck(p, v, C.pictos, "pictogram"); };
    const colorCheck = (p, v) => { if (v != null) enumCheck(p, v, COLORS, "colour"); };

    keyCheck("SCENE", S, TOP_KEYS);
    enumCheck("palette", S.palette, C.palettes, "palette"); enumCheck("motion", S.motion, C.motions, "motion"); enumCheck("transition", S.transition, C.transitions, "transition");
    num("bpm", S.bpm, "bpm", 50, 200);
    const hues = C.hues[S.palette] || C.hues.festival || [];
    if (!Array.isArray(S.shots) && shotIds) {
      for (const id of Object.keys(S.shots)) if (!shotIds.includes(id)) E(`shots.${id}`, `no script shot "${id}"`, `shot ids: ${shotIds.join(", ")}`);
      for (const id of shotIds) if (!S.shots[id]) Wn(`shots.${id}`, "no data for this shot → an empty card", `add shots.${id}`);
    }
    if (S.lines) for (const [k, l] of Object.entries(S.lines)) {
      if (!keys.has(k)) { E(`lines.${k}`, `no script line with key "${k}"`, `keys: ${[...keys.keys()].join(", ")}`); continue; }
      if (l && l.cap) [].concat(l.cap).forEach((c, j) => { const spoken = Array.isArray(c) ? c[1] : c; if (typeof spoken === "string" && !keys.get(k).includes(spoken.split(/\s+/)[0])) Wn(`lines.${k}.cap[${j}]`, `phrase "${spoken}" not found in line ${k}`, "cap items are the spoken words in order; [\"shown\", \"as spoken\"] to show digits"); });
      for (const t of [].concat((l && l.cap) || []).flat()) if (EMOJI.test(String(t))) E(`lines.${k}.cap`, "emoji in a subtitle", "no emoji: the font has none");
    }
    shotList(S, shotIds).forEach((sh) => {
      const P = Array.isArray(S.shots) ? `shots[${sh.id}]` : `shots.${sh.id}`, type = sh.type || "title";
      if (!enumCheck(`${P}.type`, type, TYPES, "scene type")) return;
      keyCheck(P, sh, ["id", ...COMMON, ...TYPE_KEYS[type]]);
      if (sh.hue != null && !(typeof sh.hue === "number" && sh.hue >= 0 && sh.hue <= 4) && !hues.includes(sh.hue)) E(`${P}.hue`, `unknown hue "${sh.hue}"`, `hue: 0–4 or one of ${hues.join(", ")}${typeof sh.hue === "string" && near(sh.hue, hues) ? ` (did you mean "${near(sh.hue, hues)}"?)` : ""}`);
      enumCheck(`${P}.motion`, sh.motion, C.motions, "motion"); enumCheck(`${P}.transition`, sh.transition, C.transitions, "transition");
      textCheck(`${P}.title`, sh.title, LIMITS.title, "title"); textCheck(`${P}.sub`, sh.sub, LIMITS.sub, "sub"); textCheck(`${P}.tag`, sh.tag, 18, "tag"); textCheck(`${P}.source`, sh.source, LIMITS.source, "source");
      if (!sh.title && type !== "wall") Wn(`${P}.title`, "no title", "every card carries a big title (≤ 2 lines); add title: \"…\"");
      pictoCheck(`${P}.picto`, sh.picto); colorCheck(`${P}.c`, sh.c); colorCheck(`${P}.c2`, sh.c2);
      num(`${P}.dur`, sh.dur, "dur", 1, 60);
      if (NEEDS_SOURCE[type] && NEEDS_SOURCE[type](sh) && !sh.source) E(`${P}.source`, `a ${type} card shows numbers but has no source`, `add source: "ตัวอย่างสมมติ" (made-up example) or the real source name, e.g. source: "สำนักงานสถิติแห่งชาติ 2567"`);
      const list = (key, min, max, subKind) => { const arr = sh[key]; if (arr == null) { E(`${P}.${key}`, `${type} needs ${key}`, `${key}: [ { … }, … ] (${min}–${max} items)`); return []; } if (!Array.isArray(arr)) { E(`${P}.${key}`, `${key} must be a list`, `${key}: [ … ]`); return []; } if (arr.length < min || arr.length > max) E(`${P}.${key}`, `${key} has ${arr.length} items`, `${min}–${max} items fit the frame`); arr.forEach((it, j) => { if (!it || typeof it !== "object" || Array.isArray(it)) return E(`${P}.${key}[${j}]`, "must be an object", `{ ${SUB_KEYS[subKind].slice(0, 3).join(", ")} }`); keyCheck(`${P}.${key}[${j}]`, it, SUB_KEYS[subKind]); pictoCheck(`${P}.${key}[${j}].picto`, it.picto); colorCheck(`${P}.${key}[${j}].c`, it.c); textCheck(`${P}.${key}[${j}].label`, it.label, LIMITS.label, "label", "warn"); }); return arr; };
      if (type === "title") { if (!sh.picto) Wn(`${P}.picto`, "title card without a pictogram", "add picto: \"<name>\" for the stage (see catalog)"); num(`${P}.size`, sh.size, "size", 120, 480); }
      if (type === "count") { const n = sh.n ?? sh.count; if (n == null) E(`${P}.n`, "count needs n", "n: 12 (pictograms shown, ≤ 60)"); num(`${P}.n`, n, "n", 1, LIMITS.count); num(`${P}.value`, sh.value, "value"); if (!sh.picto) Wn(`${P}.picto`, "no picto → person", "picto: \"bag\""); }
      if (type === "compare") { const items = list("items", LIMITS.compareMin, LIMITS.compareMax, "items"); items.forEach((it, j) => { if (it && typeof it === "object") { if (it.value == null) E(`${P}.items[${j}].value`, "item needs value", "value: 6"); num(`${P}.items[${j}].value`, it.value, "value", 0, 1e12); if (!it.label) Wn(`${P}.items[${j}].label`, "item without label", "label: \"…\""); } }); }
      if (type === "flow") { list("nodes", LIMITS.flowMin, LIMITS.flowMax, "nodes"); pictoCheck(`${P}.token`, sh.token); colorCheck(`${P}.tokenC`, sh.tokenC); }
      if (type === "grid") {
        if (sh.total == null) E(`${P}.total`, "grid needs total", "total: 10 (pictograms in the grid, ≤ 100)"); num(`${P}.total`, sh.total, "total", 1, LIMITS.grid);
        if (sh.groups != null) { const g = list("groups", 1, LIMITS.groups, "groups"); const sum = g.reduce((a, x) => a + (Number(x?.n) || 0), 0); g.forEach((x, j) => num(`${P}.groups[${j}].n`, x?.n, "n", 0, LIMITS.grid)); if (typeof sh.total === "number" && sum > sh.total) E(`${P}.groups`, `group sizes add up to ${sum} > total ${sh.total}`, "make the groups sum ≤ total (the rest is drawn in restC)"); }
        colorCheck(`${P}.restC`, sh.restC); textCheck(`${P}.restLabel`, sh.restLabel, LIMITS.label, "restLabel", "warn");
      }
      if (type === "timeline") { const st = list("steps", LIMITS.stepsMin, LIMITS.stepsMax, "steps"); st.forEach((x, j) => { if (x && typeof x === "object" && !x.label) Wn(`${P}.steps[${j}].label`, "step without label", "label: \"…\""); if (x && x.time != null) textCheck(`${P}.steps[${j}].time`, String(x.time), 12, "time", "warn"); }); }
      if (type === "beforeafter") { for (const side of ["before", "after"]) { const sd = sh[side]; if (!sd || typeof sd !== "object") { E(`${P}.${side}`, `beforeafter needs ${side}`, `${side}: { picto: "bag", n: 6, label: "…" }`); continue; } keyCheck(`${P}.${side}`, sd, SUB_KEYS.side); pictoCheck(`${P}.${side}.picto`, sd.picto); colorCheck(`${P}.${side}.c`, sd.c); num(`${P}.${side}.n`, sd.n, "n", 1, LIMITS.side); num(`${P}.${side}.value`, sd.value, "value"); textCheck(`${P}.${side}.label`, sd.label, LIMITS.label, "label", "warn"); textCheck(`${P}.${side}.title`, sd.title, 12, "title", "warn"); } }
      if (type === "number") { if (sh.value == null) E(`${P}.value`, "number needs value", "value: 206"); num(`${P}.value`, sh.value, "value", 0, 1e15); textCheck(`${P}.label`, sh.label, 60, "label"); textCheck(`${P}.unit`, sh.unit, 16, "unit"); }
      if (type === "wall") { const arr = sh.pictos; if (!Array.isArray(arr) || !arr.length) E(`${P}.pictos`, "wall needs pictos", `pictos: ["bin", "bag", "truck", …] (1–${LIMITS.wall})`); else { if (arr.length > LIMITS.wall) E(`${P}.pictos`, `${arr.length} pictograms`, `≤ ${LIMITS.wall} fit the wall`); arr.forEach((n, j) => pictoCheck(`${P}.pictos[${j}]`, n)); } }
    });
    return out;
  }

  function expand(S, shotIds, caps) {
    const shots = shotList(S, shotIds);
    if (S.lines && caps) for (const c of caps) { const l = S.lines[c.key]; if (l) { if (l.cap) c.cap = l.cap; if (l.en) c.en = l.en; if (l.hi) c.hi = l.hi; } }
    return { ...S, shots };
  }
  K.TYPES = TYPES; K.COLORS = COLORS;
  window.PGV = { catalog, validate, expand, near };
})(window.PG = window.PG || {});
// genhaha:b9906f21b23c
