// shots S15-S20 + covers (ground cutaway, whistle, valley signal, 2 a.m. startle, figure through the ferns, figure in the fog)
import { PAL, M, camKeys, kf, skyFill, moonAt, glowAt, starsAt, ridgePts, yOn, hill, uPine, conifer, bigTrunk, rock, tuft, fernAt, leafLitter, pebbles, groundAt, fogBand, fogSea, mistPuff, beam, motesD, fireflies, fallLeavesD, hexA, mix, toScr, CAM, eIO } from '../flat.js';
import { drawSide, drawFront, STAND_S, STAND_F, lerpP, breathe, lampSide, headPosSide } from '../puppet.js';
import { hikerL, rings } from '../common.js';
import { treeBand, SIT, forestBack } from './shotsA.js';
import { leafBed, treeNight } from './shotsB.js';

const nightBack = (L, P, o = {}) => {
  L.push({ Z: 500, draw() { skyFill(P, o.sky || ['#0e1529', '#202b48', '#38446a']); starsAt(220, o.seed || 3, 1000); if (o.moon) moonAt(o.moon[0], o.moon[1], 30, P); } });
  const r1 = ridgePts(o.ridge ?? 980, 80, (o.seed || 3) + 50);
  L.push({ Z: 200, haze: [P.haze, .45], draw() { hill(r1, H + M, P.hill[1], '#7d8db4'); for (let x = -250; x < W + 250; x += 40) uPine(x, yOn(r1, x) + 8, 56 + (x * 7 % 40), P.hill[1], x * 3 | 0); } });
  L.push({ Z: 120, dyn: (lt) => fogBand((o.ridge ?? 980) + 50, 70, P.fog, .45, lt, .2, 4) });
};

// ---------------- S15 (44.25-47.95) "พื้นดินดูดความร้อนจากตัวคุณ / เร็วกว่าลมซะอีก": cutaway of the ground, two sitters ----------------
const GY = 1080;
function soil() {
  const bands = [[GY, '#4a3a2e'], [GY + 110, '#3d2f26'], [GY + 300, '#5a4838'], [GY + 520, '#6a645e'], [GY + 700, '#3a332e']];
  bands.forEach(([y, col], i) => { X.fillStyle = col; X.beginPath(); X.moveTo(-M, H + M); X.lineTo(-M, y); for (let x = -M; x <= W + M; x += 40) X.lineTo(x, y + Math.sin(x * .013 + i * 2) * 10 + (i ? 0 : -2)); X.lineTo(W + M, H + M); X.fill(); });
  const r = rng(15);
  for (let i = 0; i < 160; i++) { const y = GY + 320 + r() * 380, x = r() * (W + 2 * M) - M, s = 6 + r() * 16; X.fillStyle = ['#7a6a5a', '#9a8a78', '#4a3d32', '#8a8580'][i % 4]; X.beginPath(); X.ellipse(x, y, s * 1.4, s, r() * 3, 0, 7); X.fill(); }
  X.strokeStyle = '#2a1f17'; X.lineCap = 'round'; for (let i = 0; i < 26; i++) { let x = r() * (W + 2 * M) - M, y = GY + 6; X.lineWidth = 2 + r() * 3; X.beginPath(); X.moveTo(x, y); for (let j = 0; j < 7; j++) { x += (r() - .5) * 30; y += 14 + r() * 20; X.lineTo(x, y); } X.stroke(); }
  X.fillStyle = 'rgba(255,255,255,.08)'; X.fillRect(-M, GY - 2, W + 2 * M, 5);
  X.fillStyle = '#4f6a3e'; X.fillRect(-M, GY - 12, W + 2 * M, 14);
}
export const S15 = { t0: 44.25, t1: 47.95, vig: .45,
  build() {
    const P = Object.assign({}, PAL.NIGHT, { amb: '#2a3660', ambA: .22 }), L = [];
    nightBack(L, P, { moon: [880, 330], ridge: 900, seed: 5 });
    L.push({ Z: 60, haze: [P.haze, .35], draw() { treeBand(-300, W + 300, GY - 20, 200, 340, P, 151, { col: P.tree, colL: mix(P.tree, '#8090b8', .2), gap: 46, broad: .3, light: 1, ground: false }); } });
    L.push({ Z: 40, dyn: (lt) => fogBand(GY - 30, 60, P.fog, .4, lt, .25, 8) });
    L.push({ Z: 10.4, draw() { soil(); for (let x = -250; x < W + 250; x += 70) tuft(x + (x * 7 % 30), GY - 8, 30 + (x * 3 % 30), P.grass, x | 0); } });
    L.push({ Z: 10.3, draw() { leafBed(800, GY + 2, 175, 48, 260, 52, 1); } });
    L.push(hikerL(10, P, [80, 700, 960, 420], (lt) => {
      const sh = Math.sin(lt * 42) * 1.6;
      drawSide(270 + sh, GY + 2, .8, breathe(Object.assign({}, SIT, { lean: -2, nod: 14, nHT: [146, -168], fHT: [132, -160] }), lt * 2, 1.4), { pack: false, expr: 'worry', light: 1, t: lt });
      drawSide(800, GY - 16, .8, breathe(Object.assign({}, SIT, { nod: 2 }), lt, 1), { pack: false, dir: -1, expr: 'neutral', light: -1, t: lt });
    }));
    L.push({ Z: 10.2, dyn: (lt) => leafBed(800, GY + 8, 190, 14, 50, 53, 1) });
    L.push({ Z: 10, dyn: (lt) => { // heat flow
      const pulse = .32 + .1 * Math.sin(lt * 4);
      X.fillStyle = rad(280, GY + 20, 0, 300, [[0, `rgba(255,120,60,${pulse})`], [1, 'rgba(255,120,60,0)']]); X.fillRect(-40, GY - 280, 640, 640);
      for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const u = ((lt * 1.1 + j / 2 + i * .17) % 1); X.save(); X.globalAlpha = Math.sin(u * Math.PI); arrow(200 + i * 80, GY + 260 + u * 340, 0, 90, '#ff7a3d', 1.1); X.restore(); }
      X.fillStyle = rad(800, GY - 120, 0, 260, [[0, 'rgba(255,150,80,.18)'], [1, 'rgba(255,150,80,0)']]); X.fillRect(540, GY - 380, 520, 520);
      X.save(); X.globalAlpha = .9; arrow(800, GY + 30, 0, 44, '#ff7a3d', .6); X.restore(); xmark(800, GY + 300, 22, '#ffd24a', 8);
      pill('พื้นเปล่า', 280, GY + 720, 34, C.red); pill('ใบไม้รอง', 800, GY + 720, 34, C.green);
      for (let i = 0; i < 5; i++) { const x = ((lt * 300 + i * 290) % 1500) - 250, y = GY - 470 + i * 46 + Math.sin(lt * 2 + i) * 8; X.strokeStyle = 'rgba(200,220,255,.4)'; X.lineWidth = 5; X.lineCap = 'round'; X.beginPath(); X.moveTo(x, y); X.quadraticCurveTo(x + 60, y - 18, x + 140, y); X.stroke(); }
    } });
    return { layers: L };
  },
  cam(lt) { if (lt < 1.75) camKeys([[0, 0, 60, 0], [1.75, 0, 50, .3]], lt, .5); else camKeys([[1.75, -230, 200, 2.5], [3.7, -235, 210, 2.75]], lt, .5); } };

// ---------------- S16 (47.95-51.25) "ถ้าได้ยินเสียงคน / ให้เป่านกหวีด 3 ครั้ง": profile close-up, whistle ----------------
const BLOWS = [49.75, 50.15, 50.55];
function whistle(x, y) { // yellow whistle, mouthpiece at x (pointing +x away from the lips)
  X.fillStyle = '#c99a1c'; X.beginPath(); X.roundRect(x - 2, y - 9, 44, 18, 6); X.fill(); X.fillStyle = '#f2c230'; X.beginPath(); X.roundRect(x, y - 8, 40, 14, 5); X.fill();
  circle(x + 44, y + 4, 15, '#c99a1c'); circle(x + 43, y + 2, 13, '#f2c230'); circle(x + 38, y - 4, 4, 'rgba(255,255,255,.5)'); X.fillStyle = '#7a5a10'; X.fillRect(x + 22, y - 9, 8, 4);
  X.strokeStyle = '#c0c4c8'; X.lineWidth = 3; X.beginPath(); X.arc(x + 4, y + 12, 6, 0, 7); X.stroke();
}
export const S16 = { t0: 47.95, t1: 51.25, vig: .55,
  build() {
    const P = Object.assign({}, PAL.NIGHT, { amb: '#26325a', ambA: .22 }), L = [];
    forestBack(L, P, { moon: [860, 500], stars: 1, blur0: 10, blur1: 16, y0: 1250, y1: 1500 });
    L.push({ Z: 20, blur: 14, haze: [P.haze, .1], draw() { bigTrunk(980, -500, 1700, 170, P, 61, 1, false); } });
    L.push({ Z: 18, dyn: (lt) => fireflies(lt, 12, 8, 0, 500, 1080, 1500, '#d8ff9a') });
    const S = {};
    L.push(hikerL(10, P, [-200, 450, 1200, 1500], (lt) => {
      const t = 47.95 + lt, up = eIO((t - 49.3) / .35), blow = BLOWS.some(b => t > b && t < b + .26);
      const p = breathe(Object.assign({}, STAND_S, { nod: lerp(-7, 0, up) + Math.sin(lt * .9) * 2, lean: 1, nHT: [lerp(64, 86, up), lerp(-318, -468, up)], fSh: -4, fEl: 12 }), lt, blow ? 0 : .8);
      const info = drawSide(380, 2060, 2.3, p, { expr: blow ? 'blow' : (up > .5 ? 'focus' : 'wide'), light: 1, t: lt, lampOn: true,
        holdN: (hd, fa, top) => { if (top) whistle(hd[0] - 18, hd[1] - 16); } });
      S.tip = [380 + (info.hand[0] + 32) * 2.3, 2060 + (info.hand[1] - 14) * 2.3]; S.lp = lampSide(info, 380, 2060, 2.3);
    }));
    L.push({ Z: 10, op: 'screen', dyn: (lt) => { if (!S.lp) return; const [x, y, th] = S.lp; glowAt(x, y, 90, '#fff6dc', .9); beam(x, y, th + .05, 900, .2, '#ffeec8', .35); } });
    L.push({ Z: 10, dyn: (lt) => { if (!S.tip) return; const t = 47.95 + lt, [x, y] = S.tip; BLOWS.forEach(b => { const u = (t - b) / 1.1; if (u > 0 && u < 1) { X.strokeStyle = hexA('#ffecaa', 1 - u); X.lineWidth = 12 * (1 - u * .5); X.lineCap = 'round'; for (const k of [0, .12]) { X.beginPath(); X.arc(x + 20, y, 50 + (u + k) * 560, -.75, .75); X.stroke(); } } }); } });
    return { layers: L };
  },
  cam(lt) { camKeys([[0, 0, 0, 0], [3.3, 15, -10, .5]], lt, .5); } };

// ---------------- S17 (51.25-54.7) "3 ครั้ง / คือสัญญาณขอความช่วยเหลือสากล": vast valley, a tiny light flashing ----------------
const LP17 = [330, 1128];
const flash = (lt) => (Math.floor(lt * 3) % 4) < 3 && ((lt * 3) % 1) < .55;
export const S17 = { t0: 51.25, t1: 54.7, vig: .45,
  build() {
    const P = PAL.NIGHT, L = [];
    L.push({ Z: 900, draw() { skyFill(P, ['#070d1c', '#16223f', '#2f3f66']); starsAt(500, 11, 1100); moonAt(820, 420, 36, P); } });
    const r1 = ridgePts(1000, 120, 171), r2 = ridgePts(1120, 110, 172), r3 = ridgePts(1240, 120, 173);
    L.push({ Z: 400, haze: [P.haze, .55], draw() { hill(r1, H + M, '#33456d', '#8a9cc6'); } });
    L.push({ Z: 260, dyn: (lt) => fogSea(1060, P, lt, 21, 3, .55, '#8a9ccc') });
    L.push({ Z: 200, haze: [P.haze, .4], draw() { hill(r2, H + M, '#2a3a5a', '#7384ac'); for (let x = -250; x < W + 250; x += 30) uPine(x, yOn(r2, x) + 8, 40 + (x * 13 % 26), '#2a3a5a', x | 0); } });
    L.push({ Z: 140, dyn: (lt) => fogSea(1180, P, lt, 25, 3, .6, '#8a9ccc') });
    L.push({ Z: 90, haze: [P.haze, .25], draw() { hill(r3, H + M, '#1e2a42', '#5d6e96'); for (let x = -250; x < W + 250; x += 40) uPine(x, yOn(r3, x) + 8, 60 + (x * 7 % 40), '#16203a', x * 3 | 0); } });
    L.push({ Z: 60, draw() { rock(360, 1240, 420, 160, P, 175, { moss: 3, top: '#6f7a96' }); conifer(560, 1250, 260, '#16203a', '#26324c', 3, .3, -1); } });
    L.push({ Z: 60, dyn: (lt) => {
      drawSide(LP17[0] - 8, 1196, .12, Object.assign({}, STAND_S, { nod: -6, nHT: [70, -540] }), { sil: '#0c1220', shadow: false });
      const on = flash(lt), k = on ? 1 : .15; X.save(); X.globalCompositeOperation = 'screen'; glowAt(LP17[0], LP17[1], 160, '#ffe8b0', .7 * k); glowAt(LP17[0], LP17[1], 40, '#ffffff', .9 * k); X.restore();
    } });
    L.push({ Z: 7, blur: 10, draw() { conifer(-90, 2100, 1700, '#0b111d', '#151d2c', 6, .3, 1); conifer(1170, 2150, 1800, '#0b111d', '#151d2c', 7, .3, -1); } , on: (lt) => lt < 1.75 });
    L.push({ Z: 8, on: (lt) => lt < 1.75, draw() { const r = ridgePts(1720, 70, 178); hill(r, H + M, '#0d1322', '#3a4868'); for (let x = -250; x < W + 250; x += 90) conifer(x + (x * 13 % 40), yOn(r, x) + 20, 160 + (x * 7 % 120), '#0b101c', '#1a2236', x | 0, .3, -1); } });
    return { layers: L };
  },
  cam(lt) { if (lt < 1.75) camKeys([[0, 0, 0, 0], [1.75, -20, 0, .6]], lt, .4); else camKeys([[1.75, -1260, 1260, 30], [3.45, -1300, 1290, 32]], lt, .3); },
  ov(t, lt) { const [x, y] = toScr(LP17[0], LP17[1], 60); for (let i = 0; i < 3; i++) { const u = ((lt * .9) + i / 3) % 1; X.strokeStyle = `rgba(255,236,170,${.55 * (1 - u)})`; X.lineWidth = 5; X.beginPath(); X.arc(x, y, 30 + u * 420, 0, 7); X.stroke(); } } };

// ---------------- S18 (54.7-57.85) "แล้วตอนตีสอง / คุณได้ยินเสียงฝีเท้า": asleep on the leaf bed, startles awake ----------------
const SLEEP = Object.assign({}, SIT, { nHT: [70, -96], fHT: [58, -92], nod: 26, lean: -8 });
export const S18 = { t0: 54.7, t1: 57.85, vig: .62,
  build() {
    const P = Object.assign({}, PAL.NIGHT, { amb: '#1c2648', ambA: .38, light: '#cdd8ff' }), L = [];
    treeNight(L, P, { moon: [880, 560] });
    L.push({ Z: 10.3, draw() { leafBed(590, 1440, 200, 70, 420, 41, 1); } });
    const S = {};
    L.push(hikerL(10, P, [260, 800, 800, 700], (lt) => {
      const j = eIO((lt - 1.4) / .14); let p = lt < 1.4 ? breathe(SLEEP, lt, 1.4) : lerpP(SLEEP, Object.assign({}, SIT, { lean: 4, nod: -12, nHT: [130, -250], fHT: [118, -236] }), j);
      if (lt > 1.4) p.breathe = Math.sin(lt * 9) * 1.5;
      const info = drawSide(600, 1418, 1.12, p, { pack: false, expr: lt < 1.4 ? 'sleep' : 'startle', light: 1, t: lt });
      S.hp = headPosSide(info, 600, 1418, 1.12);
    }));
    L.push({ Z: 10, dyn: (lt) => { leafBed(640, 1446, 230, 30, 60, 44, 1); } });
    L.push({ Z: 9, dyn: (lt) => fireflies(lt, 6, 9, 0, 900, 1080, 1400, '#d8ff9a') });
    L.push({ Z: 6, blur: 14, draw() { fernAt(1000, 1850, 420, P.near, P.nearL, 15, 7); tuft(90, 1820, 240, P.near, 6); } });
    return { layers: L, S };
  },
  cam(lt) { if (lt < 1.5) camKeys([[0, 85, 190, 2.4], [1.5, 85, 195, 2.6]], lt, .3); else camKeys([[1.5, 70, 100, 4.1], [3.15, 70, 96, 4.3]], lt, .9); },
  ov(t, lt, S) {
    if (!S.S.hp) return; const [hx, hy] = toScr(S.S.hp[0], S.S.hp[1]);
    if (lt < 1.4) { for (const [d, sz, dl] of [[0, 66, 0], [1, 48, .45]]) { const u = ((lt + dl) % 1.2) / 1.2; txt('z', hx + 70 + u * 50 + d * 40, hy - 110 - u * 90 - d * 40, sz + u * 12, `rgba(255,255,255,${.7 * (1 - u)})`, 600); } }
    else { const k = eIO((lt - 1.42) / .15); X.strokeStyle = '#fff'; X.lineWidth = 8; X.lineCap = 'round'; for (let i = 0; i < 3; i++) { const a = -2.1 + i * .45, r0 = 210, r1 = 210 + 70 * k; X.beginPath(); X.moveTo(hx + r0 * Math.cos(a), hy - 40 + r0 * Math.sin(a)); X.lineTo(hx + r1 * Math.cos(a), hy - 40 + r1 * Math.sin(a)); X.stroke(); } }
  } };

// ---------------- S19 (57.85-59.35) "[เดินตรงมาหาคุณ]": low angle through the ferns, a dark figure walks toward camera ----------------
export const S19 = { t0: 57.85, t1: 59.35, vig: .7, grade: { sat: .75 },
  build() {
    const P = Object.assign({}, PAL.DEEP, { haze: '#4a5468', fog: '#7e8898' }), L = [];
    L.push({ Z: 500, draw() { skyFill(P, ['#0b0f18', '#2a3140', '#454d5c']); } });
    L.push({ Z: 80, haze: [P.haze, .55], draw() { for (let x = -250; x < W + 300; x += 120) bigTrunk(x + (x * 7 % 50), -400, 1350, 40 + (x * 3 % 30), P, x | 0, 1, false); } });
    L.push({ Z: 60, dyn: (lt) => fogBand(1260, 120, P.fog, .55, lt, .3, 6) });
    L.push({ Z: 36, haze: [P.haze, .35], draw() { for (const x of [-60, 230, 880, 1150]) bigTrunk(x, -400, 1420, 90 + (x * 3 % 40), P, x | 0, 1); } });
    L.push({ Z: 30, dyn: (lt) => fogBand(1400, 120, P.fog, .4, lt, .35, 9) });
    L.push({ Z: 12, draw() { groundAt(1440, P, 191, { amp: 6, spk: 600 }); leafLitter(-M, W + M, 1440, H + M, 400, 4, ['#3a2c22', '#2a2018', '#4a3826']); } });
    L.push({ Z: 11, dyn: (lt) => { // the figure (silhouette), growing as it comes closer, bobbing step to step
      const k = eIO(lt / 1.5), s = lerp(.95, 1.3, k), st = Math.sin(lt * 5.2 * Math.PI / 1.0), bob = Math.abs(st) * 10;
      drawFront(540 + Math.sin(lt * 2.6) * 6, 1600 - bob + k * 30, s, { lLeg: 4, rLeg: 4, lKn: Math.max(0, st) * 40, rKn: Math.max(0, -st) * 40, lSh: 6 + st * 4, rSh: 6 - st * 4, lEl: 8, rEl: 8, tilt: st * 2 }, { sil: '#0d1018', shadow: false, lamp: false });
      mistPuff(540, 1500, 380, 90, P.fog, .25);
    } });
    L.push({ Z: 8, sway: (lt) => [Math.sin(lt * 1.3) * 6, 0, Math.sin(lt * 1.1) * .01, 540, 1900], draw() { for (let i = 0; i < 9; i++) fernAt(-60 + i * 150, 1700 + (i % 2) * 40, 330 + (i * 37 % 90), '#1a2420', '#24302a', 30 + i, 7, 1.7); } });
    L.push({ Z: 4, blur: 14, draw() { fernAt(60, 2050, 700, '#0e1512', '#16201a', 41, 8, 1.6); fernAt(1040, 2080, 650, '#0e1512', '#16201a', 42, 8, 1.6); } });
    L.push({ Z: 9, dyn: (lt) => fallLeavesD(lt, 6, 5, ['#4a3826', '#3a2c22'], 0, W, .6) });
    return { layers: L };
  },
  cam(lt) { camKeys([[0, 0, 40, 0], [1.5, 0, 30, .9]], lt, 1.4); } };

// ---------------- S20 (59.35-61.3) "[แต่ไม่มีแสงไฟเลย]": misty corridor of trunks, the figure stands still, no light ----------------
export const S20 = { t0: 59.35, t1: 61.3, vig: .75, grade: { sat: .6 },
  build() {
    const P = Object.assign({}, PAL.DEEP, { haze: '#5a6474', fog: '#8a94a6' }), L = [];
    L.push({ Z: 600, draw() { skyFill(P, ['#0b0f18', '#3a4250', '#4e5664']); } });
    const rows = [[140, 160, .78], [90, 110, .66], [60, 80, .52], [40, 60, .38], [26, 40, .22], [17, 28, .08]];
    rows.forEach(([Z, w, hz], i) => {
      L.push({ Z, haze: [P.haze, hz], draw() { const gx = 540, sp = 150 + i * 75; for (const sd of [-1, 1]) for (let k = 0; k < 2; k++) bigTrunk(gx + sd * (sp + k * 260 + (i * 37 % 60)), -600, 1180 + i * 30, w, P, i * 10 + k + (sd > 0 ? 5 : 0), sd, i > 3); } });
      if (i < 5) L.push({ Z: Z - 2, dyn: (lt) => fogBand(1160 + i * 40, 90 + i * 20, P.fog, .35 + i * .04, lt, .2 + i * .05, i * 3 + 1) });
    });
    L.push({ Z: 15, draw() { groundAt(1300, P, 201, { amp: 4, spk: 400, top: '#3a3532', bot: '#24221f' }); leafLitter(-M, W + M, 1300, H + M, 500, 5, ['#3a2c22', '#2a2018', '#4a3826']); X.fillStyle = vgrad(1300, H, [[0, 'rgba(120,110,100,.25)'], [1, 'rgba(120,110,100,0)']]); X.beginPath(); X.moveTo(500, 1300); X.lineTo(580, 1300); X.lineTo(820, H + M); X.lineTo(260, H + M); X.fill(); } });
    L.push({ Z: 28, dyn: (lt) => { drawFront(540, 1250, .55, breathe(STAND_F, lt, .4), { sil: '#10131a', shadow: false, lamp: false }); } });
    L.push({ Z: 22, dyn: (lt) => { fogBand(1240, 140, P.fog, .3, lt, .3, 17); mistPuff(540 + Math.sin(lt) * 30, 1180, 420, 160, P.fog, .25); } });
    L.push({ Z: 12, dyn: (lt) => fallLeavesD(lt, 8, 7, ['#4a3826', '#3a2c22', '#5a4430'], 0, W, .6) });
    return { layers: L };
  },
  cam(lt) { camKeys([[0, 0, 0, 0], [1.95, 0, -20, 5]], lt, .3); } };

// ---------------- covers ----------------
function coverTitle(v) {
  X.fillStyle = vgrad(0, 760, [[0, 'rgba(5,8,16,.85)'], [1, 'rgba(5,8,16,0)']]); X.fillRect(0, 0, W, 760);
  pill('หลงป่า · ตอนที่ 1', W / 2, 190, 38, C.red);
  X.shadowColor = 'rgba(0,0,0,.6)'; X.shadowBlur = 24;
  txt(v ? 'ฟ้ามืดแล้ว' : 'หลงป่าตอนมืด', W / 2, 380, 128, '#fff', 600);
  txt(v ? 'ยังหาทางออกไม่เจอ' : 'ทำยังไงให้รอด?', W / 2, 530, 112, C.yel, 600);
  X.shadowColor = 'transparent';
}
export const COVERS = [
  { t: 43.0, cam() { CAM.x = 70; CAM.y = 80; CAM.z = 3.2; }, draw() { coverTitle(0); card(9, 0, 70, 1560, 410, 150, (w, h) => { txt('กฎข้อแรก', 26, 46, 26, C.inkS, 500, 'left'); txt('หยุดอยู่กับที่', 26, 118, 50, C.ink, 600, 'left'); }, 1e9, C.green); } },
  { t: 35.4, cam() { CAM.x = -60; CAM.y = -60; CAM.z = 2.5; }, draw() { coverTitle(1); X.save(); X.translate(W / 2, 1640); pill('ห้ามทำสิ่งนี้เด็ดขาด', 0, 0, 50, C.red); X.restore(); } },
];
