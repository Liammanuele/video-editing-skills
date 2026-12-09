// PAPER: flat layered paper-cut characters living in the 3D world.
// Every piece is a flat patterned shape that always faces the camera (parallel to the image plane) and sits at its true 3D position,
// so pieces layer by real depth, are hidden by 3D props, and the invisible 3D skeleton (same rig as kit.person) drives the animation.
import { THREE, camera, canvasTex, rng, clamp, lerp, softTex, noise2 } from './core3.js';
import { glowSprite, FISH } from './kit.js';
const V3 = THREE.Vector3; const PI = Math.PI;
export const PAPER = { tint: new THREE.Color(1, 1, 1), shadow: true, t: 0 };
// ---------- material ----------
const VS = `varying vec2 vP; varying vec2 vUv;
#include <common>
#include <fog_pars_vertex>
void main(){ vec2 sc=vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz)); vP=position.xy*sc; vUv=uv;
  vec4 mvPosition=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
}`;
const FS = `uniform vec3 c1,c2,c3,c4,tint; uniform float typ,ps,pk,ang,typ2,ps2,pk2,ang2,grain,emis,gk,gr,bright; uniform vec2 piv; varying vec2 vP; varying vec2 vUv;
#include <common>
#include <fog_pars_fragment>
float hsh(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hsh(i),hsh(i+vec2(1,0)),f.x),mix(hsh(i+vec2(0,1)),hsh(i+vec2(1,1)),f.x),f.y); }
float ss(float e,float x){ float w=clamp(fwidth(x)*.8,.0005,.12); return smoothstep(e-w,e+w,x); }
float pat(float ty,float sc,float an,vec2 p){
  if(ty<.5) return 0.; float ca=cos(an),sa=sin(an); vec2 q=vec2(ca*p.x+sa*p.y,-sa*p.x+ca*p.y)/sc;
  if(ty<1.5) return ss(.5,abs(fract(q.y)-.5)*2.);                                              // 1 stripes
  if(ty<2.5){ vec2 g=vec2(q.x+step(1.,mod(floor(q.y),2.))*.5,q.y); return 1.-ss(.27,length(fract(g)-.5)); }   // 2 dots
  if(ty<3.5){ return (ss(.5,abs(fract(q.x)-.5)*2.)+ss(.5,abs(fract(q.y)-.5)*2.))*.5; }      // 3 gingham
  if(ty<4.5){ vec2 g=vec2(q.x+step(1.,mod(floor(q.y),2.))*.5,q.y); float d=length(fract(g)-vec2(.5,1.)); return ss(.42,d)*(1.-ss(.52,d)); }   // 4 scales (arcs)
  if(ty<5.5){ return ss(.5,abs(fract(q.y+abs(fract(q.x)-.5))-.5)*2.); }                       // 5 zigzag
  if(ty<6.5){ vec2 d=p-piv; float a=atan(d.y,d.x); return ss(.5,abs(fract(a/sc)-.5)*2.); }      // 6 fan ribs (sc = radians per rib)
  if(ty<7.5){ return ss(.5,vn(q+17.3)*.6+vn(q*2.1+3.)*.4); }                                   // 7 blotches
  if(ty<8.5){ vec2 f=abs(fract(q)-.5); return ss(.4,f.x+f.y); }                                 // 8 diamonds
  if(ty<9.5){ vec2 g=vec2(q.x+step(1.,mod(floor(q.y),2.))*.5,q.y); vec2 f=fract(g)-.5; return 1.-ss(.3,abs(f.x)+abs(f.y)*.9+ (f.y>0.?abs(f.x)*.6:0.)); } // 9 little triangles/leaves
  return 0.; }
void main(){ vec3 c=mix(c1,c2,pat(typ,ps,ang,vP)*pk); c=mix(c,c3,pat(typ2,ps2,ang2,vP)*pk2);
  if(gk>0.) c=mix(c,c4,gk*clamp(length(vP-piv)/gr,0.,1.));
  float g=(vn(vP*70.)-.5)*grain+(hsh(floor(vP*420.))-.5)*grain*.5; c*=1.+g;
  c=mix(c*tint,c,emis)*bright; gl_FragColor=vec4(c,1.);
  #include <fog_fragment>
}`;
const col = (c, k = 1) => (c && c.isColor ? c.clone() : new THREE.Color(c)).multiplyScalar(k);
const PT = { plain: 0, stripe: 1, dot: 2, check: 3, scale: 4, zig: 5, fan: 6, blotch: 7, diamond: 8, leaf: 9 };
// o: c1, c2 + pat/ps/pk/ang, c3 + pat2/ps2/pk2/ang2, c4 + gk/gr (radial gradient from piv), layer (tie-break order), emis, bright
export function pmat(o = {}) {
  const c1 = col(o.c1 || '#ffffff'); const L = o.layer || 0, us = o.us || 1, k1 = o.pat === 'fan' ? 1 : us, k2 = o.pat2 === 'fan' ? 1 : us;
  const m = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, fog: true, side: THREE.DoubleSide,
    uniforms: Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog), { c1: { value: c1 }, c2: { value: col(o.c2 || c1.clone().multiplyScalar(.82)) }, c3: { value: col(o.c3 || '#ffffff') }, c4: { value: col(o.c4 || '#ffffff') }, tint: { value: PAPER.tint },
      typ: { value: PT[o.pat] || 0 }, ps: { value: (o.ps || .08) * k1 }, pk: { value: o.pk ?? 1 }, ang: { value: o.ang || 0 }, typ2: { value: PT[o.pat2] || 0 }, ps2: { value: (o.ps2 || .08) * k2 }, pk2: { value: o.pk2 ?? 1 }, ang2: { value: o.ang2 || 0 },
      grain: { value: o.grain ?? .09 }, emis: { value: o.emis || 0 }, gk: { value: o.gk || 0 }, gr: { value: (o.gr || 1) * us }, bright: { value: o.bright ?? 1 }, piv: { value: new THREE.Vector2(...(o.piv || [0, 0])).multiplyScalar(us) } }) });
  m.polygonOffset = true; m.polygonOffsetFactor = 0; m.polygonOffsetUnits = -8 * L;
  m.stencilWrite = true; m.stencilFunc = THREE.AlwaysStencilFunc; m.stencilRef = 200 - Math.round(L * 4); m.stencilZPass = THREE.ReplaceStencilOp; m.stencilZFail = THREE.KeepStencilOp; m.stencilFail = THREE.KeepStencilOp;
  m.userData.layer = L; return m;
}
function shmat(L, a = .26) { const m = new THREE.MeshBasicMaterial({ color: '#0a0c18', transparent: true, opacity: a, depthWrite: false, side: THREE.DoubleSide, fog: false });
  m.polygonOffset = true; m.polygonOffsetFactor = 0; m.polygonOffsetUnits = -8 * L; m.stencilWrite = true; m.stencilFunc = THREE.LessStencilFunc; m.stencilRef = 200 - Math.round(L * 4); m.stencilZPass = THREE.KeepStencilOp; m.stencilZFail = THREE.KeepStencilOp; m.stencilFail = THREE.KeepStencilOp; return m; }
// ---------- shapes ----------
const GEO = {};
export const unitDisc = () => GEO.disc || (GEO.disc = new THREE.CircleGeometry(.5, 44));
export const unitQuad = () => GEO.quad || (GEO.quad = new THREE.PlaneGeometry(1, 1));
export function poly(pts, holes) { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))); return new THREE.ShapeGeometry(s, 8); }
export function rrect(w, h, r, rTop = r) { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; r = Math.min(r, w / 2, h / 2); rTop = Math.min(rTop, w / 2, h / 2);
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - rTop); s.quadraticCurveTo(x + w, y + h, x + w - rTop, y + h); s.lineTo(x + rTop, y + h); s.quadraticCurveTo(x, y + h, x, y + h - rTop); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return new THREE.ShapeGeometry(s, 10); }
export function smooth(pts, n = 6, closed = true) { const c = new THREE.CatmullRomCurve3(pts.map(p => new V3(p[0], p[1], 0)), closed, 'catmullrom', .5); return c.getPoints(pts.length * n).map(p => [p.x, p.y]); }
// ---------- camera basis ----------
export const CR = new V3(), CU = new V3(), CF = new V3(), CZ = new V3(), CP = new V3();   // camera right / up / forward / back / position (valid after camBasis())
export function camBasis() { camera.updateMatrixWorld(); const e = camera.matrixWorld.elements; CR.set(e[0], e[1], e[2]).normalize(); CU.set(e[4], e[5], e[6]).normalize(); CZ.set(e[8], e[9], e[10]).normalize(); CF.copy(CZ).negate(); CP.setFromMatrixPosition(camera.matrixWorld); }
const _a = new V3(), _b = new V3(), _d = new V3(), _x = new V3(), _y = new V3(), _p = new V3(), _q = new V3(), _n = new V3(), _m4 = new THREE.Matrix4();
function setM(m, p, X, Y, sx, sy, ox = 0, oy = 0) { const e = m.matrix.elements; e[0] = X.x * sx; e[1] = X.y * sx; e[2] = X.z * sx; e[3] = 0; e[4] = Y.x * sy; e[5] = Y.y * sy; e[6] = Y.z * sy; e[7] = 0; e[8] = CZ.x; e[9] = CZ.y; e[10] = CZ.z; e[11] = 0;
  e[12] = p.x + CR.x * ox + CU.x * oy; e[13] = p.y + CR.y * ox + CU.y * oy; e[14] = p.z + CR.z * ox + CU.z * oy; e[15] = 1; m.matrixWorldNeedsUpdate = true; }
const flat = (v) => v.addScaledVector(CF, -v.dot(CF));                 // project a direction onto the image plane
// ================= PEOPLE =================
const SKIN = ['#f3c9a5', '#e8b48c', '#d9a077', '#f6d6b8'];
const AUTO = [['stripe', .075], ['dot', .07], ['check', .09], ['zig', .08], ['diamond', .07], ['leaf', .075]];
let PN = 0;
export function person(parent, o = {}) {
  const sc = o.s ?? 1, wide = o.wide ?? 1, skin = o.skin || SKIN[0], id = PN++;
  const root = new THREE.Group(); root.scale.setScalar(sc); parent.add(root);
  const body = new THREE.Group(); body.position.y = .82; root.add(body);
  const torso = new THREE.Group(); body.add(torso);
  const head = new THREE.Group(); head.position.y = .6; body.add(head);
  const hd = new THREE.Object3D(); hd.position.y = .15; head.add(hd);
  const hair = new THREE.Group(); hair.position.y = .15; head.add(hair);
  const eL = new THREE.Object3D(), eR = new THREE.Object3D(), mouth = new THREE.Object3D(); eL.position.set(-.062, .155, .158); eR.position.set(.062, .155, .158); eL.scale.set(1, 1.35, .5); eR.scale.set(1, 1.35, .5); mouth.position.set(0, .085, .166); mouth.scale.set(1.5, .5, .4); head.add(eL, eR, mouth);
  const mk = (x, y, l1, l2, foot) => { const up = new THREE.Group(); up.position.set(x, y, 0); const low = new THREE.Group(); low.position.y = -l1; up.add(low); const end = new THREE.Object3D(); if (foot) end.position.set(0, -l2 - .03, .04); else end.position.y = -l2 - .01; low.add(end); return { up, low, end, l1, l2 }; };
  const armL = mk(-.2 * wide, .47, .25, .23), armR = mk(.2 * wide, .47, .25, .23); body.add(armL.up, armR.up); armL.up.rotation.z = -.1; armR.up.rotation.z = .1;
  const legL = mk(-.085 * wide, 0, .38, .36, true), legR = mk(.085 * wide, 0, .38, .36, true); root.add(legL.up, legR.up); legL.up.position.y = .82; legR.up.position.y = .82;
  // ---- paper pieces ----
  const holder = new THREE.Group(); holder.matrixAutoUpdate = false; parent.add(holder); const pcs = [], ups = [];
  const add = (geo, mat, shadow = true) => { const m = new THREE.Mesh(geo, mat); m.matrixAutoUpdate = false; m.frustumCulled = false; holder.add(m); let sh = null; if (shadow && PAPER.shadow) { sh = new THREE.Mesh(geo, shmat(mat.userData.layer)); sh.matrixAutoUpdate = false; sh.frustumCulled = false; sh.renderOrder = 5; holder.add(sh); } const pc = { m, sh }; pcs.push(pc); return pc; };
  let S = sc; const SO = [.02, -.026];
  let dT = 0, dF = 0, dK = 0; const _pp = new V3();
  const put = (pc, p, X, Y, sx, sy, dMin) => { let k = 1; if (dMin) { const d = _pp.copy(p).sub(CP).dot(CF); if (d < dMin && d > .01) { k = dMin / d; p = _pp.multiplyScalar(k).add(CP); } } setM(pc.m, p, X, Y, sx * S * k, sy * S * k); if (pc.sh) setM(pc.sh, p, X, Y, sx * S * k, sy * S * k, SO[0] * S, SO[1] * S); };
  const hide = (pc, v) => { pc.m.visible = v; if (pc.sh) pc.sh.visible = v; };
  const W = (obj, x, y, z, out) => out.set(x, y, z).applyMatrix4(obj.matrixWorld);
  const axis = (obj, i, out, fb) => { const e = obj.matrixWorld.elements; out.set(e[i * 4], e[i * 4 + 1], e[i * 4 + 2]); flat(out); if (out.lengthSq() < 1e-4) out.copy(fb); return out.normalize(); };
  // a limb strip between two joints (+ round joint discs)
  const seg = (ga, gb, w, mf, L0, o2 = {}) => { const q = add(o2.geo || unitQuad(), mf(L0)), ja = o2.capA === false ? null : add(unitDisc(), mf(L0 + .3), false), jb = o2.capB === false ? null : add(unitDisc(), mf(L0 + .3), false); const A = new V3(), B = new V3();
    ups.push(() => { ga(A); gb(B); _d.copy(A).sub(B); flat(_d); let L = _d.length(); if (L < 1e-4) { _y.copy(CU); L = 0; } else _y.copy(_d).divideScalar(L); _x.crossVectors(_y, CZ); _p.copy(A).add(B).multiplyScalar(.5);
      const Lm = Math.max(L / S, o2.minL || 0), dm = o2.dMin && o2.dMin(); put(q, _p, _x, _y, w, o2.geo ? Lm / (o2.len || 1) : Lm, dm); if (ja) put(ja, A, _x, _y, w, w, o2.dMinA ? o2.dMinA() : dm); if (jb) put(jb, B, _x, _y, w * (o2.taper || 1), w * (o2.taper || 1), dm); }); return q; };
  const blob = (get, rx, ry, mat, o2 = {}) => { const pc = add(o2.geo || unitDisc(), mat, o2.shadow ?? true); const P = new V3(); ups.push(() => { get(P); if (o2.ax) { axis(o2.ax, 0, _x, CR); _y.crossVectors(CZ, _x); if (_y.dot(CU) < 0 && o2.keepUp) _y.negate(); } else { _x.copy(CR); _y.copy(CU); } put(pc, P, _x, _y, rx, ry, o2.dMin && o2.dMin()); }); return pc; };
  const auto = AUTO[(o.patI ?? id) % AUTO.length]; const shirt = o.shirt || '#f2674a';
  const shirtO = { c1: shirt, c2: o.shirt2 || col(shirt, .8), pat: o.pat || auto[0], ps: o.ps || auto[1], pk: o.pk ?? 1 };
  const pants = o.pants || '#2c3e63', sleeve = o.sleeve || shirt;
  const M = { skin: (L) => pmat({ c1: skin, layer: L, grain: .06 }), shirt: (L) => pmat(Object.assign({ layer: L }, shirtO)), sleeve: (L) => pmat(Object.assign({ layer: L }, shirtO, o.sleeve ? { c1: sleeve, c2: col(sleeve, .8) } : {})), pants: (L) => pmat({ c1: pants, c2: col(pants, 1.25), pat: o.pantsPat || 'stripe', ps: .03, ang: PI / 2, pk: .5, layer: L }) };
  const TT = () => dT, SK = o.skirt ? () => dK + .004 * S : null;
  // legs
  for (const [lg, k] of [[legL, 0], [legR, 1]]) {
    if (o.shorts) { seg(v => W(lg.up, 0, -.1, 0, v), v => W(lg.low, 0, 0, 0, v), .108, M.skin, .5, { capA: false, dMin: SK }); seg(v => W(lg.low, 0, 0, 0, v), v => W(lg.low, 0, -lg.l2, 0, v), .105, M.skin, .5, { capA: false, taper: .9 }); seg(v => W(lg.up, 0, 0, 0, v), v => W(lg.up, 0, -.22, 0, v), .13, M.pants, 1, { capB: false, dMin: SK, dMinA: TT }); }
    else { seg(v => W(lg.up, 0, 0, 0, v), v => W(lg.low, 0, 0, 0, v), .125, M.pants, 1, { dMin: SK, dMinA: TT }); seg(v => W(lg.low, 0, 0, 0, v), v => W(lg.low, 0, -lg.l2, 0, v), .105, M.pants, 1, { capA: false, taper: .9 }); }
    const sh = add(GEO.shoe || (GEO.shoe = rrect(1, 1, .45)), pmat({ c1: o.shoes || '#f4f1ea', layer: 2 })); const A = new V3(), B = new V3();
    ups.push(() => { W(lg.low, 0, -lg.l2 - .035, -.03, A); W(lg.low, 0, -lg.l2 - .035, .13, B); _d.copy(B).sub(A); flat(_d); let L = _d.length() / S; if (L < .02) { _x.copy(CR); L = 0; } else _x.copy(_d).normalize(); _y.crossVectors(CZ, _x); if (_y.dot(CU) < 0) _y.negate(); _p.copy(A).add(B).multiplyScalar(.5); put(sh, _p, _x, _y, Math.max(.11, L + .06), .085); });
  }
  // hips, skirt, torso
  blob(v => W(body, 0, -.01, 0, v), .34 * wide, .22, M.pants(2), { ax: body, keepUp: true, shadow: false, dMin: TT });
  if (o.skirt) { const len = o.skirtLen ?? .34; const g = poly(smooth([[-.17 * wide, .04], [.17 * wide, .04], [.27 * wide, -len], [0, -len - .02], [-.27 * wide, -len]], 5)); const pc = add(g, pmat({ c1: o.skirt, c2: col(o.skirt, 1.35), pat: 'stripe', ps: .045, ang: PI / 2, pk: .6, layer: 3 })); const P = new V3();
    ups.push(() => { W(body, 0, 0, 0, P); axis(body, 1, _y, CU); _x.crossVectors(_y, CZ); put(pc, P, _x, _y, 1, 1, dT); }); }
  const tw = .37 * wide; seg(v => W(body, 0, .57 * torso.scale.y, 0, v), v => W(body, 0, -.03, 0, v), 1, M.shirt, 4, { geo: rrect(tw, .6, .1, .15), len: .6, minL: .3, capA: false, capB: false });
  seg(v => W(body, 0, .68, 0, v), v => W(body, 0, .5, 0, v), .095, M.skin, 3, { capA: false, capB: false, dMin: () => Math.max(dT, dF) });
  if (o.apron) blob(v => W(body, 0, .2, .14, v), .27 * wide, .5, pmat({ c1: o.apron, c2: col(o.apron, .86), pat: 'check', ps: .06, pk: 1, layer: 5 }), { geo: GEO.apron || (GEO.apron = rrect(1, 1, .18)), ax: body, keepUp: true });
  if (o.bag) { seg(v => W(body, -.13 * wide, .52, .1, v), v => W(body, .17 * wide, .02, .1, v), .032, (L) => pmat({ c1: o.bag, layer: L }), 5, { capA: false, capB: false }); blob(v => W(body, .2 * wide, -.04, .07, v), .23, .25, pmat({ c1: o.bag, c2: col(o.bag, .84), pat: 'diamond', ps: .05, pk: 1, layer: 6 }), { geo: GEO.bag || (GEO.bag = rrect(1, 1, .2)), ax: body, keepUp: true }); }
  if (o.pack) blob(v => W(body, 0, .28, -.2, v), .3, .38, pmat({ c1: o.pack, c2: col(o.pack, .8), pat: 'stripe', ps: .06, pk: 1, layer: 5 }), { geo: GEO.bag || (GEO.bag = rrect(1, 1, .2)), ax: body, keepUp: true });
  // arms
  for (const ar of [armL, armR]) {
    seg(v => W(ar.up, 0, 0, 0, v), v => W(ar.low, 0, 0, 0, v), .1, M.sleeve, 6);
    seg(v => W(ar.low, 0, 0, 0, v), v => W(ar.low, 0, -ar.l2, 0, v), .085, o.long ? M.sleeve : M.skin, 6, { capA: false });
    blob(v => W(ar.low, 0, -ar.l2 - .01, 0, v), .115, .115, M.skin(7), { shadow: false });
  }
  // head: back hair, face disc, fringe, features
  const hc = o.hair || '#1f1b24', st = o.hairStyle || 'short', HM = (L) => pmat({ c1: hc, c2: col(hc, 1.6), pat: 'stripe', ps: .022, ang: PI / 2 + .25, pk: .35, layer: L, grain: .05 });
  if (st !== 'bald') {
    blob(v => W(hair, 0, .024, -.03, v), .39, .39, HM(7));
    if (st === 'bob' || st === 'long') blob(v => W(hair, 0, -.06, -.07, v), .41, .36, HM(7), { ax: head, keepUp: true });
    if (st === 'long') seg(v => W(hair, 0, -.05, -.1, v), v => W(hair, 0, -.36, -.1, v), .3, HM, 7, { capA: false });
    if (st === 'bun') blob(v => W(hair, 0, .2, -.09, v), .17, .17, HM(7));
    if (st === 'pony') seg(v => W(hair, 0, .04, -.17, v), v => W(hair, 0, -.16, -.3, v), .1, HM, 7);
    if (st === 'tuft') for (const [x, z, r] of [[-.07, .06, .13], [.06, .08, .12], [0, -.02, .15]]) blob(v => W(hair, x, .17, z, v), r, r, HM(9), { shadow: false });
    if (st === 'pig') for (const sx of [-1, 1]) blob(v => W(hair, sx * .2, .02, -.02, v), .14, .14, HM(7));
  }
  blob(v => W(hd, 0, 0, 0, v), .344, .336, M.skin(8), { ax: head, keepUp: true });
  if (st !== 'bald') { const fg = GEO['fr' + st] || (GEO['fr' + st] = (() => { const pts = []; const a0 = st === 'bob' || st === 'pig' ? .144 : .371, R = .19; for (let i = 0; i <= 24; i++) { const a = lerp(a0, PI - a0, i / 24); pts.push([Math.cos(a) * R, Math.sin(a) * R]); } const y0 = Math.sin(a0) * R; for (let i = 1; i <= 5; i++) { const u = i / 6; pts.push([lerp(-Math.cos(a0) * R, Math.cos(a0) * R, u), y0 + Math.sin(u * PI) * .03 + (i % 2) * .018]); } return poly(pts); })());
    const pc = add(fg, HM(9)); const P = new V3(); ups.push(() => { W(hair, 0, 0, .025, P); axis(head, 0, _x, CR); _y.crossVectors(CZ, _x); if (_y.dot(CU) < 0) _y.negate(); put(pc, P, _x, _y, 1, 1); }); }
  if (o.cap) { const cg = GEO.cap || (GEO.cap = (() => { const pts = []; for (let i = 0; i <= 20; i++) { const a = lerp(.02, PI - .02, i / 20); pts.push([Math.cos(a) * .19, Math.sin(a) * .19]); } return poly(pts); })()); const pc = add(cg, pmat({ c1: o.cap, c2: col(o.cap, 1.3), pat: 'stripe', ps: .05, ang: PI / 2, pk: .6, layer: 10 })); const P = new V3(); ups.push(() => { W(hair, 0, .03, .03, P); axis(head, 0, _x, CR); _y.crossVectors(CZ, _x); if (_y.dot(CU) < 0) _y.negate(); put(pc, P, _x, _y, 1, 1); });
    seg(v => W(hair, 0, .05, .12, v), v => W(hair, 0, .03, .31, v), .05, (L) => pmat({ c1: col(o.cap, .85), layer: L }), 10); }
  // face features ride on the head sphere: hidden when they turn away
  const DM = pmat({ c1: '#1d1a22', layer: 10, grain: 0 }), WM = pmat({ c1: '#ffffff', layer: 11, grain: 0, emis: .3 });
  const feat = (obj, lx, ly, lz, rx, ry, mat, scl) => { const pc = add(unitDisc(), mat, false); const P = new V3(), C0 = new V3(); ups.push(() => { W(head, lx, ly, lz, P); W(hd, 0, 0, 0, C0); _n.copy(P).sub(C0).normalize(); _q.copy(CP).sub(P).normalize(); const f = _n.dot(_q); if (f < .12) { hide(pc, false); return; } hide(pc, true); axis(head, 0, _x, CR); _y.crossVectors(CZ, _x); if (_y.dot(CU) < 0) _y.negate(); const s = scl ? scl() : [1, 1]; P.addScaledVector(_q, .012 * S); put(pc, P, _x, _y, rx * s[0] * clamp(f * 1.25, .4, 1), ry * s[1]); }); return pc; };
  feat(eL, -.062, .155, .158, .05, .05, DM, () => [eL.scale.x, eL.scale.y]); feat(eR, .062, .155, .158, .05, .05, DM, () => [eR.scale.x, eR.scale.y]);
  feat(eL, -.07, .172, .168, .016, .016, WM, () => [1, clamp(eL.scale.y, 0, 1)]); feat(eR, .054, .172, .168, .016, .016, WM, () => [1, clamp(eR.scale.y, 0, 1)]);
  feat(mouth, 0, .085, .166, .04, .04, pmat({ c1: '#8a2f3a', layer: 10, grain: 0 }), () => [mouth.scale.x, mouth.scale.y]);
  for (const sx of [-1, 1]) feat(null, sx * .108, .1, .134, .07, .055, pmat({ c1: '#f59a8c', layer: 9, grain: .03 }));
  if (o.glasses) { const rg = GEO.ring || (GEO.ring = new THREE.RingGeometry(.4, .5, 28)); for (const sx of [-1, 1]) { const pc = add(rg, pmat({ c1: '#2a2a33', layer: 11, grain: 0 }), false); const P = new V3(), C0 = new V3(); ups.push(() => { W(head, sx * .062, .155, .17, P); W(hd, 0, 0, 0, C0); _n.copy(P).sub(C0).normalize(); _q.copy(CP).sub(P).normalize(); const f = _n.dot(_q); if (f < .12) { hide(pc, false); return; } hide(pc, true); axis(head, 0, _x, CR); _y.crossVectors(CZ, _x); if (_y.dot(CU) < 0) _y.negate(); P.addScaledVector(_q, .02 * S); put(pc, P, _x, _y, .11 * clamp(f * 1.25, .4, 1), .11); }); } }
  // soft contact shadow on the ground
  const gs = new THREE.Mesh(new THREE.CircleGeometry(.5, 20), new THREE.MeshBasicMaterial({ map: softTex(), color: '#05060c', transparent: true, opacity: .42, depthWrite: false, fog: false })); gs.rotation.x = -PI / 2; gs.position.y = .012; gs.scale.set(.62, .5, 1); root.add(gs);
  root.userData.tick = () => { holder.visible = root.visible; if (!root.visible) return; root.updateWorldMatrix(true, true); camBasis(); S = root.matrixWorld.getMaxScaleOnAxis(); dT = W(body, 0, .27, 0, _q).sub(CP).dot(CF) + .006 * S; dF = W(hd, 0, 0, 0, _q).sub(CP).dot(CF) + .006 * S; dK = Math.max(dT, W(body, 0, 0, 0, _q).sub(CP).dot(CF)); holder.parent.updateWorldMatrix(true, false); holder.matrix.copy(holder.parent.matrixWorld).invert(); holder.matrixWorldNeedsUpdate = true; for (const u of ups) u(); };
  const rig = { root, body, torso, head, hd, hair, eL, eR, mouth, armL, armR, legL, legR, o, holder, gs,
    setFace(e) { const ey = e === 'shock' ? 1.9 : e === 'happy' ? .35 : e === 'sleep' ? .15 : e === 'sad' ? 1.1 : 1.35, ex = e === 'shock' ? 1.3 : 1; eL.scale.set(ex, ey, .5); eR.scale.set(ex, ey, .5);
      if (e === 'shock') mouth.scale.set(1.1, 1.5, .4); else if (e === 'happy') mouth.scale.set(2.2, .9, .4); else if (e === 'sad') mouth.scale.set(1.3, .35, .4); else if (e === 'talk') mouth.scale.set(1.4, 1.0, .4); else mouth.scale.set(1.5, .5, .4); } };
  return rig;
}
// ================= FISH =================
const prof = (s) => { const u = clamp(s, 0, 1); return Math.pow(Math.sin(PI * Math.pow(u * .9 + .055, .72)), .62); };
// card: a flat layered puppet in its own 2D frame; the frame is re-aimed at the camera every frame
export function card(parent) { const g = new THREE.Group(); g.matrixAutoUpdate = false; parent.add(g);
  const add = (geo, mat, x = 0, y = 0, sh = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, 0); m.frustumCulled = false; g.add(m); if (sh && PAPER.shadow) { const s = new THREE.Mesh(geo, shmat(mat.userData.layer)); s.frustumCulled = false; s.renderOrder = 5; m.userData.sh = s; g.add(s); } return m; };
  const sync = (so) => { for (const m of g.children) if (m.userData.sh) { const s = m.userData.sh; s.position.set(m.position.x + so, m.position.y - so * 1.3, m.position.z); s.rotation.copy(m.rotation); s.scale.copy(m.scale); s.visible = m.visible; } };
  const aim = (p, X, Y, sc) => { g.parent.updateWorldMatrix(true, false); const e = _m4.elements; e[0] = X.x * sc; e[1] = X.y * sc; e[2] = X.z * sc; e[3] = 0; e[4] = Y.x * sc; e[5] = Y.y * sc; e[6] = Y.z * sc; e[7] = 0; _n.crossVectors(X, Y); e[8] = _n.x * sc; e[9] = _n.y * sc; e[10] = _n.z * sc; e[11] = 0; e[12] = p.x; e[13] = p.y; e[14] = p.z; e[15] = 1; g.matrix.copy(g.parent.matrixWorld).invert().multiply(_m4); g.matrixWorldNeedsUpdate = true; };
  return { g, add, sync, aim }; }
export function fanGeo(px, py, pts) { return poly([[0, 0], ...pts.map(p => [p[0] - px, p[1] - py])]); }
export function fish(parent, kind = 'koi', o = {}) {
  const P = Object.assign({}, typeof kind === 'string' ? FISH[kind] : kind, o); const R = rng((o.seed ?? 7) * 131 + 5); const L = P.L, H = P.H;
  const root = new THREE.Group(); parent.add(root); root.scale.setScalar(o.s ?? 1);
  const SS = o.s ?? 1; const pm = (q) => pmat(Object.assign({ us: SS }, q)); const cd = card(parent); const em = o.emis ? 1 : Math.min(1, (o.selfLit || 0) * 1.6 + (P.glow ? .8 : 0));
  const A = col(P.a), B = col(P.b), Cc = col(P.c), fc = col(P.finCol || P.b), fc2 = fc.clone().lerp(new THREE.Color('#ffffff'), .45);
  const X = (s) => L * (.5 - s), top = (s) => H / 2 * prof(s), bot = (s) => -H / 2 * prof(s) * .92;
  const outline = (s0, s1, fy0, fy1, n = 22) => { const p = []; for (let i = 0; i <= n; i++) { const s = lerp(s0, s1, i / n); p.push([X(s), fy1(s)]); } for (let i = n; i >= 0; i--) { const s = lerp(s0, s1, i / n); p.push([X(s), fy0(s)]); } return poly(p); };
  // tail (pivot at the tail root)
  const tl = P.tail * L, th = P.tailH * L / 2, tx = X(.97);
  const lobe = (y0, y1, n = 10, notch = 0) => { const p = []; for (let k = 0; k <= n; k++) { const u = k / n, y = lerp(y0, y1, u), bulge = 1 - notch * Math.pow(1 - Math.abs(u * 2 - 1), 2); p.push([-tl * bulge * (.72 + .28 * Math.sin(u * PI)), y]); } return p; };
  const finM = (L_, piv, rib = .16) => pm({ c1: fc, c2: fc2, pat: 'fan', ps: rib, pk: .75, piv, c4: fc2, gk: .55, gr: tl || L * .3, layer: L_, emis: em });
  const tailPts = P.lobes === 2 ? [...lobe(-th, -th * .06, 8), [-tl * .22, 0], ...lobe(th * .06, th, 8)] : lobe(-th, th, 16, 0);
  const tail = cd.add(fanGeo(0, 0, tailPts.map(p => [p[0], p[1]])), finM(1, [0, 0], P.lobes === 2 ? .2 : .13), tx, 0);
  // dorsal / anal fins
  const finAlong = (s0, s1, hgt, sign) => { const n = 10, p = []; for (let k = 0; k <= n; k++) { const s = lerp(s0, s1, k / n); p.push([X(s), sign * H / 2 * prof(s) * .8]); } for (let k = n; k >= 0; k--) { const s = lerp(s0, s1, k / n) + .06; p.push([X(s), sign * (H / 2 * prof(s - .06) * .8 + hgt * L * Math.sin(PI * Math.pow(k / n, .7)))]); } const cx = X((s0 + s1) / 2), cy = sign * H / 2 * prof((s0 + s1) / 2) * .8; return cd.add(poly(p.map(q => [q[0] - cx, q[1] - cy])), pm({ c1: fc, c2: fc2, pat: 'stripe', ps: L * .035, ang: sign * .5 + PI / 2, pk: .7, layer: 1, emis: em }), cx, cy); };
  const dor = P.dorsal ? finAlong(.3, .72, P.dorsal, 1) : null, anal = P.anal ? finAlong(.5, .85, P.anal, -1) : null;
  // body + pattern layers
  const sd = R() * 40; let bo;
  if (P.pat === 'koi') bo = { c1: A, c2: B, pat: 'blotch', ps: L * .2, pk: 1, c3: col(P.a, .78), pat2: 'scale', ps2: L * .075, pk2: .5 };
  else if (P.pat === 'fade') bo = { c1: A, c2: col(P.a, .8), pat: 'scale', ps: L * .08, pk: .8, c4: B, gk: .9, gr: L * .9, piv: [L / 2, 0] };
  else if (P.pat === 'stripe') bo = { c1: A, c2: col(P.a, .86), pat: 'scale', ps: L * .07, pk: .7 };
  else if (P.pat === 'scale') bo = { c1: A, c2: B, pat: 'scale', ps: L * .085, pk: 1 };
  else if (P.pat === 'spot') bo = { c1: A, c2: Cc, pat: 'dot', ps: L * .15, pk: 1 };
  else if (P.pat === 'neon') bo = { c1: A, c2: B, pat: 'plain' };
  else bo = { c1: A, c2: B, pat: 'stripe', ps: L * .23, ang: PI / 2, pk: 1 };
  const body = cd.add(outline(0, 1, bot, top, 26), pm(Object.assign({ layer: 2, emis: em, ang: bo.ang || sd * 0 }, bo)));
  if (P.pat !== 'neon' && P.pat !== 'band') cd.add(outline(.1, .86, bot, s => bot(s) * .28, 16), pm({ c1: P.pat === 'koi' || P.pat === 'stripe' ? col('#ffffff') : Cc, c2: col(P.pat === 'koi' ? '#f3ead8' : P.c, .88), pat: 'stripe', ps: L * .03, ang: PI / 2, pk: .8, layer: 3, emis: em }), 0, 0, false);
  if (P.pat === 'stripe') cd.add(outline(.03, .95, s => top(s) * .12, top, 18), pm({ c1: B, c2: Cc, pat: 'zig', ps: L * .08, ang: PI / 2, pk: 1, layer: 3, emis: em }), 0, 0, false);
  if (P.pat === 'scale') cd.add(outline(.05, .95, s => top(s) * .62, top, 16), pm({ c1: Cc, layer: 3, emis: em }), 0, 0, false);
  if (P.pat === 'neon') { cd.add(outline(.08, .9, s => bot(s) * .22, s => top(s) * .3, 12), pm({ c1: B, layer: 3, emis: 1, bright: 1.5 }), 0, 0, false); cd.add(outline(.55, .98, bot, s => bot(s) * .2, 8), pm({ c1: Cc, layer: 3, emis: 1 }), 0, 0, false); }
  // gill arc, eye, cheek, pectoral fin, barbels
  const gr = H * .3; cd.add(new THREE.RingGeometry(gr * .9, gr, 14, 1, PI - .8, 1.6), pm({ c1: col(P.pat === 'koi' ? P.b : P.a, P.pat === 'koi' ? .9 : .68), layer: 4, emis: em, grain: 0 }), X(.25) + gr * .7, 0, false);
  const es = P.eye ?? Math.max(.03, H * .13), ex = X(.13), ey = H * .1; cd.add(new THREE.CircleGeometry(es * 1.15, 20), pm({ c1: '#fdfdf6', layer: 5, emis: Math.max(em, .5), grain: 0 }), ex, ey, false); cd.add(new THREE.CircleGeometry(es * .72, 16), pm({ c1: '#16161c', layer: 6, grain: 0 }), ex + es * .2, ey, false); cd.add(new THREE.CircleGeometry(es * .24, 10), pm({ c1: '#ffffff', layer: 7, emis: 1, grain: 0 }), ex + es * .02, ey + es * .3, false);
  cd.add(new THREE.CircleGeometry(es * .8, 14), pm({ c1: '#ff9aa8', layer: 4, emis: em, grain: 0 }), ex - es * .9, ey - es * 1.7, false);
  const pl = L * .24; const pec = cd.add(fanGeo(0, 0, [[-pl * .25, -pl * .1], [-pl * .8, -pl * .2], [-pl, -pl * .55], [-pl * .7, -pl * .8], [-pl * .2, -pl * .45]]), finM(5, [0, 0], .22), X(.31), -H * .16);
  const barbs = []; if (P.barb) for (let k = 0; k < P.barb; k++) { const bl = L * (.16 + .12 * k); const m = cd.add(poly([[0, 0], [-bl * .5, -bl * .55], [-bl, -bl * .5], [-bl * .5, -bl * .7]]), pm({ c1: col(P.barbCol || P.b, .9), layer: 4, emis: em }), X(.03), -H * .12 - k * H * .05, false); barbs.push(m); }
  let halo = null; if (P.glow || o.glow) halo = glowSprite(root, P.glow || o.glow, L * (o.haloK ?? 3.2), 0, 0, 0, o.haloA ?? .8);
  const hx = new V3(1, 0, 0), F = new V3(), Pp = new V3();
  const f = { root, body, P, halo, cd, amp: o.amp ?? 1, freq: o.freq ?? 1, ph: R() * 6.28, t: 0, k: 1,
    swim(t, k = 1) { f.t = t; f.k = k; const w = 5.2 * f.freq, ph = t * w + f.ph, a = f.amp * k; tail.rotation.z = Math.sin(ph) * .42 * a; body.rotation.z = Math.sin(ph + 1.2) * .035 * a; pec.rotation.z = -.15 + Math.sin(t * 3.1 * f.freq + f.ph) * .4; if (dor) dor.rotation.z = Math.sin(ph + .6) * .07 * a; if (anal) anal.rotation.z = -Math.sin(ph + .6) * .07 * a; barbs.forEach((m, i) => m.rotation.z = Math.sin(t * 2.3 + i + f.ph) * .25); } };
  root.userData.tick = () => { cd.g.visible = root.visible; if (!root.visible) return; root.updateWorldMatrix(true, false); camBasis(); const e = root.matrixWorld.elements; F.set(e[8], e[9], e[10]).normalize(); Pp.setFromMatrixPosition(root.matrixWorld); const S = root.matrixWorld.getMaxScaleOnAxis();
    flat(F); const l = F.length(); if (l < .3) { const sg = hx.dot(CR) < 0 ? -1 : 1; F.addScaledVector(CR, sg * (.3 - l) * 2); flat(F); } F.normalize(); hx.copy(F);
    _y.crossVectors(CZ, F); const flip = _y.dot(CU) < 0; if (flip) _y.negate(); cd.aim(Pp, F, _y, S); cd.sync(L * .028 * (flip ? -1 : 1)); };
  root.userData.fish = f; f.swim(0); return f;
}
// ---------- any other flying / swimming paper creature ----------
// flyer(parent, build, o): build(cd, pm) adds the pieces in a 2D side-view frame (+x = head, +y = up, about 1 unit long) with
// cd.add(geometry, pm({ c1, c2, pat, ps, layer, ... }), x, y) and returns anim(t) that rotates the pieces (wings, tail, fins).
// The result works with place()/hover() from kit.js exactly like fish(): { root, cd, ph, swim(t) }.
export function flyer(parent, build, o = {}) {
  const root = new THREE.Group(); parent.add(root); const SS = o.s ?? 1; root.scale.setScalar(SS); const cd = card(parent); const pm = (q) => pmat(Object.assign({ us: SS }, q));
  const anim = build(cd, pm) || (() => { }); const F = new V3(), Pp = new V3(), hx = new V3(1, 0, 0), so = o.shadow ?? .028;
  const f = { root, cd, ph: ((o.seed ?? 1) * 1.7) % 6.28, swim(t) { anim(t + f.ph); } };
  root.userData.tick = () => { cd.g.visible = root.visible; if (!root.visible) return; root.updateWorldMatrix(true, false); camBasis(); const e = root.matrixWorld.elements; F.set(e[8], e[9], e[10]).normalize(); Pp.setFromMatrixPosition(root.matrixWorld); const S = root.matrixWorld.getMaxScaleOnAxis();
    flat(F); const l = F.length(); if (l < .3) { const sg = hx.dot(CR) < 0 ? -1 : 1; F.addScaledVector(CR, sg * (.3 - l) * 2); flat(F); } F.normalize(); hx.copy(F);
    _y.crossVectors(CZ, F); const flip = _y.dot(CU) < 0; if (flip) _y.negate(); cd.aim(Pp, F, _y, S); cd.sync(so * (flip ? -1 : 1)); };
  root.userData.fish = f; f.swim(0); return f;
}
// ---------- instanced paper school ----------
const SCOL = ['#ff9a3c', '#ffd45e', '#ff6f61', '#7fd6ff', '#b69cff', '#ff8fc0', '#8ff0c2', '#ffffff', '#f4b6ff', '#ffe9a8', '#63c7b8'];
function schoolTex(v) { return canvasTex(256, 128, (c, W, Hh) => { c.clearRect(0, 0, W, Hh); const cx = 150, cy = 64;
  c.fillStyle = '#d8d8d8'; c.beginPath(); if (v === 1) { c.moveTo(70, cy); c.lineTo(8, cy - 54); c.lineTo(30, cy); c.lineTo(8, cy + 54); } else { c.moveTo(72, cy); c.lineTo(10, cy - 42); c.lineTo(34, cy - 4); c.lineTo(34, cy + 4); c.lineTo(10, cy + 42); } c.closePath(); c.fill();
  c.strokeStyle = '#f6f6f6'; c.lineWidth = 3; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(70, cy); c.lineTo(14, cy + i * 13); c.stroke(); }
  c.fillStyle = '#c9c9c9'; c.beginPath(); c.moveTo(120, cy - 30); c.quadraticCurveTo(150, cy - (v === 2 ? 70 : 58), 176, cy - 30); c.closePath(); c.fill();
  c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(cx, cy, 92, v === 2 ? 44 : 36, 0, 0, 6.3); c.fill();
  c.save(); c.beginPath(); c.ellipse(cx, cy, 92, v === 2 ? 44 : 36, 0, 0, 6.3); c.clip();
  if (v === 0) { c.strokeStyle = '#cfcfcf'; c.lineWidth = 3; for (let y = 0; y < 8; y++) for (let x = 0; x < 12; x++) { c.beginPath(); c.arc(60 + x * 16 + (y % 2) * 8, 20 + y * 13, 9, .1 * PI, .9 * PI); c.stroke(); } }
  else if (v === 1) { c.fillStyle = '#bdbdbd'; for (let x = 0; x < 6; x++) c.fillRect(84 + x * 26, 0, 11, Hh); }
  else { c.fillStyle = '#c4c4c4'; for (let y = 0; y < 7; y++) for (let x = 0; x < 9; x++) { c.beginPath(); c.arc(66 + x * 20 + (y % 2) * 10, 24 + y * 14, 4.5, 0, 6.3); c.fill(); } }
  c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(0, cy + 14, W, 60); c.restore();
  c.fillStyle = '#ffffff'; c.beginPath(); c.arc(212, cy - 8, 11, 0, 6.3); c.fill(); c.fillStyle = '#16161c'; c.beginPath(); c.arc(214, cy - 8, 7, 0, 6.3); c.fill();
  c.fillStyle = '#bdbdbd'; c.beginPath(); c.moveTo(168, cy + 8); c.lineTo(138, cy + 34); c.lineTo(150, cy + 6); c.closePath(); c.fill(); }); }
export function school(parent, n, o = {}) {
  const lit = { value: o.lit ?? .35 }, r = rng(o.seed ?? 3), D = [], c = new THREE.Color(); const ims = [], per = [0, 0, 0], map = [];
  for (let i = 0; i < n; i++) { D.push({ a: r(), b: r(), c: r(), d: r(), s: (o.s ?? .6) * (.55 + r() * 1.1) }); const v = Math.floor(r() * 3); map.push([v, per[v]++]); }
  const cols = []; for (let i = 0; i < n; i++) { c.set(SCOL[Math.floor(r() * SCOL.length)]); if (o.tint) c.lerp(new THREE.Color(o.tint), o.tintK ?? .3); cols.push(c.clone()); }
  for (let v = 0; v < 3; v++) { const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.5, .75), new THREE.MeshBasicMaterial({ map: schoolTex(v), alphaTest: .5, side: THREE.DoubleSide, fog: true }), Math.max(1, per[v])); im.frustumCulled = false; parent.add(im); ims.push(im); }
  map.forEach(([v, k], i) => ims[v].setColorAt(k, cols[i])); ims.forEach(im => { if (im.instanceColor) im.instanceColor.needsUpdate = true; });
  const Q = new Array(n).fill(null); const F = new V3(), Y = new V3(), Z = new V3(), M = new THREE.Matrix4(), e = M.elements;
  const tick = () => { camBasis(); const mixk = clamp(lit.value * 1.4, 0, 1); ims.forEach(im => im.material.color.copy(PAPER.tint).lerp(new THREE.Color(1, 1, 1), mixk));
    for (let i = 0; i < n; i++) { const q = Q[i], [v, k] = map[i]; if (!q) { M.makeScale(0, 0, 0); M.setPosition(0, -999, 0); } else { const yaw = q[3] || 0, pt = q[4] || 0; F.set(Math.sin(yaw) * Math.cos(pt), Math.sin(pt), Math.cos(yaw) * Math.cos(pt)); flat(F); if (F.lengthSq() < .09) F.addScaledVector(CR, .5); F.normalize(); Y.crossVectors(CZ, F); if (Y.dot(CU) < 0) Y.negate(); const wob = Math.sin(PAPER.t * 9 + D[i].a * 40) * .12; F.addScaledVector(Y, wob).normalize(); Y.crossVectors(CZ, F); if (Y.dot(CU) < 0) Y.negate();
        const s = D[i].s * (q[6] ?? 1) * .8; e[0] = F.x * s; e[1] = F.y * s; e[2] = F.z * s; e[3] = 0; e[4] = Y.x * s; e[5] = Y.y * s; e[6] = Y.z * s; e[7] = 0; e[8] = CZ.x * s; e[9] = CZ.y * s; e[10] = CZ.z * s; e[11] = 0; e[12] = q[0]; e[13] = q[1]; e[14] = q[2]; e[15] = 1; }
      ims[v].setMatrixAt(k, M); } ims.forEach(im => im.instanceMatrix.needsUpdate = true); };
  ims[0].userData.tick = tick;
  return { im: ims[0], ims, D, lit, set(fn) { for (let i = 0; i < n; i++) Q[i] = fn(D[i], i); } };
}

// ================= GIANT (the ancient fish under the city): a huge layered paper head =================
// A card that turns only around the vertical axis to face the camera, so it rises out of the water like a stage flat.
// API matches giant(): { g (control group: position + uniform scale), eyes, lit, tick(t, waterY, k) }, plus aim = { idx, pos } to pin one eye at a world point.
import { bigEye } from './giant.js';
export function giantP(parent, o = {}) {
  const g = new THREE.Group(); parent.add(g); const cd = card(parent); const lit = { value: o.lit ?? .22 }; const mats = [];
  const pm = (q) => { const m = pmat(Object.assign({ grain: .07 }, q)); mats.push(m); return m; }; const Z = (m, z) => { m.position.z = z; return m; };
  const A = (geo, mat, x, y, z, sh = true) => Z(cd.add(geo, mat, x, y, sh), z);
  const teal = '#5f97a6', teal2 = '#3f7486', deep = '#2f5f70', coral = '#ff8a6a', coral2 = '#ffd2b0';
  const fan = (pts) => poly([[0, 0], ...pts]);
  // crest + side fins (behind the head)
  const crest = A(fan(smooth([[-7.5, 2.5], [-5.4, 6.2], [0, 7.8], [5.4, 6.2], [7.5, 2.5]], 5, false)), pm({ c1: '#f2674a', c2: '#ff9d7a', pat: 'fan', ps: .2, pk: .9, c4: '#ffc09a', gk: .3, gr: 9, layer: 0 }), 0, 8.2, -.5);
  const fins = [-1, 1].map(sx => A(fan(smooth([[sx * 3, 8], [sx * 9.5, 7], [sx * 13, 1], [sx * 11.5, -6], [sx * 5, -9]], 5, false)), pm({ c1: '#f2674a', c2: '#ff9d7a', pat: 'fan', ps: .17, pk: .9, c4: '#ffc09a', gk: .3, gr: 13, layer: 0 }), sx * 13.2, -1.5, -.4));
  // head + scale lattice, darker brow band, mossy cap, cream muzzle
  A(poly(smooth([[0, 12.4], [7.5, 11.2], [13.2, 7], [16, 0], [14.6, -6.5], [9.5, -11], [0, -12.5], [-9.5, -11], [-14.6, -6.5], [-16, 0], [-13.2, 7], [-7.5, 11.2]], 6)), pm({ c1: teal, c2: teal2, pat: 'scale', ps: 2.5, pk: .95, c3: deep, pat2: 'blotch', ps2: 6, pk2: .28, layer: 1 }), 0, 0, 0);
  A(poly(smooth([[0, 12.7], [7.8, 11.5], [13.4, 7.4], [14.6, 5.6], [12.2, 7.6], [9.2, 6.4], [6.1, 8.1], [3.0, 6.6], [0, 8.2], [-3.0, 6.6], [-6.1, 8.1], [-9.2, 6.4], [-12.2, 7.6], [-14.6, 5.6], [-13.4, 7.4], [-7.8, 11.5]], 5)), pm({ c1: '#4c8f6a', c2: '#7fc46a', pat: 'leaf', ps: 1.5, pk: .9, c3: '#3f7a5c', pat2: 'blotch', ps2: 5, pk2: .3, layer: 2 }), 0, 0, .18);
  A(poly(smooth([[0, -1.2], [6, -2.0], [10.6, -5], [11, -8.6], [7.5, -11.5], [0, -12.6], [-7.5, -11.5], [-11, -8.6], [-10.6, -5], [-6, -2.0]], 6)), pm({ c1: '#eef3df', c2: '#cfe2d2', pat: 'stripe', ps: .9, ang: PI / 2, pk: .8, layer: 2 }), 0, 0, .2);
  // mouth, nostrils, cheeks
  { const up = [], lo = []; for (let i = 0; i <= 16; i++) { const u = i / 8 - 1, k = 1 - u * u; up.push([u * 7.2, -6.4 - 1.1 * k]); lo.push([u * 7.2, -6.4 - 2.0 * k]); } A(poly([...up, ...lo.reverse()]), pm({ c1: '#1b2c36', layer: 3, grain: 0 }), 0, 0, .34, false); }
  for (const sx of [-1, 1]) { const n = A(unitDisc(), pm({ c1: '#24424e', layer: 3, grain: 0 }), sx * 2.5, -3.3, .34, false); n.scale.set(1.5, .9, 1);
    const c = A(unitDisc(), pm({ c1: '#ff9aa8', c2: '#ffc6cf', pat: 'dot', ps: .55, pk: 1, layer: 3 }), sx * 12.2, -3.4, .32, false); c.scale.set(4.2, 3.4, 1); }
  // eyes: ribbed paper lid ring + sleeping arc underneath + the flat illustrated eye on top
  const eyes = []; for (const sx of [-1, 1]) { const ex = sx * 8.3, ey = 2.9, R = 4.3;
    A(new THREE.CircleGeometry(R * 1.36, 56), pm({ c1: deep, c2: '#4f8fa0', pat: 'fan', ps: .21, pk: .9, layer: 3 }), ex, ey, .36);
    A(new THREE.RingGeometry(R * .78, R * .9, 40, 1, PI + .35, PI - .7), pm({ c1: '#17262f', layer: 4, grain: 0 }), ex, ey + R * .25, .4, false);
    const e = bigEye(cd.g, R, { k: o.eyeK ?? 1, fog: o.fog ?? true }); e.g.position.set(ex, ey, .5); e.x = ex; e.y = ey; eyes.push(e); }
  // barbels: four striped paper ribbons
  const barbs = []; for (const [sx, len, x, y] of [[-1, 17, 8.2, -6.6], [1, 17, 8.2, -6.6], [-1, 10, 5.2, -8.8], [1, 10, 5.2, -8.8]]) { const l = [], r = []; for (let i = 0; i <= 14; i++) { const u = i / 14, cx = sx * (u * len * .62 + Math.sin(u * 3.2) * 1.2), cy = -u * u * len * .55 + Math.sin(u * 4) * .6, w = lerp(.75, .12, u); l.push([cx, cy + w]); r.push([cx, cy - w]); }
    const m = A(poly([...l, ...r.reverse()]), pm({ c1: '#a9d2cc', c2: '#e3f1ea', pat: 'stripe', ps: .8, pk: .8, layer: 4 }), sx * x, y, .44); barbs.push([m, sx]); }
  // garden on the head: lotus pads, lotus flowers, reeds
  const gr = rng(31), sway = []; for (let i = 0; i < 7; i++) { const x = -10.5 + i * 3.5 + (gr() - .5) * 1.4, y = 12.45 * Math.sqrt(Math.max(0, 1 - (x / 15.5) ** 2)) - .15; const pad = A(unitDisc(), pm({ c1: ['#7fc46a', '#6fb36a', '#93d17a'][i % 3], c2: '#58a05c', pat: 'fan', ps: .5, pk: .6, layer: 3 }), x, y + .1, .26, false); pad.scale.set(2.6 + gr() * 1.2, .8, 1);
    if (i % 2 === 0) for (let k = 0; k < 5; k++) { const a = (k - 2) * .42; const pt = A(poly(smooth([[0, 0], [.42, .9], [0, 2.1], [-.42, .9]], 4)), pm({ c1: k % 2 ? '#ff9fc0' : '#ffc2d8', c2: '#ffe3ec', pat: 'stripe', ps: .22, ang: PI / 2, pk: .6, layer: 4 }), x, y + .4, .3 + Math.abs(k - 2) * -.01, false); pt.rotation.z = -a; sway.push([pt, -a, gr() * 6]); }
    else for (let k = 0; k < 4; k++) { const rd = A(poly([[-.14, 0], [.14, 0], [.05, 1], [-.05, 1]]), pm({ c1: k % 2 ? '#8fbf5a' : '#6fa84e', layer: 0 }), x + (k - 1.5) * .5, y - .4, -.3, false); const h = 3 + gr() * 2.4; rd.scale.set(1.6, h, 1); const a = (k - 1.5) * .09; rd.rotation.z = -a; sway.push([rd, -a, gr() * 6]); } }
  // water line foam (a flat ring lying on the water around the card) + ripple rings
  const fg = new THREE.Group(); parent.add(fg); const foam = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 64), new THREE.MeshBasicMaterial({ color: '#eaffff', transparent: true, opacity: .85, side: THREE.DoubleSide, depthWrite: false })); foam.rotation.x = -PI / 2; fg.add(foam);
  const rings = []; for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(.94, 1, 72), new THREE.MeshBasicMaterial({ color: '#cfefff', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); m.rotation.x = -PI / 2; parent.add(m); rings.push(m); }
  const st = { t: 0, wy: -.5, k: 1 }; const X = new V3(), Y = new V3(0, 1, 0), Pp = new V3();
  const api = { g, eyes, lit, barbs, foam, rings, cd, aim: null, tick(t, waterY = -.5, k = 1) { st.t = t; st.wy = waterY; st.k = k; } };
  g.userData.tick = () => { cd.g.visible = g.visible; fg.visible = g.visible; rings.forEach(m => m.visible = g.visible); if (!g.visible) return; camBasis(); const sc = g.scale.x, t = st.t;
    X.set(CR.x, 0, CR.z); if (X.lengthSq() < 1e-4) X.set(1, 0, 0); X.normalize();
    if (api.aim) { const e = eyes[api.aim.idx], q = api.aim.pos; g.position.set(q[0] - X.x * e.x * sc, q[1] - e.y * sc + (api.aim.dy || 0), q[2] - X.z * e.x * sc); }
    g.updateWorldMatrix(true, false); Pp.setFromMatrixPosition(g.matrixWorld); cd.aim(Pp, X, Y, sc); cd.sync(.22);
    const em = clamp(lit.value * 1.3, 0, 1); for (const m of mats) m.uniforms.emis.value = em;
    crest.rotation.z = Math.sin(t * .6) * .03; fins.forEach((f, i) => f.rotation.z = (i ? 1 : -1) * (.06 + Math.sin(t * .8 + i) * .07)); barbs.forEach(([m, sx], i) => m.rotation.z = Math.sin(t * .7 + i * 1.7) * .09); sway.forEach(([m, a, ph]) => m.rotation.z = a + Math.sin(t * 1.3 + ph) * .06);
    const u = clamp((st.wy - Pp.y) / (12.5 * sc), -1, 1), rad = Math.sqrt(Math.max(0, 1 - u * u)); const on = rad > .02; fg.visible = on; fg.position.set(Pp.x, st.wy + .06, Pp.z); fg.rotation.y = Math.atan2(-X.z, X.x); foam.scale.set(16 * rad * 1.04 * sc, 2.6 * sc, 1); foam.material.opacity = .8 * st.k;
    rings.forEach((m, i) => { const q = ((t * .22 + i / 5) % 1); m.position.set(Pp.x, st.wy + .08, Pp.z); const s = (16 * rad + 6 + q * 60) * sc; m.scale.set(s, s * 1.2, 1); m.material.opacity = st.k * (1 - q) * .55 * (on ? 1 : 0); }); };
  return api;
}
