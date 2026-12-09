// FLASH-FLOOD set kit: tent, stream (clear -> muddy), debris, flood front, mud-line tree, clouds, rain, slope, lantern
import { M, hexA, mix, glowAt, ridgePts, yOn, silhouette, conifer, broad, rock, tuft, fernAt, pebbles, kf, toScr } from '../flat.js';

export const NP = { // night-after-rain palette (warm lantern accents) - muted
  sky: ['#1d2438', '#33405c', '#58668a'], sun: '#eef0f6', sunG: '#9fb0d6', haze: '#5a6888', fog: '#8e9bb8', hill: ['#46557a', '#38466a', '#2c3958'],
  tree: '#243048', mid: '#2a3a4a', midL: '#3e5262', near: '#1c2834', nearL: '#2c3e48', ground: '#36403e', groundD: '#232a2c', path: '#6c6a66', pathD: '#4f4c4a',
  rock: '#5c6676', rockL: '#7f8a9a', rockD: '#3c4454', moss: '#4a6450', trunk: '#2c2a30', trunkL: '#423f46', amb: '#26304f', ambA: .32, light: '#ffe2b0', grass: '#3f5648',
  water: '#4f6c86', waterL: '#8fb0c8', mud: '#7a5a3a', mudL: '#a8825a', lantern: '#ffc070' };
export const DP = Object.assign({}, NP, { sky: ['#5b6f8f', '#9aa9bd', '#d9cdb6'], haze: '#a9b2bf', fog: '#c8ccd2', hill: ['#8796ab', '#6f7f98', '#5b6a84'], tree: '#455a62', mid: '#4b6258', midL: '#647a68',
  near: '#33463e', nearL: '#4a5f50', ground: '#6a6450', groundD: '#4e4a3c', rock: '#8a8a88', rockL: '#b2b0aa', rockD: '#5e5e60', amb: '#5a6070', ambA: .1, grass: '#6a7f56', water: '#6a8aa0' });

// ---- clouds ----
export function cloudBank(y, h, col, a, seed, lt = 0, sp = 6) {
  const r = rng(seed);
  for (let i = 0; i < 14; i++) { const x = ((r() * (W + 2 * M) + lt * sp * (.5 + r())) % (W + 2 * M)) - M, yy = y + (r() - .5) * h, w = 180 + r() * 260;
    X.fillStyle = rad(x, yy, 0, w, [[0, hexA(col, a)], [.6, hexA(col, a * .5)], [1, hexA(col, 0)]]); X.save(); X.translate(x, yy); X.scale(1, .32); X.translate(-x, -yy); X.fillRect(x - w, yy - w, w * 2, w * 2); X.restore(); }
}
export function rainD(lt, n, a = .35, ang = .18, seed = 4, len = 46) {
  const r = rng(seed); X.strokeStyle = `rgba(200,215,235,${a})`; X.lineWidth = 2; X.beginPath();
  for (let i = 0; i < n; i++) { const x = r() * (W + 400) - 200, y0 = r() * H, sp = 1600 + r() * 600; const y = (y0 + lt * sp) % (H + 200) - 100; const xx = x - y * ang * .3; X.moveTo(xx, y); X.lineTo(xx - len * ang, y + len); }
  X.stroke();
}
// ---- tent (3/4 dome) ----  x,y = ground centre, s scale; o.glow = lantern inside 0..1, o.open = door open 0..1, o.col
export function tentAt(x, y, s, o = {}) {
  const c = o.col || '#d6a23a', cD = mix(c, '#1b1f2a', .35), cL = mix(c, '#ffffff', .22), w = 300 * s, h = 210 * s;
  X.save(); X.translate(x, y);
  X.fillStyle = 'rgba(10,12,20,.35)'; X.beginPath(); X.ellipse(0, 4 * s, w * .62, 26 * s, 0, 0, 7); X.fill();
  // guy lines + pegs
  X.strokeStyle = 'rgba(230,230,220,.35)'; X.lineWidth = 2 * s; X.beginPath(); X.moveTo(-w * .42, -h * .55); X.lineTo(-w * .78, 6 * s); X.moveTo(w * .44, -h * .5); X.lineTo(w * .8, 4 * s); X.stroke();
  // back panel
  X.fillStyle = cD; X.beginPath(); X.moveTo(-w * .5, 0); X.quadraticCurveTo(-w * .38, -h * 1.05, w * .08, -h); X.quadraticCurveTo(w * .46, -h * .9, w * .52, 0); X.closePath(); X.fill();
  // front panel (lit side)
  X.fillStyle = hgrad(-w * .5, w * .2, [[0, cL], [1, c]]); X.beginPath(); X.moveTo(-w * .5, 0); X.quadraticCurveTo(-w * .4, -h * 1.02, w * .08, -h); X.quadraticCurveTo(w * .02, -h * .5, w * .14, 0); X.closePath(); X.fill();
  // seams
  X.strokeStyle = hexA('#000000', .18); X.lineWidth = 3 * s; X.beginPath(); X.moveTo(-w * .2, -h * .86); X.quadraticCurveTo(-w * .3, -h * .4, -w * .28, 0); X.moveTo(w * .08, -h); X.quadraticCurveTo(w * .3, -h * .55, w * .34, 0); X.stroke();
  // door
  const dk = o.open ?? 0; X.fillStyle = o.glow ? mix('#2a2018', '#ffb85a', o.glow * .8) : '#1a1c24';
  X.beginPath(); X.moveTo(-w * .34, 0); X.quadraticCurveTo(-w * .28, -h * .72, -w * .06, -h * .74); X.quadraticCurveTo(w * .04, -h * .4, w * .04, 0); X.closePath(); X.fill();
  if (o.glow) glowAt(-w * .14, -h * .3, 260 * s, NP.lantern, .55 * o.glow);
  X.fillStyle = mix(c, '#000000', .1); X.beginPath(); X.moveTo(w * .04, 0); X.quadraticCurveTo(w * .04, -h * .4, -w * .06, -h * .74); X.quadraticCurveTo(-w * (.1 + dk * .1), -h * .4, -w * (.06 + dk * .22), 0); X.closePath(); X.fill();
  // fly sheet ridge highlight
  X.strokeStyle = hexA('#ffffff', .25); X.lineWidth = 3 * s; X.beginPath(); X.moveTo(-w * .44, -h * .3); X.quadraticCurveTo(-w * .36, -h * .98, w * .06, -h * .98); X.stroke();
  X.restore();
}
export function lanternAt(x, y, s, a = 1) { glowAt(x, y - 30 * s, 220 * s, NP.lantern, .6 * a); X.fillStyle = '#2b2b30'; X.beginPath(); X.roundRect(x - 16 * s, y - 70 * s, 32 * s, 10 * s, 3 * s); X.fill(); X.fillStyle = `rgba(255,210,140,${.9 * a})`; X.beginPath(); X.roundRect(x - 14 * s, y - 60 * s, 28 * s, 46 * s, 8 * s); X.fill(); X.fillStyle = '#2b2b30'; X.fillRect(x - 18 * s, y - 14 * s, 36 * s, 14 * s); X.strokeStyle = '#2b2b30'; X.lineWidth = 3 * s; X.beginPath(); X.arc(x, y - 72 * s, 12 * s, Math.PI, 0); X.stroke(); }
// ---- stream (perspective band, far -> near) ----  pts [[x, y, width], ...] far first; k = muddiness 0..1
export function waterCol(k) { return [mix(NP.water, NP.mud, k), mix(NP.waterL, NP.mudL, k)]; }
export function streamShape(pts) { const L = [], R = []; for (const [x, y, w] of pts) { L.push([x - w / 2, y]); R.push([x + w / 2, y]); }
  X.beginPath(); X.moveTo(L[0][0], L[0][1]); for (let i = 1; i < L.length; i++) { const xc = (L[i - 1][0] + L[i][0]) / 2, yc = (L[i - 1][1] + L[i][1]) / 2; X.quadraticCurveTo(L[i - 1][0], L[i - 1][1], xc, yc); } X.lineTo(L[L.length - 1][0], L[L.length - 1][1]);
  X.lineTo(R[R.length - 1][0], R[R.length - 1][1]); for (let i = R.length - 1; i > 0; i--) { const xc = (R[i - 1][0] + R[i][0]) / 2, yc = (R[i - 1][1] + R[i][1]) / 2; X.quadraticCurveTo(R[i][0], R[i][1], xc, yc); } X.lineTo(R[0][0], R[0][1]); X.closePath(); }
export function streamAt(pts, k, lt, sp = 1, o = {}) {
  const [c, cL] = waterCol(k), y0 = pts[0][1], y1 = pts[pts.length - 1][1];
  streamShape(pts); X.fillStyle = vgrad(y0, y1, [[0, mix(c, '#c8d2e0', .25)], [1, mix(c, '#101420', .25)]]); X.fill();
  X.save(); streamShape(pts); X.clip();
  // flowing ripple strokes (move toward camera = +y)
  const r = rng(o.seed || 7); X.lineCap = 'round';
  for (let i = 0; i < (o.n || 90); i++) { const u = (r() + lt * sp * (.12 + r() * .08)) % 1, v = r() - .5; const yy = lerp(y0, y1, u * u), j = Math.min(pts.length - 1, Math.floor(u * u * (pts.length - 1)));
    const p = pts[j], q = pts[Math.min(pts.length - 1, j + 1)], kk = (u * u * (pts.length - 1)) - j, cx = lerp(p[0], q[0], kk), w = lerp(p[2], q[2], kk);
    const len = 20 + w * .08; X.strokeStyle = hexA(cL, .35 + .3 * r()); X.lineWidth = 1.5 + w * .006; X.beginPath(); X.moveTo(cx + v * w, yy); X.quadraticCurveTo(cx + v * w + len * .5, yy + 2, cx + v * w + len, yy); X.stroke(); }
  if (k > .3) { X.fillStyle = hexA('#e8dcc8', .18 * k); for (let i = 0; i < 40; i++) { const u = (r() + lt * sp * .2) % 1, yy = lerp(y0, y1, u * u); const j = Math.min(pts.length - 1, Math.floor(u * u * (pts.length - 1))); X.beginPath(); X.ellipse(pts[j][0] + (r() - .5) * pts[j][2], yy, 6 + pts[j][2] * .02, 2 + pts[j][2] * .006, 0, 0, 7); X.fill(); } }
  X.restore();
  // bank wet edge
  X.strokeStyle = hexA('#0a0d14', .3); X.lineWidth = 5; streamShape(pts); X.stroke();
}
// floating twigs + leaves moving along a stream path (screen-ish, for dyn layers)
export function debrisD(pts, lt, n, sp, seed = 5, sc = 1) {
  const r = rng(seed), y0 = pts[0][1], y1 = pts[pts.length - 1][1];
  for (let i = 0; i < n; i++) { const u = (r() + lt * sp * (.1 + r() * .06)) % 1, uu = u * u, j = Math.min(pts.length - 2, Math.floor(uu * (pts.length - 1))), kk = uu * (pts.length - 1) - j;
    const p = pts[j], q = pts[j + 1], cx = lerp(p[0], q[0], kk) + (r() - .5) * lerp(p[2], q[2], kk) * .8, yy = lerp(p[1], q[1], kk), s = (.3 + uu * 1.2) * sc * (lerp(p[2], q[2], kk) / 600 + .3);
    X.save(); X.translate(cx, yy); X.rotate(r() * 6 + lt * (r() - .5) * 2);
    if (r() < .45) { X.strokeStyle = '#4a3624'; X.lineWidth = 7 * s; X.lineCap = 'round'; X.beginPath(); X.moveTo(-40 * s, 0); X.lineTo(40 * s, 0); X.moveTo(10 * s, 0); X.lineTo(26 * s, -16 * s); X.stroke(); }
    else { X.fillStyle = ['#6d7a3a', '#8a6a34', '#5a6a32'][i % 3]; X.beginPath(); X.ellipse(0, 0, 18 * s, 8 * s, 0, 0, 7); X.fill(); }
    X.restore(); }
}
// flood surge front: brown wall with foam crest, advancing; x0..x1 at y (crest), h height
export function surgeAt(x0, x1, y, h, lt, seed = 9) {
  const r = rng(seed); X.fillStyle = vgrad(y - h, y + h, [[0, NP.mudL], [.4, NP.mud], [1, mix(NP.mud, '#140f0a', .4)]]);
  X.beginPath(); X.moveTo(x0, y + h); for (let x = x0; x <= x1; x += 30) X.lineTo(x, y - h * .5 + Math.sin(x * .02 + lt * 5) * h * .12 + Math.sin(x * .007 - lt * 3) * h * .2); X.lineTo(x1, y + h); X.closePath(); X.fill();
  X.fillStyle = 'rgba(240,232,215,.7)'; for (let i = 0; i < 70; i++) { const x = lerp(x0, x1, r()), yy = y - h * .5 + Math.sin(x * .02 + lt * 5) * h * .12 + Math.sin(x * .007 - lt * 3) * h * .2 + (r() - .3) * h * .25; X.beginPath(); X.arc(x, yy, 4 + r() * h * .07 * (1 + Math.sin(lt * 9 + i) * .3), 0, 7); X.fill(); }
}
// tree trunk with a mud stain band + debris caught at height (previous flood level)
export function mudTree(x, yBot, yTop, w, yMud, P, seed = 3, k = 1) {
  const r = rng(seed); X.fillStyle = hgrad(x - w / 2, x + w / 2, [[0, mix(P.trunk, '#000', .2)], [.35, P.trunkL], [1, mix(P.trunk, '#000', .3)]]);
  X.beginPath(); X.moveTo(x - w * .5, yBot); X.lineTo(x - w * .4, yTop); X.lineTo(x + w * .4, yTop); X.lineTo(x + w * .55, yBot); X.closePath(); X.fill();
  X.strokeStyle = 'rgba(0,0,0,.2)'; X.lineWidth = 4; for (let i = 0; i < 9; i++) { const bx = x + (r() - .5) * w * .7; X.beginPath(); X.moveTo(bx, yTop + r() * 200); X.lineTo(bx + (r() - .5) * 10, yBot - r() * 200); X.stroke(); }
  // mud band below yMud
  X.save(); X.beginPath(); X.moveTo(x - w * .5, yBot); X.lineTo(x - w * .45, yMud); X.lineTo(x + w * .45, yMud); X.lineTo(x + w * .55, yBot); X.closePath(); X.clip();
  X.fillStyle = hexA('#8a6a44', .55); X.fillRect(x - w, yMud, w * 2, yBot - yMud); X.fillStyle = hexA('#5a4028', .5); X.fillRect(x - w, yMud, w * 2, 14); X.restore();
  // caught debris at the mud line
  if (k > 0) { X.strokeStyle = '#3c2c1e'; X.lineCap = 'round'; for (let i = 0; i < 8; i++) { const a = (r() - .5) * .8, l = 60 + r() * 90, bx = x + (r() - .5) * w * 1.2; X.lineWidth = 6 + r() * 6; X.beginPath(); X.moveTo(bx - Math.cos(a) * l / 2, yMud + 6 + Math.sin(a) * l / 2); X.lineTo(bx + Math.cos(a) * l / 2, yMud + 6 - Math.sin(a) * l / 2); X.stroke(); }
    X.fillStyle = '#6a6a3a'; for (let i = 0; i < 14; i++) { X.beginPath(); X.ellipse(x + (r() - .5) * w * 1.1, yMud + r() * 18, 12, 5, r() * 3, 0, 7); X.fill(); } }
}
// valley side slope (left->right rising) with trees, for climbing shots
export function slopeAt(P, yL, yR, seed, o = {}) {
  const pts = []; for (let i = 0; i <= 10; i++) { const x = -M + (W + 2 * M) * i / 10; pts.push([x, lerp(yL, yR, i / 10) + Math.sin(i * 1.7 + seed) * 18]); }
  silhouette(pts, H + M, vgrad(Math.min(yL, yR) - 50, H + M, [[0, o.top || P.ground], [1, P.groundD]])); return pts;
}
// simple vector icons for cards
export function personIcon(x, y, h, col = '#3b4a66', sk = '#f1c3a0') { const s = h / 100; circle(x, y - 88 * s, 12 * s, sk); X.fillStyle = col; X.beginPath(); X.roundRect(x - 12 * s, y - 74 * s, 24 * s, 40 * s, 8 * s); X.fill(); X.strokeStyle = col; X.lineCap = 'round'; X.lineWidth = 9 * s; X.beginPath(); X.moveTo(x - 6 * s, y - 36 * s); X.lineTo(x - 8 * s, y); X.moveTo(x + 6 * s, y - 36 * s); X.lineTo(x + 8 * s, y); X.stroke(); }
export function carIcon(x, y, w, col = '#e9e4da') { const s = w / 200; X.fillStyle = col; X.beginPath(); X.roundRect(x - 100 * s, y - 50 * s, 200 * s, 34 * s, 10 * s); X.fill(); X.beginPath(); X.moveTo(x - 60 * s, y - 50 * s); X.lineTo(x - 36 * s, y - 84 * s); X.lineTo(x + 40 * s, y - 84 * s); X.lineTo(x + 66 * s, y - 50 * s); X.closePath(); X.fill();
  X.fillStyle = '#8fb3cf'; X.beginPath(); X.moveTo(x - 50 * s, y - 52 * s); X.lineTo(x - 32 * s, y - 78 * s); X.lineTo(x - 2 * s, y - 78 * s); X.lineTo(x - 2 * s, y - 52 * s); X.closePath(); X.fill(); X.beginPath(); X.moveTo(x + 4 * s, y - 52 * s); X.lineTo(x + 4 * s, y - 78 * s); X.lineTo(x + 36 * s, y - 78 * s); X.lineTo(x + 56 * s, y - 52 * s); X.closePath(); X.fill();
  for (const sd of [-1, 1]) { circle(x + sd * 58 * s, y - 14 * s, 18 * s, '#2a2a30'); circle(x + sd * 58 * s, y - 14 * s, 8 * s, '#9a9aa2'); } }
export function wavesIcon(x0, x1, y, col, a = 1, ph = 0) { X.fillStyle = hexA(col, a); X.beginPath(); X.moveTo(x0, y + 400); for (let x = x0; x <= x1; x += 6) X.lineTo(x, y + Math.sin(x * .06 + ph) * 5); X.lineTo(x1, y + 400); X.closePath(); X.fill(); }
// story clock pill (top-right HUD) + skip badge
export function clockPill(time, skip = 0) {
  X.save(); X.font = `600 28px Kanit`; const tw2 = X.measureText(time + ' น.').width, w = tw2 + 40, x = W - 56 - w, y = 92;
  X.fillStyle = 'rgba(22,24,30,.78)'; X.beginPath(); X.roundRect(x, y, w, 50, 25); X.fill(); X.strokeStyle = 'rgba(255,255,255,.18)'; X.lineWidth = 2; X.stroke();
  X.fillStyle = '#f4efe4'; X.textAlign = 'left'; X.fillText(time + ' น.', x + 20, y + 35);
  if (skip > 0) { const a = Math.min(1, skip); X.globalAlpha = a; X.fillStyle = 'rgba(22,24,30,.78)'; X.beginPath(); X.roundRect(x - 70, y, 56, 50, 25); X.fill(); X.fillStyle = '#ffd24a';
    for (const dx of [0, 16]) { X.beginPath(); X.moveTo(x - 56 + dx, y + 14); X.lineTo(x - 40 + dx, y + 25); X.lineTo(x - 56 + dx, y + 36); X.closePath(); X.fill(); } }
  X.restore();
}
