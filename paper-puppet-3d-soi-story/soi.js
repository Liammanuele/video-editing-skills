// SOI WORLD: a Thai shophouse lane ending at a wide canal. Built once, reused by every shot (night switch).
import { THREE, canvasTex, rng, clamp, lerp, skyDome, stars, lights, setFog, mist, softTex, fx, scene, cloudTex, emis } from './core3.js';
import { Batch, C, mixc, label, glowSprite, pot, stool, basin, dragonJar, cart } from './kit.js';

export const HW = 4.2, HD = 9, X0 = 4.6, NH = 13, Z0 = 16, G0 = 3.4, FH = 3.1;
export const hz = (i) => Z0 - i * HW;                       // centre z of house i
export const HOME = { i: 12, side: 1, roofY: G0 + FH * 2 }, AUNT = { i: 11, side: 1, roofY: G0 + FH * 2 };
const WALL = ['#f6e3c5', '#cfe8dc', '#f9cfc0', '#cfdff2', '#f3d7e6', '#e6dcf5', '#fff1b8', '#d8ecc6', '#f4c9a8', '#bfe0e6', '#f7d9d0', '#dfe9f7'];
const AWN = [['#ff8a6a', '#fff3e0'], ['#5fb7d6', '#ffffff'], ['#6fbf7a', '#f6ffe6'], ['#f2c14e', '#fff8dc'], ['#e77fa8', '#ffeef5'], ['#7f8fe6', '#eef0ff']];
const SIGNS = [['ร้านชำป้าพร', '#2f7f6f', '#fff7d6'], ['ซัก อบ รีด', '#3f6fd0', '#ffffff'], ['ก๋วยเตี๋ยวเรือ', '#d0452f', '#fff3c4'], ['ตัดผมชาย', '#33364a', '#ffd45e'], ['ข้าวมันไก่', '#f2b63a', '#5a2a12'], ['อาหารปลาฟ้า', '#1f6fa8', '#eaffff'], ['กาแฟโบราณ', '#6a3f2a', '#ffe9c4'], ['ร้านยาใจดี', '#2f9f6a', '#ffffff'], ['ซ่อมจักรยาน', '#e9e4d8', '#3a3a44'], ['คลินิกปลา', '#e86a8a', '#ffffff'], ['น้ำแข็งใส', '#7fd0e6', '#1f3f5a'], ['ขนมปังอบใหม่', '#f6d79a', '#7a3f1a'], ['ของเล่นปลา', '#b08fe6', '#ffffff']];
const LIT = ['#ffd98a', '#ffe9b8', '#ffc978', '#bfe6ff', '#ffe2a8'];

function house(B, E, D, SG, o) {            // local: front at z=0 facing +z, x across (w), y up
  const r = rng(o.seed), w = o.w ?? HW, n = o.floors, H = G0 + FH * n, col = o.col, trim = o.trim || '#fbf6ec', dk = C(col, .82);
  B.box(w - .03, H, HD, col, 0, H / 2, -HD / 2);
  B.box(w, .16, .3, trim, 0, G0 - .05, .12);
  // ---- ground floor
  const gk = o.ground;
  if (gk === 'shop') {
    B.box(w - .5, 2.75, .06, '#4a3a33', 0, 1.4, .02); E.box(w - .56, 2.6, .05, C('#ffcf8a', .95), 0, 1.4, .05);
    for (let k = 0; k < 3; k++) { D.box(w - .9, .05, .3, '#8a6a4a', 0, .8 + k * .62, .18); for (let j = 0; j < 9; j++) D.box(.22, .2 + r() * .22, .2, ['#e86a5a', '#f2c14e', '#6fbf7a', '#5fb7d6', '#f29ac0', '#ffffff', '#b08fe6'][Math.floor(r() * 7)], -w / 2 + .75 + j * (w - 1.5) / 8, 1.0 + k * .62, .2); }
    B.box(1.5, .9, .5, '#e9d9bf', -w / 2 + 1.2, .6, .75); B.box(1.56, .05, .56, '#c9a97f', -w / 2 + 1.2, 1.07, .75);
  } else if (gk === 'shutter') {
    B.box(w - .5, 2.75, .06, '#c9d1d6', 0, 1.4, .02); for (let k = 0; k < 13; k++) B.box(w - .5, .04, .03, '#aab4ba', 0, .25 + k * .2, .06); B.box(w - .4, .25, .2, '#9aa5ac', 0, 2.9, .08);
    B.box(.3, .06, .05, '#6a747a', 0, .5, .08);
  } else {                                  // folding gate + door
    B.box(w - .5, 2.75, .06, '#5a4a40', 0, 1.4, .02); E.box(w - 1.9, 1.2, .04, C('#ffdfa8', .7), .55, 1.9, .045);
    for (let k = 0; k < 18; k++) B.box(.035, 2.7, .04, '#aeb7bd', -w / 2 + .32 + k * (w - .64) / 17, 1.4, .08); B.box(w - .5, .05, .05, '#8a949a', 0, 2.7, .09); B.box(w - .5, .05, .05, '#8a949a', 0, .12, .09);
  }
  if (o.awn) { const [a, b] = o.awn, ns = 8, sw = (w - .2) / ns; for (let k = 0; k < ns; k++) B.box(sw, .05, 1.5, k % 2 ? a : b, -w / 2 + .1 + sw * (k + .5), 3.02, .72, 0, .3); B.box(w - .2, .2, .03, o.awn[0], 0, 2.74, 1.43); B.box(.04, .04, 1.4, '#8a949a', -w / 2 + .15, 3.2, .7, 0, .3); B.box(.04, .04, 1.4, '#8a949a', w / 2 - .15, 3.2, .7, 0, .3); }
  if (o.sign) SG.push({ t: o.sign, x: 0, y: G0 + .52, z: .2, w: w - .5, h: .72 });
  // meter box + pipe
  B.box(.3, .4, .15, '#d9dde0', w / 2 - .32, 1.9, .1); B.cyl(.05, .05, H - .4, dk, -w / 2 + .12, H / 2, .08, 6);
  // ---- upper floors
  for (let k = 0; k < n; k++) {
    const y = G0 + k * FH; if (k) B.box(w, .12, .22, trim, 0, y, .1);
    const bal = o.style[k % o.style.length] === 'b';
    if (bal) {
      B.box(w - .15, .12, 1.1, trim, 0, y + .08, .55); B.box(w - .15, .06, .06, '#7f8a93', 0, y + 1.1, 1.07); for (let j = 0; j < 14; j++) B.box(.035, 1.0, .035, '#9aa5ad', -w / 2 + .12 + j * (w - .24) / 13, y + .6, 1.07);
      for (const sx of [-1, 1]) B.box(.035, 1.0, 1.05, '#9aa5ad', sx * (w / 2 - .1), y + .6, .55);
      B.box(2.2, 2.2, .08, trim, 0, y + 1.25, .03); for (const sx of [-1, 1]) { B.box(.98, 2.0, .04, '#7fa7c4', sx * .52, y + 1.25, .07); if (r() < o.lit) E.box(.96, 1.98, .03, C(LIT[Math.floor(r() * LIT.length)], 1.15), sx * .52, y + 1.25, .095); }
      if (r() < .8) { D.cyl(.012, .012, w - .5, '#555', 0, y + 2.2, .9, 4, 0, Math.PI / 2); let cx = -w / 2 + .5; while (cx < w / 2 - .6) { const cw = .3 + r() * .35, ch = .45 + r() * .4; D.box(cw, ch, .03, ['#f29ac0', '#ffffff', '#5fb7d6', '#f2c14e', '#e86a5a', '#8fcf9a', '#b08fe6', '#fff3c4'][Math.floor(r() * 8)], cx + cw / 2, y + 2.18 - ch / 2, .9); cx += cw + .1 + r() * .2; } }
      for (let j = 0; j < 3; j++) if (r() < .75) pot(D, -w / 2 + .5 + j * 1.2 + r() * .3, .75 + r() * .15, .7 + r() * .4, Math.floor(r() * 3), y + .14);
    } else {
      for (const sx of [-1, 1]) {
        const x = sx * w / 4; B.box(1.3, 1.6, .1, trim, x, y + 1.7, .04); B.box(1.1, 1.4, .05, '#7fa7c4', x, y + 1.7, .08); B.box(.05, 1.4, .06, trim, x, y + 1.7, .1); B.box(1.1, .05, .06, trim, x, y + 1.9, .1); B.box(1.4, .08, .2, trim, x, y + .88, .12);
        if (r() < o.lit) { E.box(.5, 1.36, .03, C(LIT[Math.floor(r() * LIT.length)], 1.15), x - .27, y + 1.7, .105); E.box(.5, 1.36, .03, C(LIT[Math.floor(r() * LIT.length)], 1.15), x + .27, y + 1.7, .105); }
        if (r() < .45) { const ac = o.awn ? o.awn[0] : '#8fb7c9'; B.box(1.4, .05, .6, ac, x, y + 2.62, .3, 0, .45); }
        if (r() < .4) pot(D, x + .3, .2, .55, Math.floor(r() * 3), y + .92);
      }
    }
    if (r() < .7) { const ax = (r() < .5 ? -1 : 1) * (w / 2 - .6); B.box(.8, .5, .35, '#eef1f3', ax, y + (bal ? 2.75 : .5), .22); D.cyl(.17, .17, .02, '#3a444c', ax + .12, y + (bal ? 2.75 : .5), .4, 10, Math.PI / 2); }
  }
  // ---- roof
  B.box(w, .14, .34, trim, 0, H + .05, .1);
  if (o.roof === 'tile') { for (const sx of [-1, 1]) B.box(w / 2 + .35, .1, HD + .5, sx > 0 ? '#d9694a' : '#e07a55', sx * (w / 4 + .02), H + .62, -HD / 2 + .1, 0, 0, -sx * .5); B.box(.16, .12, HD + .5, '#b9502f', 0, H + 1.22, -HD / 2 + .1); }
  else {
    B.box(w - .03, .06, HD, o.roofCol || '#d9d3c6', 0, H + .03, -HD / 2);
    B.box(w, .9, .14, col, 0, H + .45, -.07); B.box(w, .9, .14, col, 0, H + .45, -HD + .07); for (const sx of [-1, 1]) B.box(.14, .9, HD, col, sx * (w / 2 - .07), H + .45, -HD / 2); B.box(w + .06, .08, .22, trim, 0, H + .92, -.07);
    if (!o.cleanRoof) {
      const tx = (r() - .5) * (w - 2), tz = -HD + 1.4 + r() * 1.5;
      if (r() < .5) { D.cyl(.6, .6, 1.4, '#cfd6da', tx, H + 1.7, tz, 14); D.cyl(.62, .62, .06, '#aab4ba', tx, H + 2.42, tz, 14); for (const [a, b] of [[-.4, -.4], [.4, -.4], [-.4, .4], [.4, .4]]) D.box(.06, 1.0, .06, '#8a949a', tx + a, H + .5, tz + b); }
      else { D.cyl(.62, .66, 1.3, '#2f76b8', tx, H + .72, tz, 14); D.cyl(.3, .62, .2, '#2a6aa8', tx, H + 1.46, tz, 14); }
      if (r() < .7) { const ax = (r() - .5) * (w - 1), az = -1.5 - r() * 3; D.box(.04, 2.6, .04, '#8a949a', ax, H + 1.3, az); for (let j = 0; j < 4; j++) D.box(.9 - j * .15, .03, .03, '#8a949a', ax, H + 1.7 + j * .25, az); }
      if (r() < .5) { const ax = (r() - .5) * (w - 1.4), az = -2 - r() * 4; D.cyl(.04, .04, .8, '#8a949a', ax, H + .4, az, 6); D.add(new THREE.SphereGeometry(.45, 10, 6, 0, 6.283, 0, 1.1), '#e9eef2', ax, H + .75, az, 0, -1.0, 0); }
      if (r() < .6) { B.box(1.6, 2.1, 1.8, C(col, .93), w / 2 - .95, H + 1.05, -HD + 1.1); B.box(1.8, .1, 2.0, trim, w / 2 - .95, H + 2.15, -HD + 1.1); }
    }
  }
  return H;
}

// Story texts painted on the set. A story sets them BEFORE its first soi() call: Object.assign(TXT, { arch: 'ซอย…', … }).
// ruleIcon(c, cx, cy, R) may draw the forbidden thing inside the red circle (default: a bread loaf).
export const TXT = { arch: 'ซอยปลาฟ้า ๑๕', ruleHead: 'กฎของปลาฟ้า', ruleNo: 'ข้อ ๑', rule1: 'ห้ามให้อาหาร', rule2: 'ก่อนปลาเลือกคุณ', ruleIcon: null };
function drawSign(c, W, H, t, bg, fg) { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = fg; c.lineWidth = 5; c.strokeRect(6, 6, W - 12, H - 12); c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; let fs = H * .56; c.font = `700 ${fs}px Kanit`; while (c.measureText(t).width > W - 40) { fs -= 2; c.font = `700 ${fs}px Kanit`; } c.fillText(t, W / 2, H / 2 + 2); }

function drawRule(c, W, H) { const r = (x, y, w, h, q) => { c.beginPath(); c.moveTo(x + q, y); c.arcTo(x + w, y, x + w, y + h, q); c.arcTo(x + w, y + h, x, y + h, q); c.arcTo(x, y + h, x, y, q); c.arcTo(x, y, x + w, y, q); c.closePath(); };
  c.fillStyle = '#f6f1e3'; r(0, 0, W, H, 40); c.fill(); c.fillStyle = '#1f5fa8'; r(16, 16, W - 32, H - 32, 30); c.fill(); c.fillStyle = '#f6f1e3'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = `700 ${W * .15}px Kanit`; c.fillText(TXT.ruleHead, W / 2, H * .1); c.fillStyle = '#ffd45e'; c.font = `800 ${W * .2}px Kanit`; c.fillText(TXT.ruleNo, W / 2, H * .24); c.fillStyle = '#f6f1e3'; c.fillRect(W * .12, H * .32, W * .76, 6);
  const cx = W / 2, cy = H * .6, R = W * .3; c.fillStyle = '#f6f1e3'; c.beginPath(); c.arc(cx, cy, R, 0, 6.3); c.fill();
  if (TXT.ruleIcon) TXT.ruleIcon(c, cx, cy, R); else {
  c.fillStyle = '#e0a45a'; c.beginPath(); c.ellipse(cx, cy + 8, R * .56, R * .36, 0, 0, 6.3); c.fill(); c.strokeStyle = '#f6d79a'; c.lineWidth = 12; c.lineCap = 'round'; for (const k of [-1, 0, 1]) { c.beginPath(); c.moveTo(cx + k * R * .26 - 14, cy - 8); c.lineTo(cx + k * R * .26 + 14, cy - R * .22); c.stroke(); } }
  c.strokeStyle = '#e02a45'; c.lineWidth = W * .055; c.beginPath(); c.arc(cx, cy, R * .93, 0, 6.3); c.stroke(); c.beginPath(); c.moveTo(cx - R * .66, cy - R * .66); c.lineTo(cx + R * .66, cy + R * .66); c.stroke();
  c.fillStyle = '#f6f1e3'; c.font = `700 ${W * .1}px Kanit`; c.fillText(TXT.rule1, W / 2, H * .86); c.font = `600 ${W * .066}px Kanit`; c.fillText(TXT.rule2, W / 2, H * .93); }
function B2rule(G) { const b = new Batch(); b.box(.06, 2.0, 1.35, '#d9dde0', -3.0, 2.75, .4); b.box(.3, .08, .12, '#8a949a', -3.17, 3.4, .4); b.box(.3, .08, .12, '#8a949a', -3.17, 2.1, .4); b.mesh(G); }
let SOI = null;
export function soi() {
  if (SOI) return SOI;
  const G = new THREE.Group(); G.userData.keep = true; const B = new Batch(), E = new Batch(), D = new Batch(), r = rng(2026);
  const nightOnly = [], dayOnly = [];
  // ---------- ground: road + sidewalks + kerbs
  const road = new THREE.Mesh(new THREE.PlaneGeometry(6, 60), new THREE.MeshLambertMaterial({ map: canvasTex(512, 2048, (c, W, H) => {
    c.fillStyle = '#7d8b99'; c.fillRect(0, 0, W, H); const q = rng(5); for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(${q() < .5 ? '255,255,255' : '30,40,60'},${.03 + q() * .05})`; c.fillRect(q() * W, q() * H, 2 + q() * 5, 2 + q() * 5); }
    for (let i = 0; i < 14; i++) { c.fillStyle = `rgba(60,70,90,${.08 + q() * .1})`; const x = q() * W, y = q() * H; c.beginPath(); c.ellipse(x, y, 30 + q() * 60, 20 + q() * 40, q() * 3, 0, 6.3); c.fill(); }
    c.fillStyle = '#f6f1e3'; for (let y = 20; y < H; y += 100) c.fillRect(W / 2 - 5, y, 10, 55);
    c.fillStyle = '#f2c94c'; c.fillRect(14, 0, 9, H); c.fillRect(W - 23, 0, 9, H);
    c.fillStyle = '#f6f1e3'; for (let x = 44; x < W - 40; x += 62) c.fillRect(x, 150, 36, 150);              // zebra near the soi mouth
    for (const [mx, my] of [[150, 700], [360, 1300], [170, 1750]]) { c.fillStyle = '#5d6a78'; c.beginPath(); c.arc(mx, my, 30, 0, 6.3); c.fill(); c.strokeStyle = '#4a5562'; c.lineWidth = 4; c.stroke(); c.beginPath(); c.moveTo(mx - 20, my); c.lineTo(mx + 20, my); c.moveTo(mx, my - 20); c.lineTo(mx, my + 20); c.stroke(); }
    c.fillStyle = '#f2c94c'; for (let k = 0; k < 9; k++) { c.fillRect(30 + k * 52, 1010, 26, 30); }  // speed hump teeth
  }) })); road.rotation.x = -Math.PI / 2; road.position.set(0, 0, -11); road.receiveShadow = true; G.add(road);
  const paveT = canvasTex(256, 256, (c, W, H) => { c.fillStyle = '#d9d2c4'; c.fillRect(0, 0, W, H); const q = rng(8); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { c.fillStyle = ['#d3ccbd', '#ddd6c8', '#cfc8b8', '#e1dacd'][Math.floor(q() * 4)]; c.fillRect(x * 64 + 2, y * 64 + 2, 60, 60); } }); paveT.wrapS = paveT.wrapT = THREE.RepeatWrapping; paveT.repeat.set(2, 60);
  for (const sx of [-1, 1]) { const pv = new THREE.Mesh(new THREE.BoxGeometry(1.6, .16, 60), new THREE.MeshLambertMaterial({ map: paveT })); pv.position.set(sx * 3.8, .08, -11); pv.receiveShadow = true; G.add(pv); for (let k = 0; k < 60; k++) B.box(.14, .17, 1, k % 2 ? '#e9e4da' : '#d9523f', sx * 3.02, .085, 18.5 - k); }
  B.box(60, .1, 98.6, '#8f9a8f', 0, -.06, 9.7);                       // base under everything
  // ---------- houses
  const SG = []; const tops = { '-1': [], '1': [] };
  for (const side of [-1, 1]) for (let i = 0; i < NH; i++) {
    const q = rng(100 + i * 7 + (side > 0 ? 50 : 0)); const isHome = side === 1 && i === HOME.i, isAunt = side === 1 && i === AUNT.i;
    const floors = isHome || isAunt ? 2 : 2 + Math.floor(q() * 3); const gk = isHome ? 'gate' : isAunt ? 'shop' : ['shop', 'shop', 'shutter', 'gate'][Math.floor(q() * 4)];
    const o = { seed: 500 + i * 13 + side * 3, floors, col: isHome ? '#fbe6c2' : isAunt ? '#cfe8dc' : WALL[Math.floor(q() * WALL.length)], ground: gk, awn: gk === 'gate' && !isHome ? null : AWN[Math.floor(q() * AWN.length)],
      sign: gk === 'shop' ? SIGNS[(i * 2 + (side > 0 ? 1 : 0) + (isAunt ? 0 : 0)) % SIGNS.length] : null, style: [['a', 'b'], ['b', 'a'], ['a', 'a'], ['b', 'b']][Math.floor(q() * 4)], roof: isHome || isAunt ? 'flat' : (q() < .28 ? 'tile' : 'flat'), lit: .62, cleanRoof: isHome || isAunt };
    if (isAunt) o.sign = SIGNS[0]; if (isHome) { o.awn = AWN[1]; o.style = ['b', 'a']; }
    const sg = []; const m = new THREE.Matrix4().compose(new THREE.Vector3(side * X0, 0, hz(i)), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -side * Math.PI / 2, 0)), new THREE.Vector3(1, 1, 1));
    B.push(m); E.push(m); D.push(m); const H = house(B, E, D, sg, o); B.pop(); E.pop(); D.pop(); tops[side].push(H);
    for (const s of sg) { const L = label(G, s.w, s.h, (c, W, Hh) => drawSign(c, W, Hh, ...s.t), 0, 0, 0, 0, { px: 512 }); L.position.set(s.x, s.y, s.z).applyMatrix4(m); L.rotation.y = -side * Math.PI / 2; SG.push(L);
      const L2 = label(G, s.w, s.h, (c, W, Hh) => drawSign(c, W, Hh, ...s.t), 0, 0, 0, 0, { px: 512, emis: true }); L2.position.set(s.x, s.y, s.z + .012).applyMatrix4(m); L2.rotation.y = -side * Math.PI / 2; L2.material.color.setScalar(.9); nightOnly.push(L2); }
    // perch hoop for sky fish in front of each house (world detail)
    const hx = side * (X0 - 1.25), hzz = hz(i) + (side > 0 ? 1 : -1) * 1.3; D.add(new THREE.TorusGeometry(.33, .035, 6, 18), '#e9b949', hx, 2.3, hzz, Math.PI / 2); D.cyl(.01, .01, .5, '#777', hx, 2.86, hzz, 4); D.sph(.05, '#e9b949', hx, 1.92, hzz, 1, 1, 1, 0);
  }
  // ---------- street props
  const q = rng(77);
  for (const side of [-1, 1]) for (let i = 0; i < NH; i++) {
    const z = hz(i), x = side * 4.25; const isHome = side === 1 && i === HOME.i;
    if (isHome || (side === 1 && i === AUNT.i)) continue;
    const k = Math.floor(q() * 6);
    if (k === 0) { pot(D, x, z - 1.2, 1.1, 0, .16); pot(D, x, z - .5, .9, 1, .16); pot(D, x - side * .1, z + .9, 1.2, 2, .16); }
    else if (k === 1) { stool(D, '#e8544a', x - side * .5, z - .6, .16); stool(D, '#3f8fd0', x - side * .4, z + .3, .16); D.box(.9, .04, .6, '#d9d9d9', x - side * .45, .86, z - .15); for (const [a, b] of [[-.35, -.22], [.35, -.22], [-.35, .22], [.35, .22]]) D.box(.04, .7, .04, '#9a9a9a', x - side * .45 + a, .5, z - .15 + b); }
    else if (k === 2) { dragonJar(D, x, z + 1.0, .9); pot(D, x, z - 1.0, 1, 0, .16); }
    else if (k === 3) { D.cyl(.28, .24, .7, '#3f9f6a', x, .51, z + 1.2, 10); D.cyl(.3, .3, .05, '#2f7f52', x, .88, z + 1.2, 10); pot(D, x, z - .8, 1.3, 1, .16); }
    else if (k === 4) { // parked bicycle
      const bx = x - side * .55, bz = z; for (const dz of [-.5, .5]) { D.add(new THREE.TorusGeometry(.3, .025, 6, 16), '#2b2b33', bx, .46, bz + dz, Math.PI / 2); } D.box(.04, .04, .9, '#e8544a', bx, .62, bz, 0, .25); D.box(.04, .5, .04, '#e8544a', bx, .7, bz - .2); D.box(.14, .05, .22, '#3a3a44', bx, .97, bz - .2); D.box(.4, .03, .03, '#888', bx, .98, bz + .45);
    } else { pot(D, x, z, 1, 2, .16); pot(D, x, z + .8, .8, 0, .16); }
  }
  dragonJar(D, 3.85, -28.5, 1.25); pot(D, 4.2, -31.6, 1.2, 0, .16); pot(D, 4.25, -30.9, 1.0, 2, .16); pot(D, 3.7, -31.9, .9, 1, .16); pot(D, 4.2, -33.0, 1.1, 1, .16); pot(D, 4.25, -36.2, 1.0, 0, .16);
  cart(G, -3.75, 9.2, Math.PI / 2, { umb: ['#ff8a6a', '#fff3e0'] }); cart(G, 3.75, -8.5, -Math.PI / 2, { umb: ['#5fb7d6', '#ffffff'], col: '#f6f0e0' });
  // spirit house
  { const x = -4.1, z = -20.5; D.cyl(.07, .09, 1.2, '#f2efe6', x, .76, z, 8); D.box(.6, .06, .6, '#f2efe6', x, 1.38, z); D.box(.42, .34, .42, '#fff7e6', x, 1.58, z); for (const sx of [-1, 1]) D.box(.34, .05, .56, '#d9523f', x + sx * .13, 1.86, z, 0, 0, -sx * .7); D.cone(.05, .22, '#e9b949', x, 2.1, z, 6); D.sph(.035, '#ffd45e', x + .2, 1.44, z + .2, 1, 1, 1, 0); D.sph(.035, '#e86a8a', x - .15, 1.44, z + .22, 1, 1, 1, 0); }
  // ---------- poles, lamps, wires
  const poles = []; for (let k = 0; k < 5; k++) poles.push(13 - k * 12.6);
  const lampHeads = [];
  poles.forEach((pz, k) => {
    const px = -3.35; B.cyl(.13, .16, 9.2, '#b9b3a6', px, 4.6, pz, 8); B.box(1.8, .1, .1, '#8a857a', px, 8.5, pz); B.box(1.4, .1, .1, '#8a857a', px, 7.7, pz); for (const a of [-.8, -.3, .3, .8]) D.cyl(.04, .05, .14, '#5a6a5a', px + a, 8.62, pz, 6);
    if (k % 2 === 1) { D.cyl(.3, .3, .8, '#8f9aa3', px + .45, 6.9, pz, 10); D.box(.5, .06, .1, '#6a747a', px + .2, 7.35, pz); }
    B.box(2.2, .07, .07, '#9aa5ad', px + 1.1, 6.2, pz, 0, 0, .12); B.rbox(.55, .12, .26, .05, '#e9eef2', px + 2.2, 6.3, pz); E.box(.46, .04, .2, C('#fff1c8', 2.2), px + 2.2, 6.225, pz); lampHeads.push([px + 2.2, 6.2, pz]);
    D.add(new THREE.TorusGeometry(.22, .03, 5, 12), '#22242b', px + .2, 5.6, pz, 0, .3);
  });
  for (let k = 0; k < poles.length - 1; k++) { const z0 = poles[k], z1 = poles[k + 1];
    for (const [ox, y, sag, th, col] of [[-.8, 8.6, .35, .022, '#30323a'], [-.3, 8.6, .4, .022, '#30323a'], [.3, 8.6, .32, .022, '#30323a'], [.8, 8.6, .38, .022, '#30323a'], [-.6, 7.8, .5, .025, '#22242b'], [.6, 7.8, .45, .025, '#22242b'], [.15, 5.9, .7, .05, '#1c1d22'], [.2, 5.6, .9, .04, '#1c1d22'], [.1, 5.3, .6, .035, '#26272d']]) {
      const n = 8; for (let j = 0; j < n; j++) { const u0 = j / n, u1 = (j + 1) / n; const ya = y - sag * 4 * u0 * (1 - u0), yb = y - sag * 4 * u1 * (1 - u1), za = lerp(z0, z1, u0), zb = lerp(z0, z1, u1); const len = Math.hypot(zb - za, yb - ya); D.box(th, th, len, col, -3.35 + ox, (ya + yb) / 2, (za + zb) / 2, 0, Math.atan2(yb - ya, zb - za) * -1); } } }
  // service drops across the lane
  for (let k = 0; k < 9; k++) { const z = 14 - k * 6.1, x1 = X0 - .1, y0 = 7.6, y1 = 5.4 + q() * 2, zz = z + (q() - .5) * 5; const n = 6; for (let j = 0; j < n; j++) { const u0 = j / n, u1 = (j + 1) / n, P = (u) => [lerp(-3.35, x1, u), lerp(y0, y1, u) - .5 * 4 * u * (1 - u), lerp(z, zz, u)]; const a = P(u0), b = P(u1); const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], len = Math.hypot(dx, dy, dz); const g = new THREE.BoxGeometry(.02, .02, len); const mm = new THREE.Matrix4().lookAt(new THREE.Vector3(...b), new THREE.Vector3(...a), new THREE.Vector3(0, 1, 0)); g.applyMatrix4(mm); D.add(g, '#2a2b31', (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); } }
  // festival bunting + paper fish lanterns across the lane
  const lanterns = [];
  for (const [z, y] of [[10, 5.0], [-2, 5.2], [-14, 5.0], [-26, 5.2]]) { const n = 16; for (let j = 0; j < n; j++) { const u = (j + .5) / n, x = lerp(-4.5, 4.5, u), yy = y - .7 * 4 * u * (1 - u); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.16, 0, 0, .16, 0, 0, 0, -.36, 0], 3)); g.computeVertexNormals(); D.add(g, ['#ff8a6a', '#ffd45e', '#7fd6ff', '#b69cff', '#8ff0c2', '#ff8fc0'][j % 6], x, yy, z + ((j % 2) ? .01 : -.01)); if (j % 4 === 1) { lanterns.push([x, yy - .55, z, ['#ffb85e', '#ff8a7a', '#8fe0ff', '#ffe27a'][(j >> 2) % 4]]); } }
    for (let j = 0; j < 10; j++) { const u0 = j / 10, u1 = (j + 1) / 10; const xa = lerp(-4.5, 4.5, u0), xb = lerp(-4.5, 4.5, u1), ya = y - .7 * 4 * u0 * (1 - u0), yb = y - .7 * 4 * u1 * (1 - u1); D.box(Math.hypot(xb - xa, yb - ya), .015, .015, '#444', (xa + xb) / 2, (ya + yb) / 2, z, 0, 0, Math.atan2(yb - ya, xb - xa)); } }
  const LB = new Batch(), LE = new Batch();
  for (const [x, y, z, c] of lanterns) { LB.sph(.2, c, x, y, z, .75, 1, 1.5, 1); LB.cone(.14, .2, c, x, y, z - .38, 4, -Math.PI / 2); LB.cyl(.006, .006, .4, '#555', x, y + .36, z, 4); LE.sph(.2, C(c, 1.5), x, y, z, .76, 1.01, 1.51, 1); }
  LB.mesh(G, { flat: false }); const lanE = LE.mesh(G, { emis: true }); 
  // soi gate at the mouth
  B.box(.3, 5.4, .3, '#d9523f', -3.2, 2.7, 18.4); B.box(.3, 5.4, .3, '#d9523f', 3.2, 2.7, 18.4); B.box(7.4, .9, .3, '#f6e9c8', 0, 5.6, 18.4); B.box(7.8, .16, .5, '#d9523f', 0, 6.12, 18.4);
  for (const ry of [0, Math.PI]) label(G, 6.6, .74, (c, W, H) => { c.fillStyle = '#f6e9c8'; c.fillRect(0, 0, W, H); c.fillStyle = '#b8432f'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${H * .72}px Kanit`; c.fillText(TXT.arch, W / 2, H / 2 + 2); }, 0, 5.6, 18.4 + (ry ? -.16 : .16), ry, { px: 1024 });
  // ---------- canal end: railing, bank, water, far bank
  for (let x = -4.4; x <= 4.41; x += 1.1) B.box(.12, 1.1, .12, '#f2efe6', x, .55, -38.1); B.box(9.2, .1, .14, '#3f8fd0', 0, 1.1, -38.1); B.box(9.2, .08, .1, '#f2efe6', 0, .62, -38.1);
  B.box(120, 2.4, 1, '#b9b3a6', 0, -1.1, -38.9); B.box(120, .14, 1.3, '#d9d2c4', 0, .12, -38.9);
  // side banks beyond the house rows (trees + low houses along the canal)
  for (const side of [-1, 1]) { B.box(50, .3, 46, '#a9b89a', side * 38.5, .0, -15.5);
    for (let k = 0; k < 9; k++) { const x = side * (15 + k * 5.2), z = -37.4 + (k % 2) * .5, s = 1 + ((k * 7) % 5) * .14; D.cyl(.14 * s, .2 * s, 2.2 * s, '#8a6a4a', x, 1.1 * s, z, 6); D.sph(1.35 * s, ['#5fae6a', '#4c9f5a', '#7fbf6a'][k % 3], x, 3.1 * s, z, 1, .9, 1, 1); D.sph(.9 * s, '#6fbf6a', x + .7, 3.7 * s, z + .3, 1, 1, 1, 1); } }
  const waterT = canvasTex(512, 512, (c, W, H) => { c.fillStyle = '#3f9fb0'; c.fillRect(0, 0, W, H); const w = rng(4); for (let i = 0; i < 240; i++) { c.strokeStyle = `rgba(${w() < .5 ? '210,245,250' : '30,90,120'},${.12 + w() * .25})`; c.lineWidth = 2 + w() * 3; const x = w() * W, y = w() * H, l = 20 + w() * 70; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y + (w() - .5) * 8, x + l, y); c.stroke(); } }); waterT.wrapS = waterT.wrapT = THREE.RepeatWrapping; waterT.repeat.set(14, 9);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(400, 150), new THREE.MeshLambertMaterial({ map: waterT, emissive: '#1a4f66', emissiveIntensity: .25 })); water.rotation.x = -Math.PI / 2; water.position.set(0, -.55, -114); water.receiveShadow = true; G.add(water);
  // far bank silhouettes: houses, palms, a temple roof + chedi
  { const z = -150; B.box(420, 3, 30, '#8fa58f', 0, .2, z - 12);
    for (let k = 0; k < 44; k++) { const x = -200 + k * 9.3 + q() * 3, h = 6 + q() * 12, w = 6 + q() * 4; const col = mixc(WALL[k % WALL.length], '#9fb0c8', .45); B.box(w, h, 8, col, x, h / 2 + 1, z - 4); if (q() < .5) B.box(w + .6, .5, 8.6, C(col, .8), x, h + 1.2, z - 4); for (let a = 0; a < 3; a++) for (let b = 0; b < Math.floor(h / 3); b++) if (q() < .55) E.box(1.1, 1.3, .1, C(LIT[Math.floor(q() * LIT.length)], .9), x - w / 2 + 1.4 + a * (w - 2.8) / 2, 3 + b * 3, z + .05); }
    const tx = -42; B.box(26, 7, 12, '#f4ead6', tx, 4.5, z); for (const [w, y, c] of [[30, 9.5, '#c9502f'], [22, 12, '#d9693f'], [13, 14.3, '#c9502f']]) { for (const sx of [-1, 1]) B.box(w / 2 + .6, .5, 13.5, c, tx + sx * w / 4, y, z, 0, 0, -sx * .62); } B.cone(.6, 5, '#e9b949', tx, 18, z, 6);
    const cx = 58; B.cyl(7, 8, 3, '#f4ead6', cx, 2.5, z, 12); B.cyl(4.8, 6.6, 5, '#f8f1e2', cx, 6.5, z, 12); B.cone(4.6, 9, '#f8f1e2', cx, 13.5, z, 12); B.cone(1.1, 9, '#e9b949', cx, 21, z, 8);
    for (let k = 0; k < 30; k++) { const x = -190 + k * 13 + q() * 6, s = .9 + q() * .7; D.cyl(.2 * s, .28 * s, 4 * s, '#7a6a55', x, 2 * s + 1, z + 6, 5); D.sph(2 * s, ['#5f9f6a', '#4c8f5a', '#6fae6a'][k % 3], x, 4.6 * s + 1, z + 6, 1, .8, 1, 1); } }
  // ---------- background city blocks behind both rows and beyond the mouth
  const cityAt = (x, z, w, d, h, col) => { B.box(w, h, d, col, x, h / 2, z); const nx = Math.max(2, Math.floor(w / 2.6)), ny = Math.floor(h / 3.2); for (const face of [[0, 0, d / 2 + .06, 0], [-Math.sign(x) * (w / 2 + .06), 0, 0, Math.PI / 2]]) for (let a = 0; a < (face[3] ? Math.max(2, Math.floor(d / 2.6)) : nx); a++) for (let b = 1; b < ny; b++) { const nn = face[3] ? Math.max(2, Math.floor(d / 2.6)) : nx, span = face[3] ? d : w; const off = -span / 2 + (a + .5) * span / nn; const px = x + face[0] + (face[3] ? 0 : off), pz = z + face[2] + (face[3] ? off : 0); if (q() < .5) E.box(face[3] ? .08 : 1.3, 1.5, face[3] ? 1.3 : .08, C(LIT[Math.floor(q() * LIT.length)], .85), px, b * 3.2 + .6, pz); else if (q() < .5) D.box(face[3] ? .08 : 1.3, 1.5, face[3] ? 1.3 : .08, '#8fa9c4', px, b * 3.2 + .6, pz); } };
  for (const side of [-1, 1]) for (let k = 0; k < 9; k++) { const z = 22 - k * 7.4 + q() * 2, h = 14 + q() * 26, w = 7 + q() * 5; cityAt(side * (X0 + HD + 5 + q() * 7 + (k % 3) * 6), z, w, 7 + q() * 4, h, mixc(WALL[(k * 3 + (side > 0 ? 1 : 4)) % WALL.length], '#b9c4d9', .4)); }
  for (let k = 0; k < 12; k++) { const x = -44 + k * 8 + q() * 3, h = 12 + q() * 30; if (Math.abs(x) < 5) continue; cityAt(x, 34 + q() * 14, 7 + q() * 4, 8, h, mixc(WALL[k % WALL.length], '#b9c4d9', .45)); }
  B.box(140, .06, 30, '#7d8b99', 0, -.02, 34);
  // back-lot rows behind the shophouses (fills aerial views)
  for (const side of [-1, 1]) for (let i = 0; i < NH + 1; i++) for (let j = 0; j < 2; j++) { const x = side * (X0 + HD + 4.6 + j * 9.4), z = hz(i) + 2 - j * 1.3, h = 5.5 + q() * 6, w = 3.9, d = 8.4, col = WALL[Math.floor(q() * WALL.length)]; B.box(w, h, d, col, x, h / 2, z, Math.PI / 2);
    if (q() < .55) { for (const sx of [-1, 1]) B.box(w / 2 + .3, .1, d + .4, sx > 0 ? '#d9694a' : '#e07a55', x, h + .55, z + sx * (w / 4), Math.PI / 2, 0, -sx * .5); } else { B.box(w + .1, .5, d + .1, C(col, .9), x, h + .25, z, Math.PI / 2); if (q() < .6) D.cyl(.55, .55, 1.2, q() < .5 ? '#2f76b8' : '#cfd6da', x + (q() - .5) * 4, h + 1.1, z + (q() - .5) * 2, 10); }
    if (q() < .5) { const tx = x + side * 5.2, tz = z + 1.5, s = .9 + q() * .5; D.cyl(.14 * s, .2 * s, 2.2 * s, '#8a6a4a', tx, 1.1 * s, tz, 6); D.sph(1.35 * s, ['#5fae6a', '#4c9f5a', '#7fbf6a'][i % 3], tx, 3.1 * s, tz, 1, .9, 1, 1); } }
  const mB = B.mesh(G), mD = D.mesh(G), mE = E.mesh(G, { emis: true }); nightOnly.push(mE);
  // lamp glow sprites (night)
  const LG = new THREE.Group(); G.add(LG); for (const [x, y, z] of lampHeads) { glowSprite(LG, '#ffe2a0', 1.9, x, y - .15, z, .5); } nightOnly.push(LG); const LG2 = new THREE.Group(); G.add(LG2); for (const [x, y, z, c] of lanterns) glowSprite(LG2, c, .9, x, y, z, .4);
  const bas = basin(G, 3.95, -35.45, 1.0); bas.g.position.y = .16;
  const rule = label(G, 1.25, 1.9, drawRule, -2.96, 2.75, .4, Math.PI / 2, { px: 1024 }); B2rule(G);
  const home = { x0: X0, x1: X0 + HD, z0: hz(HOME.i) - HW / 2, z1: hz(HOME.i) + HW / 2, y: HOME.roofY + .06, cz: hz(HOME.i) };
  const aunt = { x0: X0, x1: X0 + HD, z0: hz(AUNT.i) - HW / 2, z1: hz(AUNT.i) + HW / 2, y: AUNT.roofY + .06, cz: hz(AUNT.i) };
  SOI = { G, water, waterT, lampHeads, lanterns, home, aunt, tops, poles, basin: bas, mE,
    setLan(on) { lanE.visible = !!on; LG2.visible = !!on; }, setWin(k) { mE.material.color.setScalar(k); },
    setNight(n) { nightOnly.forEach(o => o.visible = !!n); lanE.visible = !!n; LG2.visible = !!n; mE.material.color.setScalar(1); water.material.color.set(n ? '#1f4f7a' : '#ffffff'); water.material.emissive.set(n ? '#0f2a55' : '#1a4f66'); water.material.emissiveIntensity = n ? .5 : .25; },
    tick(t) { waterT.offset.set(t * .012, t * .02); } };
  return SOI;
}

// ---------- rooftop dressing for HOME + AUNT (kept separately so shots can add props/people on top)
let ROOF = null;
export function roofs() {
  if (ROOF) return ROOF; const S = soi(), h = S.home, a = S.aunt; const G = new THREE.Group(); G.userData.keep = true; const D = new Batch();
  // home terrace: tiled floor patch, stool, water tank at the back, clothesline, plants, string lights posts
  D.box(HD - .4, .03, HW - .4, '#e6d2b0', (h.x0 + h.x1) / 2, h.y - .02, h.cz);
  for (let i = 0; i < 9; i++) D.box(.02, .035, HW - .4, '#cdb892', h.x0 + .6 + i * 1, h.y - .018, h.cz);
  D.cyl(.6, .6, 1.4, '#cfd6da', h.x1 - 1.4, h.y + 1.7, h.cz + .9, 14); D.cyl(.62, .62, .06, '#aab4ba', h.x1 - 1.4, h.y + 2.42, h.cz + .9, 14); for (const [p, s] of [[-.4, -.4], [.4, -.4], [-.4, .4], [.4, .4]]) D.box(.06, 1.0, .06, '#8a949a', h.x1 - 1.4 + p, h.y + .5, h.cz + .9 + s);
  D.box(1.7, 2.1, 1.6, '#f3dcb4', h.x1 - 1.2, h.y + 1.05, h.cz - 1.1); D.box(1.9, .1, 1.8, '#fbf6ec', h.x1 - 1.2, h.y + 2.15, h.cz - 1.1); D.box(.8, 1.7, .05, '#5f8fa8', h.x1 - 2.08, h.y + .9, h.cz - 1.1, Math.PI / 2);
  for (const z of [h.z0 + .45, h.z1 - .45]) D.box(.05, 2.0, .05, '#8a949a', h.x0 + 3.6, h.y + 1.0, z); D.box(.02, .02, HW - .9, '#555', h.x0 + 3.6, h.y + 1.95, h.cz);
  { let z = h.z0 + .7; const cols = ['#ffffff', '#5fb7d6', '#f2c14e', '#f29ac0', '#8fcf9a']; let k = 0; while (z < h.z1 - 1.0) { const w = .45 + (k % 3) * .12, hh = .6 + (k % 2) * .2; D.box(.03, hh, w, cols[k % 5], h.x0 + 3.6, h.y + 1.93 - hh / 2, z + w / 2); z += w + .18; k++; } }
  pot(D, h.x0 + .5, h.z1 - .5, 1.2, 0, h.y); pot(D, h.x0 + 1.2, h.z1 - .45, .9, 1, h.y); pot(D, h.x0 + 2.0, h.z1 - .5, 1.0, 2, h.y); pot(D, h.x0 + 5.2, h.z0 + .5, 1.3, 1, h.y); pot(D, h.x0 + 6, h.z0 + .45, 1, 0, h.y);
  stool(D, '#3f8fd0', h.x0 + 1.5, h.cz - .9, h.y);                       // the spare stool
  D.box(.5, .3, .35, '#c98a4a', h.x0 + .75, h.y + .15, h.cz - 1.5);       // wooden crate as a side table
  // aunt terrace: lots of plants, a bench, jars
  D.box(HD - .4, .03, HW - .4, '#d9c8b0', (a.x0 + a.x1) / 2, a.y - .02, a.cz);
  for (let i = 0; i < 7; i++) pot(D, a.x0 + .5 + i * .85, a.z1 - .5 - (i % 2) * .25, .9 + (i % 3) * .25, i % 3, a.y);
  dragonJar(D, a.x0 + 4.2, a.cz + .2, .8); D.cyl(.6, .66, 1.3, '#2f76b8', a.x1 - 1.5, a.y + .65, a.cz, 14);
  D.mesh(G);
  // string lights on home roof
  const bulbs = new THREE.Group(); G.add(bulbs); const BE = new Batch(); for (let i = 0; i < 12; i++) { const u = i / 11, x = lerp(h.x0 + .2, h.x0 + 3.6, u), y = h.y + 1.95 - .35 * 4 * u * (1 - u); BE.sph(.045, C(['#ffd98a', '#ff9a8a', '#8fe0ff', '#ffe9b8'][i % 4], 1.6), x, y, h.z0 + .45, 1, 1, 1, 0); } const bm = BE.mesh(bulbs, { emis: true });
  ROOF = { G, bulbs }; return ROOF;
}

// ---------- sky + light presets ----------
export const SKY = {
  day:   { top: '#4fa9ea', mid: '#a9dcf6', bot: '#f6ecd6', sky: '#eaf4ff', ground: '#cdbba0', hemi: 1.55, key: '#fff0d2', keyI: 2.3, keyPos: [9, 16, 7], fog: ['#cfe6f2', 60, 300], exp: 1.0, sunK: .5 },
  morn:  { top: '#6fb7ea', mid: '#ffd9b8', bot: '#ffe9c8', sky: '#fff1e0', ground: '#d9bfa0', hemi: 1.45, key: '#ffd9a8', keyI: 2.3, keyPos: [-12, 9, 6], fog: ['#ffe6cf', 50, 280], exp: 1.0, sunK: .9 },
  dusk:  { top: '#4a4a9a', mid: '#f08fa0', bot: '#ffc48a', sky: '#f4a9c0', ground: '#6a5a7a', hemi: 1.35, key: '#ffb07a', keyI: 1.7, keyPos: [-10, 6, -14], fog: ['#e79ab0', 50, 260], exp: 1.0, sunK: 1.2 },
  night: { top: '#0a1036', mid: '#1c2a66', bot: '#35407f', sky: '#8fa4f2', ground: '#2a2c55', hemi: 1.15, key: '#b0c6ff', keyI: 1.25, keyPos: [-8, 18, -10], fog: ['#1c2860', 50, 260], exp: 1.05, sunK: 0 },
  silver:{ top: '#2a3a78', mid: '#8fa6dc', bot: '#c9d6f2', sky: '#cfdcff', ground: '#3a4270', hemi: 1.5, key: '#e6eeff', keyI: 1.7, keyPos: [-6, 20, -12], fog: ['#7f93cf', 50, 280], exp: 1.05, sunK: 0 },
  dead:  { top: '#070b26', mid: '#131d4c', bot: '#232c60', sky: '#6f84d2', ground: '#20223f', hemi: 1.0, key: '#9fb6f2', keyI: 1.1, keyPos: [-8, 18, -10], fog: ['#141d4a', 40, 220], exp: 1.0, sunK: 0 },
  dawn:  { top: '#5f7fd0', mid: '#ffc9a8', bot: '#ffe2b0', sky: '#ffe0d0', ground: '#7f7090', hemi: 1.4, key: '#ffc890', keyI: 1.8, keyPos: [-14, 7, -18], fog: ['#f2c2b0', 50, 280], exp: 1.0, sunK: 1.0 },
};
export function sky(G, mode, o = {}) {
  const P = SKY[mode]; const dome = skyDome(G, { top: P.top, mid: P.mid, bot: P.bot, sunDir: o.sunDir || P.keyPos, sunCol: P.key, sunK: P.sunK, midH: o.midH ?? .12 });
  const L = lights(G, { sky: P.sky, ground: P.ground, hemi: P.hemi * (o.hemiK ?? 1), key: P.key, keyI: P.keyI * (o.keyK ?? 1), keyPos: (o.keyTgt || [0, 0, 0]).map((v, i) => v + P.keyPos[i] * 2.2), keyTgt: o.keyTgt || [0, 0, 0], shadowSize: o.shadow ?? 16, shadowFar: 120 });
  setFog(P.fog[0], P.fog[1] * (o.fogK ?? 1), P.fog[2] * (o.fogK ?? 1));
  const night = mode === 'night' || mode === 'silver' || mode === 'dead';
  let st = null; if (night) st = stars(G, mode === 'silver' ? 260 : 700, 5, .08);
  return { dome, L, st, night, P };
}
// puffy toon clouds made of merged spheres (lit) — cl = [[x,y,z,scale], ...]
export function clouds(G, list, col = '#ffffff', o = {}) {
  const B = new Batch(), r = rng(o.seed ?? 12);
  for (const [x, y, z, s] of list) { const n = 5 + Math.floor(r() * 4); for (let i = 0; i < n; i++) { const u = i / (n - 1) - .5; B.sph((.9 + r() * .7) * s * (1 - Math.abs(u) * .7), col, x + u * 5.2 * s, y + (r() - .3) * .7 * s, z + (r() - .5) * 1.6 * s, 1.25, .8, 1, 1); } B.sph(1.5 * s, col, x, y - .5 * s, z, 2.1, .42, 1.1, 1); }
  const m = B.mesh(G, { flat: false, cast: false, recv: false }); m.material.emissive = new THREE.Color(o.emissive || '#ffffff'); m.material.emissiveIntensity = o.emisK ?? .25; m.material.fog = o.fog ?? false; return m;
}
export function moon(G, pos, r = 14, col = '#f4f0dc') { const g = new THREE.Group(); g.position.set(...pos); G.add(g); const d = new THREE.Mesh(new THREE.CircleGeometry(r, 40), emis(col, 1.25, { fog: false })); g.add(d); for (const [x, y, rr] of [[-.3, .2, .2], [.25, -.15, .14], [.1, .4, .1], [-.2, -.35, .12]]) { const c = new THREE.Mesh(new THREE.CircleGeometry(r * rr, 16), emis('#d9d3ba', 1.15, { fog: false })); c.position.set(x * r, y * r, .1); g.add(c); } const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex(), color: new THREE.Color('#cfd9ff'), transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.scale.set(r * 7, r * 7, 1); g.add(s); fx(g); g.lookAt(0, pos[1] * .3, 0); return g; }
