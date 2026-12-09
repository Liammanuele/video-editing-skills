// pg-lib.js — pictogram-motion shared helpers: frame constants, easing, seeded random, colour sets (4 palettes × 5 hues × 5 tones),
// text fitting/wrapping (Thai word segmentation), and the baked square-grid "core graphic" pattern (rows of discs, half-discs, motif cells).
// Loaded first; pg-art.js (pictograms), pg-validate.js (checks) and pg-kit.js (scene layouts + player) extend the same window.PG object.
(function (K) {
  "use strict";
  const W = 1080, H = 1920, TAU = Math.PI * 2, CELL = 270;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;
  const eo = (x) => (1 - Math.pow(2, -10 * clamp(x))) / (1 - Math.pow(2, -10));           // exponential ease-out (entrances)
  const eio = (x) => { x = clamp(x); if (x <= 0) return 0; if (x >= 1) return 1; return x < 0.5 ? Math.pow(2, 20 * x - 10) / 2 : (2 - Math.pow(2, -20 * x + 10)) / 2; }; // whips / wipes
  const cub = (x) => 1 - Math.pow(1 - clamp(x), 3);
  const back = (x) => { x = clamp(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }; // one overshoot (pop)
  const rng = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return "rgb(" + A.map((v, i) => Math.round(lerp(v, B[i], t))).join(",") + ")"; };
  const lum = (c) => { const [r, g, b] = hex(c).map((v) => v / 255); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const CREAM = "#f6efdf", INK = "#15151c";

  // ---- colour sets: five hues, five tones each (darkest → lightest; t[2] is the base). One shot = one hue. Names are our own. ----
  const PALETTES = {
    festival: { note: "warm festival: tomato, violet, teal, ochre, forest", hues: [
      { n: "tomato", t: ["#5e1610", "#93261a", "#d9402b", "#f07a5a", "#f9b8a0"] },
      { n: "violet", t: ["#231445", "#3d2679", "#6a49b8", "#9a82d8", "#cfc2f0"] },
      { n: "teal", t: ["#08242f", "#0f4558", "#1b8a99", "#52c0c4", "#a6e6e0"] },
      { n: "ochre", t: ["#4d3008", "#8a5a0e", "#d9961c", "#f2c14e", "#fbe3a0"] },
      { n: "forest", t: ["#0c3321", "#17553a", "#2f8f56", "#6cc08a", "#b5e6c6"] } ] },
    coastal: { note: "coastal: navy, lagoon, coral, sand, sky", hues: [
      { n: "navy", t: ["#0b1630", "#152652", "#24418a", "#5d79bd", "#b3c3e8"] },
      { n: "lagoon", t: ["#063a3a", "#0b6262", "#14999a", "#4fc6c3", "#a9e8e3"] },
      { n: "coral", t: ["#6b1f22", "#a33238", "#e85a5a", "#f48f88", "#fac8c0"] },
      { n: "sand", t: ["#5a4420", "#8f6f3a", "#d2a85e", "#e9c88f", "#f7e6c6"] },
      { n: "sky", t: ["#1a3a5e", "#2c5f92", "#3f8fd0", "#80b9ea", "#c8e2f7"] } ] },
    kitchen: { note: "kitchen: tomato, basil, saffron, aubergine, flour", hues: [
      { n: "tomato", t: ["#5c1510", "#95261a", "#d8432d", "#ef7c5c", "#f8bba3"] },
      { n: "basil", t: ["#15321a", "#245a2c", "#3b8c46", "#75bb7d", "#bde3c0"] },
      { n: "saffron", t: ["#5a3a05", "#9a6608", "#e09a12", "#f3c04e", "#fbe4a4"] },
      { n: "aubergine", t: ["#2a1230", "#4a2156", "#7a3b8d", "#a874b7", "#d8bde0"] },
      { n: "flour", t: ["#6b5e4a", "#9c8d74", "#cdbfa3", "#e4d9c4", "#f4eee1"] } ] },
    nightline: { note: "dark neutral line: charcoal, slate, graphite, plum, amber (warm accent)", hues: [
      { n: "charcoal", t: ["#0e0f14", "#1b1d26", "#2d3040", "#575c72", "#a0a5b8"] },
      { n: "slate", t: ["#101a22", "#1c2d3a", "#2f4b5f", "#5f8099", "#a8c0d0"] },
      { n: "graphite", t: ["#141414", "#262626", "#3d3d3d", "#6e6e6e", "#b4b4b4"] },
      { n: "plum", t: ["#2a1020", "#4a1c3a", "#78305e", "#aa6a92", "#d9b5c9"] },
      { n: "amber", t: ["#5a3200", "#945400", "#e08a00", "#f5b53c", "#fcdc9a"] } ] },
  };
  const MOTIONS = ["pop", "bands", "slide", "rise", "cascade", "cut"];          // how a shot's pictograms arrive
  const TRANSITIONS = ["rows", "cols", "push", "iris", "quarter", "cut"];       // how the cut into a shot is made (grid transitions)

  // ---- text: fonts, fitting, Thai-aware wrapping ----
  const TH = /[฀-๿]/;
  const FONT_TITLE = (s) => `800 ${s}px "Inter Tight", "IBM Plex Sans Thai", "Helvetica Neue", Arial, sans-serif`;
  const FONT_THAI = (s, w = 700) => `${w} ${s}px "IBM Plex Sans Thai", "Inter Tight", sans-serif`;
  const FONT_MONO = (s) => `700 ${s}px "JB Mono", "SF Mono", Menlo, monospace`;
  let SEG = null; try { SEG = new Intl.Segmenter("th", { granularity: "word" }); } catch (e) { SEG = null; }
  const words = (s) => { s = String(s); if (SEG) return [...SEG.segment(s)].map((x) => x.segment); return s.split(/(\s+)/); };
  function fitText(ctx, s, font, maxW, size, min) { for (; size > min; size -= 4) { ctx.font = font(size); if (ctx.measureText(s).width <= maxW) break; } return size; }
  // wrap into ≤ maxLines lines at word boundaries (Intl.Segmenter for Thai); returns null when it cannot fit even at `min`
  function wrapFit(ctx, s, font, maxW, size, min, maxLines) {
    for (; size >= min; size -= 4) {
      ctx.font = font(size);
      const lines = []; let cur = "";
      for (const w of words(s)) {
        if (/^\s+$/.test(w)) { if (cur) cur += " "; continue; }
        const test = cur + w;
        if (ctx.measureText(test.trimEnd()).width <= maxW || !cur) cur = test; else { lines.push(cur.trimEnd()); cur = w; }
      }
      if (cur.trim()) lines.push(cur.trimEnd());
      if (lines.length <= maxLines && lines.every((l) => ctx.measureText(l).width <= maxW)) return { size, lines };
    }
    return null;
  }

  // ---- pattern: tileable rows of square cells (period = frame width); five tones of one hue; motifs are generic geometry only ----
  function bakeCell(g, x, y, T, R) {
    const c = CELL, h = c / 2, pool = [T[0], T[2], T[3], T[4]];
    const pick = (not) => { let t; do { t = pool[Math.floor(R() * pool.length)]; } while (t === not); return t; };
    const kind = R(), rot = Math.floor(R() * 4) * Math.PI / 2;
    g.save(); g.beginPath(); g.rect(x, y, c, c); g.clip(); g.translate(x + h, y + h); g.rotate(rot);
    const disc = (cx, cy, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill(); };
    if (kind < 0.08) { /* plain cell */ }
    else if (kind < 0.30) disc(0, 0, h * 0.97, pick());
    else if (kind < 0.44) { const a = pick(), b = pick(a); disc(0, 0, h * 0.97, a); disc(0, 0, h * 0.55, b); disc(0, 0, h * 0.2, a === T[0] ? T[3] : T[0]); }
    else if (kind < 0.56) { const a = pick(); g.fillStyle = a; g.beginPath(); g.arc(0, h, h, Math.PI, TAU); g.fill(); const b = pick(a); g.fillStyle = b; g.beginPath(); g.arc(0, -h, h * 0.7, 0, Math.PI); g.fill(); }
    else if (kind < 0.66) { const a = pick(); g.fillStyle = a; g.beginPath(); g.moveTo(-h, -h); g.arc(-h, -h, c, 0, Math.PI / 2); g.closePath(); g.fill(); const b = pick(a); g.fillStyle = b; g.beginPath(); g.moveTo(-h, -h); g.arc(-h, -h, c * 0.5, 0, Math.PI / 2); g.closePath(); g.fill(); }
    else {
      const m = Math.floor(R() * 7);
      if (m === 0) { for (let j = 0; j < 5; j++) for (let i = -1; i < 4; i++) disc(-h + (i + (j % 2) * 0.5) * c / 3, -h + j * c / 5 + c / 10, c / 6, j % 2 ? T[2] : T[3]); }
      else if (m === 1) { const col = pick(); for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) disc(i * c / 3, j * c / 3, c / 12, col); }
      else if (m === 2) { const col = pick(); g.fillStyle = col; for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const cx = -h + (i + 0.5) * h, cy = -h + (j + 0.5) * h; g.beginPath(); g.moveTo(cx, cy - h * 0.38); g.lineTo(cx + h * 0.38, cy + h * 0.32); g.lineTo(cx - h * 0.38, cy + h * 0.32); g.closePath(); g.fill(); } }
      else if (m === 3) { g.lineWidth = c / 9; for (let k = 0; k < 4; k++) { g.strokeStyle = k % 2 ? T[3] : T[0]; g.beginPath(); g.arc(-h, -h, (k + 0.6) * c / 4, 0, Math.PI / 2); g.stroke(); } }
      else if (m === 4) { const col = pick(); g.strokeStyle = col; g.lineWidth = c / 15; g.lineCap = "round"; for (let k = 0; k < 8; k++) { const a = k * TAU / 8; g.beginPath(); g.moveTo(Math.cos(a) * c * 0.17, Math.sin(a) * c * 0.17); g.lineTo(Math.cos(a) * c * 0.42, Math.sin(a) * c * 0.42); g.stroke(); } disc(0, 0, c * 0.11, col); }
      else if (m === 5) { const col = pick(); g.fillStyle = col; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) if ((i + j) % 2 === 0) g.fillRect(-h + i * c / 4, -h + j * c / 4, c / 4, c / 4); }
      else { disc(0, 0, h * 0.86, pick()); disc(h * 0.32, 0, h * 0.72, T[1]); }
    }
    g.restore();
  }
  const PAT_CACHE = new Map(); // key palette:hue → 8 rows (bounded: at most 4 palettes × 5 hues)
  function pattern(paletteId, hueIdx, seed) {
    const key = paletteId + ":" + hueIdx;
    if (PAT_CACHE.has(key)) return PAT_CACHE.get(key);
    const hue = PALETTES[paletteId].hues[hueIdx], R = rng((seed || 100) + hueIdx * 17), rows = [];
    for (let r = 0; r < 8; r++) {
      const c = document.createElement("canvas"); c.width = W; c.height = CELL; const g = c.getContext("2d");
      g.fillStyle = hue.t[1]; g.fillRect(0, 0, W, CELL);
      for (let i = 0; i < 4; i++) bakeCell(g, i * CELL, 0, hue.t, R);
      rows.push(c);
    }
    PAT_CACHE.set(key, rows);
    return rows;
  }

  // ---- small drawing helpers used by art + kit ----
  const disc = (ctx, x, y, r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
  const rrect = (ctx, x, y, w, h, r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); };
  const ring = (ctx, x, y, r, w, col, a = 1) => { ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); ctx.restore(); };
  const bar = (ctx, pts, w, col) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); };
  const poly = (ctx, pts, col) => { ctx.fillStyle = col; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.fill(); };

  Object.assign(K, { W, H, TAU, CELL, clamp, lerp, eo, eio, cub, back, rng, mix, lum, hex, CREAM, INK, PALETTES, MOTIONS, TRANSITIONS, TH, FONT_TITLE, FONT_THAI, FONT_MONO, fitText, wrapFit, words, pattern, disc, rrect, ring, bar, poly });
})(window.PG = window.PG || {});
// genhaha:b9906f21b23c
