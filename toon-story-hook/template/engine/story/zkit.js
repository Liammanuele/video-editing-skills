// ZOMBIE-CONDO set kit: condo room, TV news, door, corridor, lift, tower, skyline, zombies, bathroom, cut-away diagrams
import { M, hexA, mix, glowAt, shadowE, kf, toScr, eIO } from '../flat.js';
import { drawSide, drawFront, STAND_S, STAND_F, walkS, lerpP, DIM as PDIM } from '../puppet.js';
export { PDIM };

export const DAY = { amb: '#6a6058', ambA: .08, haze: '#c9c2b8', fog: '#d8d2c8', wall: '#e6d8c0', wallD: '#cdbb9e', floor: '#b88c60', floorD: '#93693f', trim: '#f4ece0', sky: ['#7d93b0', '#b8c4cf', '#e9dcc4'], city: '#8c98a8', cityD: '#6e7a8c', curtain: '#8fa6a0', curtainD: '#6c8580' };
export const DUSKP = Object.assign({}, DAY, { amb: '#3a3550', ambA: .22, wall: '#b9a79a', wallD: '#97857c', floor: '#8a6a52', floorD: '#6a4e3c', sky: ['#3b3f63', '#8a6f86', '#e0a07e'], city: '#4d4a63', cityD: '#3a3850' });
export const NIGHTP = Object.assign({}, DAY, { amb: '#1c2440', ambA: .42, haze: '#2a3350', fog: '#3a4566', wall: '#4a5068', wallD: '#363b52', floor: '#3c3f52', floorD: '#2b2d3c', trim: '#5c6278', sky: ['#0b0f1c', '#141a2e', '#222a44'], city: '#1a2034', cityD: '#121728', curtain: '#3a4a58', curtainD: '#2a3644' });
export const ZC = { tee: '#55585e', teeD: '#3e4046', skinL: '#b2c09a', skin: '#9fae86', skinD: '#7b8a66', jacket: '#6d6f74', jacketD: '#4f5156', jacketL: '#85878c', pants: '#4b4740', pantsD: '#36332e', boot: '#3a3632', bootD: '#2a2724', sole: '#1e1c1a', hair: '#2b2a24', hairL: '#3a3830', eye: '#e9ead8', ear: '#9fae86' };
export const ZOMB_S = { lean: 10, nSh: 82, fSh: 74, nEl: 8, fEl: 14, nHip: 6, fHip: -4, nKn: 8, fKn: 4, nod: -6 };
export const ZOMB_F = { lSh: 20, rSh: 24, lEl: 40, rEl: 30, lLeg: 4, rLeg: 6 };

// ---------- city skyline (flat rect towers, window grid) ----------
export function skylineAt(y, col, seed, o = {}) {
  const r = rng(seed), lit = o.lit ?? .25, wc = o.win || '#ffd98a', wd = o.winD || mix(col, '#000000', .2);
  for (let x = -M; x < W + M;) { const w = 70 + r() * 120, h = (o.hmin ?? 160) + r() * (o.hvar ?? 360); X.fillStyle = hgrad(x, x + w, [[0, mix(col, '#ffffff', .1)], [.6, col], [1, mix(col, '#000000', .18)]]); X.fillRect(x, y - h, w, h + 600); X.fillStyle = col;
    if (r() < .3) { X.fillRect(x + w * .3, y - h - 40, w * .4, 40); } if (r() < .25) { X.fillRect(x + w * .48, y - h - 90, 4, 50); }
    if (o.win !== false) for (let yy = y - h + 22; yy < y + 400; yy += 26) for (let xx = x + 12; xx < x + w - 14; xx += 20) { const on = r() < lit; X.fillStyle = on ? hexA(wc, .55 + r() * .4) : wd; X.fillRect(xx, yy, 9, 13); }
    x += w + 6 + r() * 20; }
}
export function smokeD(lt, x, y, h, a = .35, col = '#3a3a40', seed = 1) { const r = rng(seed); for (let i = 0; i < 9; i++) { const u = ((lt * .12 + i / 9) % 1), xx = x + Math.sin(u * 5 + seed) * 40 + u * 120, yy = y - u * h, rr2 = 30 + u * 110; X.fillStyle = rad(xx, yy, 0, rr2, [[0, hexA(col, a * (1 - u))], [1, hexA(col, 0)]]); X.fillRect(xx - rr2, yy - rr2, rr2 * 2, rr2 * 2); } }

// ---------- condo room back wall: wall + floor + big window with skyline + curtains ----------
export function roomBack(L, P, o = {}) {
  const fy = o.floorY ?? 1420, wx = o.winX ?? 560, ww = o.winW ?? 440, wy = o.winY ?? 520, wh = o.winH ?? 640;
  L.push({ Z: 60, draw() {
    X.fillStyle = vgrad(-M, fy, [[0, mix(P.wall, '#000000', .06)], [1, P.wall]]); X.fillRect(-M, -M, W + 2 * M, fy + M);
    // window: sky + far city
    X.save(); X.beginPath(); X.rect(wx, wy, ww, wh); X.clip(); X.fillStyle = vgrad(wy, wy + wh, [[0, P.sky[0]], [.6, P.sky[1]], [1, P.sky[2]]]); X.fillRect(wx, wy, ww, wh);
    skylineAt(wy + wh * .78, P.cityD, 11, { lit: o.lit ?? .05, hmin: 80, hvar: 200 }); skylineAt(wy + wh * .95, P.city, 12, { lit: o.lit ?? .05, hmin: 60, hvar: 160 });
    if (o.smoke) { smokeD(0, wx + ww * .3, wy + wh * .7, 300, .3, '#4a4648', 3); }
    X.restore();
    X.strokeStyle = P.trim; X.lineWidth = 16; X.strokeRect(wx, wy, ww, wh); X.lineWidth = 8; X.beginPath(); X.moveTo(wx + ww / 2, wy); X.lineTo(wx + ww / 2, wy + wh); X.stroke();
    X.fillStyle = P.trim; X.fillRect(wx - 30, wy + wh, ww + 60, 18);
    // curtains
    for (const [cx, sd] of [[wx - 30, -1], [wx + ww + 30, 1]]) { X.fillStyle = P.curtain; X.beginPath(); X.moveTo(cx - 70, wy - 60); X.lineTo(cx + 70, wy - 60); X.quadraticCurveTo(cx + 40 * -sd, wy + wh * .6, cx + 80 * -sd, wy + wh + 120); X.lineTo(cx - 80 * -sd + (sd > 0 ? 0 : 0), wy + wh + 120); X.closePath(); X.fill();
      X.strokeStyle = P.curtainD; X.lineWidth = 6; for (let i = -1; i <= 1; i++) { X.beginPath(); X.moveTo(cx + i * 36, wy - 60); X.quadraticCurveTo(cx + i * 30 - sd * 20, wy + wh * .6, cx + i * 40 - sd * 40, wy + wh + 120); X.stroke(); } }
    X.fillStyle = '#5a5048'; X.fillRect(wx - 140, wy - 72, ww + 280, 10);
    // wall frame picture + switch
    if (o.picture !== false) { X.fillStyle = P.trim; X.fillRect(140, 640, 220, 160); X.fillStyle = mix(P.curtain, P.wall, .3); X.fillRect(156, 656, 188, 128); X.fillStyle = mix(P.floor, P.wall, .2); X.beginPath(); X.moveTo(156, 784); X.lineTo(230, 700); X.lineTo(290, 750); X.lineTo(344, 690); X.lineTo(344, 784); X.closePath(); X.fill(); }
    // floor + baseboard
    X.fillStyle = vgrad(fy, H + M, [[0, P.floorD], [1, P.floor]]); X.fillRect(-M, fy, W + 2 * M, H + M - fy);
    X.fillStyle = hexA(o.lightCol || '#fff4dc', o.floorLight ?? .12); X.beginPath(); X.moveTo(wx, fy); X.lineTo(wx + ww, fy); X.lineTo(wx + ww + 220, H + M); X.lineTo(wx - 120, H + M); X.closePath(); X.fill();
    X.fillStyle = rad(wx + ww / 2, wy + wh / 2, 50, 900, [[0, hexA(o.lightCol || '#fff6e0', o.wallLight ?? .25)], [1, hexA(o.lightCol || '#fff6e0', 0)]]); X.fillRect(-M, -M, W + 2 * M, fy + M);
    if (o.rug !== false) { X.fillStyle = vgrad(fy + 160, fy + 420, [[0, mix(P.curtain, P.floor, .3)], [1, mix(P.curtain, '#000000', .25)]]); X.beginPath(); X.ellipse(540, fy + 300, 480, 110, 0, 0, 7); X.fill(); X.strokeStyle = hexA('#ffffff', .15); X.lineWidth = 6; X.beginPath(); X.ellipse(540, fy + 300, 440, 92, 0, 0, 7); X.stroke(); }
    X.strokeStyle = hexA('#000000', .12); X.lineWidth = 3; for (let i = -10; i < 20; i++) { X.beginPath(); X.moveTo(540 + i * 60, fy); X.lineTo(540 + i * 200, H + M); X.stroke(); }
    X.fillStyle = P.trim; X.fillRect(-M, fy - 22, W + 2 * M, 22);
  } });
}
// ---------- furniture ----------
export function sofaAt(x, y, s, col = '#7c8fa6') { const cD = mix(col, '#000000', .25), cL = mix(col, '#ffffff', .15); X.save(); X.translate(x, y); X.scale(s, s);
  shadowE(0, 0, 360, .3); X.fillStyle = vgrad(-300, -70, [[0, cL], [.5, col], [1, cD]]); rr(-340, -300, 680, 230, 40); X.fill(); X.fillStyle = vgrad(-170, -60, [[0, cL], [1, cD]]); rr(-300, -170, 600, 110, 26); X.fill(); X.fillStyle = cL; rr(-290, -168, 285, 30, 14); X.fill(); rr(5, -168, 285, 30, 14); X.fill();
  X.fillStyle = hgrad(-380, -290, [[0, cL], [1, cD]]); rr(-380, -220, 90, 190, 34); X.fill(); X.fillStyle = hgrad(290, 380, [[0, cL], [1, cD]]); rr(290, -220, 90, 190, 34); X.fill(); X.fillStyle = '#5a4434'; X.fillRect(-320, -30, 20, 30); X.fillRect(300, -30, 20, 30); X.restore(); }
export function sofaFront(x, y, s, col = '#7c8fa6') { const cD = mix(col, '#000000', .25), cL = mix(col, '#ffffff', .15); X.save(); X.translate(x, y); X.scale(s, s);
  X.fillStyle = vgrad(-170, -60, [[0, cL], [1, cD]]); rr(-300, -170, 600, 110, 26); X.fill(); X.fillStyle = vgrad(-80, -20, [[0, col], [1, mix(cD, '#000000', .2)]]); rr(-340, -80, 680, 60, 20); X.fill();
  X.fillStyle = hgrad(-380, -290, [[0, cL], [1, cD]]); rr(-380, -220, 90, 190, 34); X.fill(); X.fillStyle = hgrad(290, 380, [[0, cL], [1, cD]]); rr(290, -220, 90, 190, 34); X.fill(); X.fillStyle = '#5a4434'; X.fillRect(-320, -30, 20, 30); X.fillRect(300, -30, 20, 30); X.restore(); }
// seated girl on a frontal sofa: draw upper body only (clipped at the seat), the sofa front covers the rest
export function seatedFront(x, seatY, s, p, o, DIMS) { const st = DIMS.thigh + DIMS.shin + DIMS.ankH + 8; X.save(); X.beginPath(); X.rect(-2000, -2000, 6000, seatY + 2000 + 20); X.clip(); drawFront(x, seatY + st * s, s, p, Object.assign({ shadow: false }, o)); X.restore(); }
export function tableLamp(x, y, s, on) { X.save(); X.translate(x, y); X.scale(s, s); X.fillStyle = '#8a6a4a'; X.fillRect(-60, -160, 120, 160); X.fillStyle = '#6a4e36'; X.fillRect(-60, -160, 120, 14);
  X.fillStyle = '#3a3a3e'; X.fillRect(-4, -260, 8, 100); X.fillStyle = on ? '#f6e3b4' : '#9a9282'; X.beginPath(); X.moveTo(-50, -250); X.lineTo(50, -250); X.lineTo(70, -320); X.lineTo(-70, -320); X.closePath(); X.transform(1, 0, 0, 1, 0, 0); X.fill(); X.restore(); if (on) glowAt(x, y - 285 * s, 260 * s, '#ffd89a', .5); }
// TV on a low cabinet. scr: 'news' | 'off' | 'static'
export function tvAt(x, y, w, lt, scr = 'news', o = {}) { const h = w * .58; X.save(); X.translate(x, y);
  X.fillStyle = vgrad(0, 110, [[0, '#8a6a4c'], [1, '#54402e']]); X.fillRect(-w * .62, 0, w * 1.24, 110); X.fillStyle = '#54402e'; X.fillRect(-w * .62, 100, w * 1.24, 12); X.fillStyle = '#7a5c42'; for (const sd of [-1, 1]) X.fillRect(sd * w * .3 - 70, 26, 140, 60);
  X.fillStyle = '#18191d'; rr(-w / 2 - 12, -h - 40, w + 24, h + 24, 10); X.fill(); X.fillRect(-16, -18, 32, 18);
  const sx = -w / 2, sy = -h - 28; X.save(); X.beginPath(); X.rect(sx, sy, w, h); X.clip(); newsScreen(sx, sy, w, h, lt, scr, o); X.restore(); X.restore(); if (scr === 'news' && o.glow !== false) glowAt(x, y - h * .6, w * 1.2, '#9ec2ff', .18); }
export function newsScreen(sx, sy, w, h, lt, scr, o = {}) {
  if (scr === 'off') { X.fillStyle = '#0d0e12'; X.fillRect(sx, sy, w, h); X.fillStyle = 'rgba(255,255,255,.06)'; X.beginPath(); X.moveTo(sx + w * .55, sy); X.lineTo(sx + w * .75, sy); X.lineTo(sx + w * .4, sy + h); X.lineTo(sx + w * .2, sy + h); X.closePath(); X.fill(); return; }
  if (scr === 'static') { const r = rng(Math.floor(lt * 24)); for (let i = 0; i < 400; i++) { X.fillStyle = `rgba(255,255,255,${r() * .5})`; X.fillRect(sx + r() * w, sy + r() * h, 6, 3); } return; }
  const k = w / 600; X.fillStyle = vgrad(sy, sy + h, [[0, '#24324f'], [1, '#121a2c']]); X.fillRect(sx, sy, w, h);
  // city map with spreading red zones
  X.fillStyle = '#2f4166'; for (let i = 0; i < 8; i++) X.fillRect(sx + w * .5 + (i % 4) * 60 * k, sy + 40 * k + Math.floor(i / 4) * 70 * k, 50 * k, 60 * k);
  const g = clamp((lt + (o.t0 || 0)) / 3, 0, 1); for (const [ax, ay, r0] of [[.62, .32, 50], [.78, .45, 36], [.7, .22, 28]]) { const rr2 = r0 * k * (.4 + g * .9) * (1 + .05 * Math.sin(lt * 6)); X.fillStyle = 'rgba(230,60,50,.55)'; X.beginPath(); X.arc(sx + w * ax, sy + h * ay, rr2, 0, 7); X.fill(); }
  // anchor silhouette left
  X.fillStyle = '#3a4a6a'; X.fillRect(sx, sy + h * .62, w, h * .38); X.fillStyle = '#1d2436'; X.beginPath(); X.arc(sx + w * .26, sy + h * .4, 46 * k, 0, 7); X.fill(); rr(sx + w * .12, sy + h * .52, w * .28, h * .5, 30 * k); X.fill();
  // red breaking banner + ticker
  X.fillStyle = '#d23a2e'; X.fillRect(sx, sy + h * .7, w * .32, h * .13); X.fillStyle = '#f4efe4'; X.fillRect(sx + w * .32, sy + h * .7, w * .68, h * .13); X.fillStyle = '#16181d'; X.fillRect(sx, sy + h * .83, w, h * .1);
  X.font = `600 ${Math.round(30 * k)}px Kanit`; X.textAlign = 'center'; X.fillStyle = '#fff'; X.fillText('ข่าวด่วน', sx + w * .16, sy + h * .795);
  X.textAlign = 'left'; X.fillStyle = '#c42a20'; X.fillText(o.headline || 'ซอมบี้บุกเมือง', sx + w * .35, sy + h * .795);
  X.font = `500 ${Math.round(20 * k)}px Kanit`; X.fillStyle = '#f4efe4'; const tk = 'งดออกจากบ้าน · ปิดประตูหน้าต่าง · รอประกาศจากทางการ · '; const tw2 = X.measureText(tk).width; for (let i = -1; i < 3; i++) X.fillText(tk, sx + i * tw2 - (lt * 90 * k) % tw2, sy + h * .9);
  if (Math.floor(lt * 2) % 2 === 0) { X.fillStyle = '#d23a2e'; X.beginPath(); X.arc(sx + 30 * k, sy + 30 * k, 9 * k, 0, 7); X.fill(); } X.font = `600 ${Math.round(18 * k)}px Kanit`; X.fillStyle = '#fff'; X.fillText('LIVE', sx + 46 * k, sy + 37 * k); X.textAlign = 'center';
}
// ---------- apartment door (front view) ----------  o: num, shake (px), lock (0..1 bolt turned), chain (0..1), peep (glow), open
export function doorAt(x, y, w, h, o = {}) { const sh = o.shake || 0; X.save(); X.translate(x + sh, y);
  X.fillStyle = o.frame || '#d9cdb8'; X.fillRect(-w / 2 - 34, -h - 34, w + 68, h + 34); X.fillStyle = mix(o.frame || '#d9cdb8', '#000000', .2); X.fillRect(-w / 2 - 6, -h - 6, w + 12, h + 6);
  const dc = o.col || '#7a5a44', dD = mix(dc, '#000000', .25), dL = mix(dc, '#ffffff', .12); X.fillStyle = hgrad(-w / 2, w / 2, [[0, dL], [.5, dc], [1, dD]]); X.fillRect(-w / 2, -h, w, h);
  for (const [py, ph] of [[-h + 50, h * .38], [-h * .5, h * .38]]) { X.fillStyle = vgrad(py, py + ph, [[0, dD], [1, dc]]); X.fillRect(-w / 2 + 40, py, w - 80, ph); X.strokeStyle = hexA('#ffffff', .14); X.lineWidth = 4; X.beginPath(); X.moveTo(-w / 2 + 40, py + ph); X.lineTo(w / 2 - 40, py + ph); X.lineTo(w / 2 - 40, py); X.stroke(); X.strokeStyle = hexA('#000000', .28); X.beginPath(); X.moveTo(-w / 2 + 40, py + ph); X.lineTo(-w / 2 + 40, py); X.lineTo(w / 2 - 40, py); X.stroke(); }
  X.fillStyle = hexA('#ffffff', .07); X.fillRect(-w / 2, -h, w * .12, h);
  if (o.num) { X.fillStyle = '#c9a65a'; rr(-60, -h + 120 - 40, 120, 52, 8); X.fill(); txt(o.num, 0, -h + 120, 36, '#3a2a1a', 600); }
  if (o.peep !== undefined) { circle(0, -h * .62, 14, '#222'); circle(0, -h * .62, 8, o.peep ? '#ffe9b0' : '#555'); }
  const kx = w / 2 - 70, ky = -h * .48; X.fillStyle = rad(kx - 8, ky - 8, 2, 30, [[0, '#f4f0e6'], [1, '#9a9488']]); X.beginPath(); X.arc(kx, ky, 26, 0, 7); X.fill(); X.fillStyle = '#c8c2b4'; rr(kx - 70, ky - 12, 74, 24, 10); X.fill(); circle(kx, ky, 12, '#a8a294');
  // deadbolt (turns) + chain
  X.save(); X.translate(kx, ky - 110); circle(0, 0, 24, '#b8b2a4'); X.rotate((o.lock || 0) * Math.PI / 2); X.fillStyle = '#6a665e'; rr(-6, -18, 12, 36, 5); X.fill(); X.restore();
  if (o.chain !== undefined) { const k = o.chain, ex = kx - 160 + 120 * k; X.fillStyle = '#b8b2a4'; rr(w / 2 - 50, ky - 214, 40, 60, 6); X.fill(); rr(ex - 20, ky - 200, 40, 30, 6); X.fill(); X.strokeStyle = '#9a9488'; X.lineWidth = 6; X.beginPath(); X.moveTo(w / 2 - 30, ky - 190); X.quadraticCurveTo((w / 2 - 30 + ex) / 2, ky - 170 + 50 * (1 - k), ex, ky - 186); X.stroke(); }
  X.restore(); }
// ---------- corridor (one-point perspective) ----------  vp = vanishing point; o.n doors per side; o.dark; o.endShake fn
export function hallBack(L, P, o = {}) { const vx = o.vx ?? 540, vy = o.vy ?? 860, cw = o.ew ?? 150, ch = o.eh ?? 260; // end wall rect half sizes
  L.push({ Z: 40, draw() {
    const ex0 = vx - cw, ex1 = vx + cw, ey0 = vy - ch, ey1 = vy + ch * .9; const wallC = P.wall, wD = P.wallD;
    X.fillStyle = mix(wallC, '#ffffff', .08); X.beginPath(); X.moveTo(-M, -M); X.lineTo(W + M, -M); X.lineTo(ex1, ey0); X.lineTo(ex0, ey0); X.closePath(); X.fill(); // ceiling
    X.fillStyle = hgrad(-M, ex0, [[0, mix(wD, '#000000', .15)], [1, mix(wD, wallC, .6)]]); X.beginPath(); X.moveTo(-M, -M); X.lineTo(ex0, ey0); X.lineTo(ex0, ey1); X.lineTo(-M, H + M); X.closePath(); X.fill(); // left wall
    X.fillStyle = hgrad(ex1, W + M, [[0, mix(wD, wallC, .8)], [1, mix(wD, '#000000', .05)]]); X.beginPath(); X.moveTo(W + M, -M); X.lineTo(ex1, ey0); X.lineTo(ex1, ey1); X.lineTo(W + M, H + M); X.closePath(); X.fill(); // right wall
    X.fillStyle = vgrad(ey1, H, [[0, mix(o.carpet || '#7a4a44', '#000000', .3)], [1, o.carpet || '#7a4a44']]); X.beginPath(); X.moveTo(-M, H + M); X.lineTo(ex0, ey1); X.lineTo(ex1, ey1); X.lineTo(W + M, H + M); X.closePath(); X.fill(); // carpet
    X.strokeStyle = hexA('#e8c890', .25); X.lineWidth = 4; for (const f of [-.55, .55]) { X.beginPath(); X.moveTo(vx + f * cw * .8, ey1); X.lineTo(vx + f * 1400, H + M); X.stroke(); }
    X.fillStyle = vgrad(ey0, ey1, [[0, mix(wallC, '#ffffff', .1)], [1, mix(wallC, '#000000', .08)]]); X.fillRect(ex0, ey0, cw * 2, ey1 - ey0); // end wall
    // side doors (perspective trapezoids)
    const P2 = (u, yy, sd) => { const xEdge = sd < 0 ? -M * .2 : W + M * .2, xx = lerp(xEdge, sd < 0 ? ex0 : ex1, u); const yt = lerp(-M * .2, ey0, u), yb = lerp(H + M * .2, ey1, u); return [xx, lerp(yt, yb, yy)]; };
    for (const sd of [-1, 1]) for (const u0 of [.18, .48, .7, .84]) { const u1 = u0 + (1 - u0) * .12, a = P2(u0, .3, sd), b = P2(u1, .3, sd), c = P2(u1, 1, sd), d = P2(u0, 1, sd); X.fillStyle = vgrad(a[1], d[1], [[0, mix(o.doorCol || '#6c5040', '#ffffff', .08)], [1, mix(o.doorCol || '#6c5040', '#000000', .25)]]); X.beginPath(); X.moveTo(...a); X.lineTo(...b); X.lineTo(...c); X.lineTo(...d); X.closePath(); X.fill(); X.strokeStyle = hexA('#000000', .2); X.lineWidth = 3; X.stroke();
      const kn = P2(u0 + (u1 - u0) * .8, .66, sd); circle(kn[0], kn[1], 8 * (1 - u0 * .8), '#c8c2b4'); }
    // ceiling lights
    for (const u of [.15, .45, .7, .86]) { const yy = lerp(-M * .2, ey0, u) + 10, x0 = lerp(-M * .2, ex0, u) * .5 + lerp(W + M * .2, ex1, u) * .5, ww = lerp(300, 60, u); X.fillStyle = o.dark ? '#5a5e70' : '#fff6dc'; rr(x0 - ww / 2, yy, ww, 16 * (1 - u * .7), 6); X.fill(); }
    // skirting lines
    X.strokeStyle = hexA('#000000', .18); X.lineWidth = 3; X.beginPath(); X.moveTo(-M, H + M - 60); X.lineTo(ex0, ey1 - 4); X.moveTo(W + M, H + M - 60); X.lineTo(ex1, ey1 - 4); X.stroke();
  } });
  if (!o.dark) L.push({ Z: 40, op: 'screen', draw() { for (const u of [.15, .45, .7]) { const yy = lerp(-M * .2, vy - ch, u), ww = lerp(300, 60, u); glowAt(540, yy + 60, ww * 1.4, '#fff3d0', .22); } } });
}
// end-of-corridor door (drawn at the vanishing wall) with shake
export function endDoor(vx, vy, ch, shake = 0, col = '#6c5040') { const h = ch * 1.55, w = h * .45; X.save(); X.translate(vx + shake, vy + ch * .9); X.fillStyle = '#cfc3ae'; X.fillRect(-w / 2 - 8, -h - 8, w + 16, h + 8); X.fillStyle = col; X.fillRect(-w / 2, -h, w, h); X.strokeStyle = mix(col, '#000000', .3); X.lineWidth = 3; X.strokeRect(-w / 2 + 8, -h + 10, w - 16, h * .4); X.strokeRect(-w / 2 + 8, -h * .5, w - 16, h * .4); circle(w / 2 - 12, -h * .48, 5, '#c8c2b4'); X.restore(); }
// ---------- lift (front view) ----------  open 0..1, floor label, btn lit
export function liftAt(x, y, w, h, open, o = {}) { X.save(); X.translate(x, y);
  X.fillStyle = '#8a8e96'; X.fillRect(-w / 2 - 40, -h - 110, w + 80, h + 110); X.fillStyle = '#6e727a'; X.fillRect(-w / 2 - 10, -h - 10, w + 20, h + 10);
  // inside car
  X.fillStyle = o.inside || '#d8cdb4'; X.fillRect(-w / 2, -h, w, h); X.fillStyle = mix(o.inside || '#d8cdb4', '#000000', .2); X.fillRect(-w / 2, -h * .25, w, h * .25); X.fillStyle = '#fff3d0'; X.fillRect(-w / 2 + 20, -h + 10, w - 40, 14); if (open > .05) glowAt(0, -h * .5, w * .8, '#fff3d0', .35 * open);
  const dw = w / 2 * (1 - eIO(open) * .96); X.fillStyle = vgrad(-h, 0, [[0, '#c3c8d0'], [.5, '#a4aab4'], [1, '#c3c8d0']]); X.fillRect(-w / 2, -h, dw, h); X.fillRect(w / 2 - dw, -h, dw, h);
  X.strokeStyle = hexA('#ffffff', .4); X.lineWidth = 3; X.beginPath(); X.moveTo(-w / 2 + dw - 2, -h); X.lineTo(-w / 2 + dw - 2, 0); X.moveTo(w / 2 - dw + 2, -h); X.lineTo(w / 2 - dw + 2, 0); X.stroke();
  // floor display
  X.fillStyle = '#1a1c22'; rr(-80, -h - 92, 160, 64, 10); X.fill(); txt(o.floor || '8', 14, -h - 44, 44, '#ff8a3a', 600); X.fillStyle = '#ff8a3a'; X.beginPath(); X.moveTo(-50, -h - 52); X.lineTo(-34, -h - 72); X.lineTo(-18, -h - 52); X.closePath(); if (o.arrow !== false) X.fill();
  // call buttons on the right wall
  X.fillStyle = '#7a7e86'; rr(w / 2 + 70, -h * .55, 70, 140, 10); X.fill(); circle(w / 2 + 105, -h * .55 + 44, 20, o.btn ? '#ffb24a' : '#c9ccd2'); circle(w / 2 + 105, -h * .55 + 100, 20, '#c9ccd2'); if (o.btn) glowAt(w / 2 + 105, -h * .55 + 44, 60, '#ffb24a', .6);
  X.restore(); }
// ---------- condo tower facade ----------  floors counted from the bottom; hl = floor to highlight; litF(floor,i) -> bool
export function towerAt(x, y, w, floors, fh, o = {}) { X.save(); X.translate(x, y); const col = o.col || '#d8d0c2', cD = mix(col, '#000000', .25);
  X.fillStyle = hgrad(-w / 2, w / 2, [[0, mix(col, '#ffffff', .12)], [.7, col], [1, cD]]); X.fillRect(-w / 2, -floors * fh - 60, w, floors * fh + 60); X.fillStyle = cD; X.fillRect(w / 2 - w * .14, -floors * fh - 60, w * .14, floors * fh + 60);
  X.fillStyle = mix(col, '#000000', .1); X.fillRect(-w / 2 - 20, -floors * fh - 80, w + 40, 30);
  for (let f = 0; f < floors; f++) { const yy = -(f + 1) * fh; for (let i = 0; i < 4; i++) { const wx = -w / 2 + 30 + i * (w - 60) / 4, ww = (w - 60) / 4 - 24; const lit = o.litF ? o.litF(f + 1, i) : false;
      X.fillStyle = lit ? '#ffd98a' : vgrad(yy + 18, yy + fh - 26, [[0, mix(o.winCol || '#6f8098', '#ffffff', .25)], [1, mix(o.winCol || '#6f8098', '#000000', .2)]]); X.fillRect(wx, yy + 18, ww, fh - 44); if (!lit) { X.fillStyle = hexA('#ffffff', .12); X.beginPath(); X.moveTo(wx + ww * .2, yy + 18); X.lineTo(wx + ww * .45, yy + 18); X.lineTo(wx + ww * .15, yy + fh - 26); X.lineTo(wx, yy + fh - 26); X.closePath(); X.fill(); } if (lit) glowAt(wx + ww / 2, yy + fh / 2, ww * 1.4, '#ffd98a', .35); }
    X.fillStyle = mix(col, '#ffffff', .1); X.fillRect(-w / 2, yy + fh - 22, w, 10); X.strokeStyle = hexA('#3a3a40', .5); X.lineWidth = 3; X.beginPath(); for (let i = 0; i < 18; i++) { X.moveTo(-w / 2 + 10 + i * (w - 20) / 17, yy + fh - 22); X.lineTo(-w / 2 + 10 + i * (w - 20) / 17, yy + fh - 50); } X.stroke(); }
  if (o.hl) { const yy = -o.hl * fh; X.strokeStyle = '#ffd24a'; X.lineWidth = 6; X.setLineDash([16, 10]); X.strokeRect(-w / 2 - 14, yy + 4, w + 28, fh); X.setLineDash([]); }
  X.restore(); }
// ---------- zombies ----------  sil = dark silhouette; t drives the sway
export function zombie(x, y, s, t, o = {}) { const sw = Math.sin(t * 2.2 + (o.ph || 0)), view = o.view || 'side';
  if (view === 'side') { const p = Object.assign({}, ZOMB_S, { lean: ZOMB_S.lean + sw * 3, nSh: ZOMB_S.nSh + sw * 6, fSh: ZOMB_S.fSh - sw * 5, nod: -6 + sw * 4 }); const pp = o.walk != null ? Object.assign({}, walkS(o.walk), { lean: 12, nSh: p.nSh, fSh: p.fSh, nEl: 8, fEl: 12 }) : p;
    drawSide(x, y, s, pp, { dir: o.dir || 1, colors: o.colors ? Object.assign({}, ZC, o.colors) : ZC, zomb: true, sil: o.sil, shadow: o.shadow, t }); }
  else { const p = Object.assign({}, o.arms === false ? STAND_F : ZOMB_F, { yaw: o.yaw || 0 }); X.save(); X.translate(x, y); X.rotate(sw * .03); drawFront(0, 0, s, p, { colors: o.colors ? Object.assign({}, ZC, o.colors) : ZC, zomb: true, sil: o.sil, back: o.back, shadow: o.shadow, t }); X.restore(); }
}
// ---------- bathroom: tiles, tub, faucet ----------  level 0..1
export function bathBack(L, P, o = {}) { L.push({ Z: 50, draw() { const tc = o.tile || '#dfe7e6', tD = mix(tc, '#000000', .1); X.fillStyle = tc; X.fillRect(-M, -M, W + 2 * M, H + 2 * M); X.strokeStyle = tD; X.lineWidth = 3; for (let y = -M; y < H + M; y += 90) { X.beginPath(); X.moveTo(-M, y); X.lineTo(W + M, y); X.stroke(); } for (let x = -M; x < W + M; x += 90) { X.beginPath(); X.moveTo(x, -M); X.lineTo(x, H + M); X.stroke(); }
  X.fillStyle = mix(tc, '#5a6a70', .5); X.fillRect(-M, 1500, W + 2 * M, H); } }); }
export function tubAt(x, y, w, level, lt, o = {}) { const h = 300; X.save(); X.translate(x, y); shadowE(0, 0, w * .55, .25);
  X.fillStyle = vgrad(-h, 0, [[0, '#ffffff'], [.6, '#ecebe6'], [1, '#c9c6bd']]); rr(-w / 2, -h, w, h, 40); X.fill(); X.fillStyle = '#dcd8ce'; rr(-w / 2, -h, w, 36, 18); X.fill();
  if (level > 0) { X.save(); rr(-w / 2 + 26, -h + 36, w - 52, h - 60, 26); X.clip(); const wy = -h + 36 + (h - 60) * (1 - level); X.fillStyle = hexA('#6fb2d8', .85); X.beginPath(); X.moveTo(-w, 0); X.lineTo(-w, wy); for (let xx = -w / 2; xx <= w / 2; xx += 12) X.lineTo(xx, wy + Math.sin(xx * .05 + lt * 6) * 4); X.lineTo(w, 0); X.closePath(); X.fill(); X.fillStyle = hexA('#ffffff', .35); X.fillRect(-w / 2, wy - 2, w, 5); X.restore(); }
  X.fillStyle = '#e8e4da'; rr(-w / 2 + 6, -h + 40, w - 12, 30, 10); X.globalAlpha = level > 0 ? .0 : 1; X.fill(); X.globalAlpha = 1; X.restore(); }
export function faucetAt(x, y, s, flow, lt, len = 2000) { X.save(); X.translate(x, y); X.scale(s, s); X.fillStyle = '#c8ccd2'; rr(-20, -40, 40, 60, 8); X.fill(); rr(-90, -40, 110, 30, 14); X.fill(); X.fillStyle = '#a8aeb8'; rr(-100, -18, 30, 30, 8); X.fill(); X.fillStyle = '#d8dce2'; rr(-40, -70, 80, 24, 10); X.fill();
  if (flow > 0) { X.fillStyle = hexA('#8cc8ea', .85); const fw = 18 * flow + 3; X.fillRect(-85 - fw / 2, 12, fw, len); X.fillStyle = hexA('#ffffff', .5); X.fillRect(-85 - fw / 2 + 2, 12, 3, len); } else if (flow === 0 && lt != null) { const u = (lt % 1.2) / 1.2; X.fillStyle = '#8cc8ea'; X.beginPath(); X.ellipse(-85, 18 + eIO(u) * 220, 7, 10, 0, 0, 7); X.fill(); }
  X.restore(); }
export function bucketAt(x, y, s, col, level, lt = 0) { X.save(); X.translate(x, y); X.scale(s, s); shadowE(0, 0, 90, .25); X.fillStyle = hgrad(-80, 80, [[0, mix(col, '#ffffff', .25)], [.4, col], [1, mix(col, '#000000', .3)]]); X.beginPath(); X.moveTo(-80, -170); X.lineTo(80, -170); X.lineTo(64, 0); X.lineTo(-64, 0); X.closePath(); X.fill();
  X.fillStyle = mix(col, '#000000', .2); X.fillRect(-84, -176, 168, 16); if (level > 0) { X.fillStyle = hexA('#6fb2d8', .9); X.beginPath(); X.ellipse(0, -168, 76, 14, 0, 0, 7); X.globalAlpha = clamp(level * 3, 0, 1); X.fill(); X.globalAlpha = 1; }
  X.strokeStyle = mix(col, '#000000', .35); X.lineWidth = 6; X.beginPath(); X.arc(0, -170, 82, Math.PI * 1.05, Math.PI * 1.95); X.stroke(); X.restore(); }
// ---------- night city wide ----------
export function nightCity(L, P, o = {}) { L.push({ Z: 900, draw() { X.fillStyle = vgrad(-M, H, [[0, P.sky[0]], [.6, P.sky[1]], [1, P.sky[2]]]); X.fillRect(-M, -M, W + 2 * M, H + 2 * M); const r = rng(5); for (let i = 0; i < 120; i++) circle(r() * W, r() * 900, r() * 1.8 + .4, hexA('#ffffff', .2 + r() * .5)); circle(820, 300, 40, '#e8e6dc'); glowAt(820, 300, 200, '#a8b4d8', .3); } });
  L.push({ Z: 500, haze: [P.haze, .4], draw() { skylineAt(1050, '#161b2c', 21, { lit: o.lit ?? 0, hmin: 260, hvar: 420, winD: '#1c2236' }); } });
  L.push({ Z: 300, haze: [P.haze, .2], draw() { skylineAt(1250, '#10141f', 22, { lit: o.lit ?? 0, hmin: 300, hvar: 500, winD: '#161a28' }); } }); }
// ---------- cut-away diagram helpers ----------
export function shaftDiagram(x, y, lt, o = {}) { const w = 260, fh = 120, n = 9; X.save(); X.translate(x, y);
  X.fillStyle = '#2a3140'; X.fillRect(-w / 2 - 40, -n * fh - 40, w + 80, n * fh + 80); X.fillStyle = '#3a4356'; X.fillRect(-w / 2, -n * fh, w, n * fh);
  X.strokeStyle = '#56607a'; X.lineWidth = 3; for (let f = 1; f < n; f++) { X.beginPath(); X.moveTo(-w / 2 - 40, -f * fh); X.lineTo(-w / 2, -f * fh); X.moveTo(w / 2, -f * fh); X.lineTo(w / 2 + 40, -f * fh); X.stroke(); txt(String(f), -w / 2 - 70, -f * fh + 70, 30, '#8a94aa', 600); }
  X.strokeStyle = '#8a94aa'; X.lineWidth = 4; X.beginPath(); X.moveTo(-30, -n * fh); X.lineTo(-30, o.carY - 120); X.moveTo(30, -n * fh); X.lineTo(30, o.carY - 120); X.stroke();
  const cy = o.carY; X.fillStyle = o.dark ? '#4a5060' : '#d8cdb4'; X.fillRect(-w / 2 + 20, cy - 120, w - 40, 120); X.fillStyle = '#6e7686'; X.fillRect(-w / 2 + 20, cy - 126, w - 40, 10); X.restore(); }
export function pumpDiagram(x, y, lt, on, flowK = 1, tankLv = 1) { X.save(); X.translate(x, y); const w = 520, h = 1000;
  X.fillStyle = '#d8d0c2'; X.fillRect(-w / 2, -h, w, h); X.fillStyle = '#c4baa8'; for (let f = 1; f < 10; f++) X.fillRect(-w / 2, -f * 100, w, 8);
  for (let f = 0; f < 10; f++) for (let i = 0; i < 3; i++) { X.fillStyle = on ? '#8fa4bc' : '#4a5668'; X.fillRect(-w / 2 + 60 + i * 150, -f * 100 - 80, 100, 56); }
  // tank on roof
  X.fillStyle = '#5a7fa8'; rr(-150, -h - 150, 300, 140, 16); X.fill(); X.fillStyle = '#2f4a6a'; rr(-140, -h - 140, 280, 120, 12); X.fill(); X.fillStyle = '#6fb2d8'; rr(-140, -h - 140 + 120 * (1 - tankLv), 280, 120 * tankLv, 12); X.fill();
  // basement pump + pipe
  X.fillStyle = '#6a6458'; X.fillRect(-w / 2 - 60, 0, w + 120, 160); X.fillStyle = '#2e5a8a'; rr(140, 30, 140, 100, 14); X.fill(); circle(210, 80, 36, on ? '#4f9ad8' : '#3a4a5a');
  if (on) { X.save(); X.translate(210, 80); X.rotate(lt * 8); X.strokeStyle = '#fff'; X.lineWidth = 5; for (let i = 0; i < 3; i++) { X.rotate(Math.PI * 2 / 3); X.beginPath(); X.moveTo(0, 0); X.lineTo(26, 0); X.stroke(); } X.restore(); }
  X.strokeStyle = '#3a5f8a'; X.lineWidth = 24; X.lineCap = 'butt'; X.beginPath(); X.moveTo(210, 30); X.lineTo(210, -h - 60); X.lineTo(150, -h - 60); X.stroke();
  if (flowK > 0) { X.strokeStyle = '#8fd0f2'; X.lineWidth = 10; X.setLineDash([18, 22]); X.lineDashOffset = lt * 160; X.globalAlpha = flowK; X.beginPath(); X.moveTo(210, 30); X.lineTo(210, -h - 60); X.lineTo(150, -h - 60); X.stroke(); X.setLineDash([]); X.globalAlpha = 1; }
  X.restore(); }
