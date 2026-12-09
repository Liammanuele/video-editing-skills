// ENGINE: 2D multiplane renderer in a flat-illustration style.
// A shot = list of layers at depth Z (Z0 = 10 is the character plane). Layers are authored in screen pixels as seen
// by the base (rest-pose) camera; the camera dolly/pan then gives real parallax (near layers move/scale more).
// Static layers are baked once per shot (haze tint toward the fog colour = atmospheric depth, blur = depth of field).
export const Z0 = 10, M = 300;
export const CAM = { x: 0, y: 0, z: 0, rot: 0 };
export const eIO = (t) => { t = clamp(t, 0, 1); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
export const sm = (t) => { t = clamp(t, 0, 1); return lerp(t, eIO(t), .6); };
export function hexA(h, a) { if (h.startsWith('rgb')) return h; const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
export function mix(h1, h2, k) { const a = parseInt(h1.slice(1), 16), b = parseInt(h2.slice(1), 16); const c = (s) => Math.round(lerp((a >> s) & 255, (b >> s) & 255, k)); return '#' + ((1 << 24) + (c(16) << 16) + (c(8) << 8) + c(0)).toString(16).slice(1); }
export function kf(t, keys) { // keyframe numbers or arrays, smooth between keys
  if (t <= keys[0][0]) return keys[0][1]; const L = keys[keys.length - 1]; if (t >= L[0]) return L[1];
  let i = 0; while (keys[i + 1][0] < t) i++; const [t0, a] = keys[i], [t1, b] = keys[i + 1]; const u = eIO((t - t0) / (t1 - t0));
  return Array.isArray(a) ? a.map((v, j) => lerp(v, b[j], u)) : lerp(a, b, u);
}
// camera keys [[t, x, y, z, rot], ...]; shake = handheld amount (1 = subtle)
export function camKeys(keys, lt, shake = 1) {
  const v = kf(lt, keys.map(k => [k[0], [k[1], k[2], k[3], k[4] || 0]]));
  CAM.x = v[0] + shake * (Math.sin(lt * 1.7) * 4 + Math.sin(lt * 3.3 + 1) * 1.6);
  CAM.y = v[1] + shake * (Math.sin(lt * 1.3 + 2) * 3.5 + Math.sin(lt * 2.9) * 1.4);
  CAM.z = v[2]; CAM.rot = v[3] + shake * Math.sin(lt * .8) * .0015;
}
export function lx(Z) { const d = Math.max(.05, Z - CAM.z), s = Z / d, k = Z0 / d; return [s, W / 2 - W / 2 * s - CAM.x * k, H / 2 - H / 2 * s - CAM.y * k]; }
export function useLayer(Z) {
  const [s, tx, ty] = lx(Z); X.setTransform(1, 0, 0, 1, 0, 0);
  if (CAM.rot) { X.translate(W / 2, H / 2); X.rotate(CAM.rot); X.translate(-W / 2, -H / 2); }
  X.transform(s, 0, 0, s, tx, ty);
}
export function toScr(x, y, Z = Z0) { const [s, tx, ty] = lx(Z); return [x * s + tx, y * s + ty, s]; }
export function mk(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
// bake a static layer: L.draw() in authored px; L.haze = [col, a] or [col, [[y, a], ...]] (vertical); L.blur px; L.q resolution
export function bake(L) {
  const q = L.q ?? (L.blur > 14 ? .5 : 1), mx = L.mx ?? L.m ?? M, my = L.my ?? L.m ?? M;
  const c = mk((W + 2 * mx) * q, (H + 2 * my) * q), g = c.getContext('2d');
  g.setTransform(q, 0, 0, q, mx * q, my * q); withCtx(g, () => L.draw(L)); g.setTransform(1, 0, 0, 1, 0, 0);
  if (L.haze) {
    const [col, a] = L.haze; g.globalCompositeOperation = 'source-atop';
    if (Array.isArray(a)) { const y0 = a[0][0], y1 = a[a.length - 1][0], gr = g.createLinearGradient(0, (y0 + my) * q, 0, (y1 + my) * q); for (const [y, al] of a) gr.addColorStop(clamp((y - y0) / (y1 - y0), 0, 1), hexA(col, al)); g.fillStyle = gr; }
    else { g.globalAlpha = a; g.fillStyle = col; }
    g.fillRect(0, 0, c.width, c.height); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  if (L.blur) { const c2 = mk(c.width, c.height), g2 = c2.getContext('2d'); g2.filter = `blur(${L.blur * q}px)`; g2.drawImage(c, 0, 0); return { c: c2, mx, my, q }; }
  return { c, mx, my, q };
}
export function drawLayers(Ls, lt) {
  for (const L of Ls) {
    if (L.on && !L.on(lt)) continue;
    useLayer(typeof L.Z === 'function' ? L.Z(lt) : L.Z);
    X.globalAlpha = L.a == null ? 1 : (typeof L.a === 'function' ? L.a(lt) : L.a); X.globalCompositeOperation = L.op || 'source-over';
    if (L.sway) { const [dx, dy, r = 0, px = W / 2, py = H] = L.sway(lt); X.translate(px + dx, py + dy); X.rotate(r); X.translate(-px, -py); }
    if (L.B) X.drawImage(L.B.c, -L.B.mx, -L.B.my, L.B.c.width / L.B.q, L.B.c.height / L.B.q);
    if (L.dyn) { X.save(); L.dyn(lt, L); X.restore(); }
    X.globalAlpha = 1; X.globalCompositeOperation = 'source-over';
  }
  X.setTransform(1, 0, 0, 1, 0, 0);
}
// draw fn into a temp canvas (bbox in current-layer px), tint toward col (ambient), optional blur, then composite back
const TMP = mk(10, 10);
export function tinted(bx, by, bw, bh, fn, col, a, blur = 0) {
  const tr = X.getTransform(), sc = Math.hypot(tr.a, tr.b), q = Math.min(1.5, sc);
  if (TMP.width < bw * q + 4 || TMP.height < bh * q + 4) { TMP.width = Math.ceil(bw * q + 4); TMP.height = Math.ceil(bh * q + 4); }
  const g = TMP.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, TMP.width, TMP.height); g.setTransform(q, 0, 0, q, -bx * q, -by * q);
  withCtx(g, fn);
  if (a > 0) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = a; g.fillStyle = col; g.fillRect(0, 0, TMP.width, TMP.height); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  if (blur) X.filter = `blur(${blur * sc}px)`;
  X.drawImage(TMP, 0, 0, bw * q, bh * q, bx, by, bw, bh); X.filter = 'none';
}

// ---------------- palettes (muted) ----------------
export const PAL = {
  DUSK: { sky: ['#5c5d8e', '#c98a98', '#f3c39a'], sun: '#fff1d6', sunG: '#ffc58a', haze: '#e7b4a6', fog: '#f4d4c8', hill: ['#9c86a8', '#7d6c93', '#5f5679'], tree: '#4b4a6a', mid: '#3f5f5a', midL: '#5f7f6c', near: '#2f4a44', nearL: '#4f6e58', ground: '#55634e', groundD: '#3a4636', path: '#c4a07a', pathD: '#9c7b5c', rock: '#8b8798', rockL: '#b3abb4', rockD: '#5f5b6f', moss: '#6d8a5a', trunk: '#4a3a36', trunkL: '#6d5550', amb: '#6a4f6e', ambA: .12, light: '#ffd8a8', grass: '#6f8a58' },
  LATE: { sky: ['#2e3159', '#6a5b86', '#b88ea0'], sun: '#ffe2c4', sunG: '#e79a9a', haze: '#8f86a8', fog: '#c4b8d2', hill: ['#6e6890', '#585579', '#454565'], tree: '#33334f', mid: '#33494d', midL: '#4c6566', near: '#24363a', nearL: '#3c5550', ground: '#3e4a46', groundD: '#2b3432', path: '#9d8a80', pathD: '#776760', rock: '#6f6c84', rockL: '#9893a8', rockD: '#4b4a62', moss: '#55705a', trunk: '#3a3038', trunkL: '#56464f', amb: '#3c3a66', ambA: .25, light: '#ffd9b8', grass: '#556c55' },
  NIGHT: { sky: ['#20263f', '#38425f', '#56627f'], sun: '#f2f0e6', sunG: '#a9b6d6', haze: '#56627f', fog: '#8d97b3', hill: ['#4a5677', '#3c4767', '#2f3955'], tree: '#252c46', mid: '#2a3549', midL: '#3c4a60', near: '#1d2638', nearL: '#2d394d', ground: '#2c3446', groundD: '#1f2534', path: '#5e6276', pathD: '#474b5d', rock: '#5a6378', rockL: '#7d869b', rockD: '#3d4558', moss: '#47604f', trunk: '#2a2a36', trunkL: '#3e3f4f', amb: '#24304f', ambA: .38, light: '#fff0cf', grass: '#3e5049' },
  DEEP: { sky: ['#2a2f3a', '#454b57', '#626873'], sun: '#e8e8e2', sunG: '#9aa2b0', haze: '#6b717d', fog: '#9aa0aa', hill: ['#555b67', '#474d59', '#3a404b'], tree: '#2a2f38', mid: '#30363f', midL: '#40464f', near: '#20252c', nearL: '#2e343b', ground: '#2f343b', groundD: '#22262c', path: '#5a5e66', pathD: '#45484f', rock: '#5c6168', rockL: '#7a7f86', rockD: '#40444b', moss: '#4a554c', trunk: '#2a2a2e', trunkL: '#3a3a40', amb: '#2c313b', ambA: .45, light: '#e6e6e0', grass: '#3d4642' },
};

// ---------------- scenery kit (draws into X, authored px) ----------------
export function skyFill(P, stops) { const s = stops || P.sky; X.fillStyle = vgrad(-M, H * .78, [[0, s[0]], [.55, s[1]], [1, s[2]]]); X.fillRect(-M, -M, W + 2 * M, H + 2 * M); }
export function glowAt(x, y, r, col, a = 1, op = 'screen') { X.save(); X.globalCompositeOperation = op; X.fillStyle = rad(x, y, 0, r, [[0, hexA(col, a)], [.35, hexA(col, a * .45)], [1, hexA(col, 0)]]); X.fillRect(x - r, y - r, r * 2, r * 2); X.restore(); }
export function moonAt(x, y, r, P) { glowAt(x, y, r * 9, P.sunG, .35); glowAt(x, y, r * 3, '#ffffff', .25); circle(x, y, r, P.sun); X.fillStyle = 'rgba(160,170,200,.25)'; X.beginPath(); X.arc(x - r * .3, y - r * .2, r * .22, 0, 7); X.arc(x + r * .35, y + r * .3, r * .14, 0, 7); X.fill(); }
export function sunAt(x, y, r, P, a = 1) { glowAt(x, y, r * 12, P.sunG, .45 * a); glowAt(x, y, r * 4, '#fff4dd', .55 * a); circle(x, y, r, P.sun); }
export function starsAt(n, seed, y1, lt = 0) { const r = rng(seed); for (let i = 0; i < n; i++) { const x = r() * (W + 2 * M) - M, y = r() * (y1 + M) - M, s = r() * 1.8 + .6; circle(x, y, s, `rgba(235,240,255,${(.35 + r() * .55) * (.75 + .25 * Math.sin(lt * 2.3 + i))})`); } }
export function ridgePts(y, amp, seed, x0 = -M, x1 = W + M, n = 10) {
  const r = rng(seed), pts = []; const ph = r() * 6;
  for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n); pts.push([x, y - amp * (.55 * Math.sin(i * .9 + ph) + .35 * Math.sin(i * 2.1 + ph * 2) + .25 * (r() - .5))]); }
  return pts;
}
export function silhouette(pts, yb, fill) {
  X.beginPath(); X.moveTo(pts[0][0], yb); X.lineTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) { const xc = (pts[i][0] + pts[i + 1][0]) / 2, yc = (pts[i][1] + pts[i + 1][1]) / 2; X.quadraticCurveTo(pts[i][0], pts[i][1], xc, yc); }
  const L = pts[pts.length - 1]; X.lineTo(L[0], L[1]); X.lineTo(L[0], yb); X.closePath(); X.fillStyle = fill; X.fill();
}
export function yOn(pts, x) { // y of the smoothed silhouette at x (linear approx between points)
  for (let i = 0; i < pts.length - 1; i++) if (x >= pts[i][0] && x <= pts[i + 1][0]) return lerp(pts[i][1], pts[i + 1][1], (x - pts[i][0]) / (pts[i + 1][0] - pts[i][0]));
  return pts[pts.length - 1][1];
}
// hill with lit top rim
export function hill(pts, yb, col, rim) { silhouette(pts, yb, col); if (rim) { X.save(); X.strokeStyle = rim; X.lineWidth = 3; X.globalAlpha = .5; X.beginPath(); X.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) { const xc = (pts[i][0] + pts[i + 1][0]) / 2, yc = (pts[i][1] + pts[i + 1][1]) / 2; X.quadraticCurveTo(pts[i][0], pts[i][1], xc, yc); } X.stroke(); X.restore(); } }
// umbrella pine (ridge trees): thin bent trunk + flat cloud pads
export function uPine(x, y, h, col, seed) {
  const r = rng(seed), lean = (r() - .5) * .16, tx = x + lean * h;
  X.strokeStyle = col; X.fillStyle = col; X.lineCap = 'round'; X.lineWidth = Math.max(1.5, h * .022);
  X.beginPath(); X.moveTo(x, y + 2); X.quadraticCurveTo(x + (r() - .5) * h * .08, y - h * .55, tx, y - h); X.stroke();
  const n = 3 + Math.floor(r() * 3);
  for (let i = 0; i < n; i++) {
    const u = i / Math.max(1, n - 1), py = y - h * (1 - u * .42) + (r() - .5) * h * .04, side = i === 0 ? 0 : (i % 2 ? 1 : -1), px = lerp(x, tx, (y - py) / h) + side * h * (.12 + r() * .14);
    if (side) { X.lineWidth = Math.max(1, h * .012); X.beginPath(); X.moveTo(lerp(x, tx, (y - py) / h), py + h * .05); X.lineTo(px, py); X.stroke(); }
    const pw = h * (.16 + r() * .1) * (i === 0 ? 1.25 : 1), ph = h * .055;
    X.beginPath(); for (let k = 0; k < 4; k++) X.ellipse(px + (k - 1.5) * pw * .32, py - Math.sin(k * 1.3) * ph * .4, pw * .34, ph * (.8 + r() * .4), 0, 0, 7); X.fill();
  }
}
// conifer: drooping tiers with soft top-lit gradient + lit side
export function conifer(x, y, h, col, colL, seed, w = .36, light = -1) {
  const r = rng(seed), n = 6 + (r() * 2 | 0), tw = h * w, dk = mix(col, '#000000', .22);
  X.fillStyle = dk; X.fillRect(x - h * .016, y - h * .2, h * .032, h * .22);
  for (let i = 0; i < n; i++) {
    const u = i / n, ty = y - h * (.12 + u * .86), bw = tw * (1 - u * .82) * (.88 + r() * .24), th = h * .25, sk = (r() - .5) * bw * .12;
    const tier = (half) => { X.beginPath(); X.moveTo(x + sk * .3, ty - th);
      if (half >= 0) { X.quadraticCurveTo(x + bw * .35, ty - th * .35, x + bw + sk, ty + th * .06); X.quadraticCurveTo(x + bw * .55, ty - th * .02, x + bw * .3, ty + th * .03); X.quadraticCurveTo(x + bw * .15, ty - th * .03, x, ty + th * .04); } else X.lineTo(x, ty + th * .04);
      if (half <= 0) { X.quadraticCurveTo(x - bw * .15, ty - th * .03, x - bw * .3, ty + th * .03); X.quadraticCurveTo(x - bw * .55, ty - th * .02, x - bw + sk, ty + th * .06); X.quadraticCurveTo(x - bw * .35, ty - th * .35, x + sk * .3, ty - th); }
      X.closePath(); };
    tier(0); X.fillStyle = vgrad(ty - th, ty + th * .06, [[0, colL || col], [.55, col], [1, dk]]); X.fill();
    if (colL) { tier(light < 0 ? -1 : 1); X.fillStyle = hexA(colL, .55); X.fill(); }
  }
}
// broadleaf tree: trunk + clustered canopy with a lit side
export function broad(x, y, h, col, colL, trunkCol, seed, light = -1) {
  const r = rng(seed); X.fillStyle = trunkCol; X.beginPath(); X.moveTo(x - h * .03, y); X.lineTo(x - h * .015, y - h * .55); X.lineTo(x + h * .015, y - h * .55); X.lineTo(x + h * .03, y); X.fill();
  const blobs = []; for (let i = 0; i < 7; i++) blobs.push([x + (r() - .5) * h * .5, y - h * (.55 + r() * .35), h * (.13 + r() * .1)]);
  X.fillStyle = col; X.beginPath(); for (const [bx, by, br] of blobs) { X.moveTo(bx + br, by); X.arc(bx, by, br, 0, 7); } X.fill();
  if (colL) { X.fillStyle = colL; X.beginPath(); for (const [bx, by, br] of blobs) { X.moveTo(bx + light * br * .25 + br * .7, by - br * .25); X.arc(bx + light * br * .25, by - br * .25, br * .7, 0, 7); } X.fill(); }
}
// big framing trunk with bark streaks, cylinder shading and root flare
export function bigTrunk(x, yTop, yBot, w, P, seed, light = -1, roots = true) {
  const r = rng(seed), wt = w * .82;
  const path = () => { X.beginPath(); X.moveTo(x - wt / 2, yTop); X.lineTo(x + wt / 2, yTop); X.lineTo(x + w / 2, yBot - w * .6);
    if (roots) { X.bezierCurveTo(x + w * .5, yBot - w * .25, x + w * .75, yBot - 4, x + w * 1.1, yBot + 4); X.lineTo(x - w * 1.1, yBot + 4); X.bezierCurveTo(x - w * .75, yBot - 4, x - w * .5, yBot - w * .25, x - w / 2, yBot - w * .6); } else { X.lineTo(x + w / 2, yBot); X.lineTo(x - w / 2, yBot); }
    X.closePath(); };
  path(); X.fillStyle = hgrad(x - w / 2, x + w / 2, light < 0 ? [[0, P.trunkL], [.45, P.trunk], [1, mix(P.trunk, '#000000', .35)]] : [[0, mix(P.trunk, '#000000', .35)], [.55, P.trunk], [1, P.trunkL]]); X.fill();
  X.save(); path(); X.clip(); X.strokeStyle = 'rgba(0,0,0,.16)'; X.lineCap = 'round';
  for (let i = 0; i < 14; i++) { const bx = x + (r() - .5) * w * .8, y0 = lerp(yTop, yBot, r()), len = 80 + r() * 260; X.lineWidth = 2 + r() * 4; X.beginPath(); X.moveTo(bx, y0); X.quadraticCurveTo(bx + (r() - .5) * 14, y0 + len / 2, bx + (r() - .5) * 10, y0 + len); X.stroke(); }
  X.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 40; i++) { X.fillRect(x + (r() - .5) * w, lerp(yTop, yBot, r()), 3 + r() * 6, 2); }
  X.restore();
}
// flat rock: rounded irregular body, lit top facet, speckles, cracks, moss
export function rock(x, y, w, h, P, seed, o = {}) {
  const r = rng(seed), n = 9, pts = [];
  for (let i = 0; i < n; i++) { const a = Math.PI + i / (n - 1) * Math.PI; const k = .85 + r() * .25; pts.push([x + Math.cos(a) * w / 2 * k, y + Math.sin(a) * h * k * (i === 0 || i === n - 1 ? 0 : 1)]); }
  const shape = () => { X.beginPath(); X.moveTo(x - w / 2, y); for (let i = 1; i < n - 1; i++) { const xc = (pts[i][0] + pts[i + 1][0]) / 2, yc = (pts[i][1] + pts[i + 1][1]) / 2; X.quadraticCurveTo(pts[i][0], pts[i][1], xc, yc); } X.lineTo(x + w / 2, y); X.closePath(); };
  shape(); X.fillStyle = vgrad(y - h, y, [[0, o.top || P.rockL], [.35, P.rock], [1, P.rockD]]); X.fill();
  X.save(); shape(); X.clip();
  const L = o.light ?? -1; X.fillStyle = 'rgba(0,0,0,.14)'; X.beginPath(); X.moveTo(x + L * -w * .05, y - h * 1.1); X.lineTo(x - L * w * .7, y - h * .2); X.lineTo(x - L * w * .7, y + 10); X.lineTo(x - L * w * .02, y + 10); X.closePath(); X.fill();
  for (let i = 0; i < w * h / 900; i++) { X.fillStyle = r() < .5 ? 'rgba(0,0,0,.10)' : 'rgba(255,255,255,.10)'; X.beginPath(); X.arc(x + (r() - .5) * w, y - r() * h, 1 + r() * 2.6, 0, 7); X.fill(); }
  X.strokeStyle = 'rgba(0,0,0,.18)'; X.lineWidth = 2; for (let i = 0; i < (o.cracks ?? 3); i++) { let cx = x + (r() - .5) * w * .7, cy = y - h * (.3 + r() * .6); X.beginPath(); X.moveTo(cx, cy); for (let k = 0; k < 4; k++) { cx += (r() - .5) * 30; cy += 14 + r() * 20; X.lineTo(cx, cy); } X.stroke(); }
  if (o.moss) { X.fillStyle = P.moss; for (let i = 0; i < o.moss; i++) { const u = r(), mx = lerp(x - w * .45, x + w * .45, u), my = y - h * Math.sin(Math.acos(clamp((mx - x) / (w / 2), -1, 1))) * .95; X.beginPath(); X.ellipse(mx, my + 8, 20 + r() * 40, 9 + r() * 8, (r() - .5) * .3, 0, 7); X.fill(); } }
  X.restore();
}
export function tuft(x, y, h, col, seed, n = 7) { const r = rng(seed); X.strokeStyle = col; X.lineCap = 'round'; for (let i = 0; i < n; i++) { const a = (r() - .5) * 1.1, l = h * (.5 + r() * .5); X.lineWidth = Math.max(1.5, h * .05); X.beginPath(); X.moveTo(x + (r() - .5) * h * .3, y); X.quadraticCurveTo(x + Math.sin(a) * l * .4, y - l * .6, x + Math.sin(a) * l, y - l * Math.cos(a)); X.stroke(); } }
// fern frond fan (side/front view)
export function fernAt(x, y, s, col, colL, seed, n = 6, spread = 1.5) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i / (n - 1) - .5) * spread + (r() - .5) * .2, len = s * (.7 + r() * .45), bend = (a + Math.PI / 2) * .9;
    const pt = (u) => { const aa = a + bend * u * u; return [x + Math.cos(a) * len * u * .55 + Math.cos(aa) * len * u * .45, y + Math.sin(a) * len * u * .55 + Math.sin(aa) * len * u * .45]; };
    X.strokeStyle = col; X.lineWidth = s * .025; X.beginPath(); for (let k = 0; k <= 12; k++) { const p = pt(k / 12); k ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1]); } X.stroke();
    for (let k = 1; k < 12; k++) { const u = k / 12, p = pt(u), q = pt(u + .02), ang = Math.atan2(q[1] - p[1], q[0] - p[0]), ll = s * .13 * Math.sin(u * Math.PI) + s * .02;
      for (const sd of [-1, 1]) { X.fillStyle = sd < 0 && colL ? colL : col; X.save(); X.translate(p[0], p[1]); X.rotate(ang + sd * 1.05); X.beginPath(); X.ellipse(ll / 2, 0, ll / 2, ll * .2, 0, 0, 7); X.fill(); X.restore(); } }
  }
}
export function leafLitter(x0, x1, y0, y1, n, seed, cols) { const r = rng(seed); for (let i = 0; i < n; i++) { const x = lerp(x0, x1, r()), y = lerp(y0, y1, r()), s = 5 + r() * 9 * (.6 + (y - y0) / (y1 - y0 + 1)); X.fillStyle = cols[i % cols.length]; X.save(); X.translate(x, y); X.rotate(r() * 6); X.beginPath(); X.ellipse(0, 0, s, s * .45, 0, 0, 7); X.fill(); X.restore(); } }
export function pebbles(x0, x1, y0, y1, n, seed, cols) { const r = rng(seed); for (let i = 0; i < n; i++) { const x = lerp(x0, x1, r()), y = lerp(y0, y1, r()), s = 3 + r() * 8 * (.5 + (y - y0) / (y1 - y0 + 1)); X.fillStyle = cols[i % cols.length]; X.beginPath(); X.ellipse(x, y, s, s * .6, 0, 0, 7); X.fill(); } }
// ground plane from y down with a soft top edge, plus texture
export function groundAt(y, P, seed, o = {}) {
  const x0 = o.x0 ?? -M, x1 = o.x1 ?? W + M, r = rng(seed), pts = ridgePts(y, o.amp ?? 14, seed, x0, x1, Math.max(12, Math.round((x1 - x0) / 140)));
  silhouette(pts, H + M, vgrad(y - 30, H + M, [[0, o.top || P.ground], [1, o.bot || P.groundD]]));
  X.save(); silhouette(pts, H + M, 'rgba(0,0,0,0)'); X.clip();
  for (let i = 0; i < (o.spk ?? 500); i++) { const yy = lerp(y - 10, H + M, Math.pow(r(), 1.4)), xx = lerp(x0, x1, r()), s = 1 + r() * 3 * (1 + (yy - y) / 600); X.fillStyle = r() < .5 ? 'rgba(0,0,0,.09)' : 'rgba(255,255,255,.07)'; X.beginPath(); X.ellipse(xx, yy, s * 1.6, s * .7, 0, 0, 7); X.fill(); }
  X.restore(); return pts;
}
// trail band (perspective path): pts [[x,y,width], ...] near->far
export function trail(pts, P) {
  const L = [], R = []; for (const [x, y, w] of pts) { L.push([x - w / 2, y]); R.push([x + w / 2, y]); }
  X.beginPath(); X.moveTo(L[0][0], L[0][1]); for (const p of L) X.lineTo(p[0], p[1]); for (let i = R.length - 1; i >= 0; i--) X.lineTo(R[i][0], R[i][1]); X.closePath();
  X.fillStyle = vgrad(pts[pts.length - 1][1], pts[0][1], [[0, mix(P.path, P.haze, .45)], [1, P.path]]); X.fill();
  X.strokeStyle = hexA(P.pathD, .5); X.lineWidth = 3; X.stroke();
}
// fog band with a wavy, puffy top, drifting with lt
export function fogBand(y, h, col, a, lt = 0, sp = .15, seed = 1) {
  X.fillStyle = vgrad(y - h * .6, y + h, [[0, hexA(col, 0)], [.45, hexA(col, a * .75)], [1, hexA(col, a)]]);
  const off = lt * sp + seed; X.beginPath(); X.moveTo(-M, y + h * 2);
  for (let x = -M; x <= W + M; x += 40) X.lineTo(x, y - h * .35 + Math.sin(x * .0055 + off) * h * .2 + Math.sin(x * .016 - off * 1.7) * h * .07);
  X.lineTo(W + M, y + h * 2); X.closePath(); X.fill();
}
export function fogSea(y, P, lt, seed, rows = 4, a = .95, col) {
  const c = col || P.fog;
  for (let i = 0; i < rows; i++) fogBand(y + i * 70, 90 + i * 20, mix(c, '#ffffff', .1 * (rows - i) / rows), a, lt, .12 + i * .05, seed + i * 3);
}
export function mistPuff(x, y, w, h, col, a) { X.save(); X.translate(x, y); X.scale(1, h / w); X.fillStyle = rad(0, 0, 0, w, [[0, hexA(col, a)], [1, hexA(col, 0)]]); X.fillRect(-w, -w, w * 2, w * 2); X.restore(); }
// soft light cone (headlamp / flashlight / god ray)
export function beam(x, y, ang, len, spread, col, a, o = {}) {
  X.save(); X.globalCompositeOperation = o.op || 'screen'; X.translate(x, y); X.rotate(ang);
  for (let i = 0; i < 5; i++) {
    const sp = spread * (1 - i * .17), g = X.createLinearGradient(0, 0, len, 0);
    g.addColorStop(0, hexA(col, a * .55)); g.addColorStop(.18, hexA(col, a * .3)); g.addColorStop(.6, hexA(col, a * .12)); g.addColorStop(1, hexA(col, 0));
    X.fillStyle = g; X.beginPath(); X.moveTo(0, -3); X.lineTo(len, -len * Math.tan(sp)); X.lineTo(len, len * Math.tan(sp)); X.lineTo(0, 3); X.closePath(); X.fill();
  }
  X.restore();
}
export function godRays(x, y, ang, n, len, col, a, seed, lt = 0) {
  const r = rng(seed); X.save(); X.globalCompositeOperation = 'screen';
  for (let i = 0; i < n; i++) { const da = (r() - .5) * .5 + Math.sin(lt * .3 + i) * .01, w = 30 + r() * 90; X.save(); X.translate(x + (r() - .5) * 240, y); X.rotate(ang + da);
    const g = X.createLinearGradient(0, 0, len, 0); g.addColorStop(0, hexA(col, a)); g.addColorStop(1, hexA(col, 0)); X.fillStyle = g; X.beginPath(); X.moveTo(0, -w * .3); X.lineTo(len, -w); X.lineTo(len, w); X.lineTo(0, w * .3); X.fill(); X.restore(); }
  X.restore();
}
export function shadowE(x, y, w, a = .35, k = .18) { X.save(); X.translate(x, y); X.scale(1, k); X.fillStyle = rad(0, 0, 0, w, [[0, `rgba(10,10,20,${a})`], [.6, `rgba(10,10,20,${a * .5})`], [1, 'rgba(10,10,20,0)']]); X.fillRect(-w, -w, w * 2, w * 2); X.restore(); }
// particles (dynamic)
export function motesD(lt, n, seed, x0, y0, x1, y1, col, size = 3, rise = 8) { const r = rng(seed); X.save(); X.globalCompositeOperation = 'screen'; for (let i = 0; i < n; i++) { const bx = lerp(x0, x1, r()), by = lerp(y0, y1, r()), ph = r() * 6, sp = .3 + r() * .7; const x = bx + Math.sin(lt * sp + ph) * 22, y = by - ((lt * rise * sp + r() * 200) % 200) + 100; const a = .25 + .35 * Math.sin(lt * 1.3 + ph) ** 2; circle(x, y, size * (.5 + r() * .8), hexA(col, a)); } X.restore(); }
export function fireflies(lt, n, seed, x0, y0, x1, y1, col = '#f6f0a0') { const r = rng(seed); for (let i = 0; i < n; i++) { const bx = lerp(x0, x1, r()), by = lerp(y0, y1, r()), ph = r() * 7; const x = bx + Math.sin(lt * .7 + ph) * 40, y = by + Math.sin(lt * .9 + ph * 1.3) * 26; const a = Math.max(0, Math.sin(lt * 2.2 + ph)) ** 2; if (a < .02) continue; glowAt(x, y, 22, col, .5 * a); circle(x, y, 3, hexA(col, .9 * a)); } }
export function fallLeavesD(lt, n, seed, cols, x0 = -100, x1 = W + 100, sp = 1) { const r = rng(seed); for (let i = 0; i < n; i++) { const x = lerp(x0, x1, r()) + Math.sin(lt * 1.1 + i) * 40, y = ((r() * H * 1.3 + lt * 90 * sp * (.6 + r() * .6)) % (H * 1.3)) - 150, s = 7 + r() * 8; X.fillStyle = cols[i % cols.length]; X.save(); X.translate(x, y); X.rotate(lt * (1 + r()) + i); X.scale(1, Math.abs(Math.sin(lt * 2 + i)) * .8 + .2); X.beginPath(); X.ellipse(0, 0, s, s * .45, 0, 0, 7); X.fill(); X.restore(); } }
// full-frame helpers (screen space)
export function frameGrade(g) {
  X.setTransform(1, 0, 0, 1, 0, 0);
  if (g.sat != null || g.sepia || g.bright) { const c = FR.getContext('2d'); c.clearRect(0, 0, W, H); c.drawImage(cv, 0, 0); X.filter = `${g.sat != null ? `saturate(${g.sat}) ` : ''}${g.sepia ? `sepia(${g.sepia}) ` : ''}${g.bright ? `brightness(${g.bright})` : ''}`; X.drawImage(FR, 0, 0); X.filter = 'none'; }
  if (g.mul) { X.globalCompositeOperation = 'multiply'; X.fillStyle = g.mul; X.fillRect(0, 0, W, H); }
  if (g.scr) { X.globalCompositeOperation = 'screen'; X.fillStyle = g.scr; X.fillRect(0, 0, W, H); }
  X.globalCompositeOperation = 'source-over';
}
const FR = mk(W, H);
