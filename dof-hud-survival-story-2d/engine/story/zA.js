// ZOMBIE-CONDO shots A0-A19 (0 - 25.75 s): angles (OTS, POV hands, close-ups, low/high), DOF, gradients
import { M, camKeys, glowAt, shadowE, hexA, mix, toScr, eIO } from '../flat.js';
import { drawSide, drawFront, walkS, STAND_S, STAND_F, lerpP, breathe } from '../puppet.js';
import { hikerL, rings, redPulse } from '../common.js';
import { DAY, NIGHTP, ZC, PDIM, sofaFront, seatedFront, roomBack, sofaAt, tableLamp, tvAt, newsScreen, doorAt, hallBack, endDoor, liftAt, towerAt, zombie, skylineAt, smokeD, shaftDiagram } from './zkit.js';
import { shophouseRow, polesWires, carSide, scooterDown, stool, trashBag, papers, trafficLight, sofaSide, cushion, tvFacingLeft, coffeeTable } from './street.js';

const DIM = Object.assign({}, DAY, { amb: '#2a3050', ambA: .22 });
const g = (o = {}) => Object.assign({ pack: false }, o);
export const blurD = (px, fn) => { X.save(); X.filter = `blur(${px}px)`; fn(); X.restore(); };
export function plant(x, y, s, col = '#4f6a4a') { X.save(); X.translate(x, y); X.scale(s, s); X.fillStyle = vgrad(-120, 0, [[0, '#c98a5a'], [1, '#7a4e30']]); X.beginPath(); X.moveTo(-70, -120); X.lineTo(70, -120); X.lineTo(52, 0); X.lineTo(-52, 0); X.closePath(); X.fill();
  for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * .32, l = 260 + (i % 3) * 60; X.save(); X.translate(0, -120); X.rotate(a + Math.PI / 2); X.fillStyle = hgrad(-40, 40, [[0, mix(col, '#ffffff', .2)], [1, mix(col, '#000000', .3)]]); X.beginPath(); X.ellipse(0, -l / 2, 34, l / 2, 0, 0, 7); X.fill(); X.restore(); } X.restore(); }
function grabHand(x, y, ang, s, close = 0) { // open hand (palm toward camera) that closes into a grip; sleeve from the bottom-right
  X.save(); X.translate(x, y); X.rotate(ang); X.scale(s, s);
  X.fillStyle = hgrad(-90, 90, [[0, '#eee2c8'], [1, '#a8946f']]); X.beginPath(); X.moveTo(-80, 120); X.lineTo(80, 120); X.lineTo(110, 900); X.lineTo(-110, 900); X.closePath(); X.fill(); X.fillStyle = '#a8946f'; X.fillRect(-82, 110, 164, 34);
  X.fillStyle = rad(-20, 30, 10, 140, [[0, '#fbdcc4'], [1, '#d49c7c']]); X.beginPath(); X.ellipse(0, 40, 78, 92, 0, 0, 7); X.fill();
  for (let i = 0; i < 4; i++) { const fx = -54 + i * 36, l = (i === 0 || i === 3 ? 92 : 112) * (1 - close * .55); X.fillStyle = vgrad(-l - 20, 0, [[0, '#f6cfb4'], [1, '#e2ae8e']]); rr(fx - 15, -l - 10 + close * 30, 30, l + 30, 15); X.fill(); }
  X.save(); X.translate(70, 50); X.rotate(-.7 + close * .6); X.fillStyle = '#e8b896'; rr(-14, -90, 30, 100, 15); X.fill(); X.restore(); X.restore(); }

// ---------------- A0 (0-1.0) "ถ้าเช้านี้": over-the-shoulder, back of her head (blurred) watching the TV ----------------
export const A0 = { t0: 0, t1: 1.0, vig: .5,
  build() { const P = DIM, L = []; roomBack(L, P, { winX: 640, winW: 380, winY: 420, winH: 560, floorY: 1300, picture: true });
    L.push({ Z: 24, dyn: (lt) => tvAt(470, 1140, 640, lt + 1, 'news') });
    L.push({ Z: 7, dyn: (lt) => blurD(7, () => drawFront(860, 2700, 2.6, breathe(STAND_F, lt), g({ back: 1, t: lt }))) });
    L.push({ Z: 6, blur: 20, draw() { plant(60, 2000, 1.6); } });
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, 0, .4], [1.0, 20, 0, .8]], lt, .3); }, dof: { top: .16, bot: .66 } };

// ---------------- A1 (1.0-2.2) "ข่าวทุกช่องบอกว่า": TV close-up, channel flips, same headline on every channel ----------------
export const A1 = { t0: 1.0, t1: 2.2, vig: .6,
  build() { const L = [];
    L.push({ Z: 60, draw() { X.fillStyle = vgrad(-M, H + M, [[0, '#3a3a48'], [1, '#22232c']]); X.fillRect(-M, -M, W + 2 * M, H + 2 * M); } });
    L.push({ Z: 50, draw() { X.save(); X.globalCompositeOperation = 'screen'; X.fillStyle = rad(540, 1100, 0, 900, [[0, 'rgba(120,150,220,.35)'], [1, 'rgba(0,0,0,0)']]); X.fillRect(-M, -M, W + 2 * M, H + 2 * M); X.restore(); } });
    L.push({ Z: 14, draw() { X.fillStyle = vgrad(1640, 2300, [[0, '#8a6a4e'], [.08, '#6e533c'], [1, '#2e2219']]); X.fillRect(-M, 1640, W + 2 * M, 900); X.fillStyle = 'rgba(255,255,255,.12)'; X.fillRect(-M, 1640, W + 2 * M, 6); } });
    L.push({ Z: 4, blur: 22, draw() { plant(-60, 2300, 2.4); } });
    L.push({ Z: 12, dyn: (lt) => { const ch = lt < .4 ? 0 : lt < .8 ? 1 : 2, stat = (lt > .36 && lt < .44) || (lt > .76 && lt < .84); tvAt(540, 1180, 940, lt * 3, stat ? 'static' : 'news', { headline: 'ซอมบี้บุกเมือง' });
      if (!stat) { X.save(); X.font = '600 34px Kanit'; X.fillStyle = 'rgba(255,255,255,.9)'; X.textAlign = 'right'; X.fillText(['CH 3', 'CH 7', 'CH 9'][ch], 540 + 440, 1180 - 545 - 28 + 70); X.restore(); } } });
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, 140, .6], [1.2, 0, 120, 1.3]], lt, .3); }, dof: { top: .14, bot: .74 } };

// ---------------- A2 (2.2-3.45) "ซอมบี้บุกเมือง": news footage, street, crowd + smoke ----------------
export const A2 = { t0: 2.2, t1: 3.45, vig: .6, noAutoBlur: true,
  build() { const L = [], ZCOL = [{ jacket: '#6d6f74' }, { jacket: '#7a5a52', jacketD: '#5a3e38', jacketL: '#94716a' }, { jacket: '#5a6a7a', jacketD: '#3e4c5a', jacketL: '#76869a' }, { jacket: '#8a8466', jacketD: '#66604a', jacketL: '#a6a07e', pants: '#3a4258' }, { jacket: '#c9c2b2', jacketD: '#9a937f', jacketL: '#e0dacb' }];
    L.push({ Z: 320, draw() { X.fillStyle = vgrad(-M, 1000, [[0, '#7d7a76'], [.6, '#b4a690'], [1, '#d0b994']]); X.fillRect(-M, -M, W + 2 * M, H + 2 * M); glowAt(820, 560, 600, '#ffb070', .25); } });
    L.push({ Z: 260, blur: 6, draw() { skylineAt(640, '#8a8a90', 31, { lit: 0, hmin: 260, hvar: 380, winD: '#7a7a82' }); X.fillStyle = hexA('#c8b8a0', .35); X.fillRect(-M, -M, W + 2 * M, H + 2 * M); skylineAt(720, '#6e6e76', 37, { lit: 0, hmin: 180, hvar: 300, winD: '#5e5e66' }); } });
    L.push({ Z: 240, dyn: (lt) => { smokeD(lt + 2, 200, 640, 700, .5, '#2e2e34', 1); smokeD(lt + 5, 880, 600, 600, .45, '#3a3536', 2); } });
    L.push({ Z: 150, blur: 3, draw() { shophouseRow(1000, 250, 21, { floors: 3 }); } });
    L.push({ Z: 140, draw() { X.fillStyle = vgrad(990, 1080, [[0, '#b9b2a6'], [1, '#8f897e']]); X.fillRect(-M, 1000, W + 2 * M, 80); X.strokeStyle = hexA('#5a5650', .35); X.lineWidth = 2; for (let x = -M; x < W + M; x += 60) { X.beginPath(); X.moveTo(x, 1000); X.lineTo(x - 20, 1080); X.stroke(); }
      X.fillStyle = vgrad(1070, 1092, [[0, '#d8d2c4'], [1, '#7a756c']]); X.fillRect(-M, 1072, W + 2 * M, 20); for (let x = -M; x < W + M; x += 120) { X.fillStyle = '#e8e0cc'; X.fillRect(x, 1072, 60, 8); X.fillStyle = '#c8332b'; X.fillRect(x + 60, 1072, 60, 8); }
      polesWires(1060, [150, 860], 860); trafficLight(1010, 1070, .8, 'red'); trashBag(620, 1062, .9); trashBag(670, 1066, .7); stool(560, 1064, .8, .9); stool(720, 1060, .7, 0); scooterDown(330, 1060, .7, '#3a6fa8'); } });
    L.push({ Z: 120, draw() { X.fillStyle = vgrad(1090, H, [[0, '#5e5e64'], [1, '#3e3e44']]); X.fillRect(-M, 1092, W + 2 * M, H);
      const r = rng(9); for (let i = 0; i < 40; i++) { X.fillStyle = hexA(r() < .5 ? '#2a2a30' : '#7a7a80', .12); X.beginPath(); X.ellipse(r() * W, 1100 + r() * 800, 40 + r() * 80, 8 + r() * 10, 0, 0, 7); X.fill(); }
      X.fillStyle = '#e8e2d0'; for (let x = -200; x < W + 200; x += 200) X.fillRect(x, 1400, 110, 14); X.fillStyle = '#d8b84a'; X.fillRect(-M, 1660, W + 2 * M, 8); X.fillRect(-M, 1676, W + 2 * M, 8);
      X.strokeStyle = hexA('#1a1a1e', .5); X.lineWidth = 10; X.beginPath(); X.moveTo(-40, 1520); X.bezierCurveTo(200, 1500, 360, 1300, 480, 1140); X.stroke(); X.beginPath(); X.moveTo(-40, 1560); X.bezierCurveTo(220, 1540, 390, 1330, 520, 1150); X.stroke(); papers(4, 18, 0, W, 1120, 1800); } });
    L.push({ Z: 110, dyn: (lt) => { carSide(440, 1118, .95, '#c8453a', { dir: -1, rot: -.04, crash: true, hazard: Math.floor(lt * 3) % 2 ? .6 : 0 }); glowAt(250, 1020, 200, '#ff8a3a', .45 + .2 * Math.sin(lt * 17)); smokeD(lt + 1, 230, 1000, 700, .55, '#2a2a2e', 6); } });
    L.push({ Z: 100, draw() { carSide(830, 1330, 1.05, '#e9e6de', { type: 'pickup', dir: 1 }); } });
    L.push({ Z: 70, dyn: (lt) => { const r = rng(7), zs = []; for (let i = 0; i < 18; i++) zs.push([60 + r() * 960, 1100 + r() * 560, r(), i]); zs.sort((a, b) => a[1] - b[1]);
      for (const [x, y, q, i] of zs) { const s = .28 + (y - 1100) / 560 * .26, d = q < .5 ? 1 : -1; zombie(x + lt * (18 + q * 20) * d, y, s, lt + i, { dir: d, ph: i, shadow: true, colors: ZCOL[i % ZCOL.length], view: i % 4 === 0 ? 'front' : 'side' }); } } });
    L.push({ Z: 18, blur: 14, draw() { X.save(); X.translate(120, 1980); X.fillStyle = vgrad(-260, 0, [[0, '#ff8a4a'], [1, '#c8452a']]); X.beginPath(); X.moveTo(-40, -260); X.lineTo(40, -260); X.lineTo(110, 0); X.lineTo(-110, 0); X.closePath(); X.fill(); X.fillStyle = '#f2eee4'; X.fillRect(-70, -150, 140, 34); X.restore(); papers(8, 6, 300, 1000, 1800, 1950); } });
    L.push({ Z: 10, dyn: (lt) => { X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.strokeStyle = 'rgba(255,255,255,.5)'; X.lineWidth = 4; for (const [x, y, sx, sy] of [[60, 470, 1, 1], [1020, 470, -1, 1], [60, 1640, 1, -1], [1020, 1640, -1, -1]]) { X.beginPath(); X.moveTo(x, y + sy * 60); X.lineTo(x, y); X.lineTo(x + sx * 60, y); X.stroke(); }
      if (Math.floor(lt * 2) % 2 === 0) circle(100, 530, 12, '#e23a2e'); txt('LIVE', 124, 541, 28, '#fff', 600, 'left'); X.restore(); } });
    return { layers: L }; },
  cam(lt) { camKeys([[0, -20, 0, .4], [1.25, 30, -20, 1.2]], lt, .9); }, dof: { top: .16, bot: .74, blur: 6 } };

// ---------------- A3 (3.45-4.58) "และคุณอยู่คนเดียว": side view, she sits on the sofa facing the TV (TV turned toward her) ----------------
const SITS = { hipY: 150, lean: -8, nFT: [172, -14], fFT: [146, -14], nHT: [104, -176], fHT: [84, -170], nod: 4, nHand: 'open' };
export const A3 = { t0: 3.45, t1: 4.58, vig: .55,
  build() { const P = DIM, L = []; roomBack(L, P, { winX: 330, winW: 420, winY: 330, winH: 470, floorY: 1150, smoke: true, picture: false });
    L.push({ Z: 34, draw() { sofaSide(300, 1150, .95, '#6f8299'); cushion(232, 975, .9); } });
    L.push(hikerL(33, P, [150, 600, 560, 620], (lt) => drawSide(300, 1150, .95, breathe(SITS, lt), g({ expr: 'worry', t: lt, shadow: false })), .6));
    L.push({ Z: 32, dyn: (lt) => { tvFacingLeft(900, 1170, 380, lt); } });
    L.push({ Z: 8, blur: 16, draw() { coffeeTable(560, 1960, 1.7); plant(-40, 2000, 1.8); } });
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, -40, 1.0], [1.13, 0, -60, .5]], lt, .3); }, dof: { top: .18, bot: .66 } };

// ---------------- A4 (4.58-5.70) "ในคอนโดชั้นแปด": low angle on the tower, blurred leaves in the corners ----------------
export const A4 = { t0: 4.58, t1: 5.70, vig: .45,
  build() { const L = [];
    L.push({ Z: 400, draw() { X.fillStyle = vgrad(-M, H, [[0, '#7d8fa8'], [1, '#d6cbb6']]); X.fillRect(-M, -M, W + 2 * M, H + 2 * M); skylineAt(1500, '#9aa2ae', 41, { lit: 0, hmin: 400, hvar: 500, winD: '#8a92a0' }); } });
    L.push({ Z: 300, dyn: (lt) => { smokeD(lt + 3, 120, 1100, 700, .35, '#4a4648', 4); smokeD(lt + 1, 980, 1200, 700, .3, '#4a4648', 5); } });
    L.push({ Z: 36, draw() { towerAt(560, 2060, 640, 12, 150, { col: '#e2d9c8', hl: 8 }); } });
    L.push({ Z: 6, blur: 22, draw() { for (const [x, y, r] of [[-60, 180, 1.4], [1120, 120, 1.2], [1100, 1900, 1.5]]) { X.save(); X.translate(x, y); X.scale(r, r); for (let i = 0; i < 10; i++) { X.save(); X.rotate(i * .6); X.fillStyle = i % 2 ? '#3e5a3a' : '#577a4c'; X.beginPath(); X.ellipse(0, -160, 50, 160, 0, 0, 7); X.fill(); X.restore(); } X.restore(); } } });
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, 260, .2], [1.12, 0, -60, .8]], lt, .2); },
  ov(t, lt) { const [x, y] = toScr(560, 2060 - 8 * 150 + 70, 36); if (lt > .3) { const k = eIO((lt - .3) / .25); X.save(); X.globalAlpha = k; pill('ชั้น 8 · คุณอยู่ตรงนี้', clamp(x, 300, 780), y - 110, 30, C.red); X.restore(); } }, dof: { top: .14, bot: .74 } };

// ---------------- A5 (5.70-6.68) "คุณคว้ากระเป๋า": close-up, hand grabs the crossbody bag off the hook by the door ----------------
export const A5 = { t0: 5.70, t1: 6.68, vig: .55,
  build() { const P = DAY, L = [];
    L.push({ Z: 40, draw() { X.fillStyle = hgrad(-M, W + M, [[0, mix(P.wall, '#000000', .1)], [.5, P.wall], [1, mix(P.wall, '#000000', .16)]]); X.fillRect(-M, -M, W + 2 * M, H + 2 * M); X.fillStyle = vgrad(0, 0, [[0, '#7a5a44'], [1, '#7a5a44']]); X.fillStyle = hgrad(860, 1200, [[0, '#8a6a52'], [1, '#5a4030']]); X.fillRect(860, -M, 400, H + 2 * M);
      X.fillStyle = hgrad(200, 760, [[0, '#9a7a5a'], [1, '#6a4e38']]); rr(200, 560, 560, 40, 12); X.fill(); for (const x of [280, 480, 680]) { X.fillStyle = '#b8b2a4'; rr(x - 10, 590, 20, 60, 8); X.fill(); }
      X.save(); X.translate(680, 650); X.strokeStyle = '#c9a65a'; X.lineWidth = 6; X.beginPath(); X.arc(0, 30, 26, 0, 7); X.stroke(); X.fillStyle = '#c8c2b4'; rr(-8, 50, 16, 70, 6); X.fill(); X.restore(); } });
    L.push({ Z: 20, dyn: (lt) => { const grab = eIO((lt - .3) / .2), lift = eIO((lt - .55) / .4); const bx = 480 + lift * 160, by = 640 - lift * 260;
      X.strokeStyle = '#6f5236'; X.lineWidth = 12; X.beginPath(); X.moveTo(480, 610); X.quadraticCurveTo(bx - 60, by + 300 - lift * 60, bx, by + 300); X.stroke();
      X.save(); X.translate(bx, by + 300); X.rotate(-.1 * lift); X.fillStyle = vgrad(0, 260, [[0, '#c49a6c'], [1, '#6f5236']]); rr(-140, 0, 280, 250, 30); X.fill(); X.fillStyle = vgrad(0, 90, [[0, '#8a6a4a'], [1, '#6f5236']]); rr(-140, 0, 280, 96, 30); X.fill(); circle(0, 90, 12, '#c9a65a'); X.restore();
      grabHand(lerp(1100, 500, eIO(lt / .35)), lerp(1500, 690, eIO(lt / .35)) - lift * 260, -.35, 1.0, grab); } });
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, 0, .6], [.98, 30, -40, 1.0]], lt, .6); }, dof: { top: .18, bot: .7 } };

// side corridor set
function sideHall(L, P) { L.push({ Z: 40, draw() { X.fillStyle = vgrad(-M, 1300, [[0, mix(P.wall, '#000000', .14)], [1, P.wall]]); X.fillRect(-M, -M, W + 2 * M, 1300 + M);
    for (const x of [-120, 420]) { doorAt(x, 1240, 300, 640, { num: x < 0 ? '803' : '805', col: '#6c5040' }); }
    X.fillStyle = vgrad(1240, H + M, [[0, '#5a342f'], [1, '#8a524a']]); X.fillRect(-M, 1240, W + 2 * M, H); X.fillStyle = vgrad(1222, 1240, [[0, '#fff8ec'], [1, '#cfc4b0']]); X.fillRect(-M, 1222, W + 2 * M, 18);
    for (const x of [100, 640]) { X.fillStyle = '#fff6dc'; rr(x - 120, -M + 160, 240, 18, 8); X.fill(); } } });
  L.push({ Z: 40, op: 'screen', draw() { for (const x of [100, 640]) glowAt(x, 0, 420, '#fff2cc', .25); } }); }

// ---------------- A6 (6.68-7.40) "วิ่งไปกดลิฟต์": side corridor, she hurries to the lift ----------------
export const A6 = { t0: 6.68, t1: 7.40, vig: .5,
  build() { const P = DAY, L = []; sideHall(L, P);
    L.push({ Z: 40, draw() { liftAt(1020, 1240, 300, 560, 0, { floor: '8' }); } });
    L.push(hikerL(20, P, [-200, 300, 1300, 1000], (lt) => { const x = lerp(260, 760, lt / .72); drawSide(x, 1210, 1.0, Object.assign({}, walkS((lt * 2.2) % 1, { amp: 1.2 }), { lean: 10 }), g({ pack: true, expr: 'worry', t: lt })); }, .5));
    L.push({ Z: 6, blur: 20, draw() { X.fillStyle = hgrad(-60, 120, [[0, '#4a3a30'], [1, '#6c5040']]); X.fillRect(-M, -M, 120 + M, H + 2 * M); } });
    return { layers: L }; },
  cam(lt) { camKeys([[0, -40, 40, .7], [.72, 80, 40, 1.0]], lt, .5); }, dof: { top: .16, bot: .68 } };

// ---------------- A7 (7.40-8.32) "ติ๊ง": POV finger presses the call button, display 8, yellow rings ----------------
export const A7 = { t0: 7.40, t1: 8.32, vig: .55,
  build() { const L = [];
    L.push({ Z: 30, draw() { X.fillStyle = hgrad(-M, W + M, [[0, '#9a9ea6'], [1, '#6e727a']]); X.fillRect(-M, -M, W + 2 * M, H + 2 * M); liftAt(160, 1900, 560, 1000, 0, { floor: '8', arrow: false }); } });
    L.push({ Z: 14, dyn: (lt) => { const on = lt > .15; X.fillStyle = vgrad(640, 1140, [[0, '#7a7e86'], [1, '#4a4e56']]); rr(650, 640, 260, 480, 34); X.fill();
      X.fillStyle = rad(780, 790, 4, 80, [[0, on ? '#ffe0a0' : '#eef0f4'], [1, on ? '#ff9a2a' : '#a9acb4']]); X.beginPath(); X.arc(780, 790, 76, 0, 7); X.fill(); if (on) glowAt(780, 790, 220, '#ffb24a', .55);
      X.fillStyle = '#3a3e46'; X.beginPath(); X.moveTo(752, 812); X.lineTo(780, 768); X.lineTo(808, 812); X.closePath(); X.fill(); X.fillStyle = rad(780, 980, 4, 80, [[0, '#eef0f4'], [1, '#a9acb4']]); X.beginPath(); X.arc(780, 980, 76, 0, 7); X.fill();
      const e = eIO(lt / .14), press = lt > .12 && lt < .24 ? .6 : 0; pointHand(790 + 520 * (1 - e), 800 + 640 * (1 - e), -2.2, 1.05, press); } });
    L.push({ Z: 10, dyn: (lt) => { if (lt > .24) { X.save(); X.setTransform(1, 0, 0, 1, 0, 0); rings(560, 700, lt - .24, C.yel, 3, .7, 420, 8); X.restore(); } } });
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, 0, 1.0], [.92, 0, 0, 1.4]], lt, lt > .2 && lt < .4 ? 3 : .3); }, dof: { top: .14, bot: .72 } };

// ---------------- A8 (8.32-9.15) "ประตูเปิด": doors slide open, she stands in the blurred foreground ----------------
export const A8 = { t0: 8.32, t1: 9.15, vig: .5,
  build() { const P = DAY, L = []; sideHall(L, P);
    L.push({ Z: 25, dyn: (lt) => liftAt(540, 1240, 460, 760, clamp(lt / .6, 0, 1), { floor: '8' }) });
    L.push({ Z: 8, dyn: (lt) => blurD(6, () => drawFront(130, 2350, 2.0, STAND_F, g({ back: 1, pack: true, t: lt }))) });
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, 40, .8], [.83, 0, 30, 1.3]], lt, .3); }, dof: { top: .14, bot: .72 } };

// ---------------- A9 (9.15-11.56) "แต่เสียงนั้น / ดังไปทั้งโถงทางเดิน": corridor, rings run down the hall, OTS ----------------
export const A9 = { t0: 9.15, t1: 11.56, vig: .55,
  build() { const P = DAY, L = []; hallBack(L, P, { vy: 820 });
    L.push({ Z: 40, draw() { endDoor(540, 820, 260); } });
    L.push({ Z: 30, dyn: (lt) => { for (let i = 0; i < 4; i++) { const u = ((lt * .55 + i / 4) % 1), r = lerp(560, 60, u), y = lerp(1250, 830, u); X.strokeStyle = hexA(C.yel, .75 * (1 - u * .6)); X.lineWidth = lerp(12, 3, u); X.beginPath(); X.ellipse(540, y, r, r * .55, 0, 0, 7); X.stroke(); } } });
    L.push({ Z: 8, dyn: (lt) => blurD(6, () => drawFront(960, 2500, 2.3, Object.assign({}, STAND_F, { yaw: -.3 }), g({ back: 1, pack: true, t: lt }))) });
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, 0, .2], [2.41, 0, -20, 1.6]], lt, .3); }, dof: { top: .16, bot: .7 } };

// ---------------- A10 (11.56-12.85) "และประตูห้องท้ายสุด": long-lens corridor, the end door, target corners ----------------
export const A10 = { t0: 11.56, t1: 12.85, vig: .6,
  build() { const P = Object.assign({}, DAY, { amb: '#3a3040', ambA: .15 }), L = []; hallBack(L, P, { vy: 900, ew: 200, eh: 340 });
    L.push({ Z: 40, draw() { endDoor(540, 900, 340, 0, '#6c5040'); } });
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, 0, 2.0], [1.29, 0, 0, 2.6]], lt, .3); },
  ov(t, lt) { if (lt > .5) { const k = eIO((lt - .5) / .3); X.save(); X.globalAlpha = k; const [x, y] = toScr(540, 900 - 140, 40); X.strokeStyle = C.red; X.lineWidth = 7; const w = 150, h = 280; for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { X.beginPath(); X.moveTo(x + sx * w, y + sy * h - sy * 50); X.lineTo(x + sx * w, y + sy * h); X.lineTo(x + sx * w - sx * 50, y + sy * h); X.stroke(); } X.restore(); } }, dof: { top: .2, bot: .7 } };

// ---------------- A11 (12.85-14.05) "เริ่มสั่น": extreme close-up, door plate + knob rattling ----------------
export const A11 = { t0: 12.85, t1: 14.05, vig: .65,
  build() { const L = [];
    L.push({ Z: 22, dyn: (lt) => { const sh = Math.sin(lt * 70) * 8 * (.6 + .4 * Math.sin(lt * 9)); X.save(); X.translate(sh, 0); X.scale(2.4, 2.4); X.translate(-300, -330); doorAt(400, 1100, 460, 900, { num: '812', col: '#6c5040', frame: '#d4c8b2' }); X.restore(); } });
    L.push({ Z: 10, dyn: (lt) => { X.save(); X.setTransform(1, 0, 0, 1, 0, 0); redPulse(lt, .8); X.restore(); } });
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, 0, .3], [1.2, 0, 20, .8]], lt, 2.6); }, dof: { top: .14, bot: .72 } };

// ---------------- A12 (14.05-15.40) "ลิฟต์ไม่ใช่ทางหนี": medium close-up, she backs off, lift light behind ----------------
export const A12 = { t0: 14.05, t1: 15.40, vig: .55,
  build() { const P = DAY, L = []; sideHall(L, P);
    L.push({ Z: 40, draw() { liftAt(540, 1240, 460, 760, 1, { floor: '8' }); } });
    L.push(hikerL(14, P, [0, 200, 1080, 1700], (lt) => drawFront(540, 1880 + eIO(lt / 1.3) * 60, 1.9 - eIO(lt / 1.3) * .08, Object.assign({}, STAND_F, { lSh: 14, rSh: 14, lEl: 50, rEl: 50 }), g({ pack: true, expr: 'wide', t: lt })), .3));
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, -60, .6], [1.35, 0, -40, .2]], lt, .4); }, dof: { top: .14, bot: .7 } };

// ---------------- A13 (15.40-18.10) "ถ้าไฟดับกลางทาง / มันคือกล่องปิดตาย": shaft cut-away ----------------
export const A13 = { t0: 15.40, t1: 18.10, vig: .35, noAutoBlur: true,
  build() { const L = [];
    L.push({ Z: 10, draw() { X.fillStyle = vgrad(0, H, [[0, '#283044'], [1, '#141926']]); X.fillRect(-M, -M, W + 2 * M, H + 2 * M); X.strokeStyle = 'rgba(255,255,255,.04)'; X.lineWidth = 2; for (let x = -M; x < W + M; x += 60) { X.beginPath(); X.moveTo(x, -M); X.lineTo(x, H + M); X.stroke(); } for (let y = -M; y < H + M; y += 60) { X.beginPath(); X.moveTo(-M, y); X.lineTo(W + M, y); X.stroke(); } } });
    L.push({ Z: 10, dyn: (lt) => { const off = lt > 1.0, cy = 1580 - 120 * 3.5 + (off ? 0 : (1 - eIO(lt / 1.0)) * -240); shaftDiagram(540, 1580, lt, { carY: off ? 1580 - 120 * 3.5 + 60 : cy + 60, dark: off });
      const py = (off ? 1580 - 120 * 3.5 + 60 : cy + 60) - 14; X.fillStyle = off ? '#8a7a50' : '#d9c6a2'; rr(525, py - 70, 30, 50, 8); X.fill(); circle(540, py - 88, 15, off ? '#8a7a68' : C.skin);
      if (off) { const k = eIO((lt - 1.0) / .3); X.save(); X.globalAlpha = k; xmark(860, 520, 46, C.red, 12); txt('ไฟดับ', 860, 620, 40, '#ff6a5a', 600); X.restore(); } } });
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, 0, .2], [2.7, 0, 40, 1.0]], lt, .2); },
  ov(t, lt) { if (lt > 1.4) { const k = eIO((lt - 1.4) / .3); X.save(); X.globalAlpha = k; const [x, y] = toScr(540, 1580 - 120 * 3.5, 10); X.strokeStyle = C.red; X.lineWidth = 7; X.setLineDash([18, 10]); X.strokeRect(x - 150, y - 160, 300, 220); X.setLineDash([]); pill('ติดอยู่ระหว่างชั้น', x, y - 210, 30, C.red); X.restore(); } }, dof: { top: .1, bot: .8, bloom: .1 } };

// ---------------- A14 (18.10-19.40) "คุณถอยกลับเข้าห้อง": inside, door swings shut, she backs in ----------------
export const A14 = { t0: 18.10, t1: 19.40, vig: .55,
  build() { const P = DAY, L = [];
    L.push({ Z: 40, draw() { X.fillStyle = hgrad(-M, W + M, [[0, mix(P.wall, '#000000', .14)], [.6, P.wall], [1, mix(P.wall, '#000000', .1)]]); X.fillRect(-M, -M, W + 2 * M, H + 2 * M); X.fillStyle = vgrad(1500, H + M, [[0, P.floorD], [1, P.floor]]); X.fillRect(-M, 1500, W + 2 * M, H);
      X.fillStyle = '#d9cdb8'; X.fillRect(170, 380, 560, 1120); X.fillStyle = vgrad(400, 1500, [[0, '#3a3a44'], [1, '#5a4a40']]); X.fillRect(200, 410, 500, 1090); } });   // frame + dark corridor
    L.push({ Z: 22, dyn: (lt) => { const k = eIO((lt - .35) / .7), w = 500 * (.15 + .85 * k); X.fillStyle = hgrad(200, 200 + w, [[0, '#8a6a52'], [1, '#5a4030']]); X.fillRect(200, 410, w, 1090); X.fillStyle = hexA('#000000', .25); X.fillRect(200 + w - 6, 410, 6, 1090); if (k > .9) { X.fillStyle = rad(200 + w - 70, 960, 2, 26, [[0, '#f4f0e6'], [1, '#9a9488']]); X.beginPath(); X.arc(200 + w - 70, 960, 22, 0, 7); X.fill(); } } });
    L.push(hikerL(16, P, [400, 300, 700, 1500], (lt) => drawSide(lerp(900, 820, eIO(lt / .8)), 1640, 1.25, lerpP(STAND_S, Object.assign({}, STAND_S, { nHT: [-240, -520], lean: -8 }), eIO((lt - .3) / .4)), g({ dir: -1, pack: true, expr: 'worry', t: lt })), .3));
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, 0, .3], [1.3, -30, 0, .8]], lt, .4); }, dof: { top: .14, bot: .7 } };

// ---------------- A15 (19.40-20.20) "ล็อกประตู": POV close-up, deadbolt turns + chain slides ----------------
export const A15 = { t0: 19.40, t1: 20.20, vig: .55,
  build() { const L = [];
    L.push({ Z: 22, dyn: (lt) => { X.save(); X.scale(1.8, 1.8); X.translate(-300, -380); doorAt(450, 1500, 520, 1050, { col: '#7a5a44', lock: eIO((lt - .1) / .2), chain: eIO((lt - .35) / .35), peep: false }); X.restore(); } });
    L.push({ Z: 16, dyn: (lt) => { const e = eIO(lt / .1), tw = lt > .1 ? Math.sin(clamp((lt - .1) / .2, 0, 1) * Math.PI) * .14 : 0; X.save(); X.shadowColor = 'rgba(0,0,0,.3)'; X.shadowBlur = 24; X.shadowOffsetY = 16; pointHand(1.8 * (640 - 300) + 20 + 300 * (1 - e), 1.8 * (886 - 380) + 30 + 300 * (1 - e), -2.09 + tw, 1.1, lt > .08 && lt < .3 ? .6 : 0); X.restore(); } });
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, 0, .3], [.8, 0, 0, .6]], lt, .4); }, dof: { top: .14, bot: .72 } };

// ---------------- A16 (20.20-21.20) "ปิดเสียงมือถือ": POV phone, silent switch ----------------
export const A16 = { t0: 20.20, t1: 21.20, vig: .55,
  build() { const L = [];
    L.push({ Z: 40, blur: 22, q: .5, draw() { X.fillStyle = vgrad(-M, H, [[0, '#cdbb9e'], [1, '#93693f']]); X.fillRect(-M, -M, W + 2 * M, H + 2 * M); sofaAt(540, 1500, 1.4, '#6f8299'); } });
    L.push({ Z: 10, dyn: (lt) => { const a = -.05 + Math.sin(lt) * .01; handHold(600, 1300, 1.05);
      phone(540, 880, 440, 840, a, (w, h) => { X.fillStyle = vgrad(0, h, [[0, '#2a3248'], [1, '#141826']]); X.fillRect(0, 0, w, h); txt('07:16', w / 2, 140, 84, '#f4efe4', 500);
        const on = lt > .3, k = eIO((lt - .3) / .2); X.fillStyle = 'rgba(255,255,255,.12)'; rr(60, 280, w - 120, 300, 40); X.fill();
        X.save(); X.translate(w / 2, 400); X.fillStyle = '#f4efe4'; X.beginPath(); X.moveTo(-50, 30); X.quadraticCurveTo(-50, -60, 0, -64); X.quadraticCurveTo(50, -60, 50, 30); X.lineTo(64, 46); X.lineTo(-64, 46); X.closePath(); X.fill(); circle(0, 62, 14, '#f4efe4');
        if (on) { X.strokeStyle = C.red; X.lineWidth = 14; X.lineCap = 'round'; X.beginPath(); X.moveTo(-80, -80); X.lineTo(-80 + 160 * k, -80 + 170 * k); X.stroke(); } X.restore();
        txt(on ? 'ปิดเสียง' : 'เสียงเรียกเข้า', w / 2, 540, 38, on ? '#ff8a7a' : '#f4efe4', 600); }); } });
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, 0, .5], [1.0, 0, 0, .9]], lt, .5); }, dof: { top: .12, bot: .76 } };

// ---------------- A17 (21.20-22.05) "ปิดทีวี": POV remote aimed at the TV, screen snaps off ----------------
export const A17 = { t0: 21.20, t1: 22.05, vig: .6,
  build() { const P = DIM, L = []; roomBack(L, P, { winX: 640, winW: 380, winY: 420, winH: 560, floorY: 1300 });
    L.push({ Z: 22, dyn: (lt) => { const off = lt > .3; tvAt(500, 1150, 700, lt + 3, off ? 'off' : 'news', { glow: !off }); if (lt > .3 && lt < .46) { const k = (lt - .3) / .16; X.fillStyle = '#fff'; X.fillRect(500 - 350 * (1 - k), 1150 - 28 - 203 - 4, 700 * (1 - k), 8); } } });
    L.push({ Z: 7, dyn: (lt) => { X.save(); X.translate(780, 1720); X.rotate(-.35); X.fillStyle = hgrad(-60, 60, [[0, '#eee2c8'], [1, '#a8946f']]); X.fillRect(-70, 140, 140, 600); X.fillStyle = rad(-10, 60, 10, 120, [[0, '#fbdcc4'], [1, '#d49c7c']]); X.beginPath(); X.ellipse(0, 80, 85, 110, 0, 0, 7); X.fill();
      X.fillStyle = vgrad(-260, 60, [[0, '#4a4c54'], [1, '#1e2026']]); rr(-38, -260, 76, 330, 30); X.fill(); circle(0, -210, 13, lt > .25 && lt < .35 ? '#ff5a4a' : '#c8402e'); for (let i = 0; i < 4; i++) circle((i % 2 ? 14 : -14), -150 + Math.floor(i / 2) * 40, 9, '#8a8c94'); X.restore(); } });
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, -40, .6], [.85, 0, -40, .9]], lt, .3); },
  grade(lt) { return lt > .3 ? { bright: .82 } : {}; }, dof: { top: .14, bot: .7 } };

// ---------------- A18 (22.05-23.90) "ถอดรองเท้า / เดินเท้าเปล่า": low close-up of feet ----------------
const BARE = { boot: '#f1c6a6', bootD: '#d49c7c', sole: '#d49c7c' };
export const A18 = { t0: 22.05, t1: 23.90, vig: .55,
  build() { const P = DAY, L = [];
    L.push({ Z: 40, draw() { X.fillStyle = mix(P.wall, '#000000', .08); X.fillRect(-M, -M, W + 2 * M, 1450 + M); X.fillStyle = P.trim; X.fillRect(-M, 1400, W + 2 * M, 50); X.fillStyle = vgrad(1450, H + M, [[0, P.floorD], [1, P.floor]]); X.fillRect(-M, 1450, W + 2 * M, H); X.strokeStyle = hexA('#000000', .12); X.lineWidth = 3; for (let i = 0; i < 14; i++) { X.beginPath(); X.moveTo(-M + i * 120, 1450); X.lineTo(-M + i * 120 - 200, H + M); X.stroke(); } } });
    L.push({ Z: 20, dyn: (lt) => { for (const [x, r, d] of [[200, -.3, 0], [330, .4, .15]]) { const k = eIO((lt - d) / .4); X.save(); X.translate(lerp(380, x, k), 1560 + (1 - k) * -30); X.rotate(r * k); X.fillStyle = vgrad(-40, 20, [[0, '#ffffff'], [1, '#c9c2b4']]); rr(-80, -40, 160, 50, 22); X.fill(); X.fillStyle = '#8a847a'; X.fillRect(-82, 6, 164, 8); X.restore(); } } });
    L.push(hikerL(16, P, [200, -400, 1000, 2300], (lt) => { const k = clamp((lt - .6) / 1.2, 0, 1), x = lerp(560, 900, k); const p = lt < .6 ? STAND_S : Object.assign({}, walkS(((lt - .6) * .9) % 1), { lean: 4 }); drawSide(x, 1640, 2.2, p, g({ colors: BARE, t: lt })); }, .3));
    L.push({ Z: 6, blur: 18, draw() { X.fillStyle = vgrad(1700, H + M, [[0, '#6a4e36'], [1, '#3a2a1e']]); rr(-M, 1760, 520 + M, 600, 30); X.fill(); } });
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, 300, .4], [1.85, 60, 300, .8]], lt, .3); }, dof: { top: .16, bot: .74 } };

// ---------------- A19 (23.90-25.75) "เพราะพวกมัน / ตามเสียง": peeking through the door gap, zombies turn toward a sound ----------------
export const A19 = { t0: 23.90, t1: 25.75, vig: .65,
  build() { const P = Object.assign({}, NIGHTP, { wall: '#6a6a74', wallD: '#4e4e5a', amb: '#2a3048', ambA: .35 }), L = []; hallBack(L, P, { vy: 820, dark: true, carpet: '#4a3434' });
    L.push({ Z: 40, draw() { endDoor(540, 820, 260, 0, '#4a3a32'); } });
    L.push(hikerL(20, P, [-200, 500, 1500, 1200], (lt) => { const turn = lt > .9; [[330, 1250, .62, 1], [640, 1120, .48, -1], [780, 1370, .74, -1], [480, 1060, .38, 1]].forEach(([x, y, s, d], i) => { const dir = turn ? (x < 540 ? 1 : -1) : d; zombie(x + Math.sin(lt * .8 + i) * 10, y, s, lt + i * .7, { dir, ph: i }); }); }, .8));
    L.push({ Z: 10, dyn: (lt) => { if (lt > .7) { X.save(); X.setTransform(1, 0, 0, 1, 0, 0); rings(540, 1400, lt - .7, C.yel, 3, .8, 300, 6); X.restore(); } } });
    L.push({ Z: 6, blur: 16, draw() { X.fillStyle = hgrad(-M, 200, [[0, '#1a1418'], [1, '#3a2c28']]); X.fillRect(-M, -M, 200 + M, H + 2 * M); X.fillStyle = hgrad(880, W + M, [[0, '#3a2c28'], [1, '#1a1418']]); X.fillRect(880, -M, 200 + M, H + 2 * M); } });
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, 0, .3], [1.85, 0, 20, 1.2]], lt, .3); }, grade: { mul: '#c8cce0' }, dof: { top: .16, bot: .7 } };
