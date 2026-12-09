// ZOMBIE-CONDO shots A20-A36 + end card + covers (25.75 - 60.3 s)
import { M, camKeys, glowAt, shadowE, hexA, mix, toScr, eIO } from '../flat.js';
import { drawSide, drawFront, walkS, STAND_S, STAND_F, lerpP, breathe, headSide, headFront } from '../puppet.js';
import { hikerL, rings, redPulse } from '../common.js';
import { SIT } from './shotsA.js';
import { blurD, plant } from './zA.js';
import { DAY, NIGHTP, ZC, PDIM, sofaAt, sofaFront, seatedFront, roomBack, tableLamp, doorAt, hallBack, towerAt, zombie, skylineAt, nightCity, bathBack, tubAt, faucetAt, bucketAt, pumpDiagram } from './zkit.js';

const g = (o = {}) => Object.assign({ pack: false }, o);
const HUG = Object.assign({}, SIT, { lean: -2, nod: 14, nHT: [146, -168], fHT: [132, -160] });
const BCOL = ['#d8655a', '#4f88b9', '#e2a93b', '#6aa06a'];

// ---------------- A20 (25.75-27.40) "สิบโมง ไฟกะพริบ": low angle, ceiling lamp flickers above her worried face ----------------
const FLICK = [.45, .52, .64, .7, .85, .92, 1.02, 1.1, 1.3, 1.36];
const lightOn = (lt) => { for (let i = 0; i < FLICK.length - 1; i += 2) if (lt > FLICK[i] && lt < FLICK[i + 1]) return false; return true; };
export const A20 = { t0: 25.75, t1: 27.40, vig: .6,
  build() { const P = DAY, L = [];
    L.push({ Z: 50, draw() { X.fillStyle = vgrad(-M, H + M, [[0, mix(P.wall, '#ffffff', .1)], [.5, P.wall], [1, mix(P.wall, '#000000', .2)]]); X.fillRect(-M, -M, W + 2 * M, H + 2 * M); X.fillStyle = hexA('#000000', .06); X.beginPath(); X.moveTo(-M, 640); X.lineTo(W + M, 520); X.lineTo(W + M, 540); X.lineTo(-M, 660); X.closePath(); X.fill(); } });
    L.push({ Z: 30, dyn: (lt) => { const on = lightOn(lt); X.fillStyle = '#3a3a3e'; X.fillRect(746, -M, 8, M + 300); X.fillStyle = on ? vgrad(300, 420, [[0, '#fff8e0'], [1, '#e8d8b0']]) : vgrad(300, 420, [[0, '#a8a090'], [1, '#7a7466']]); X.beginPath(); X.moveTo(640, 420); X.lineTo(860, 420); X.lineTo(810, 300); X.lineTo(690, 300); X.closePath(); X.fill(); if (on) glowAt(750, 440, 520, '#fff0c0', .4); } });
    L.push(hikerL(14, P, [0, 500, 900, 1600], (lt) => drawFront(330, 2050, 2.0, Object.assign({}, STAND_F, { tilt: 6, yaw: .35 }), g({ expr: 'worry', t: lt, look: .9 })), .3));
    L.push({ Z: 10, dyn: (lt) => { if (!lightOn(lt)) { X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = 'rgba(10,14,30,.3)'; X.fillRect(0, 0, W, H); X.restore(); } } });
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, 0, .3], [1.65, 0, -30, .9]], lt, .3); }, dof: { top: .14, bot: .7 } };

// ---------------- A21 (27.40-28.40) "แล้วดับทั้งตึก": tower by day, the lit windows go dark floor by floor ----------------
export const A21 = { t0: 27.40, t1: 28.40, vig: .5,
  build() { const L = [];
    L.push({ Z: 400, draw() { X.fillStyle = vgrad(-M, H, [[0, '#6a7c96'], [1, '#c9bfae']]); X.fillRect(-M, -M, W + 2 * M, H + 2 * M); skylineAt(1500, '#8a92a0', 42, { lit: 0, hmin: 400, hvar: 500, winD: '#7a8290' }); } });
    L.push({ Z: 36, dyn: (lt) => { const cut = 12 - lt * 16; towerAt(540, 2000, 640, 12, 150, { col: '#d8d0c2', litF: (f, i) => f < cut && ((f * 7 + i * 3) % 5 < 3) }); } });
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, 0, .5], [1.0, 0, 40, .8]], lt, .2); }, dof: { top: .14, bot: .76 } };

// ---------------- A22 (28.40-31.00) "ตึกสูงใช้ปั๊มไฟฟ้า ดันน้ำขึ้นมา": cut-away, pump in the basement pushing water up ----------------
function pumpL(L, offAt) { L.push({ Z: 10, draw() { X.fillStyle = vgrad(-M, H + M, [[0, '#2a3450'], [1, '#141a28']]); X.fillRect(-M, -M, W + 2 * M, H + 2 * M); X.strokeStyle = 'rgba(255,255,255,.04)'; X.lineWidth = 2; for (let x = -M; x < W + M; x += 60) { X.beginPath(); X.moveTo(x, -M); X.lineTo(x, H + M); X.stroke(); } } }); }
export const A22 = { t0: 28.40, t1: 31.00, vig: .35, noAutoBlur: true,
  build() { const L = []; pumpL(L); L.push({ Z: 10, dyn: (lt) => pumpDiagram(500, 1500, lt, true, 1, 1) }); return { layers: L }; },
  cam(lt) { camKeys([[0, 120, 420, 1.6], [1.3, 60, 120, 1.0], [2.6, 0, 20, .4]], lt, .2); },
  ov(t, lt) { const [px, py] = toScr(710, 1580, 10), [tx, ty] = toScr(500, 1500 - 1080, 10); X.save(); X.globalAlpha = eIO(lt / .3); pill('ปั๊มน้ำไฟฟ้า', px, py + 140, 28, '#2e5a8a'); X.restore();
    if (lt > 1.2) { X.save(); X.globalAlpha = eIO((lt - 1.2) / .3); pill('ถังน้ำบนดาดฟ้า', tx + 330, ty + 60, 28, '#2f4a6a'); X.restore(); } }, dof: { top: .1, bot: .8, bloom: .1 } };

// ---------------- A23 (31.00-33.45) "ไฟดับ อีกไม่นาน น้ำก็หยุดไหล": roof tank close-up, pump X, tank drains ----------------
export const A23 = { t0: 31.00, t1: 33.45, vig: .35, noAutoBlur: true,
  build() { const L = []; pumpL(L); L.push({ Z: 10, dyn: (lt) => { const flow = 1 - eIO((lt - .2) / .7), tank = 1 - eIO((lt - .6) / 1.6) * .92; pumpDiagram(500, 1500, lt, false, flow, tank); const k = eIO(lt / .25); X.save(); X.globalAlpha = k; xmark(800, 1580, 40, C.red, 11); X.restore(); } }); return { layers: L }; },
  cam(lt) { camKeys([[0, 0, 300, 1.2], [.6, 0, 300, 1.2], [1.2, 0, -120, 1.6], [2.45, 0, -140, 1.9]], lt, .2); },
  ov(t, lt) { const [tx, ty] = toScr(500, 1500 - 1080, 10); if (lt > 1.4) { X.save(); X.globalAlpha = eIO((lt - 1.4) / .3); pill('น้ำกำลังหมด', tx + 280, ty + 60, 30, C.red); X.restore(); } }, dof: { top: .1, bot: .8, bloom: .1 } };

// ---------------- A24 (33.45-34.72) "คุณเปิดน้ำใส่อ่าง": high angle, hand turns the tap, water pours into the tub ----------------
export const A24 = { t0: 33.45, t1: 34.72, vig: .5,
  build() { const P = Object.assign({}, DAY, { amb: '#4a5a66', ambA: .1 }), L = []; bathBack(L, P);
    L.push({ Z: 26, dyn: (lt) => { const on = lt > .25; faucetAt(560, 640, 2.0, on ? clamp((lt - .25) / .2, 0, 1) : 0, null, 330); tubAt(560, 1500, 1000, .2 + eIO((lt - .3) / 1.0) * .25, lt); if (on) { X.fillStyle = hexA('#ffffff', .5); for (let i = 0; i < 6; i++) { const a = lt * 6 + i; circle(390 + Math.sin(a) * 40, 1230 + Math.cos(a * 1.3) * 10, 8, hexA('#ffffff', .5)); } } } });
    L.push({ Z: 14, dyn: (lt) => { const e = eIO(lt / .2), tw = lt > .2 ? Math.min(1, (lt - .2) / .2) * .3 : 0; X.save(); X.translate(660 + 300 * (1 - e), 520 - 200 * (1 - e)); X.rotate(.9 + tw); X.fillStyle = hgrad(-80, 80, [[0, '#eee2c8'], [1, '#a8946f']]); X.fillRect(-80, 80, 160, 700); X.fillStyle = rad(-10, 20, 10, 120, [[0, '#fbdcc4'], [1, '#d49c7c']]); X.beginPath(); X.ellipse(0, 20, 80, 100, 0, 0, 7); X.fill(); X.restore(); } });
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, 0, .5], [1.27, 0, 40, 1.0]], lt, .3); }, dof: { top: .14, bot: .74 } };

// ---------------- A25 (34.72-35.80) "ใส่ถังทุกใบ": low angle along a row of buckets filling, her blurred behind ----------------
export const A25 = { t0: 34.72, t1: 35.80, vig: .5,
  build() { const P = Object.assign({}, DAY, { amb: '#4a5a66', ambA: .1 }), L = []; bathBack(L, P, { tile: '#d8e2e0' });
    L.push(hikerL(40, P, [500, 200, 600, 1300], (lt) => blurD(5, () => drawSide(820, 1500, 1.2, Object.assign({}, STAND_S, { lean: 18, nHT: [160, -360], fHT: [140, -360] }), g({ dir: -1, expr: 'focus', t: lt }))), .2));
    L.push({ Z: 18, dyn: (lt) => { BCOL.forEach((c, i) => { const k = eIO((lt - i * .22) / .3); bucketAt(160 + i * 250, 1520 + (i % 2) * 40, 1.2 - i * .1, c, k, lt); if (k > 0 && k < 1) { X.fillStyle = hexA('#8cc8ea', .8); X.fillRect(160 + i * 250 - 8, 1100, 16, 220); } }); } });
    return { layers: L }; },
  cam(lt) { camKeys([[0, -40, 60, .5], [1.08, 40, 60, .9]], lt, .3); }, dof: { top: .16, bot: .74 } };

// ---------------- A26 (35.80-37.65) "ทันก่อนน้ำหยดสุดท้าย": macro, stream thins to a last drop ----------------
export const A26 = { t0: 35.80, t1: 37.65, vig: .6,
  build() { const L = [];
    L.push({ Z: 40, blur: 10, draw() { X.fillStyle = vgrad(-M, H + M, [[0, '#e4ecea'], [1, '#bccac8']]); X.fillRect(-M, -M, W + 2 * M, H + 2 * M); X.strokeStyle = '#c4cccb'; X.lineWidth = 4; for (let y = -M; y < H + M; y += 140) { X.beginPath(); X.moveTo(-M, y); X.lineTo(W + M, y); X.stroke(); } } });
    L.push({ Z: 20, dyn: (lt) => { const f = lt < .9 ? 1 - eIO(lt / .9) * .85 : -1; faucetAt(700, 640, 3.2, f > 0 ? f : 0, f > 0 ? null : (lt - .9), 900);
      X.fillStyle = vgrad(1460, H + M, [[0, hexA('#6fb2d8', .9)], [1, '#2f6a90']]); X.fillRect(-M, 1460, W + 2 * M, H); X.fillStyle = hexA('#ffffff', .35); X.fillRect(-M, 1460, W + 2 * M, 8);
      if (lt > .9) { const u = ((lt - .9) % 1.2) / 1.2; if (u > .8) { const r = (u - .8) / .2 * 120; X.strokeStyle = hexA('#ffffff', .6 * (1 - (u - .8) / .2)); X.lineWidth = 4; X.beginPath(); X.ellipse(428, 1470, r, r * .25, 0, 0, 7); X.stroke(); } } } });
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, 0, .5], [1.85, 0, 40, 1.3]], lt, .2); }, dof: { top: .14, bot: .72 } };

// ---------------- A27 (37.65-40.05) "พอตกกลางคืน / ทั้งเมืองมืดสนิท": dark city through her window, blurred frame + curtains ----------------
export const A27 = { t0: 37.65, t1: 40.05, vig: .6, noAutoBlur: true,
  build() { const P = NIGHTP, L = []; nightCity(L, P, { lit: 0 });
    L.push({ Z: 100, draw() { X.fillStyle = '#0a0d16'; X.fillRect(-M, 1500, W + 2 * M, H); skylineAt(1700, '#0b0e18', 23, { lit: 0, hmin: 200, hvar: 300, winD: '#11141f' }); } });
    L.push({ Z: 6, blur: 18, draw() { X.fillStyle = '#1a1e2c'; X.fillRect(-M, -M, W + 2 * M, 200 + M); X.fillRect(-M, 1640, W + 2 * M, 600); X.fillStyle = hgrad(-M, 200, [[0, '#141826'], [1, '#2c3644']]); X.fillRect(-M, -M, 200 + M, H + 2 * M); X.fillStyle = hgrad(900, W + M, [[0, '#2c3644'], [1, '#141826']]); X.fillRect(900, -M, 200 + M, H + 2 * M); X.fillStyle = '#2a3040'; X.fillRect(530, -M, 20, H + 2 * M); } });
    return { layers: L }; },
  cam(lt) { camKeys([[0, -30, 0, .3], [2.4, 30, -30, .9]], lt, .2); }, dof: { top: .14, bot: .7, haze: '#a8b8e8' } };

// ---------------- A28 (40.05-41.95) "มีห้องเดียว ที่ยังเปิดไฟ": tower at night, one lit window, target corners ----------------
const LITF = (f, i) => f === 5 && i === 2;
export const A28 = { t0: 40.05, t1: 41.95, vig: .6,
  build() { const P = NIGHTP, L = []; nightCity(L, P, { lit: 0 });
    L.push({ Z: 36, draw() { towerAt(540, 2050, 640, 12, 150, { col: '#3a4058', winCol: '#1a1f30', litF: LITF }); } });
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, 80, .3], [1.9, 60, 140, 1.4]], lt, .2); },
  ov(t, lt) { const wx = 540 - 320 + 30 + 2 * (580 / 4) + (580 / 4 - 24) / 2, wy = 2050 - 5 * 150 + 75, [x, y] = toScr(wx, wy, 36); if (lt > .35) { const k = eIO((lt - .35) / .3), w = 110 + 40 * (1 - k); X.save(); X.globalAlpha = k; X.strokeStyle = C.red; X.lineWidth = 7; for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { X.beginPath(); X.moveTo(x + sx * w, y + sy * w - sy * 40); X.lineTo(x + sx * w, y + sy * w); X.lineTo(x + sx * w - sx * 40, y + sy * w); X.stroke(); } X.restore(); } }, dof: { top: .14, bot: .74, haze: '#a8b8e8' } };

// street crowd seen from above
function street(L) { L.push({ Z: 60, draw() { X.fillStyle = vgrad(-M, H + M, [[0, '#1e2230'], [1, '#2a3040']]); X.fillRect(-M, -M, W + 2 * M, H + 2 * M); X.fillStyle = '#3a4050'; for (let x = -200; x < W + 200; x += 200) X.fillRect(x, 980, 110, 14); X.fillStyle = '#2c3242'; X.fillRect(-M, 240, W + 2 * M, 70); X.fillRect(-M, 1690, W + 2 * M, 80);
  X.save(); X.translate(820, 640); X.rotate(-.3); X.fillStyle = vgrad(-60, 50, [[0, '#6a4a48'], [1, '#3a2a2a']]); rr(-140, -60, 280, 110, 24); X.fill(); circle(-90, 50, 30, '#111'); circle(90, 50, 30, '#111'); X.restore(); } });
  L.push({ Z: 50, op: 'screen', draw() { glowAt(540, 900, 700, '#ffe2a0', .16); } }); }
// ---------------- A29 (41.95-43.70) "ไม่กี่นาที / เงาข้างล่าง": OTS from the window, her dark shape in the blurred foreground, crowd below ----------------
export const A29 = { t0: 41.95, t1: 43.70, vig: .65,
  build() { const P = Object.assign({}, NIGHTP, { amb: '#141a30', ambA: .55 }), L = []; street(L);
    L.push(hikerL(30, P, [-200, 200, 1500, 1700], (lt) => { const r = rng(9); for (let i = 0; i < 16; i++) { const x = 90 + r() * 900, y = 560 + r() * 1000, s = .3 + (y - 560) / 1000 * .14; zombie(x + Math.sin(lt * .7 + i) * 12, y, s, lt + i, { view: 'front', back: true, arms: false, ph: i }); } }, .9));
    L.push({ Z: 7, dyn: (lt) => blurD(8, () => { drawFront(100, 2650, 2.6, Object.assign({}, STAND_F, { yaw: .4 }), g({ back: 1, sil: '#0b0d14', shadow: false, t: lt })); X.fillStyle = '#121624'; X.fillRect(-M, -M, W + 2 * M, 160 + M); }) });
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, 0, .2], [1.75, 0, 20, .6]], lt, .3); }, dof: { top: .14, bot: .7, haze: '#a8b8e8' } };

// ---------------- A30 (43.70-45.70) "หันขึ้นมามองพร้อมกัน": closer on the crowd, faces turn up, pale eyes ----------------
export const A30 = { t0: 43.70, t1: 45.70, vig: .7,
  build() { const P = Object.assign({}, NIGHTP, { amb: '#141a30', ambA: .5 }), L = []; street(L);
    L.push(hikerL(20, P, [-200, 200, 1500, 1700], (lt) => { const r = rng(4); const list = []; for (let i = 0; i < 9; i++) list.push([120 + r() * 840, 700 + r() * 760, i]); list.sort((a, b) => a[1] - b[1]);
      for (const [x, y, i] of list) { const s = .62 + (y - 700) / 760 * .3, turned = lt > .1 + i * .06; zombie(x, y, s, lt + i, { view: 'front', back: !turned, arms: false, ph: i }); if (turned) { const R = PDIM.R, hy = y - s * (PDIM.thigh + PDIM.shin + PDIM.ankH + 8 + PDIM.torso + 4 + PDIM.neck + R * .95) + s * R * .1; for (const sd of [-1, 1]) glowAt(x + sd * R * .36 * s, hy, 22 * s, '#f4f4c8', .55); } } }, .85));
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, 0, .4], [2.0, 0, 0, 1.0]], lt, lt > .1 && lt < .6 ? 1.6 : .3); },
  ov(t, lt) { if (lt > .5) { X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = .5 + .5 * Math.sin(lt * 4); redPulse(lt, .5); X.restore(); } }, dof: { top: .14, bot: .72, haze: '#a8b8e8' } };

// ---------------- A31 (45.70-48.60) "คุณทำทุกอย่างถูกหมด / ยกเว้นเรื่องเดียว": dark room, hugging knees, buckets blurred in front ----------------
export const A31 = { t0: 45.70, t1: 48.60, vig: .65,
  build() { const P = Object.assign({}, NIGHTP, { ambA: .5 }), L = []; roomBack(L, P, { winX: 560, winW: 420, winY: 420, winH: 620, floorY: 1380, lit: 0, floorLight: .05, wallLight: .1, lightCol: '#a8b8e8', rug: false });
    L.push({ Z: 40, op: 'screen', draw() { X.fillStyle = hexA('#7a8ab8', .18); X.beginPath(); X.moveTo(560, 1040); X.lineTo(980, 1040); X.lineTo(1100, 1800); X.lineTo(300, 1800); X.closePath(); X.fill(); } });
    L.push(hikerL(18, P, [0, 500, 800, 1300], (lt) => drawSide(330, 1440, 1.35, breathe(HUG, lt, .6), g({ expr: 'worry', t: lt })), .8));
    L.push({ Z: 6, blur: 16, draw() { BCOL.forEach((c, i) => bucketAt(560 + i * 190, 1960 - (i % 2) * 40, 1.25, mix(c, '#1a2030', .55), .8)); } });
    return { layers: L }; },
  cam(lt) { camKeys([[0, -60, 60, .2], [2.9, -60, 80, 1.1]], lt, .2); }, dof: { top: .14, bot: .7, haze: '#a8b8e8' } };

// ---------------- A32 (48.60-50.25) "ตีสอง / มีเสียงเคาะประตู": close profile in the dark, her eyes snap open ----------------
export const A32 = { t0: 48.60, t1: 50.25, vig: .75,
  build() { const P = Object.assign({}, NIGHTP, { ambA: .5 }), L = [];
    L.push({ Z: 40, blur: 14, draw() { X.fillStyle = vgrad(-M, H + M, [[0, '#121726'], [1, '#1e2438']]); X.fillRect(-M, -M, W + 2 * M, H + 2 * M);
      X.save(); X.globalCompositeOperation = 'screen'; X.fillStyle = hgrad(560, 1000, [[0, 'rgba(0,0,0,0)'], [.5, 'rgba(110,130,190,.22)'], [1, 'rgba(0,0,0,0)']]); X.beginPath(); X.moveTo(620, -M); X.lineTo(980, -M); X.lineTo(760, H + M); X.lineTo(400, H + M); X.closePath(); X.fill(); X.restore(); } });
    L.push({ Z: 16, draw() { // pillow + mattress
      X.fillStyle = vgrad(1050, 1400, [[0, '#cfd6e8'], [1, '#7f89a6']]); rr(-80, 1080, 900, 300, 140); X.fill();
      X.fillStyle = vgrad(1300, 2000, [[0, '#59627e'], [1, '#2a3048']]); X.fillRect(-M, 1330, W + 2 * M, 900); } });
    L.push(hikerL(14, P, [-200, 100, 1300, 1700], (lt) => { X.save(); X.translate(470, 900); X.rotate(-Math.PI / 2 + .12); X.scale(4.4, 4.4); headFront(0, 0, PDIM.R, 0, 0, g({ expr: lt > .9 ? 'wide' : 'tired', t: lt })); X.restore(); }, .6));
    L.push({ Z: 12, draw() { // blanket pulled up to her chin, folds with gradient
      X.fillStyle = vgrad(950, 1900, [[0, '#7c86a8'], [.4, '#4f587a'], [1, '#262c44']]); X.beginPath(); X.moveTo(720, H + M); X.bezierCurveTo(700, 1300, 760, 1010, 880, 960); X.bezierCurveTo(980, 930, 1100, 940, W + M, 960); X.lineTo(W + M, H + M); X.closePath(); X.fill();
      X.strokeStyle = 'rgba(255,255,255,.08)'; X.lineWidth = 10; for (let k = 0; k < 3; k++) { X.beginPath(); X.moveTo(800 + k * 70, 1900); X.bezierCurveTo(820 + k * 70, 1500, 860 + k * 60, 1200, 940 + k * 50, 1000); X.stroke(); } } });
    L.push({ Z: 10, op: 'screen', dyn: (lt) => glowAt(820, 500, 600, '#8a9ad0', .18) });
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, 0, .2], [1.65, 0, -20, .7]], lt, lt > .9 && lt < 1.1 ? 2 : .2); }, dof: { top: .14, bot: .72, haze: '#a8b8e8' } };

// ---------------- A33 (50.25-52.05) "สามครั้ง": front door at night, light strip below, three knocks ----------------
export const KNOCK = [51.15, 51.45, 51.75];
const knockK = (t) => { let k = 0; for (const a of KNOCK) if (t > a && t < a + .18) k = 1 - (t - a) / .18; return k; };
export const A33 = { t0: 50.25, t1: 52.05, vig: .7,
  build() { const L = [];
    L.push({ Z: 40, draw() { X.fillStyle = vgrad(-M, H, [[0, '#1a1f30'], [1, '#2a3046']]); X.fillRect(-M, -M, W + 2 * M, H + 2 * M); X.fillStyle = vgrad(1500, H + M, [[0, '#1c1e2a'], [1, '#2a2c3c']]); X.fillRect(-M, 1500, W + 2 * M, H); } });
    L.push({ Z: 22, dyn: (lt) => { const t = 50.25 + lt, sh = knockK(t) * 10 * Math.sin(t * 90); doorAt(540 + sh, 1500, 520, 1050, { col: '#3a3038', frame: '#3a3e52', chain: 1, lock: 1, peep: false });
      X.fillStyle = hexA('#ffe0a0', .55); X.fillRect(540 - 260, 1490, 520, 10); glowAt(540, 1500, 260, '#ffd890', .25);
      const k = eIO((lt - .3) / .6); X.fillStyle = `rgba(10,10,14,${.85 * k})`; X.fillRect(460, 1490, 50, 10); X.fillRect(570, 1490, 50, 10); } });
    L.push({ Z: 10, dyn: (lt) => { const t = 50.25 + lt; X.save(); X.setTransform(1, 0, 0, 1, 0, 0); KNOCK.forEach((a) => { if (t > a && t < a + .9) rings(540, 930, t - a, C.yel, 1, .9, 300, 9); }); X.restore(); } });
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, 0, .4], [1.8, 0, 20, 1.3]], lt, knockK(50.25 + lt) * 6 + .2); }, dof: { top: .14, bot: .72, haze: '#a8b8e8' } };

// ---------------- A34 (52.05-54.10) "ช่วยด้วย / เปิดประตูหน่อย": her startled face, rim-lit ----------------
export const A34 = { t0: 52.05, t1: 54.10, vig: .7,
  build() { const P = Object.assign({}, NIGHTP, { ambA: .42 }), L = [];
    L.push({ Z: 40, blur: 12, draw() { X.fillStyle = vgrad(-M, H, [[0, '#1c2134'], [1, '#2b3048']]); X.fillRect(-M, -M, W + 2 * M, H + 2 * M); X.fillStyle = '#3a3038'; X.fillRect(700, 200, 400, 1400); X.fillStyle = hexA('#ffe0a0', .4); X.fillRect(700, 1590, 400, 10); } });
    L.push(hikerL(14, P, [0, 200, 1080, 1700], (lt) => drawFront(470, 2500, 3.0, breathe(Object.assign({}, STAND_F, { yaw: .35 }), lt, 1.4), g({ expr: 'wide', t: lt, look: .8 })), .65));
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, -60, .4], [2.05, 0, -90, 1.2]], lt, .4); }, dof: { top: .14, bot: .72, haze: '#a8b8e8' } };

// ---------------- A35 (54.10-55.40) "แต่เสียงนั้น...": POV walking up to the door, hand on it, peephole ----------------
export const A35 = { t0: 54.10, t1: 55.40, vig: .7,
  build() { const L = [];
    L.push({ Z: 22, dyn: (lt) => { const k = eIO(lt / 1.3); X.save(); X.translate(540, 960); X.scale(1.4 + k * .9, 1.4 + k * .9); X.translate(-540, -960 - 120); doorAt(540, 1500, 520, 1050, { col: '#3a3038', frame: '#3a3e52', chain: 1, lock: 1, peep: true }); X.restore(); } });
    L.push({ Z: 12, dyn: (lt) => { const e = eIO((lt - .3) / .5); X.save(); X.translate(820 + 300 * (1 - e), 1250 + 400 * (1 - e)); X.rotate(-.3); X.fillStyle = hgrad(-70, 70, [[0, '#8a8070'], [1, '#4a4438']]); X.fillRect(-70, 100, 140, 700); X.fillStyle = rad(-10, 10, 10, 120, [[0, '#b0927e'], [1, '#6a5446']]); X.beginPath(); X.ellipse(0, 20, 80, 100, 0, 0, 7); X.fill(); for (let i = 0; i < 4; i++) { X.fillStyle = '#9a7e6a'; rr(-60 + i * 34, -110, 28, 90, 14); X.fill(); } X.restore(); } });
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, 0, .2], [1.3, 0, 0, .4]], lt, .6); }, dof: { top: .14, bot: .72, haze: '#a8b8e8' } };

// ---------------- A36 (55.40-56.95) "เหมือนเสียงของคุณเอง": peephole POV, a figure with her hair and cardigan ----------------
function peep(lt) { X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = '#05060a'; X.fillRect(0, 0, W, H);
  const cx = 540, cy = 860, R = 470; X.beginPath(); X.arc(cx, cy, R, 0, 7); X.clip();
  X.fillStyle = rad(cx, cy, 0, R, [[0, '#4a4636'], [1, '#14141a']]); X.fillRect(0, 0, W, H);
  X.strokeStyle = 'rgba(0,0,0,.35)'; X.lineWidth = 6; for (const a of [-2.4, -.75, .75, 2.4]) { X.beginPath(); X.moveTo(cx + Math.cos(a) * 60, cy + Math.sin(a) * 60); X.quadraticCurveTo(cx + Math.cos(a) * 300, cy + Math.sin(a) * 260, cx + Math.cos(a) * 520, cy + Math.sin(a) * 520); X.stroke(); }
  glowAt(cx, cy - 300, 260, '#fff0c0', .35);
  const s = 1.15 + eIO(lt / 1.5) * .3; X.save(); X.translate(cx, cy + 560); drawFront(0, 0, s, Object.assign({}, STAND_F, { lSh: 4, rSh: 4 }), { sil: '#0c0d12', shadow: false }); X.restore();
  if (lt > .55) { const k = eIO((lt - .55) / .4), hy = cy + 560 - s * (PDIM.thigh + PDIM.shin + PDIM.ankH + 8 + PDIM.torso + 4 + PDIM.neck + PDIM.R * .95) + s * PDIM.R * .12; for (const sd of [-1, 1]) circle(cx + sd * PDIM.R * .34 * s, hy, 5 * s, `rgba(240,240,220,${.9 * k})`); }
  X.restore();
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.strokeStyle = '#000'; X.lineWidth = 60; X.beginPath(); X.arc(540, 860, 500, 0, 7); X.stroke(); X.fillStyle = rad(540, 860, 380, 520, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.85)']]); X.fillRect(0, 0, W, H); X.restore(); }
export const A36 = { t0: 55.40, t1: 56.95, vig: .5,
  build() { return { layers: [{ Z: 10, dyn: (lt) => peep(lt) }] }; },
  ov(t, lt) { if (lt > .5) { X.save(); X.setTransform(1, 0, 0, 1, 0, 0); redPulse(lt, .9); X.restore(); } }, dof: { top: .12, bot: .76, bloom: .1 } };

// ---------------- END (56.95-60.3) ----------------
export const ENDCARD = { t0: 56.95, t1: 60.3, vig: .6,
  build() { return { layers: [{ Z: 10, dyn: (lt) => { X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.filter = 'blur(14px) brightness(.45)'; peep(1.6); X.filter = 'none'; X.restore(); } }] }; }, dof: false };

function coverTitle(a, b, col) { X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = vgrad(1150, 1750, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.75)']]); X.fillRect(0, 1150, W, 770);
  pill('ซอมบี้บุกเมือง · ตอนที่ 1', W / 2, 1330, 36, C.red); txt(a, W / 2, 1470, 104, '#ffffff', 600); txt(b, W / 2, 1600, 92, col, 600); X.restore(); }
export const COVERS = [
  { t: 53.2, draw() { coverTitle('ตีสอง มีคนเคาะ', 'แต่เป็นเสียงคุณ', C.yel); } },
  { t: 45.0, draw() { coverTitle('ติดคอนโดชั้น 8', 'ซอมบี้เต็มเมือง', C.yel); } },
];
