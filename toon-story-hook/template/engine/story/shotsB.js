// shots B15–B24 (23.38 – 47.0 s): it's just the night-guard auntie -> both scream -> back door -> price whisper -> parking lot -> car gone -> question card
import { M, camKeys, glowAt, hexA, mix, eIO } from '../flat.js';
import { drawSide, drawFront, walkS, STAND_S, STAND_F, breathe, headFront } from '../puppet.js';
import { hikerL, redPulse } from '../common.js';
import { MALL, LOT, AUNT, atriumBack, displayBed, backDoor, torch, guardCap, lotBack, coneAt } from './mallkit.js';
import { blurD, scr, bigHead, LIGHT_PLANT } from './shotsA.js';
const g = (o = {}) => Object.assign({ pack: false, lamp: false }, o);
const R0 = 50;
// front-view auntie with cap; returns drawFront info
function auntF(x, y, s, p, o) { const r = drawFront(x, y, s, p, g(Object.assign({ colors: AUNT }, o))); guardCap(x + r.hc[0] * s, y + r.hc[1] * s, R0 * s, 0); return r; }
function auntS(x, y, s, p, o) { const r = drawSide(x, y, s, p, g(Object.assign({ colors: AUNT }, o))); const d = o.dir || 1; guardCap(x + r.hc[0] * s * d, y + r.hc[1] * s, R0 * s, d, (r.hl || 0) * Math.PI / 180 * d); return r; }

// ---------- B15 (23.38-25.38) "ที่แท้ ก็แค่*ป้ายาม*รอบดึก": reveal — a tired night-guard auntie with a torch ----------
export const B15 = { t0: 23.38, t1: 25.38, vig: .5,
  build() { const L = []; atriumBack(L, { gy: 1250, seed: 16, shopZ: 60 });
    L.push({ Z: 34, op: 'screen', draw() { glowAt(560, 1300, 800, '#ffcf80', .3); } });
    L.push(hikerL(20, MALL, [260, 720, 560, 900], (lt) => { const p = breathe(Object.assign({}, STAND_F, { rSh: 24, rEl: 70, lSh: 10, lEl: 14 }), lt); const r = auntF(540, 1600, 1.25, p, { expr: lt < .7 ? 'tired' : 'smile', t: lt });
      const hd = r.arms[1].hd; torch(540 + hd[0] * 1.25, 1600 + hd[1] * 1.25, 1.2, 700, .7); }, .25));
    L.push({ Z: 7, blur: 18, draw() { LIGHT_PLANT(60, 2150, 2.1); } });
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, 40, .9], [2.0, 0, 0, .4]], lt, .3); }, dof: { top: .16, bot: .74 } };

// ---------- B16 (25.38-27.46) "แต่ป้า ตกใจกว่าคุณอีก": auntie's face, frozen in fright ----------
export const B16 = { t0: 25.38, t1: 27.46, vig: .55,
  build() { const L = []; L.push({ Z: 200, draw() { X.fillStyle = vgrad(-M, H + M, [[0, '#14162a'], [1, '#2a1e2a']]); X.fillRect(-M, -M, W + 2 * M, H + 2 * M); const r = rng(9); for (let i = 0; i < 16; i++) circle(r() * W, r() * H * .8, 40 + r() * 80, hexA(i % 2 ? '#ffcf80' : '#6a7aff', .08 + r() * .08)); } });
    L.push({ Z: 14, dyn: (lt) => { const sh = lt > .6 ? Math.sin(lt * 60) * 5 : 0; bigHead(540 + sh, 780, 4.4, { expr: lt < .6 ? 'neutral' : 'startle', t: lt, sweat: lt > .6, colors: AUNT, tilt: lt > .6 ? -4 : 0 }); guardCap(540 + sh, 780, R0 * 4.4, 0); } });
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, 0, .5], [2.08, 0, -20, 1.0]], lt, .3); CAM.z += punch(lt, .62, .45, .45); }, dof: { top: .12, bot: .76 } };

// ---------- B17 (27.46-29.14) "[ร้องลั่นทั้งห้าง]!": both scream, jump, the torch beam flails ----------
const SCREAM_S = { lean: -6, nSh: 160, nEl: 30, fSh: 150, fEl: 40, nHip: 8, fHip: -6, nKn: 10, fKn: 6 };
export const B17 = { t0: 27.46, t1: 29.14, vig: .45,
  build() { const L = []; atriumBack(L, { gy: 1260, seed: 17, shopZ: 60 });
    L.push({ Z: 33, op: 'screen', draw() { glowAt(540, 1200, 800, '#ffcf80', .3); } });
    L.push(hikerL(20, MALL, [0, 560, 1080, 1000], (lt) => { const j1 = -Math.abs(Math.sin(lt * 9)) * 60, j2 = -Math.abs(Math.sin(lt * 9 + 1.3)) * 60;
      drawSide(300, 1540 + j1, 1.12, breathe(SCREAM_S, lt * 4), g({ expr: 'startle', t: lt, dir: 1, sweat: true }));
      const r = auntS(790, 1540 + j2, 1.12, breathe(SCREAM_S, lt * 4 + 1), { expr: 'startle', t: lt, dir: -1, sweat: true });
      torch(790 - r.hand[0] * 1.12, 1540 + j2 + r.hand[1] * 1.12, -1.6 + Math.sin(lt * 7) * 1.3, 1200, .7); }, .2));
    L.push({ Z: 10, dyn: (lt) => scr(() => { speedLines(lt, .04, .45, .6); flashW(lt, .04, .12, .45); }) });
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, 0, .4], [1.68, 0, 0, .7]], lt, 2.4); CAM.z += punch(lt, .04, .5, .5); }, dof: { top: .14, bot: .76 } };

// ---------- B18 (29.14-31.91) "ป้าพาคุณออก*ประตูหลัง* / แล้วกระซิบว่า": service corridor, auntie leads to the back door ----------
function serviceBack(L) { L.push({ Z: 70, draw() { X.fillStyle = vgrad(-M, 1500, [[0, '#1a1c24'], [1, '#2e3038']]); X.fillRect(-M, -M, W + 2 * M, 1500 + M);
    for (const y of [300, 360]) { X.fillStyle = vgrad(y - 16, y + 16, [[0, '#8a8e98'], [1, '#3a3e48']]); X.fillRect(-M, y - 14, W + 2 * M, 28); }                // pipes
    for (let x = -M + 80; x < W + M; x += 320) { X.fillStyle = vgrad(600, 1100, [[0, '#3a3e4a'], [1, '#262830']]); X.fillRect(x, 700, 200, 420); X.fillStyle = 'rgba(255,255,255,.06)'; X.fillRect(x, 700, 200, 8); }   // stacked boxes / panels
    X.fillStyle = vgrad(1500, H + M, [[0, '#3a3c44'], [1, '#16171c']]); X.fillRect(-M, 1500, W + 2 * M, H + M - 1500);
    X.fillStyle = 'rgba(255,220,120,.6)'; for (let x = -M; x < W + M; x += 140) { X.save(); X.translate(x, 1520); X.transform(1, 0, -.6, 1, 0, 0); X.fillRect(0, 0, 70, 18); X.restore(); } } }); }
export const B18 = { t0: 29.14, t1: 31.91, vig: .5,
  build() { const L = []; serviceBack(L);
    L.push({ Z: 40, dyn: (lt) => backDoor(900, 1500, 300, 600, clamp((lt - 1.9) / .6, 0, 1), lt) });
    L.push(hikerL(20, MALL, [-200, 640, 1200, 900], (lt) => { const xa = lerp(330, 600, Math.min(1, lt / 2.4)), xg = lerp(40, 330, Math.min(1, lt / 2.4)), mv = lt < 2.4;
      drawSide(xg, 1560, 1.05, mv ? walkS((lt * 1.6 + .4) % 1, { amp: .8 }) : breathe(STAND_S, lt), g({ expr: 'neutral', t: lt }));
      const r = auntS(xa, 1560, 1.05, mv ? walkS((lt * 1.6) % 1, { amp: .8 }) : breathe(STAND_S, lt), { expr: 'smile', t: lt, dir: 1 });
      torch(xa + r.hand[0] * 1.05, 1560 + r.hand[1] * 1.05, .25, 700, .6); }, .25));
    return { layers: L }; },
  cam(lt) { camKeys([[0, -60, 0, .3], [2.77, 120, 0, .7]], lt, .4); }, dof: { top: .16, bot: .74 } };

// ---------- B19 (31.91-33.22) "เตียงที่หนูนอน": auntie leans in and whispers ----------
const WHISPER = { lean: 12, nSh: 150, nEl: 110, fSh: 10, fEl: 20, nHip: 2, fHip: -2, nKn: 3, fKn: 3, nod: 6 };
export const B19 = { t0: 31.91, t1: 33.22, vig: .5,
  build() { const L = []; serviceBack(L);
    L.push({ Z: 40, draw() { backDoor(900, 1500, 300, 600, 1, 0); } });
    L.push(hikerL(20, MALL, [0, 520, 1080, 1100], (lt) => { drawSide(380, 1660, 1.3, breathe(STAND_S, lt), g({ expr: 'wide', t: lt, dir: 1 }));
      auntS(690, 1660, 1.3, breathe(WHISPER, lt), { expr: 'smile', t: lt, dir: -1 });
      X.strokeStyle = 'rgba(255,255,255,.8)'; X.lineWidth = 6; X.lineCap = 'round'; for (let i = 0; i < 3; i++) { const ph = (lt * 1.5 + i / 3) % 1; X.globalAlpha = Math.sin(ph * Math.PI); X.beginPath(); X.arc(520 - ph * 40, 860, 30 + i * 18, Math.PI * .7, Math.PI * 1.3); X.stroke(); } X.globalAlpha = 1; }, .2));
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, 0, .5], [1.31, 0, -20, .9]], lt, .3); }, dof: { top: .14, bot: .76 } };

// ---------- B20 (33.22-34.92) "ราคา*30,000*นะ": flashback ECU of the bed's price tag ----------
export const B20 = { t0: 33.22, t1: 34.92, vig: .5,
  build() { const L = []; atriumBack(L, { gy: 1200, seed: 20, shopZ: 120 });
    L.push({ Z: 14, dyn: (lt) => displayBed(260, 1700, 2.0, { tagX: 220 }) });
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, 0, .3], [1.7, 0, -20, .8]], lt, .4); CAM.z += punch(lt, .05, .55, .5); }, grade: { sat: .9 }, dof: { top: .12, bot: .8 } };

// ---------- B21 (34.92-37.08) "คุณเดินไป*ลานจอดรถ* อย่างโล่งใจ": out in the night air, relieved ----------
export const B21 = { t0: 34.92, t1: 37.08, vig: .45,
  build() { const L = []; lotBack(L, { gy: 1180, bayX: 760 });
    L.push(hikerL(20, LOT, (lt) => [lerp(150, 520, lt / 2.16) - 320, 640, 640, 940], (lt) => drawSide(lerp(200, 570, lt / 2.16), 1520, 1.15, walkS((lt * 1.3) % 1, { amp: .8 }), g({ expr: 'smile', t: lt })), .35));
    L.push({ Z: 7, blur: 18, draw() { coneAt(980, 2100, 2.4); } });
    return { layers: L }; },
  cam(lt) { camKeys([[0, -60, 0, .3], [2.16, 60, -10, .8]], lt, .4); }, dof: { top: .16, bot: .72, haze: '#ffb060', hazeA: .04 } };

// ---------- B22 (37.08-38.50) "แต่...": low and slow on the empty bay ----------
export const B22 = { t0: 37.08, t1: 38.5, vig: .7,
  build() { const L = []; lotBack(L, { gy: 1100, bayX: 540, cars: false });
    L.push({ Z: 24, draw() { coneAt(540, 1500, .9); } });
    L.push({ Z: 22, dyn: (lt) => { X.save(); X.translate(300 + lt * 160, 1560 - Math.sin(lt * 4) * 20); X.rotate(lt * 2); X.fillStyle = vgrad(-20, 20, [[0, '#e8e0cc'], [1, '#a8a090']]); rr(-34, -22, 68, 44, 4); X.fill(); X.restore(); } });
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, 20, .2], [1.42, 0, 0, .9]], lt, .2); }, dof: { top: .18, bot: .76 } };

// ---------- B23 (38.50-40.45) "รถของคุณ [ไม่อยู่แล้ว]!": her face, shock ----------
export const B23 = { t0: 38.5, t1: 40.45, vig: .55,
  build() { const L = []; lotBack(L, { gy: 1500, bayX: 540, cars: false });
    L.push({ Z: 14, dyn: (lt) => { const sh = lt > .56 ? Math.sin(lt * 70) * 6 * Math.max(0, 1 - (lt - .56) / 1) : 0; bigHead(540 + sh, 800, 4.5, { expr: lt < .56 ? 'neutral' : 'startle', t: lt, sweat: lt > .56 }); } });
    L.push({ Z: 10, dyn: (lt) => scr(() => { if (lt > .56) redPulse(lt, .6); speedLines(lt, .56, .4, .5); }) });
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, 0, .5], [1.95, 0, -20, 1.0]], lt, .3); CAM.z += punch(lt, .56, .55, .5); }, dof: { top: .12, bot: .78 } };

// ---------- B24 (40.45-47.0) end card background: she stands alone at the empty bay (heavily blurred) ----------
export const B24 = { t0: 40.45, t1: 47.2, vig: .6,
  build() { const L = []; lotBack(L, { gy: 1150, bayX: 540, cars: true });
    L.push(hikerL(20, LOT, [340, 760, 400, 800], (lt) => drawFront(540, 1560, 1.0, breathe(STAND_F, lt), g({ back: 1, t: lt })), .35));
    return { layers: L }; },
  cam(lt) { camKeys([[0, 0, 0, .2], [6.5, 0, 0, .6]], lt, .3); }, dof: { top: .3, bot: .5, blur: 14 } };
