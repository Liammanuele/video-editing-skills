// shots S1-S7 (dusk: lost at the fork, sunset over the fog sea, hurrying, the mistake, the map, stop, sit + phone)
import { PAL, M, camKeys, kf, skyFill, sunAt, moonAt, glowAt, starsAt, ridgePts, silhouette, yOn, hill, uPine, conifer, broad, bigTrunk, rock, tuft, fernAt, leafLitter, pebbles, groundAt, trail, fogBand, fogSea, mistPuff, beam, godRays, shadowE, motesD, fireflies, fallLeavesD, hexA, mix, toScr, CAM, eIO } from '../flat.js';
import { drawSide, drawFront, walkS, strideS, STAND_S, STAND_F, lerpP, breathe, headFront } from '../puppet.js';
import { hikerL, fixX, fixY, many, birdsD, rings, redPulse } from '../common.js';

// forest band of trees between x0..x1 at base y (mix of conifers / broadleaf), colours hazed by caller
export function treeBand(x0, x1, y, hmin, hmax, P, seed, o = {}) {
  const r = rng(seed), gap = o.gap ?? 70;
  for (let x = x0; x < x1; x += gap * (.6 + r() * .8)) {
    if (o.skip && o.skip(x)) continue; const h = lerp(hmin, hmax, r()), yy = y + (r() - .5) * (o.jit ?? 30);
    if (o.ground !== false && x === x0) { X.fillStyle = o.gcol || P.ground; X.fillRect(x0 - 200, y - 6, x1 - x0 + 400, H + 600 - y); }
    if (r() < (o.broad ?? .3)) broad(x, yy, h * .8, o.col || P.mid, o.colL || P.midL, o.trunk || P.trunk, seed + x | 0, o.light ?? -1);
    else conifer(x, yy, h, o.col || P.mid, o.colL || P.midL, seed + x | 0, o.w ?? .34, o.light ?? -1);
  }
}

// ---------------- S1 (0-2.55) "ถ้าวันหนึ่ง / คุณหลงทางในป่า": dusk, standing at a trail fork, looking left/right ----------------
export const S1 = { t0: 0, t1: 2.55, vig: .45,
  build() {
    const P = PAL.DUSK, L = [];
    L.push({ Z: 400, draw() { skyFill(P); sunAt(790, 960, 44, P); } });
    const h1 = ridgePts(1035, 60, 11), h2 = ridgePts(1080, 70, 23);
    L.push({ Z: 170, haze: [P.haze, .5], draw() { hill(h1, H + M, P.hill[0], '#f7d7c0'); for (let x = -260; x < W + 260; x += 34) uPine(x, yOn(h1, x) + 8, 50 + (x * 13 % 37), P.hill[0], x | 0); } });
    L.push({ Z: 120, haze: [P.haze, .35], draw() { hill(h2, H + M, P.hill[1], '#f2c8b4'); for (let x = -250; x < W + 250; x += 46) uPine(x, yOn(h2, x) + 8, 70 + (x * 7 % 45), P.hill[1], x * 3 | 0); } });
    L.push({ Z: 100, dyn: (lt) => fogBand(1110, 70, P.fog, .75, lt, .2, 2) });
    L.push({ Z: 60, haze: [P.haze, .45], draw() { treeBand(-300, W + 300, 1165, 170, 280, P, 31, { col: P.tree, colL: mix(P.tree, '#ffffff', .12), gap: 52, broad: .35 }); } });
    L.push({ Z: 50, dyn: (lt) => { fogBand(1170, 60, P.fog, .55, lt, .25, 5); } });
    L.push({ Z: 28, haze: [P.haze, .22], draw() {
      treeBand(-320, 300, 1205, 420, 700, P, 41, { gap: 95, broad: .25, light: 1 }); treeBand(800, W + 320, 1195, 420, 680, P, 42, { gap: 95, broad: .3, light: 1 });
      for (const [x, y] of [[250, 1215], [860, 1205]]) tuft(x, y, 40, P.grass, x);
    } });
    L.push({ Z: 26, op: 'screen', dyn: (lt) => godRays(860, 820, 2.05, 6, 1500, P.light, .07, 5, lt) });
    // ground + forked trail
    L.push({ Z: 12, draw() {
      groundAt(1215, P, 7, { amp: 8, spk: 700 });
      trail([[540, H + 200, 760], [540, 1560, 330], [545, 1330, 170], [548, 1250, 110]], P);
      trail([[548, 1262, 100], [430, 1225, 60], [330, 1205, 34]], P); trail([[548, 1262, 100], [670, 1222, 58], [790, 1203, 32]], P);
      leafLitter(-200, W + 200, 1230, H + 200, 380, 3, ['#7a5a46', '#8c6a4e', '#5c4a3c', '#9a7a50']); pebbles(300, 800, 1300, 1900, 60, 4, [P.pathD, '#b49070']);
      for (const [x, y, h] of [[130, 1330, 70], [960, 1310, 60], [250, 1480, 90], [880, 1520, 100], [30, 1600, 120]]) tuft(x, y, h, P.grass, x);
      fernAt(70, 1380, 170, P.nearL, mix(P.nearL, '#ffffff', .15), 2, 7); fernAt(1010, 1360, 150, P.nearL, null, 3, 6);
      rock(880, 1300, 170, 70, P, 9, { moss: 3 });
    } });
    L.push({ Z: 11, dyn: (lt) => { mistPuff(300 + lt * 8, 1260, 420, 60, P.fog, .35); mistPuff(850 - lt * 6, 1240, 380, 50, P.fog, .3); } });
    L.push(hikerL(10, P, [180, 880, 720, 900], (lt) => {
      const yaw = kf(lt, [[0, -.1], [.28, -.8], [.85, -.75], [1.2, .72], [1.85, .78], [2.35, .25]]);
      const p = breathe(Object.assign({}, STAND_F, { yaw, lSh: 10, rSh: 10, lEl: 14, rEl: 12, tilt: yaw * -4 }), lt);
      drawFront(540, 1640, 1.08, p, { expr: 'worry', light: 1, look: yaw * 1.2 });
    }));
    L.push({ Z: 9, dyn: (lt) => motesD(lt, 30, 7, 200, 900, 900, 1400, '#ffe2b8', 2.6) });
    L.push({ Z: 7, blur: 3, draw() { bigTrunk(40, -400, 1560, 150, P, 3, 1); bigTrunk(1060, -400, 1520, 120, P, 4, 1); } });
    L.push({ Z: 4, blur: 16, draw() { fernAt(60, 2050, 480, P.near, P.nearL, 8, 7, 1.7); fernAt(1040, 2100, 420, P.near, P.nearL, 9, 6, 1.6); rock(760, 2090, 420, 150, P, 12, { moss: 2 }); } });
    return { layers: L };
  },
  cam(lt) { camKeys([[0, 0, 0, 0], [2.55, -10, -18, .85]], lt, 1); } };

// ---------------- S2 (2.55-4.45) "ฟ้ากำลังจะมืด": on a rock over the fog sea, sun going down ----------------
export const S2 = { t0: 2.55, t1: 4.45, vig: .42,
  build() {
    const P = Object.assign({}, PAL.DUSK, { sky: ['#4c5285', '#d18a8e', '#f8b57a'], haze: '#efb39c', fog: '#f6d6cb' }), L = [];
    L.push({ Z: 500, draw() { skyFill(P); } });
    L.push({ Z: 480, dyn: (lt) => sunAt(720, 1010 + lt * 16, 50, P) });
    const r1 = ridgePts(1095, 55, 51), r2 = ridgePts(1150, 80, 52), r3 = ridgePts(1235, 95, 53);
    L.push({ Z: 180, haze: [P.haze, .45], draw() { hill(r1, H + M, '#b38aa4', '#ffd9c0'); for (let x = -250; x < W + 250; x += 30) uPine(x, yOn(r1, x) + 6, 40 + (x * 13 % 30), '#b38aa4', x | 0); } });
    L.push({ Z: 130, dyn: (lt) => fogBand(1170, 60, P.fog, .7, lt, .15, 9) });
    L.push({ Z: 120, haze: [P.haze, .3], draw() { hill(r2, H + M, '#8f7399', '#f7c6b2'); for (let x = -250; x < W + 250; x += 42) uPine(x, yOn(r2, x) + 8, 60 + (x * 7 % 40), '#8f7399', x * 3 | 0); } });
    L.push({ Z: 90, haze: [P.haze, .18], draw() { hill(r3, H + M, '#6d5c84', '#e9b6a8'); for (let x = -250; x < W + 250; x += 55) uPine(x, yOn(r3, x) + 10, 90 + (x * 11 % 60), '#5c4f75', x * 5 | 0); } });
    L.push({ Z: 70, dyn: (lt) => fogSea(1300, P, lt, 13, 4, .96) });
    L.push({ Z: 60, dyn: (lt) => birdsD(lt, 420, 820, 4, 14, '#4a3f5a', 70, 5) });
    L.push({ Z: 30, dyn: (lt) => { fogBand(1520, 90, P.fog, .6, lt, .3, 21); } });
    L.push({ Z: 14, draw() {
      rock(250, 1700, 1100, 260, P, 61, { moss: 7, top: '#c9aeb4' }); rock(-120, 1760, 600, 380, P, 62, { moss: 3 });
      for (const [x, y, h] of [[60, 1470, 60], [520, 1470, 50], [430, 1452, 40], [700, 1530, 70]]) tuft(x, y, h, P.grass, x);
    } });
    L.push(hikerL(10, P, [60, 960, 380, 560], (lt) => {
      const p = breathe(Object.assign({}, STAND_F, { lSh: 6, rSh: 6, lEl: 8, rEl: 8, tilt: kf(lt, [[0, 0], [1, 4], [1.9, 2]]) }), lt);
      drawFront(250, 1470, .72, p, { back: 1, light: 1 });
    }, .6));
    L.push({ Z: 9, dyn: (lt) => motesD(lt, 22, 9, 100, 1000, 900, 1500, '#ffe0b0', 2.4) });
    L.push({ Z: 5, blur: 12, draw() { rock(980, 2080, 640, 420, P, 66, { moss: 2 }); fernAt(60, 2050, 360, P.near, P.nearL, 4, 6); } });
    return { layers: L };
  },
  cam(lt) { camKeys([[0, 0, 0, 0], [1.9, 8, -14, .6]], lt, .8); } };

// ---------------- S3 (4.45-8.3) "คนส่วนใหญ่ / รีบเดินหาทางออก": hurrying, side tracking; cut closer at 1.9 s ----------------
const W3 = { s: .8, f: 1.08 }; W3.v = strideS(1.05) * W3.s * W3.f;
export const S3 = { t0: 4.45, t1: 8.3, vig: .45,
  build() {
    const P = PAL.DUSK, L = [];
    L.push({ Z: 600, draw() { skyFill(P, ['#5e5a8a', '#c98a96', '#f0b98e']); sunAt(980, 1030, 36, P, .8); } });
    L.push({ Z: 80, haze: [P.haze, .5], mx: 600, draw() { treeBand(-600, W + 600, 1240, 300, 520, P, 71, { col: P.tree, colL: mix(P.tree, '#ffffff', .12), gap: 46, broad: .4 }); } });
    L.push({ Z: 70, mx: 600, dyn: (lt) => fogBand(1250, 70, P.fog, .6, lt, .2, 3) });
    L.push({ Z: 30, haze: [P.haze, .25], mx: 1200, draw() { treeBand(-1200, W + 1200, 1330, 700, 1000, P, 72, { gap: 170, broad: .35, light: 1 }); } });
    L.push({ Z: 16, haze: [P.haze, .1], mx: 1500, draw() { for (let x = -1400; x < W + 1500; x += 640) bigTrunk(x, -500, 1395, 95, P, x | 0, 1); } });
    L.push({ Z: 28, op: 'screen', dyn: (lt) => godRays(1100 + CAM.x * .35, 760, 2.2, 6, 1700, P.light, .06, 8, lt) });
    L.push({ Z: 10, mx: 1700, draw() {
      groundAt(1350, P, 17, { amp: 10, spk: 2600, x0: -1800, x1: W + 1800 });
      X.fillStyle = vgrad(1395, 1500, [[0, mix(P.path, P.haze, .2)], [1, P.path]]); X.beginPath(); X.moveTo(-1700, 1405); for (let x = -1700; x <= W + 1700; x += 80) X.lineTo(x, 1402 + Math.sin(x * .004) * 6); X.lineTo(W + 1700, 1490); X.lineTo(-1700, 1490); X.fill();
      leafLitter(-1700, W + 1700, 1360, 1900, 1100, 5, ['#7a5a46', '#8c6a4e', '#5c4a3c', '#9a7a50']); pebbles(-1700, W + 1700, 1420, 1480, 160, 6, [P.pathD, '#b49070']);
      for (let x = -1650; x < W + 1700; x += 90 + (x * 7 % 60)) tuft(x, 1395 + (x % 3) * 4, 40 + (x * 3 % 50), P.grass, x | 0);
      for (let x = -1500; x < W + 1700; x += 420) { fernAt(x, 1385, 130, P.nearL, null, x | 0, 6); rock(x + 220, 1530, 150, 60, P, x | 0, { moss: 2 }); }
    } });
    L.push(hikerL(10, P, () => [fixX(470) - 300, 850, 600, 680], (lt) => {
      const x = fixX(470), p = walkS(lt * W3.f, { amp: 1.05, lean: 7, arm: 1.15 });
      drawSide(x, 1455, W3.s, p, { expr: 'worry', light: 1, t: lt });
    }));
        L.push({ Z: 4.5, blur: 16, mx: 3200, draw() { for (let x = -3000; x < W + 3200; x += 520) { fernAt(x, 2000, 420, P.near, P.nearL, x | 0, 7, 1.7); tuft(x + 260, 1980, 200, P.near, x | 0); } } });
    return { layers: L };
  },
  cam(lt) { const x = W3.v * lt; if (lt < 1.9) camKeys([[0, x, 0, 0], [1.9, x, -10, .35]], lt, .6); else camKeys([[1.9, x, 250, 3.5], [3.85, x, 240, 3.8]], lt, .6); CAM.x = x; } };

// shared: dusk forest backdrop for close shots (blurred), palette P
export function forestBack(L, P, o = {}) {
  L.push({ Z: 500, draw() { skyFill(P); if (o.sun) sunAt(o.sun[0], o.sun[1], 40, P, .8); if (o.moon) moonAt(o.moon[0], o.moon[1], 30, P); if (o.stars) starsAt(160, 3, 1000); } });
  L.push({ Z: 80, haze: [P.haze, .45], blur: o.blur0 ?? 6, draw() { treeBand(-300, W + 300, o.y0 ?? 1150, 260, 460, P, 91, { col: P.tree, colL: mix(P.tree, '#ffffff', .12), gap: 50, broad: .4 }); } });
  L.push({ Z: 70, dyn: (lt) => fogBand((o.y0 ?? 1150) + 20, 80, P.fog, .55, lt, .2, 4) });
  L.push({ Z: 30, haze: [P.haze, .25], blur: o.blur1 ?? 10, draw() { treeBand(-300, W + 300, o.y1 ?? 1300, 700, 1000, P, 92, { gap: 160, broad: .35, light: o.light ?? 1 }); } });
}

// ---------------- S4 (8.3-11.15) "แต่นั่นคือ / ความผิดพลาดที่อันตรายที่สุด": face close-up, wide eyes, sweat, red pulse ----------------
export const S4 = { t0: 8.3, t1: 11.15, vig: .55,
  build() {
    const P = Object.assign({}, PAL.DUSK, { sky: ['#4a4c7c', '#a8728e', '#d99a8e'], haze: '#b88a9a', amb: '#5a3f62', ambA: .16 }), L = [];
    forestBack(L, P, { sun: [900, 1050], blur0: 10, blur1: 18 });
    L.push({ Z: 26, op: 'screen', dyn: (lt) => godRays(980, 700, 2.2, 5, 1500, P.light, .07, 3, lt) });
    L.push(hikerL(10, P, [-300, 420, 1680, 1600], (lt) => {
      const yaw = kf(lt, [[0, .15], [.5, -.25], [1.1, .3], [1.5, -.1], [2.85, .05]]) + Math.sin(lt * 23) * .015 * (lt > 1.1 ? 1 : 0);
      const p = breathe(Object.assign({}, STAND_F, { yaw, lSh: 14, rSh: 14, lEl: 10, rEl: 10 }), lt * 1.6, 1.5);
      drawFront(540, 2690, 3.45, p, { expr: 'wide', light: 1, sweat: true, t: lt });
    }));
    L.push({ Z: 9, dyn: (lt) => motesD(lt, 24, 4, 0, 300, W, 1500, '#ffd9b0', 3) });
    return { layers: L };
  },
  cam(lt) { camKeys([[0, 0, 0, 0], [2.85, 0, -40, 1.1]], lt, 1.2); },
  ov(t, lt) { if (lt > 1.05) redPulse(lt, clamp((lt - 1.05) / .25, 0, 1)); } };

// ---------------- S5 (11.15-15.3) "เพราะยิ่งเดิน / ยิ่งห่างจากจุดที่คนจะตามหาคุณ": top-down map + magnifier lens ----------------
const MAPK = { cx: 540, cy: 1040, R: 360, start: [540, 1040], loop: [] };
(() => { const pts = []; for (let i = 0; i <= 140; i++) { const u = i / 140, a = u * Math.PI * 3.2 + .6, r = 30 + u * 245; pts.push([540 + Math.cos(a) * r * 1.0, 1040 + Math.sin(a) * r * .8]); } MAPK.loop = pts; })();
function mapDraw(P, sharp) {
  const r = rng(7);
  X.fillStyle = '#5e7a4e'; X.fillRect(-M, -M, W + 2 * M, H + 2 * M);
  for (let i = 0; i < 900; i++) { X.fillStyle = r() < .5 ? 'rgba(0,0,0,.06)' : 'rgba(255,255,255,.05)'; X.fillRect(r() * (W + 2 * M) - M, r() * (H + 2 * M) - M, 6 + r() * 14, 3 + r() * 6); }
  // stream
  X.strokeStyle = '#7fb0c8'; X.lineWidth = 34; X.lineCap = 'round'; X.beginPath(); X.moveTo(-M, 520); X.bezierCurveTo(300, 600, 500, 380, 760, 560); X.bezierCurveTo(940, 690, 1100, 620, W + M, 700); X.stroke();
  X.strokeStyle = 'rgba(255,255,255,.35)'; X.lineWidth = 6; X.stroke();
  // trail
  X.strokeStyle = '#c9a77c'; X.lineWidth = 22; X.beginPath(); X.moveTo(470, H + M); X.bezierCurveTo(560, 1500, 470, 1300, 540, 1040); X.bezierCurveTo(590, 880, 720, 840, 840, 690); X.stroke();
  // canopies (shadow, body, lit cap)
  const trees = []; for (let i = 0; i < 260; i++) { const x = r() * (W + 2 * M) - M, y = r() * (H + 2 * M) - M; if (Math.hypot(x - 540, y - 1040) < 70) continue; trees.push([x, y, 26 + r() * 34, r()]); }
  trees.sort((a, b) => a[1] - b[1]);
  for (const [x, y, s, v] of trees) { circle(x + s * .35, y + s * .45, s, 'rgba(20,35,25,.35)'); circle(x, y, s, v < .3 ? '#3f6b45' : v < .7 ? '#4a7a4c' : '#3a5e40'); circle(x - s * .25, y - s * .28, s * .6, v < .5 ? '#5f9258' : '#56885a'); if (sharp) circle(x - s * .4, y - s * .45, s * .22, 'rgba(255,255,255,.12)'); }
}
export const S5 = { t0: 11.15, t1: 15.3, vig: .4,
  build() {
    const P = PAL.DUSK, L = [];
    L.push({ Z: 10, blur: 14, draw() { mapDraw(P, false); X.fillStyle = 'rgba(20,25,40,.38)'; X.fillRect(-M, -M, W + 2 * M, H + 2 * M); } });
    const sharp = { Z: 10, m: 300, draw() { mapDraw(P, true); } };
    L.push(sharp);
    sharp.dyn = (lt) => {}; sharp.on = () => false; // baked only; drawn inside the lens by ov
    return { layers: L, sharp };
  },
  cam(lt) { camKeys([[0, 0, 140, 0, 0], [4.15, 0, 140, .7, .02]], lt, .4); },
  ov(t, lt, S) {
    const { cx, cy, R } = MAPK, [lx0, ly0, sc] = toScr(cx, cy, 10), Rr = R * sc;
    X.save(); X.beginPath(); X.arc(lx0, ly0, Rr, 0, 7); X.clip();
    X.translate(lx0, ly0); X.scale(1.22 * sc, 1.22 * sc); X.translate(-cx, -cy); const B = S.sharp.B; X.drawImage(B.c, -B.mx, -B.my, B.c.width / B.q, B.c.height / B.q);
    // search radius
    X.setLineDash([16, 14]); X.strokeStyle = 'rgba(255,255,255,.85)'; X.lineWidth = 5; X.beginPath(); X.arc(540, 1040, 150, 0, 7); X.stroke(); X.setLineDash([]);
    X.fillStyle = 'rgba(255,255,255,.08)'; X.beginPath(); X.arc(540, 1040, 150, 0, 7); X.fill();
    // walked path
    const k = clamp((t - 11.5) / 3.4, 0, 1), n = Math.floor(k * (MAPK.loop.length - 1));
    X.setLineDash([14, 12]); X.strokeStyle = C.red; X.lineWidth = 9; X.lineCap = 'round'; X.beginPath(); MAPK.loop.slice(0, n + 1).forEach((p, i) => i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])); X.stroke(); X.setLineDash([]);
    const pin = (x, y, col) => { X.fillStyle = 'rgba(0,0,0,.3)'; X.beginPath(); X.ellipse(x, y + 4, 16, 6, 0, 0, 7); X.fill(); X.fillStyle = col; X.beginPath(); X.moveTo(x, y); X.bezierCurveTo(x - 30, y - 40, x - 26, y - 76, x, y - 76); X.bezierCurveTo(x + 26, y - 76, x + 30, y - 40, x, y); X.fill(); circle(x, y - 50, 11, '#fff'); };
    pin(540, 1040, '#2fa45a'); const q = MAPK.loop[n]; pin(q[0], q[1], C.red);
    X.restore();
    // labels in screen space
    const [sx, sy] = toScr(540, 1040, 10); pill('จุดเริ่ม', sx, sy + 50, 28, 'rgba(25,30,40,.85)');
    const [qx, qy] = toScr(q[0] + (q[0] - cx) * .22, q[1] + (q[1] - cy) * .22, 10); pill('คุณ', qx, qy - 130, 28, C.red);
    // lens rim
    X.lineWidth = 22; X.strokeStyle = '#f3ead6'; X.shadowColor = 'rgba(0,0,0,.45)'; X.shadowBlur = 30; X.beginPath(); X.arc(lx0, ly0, Rr, 0, 7); X.stroke(); X.shadowColor = 'transparent';
    X.lineWidth = 4; X.strokeStyle = 'rgba(120,100,70,.5)'; X.beginPath(); X.arc(lx0, ly0, Rr - 11, 0, 7); X.stroke();
    X.save(); X.translate(lx0 + Rr * .74, ly0 + Rr * .74); X.rotate(-.78); X.fillStyle = '#3b3530'; X.beginPath(); X.roundRect(-26, 10, 52, 230, 22); X.fill(); X.fillStyle = '#5a5048'; X.fillRect(-26, 10, 52, 30); X.restore();
    // compass + scale
    X.save(); X.translate(lx0 - Rr * .78, ly0 + Rr * .6); circle(0, 0, 34, '#f3ead6'); X.fillStyle = C.red; X.beginPath(); X.moveTo(0, -26); X.lineTo(9, 0); X.lineTo(-9, 0); X.fill(); X.fillStyle = '#556'; X.beginPath(); X.moveTo(0, 26); X.lineTo(9, 0); X.lineTo(-9, 0); X.fill(); X.restore();
  } };

// ---------------- S6 (15.3-17.85) "กฎข้อแรก / หยุดอยู่กับที่": walks into a pool of light and stops ----------------
const W6 = { s: .92, stop: 1.15 }; W6.st = strideS(.9) * W6.s;
export const S6 = { t0: 15.3, t1: 17.85, vig: .45,
  build() {
    const P = Object.assign({}, PAL.LATE, { sky: ['#3b3a6a', '#8a6a90', '#d49a9a'], haze: '#a08aa8', fog: '#d9c2d2', amb: '#4a3f6e', ambA: .2 }), L = [];
    L.push({ Z: 500, draw() { skyFill(P); sunAt(880, 980, 34, P, .7); } });
    L.push({ Z: 90, haze: [P.haze, .5], draw() { treeBand(-300, W + 300, 1180, 260, 460, P, 61, { col: P.tree, colL: mix(P.tree, '#ffffff', .12), gap: 48, broad: .4 }); } });
    L.push({ Z: 70, dyn: (lt) => fogBand(1190, 80, P.fog, .6, lt, .2, 6) });
    L.push({ Z: 30, haze: [P.haze, .22], draw() { treeBand(-300, 360, 1300, 700, 1050, P, 62, { gap: 140, broad: .3, light: 1 }); treeBand(820, W + 300, 1300, 700, 1050, P, 63, { gap: 140, broad: .3, light: 1 }); } });
    L.push({ Z: 16, haze: [P.haze, .08], draw() { bigTrunk(150, -500, 1385, 120, P, 6, 1); bigTrunk(960, -500, 1380, 140, P, 7, 1); } });
    L.push({ Z: 10, draw() {
      groundAt(1350, P, 27, { amp: 10, spk: 900 });
      X.fillStyle = vgrad(1400, 1500, [[0, mix(P.path, P.haze, .2)], [1, P.path]]); X.beginPath(); X.moveTo(-M, 1410); for (let x = -M; x <= W + M; x += 60) X.lineTo(x, 1406 + Math.sin(x * .005) * 5); X.lineTo(W + M, 1495); X.lineTo(-M, 1495); X.fill();
      leafLitter(-M, W + M, 1360, H + M, 520, 8, ['#6e5446', '#7c604c', '#4e4040', '#8a6e52']);
      for (const [x, h] of [[40, 80], [330, 50], [760, 60], [1000, 90]]) tuft(x, 1400, h, P.grass, x);
      fernAt(900, 1395, 150, P.nearL, null, 5, 6); rock(160, 1520, 220, 80, P, 4, { moss: 2 });
    } });
    L.push({ Z: 10, op: 'screen', dyn: (lt) => { glowAt(540, 1440, 420, P.light, .22 * clamp(lt / .6, .5, 1)); } });
    L.push({ Z: 12, op: 'screen', dyn: (lt) => { godRays(680, 120, 1.82, 5, 1500, P.light, .1, 11, lt); } });
    L.push(hikerL(10, P, [100, 700, 800, 820], (lt) => {
      const tt = Math.min(lt, W6.stop), v0 = 1.0, x = 250 + W6.st * (v0 * tt - .5 * (v0 / W6.stop) * tt * tt * .55);
      const ph = (x - 250) / W6.st; let p = walkS(ph, { amp: .9 * (1 - .45 * (tt / W6.stop)), lean: 4 });
      const k = clamp((lt - W6.stop) / .35, 0, 1); p = lerpP(p, breathe(Object.assign({}, STAND_S, { nod: -6 }), lt), eIO(k));
      drawSide(x, 1455, W6.s, p, { expr: lt > 1.4 ? 'focus' : 'worry', light: 1, t: lt });
    }));
    L.push({ Z: 9, dyn: (lt) => motesD(lt, 36, 6, 250, 700, 850, 1400, '#ffe2c0', 2.6, 12) });
    L.push({ Z: 4.5, blur: 16, draw() { fernAt(980, 2050, 460, P.near, P.nearL, 3, 7); rock(80, 2080, 520, 260, P, 7, { moss: 2 }); } });
    return { layers: L };
  },
  cam(lt) { camKeys([[0, -30, 0, 0], [2.55, 20, -20, .7]], lt, .8); } };

// ---------------- S7 (17.85-21.35) "นั่งลง / หายใจ / แล้วเช็กมือถือ": sits against a big tree, breathes, takes out the phone ----------------
export const SIT = { hipY: 34, lean: -12, nFT: [150, -17], fFT: [124, -17], nHT: [112, -150], fHT: [92, -140], nod: 6, nHand: 'open' };
export function packOnGround(x, y, s, P) { X.save(); X.translate(x, y); X.scale(s, s); shadowE(0, 4, 90, .35); X.fillStyle = '#b5631b'; X.beginPath(); X.roundRect(-55, -150, 110, 152, 26); X.fill(); X.fillStyle = hgrad(-55, 55, [[0, '#f2a650'], [.6, '#e5862c'], [1, '#b5631b']]); X.beginPath(); X.roundRect(-50, -146, 100, 144, 22); X.fill(); X.fillStyle = '#b5631b'; X.beginPath(); X.roundRect(-36, -90, 72, 50, 10); X.fill(); X.fillStyle = '#46522a'; X.beginPath(); X.roundRect(50, -50, 150, 50, 25); X.fill(); X.fillStyle = '#5d6b36'; X.beginPath(); X.roundRect(56, -46, 138, 40, 20); X.fill(); X.strokeStyle = '#3b3a26'; X.lineWidth = 6; X.beginPath(); X.moveTo(90, -50); X.lineTo(90, 0); X.moveTo(160, -50); X.lineTo(160, 0); X.stroke(); X.strokeStyle = '#b5631b'; X.lineWidth = 9; X.beginPath(); X.moveTo(-40, -130); X.quadraticCurveTo(-75, -80, -48, -20); X.stroke(); X.restore(); }
export function phoneSmall(hd, face, top, glowCol = '#bfe0ff') { // phone held in the near hand (side view), screen facing the face point
  if (top) return; const a = Math.atan2(face[1] - hd[1], face[0] - hd[0]);
  X.save(); X.translate(hd[0] + 4, hd[1] - 6); X.rotate(a + Math.PI / 2);
  X.fillStyle = '#15171c'; X.beginPath(); X.roundRect(-46, -6, 92, 15, 5); X.fill(); X.fillStyle = glowCol; X.fillRect(-42, 7, 84, 3);
  X.restore();
}
export const S7 = { t0: 17.85, t1: 21.35, vig: .5,
  build() {
    const P = Object.assign({}, PAL.LATE, { amb: '#3f3a66', ambA: .22 }), L = [];
    L.push({ Z: 500, draw() { skyFill(P); } });
    L.push({ Z: 90, haze: [P.haze, .5], draw() { treeBand(-300, W + 300, 1200, 260, 460, P, 71, { col: P.tree, colL: mix(P.tree, '#ffffff', .1), gap: 46, broad: .4 }); } });
    L.push({ Z: 70, dyn: (lt) => fogBand(1220, 80, P.fog, .55, lt, .2, 7) });
    L.push({ Z: 30, haze: [P.haze, .25], draw() { treeBand(-300, W + 300, 1320, 700, 1050, P, 72, { gap: 150, broad: .35, light: 1 }); } });
    L.push({ Z: 10.6, draw() {
      groundAt(1340, P, 37, { amp: 8, spk: 900 }); leafLitter(-M, W + M, 1350, H + M, 600, 9, ['#6e5446', '#7c604c', '#4e4040', '#8a6e52']);
      bigTrunk(150, -600, 1460, 270, P, 17, 1); X.fillStyle = 'rgba(0,0,0,.18)'; X.beginPath(); X.ellipse(330, 1462, 230, 26, 0, 0, 7); X.fill();
      for (const [x, h] of [[640, 60], [900, 80], [1040, 50]]) tuft(x, 1440, h, P.grass, x); fernAt(1010, 1450, 170, P.nearL, null, 6, 6);
      packOnGround(760, 1470, .85, P);
    } });
    L.push(hikerL(10, P, [120, 700, 760, 840], (lt) => {
      const k = eIO(clamp(lt / .85, 0, 1)), stand = Object.assign({}, STAND_S, { lean: 4 });
      let p = k < 1 ? lerpP(Object.assign({}, stand, { hipY: 266 }), Object.assign({}, SIT, { hipY: 34, nFT: null, fFT: null, nHip: 135, nKn: 115, fHip: 128, fKn: 104, nAn: 20, fAn: 24 }), k) : Object.assign({}, SIT);
      if (k >= 1) { p = breathe(p, lt, 1.6); const ph = clamp((lt - 1.9) / .6, 0, 1); if (ph > 0) { p.nHT = [lerp(112, 120, ph), lerp(-150, -212, eIO(ph))]; p.nod = lerp(6, 18, ph); } }
      const info = drawSide(380, 1460, 1.2, p, { pack: false, expr: lt > 1.0 && lt < 1.85 ? 'closed' : (lt > 2.2 ? 'focus' : 'tired'), light: 1, t: lt,
        holdN: (hd, fa, top) => { if (lt > 1.9) phoneSmall(hd, [0, -270], top); } });
    }));
    L.push({ Z: 10, op: 'screen', dyn: (lt) => { if (lt > 2.2) glowAt(470, 1150, 230, '#a8d4ff', .4 * clamp((lt - 2.2) / .3, 0, 1)); if (lt > .95 && lt < 1.9) { const u = ((lt - .95) % .9) / .9; mistPuff(500 + u * 100, 1150 - u * 30, 40 + u * 70, 30 + u * 40, '#ffffff', .4 * (1 - u)); } } });
    L.push({ Z: 4.5, blur: 16, draw() { fernAt(1000, 2080, 460, P.near, P.nearL, 13, 7); tuft(120, 2040, 260, P.near, 4); } });
    return { layers: L };
  },
  cam(lt) { if (lt < 1.85) camKeys([[0, 20, 0, 0], [1.85, 10, -15, .5]], lt, .8); else camKeys([[1.85, -50, 120, 3.4], [3.5, -55, 130, 3.8]], lt, .8); } };
