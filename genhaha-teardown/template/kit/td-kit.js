// td-kit.js — Teardown player. TD.boot(tl, SCENE) reads window.TD_SCENE (data only) + window.CAPTIONS (keys + start times,
// retimed by tools/tts.mjs through timing.js) and paints ONE 2D canvas as a pure function of time (clock tween, redraw once per
// batch via queueMicrotask). Fake depth: each layer is a flat plane at a height, squashed by the camera pitch, its side extruded as
// darker slices, a soft floor shadow and a contact shadow on the layer under it (silhouette sprites baked once at boot). No WebGL.
//
// Screen (1080×1920; all text inside y 250–1520, nothing right of x 960):
//   header  y 262–340   TEARDOWN tag + product name (left) · shot n / N + "model" note (right, ends at x 952)
//   view    y 352–1302  the object; label column x 712–952 on the free side when a shot has labels
//   subs    y 1338–1500 narration, 2 balanced lines max, halo text (no box)
(function () {
  const L = window.TDL, PP = window.TDP, W = 1080, H = 1920, TAU = Math.PI * 2, DEG = Math.PI / 180;
  const VIEW = { x: 40, y: 352, w: 1000, h: 950 }, COL = { x: 712, w: 240 }, SUB = { cx: 515, y: 1338, w: 860 };
  const LIGHT = -2.25;                       // key light direction in the table plane (from the back-left)
  const STACK = ["hero", "explode", "focus", "motion", "assemble", "verdict"];
  const DEF_CAM = { hero: "orbit", explode: "pull", focus: "push", motion: "hold", assemble: "push", verdict: "orbit", compare: "hold", grid: "hold" };

  // ---------- product geometry ----------
  function productOf(spec, names) {
    const isObj = spec && typeof spec === "object";
    const base = PP.PRESETS[isObj ? spec.preset : spec] || null;
    const src = (isObj && spec.layers) || (base && base.layers) || [];
    const nm = { ...((base && {}) || {}), ...((isObj && spec.names) || {}), ...(names || {}) };
    const layers = src.map((l, i) => {
      const o = { ...l, ...(nm[l.id] || {}), i };
      o.parts = (l.parts || []).map((p) => { const name = PP.resolve(p.part) || "pcb", A = PP.ART[name]; return { ...p, part: name, A, d: p.d != null ? p.d : A.d }; });
      o.d = Math.max(0.6, ...o.parts.map((p) => p.d));
      o.R = Math.max(4, ...o.parts.map((p) => { const w = p.w || (p.r ? p.r * 2 : A0(p).w), h = p.h || (p.r ? p.r * 2 : p.w || A0(p).h); return Math.hypot(p.x || 0, p.y || 0) + (Math.max(w, h) / 2) * (A0(p).ext || 1); }));
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of o.parts) { const s = partSize(p); x0 = Math.min(x0, (p.x || 0) - s.R); x1 = Math.max(x1, (p.x || 0) + s.R); y0 = Math.min(y0, (p.y || 0) - s.R); y1 = Math.max(y1, (p.y || 0) + s.R); }
      o.cu = (x0 + x1) / 2; o.cv = (y0 + y1) / 2; o.Rc = Math.max(x1 - x0, y1 - y0) / 2;
      return o;
    });
    let acc = 0; for (const l of layers) { l.base = acc; acc += l.d; }
    const R = Math.max(...layers.map((l) => l.R), 10);
    return { name: (isObj && spec.name) || (base && base.name) || "", tag: (isObj && spec.tag) || (base && base.tag) || "", layers, R, height: acc };
  }
  const A0 = (p) => p.A || PP.ART[p.part] || { w: 10, h: 10 };
  const partSize = (p) => { const A = A0(p); const w = p.w || (p.r ? p.r * 2 : A.w), h = p.h || (p.r ? p.r * 2 : p.w || A.h); return { w, h, R: (Math.max(w, h) / 2) * (A.ext || 1) }; };
  // silhouette sprites per layer: soft (floor) + tight (contact) — baked once
  function bakeLayer(l) {
    const kref = 180 / l.R, size = l.R * 2 * kref;
    const fn = (g) => { g.scale(kref, kref); for (const p of l.parts) { g.save(); g.translate(p.x || 0, p.y || 0); g.rotate(p.rot || 0); p.A.draw.call(p.A, g, { flat: true, sil: true, side: false, la: 0, u: 1 / kref, pal: {} }, p); g.restore(); } };
    l.soft = L.softSprite(fn, size, size, 22); l.tight = L.softSprite(fn, size, size, 7); l.kref = kref;
  }

  function build(tl, SCENE) {
    const root = document.getElementById("root"), stage = document.getElementById("stage");
    const CAPS = window.CAPTIONS || [], TT = window.TTS_TIMING;
    const TOTAL = (TT && TT.duration) || +root.dataset.duration || 30;
    const pal = L.PALETTES[SCENE.palette || "studio"] || L.PALETTES.studio;
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H; cv.id = "td-canvas"; stage.appendChild(cv);
    const ctx = cv.getContext("2d");
    const bg = L.bakeBackground(pal, W, H, SCENE.seed || 5), BLOB = L.blob();
    const capBy = new Map(CAPS.map((c) => [c.key, c]));
    const timeOf = (v, dflt = 0) => { if (v == null) return dflt; if (typeof v === "number") return v; const m = String(v).match(/^([A-Za-z0-9_]+)([+-]\d*\.?\d+)?$/); if (!m || !capBy.has(m[1])) return dflt; return capBy.get(m[1]).start + (m[2] ? parseFloat(m[2]) : 0); };
    const PROD = productOf(SCENE.product || "watch", SCENE.names); PROD.layers.forEach(bakeLayer);
    const byId = new Map(PROD.layers.map((l) => [l.id, l]));
    const G = PROD.R * (SCENE.spread || 0.36);           // explode gap per layer (units)
    const PITCH = (SCENE.pitch || 30) * DEG, YAW = (SCENE.yaw != null ? SCENE.yaw : -18) * DEG;

    // ---------- shots ----------
    const SH = SCENE.shots.map((s, i) => ({ ...s, i, type: s.type || "hero" }));
    SH.forEach((s, i) => { const c0 = capBy.get((s.captions || [])[0]); s.t0 = i === 0 ? 0 : c0 ? c0.start - 0.3 : SH[i - 1].t0 + 3; });
    SH.forEach((s, i) => { s.t1 = i < SH.length - 1 ? SH[i + 1].t0 : TOTAL; s.tc = (capBy.get((s.captions || [])[0]) || { start: s.t0 + 0.3 }).start; s.stack = STACK.includes(s.type); s.lab = labelsOf(s); });
    function labelsOf(s) {
      if (!s.labels) return [];
      const list = s.labels === "all" ? PROD.layers.slice().reverse().map((l) => ({ layer: l.id })) : s.labels;
      return list.map((lb, j) => ({ ...lb, n: lb.n != null ? lb.n : j + 1, t: timeOf(lb.at, s.tc + 0.5 + j * 0.55), until: lb.until != null ? timeOf(lb.until) : null }));
    }
    // explode events (explode → 1, assemble → 0, any stack shot may carry explode: { to })
    const EV = [];
    SH.forEach((s) => { const ex = s.explode || (s.type === "explode" ? {} : s.type === "assemble" ? {} : null); if (!ex) return; const to = ex.to != null ? ex.to : s.type === "assemble" ? 0 : 1;
      EV.push({ at: timeOf(ex.at, s.tc + 0.1), dur: ex.dur || 1.1, to, stagger: ex.stagger != null ? ex.stagger : 0.14, order: ex.order || (to >= 0.5 ? "top" : "bottom") }); });
    EV.sort((a, b) => a.at - b.at);
    const N = PROD.layers.length;
    function explodeOf(i, T) {
      let v = 0;
      for (const e of EV) { const j = e.order === "top" ? N - 1 - i : i, a = e.at + j * e.stagger; if (T < a) break; v = L.lerp(v, e.to, L.ke(T, a, e.dur, e.to < v ? "out" : "inout")); }
      return v;
    }
    const win = (s, T, rin = 0.7, rout = 0.6) => L.ke(T, s.t0, rin) * (1 - L.ke(T, s.t1, rout));
    // motion: per-layer run time (s), glow level
    const ACTS = []; SH.forEach((s) => (s.acts || []).forEach((a) => ACTS.push({ ...a, a: timeOf(a.at, s.tc), b: a.until != null ? timeOf(a.until) : a.dur ? timeOf(a.at, s.tc) + a.dur : s.t1 + 0.2, speed: a.speed || 1 })));
    function motionOf(l, T) {
      let run = 0, glow = 0, kind = null, arrows = false;
      for (const a of ACTS) if (a.layer === l.id) { run += (Math.min(Math.max(T, a.a), a.b) - a.a) * a.speed; const g = L.ke(T, a.a, 0.4) * (1 - L.ke(T, a.b, 0.5)); if (g > glow) { glow = g; kind = a.do || null; arrows = a.arrows; } }
      return { run, glow, kind, arrows };
    }
    // layer heights at T (explode + focus spread)
    function layout(T, foc) {
      return PROD.layers.map((l, i) => { let h = l.base + i * G * explodeOf(i, T); let a = 1;
        for (const f of foc) { const fi = byId.get(f.id); if (!fi) continue; if (l === fi) continue; a *= 1 - 0.95 * f.w; h += (i > fi.i ? 1 : -1) * f.w * G * 2.2; }
        return { l, h, a }; });
    }
    const focusAt = (T) => SH.filter((s) => s.type === "focus" && s.focus && T > s.t0 - 0.1 && T < s.t1 + 0.7).map((s) => ({ id: s.focus, w: win(s, T, 0.8, 0.7), s }));

    // ---------- camera ----------
    function project(C, u, v, h) { const c = Math.cos(C.yaw), sn = Math.sin(C.yaw), ur = u * c - v * sn, vr = u * sn + v * c; return [C.ax + C.s * ur, C.ay + C.s * (vr * C.tilt - (h - C.h0) * C.hf)]; }
    function camMove(s) { const c = s.camera || DEF_CAM[s.type] || "hold"; return typeof c === "string" ? { move: c } : { move: c.move || "hold", ...c }; }
    function stackCam(s, T, vp, LY) {
      const cm = camMove(s), p = L.ke(T, s.t0, Math.max(0.5, s.t1 - s.t0), "soft");
      const pitch = (cm.pitch != null ? cm.pitch : s.type === "focus" ? 52 : s.type === "hero" || s.type === "verdict" ? 38 : PITCH / DEG) * DEG;
      let yaw = YAW + (cm.yaw || 0) * DEG; const tilt = Math.sin(pitch), hf = Math.cos(pitch);
      let hmin = 1e9, hmax = -1e9; for (const q of LY) if (q.a > 0.3) { hmin = Math.min(hmin, q.h); hmax = Math.max(hmax, q.h + q.l.d); }
      if (hmin > hmax) { hmin = 0; hmax = PROD.height; }
      const lab = s.lab.length > 0, side = s.side === "left" ? -1 : 1;
      let box = vp; if (s.type === "verdict") box = { ...vp, h: vp.h * 0.56 }; else if (s.type === "hero") box = { ...vp, h: vp.h * 0.8 };
      const availW = box.w - (lab ? 270 : 40), R = PROD.R;
      const big = s.type !== "hero" && s.type !== "verdict", fit = Math.min((availW * (big ? 0.97 : 0.94)) / (2 * R), (box.h * (big ? 0.95 : 0.88)) / (2 * R * tilt + (hmax - hmin) * hf + 2));   // explode/focus/motion a little larger; hero/verdict keep room for the title
      let z = 1, r = 0.5, amt = cm.amount;
      if (cm.move === "push") z = 1 + (amt || 0.14) * p; else if (cm.move === "pull") z = 1 + (amt || 0.16) * (1 - p);
      else if (cm.move === "orbit") yaw += (amt || 28) * DEG * (p - 0.5);
      else if (cm.move === "rise") { z = 1 + (amt || 0.7); r = 0.12 + 0.76 * p; }
      else if (cm.move === "dive") { const on = byId.get(cm.on); const q = on && LY.find((x) => x.l === on); r = q ? L.clamp((q.h - hmin) / Math.max(1, hmax - hmin)) : 0.5; r = L.lerp(0.5, r, p); z = 1 + (amt || 1.1) * p; }
      const ax = box.x + (lab ? (side > 0 ? (availW + 20) / 2 : box.w - (availW + 20) / 2) : box.w / 2), ay = box.y + box.h / 2;
      const C = { s: fit * z, ax, ay, h0: hmin + r * (hmax - hmin), yaw, tilt, hf, pitch };
      // focus: bring the focused layer to the upper centre, large
      for (const f of focusAt(T)) { const fl = byId.get(f.id), q = fl && LY.find((x) => x.l === fl); if (!q || f.s !== s) continue;
        const sf = Math.min((vp.w * 0.7) / (2 * fl.Rc), (vp.h * 0.46) / (2 * fl.Rc * tilt + fl.d * hf)) * (cm.move === "push" ? 1 + 0.08 * p : 1);
        const w = f.w; C.s = Math.exp(L.lerp(Math.log(C.s), Math.log(sf), w)); C.h0 = L.lerp(C.h0, q.h + fl.d / 2, w); const cy = Math.cos(C.yaw), sy = Math.sin(C.yaw), dx = C.s * (fl.cu * cy - fl.cv * sy), dy = C.s * C.tilt * (fl.cu * sy + fl.cv * cy);
        C.ax = L.lerp(C.ax, vp.x + vp.w / 2 - dx, w); C.ay = L.lerp(C.ay, vp.y + vp.h * 0.34 - dy, w); }
      return C;
    }
    const blendCam = (a, b, f) => ({ s: Math.exp(L.lerp(Math.log(a.s), Math.log(b.s), f)), ax: L.lerp(a.ax, b.ax, f), ay: L.lerp(a.ay, b.ay, f), h0: L.lerp(a.h0, b.h0, f), yaw: L.lerp(a.yaw, b.yaw, f), pitch: L.lerp(a.pitch, b.pitch, f), tilt: Math.sin(L.lerp(a.pitch, b.pitch, f)), hf: Math.cos(L.lerp(a.pitch, b.pitch, f)) });
    function camAt(s, T, LY) {
      let C = stackCam(s, T, VIEW, LY);
      const prev = SH[s.i - 1]; if (prev && prev.stack && T < s.t0 + 0.9) C = blendCam(stackCam(prev, T, VIEW, LY), C, L.ke(T, s.t0, 0.9));
      return C;
    }

    // ---------- drawing the stack ----------
    function drawPart(g, C, p, h, sideDy, o) {
      const [X, Y] = project(C, 0, 0, h);
      g.setTransform(C.s, 0, 0, C.s * C.tilt, X, Y + sideDy); g.rotate(C.yaw); g.translate(p.x || 0, p.y || 0); g.rotate(p.rot || 0);
      try { p.A.draw.call(p.A, g, o, p); } catch (e) { throw new Error(`part "${p.part}" (${o.side ? "side" : "top"} pass): ${e.message}`); }
    }
    function partMotion(p, m, T) {
      const kind = m.kind || p.A.motion, run = m.run, o = {};
      if (p.spin != null || kind === "spin") o.spin = (p.spin != null ? p.spin : 2) * run;
      if (kind === "swing" || p.part === "balance") o.swing = run * TAU * (p.rate || 2.5);
      if (kind === "tick" || p.part === "escape") o.tick = Math.floor(run * (p.rate || 5)) + L.ke((run * (p.rate || 5)) % 1, 0, 0.35);
      if (kind === "press" || p.A.motion === "press") o.press = m.glow * (0.5 - 0.5 * Math.cos(run * TAU * (p.rate || 1.2)));
      if (kind === "squeeze" || p.A.motion === "squeeze") o.squeeze = m.glow * (0.5 - 0.5 * Math.cos(run * TAU * (p.rate || 1)));
      if (kind === "glow" || p.A.motion === "glow") o.glow = m.glow;
      if (p.part === "mainspring") o.wind = m.glow;
      return o;
    }
    function drawShadowSprite(g, C, l, h, spr, alpha, grow, du, dv) {
      if (alpha <= 0.004) return; const [X, Y] = project(C, du, dv, h);
      g.setTransform(C.s, 0, 0, C.s * C.tilt, X, Y); g.rotate(C.yaw); const k = grow / l.kref;
      g.globalAlpha = alpha; g.drawImage(spr.c, (-spr.w / 2) * k, (-spr.h / 2) * k, spr.w * k, spr.h * k);
    }
    function drawStack(g, C, LY, T, alpha, prod) {
      const lys = LY.slice().sort((a, b) => a.h - b.h), floor = Math.min(...lys.map((q) => q.h)) - 0.5, R = prod.R;
      const sx = Math.cos(LIGHT + Math.PI), sy = Math.sin(LIGHT + Math.PI); // shadows fall away from the key
      // contact blob + floor shadows (shape-true, softer and wider the higher the layer floats)
      { const [X, Y] = project(C, R * 0.06, R * 0.04, floor); g.setTransform(C.s, 0, 0, C.s * C.tilt, X, Y); g.globalAlpha = alpha * pal.shadowA * 0.55; g.drawImage(BLOB, -R * 1.25, -R * 1.25, R * 2.5, R * 2.5); }
      for (const q of lys) { const up = (q.h - floor) / R; drawShadowSprite(g, C, q.l, floor, q.l.soft, alpha * q.a * pal.shadowA * 0.75 / (1 + up * 1.4), 1 + up * 0.18, sx * up * R * 0.12, sy * up * R * 0.12); }
      lys.forEach((q, k) => {
        const l = q.l, a = alpha * q.a; if (a <= 0.01) return;
        // contact shadow of the next layer up onto this one (ambient occlusion when close, gone when far)
        const up = lys[k + 1]; if (up) { const gap = up.h - (q.h + l.d); const ao = Math.exp(-Math.max(0, gap) / (R * 0.18)); drawShadowSprite(g, C, up.l, q.h + l.d, up.l.tight, a * up.a * ao * pal.shadowA * 0.9, 1.02, sx * gap * 0.15, sy * gap * 0.15); }
        g.globalAlpha = a;
        const m = motionOf(l, T), u = 1 / C.s;
        for (const p of l.parts) {
          const mo = partMotion(p, m, T), la = LIGHT - C.yaw - (p.rot || 0);
          const thick = p.d * C.hf * C.s, n = Math.max(1, Math.min(9, Math.round(thick / 1.6)));
          for (let j = n; j >= 1; j -= a < 0.98 ? n : 1) drawPart(g, C, p, q.h + l.d - p.d, (thick * j) / n, { ...mo, flat: true, side: true, la, u, pal, T });
          drawPart(g, C, p, q.h + l.d - p.d, 0, { ...mo, flat: false, la, u, pal, T });
          if (m.arrows && m.glow > 0.05 && mo.spin != null && p.part !== "pinion") spinArrow(g, C, p, q.h + l.d, m.glow * a, Math.sign(p.spin || 1));
        }
      });
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
    }
    function spinArrow(g, C, p, h, a, dir) {
      const r = partSize(p).R * 1.22, [X, Y] = project(C, 0, 0, h); g.save(); g.setTransform(C.s, 0, 0, C.s * C.tilt, X, Y); g.rotate(C.yaw); g.translate(p.x || 0, p.y || 0);
      g.globalAlpha = a; g.strokeStyle = pal.accent; g.fillStyle = pal.accent; g.lineWidth = 3 / C.s; const a0 = -2.4, a1 = a0 + 1.5 * dir;
      g.beginPath(); g.arc(0, 0, r, a0, a1, dir < 0); g.stroke(); const tx = Math.cos(a1) * r, ty = Math.sin(a1) * r, ang = a1 + (dir * Math.PI) / 2, s = 9 / C.s;
      g.beginPath(); g.moveTo(tx + Math.cos(ang) * s, ty + Math.sin(ang) * s); g.lineTo(tx + Math.cos(ang + 2.5) * s, ty + Math.sin(ang + 2.5) * s); g.lineTo(tx + Math.cos(ang - 2.5) * s, ty + Math.sin(ang - 2.5) * s); g.closePath(); g.fill(); g.restore();
    }

    // ---------- labels (numbered, leader lines, one column, never overlapping) ----------
    function anchorOf(C, LY, lb, side, prod) {
      const l = (prod || PROD).layers.find((x) => x.id === lb.layer); if (!l) return null; const q = LY.find((x) => x.l === l); if (!q || q.a < 0.3) return null;
      if (lb.part != null) { const p = typeof lb.part === "number" ? l.parts[lb.part] : l.parts.find((x) => x.part === PP.resolve(lb.part)); if (p) return project(C, p.x || 0, p.y || 0, q.h + l.d); }
      let best = null; for (const p of l.parts) { const P2 = project(C, p.x || 0, p.y || 0, q.h + l.d), r = partSize(p).R * C.s * 0.6; const x = P2[0] + side * r; if (!best || side * x > side * best[0]) best = [x, P2[1]]; } return best;
    }
    function drawLabels(g, s, C, LY, T, alpha, vp, prod, list) {
      const side = s.side === "left" ? -1 : 1, P0 = prod || PROD, items = [];
      for (const lb of list || s.lab) {
        const t0 = lb.t, f = L.ke(T, t0, 0.35, "out") * (lb.until ? 1 - L.ke(T, lb.until, 0.25) : 1); if (f <= 0) continue;
        const an = anchorOf(C, LY, lb, side, P0); if (!an || an[1] < vp.y + 10 || an[1] > vp.y + vp.h - 10) continue;
        const l = P0.layers.find((x) => x.id === lb.layer);
        items.push({ lb, an, f, y: an[1], text: lb.text || l.name, spec: lb.spec != null ? lb.spec : l.spec, hgt: (lb.spec != null ? lb.spec : l.spec) ? 78 : 58 });
      }
      items.sort((a, b) => a.y - b.y);
      const top = vp.y + 30, bot = vp.y + vp.h - 18;
      for (let i = 0; i < items.length; i++) { const lo = i ? items[i - 1].y + items[i - 1].hgt / 2 + items[i].hgt / 2 + 6 : top + items[i].hgt / 2; if (items[i].y < lo) items[i].y = lo; }
      for (let i = items.length - 1; i >= 0; i--) { const hi = i < items.length - 1 ? items[i + 1].y - items[i + 1].hgt / 2 - items[i].hgt / 2 - 6 : bot - items[i].hgt / 2; if (items[i].y > hi) items[i].y = hi; }
      const colX = side > 0 ? COL.x : vp.x + 20, textX = side > 0 ? colX + 4 : colX + COL.w - 4;
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
      for (const it of items) {
        const a = alpha * it.f, [ax, ay] = it.an, ly = it.y - (it.spec ? 10 : 0), ex = side > 0 ? colX - 14 : colX + COL.w + 14;
        const lead = L.ke(it.f, 0, 1); g.globalAlpha = a;
        g.strokeStyle = pal.halo; g.lineWidth = 4.5; g.beginPath(); g.moveTo(ax, ay); g.lineTo(L.lerp(ax, ex, lead), L.lerp(ay, ly, lead)); g.stroke();
        g.strokeStyle = pal.line; g.lineWidth = 1.8; g.stroke();
        if (lead > 0.98) { g.beginPath(); g.moveTo(ex, ly); g.lineTo(ex + side * 8, ly); g.stroke(); }
        g.beginPath(); g.arc(ax, ay, 9, 0, TAU); g.fillStyle = pal.halo; g.fill(); g.beginPath(); g.arc(ax, ay, 5.5, 0, TAU); g.fillStyle = pal.accent; g.fill();
        const n = String(it.lb.n).padStart(2, "0"), slide = (1 - it.f) * 16 * side;
        const nw = L.text(g, n, textX + slide + (side > 0 ? 0 : 0), ly + 11, { font: "monob", size: 26, color: pal.accent, halo: pal.halo, align: side > 0 ? "left" : "right" });
        L.text(g, it.text, side > 0 ? textX + nw + 12 + slide : textX - nw - 12 + slide, ly + 12, { font: "th", size: 32, color: pal.ink, halo: pal.halo, align: side > 0 ? "left" : "right", maxW: COL.w - nw - 14 });
        if (it.spec) L.text(g, it.spec, textX + slide, ly + 42, { font: "mono", size: 18, color: pal.ink2, halo: pal.halo, align: side > 0 ? "left" : "right", maxW: COL.w });
      }
      g.restore(); g.globalAlpha = 1;
    }

    // ---------- shot renderers ----------
    function renderStackShot(s, T, alpha) {
      const LY = layout(T, focusAt(T)), C = camAt(s, T, LY);
      ctx.save(); ctx.beginPath(); ctx.rect(0, VIEW.y - 8, W, VIEW.h + 22); ctx.clip(); drawStack(ctx, C, LY, T, alpha, PROD); ctx.restore();
      const prev = SH[s.i - 1]; if (prev && prev.stack && T < s.t0 + 0.35 && prev.lab.length) drawLabels(ctx, prev, C, LY, T, alpha * (1 - L.k(T, s.t0, 0.35)), VIEW);
      if (s.lab.length) drawLabels(ctx, s, C, LY, T, alpha, VIEW);
      if (s.type === "focus") focusCard(s, C, LY, T, alpha);
      if (s.type === "hero") heroTitle(s, T, alpha);
      if (s.type === "verdict") verdictRows(s, T, alpha);
    }
    function focusCard(s, C, LY, T, alpha) {
      const fl = byId.get(s.focus); if (!fl) return; const q = LY.find((x) => x.l === fl), f = L.ke(T, s.tc + 0.2, 0.5, "out"); if (f <= 0) return;
      // dimension line across the part (only when the scene gives a sourced text)
      if (s.dim && s.dim.text) { const fd = L.ke(T, timeOf(s.dim.at, s.tc + 0.8), 0.6); if (fd > 0) {
        const r = fl.Rc * 0.98, v = fl.cv + fl.Rc * 1.12, A = project(C, fl.cu - r, v, q.h + fl.d), B = project(C, fl.cu + r, v, q.h + fl.d), Bx = L.lerp(A[0], B[0], fd), By = L.lerp(A[1], B[1], fd);
        ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = pal.accent; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(Bx, By); ctx.stroke();
        for (const P2 of [A, [Bx, By]]) { ctx.beginPath(); ctx.moveTo(P2[0], P2[1] - 12); ctx.lineTo(P2[0], P2[1] + 12); ctx.stroke(); }
        if (fd > 0.9) L.text(ctx, s.dim.text, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + 40, { font: "mono", size: 24, color: pal.accent, halo: pal.halo, align: "center" }); ctx.restore(); } }
      const x0 = 90, y0 = VIEW.y + VIEW.h * 0.68, rows = s.specs || [];
      ctx.save(); ctx.globalAlpha = alpha * f; const dx = (1 - f) * -20;
      const idx = s.n != null ? s.n : fl.i + 1;
      L.text(ctx, String(idx).padStart(2, "0"), x0 + dx, y0, { font: "monob", size: 34, color: pal.accent, halo: pal.halo });
      L.text(ctx, s.title || fl.name, x0 + 62 + dx, y0, { font: "thb", size: 46, color: pal.ink, halo: pal.halo, maxW: 780 });
      ctx.fillStyle = pal.accent; ctx.fillRect(x0 + dx, y0 + 18, 120 * f, 3);
      rows.forEach((r, i) => { const fr = L.ke(T, timeOf(r.at, s.tc + 0.6 + i * 0.45), 0.4, "out"); if (fr <= 0) return; const y = y0 + 70 + i * 62; ctx.globalAlpha = alpha * fr;
        L.text(ctx, r.k, x0, y, { font: "mono", size: 20, color: pal.ink2, halo: pal.halo, maxW: 230 });
        L.text(ctx, r.v, x0 + 250, y, { font: "th", size: 34, color: pal.ink, halo: pal.halo, maxW: 610 });
        ctx.fillStyle = pal.line; ctx.globalAlpha = alpha * fr * 0.25; ctx.fillRect(x0, y + 18, 860, 1); });
      ctx.restore();
    }
    function heroTitle(s, T, alpha) {
      const f = L.ke(T, s.t0 + 0.25, 0.6, "out") * (1 - L.ke(T, s.t1 - 0.35, 0.35)); if (f <= 0) return;
      const y = VIEW.y + VIEW.h - 64; ctx.save(); ctx.globalAlpha = alpha * f;
      L.text(ctx, s.sub || ("TEARDOWN · " + (SCENE.tag || PROD.tag)), 540, y - 92, { font: "monob", size: 22, color: pal.accent, halo: pal.halo, align: "center", maxW: 860 });
      L.text(ctx, s.title || SCENE.title || PROD.name, 540, y, { font: "thb", size: 68, color: pal.ink, halo: pal.halo, align: "center", maxW: 860 });
      ctx.restore();
    }
    function verdictRows(s, T, alpha) {
      const rows = s.rows || [], x0 = 90; let y = VIEW.y + VIEW.h * 0.62;
      ctx.save();
      rows.forEach((r, i) => { const f = L.ke(T, timeOf(r.at, s.tc + 0.3 + i * 0.5), 0.4, "out"); if (f <= 0) return; ctx.globalAlpha = alpha * f;
        L.text(ctx, r.k, x0, y + i * 66, { font: "mono", size: 20, color: pal.ink2, halo: pal.halo, maxW: 230 });
        L.text(ctx, r.v, x0 + 250, y + i * 66, { font: "th", size: 36, color: pal.ink, halo: pal.halo, maxW: 610 });
        ctx.globalAlpha = alpha * f * 0.25; ctx.fillStyle = pal.line; ctx.fillRect(x0, y + i * 66 + 20, 860, 1); });
      if (s.verdict) { const f = L.ke(T, timeOf(s.verdictAt, s.tc + 0.4 + rows.length * 0.5), 0.5, "out"); if (f > 0) { const vy = y + rows.length * 66 + 70; ctx.globalAlpha = alpha * f;
        ctx.fillStyle = pal.accent; ctx.fillRect(x0, vy - 44, 8, 56); L.text(ctx, s.verdict, x0 + 28 + (1 - f) * 20, vy, { font: "thb", size: 54, color: pal.accent, halo: pal.halo, maxW: 830 }); } }
      ctx.restore();
    }
    // knolling grid: every part laid flat, counted
    const GRID_PARTS = []; PROD.layers.forEach((l) => l.parts.forEach((p) => GRID_PARTS.push({ p, l })));
    const COUNT = GRID_PARTS.reduce((s, q) => s + (q.p.count || 1), 0);
    function renderGrid(s, T, alpha) {
      const gd = s.grid || {}, n = GRID_PARTS.length, cols = gd.cols || (n <= 9 ? 3 : n <= 16 ? 4 : 5), rows = Math.ceil(n / cols);
      const top = VIEW.y + 120, cw = (VIEW.w - 40) / cols, ch = Math.min(cw, (VIEW.h - 150) / rows), cell = Math.min(cw, ch);
      const t0 = timeOf(gd.at, s.tc), dur = gd.dur || Math.min(2.4, (s.t1 - t0) * 0.6);
      ctx.save();
      const cnt = Math.round(COUNT * L.ke(T, t0, dur, "linear"));
      ctx.globalAlpha = alpha; const title = (gd.title || "{n}").replace("{n}", String(cnt));
      L.text(ctx, title, 70, VIEW.y + 64, { font: "thb", size: 56, color: pal.ink, halo: pal.halo, maxW: 860 });
      ctx.fillStyle = pal.accent; ctx.fillRect(70, VIEW.y + 84, 110, 3);
      GRID_PARTS.forEach(({ p, l }, i) => {
        const f = L.ke(T, t0 + (i / Math.max(1, n)) * dur, 0.35, "out"); if (f <= 0) return;
        const cx = VIEW.x + 20 + (i % cols + 0.5) * cw, cy = top + (Math.floor(i / cols) + 0.5) * ch, ps = partSize(p), k = (cell * 0.72) / (ps.R * 2) * (0.85 + 0.15 * f);
        ctx.globalAlpha = alpha * f * pal.shadowA * 0.6; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(BLOB, cx - cell * 0.36 + 6, cy - cell * 0.3 + 10, cell * 0.72, cell * 0.66);
        ctx.globalAlpha = alpha * f; ctx.setTransform(k, 0, 0, k, cx, cy); ctx.rotate(p.rot || 0);
        const o = { flat: false, la: LIGHT - (p.rot || 0), u: 1 / k, pal, T };
        p.A.draw.call(p.A, ctx, o, { ...p, x: 0, y: 0 });
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        L.text(ctx, String(i + 1).padStart(2, "0") + ((p.count || 1) > 1 ? " ×" + p.count : ""), cx - cell * 0.44, cy - ch * 0.36, { font: "mono", size: 18, color: pal.accent, halo: pal.halo });
      });
      ctx.restore(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
    }
    // compare: two products (or two presets) taken apart, one above the other
    const CMP = new Map();
    function cmpProd(side) { const key = JSON.stringify(side.product || "watch") + JSON.stringify(side.names || {}); if (!CMP.has(key)) { const pr = productOf(side.product || "watch", side.names); pr.layers.forEach(bakeLayer); CMP.set(key, pr); } return CMP.get(key); }
    function renderCompare(s, T, alpha) {
      const cp = s.compare || {}, halves = [cp.a || {}, cp.b || {}];
      halves.forEach((hv, hi) => {
        const pr = cmpProd(hv), vp = { x: 40, y: VIEW.y + hi * 485, w: 1000, h: 465 }, e = L.ke(T, s.tc + 0.2 + hi * 0.35, 1.2);
        const Gp = pr.R * (hv.spread || SCENE.spread || 0.42) * 0.85, LY = pr.layers.map((l, i) => ({ l, h: l.base + i * Gp * e * (hv.explode != null ? hv.explode : 1), a: 1 }));
        const pitch = 28 * DEG, tilt = Math.sin(pitch), hf = Math.cos(pitch), hmax = Math.max(...LY.map((q) => q.h + q.l.d));
        const lab = (hv.labels || []).map((lb, j) => ({ ...lb, n: lb.n != null ? lb.n : j + 1, t: timeOf(lb.at, s.tc + 0.9 + hi * 0.35 + j * 0.45) }));
        const availW = vp.w - (lab.length ? 300 : 120), fit = Math.min((availW * 0.92) / (2 * pr.R), ((vp.h - 70) * 0.9) / (2 * pr.R * tilt + hmax * hf));
        const C = { s: fit, ax: lab.length ? vp.x + (availW + 20) / 2 : vp.x + vp.w / 2, ay: vp.y + 40 + (vp.h - 40) / 2, h0: hmax / 2, yaw: YAW + (L.ke(T, s.t0, s.t1 - s.t0, "soft") - 0.5) * 18 * DEG, tilt, hf, pitch };
        ctx.save(); ctx.beginPath(); ctx.rect(0, vp.y, W, vp.h); ctx.clip(); drawStack(ctx, C, LY, T, alpha, pr); ctx.restore();
        drawLabels(ctx, { side: "right" }, C, LY, T, alpha, { ...vp, y: vp.y + 50, h: vp.h - 50 }, pr, lab);
        ctx.save(); ctx.globalAlpha = alpha * L.ke(T, s.t0 + 0.1 + hi * 0.2, 0.4);
        L.text(ctx, hi ? "B" : "A", 70, vp.y + 40, { font: "monob", size: 30, color: pal.accent, halo: pal.halo });
        L.text(ctx, hv.title || pr.name, 110, vp.y + 40, { font: "thb", size: 38, color: pal.ink, halo: pal.halo, maxW: 820 });
        if (hi === 0) { ctx.globalAlpha = alpha * 0.3; ctx.fillStyle = pal.line; ctx.fillRect(70, VIEW.y + 474, 880, 1); }
        ctx.restore();
      });
    }

    // ---------- chrome ----------
    function header(s, T) {
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = L.ke(T, 0.1, 0.5);
      L.text(ctx, "TEARDOWN · " + (SCENE.tag || PROD.tag), 64, 292, { font: "monob", size: 36, color: pal.accent, halo: pal.halo, maxW: 620 });
      L.text(ctx, String(s.i + 1).padStart(2, "0") + "/" + String(SH.length).padStart(2, "0"), 952, 292, { font: "monob", size: 36, color: pal.ink2, halo: pal.halo, align: "right" });
      L.text(ctx, SCENE.title || PROD.name, 64, 338, { font: "thb", size: 38, color: pal.ink, halo: pal.halo, maxW: 540 });
      const model = SCENE.model != null ? SCENE.model : "โมเดลภาพประกอบ ไม่ใช่ขนาดจริง"; if (model) L.text(ctx, model, 952, 336, { font: "th", size: 26, color: pal.ink2, halo: pal.halo, align: "right", maxW: 320 });
      ctx.restore();
    }
    function subtitles(T) {
      let c = null; for (let i = 0; i < CAPS.length; i++) { const q = CAPS[i], nx = CAPS[i + 1]; const end = nx ? Math.min(nx.start, q.end + 0.6) : q.end + 1.2; if (T >= q.start - 0.05 && T < Math.max(end, q.start + 1.5)) c = q; }
      if (!c || window.__NOSUBS || window.__TD_NOSUBS) return; const txt = c.cap || c.text; ctx.save();   /* __NOSUBS: clean video / cover without subtitle (MCP render subtitles:{burn:false}) */ ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.font = L.font("th", 46); const lines = L.wrap(ctx, txt, SUB.w, 2);
      ctx.globalAlpha = L.ke(T, c.start - 0.05, 0.15);
      const y0 = lines.length === 1 ? 1426 : 1398; lines.forEach((ln, i) => L.text(ctx, ln, SUB.cx, y0 + i * 62, { font: "th", size: 46, color: pal.ink, halo: pal.halo, align: "center", maxW: SUB.w }));
      ctx.restore();
    }

    function renderShot(s, T, alpha) { if (s.type === "grid") renderGrid(s, T, alpha); else if (s.type === "compare") renderCompare(s, T, alpha); else renderStackShot(s, T, alpha); }
    function draw(T) {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.drawImage(bg, 0, 0);
      const s = SH.find((q) => T >= q.t0 && T < q.t1) || SH[SH.length - 1], prev = SH[s.i - 1];
      const mode = (x) => (x.stack ? "stack" : x.type);
      if (prev && mode(prev) !== mode(s) && T < s.t0 + 0.45) { const f = L.ke(T, s.t0, 0.45); renderShot(prev, T, 1 - f); renderShot(s, T, f); }
      else renderShot(s, T, 1);
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
      header(s, T); subtitles(T);
    }
    const clock = { _t: 0, _q: false, get t() { return this._t; }, set t(v) { this._t = v; if (!this._q) { this._q = true; queueMicrotask(() => { this._q = false; draw(this._t); }); } } };
    tl.fromTo(clock, { t: 0 }, { t: TOTAL, duration: TOTAL, ease: "none", immediateRender: false }, 0);
    const fonts = document.fonts && document.fonts.load ? [L.font("th", 40), L.font("thb", 40), L.font("mono", 40), L.font("monob", 40)].map((f) => document.fonts.load(f, "ทดสอบ TEARDOWN 0123")) : [];
    const ready = Promise.all(fonts).then(() => draw(clock._t)).catch(() => draw(clock._t));
    draw(0);
    window.TD_DEBUG = { SH, draw, TOTAL, PROD, COUNT };
    return { ready, SH, TOTAL };
  }

  // boot: validate (red error card on bad data — MCP preview_frame looks for it), then build
  function boot(tl, SCENE) {
    try {
      if (window.TDV) { const issues = window.TDV.validate(SCENE, window.CAPTIONS || []); const errs = issues.filter((i) => i.level === "error"); if (errs.length) throw new Error(errs.map((e) => `${e.path}: ${e.msg} → ${e.fix}`).join("\n")); const warns = issues.filter((i) => i.level === "warn"); if (warns.length) console.warn("[td-validate]\n" + warns.map((w) => `${w.path}: ${w.msg} → ${w.fix}`).join("\n")); }
      return build(tl, SCENE);
    } catch (e) {
      const d = document.createElement("div"); d.id = "tderr"; d.textContent = "SCENE data error\n" + ((e && e.message) || e); (document.getElementById("chrome") || document.body).appendChild(d);
      tl.to({}, { duration: +document.getElementById("root").dataset.duration || 10 }, 0); console.error(e); return { ready: Promise.resolve(), error: e };
    }
  }
  window.TD = { boot, build, productOf, VIEW };
})();
// genhaha:af4ccaa76026
