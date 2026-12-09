// Detailed street + living-room pieces for the zombie clip (news street, side sofa, TV seen from the side)
import { M, glowAt, shadowE, hexA, mix } from '../flat.js';

const lt_ = (c, k) => mix(c, '#ffffff', k), dk = (c, k) => mix(c, '#000000', k);

// ---------- Thai shophouse row: ground y, units of width w, seed ----------
const FAC = ['#d9cbb0', '#c7b39a', '#b9c3bc', '#d6bfa4', '#cdc5b6', '#c9a98e', '#bfc8cf'];
const SIGNS = [['ร้านทอง', '#c8332b'], ['ข้าวมันไก่', '#2f6f5a'], ['ซ่อมมือถือ', '#2b4f8a'], ['ขายยา', '#3f7a3a'], ['ก๋วยเตี๋ยว', '#b5532a'], ['เครื่องเขียน', '#6a4a8a'], ['มินิมาร์ท', '#2a6b8c'], ['ร้านตัดผม', '#8a3a4a']];
export function shophouseRow(y, w, seed, o = {}) { const r = rng(seed), floors = o.floors ?? 3, fh = 128;
  for (let x = -M - 40, i = 0; x < W + M; x += w, i++) { const col = FAC[Math.floor(r() * FAC.length)], top = y - 190 - floors * fh - 40, sg = SIGNS[Math.floor(r() * SIGNS.length)];
    // facade with vertical light gradient + rain stains
    X.fillStyle = vgrad(top, y, [[0, lt_(col, .12)], [.7, col], [1, dk(col, .14)]]); X.fillRect(x, top, w, y - top);
    for (let k = 0; k < 4; k++) { const sx = x + 10 + r() * (w - 20); X.fillStyle = vgrad(top, top + 260, [[0, hexA('#3a3026', .12)], [1, hexA('#3a3026', 0)]]); X.fillRect(sx, top + 10, 6 + r() * 10, 260); }
    // parapet + roof tank
    X.fillStyle = dk(col, .18); X.fillRect(x - 2, top - 14, w + 4, 20); if (r() < .4) { X.fillStyle = hgrad(x + w * .55, x + w * .85, [[0, '#d8dde2'], [1, '#8f979f']]); rr(x + w * .55, top - 80, w * .3, 66, 14); X.fill(); X.fillStyle = '#6f777f'; X.fillRect(x + w * .58, top - 18, 6, 6); }
    // upper floors
    for (let f = 0; f < floors; f++) { const fy = y - 190 - (f + 1) * fh; X.fillStyle = vgrad(fy + fh - 12, fy + fh + 8, [[0, dk(col, .1)], [1, dk(col, .35)]]); X.fillRect(x, fy + fh - 10, w, 14);
      const bal = r() < .35, ww = w - 60, wx = x + 30, wy = fy + 22, wh = fh - 52;
      X.fillStyle = vgrad(wy, wy + wh, [[0, '#5d6c7c'], [1, '#2c3440']]); X.fillRect(wx, wy, ww, wh); X.fillStyle = hexA('#ffffff', .14); X.beginPath(); X.moveTo(wx + ww * .2, wy); X.lineTo(wx + ww * .45, wy); X.lineTo(wx + ww * .25, wy + wh); X.lineTo(wx, wy + wh); X.closePath(); X.fill();
      X.strokeStyle = lt_(col, .3); X.lineWidth = 5; X.strokeRect(wx, wy, ww, wh); X.lineWidth = 3; X.strokeStyle = hexA('#2a2a2a', .55); for (let gx = wx + 14; gx < wx + ww; gx += 14) { X.beginPath(); X.moveTo(gx, wy); X.lineTo(gx, wy + wh); X.stroke(); } X.beginPath(); X.moveTo(wx, wy + wh / 2); X.lineTo(wx + ww, wy + wh / 2); X.stroke();
      if (bal) { X.fillStyle = dk(col, .25); X.fillRect(x + 14, fy + fh - 40, w - 28, 8); X.strokeStyle = dk(col, .4); X.lineWidth = 3; for (let bx = x + 18; bx < x + w - 14; bx += 12) { X.beginPath(); X.moveTo(bx, fy + fh - 40); X.lineTo(bx, fy + fh - 10); X.stroke(); } if (r() < .6) { X.fillStyle = '#7a8c5a'; X.beginPath(); X.ellipse(x + 40, fy + fh - 50, 22, 16, 0, 0, 7); X.fill(); } if (r() < .5) { X.fillStyle = ['#d8655a', '#e7dfcf', '#4f88b9'][f % 3]; X.fillRect(x + w * .5, fy + fh - 66, 34, 28); } }
      if (r() < .55) { const ax = r() < .5 ? x + 6 : x + w - 62; X.fillStyle = vgrad(fy + 40, fy + 80, [[0, '#eeeeea'], [1, '#b8b8b2']]); rr(ax, fy + 36, 56, 42, 4); X.fill(); X.strokeStyle = '#8a8a86'; X.lineWidth = 2; X.beginPath(); X.arc(ax + 30, fy + 57, 13, 0, 7); X.stroke(); X.beginPath(); X.moveTo(ax + 28, fy + 78); X.lineTo(ax + 28, fy + 110); X.stroke(); } }
    // shop sign band
    const sy = y - 220; X.fillStyle = vgrad(sy, sy + 46, [[0, lt_(sg[1], .15)], [1, dk(sg[1], .2)]]); X.fillRect(x + 6, sy, w - 12, 46); X.save(); X.font = `600 ${Math.min(32, w / sg[0].length * 1.7)}px Kanit`; X.fillStyle = '#fff'; X.textAlign = 'center'; X.fillText(sg[0], x + w / 2, sy + 34); X.restore();
    // ground floor: shutter (closed / half open / open-dark)
    const gy = y - 170, st = r(); X.fillStyle = vgrad(gy, y, [[0, '#a5a9ad'], [1, '#6e7276']]); X.fillRect(x + 10, gy, w - 20, 170);
    const open = st < .3 ? 1 : st < .6 ? .5 : 0; if (open > 0) { X.fillStyle = vgrad(gy, y, [[0, '#1c1a18'], [1, '#2e2a26']]); X.fillRect(x + 10, gy + 170 * (1 - open), w - 20, 170 * open); X.fillStyle = hexA('#d8c8a0', .12); X.fillRect(x + 30, y - 60, w - 60, 10); }
    X.strokeStyle = hexA('#4a4e52', .5); X.lineWidth = 2; for (let sy2 = gy + 6; sy2 < y - 170 * open; sy2 += 9) { X.beginPath(); X.moveTo(x + 10, sy2); X.lineTo(x + w - 10, sy2); X.stroke(); }
    // awning
    if (r() < .6) { const ac = ['#3a7a6a', '#c8553a', '#2f5f8a', '#c9a23a'][Math.floor(r() * 4)]; X.save(); X.beginPath(); X.moveTo(x + 4, gy - 4); X.lineTo(x + w - 4, gy - 4); X.lineTo(x + w + 10, gy + 36); X.lineTo(x - 10, gy + 36); X.closePath(); X.clip(); X.fillStyle = vgrad(gy, gy + 36, [[0, lt_(ac, .1)], [1, dk(ac, .25)]]); X.fillRect(x - 20, gy - 10, w + 40, 60); X.fillStyle = hexA('#ffffff', .5); for (let k = x - 20; k < x + w + 20; k += 36) X.fillRect(k, gy - 10, 16, 60); X.restore(); }
    // pilaster
    X.fillStyle = hgrad(x, x + 12, [[0, dk(col, .28)], [1, dk(col, .08)]]); X.fillRect(x, top, 12, y - top);
  }
}
// ---------- power poles + sagging cable bundles ----------
export function polesWires(y, xs, h = 900, seed = 3) { const r = rng(seed), tops = xs.map(x => [x, y - h]);
  X.strokeStyle = '#1e1f22'; for (let k = 0; k < 9; k++) { X.lineWidth = 2 + r() * 2.5; const dy = k * 9 + r() * 6; X.beginPath(); X.moveTo(-M, tops[0][1] + 60 + dy); for (let i = 0; i < tops.length; i++) { const [tx, ty] = tops[i], px = i ? tops[i - 1][0] : -M; X.quadraticCurveTo((px + tx) / 2, ty + 130 + dy + r() * 40, tx, ty + 60 + dy); } X.quadraticCurveTo((tops[tops.length - 1][0] + W + M) / 2, tops[0][1] + 190 + dy, W + M, tops[0][1] + 70 + dy); X.stroke(); }
  for (const [tx, ty] of tops) { X.fillStyle = hgrad(tx - 16, tx + 16, [[0, '#cfcac0'], [.5, '#a9a49a'], [1, '#77736b']]); X.beginPath(); X.moveTo(tx - 12, ty); X.lineTo(tx + 12, ty); X.lineTo(tx + 18, y); X.lineTo(tx - 18, y); X.closePath(); X.fill();
    X.fillStyle = '#5a5650'; X.fillRect(tx - 70, ty + 40, 140, 10); X.fillRect(tx - 60, ty + 110, 120, 9); X.fillStyle = vgrad(ty + 150, ty + 250, [[0, '#9aa0a6'], [1, '#5e646a']]); rr(tx + 14, ty + 150, 54, 100, 8); X.fill();
    X.fillStyle = '#e9e2cf'; X.fillRect(tx - 16, y - 420, 32, 60); X.fillStyle = '#c8332b'; X.fillRect(tx - 16, y - 400, 32, 10); }
}
// ---------- side-view vehicle: type 'sedan' | 'pickup'; y = ground; dir 1 faces right ----------
export function carSide(x, y, s, col, o = {}) { const dir = o.dir || 1, pk = o.type === 'pickup'; X.save(); X.translate(x, y); X.rotate(o.rot || 0); X.scale(s * dir, s);
  shadowE(0, 0, 260, .45);
  const body = new Path2D(); if (!pk) { body.moveTo(-232, -30); body.lineTo(-238, -72); body.quadraticCurveTo(-232, -96, -196, -98); body.lineTo(-150, -102); body.quadraticCurveTo(-110, -158, -80, -162); body.lineTo(52, -162); body.quadraticCurveTo(80, -160, 132, -104); body.lineTo(208, -92); body.quadraticCurveTo(238, -86, 240, -60); body.lineTo(234, -30); body.closePath(); }
  else { body.moveTo(-236, -30); body.lineTo(-238, -104); body.lineTo(-60, -104); body.lineTo(-56, -166); body.lineTo(58, -166); body.quadraticCurveTo(84, -162, 132, -106); body.lineTo(208, -94); body.quadraticCurveTo(240, -88, 242, -60); body.lineTo(236, -30); body.closePath(); }
  X.fillStyle = vgrad(-166, -26, [[0, lt_(col, .35)], [.35, lt_(col, .08)], [.62, col], [1, dk(col, .35)]]); X.fill(body);
  X.fillStyle = vgrad(-60, -26, [[0, dk(col, .2)], [1, dk(col, .5)]]); X.fillRect(-236, -58, 476, 30);
  X.strokeStyle = hexA('#ffffff', .35); X.lineWidth = 3; X.beginPath(); X.moveTo(-226, -86); X.lineTo(204, -84); X.stroke();
  // glass
  const gl = new Path2D(); if (!pk) { gl.moveTo(-140, -106); gl.quadraticCurveTo(-104, -150, -80, -152); gl.lineTo(50, -152); gl.quadraticCurveTo(72, -150, 118, -106); gl.closePath(); } else { gl.moveTo(-48, -108); gl.lineTo(-46, -156); gl.lineTo(54, -156); gl.quadraticCurveTo(76, -152, 118, -108); gl.closePath(); }
  X.fillStyle = vgrad(-156, -104, [[0, '#7c93a8'], [1, '#26313c']]); X.fill(gl); X.save(); X.clip(gl); X.fillStyle = hexA('#ffffff', .22); X.beginPath(); X.moveTo(-20, -170); X.lineTo(20, -170); X.lineTo(-30, -100); X.lineTo(-70, -100); X.closePath(); X.fill(); X.restore();
  X.fillStyle = col; X.fillRect(pk ? 4 : -22, -154, 10, 50);
  // doors + handles + mirror
  X.strokeStyle = dk(col, .45); X.lineWidth = 2.5; X.beginPath(); if (!pk) { X.moveTo(-146, -102); X.lineTo(-146, -34); } X.moveTo(-18, -104); X.lineTo(-20, -34); X.moveTo(118, -104); X.lineTo(112, -34); X.stroke();
  X.fillStyle = dk(col, .4); rr(-6, -86, 24, 6, 3); X.fill(); if (!pk) { rr(-132, -86, 24, 6, 3); X.fill(); } X.fillStyle = dk(col, .2); rr(100, -118, 24, 14, 5); X.fill();
  if (pk) { X.fillStyle = dk(col, .3); X.fillRect(-236, -112, 176, 10); X.strokeStyle = dk(col, .45); X.beginPath(); X.moveTo(-200, -102); X.lineTo(-200, -40); X.stroke(); }
  // lights
  X.fillStyle = vgrad(-84, -64, [[0, '#fffbe8'], [1, '#e8d8a8']]); rr(216, -84, 22, 18, 6); X.fill(); X.fillStyle = vgrad(-96, -70, [[0, '#ff7a6a'], [1, '#a82a22']]); rr(-240, -96, 14, 26, 5); X.fill();
  if (o.hazard) { glowAt(226, -76, 60, '#ffb24a', o.hazard); glowAt(-234, -84, 60, '#ffb24a', o.hazard); }
  // wheels
  for (const wx of [-150, 152]) { X.fillStyle = '#16171a'; X.beginPath(); X.arc(wx, -32, 50, Math.PI, 0); X.fill(); X.fillStyle = rad(wx - 8, -40, 4, 42, [[0, '#3a3b40'], [1, '#101114']]); X.beginPath(); X.arc(wx, -32, 40, 0, 7); X.fill(); X.fillStyle = rad(wx - 5, -37, 2, 24, [[0, '#f0f2f4'], [1, '#8a9098']]); X.beginPath(); X.arc(wx, -32, 23, 0, 7); X.fill(); X.strokeStyle = '#6a7078'; X.lineWidth = 3; for (let k = 0; k < 5; k++) { const a = k * 1.2566 + (o.spin || 0); X.beginPath(); X.moveTo(wx, -32); X.lineTo(wx + Math.cos(a) * 21, -32 + Math.sin(a) * 21); X.stroke(); } circle(wx, -32, 6, '#4a4f56'); }
  // crash damage
  if (o.crash) { X.fillStyle = dk(col, .3); X.beginPath(); X.moveTo(200, -94); X.lineTo(214, -120); X.lineTo(150, -128); X.lineTo(132, -104); X.closePath(); X.fill(); X.strokeStyle = dk(col, .55); X.lineWidth = 3; X.beginPath(); X.moveTo(222, -80); X.lineTo(232, -68); X.lineTo(224, -56); X.lineTo(236, -44); X.stroke(); X.fillStyle = hexA('#dfe8ee', .6); X.beginPath(); X.moveTo(70, -150); X.lineTo(84, -130); X.lineTo(64, -122); X.closePath(); X.fill(); }
  X.restore(); }
// ---------- fallen scooter ----------
export function scooterDown(x, y, s, col = '#3a6fa8') { X.save(); X.translate(x, y); X.scale(s, s); shadowE(0, 0, 130, .35); X.rotate(-.08);
  for (const wx of [-90, 92]) { X.fillStyle = '#15161a'; X.beginPath(); X.ellipse(wx, -18, 34, 12, 0, 0, 7); X.fill(); X.fillStyle = '#9aa0a8'; X.beginPath(); X.ellipse(wx, -18, 14, 5, 0, 0, 7); X.fill(); }
  X.fillStyle = vgrad(-70, -10, [[0, lt_(col, .3)], [1, dk(col, .3)]]); X.beginPath(); X.moveTo(-120, -20); X.quadraticCurveTo(-110, -64, -40, -60); X.lineTo(60, -50); X.quadraticCurveTo(110, -60, 128, -30); X.lineTo(110, -12); X.lineTo(-110, -10); X.closePath(); X.fill();
  X.fillStyle = '#2a2a2e'; rr(-80, -74, 90, 18, 8); X.fill(); X.strokeStyle = '#2a2a2e'; X.lineWidth = 6; X.beginPath(); X.moveTo(100, -46); X.lineTo(150, -100); X.lineTo(176, -92); X.stroke(); X.restore(); }
// ---------- red plastic stool, trash bag, paper ----------
export function stool(x, y, s, a = 0) { X.save(); X.translate(x, y); X.rotate(a); X.scale(s, s); X.fillStyle = vgrad(-60, 0, [[0, '#e8574a'], [1, '#a52a22']]); X.beginPath(); X.moveTo(-34, -60); X.lineTo(34, -60); X.lineTo(44, 0); X.lineTo(-44, 0); X.closePath(); X.fill(); X.fillStyle = '#f07a6a'; X.fillRect(-36, -64, 72, 8); X.fillStyle = hexA('#000000', .25); X.beginPath(); X.ellipse(0, -26, 14, 10, 0, 0, 7); X.fill(); X.restore(); }
export function trashBag(x, y, s) { X.save(); X.translate(x, y); X.scale(s, s); shadowE(0, 0, 60, .3); X.fillStyle = rad(-14, -50, 6, 70, [[0, '#4a4f58'], [1, '#15171b']]); X.beginPath(); X.ellipse(0, -36, 52, 40, 0, 0, 7); X.fill(); X.fillStyle = '#15171b'; X.beginPath(); X.moveTo(-8, -74); X.lineTo(8, -74); X.lineTo(14, -96); X.lineTo(-12, -94); X.closePath(); X.fill(); X.restore(); }
export function papers(seed, n, x0, x1, y0, y1) { const r = rng(seed); for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0); X.save(); X.translate(x, y); X.rotate(r() * 3); X.fillStyle = hexA('#f2eee4', .8); X.fillRect(-12, -8, 24, 16); X.restore(); } }
export function trafficLight(x, y, s, lit = 'red') { X.save(); X.translate(x, y); X.scale(s, s); X.fillStyle = hgrad(-8, 8, [[0, '#8a8e94'], [1, '#4a4e54']]); X.fillRect(-8, -720, 16, 720); X.fillRect(-8, -720, 220, 14);
  X.fillStyle = vgrad(-720, -560, [[0, '#3a3d42'], [1, '#1d1f22']]); rr(150, -716, 56, 160, 10); X.fill(); [['#e23a2e', -690], ['#e2a93b', -636], ['#3aa05a', -582]].forEach(([c, yy], i) => { const on = ['red', 'yel', 'grn'][i] === lit; circle(178, yy, 18, on ? c : dk(c, .65)); if (on) glowAt(178, yy, 60, c, .5); }); X.restore(); }

// ---------- living room: sofa seen from the side (back on the left), y = floor ----------
export function sofaSide(x, y, s, col = '#6f8299') { const cD = dk(col, .28), cL = lt_(col, .15); X.save(); X.translate(x, y); X.scale(s, s); shadowE(60, 0, 230, .3);
  X.fillStyle = '#4e3a2c'; X.fillRect(-120, -26, 16, 26); X.fillRect(236, -26, 16, 26);
  X.fillStyle = vgrad(-80, -20, [[0, col], [1, cD]]); rr(-130, -84, 390, 62, 16); X.fill();                 // base
  X.fillStyle = vgrad(-136, -78, [[0, cL], [.6, col], [1, cD]]); rr(-104, -138, 360, 64, 26); X.fill();     // seat cushion
  X.save(); X.translate(-110, -110); X.rotate(-.12); X.fillStyle = hgrad(-50, 60, [[0, cD], [.5, col], [1, cL]]); rr(-54, -250, 104, 260, 40); X.fill(); X.restore();   // backrest
  X.fillStyle = hgrad(220, 290, [[0, cL], [1, cD]]); rr(214, -190, 72, 170, 30); X.fill();                // far armrest
  X.fillStyle = hexA('#ffffff', .12); rr(-96, -134, 330, 10, 5); X.fill();
  X.restore(); }
export function sofaSideArmFront(x, y, s, col = '#6f8299') { } // (kept for API symmetry)
// cushion propped behind her back
export function cushion(x, y, s, col = '#d7b56d') { X.save(); X.translate(x, y); X.rotate(-.25); X.scale(s, s); X.fillStyle = rad(-10, -10, 4, 80, [[0, lt_(col, .2)], [1, dk(col, .25)]]); rr(-50, -60, 100, 120, 30); X.fill(); X.restore(); }
// ---------- TV on a cabinet, turned to face LEFT (toward the sofa); we see its 3/4 side ----------
export function tvFacingLeft(x, y, w, lt, o = {}) { const h = w * .58, k = .38; X.save(); X.translate(x, y);
  X.fillStyle = vgrad(0, 120, [[0, '#8a6a4c'], [1, '#54402e']]); X.beginPath(); X.moveTo(-w * .5, 0); X.lineTo(w * .55, -20); X.lineTo(w * .62, 100); X.lineTo(-w * .46, 120); X.closePath(); X.fill();
  X.fillStyle = '#9a7a5a'; X.beginPath(); X.moveTo(-w * .5, 0); X.lineTo(w * .55, -20); X.lineTo(w * .45, -50); X.lineTo(-w * .58, -26); X.closePath(); X.fill();
  X.fillStyle = '#18191d'; X.fillRect(-14, -54, 28, 26);
  // screen face (narrow trapezoid, near edge on the left is taller)
  const sx0 = -w * k * .5, sx1 = w * k * .5, pts = [[sx0, -h - 70], [sx1, -h - 40], [sx1, -60], [sx0, -40]];
  X.fillStyle = '#121317'; X.beginPath(); X.moveTo(pts[0][0] - 10, pts[0][1] - 10); X.lineTo(pts[1][0] + 14, pts[1][1] - 8); X.lineTo(pts[2][0] + 14, pts[2][1] + 8); X.lineTo(pts[3][0] - 10, pts[3][1] + 10); X.closePath(); X.fill();
  X.fillStyle = hgrad(sx1, sx1 + 40, [[0, '#2a2c32'], [1, '#0e0f12']]); X.beginPath(); X.moveTo(sx1 + 14, pts[1][1] - 8); X.lineTo(sx1 + 44, pts[1][1] + 4); X.lineTo(sx1 + 44, pts[2][1] - 4); X.lineTo(sx1 + 14, pts[2][1] + 8); X.closePath(); X.fill();
  X.save(); X.beginPath(); X.moveTo(...pts[0]); X.lineTo(...pts[1]); X.lineTo(...pts[2]); X.lineTo(...pts[3]); X.closePath(); X.clip();
  X.fillStyle = vgrad(-h - 70, -40, [[0, '#2d4068'], [1, '#141c30']]); X.fillRect(sx0, -h - 80, sx1 - sx0, h + 60);
  X.fillStyle = hexA('#e23a2e', .8); X.fillRect(sx0, -120, sx1 - sx0, 30); const fl = .5 + .5 * Math.sin(lt * 9); X.fillStyle = hexA('#9ec2ff', .25 + fl * .15); X.fillRect(sx0, -h - 80, sx1 - sx0, h + 60);
  X.fillStyle = hexA('#d8655a', .7); X.beginPath(); X.arc(sx0 + (sx1 - sx0) * .6, -h * .7, 22, 0, 7); X.fill(); X.restore();
  X.restore();
  // blue light thrown toward the left (onto her)
  X.save(); X.globalCompositeOperation = 'screen'; X.fillStyle = hgrad(x - 700, x, [[0, 'rgba(110,150,230,0)'], [1, `rgba(110,150,230,${.16 + .05 * Math.sin(lt * 9)})`]]); X.beginPath(); X.moveTo(x - w * k * .5, y - h - 80); X.lineTo(x - 760, y - h - 300); X.lineTo(x - 760, y + 260); X.lineTo(x - w * k * .5, y - 30); X.closePath(); X.fill(); X.restore(); }
// coffee table seen from the front (for blurred foreground)
export function coffeeTable(x, y, s) { X.save(); X.translate(x, y); X.scale(s, s); X.fillStyle = vgrad(-120, -90, [[0, '#a07a56'], [1, '#6e4e34']]); rr(-300, -120, 600, 34, 10); X.fill(); X.fillStyle = '#5a3e2a'; X.fillRect(-270, -90, 20, 90); X.fillRect(250, -90, 20, 90);
  X.fillStyle = vgrad(-200, -120, [[0, '#f2efe8'], [1, '#c9c4b8']]); rr(-160, -196, 70, 78, 12); X.fill(); X.fillStyle = '#6a4a34'; X.beginPath(); X.ellipse(-125, -194, 30, 8, 0, 0, 7); X.fill(); X.strokeStyle = '#d9d4c8'; X.lineWidth = 10; X.beginPath(); X.arc(-86, -160, 20, -1.2, 1.2); X.stroke();
  X.fillStyle = '#2a2b30'; rr(60, -136, 120, 16, 6); X.fill(); X.restore(); }
