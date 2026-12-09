// KIT: vertex-colour batch builder, people, sky fish, small props (all procedural, pastel low-poly toon look)
import { THREE, RoundedBoxGeometry, mergeGeometries, canvasTex, rng, clamp, lerp, ease, emis, softTex, fx, colorize, noise2 } from './core3.js';
export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const _e = new THREE.Euler(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3();
export const C = (c, k = 1) => new THREE.Color(c).multiplyScalar(k);
export const mixc = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t);

// ---------- Batch: many coloured primitives -> one mesh ----------
export class Batch {
  constructor() { this.g = []; this.M = new THREE.Matrix4(); this.stack = []; }
  at(x = 0, y = 0, z = 0, ry = 0, s = 1) { this.M.compose(V3(x, y, z), _q.setFromEuler(_e.set(0, ry, 0)), V3(s, s, s)); return this; }
  push(m) { this.stack.push(this.M.clone()); this.M.multiply(m); return this; }
  pushAt(x = 0, y = 0, z = 0, ry = 0, s = 1) { return this.push(new THREE.Matrix4().compose(V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V3(s, s, s))); }
  pop() { this.M.copy(this.stack.pop()); return this; }
  add(geo, col, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone(); if (geo.index) geo.dispose();
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    const m = new THREE.Matrix4().compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz)); m.premultiply(this.M);
    g.applyMatrix4(m); colorize(g, col); this.g.push(g); return this;
  }
  box(w, h, d, col, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) { return this.add(new THREE.BoxGeometry(w, h, d), col, x, y, z, ry, rx, rz); }
  rbox(w, h, d, r, col, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) { return this.add(new RoundedBoxGeometry(w, h, d, 2, r), col, x, y, z, ry, rx, rz); }
  cyl(r1, r2, h, col, x = 0, y = 0, z = 0, seg = 10, rx = 0, rz = 0, ry = 0) { return this.add(new THREE.CylinderGeometry(r1, r2, h, seg), col, x, y, z, ry, rx, rz); }
  sph(r, col, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, det = 1) { return this.add(new THREE.IcosahedronGeometry(r, det), col, x, y, z, 0, 0, 0, sx, sy, sz); }
  cone(r, h, col, x = 0, y = 0, z = 0, seg = 8, rx = 0, rz = 0) { return this.add(new THREE.ConeGeometry(r, h, seg), col, x, y, z, 0, rx, rz); }
  lathe(pts, col, x = 0, y = 0, z = 0, seg = 14, s = 1) { return this.add(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg), col, x, y, z, 0, 0, 0, s, s, s); }
  mesh(parent, o = {}) {
    if (!this.g.length) return null; const geo = mergeGeometries(this.g); this.g.forEach(g => g.dispose()); this.g = [];
    const mat = o.emis ? new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: o.fog ?? true }) : new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: o.flat ?? true, side: o.side ?? THREE.FrontSide });
    const m = new THREE.Mesh(geo, mat); m.castShadow = !o.emis && (o.cast ?? true); m.receiveShadow = !o.emis && (o.recv ?? true); if (o.emis) m.layers.set(0); parent.add(m); return m;
  }
}
export function glowSprite(parent, col, size, x = 0, y = 0, z = 0, a = 1) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex(), color: new THREE.Color(col), transparent: true, opacity: a, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  s.scale.set(size, size, 1); s.position.set(x, y, z); parent.add(fx(s)); return s;
}
export function label(parent, w, h, draw, x = 0, y = 0, z = 0, ry = 0, o = {}) {
  const px = o.px || 256; const t = canvasTex(Math.round(px * w / Math.max(w, h)) || 8, Math.round(px * h / Math.max(w, h)) || 8, draw);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), o.emis ? new THREE.MeshBasicMaterial({ map: t, toneMapped: false, transparent: !!o.alpha }) : new THREE.MeshLambertMaterial({ map: t, transparent: !!o.alpha }));
  m.position.set(x, y, z); m.rotation.y = ry; if (o.rx != null) m.rotation.x = o.rx; m.receiveShadow = !o.emis; parent.add(m); return m;
}

// ---------- PEOPLE: soft round low-poly figures (original design: bean torso, big round head, dot eyes) ----------
const SK = ['#f3c9a5', '#e8b48c', '#d9a077', '#f6d6b8'];
const caps = (r, len, col, mat) => { const g = new THREE.CapsuleGeometry(r, len, 3, 10); g.translate(0, -len / 2, 0); const m = new THREE.Mesh(g, mat(col)); m.castShadow = true; return m; };
export function person(parent, o = {}) {
  const sc = o.s ?? 1, skin = o.skin || SK[0], L = (c) => new THREE.MeshLambertMaterial({ color: c });
  const root = new THREE.Group(); root.scale.setScalar(sc); parent.add(root);
  const body = new THREE.Group(); body.position.y = .82; root.add(body);           // hips pivot
  const wide = o.wide ?? 1;
  // torso (lathe bean)
  const tp = [[0, 0], [.15 * wide, .0], [.175 * wide, .08], [.18 * wide, .3], [.165 * wide, .44], [.1, .54], [.07, .57]];
  const torso = new THREE.Mesh(new THREE.LatheGeometry(tp.map(p => new THREE.Vector2(p[0], p[1])), 16), L(o.shirt || '#f2674a')); torso.castShadow = true; torso.scale.z = .78; body.add(torso);
  if (o.shirt2) { const st = new THREE.Mesh(new THREE.CylinderGeometry(.183 * wide, .18 * wide, .09, 16), L(o.shirt2)); st.position.y = .26; st.scale.z = .78; torso.add(st); }
  if (o.apron) { const ap = new THREE.Mesh(new RoundedBoxGeometry(.26 * wide, .5, .04, 2, .02), L(o.apron)); ap.position.set(0, .12, .135); torso.add(ap); }
  const hipM = new THREE.Mesh(new THREE.SphereGeometry(.165 * wide, 14, 8), L(o.pants || '#2c3e63')); hipM.scale.set(1, .62, .8); hipM.position.y = -.01; body.add(hipM);
  if (o.skirt) { const sk = new THREE.Mesh(new THREE.CylinderGeometry(.17 * wide, .24 * wide, o.skirtLen ?? .34, 14, 1, true), new THREE.MeshLambertMaterial({ color: o.skirt, side: THREE.DoubleSide })); sk.position.y = -(o.skirtLen ?? .34) / 2 + .04; sk.scale.z = .85; sk.castShadow = true; body.add(sk); }
  // head
  const head = new THREE.Group(); head.position.y = .6; body.add(head);
  const hd = new THREE.Mesh(new THREE.SphereGeometry(.172, 22, 16), L(skin)); hd.position.y = .15; hd.scale.set(1, .96, .97); hd.castShadow = true; head.add(hd);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(.05, .06, .08, 8), L(skin)); neck.position.y = -.01; head.add(neck);
  const dark = new THREE.MeshBasicMaterial({ color: '#1d1a22' });
  const eyeG = new THREE.SphereGeometry(.021, 8, 6);
  const eL = new THREE.Mesh(eyeG, dark), eR = new THREE.Mesh(eyeG, dark); eL.position.set(-.062, .155, .158); eR.position.set(.062, .155, .158); eL.scale.set(1, 1.35, .5); eR.scale.set(1, 1.35, .5); head.add(eL, eR);
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(.018, 8, 6), new THREE.MeshBasicMaterial({ color: '#7a3b3b' })); mouth.position.set(0, .085, .166); mouth.scale.set(1.5, .5, .4); head.add(mouth);
  const blM = new THREE.MeshBasicMaterial({ color: '#f29a8f', transparent: true, opacity: .55 }); const blG = new THREE.CircleGeometry(.03, 10);
  for (const sx of [-1, 1]) { const b = new THREE.Mesh(blG, blM); b.position.set(sx * .105, .105, .137); b.rotation.y = sx * .6; head.add(b); }
  // hair
  const hc = o.hair || '#1f1b24', HM = L(hc); const hair = new THREE.Group(); hair.position.y = .15; head.add(hair);
  const st = o.hairStyle || 'short';
  if (st !== 'bald') {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(.183, 20, 12, 0, Math.PI * 2, 0, Math.PI * .56), HM); cap.rotation.x = -.32; cap.castShadow = true; hair.add(cap);
    if (st === 'bob' || st === 'long') { const b = new THREE.Mesh(new THREE.SphereGeometry(.19, 18, 12, 0, Math.PI * 2, 0, Math.PI * .78), HM); b.rotation.x = -1.0; b.scale.set(1, 1, .9); hair.add(b); if (st === 'long') { const t = new THREE.Mesh(new THREE.CapsuleGeometry(.1, .22, 3, 8), HM); t.position.set(0, -.2, -.1); t.scale.z = .6; hair.add(t); } }
    if (st === 'bun') { const b = new THREE.Mesh(new THREE.SphereGeometry(.075, 10, 8), HM); b.position.set(0, .15, -.1); hair.add(b); }
    if (st === 'pony') { const b = new THREE.Mesh(new THREE.CapsuleGeometry(.045, .16, 3, 8), HM); b.position.set(0, .02, -.2); b.rotation.x = .6; hair.add(b); }
    if (st === 'tuft') { for (const [x, z, r] of [[-.06, .1, .06], [.05, .12, .055], [0, .02, .07]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), HM); b.position.set(x, .15, z); hair.add(b); } }
    if (st === 'pig') { for (const sx of [-1, 1]) { const b = new THREE.Mesh(new THREE.SphereGeometry(.06, 8, 6), HM); b.position.set(sx * .19, .02, -.02); hair.add(b); } }
  }
  if (o.cap) { const c1 = new THREE.Mesh(new THREE.SphereGeometry(.188, 18, 10, 0, Math.PI * 2, 0, Math.PI * .5), L(o.cap)); c1.rotation.x = -.15; hair.add(c1); const br = new THREE.Mesh(new THREE.CylinderGeometry(.11, .11, .015, 12, 1, false, 0, Math.PI), L(o.cap)); br.position.set(0, .03, .16); br.rotation.y = Math.PI / 2; hair.add(br); }
  if (o.glasses) { const gm = new THREE.MeshBasicMaterial({ color: '#2a2a33' }); for (const sx of [-1, 1]) { const g = new THREE.Mesh(new THREE.TorusGeometry(.04, .007, 6, 14), gm); g.position.set(sx * .062, .155, .168); head.add(g); } }
  // limbs
  const mk = (x, y, colU, colL, r, l1, l2, endCol, foot) => {
    const up = new THREE.Group(); up.position.set(x, y, 0); const a = caps(r, l1, colU, L); up.add(a);
    const low = new THREE.Group(); low.position.y = -l1; up.add(low); const b = caps(r * .88, l2, colL, L); low.add(b);
    let end;
    if (foot) { end = new THREE.Mesh(new RoundedBoxGeometry(.1, .07, .2, 2, .03), L(endCol)); end.position.set(0, -l2 - .03, .04); }
    else { end = new THREE.Mesh(new THREE.SphereGeometry(r * 1.15, 10, 8), L(endCol)); end.position.y = -l2 - .01; }
    end.castShadow = true; low.add(end); return { up, low, end };
  };
  const sleeve = o.sleeve || o.shirt || '#f2674a', long = o.long;
  const armL = mk(-.2 * wide, .47, sleeve, long ? sleeve : skin, .048, .25, .23, skin), armR = mk(.2 * wide, .47, sleeve, long ? sleeve : skin, .048, .25, .23, skin);
  body.add(armL.up, armR.up); armL.up.rotation.z = -.1; armR.up.rotation.z = .1;
  const pc = o.pants || '#2c3e63', shorts = o.shorts;
  const legL = mk(-.085 * wide, 0, pc, shorts ? skin : pc, .062, .38, .36, o.shoes || '#f4f1ea', true), legR = mk(.085 * wide, 0, pc, shorts ? skin : pc, .062, .38, .36, o.shoes || '#f4f1ea', true);
  root.add(legL.up, legR.up); legL.up.position.y = .82; legR.up.position.y = .82;
  if (o.bag) { const bg = new THREE.Mesh(new RoundedBoxGeometry(.22, .24, .09, 2, .03), L(o.bag)); bg.position.set(.19 * wide, -.02, .06); bg.castShadow = true; body.add(bg); const stp = new THREE.Mesh(new THREE.BoxGeometry(.03, .62, .02), L(o.bag)); stp.position.set(0, .3, .14); stp.rotation.z = .62; torso.add(stp); }
  if (o.pack) { const bg = new THREE.Mesh(new RoundedBoxGeometry(.28, .36, .14, 2, .05), L(o.pack)); bg.position.set(0, .26, -.19); bg.castShadow = true; body.add(bg); }
  const rig = { root, body, torso, head, hd, hair, eL, eR, mouth, armL, armR, legL, legR, o,
    setFace(e) {
      const ey = e === 'shock' ? 1.9 : e === 'happy' ? .35 : e === 'sleep' ? .15 : e === 'sad' ? 1.1 : 1.35, ex = e === 'shock' ? 1.3 : 1;
      eL.scale.set(ex, ey, .5); eR.scale.set(ex, ey, .5);
      if (e === 'shock') mouth.scale.set(1.1, 1.5, .4); else if (e === 'happy') mouth.scale.set(2.2, .9, .4); else if (e === 'sad') mouth.scale.set(1.3, .35, .4); else if (e === 'talk') mouth.scale.set(1.4, 1.0, .4); else mouth.scale.set(1.5, .5, .4);
    } };
  return rig;
}
// poses ------------------------------------------------------------
export function walk(r, ph, amp = 1, bob = 1) {
  const s = Math.sin(ph), c = Math.cos(ph);
  r.legL.up.rotation.x = -s * .55 * amp; r.legR.up.rotation.x = s * .55 * amp;
  r.legL.low.rotation.x = Math.max(0, c) * .9 * amp; r.legR.low.rotation.x = Math.max(0, -c) * .9 * amp;
  r.armL.up.rotation.x = s * .5 * amp; r.armR.up.rotation.x = -s * .5 * amp; r.armL.low.rotation.x = -.25 - Math.max(0, s) * .3; r.armR.low.rotation.x = -.25 - Math.max(0, -s) * .3;
  r.body.position.y = .82 + Math.abs(c) * .025 * bob * amp - .012; r.body.rotation.y = s * .06 * amp;
}
export function stand(r, t = 0) { for (const l of [r.legL, r.legR]) { l.up.rotation.set(0, 0, 0); l.low.rotation.x = 0; } r.armL.up.rotation.set(0, 0, -.1); r.armR.up.rotation.set(0, 0, .1); r.armL.low.rotation.x = -.12; r.armR.low.rotation.x = -.12; r.body.position.y = .82 + Math.sin(t * 1.8) * .004; r.torso.scale.y = 1 + Math.sin(t * 1.8) * .012; }
export function sit(r, t = 0, seatH = .45) { // sitting on a stool: hips at seatH
  r.body.position.y = seatH + .12; for (const l of [r.legL, r.legR]) { l.up.position.y = seatH + .12; l.up.rotation.x = -1.45; l.low.rotation.x = 1.5; }
  r.legL.up.rotation.z = -.08; r.legR.up.rotation.z = .08; r.armL.up.rotation.set(-.5, 0, -.12); r.armR.up.rotation.set(-.5, 0, .12); r.armL.low.rotation.x = -.7; r.armR.low.rotation.x = -.7; r.torso.scale.y = 1 + Math.sin(t * 1.8) * .012;
}
export function unsit(r) { for (const l of [r.legL, r.legR]) { l.up.position.y = .82; l.up.rotation.z = 0; } }

// ---------- SKY FISH ----------
// local: nose +z, length L. s = 0 (nose) .. 1 (tail root), tail fin continues to s ~1.5. Lateral wave moves all verts by s.
export const FISH = {
  koi:     { L: 1.0, H: .3, W: .22, tail: .42, tailH: .42, lobes: 2, dorsal: .1, barb: 1, pat: 'koi', a: '#fbf6ee', b: '#f08a2c', c: '#2b2b33' },
  koiRed:  { L: 1.0, H: .3, W: .22, tail: .42, tailH: .42, lobes: 2, dorsal: .1, barb: 1, pat: 'koi', a: '#fff7f0', b: '#e8452f', c: '#e8452f' },
  gold:    { L: .7, H: .4, W: .34, tail: .5, tailH: .6, lobes: 2, dorsal: .16, pat: 'fade', a: '#ffb23e', b: '#ff7a2a', c: '#fff0c8' },
  betta:   { L: .8, H: .3, W: .17, tail: .75, tailH: 1.05, lobes: 1, dorsal: .34, anal: .34, pat: 'fade', a: '#3f6fe0', b: '#b03fd0', c: '#ff5fa8', finCol: '#ff5fa8' },
  bettaT:  { L: .8, H: .3, W: .17, tail: .75, tailH: 1.05, lobes: 1, dorsal: .34, anal: .34, pat: 'fade', a: '#2fb7a8', b: '#2f6fd0', c: '#ffe27a', finCol: '#ffd45e' },
  mack:    { L: .7, H: .2, W: .13, tail: .22, tailH: .34, lobes: 2, dorsal: .06, pat: 'stripe', a: '#e9f1f4', b: '#3d8fa6', c: '#1f4f66' },
  aro:     { L: 1.5, H: .3, W: .15, tail: .26, tailH: .34, lobes: 1, dorsal: .08, anal: .1, barb: 1, pat: 'scale', a: '#f3cf6a', b: '#d99a2b', c: '#b0481e' },
  puff:    { L: .55, H: .5, W: .5, tail: .16, tailH: .2, lobes: 1, dorsal: .05, pat: 'spot', a: '#ffe58a', b: '#f0b83a', c: '#7a5a22' },
  neon:    { L: .32, H: .1, W: .07, tail: .12, tailH: .16, lobes: 2, dorsal: .04, pat: 'neon', a: '#8ff7ff', b: '#3fe0ff', c: '#ff5f7a', glow: '#7ff3ff' },
  cat:     { L: 1.3, H: .26, W: .3, tail: .3, tailH: .3, lobes: 1, dorsal: .07, barb: 2, pat: 'fade', a: '#8f9fb3', b: '#5f6f88', c: '#dfe6ee' },
  angel:   { L: .6, H: .62, W: .1, tail: .2, tailH: .3, lobes: 2, dorsal: .3, anal: .3, pat: 'band', a: '#f7f3e3', b: '#2e2e3a', c: '#f2c53d' },
};
const prof = (s) => { const u = clamp(s, 0, 1); return Math.pow(Math.sin(Math.PI * Math.pow(u * .9 + .055, .72)), .62); };
export function fish(parent, kind = 'koi', o = {}) {
  const P = Object.assign({}, typeof kind === 'string' ? FISH[kind] : kind, o); const R = rng((o.seed ?? 7) * 131 + 5);
  const N = 14, M = 12, pos = [], col = [], idx = [], sv = [];
  const cA = new THREE.Color(P.a), cB = new THREE.Color(P.b), cC = new THREE.Color(P.c), tmp = new THREE.Color(), sd = R() * 50;
  const colAt = (s, ang) => { // ang: 0 top .. PI bottom
    const up = Math.cos(ang); let c = tmp;
    if (P.pat === 'koi') { const n = noise2(s * 3.2 + sd, ang * 1.3 + sd), n2 = noise2(s * 5 + sd + 9, ang * 2 + 3); c.copy(cA); if (n > .05) c.copy(cB); if (n2 > .2) c.copy(cC); if (up < -.55) c.copy(cA); }
    else if (P.pat === 'fade') { c.copy(cA).lerp(cB, clamp(s * 1.25, 0, 1)); if (up < -.5) c.lerp(cC, .55); }
    else if (P.pat === 'stripe') { c.copy(up > .25 ? cB : cA); if (up > .25 && Math.sin(s * 34) > .55) c.copy(cC); }
    else if (P.pat === 'scale') { c.copy(cA).lerp(cB, (Math.sin(s * 40) * Math.sin(ang * 9) > .2) ? .7 : 0); if (up > .7) c.copy(cC); }
    else if (P.pat === 'spot') { c.copy(up < -.2 ? new THREE.Color('#fffbe8') : cA); if (up > -.2 && noise2(s * 9 + sd, ang * 4) > .12) c.copy(cC); }
    else if (P.pat === 'neon') { c.copy(Math.abs(up) < .35 ? cB : cA); if (s > .6 && up < 0) c.copy(cC); }
    else if (P.pat === 'band') { c.copy((s > .22 && s < .34) || (s > .56 && s < .68) ? cB : cA); if (s < .1) c.lerp(cC, .5); }
    return c;
  };
  for (let i = 0; i <= N; i++) { const s = i / N, pr = prof(s), z = P.L * (.5 - s);
    for (let j = 0; j < M; j++) { const a = j / M * Math.PI * 2; let y = Math.cos(a) * P.H / 2 * pr, x = Math.sin(a) * P.W / 2 * pr; if (Math.cos(a) < 0) y *= .92; pos.push(x, y, z); sv.push(s); const c = colAt(s, Math.acos(clamp(Math.cos(a), -1, 1))); col.push(c.r, c.g, c.b); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * M + j, b = i * M + (j + 1) % M, c = a + M, d = b + M; idx.push(a, c, b, b, c, d); }
  const nose = pos.length / 3; pos.push(0, -P.H * .02, P.L * .5 + P.L * .015); sv.push(0); { const c = colAt(0, 1.2); col.push(c.r, c.g, c.b); } for (let j = 0; j < M; j++) idx.push(nose, j, (j + 1) % M);
  const fc = new THREE.Color(P.finCol || P.b), fc2 = fc.clone().lerp(new THREE.Color('#ffffff'), .35);
  const tri = (pts, c1 = fc, c2 = fc2) => { const b = pos.length / 3; pts.forEach(([x, y, z, s], k) => { pos.push(x, y, z); sv.push(s); const c = k === 0 ? c1 : c2; col.push(c.r, c.g, c.b); }); for (let k = 1; k < pts.length - 1; k++) idx.push(b, b + k, b + k + 1); };
  // tail fin (fan in the YZ plane), lobes
  const zt = -P.L * .5, tl = P.tail * P.L, th = P.tailH * P.L / 2;
  const fan = (y0, y1, n = 6, notch = 0) => { const pts = [[0, (y0 + y1) / 2 * .12, zt + P.L * .04, .97]]; for (let k = 0; k <= n; k++) { const u = k / n, y = lerp(y0, y1, u), bulge = 1 - notch * Math.pow(1 - Math.abs(u * 2 - 1), 2); const zz = zt - tl * bulge * (.75 + .25 * Math.sin(u * Math.PI)); pts.push([0, y, zz, 1 + (zt - zz) / P.L]); } tri(pts); };
  if (P.lobes === 2) { fan(th * .08, th, 5); fan(-th, -th * .08, 5); } else fan(-th, th, 9, 0);
  // dorsal + anal fins
  const finAlong = (s0, s1, hgt, sign) => { const n = 6, pts = []; for (let k = 0; k <= n; k++) { const s = lerp(s0, s1, k / n), z = P.L * (.5 - s), yb = sign * P.H / 2 * prof(s) * .9; pts.push([0, yb, z, s]); } for (let k = n; k >= 0; k--) { const s = lerp(s0, s1, k / n) + .05, z = P.L * (.5 - s), yb = sign * (P.H / 2 * prof(s - .05) * .9 + hgt * P.L * Math.sin(Math.PI * Math.pow(k / n, .7))); pts.push([0, yb, z, s]); }
    const b = pos.length / 3; pts.forEach(([x, y, z, s], k) => { pos.push(x, y, z); sv.push(s); const c = k <= n ? fc : fc2; col.push(c.r, c.g, c.b); }); for (let k = 0; k < n; k++) { const a = b + k, a2 = b + k + 1, d = b + 2 * n + 1 - k, d2 = d - 1; idx.push(a, a2, d, a2, d2, d); } };
  if (P.dorsal) finAlong(.3, .72, P.dorsal, 1); if (P.anal) finAlong(.5, .85, P.anal, -1);
  const g = new THREE.BufferGeometry(); const base = new Float32Array(pos), cur = new Float32Array(pos);
  g.setAttribute('position', new THREE.BufferAttribute(cur, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  const mat = o.emis ? new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, toneMapped: false }) : new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide, emissive: new THREE.Color(o.emissive || '#000'), emissiveIntensity: o.emisK ?? 0 });
  if (!o.emis && o.selfLit) { mat.emissive = new THREE.Color('#ffffff'); mat.emissiveIntensity = 0; mat.onBeforeCompile = (sh) => { sh.uniforms.uLit = mat.userData.uLit; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLit;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb*uLit;'); }; mat.userData.uLit = { value: o.selfLit }; }
  const body = new THREE.Mesh(g, mat); body.castShadow = o.cast ?? true; body.frustumCulled = false;
  const root = new THREE.Group(); root.add(body); parent.add(root); root.scale.setScalar(o.s ?? 1);
  // eyes
  const es = P.eye ?? Math.max(.028, P.H * .11), ez = P.L * (.5 - .13), ex = P.W / 2 * prof(.13) * .92, ey = P.H * .1;
  const wm = new THREE.MeshBasicMaterial({ color: '#fdfdf6' }), bm = new THREE.MeshBasicMaterial({ color: '#16161c' });
  for (const sx of [-1, 1]) { const w = new THREE.Mesh(new THREE.SphereGeometry(es, 10, 8), wm); w.position.set(sx * ex, ey, ez); w.scale.x = .55; root.add(w); const p = new THREE.Mesh(new THREE.SphereGeometry(es * .62, 8, 6), bm); p.position.set(sx * (ex + es * .32), ey, ez + es * .12); p.scale.x = .5; root.add(p); }
  // pectoral fins
  const pf = []; for (const sx of [-1, 1]) { const pg = new THREE.BufferGeometry(); const l = P.L * .2; pg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, sx * l, -l * .25, -l * .2, sx * l * .8, -l * .5, -l * .9, 0, -l * .15, -l * .5], 3)); pg.setIndex([0, 1, 2, 0, 2, 3]); const m = new THREE.Mesh(pg, new THREE.MeshLambertMaterial({ color: fc2, side: THREE.DoubleSide, flatShading: true })); m.position.set(sx * P.W / 2 * prof(.3) * .85, -P.H * .22, P.L * (.5 - .3)); root.add(m); pf.push([m, sx]); }
  if (P.barb) { const bmat = new THREE.MeshLambertMaterial({ color: P.barbCol || P.b }); for (const sx of [-1, 1]) for (let k = 0; k < P.barb; k++) { const b = new THREE.Mesh(new THREE.ConeGeometry(P.L * .012, P.L * (.14 + .1 * k), 5), bmat); b.position.set(sx * P.W * .2, -P.H * .14, P.L * .47); b.rotation.set(1.9 + k * .4, 0, -sx * (.5 + k * .3)); root.add(b); } }
  let halo = null; if (P.glow || o.glow) { halo = glowSprite(root, P.glow || o.glow, P.L * (o.haloK ?? 3.2), 0, 0, 0, o.haloA ?? .8); }
  const f = { root, body, P, halo, mat, amp: o.amp ?? 1, freq: o.freq ?? 1, ph: R() * 6.28,
    swim(t, k = 1) { const A = P.L * .1 * f.amp * k, w = 5.2 * f.freq, K = 5.2; const ph = t * w + f.ph;
      for (let i = 0; i < sv.length; i++) { const s = sv[i]; const wgt = Math.pow(Math.max(s - .12, 0), 1.35); cur[i * 3] = base[i * 3] + A * Math.sin(ph - s * K) * wgt * 1.6; }
      g.attributes.position.needsUpdate = true; body.rotation.y = -Math.sin(ph - .6) * .07 * f.amp * k;
      for (const [m, sx] of pf) { m.rotation.z = sx * (.25 + Math.sin(t * 3.1 * f.freq + f.ph) * .3); m.rotation.y = sx * Math.sin(t * 3.1 * f.freq + f.ph + 1) * .25; } } };
  root.userData.fish = f; f.swim(0); return f;
}
// move a fish along: position p (Vector3-like array), heading yaw (rad, 0 = +z), pitch, roll
export function place(f, x, y, z, yaw = 0, pitch = 0, roll = 0) { f.root.position.set(x, y, z); f.root.rotation.set(-pitch, yaw, roll, 'YXZ'); }
// fish following a circular / lissajous path around a centre (idle hover near its owner)
export function hover(f, t, cx, cy, cz, r = .5, sp = .6, ph = 0, bob = .08) {
  const a = t * sp + ph; const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r * .7, y = cy + Math.sin(t * 1.3 + ph) * bob;
  const dx = -Math.sin(a) * r, dz = Math.cos(a) * r * .7; place(f, x, y, z, Math.atan2(dx, dz), Math.cos(t * 1.3 + ph) * bob * .6); f.swim(t);
}
// low-poly static fish for instanced schools
export function schoolGeo() {
  const g = new THREE.BufferGeometry(); const v = [], id = [];
  const R = [[.5, 0, 0], [.3, .1, .06], [0, .15, .09], [-.3, .08, .05], [-.42, .02, .015]];
  R.forEach(([z, h, w]) => { v.push(0, h, z, w, 0, z, 0, -h, z, -w, 0, z); });
  for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < 4; j++) { const a = i * 4 + j, b = i * 4 + (j + 1) % 4; id.push(a, a + 4, b, b, a + 4, b + 4); }
  const b = v.length / 3; v.push(0, .02, -.42, 0, .2, -.72, 0, 0, -.6, 0, -.2, -.72, 0, -.02, -.42); id.push(b, b + 1, b + 2, b, b + 2, b + 4, b + 4, b + 2, b + 3);
  const d = v.length / 3; v.push(0, .13, .1, 0, .27, -.12, 0, .1, -.25); id.push(d, d + 1, d + 2);
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(id); g.computeVertexNormals(); return g;
}
const SCOL = ['#ff9a3c', '#ffd45e', '#ff6f61', '#7fd6ff', '#b69cff', '#ff8fc0', '#8ff0c2', '#ffffff', '#f4b6ff', '#ffe9a8', '#63c7b8'];
export function school(parent, n, o = {}) {
  const im = new THREE.InstancedMesh(schoolGeo(), new THREE.MeshLambertMaterial({ flatShading: true, side: THREE.DoubleSide, emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0 }), n);
  const lit = { value: o.lit ?? .35 }; im.material.onBeforeCompile = (sh) => { sh.uniforms.uLit = lit; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLit;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb*uLit;'); };
  const r = rng(o.seed ?? 3), D = []; const c = new THREE.Color();
  for (let i = 0; i < n; i++) { D.push({ a: r(), b: r(), c: r(), d: r(), s: (o.s ?? .6) * (.55 + r() * 1.1) }); c.set(SCOL[Math.floor(r() * SCOL.length)]); if (o.tint) c.lerp(new THREE.Color(o.tint), o.tintK ?? .3); im.setColorAt(i, c); }
  im.instanceColor.needsUpdate = true; im.frustumCulled = false; im.castShadow = false; parent.add(im);
  const dm = new THREE.Object3D();
  return { im, D, lit, set(fn) { for (let i = 0; i < n; i++) { const q = fn(D[i], i); if (!q) { dm.scale.setScalar(0); dm.position.set(0, -999, 0); } else { dm.position.set(q[0], q[1], q[2]); dm.rotation.set(-(q[4] || 0), q[3] || 0, q[5] || 0, 'YXZ'); dm.scale.setScalar(D[i].s * (q[6] ?? 1)); } dm.updateMatrix(); im.setMatrixAt(i, dm.matrix); } im.instanceMatrix.needsUpdate = true; } };
}

// ---------- props ----------
export function stool(B, col, x, z, y = 0) { B.cyl(.17, .17, .04, col, x, y + .44, z, 10); B.cyl(.15, .2, .42, C(col, .85), x, y + .21, z, 8); return B; }
export function pot(B, x, z, s = 1, kind = 0, y = 0, r = Math.random) {
  B.cyl(.16 * s, .11 * s, .24 * s, kind === 2 ? '#e9e4d8' : kind === 1 ? '#3f6f8f' : '#c9744a', x, y + .12 * s, z, 8);
  const gc = ['#4c9f5a', '#6fbf5e', '#3f8f6a', '#8fcf6a'];
  if (kind === 1) { for (let i = 0; i < 5; i++) { const a = i * 1.26; B.add(new THREE.ConeGeometry(.05 * s, .7 * s, 4), gc[i % 4], x + Math.cos(a) * .06 * s, y + .5 * s, z + Math.sin(a) * .06 * s, 0, Math.sin(a) * .25, -Math.cos(a) * .25); } }
  else for (let i = 0; i < 4; i++) { const a = i * 1.7 + x; B.sph((.13 + .05 * ((i * 7) % 3) / 2) * s, gc[(i + kind) % 4], x + Math.cos(a) * .09 * s, y + (.32 + .1 * i) * s, z + Math.sin(a) * .09 * s, 1, 1, 1, 0); }
  return B;
}
export function basin(parent, x, z, s = 1) { // lotus basin (อ่างบัว): returns { water, rings[] }
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g); const B = new Batch();
  B.lathe([[.0, .0], [.3, .0], [.42, .12], [.5, .38], [.52, .5], [.47, .5], [.44, .4], [.36, .14], [0, .1]], '#3d6f9a', 0, 0, 0, 18);
  B.cyl(.5, .5, .035, '#e9d9a8', 0, .27, 0, 18);
  B.mesh(g, { flat: false });
  const water = new THREE.Mesh(new THREE.CircleGeometry(.46, 24), new THREE.MeshLambertMaterial({ color: '#3f9fb0', emissive: '#1f5f70', emissiveIntensity: .35 })); water.rotation.x = -Math.PI / 2; water.position.y = .455; g.add(water);
  const P2 = new Batch(); for (const [a, r, sz] of [[.3, .22, .13], [2.2, .25, .11], [4.1, .2, .12], [5.3, .3, .08]]) P2.cyl(sz, sz, .012, '#5fae5a', Math.cos(a) * r, .465, Math.sin(a) * r, 9);
  for (const [a, r] of [[1.2, .16], [3.4, .28]]) { const px = Math.cos(a) * r, pz = Math.sin(a) * r; P2.cyl(.008, .008, .16, '#4c8f4a', px, .54, pz, 4); for (let k = 0; k < 6; k++) P2.add(new THREE.ConeGeometry(.03, .09, 4), k % 2 ? '#ff9fc0' : '#ffc2d8', px + Math.cos(k) * .03, .64, pz + Math.sin(k) * .03, 0, Math.sin(k) * .5, -Math.cos(k) * .5); }
  P2.mesh(g);
  const rings = []; for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 28), new THREE.MeshBasicMaterial({ color: '#dff6ff', transparent: true, opacity: 0, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = .47; g.add(fx(m)); rings.push(m); }
  return { g, water, rings, ripple(t, k = 1) { rings.forEach((m, i) => { const u = ((t * .9 + i / 3) % 1); m.scale.setScalar(.06 + u * .4); m.material.opacity = k * (1 - u) * .9; }); } };
}
export function dragonJar(B, x, z, s = 1) { // โอ่งมังกร: brown glazed jar with cream band pattern
  const p = [[0, 0], [.22, 0], [.36, .18], [.43, .42], [.42, .62], [.33, .8], [.27, .86], [.3, .9], [.26, .9], [.22, .82]];
  B.lathe(p, '#8a4f2a', x, 0, z, 16, s); B.cyl(.435 * s, .43 * s, .1 * s, '#d9b56a', x, .5 * s, z, 16); B.cyl(.4 * s, .425 * s, .03 * s, '#5f3418', x, .66 * s, z, 16); B.cyl(.41 * s, .37 * s, .03 * s, '#5f3418', x, .3 * s, z, 16);
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; B.sph(.035 * s, '#6f8f4a', x + Math.cos(a) * .44 * s, .5 * s + Math.sin(i * 2.1) * .02, z + Math.sin(a) * .44 * s, 1, 1, 1, 0); }
  return B;
}
export function cart(parent, x, z, ry = 0, o = {}) { // street food cart with umbrella
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g); const B = new Batch();
  B.box(1.5, .55, .8, o.col || '#e9eef2', 0, .78, 0); B.box(1.56, .05, .86, '#b9c4cc', 0, 1.07, 0); B.box(1.5, .04, .8, '#9aa7b0', 0, .5, 0);
  for (const [a, b] of [[-.7, -.36], [.7, -.36], [-.7, .36], [.7, .36]]) B.box(.05, .5, .05, '#8a959e', a, .25, b);
  for (const a of [-.55, .55]) { B.cyl(.2, .2, .05, '#2b2b33', a, .2, .43, 12, Math.PI / 2); B.cyl(.07, .07, .06, '#c9c9c9', a, .2, .44, 8, Math.PI / 2); }
  B.box(.9, .45, .5, '#cfe9f2', -.2, 1.33, 0); B.box(.94, .04, .54, '#8a959e', -.2, 1.57, 0); B.box(.04, .45, .04, '#8a959e', -.65, 1.33, .25); B.box(.04, .45, .04, '#8a959e', .25, 1.33, .25);
  for (let i = 0; i < 5; i++) B.sph(.07, ['#f2b05a', '#e9744a', '#f6d58a', '#c9744a', '#8fcf6a'][i], -.5 + i * .15, 1.17, .05 * (i % 2), 1, .7, 1, 0);
  B.cyl(.2, .16, .2, '#c9c9c9', .52, 1.2, 0, 10); B.cyl(.21, .21, .02, '#9aa7b0', .52, 1.31, 0, 10);
  B.cyl(.025, .025, 2.4, '#d9d9d9', .1, 1.9, -.3, 6);
  const uc = o.umb || ['#ff8a6a', '#fff3e0'];
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, a2 = (i + 1) / 8 * 6.283; const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute([0, .32, 0, Math.cos(a2) * 1.15, 0, Math.sin(a2) * 1.15, Math.cos(a) * 1.15, 0, Math.sin(a) * 1.15], 3)); gg.computeVertexNormals(); B.add(gg, uc[i % 2], .1, 2.85, -.3); }
  const m = B.mesh(g, { side: THREE.DoubleSide }); return g;
}
export function bread(parent, s = 1) { const g = new THREE.Group(); parent.add(g); const B = new Batch(); B.add(new THREE.CapsuleGeometry(.055, .09, 3, 10), '#e0a45a', 0, 0, 0, 0, 0, Math.PI / 2, 1, 1, .85); for (let i = -1; i <= 1; i++) B.box(.012, .02, .09, '#f6d79a', i * .04, .05, 0, .5); const m = B.mesh(g, { flat: false }); g.scale.setScalar(s); return g; }
export function glassOfWater(parent, x, y, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
  const gl = new THREE.Mesh(new THREE.CylinderGeometry(.04, .033, .11, 16, 1, true), new THREE.MeshLambertMaterial({ color: '#cfeaf6', transparent: true, opacity: .38, side: THREE.DoubleSide, emissive: '#9fd0e6', emissiveIntensity: .25 })); gl.position.y = .055; g.add(gl);
  const wt = new THREE.Mesh(new THREE.CylinderGeometry(.037, .032, .075, 16), new THREE.MeshLambertMaterial({ color: '#7fc9e6', transparent: true, opacity: .7, emissive: '#3f9fc6', emissiveIntensity: .4 })); wt.position.y = .04; g.add(wt);
  const top = new THREE.Mesh(new THREE.CircleGeometry(.036, 16), new THREE.MeshBasicMaterial({ color: '#bfeaff' })); top.rotation.x = -Math.PI / 2; top.position.y = .079; g.add(top);
  const rings = []; for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(.86, 1, 20), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = .081; g.add(m); rings.push(m); }
  return { g, top, ripple(t, k = 1) { rings.forEach((m, i) => { const u = ((t * 2.2 + i / 3) % 1); m.scale.setScalar(.004 + u * .032); m.material.opacity = k * (1 - u); }); g.position.x = x + Math.sin(t * 60) * .0012 * k; } };
}
export function shopBag(parent, col = '#ffffff') { const g = new THREE.Group(); parent.add(g); const m = new THREE.Mesh(new THREE.SphereGeometry(.11, 10, 8), new THREE.MeshLambertMaterial({ color: col, transparent: true, opacity: .85 })); m.scale.set(1, 1.15, .7); m.position.y = -.2; g.add(m); for (const sx of [-1, 1]) { const h = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .14, 4), new THREE.MeshLambertMaterial({ color: col })); h.position.set(sx * .035, -.06, 0); h.rotation.z = sx * .3; g.add(h); } const v = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), new THREE.MeshLambertMaterial({ color: '#6fbf5e' })); v.position.set(.02, -.19, .02); g.add(v); return g; }
