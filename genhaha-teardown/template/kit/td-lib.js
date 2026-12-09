// td-lib.js — Teardown kit: palettes, materials, easing, Thai text helpers, baked backgrounds and soft-shadow sprites.
// Flat 2D canvas only: no WebGL, no blur filters, no blend modes. Depth is faked with layer offsets, extruded side slices,
// light gradients and shadow sprites that are "blurred" ONCE at boot by stamping the silhouette on a disc (cheap, cached).
//   TDL.PALETTES   studio · slate · workbench · white (same token names in every palette)
//   TDL.MAT        material colours (metals, plastics, board, glass, rubber) — parts pick one by name
//   TDL.softSprite(drawFn, w, h, pad, radius)   → canvas with a soft silhouette (shadow / ambient occlusion)
(function () {
  const PALETTES = {
    // bg0 = sweep centre, bg1 = sweep edge · ink = names, ink2 = specs (~60 %) · accent = ONE colour for indices, dots, dimension lines
    // shadow = rgb of cast shadows · rim = cool rim light on part edges · halo = dark (or light) outline behind text
    studio:    { bg0: "#3b3e43", bg1: "#0b0c0e", floor: "#16181b", ink: "#f1efe9", ink2: "rgba(241,239,233,0.62)", accent: "#ff6b3d", shadow: "0,0,0", shadowA: 0.62, rim: "rgba(175,205,255,0.55)", halo: "rgba(6,7,9,0.9)", line: "rgba(241,239,233,0.78)", grain: 0.03, light: false },
    slate:     { bg0: "#55667b", bg1: "#111821", floor: "#1d2631", ink: "#eef3f8", ink2: "rgba(238,243,248,0.62)", accent: "#ffc04a", shadow: "4,8,14", shadowA: 0.6, rim: "rgba(200,228,255,0.6)", halo: "rgba(8,12,18,0.9)", line: "rgba(238,243,248,0.78)", grain: 0.03, light: false },
    workbench: { bg0: "#8a6240", bg1: "#24160b", floor: "#3a2616", ink: "#fbf3e6", ink2: "rgba(251,243,230,0.66)", accent: "#56d6c2", shadow: "20,10,2", shadowA: 0.6, rim: "rgba(255,226,190,0.5)", halo: "rgba(22,13,6,0.9)", line: "rgba(251,243,230,0.8)", grain: 0.05, light: false, wood: true },
    white:     { bg0: "#ffffff", bg1: "#cfd2d7", floor: "#e6e8eb", ink: "#1a1c20", ink2: "rgba(26,28,32,0.62)", accent: "#e0442a", shadow: "30,34,42", shadowA: 0.42, rim: "rgba(255,255,255,0.85)", halo: "rgba(255,255,255,0.92)", line: "rgba(26,28,32,0.72)", grain: 0.02, light: true },
  };
  // materials: [hi, mid, lo] rgb + kind (metal = sheen bands, plastic = soft, glass = see-through, board = flat with clearcoat)
  const MAT = {
    steel:   { c: [[228, 233, 240], [150, 160, 172], [74, 80, 90]], kind: "metal" },
    alu:     { c: [[214, 218, 224], [168, 173, 181], [104, 109, 118]], kind: "metal" },
    brass:   { c: [[245, 214, 138], [192, 150, 66], [104, 76, 28]], kind: "metal" },
    gold:    { c: [[255, 228, 160], [214, 170, 82], [120, 86, 30]], kind: "metal" },
    copper:  { c: [[246, 180, 132], [196, 112, 62], [104, 52, 24]], kind: "metal" },
    dark:    { c: [[110, 116, 126], [62, 66, 74], [30, 32, 37]], kind: "metal" },
    plate:   { c: [[150, 156, 166], [104, 110, 120], [60, 64, 72]], kind: "metal" },
    ruby:    { c: [[255, 170, 140], [228, 52, 60], [130, 18, 30]], kind: "plastic" },
    black:   { c: [[92, 96, 104], [48, 51, 57], [26, 28, 32]], kind: "plastic" },
    white:   { c: [[252, 252, 250], [226, 228, 230], [170, 174, 180]], kind: "plastic" },
    grey:    { c: [[190, 194, 200], [140, 145, 152], [88, 92, 100]], kind: "plastic" },
    red:     { c: [[255, 140, 120], [214, 58, 46], [120, 24, 20]], kind: "plastic" },
    blue:    { c: [[140, 186, 255], [52, 110, 210], [22, 50, 110]], kind: "plastic" },
    teal:    { c: [[130, 226, 210], [36, 150, 140], [14, 76, 72]], kind: "plastic" },
    orange:  { c: [[255, 196, 120], [236, 128, 40], [130, 62, 14]], kind: "plastic" },
    navy:    { c: [[88, 112, 150], [40, 56, 84], [18, 26, 42]], kind: "plastic" },
    rubber:  { c: [[86, 88, 92], [44, 46, 50], [22, 23, 26]], kind: "rubber" },
    leather: { c: [[176, 120, 76], [124, 78, 44], [64, 38, 20]], kind: "rubber" },
    pcb:     { c: [[64, 150, 96], [28, 104, 62], [14, 58, 34]], kind: "board" },
    pcbblack:{ c: [[70, 74, 80], [34, 36, 40], [18, 19, 22]], kind: "board" },
    flex:    { c: [[236, 170, 70], [196, 122, 30], [120, 70, 12]], kind: "board" },
    glass:   { c: [[230, 244, 255], [170, 200, 225], [90, 120, 150]], kind: "glass" },
    screen:  { c: [[60, 66, 78], [20, 22, 28], [6, 7, 10]], kind: "glass" },
  };
  const FONTS = {
    th: "600 {s}px 'IBM Plex Sans Thai', sans-serif",       // names, subtitles
    thb: "700 {s}px 'IBM Plex Sans Thai', sans-serif",      // titles
    mono: "400 {s}px 'JetBrains Mono', 'IBM Plex Sans Thai', monospace",   // specs, numbers
    monob: "700 {s}px 'JetBrains Mono', 'IBM Plex Sans Thai', monospace",  // label indices
  };
  const font = (k, s) => (FONTS[k] || FONTS.th).replace("{s}", (+s).toFixed(1));
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const EASE = {
    linear: (k) => k,
    in: (k) => k * k * k,
    out: (k) => 1 - Math.pow(1 - k, 3),
    inout: (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
    soft: (k) => k * k * (3 - 2 * k),
    land: (k) => (k >= 1 ? 1 : 1 - Math.pow(1 - k, 4) + Math.sin(k * Math.PI) * 0.0),
  };
  const k = (t, a, d) => clamp((t - a) / (d || 1e-6));
  const ke = (t, a, d, e = "inout") => (EASE[e] || EASE.inout)(k(t, a, d));
  const lerp = (a, b, f) => a + (b - a) * f;
  const rnd = (i, seed = 7) => { const x = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453; return x - Math.floor(x); };
  const rgb = (c, f = 1, a = 1) => `rgba(${Math.min(255, c[0] * f) | 0},${Math.min(255, c[1] * f) | 0},${Math.min(255, c[2] * f) | 0},${a})`;
  const mixc = (a, b, f) => [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)];

  // Thai-safe word split + wrap (lines ≤ maxW at the current font)
  const WSEG = typeof Intl !== "undefined" && Intl.Segmenter ? new Intl.Segmenter("th", { granularity: "word" }) : null;
  const words = (s) => (WSEG ? [...WSEG.segment(s)].map((x) => x.segment) : String(s).split(/(\s+)/));
  function wrap(g, s, maxW, maxLines = 2) {
    const lines = []; let cur = "";
    for (const w of words(String(s))) { const nxt = cur + w; if (cur && g.measureText(nxt).width > maxW) { lines.push(cur.trim()); cur = w.trimStart(); } else cur = nxt; }
    if (cur.trim()) lines.push(cur.trim());
    if (lines.length > maxLines) { // rebalance into maxLines by joining the tail
      const head = lines.slice(0, maxLines - 1); head.push(lines.slice(maxLines - 1).join(" ")); return head;
    }
    // balance two lines (avoid one orphan word on line 2)
    if (lines.length === 2) { const all = words(String(s)); let best = null, bd = 1e9, acc = ""; for (let i = 1; i < all.length; i++) { acc += all[i - 1]; const a = acc.trim(), b = all.slice(i).join("").trim(); const wa = g.measureText(a).width, wb = g.measureText(b).width; if (wa <= maxW && wb <= maxW && Math.abs(wa - wb) < bd) { bd = Math.abs(wa - wb); best = [a, b]; } } if (best) return best; }
    return lines;
  }
  // text with a soft halo so it reads on any part (no box, no glass)
  function text(g, s, x, y, o = {}) {
    if (!s) return 0; g.save(); g.font = font(o.font || "th", o.size || 32); g.textAlign = o.align || "left"; g.textBaseline = o.base || "alphabetic";
    let w = g.measureText(s).width; if (o.maxW && w > o.maxW) { const sz = (o.size || 32) * o.maxW / w; g.font = font(o.font || "th", sz); w = o.maxW; }
    if (o.alpha != null) g.globalAlpha *= o.alpha;
    if (o.halo) { g.lineJoin = "round"; g.strokeStyle = o.halo; g.lineWidth = (o.size || 32) * 0.22; g.strokeText(s, x, y); }
    g.fillStyle = o.color || "#fff"; g.fillText(s, x, y); g.restore(); return w;
  }
  function measure(g, s, size, f = "th") { g.save(); g.font = font(f, size); const w = g.measureText(s).width; g.restore(); return w; }

  // ---------- baked backgrounds (once per palette) ----------
  // seamless studio sweep: radial gradient centred behind the subject, a floor band that darkens to the bottom, fine grain;
  // workbench adds a code-drawn wood grain; white keeps a cool soft sweep.
  function bakeBackground(pal, W = 1080, H = 1920, seed = 5) {
    const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d");
    g.fillStyle = pal.bg1; g.fillRect(0, 0, W, H);
    if (pal.wood) {
      for (let i = 0; i < 46; i++) { const y = (i / 46) * H, h = H / 46 + 2; const f = 0.8 + rnd(i, seed) * 0.4; const base = [120 * f, 82 * f, 50 * f]; g.fillStyle = rgb(base, 0.9); g.fillRect(0, y, W, h); }
      g.globalAlpha = 0.16; g.strokeStyle = "#2a170a"; g.lineWidth = 1.4;
      for (let i = 0; i < 260; i++) { const y0 = rnd(i, seed + 3) * H; g.beginPath(); for (let x = 0; x <= W; x += 30) { const y = y0 + Math.sin(x * 0.006 + i) * 8 + Math.sin(x * 0.02 + i * 2) * 2; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
      g.globalAlpha = 1;
    }
    const rg = g.createRadialGradient(W * 0.46, H * 0.4, 40, W * 0.5, H * 0.46, H * 0.72);
    rg.addColorStop(0, pal.wood ? "rgba(255,214,160,0.34)" : pal.bg0); rg.addColorStop(0.55, pal.wood ? "rgba(120,70,30,0.10)" : pal.bg0 + "88"); rg.addColorStop(1, pal.wood ? "rgba(0,0,0,0.55)" : "rgba(0,0,0,0)");
    g.fillStyle = rg; g.fillRect(0, 0, W, H);
    const fl = g.createLinearGradient(0, H * 0.62, 0, H); fl.addColorStop(0, "rgba(0,0,0,0)"); fl.addColorStop(1, pal.light ? "rgba(120,126,136,0.35)" : "rgba(0,0,0,0.55)");
    g.fillStyle = fl; g.fillRect(0, 0, W, H);
    const vg = g.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.78); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, pal.light ? "rgba(90,96,108,0.25)" : "rgba(0,0,0,0.5)");
    g.fillStyle = vg; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 2600; i++) { g.fillStyle = (i % 2 ? "rgba(255,255,255," : "rgba(0,0,0,") + (pal.grain * (0.5 + rnd(i + 9, seed))).toFixed(3) + ")"; g.fillRect(rnd(i, seed + 1) * W, rnd(i, seed + 2) * H, 1.5, 1.5); }
    return c;
  }

  // ---------- soft sprites (pre-rendered once) ----------
  // drawFn(g) paints a black silhouette centred at (0,0) in sprite units; the result is the silhouette stamped on a disc of
  // `radius` px in 3 rings (≈ a box blur), so the shadow follows the real outline of the layer. Cached by the caller.
  function softSprite(drawFn, w, h, radius = 14) {
    const pad = Math.ceil(radius * 1.6), W = Math.ceil(w + pad * 2), H = Math.ceil(h + pad * 2);
    const sil = document.createElement("canvas"); sil.width = W; sil.height = H; const sg = sil.getContext("2d");
    sg.translate(W / 2, H / 2); sg.fillStyle = "#000"; sg.strokeStyle = "#000"; drawFn(sg);
    const out = document.createElement("canvas"); out.width = W; out.height = H; const og = out.getContext("2d");
    const taps = [[0, 0, 1]]; for (const [r, n] of [[0.33, 6], [0.66, 10], [1, 14]]) for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + r; taps.push([Math.cos(a) * r * radius, Math.sin(a) * r * radius, 1 - r * 0.55]); }
    const tw = taps.reduce((s, t) => s + t[2], 0);
    for (const [dx, dy, wt] of taps) { og.globalAlpha = Math.min(1, (wt / tw) * 2.2); og.drawImage(sil, dx, dy); }
    return { c: out, w: W, h: H };
  }
  // generic round soft blob (contact shadow under the assembled product)
  function blob(size = 256) { const c = document.createElement("canvas"); c.width = c.height = size; const g = c.getContext("2d"); const r = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2); r.addColorStop(0, "rgba(0,0,0,1)"); r.addColorStop(0.45, "rgba(0,0,0,0.6)"); r.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = r; g.fillRect(0, 0, size, size); return c; }

  window.TDL = { PALETTES, MAT, FONTS, font, clamp, EASE, k, ke, lerp, rnd, rgb, mixc, words, wrap, text, measure, bakeBackground, softSprite, blob };
})();
// genhaha:af4ccaa76026
