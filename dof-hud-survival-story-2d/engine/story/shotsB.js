// shots S8-S14 (phone POV x3, flashback signpost, night headlamp, cliff + hidden stream, leaf bed under a big tree)
import { PAL, M, camKeys, kf, skyFill, sunAt, moonAt, glowAt, starsAt, ridgePts, yOn, hill, uPine, conifer, bigTrunk, rock, tuft, fernAt, leafLitter, pebbles, groundAt, fogBand, fogSea, mistPuff, beam, shadowE, motesD, fireflies, fallLeavesD, hexA, mix, toScr, CAM, eIO } from '../flat.js';
import { drawSide, STAND_S, lerpP, breathe, lampSide, HC, walkS, strideS } from '../puppet.js';
import { hikerL } from '../common.js';
import { treeBand, SIT, packOnGround } from './shotsA.js';

// ---------------- phone POV: blurred lap (knees up, boots, forest floor) + phone in the holding hand ----------------
export function lap(L, P, dark = 0) {
  L.push({ Z: 40, blur: 20, q: .5, m: 200, draw() {
    X.fillStyle = vgrad(-200, H + 200, [[0, mix(P.groundD, P.haze, .2)], [1, P.ground]]); X.fillRect(-200, -200, W + 400, H + 400);
    leafLitter(-200, W + 200, -200, H + 200, 900, 21, ['#6e5446', '#7c604c', '#4e4040', '#8a6e52', '#5d6b4a']); pebbles(-200, W + 200, -200, H + 200, 160, 22, [P.pathD, P.rock]);
    fernAt(40, 520, 480, P.nearL, P.midL, 3, 7, 1.8); fernAt(1050, 660, 440, P.nearL, null, 4, 6, 1.8); rock(900, 250, 380, 150, P, 5, { moss: 4 });
    for (const sd of [-1, 1]) {
      const kx = 540 + sd * 270, ky = 1300, bx = 540 + sd * 330, by = 600; X.lineCap = 'round';
      X.strokeStyle = HC.pantsD; X.lineWidth = 230; X.beginPath(); X.moveTo(kx, ky); X.lineTo(bx, by + 60); X.stroke();
      X.strokeStyle = HC.pants; X.lineWidth = 170; X.beginPath(); X.moveTo(kx - sd * 18, ky); X.lineTo(bx - sd * 14, by + 60); X.stroke();
      X.fillStyle = HC.bootD; X.beginPath(); X.roundRect(bx - 125, by - 110, 250, 170, 70); X.fill(); X.fillStyle = HC.boot; X.beginPath(); X.roundRect(bx - 112, by - 118, 224, 140, 62); X.fill();
      X.strokeStyle = HC.pantsD; X.lineWidth = 400; X.beginPath(); X.moveTo(540 + sd * 230, H + 400); X.lineTo(kx, ky); X.stroke();
      X.strokeStyle = HC.pants; X.lineWidth = 320; X.beginPath(); X.moveTo(540 + sd * 214, H + 400); X.lineTo(kx - sd * 20, ky); X.stroke();
      circle(kx - sd * 40, ky - 30, 120, 'rgba(255,255,255,.07)');
    }
    if (dark) { X.fillStyle = hexA('#05081a', dark); X.fillRect(-200, -200, W + 400, H + 400); }
  } });
}
export const PH = { x: 540, y: 720, w: 464, h: 864 };
export const scrPt = (u, v, a) => { const px = u - 220, py = v - 420; return [PH.x + px * Math.cos(a) - py * Math.sin(a), PH.y + px * Math.sin(a) + py * Math.cos(a)]; };
export function povPhone(L, t0, screen, o = {}) {
  L.push({ Z: 10, dyn: (lt) => {
    const t = t0 + lt, a = (o.ang ?? -.04) + Math.sin(lt * .9) * .006;
    glowAt(PH.x, PH.y, 760, o.glow || '#86aef0', o.glowA ?? .3);
    handHold(PH.x + 60, PH.y + 410, 1.1);
    phone(PH.x, PH.y, PH.w, PH.h, a, () => { screen(t); X.save(); X.globalCompositeOperation = 'screen'; X.fillStyle = hgrad(0, 440, [[0, 'rgba(255,255,255,0)'], [.5, 'rgba(255,255,255,.06)'], [1, 'rgba(255,255,255,0)']]); X.beginPath(); X.moveTo(90, 0); X.lineTo(240, 0); X.lineTo(90, 840); X.lineTo(-60, 840); X.fill(); X.restore(); });
    thumbR(PH.x, PH.y, PH.w, PH.h, a);
    if (o.point) o.point(t, lt, a);
  } });
}
export function tapAt(t, seq, a, enterT) { // pointing hand gliding between screen points, dipping on each press (seq = [[t, [u, v]], ...] in 440x840 screen units)
  let pos = seq[0][1], press = 0;
  for (let q = 0; q < seq.length; q++) { const [tq, pq] = seq[q]; if (t >= tq) { pos = pq; const dt = t - tq; press = dt < .12 ? Math.sin(dt / .12 * Math.PI) : 0; if (q + 1 < seq.length) { const [tn, pn] = seq[q + 1]; const u = ease((t - (tq + .12)) / (tn - tq - .12)); if (t > tq + .12) pos = [lerp(pq[0], pn[0], u), lerp(pq[1], pn[1], u)]; } } }
  const enter = eOut((t - enterT) / .45), lift = 1 - press, [px, py] = scrPt(pos[0], pos[1], a);
  const tipX = px - 420 * (1 - enter) + 10 * lift, tipY = py + 520 * (1 - enter) + 14 * lift;
  X.save(); X.shadowColor = 'rgba(0,0,0,.35)'; X.shadowBlur = 30 * lift + 8; X.shadowOffsetX = 18 * lift; X.shadowOffsetY = 24 * lift + 4; pointHand(tipX, tipY, -1.05, .95, press); X.restore();
}

// ---------------- S8 (21.35-24.65) "แบตเหลือ 18% / เปิดโหมดเครื่องบินก่อน" ----------------
export const S8 = { t0: 21.35, t1: 24.65, vig: .55,
  build() { const L = []; lap(L, PAL.LATE, .25); povPhone(L, 21.35, (t) => screenBattery(t), { glowA: .28 });
    L.push({ Z: 10, dyn: (lt) => { const t = 21.35 + lt; if (t > 22.95 && t < 23.3) { const [x, y] = scrPt(440 - 89, 233, -.04); circle(x, y, 44, `rgba(255,255,255,${.4 * (1 - (t - 22.95) / .35)})`); } } });
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, 0, 0], [3.3, 0, -20, .6]], lt, .7); } };

// ---------------- S9 (24.65-28.65) "ถ้ามีสัญญาณแค่ขีดเดียว / โทร 1669 ทันที" ----------------
export const S9 = { t0: 24.65, t1: 28.65, vig: .6,
  build() { const L = []; lap(L, PAL.NIGHT, .5); povPhone(L, 24.65, (t) => screenDial(t), { ang: .03, glowA: .32, point: (t, lt, a) => tapAt(t, DIAL_SEQ, a, 24.75) }); return { layers: L }; },
  cam(lt) { if (lt < 1.95) camKeys([[0, 0, 0, 0], [1.95, 0, -10, .4]], lt, .7); else camKeys([[1.95, 0, -50, 1.5], [4, 0, -60, 1.75]], lt, .6); } };

// ---------------- S11 (31.9-33.9) "แล้วส่งพิกัดให้คนที่บ้าน" ----------------
export const S11 = { t0: 31.9, t1: 33.9, vig: .55,
  build() { const L = []; lap(L, PAL.LATE, .3); povPhone(L, 31.9, (t) => screenChat(t), { ang: -.03, glow: '#c8dcff', glowA: .3, point: (t, lt, a) => tapAt(t, [[31.9, [300, 980]], [32.15, [392, 772]], [32.7, [330, 960]]], a, 31.9) }); return { layers: L }; },
  cam(lt) { camKeys([[0, 0, 0, 0], [2, 0, -10, .5]], lt, .7); } };

// ---------------- S10 (28.65-31.9) flashback 40 min earlier: walking past the "waterfall 2 km" signpost ----------------
function signpost(x, yG, yB) {
  X.fillStyle = 'rgba(0,0,0,.25)'; X.beginPath(); X.ellipse(x + 10, yG + 4, 60, 10, 0, 0, 7); X.fill();
  X.fillStyle = hgrad(x - 18, x + 18, [[0, '#7a5a40'], [.5, '#5c4331'], [1, '#3f2e22']]); X.fillRect(x - 18, yB - 60, 36, yG - yB + 64);
  X.save(); X.translate(x - 30, yB); X.rotate(-.04);
  const sh = () => { X.beginPath(); X.moveTo(0, -58); X.lineTo(330, -58); X.lineTo(380, 0); X.lineTo(330, 58); X.lineTo(0, 58); X.closePath(); };
  X.fillStyle = '#8a6440'; X.translate(4, 8); sh(); X.fill(); X.translate(-4, -8); sh(); X.fillStyle = vgrad(-58, 58, [[0, '#dcb07a'], [1, '#bf8d58']]); X.fill();
  X.save(); sh(); X.clip(); X.strokeStyle = 'rgba(90,60,30,.3)'; X.lineWidth = 3; for (let i = -2; i <= 2; i++) { X.beginPath(); X.moveTo(0, i * 22); X.bezierCurveTo(110, i * 22 + 6, 220, i * 22 - 6, 380, i * 22); X.stroke(); } X.restore();
  circle(20, -32, 6, '#5a4630'); circle(20, 32, 6, '#5a4630'); txt('น้ำตก 2 กม.', 182, 18, 52, '#3b2a1d', 600);
  X.restore();
}
const CL = { cx: 930, base: 1190, w: 860, h: 540 };
const cliffTop = (x) => { const u = (x - CL.cx) / (CL.w / 2); return Math.abs(u) > 1 ? CL.base : CL.base - CL.h * Math.sqrt(1 - u * u) * .93; };
const W10 = { s: .6, f: 1.0 }; W10.v = strideS(.8) * W10.s * W10.f;
export const S10 = { t0: 28.65, t1: 31.9, vig: .62, grade: { sepia: .4, sat: .82, mul: '#fff0dc' },
  build() {
    const P = Object.assign({}, PAL.DUSK, { haze: '#efc4a4', fog: '#fbe3cf' }), L = [];
    L.push({ Z: 500, draw() { skyFill(P, ['#8a86a8', '#e2a894', '#f8d2a2']); sunAt(250, 880, 46, P); } });
    const r1 = ridgePts(960, 60, 81), r2 = ridgePts(1060, 70, 82);
    L.push({ Z: 220, haze: [P.haze, .55], draw() { hill(r1, H + M, P.hill[0], '#ffe0c8'); for (let x = -250; x < W + 250; x += 36) uPine(x, yOn(r1, x) + 8, 46 + (x * 13 % 30), P.hill[0], x | 0); } });
    L.push({ Z: 150, haze: [P.haze, .4], draw() { hill(r2, H + M, P.hill[1], '#f6cdb6'); for (let x = -250; x < W + 250; x += 48) uPine(x, yOn(r2, x) + 8, 64 + (x * 7 % 40), P.hill[1], x * 3 | 0); } });
    L.push({ Z: 110, dyn: (lt) => fogBand(1110, 70, P.fog, .6, lt, .2, 3) });
    L.push({ Z: 90, haze: [P.haze, .28], draw() {
      rock(CL.cx, CL.base, CL.w, CL.h, P, 83, { moss: 7, top: '#c4aaa8', cracks: 7 }); rock(520, CL.base + 10, 360, 240, P, 84, { moss: 3 });
      for (let x = CL.cx - CL.w * .44; x < CL.cx + CL.w * .46; x += 44) { if (Math.abs(x - 822) < 50) continue; conifer(x, cliffTop(x) + 14, 120 + (x * 7 % 70), P.mid, P.midL, x | 0, .34, 1); }
    } });
    L.push({ Z: 89, dyn: (lt) => { // waterfall pouring off the cliff lip
      const x0 = 800, y0 = cliffTop(822) + 6, y1 = CL.base - 6; X.fillStyle = vgrad(y0, y1, [[0, 'rgba(240,248,255,.92)'], [1, 'rgba(225,238,248,.85)']]); X.beginPath(); X.moveTo(x0, y0); X.lineTo(x0 + 46, y0); X.lineTo(x0 + 62, y1); X.lineTo(x0 - 14, y1); X.fill();
      for (let i = 0; i < 18; i++) { const y = y0 + ((lt * 420 + i * 53) % (y1 - y0)); X.fillStyle = `rgba(${i % 3 ? 255 : 170},${i % 3 ? 255 : 195},${i % 3 ? 255 : 220},.7)`; X.fillRect(x0 + (i * 13 % 44), y, 4, 34); }
      mistPuff(823, y1, 190, 70, '#ffffff', .7); mistPuff(823 + Math.sin(lt) * 20, y1 - 30, 130, 60, '#ffffff', .4);
    } });
    L.push({ Z: 50, haze: [P.haze, .3], draw() { treeBand(-300, W + 300, 1270, 180, 300, P, 85, { col: P.tree, colL: mix(P.tree, '#ffffff', .14), gap: 50, broad: .4, skip: (x) => x > 650 && x < 1010 }); } });
    L.push({ Z: 45, dyn: (lt) => fogBand(1280, 60, P.fog, .5, lt, .25, 8) });
    L.push({ Z: 12, draw() {
      groundAt(1330, P, 87, { amp: 8, spk: 800 });
      X.fillStyle = vgrad(1395, 1490, [[0, mix(P.path, P.haze, .2)], [1, P.path]]); X.beginPath(); X.moveTo(-M, 1400); for (let x = -M; x <= W + M; x += 60) X.lineTo(x, 1396 + Math.sin(x * .005) * 6); X.lineTo(W + M, 1488); X.lineTo(-M, 1488); X.fill();
      pebbles(-M, W + M, 1405, 1480, 90, 4, [P.pathD, '#b49070']); leafLitter(-M, W + M, 1340, H + M, 420, 6, ['#7a5a46', '#8c6a4e', '#5c4a3c', '#9a7a50']);
      for (const [x, y, h] of [[60, 1385, 70], [700, 1380, 55], [980, 1390, 80], [420, 1530, 60], [860, 1560, 90]]) tuft(x, y, h, P.grass, x);
      fernAt(1000, 1395, 160, P.nearL, null, 4, 6); rock(130, 1580, 230, 90, P, 6, { moss: 2 });
    } });
    L.push({ Z: 11.5, draw() { signpost(310, 1392, 900); } });
    L.push(hikerL(10, P, (lt) => [10 + lt * W10.v - 200, 1000, 480, 470], (lt) => {
      const x = 40 + lt * W10.v, p = walkS(lt * W10.f, { amp: .8, lean: 2, arm: .7 }); p.nod += kf(lt, [[0, 0], [1.0, 0], [1.4, -16], [2.4, -14], [2.8, 0]]);
      drawSide(x, 1445, W10.s, p, { expr: 'neutral', light: -1, t: lt });
    }, .5));
    L.push({ Z: 9, dyn: (lt) => motesD(lt, 26, 10, 0, 800, 1080, 1500, '#ffe6c0', 2.6) });
    L.push({ Z: 4.5, blur: 16, draw() { fernAt(40, 2060, 440, P.near, P.nearL, 8, 7, 1.7); fernAt(1060, 2080, 400, P.near, P.nearL, 9, 6, 1.6); } });
    return { layers: L };
  },
  cam(lt) { camKeys([[0, -20, 0, 0], [3.25, 20, -10, .6]], lt, .6); },
  ov(t, lt) { X.fillStyle = rad(W / 2, H / 2, H * .3, H * .72, [[0, 'rgba(255,236,210,0)'], [1, 'rgba(255,236,210,.32)']]); X.fillRect(0, 0, W, H); if ((lt * 12 | 0) % 7 === 0) { X.fillStyle = 'rgba(255,240,220,.04)'; X.fillRect(0, 0, W, H); } } };

// ---------------- S12 (33.9-36.25) "พอมืดแล้ว / อย่าเดินต่อ": night, switches on the headlamp, beam sweeps the dark ----------------
export const S12 = { t0: 33.9, t1: 36.25, vig: .55,
  build() {
    const P = PAL.NIGHT, L = [];
    L.push({ Z: 500, draw() { skyFill(P, ['#111930', '#25304e', '#3d4967']); starsAt(240, 5, 1000); moonAt(840, 560, 34, P); } });
    const r1 = ridgePts(1080, 70, 91);
    L.push({ Z: 160, haze: [P.haze, .45], draw() { hill(r1, H + M, P.hill[1], '#7d8db4'); for (let x = -250; x < W + 250; x += 40) uPine(x, yOn(r1, x) + 8, 60 + (x * 7 % 40), P.hill[1], x * 3 | 0); } });
    L.push({ Z: 110, dyn: (lt) => fogBand(1120, 70, P.fog, .45, lt, .2, 4) });
    L.push({ Z: 60, haze: [P.haze, .35], draw() { treeBand(-300, W + 300, 1200, 220, 380, P, 93, { col: P.tree, colL: mix(P.tree, '#8090b8', .25), gap: 48, broad: .35, light: 1 }); } });
    L.push({ Z: 50, dyn: (lt) => fogBand(1220, 70, P.fog, .4, lt, .25, 9) });
    L.push({ Z: 28, haze: [P.haze, .2], draw() { treeBand(-300, 420, 1320, 700, 1000, P, 94, { gap: 150, broad: .3, light: 1 }); treeBand(760, W + 300, 1320, 700, 1000, P, 95, { gap: 150, broad: .3, light: 1 }); } });
    L.push({ Z: 16, haze: [P.haze, .06], draw() { bigTrunk(70, -500, 1420, 130, P, 21, 1); bigTrunk(990, -500, 1400, 150, P, 22, 1); } });
    L.push({ Z: 10.5, draw() {
      groundAt(1400, P, 97, { amp: 8, spk: 800 }); leafLitter(-M, W + M, 1410, H + M, 600, 7, ['#4a3c38', '#56463e', '#3a3236', '#5e4c40']);
      for (const [x, h] of [[200, 60], [620, 50], [760, 80], [1020, 70]]) tuft(x, 1450, h, P.grass, x); fernAt(860, 1460, 170, P.nearL, null, 7, 6); rock(940, 1560, 260, 100, P, 8, { moss: 3 });
    } });
    const LMP = { on: .32 };
    L.push(hikerL(10, P, [80, 800, 640, 760], (lt) => {
      const sweep = kf(lt, [[0, -4], [.5, -6], [1.1, 12], [1.7, -2], [2.35, 9]]);
      const p = breathe(Object.assign({}, STAND_S, { nod: sweep, lean: 2 }), lt, .8);
      p.nHT = kf(lt, [[0, [80, -560]], [.42, [80, -560]], [.95, [36, -258]]]);
      const info = drawSide(330, 1490, 1.0, p, { expr: 'worry', light: 1, t: lt, lampOn: lt > LMP.on });
      LMP.lp = lampSide(info, 330, 1490, 1.0);
    }));
    L.push({ Z: 10, op: 'screen', dyn: (lt) => { // headlamp beam + dust in it + pool on the ground
      if (!LMP.lp || lt < LMP.on) return; const k = clamp((lt - LMP.on) / .12, 0, 1) * (.9 + .1 * Math.sin(lt * 40)), [x, y, th] = LMP.lp, a = th + .1;
      glowAt(x, y, 70, '#fff6dc', .9 * k); beam(x, y, a, 1300, .2, '#ffeec8', .55 * k);
      const r = rng(5); for (let i = 0; i < 40; i++) { const d = 90 + r() * 950, aa = a + (r() - .5) * .3; circle(x + Math.cos(aa) * d + Math.sin(lt + i) * 8, y + Math.sin(aa) * d + Math.cos(lt * .7 + i) * 8, 1.4 + r() * 2.2, `rgba(255,240,205,${(.25 + r() * .45) * k})`); }
      const gy = 1420, d = (gy - y) / Math.max(.2, Math.sin(a)); if (d > 0 && d < 1500) glowAt(x + Math.cos(a) * d, gy, 260, '#ffe2b0', .3 * k);
    } });
    L.push({ Z: 12, dyn: (lt) => fireflies(lt, 9, 4, 100, 900, 1000, 1350, '#d8ff9a') });
    L.push({ Z: 4.5, blur: 16, draw() { fernAt(1020, 2080, 460, P.near, P.nearL, 13, 7); rock(60, 2080, 520, 230, P, 14, { moss: 2 }); } });
    return { layers: L };
  },
  cam(lt) { camKeys([[0, 0, 0, 0], [2.35, 20, -20, .8]], lt, .8); } };

// ---------------- S13 (36.25-40.25) "ป่ากลางคืนมีทั้งหน้าผา / และลำธารที่มองไม่เห็น": cliff edge, 8 m drop to a stream ----------------
const EDGE = [[470, 1000], [505, 1070], [482, 1170], [540, 1290], [522, 1400], [585, 1530], [566, 1650], [630, 1790]];
export const S13 = { t0: 36.25, t1: 40.25, vig: .5,
  build() {
    const P = PAL.NIGHT, L = [];
    L.push({ Z: 600, draw() { skyFill(P, ['#0f172c', '#22304e', '#3c4a6a']); starsAt(260, 13, 1100); moonAt(250, 420, 30, P); } });
    const r1 = ridgePts(900, 90, 131), r2 = ridgePts(1040, 100, 132);
    L.push({ Z: 260, haze: [P.haze, .5], draw() { hill(r1, H + M, P.hill[0], '#8494bb'); for (let x = -250; x < W + 250; x += 34) uPine(x, yOn(r1, x) + 8, 44 + (x * 13 % 30), P.hill[0], x | 0); } });
    L.push({ Z: 170, haze: [P.haze, .35], draw() { hill(r2, H + M, P.hill[1], '#7584aa'); for (let x = -250; x < W + 250; x += 46) uPine(x, yOn(r2, x) + 8, 64 + (x * 7 % 40), P.hill[1], x * 3 | 0); } });
    L.push({ Z: 120, dyn: (lt) => fogSea(1160, P, lt, 7, 3, .55) });
    L.push({ Z: 40, haze: [P.haze, [[1300, .5], [1800, .15]]], draw() { treeBand(560, W + 400, 1760, 260, 420, P, 133, { col: P.tree, colL: mix(P.tree, '#8090b8', .2), gap: 44, broad: .3, light: -1, gcol: P.groundD }); } });
    L.push({ Z: 30, dyn: (lt) => { fogBand(1640, 90, P.fog, .32, lt, .3, 11); } });
    L.push({ Z: 10, draw() { // stream at the foot of the cliff (dim) + near bank
      X.fillStyle = vgrad(1786, 1860, [[0, '#38507c'], [1, '#243659']]); X.beginPath(); X.moveTo(560, 1790); X.bezierCurveTo(760, 1780, 940, 1800, W + M, 1784); X.lineTo(W + M, 1862); X.bezierCurveTo(900, 1872, 760, 1856, 560, 1866); X.fill();
      X.fillStyle = vgrad(1850, H + M, [[0, P.ground], [1, P.groundD]]); X.fillRect(560, 1858, W + M - 560, H + M);
      pebbles(560, W + M, 1866, 2000, 80, 3, [P.rockD, P.rock]); for (let x = 640; x < W + M; x += 120) tuft(x, 1866, 40 + (x * 3 % 30), P.grass, x);
    } });
    L.push({ Z: 10, dyn: (lt) => { const r = rng(9); for (let i = 0; i < 26; i++) { const x = 600 + ((r() * 700 + lt * (60 + r() * 50)) % 700), y = 1796 + r() * 56, w2 = 16 + r() * 40; X.fillStyle = `rgba(210,228,255,${(.3 + r() * .4) * (.6 + .4 * Math.sin(lt * 3 + i))})`; X.fillRect(x, y, w2, 3); } } });
    L.push({ Z: 10.2, draw() { // plateau + cliff face
      const face = () => { X.beginPath(); X.moveTo(-M, 1000); for (const [x, y] of EDGE) X.lineTo(x, y); X.lineTo(640, H + M); X.lineTo(-M, H + M); X.closePath(); };
      face(); X.fillStyle = hgrad(-M, 640, [[0, P.rockD], [.7, P.rock], [1, P.rockL]]); X.fill();
      X.save(); face(); X.clip(); const r = rng(31);
      for (let i = 0; i < 14; i++) { const y = 1040 + i * 62 + r() * 30, x1 = EDGE.reduce((m, p, j) => (j && y >= EDGE[j - 1][1] && y <= p[1]) ? lerp(EDGE[j - 1][0], p[0], (y - EDGE[j - 1][1]) / (p[1] - EDGE[j - 1][1])) : m, 500); X.fillStyle = i % 2 ? 'rgba(0,0,0,.14)' : 'rgba(255,255,255,.05)'; X.beginPath(); X.moveTo(x1 - 260 - r() * 200, y); X.lineTo(x1, y - 8); X.lineTo(x1 + 2, y + 22); X.lineTo(x1 - 220, y + 30); X.fill(); }
      X.fillStyle = vgrad(990, 1060, [[0, P.ground], [1, hexA(P.ground, 0)]]); X.fillRect(-M, 990, 700, 80); X.restore();
      X.fillStyle = P.ground; X.beginPath(); X.moveTo(-M, 994); X.lineTo(470, 994); X.lineTo(476, 1008); X.lineTo(-M, 1012); X.fill();
      for (const [x, h] of [[40, 50], [180, 40], [300, 34], [440, 30]]) tuft(x, 998, h, P.grass, x); fernAt(110, 1000, 130, P.nearL, null, 3, 6); rock(250, 1000, 120, 46, P, 32, { moss: 2 });
      for (const [x, y] of [[506, 1080], [520, 1300], [575, 1540], [600, 1700]]) tuft(x, y, 30, P.moss, x | 0);
    } });
    L.push({ Z: 11, haze: [P.haze, .1], draw() { conifer(30, 1010, 820, P.mid, P.midL, 7, .3, 1); conifer(200, 1010, 560, P.mid, P.midL, 8, .32, 1); tuft(140, 1000, 60, P.grass, 3); } });
    const LMP = {};
    L.push(hikerL(10, P, [190, 560, 420, 460], (lt) => {
      const back = eIO((lt - 1.75) / .3), p = breathe(Object.assign({}, STAND_S, { nod: 38 - back * 4 + Math.sin(lt * 1.2) * 3, lean: lerp(5, -3, back), nSh: lerp(10, 22, back), nEl: lerp(30, 56, back), fSh: lerp(-6, 16, back), fEl: 40 }), lt, .8);
      const info = drawSide(392 - back * 16, 1000, .62, p, { expr: lt > 1.75 ? 'wide' : 'worry', light: 1, t: lt, lampOn: true });
      LMP.lp = lampSide(info, 392 - back * 16, 1000, .62);
    }));
    L.push({ Z: 10, op: 'screen', dyn: (lt) => { if (!LMP.lp) return; const [x, y, th] = LMP.lp; glowAt(x, y, 50, '#fff6dc', .9); const a = th + .38, d = (1810 - y) / Math.sin(a); beam(x, y, a, d * 1.1, .2, '#ffeec8', .45); glowAt(x + Math.cos(a) * d, 1815, 260, '#ffe2b0', .35); glowAt(x + Math.cos(a) * d, 1815, 110, '#ffffff', .25); } });
    L.push({ Z: 10, dyn: (lt) => { // 8 m measure
      if (lt < .6) return; const k = eIO((lt - .6) / .5), x = 720, y0 = 1000, y1 = 1800, ye = lerp(y0, y1, k);
      X.strokeStyle = C.yel; X.lineWidth = 6; X.setLineDash([16, 12]); X.beginPath(); X.moveTo(x, y0); X.lineTo(x, ye); X.stroke(); X.setLineDash([]);
      X.lineWidth = 6; X.beginPath(); X.moveTo(x - 30, y0); X.lineTo(x + 30, y0); X.stroke(); X.strokeStyle = hexA(C.yel, .5); X.lineWidth = 3; X.beginPath(); X.moveTo(480, y0); X.lineTo(x - 30, y0); X.stroke();
      if (k > .95) { X.strokeStyle = C.yel; X.lineWidth = 6; X.beginPath(); X.moveTo(x - 30, y1); X.lineTo(x + 30, y1); X.stroke(); X.save(); X.globalAlpha = clamp((lt - 1.05) / .2, 0, 1); pill('สูง 8 ม.', x + 130, 1660, 36, C.cream, C.ink); X.restore(); }
    } });
    L.push({ Z: 12, dyn: (lt) => fireflies(lt, 10, 6, 600, 1300, 1050, 1760, '#d8ff9a') });
    L.push({ Z: 4.5, blur: 18, on: (lt) => lt < 1.85, draw() { conifer(-60, 2300, 1500, P.near, P.nearL, 4, .3, 1); fernAt(1060, 2080, 420, P.near, P.nearL, 5, 6); } });
    return { layers: L };
  },
  cam(lt) { if (lt < 1.85) camKeys([[0, 0, 0, 0], [1.85, 10, -10, .4]], lt, .7); else camKeys([[1.85, 120, 300, 1.7], [4, 130, 320, 1.95]], lt, .6); } };

// ---------------- S14 (40.25-44.25) "หาต้นไม้ใหญ่พิงหลัง / แล้วปูใบไม้แห้งรองก่อนนั่ง" ----------------
const LEAFC = ['#a8692c', '#c48a3a', '#8a5426', '#d3a24a', '#7a4e24', '#b97a34'];
export function leafBed(cx, cy, rw, rh, n, seed, k = 1) { // mound of dry leaves (k = fraction shown)
  const r = rng(seed), m = Math.floor(n * k);
  X.fillStyle = 'rgba(0,0,0,.25)'; X.beginPath(); X.ellipse(cx, cy + 4, rw * Math.max(.3, k) * 1.05, rh * .35, 0, 0, 7); X.fill();
  for (let i = 0; i < m; i++) { const a = r() * Math.PI, d = Math.sqrt(r()), x = cx + Math.cos(a) * rw * d * (r() < .5 ? 1 : -1) * .98, y = cy - Math.sin(a) * rh * (1 - d) * .9 - r() * 6 + 4, s = 10 + r() * 9;
    X.fillStyle = LEAFC[i % LEAFC.length]; X.save(); X.translate(x, y); X.rotate(r() * 6.28); X.beginPath(); X.ellipse(0, 0, s, s * .45, 0, 0, 7); X.fill(); X.strokeStyle = 'rgba(60,30,10,.35)'; X.lineWidth = 1.5; X.beginPath(); X.moveTo(-s, 0); X.lineTo(s, 0); X.stroke(); X.restore(); }
}
export function treeNight(L, P, o = {}) { // shared set for S14 / S18: big trunk, night forest behind
  L.push({ Z: 500, draw() { skyFill(P, ['#0e1529', '#202b48', '#38446a']); starsAt(200, 9, 900); moonAt(o.moon?.[0] ?? 860, o.moon?.[1] ?? 420, 30, P); } });
  L.push({ Z: 90, haze: [P.haze, .45], draw() { treeBand(-300, W + 300, 1150, 260, 460, P, 141, { col: P.tree, colL: mix(P.tree, '#8090b8', .2), gap: 46, broad: .35, light: 1 }); } });
  L.push({ Z: 70, dyn: (lt) => fogBand(1170, 80, P.fog, .45, lt, .2, 5) });
  L.push({ Z: 30, haze: [P.haze, .22], draw() { treeBand(-300, W + 300, 1300, 700, 1000, P, 142, { gap: 160, broad: .3, light: 1 }); } });
  L.push({ Z: 10.6, draw() {
    groundAt(1370, P, 143, { amp: 8, spk: 900 }); leafLitter(-M, W + M, 1380, H + M, 700, 9, ['#4a3c38', '#56463e', '#3a3236', '#5e4c40']);
    bigTrunk(400, -600, 1430, 300, P, 33, 1);
    X.strokeStyle = '#2f4a33'; X.lineWidth = 9; X.lineCap = 'round'; X.beginPath(); X.moveTo(470, -200); X.bezierCurveTo(520, 300, 430, 700, 500, 1100); X.stroke(); X.lineWidth = 6; X.beginPath(); X.moveTo(330, 100); X.bezierCurveTo(300, 500, 380, 800, 340, 1000); X.stroke();
    for (let i = 0; i < 14; i++) { X.fillStyle = i % 2 ? '#3d6040' : '#2f4a33'; X.beginPath(); X.ellipse(500 + Math.sin(i) * 20, 120 + i * 70, 16, 8, i, 0, 7); X.fill(); }
    for (const [x, h] of [[850, 60], [1000, 80], [60, 50]]) tuft(x, 1430, h, P.grass, x); fernAt(1020, 1440, 170, P.nearL, null, 6, 6); rock(120, 1500, 200, 70, P, 4, { moss: 2 });
  } });
}
const CR = { hipY: 128, lean: 40, nFT: [70, -17], fFT: [-30, -17], nod: 12 };
export const S14 = { t0: 40.25, t1: 44.25, vig: .5,
  build() {
    const P = Object.assign({}, PAL.NIGHT, { amb: '#26325a', ambA: .3 }), L = [];
    treeNight(L, P);
    const ST = { sit: 1.85 };
    L.push({ Z: 10.3, dyn: (lt) => { const k = lt < ST.sit ? clamp(eIO((lt - .2) / 1.6) * .92, 0, .92) : 1; leafBed(590, 1440, 200, 70, 420, 41, k); } });
    L.push(hikerL(10, P, [260, 850, 800, 640], (lt) => {
      if (lt < ST.sit) {
        const s = Math.sin(lt * 8), p = Object.assign({}, CR, { nHT: [175 + 55 * s, -26 + 8 * Math.cos(lt * 8)], fHT: [150 - 45 * s, -36], lean: 40 + 3 * Math.sin(lt * 16) });
        const info = drawSide(850, 1446, 1.15, p, { dir: -1, expr: 'focus', light: 1, t: lt, lampOn: true });
        const hx = 850 - info.hand[0] * 1.15, hy = 1446 + info.hand[1] * 1.15; // leaves flicked toward the bed
        for (let i = 0; i < 6; i++) { const u = (lt * 2.4 + i / 6) % 1, x = lerp(hx, 600, u), y = lerp(hy, 1420, u) - Math.sin(u * Math.PI) * 70; X.fillStyle = LEAFC[i % 6]; X.save(); X.translate(x, y); X.rotate(lt * 6 + i); X.beginPath(); X.ellipse(0, 0, 11, 5, 0, 0, 7); X.fill(); X.restore(); }
      } else {
        const p = breathe(Object.assign({}, SIT, { nHT: [104, -132], fHT: [86, -126], nod: 4 }), lt, 1.2);
        drawSide(600, 1418, 1.12, p, { pack: false, expr: 'neutral', light: 1, t: lt, lampOn: true });
      }
    }));
    L.push({ Z: 10, dyn: (lt) => { if (lt >= ST.sit) { packOnGround(905, 1450, .8, P); leafBed(640, 1446, 230, 30, 60, 44, 1); } } });
    L.push({ Z: 10, op: 'screen', dyn: (lt) => { glowAt(lt < ST.sit ? 640 : 760, 1420, 300, '#ffd9a0', .28); } });
    L.push({ Z: 9, dyn: (lt) => { fallLeavesD(lt, 7, 3, ['#8a5426', '#a8692c', '#6a4a2a'], 0, W, .5); fireflies(lt, 8, 7, 0, 900, 1080, 1400, '#d8ff9a'); } });
    L.push({ Z: 6, blur: 14, draw() { fernAt(1000, 1850, 420, P.near, P.nearL, 15, 7); tuft(90, 1820, 240, P.near, 6); leafBed(300, 1880, 260, 50, 80, 45, 1); } });
    return { layers: L };
  },
  cam(lt) { if (lt < 1.85) camKeys([[0, 40, 0, 0], [1.85, 30, -10, .4]], lt, .7); else camKeys([[1.85, 85, 190, 2.4], [4, 80, 195, 2.75]], lt, .6); } };
