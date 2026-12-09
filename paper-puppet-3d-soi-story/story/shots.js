// "ปลาฟ้า" — 45 shots. Times = final clip seconds (story/tl.json phrase starts, cut ~0.08 s before the phrase).
import { THREE, lookCam, focusOn, camKeys, clamp, lerp, ease, eOut, eIO, rng, camera, PU, canvasTex, motes, toScreen, softTex, fx, emis } from '../core3.js';
import { walk, stand, sit, unsit, FISH, hover, place, Batch, C, bread, glassOfWater, shopBag, glowSprite, label, stool, pot } from '../kit.js';
import { person, fish, school, PAPER, giantP } from '../paper.js';
import { soi, roofs, sky, clouds, moon, hz, SKY } from '../soi.js';
import { bigEye, waterEye } from '../giant.js';

export const HUD = { t0: 40.7, t1: 95.5, title: 'คืนปลาเลือก', rule: ['กฎ', 'ห้ามให้อาหาร · ก่อนมันเลือกคุณ'], times: [[40.7, '23:59'], [47.05, '00:00'], [52.98, '00:07'], [56.42, '01:00'], [58.72, '02:00'], [60.98, '02:12'], [70.2, '02:41']] };
export const COVER = { t: 96.6, pill: 'คืนที่ปลาเลือกคุณ', l1: 'โลกที่มี', l2: 'ปลาฟ้า', y: 940 };
export const SHOTS = [];
const _v = new THREE.Vector3(), _v2 = new THREE.Vector3(), PI = Math.PI;
const S = (a, b, o) => { const u = o.update; o.update = (t, lt, s) => { soi().tick(t); PAPER.t = t; u(t, lt, s); }; SHOTS.push(Object.assign({ t0: a, t1: b }, o)); };
function ck(keys, lt, ap = 0, shake = .004) { const T = camKeys(keys, lt, shake); focusOn(camera.position.distanceTo(_v.set(...T)), ap); return T; }
const TINT = { day: '#ffffff', dusk: '#ffdcd6', night: '#a9b2f0', silver: '#cfdcff', dead: '#98a4ec', dawn: '#ffe9df' };
function world(G, mode, o = {}) { PAPER.tint.set(o.tint || TINT[mode] || '#ffffff'); const w = soi(); const night = mode === 'night' || mode === 'silver' || mode === 'dead'; w.setNight(o.lit ?? night); G.add(w.G); const r = roofs(); G.add(r.G); r.bulbs.visible = !!(o.lit ?? night); w.basin.ripple(0, 0); w.basin.g.position.y = .16; const sk = sky(G, mode, o); if (o.moon) moon(G, o.moon === true ? [-150, 330, -560] : o.moon, o.moonR || 30); if (o.cl) clouds(G, o.cl === true ? CLD : o.cl, o.clCol || '#ffffff', o.clO || {}); return { w, sk, r }; }
const CLD = [[-40, 70, -150, 7], [35, 95, -190, 9], [10, 55, -110, 5], [-70, 110, -220, 10], [60, 60, -120, 5], [-20, 120, -260, 11]];
const RY = soi().home.y;
const CAST = {
  you: { s: .9, shirt: '#f2674a', pants: '#2c3e63', shorts: true, hairStyle: 'tuft', bag: '#f3e6c8', pat: 'stripe', ps: .07 },
  aunt: { s: .98, wide: 1.18, shirt: '#f6c9d6', shirt2: '#e58fb0', pants: '#6a5a8a', hair: '#b9b3bd', hairStyle: 'bun', apron: '#fff3d6', glasses: 1, pat: 'dot', ps: .075 },
  kid: { s: .66, shirt: '#ffe27a', pants: '#3f8f6a', shorts: true, hairStyle: 'short', pat: 'zig', ps: .07 },
  girl: { s: .86, shirt: '#ffffff', pants: '#22305a', shorts: true, skirt: '#22305a', hairStyle: 'pig', pat: 'check', ps: .05, shirt2: '#dfe6f2' },
  boy: { s: .88, shirt: '#ffffff', pants: '#8a6a3a', shorts: true, hairStyle: 'short', pack: '#e8544a', pat: 'stripe', ps: .05, shirt2: '#d6e4f6' },
  worker: { s: 1, shirt: '#5f8fd0', pants: '#3a3a44', long: 1, hairStyle: 'short', pack: '#33364a', pat: 'check', ps: .09 },
  vendor: { s: 1, shirt: '#8fcf9a', pants: '#3a4a5a', hairStyle: 'bob', apron: '#f2c14e', pat: 'leaf', ps: .08 },
  oldman: { s: .97, shirt: '#ffffff', pants: '#8a6f55', shorts: true, hair: '#e9e9e9', hairStyle: 'short', skin: '#e8b48c', shirt2: '#d9523f', pat: 'stripe', ps: .09 },
  teenA: { s: .9, shirt: '#8fd0f2', pants: '#3a3a55', hairStyle: 'bob', hair: '#3a2a22', pat: 'diamond', ps: .07 },
  teenB: { s: .92, shirt: '#b69cff', pants: '#2c3e63', shorts: true, hairStyle: 'short', cap: '#ffd45e', pat: 'zig', ps: .08 },
  teenC: { s: .88, shirt: '#8ff0c2', pants: '#5a4a3a', hairStyle: 'pony', skirt: '#f2c14e', pat: 'dot', ps: .06 },
  teenD: { s: .93, shirt: '#ffb86a', pants: '#3a4a5a', hairStyle: 'tuft', hair: '#4a3a2a', glasses: 1, pat: 'leaf', ps: .07 },
  old: { s: .8, shirt: '#f6f1e3', pants: '#4a4a55', shorts: true, hairStyle: 'short', pat: 'check', ps: .07, shirt2: '#d9c9a8' },
};
const P = (G, key, x, y, z, ry = 0, ex) => { const p = person(G, Object.assign({}, CAST[key], ex)); p.root.position.set(x, y, z); p.root.rotation.y = ry; stand(p); return p; };
// fish hovering by a person's head
function tag(f, t, p, off = [.5, .3, 0], yaw = null, wob = .06) { p.head.getWorldPosition(_v); const y = yaw ?? p.root.rotation.y; place(f, _v.x + off[0] + Math.sin(t * 1.1 + f.ph) * wob, _v.y + off[1] + Math.sin(t * 1.7 + f.ph) * wob, _v.z + off[2] + Math.cos(t * .9 + f.ph) * wob, y + Math.sin(t * .8 + f.ph) * .25, Math.sin(t * 1.3 + f.ph) * .08); f.swim(t); }
const GN = { sat: 1.18, exp: 1.12, bloom: .6, thr: 1.0 }, GD = { sat: 1.12, exp: 1.0, bloom: .25 }, GK = { sat: 1.15, exp: 1.05, bloom: .45 };
const warm = (G, x, y, z, k = 6, d = 8, col = '#ffd9a0') => { const l = new THREE.PointLight(col, k, d, 1.4); l.position.set(x, y, z); G.add(l); return l; };

// ---------- small sets ----------
function digit(B, ch, x, y, z, s, col) { const seg = { a: [0, 1, 1, 0], g: [0, .5, 1, 0], d: [0, 0, 1, 0], f: [-.5, .75, 0, 1], b: [.5, .75, 0, 1], e: [-.5, .25, 0, 1], c: [.5, .25, 0, 1] }; const on = { '1': 'bc', '5': 'afgcd' }[ch]; for (const k of on) { const [sx, sy, hz2, vt] = seg[k]; B.box(vt ? s * .13 : s * .55, vt ? s * .5 : s * .13, s * .12, col, x + sx * s * .5, y + sy * s, z); } }
function room(G, ox, oy, oz) {
  const B = new Batch(), wc = '#7078b8', zc = -2.5; B.at(ox, oy, oz);
  B.box(1.5, 3.2, .2, wc, -1.85, 1.6, zc); B.box(1.5, 3.2, .2, wc, 1.85, 1.6, zc); B.box(2.2, .9, .2, wc, 0, .45, zc); B.box(2.2, .9, .2, wc, 0, 2.75, zc);
  B.box(2.4, .08, .4, '#f6f1e3', 0, .9, zc + .06); B.box(2.3, .08, .12, '#f6f1e3', 0, 2.3, zc); for (const sx of [-1, 1]) B.box(.08, 1.4, .12, '#f6f1e3', sx * 1.1, 1.6, zc); B.box(.05, 1.4, .06, '#f6f1e3', 0, 1.6, zc); B.box(2.2, .05, .06, '#f6f1e3', 0, 1.75, zc);
  for (const sx of [-1, 1]) for (let k = 0; k < 4; k++) B.box(.13, 1.75, .09, k % 2 ? '#f29ac0' : '#f7b3d0', sx * (1.2 + k * .13), 1.52, zc + .2 + (k % 2) * .03); B.cyl(.02, .02, 3.4, '#e9e4d8', 0, 2.47, zc + .2, 6, 0, PI / 2);
  for (const sx of [-1, 1]) B.box(.2, 3.2, 6, wc, sx * 2.6, 1.6, 0); B.box(5.4, .1, 6, '#b98a5f', 0, -.05, 0); B.box(5.4, .1, 6, '#5a62a0', 0, 3.25, 0);
  B.box(1.1, .06, .6, '#e9d9bf', 1.75, .78, -1.95); for (const [a, b] of [[1.3, -2.15], [2.2, -2.15], [1.3, -1.75], [2.2, -1.75]]) B.box(.05, .78, .05, '#c9a97f', a, .39, b);
  B.cyl(.09, .11, .03, '#3a3a44', 2.0, .82, -2.0, 10); B.cyl(.015, .015, .34, '#3a3a44', 2.0, .98, -2.0, 6); B.cone(.14, .18, '#ffd45e', 2.0, 1.2, -2.0, 10);
  for (let k = 0; k < 5; k++) B.box(.05 + (k % 2) * .02, .26, .2, ['#e86a5a', '#5fb7d6', '#f2c14e', '#6fbf7a', '#b08fe6'][k], 1.4 + k * .07, .94, -2.05);
  B.box(.5, .66, .02, '#ffe9c4', -1.9, 1.9, zc + .12); B.box(.34, .2, .025, '#ff8a6a', -1.9, 2.0, zc + .13); B.box(.44, .56, .02, '#cfe8dc', 1.9, 2.1, zc + .12); B.sph(.12, '#5fb7d6', 1.9, 2.12, zc + .14, 1.6, .7, .2, 1);
  // cupcake with 15 candles on the sill
  const cx = .5, cy = .94, cz = zc + .08; B.cyl(.1, .075, .09, '#f6d79a', cx, cy + .045, cz, 12); B.sph(.1, '#ff9fc0', cx, cy + .1, cz, 1, .55, 1, 1); B.sph(.06, '#ffc2d8', cx, cy + .16, cz, 1, .6, 1, 1); digit(B, '1', cx - .045, cy + .2, cz, .1, '#7fd6ff'); digit(B, '5', cx + .04, cy + .2, cz, .1, '#ffe27a');
  B.at(); B.mesh(G);
  const fl = []; for (const dx of [-.045, .04]) { const m = new THREE.Mesh(new THREE.SphereGeometry(.014, 8, 6), emis('#ffd98a', 2.2)); m.scale.y = 1.7; m.position.set(ox + cx + dx, oy + cy + .34, oz + cz); G.add(m); fl.push(m); glowSprite(G, '#ffb85e', .3, ox + cx + dx, oy + cy + .34, oz + cz, .7); }
  warm(G, ox + 2.0, oy + 1.25, oz - 1.8, 5, 7); warm(G, ox - .2, oy + 2.4, oz + .6, 7, 8, '#ffcfa8'); const ls = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), emis('#ffe9b8', 2)); ls.position.set(ox + 2.0, oy + 1.15, oz - 2.0); G.add(ls);
  return { fl };
}
function schoolSet(G, ox, oz) {
  const B = new Batch(); B.at(ox, 0, oz);
  B.box(40, .1, 30, '#d9cfb8', 0, -.05, 0); B.box(16, .02, 4, '#8f9aa5', 0, .01, 3);
  B.box(22, 7.5, 6, '#fff1c4', 0, 3.75, -9); B.box(22.4, .4, 6.4, '#d9523f', 0, 7.7, -9); for (let f = 0; f < 2; f++) for (let k = 0; k < 7; k++) { B.box(1.6, 1.6, .1, '#7fa7c4', -9 + k * 3, 2 + f * 3.4, -5.95); B.box(1.8, .1, .16, '#f6f1e3', -9 + k * 3, 1.15 + f * 3.4, -5.92); } B.box(22, .3, .5, '#6fbf7a', 0, 3.95, -5.9);
  for (const sx of [-1, 1]) { B.box(7, 1.5, .25, '#f6e9c8', sx * 5.4, .75, -1); B.box(7, .2, .3, '#6fbf7a', sx * 5.4, 1.55, -1); B.box(.6, 3.2, .6, '#f6e9c8', sx * 1.9, 1.6, -1); B.box(.8, .2, .8, '#6fbf7a', sx * 1.9, 3.3, -1); }
  B.box(4.4, .8, .22, '#3f8f6a', 0, 3.6, -1);
  B.cyl(.05, .06, 7, '#d9d9d9', -6.5, 3.5, -3, 8); for (let k = 0; k < 5; k++) B.box(1.5, [.18, .18, .36, .18, .18][k], .03, ['#d9433f', '#ffffff', '#2c3e8a', '#ffffff', '#d9433f'][k], -5.72, 6.75 - [0, .18, .45, .72, .9][k], -3);
  for (const [x, z, s] of [[6.5, -3.5, 1.3], [8.5, -2.6, 1], [-8.8, -3.4, 1.2]]) { B.cyl(.14 * s, .2 * s, 2.2 * s, '#8a6a4a', x, 1.1 * s, z, 6); B.sph(1.35 * s, '#5fae6a', x, 3.1 * s, z, 1, .9, 1, 1); B.sph(.9 * s, '#7fbf6a', x + .6, 3.7 * s, z + .3, 1, 1, 1, 1); }
  B.at(); B.mesh(G);
  label(G, 4.2, .62, (c, W, H) => { c.fillStyle = '#3f8f6a'; c.fillRect(0, 0, W, H); c.fillStyle = '#fff7d6'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${H * .7}px Kanit`; c.fillText('โรงเรียนซอยปลาฟ้า', W / 2, H / 2 + 2); }, ox, 3.6, oz - .88, 0, { px: 1024 });
}

// =====================================================================================================
// 1 hook: dusk bedroom window, a huge koi glides past right outside
S(0, 2.78, { grade: GK, build(G) { world(G, 'dusk', { lit: 1, keyTgt: [0, 14, 30], cl: [[-30, 50, -90, 6], [40, 70, -140, 8], [0, 40, -60, 4]], clCol: '#ffd0c8' }); const R = room(G, 0, 14, 34); const you = P(G, 'you', -.62, 14, 32.75, PI + .1); you.head.rotation.x = -.25;
  const k = fish(G, 'koi', { s: 2.6, seed: 4, selfLit: .25 }); const sc = school(G, 80, { seed: 9, s: 1.2, lit: .5 }); return { k, you, sc, R }; }, update(t, lt, s) {
  place(s.k, -6.0 + lt * 3.3, 15.7 + Math.sin(lt * 1.2) * .18, 30.1, PI / 2 - .1, Math.cos(lt * 1.2) * .06); s.k.swim(t, .9); s.you.head.rotation.y = clamp(-.5 + lt * .42, -.5, .6); stand(s.you, t);
  s.sc.set((d, i) => [-40 + ((d.a * 90 + lt * 3) % 90), 22 + d.b * 30, -10 - d.c * 60, PI / 2, 0, 0]); s.R.fl.forEach((m, i) => m.scale.y = 1.7 + Math.sin(t * 20 + i) * .25);
  ck([[0, [.55, 15.6, 36.6], [0, 15.6, 31.5], 36], [2.78, [.2, 15.62, 34.9], [0, 15.62, 31.5], 36]], lt, .06); } });
// 2 day sky: fish swimming among clouds above the rooftops
const SKYF = [['koi', 3.2, -17, 25, -30, 3.4], ['betta', 2.8, 13, 31, -40, -2.4], ['gold', 2.4, -9, 19.5, -22, 2.0], ['aro', 3.2, 20, 37, -52, -3.2], ['angel', 2.4, -13, 34, -46, 2.2], ['koiRed', 2.3, 7, 22.5, -27, -1.8], ['bettaT', 2.4, -6, 41, -58, 2.6], ['mack', 2.0, 3, 16.5, -18, 2.4]];
S(2.78, 5.28, { grade: GD, build(G) { world(G, 'day', { keyTgt: [0, 8, -20], shadow: 30, cl: true }); const fs = SKYF.map((d, i) => fish(G, d[0], { s: d[1], seed: i + 3, selfLit: .12, cast: false })); const sc = school(G, 260, { seed: 2, s: 1.5, lit: .25 }); return { fs, sc }; }, update(t, lt, s) {
  s.fs.forEach((f, i) => { const d = SKYF[i]; place(f, d[2] + d[5] * (lt + 1.2), d[3] + Math.sin(t * .9 + i) * .5, d[4], d[5] > 0 ? PI / 2 : -PI / 2, Math.cos(t * .9 + i) * .06); f.swim(t); });
  s.sc.set((d, i) => [-70 + ((d.a * 140 + (lt + 3) * (2 + d.d * 2)) % 140), 34 + d.b * 50 + Math.sin(t + i) * .6, -70 - d.c * 110, PI / 2, 0, 0]);
  ck([[0, [-3, 12.6, 10], [1, 24, -40], 36], [2.5, [-1.8, 14.6, 4], [1, 28.5, -40], 36]], lt, 0); } });
// 3 high angle: a fish above every roof
S(5.28, 7.97, { grade: GD, build(G) { const { w } = world(G, 'day', { keyTgt: [2, 0, -18], shadow: 34 }); const fs = []; const K = Object.keys(FISH).filter(k => k !== 'neon' && k !== 'cat');
  for (const side of [-1, 1]) for (let i = 1; i < 13; i++) { const f = fish(G, K[(i * 3 + (side > 0 ? 1 : 5)) % K.length], { s: 1.7 + ((i * 7) % 5) * .22, seed: i * 2 + side + 9 }); fs.push([f, side * (9 + ((i * 5) % 4) - 1.5), w.tops[side][i] + 2.6 + (i % 3) * .5, hz(i), i + side]); }
  const ps = [['boy', -1.5, 4, 1], ['teenA', 1.2, -6, -1], ['worker', .5, -15, 1], ['teenC', -3.8, -10, -1], ['vendor', 3.8, -2, 1]].map(([k, x, z, d]) => { const p = P(G, k, x, Math.abs(x) > 3 ? .16 : 0, z, d > 0 ? 0 : PI); const f = fish(G, K[(z + 20) % K.length | 0], { s: .9, seed: z + 30 }); return [p, f, z, d]; }); return { fs, ps }; }, update(t, lt, s) {
  s.fs.forEach(([f, x, y, z, ph]) => hover(f, t, x, y, z, 1.7, .5, ph, .25)); s.ps.forEach(([p, f, z, d]) => { p.root.position.z = z + d * 1.2 * (lt + 2); walk(p, (lt + 2) * 6.2 + z); tag(f, t, p, [.4, .5, -d * .5]); });
  ck([[0, [-11, 28, 9], [1.2, 8, -19], 36], [2.7, [-8.5, 25.5, -3], [1.6, 8, -27], 36]], lt, 0); } });
// 4a "และคืนนี้" — birthday cupcake (15) on the windowsill, dusk
S(7.97, 9.03, { grade: GK, build(G) { world(G, 'dusk', { lit: 1, keyTgt: [0, 14, 30] }); const R = room(G, 0, 14, 34); const f = fish(G, 'betta', { s: 2.2, seed: 2, selfLit: .3 }); return { R, f }; }, update(t, lt, s) {
  place(s.f, 3.5 - lt * 2.2, 15.7, 26.5, -PI / 2); s.f.swim(t); s.R.fl.forEach((m, i) => m.scale.y = 1.7 + Math.sin(t * 22 + i * 2) * .3);
  ck([[0, [1.05, 15.22, 32.75], [.5, 15.13, 31.6], 30], [1.1, [.9, 15.2, 32.5], [.5, 15.13, 31.6], 30]], lt, 1.3, .002); } });
// 4b you in front of the house, looking up at the dusk sky
S(9.03, 11.5, { grade: GK, build(G) { world(G, 'dusk', { lit: 1, keyTgt: [2, 0, -32], cl: [[-20, 60, -120, 6], [30, 85, -170, 9], [5, 45, -80, 4]], clCol: '#ffd0c8' }); const you = P(G, 'you', 1.9, 0, -33.2, PI - .2); you.head.rotation.x = -.55; you.armR.up.rotation.x = -.3;
  const sc = school(G, 160, { seed: 5, s: 1.3, lit: .5 }); warm(G, 2.4, 2.2, -31.5, 5, 7); return { you, sc }; }, update(t, lt, s) { stand(s.you, t); s.you.head.rotation.x = -.35 - ease(lt / 1.6) * .32;
  s.sc.set((d, i) => [-50 + ((d.a * 100 + (lt + 2) * (1.5 + d.d)) % 100), 28 + d.b * 40, -55 - d.c * 80, PI / 2, 0, 0]);
  ck([[0, [.3, .55, -29.6], [2.2, 2.4, -35], 38], [2.5, [.7, .8, -30.4], [2.3, 4.3, -37], 38]], lt, .2); } });
// 5 day soi: everyone walks with a fish
const WALKERS = [['boy', -1.2, 3, 1, 'mack', 1.25], ['girl', 1.4, 9, -1, 'betta', 1.1], ['worker', -3.8, 2, -1, 'aro', 1.3], ['teenD', 3.8, -9, 1, 'gold', 1.2], ['teenB', .4, -14, 1, 'koiRed', 1.2], ['teenC', -1.9, -24, 1, 'angel', 1.15]];
S(11.5, 14.42, { grade: GD, build(G) { world(G, 'day', { keyTgt: [0, 0, 2], shadow: 22, cl: true }); const ps = WALKERS.map(([k, x, z, d, fk, sp], i) => ({ p: P(G, k, x, Math.abs(x) > 3 ? .16 : 0, z, d > 0 ? 0 : PI), f: fish(G, fk, { s: .8, seed: i + 11 }), z, d, sp }));
  const v = P(G, 'vendor', -4.4, .16, 9.2, PI / 2); const vf = fish(G, 'puff', { s: .8, seed: 3 }); const om = P(G, 'oldman', 3.9, .16, -14, -PI / 2), of = fish(G, 'cat', { s: .9, seed: 8 }); const sc = school(G, 120, { seed: 6, s: 1.4, lit: .2 }); return { ps, v, vf, om, of, sc }; }, update(t, lt, s) {
  s.ps.forEach(({ p, f, z, d, sp }) => { p.root.position.z = z + d * sp * (lt + 1); walk(p, (lt + 1) * sp * 5.2 + z); tag(f, t, p, [d * .55, .62, -d * .7]); });
  stand(s.v, t); hover(s.vf, t, -3.7, 2.1, 9.2, .35, .9, 0, .08); stand(s.om, t); hover(s.of, t, 3.2, 1.5, -14, .5, .5, 1);
  s.sc.set((d, i) => [-50 + ((d.a * 100 + (lt + 2) * (1.5 + d.d)) % 100), 26 + d.b * 30, -60 - d.c * 80, PI / 2, 0, 0]);
  ck([[0, [.5, 1.6, 15.2], [0, 2.5, -15], 36], [2.92, [.2, 1.72, 10.2], [0, 2.7, -15], 36]], lt, 0); } });
// 6 a girl and her betta
S(14.42, 16.62, { grade: GD, build(G) { world(G, 'day', { keyTgt: [1.2, 0, 2], shadow: 9 }); const p = P(G, 'girl', 1.2, 0, 2, .25); p.setFace('happy'); const f = fish(G, 'betta', { s: .62, seed: 12 }); return { p, f }; }, update(t, lt, s) { stand(s.p, t); const u = ease(lt / .9);
  s.p.armR.up.rotation.set(-2.0 * u, 0, .75 * u); s.p.armR.low.rotation.x = -.4 * u; s.p.head.rotation.set(-.2 * u, .45 * u, 0); hover(s.f, t, 1.82, 1.6, 2.5, .14, 1.9, 0, .03);
  ck([[0, [2.3, 1.2, 4.9], [1.3, 1.22, 2.1], 30], [2.2, [1.95, 1.26, 4.5], [1.3, 1.24, 2.1], 30]], lt, .7); } });
// 7 it follows you everywhere (side tracking)
S(16.62, 18.45, { grade: GD, build(G) { world(G, 'day', { keyTgt: [0, 0, 5], shadow: 12 }); const p = P(G, 'worker', -.5, 0, 8, PI); const f = fish(G, 'aro', { s: .75, seed: 21 }); return { p, f }; }, update(t, lt, s) { const z = 8.6 - 1.45 * lt; s.p.root.position.z = z; walk(s.p, lt * 7.2);
  place(s.f, -.3 + Math.sin(t * 1.3) * .08, 1.86 + Math.sin(t * 2.1) * .05, z + 1.05, PI + Math.sin(t * 1.4) * .12); s.f.swim(t, 1.2);
  lookCam([3.5, 1.35, z - .1], [-.5, 1.3, z + .25], 34); focusOn(4, .5); } });
// 8 to school
S(18.45, 19.47, { grade: GD, build(G) { sky(G, 'day', { keyTgt: [300, 0, 2], shadow: 14 }); clouds(G, [[280, 40, -70, 5], [330, 55, -90, 6]]); schoolSet(G, 300, 0); const ps = [['boy', -1.0, 5.5], ['girl', .5, 4.2], ['teenA', 1.4, 6.8], ['kid', -.3, 7.6]].map(([k, x, z], i) => ({ p: P(G, k, 300 + x, 0, z, PI), f: fish(G, ['mack', 'betta', 'gold', 'neon'][i], { s: i === 3 ? 1 : .7, seed: i + 40 }), z })); return { ps }; }, update(t, lt, s) {
  s.ps.forEach(({ p, f, z }, i) => { p.root.position.z = z - 1.3 * (lt + .5); walk(p, (lt + .5) * 6.6 + i * 2); tag(f, t, p, [.5 * (i % 2 ? 1 : -1), .6, .3], PI); });
  ck([[0, [301.5, 1.15, 10.6], [300, 2.3, 0], 38], [1.02, [301.2, 1.2, 9.9], [300, 2.4, 0], 38]], lt, 0); } });
// 9 to the market
S(19.47, 20.4, { grade: GD, build(G) { world(G, 'day', { keyTgt: [-3, 0, 9], shadow: 9 }); const v = P(G, 'vendor', -4.45, .16, 9.25, PI / 2); v.setFace('happy'); v.armR.up.rotation.x = -1.2; const c = P(G, 'teenD', -2.6, 0, 8.55, -PI / 2 - .5); c.armL.up.rotation.x = -1.0; const f1 = fish(G, 'puff', { s: .8, seed: 3 }), f2 = fish(G, 'gold', { s: .7, seed: 5 }); return { v, c, f1, f2 }; }, update(t, lt, s) {
  hover(s.f1, t, -4.3, 2.25, 9.9, .25, 1.2, 0, .06); place(s.f2, -3.0 - Math.sin(lt * 3) * .06, 1.75, 8.95, -PI / 2 - .3, .5 + Math.sin(lt * 5) * .08); s.f2.swim(t, 1.3); s.c.head.rotation.y = .3;
  ck([[0, [.9, 1.75, 12.2], [-3.6, 1.5, 9.2], 36], [.93, [.6, 1.75, 11.8], [-3.6, 1.5, 9.2], 36]], lt, .15); } });
// 10 for a whole life
S(20.4, 21.33, { grade: { sat: 1.1, exp: 1.05, bloom: .5 }, build(G) { world(G, 'dusk', { lit: 0, keyTgt: [3.5, 0, -14], shadow: 8, keyK: 1.3 }); const B = new Batch(); stool(B, '#3f8fd0', 3.9, -14, .16); B.mesh(G); const p = P(G, 'oldman', 3.9, .16, -14, -PI / 2 + .3); sit(p, 0); p.setFace('happy'); const f = fish(G, 'cat', { s: .95, seed: 8 }); warm(G, 2.2, 1.6, -13, 4, 6, '#ffc890'); return { p, f }; }, update(t, lt, s) { sit(s.p, t); s.p.armR.up.rotation.set(-1.25, 0, -.5); s.p.armR.low.rotation.x = -.3; s.p.head.rotation.y = -.4;
  place(s.f, 3.2, 1.28 + Math.sin(t * 1.2) * .03, -14.75, 1.9, 0); s.f.swim(t, .5);
  ck([[0, [1.1, 1.05, -12.3], [3.6, 1.1, -14.3], 32], [.93, [1.35, 1.05, -12.6], [3.6, 1.1, -14.3], 32]], lt, .5); } });
// 11 auntie next door + her orange koi
S(21.33, 24.07, { grade: GD, build(G) { world(G, 'day', { keyTgt: [3, 0, -29], shadow: 10 }); const p = P(G, 'aunt', 3.85, .16, -30.0, -PI / 2 + .35); p.setFace('happy'); const f = fish(G, 'koi', { s: 1.55, seed: 4 }); return { p, f }; }, update(t, lt, s) { stand(s.p, t); s.p.armL.up.rotation.set(0, 0, -.9); s.p.armL.low.rotation.set(-.2, 0, 1.6); s.p.armR.up.rotation.set(-1.2 - Math.sin(t * 2) * .1, 0, .2); s.p.head.rotation.y = .25;
  hover(s.f, t + 2, 2.9, 1.75, -28.3, .6, .8, .6, .1);
  ck([[0, [.2, 1.45, -25.6], [3.4, 1.4, -29.3], 36], [2.74, [-.9, 1.6, -27.0], [3.4, 1.4, -29.3], 36]], lt, .1); } });
// 12 as big as a dragon jar
S(24.07, 25.42, { grade: GD, build(G) { world(G, 'day', { keyTgt: [3, 0, -28.5], shadow: 8 }); const f = fish(G, 'koi', { s: 1.55, seed: 4 }); const p = P(G, 'aunt', 4.25, .16, -29.75, -PI / 2 + .7); p.setFace('happy'); return { f, p }; }, update(t, lt, s) { place(s.f, 3.55, 1.52 + Math.sin(t * 1.6) * .03, -28.5 - lt * .1, PI, 0); s.f.swim(t, .5); stand(s.p, t);
  ck([[0, [-.3, 1.0, -28.2], [3.85, .9, -28.5], 40], [1.35, [.2, 1.0, -28.4], [3.85, .92, -28.5], 40]], lt, .1); } });
// 13 every morning it carries her shopping bag
S(25.42, 28.05, { grade: { sat: 1.12, exp: 1.02, bloom: .35 }, build(G) { world(G, 'morn', { keyTgt: [3, 0, -24], shadow: 12 }); const p = P(G, 'aunt', 3.85, .16, -30, 0); p.setFace('happy'); const f = fish(G, 'koi', { s: 1.55, seed: 4 }); const bag = shopBag(f.root); bag.position.set(0, -.07, .5); bag.scale.setScalar(.75); return { p, f, bag }; }, update(t, lt, s) { const z = -29.5 + 1.05 * lt; s.p.root.position.z = z; walk(s.p, lt * 5.6, .85);
  place(s.f, 2.75 + Math.sin(t * 1.1) * .06, 1.32 + Math.sin(t * 2) * .04, z - .55, Math.sin(t * 1.3) * .1, -.05); s.f.swim(t, 1); s.bag.rotation.x = Math.sin(t * 5.6) * .25 - .1; s.bag.rotation.z = Math.sin(t * 2.8) * .1;
  lookCam([1.7 + lt * .1, 1.25, z + 3.6], [3.25, 1.2, z - .1], 34); focusOn(4, .45); } });
// 14 the little kid at the mouth of the soi
S(28.05, 29.82, { grade: GD, build(G) { world(G, 'day', { keyTgt: [0, 0, 18], shadow: 12, cl: true }); const p = P(G, 'kid', -.5, 0, 20.4, 0); p.setFace('happy'); const f = fish(G, 'neon', { s: .9, seed: 2, haloA: .5 }); return { p, f }; }, update(t, lt, s) { s.p.root.position.z = 20.2 + lt * 1.0; walk(s.p, lt * 8.5, .9); s.p.armR.up.rotation.set(-2.6 + Math.sin(t * 9) * .2, 0, .5);
  tag(s.f, t, s.p, [-.28, .2, .25], 0, .05);
  ck([[0, [1.3, 1.0, 28.6], [-.3, 2.9, 19], 40], [1.77, [.9, .95, 27.6], [-.3, 2.6, 19], 40]], lt, 0); } });
// 15 tiny (day) -> 16 glows all night (same framing, night)
const tiny = (night) => ({ grade: night ? { sat: 1.2, exp: 1.1, bloom: .5, thr: 1.1 } : GD, build(G) { world(G, night ? 'night' : 'day', { keyTgt: [-1, 0, 17], shadow: 6, moon: night }); const p = P(G, 'kid', -1, 0, 17, .15); p.setFace(night ? 'happy' : 'normal'); const f = fish(G, 'neon', { s: .55, seed: 2, emis: night, haloA: night ? .5 : .25, haloK: night ? 3.2 : 3 }); const l = night ? warm(G, 0, 0, 0, 2.2, 4, '#7ff3ff') : null; return { p, f, l }; }, update(t, lt, s) { stand(s.p, t); s.p.armR.up.rotation.set(-.85, 0, .45); s.p.armR.low.rotation.x = -.5; s.p.head.rotation.set(.3, -.45, 0);
  s.p.armR.end.getWorldPosition(_v2); const x = _v2.x + Math.sin(t * 2.2) * .03, y = _v2.y + .17 + Math.sin(t * 3) * .015, z = _v2.z + .02; place(s.f, x, y, z, -1.2 + Math.sin(t * 1.5) * .5, 0); s.f.swim(t, 1.3); if (s.l) s.l.position.set(x, y + .1, z + .2);
  const o = night ? .1 : 0; ck([[0, [-.05 + o, .95, 18.3 - o], [-.88, .78, 17.2], 30], [1.6, [-.15 + o, .95, 18.1 - o], [-.88, .78, 17.2], 30]], lt, .7, .002); } });
S(29.82, 30.92, tiny(false)); S(30.92, 32.47, tiny(true));
// 17 whoever comes home late follows its light
S(32.47, 35.4, { grade: { sat: 1.2, exp: 1.12, bloom: .6, thr: 1.0 }, build(G) { world(G, 'night', { keyTgt: [0, 0, 0], shadow: 14, moon: true }); const p = P(G, 'worker', .9, 0, 6, PI); const k = P(G, 'kid', 1.75, 0, 5, PI); const f = fish(G, 'neon', { s: .8, seed: 2, emis: true, haloA: .6, haloK: 5 }); const l = warm(G, 0, 0, 0, 14, 11, '#7ff3ff'); return { p, k, f, l }; }, update(t, lt, s) { const z = 5.5 - 1.25 * lt; s.p.root.position.z = z; walk(s.p, lt * 6.4); s.k.root.position.z = z + .3; walk(s.k, lt * 9.4, .9);
  const fz = z - 2.3, fx2 = -.55 + Math.sin(t * 1.2) * .2, fy = 1.55 + Math.sin(t * 1.9) * .08; place(s.f, fx2, fy, fz, PI + Math.sin(t * 1.2) * .3); s.f.swim(t, 1.3); s.l.position.set(fx2, fy + .2, fz);
  lookCam([.25 - lt * .05, 1.6 + lt * .05, z + 3.6], [.1, 1.4, z - 3], 38); focusOn(5.5, .1); } });
// 18 the sky-fish rule (sign on the pole), tilt down to the pictogram
S(35.4, 37.95, { grade: GD, build(G) { world(G, 'day', { keyTgt: [-2, 0, .4], shadow: 9 }); const f = fish(G, 'angel', { s: .7, seed: 6 }); return { f }; }, update(t, lt, s) { hover(s.f, t, -1.6, 3.9, 1.5, .6, .7, 0, .1);
  ck([[0, [2.1, 2.5, 2.9], [-3.0, 3.5, .4], 30], [1.2, [1.2, 2.5, 2.1], [-3.0, 3.2, .4], 30], [2.55, [.5, 2.45, 1.5], [-3.0, 2.5, .4], 30]], lt, .15); } });
// 19 never feed one before it chooses you
S(37.95, 40.7, { grade: GD, build(G) { world(G, 'day', { keyTgt: [2, 0, -33], shadow: 9 }); const you = P(G, 'you', 2.9, 0, -33.4, -PI / 2); const b = bread(you.armR.low, 1.15); b.position.set(0, -.3, .05); const f = fish(G, 'mack', { s: .8, seed: 31 }); return { you, b, f }; },
  update(t, lt, s) { stand(s.you, t); const back = ease((lt - 1.25) / .35); s.you.armR.up.rotation.set(lerp(-1.45, -.5, back), 0, lerp(0, -.5, back)); s.you.armR.low.rotation.x = lerp(-.1, -1.9, back); s.you.setFace(lt > 1.2 ? 'shock' : 'happy'); s.you.head.rotation.y = lt > 2 ? .5 : 0;
    const ap = eOut(lt / 1.2), aw = ease((lt - 1.5) / 1.1); place(s.f, lerp(-1.0, 2.0, ap) - aw * 3.8, 1.2 + Math.sin(t * 2) * .04 + aw * 1.6, -33.4 + aw * 1.5, lerp(PI / 2, -PI / 2 - .4, ease((lt - 1.45) / .4)), aw * .4); s.f.swim(t, 1 + aw);
    ck([[0, [1.9, 1.25, -37.3], [2.15, 1.2, -33.4], 40], [2.75, [2.15, 1.28, -36.9], [2.15, 1.2, -33.4], 40]], lt, .2); },
  over(X, t, lt, s) { if (lt < .12 || lt > 1.75) return; s.b.getWorldPosition(_v); const [x, y] = toScreen(_v); const k = eOut((lt - .12) / .16) * (1 - ease((lt - 1.5) / .25)); X.save(); X.translate(x, y); X.scale(k, k); X.rotate(-.12); X.lineWidth = 22; X.strokeStyle = '#e02a45'; X.shadowColor = 'rgba(0,0,0,.35)'; X.shadowBlur = 12; X.beginPath(); X.arc(0, 0, 105, 0, 6.3); X.stroke(); X.beginPath(); X.moveTo(-74, -74); X.lineTo(74, 74); X.stroke(); X.restore(); } });
// 20 tonight, 23:59 — crane up the house front to the roof
const WAIT = [['teenA', 3.9, -2.2], ['teenB', -3.9, -6.6], ['teenC', 3.9, -18.6], ['teenD', -3.9, -22.8], ['girl', 3.9, -10.4], ['boy', -3.9, -14.9]];
const waiters = (G) => WAIT.map(([k, x, z], i) => { const p = P(G, k, x, .16, z, x > 0 ? -PI / 2 : PI / 2); p.head.rotation.x = -.5; return p; });
const youRoof = (G, ry = PI, stand_ = false) => { const you = P(G, 'you', 6.1, RY, -35.3, ry); const b = bread(you.body, 1.0); b.position.set(.2, .16, .08); b.rotation.set(.2, 0, 1.1); you.bread = b; if (!stand_) sit(you, 0); return you; };
S(40.7, 43.1, { grade: GN, build(G) { world(G, 'night', { keyTgt: [3, 0, -32], shadow: 14, moon: true }); const ws = waiters(G); const a = P(G, 'aunt', 3.85, .16, -29.2, -PI / 2); a.head.rotation.x = -.45; const af = fish(G, 'koi', { s: 1.55, seed: 4, selfLit: .25 }); const you = youRoof(G); warm(G, 2.5, 2.4, -31, 5, 9); return { ws, a, af, you }; }, update(t, lt, s) { s.ws.forEach(p => stand(p, t)); stand(s.a, t); hover(s.af, t, 2.6, 2.0, -29.5, .7, .6, 0, .1); sit(s.you, t);
  ck([[0, [-1.6, 1.3, -26.5], [4.4, 2.6, -33.6], 38], [1.9, [-2.8, 10.2, -27.6], [5.6, 10.4, -35.0], 38], [2.4, [-2.9, 10.8, -27.4], [5.6, 10.4, -35.0], 38]], lt, 0); } });
// 21 you wait on the rooftop
S(43.1, 44.78, { grade: GN, build(G) { world(G, 'night', { keyTgt: [7, RY, -34], shadow: 9, moon: [-40, 150, -560], moonR: 34 }); const you = youRoof(G); warm(G, 6.5, RY + 2, -34, 4, 7); return { you }; }, update(t, lt, s) { sit(s.you, t); s.you.head.rotation.x = -.3;
  ck([[0, [7.6, RY + 2.0, -31.3], [5.6, RY + 1.9, -40], 36], [1.7, [7.2, RY + 1.85, -31.9], [5.6, RY + 2.1, -40], 36]], lt, .1); } });
// 22 one bread roll in the bag
S(44.78, 47.05, { grade: GN, build(G) { world(G, 'night', { keyTgt: [6, RY, -35], shadow: 5, moon: true }); const you = youRoof(G); you.armL.low.add(you.bread); you.bread.position.set(0, -.3, .05); you.bread.rotation.set(0, 0, 0); you.bread.scale.multiplyScalar(1.15); you.armR.low.add(you.bread2 = bread(you.armR.low, 1.15)); you.bread2.position.set(0, -.3, .05); warm(G, 5.2, RY + 2.3, -36.9, 4, 6); return { you }; }, update(t, lt, s) { sit(s.you, t); const u = ease((lt - .25) / .5); for (const [a, sg] of [[s.you.armL, 1], [s.you.armR, -1]]) { a.up.rotation.set(-.35 - u * .3, 0, 0); a.low.rotation.x = -.9 - u * .4; } s.you.bread.visible = s.you.bread2.visible = false; (s.vis ??= s.you.bread.visible ? s.you.bread : s.you.bread2).visible = true; s.you.head.rotation.x = .1 + u * .3;
  ck([[0, [4.9, RY + 1.8, -37.35], [6.0, RY + .8, -35.3], 30], [2.27, [5.15, RY + 1.7, -37.2], [6.0, RY + .82, -35.3], 30]], lt, .5, .002); } });
// 23 midnight — your face turns silver
S(47.05, 48.33, { grade: GN, build(G) { const { sk } = world(G, 'night', { keyTgt: [6, RY, -35], shadow: 5 }); const you = youRoof(G); const l = warm(G, 6.3, RY + 3.2, -37.6, 0, 9, '#dfe8ff'); return { you, l, sk }; }, update(t, lt, s) { sit(s.you, t); const u = ease((lt - .25) / .5); s.you.head.rotation.x = -.05 - u * .4; s.you.setFace(u > .5 ? 'shock' : 'normal'); s.l.intensity = u * 14;
  ck([[0, [6.5, RY + 1.62, -36.75], [6.1, RY + 1.2, -35.3], 32], [1.28, [6.42, RY + 1.66, -36.6], [6.1, RY + 1.22, -35.3], 32]], lt, .4, .002); } });
// 24 the whole sky turns silver
const NCL = [[-30, 75, -150, 9], [40, 95, -200, 11], [0, 60, -110, 7], [-80, 110, -240, 12], [80, 70, -150, 7], [-10, 130, -280, 14], [30, 50, -90, 5], [-55, 55, -105, 6]];
function mixSky(sk, a, b, k) { const A = SKY[a], B2 = SKY[b], u = sk.dome.userData.u, c = (x, y) => new THREE.Color(x).lerp(new THREE.Color(y), k); u.top.value.copy(c(A.top, B2.top)); u.mid.value.copy(c(A.mid, B2.mid)); u.bot.value.copy(c(A.bot, B2.bot)); sk.L.hemi.color.copy(c(A.sky, B2.sky)); sk.L.hemi.groundColor.copy(c(A.ground, B2.ground)); sk.L.hemi.intensity = lerp(A.hemi, B2.hemi, k); sk.L.key.color.copy(c(A.key, B2.key)); sk.L.key.intensity = lerp(A.keyI, B2.keyI, k); PAPER.tint.copy(c(TINT[a], TINT[b])); }
S(48.33, 50.55, { grade: GN, build(G) { const { sk } = world(G, 'night', { keyTgt: [6, RY, -35], shadow: 9, moon: [-60, 190, -560], moonR: 34 }); const cl = clouds(G, NCL, '#cfd8f2', { emisK: .05, emissive: '#e6eeff' }); const you = youRoof(G); return { sk, cl, you }; }, update(t, lt, s) { const k = ease((lt - .15) / 1.3); mixSky(s.sk, 'night', 'silver', k); s.cl.material.emissiveIntensity = .05 + k * .85; sit(s.you, t); s.you.head.rotation.x = -.6;
  ck([[0, [9.4, RY + 3.4, -29.5], [1, RY + 13, -80], 38], [2.22, [8.8, RY + 4.0, -30.6], [1, RY + 17, -80], 38]], lt, 0); } });
// 25 a thousand fish swim down out of the clouds
function rain(d, i, lt, o = {}) { const u = ((lt + 3) * (.1 + d.d * .06) + d.c) % 1; const a = d.a * 6.283 + u * (3 + d.b * 3), r = (5 + d.b * 34) * (.25 + u * .9); const cx = o.cx ?? 2, cz = o.cz ?? -62; const y = lerp(o.y0 ?? 105, o.y1 ?? 6, u); const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r + u * (o.dz ?? 22); return [x, y, z, a + PI * .5 + PI * .5, -.7, 0, clamp(u * 8, 0, 1) * clamp((1 - u) * 8, 0, 1)]; }
S(50.55, 52.98, { grade: { sat: 1.15, exp: 1.12, bloom: .7, thr: 1.0 }, build(G) { const { sk } = world(G, 'silver', { keyTgt: [6, RY, -35], shadow: 9, moon: [-30, 260, -500], moonR: 30 }); clouds(G, NCL, '#e6ecff', { emisK: .9 }); const sc = school(G, 1500, { seed: 4, s: 1.5, lit: .55 });
  const hs = ['koi', 'betta', 'gold', 'bettaT', 'koiRed', 'angel'].map((k, i) => fish(G, k, { s: 1.7, seed: i + 60, selfLit: .35, cast: false })); return { sc, hs }; }, update(t, lt, s) { s.sc.set((d, i) => rain(d, i, lt));
  s.hs.forEach((f, i) => { const u = clamp((lt + .6 - i * .28) / 2.2, 0, 1.2); const a = i * 1.9 + u * 2.5; place(f, 4.5 + Math.cos(a) * (9 - u * 5), lerp(48, RY + 2.5, u), -44 + Math.sin(a) * (9 - u * 5) + u * 7, a + PI, -.75); f.swim(t, 1.4); });
  ck([[0, [6.8, RY + 1.0, -33.2], [4, RY + 26, -50], 40], [2.43, [6.5, RY + 1.1, -33.6], [3.6, RY + 34, -52], 40]], lt, 0, .01); } });
// 26 one after another, streaming down into the soi
S(52.98, 54.22, { grade: { sat: 1.15, exp: 1.12, bloom: .7, thr: 1.0 }, build(G) { world(G, 'silver', { keyTgt: [0, 0, -14], shadow: 16 }); clouds(G, NCL, '#e6ecff', { emisK: .9 }); const sc = school(G, 520, { seed: 14, s: .95, lit: .6 }); return { sc }; }, update(t, lt, s) {
  s.sc.set((d, i) => { const u = ((lt + 2) * (.22 + d.d * .12) + d.c) % 1; const x = (d.a - .5) * 6.5 + Math.sin(u * 9 + i) * .5, y = lerp(34, 1.2 + d.b * 3, u), z = lerp(-60, 0, u) + (d.b - .5) * 14; return [x, y, z, Math.sin(u * 9 + i) * .4, -.48, 0, clamp(u * 8, 0, 1) * clamp((1 - u) * 6, 0, 1)]; });
  ck([[0, [.6, 1.2, -6.5], [0, 9.5, -26], 40], [1.24, [.3, 1.3, -8], [0, 10.5, -26], 40]], lt, 0, .008); } });
// 27 down to every friend in the soi
S(54.22, 56.42, { grade: { sat: 1.15, exp: 1.0, bloom: .5 }, build(G) { world(G, 'silver', { keyTgt: [3, 0, -6], shadow: 12 }); const ws = WAIT.map(([k], i) => { const p = P(G, k, i < 4 ? 3.95 : 2.2, i < 4 ? .16 : 0, i < 4 ? -1.2 - i * 3.1 : -5 - (i - 4) * 5, -PI / 2 + .5); p.head.rotation.x = -.5; return p; }); const K = ['betta', 'koiRed', 'gold', 'angel', 'bettaT', 'mack']; const fs = ws.map((p, i) => ({ f: fish(G, K[i], { s: .8, seed: i + 70, selfLit: .3 }), g: glowSprite(G, ['#ff9fd0', '#ffb07a', '#ffd45e', '#ffffff', '#7ff3e0', '#9fd0ff'][i], 2.6, 0, 0, 0, 0) })); const sc = school(G, 160, { seed: 18, s: .8, lit: .55 }); warm(G, 2.5, 2.5, -4, 6, 10); return { ws, fs, sc }; }, update(t, lt, s) {
  s.ws.forEach((p, i) => { const { f, g } = s.fs[i]; const d = [0, p.root.position.x, p.root.position.z], u = eOut((lt - .15 - (i % 3) * .28) / .9), side = -1; stand(p, t); const x = d[1] + side * .6, y = lerp(7, 1.6, u), z = d[2] + lerp(-3, .5, u); place(f, x + Math.sin(t * 2 + i) * .1 * u, y + Math.sin(t * 2.6 + i) * .05, z, lerp(0, side > 0 ? -PI / 2 - .3 : PI / 2 + .3, u), lerp(-.8, 0, u)); f.swim(t, 1.2);
    g.position.set(x, y, z); g.material.opacity = Math.sin(clamp((lt - .6 - (i % 3) * .28) / .7, 0, 1) * PI) * .9; p.setFace(u > .8 ? 'happy' : 'normal'); p.head.rotation.x = -.5 * (1 - u); const up = ease((u - .6) / .4); p.armL.up.rotation.set(-2.4 * up, 0, -.3 * up); p.armR.up.rotation.set(-2.4 * up, 0, .3 * up); if (up > 0) p.body.position.y = .82 + Math.abs(Math.sin(t * 9 + i)) * .06 * up; });
  s.sc.set((d, i) => { const u = ((lt + 2) * (.2 + d.d * .1) + d.c) % 1; return [(d.a - .5) * 7, lerp(26, 3, u), lerp(-50, 6, u), 0, -.4, 0, clamp(u * 8, 0, 1) * clamp((1 - u) * 6, 0, 1)]; });
  ck([[0, [1.5, 1.45, 3.4], [3.7, 1.45, -6], 38], [2.2, [1.85, 1.5, 1.6], [3.7, 1.5, -6], 38]], lt, .05); } });
// 28 01:00 — the sky begins to empty
S(56.42, 58.72, { grade: GN, build(G) { const { sk } = world(G, 'silver', { keyTgt: [6, RY, -35], shadow: 6, moon: [130, 250, -520], moonR: 30 }); const cl = clouds(G, NCL, '#e6ecff', { emisK: .9 }); const you = youRoof(G, PI - .9); const fs = [0, 1, 2, 3, 4].map(i => fish(G, ['mack', 'gold', 'betta', 'koiRed', 'angel'][i], { s: 1.7, seed: i + 80, selfLit: .3, cast: false })); return { sk, cl, you, fs }; }, update(t, lt, s) { const k = 1 - ease(lt / 1.8); mixSky(s.sk, 'night', 'silver', k); s.cl.material.emissiveIntensity = .05 + k * .85; sit(s.you, t); s.you.head.rotation.x = -.55 + ease((lt - 1.3) / .8) * .35;
  s.fs.forEach((f, i) => { const u = lt * .5 + i * .22; place(f, 4.6 - u * 5 - i * 2.3, RY + 4.4 + i * 1.2 + u * 3.5, -33.4 + i * 1.5 + u * 3, -.8, .4); f.swim(t); });
  ck([[0, [7.35, RY + .55, -36.3], [6.05, RY + 1.95, -35.2], 40], [2.3, [7.45, RY + .6, -36.5], [6.0, RY + 2.1, -35.1], 40]], lt, .1); } });
// 29 02:00 — only you are left (pull back)
S(58.72, 60.98, { grade: { sat: 1.1, exp: 1.05, bloom: .5 }, build(G) { const { w } = world(G, 'night', { keyTgt: [5, RY, -33], shadow: 12, moon: true }); w.setLan(0); w.setWin(.55); const you = youRoof(G); return { you, w }; }, update(t, lt, s) { sit(s.you, t); s.you.head.rotation.x = .25; s.w.setWin(lerp(.6, .3, ease(lt / 2)));
  ck([[0, [1.5, RY + 6.5, -28.5], [6.1, RY + .6, -35.3], 36], [2.26, [-2.5, RY + 11.5, -23.5], [6.1, RY + .6, -35.3], 36]], lt, 0); } });
// 30 auntie: "it's okay, some come late"
const auntRoof = (G) => { const a = P(G, 'aunt', 6.5, RY, -31.6, PI + .15); const f = fish(G, 'koi', { s: 1.55, seed: 4, selfLit: .3 }); return { a, f }; };
S(60.98, 64.18, { grade: GN, build(G) { const { w } = world(G, 'night', { keyTgt: [6, RY, -33], shadow: 7, moon: true }); w.setLan(0); w.setWin(.35); const you = youRoof(G, .25); const { a, f } = auntRoof(G); warm(G, 6.2, RY + 2.2, -33.2, 9, 7); return { you, a, f }; }, update(t, lt, s) { sit(s.you, t); s.you.head.rotation.x = -.15; stand(s.a, t); const talk = (lt > .2 && lt < 1.5) || (lt > 1.6 && lt < 2.9); s.a.mouth.scale.set(1.4, talk ? .6 + Math.abs(Math.sin(t * 13)) * .9 : .5, .4); s.a.head.rotation.x = .12 + Math.sin(t * 2.2) * .04; s.a.armR.up.rotation.set(-.9 - Math.sin(t * 3) * .1, 0, .3); s.a.armR.low.rotation.x = -1.0;
  hover(s.f, t, 7.75, RY + 1.55, -31.3, .5, .7, 1, .08);
  ck([[0, [5.3, RY + 1.3, -36.25], [6.55, RY + 1.3, -31.8], 34], [3.2, [5.6, RY + 1.36, -35.9], [6.55, RY + 1.32, -31.8], 34]], lt, .35); } });
// 31 but she didn't tell you...
S(64.18, 65.78, { grade: GN, build(G) { const { w } = world(G, 'night', { keyTgt: [6, RY, -32], shadow: 6, moon: true }); w.setLan(0); w.setWin(.35); const { a, f } = auntRoof(G); warm(G, 6.0, RY + 2.0, -33.4, 8, 6); return { a, f }; }, update(t, lt, s) { stand(s.a, t); const u = ease((lt - .2) / .7); s.a.head.rotation.set(.1 + u * .12, u * .75, 0); s.a.setFace(u > .5 ? 'sad' : 'normal'); place(s.f, 7.3 + u * .5, RY + 1.5, -31.0 + u * .6, 2.4 + u * .8, 0); s.f.swim(t, .6);
  ck([[0, [6.0, RY + 1.42, -33.9], [6.5, RY + 1.4, -31.6], 28], [1.6, [6.1, RY + 1.42, -33.5], [6.5, RY + 1.4, -31.6], 28]], lt, .6, .002); } });
// 32 flashback (sepia): once in a hundred years, no fish came down
S(65.78, 69.78, { noHud: true, vig: .62, grade: { sat: .16, tint: [1.12, 1.0, .8], exp: 1.02, bloom: .35, gamma: 1.05 }, build(G) { world(G, 'day', { keyTgt: [0, 0, -24], shadow: 14, hemiK: .9 }); const k = P(G, 'old', 0, 0, -24.5, PI); k.head.rotation.x = -.55;
  const ws = [['teenA', 1.9, -23], ['teenC', -1.7, -25.5], ['boy', 2.3, -28], ['girl', -2.1, -21.5]].map(([n, x, z], i) => ({ p: P(G, n, x, 0, z, x > 0 ? -PI / 2 + .6 : PI / 2 - .6), f: fish(G, ['koi', 'betta', 'gold', 'angel'][i], { s: .8, seed: i + 90 }) })); const g = giantP(G, { lit: 0 }); g.g.position.set(1, -30, -62); g.eyes.forEach(e => e.g.visible = false); return { k, ws, g }; }, update(t, lt, s) { stand(s.k, t); s.k.head.rotation.x = -.55 + ease((lt - 2.3) / .8) * .5; s.ws.forEach(({ p, f }, i) => { stand(p, t); tag(f, t, p, [p.root.position.x > 0 ? -.5 : .5, .35, 0]); });
  s.g.g.position.y = lerp(-14, -6.5, ease((lt - 1.7) / 2.2)); s.g.tick(t, -.5, 1);
  ck([[0, [.9, 1.7, -15.5], [0, 1.5, -30], 36], [4.0, [.35, 1.35, -20.3], [0, 1.5, -32], 36]], lt, .12); },
  over(X, t, lt) { const r = rng(Math.floor(t * 12)); X.save(); X.globalAlpha = .25; X.strokeStyle = '#fff6dc'; X.lineWidth = 2; for (let i = 0; i < 3; i++) { const x = r() * 1080; X.beginPath(); X.moveTo(x, 0); X.lineTo(x + (r() - .5) * 20, 1920); X.stroke(); } X.globalAlpha = .06 + r() * .05; X.fillStyle = '#fff2d0'; X.fillRect(0, 0, 1080, 1920); X.restore(); } });
// 33 (beat of black) 02:41 — top-down on the roof
S(69.78, 71.3, { black: [[69.78, 70.2]], grade: { sat: 1.1, exp: 1.05, bloom: .5 }, build(G) { const { w } = world(G, 'dead', { keyTgt: [6, RY, -35], shadow: 6 }); w.setLan(0); w.setWin(.2); const you = youRoof(G); const gl = glassOfWater(G, 5.35, RY + .3, -35.9, 1.6); warm(G, 5.6, RY + 1.6, -35.4, 5, 5, '#bfd0ff'); return { you, gl }; }, update(t, lt, s) { sit(s.you, t); s.you.head.rotation.x = .3; s.gl.ripple(t, 0);
  ck([[0, [5.9, RY + 6.2, -35.2], [5.8, RY, -35.5], 36], [1.52, [5.75, RY + 4.6, -35.3], [5.7, RY, -35.6], 36]], lt, 0, .002); } });
// 34 the water in your glass starts to tremble
S(71.3, 73.92, { grade: { sat: 1.12, exp: 1.12, bloom: .6 }, build(G) { const { w } = world(G, 'dead', { keyTgt: [6, RY, -35], shadow: 4 }); w.setLan(0); w.setWin(.2); const you = youRoof(G); const gl = glassOfWater(G, 5.35, RY + .3, -35.9, 1.6); warm(G, 5.0, RY + 1.0, -35.3, 5, 4, '#cfdcff'); return { you, gl }; }, update(t, lt, s) { sit(s.you, t); const k = clamp((lt - .5) / 1.6, 0, 1); s.gl.ripple(t, .25 + k * .75);
  ck([[0, [5.88, RY + .52, -35.36], [5.36, RY + .39, -35.9], 26], [2.62, [5.8, RY + .5, -35.44], [5.36, RY + .39, -35.9], 26]], lt, 1.3, .0015 + k * .004); } });
// 35 the lotus basin in front of the house ripples in rings
S(73.92, 76.62, { grade: GN, build(G) { const { w } = world(G, 'dead', { keyTgt: [3.5, 0, -35], shadow: 6 }); w.setLan(0); w.setWin(.2); warm(G, 3.2, 2.2, -34.4, 9, 6, '#cfdcff'); return { w }; }, update(t, lt, s) { s.w.basin.ripple(t, 1); s.w.basin.g.position.y = .16 + Math.sin(t * 50) * .003;
  ck([[0, [2.75, 2.05, -34.2], [3.95, .62, -35.45], 32], [2.7, [3.0, 1.65, -34.45], [3.95, .62, -35.45], 32]], lt, .5, .006); } });
// 36 and the whole soi goes dead silent
S(76.62, 79.38, { grade: { sat: 1.05, exp: 1.02, bloom: .45 }, build(G) { const { w } = world(G, 'dead', { keyTgt: [0, 0, -4], shadow: 16, moon: true }); return { w }; }, update(t, lt, s) { const fl = lt < 1.1 ? (Math.sin(t * 37) + Math.sin(t * 23) > -.3) : false; s.w.setLan(fl); s.w.setWin(lerp(.5, .08, ease(lt / 1.6))); s.w.basin.ripple(t, 0);
  ck([[0, [0, 1.6, 11.5], [0, 2.6, -30], 34], [2.76, [0, 1.8, 14.6], [0, 2.6, -30], 34]], lt, 0, .001); } });
// 37 because the one that chose you was never in the sky — crane from the sky down to the water
S(79.38, 82.08, { grade: GN, build(G) { const { w } = world(G, 'dead', { keyTgt: [6, RY, -35], shadow: 7, moon: [-60, 200, -520], moonR: 30 }); w.setLan(0); w.setWin(.1); const you = youRoof(G, PI, true); you.root.position.set(6.1, RY, -36.05); const we = waterEye(G, 0, -.48, -56, 7); return { you, we }; }, update(t, lt, s) { stand(s.you, t); const u = ease((lt - .9) / 1.2); s.you.head.rotation.x = lerp(-.6, .55, u); s.you.body.rotation.x = u * .25; s.we.set(ease((lt - 1.3) / 1.3), t, 1.0, .0);
  ck([[0, [7.4, RY + 2.0, -33.4], [5.2, RY + 9, -46], 38], [1.0, [7.2, RY + 2.3, -33.8], [4.6, RY + 4, -48], 38], [2.7, [6.9, RY + 3.4, -34.4], [2.5, -1, -54], 38]], lt, 0); } });
// 38 it was under the city (2D cross-section)
S(82.08, 83.58, { flat2d: true, noHud: true, vig: .12, build(G) { return {}; }, update() { }, ui(X, t, lt) { cross(X, lt); } });
// 39 and its eye is bigger than your whole house
S(83.58, 86.02, { grade: { sat: 1.2, exp: 1.1, bloom: .5, thr: 1.0 }, build(G) { const { w } = world(G, 'dead', { keyTgt: [6, RY, -35], shadow: 12 }); w.setLan(0); w.setWin(.1); const you = youRoof(G, PI, true); you.root.position.set(6.1, RY, -36.05); const we = waterEye(G, 1.0, -.48, -56, 8.6); const l = warm(G, 1.5, 4, -46, 0, 40, '#5fe0d0'); return { you, we, l }; }, update(t, lt, s) { stand(s.you, t); s.you.body.rotation.x = .25; s.you.head.rotation.x = .5; const k = eOut(lt / .7); s.we.set(k, t, .3); s.we.m.scale.y *= lerp(.08, 1, eOut((lt - .1) / .5)); s.l.intensity = k * 22;
  ck([[0, [11.0, RY + 16, -19], [3.0, 1, -52], 40], [2.44, [9.8, RY + 20, -21.5], [2.8, 1, -53], 40]], lt, 0, .012); } });
// 40 it rises slowly out of the canal
function aimEye(g, idx, eyeW, yaw, sc = 1.5) { g.g.scale.setScalar(sc); g.aim = { idx, pos: eyeW }; }
S(86.02, 88.02, { grade: { sat: 1.15, exp: 1.12, bloom: .6, thr: 1.0 }, build(G) { const { w } = world(G, 'dead', { keyTgt: [0, 0, -30], shadow: 30, moon: [150, 260, -520], hemiK: 1.25 }); w.setLan(0); w.setWin(.1); const g = giantP(G, { lit: .3 }); g.g.scale.setScalar(1.5); g.aim = { idx: 0, pos: [.6, 0, -68] }; const l = warm(G, 0, 6, -36, 30, 45, '#5fe0d0'); return { g, l }; }, update(t, lt, s) { const u = ease(lt / 2.3); s.g.aim.pos[1] = lerp(-15, 8.6, u); s.g.tick(t, -.5, 1); s.g.eyes.forEach(e => { e.look(0, -.5); e.pupil(.8); });
  ck([[0, [0, 1.2, -9.5], [1, 5.5, -50], 42], [2.0, [0, 1.45, -13.5], [1, 12.5, -50], 42]], lt, 0, .03); } });
// 41 it looks at you for a long time
S(88.02, 89.33, { grade: { sat: 1.15, exp: 1.12, bloom: .55 }, build(G) { const { w } = world(G, 'dead', { keyTgt: [6, RY, -35], shadow: 7, hemiK: 1.2 }); w.setLan(0); w.setWin(.1); const you = youRoof(G, PI, true); you.root.position.set(6.1, RY, -36.05); you.setFace('shock'); const g = giantP(G, { lit: .32 }); aimEye(g, 0, [3.2, RY + 3.2, -74], 1.05); warm(G, 5.5, RY + 2.5, -38.5, 22, 9, '#6fe6d6'); return { you, g }; }, update(t, lt, s) { stand(s.you, t); s.you.head.rotation.x = -.2; s.g.tick(t, -.5, 1); s.g.eyes[0].look(.15, -.1 + Math.sin(t * .8) * .05); s.g.eyes[0].pupil(.75 + ease(lt / 1.2) * .15);
  ck([[0, [7.25, RY + 1.72, -34.3], [4.6, RY + 2.5, -50], 36], [1.31, [7.05, RY + 1.7, -34.65], [4.6, RY + 2.6, -50], 36]], lt, .08, .006); } });
// 42a the whole soi trembles
S(89.33, 90.85, { grade: GN, build(G) { const { w } = world(G, 'dead', { keyTgt: [3, 0, -24], shadow: 10, hemiK: 1.25 }); w.setLan(1); w.setWin(.5); const B = new THREE.Group(); G.add(B); const items = []; for (const [x, z, c] of [[2.3, -22.6, '#e8544a'], [2.9, -23.9, '#3f8fd0'], [1.6, -24.6, '#f2c14e']]) { const g = new THREE.Group(); g.position.set(x, 0, z); const b = new Batch(); stool(b, c, 0, 0, 0); b.mesh(g); B.add(g); items.push(g); }
  const pg = new THREE.Group(); const pb = new Batch(); pot(pb, 0, 0, 1.3, 0, 0); pb.mesh(pg); pg.position.set(3.4, .16, -22.9); B.add(pg); items.push(pg); const ds = motes(G, 90, [-3, 2, -30, 4.5, 9, -18], '#fff3d6', .07, 3, { rise: -.9, amp: .2, a: .8 }); warm(G, 1.5, 2.5, -22, 8, 9); return { items, w }; }, update(t, lt, s) { s.items.forEach((g, i) => { g.rotation.z = Math.sin(t * 43 + i * 2) * .07; g.rotation.x = Math.cos(t * 37 + i) * .06; g.position.y = (i === 3 ? .16 : 0) + Math.abs(Math.sin(t * 31 + i)) * .05; }); s.w.basin.ripple(t, 1); s.w.setLan(Math.sin(t * 41) > -.5);
  ck([[0, [.6, .85, -19.6], [2.8, 1.3, -25.5], 38], [1.52, [.4, .9, -19.0], [2.8, 1.5, -25.5], 38]], lt, .1, .05); } });
// 42b your face
S(90.85, 92.3, { grade: { sat: 1.15, exp: 1.15, bloom: .55 }, build(G) { const { w } = world(G, 'dead', { keyTgt: [6, RY, -35], shadow: 5, hemiK: 1.2 }); w.setLan(0); w.setWin(.3); const you = youRoof(G, PI, true); you.root.position.set(6.1, RY, -36.05); you.setFace('shock'); const l = warm(G, 5.2, RY + 2.4, -38.2, 7, 8, '#6fe6d6'); warm(G, 7.3, RY + 2.0, -37.3, 5, 6, '#ffe2c0'); return { you, l }; }, update(t, lt, s) { stand(s.you, t); s.you.head.rotation.set(-.22, Math.sin(t * 40) * .012, 0); s.you.hair.rotation.z = Math.sin(t * 34) * .03; s.you.root.position.x = 6.1 + Math.sin(t * 47) * .006; s.l.intensity = 7 + Math.sin(t * 6) * 1.5;
  ck([[0, [6.5, RY + 1.42, -37.75], [6.1, RY + 1.33, -36.05], 30], [1.45, [6.42, RY + 1.4, -37.5], [6.1, RY + 1.33, -36.05], 30]], lt, .5, .012); } });
// 43 "that bread... could you share it?" — the eye fills the screen, then your hand lifts the bread
S(92.3, 95.5, { vig: .3, grade: { sat: 1.15, exp: 1.0, bloom: .3, thr: 1.3 }, build(G) { sky(G, 'dead', {}); const skin = new THREE.Mesh(new THREE.PlaneGeometry(90, 120), new THREE.MeshBasicMaterial({ map: canvasTex(512, 512, (c, W) => { c.fillStyle = '#4a8492'; c.fillRect(0, 0, W, W); const r = rng(3); for (let y = 0; y < 14; y++) for (let x = 0; x < 12; x++) { c.strokeStyle = 'rgba(30,70,84,.55)'; c.lineWidth = 5; c.beginPath(); c.arc(x * 46 + (y % 2) * 23, y * 40, 26, .15 * Math.PI, .85 * Math.PI); c.stroke(); } for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(${r() < .5 ? '95,160,90' : '40,80,95'},.35)`; c.beginPath(); c.arc(r() * W, r() * W, 8 + r() * 26, 0, 6.3); c.fill(); } }), toneMapped: false })); skin.position.z = -.5; G.add(skin);
  const e = bigEye(G, 5.2, { fog: false }); const me = new THREE.Group(); e.pup.add(me); const mm = new THREE.MeshBasicMaterial({ color: '#f2674a', transparent: true, opacity: .85 }); const hh = new THREE.Mesh(new THREE.CircleGeometry(.17, 16), new THREE.MeshBasicMaterial({ color: '#f3c9a5', transparent: true, opacity: .85 })); hh.position.set(0, .2, .02); const bb = new THREE.Mesh(new THREE.PlaneGeometry(.3, .42), mm); bb.position.set(0, -.2, .02); me.add(hh, bb); me.position.set(.1, -.3, .03);
  const hand = new THREE.Group(); G.add(hand); const arm = new THREE.Mesh(new THREE.CapsuleGeometry(.05, .5, 3, 10), new THREE.MeshBasicMaterial({ color: '#eebf98' })); arm.position.y = -.33; hand.add(arm); const fist = new THREE.Mesh(new THREE.SphereGeometry(.075, 12, 10), new THREE.MeshBasicMaterial({ color: '#f3c9a5' })); hand.add(fist); const sl = new THREE.Mesh(new THREE.CapsuleGeometry(.062, .3, 3, 10), new THREE.MeshBasicMaterial({ color: '#f2674a' })); sl.position.y = -.62; hand.add(sl);
  const br = new THREE.Group(); hand.add(br); const bm = new THREE.Mesh(new THREE.CapsuleGeometry(.085, .15, 4, 12), new THREE.MeshBasicMaterial({ color: '#e3a85c' })); bm.rotation.z = PI / 2; bm.scale.z = .85; br.add(bm); for (let i = -1; i <= 1; i++) { const sc = new THREE.Mesh(new THREE.BoxGeometry(.018, .03, .13), new THREE.MeshBasicMaterial({ color: '#f8dc9f' })); sc.position.set(i * .06, .07, 0); sc.rotation.y = .5; br.add(sc); } const sh = new THREE.Mesh(new THREE.CapsuleGeometry(.07, .15, 4, 12), new THREE.MeshBasicMaterial({ color: '#c98a44' })); sh.rotation.z = PI / 2; sh.position.y = -.03; sh.scale.z = .8; br.add(sh); br.position.y = .12;
  return { e, hand, skin }; }, update(t, lt, s) { const q = ease((lt - 1.65) / .5); const d = lerp(lerp(25, 22.5, lt / 1.7), 30, q); const sh = .012 * (1 - q) + .004;
  s.e.look(lerp(.1, 0, q) + Math.sin(t * 1.1) * .03, lerp(-.15, -.7, ease((lt - .5) / .7)) + q * .15); s.e.pupil(lerp(.8, 1.55, ease((lt - .55) / .7)) + q * .12 + Math.sin(t * 9) * .012);
  lookCam([Math.sin(t * 31) * sh * 4, .6 + q * -1.6 + Math.sin(t * 27) * sh * 4, d], [0, .3 - q * 4.3, 0], 34); focusOn(d, 0);
  s.hand.visible = q > 0; const up = eOut((lt - 1.7) / .55); s.hand.position.set(.16, -2.95 + up * 1.08 + Math.sin(t * 5) * .012, d - 2.6); s.hand.rotation.z = -.12 + (1 - up) * -.2; },
  over(X, t, lt) { } });
// 44 dawn: you share the bread; what will you name it?
S(95.5, 100.5, { noHud: true, grade: { sat: 1.12, exp: 1.02, bloom: .45 }, build(G) { const { w } = world(G, 'dawn', { lit: 0, keyTgt: [6, RY, -35], shadow: 9, cl: [[-40, 70, -190, 8], [50, 90, -230, 10], [0, 50, -150, 5], [90, 60, -170, 6]], clCol: '#ffd9c8' }); const you = P(G, 'you', 6.1, RY + .85, -36.42, PI); sit(you, 0, 0); you.setFace('happy'); const b = bread(you.armR.low, 1.1); b.position.set(0, -.3, .04);
  const g = giantP(G, { lit: .1 }); aimEye(g, 0, [-1.5, 17.5, -58], .42, 1.25); const { a, f } = auntRoof(G); a.setFace('happy'); const sc = school(G, 220, { seed: 8, s: 1.4, lit: .3 });
  const qb = label(G, 3.2, 3.2, (c, W) => { c.fillStyle = '#fffdf6'; c.beginPath(); c.arc(W / 2, W * .45, W * .4, 0, 6.3); c.fill(); c.beginPath(); c.moveTo(W * .3, W * .76); c.lineTo(W * .2, W * .98); c.lineTo(W * .5, W * .82); c.fill(); c.fillStyle = '#1f5fa8'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${W * .5}px Kanit`; c.fillText('?', W / 2, W * .47); }, 0, 0, 0, 0, { px: 256, emis: true, alpha: true }); return { you, g, a, f, sc, qb, b }; }, update(t, lt, s) { sit(s.you, t, 0); s.you.body.position.y = .12; s.you.legL.up.position.y = s.you.legR.up.position.y = .12; s.you.legL.low.rotation.x = 1.3 + Math.sin(t * 2.2) * .25; s.you.legR.low.rotation.x = 1.3 - Math.sin(t * 2.2) * .25; s.you.armR.up.rotation.set(-2.0 + Math.sin(t * 2) * .1, 0, -.75); s.you.armR.low.rotation.x = -.25; s.you.head.rotation.set(-.35, -.55, 0);
  s.g.tick(t, -.5, .7); s.g.g.position.y += Math.sin(t * .8) * .004; s.g.eyes[0].look(.5, .1); s.g.eyes[0].pupil(1.35 + Math.sin(t * 3) * .04); stand(s.a, t); s.a.armR.up.rotation.set(-2.6 + Math.sin(t * 6) * .25, 0, .4); hover(s.f, t, 7.7, RY + 1.6, -31.2, .5, .8, 1, .08);
  s.sc.set((d, i) => [-60 + ((d.a * 120 + (lt + 3) * (2 + d.d * 2)) % 120), 30 + d.b * 40, -90 - d.c * 90, PI / 2, 0, 0]);
  const k = eOut((lt - 1.2) / .35); s.qb.position.set(-7.5, 24.5 + Math.sin(t * 2) * .3, -52); s.qb.scale.setScalar(.001); s.qb.lookAt(camera.position);
  ck([[0, [8.2, RY + 2.3, -33.1], [-.4, RY + 3.75, -51.5], 40], [5, [8.45, RY + 2.4, -32.6], [-.3, RY + 3.6, -51.5], 40]], lt, 0); },
  over(X, t, lt) { const k = eOut((lt - 1.2) / .35); if (k <= 0) return; const cx = 250, cy = 400 + Math.sin(t * 2) * 8, R = 150 * k; X.save(); X.fillStyle = '#fffdf6'; X.strokeStyle = '#10131c'; X.lineWidth = 9; X.beginPath(); X.moveTo(cx + R * .55, cy + R * .72); X.lineTo(cx + R * 1.25, cy + R * 1.35); X.lineTo(cx + R * .9, cy + R * .3); X.closePath(); X.stroke(); X.fill(); X.beginPath(); X.arc(cx, cy, R, 0, 6.3); X.stroke(); X.fill(); X.beginPath(); X.moveTo(cx + R * .55, cy + R * .72); X.lineTo(cx + R * 1.25, cy + R * 1.35); X.lineTo(cx + R * .9, cy + R * .3); X.closePath(); X.fill(); X.fillStyle = '#1f5fa8'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.font = `800 ${R * 1.35}px Kanit`; X.fillText('?', cx, cy + R * .06); X.restore(); } });
// 45 end card
S(100.5, 104, { flat2d: true, noHud: true, noCap: true, vig: 0, fadeIn: .25, build() { return {}; }, update() { }, ui(X, t, lt) { endCard(X, lt); } });

// ---------- 2D: cross-section of the city with the giant underneath ----------
function cross(X, lt) {
  const W = 1080, H = 1920; const sc = lerp(1.0, 1.12, lt / 1.5), oy = -ease(lt / 1.1) * 330; X.save(); X.fillStyle = '#efe6d0'; X.fillRect(0, 0, W, H); X.translate(W / 2, H / 2); X.scale(sc, sc); X.translate(-W / 2, -H / 2 + oy);
  const sky = X.createLinearGradient(0, 0, 0, 760); sky.addColorStop(0, '#1a2458'); sky.addColorStop(1, '#3a4a8c'); X.fillStyle = sky; X.fillRect(-100, -200, W + 200, 960);
  const r = rng(12); X.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { X.globalAlpha = .3 + r() * .6; X.fillRect(r() * W, r() * 520, 3, 3); } X.globalAlpha = 1; X.fillStyle = '#f4f0dc'; X.beginPath(); X.arc(850, 260, 60, 0, 6.3); X.fill();
  // skyline + houses
  for (let i = 0; i < 16; i++) { const x = -40 + i * 74, h = 90 + r() * 240; X.fillStyle = ['#2f3d7a', '#34458a', '#2a3670'][i % 3]; X.fillRect(x, 760 - h, 62, h); X.fillStyle = '#ffd98a'; for (let a = 0; a < 3; a++) for (let b = 0; b < Math.floor(h / 34); b++) if (r() < .45) X.fillRect(x + 9 + a * 17, 760 - h + 12 + b * 34, 9, 13); }
  const cols = ['#f6e3c5', '#cfe8dc', '#f9cfc0', '#cfdff2', '#f3d7e6', '#fff1b8']; for (let i = 0; i < 9; i++) { const x = 70 + i * 86, h = 96 + (i % 3) * 30; if (i === 4) continue; X.fillStyle = cols[i % 6]; X.fillRect(x, 760 - h, 78, h); X.fillStyle = i === 5 ? '#d9694a' : '#fbf6ec'; X.fillRect(x - 3, 760 - h - 8, 84, 10); X.fillStyle = '#ffd98a'; X.fillRect(x + 12, 760 - h + 16, 18, 22); X.fillRect(x + 46, 760 - h + 16, 18, 22); }
  // canal gap + water
  X.fillStyle = '#2f7f9a'; X.fillRect(414, 742, 86, 60);
  // ground layers
  const lay = [['#8a6a4a', 760, 70], ['#75583c', 830, 120], ['#5d4631', 950, 190], ['#3f3a4a', 1140, 240], ['#1f2f55', 1380, 900]]; for (const [c, y, h] of lay) { X.fillStyle = c; X.beginPath(); X.moveTo(-100, y); for (let x = -100; x <= W + 100; x += 60) X.lineTo(x, y + Math.sin(x * .013 + y) * 9); X.lineTo(W + 100, y + h + 20); X.lineTo(-100, y + h + 20); X.fill(); }
  X.fillStyle = '#2f7f9a'; X.fillRect(414, 742, 86, 44); X.fillStyle = '#8a6a4a'; X.fillRect(404, 742, 10, 60); X.fillRect(500, 742, 10, 60);
  for (const [x, y, w] of [[120, 880, 300], [600, 990, 360], [200, 1100, 260]]) { X.fillStyle = '#9aa7b0'; X.fillRect(x, y, w, 16); X.fillStyle = '#7f8c96'; X.fillRect(x + w - 16, y - 40, 16, 56); }
  for (let i = 0; i < 26; i++) { X.fillStyle = 'rgba(255,255,255,.12)'; X.beginPath(); X.arc(r() * W, 800 + r() * 500, 4 + r() * 9, 0, 6.3); X.fill(); }
  // deep water cavern + giant
  const cav = X.createRadialGradient(540, 1560, 60, 540, 1560, 620); cav.addColorStop(0, '#2f6f9a'); cav.addColorStop(1, '#16264f'); X.fillStyle = cav; X.beginPath(); X.ellipse(540, 1570, 600, 260, 0, 0, 6.3); X.fill();
  const k = eOut((lt - .25) / .5); X.save(); X.translate(540, 1570); X.globalAlpha = k;
  X.fillStyle = '#0d1a3a'; X.beginPath(); X.ellipse(-20, 0, 400, 150, 0, 0, 6.3); X.fill(); X.beginPath(); X.moveTo(-380, 0); X.quadraticCurveTo(-520, -150, -560, -120); X.quadraticCurveTo(-500, 0, -560, 120); X.quadraticCurveTo(-520, 150, -380, 0); X.fill(); X.beginPath(); X.moveTo(-120, -140); X.quadraticCurveTo(-40, -230, 80, -138); X.fill();
  X.strokeStyle = '#0d1a3a'; X.lineWidth = 9; X.lineCap = 'round'; for (const s of [-1, 1]) { X.beginPath(); X.moveTo(350, 40); X.quadraticCurveTo(440, 60 + s * 40, 470, 130 + s * 30); X.stroke(); }
  const ek = eOut((lt - .55) / .35); X.save(); X.translate(250, -30); X.scale(1, .1 + .9 * ek); X.shadowColor = '#5fe0d0'; X.shadowBlur = 50; X.fillStyle = '#f6f1dc'; X.beginPath(); X.arc(0, 0, 54, 0, 6.3); X.fill(); X.shadowBlur = 0; X.fillStyle = '#3fd0b0'; X.beginPath(); X.arc(0, 0, 40, 0, 6.3); X.fill(); X.fillStyle = '#07090f'; X.beginPath(); X.arc(4, -4, 20, 0, 6.3); X.fill(); X.fillStyle = '#fff'; X.beginPath(); X.arc(-10, -14, 7, 0, 6.3); X.fill(); X.restore(); X.restore();
  // pin: your house + sonar rings
  X.fillStyle = '#fbe6c2'; X.fillRect(414 - 86 + 86 * 0 + 0, 0, 0, 0); const hx = 70 + 4 * 86; X.fillStyle = '#fbe6c2'; X.fillRect(hx + 86, 660, 0, 0);
  for (let i = 0; i < 3; i++) { const u = ((lt * 1.1 + i / 3) % 1); X.strokeStyle = `rgba(189,235,63,${(1 - u) * .9})`; X.lineWidth = 6; X.beginPath(); X.arc(543, 700, 20 + u * 150, 0, 6.3); X.stroke(); }
  X.fillStyle = '#f2674a'; X.beginPath(); X.arc(543, 640, 22, 0, 6.3); X.fill(); X.beginPath(); X.moveTo(527, 654); X.lineTo(543, 690); X.lineTo(559, 654); X.fill(); X.fillStyle = '#fff'; X.beginPath(); X.arc(543, 640, 9, 0, 6.3); X.fill();
  // dashed depth line
  X.setLineDash([14, 12]); X.strokeStyle = 'rgba(255,255,255,.75)'; X.lineWidth = 5; X.beginPath(); X.moveTo(543, 800); X.lineTo(543, 800 + ease(lt / .9) * 560); X.stroke(); X.setLineDash([]);
  X.restore();
  const chip = (txt, x, y, a, bg = '#0c0c12', fg = '#fff') => { if (a <= 0) return; X.save(); X.globalAlpha = a; X.font = '600 34px Kanit'; const w = X.measureText(txt).width + 44; X.fillStyle = bg; X.beginPath(); X.roundRect(x - w / 2, y - 30, w, 60, 30); X.fill(); X.fillStyle = fg; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(txt, x, y + 2); X.restore(); };
  chip('บ้านคุณ', 690, 590, ease(lt / .2) * (1 - ease((lt - .45) / .3)), '#f2674a'); chip('ใต้เมือง', 300, 1560, ease((lt - .7) / .25), '#BDEB3F', '#0c0c12');
}
function endCard(X, lt) {
  const W = 1080, H = 1920; X.fillStyle = '#07080f'; X.fillRect(0, 0, W, H); const g = X.createRadialGradient(W / 2, 760, 20, W / 2, 760, 560); g.addColorStop(0, 'rgba(63,208,176,.16)'); g.addColorStop(1, 'rgba(63,208,176,0)'); X.fillStyle = g; X.fillRect(0, 0, W, H);
  const k = eOut(lt / .5); X.save(); X.translate(W / 2, 760); X.scale(k, k); X.fillStyle = '#1f3f4a'; X.beginPath(); X.arc(0, 0, 86, 0, 6.3); X.fill(); X.strokeStyle = '#e9c66a'; X.lineWidth = 6; X.beginPath(); X.arc(0, 0, 76, 0, 6.3); X.stroke(); X.fillStyle = '#f6f1dc'; X.beginPath(); X.arc(0, 0, 72, 0, 6.3); X.fill(); X.fillStyle = '#3fd0b0'; X.beginPath(); X.arc(0, 4, 54, 0, 6.3); X.fill(); X.strokeStyle = '#f2c84a'; X.lineWidth = 5; X.beginPath(); X.arc(0, 4, 30, 0, 6.3); X.stroke(); X.fillStyle = '#07090f'; X.beginPath(); X.arc(0, 4, 27 + Math.sin(lt * 3) * 2, 0, 6.3); X.fill(); X.fillStyle = '#fff'; X.beginPath(); X.arc(-14, -12, 9, 0, 6.3); X.fill(); X.restore();
  X.textAlign = 'center'; X.textBaseline = 'middle'; X.globalAlpha = ease((lt - .2) / .4); X.fillStyle = '#fff'; X.font = '600 44px Kanit'; X.fillText('ติดตาม', W / 2, 930); X.fillStyle = '#BDEB3F'; X.font = '800 104px Kanit'; X.fillText('โลกที่มีปลาฟ้า', W / 2, 1040);
  X.globalAlpha = ease((lt - .5) / .4); X.fillStyle = '#cfd6e6'; X.font = '500 40px Kanit'; X.fillText('ตอนหน้า: ปลาของคุณชื่ออะไรดี', W / 2, 1150); X.fillStyle = '#8f98ad'; X.font = '500 32px Kanit'; X.fillText('ตั้งชื่อให้มันในคอมเมนต์', W / 2, 1212); const kc = eOut((lt - .9) / .4); X.globalAlpha = kc; const bw = 660, bh = 104, bx = W / 2 - bw / 2, by = 1300 + (1 - kc) * 30; X.fillStyle = '#161b2a'; X.strokeStyle = '#2c3550'; X.lineWidth = 3; X.beginPath(); X.roundRect(bx, by, bw, bh, 52); X.fill(); X.stroke(); X.textAlign = 'left'; X.fillStyle = '#7f89a3'; X.font = '500 36px Kanit'; const typed = 'ปลาของฉันชื่อ…'.slice(0, Math.max(0, Math.floor((lt - 1.2) * 14))); X.fillText(typed || '', bx + 44, by + bh / 2 + 2); if (Math.floor(lt * 2.5) % 2 === 0) { const tw = X.measureText(typed).width; X.fillStyle = '#BDEB3F'; X.fillRect(bx + 48 + tw, by + 30, 4, 44); } X.fillStyle = '#BDEB3F'; X.beginPath(); X.arc(bx + bw - 54, by + bh / 2, 34, 0, 6.3); X.fill(); X.fillStyle = '#07080f'; X.beginPath(); X.moveTo(bx + bw - 66, by + bh / 2 - 15); X.lineTo(bx + bw - 38, by + bh / 2); X.lineTo(bx + bw - 66, by + bh / 2 + 15); X.closePath(); X.fill(); X.textAlign = 'center'; X.globalAlpha = 1;
}
