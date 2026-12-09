// layered parallax system + richer scenery elements, upgraded character / cards / captions
let CAM = { s: 1, x: 540, y: 960 }, LT = 0, SKEY = -1;
let LC = {};
function camT(depth) { const s = 1 + (CAM.s - 1) * depth; X.translate(CAM.x, CAM.y); X.scale(s, s); X.translate(-CAM.x, -CAM.y); }
function live(depth, fn) { X.save(); camT(depth); fn(); X.restore(); }
// cached static layer, composited with its own depth (push-in amount) and drift (px/s)
function layer(key, depth, fn, o = {}) {
  const px = o.px ?? 260, py = o.py ?? 260;
  if (!LC[key]) {
    const c = document.createElement('canvas'); c.width = W + 2 * px; c.height = H + 2 * py; const g = c.getContext('2d');
    const save = X; X = g; X.save(); X.translate(px, py); fn(); X.restore(); X = save;
    if (o.blur) { const d = document.createElement('canvas'); d.width = c.width / 2; d.height = c.height / 2; const dg = d.getContext('2d'); dg.filter = `blur(${o.blur / 2}px)`; dg.drawImage(c, 0, 0, d.width, d.height); LC[key] = d; }
    else LC[key] = c;
  }
  X.save(); camT(depth); if (o.alpha != null) X.globalAlpha = o.alpha;
  X.drawImage(LC[key], -px + (o.drift || 0) * LT, -py + (o.dy || 0) * LT, W + 2 * px, H + 2 * py); X.restore();
}

// ---------- paper texture (static) ----------
const PAPER = (() => {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); const r = rng(1234);
  g.fillStyle = '#808080'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 60; i++) { const x = r() * W, y = r() * H, rr_ = 80 + r() * 260; const gr = g.createRadialGradient(x, y, 0, x, y, rr_); const v = r() < .5 ? 70 : 190; gr.addColorStop(0, `rgba(${v},${v},${v},.18)`); gr.addColorStop(1, 'rgba(128,128,128,0)'); g.fillStyle = gr; g.fillRect(x - rr_, y - rr_, rr_ * 2, rr_ * 2); }
  for (let i = 0; i < 26000; i++) { const v = r() < .5 ? 40 : 230; g.fillStyle = `rgba(${v},${v},${v},${.12 + r() * .25})`; g.fillRect(r() * W, r() * H, 1 + r() * 1.6, 1 + r() * 1.6); }
  return c;
})();
function finish2(t, vig = .55) {
  X.save(); X.globalCompositeOperation = 'soft-light'; X.globalAlpha = .55; X.drawImage(PAPER, 0, 0); X.restore();
  X.save(); X.globalCompositeOperation = 'overlay'; X.globalAlpha = .09; X.drawImage(grains[Math.floor(t * 12) % 4], 0, 0, W, H); X.restore();
  X.fillStyle = rad(W / 2, H * .45, H * .26, H * .78, [[0, 'rgba(0,0,0,0)'], [1, `rgba(6,8,18,${vig})`]]); X.fillRect(0, 0, W, H);
}

// ---------- landscape elements ----------
function ridgePts(y, amp, seed, x0 = -400, x1 = W + 400) {
  const r = rng(seed), pts = [];
  for (let x = x0; x <= x1; x += 30) pts.push([x, y - (Math.sin(x * .0032 + seed) * .6 + Math.sin(x * .0105 + seed * 2.1) * .28 + Math.sin(x * .031 + seed) * .07) * amp - (r() - .5) * amp * .04]);
  return pts;
}
function ridge(y, amp, seed, col, colB) {
  const pts = ridgePts(y, amp, seed);
  X.beginPath(); X.moveTo(-400, H + 400); pts.forEach(p => X.lineTo(p[0], p[1])); X.lineTo(W + 400, H + 400); X.closePath();
  X.fillStyle = colB ? vgrad(y - amp, y + 500, [[0, col], [1, colB]]) : col; X.fill();
  return pts;
}
function umbrella(x, y, h, col, seed) {
  const r = rng(seed); X.strokeStyle = col; X.fillStyle = col; X.lineCap = 'round';
  const bend = (r() - .5) * h * .25; X.lineWidth = Math.max(1.5, h * .028);
  X.beginPath(); X.moveTo(x, y + 4); X.quadraticCurveTo(x + bend * .2, y - h * .5, x + bend, y - h); X.stroke();
  const n = 2 + Math.floor(r() * 3);
  for (let i = 0; i < n; i++) {
    const u = .55 + i / n * .45, bx = x + bend * u * u, by = y - h * u; const side = i % 2 ? 1 : -1; const px = bx + side * h * (.08 + r() * .14), py = by - h * .05;
    X.lineWidth = Math.max(1, h * .014); X.beginPath(); X.moveTo(bx, by); X.lineTo(px, py); X.stroke();
    const pw = h * (.12 + r() * .1); X.beginPath(); X.ellipse(px, py, pw, pw * .33, 0, 0, 7); X.fill();
  }
  X.beginPath(); X.ellipse(x + bend, y - h, h * .15, h * .05, 0, 0, 7); X.fill();
}
function ridgeTrees(pts, every, hmin, hmax, col, seed, fade = 0) {
  const r = rng(seed);
  pts.forEach((p, i) => { if (i % every === 0 && r() < .75) umbrella(p[0] + r() * 20, p[1] + 6, lerp(hmin, hmax, r()), col, seed + i); });
}
function fogSea(y, c1, c2, seed, rows = 4, rad0 = 90) {
  const r = rng(seed);
  for (let j = 0; j < rows; j++) {
    const yy = y + j * rad0 * .55, col = j % 2 ? c1 : c2;
    for (let x = -400; x < W + 400; x += rad0 * .9) { const rr_ = rad0 * (.7 + r() * .6); circle(x + r() * 40, yy + r() * 20, rr_, col); }
  }
  X.fillStyle = vgrad(y + rad0 * .5, y + rows * rad0 * .7, [[0, c2.replace(/[\d.]+\)$/, '0)')], [1, c2]]); X.fillRect(-400, y, W + 800, rows * rad0 + 600);
}
function tuft(x, y, h, col, seed = 1) {
  const r = rng(seed); X.strokeStyle = col; X.lineCap = 'round';
  for (let i = 0; i < 7; i++) { const a = (r() - .5) * 1.1, hh = h * (.5 + r() * .5); X.lineWidth = 2 + h * .03; X.beginPath(); X.moveTo(x + (r() - .5) * h * .3, y); X.quadraticCurveTo(x + Math.sin(a) * hh * .3, y - hh * .6, x + Math.sin(a) * hh, y - hh); X.stroke(); }
}
function fern(x, y, s, ang, col, colB) {
  X.save(); X.translate(x, y); X.rotate(ang); X.scale(s, s);
  for (let f = -2; f <= 2; f++) {
    X.save(); X.rotate(f * .35); X.strokeStyle = col; X.lineWidth = 3; X.beginPath(); X.moveTo(0, 0); X.quadraticCurveTo(30, -110, 90, -170); X.stroke();
    for (let i = 1; i < 12; i++) { const u = i / 12, px = lerp(0, 90, u * u) + 30 * u * (1 - u) * 2, py = -170 * u - 10 * Math.sin(u * 3); const L = 34 * (1 - u * .7);
      X.fillStyle = i % 2 ? col : (colB || col);
      for (const sd of [-1, 1]) { X.save(); X.translate(px, py); X.rotate(sd * 1.1 - .5); X.beginPath(); X.ellipse(L / 2, 0, L / 2, 6, 0, 0, 7); X.fill(); X.restore(); } }
    X.restore();
  }
  X.restore();
}
function bigLeaf(x, y, len, ang, col, vein) {
  X.save(); X.translate(x, y); X.rotate(ang); X.fillStyle = col;
  X.beginPath(); X.moveTo(0, 0); X.quadraticCurveTo(len * .45, -len * .28, len, 0); X.quadraticCurveTo(len * .45, len * .28, 0, 0); X.fill();
  X.strokeStyle = vein || 'rgba(0,0,0,.2)'; X.lineWidth = 3; X.beginPath(); X.moveTo(0, 0); X.lineTo(len * .95, 0); X.stroke(); X.restore();
}
function leafCluster(x, y, s, col, colB, seed) {
  const r = rng(seed); for (let i = 0; i < 9; i++) bigLeaf(x, y, s * (.6 + r() * .5), r() * Math.PI * 2, i % 2 ? col : colB);
}
function facetRock(x, y, w, h, seed, base, dark, light, o = {}) {
  const r = rng(seed), n = 7, pts = [[x - w / 2, y]];
  for (let i = 1; i < n; i++) { const u = i / n; pts.push([x - w / 2 + u * w + (r() - .5) * w * .05, y - h * (Math.pow(Math.sin(u * Math.PI), .6) * .8 + .2) * (.85 + r() * .25)]); }
  pts.push([x + w / 2, y]);
  X.beginPath(); pts.forEach((p, i) => i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])); X.closePath(); X.fillStyle = base; X.fill();
  X.save(); X.clip();
  const cx = x + w * (o.lightLeft ? .15 : -.1), cy = y - h * .35;
  for (let i = 0; i < pts.length - 1; i++) { X.beginPath(); X.moveTo(cx, cy); X.lineTo(pts[i][0], pts[i][1]); X.lineTo(pts[i + 1][0], pts[i + 1][1]); X.closePath(); X.fillStyle = (i < n / 2) === !!o.lightLeft ? light : dark; X.globalAlpha = .25 + r() * .3; X.fill(); }
  X.globalAlpha = 1; X.fillStyle = vgrad(y - h, y, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.35)']]); X.fillRect(x - w, y - h, w * 2, h);
  for (let i = 0; i < w * h / 900; i++) circle(x + (r() - .5) * w, y - r() * h, r() * 2 + .6, `rgba(255,255,255,${.05 + r() * .08})`);
  X.strokeStyle = 'rgba(0,0,0,.28)'; X.lineWidth = 2.5;
  for (let i = 0; i < 3; i++) { X.beginPath(); let a = x + (r() - .5) * w * .6, b = y - h * (.3 + r() * .5); X.moveTo(a, b); for (let j = 0; j < 4; j++) { a += (r() - .5) * 26; b += 14 + r() * 22; X.lineTo(a, b); } X.stroke(); }
  X.restore();
  if (o.moss !== false) for (let i = 1; i < n; i++) if (r() < .65) { const [mx, my] = pts[i]; X.fillStyle = o.mossCol || '#56703a'; X.beginPath(); X.ellipse(mx, my + 7, w * .07 + r() * w * .05, 7 + r() * 6, (r() - .5) * .3, 0, 7); X.fill(); X.fillStyle = o.mossHi || '#7b9a4a'; X.beginPath(); X.ellipse(mx - 5, my + 4, w * .04, 4, 0, 0, 7); X.fill(); }
  if (o.tufts) for (let i = 1; i < n; i++) if (r() < .5) tuft(pts[i][0], pts[i][1] + 4, 22 + r() * 26, o.tufts, seed + i);
  return pts;
}
function pebbles(x0, x1, y0, y1, n, seed, cols) {
  const r = rng(seed); for (let i = 0; i < n; i++) { const x = lerp(x0, x1, r()), y = lerp(y0, y1, r()), s = 3 + r() * 9; X.fillStyle = cols[i % cols.length]; X.beginPath(); X.ellipse(x, y, s * 1.4, s, r(), 0, 7); X.fill(); }
}
function trunk(x, y, w, h, col, dark, seed, roots = 0) {
  const r = rng(seed);
  X.fillStyle = col; X.beginPath(); X.moveTo(x - w / 2, y); X.lineTo(x - w * .42, y - h); X.lineTo(x + w * .42, y - h); X.lineTo(x + w / 2, y); X.closePath(); X.fill();
  X.fillStyle = dark; X.beginPath(); X.moveTo(x + w * .08, y); X.lineTo(x + w * .1, y - h); X.lineTo(x + w * .42, y - h); X.lineTo(x + w / 2, y); X.fill();
  X.strokeStyle = 'rgba(0,0,0,.18)'; X.lineWidth = Math.max(2, w * .02);
  for (let i = 0; i < w / 14; i++) { const bx = x + (r() - .5) * w * .8; X.beginPath(); X.moveTo(bx, y - r() * h * .3); X.lineTo(bx + (r() - .5) * 8, y - h * (.4 + r() * .6)); X.stroke(); }
  for (let i = 0; i < roots; i++) { const sd = i % 2 ? 1 : -1, L = w * (.6 + r() * .7); X.fillStyle = i % 2 ? dark : col; X.beginPath(); X.moveTo(x + sd * w * .25, y - w * .25); X.quadraticCurveTo(x + sd * (w * .5 + L * .4), y - 10, x + sd * (w * .45 + L), y + 6 + r() * 14); X.lineTo(x + sd * w * .2, y + 8); X.fill(); }
}
function vine(x, y, len, col, seed, sway = 0) {
  const r = rng(seed); X.strokeStyle = col; X.lineWidth = 3; X.beginPath(); X.moveTo(x, y);
  const ex = x + sway, ey = y + len; X.quadraticCurveTo(x + sway * .3 + 10, y + len * .5, ex, ey); X.stroke();
  for (let i = 1; i < 8; i++) { const u = i / 8, px = lerp(x, ex, u) + Math.sin(u * 3) * 6, py = lerp(y, ey, u); bigLeaf(px, py, 18 + r() * 10, (i % 2 ? .6 : 2.5) + r() * .4, col); }
}
function glow(x, y, rr_, col, a = 1) { X.save(); X.globalCompositeOperation = 'screen'; X.globalAlpha = a; X.fillStyle = rad(x, y, 0, rr_, [[0, col], [1, col.replace(/[\d.]+\)$/, '0)')]]); X.fillRect(x - rr_, y - rr_, rr_ * 2, rr_ * 2); X.restore(); }
function motes(lt, n, seed, x0, y0, x1, y1, col, size = 3) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) { const bx = lerp(x0, x1, r()), by = lerp(y0, y1, r()), sp = .2 + r() * .5, ph = r() * 6;
    const x = bx + Math.sin(lt * sp + ph) * 30, y = by - ((lt * 14 * sp) % 200) + Math.cos(lt * sp * 1.3 + ph) * 18; const a = .35 + .65 * Math.max(0, Math.sin(lt * (1 + sp * 2) + ph));
    glow(x, y, size * 4, col, a * .6); circle(x, y, size * .6, col.replace(/[\d.]+\)$/, `${a})`)); }
}
function fallLeaves(lt, n, seed, cols, x0 = -50, x1 = W + 50, sp = 1) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) { const bx = lerp(x0, x1, r()), v = (60 + r() * 80) * sp, ph = r() * 7; const y = ((r() * H + lt * v) % (H + 200)) - 100; const x = bx + Math.sin(lt * 1.6 + ph) * 50;
    X.save(); X.translate(x, y); X.rotate(Math.sin(lt * 2 + ph) * 1.2); X.scale(1, Math.abs(Math.cos(lt * 2.5 + ph)) * .8 + .2); X.fillStyle = cols[i % cols.length]; X.beginPath(); X.ellipse(0, 0, 14, 7, 0, 0, 7); X.fill(); X.restore(); }
}
function birds(lt, x, y, n, s, col, dir = 1) {
  const r = rng(77); X.strokeStyle = col; X.lineWidth = 3 * s; X.lineCap = 'round';
  for (let i = 0; i < n; i++) { const bx = x + dir * lt * 50 * s + i * 50 * s * (r() + .5), by = y + (r() - .5) * 60 * s + Math.sin(lt * 1.5 + i) * 6; const f = Math.sin(lt * 9 + i * 2) * 8 * s;
    X.beginPath(); X.moveTo(bx - 14 * s, by - f); X.quadraticCurveTo(bx - 6 * s, by - 6 * s, bx, by); X.quadraticCurveTo(bx + 6 * s, by - 6 * s, bx + 14 * s, by - f); X.stroke(); }
}
function stars(n, seed, y1, lt) { const r = rng(seed); for (let i = 0; i < n; i++) { const a = .25 + r() * .5 * (0.6 + 0.4 * Math.sin((lt || 0) * 2 + i)); circle(r() * (W + 400) - 200, r() * y1, r() * 1.8 + .5, `rgba(255,255,255,${a})`); } }
function moon(x, y, s = 1) { glow(x, y, 300 * s, 'rgba(200,215,255,.35)'); circle(x, y, 36 * s, '#e8edfb'); circle(x - 10 * s, y - 8 * s, 8 * s, 'rgba(180,190,220,.5)'); circle(x + 12 * s, y + 10 * s, 5 * s, 'rgba(180,190,220,.45)'); }
function godRays(x, y, ang, spread, len, col, a, lt = 0) {
  X.save(); X.globalCompositeOperation = 'screen';
  for (let i = 0; i < 7; i++) { const a0 = ang + (i - 3) * spread * .22, w = spread * (.04 + (i % 3) * .025); const aa = a * (.6 + .4 * Math.sin(lt * .7 + i * 1.7));
    X.beginPath(); X.moveTo(x, y); X.lineTo(x + Math.cos(a0 - w) * len, y + Math.sin(a0 - w) * len); X.lineTo(x + Math.cos(a0 + w) * len, y + Math.sin(a0 + w) * len); X.closePath();
    const g = X.createLinearGradient(x, y, x + Math.cos(a0) * len, y + Math.sin(a0) * len); g.addColorStop(0, col.replace('A', aa)); g.addColorStop(.7, col.replace('A', aa * .4)); g.addColorStop(1, col.replace('A', 0)); X.fillStyle = g; X.fill(); }
  X.restore();
}
function shadowE(x, y, w, a = .35) { X.fillStyle = rad(x, y, 0, w, [[0, `rgba(0,0,0,${a})`], [1, 'rgba(0,0,0,0)']]); X.save(); X.translate(x, y); X.scale(1, .16); X.translate(-x, -y); X.fillRect(x - w, y - w, w * 2, w * 2); X.restore(); }
function forestFloor(y0, y1, c1, c2, seed, o = {}) {
  X.fillStyle = vgrad(y0, y1, [[0, c1], [1, c2]]); X.fillRect(-400, y0, W + 800, y1 - y0 + 400);
  const r = rng(seed);
  for (let i = 0; i < (o.leaves ?? 120); i++) { const x = r() * (W + 600) - 300, y = lerp(y0 + 10, y1, Math.pow(r(), .7)); X.save(); X.translate(x, y); X.rotate(r() * 6); X.fillStyle = (o.leafCols || ['#6b4a2a', '#7d5a2e', '#4f3a24', '#8a6a33'])[i % 4]; X.globalAlpha = .55 + r() * .4; X.beginPath(); X.ellipse(0, 0, 10 + r() * 8, 5, 0, 0, 7); X.fill(); X.restore(); }
  X.globalAlpha = 1;
  pebbles(-300, W + 300, y0 + 20, y1, o.peb ?? 40, seed + 1, o.pebCols || ['rgba(255,255,255,.12)', 'rgba(0,0,0,.18)']);
}

// ---------- upgraded character ----------
function guySide(x, y, s, dir, p) {
  if (p.shadow !== false) shadowE(x, y + 4, 120 * s * (p.hip && p.hip[1] > -100 ? 2.2 : 1.3), .4);
  X.save(); X.translate(x, y); X.scale(s, s);
  const hip = p.hip || [0, -290], lean = p.lean || 0;
  const sh = [hip[0] + Math.sin(lean) * 200 * dir, hip[1] - Math.cos(lean) * 200];
  const hc = [sh[0] + Math.sin(lean) * 95 * dir, sh[1] - Math.cos(lean) * 95];
  const L = p.legs || [[.2, 0], [-.2, 0]], A = p.arms || [[.15, -.2], [-.15, -.2]];
  let f = limb(sh[0], sh[1], A[1][0], 120, A[1][1], 115, dir, 22, C.jacketS); hand(f[0], f[1], C.skinS);
  f = limb(hip[0], hip[1], L[1][0], 145, L[1][1], 145, dir, 30, '#232a3d'); boot(f[0], f[1], dir, true);
  // backpack + bedroll + bottle
  X.save(); X.translate(sh[0] - 54 * dir * Math.cos(lean), (sh[1] + hip[1]) / 2 - 10); X.rotate(lean * dir);
  rr(-44, -92, 88, 176, 22); X.fillStyle = vgrad(-92, 84, [[0, '#F09A3E'], [1, C.packS]]); X.fill();
  rr(-44, -92, 88, 62, 22); X.fillStyle = C.packS; X.fill();
  X.fillStyle = '#8a4a14'; X.fillRect(-46 * dir - (dir > 0 ? 0 : -6), -10, 10, 60);
  rr(-30, 10, 60, 50, 10); X.fillStyle = 'rgba(0,0,0,.15)'; X.fill();
  rr(-58, -128, 116, 40, 20); X.fillStyle = '#5B6B3A'; X.fill(); X.strokeStyle = '#3f4a28'; X.lineWidth = 4; X.beginPath(); X.moveTo(-20, -128); X.lineTo(-20, -88); X.moveTo(22, -128); X.lineTo(22, -88); X.stroke();
  rr(-62 * dir - 12, 20, 26, 64, 10); X.fillStyle = '#9fc4d8'; X.fill(); X.fillStyle = '#2b5a73'; X.fillRect(-62 * dir - 12, 14, 26, 12);
  X.restore();
  // torso with gradient
  const tg = X.createLinearGradient(sh[0], sh[1], hip[0], hip[1]); tg.addColorStop(0, '#3b97a0'); tg.addColorStop(1, C.jacket);
  X.strokeStyle = tg; X.lineWidth = 92; X.lineCap = 'round'; X.beginPath(); X.moveTo(hip[0], hip[1] - 20); X.lineTo(sh[0], sh[1] + 25); X.stroke();
  X.strokeStyle = C.jacketS; X.lineWidth = 28; X.beginPath(); X.moveTo(hip[0] - 24 * dir, hip[1] - 20); X.lineTo(sh[0] - 24 * dir, sh[1] + 25); X.stroke();
  X.strokeStyle = 'rgba(0,0,0,.25)'; X.lineWidth = 3; X.beginPath(); X.moveTo(lerp(hip[0], sh[0], .1) + 30 * dir, lerp(hip[1], sh[1], .1)); X.lineTo(lerp(hip[0], sh[0], .9) + 30 * dir, lerp(hip[1], sh[1], .9)); X.stroke();
  X.fillStyle = '#20575e'; X.save(); X.translate(hip[0], hip[1] - 14); X.rotate(lean * dir); X.fillRect(-46, -8, 92, 16); X.restore();
  X.strokeStyle = C.packS; X.lineWidth = 13; X.beginPath(); X.moveTo(sh[0] + 6 * dir, sh[1] + 10); X.lineTo(lerp(sh[0], hip[0], .62) + 6 * dir, lerp(sh[1], hip[1], .62)); X.stroke();
  // scarf
  X.save(); X.translate(sh[0] + 6 * dir, sh[1] + 2); X.fillStyle = '#C8473B'; rr(-40, -16, 80, 26, 12); X.fill();
  X.beginPath(); X.moveTo(18 * dir, 6); X.lineTo(34 * dir, 52); X.lineTo(4 * dir, 46); X.closePath(); X.fill();
  X.fillStyle = 'rgba(255,255,255,.55)'; for (let i = -2; i <= 2; i++) X.fillRect(i * 14 - 3, -14, 6, 22); X.restore();
  f = limb(hip[0], hip[1], L[0][0], 145, L[0][1], 145, dir, 30, C.pants); boot(f[0], f[1], dir, false);
  const lamp = head(hc[0], hc[1], dir, p.face || {}, p.lamp);
  f = limb(sh[0], sh[1], A[0][0], 120, A[0][1], 115, dir, 22, '#348990'); hand(f[0], f[1], C.skin);
  X.restore();
  return { lamp: [x + lamp[0] * s, y + lamp[1] * s], hand: [x + f[0] * s, y + f[1] * s], head: [x + hc[0] * s, y + hc[1] * s] };
}
function boot(x, y, dir, back) {
  X.save(); X.translate(x, y); X.scale(dir, 1);
  rr(-16, -26, 40, 34, 10); X.fillStyle = back ? '#3a2a1f' : C.boot; X.fill();
  rr(-18, -2, 58, 18, 8); X.fillStyle = back ? '#2c2018' : '#5b4231'; X.fill();
  X.fillStyle = '#1e1712'; X.fillRect(-18, 10, 58, 6);
  X.strokeStyle = 'rgba(255,230,190,.5)'; X.lineWidth = 2; X.beginPath(); X.moveTo(0, -20); X.lineTo(14, -14); X.moveTo(0, -12); X.lineTo(14, -6); X.stroke();
  X.restore();
}

// ---------- upgraded cards + captions ----------
function card(t, t0, x, y, w, h, drawIn, t1 = 1e9, accent = '#C9A24A') {
  const k = back((t - t0) / .32), out = ease((t1 - t) / .2);
  const a = clamp((t - t0) / .15, 0, 1) * out; if (a <= 0) return;
  X.save(); X.globalAlpha = a; X.translate(x + w / 2, y + h / 2); const s = lerp(.82, 1, k) * lerp(.92, 1, out); X.scale(s, s); X.translate(-w / 2, -h / 2);
  X.shadowColor = 'rgba(0,0,0,.4)'; X.shadowBlur = 34; X.shadowOffsetY = 14;
  rr(0, 0, w, h, 22); X.fillStyle = vgrad(0, h, [[0, '#FBF6EA'], [1, '#EFE6D2']]); X.fill(); X.shadowColor = 'transparent';
  X.save(); rr(0, 0, w, h, 22); X.clip(); X.fillStyle = accent; X.fillRect(0, 0, 10, h); X.fillStyle = 'rgba(0,0,0,.06)'; X.fillRect(0, h - 6, w, 6); X.restore();
  X.strokeStyle = 'rgba(120,100,70,.25)'; X.lineWidth = 2; rr(1, 1, w - 2, h - 2, 21); X.stroke();
  X.translate(6, 0); drawIn(w - 6, h); X.restore();
}
function clockCard(t, t0, x, y, label, time, t1, prog = .5, night = false) {
  card(t, t0, x, y, 330, 150, (w, h) => {
    circle(56, 72, 30, night ? '#1f2b4a' : '#F3C46A'); if (night) { circle(64, 66, 22, '#F3C46A'); circle(74, 60, 20, '#1f2b4a'); } else { glow(56, 72, 40, 'rgba(255,200,90,.5)'); }
    txt(label, 102, 48, 24, C.inkS, 500, 'left'); txt(time, 100, 100, 58, C.ink, 600, 'left');
    rr(30, 124, w - 60, 8, 4); X.fillStyle = '#ddd2bb'; X.fill(); rr(30, 124, (w - 60) * prog, 8, 4); X.fillStyle = hgrad(30, w - 30, [[0, '#7a8fc0'], [1, '#e2894b']]); X.fill(); circle(30 + (w - 60) * prog, 128, 11, '#fff'); X.strokeStyle = C.ink; X.lineWidth = 3; X.beginPath(); X.arc(30 + (w - 60) * prog, 128, 11, 0, 7); X.stroke();
  }, t1);
}
function caption(s, t, t0, t1) {
  const a = clamp((t - t0) / .08, 0, 1) * clamp((t1 - t) / .06, 0, 1); if (a <= 0) return;
  const size = 58, y = 1240;
  const parts = []; let re = /(\*[^*]+\*|\[[^\]]+\])/g, last = 0, m;
  while ((m = re.exec(s))) { if (m.index > last) parts.push(['n', s.slice(last, m.index)]); parts.push([m[0][0] === '*' ? 'y' : 'r', m[0].slice(1, -1)]); last = re.lastIndex; }
  if (last < s.length) parts.push(['n', s.slice(last)]);
  const padR = 24; let total = 0; const ws = parts.map(([k, p]) => { const w = tw(p, size) + (k === 'r' ? padR * 2 : 0); total += w; return w; });
  let x = W / 2 - total / 2;
  X.save(); X.globalAlpha = a; X.translate(0, (1 - eOut((t - t0) / .15)) * 10);
  X.save(); X.translate(W / 2, y - 20); X.scale((total + 240) / 400, .42); X.fillStyle = rad(0, 0, 0, 200, [[0, 'rgba(0,0,0,.36)'], [.6, 'rgba(0,0,0,.16)'], [1, 'rgba(0,0,0,0)']]); X.fillRect(-200, -200, 400, 400); X.restore();
  parts.forEach(([k, p], i) => {
    if (k === 'r') { X.shadowColor = 'rgba(0,0,0,.35)'; X.shadowBlur = 16; rr(x, y - size * .98, ws[i], size * 1.42, 14); X.fillStyle = vgrad(y - size, y + size * .45, [[0, '#E2483C'], [1, '#C4342A']]); X.fill(); X.shadowColor = 'transparent'; txt(p, x + padR, y, size, '#fff', 600, 'left'); }
    else { X.shadowColor = 'rgba(0,0,0,.7)'; X.shadowBlur = 14; X.shadowOffsetY = 3; txt(p, x, y, size, k === 'y' ? C.yel : '#fff', 600, 'left'); X.shadowColor = 'transparent'; X.shadowOffsetY = 0; }
    x += ws[i];
  });
  X.restore();
}

// pointing hand (index finger extended, other fingers curled) seen from above; tip = fingertip, ang = direction base->tip
function pointHand(tx, ty, ang, s = 1, press = 0) {
  X.save(); X.translate(tx, ty); X.rotate(ang + Math.PI); X.scale(s * (1 - press * .03), s * (1 - press * .03));
  const sk = C.skin, sd = C.skinS, dk = '#b57a55';
  // sleeve + cuff
  X.fillStyle = '#d9c6a2'; X.beginPath(); X.moveTo(470, -95); X.lineTo(1300, -150); X.lineTo(1300, 190); X.lineTo(470, 105); X.closePath(); X.fill();
  X.fillStyle = C.jacketS; X.beginPath(); X.moveTo(450, -100); X.lineTo(540, -104); X.lineTo(540, 112); X.lineTo(450, 108); X.closePath(); X.fill();
  X.fillStyle = 'rgba(0,0,0,.12)'; X.fillRect(560, 30, 740, 120);
  // wrist
  X.fillStyle = sd; rr(340, -70, 150, 150, 60); X.fill();
  // fist (palm back)
  X.fillStyle = sk; X.beginPath(); X.ellipse(300, 10, 125, 100, 0, 0, Math.PI * 2); X.fill();
  X.fillStyle = sd; X.beginPath(); X.ellipse(330, 40, 95, 70, 0, 0, Math.PI * 2); X.fill();
  // curled middle/ring/little fingers: flat shaded segments along the lower-right edge of the fist
  for (let i = 0; i < 3; i++) { const kx = 222 + i * 58, ky = -64 - i * 4; X.fillStyle = i % 2 ? '#d99d76' : '#cf9169'; rr(kx - 30, ky - 30, 62, 58, 22); X.fill(); X.strokeStyle = dk; X.lineWidth = 3; X.beginPath(); X.moveTo(kx - 26, ky + 4); X.lineTo(kx + 26, ky + 4); X.stroke(); }
  X.fillStyle = sd; X.beginPath(); X.ellipse(300, -40, 120, 34, 0, 0, Math.PI * 2); X.fill();
  // thumb tucked along the upper-left side
  X.save(); X.translate(240, 72); X.rotate(.2); X.fillStyle = '#ecb995'; rr(0, -30, 160, 62, 31); X.fill(); X.fillStyle = sd; rr(10, 8, 140, 18, 9); X.fill(); X.fillStyle = '#f6d3bd'; rr(8, -20, 40, 26, 11); X.fill(); X.strokeStyle = dk; X.lineWidth = 3; X.beginPath(); X.moveTo(78, -26); X.quadraticCurveTo(84, 0, 78, 26); X.stroke(); X.restore();
  // index finger
  X.fillStyle = sk; rr(-6, -30, 250, 60, 30); X.fill();
  X.fillStyle = sd; rr(60, -30, 180, 20, 10); X.fill();
  X.strokeStyle = dk; X.lineWidth = 3.5; for (const kx of [92, 168]) { X.beginPath(); X.moveTo(kx, -22); X.quadraticCurveTo(kx + 6, 0, kx, 20); X.stroke(); }
  // nail + fingertip highlight
  X.fillStyle = '#f6d3bd'; rr(6, -18, 44, 28, 12); X.fill(); X.fillStyle = 'rgba(255,255,255,.55)'; rr(12, -14, 22, 9, 4); X.fill();
  X.restore();
}

// holding hand fingers layout: four fingertips on the left edge, thumb up the right edge
function thumbR(x, y, w, h, ang) {
  X.save(); X.translate(x, y); X.rotate(ang);
  for (let i = 0; i < 4; i++) { const fy = h * (-.02 + i * .085); X.fillStyle = C.skin; rr(-w / 2 - 30, fy, 58, 62, 28); X.fill(); X.fillStyle = C.skinS; rr(-w / 2 - 30, fy, 26, 62, 13); X.fill(); X.strokeStyle = 'rgba(150,95,65,.6)'; X.lineWidth = 3; X.beginPath(); X.moveTo(-w / 2 - 6, fy + 54); X.lineTo(-w / 2 + 22, fy + 54); X.stroke(); }
  X.save(); X.translate(w / 2 + 2, h * .42); X.rotate(-.1);
  X.fillStyle = C.skin; rr(-34, -270, 70, 320, 35); X.fill(); X.fillStyle = C.skinS; rr(4, -262, 30, 310, 15); X.fill();
  X.fillStyle = '#f6d3bd'; rr(-24, -262, 46, 58, 20); X.fill(); X.strokeStyle = 'rgba(255,255,255,.7)'; X.lineWidth = 3; X.beginPath(); X.arc(-1, -228, 18, Math.PI * 1.05, Math.PI * 1.95); X.stroke();
  X.strokeStyle = 'rgba(150,95,65,.55)'; X.lineWidth = 3; X.beginPath(); X.moveTo(-26, -150); X.quadraticCurveTo(0, -142, 28, -150); X.stroke();
  X.restore(); X.restore();
}
