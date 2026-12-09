// "ต้องใช้อะไรถึงจะยกช้างได้?" — 13 continuous-camera shots on a blue grid stage (What Could Move style)
import { THREE, camera, camKeys, lookCam, setFog, scene, clamp, lerp, ease, eOut, eIO, rng, std, D2R } from './core3.js';
import { V, stage, elephant, pickup, balloon, balloonCloud, balloonLayer, strings, lines, person, bake, crowd, strongman, barbell, drone, droneFleet, crate, chinook, log, field, label, prepHL, hl, BCOL } from './props.js';
import { model, BAL } from './models.js';
import { human, bakeHuman, crowdOf } from './props.js';
// rigged-human poses (world directions in the character's own space, facing +Z)
const PK = 'biz', SK = 'strong';   // ordinary person / strongman models
const POSE = {
  stand: {},
  grab: { spine: [0, .55, .83], head: [0, .5, .86], armL: [.12, -1, .3], foreL: [.04, -1, .3], armR: [-.12, -1, .3], foreR: [-.04, -1, .3], legL: [.14, -.45, .88], shinL: [0, -1, -.35], legR: [-.14, -.45, .88], shinR: [0, -1, -.35] },
  chest: { spine: [0, 1, -.06], head: [0, 1, .1], armL: [.12, -.8, .55], foreL: [-.4, .3, .86], armR: [-.12, -.8, .55], foreR: [.4, .3, .86] },
  deadlift: { spine: [0, .45, .9], head: [0, .45, .9], armL: [.03, -1, .02], foreL: [.02, -1, 0], armR: [-.03, -1, .02], foreR: [-.02, -1, 0], legL: [.16, -.55, .82], shinL: [0, -1, -.45], legR: [-.16, -.55, .82], shinR: [0, -1, -.45] },
  lockout: { spine: [0, 1, -.1], head: [0, 1, .05], armL: [.02, -1, .24], foreL: [.0, -1, .14], armR: [-.02, -1, .24], foreR: [.0, -1, .14] },
  overhead: { armL: [.22, 1, .05], foreL: [.06, 1, 0], armR: [-.22, 1, .05], foreR: [-.06, 1, 0] },
};
const DEF0 = { spine: [0, 1, 0], head: [0, 1, .05], armL: [.12, -1, 0], foreL: [.1, -1, .15], armR: [-.12, -1, 0], foreR: [-.1, -1, .15], legL: [.04, -1, 0], shinL: [0, -1, -.02], legR: [-.04, -1, 0], shinR: [0, -1, -.02] };
const mixPose = (A, B, u) => { const o = {}; for (const k in DEF0) { const a = A[k] || DEF0[k], b = B[k] || DEF0[k]; o[k] = a.map((v, i) => lerp(v, b[i], u)); } return o; };

export const END = 59.7;
const fmt = n => Math.round(n).toLocaleString('en-US');
const kf = (t, keys) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 0; i < keys.length - 1; i++) { const [a, va] = keys[i], [b, vb] = keys[i + 1]; if (t < b) return lerp(va, vb, ease((t - a) / (b - a))); } return keys[keys.length - 1][1]; };
const pop = (t, t0, d = .25) => { const u = clamp((t - t0) / d, 0, 1); return u <= 0 ? 0 : 1 + Math.sin(u * Math.PI) * .25 * (1 - u) - (1 - eOut(u)) * .9; };
const hlk = (t, a, b, f = .25) => clamp((t - a) / f, 0, 1) * clamp((b - t) / f, 0, 1);
// cardboard box
function box25() { const b = model('box').root, g = new THREE.Group(); b.position.y = -.2; g.add(b); return g; }   // origin at box centre
// platform people/strongmen carry
function platform(w, d) { const g = new THREE.Group(); const p = new THREE.Mesh(new THREE.BoxGeometry(w, .22, d), std('#b07a45')); p.castShadow = p.receiveShadow = true; g.add(p); for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(w + .02, .05, .08), std('#8a5b31')); s.position.set(0, .12, -d / 2 + (i + .5) * d / 6); g.add(s); } return g; }
const handsWorld = (p) => { const a = p.hands[0].localToWorld(V(0, -.3, 0)), b = p.hands[1].localToWorld(V(0, -.3, 0)); return a.add(b).multiplyScalar(.5); };

export const SHOTS = [
  // S1 0–3.8 hook: elephant on the stage, low hero orbit, hovers briefly at "ให้ลอยขึ้นจากพื้น"
  { t0: 0, t1: 3.8,
    build(G) { stage(G); const e = elephant(); G.add(e.root); return { e }; },
    update(t, lt, S) {
      S.e.root.position.y = .45 * Math.sin(Math.PI * clamp((t - 1.55) / 1.7, 0, 1)); S.e.root.rotation.z = .03 * Math.sin(Math.PI * clamp((t - 1.55) / 1.7, 0, 1));
      S.e.setTrunk(.18 * Math.sin(Math.PI * clamp((t - 1.55) / 1.7, 0, 1)));
      camKeys([[0, [7.5, .55, 6.5], [.6, 2.1, 0], 52], [3.8, [3.6, .45, 8.6], [.4, 2.3, 0], 50]], lt, .01);
    } },
  // S2 3.8–8.87 weight: green highlight + 4,000 kg counter, two pickups drop in beside it
  { t0: 3.8, t1: 8.87,
    build(G) { stage(G, { shadowSize: 18 }); const e = elephant(); prepHL(e.root); G.add(e.root); const p1 = pickup('hilux'), p2 = pickup('red'); G.add(p1, p2); p1.position.set(-.3, 0, 3.6); p2.position.set(-.3, 0, 6.2); const L = label(G, '0 kg', [0, 5.0, 0], 1.25); const L2 = label(G, '≈ กระบะ 2 คัน', [-.3, 3.4, 5.3], .8, { fill: '#1f6fcf', size: 150 }); return { e, p1, p2, L, L2 }; },
    update(t, lt, S) {
      hl(S.e.root, hlk(t, 3.95, 6.7) * .9);
      S.L.set(fmt(4000 * eOut((t - 4.0) / 1.6)) + ' kg'); S.L.alpha(clamp((t - 3.9) / .2, 0, 1));
      for (const [p, t0] of [[S.p1, 7.0], [S.p2, 7.35]]) { const u = clamp((t - t0) / .45, 0, 1); p.position.y = u >= 1 ? 0 : 9 * (1 - u) * (1 - u); p.visible = t > t0 - .02; p.rotation.z = (1 - u) * .2; }
      S.L2.alpha(clamp((t - 7.6) / .25, 0, 1));
      camKeys([[0, [6.2, 2.2, 7.5], [0, 2.4, 0], 46], [3.0, [7.0, 3.2, 9.5], [0, 2.4, .8], 46], [5.07, [13, 8.5, 22], [-.3, 1.8, 3.4], 46]], lt, .008);
    } },
  // S3 8.87–13.32 one birthday balloon tied to its back, "9 g"
  { t0: 8.87, t1: 13.32,
    build(G) { stage(G); const e = elephant(); G.add(e.root); const b = balloon('#e8202a'); prepHL(b); G.add(b); const s = strings(G, [[0, 0, 0]], [-.7, 2.72, 0], '#ffffff', .9); const L = label(G, '9 g', [.9, 5.9, .2], .55); return { e, b, s, L }; },
    update(t, lt, S) {
      const bp = V(-.7 + Math.sin(t * 1.3) * .05, 4.6 + Math.sin(t * 1.9) * .04, Math.cos(t * 1.1) * .04); S.b.position.set(bp.x, bp.y + BAL.h / 2, bp.z); S.b.rotation.z = Math.sin(t * 1.3) * .08;
      const a = S.s.geometry.attributes.position; a.setXYZ(0, bp.x, bp.y - BAL.h / 2 + .01, bp.z); a.needsUpdate = true;
      hl(S.b, hlk(t, 10.4, 11.6) * .8);
      S.L.alpha(clamp((t - 11.75) / .15, 0, 1)); S.L.sp.position.set(bp.x, bp.y + .42, bp.z); S.L.sp.scale.set(.3 * 1024 / 300 * pop(t, 11.75), .3 * pop(t, 11.75), 1);
      camKeys([[0, [9.5, 5.2, 11], [-.3, 3.0, 0], 44], [1.5, [4.2, 5.2, 5.2], [-.6, 4.0, 0], 40], [4.45, [-1.4, 5.2, 2.2], [-.7, 4.5, 0], 38]], lt, .004);
    } },
  // S4 13.32–17.11 pull-back reveal: the cloud grows to "450,000" and the elephant floats
  { t0: 13.32, t1: 17.11,
    build(G) { stage(G, { shadowSize: 30, keyPos: [20, 40, 14] }); const e = elephant(); G.add(e.root); const N = 14000; const c = balloonCloud(G, N, [0, 15.5, 0], [10, 7.5, 10]); c.count = 1; const pts = c.userData.pts.slice(0, 400).map(p => [p[0], p[1] - .25, p[2]]); const s = strings(G, pts, [0, 3.2, 0], '#ffffff', .55); s.geometry.setDrawRange(0, 2); const L = label(G, '1', [0, 26.5, 0], 3.6); return { e, c, s, N, L }; },
    update(t, lt, S) {
      const g = clamp((t - 14.3) / 2.5, 0, 1), n = Math.max(1, Math.round(Math.pow(g, 2.2) * S.N)); S.c.count = n; S.s.geometry.setDrawRange(0, Math.min(400, n) * 2);
      S.L.set(fmt(Math.max(1, Math.round(Math.pow(g, 2.2) * 450000)))); S.L.alpha(clamp((t - 14.4) / .2, 0, 1));
      const up = 1.4 * ease((t - 16.0) / 1.1); S.e.root.position.y = up; S.c.position.y = up; S.s.position.y = up;
      camKeys([[0, [-1.8, 5.3, 3.6], [0, 4.9, 0], 40], [.6, [-2, 5.6, 5.5], [0, 6, 0], 44], [3.79, [14, 4.5, 40], [0, 11, 0], 50]], lt, .006);
    } },
  // S5 17.11–20.82 laid flat in one layer: real 3D balloons cover 5 football fields (low start, crane up to top-down)
  { t0: 17.11, t1: 20.82, grade: { exp: 1.02 },
    build(G) { stage(G, { shadowSize: 60, keyPos: [40, 80, 30] }); scene.fog = null; const Ls = [];
      for (let i = 0; i < 5; i++) { G.add(field(0, -i * 118)); Ls.push(balloonLayer(G, 1.1, -i * 118 + 1, 62, 102, .27, 3 + i)); }
      const e = elephant(); e.root.position.set(-6, 0, 60); e.root.rotation.y = -.5; G.add(e.root);
      const L = label(G, '× 5 สนาม', [0, 30, -236], 60, { size: 170 }); return { Ls, L }; },
    update(t, lt, S) {
      camKeys([[0, [16, 5.5, 72], [2, .5, 40], 50], [1.3, [8, 45, 105], [0, 0, 10], 50], [3.71, [0, 560, 70], [0, 0, -236], 52]], lt, .02);
      S.Ls.forEach((l, i) => l.update(i === 0 ? ease((t - 17.12) / 1.15) : ease((t - (18.45 + (i - 1) * .32)) / .55), camera.position));
      S.L.alpha(clamp((t - 20.2) / .2, 0, 1));
    } },
  // S6 20.82–25.47 an ordinary person lifts a 25 kg box (elephant far behind)
  { t0: 20.82, t1: 25.47,
    build(G) { stage(G, { shadowSize: 6, keyPos: [6, 12, 8] }); const p = human(PK); G.add(p.root); const b = box25(); G.add(b); const e = elephant(); e.root.position.set(7, 0, -20); e.root.rotation.y = 2.2; G.add(e.root); const L = label(G, '25 kg', [0, 2.35, 0], .38, { depthTest: true }); return { p, b, L }; },
    update(t, lt, S) {
      const g = ease((t - 21.5) / .8), u = ease((t - 22.4) / 1.3);
      S.p.pose(u > 0 ? mixPose(POSE.grab, POSE.chest, u) : mixPose(POSE.stand, POSE.grab, g));
      const h = S.p.hands(); const lifted = t > 22.3; S.b.position.set(0, lifted ? Math.max(.2, h.y - .02) : .2, lifted ? h.z + .16 : .5);
      S.L.alpha(clamp((t - 24.05) / .15, 0, 1)); S.L.sp.position.set(0, S.b.position.y + .55, S.b.position.z);
      camKeys([[0, [2.6, 1.2, 5.4], [0, 1.0, 0], 44], [4.65, [1.6, 1.25, 4.4], [0, 1.05, 0], 42]], lt, .006);
    } },
  // S7 25.47–29.15 pull-back: 160 people carry a platform with the elephant overhead
  { t0: 25.47, t1: 29.15,
    build(G) { stage(G, { shadowSize: 14 }); const h = human(PK); h.pose(POSE.overhead); const parts = bakeHuman(h); const hy = h.hands().y;
      const places = []; const r = rng(4); for (let i = 0; i < 16; i++) for (let j = 0; j < 10; j++) places.push([-3.4 + i * .453 + (r() - .5) * .06, -2.05 + j * .455 + (r() - .5) * .06, (r() - .5) * .4, .97 + r() * .06]);
      const g = new THREE.Group(); G.add(g); crowdOf(g, parts, places);
      const pl = platform(7.8, 4.9); pl.position.y = hy + .1; g.add(pl); const e = elephant(); e.root.position.y = hy + .21; g.add(e.root); const L = label(G, '1 คน', [0, hy + 5.3, 0], 1.3); return { g, L }; },
    update(t, lt, S) {
      const n = Math.round(1 + 159 * ease((t - 25.55) / 1.9)); S.L.set(n + ' คน');
      S.g.position.y = .1 * Math.sin(Math.PI * clamp((t - 27.7) / 1.3, 0, 1)) + .015 * Math.sin(t * 7);
      camKeys([[0, [1.0, 1.35, 4.2], [.2, 1.7, 0], 50], [.3, [1.4, 1.5, 5.2], [.2, 1.9, 0], 50], [2.2, [7.5, 3.2, 13.5], [0, 2.8, 0], 50], [3.68, [8.5, 2.2, 15.5], [0, 3, 0], 50]], lt, .008);
    } },
  // S8 29.15–33.43 world's strongest man: 501 kg deadlift
  { t0: 29.15, t1: 33.43,
    build(G) { stage(G, { shadowSize: 6, keyPos: [6, 12, 8] }); const s = human(SK); G.add(s.root); const b = barbell(); G.add(b); const e = elephant(); e.root.position.set(4, 0, -12); e.root.rotation.y = 2.4; G.add(e.root); const L = label(G, '501 kg', [0, 2.5, 0], .48, { depthTest: true }); return { s, b, L }; },
    update(t, lt, S) {
      const g = ease((t - 29.9) / .6), u = ease((t - 31.2) / 1.2);
      S.s.pose(u > 0 ? mixPose(POSE.deadlift, POSE.lockout, u) : mixPose(POSE.stand, POSE.deadlift, g));
      const h = S.s.hands(); S.b.position.set(0, Math.max(0, h.y - .33), h.z + .03); if (window.DBG) { const bb = new THREE.Box3().setFromObject(S.b); console.log('hands', h.toArray().map(v => v.toFixed(2)), 'bar box', bb.min.toArray().map(v => v.toFixed(2)), bb.max.toArray().map(v => v.toFixed(2))); }
      S.L.alpha(clamp((t - 31.85) / .15, 0, 1)); S.L.sp.position.set(0, S.b.position.y + 1.5, .2);
      camKeys([[0, [-1.8, .45, 3.1], [0, 1.0, 0], 46], [4.28, [1.4, .4, 3.2], [0, 1.15, 0], 46]], lt, .008);
    } },
  // S9 33.43–34.98 only 8 of them: elephant overhead, low hero angle
  { t0: 33.43, t1: 34.98,
    build(G) { stage(G, { shadowSize: 10 }); const h = human(SK); h.pose(POSE.overhead); const parts = bakeHuman(h); const hy = h.hands().y; const g = new THREE.Group(); G.add(g);
      crowdOf(g, parts, [[-2.1, 1.4, Math.PI], [-.7, 1.4, Math.PI], [.7, 1.4, Math.PI], [2.1, 1.4, Math.PI], [-2.1, -1.4, 0], [-.7, -1.4, 0], [.7, -1.4, 0], [2.1, -1.4, 0]]);
      const pl = platform(5.6, 3.4); pl.position.y = hy + .1; g.add(pl);
      const e = elephant(); e.root.position.y = hy + .21; g.add(e.root); const L = label(G, '8 คน', [0, hy + 5.4, 0], 1.3); return { g, L }; },
    update(t, lt, S) { S.g.position.y = .05 * Math.sin(t * 5); S.L.sp.scale.set(1.3 * 1024 / 300 * pop(t, 33.55), 1.3 * pop(t, 33.55), 1); camKeys([[0, [2.6, .35, 5.6], [0, 3.2, 0], 56], [1.55, [4.2, .5, 7.6], [0, 3.4, 0], 56]], lt, .01); } },
  // S10 34.98–38.78 one heavy-lift drone carrying 30 kg
  { t0: 34.98, t1: 38.78,
    build(G) { stage(G, { shadowSize: 8, keyPos: [8, 20, 6] }); const d = drone(); prepHL(d); G.add(d); const c = crate(); G.add(c); const r = lines(G, [[[0, 0, 0], [0, -1, 0]]], '#ff4d6d'); const L = label(G, '30 kg', [0, 0, 0], .6, { depthTest: true }); const e = elephant(); e.root.position.set(-3, 0, -8); e.root.rotation.y = .9; G.add(e.root); return { d, c, r, L }; },
    update(t, lt, S) {
      const p = V(Math.sin(t * .9) * .15, 5.2 + Math.sin(t * 1.4) * .12, 0); S.d.position.copy(p); S.d.rotation.z = Math.sin(t * .9) * .04;
      S.c.position.set(p.x * .7, p.y - 2.6, 0); const a = S.r.geometry.attributes.position; a.setXYZ(0, p.x, p.y - .6, 0); a.setXYZ(1, S.c.position.x, S.c.position.y + .28, 0); a.needsUpdate = true;
      hl(S.d, hlk(t, 35.0, 36.7) * .8); S.L.alpha(clamp((t - 36.85) / .15, 0, 1)); S.L.sp.position.set(p.x, p.y + 1.3, 0);
      camKeys([[0, [5.2, 5.6, 7.2], [0, 3.9, 0], 46], [3.8, [-3.2, 5.0, 7.4], [0, 3.7, 0], 46]], lt, .008);
    } },
  // S11 38.78–41.87 134 drones on red lines lift it off
  { t0: 38.78, t1: 41.87,
    build(G) { stage(G, { shadowSize: 22, keyPos: [18, 40, 12] }); const e = elephant(); G.add(e.root); const P = []; const r = rng(9);
      for (let i = 0; P.length < 134; i++) { const a = i * 2.39996, rad = 1.25 * Math.sqrt(i + 1) * 1.6; P.push([Math.cos(a) * rad, 14 + (r() - .5) * 1.2 + rad * .12, Math.sin(a) * rad]); }
      const f = droneFleet(G, P); const ln = lines(G, P.map(p => [[p[0], p[1] - .3, p[2]], [0, 3.3, 0]]), '#ff4d6d', .8); const L = label(G, '1 ลำ', [0, 25, 0], 3.2); return { e, f, P, ln, L }; },
    update(t, lt, S) {
      const n = Math.round(1 + 133 * ease((t - 38.85) / 1.85)); S.f.m.count = n; S.f.rd.count = n * 4; S.ln.geometry.setDrawRange(0, n * 2); S.L.set(n + ' ลำ');
      const up = 3.2 * ease((t - 40.85) / 1.0); S.e.root.position.y = up;
      const a = S.ln.geometry.attributes.position; S.P.forEach((p, i) => { const y = p[1] + up * 1.1 + Math.sin(t * 3 + i) * .05; S.f.set(i, [p[0], y, p[2]]); a.setXYZ(i * 2, p[0], y - .3, p[2]); a.setXYZ(i * 2 + 1, 0, 3.3 + up, 0); }); a.needsUpdate = true; S.f.done();
      S.L.sp.position.y = 25 + up;
      camKeys([[0, [3.5, 1.0, 6.5], [0, 6, 0], 56], [3.09, [20, 3.0, 30], [0, 10, 0], 52]], lt, .008);
    } },
  // S12 41.87–49.53 one Chinook: fly-in, hero orbit, cables down to 3 elephants on a pallet (≈12 t)
  { t0: 41.87, t1: 49.53, grade: { exp: 1.08 },
    build(G) { stage(G, { shadowSize: 40, keyPos: [30, 70, 20], fogNear: 120, fogFar: 600 }); const h = chinook(); prepHL(h.root); G.add(h.root);
      const cargo = new THREE.Group(); G.add(cargo); const pl = platform(6.2, 8.6); cargo.add(pl); const es = [];
      for (const z of [-2.75, 0, 2.75]) { const e = elephant(); e.root.scale.setScalar(.9); e.root.position.set(0, .11, z); prepHL(e.root); cargo.add(e.root); es.push(e); }
      const cab = lines(G, [[[0, 0, 0], [0, 0, 0]], [[0, 0, 0], [0, 0, 0]], [[0, 0, 0], [0, 0, 0]], [[0, 0, 0], [0, 0, 0]]], '#222222', 1);
      const L = label(G, 'เกือบ 12 ตัน', [0, 0, 0], 2.2, { size: 160 }); const L3 = label(G, '× 3', [0, 0, 0], 2.4); return { h, cargo, es, cab, L, L3 }; },
    update(t, lt, S) {
      const x = (t - 47) * 5.5, y = 30 + Math.sin(t * .8) * .3; S.h.root.position.set(x, y, 0); S.h.root.rotation.z = -.04; S.h.spin(t);
      const cy = y - 13; S.cargo.position.set(x - .3, cy, 0); S.cargo.rotation.z = Math.sin(t * .9) * .02;
      const hk = V(x - .3, y + .9, 0), a = S.cab.geometry.attributes.position; [[-3, -4.2], [3, -4.2], [-3, 4.2], [3, 4.2]].forEach(([dx, dz], i) => { a.setXYZ(i * 2, hk.x, hk.y, hk.z); a.setXYZ(i * 2 + 1, x - .3 + dx, cy + .11, dz); }); a.needsUpdate = true;
      hl(S.h.root, hlk(t, 43.5, 45.1) * .75); S.es.forEach(e => hl(e.root, hlk(t, 48.85, 49.6) * .9));
      S.L.alpha(clamp((t - 46.4) / .2, 0, 1) * clamp((48.8 - t) / .2, 0, 1)); S.L.sp.position.set(x - .3, cy + 5.6, 2);
      S.L3.alpha(clamp((t - 48.9) / .12, 0, 1)); S.L3.sp.position.set(x - .3, cy + 5.8, 2);
      if (lt < 3.53) camKeys([[0, [x + 26, y - 6, 14], [x + 4, y + 2, 0], 50], [1.4, [x + 20, y - 2, 36], [x, y + 2, 0], 54], [3.53, [x - 16, y + 6, 40], [x, y + 2, 0], 54]], lt, .01);
      else if (lt < 5.75) camKeys([[3.53, [x - 16, y + 6, 40], [x, y + 2, 0], 54], [4.3, [x - 12, y - 4, 26], [x, y - 7, 0], 54], [5.75, [x - 6, cy + 1.8, 17], [x, cy + 2.2, 0], 52]], lt, .01);
      else camKeys([[5.75, [x - 6, cy + 1.8, 17], [x, cy + 2.2, 0], 52], [7.66, [x - 18, cy - 4, 42], [x, cy + 7, 0], 52]], lt, .01);
    } },
  // S13 49.53–56.47 the twist: the elephant lifts a log with its own trunk (trunk glows green)
  { t0: 49.53, t1: 56.47,
    build(G) { stage(G, { shadowSize: 8 }); const e = elephant({ trunkHL: true, phase: 0 }); G.add(e.root); const lg = log(); lg.rotation.y = Math.PI / 2; G.add(lg); const L = label(G, '300+ kg', [0, 0, 0], .9, { depthTest: true }); e.setTrunk(0); e.root.userData.tick(0); e.root.updateMatrixWorld(true); return { e, lg, L, rest: e.nose[4].getWorldPosition(V(0, 0, 0)) }; },
    update(t, lt, S) {
      const u = ease((t - 53.9) / 1.6); S.e.setTrunk(u); S.e.root.userData.tick(lt); S.e.root.updateMatrixWorld(true); const tp = S.e.nose[3].getWorldPosition(V(0, 0, 0)).lerp(S.e.nose[5].getWorldPosition(V(0, 0, 0)), .5);
      S.e.setHL(hlk(t, 52.45, 56.6) * .9);
      const lifted = V(tp.x + .7, tp.y + .4, 0), ground = V(S.rest.x + .1, .2, 0); S.lg.position.copy(ground.lerp(lifted, clamp((t - 54.05) / 1.2, 0, 1))); S.lg.position.y = Math.max(.2, S.lg.position.y); S.lg.position.y -= .2;
      S.L.alpha(clamp((t - 55.3) / .15, 0, 1)); S.L.sp.position.set(S.lg.position.x + .3, S.lg.position.y + 2.0, 1.2);
      if (lt < 2.9) camKeys([[0, [9.5, 2.8, 3.6], [1.6, 2.2, 0], 44], [2.9, [8.6, 2.0, 6.8], [1.6, 2.0, 0], 46]], lt, .006);
      else camKeys([[2.9, [8.6, 1.4, 7.6], [2.2, 1.6, 0], 48], [6.94, [9.8, 1.0, 5.2], [2.2, 1.6, 0], 48]], lt, .006);
    } },
  // S14 56.47–END which would you pick? crane up over every option at once
  { t0: 56.47, t1: 99,
    build(G) { stage(G, { shadowSize: 40, keyPos: [26, 60, 18] }); const e = elephant({ curl: 1 }); G.add(e.root); const lg = log(); lg.rotation.y = Math.PI / 2; G.add(lg);
      const c = balloonCloud(G, 3000, [-6, 12, -12], [4.5, 3.2, 4.5], 3); const s = strings(G, c.userData.pts.slice(0, 140).map(p => [p[0], p[1] - .2, p[2]]), [-6, 3, -12], '#ffffff', .5); const e1 = elephant(); e1.root.position.set(-6, .6, -12); G.add(e1.root);
      const h = human(PK); h.pose(POSE.overhead); const hy = h.hands().y; const pl = []; for (let i = 0; i < 16; i++) for (let j = 0; j < 10; j++) pl.push([3 + i * .453, -18 + j * .455, 0]); crowdOf(G, bakeHuman(h), pl);
      const p2 = platform(7.8, 4.9); p2.position.set(6.4, hy + .1, -15.95); G.add(p2); const e2 = elephant(); e2.root.position.set(6.4, hy + .21, -15.95); G.add(e2.root);
      const P = []; for (let i = 0; i < 134; i++) { const a = i * 2.39996, r = 1.2 * Math.sqrt(i + 1); P.push([-3 + Math.cos(a) * r, 14 + r * .1, -32 + Math.sin(a) * r]); } droneFleet(G, P); const e3 = elephant(); e3.root.position.set(-3, 3, -32); G.add(e3.root); lines(G, P.map(p => [[p[0], p[1] - .3, p[2]], [-3, 6.3, -32]]), '#ff4d6d', .7);
      const ch = chinook(); ch.root.position.set(5, 26, -48); G.add(ch.root);
      const L = label(G, '?', [1.5, 7.5, -5], 5, { size: 260 }); return { h: ch, L, e, lg }; },
    update(t, lt, S) { S.h.spin(t); S.e.root.userData.tick(lt); S.e.root.updateMatrixWorld(true); const tp = S.e.nose[3].getWorldPosition(V(0, 0, 0)).lerp(S.e.nose[5].getWorldPosition(V(0, 0, 0)), .5); S.lg.position.set(tp.x + .7, tp.y + .4 - .2, 0);
      S.L.sp.scale.set(5 * 1024 / 300 * pop(t, 57.4, .3), 5 * pop(t, 57.4, .3), 1); camKeys([[0, [8.5, 2.5, 7.5], [1.5, 2.5, 0], 50], [3.3, [8, 17, 25], [0, 8, -22], 56]], lt, .01); } },
];
// whip pans between shots (dir: 1 = pan right), one 3D card flip from balloons to people
export const TRANS = [
  { t: 3.8, kind: 'whip', dir: 1 }, { t: 8.87, kind: 'whip', dir: -1 }, { t: 17.11, kind: 'whip', dir: 1 }, { t: 20.82, kind: 'flip' },
  { t: 25.47, kind: 'whip', dir: -1 }, { t: 29.15, kind: 'whip', dir: 1 }, { t: 33.43, kind: 'whip', dir: -1 }, { t: 34.98, kind: 'whip', dir: 1 },
  { t: 38.78, kind: 'whip', dir: -1 }, { t: 41.87, kind: 'whip', dir: 1 }, { t: 49.53, kind: 'whip', dir: -1 }, { t: 56.47, kind: 'whip', dir: 1 },
];
function title(lines, y0) {
  X.save(); X.textAlign = 'center'; X.lineJoin = 'round';
  lines.forEach(([s, size, fill], i) => { const y = y0 + i * size * 1.12; X.font = `700 ${size}px Kanit`; X.shadowColor = 'rgba(20,40,80,.35)'; X.shadowBlur = 10; X.shadowOffsetY = 6; X.lineWidth = size * .16; X.strokeStyle = '#ffffff'; X.strokeText(s, W / 2, y); X.shadowColor = 'transparent'; X.fillStyle = fill; X.fillText(s, W / 2, y); });
  X.restore();
}
export const COVERS = [
  { t: 16.7, cam(S) { S.L.alpha(0); }, draw() { title([['ต้องใช้อะไร', 120, '#1f4fa8'], ['ถึงจะยกช้างได้?', 140, '#ff5f2e']], 1640); } },
];
