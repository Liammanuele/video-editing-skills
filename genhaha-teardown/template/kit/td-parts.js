// td-parts.js — the part library (40 generic parts, all drawn in code, no images, no logos, plain package tops) and 6 product presets
// assembled from them. Every part draws TOP-DOWN in its own units around (0,0); the kit squashes it into perspective, extrudes its
// side (o.flat = side or silhouette pass: only the outline, filled by shade()) and lights it from a fixed world direction (o.la).
//   TDP.ART[name] = { w, h, d, mat, motion, draw(g, o, p) }      p = the part data (w, h, r, n, mat, …) · o = { flat, side, sil, la, u, run, idle, T, pal }
//   TDP.list() · TDP.resolve(nameOrAlias) · TDP.ALIAS · TDP.PRESETS (watch, phone, earbuds, controller, drone, kettle)
// Motions (what a part does when a "motion" shot runs its layer): spin (rot speed × run s) · swing (balance) · tick (escape wheel steps)
//   press (button travel) · squeeze (spring) · glow (display, coil, led, element) — set on the part as spin: 1.5 etc. or from the part default.
(function () {
  const L = window.TDL, TAU = Math.PI * 2;
  const M = (p, d) => L.MAT[p.mat] || L.MAT[d] || L.MAT.steel;
  // ----- shading -----
  // fill the current path with a material lit from o.la; returns true in flat passes (side / silhouette) so the part stops there
  function shade(g, o, mat, R, extra) {
    const c = mat.c;
    if (o.sil) { g.fillStyle = "#000"; g.fill(extra || "nonzero"); return true; }
    if (o.side) { g.fillStyle = L.rgb(c[2], mat.kind === "glass" ? 1 : 0.78, mat.kind === "glass" ? 0.07 : 1); g.fill(extra || "nonzero"); return true; }
    const ax = Math.cos(o.la) * R, ay = Math.sin(o.la) * R;
    const gr = g.createLinearGradient(ax, ay, -ax, -ay);
    if (mat.kind === "metal") { gr.addColorStop(0, L.rgb(c[0])); gr.addColorStop(0.18, L.rgb(c[1], 1.08)); gr.addColorStop(0.42, L.rgb(c[0], 0.96)); gr.addColorStop(0.5, L.rgb(c[1])); gr.addColorStop(0.78, L.rgb(c[2], 1.1)); gr.addColorStop(1, L.rgb(c[2])); }
    else if (mat.kind === "glass") { gr.addColorStop(0, L.rgb(c[0], 1, 0.16)); gr.addColorStop(0.5, L.rgb(c[1], 1, 0.04)); gr.addColorStop(1, L.rgb(c[2], 1, 0.12)); }
    else if (mat.kind === "board") { gr.addColorStop(0, L.rgb(c[1], 1.15)); gr.addColorStop(1, L.rgb(c[1], 0.8)); }
    else if (mat.kind === "rubber") { gr.addColorStop(0, L.rgb(c[1], 1.2)); gr.addColorStop(1, L.rgb(c[2])); }
    else { gr.addColorStop(0, L.rgb(c[0])); gr.addColorStop(0.55, L.rgb(c[1])); gr.addColorStop(1, L.rgb(c[2])); }
    g.fillStyle = gr; g.fill(extra || "nonzero"); return false;
  }
  // dark outline + cool rim light on the side away from the key
  function edge(g, o, px = 1.4, a = 0.7) {
    if (o.flat) return; g.lineJoin = "round";
    g.lineWidth = px * o.u; g.strokeStyle = `rgba(0,0,0,${a})`; g.stroke();
    g.save(); g.translate(-Math.cos(o.la) * 0.9 * o.u, -Math.sin(o.la) * 0.9 * o.u); g.lineWidth = 1.1 * o.u; g.strokeStyle = o.pal.rim; g.globalAlpha *= 0.55; g.stroke(); g.restore();
  }
  // a specular streak (glass, screens, polished metal)
  function streak(g, o, R, a = 0.35) { if (o.flat) return; g.save(); g.clip(); g.rotate(o.la + 0.6); const gr = g.createLinearGradient(-R, 0, R, 0); gr.addColorStop(0.3, "rgba(255,255,255,0)"); gr.addColorStop(0.42, `rgba(255,255,255,${a})`); gr.addColorStop(0.5, "rgba(255,255,255,0)"); gr.addColorStop(0.62, `rgba(255,255,255,${a * 0.5})`); gr.addColorStop(0.7, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(-R * 1.5, -R * 1.5, R * 3, R * 3); g.restore(); }
  // brushed radial sheen on round metal (conic gradient)
  function sheen(g, o, R, a = 0.22) { if (o.flat || !g.createConicGradient) return; g.save(); g.clip(); const cg = g.createConicGradient(o.la, 0, 0); [[0, a], [0.12, 0], [0.25, a * 0.6], [0.38, 0], [0.5, a], [0.62, 0], [0.75, a * 0.6], [0.88, 0], [1, a]].forEach(([s, v]) => cg.addColorStop(s, `rgba(255,255,255,${v})`)); g.fillStyle = cg; g.fillRect(-R, -R, 2 * R, 2 * R); g.restore(); }
  // ----- paths -----
  const P = {
    rr(g, w, h, r) { r = Math.min(r, w / 2, h / 2); const x = -w / 2, y = -h / 2; g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); },
    circ(g, r, x = 0, y = 0) { g.beginPath(); g.arc(x, y, Math.max(0.1, r), 0, TAU); },
    ring(g, r, ri) { g.beginPath(); g.arc(0, 0, r, 0, TAU); g.moveTo(ri, 0); g.arc(0, 0, ri, 0, TAU, true); },
    rrRing(g, w, h, r, t) { P.rr(g, w, h, r); const ww = w - 2 * t, hh = h - 2 * t, rr = Math.max(1, r - t), x = -ww / 2, y = -hh / 2; g.moveTo(x + rr, y); g.arcTo(x, y, x, y + hh, rr); g.arcTo(x, y + hh, x + ww, y + hh, rr); g.arcTo(x + ww, y + hh, x + ww, y, rr); g.arcTo(x + ww, y, x, y, rr); g.closePath(); },
    gear(g, r, n, depth) { const ro = r, ri = r - depth; g.beginPath(); for (let i = 0; i < n; i++) { const a = (i / n) * TAU, s = TAU / n; g.lineTo(Math.cos(a - s * 0.3) * ri, Math.sin(a - s * 0.3) * ri); g.lineTo(Math.cos(a - s * 0.14) * ro, Math.sin(a - s * 0.14) * ro); g.lineTo(Math.cos(a + s * 0.14) * ro, Math.sin(a + s * 0.14) * ro); g.lineTo(Math.cos(a + s * 0.3) * ri, Math.sin(a + s * 0.3) * ri); } g.closePath(); },
  };
  const dot = (g, x, y, r, col) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = col; g.fill(); };
  const jewel = (g, o, x, y, r) => { dot(g, x, y, r * 1.5, "rgba(210,215,222,0.9)"); dot(g, x, y, r, L.rgb(L.MAT.ruby.c[1])); dot(g, x - r * 0.3, y - r * 0.3, r * 0.35, "rgba(255,220,220,0.85)"); };
  const screwHead = (g, o, x, y, r, rot = 0.6) => { if (o.flat) return; P.circ(g, r, x, y); const gr = g.createRadialGradient(x - r * 0.4, y - r * 0.4, 0, x, y, r); gr.addColorStop(0, "#f2f4f7"); gr.addColorStop(1, "#6a717c"); g.fillStyle = gr; g.fill(); g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = "rgba(20,22,26,0.85)"; g.fillRect(-r * 0.75, -r * 0.14, r * 1.5, r * 0.28); g.fillRect(-r * 0.14, -r * 0.75, r * 0.28, r * 1.5); g.restore(); };
  const sz = (p, a) => ({ w: p.w || p.r * 2 || a.w, h: p.h || p.r * 2 || p.w || a.h, r: p.r || (p.w || a.w) / 2 });

  const ART = {
    // ---------- fasteners / mechanics ----------
    screw: { w: 6, h: 6, d: 2, mat: "steel", draw(g, o, p) { const r = sz(p, this).r; P.circ(g, r); if (shade(g, o, M(p, "steel"), r)) return; edge(g, o); screwHead(g, o, 0, 0, r * 0.92, p.rot0 || 0.5); } },
    gear: { w: 40, h: 40, d: 2, mat: "brass", motion: "spin", draw(g, o, p) {
      const r = sz(p, this).r, n = p.n || Math.max(12, Math.round(r * 1.1)), dep = Math.max(1.2, r * 0.09);
      g.rotate((p.ang || 0) + (o.spin || 0)); P.gear(g, r, n, dep); if (shade(g, o, M(p, "brass"), r)) return; sheen(g, o, r); edge(g, o, 1.2);
      const sp = p.spokes ?? 4; if (sp && r > 12) { g.save(); for (let i = 0; i < sp; i++) { g.rotate(TAU / sp); g.beginPath(); g.moveTo(r * 0.22, -r * 0.13); g.arc(0, 0, r * 0.72, -TAU / sp / 2 + 0.22, TAU / sp / 2 - 0.22); g.lineTo(r * 0.22, r * 0.13); } g.restore(); g.fillStyle = "rgba(0,0,0,0.55)"; g.fill(); }
      dot(g, 0, 0, Math.max(1.4, r * 0.12), L.rgb(L.MAT.steel.c[1])); jewel(g, o, 0, 0, Math.max(0.8, r * 0.05)); } },
    pinion: { w: 12, h: 12, d: 3, mat: "steel", motion: "spin", draw(g, o, p) { const r = sz(p, this).r; g.rotate((p.ang || 0) + (o.spin || 0)); P.gear(g, r, p.n || 8, r * 0.25); if (shade(g, o, M(p, "steel"), r)) return; edge(g, o); dot(g, 0, 0, r * 0.3, "#555"); } },
    escape: { w: 22, h: 22, d: 1.5, mat: "steel", motion: "tick", draw(g, o, p) {
      const r = sz(p, this).r, n = 15; g.rotate((p.ang || 0) + (o.tick || 0) * (TAU / n));
      g.beginPath(); for (let i = 0; i < n; i++) { const a = (i / n) * TAU, s = TAU / n; g.lineTo(Math.cos(a) * r * 0.66, Math.sin(a) * r * 0.66); g.lineTo(Math.cos(a + s * 0.28) * r, Math.sin(a + s * 0.28) * r); g.lineTo(Math.cos(a + s * 0.42) * r * 0.66, Math.sin(a + s * 0.42) * r * 0.66); } g.closePath();
      if (shade(g, o, M(p, "steel"), r)) return; sheen(g, o, r); edge(g, o, 1); P.circ(g, r * 0.4); g.fillStyle = "rgba(0,0,0,0.4)"; g.fill(); dot(g, 0, 0, r * 0.1, "#ccc"); } },
    balance: { w: 30, h: 30, d: 1.5, mat: "gold", motion: "swing", draw(g, o, p) {
      const r = sz(p, this).r; g.rotate((p.ang || 0) + Math.sin((o.swing || 0)) * 2.2);
      P.ring(g, r, r * 0.84); if (shade(g, o, M(p, "gold"), r, "evenodd")) return; edge(g, o, 1);
      g.lineWidth = r * 0.08; g.strokeStyle = L.rgb(M(p, "gold").c[1]); g.beginPath(); for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; g.moveTo(0, 0); g.lineTo(Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86); } g.stroke();
      for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; dot(g, Math.cos(a) * r * 0.97, Math.sin(a) * r * 0.97, r * 0.06, "#e8d39a"); }
      g.beginPath(); for (let a = 0; a < TAU * 4; a += 0.2) { const rr = r * 0.12 + (a / (TAU * 4)) * r * 0.55; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.lineWidth = 0.7 * o.u; g.strokeStyle = "rgba(40,60,110,0.9)"; g.stroke(); dot(g, 0, 0, r * 0.08, "#ddd"); } },
    mainspring: { w: 30, h: 30, d: 3, mat: "brass", motion: "spin", draw(g, o, p) {
      const r = sz(p, this).r; g.rotate((p.ang || 0) + (o.spin || 0)); P.gear(g, r, p.n || 64, r * 0.05); if (shade(g, o, M(p, "brass"), r)) return; sheen(g, o, r); edge(g, o, 1);
      P.circ(g, r * 0.86); g.fillStyle = "rgba(20,22,26,0.82)"; g.fill();
      const turns = 7 + (o.wind || 0) * 3; g.beginPath(); for (let a = 0; a < TAU * turns; a += 0.12) { const rr = r * 0.14 + (a / (TAU * turns)) * r * 0.68; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.lineWidth = r * 0.035; g.strokeStyle = "rgba(200,206,215,0.9)"; g.stroke();
      P.circ(g, r * 0.14); g.fillStyle = L.rgb(L.MAT.steel.c[1]); g.fill(); } },
    spring: { w: 40, h: 10, d: 4, mat: "steel", motion: "squeeze", draw(g, o, p) {
      const w = (p.w || this.w) * (1 - 0.35 * (o.squeeze || 0)), h = p.h || this.h, n = p.n || 8; g.beginPath(); g.rect(-w / 2, -h / 2, w, h);
      if (o.flat) { if (o.sil) { g.fillStyle = "#000"; g.fill(); } return; }
      for (let i = 0; i < n; i++) { const x = -w / 2 + (i + 0.5) * (w / n); g.beginPath(); g.ellipse(x, 0, w / n * 0.62, h / 2, 0, 0, TAU); g.lineWidth = Math.max(0.6, h * 0.14); g.strokeStyle = L.rgb(M(p, "steel").c[1]); g.stroke(); g.lineWidth = Math.max(0.3, h * 0.05); g.strokeStyle = L.rgb(M(p, "steel").c[0]); g.stroke(); } } },
    bridge: { w: 50, h: 22, d: 2, mat: "plate", draw(g, o, p) {
      const w = p.w || this.w, h = p.h || this.h; g.beginPath(); g.moveTo(-w / 2, -h * 0.15); g.quadraticCurveTo(-w / 2, -h / 2, -w * 0.3, -h / 2); g.lineTo(w * 0.35, -h / 2); g.quadraticCurveTo(w / 2, -h * 0.4, w / 2, 0); g.quadraticCurveTo(w / 2, h / 2, w * 0.25, h / 2); g.lineTo(-w * 0.25, h * 0.32); g.quadraticCurveTo(-w / 2, h * 0.3, -w / 2, -h * 0.15); g.closePath();
      if (shade(g, o, M(p, "plate"), w / 2)) return; streak(g, o, w * 0.6, 0.12); edge(g, o, 1.2);
      g.save(); g.clip(); g.globalAlpha *= 0.08; g.strokeStyle = "#fff"; g.lineWidth = 0.8 * o.u; for (let i = 1; i < 16; i++) { g.beginPath(); g.arc(-w * 0.8, 0, w * 0.2 + i * w * 0.07, -1, 1); g.stroke(); } g.restore();
      (p.jewels || [[-0.25, 0], [0.25, -0.1]]).forEach(([x, y]) => jewel(g, o, x * w, y * h, Math.max(0.8, h * 0.06))); screwHead(g, o, -w * 0.38, -h * 0.22, h * 0.1); screwHead(g, o, w * 0.38, h * 0.05, h * 0.1, 1.2); } },
    plate: { w: 70, h: 70, d: 3, mat: "plate", draw(g, o, p) {
      const r = sz(p, this).r; P.circ(g, r); if (shade(g, o, M(p, "plate"), r)) return; edge(g, o);
      g.save(); g.clip(); g.globalAlpha *= 0.07; for (let i = 0; i < 40; i++) { P.circ(g, (i % 2 ? 0.5 : 0.45) * r * (0.2 + (i % 7) * 0.12), (L.rnd(i, 3) - 0.5) * r * 1.6, (L.rnd(i, 4) - 0.5) * r * 1.6); g.fillStyle = "#fff"; g.fill(); } g.restore();
      for (let i = 0; i < 5; i++) { const a = i * 1.3 + 0.4, rr = r * (0.3 + 0.12 * (i % 3)); P.circ(g, r * 0.07, Math.cos(a) * rr, Math.sin(a) * rr); g.fillStyle = "rgba(0,0,0,0.5)"; g.fill(); }
      jewel(g, o, 0, 0, r * 0.03); } },
    rotor: { w: 70, h: 70, d: 2, mat: "steel", motion: "spin", draw(g, o, p) { const r = sz(p, this).r; g.rotate((p.ang || 0) + (o.spin || 0)); g.beginPath(); g.arc(0, 0, r, Math.PI, TAU); g.lineTo(r * 0.2, 0); g.arc(0, 0, r * 0.2, 0, Math.PI, true); g.closePath(); if (shade(g, o, M(p, "steel"), r)) return; sheen(g, o, r, 0.3); edge(g, o); dot(g, 0, 0, r * 0.1, "#bbb"); } },
    hands: { w: 60, h: 60, d: 1, mat: "steel", draw(g, o, p) {
      const r = sz(p, this).r, t = (o.T || 0) * (p.speed || 1); const hand = (ang, len, wid, col) => { g.save(); g.rotate(ang); g.beginPath(); g.moveTo(-wid, len * 0.12); g.lineTo(-wid * 0.6, -len); g.lineTo(0, -len - wid); g.lineTo(wid * 0.6, -len); g.lineTo(wid, len * 0.12); g.closePath(); if (!shade(g, o, M({ mat: col }, "steel"), len)) edge(g, o, 0.8, 0.5); g.restore(); };
      hand(0.9 + t * 0.012, r * 0.55, r * 0.06, p.mat || "steel"); hand(-1.2 + t * 0.15, r * 0.82, r * 0.045, p.mat || "steel");
      if (!o.flat) { g.save(); g.rotate(t * 1.05); g.lineWidth = r * 0.015; g.strokeStyle = o.pal.accent; g.beginPath(); g.moveTo(0, r * 0.18); g.lineTo(0, -r * 0.9); g.stroke(); g.restore(); dot(g, 0, 0, r * 0.05, "#ddd"); } } },
    // ---------- watch exterior ----------
    dial: { w: 70, h: 70, d: 1, mat: "navy", draw(g, o, p) {
      const r = sz(p, this).r; P.circ(g, r); if (p.window) { g.moveTo(r * 0.3 + r * 0.22, r * 0.25); g.arc(r * 0.0, r * 0.38, r * 0.22, 0, TAU, true); }
      if (shade(g, o, M(p, "navy"), r, "evenodd")) return; sheen(g, o, r, 0.12); edge(g, o, 1);
      for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; g.save(); g.rotate(a); g.fillStyle = i % 3 ? "rgba(235,238,242,0.85)" : o.pal.accent; g.fillRect(-r * 0.02, -r * 0.92, r * 0.04, i % 3 ? r * 0.1 : r * 0.16); g.restore(); }
      for (let i = 0; i < 60; i++) { const a = (i / 60) * TAU; dot(g, Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95, r * 0.006, "rgba(235,238,242,0.6)"); } } },
    case: { w: 80, h: 80, d: 6, mat: "steel", ext: 1.25, draw(g, o, p) {
      const r = sz(p, this).r; g.beginPath(); g.arc(0, 0, r, 0, TAU); for (const sx of [-1, 1]) for (const sy of [-1, 1]) { g.moveTo(sx * r * 0.42, sy * r * 0.82); g.lineTo(sx * r * 0.52, sy * r * 1.22); g.lineTo(sx * r * 0.3, sy * r * 1.22); g.lineTo(sx * r * 0.22, sy * r * 0.9); }
      g.rect(r * 0.96, -r * 0.1, r * 0.16, r * 0.2); g.moveTo(r * 0.8, 0); g.arc(0, 0, r * 0.8, 0, TAU, true); if (shade(g, o, M(p, "steel"), r * 1.2, "evenodd")) return; edge(g, o);
      P.ring(g, r * 0.9, r * 0.8); g.fillStyle = "rgba(255,255,255,0.18)"; g.fill("evenodd"); P.ring(g, r * 0.83, r * 0.8); g.fillStyle = "rgba(0,0,0,0.45)"; g.fill("evenodd"); } },
    caseback: { w: 76, h: 76, d: 3, mat: "steel", draw(g, o, p) {
      const r = sz(p, this).r; P.circ(g, r); if (shade(g, o, M(p, "steel"), r)) return; sheen(g, o, r, 0.25); edge(g, o);
      for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; g.save(); g.rotate(a); g.fillStyle = "rgba(0,0,0,0.45)"; g.fillRect(r * 0.86, -r * 0.05, r * 0.12, r * 0.1); g.restore(); }
      if (p.window !== false) { P.circ(g, r * 0.62); g.fillStyle = "rgba(170,200,225,0.18)"; g.fill(); g.lineWidth = 1.2 * o.u; g.strokeStyle = "rgba(0,0,0,0.5)"; g.stroke(); streak(g, o, r * 0.62, 0.3); } } },
    crystal: { w: 70, h: 70, d: 2, mat: "glass", draw(g, o, p) { const r = sz(p, this).r; P.circ(g, r); if (shade(g, o, M(p, "glass"), r)) return; streak(g, o, r, 0.2); P.circ(g, r); g.lineWidth = 1.2 * o.u; g.strokeStyle = "rgba(255,255,255,0.5)"; g.stroke(); } },
    strap: { w: 40, h: 160, d: 3, mat: "leather", draw(g, o, p) {
      const w = p.w || this.w, h = p.h || this.h; g.beginPath(); for (const sy of [-1, 1]) { g.rect(-w / 2, sy > 0 ? h * 0.18 : -h / 2, w, h * 0.32); } if (shade(g, o, M(p, "leather"), h / 2)) return; edge(g, o, 1.2);
      for (let i = 0; i < 4; i++) dot(g, 0, h * 0.28 + i * h * 0.05, w * 0.06, "rgba(0,0,0,0.55)"); g.setLineDash([2 * o.u, 2 * o.u]); g.strokeStyle = "rgba(255,240,220,0.35)"; g.lineWidth = 0.8 * o.u; g.strokeRect(-w * 0.4, -h / 2 + 2, w * 0.8, h * 0.32 - 4); g.strokeRect(-w * 0.4, h * 0.18 + 2, w * 0.8, h * 0.32 - 4); g.setLineDash([]); } },
    // ---------- electronics ----------
    pcb: { w: 60, h: 40, d: 1.2, mat: "pcb", draw(g, o, p) {
      const w = p.w || this.w, h = p.h || this.h, sh = p.shape; if (sh === "round") P.circ(g, w / 2); else P.rr(g, w, h, Math.min(w, h) * 0.08);
      if (shade(g, o, M(p, "pcb"), Math.max(w, h) / 2)) return; edge(g, o, 1);
      g.save(); g.clip(); g.strokeStyle = "rgba(200,255,210,0.22)"; g.lineWidth = Math.max(0.35, Math.min(w, h) * 0.012);
      const s = p.seed || 3; for (let i = 0; i < 26; i++) { let x = (L.rnd(i, s) - 0.5) * w, y = (L.rnd(i + 40, s) - 0.5) * h; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 3; j++) { if ((i + j) % 2) x += (L.rnd(i * 3 + j, s + 1) - 0.5) * w * 0.5; else y += (L.rnd(i * 3 + j, s + 2) - 0.5) * h * 0.5; g.lineTo(x, y); } g.stroke(); dot(g, x, y, g.lineWidth * 1.4, "rgba(230,200,120,0.7)"); }
      for (let i = 0; i < 16; i++) { g.fillStyle = "rgba(220,190,110,0.85)"; g.fillRect((L.rnd(i + 90, s) - 0.5) * w * 0.9, (L.rnd(i + 70, s) - 0.5) * h * 0.9, w * 0.025, h * 0.02 + 0.4); }
      for (let i = 0; i < 10; i++) { g.fillStyle = i % 3 ? "rgba(40,30,20,0.8)" : "rgba(200,200,190,0.8)"; g.fillRect((L.rnd(i + 20, s) - 0.5) * w * 0.85, (L.rnd(i + 30, s) - 0.5) * h * 0.85, w * 0.04, h * 0.025 + 0.5); }
      g.restore(); if (sh !== "round") for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { P.circ(g, Math.min(w, h) * 0.04, sx * (w / 2 - Math.min(w, h) * 0.08), sy * (h / 2 - Math.min(w, h) * 0.08)); g.fillStyle = "rgba(225,200,120,0.95)"; g.fill(); dot(g, sx * (w / 2 - Math.min(w, h) * 0.08), sy * (h / 2 - Math.min(w, h) * 0.08), Math.min(w, h) * 0.02, "#111"); } } },
    chip: { w: 12, h: 12, d: 1, mat: "black", draw(g, o, p) {
      const w = p.w || this.w, h = p.h || w; if (!o.flat) { g.fillStyle = "rgba(210,212,218,0.9)"; const n = Math.max(3, Math.round(w / 2.4)); for (let i = 0; i < n; i++) { const x = -w / 2 + (i + 0.5) * w / n; g.fillRect(x - w * 0.03, -h / 2 - h * 0.08, w * 0.06, h * 1.16); const y = -h / 2 + (i + 0.5) * h / n; g.fillRect(-w / 2 - w * 0.08, y - h * 0.03, w * 1.16, h * 0.06); } }
      P.rr(g, w, h, w * 0.05); if (shade(g, o, M(p, "black"), w)) return; edge(g, o, 0.8); dot(g, -w * 0.32, -h * 0.32, w * 0.05, "rgba(255,255,255,0.25)"); } },
    shield: { w: 30, h: 20, d: 1.5, mat: "alu", draw(g, o, p) { const w = p.w || this.w, h = p.h || this.h; P.rr(g, w, h, 1.2); if (shade(g, o, M(p, "alu"), w)) return; edge(g, o, 0.9); g.save(); g.clip(); for (let x = -w / 2 + 3; x < w / 2; x += 4) for (let y = -h / 2 + 3; y < h / 2; y += 4) dot(g, x, y, 0.35, "rgba(0,0,0,0.25)"); g.restore(); } },
    battery: { w: 60, h: 90, d: 5, mat: "grey", draw(g, o, p) {
      const w = p.w || this.w, h = p.h || this.h; P.rr(g, w, h, Math.min(w, h) * 0.06); if (shade(g, o, M(p, "grey"), h / 2)) return; edge(g, o, 1.2);
      P.rr(g, w * 0.86, h * 0.86, Math.min(w, h) * 0.04); g.lineWidth = 0.8 * o.u; g.strokeStyle = "rgba(255,255,255,0.18)"; g.stroke();
      g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(-w * 0.3, -h * 0.12, w * 0.6, h * 0.24); g.fillStyle = "rgba(225,228,232,0.95)"; g.fillRect(-w * 0.18, -h / 2 - h * 0.05, w * 0.12, h * 0.07); g.fillRect(w * 0.06, -h / 2 - h * 0.05, w * 0.12, h * 0.07); } },
    coincell: { w: 20, h: 20, d: 3, mat: "steel", draw(g, o, p) { const r = sz(p, this).r; P.circ(g, r); if (shade(g, o, M(p, "steel"), r)) return; sheen(g, o, r, 0.3); edge(g, o); P.circ(g, r * 0.8); g.lineWidth = 0.8 * o.u; g.strokeStyle = "rgba(0,0,0,0.3)"; g.stroke(); } },
    camera: { w: 24, h: 24, d: 4, mat: "black", draw(g, o, p) {
      const w = p.w || this.w, h = p.h || w, n = p.n || 1; P.rr(g, w, h, w * 0.18); if (shade(g, o, M(p, "black"), w)) return; edge(g, o, 1);
      const pos = n === 1 ? [[0, 0]] : n === 2 ? [[0, -h * 0.22], [0, h * 0.22]] : [[-w * 0.2, -h * 0.2], [w * 0.2, -h * 0.2], [-w * 0.2, h * 0.2]]; const lr = n === 1 ? w * 0.34 : w * 0.17;
      for (const [x, y] of pos) { P.circ(g, lr, x, y); g.fillStyle = "#1b1d22"; g.fill(); g.lineWidth = lr * 0.16; g.strokeStyle = "#8a9099"; g.stroke(); const gr = g.createRadialGradient(x - lr * 0.3, y - lr * 0.3, 0, x, y, lr * 0.8); gr.addColorStop(0, "rgba(120,150,220,0.8)"); gr.addColorStop(0.5, "rgba(30,40,80,0.9)"); gr.addColorStop(1, "rgba(5,6,10,1)"); P.circ(g, lr * 0.7, x, y); g.fillStyle = gr; g.fill(); dot(g, x - lr * 0.25, y - lr * 0.28, lr * 0.12, "rgba(255,255,255,0.75)"); } } },
    lens: { w: 16, h: 16, d: 2, mat: "glass", draw(g, o, p) { const r = sz(p, this).r; P.circ(g, r); if (shade(g, o, M(p, "glass"), r)) return; for (let i = 1; i < 4; i++) { P.circ(g, r * i / 4); g.lineWidth = 0.6 * o.u; g.strokeStyle = "rgba(255,255,255,0.25)"; g.stroke(); } P.circ(g, r); streak(g, o, r, 0.5); P.circ(g, r); g.lineWidth = r * 0.12; g.strokeStyle = "rgba(60,64,72,0.9)"; g.stroke(); } },
    speaker: { w: 20, h: 14, d: 3, mat: "black", draw(g, o, p) { const w = p.w || this.w, h = p.h || this.h; if (p.round) P.circ(g, w / 2); else P.rr(g, w, h, Math.min(w, h) * 0.3); if (shade(g, o, M(p, "black"), w)) return; edge(g, o, 1); g.save(); g.clip(); for (let x = -w / 2 + 1.5; x < w / 2; x += 2.2) for (let y = -h / 2 + 1.5; y < h / 2; y += 2.2) dot(g, x, y, 0.55, "rgba(0,0,0,0.6)"); g.restore(); P.circ(g, Math.min(w, h) * 0.18); g.fillStyle = "rgba(190,195,205,0.55)"; g.fill(); } },
    mic: { w: 4, h: 3, d: 1, mat: "alu", draw(g, o, p) { const w = p.w || this.w, h = p.h || this.h; P.rr(g, w, h, 0.4); if (shade(g, o, M(p, "alu"), w)) return; edge(g, o, 0.6); dot(g, 0, 0, Math.min(w, h) * 0.22, "#111"); } },
    led: { w: 3, h: 3, d: 1, mat: "white", motion: "glow", draw(g, o, p) { const r = sz(p, this).r; P.circ(g, r); if (shade(g, o, M(p, "white"), r)) return; const on = o.glow || 0; if (on > 0) { const gr = g.createRadialGradient(0, 0, 0, 0, 0, r * 4); gr.addColorStop(0, `rgba(120,255,200,${0.9 * on})`); gr.addColorStop(1, "rgba(120,255,200,0)"); g.fillStyle = gr; g.fillRect(-r * 4, -r * 4, r * 8, r * 8); } } },
    display: { w: 68, h: 146, d: 1.5, mat: "screen", motion: "glow", draw(g, o, p) {
      const w = p.w || this.w, h = p.h || this.h; P.rr(g, w, h, Math.min(w, h) * 0.13); if (shade(g, o, M(p, "screen"), h / 2)) return;
      P.rr(g, w * 0.94, h * 0.96, Math.min(w, h) * 0.11); g.fillStyle = "rgba(8,9,12,0.95)"; g.fill();
      const on = o.glow || 0; if (on > 0) { const gr = g.createLinearGradient(0, -h / 2, 0, h / 2); gr.addColorStop(0, `rgba(70,140,255,${0.85 * on})`); gr.addColorStop(1, `rgba(150,90,240,${0.85 * on})`); g.fillStyle = gr; g.fill(); g.save(); g.clip(); g.globalAlpha *= on * 0.5; for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { P.rr(g, w * 0.16, w * 0.16, w * 0.04); g.save(); g.translate((i - 1.5) * w * 0.22, (j - 3) * w * 0.24); g.fillStyle = "rgba(255,255,255,0.8)"; g.fill(); g.restore(); } g.restore(); }
      P.rr(g, w, h, Math.min(w, h) * 0.13); streak(g, o, h * 0.6, 0.18); edge(g, o, 1); } },
    glass: { w: 70, h: 148, d: 1, mat: "glass", draw(g, o, p) { const w = p.w || this.w, h = p.h || this.h; if (p.round) P.circ(g, w / 2); else P.rr(g, w, h, p.radius != null ? p.radius : Math.min(w, h) * 0.14); if (shade(g, o, M(p, "glass"), h / 2)) return; streak(g, o, h * 0.7, 0.4); g.lineWidth = 1 * o.u; g.strokeStyle = "rgba(255,255,255,0.45)"; g.stroke(); } },
    frame: { w: 72, h: 150, d: 7, mat: "alu", draw(g, o, p) {
      const w = p.w || this.w, h = p.h || this.h, t = p.t || Math.min(w, h) * 0.06; P.rrRing(g, w, h, p.radius != null ? p.radius : Math.min(w, h) * 0.15, t); if (shade(g, o, M(p, "alu"), h / 2, "evenodd")) return; edge(g, o, 1.2);
      if (!p.noButtons) { g.fillStyle = L.rgb(M(p, "alu").c[2]); g.fillRect(w / 2 - t * 0.2, -h * 0.25, t * 0.6, h * 0.12); g.fillRect(-w / 2 - t * 0.4, -h * 0.28, t * 0.6, h * 0.07); g.fillRect(-w / 2 - t * 0.4, -h * 0.18, t * 0.6, h * 0.07); } } },
    housing: { w: 72, h: 150, d: 8, mat: "black", draw(g, o, p) {
      const w = p.w || this.w, h = p.h || this.h; if (p.round) P.circ(g, w / 2); else P.rr(g, w, h, p.radius != null ? p.radius : Math.min(w, h) * 0.16); if (shade(g, o, M(p, "black"), h / 2)) return; edge(g, o, 1.2);
      if (p.round) P.circ(g, w / 2 * 0.9); else P.rr(g, w * 0.9, h - w * 0.1, Math.max(1, (p.radius != null ? p.radius : Math.min(w, h) * 0.16) * 0.85)); g.fillStyle = "rgba(0,0,0,0.28)"; g.fill(); g.lineWidth = 1 * o.u; g.strokeStyle = "rgba(255,255,255,0.12)"; g.stroke(); } },
    button: { w: 10, h: 10, d: 2, mat: "grey", motion: "press", draw(g, o, p) { const w = p.w || this.w, h = p.h || this.h; const s = 1 - 0.12 * (o.press || 0); g.scale(s, s); if (p.round !== false && w === h) P.circ(g, w / 2); else P.rr(g, w, h, Math.min(w, h) / 2); if (shade(g, o, M(p, "grey"), w)) return; edge(g, o, 1); if (p.mark) { g.fillStyle = "rgba(255,255,255,0.7)"; g.font = `700 ${w * 0.5}px 'JetBrains Mono', monospace`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(p.mark).slice(0, 1), 0, w * 0.04); } } },
    connector: { w: 10, h: 4, d: 3, mat: "steel", draw(g, o, p) { const w = p.w || this.w, h = p.h || this.h; P.rr(g, w, h, h / 2); if (shade(g, o, M(p, "steel"), w)) return; edge(g, o, 0.8); P.rr(g, w * 0.78, h * 0.5, h * 0.25); g.fillStyle = "#15171b"; g.fill(); g.fillStyle = "rgba(230,200,120,0.8)"; g.fillRect(-w * 0.3, -h * 0.05, w * 0.6, h * 0.1); } },
    cable: { w: 40, h: 6, d: 0.6, mat: "flex", draw(g, o, p) { const w = p.w || this.w, h = p.h || this.h; g.beginPath(); g.moveTo(-w / 2, -h / 2); g.lineTo(w * 0.2, -h / 2); g.quadraticCurveTo(w * 0.32, -h / 2, w * 0.36, -h * 1.6); g.lineTo(w / 2, -h * 1.6); g.lineTo(w / 2, -h * 0.6); g.quadraticCurveTo(w * 0.38, h / 2, w * 0.2, h / 2); g.lineTo(-w / 2, h / 2); g.closePath(); if (shade(g, o, M(p, "flex"), w / 2)) return; edge(g, o, 0.8, 0.4); g.save(); g.clip(); g.strokeStyle = "rgba(255,230,160,0.4)"; g.lineWidth = 0.4 * o.u; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(-w / 2, i * h * 0.18); g.lineTo(w / 2, i * h * 0.18); g.stroke(); } g.restore(); g.fillStyle = "rgba(225,200,120,0.95)"; g.fillRect(-w / 2, -h / 2, w * 0.08, h); } },
    coil: { w: 40, h: 40, d: 1, mat: "copper", motion: "glow", draw(g, o, p) { const r = sz(p, this).r; P.ring(g, r, r * 0.35); if (shade(g, o, M(p, "copper"), r, "evenodd")) return; g.save(); P.ring(g, r, r * 0.35); g.clip("evenodd"); for (let i = 0; i < 14; i++) { P.circ(g, r * 0.37 + i * r * 0.046); g.lineWidth = 0.5 * o.u; g.strokeStyle = "rgba(60,25,8,0.55)"; g.stroke(); } g.restore(); const on = o.glow || 0; if (on > 0) { P.ring(g, r * 1.02, r * 0.33); g.fillStyle = `rgba(255,200,120,${0.35 * on})`; g.fill("evenodd"); } } },
    motor: { w: 12, h: 12, d: 8, mat: "steel", motion: "spin", draw(g, o, p) { const r = sz(p, this).r; P.circ(g, r); if (shade(g, o, M(p, "steel"), r)) return; sheen(g, o, r, 0.3); edge(g, o); g.save(); g.rotate(o.spin || 0); for (let i = 0; i < 3; i++) { g.rotate(TAU / 3); g.fillStyle = "rgba(0,0,0,0.35)"; g.fillRect(r * 0.35, -r * 0.08, r * 0.45, r * 0.16); } g.restore(); dot(g, 0, 0, r * 0.18, "#d8dce2"); dot(g, 0, 0, r * 0.08, "#444"); } },
    fan: { w: 40, h: 40, d: 6, mat: "black", motion: "spin", draw(g, o, p) {
      const r = sz(p, this).r; P.rr(g, r * 2, r * 2, r * 0.2); if (shade(g, o, M(p, "black"), r)) return; edge(g, o); P.circ(g, r * 0.92); g.fillStyle = "rgba(0,0,0,0.6)"; g.fill();
      g.save(); g.rotate(o.spin || 0); const n = p.n || 7; for (let i = 0; i < n; i++) { g.rotate(TAU / n); g.beginPath(); g.moveTo(r * 0.28, 0); g.quadraticCurveTo(r * 0.6, -r * 0.35, r * 0.88, -r * 0.12); g.quadraticCurveTo(r * 0.6, r * 0.05, r * 0.28, r * 0.12); g.closePath(); g.fillStyle = L.rgb(M(p, "black").c[0], 0.9); g.fill(); } g.restore(); P.circ(g, r * 0.3); g.fillStyle = L.rgb(M(p, "black").c[1], 1.2); g.fill(); } },
    propeller: { w: 120, h: 12, d: 2, mat: "grey", motion: "spin", draw(g, o, p) { const w = p.w || this.w; g.rotate((p.ang || 0) + (o.spin || 0)); g.beginPath(); for (const s of [1, -1]) { g.moveTo(0, 0); g.bezierCurveTo(s * w * 0.15, -w * 0.07, s * w * 0.42, -w * 0.06, s * w / 2, -w * 0.01); g.bezierCurveTo(s * w * 0.42, w * 0.04, s * w * 0.15, w * 0.05, 0, 0); } if (shade(g, o, M(p, "grey"), w / 2)) return; edge(g, o, 0.8); dot(g, 0, 0, w * 0.05, "#888"); } },
    arm: { w: 90, h: 14, d: 6, mat: "grey", draw(g, o, p) { const w = p.w || this.w, h = p.h || this.h; g.beginPath(); g.moveTo(-w / 2, -h / 2); g.lineTo(w / 2 - h, -h * 0.35); g.arc(w / 2 - h, 0, h * 0.75, -Math.PI / 2, Math.PI / 2); g.lineTo(-w / 2, h / 2); g.closePath(); if (shade(g, o, M(p, "grey"), w / 2)) return; edge(g, o); P.circ(g, h * 0.45, w / 2 - h, 0); g.fillStyle = "rgba(0,0,0,0.35)"; g.fill(); } },
    heatsink: { w: 30, h: 30, d: 5, mat: "alu", draw(g, o, p) { const w = p.w || this.w, h = p.h || this.h; P.rr(g, w, h, 1); if (shade(g, o, M(p, "alu"), w)) return; edge(g, o); const n = p.n || 8; for (let i = 0; i < n; i++) { const x = -w / 2 + (i + 0.5) * w / n; g.fillStyle = "rgba(0,0,0,0.3)"; g.fillRect(x - w / n * 0.15, -h / 2 + 1, w / n * 0.3, h - 2); } } },
    element: { w: 110, h: 110, d: 3, mat: "dark", motion: "glow", draw(g, o, p) { const r = sz(p, this).r; P.circ(g, r); if (shade(g, o, M(p, "dark"), r)) return; sheen(g, o, r, 0.15); edge(g, o); const on = o.glow || 0; P.ring(g, r * 0.78, r * 0.66); g.fillStyle = on > 0 ? `rgba(${180 + 75 * on | 0},${60 + 40 * on | 0},30,${0.6 + 0.4 * on})` : "rgba(30,32,36,0.8)"; g.fill("evenodd"); if (on > 0) { const gr = g.createRadialGradient(0, 0, r * 0.5, 0, 0, r * 0.95); gr.addColorStop(0, "rgba(255,120,40,0)"); gr.addColorStop(0.7, `rgba(255,120,40,${0.35 * on})`); gr.addColorStop(1, "rgba(255,120,40,0)"); g.fillStyle = gr; g.fillRect(-r, -r, 2 * r, 2 * r); } } },
    thermostat: { w: 16, h: 16, d: 2, mat: "steel", draw(g, o, p) { const r = sz(p, this).r; P.circ(g, r); if (shade(g, o, M(p, "steel"), r)) return; edge(g, o); P.circ(g, r * 0.6); g.fillStyle = L.rgb(L.MAT.copper.c[1]); g.fill(); g.fillStyle = "rgba(225,200,120,0.95)"; g.fillRect(r * 0.7, -r * 0.15, r * 0.6, r * 0.3); g.fillRect(-r * 1.3, -r * 0.15, r * 0.6, r * 0.3); } },
    gasket: { w: 40, h: 40, d: 1, mat: "rubber", draw(g, o, p) { const r = sz(p, this).r; P.ring(g, r, r * (1 - (p.t || 0.08))); if (shade(g, o, M(p, "rubber"), r, "evenodd")) return; } },
    magnet: { w: 14, h: 8, d: 3, mat: "plate", draw(g, o, p) { const w = p.w || this.w, h = p.h || this.h; if (p.round) P.circ(g, w / 2); else P.rr(g, w, h, Math.min(w, h) * 0.15); if (shade(g, o, M(p, "plate"), w)) return; sheen(g, o, w, 0.25); edge(g, o, 0.8); } },
    stick: { w: 16, h: 16, d: 6, mat: "black", draw(g, o, p) { const r = sz(p, this).r; P.circ(g, r); if (shade(g, o, M(p, "black"), r)) return; edge(g, o); for (let i = 1; i < 4; i++) { P.circ(g, r * (0.25 + i * 0.2)); g.lineWidth = r * 0.06; g.strokeStyle = "rgba(0,0,0,0.35)"; g.stroke(); } } },
    dpad: { w: 22, h: 22, d: 3, mat: "black", draw(g, o, p) { const w = p.w || this.w, t = w * 0.34; g.beginPath(); g.rect(-t / 2, -w / 2, t, w); g.rect(-w / 2, -t / 2, w, t); if (shade(g, o, M(p, "black"), w)) return; edge(g, o); P.circ(g, t * 0.3); g.fillStyle = "rgba(0,0,0,0.3)"; g.fill(); } },
    trigger: { w: 26, h: 12, d: 6, mat: "black", motion: "press", draw(g, o, p) { const w = p.w || this.w, h = p.h || this.h; g.translate(0, (o.press || 0) * h * 0.25); g.beginPath(); g.moveTo(-w / 2, h / 2); g.quadraticCurveTo(-w / 2, -h / 2, 0, -h / 2); g.quadraticCurveTo(w / 2, -h / 2, w / 2, h / 2); g.closePath(); if (shade(g, o, M(p, "black"), w)) return; edge(g, o); } },
    tip: { w: 14, h: 14, d: 5, mat: "rubber", draw(g, o, p) { const r = sz(p, this).r; P.circ(g, r); if (shade(g, o, M(p, "rubber"), r)) return; P.circ(g, r * 0.35); g.fillStyle = "rgba(0,0,0,0.6)"; g.fill(); P.circ(g, r * 0.75); g.lineWidth = 0.7 * o.u; g.strokeStyle = "rgba(255,255,255,0.12)"; g.stroke(); } },
    budshell: { w: 22, h: 40, d: 8, mat: "white", draw(g, o, p) { const w = p.w || this.w, h = p.h || this.h; g.beginPath(); g.arc(0, -h / 2 + w / 2, w / 2, Math.PI, 0); g.lineTo(w * 0.24, h / 2 - w * 0.2); g.quadraticCurveTo(0, h / 2 + w * 0.1, -w * 0.24, h / 2 - w * 0.2); g.closePath(); if (shade(g, o, M(p, "white"), h / 2)) return; edge(g, o, 1, 0.4); dot(g, 0, h * 0.38, w * 0.08, "rgba(60,60,60,0.6)"); } },
    lid: { w: 80, h: 80, d: 6, mat: "white", draw(g, o, p) { const r = sz(p, this).r; P.circ(g, r); if (shade(g, o, M(p, "white"), r)) return; edge(g, o); P.rr(g, r * 0.7, r * 0.22, r * 0.11); g.fillStyle = L.rgb(M(p, "white").c[2]); g.fill(); } },
  };
  const ALIAS = { bolt: "screw", cog: "gear", wheel: "gear", spiral: "mainspring", barrel: "mainspring", board: "pcb", ic: "chip", cell: "battery", coin: "coincell", cam: "camera", screen: "display", cover: "glass", bezel: "frame", shell: "housing", key: "button", port: "connector", usb: "connector", flexcable: "cable", ribbon: "cable", "wireless-coil": "coil", hairspring: "balance", "balance-wheel": "balance", "escape-wheel": "escape", "case-back": "caseback", band: "strap", prop: "propeller", heater: "element", oring: "gasket", "o-ring": "gasket", joystick: "stick", "ear-tip": "tip", bud: "budshell" };
  const resolve = (n) => (ART[n] ? n : ALIAS[n] && ART[ALIAS[n]] ? ALIAS[n] : null);
  const list = () => Object.keys(ART);

  // ---------- product presets (bottom layer first). Units are millimetre-like but ILLUSTRATIVE (not measured from any product).
  // layer: { id, name (Thai label), spec (short line), parts: [ { part, x, y, w|h|r, mat, rot, spin … } ] }
  const PRESETS = {
    watch: { name: "นาฬิกาจักรกล", tag: "MECHANICAL WATCH", radius: 40, layers: [
      { id: "back", name: "ฝาหลังกระจก", spec: "CASE BACK", parts: [{ part: "caseback", r: 37 }] },
      { id: "rotor", name: "โรเตอร์ไขลาน", spec: "ROTOR", parts: [{ part: "rotor", r: 31, spin: 0.6, ang: 0.4 }] },
      { id: "barrel", name: "สปริงลาน", spec: "MAINSPRING", parts: [{ part: "plate", r: 33, mat: "plate" }, { part: "mainspring", r: 14, x: -10, y: -8, spin: 0.08 }] },
      { id: "train", name: "ชุดเฟือง", spec: "GEAR TRAIN", parts: [{ part: "gear", r: 13, x: 0, y: 0, n: 64, spin: 0.25 }, { part: "gear", r: 9, x: 12.8, y: 9.6, n: 48, spin: -1.083 }, { part: "gear", r: 6, x: 2.8, y: 20.8, n: 32, spin: 1.625 }, { part: "pinion", r: 3, x: 12.8, y: 9.6, n: 8, spin: -1.083 }, { part: "bridge", w: 30, h: 13, x: -14, y: -20, rot: 0.5 }] },
      { id: "escape", name: "เอสเคปเมนต์", spec: "ESCAPEMENT", parts: [{ part: "escape", r: 8, x: 16, y: -14 }, { part: "balance", r: 13, x: -12, y: 14 }] },
      { id: "dial", name: "หน้าปัด", spec: "DIAL", parts: [{ part: "dial", r: 32, window: true }] },
      { id: "hands", name: "เข็ม", spec: "HANDS", parts: [{ part: "hands", r: 30, speed: 1 }] },
      { id: "case", name: "ตัวเรือน + กระจก", spec: "CASE / CRYSTAL", parts: [{ part: "case", r: 38 }, { part: "crystal", r: 32 }] },
    ] },
    phone: { name: "สมาร์ตโฟน", tag: "SMARTPHONE", radius: 82, layers: [
      { id: "back", name: "ฝาหลัง", spec: "BACK PANEL", parts: [{ part: "glass", w: 72, h: 150, mat: "navy" }, { part: "camera", w: 22, h: 30, n: 2, x: -18, y: -50 }] },
      { id: "coil", name: "ขดลวดชาร์จไร้สาย", spec: "CHARGING COIL", parts: [{ part: "coil", r: 18, y: 6 }] },
      { id: "battery", name: "แบตเตอรี่", spec: "BATTERY", parts: [{ part: "battery", w: 56, h: 82, y: 22 }] },
      { id: "board", name: "แผงวงจรหลัก", spec: "LOGIC BOARD", parts: [{ part: "pcb", w: 60, h: 44, y: -46, seed: 5 }, { part: "chip", w: 13, x: -10, y: -44 }, { part: "shield", w: 20, h: 14, x: 14, y: -48 }, { part: "camera", w: 18, h: 26, n: 2, x: -18, y: -56 }, { part: "connector", w: 10, h: 4, y: 72 }, { part: "speaker", w: 18, h: 8, x: 18, y: 70 }, { part: "cable", w: 30, h: 4, x: 10, y: -18 }] },
      { id: "frame", name: "เฟรมกลาง", spec: "MID FRAME", parts: [{ part: "frame", w: 72, h: 150 }] },
      { id: "display", name: "จอภาพ", spec: "DISPLAY", parts: [{ part: "display", w: 68, h: 146 }] },
      { id: "glass", name: "กระจกหน้า", spec: "COVER GLASS", parts: [{ part: "glass", w: 70, h: 148 }] },
    ] },
    earbuds: { name: "หูฟังไร้สาย", tag: "WIRELESS EARBUD", radius: 30, layers: [
      { id: "tip", name: "จุกยาง", spec: "EAR TIP", parts: [{ part: "tip", r: 8, y: -22 }] },
      { id: "driver", name: "ลำโพง", spec: "DRIVER", parts: [{ part: "speaker", w: 14, round: true, y: -22 }] },
      { id: "board", name: "แผงวงจร", spec: "BOARD", parts: [{ part: "pcb", w: 16, h: 26, mat: "pcbblack", y: -6 }, { part: "chip", w: 6, y: -10 }, { part: "mic", y: 4 }] },
      { id: "battery", name: "แบตเตอรี่", spec: "BATTERY", parts: [{ part: "coincell", r: 7, y: 12 }] },
      { id: "shell", name: "เปลือก", spec: "SHELL", parts: [{ part: "budshell", w: 24, h: 52 }] },
    ] },
    controller: { name: "จอยเกม", tag: "GAME CONTROLLER", radius: 80, layers: [
      { id: "back", name: "ฝาหลัง", spec: "BACK SHELL", parts: [{ part: "housing", w: 150, h: 92, radius: 40, mat: "grey" }] },
      { id: "battery", name: "แบตเตอรี่", spec: "BATTERY", parts: [{ part: "battery", w: 50, h: 26, y: 20 }] },
      { id: "motors", name: "มอเตอร์สั่น", spec: "RUMBLE MOTORS", parts: [{ part: "motor", r: 9, x: -52, y: 18, spin: 6 }, { part: "motor", r: 9, x: 52, y: 18, spin: -6 }] },
      { id: "board", name: "แผงวงจร", spec: "MAIN BOARD", parts: [{ part: "pcb", w: 120, h: 56, y: -6, seed: 8 }, { part: "chip", w: 12, y: -4 }, { part: "connector", w: 10, h: 4, y: -32 }] },
      { id: "sticks", name: "อนาล็อก + ปุ่ม", spec: "STICKS / BUTTONS", parts: [{ part: "stick", r: 9, x: -28, y: 14 }, { part: "stick", r: 9, x: 28, y: 14 }, { part: "dpad", w: 20, x: -48, y: -12 }, { part: "button", w: 8, x: 46, y: -20, mat: "red" }, { part: "button", w: 8, x: 54, y: -12, mat: "blue" }, { part: "button", w: 8, x: 38, y: -12, mat: "teal" }, { part: "button", w: 8, x: 46, y: -4, mat: "orange" }] },
      { id: "top", name: "ฝาหน้า", spec: "TOP SHELL", parts: [{ part: "housing", w: 150, h: 92, radius: 40, mat: "black" }] },
    ] },
    drone: { name: "โดรน", tag: "QUADCOPTER", radius: 90, layers: [
      { id: "battery", name: "แบตเตอรี่", spec: "BATTERY", parts: [{ part: "battery", w: 30, h: 56, mat: "black" }] },
      { id: "frame", name: "โครง + แขน", spec: "FRAME / ARMS", parts: [{ part: "arm", w: 90, h: 12, x: 32, y: 32, rot: 0.785 }, { part: "arm", w: 90, h: 12, x: -32, y: 32, rot: 2.356 }, { part: "arm", w: 90, h: 12, x: -32, y: -32, rot: -2.356 }, { part: "arm", w: 90, h: 12, x: 32, y: -32, rot: -0.785 }, { part: "housing", w: 46, h: 60, radius: 12, mat: "grey" }] },
      { id: "board", name: "บอร์ดควบคุม", spec: "FLIGHT CONTROLLER", parts: [{ part: "pcb", w: 34, h: 34, seed: 11 }, { part: "chip", w: 9 }, { part: "camera", w: 14, y: -26 }] },
      { id: "motors", name: "มอเตอร์", spec: "MOTORS", parts: [{ part: "motor", r: 8, x: 58, y: 58, spin: 9 }, { part: "motor", r: 8, x: -58, y: 58, spin: -9 }, { part: "motor", r: 8, x: -58, y: -58, spin: 9 }, { part: "motor", r: 8, x: 58, y: -58, spin: -9 }] },
      { id: "props", name: "ใบพัด", spec: "PROPELLERS", parts: [{ part: "propeller", w: 64, x: 58, y: 58, spin: 14 }, { part: "propeller", w: 64, x: -58, y: 58, spin: -14, ang: 1 }, { part: "propeller", w: 64, x: -58, y: -58, spin: 14, ang: 2 }, { part: "propeller", w: 64, x: 58, y: -58, spin: -14, ang: 0.5 }] },
    ] },
    kettle: { name: "กาต้มน้ำไฟฟ้า", tag: "ELECTRIC KETTLE", radius: 70, layers: [
      { id: "base", name: "ฐานจ่ายไฟ", spec: "POWER BASE", parts: [{ part: "housing", w: 130, round: true, mat: "white" }, { part: "connector", w: 14, h: 6, mat: "steel" }] },
      { id: "control", name: "ตัวตัดไฟ", spec: "THERMOSTAT", parts: [{ part: "pcb", w: 44, h: 26, seed: 2, mat: "pcb" }, { part: "thermostat", r: 8, x: 12 }, { part: "button", w: 18, h: 8, x: -14, y: 4, mat: "orange" }] },
      { id: "element", name: "ขดลวดความร้อน", spec: "HEATING ELEMENT", parts: [{ part: "element", r: 56 }] },
      { id: "seal", name: "ซีลยาง", spec: "SEAL", parts: [{ part: "gasket", r: 60, t: 0.06 }] },
      { id: "body", name: "ตัวโถ", spec: "BODY", parts: [{ part: "housing", w: 124, round: true, mat: "alu" }] },
      { id: "lid", name: "ฝา", spec: "LID", parts: [{ part: "lid", r: 46, mat: "white" }] },
    ] },
  };

  window.TDP = { ART, ALIAS, PRESETS, resolve, list, shade, edge, P };
})();
// genhaha:af4ccaa76026
