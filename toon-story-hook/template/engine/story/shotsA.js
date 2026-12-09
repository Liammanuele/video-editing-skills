// shots A0–A14 (0 – 23.38 s): asleep in the mall -> lights out -> exit sign -> locked shutter -> 9% battery -> friend asleep -> escalator -> torch rising
import { M, camKeys, glowAt, hexA, mix, eIO, beam, motesD } from '../flat.js';
import { drawSide, drawFront, walkS, STAND_S, STAND_F, breathe, headSide, headFront } from '../puppet.js';
import { hikerL, rings, redPulse } from '../common.js';
import { MALL, MALLG, ROOM, FRIEND, atriumBack, shutterAt, exitSign, displayBed, bedDuvet, escalator, bedroomBack, torch } from './mallkit.js';

export const blurD = (px, fn) => { X.save(); X.filter = `blur(${px}px)`; fn(); X.restore(); };
export const scr = (fn) => { X.save(); X.setTransform(1, 0, 0, 1, 0, 0); fn(); X.restore(); };
// lying on the back (legs forward, torso tipped back); origin = seat point under the pelvis
export const LIE = { lean: -84, nHip: 90, fHip: 88, nKn: 2, fKn: 5, nAn: -10, fAn: -8, nSh: 128, nEl: 24, fSh: 120, fEl: 30, hipY: 34 };
export const SITUP = { lean: -6, nHip: 90, fHip: 88, nKn: 2, fKn: 5, nAn: -10, fAn: -8, nSh: 40, nEl: 30, fSh: 30, fEl: 26, hipY: 34 };
// big head + shoulders close-up (front)
export function bigHead(x, y, sc, o = {}) { const c = Object.assign({ jacket: '#e3ad3e', jacketD: '#b07f22', jacketL: '#f4cb6c', tee: '#f6f1e6', skin: '#f1c6a6', skinD: '#d49c7c' }, o.colors || {});
  X.fillStyle = hgrad(x - 400, x + 400, [[0, c.jacketL], [.5, c.jacket], [1, c.jacketD]]); X.beginPath(); X.moveTo(x - 420, y + 1250); X.quadraticCurveTo(x - 330, y + 420, x, y + 400); X.quadraticCurveTo(x + 330, y + 420, x + 420, y + 1250); X.closePath(); X.fill();
  X.fillStyle = vgrad(y + 380, y + 560, [[0, c.tee], [1, mix(c.tee, '#000000', .15)]]); X.beginPath(); X.moveTo(x - 110, y + 400); X.lineTo(x + 110, y + 400); X.lineTo(x, y + 560); X.closePath(); X.fill();
  X.fillStyle = vgrad(y + 230, y + 420, [[0, c.skinD], [1, c.skin]]); rr(x - 50, y + 230, 100, 190, 34); X.fill();
  X.save(); X.translate(x, y); X.scale(sc, sc); headFront(0, 0, 50, o.yaw || 0, o.tilt || 0, { expr: o.expr || 'neutral', t: o.t || 0, sweat: o.sweat, colors: o.colors, look: o.look }); X.restore(); }
// Zzz letters rising
export function zzz(cx, cy, lt, s = 1) { X.save(); X.textAlign = 'center'; X.textBaseline = 'middle'; X.lineJoin = 'round';
  for (let i = 0; i < 3; i++) { const ph = (lt * .55 + i / 3) % 1; X.globalAlpha = Math.sin(ph * Math.PI); X.font = `${(46 + ph * 50) * s}px KB`; X.lineWidth = 10 * s; X.strokeStyle = '#141414'; X.fillStyle = '#fff';
    const x = cx + (ph * 90 + 16 * Math.sin(ph * 6)) * s, y = cy - ph * 200 * s; X.strokeText('Z', x, y); X.fillText('Z', x, y); } X.restore(); }
// phone (body + screen callback)
export function phoneAt(x, y, w, rot, scrFn, o = {}) { const h = w * 2.05; X.save(); X.translate(x, y); X.rotate(rot);
  X.shadowColor = 'rgba(0,0,0,.5)'; X.shadowBlur = 40; X.shadowOffsetY = 18; X.fillStyle = hgrad(-w / 2, w / 2, [[0, '#5a4a6a'], [.5, '#2a2434'], [1, '#4a3c58']]); rr(-w / 2, -h / 2, w, h, w * .14); X.fill(); X.shadowColor = 'transparent';
  const sw = w * .9, sh = h - w * .1; X.save(); rr(-sw / 2, -sh / 2, sw, sh, w * .11); X.clip(); X.translate(-sw / 2, -sh / 2); scrFn(sw, sh); X.restore();
  X.fillStyle = '#0a0a0c'; rr(-w * .12, -sh / 2 + w * .04, w * .24, w * .06, w * .03); X.fill();
  X.fillStyle = 'rgba(255,255,255,.07)'; X.beginPath(); X.moveTo(-sw / 2, -sh / 2); X.lineTo(sw * .15, -sh / 2); X.lineTo(-sw / 2, sh * .15); X.closePath(); X.fill(); X.restore(); }
export function handset(x, y, s, col) { X.save(); X.translate(x, y); X.rotate(-.75); X.fillStyle = col; rr(-s * .5, -s * .14, s, s * .28, s * .14); X.fill(); X.beginPath(); X.ellipse(-s * .42, s * .08, s * .16, s * .22, 0, 0, 7); X.ellipse(s * .42, s * .08, s * .16, s * .22, 0, 0, 7); X.fill(); X.restore(); }
const battScr = (lt) => (sw, sh) => { const u = sw / 600, blink = Math.sin(lt * 8) > -.3 ? 1 : .4;
  X.fillStyle = vgrad(0, sh, [[0, '#2a2036'], [1, '#0e0a14']]); X.fillRect(0, 0, sw, sh);
  txt('00:02', sw / 2, 190 * u, 120 * u, 'rgba(255,255,255,.92)', 500);
  X.fillStyle = 'rgba(255,255,255,.1)'; rr(40 * u, 380 * u, sw - 80 * u, 600 * u, 40 * u); X.fill();
  X.strokeStyle = '#fff'; X.lineWidth = 14 * u; rr(sw / 2 - 170 * u, 470 * u, 300 * u, 150 * u, 26 * u); X.stroke(); X.fillStyle = '#fff'; rr(sw / 2 + 136 * u, 515 * u, 26 * u, 60 * u, 8 * u); X.fill();
  X.save(); X.globalAlpha = blink; X.fillStyle = vgrad(480 * u, 610 * u, [[0, '#ff6a5a'], [1, '#d42a20']]); rr(sw / 2 - 154 * u, 486 * u, 40 * u, 118 * u, 12 * u); X.fill(); X.restore();
  txt('9%', sw / 2, 790 * u, 150 * u, '#ff5a4a', 600); txt('แบตเตอรี่เหลือน้อย', sw / 2, 900 * u, 44 * u, 'rgba(255,255,255,.8)', 500); };
const callScr = (name, label, lt, o = {}) => (sw, sh) => { const u = sw / 600;
  X.fillStyle = vgrad(0, sh, [[0, '#2a3456'], [1, '#0e121c']]); X.fillRect(0, 0, sw, sh);
  const pr = 1 + .06 * Math.sin(lt * 6); circle(sw / 2, 330 * u, 120 * u * pr, 'rgba(255,255,255,.08)'); circle(sw / 2, 330 * u, 96 * u, '#8a7ac8'); txt(o.ini || name.slice(0, 1), sw / 2, 366 * u, 96 * u, '#fff', 600);
  txt(name, sw / 2, 540 * u, 66 * u, '#fff', 600); txt(label, sw / 2, 614 * u, 36 * u, o.bad ? '#ff8a7a' : 'rgba(255,255,255,.7)', 500);
  circle(sw / 2, sh - 210 * u, 70 * u, '#e2483c'); handset(sw / 2, sh - 210 * u, 66 * u, '#fff'); };
const g = (o = {}) => Object.assign({ pack: false, lamp: false }, o);
export const LIGHT_PLANT = (x, y, s) => { X.save(); X.translate(x, y); X.scale(s, s); X.fillStyle = vgrad(-130, 0, [[0, '#7a5a8a'], [1, '#3a2a4a']]); X.beginPath(); X.moveTo(-80, -130); X.lineTo(80, -130); X.lineTo(60, 0); X.lineTo(-60, 0); X.closePath(); X.fill();
  for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * .3, l = 280 + (i % 3) * 70; X.save(); X.translate(0, -130); X.rotate(a + Math.PI / 2); X.fillStyle = hgrad(-40, 40, [[0, '#3a6a4a'], [1, '#183a24']]); X.beginPath(); X.ellipse(0, -l / 2, 36, l / 2, 0, 0, 7); X.fill(); X.restore(); } X.restore(); };

// ---------- A0 (0-1.64) HOOK "ถ้าคุณเผลอหลับในห้าง": asleep on a display bed in the dark mall, exit glow far away ----------
export const A0 = { t0: 0, t1: 1.64, vig: .5,
  build() { const L = []; atriumBack(L, { gy: 1180, seed: 3, exitFar: [860, 520], shopZ: 70 });
    L.push({ Z: 22, draw() { displayBed(540, 1150, 1.0, { duvet: false }); } });
    L.push(hikerL(22, MALL, [120, 560, 900, 520], (lt) => { drawSide(520, 900 + 6, 1.0, breathe(LIE, lt, .6), g({ expr: 'sleep', t: lt })); bedDuvet(540, 1150, 1.0, '#8fb3d9', -40); }, .7));
    L.push({ Z: 20, dyn: (lt) => zzz(250, 760, lt + .4, 1.1) });
    L.push({ Z: 7, blur: 18, draw() { LIGHT_PLANT(1000, 2150, 2.2); X.fillStyle = vgrad(1700, 2200, [[0, '#4a4a6a'], [1, '#22223a']]); rr(-200, 1760, 600, 500, 60); X.fill(); } });
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, 0, .15], [1.64, 0, -20, .75]], lt, .4); }, dof: { top: .16, bot: .74, haze: '#6a7aff', hazeA: .03 } };

// ---------- A1 (1.64-2.31) "แล้วตื่นมา": eyes snap open on the pillow ----------
export const A1 = { t0: 1.64, t1: 2.31, vig: .55,
  build() { const L = []; L.push({ Z: 60, draw() { X.fillStyle = vgrad(-M, H + M, [[0, '#1a1e3a'], [1, '#0c0e1c']]); X.fillRect(-M, -M, W + 2 * M, H + 2 * M); glowAt(900, 300, 700, '#3a4a9a', .4); } });
    L.push({ Z: 14, dyn: (lt) => { X.fillStyle = rad(560, 760, 40, 640, [[0, '#f4f2ee'], [.7, '#cfcbd6'], [1, '#8a88a0']]); X.beginPath(); X.ellipse(560, 780, 640, 420, -.08, 0, 7); X.fill();
      X.fillStyle = vgrad(1250, 1950, [[0, '#9ac0e6'], [1, '#4a6a9a']]); X.beginPath(); X.moveTo(-M, 1300); X.quadraticCurveTo(540, 1150, W + M, 1260); X.lineTo(W + M, H + M); X.lineTo(-M, H + M); X.closePath(); X.fill();
      const sh = lt > .12 && lt < .45 ? Math.sin(lt * 80) * 6 : 0;
      X.save(); X.translate(540 + sh, 760); X.rotate(-.12); X.scale(5.2, 5.2); headFront(0, 0, 50, 0, -3, { expr: lt < .12 ? 'sleep' : 'startle', t: lt }); X.restore(); } });
    L.push({ Z: 10, dyn: (lt) => scr(() => speedLines(lt, .12, .35, .5)) });
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, 0, .5], [.67, 0, 0, .9]], lt, .3); CAM.z += punch(lt, .12, .6, .45); }, dof: { top: .12, bot: .78, blur: 7 } };

// ---------- A2 (2.31-3.79) "ตอน[ห้างปิด]...": she sits bolt upright, wide dark atrium, shutters down ----------
export const A2 = { t0: 2.31, t1: 3.79, vig: .5,
  build() { const L = []; atriumBack(L, { gy: 1300, seed: 5, exitFar: [180, 640], shopZ: 34, signAt: 1 });
    L.push({ Z: 22, draw() { displayBed(560, 1170, .8, { duvet: false, tag: true }); } });
    L.push(hikerL(22, MALL, [100, 400, 960, 820], (lt) => { const k = eIO(lt / .22); const P = Object.assign({}, LIE, { lean: lerp(-84, -4, k), nSh: lerp(128, 60, k), fSh: lerp(120, 40, k), nEl: lerp(24, 70, k) });
      drawSide(548, 1170 - 250 * .8 + 4, .8, P, g({ expr: 'startle', t: lt })); bedDuvet(560, 1170, .8, '#8fb3d9', 40); }, .7));
    L.push({ Z: 7, blur: 16, draw() { X.fillStyle = vgrad(1700, 2200, [[0, '#3a3a58'], [1, '#1a1a2c']]); rr(700, 1740, 600, 500, 60); X.fill(); } });
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, -40, .9], [1.48, 0, -20, .3]], lt, .4); CAM.z += punch(lt, .02, .35, .4); }, dof: { top: .16, bot: .74 } };

// ---------- A3 (3.79-4.95) "ไฟดับทั้งชั้น": long corridor, ceiling lamps go out one by one toward camera ----------
function corridor(lt, light) { const vx = 540, vy = 860;
  X.fillStyle = vgrad(-M, H + M, [[0, '#0c0e1a'], [1, '#141828']]); X.fillRect(-M, -M, W + 2 * M, H + 2 * M);
  X.fillStyle = vgrad(vy, H + M, [[0, mix('#1c2034', '#6a7090', light * .5)], [1, '#0e1020']]); X.beginPath(); X.moveTo(vx - 60, vy + 40); X.lineTo(vx + 60, vy + 40); X.lineTo(W + M, H + M); X.lineTo(-M, H + M); X.closePath(); X.fill();   // floor
  X.fillStyle = vgrad(-M, vy, [[0, '#0e101c'], [1, mix('#1a1e30', '#5a6080', light * .5)]]); X.beginPath(); X.moveTo(vx - 60, vy - 60); X.lineTo(vx + 60, vy - 60); X.lineTo(W + M, -M); X.lineTo(-M, -M); X.closePath(); X.fill();         // ceiling
  for (const sd of [-1, 1]) { X.fillStyle = hgrad(vx, vx + sd * 900, [[0, '#2a2e44'], [1, '#161a2a']]); X.beginPath(); X.moveTo(vx + sd * 60, vy - 60); X.lineTo(vx + sd * 60, vy + 40); X.lineTo(vx + sd * (W + M), H + M); X.lineTo(vx + sd * (W + M), -M); X.closePath(); X.fill();
    for (let k = 1; k < 7; k++) { const d = Math.pow(k / 7, 1.8), x1 = vx + sd * (60 + d * 900), yt = vy - 60 - d * 1150, yb = vy + 40 + d * 1100;   // shutter bays on the walls
      X.strokeStyle = 'rgba(140,150,190,.18)'; X.lineWidth = 2 + d * 6; X.beginPath(); X.moveTo(x1, yt + (yb - yt) * .35); X.lineTo(x1, yb); X.stroke(); } }
  for (let k = 7; k >= 1; k--) { const d = Math.pow(k / 7, 1.8), y = vy - 60 - d * 1150 * .82, w = 30 + d * 260, on = light > (1 - k / 7) ? 1 : 0;      // lamps: far ones go out first
    for (const sd of [-1, 1]) { const x = vx + sd * (30 + d * 420); X.fillStyle = on ? vgrad(y - 8, y + 8, [[0, '#fff8e0'], [1, '#e8d8a8']]) : vgrad(y - 8, y + 8, [[0, '#3a3e54'], [1, '#22263a']]); rr(x - w / 2, y - 6 - d * 8, w, 12 + d * 16, 6); X.fill();
      if (on) glowAt(x, y + 40 * d, 120 + d * 380, '#ffe8b0', .28); } } }
export const A3 = { t0: 3.79, t1: 5.42, vig: .55,
  build() { const L = []; L.push({ Z: 40, dyn: (lt) => corridor(lt, 1 - clamp(lt / .95, 0, 1)) });
    L.push(hikerL(26, MALL, [300, 800, 480, 800], (lt) => drawFront(540, 1500, .9, breathe(Object.assign({}, STAND_F, { lSh: 14, rSh: 14 }), lt), g({ expr: 'worry', t: lt })), .9));
    L.push({ Z: 24, dyn: (lt) => scr(() => { X.fillStyle = `rgba(0,0,0,${clamp((lt - .2) / 1, 0, 1) * .35})`; X.fillRect(0, 0, W, H); }) });
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, 0, .2], [1.16, 0, -10, .7]], lt, .3); }, dof: { top: .14, bot: .76 } };

// ---------- A4 (4.95-7.48) "เหลือแค่ป้ายทางออก สีเขียวดวงเดียว": OTS, the only light = green exit sign ----------
export const A4 = { t0: 5.42, t1: 7.48, vig: .62,
  build() { const L = []; L.push({ Z: 80, draw() { X.fillStyle = vgrad(-M, H + M, [[0, '#04060c'], [.5, '#0a1412'], [1, '#05080a']]); X.fillRect(-M, -M, W + 2 * M, H + 2 * M);
      X.fillStyle = vgrad(800, 1500, [[0, '#0e2a1e'], [1, '#081410']]); rr(330, 800, 420, 700, 10); X.fill(); glowAt(540, 820, 700, '#1aff7a', .22); } });   // dark doorway under the sign
    L.push({ Z: 30, dyn: (lt) => { exitSign(540, 640, 1.0, lt, .95 + .05 * Math.sin(lt * 3)); motesD(lt, 26, 5, 200, 300, 880, 1100, '#9affc8', 3, 10); } });
    L.push({ Z: 9, dyn: (lt) => blurD(16, () => { drawFront(300, 3600, 3.4, breathe(STAND_F, lt), g({ back: 1, t: lt, shadow: false })); glowAt(400, 1700, 300, '#2aff8a', .2); }) });
    return { layers: L }; },
  cam(lt) { camKeys([[0, -20, 40, .2], [2.06, 10, -20, 1.0]], lt, .3); }, grade: { mul: '#c8ffe0' }, dof: { top: .12, bot: .8, haze: '#2aff8a', hazeA: .05 } };

// ---------- A5 (7.48-8.97) "คุณรีบไปประตูหน้าห้าง": she hurries along the shop row ----------
export const A5 = { t0: 7.48, t1: 8.97, vig: .5,
  build() { const L = []; atriumBack(L, { gy: 1260, seed: 9, shopZ: 34 });
    L.push({ Z: 33, op: 'screen', draw() { glowAt(-100, 900, 900, '#2aff8a', .28); } });
    L.push(hikerL(20, MALLG, (lt) => [lerp(140, 640, lt / 1.49) - 320, 640, 640, 940], (lt) => { const x = lerp(190, 690, lt / 1.49); drawSide(x, 1500, 1.15, walkS((lt * 2.2) % 1, { amp: 1.15, lean: 9 }), g({ expr: 'worry', t: lt })); }, .55));
    L.push({ Z: 7, blur: 18, draw() { LIGHT_PLANT(980, 2150, 2.0); } });
    return { layers: L }; },
  cam(lt) { camKeys([[0, -80, 0, .3], [1.49, 120, 0, .8]], lt, .6); }, dof: { top: .16, bot: .72 } };

// ---------- A6 (8.97-9.72) "แต่ประตูเหล็ก": the main entrance, a full-width steel shutter ----------
export const A6 = { t0: 8.97, t1: 9.72, vig: .55,
  build() { const L = []; L.push({ Z: 60, draw() { X.fillStyle = vgrad(-M, H + M, [[0, '#0a0c16'], [1, '#1a1e30']]); X.fillRect(-M, -M, W + 2 * M, H + 2 * M);
      X.fillStyle = vgrad(250, 420, [[0, '#2a3050'], [1, '#1a1e34']]); X.fillRect(-M, 250, W + 2 * M, 170); X.font = '600 76px Kanit'; X.textAlign = 'center'; X.fillStyle = 'rgba(160,170,210,.45)'; X.fillText('ทางเข้าหลัก', 540, 365);
      X.fillStyle = vgrad(1460, H + M, [[0, '#2a3050'], [1, '#0e1020']]); X.fillRect(-M, 1460, W + 2 * M, H); } });
    L.push({ Z: 34, draw() { shutterAt(540, 1460, 1000, 1020, { rib: 26 }); } });
    L.push(hikerL(20, MALL, [340, 820, 400, 820], (lt) => drawFront(540, 1600, 1.05, breathe(Object.assign({}, STAND_F, { lSh: 30, rSh: 30, lEl: 40, rEl: 40 }), lt), g({ back: 1, t: lt })), .6));
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, 0, .3], [.75, 0, 0, .7]], lt, .4); }, dof: { top: .14, bot: .76 } };

// ---------- A7 (9.72-11.19) "ถูก[ล็อกแน่นหนา]": ECU, hands yank the shutter, padlock rattles ----------
export const A7 = { t0: 9.72, t1: 11.19, vig: .55,
  build() { const L = []; L.push({ Z: 60, draw() { X.fillStyle = '#0a0c16'; X.fillRect(-M, -M, W + 2 * M, H + 2 * M); } });
    L.push({ Z: 16, dyn: (lt) => { const sh = Math.sin(lt * 70) * 10 * Math.max(0, 1 - lt / 1.1);
      X.save(); X.translate(540, 760); X.scale(2.2, 2.2); shutterAt(0, 120, 560, 700, { lock: true, shake: sh / 2.2, rib: 22 }); X.restore();
      for (const sd of [-1, 1]) { const hx = 540 + sd * 250 + sh, hy = 930; X.fillStyle = hgrad(hx - 70, hx + 70, [[0, '#f4cb6c'], [1, '#b07f22']]); X.beginPath(); X.moveTo(hx - 70, H + 100); X.lineTo(hx - 50, hy + 40); X.lineTo(hx + 50, hy + 40); X.lineTo(hx + 80, H + 100); X.closePath(); X.fill();
        X.fillStyle = rad(hx - 10, hy - 10, 10, 90, [[0, '#fbdcc4'], [1, '#d49c7c']]); X.beginPath(); X.ellipse(hx, hy, 78, 60, sd * .2, 0, 7); X.fill();
        X.strokeStyle = 'rgba(160,100,70,.6)'; X.lineWidth = 6; for (let f = 0; f < 3; f++) { X.beginPath(); X.moveTo(hx - 50 + f * 34, hy - 40); X.lineTo(hx - 46 + f * 34, hy + 10); X.stroke(); } } } });
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, 0, .5], [1.47, 0, 0, .9]], lt, 1.2); CAM.z += punch(lt, .05, .45, .45); }, dof: { top: .14, bot: .78 } };

// ---------- A8 (11.19-12.95) "มือถือแบตเหลือ [9%]": POV phone, low-battery screen ----------
export const A8 = { t0: 11.19, t1: 12.95, vig: .55,
  build() { const L = []; atriumBack(L, { gy: 1500, seed: 11, shopZ: 120 });
    L.push({ Z: 13, dyn: (lt) => { phoneAt(540, 820, 520, -.04 + lt * .01, battScr(lt)); glowAt(540, 820, 700, '#ff5a4a', .12 + .06 * Math.sin(lt * 8)); } });
    L.push({ Z: 7, blur: 14, dyn: (lt) => { X.fillStyle = rad(900, 1500, 10, 360, [[0, '#f6d2b4'], [1, '#c98e6e']]); X.beginPath(); X.ellipse(860, 1480, 230, 340, -.5, 0, 7); X.fill(); X.fillStyle = vgrad(1500, 2100, [[0, '#e3ad3e'], [1, '#8a5e12']]); X.beginPath(); X.ellipse(1020, 1900, 300, 420, -.5, 0, 7); X.fill(); } });
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, 0, .3], [1.76, 0, 30, 1.0]], lt, .4); CAM.z += punch(lt, .88, .35, .4); }, dof: { top: .1, bot: .8, blur: 6 } };

// ---------- A9 (12.95-14.47) "คุณโทรหา*เพื่อน* / แต่เพื่อน": thumb taps call, ringing… no answer ----------
export const A9 = { t0: 12.95, t1: 14.47, vig: .55,
  build() { const L = []; atriumBack(L, { gy: 1500, seed: 12, shopZ: 120 });
    L.push({ Z: 13, dyn: (lt) => { const bad = lt > 1.1; phoneAt(540, 820, 520, .04, callScr('เพื่อนสนิท', bad ? 'ไม่มีผู้รับสาย' : 'กำลังโทร...', lt, { bad, ini: 'พ' }));
      if (lt > .3 && !bad) scr(() => rings(540, 520, lt - .3, '#ffd24a', 3, .6, 300, 7));
      const e = eIO(lt / .28), press = lt > .28 && lt < .42 ? .7 : 0; pointHand(600 + 380 * (1 - e), 1430 + 380 * (1 - e), -1.95, 1.0, press); } });
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, 0, .5], [1.52, 0, 20, 1.0]], lt, .4); }, dof: { top: .1, bot: .8, blur: 6 } };

// ---------- A10 (14.47-15.92) "*หลับไปแล้ว*": friend fast asleep at home, phone buzzing silently ----------
export const A10 = { t0: 14.47, t1: 15.92, vig: .5,
  build() { const L = []; bedroomBack(L);
    L.push({ Z: 24, draw() { displayBed(500, 1260, .95, { duvet: false, tag: false }); X.fillStyle = vgrad(960, 1260, [[0, '#8a6a52'], [1, '#4a362a']]); rr(930, 960, 220, 300, 14); X.fill(); X.fillStyle = 'rgba(255,255,255,.1)'; rr(930, 960, 220, 10, 6); X.fill(); } });
    L.push(hikerL(24, ROOM, [80, 700, 900, 560], (lt) => { drawSide(480, 1260 - 250 * .95 + 6, .95, breathe(LIE, lt, 1), g({ expr: 'sleep', t: lt, colors: FRIEND })); bedDuvet(500, 1260, .95, '#c8a0d8', -60); }, .5));
    L.push({ Z: 22, dyn: (lt) => { const j = Math.sin(lt * 60) * 3; X.save(); X.translate(1010 + j, 950); X.rotate(-.1); X.fillStyle = '#1a1a22'; rr(-44, -16, 88, 30, 8); X.fill(); X.fillStyle = vgrad(-14, 10, [[0, '#9ad0ff'], [1, '#4a8ad0']]); rr(-38, -12, 76, 20, 5); X.fill(); X.restore();
      glowAt(1010, 945, 160, '#9ad0ff', .5 + .2 * Math.sin(lt * 14)); scr(() => rings(1010, 930, lt, '#9ad0ff', 2, .7, 120, 5)); zzz(260, 820, lt, 1.2); } });
    return { layers: L }; },
  cam(lt) { camKeys([[0, -30, 0, .3], [1.45, 20, -10, .8]], lt, .3); }, dof: { top: .16, bot: .74, haze: '#8a9aff', hazeA: .04 } };

// ---------- A11 (15.92-17.30) "แล้วจู่ๆ...": her profile, frozen, sweat, green rim light ----------
export const A11 = { t0: 15.92, t1: 17.3, vig: .62,
  build() { const L = []; L.push({ Z: 200, draw() { X.fillStyle = vgrad(-M, H + M, [[0, '#060a10'], [1, '#0e1a16']]); X.fillRect(-M, -M, W + 2 * M, H + 2 * M); const r = rng(4); for (let i = 0; i < 18; i++) circle(r() * W, r() * H * .8, 30 + r() * 70, hexA(i % 3 ? '#2aff8a' : '#6a7aff', .08 + r() * .08)); } });
    L.push({ Z: 14, dyn: (lt) => { X.fillStyle = vgrad(1100, 1950, [[0, '#e3ad3e'], [1, '#6a4a10']]); X.beginPath(); X.moveTo(160, 2000); X.quadraticCurveTo(260, 1180, 600, 1160); X.quadraticCurveTo(860, 1200, 960, 2000); X.closePath(); X.fill();
      X.fillStyle = vgrad(980, 1180, [[0, '#d49c7c'], [1, '#f1c6a6']]); rr(470, 1010, 120, 180, 30); X.fill();
      X.save(); X.translate(520, 860); X.scale(4.4, 4.4); headSide(0, 0, 50, -3 + Math.sin(lt * 1.3) * .6, { expr: 'worry', t: lt, sweat: true }); X.restore();
      glowAt(900, 760, 520, '#2aff8a', .25); } });
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, 0, .4], [1.38, 20, 10, .85]], lt, .15); }, dof: { top: .12, bot: .76 } };

// ---------- A12 (17.30-19.62) "บันไดเลื่อน ก็เริ่ม[เดินเอง]": the dead escalator starts moving by itself ----------
export const A12 = { t0: 17.3, t1: 19.62, vig: .6,
  build() { const L = []; atriumBack(L, { gy: 1200, seed: 14, shopZ: 90 });
    L.push({ Z: 22, dyn: (lt) => { const run = clamp((lt - .7) / .6, 0, 1); escalator(-120, 1760, .95, Math.max(0, lt - .7) * run, run);
      if (run > 0) { glowAt(140, 1680, 200, '#ff4a3a', .4 * run * (.6 + .4 * Math.sin(lt * 10))); glowAt(1000, 900, 160, '#2aff8a', .35 * run); } } });
    L.push({ Z: 10, dyn: (lt) => scr(() => { if (lt > .75) redPulse(lt, .5); }) });
    return { layers: L }; },
  cam(lt) { camKeys([[0, 40, 0, .3], [2.32, -20, 20, .9]], lt, .4); CAM.z += punch(lt, .75, .4, .5); }, dof: { top: .14, bot: .78 } };

// ---------- A13 (19.62-21.82) "มีแสงไฟฉาย ค่อยๆ ขึ้นมา": OTS from the top, a torch beam climbs the escalator ----------
export const A13 = { t0: 19.62, t1: 21.82, vig: .62,
  build() { const L = []; atriumBack(L, { gy: 1100, seed: 15, shopZ: 120 });
    L.push({ Z: 26, dyn: (lt) => { escalator(-260, 2000, 1.05, lt, 1);
      const d = lerp(80, 520, lt / 2.2), ang = -.62, px = -260 + d * Math.cos(ang) * 1.05, py = 2000 + d * Math.sin(ang) * 1.05 - 60;
      drawSide(px, py, .75, walkS((lt * .9) % 1, { amp: .5 }), { sil: '#06070c', dir: 1, t: lt, shadow: false });
      torch(px + 70, py - 300, -.95 + Math.sin(lt * 2.2) * .12, 1500, .85); } });
    L.push({ Z: 8, dyn: (lt) => blurD(18, () => drawFront(860, 3600, 4.2, breathe(STAND_F, lt), g({ back: 1, t: lt, shadow: false }))) });
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, 0, .2], [2.2, -30, 20, .9]], lt, .3); }, dof: { top: .12, bot: .8, haze: '#ffcf80', hazeA: .03 } };

// ---------- A14 (21.82-23.38) "ทีละขั้น...": low angle, the silhouette rises step by step, torch flares into the lens ----------
export const A14 = { t0: 21.82, t1: 23.38, vig: .7,
  build() { const L = []; L.push({ Z: 120, draw() { X.fillStyle = vgrad(-M, H + M, [[0, '#04050a'], [1, '#0c0e18']]); X.fillRect(-M, -M, W + 2 * M, H + 2 * M); X.fillStyle = vgrad(0, 400, [[0, '#1a2038'], [1, 'rgba(26,32,56,0)']]); X.fillRect(-M, -M, W + 2 * M, 700); } });
    L.push({ Z: 30, dyn: (lt) => { for (let i = 0; i < 9; i++) { const y = 1300 + i * 90; X.fillStyle = vgrad(y, y + 80, [[0, '#4a5064'], [1, '#14161e']]); X.fillRect(-M, y, W + 2 * M, 80); X.fillStyle = '#c8a22a'; X.fillRect(-M, y, W + 2 * M, 6); } } });
    L.push({ Z: 22, dyn: (lt) => { const stepK = Math.floor(lt / .38) + clamp((lt % .38) / .12, 0, 1), y = 2250 - stepK * 95;
      drawFront(540, y, 1.35, Object.assign({}, STAND_F, { rSh: 40, rEl: 80, rFront: 1 }), { sil: '#05060a', t: lt, shadow: false });
      const k = clamp(lt / 1.4, 0, 1); glowAt(600, y - 520, 300 + k * 900, '#fff1c8', .5 + .45 * k); glowAt(600, y - 520, 120 + k * 200, '#ffffff', .9); } });
    L.push({ Z: 10, dyn: (lt) => scr(() => flashW(lt, 1.36, .2, .9)) });
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, 0, .2], [1.56, 0, -30, .8]], lt, .5); }, dof: { top: .12, bot: .8 } };
