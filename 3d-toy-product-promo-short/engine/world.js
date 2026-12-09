import * as THREE from './three.module.js';

export const W = 1080, H = 1920;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
export const eo = t => 1 - Math.pow(1 - clamp(t), 3);
export const back = t => { t = clamp(t); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
// seeded random
export function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .6, metalness: 0, ...o });

/* ---------- squishy butter: subdivided rounded box with dent + squash ---------- */
export function makeButter(o = {}) {
  const sx = o.sx || 1.5, sy = o.sy || .82, sz = o.sz || .95, r = o.r || .16, seg = 22;
  const g = new THREE.BoxGeometry(sx, sy, sz, seg, Math.round(seg * .6), Math.round(seg * .7));
  const p = g.attributes.position, hx = sx / 2 - r, hy = sy / 2 - r, hz = sz / 2 - r, v = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    c.set(clamp(v.x, -hx, hx), clamp(v.y, -hy, hy), clamp(v.z, -hz, hz));
    const d = v.clone().sub(c); if (d.lengthSq() > 1e-9) d.normalize().multiplyScalar(r); v.copy(c).add(d);
    // knife-swipe ridges on top
    if (o.ridge !== false && v.y > sy / 2 - .02) v.y += .022 * Math.sin(v.x * 9 + v.z * 2) * clamp((v.x + sx / 2) / sx * 1.2);
    v.y += sy / 2; // base at y=0
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  const base = Float32Array.from(p.array);
  const mat = new THREE.MeshPhysicalMaterial({ color: o.color || 0xFFD45C, roughness: .42, sheen: .6, sheenColor: new THREE.Color(0xfff3c4), clearcoat: .25, clearcoatRoughness: .5 });
  const mesh = new THREE.Mesh(g, o.mats || mat); mesh.castShadow = mesh.receiveShadow = true;
  const grp = new THREE.Group(); grp.add(mesh);
  // shaved curl on top
  if (o.curl !== false) {
    const tg = new THREE.CylinderGeometry(.13, .13, .42, 28, 1, true, 0, Math.PI * 1.7);
    const cm = mat.clone(); cm.side = THREE.DoubleSide;
    const curl = new THREE.Mesh(tg, cm); curl.rotation.set(0, .6, Math.PI / 2); curl.scale.set(1, 1, .8);
    curl.position.set(-sx * .12, sy + .1, .05); curl.castShadow = true; grp.add(curl); grp.userData.curl = curl;
  }
  grp.userData = { ...grp.userData, mesh, base, sy, sx, sz };
  // set squish state: dent {x,z,depth,rad}, squash 0..1
  grp.userData.squish = (dent = 0, dx = 0, dz = 0, rad = .35, squash = 0) => {
    const a = p.array;
    for (let i = 0; i < p.count; i++) {
      const x = base[i * 3], y = base[i * 3 + 1], z = base[i * 3 + 2];
      let ny = y, nx = x, nz = z;
      if (dent > 0) { const d2 = ((x - dx) ** 2 + (z - dz) ** 2) / (rad * rad); const w = Math.exp(-d2) * (y / sy); ny -= dent * w; nx += (x - dx) * dent * .25 * w; nz += (z - dz) * dent * .25 * w; }
      const k = 1 - squash * .45, s = 1 + squash * .28 * (y / sy * .6 + .4);
      a[i * 3] = nx * s; a[i * 3 + 1] = ny * k; a[i * 3 + 2] = nz * s;
    }
    p.needsUpdate = true; g.computeVertexNormals();
    if (grp.userData.curl) { grp.userData.curl.position.y = (sy + .1) * (1 - squash * .45) - dent * .3; }
  };
  return grp;
}

export function makePlate(rad = 1.25) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad * .82, .12, 48), std(0xffffff, { roughness: .25 }));
  m.position.y = .06; m.castShadow = m.receiveShadow = true; g.add(m);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(rad * .97, .04, 8, 48), std(0xf3f3f3, { roughness: .25 }));
  rim.rotation.x = Math.PI / 2; rim.position.y = .12; g.add(rim);
  return g;
}

export function makeDish() {
  const g = new THREE.Group();
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xdff4ff, roughness: .05, transparent: true, opacity: .32, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false });
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.3, .14, 1.5), glass); base.position.y = .07; g.add(base);
  const edge = new THREE.Mesh(new THREE.BoxGeometry(2.34, .03, 1.54), new THREE.MeshPhysicalMaterial({ color: 0xbfe6ff, transparent: true, opacity: .6, roughness: .05 })); edge.position.y = .145; g.add(edge);
  const lid = new THREE.Group();
  const lg = new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2);
  const dome = new THREE.Mesh(lg, glass.clone()); dome.material.opacity = .22; dome.scale.set(1.05, .85, .7); lid.add(dome);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(.12, 16, 12), new THREE.MeshPhysicalMaterial({ color: 0xcfeeff, transparent: true, opacity: .7, roughness: .05 })); knob.position.y = .88; lid.add(knob);
  g.add(lid); g.userData.lid = lid;
  return g;
}

export function makeToast() {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(-.9, -.8); shape.lineTo(.9, -.8); shape.lineTo(.9, .45);
  shape.bezierCurveTo(.95, 1.05, .35, 1.05, 0, .85); shape.bezierCurveTo(-.35, 1.05, -.95, 1.05, -.9, .45); shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: .26, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 3 });
  geo.rotateX(-Math.PI / 2); geo.translate(0, 0, 0);
  const m = new THREE.Mesh(geo, [std(0xF4D9A0), std(0xB8732F)]); m.castShadow = m.receiveShadow = true; g.add(m);
  return g;
}

export function makeMelted() {
  const g = new THREE.Group();
  const puddle = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), new THREE.MeshPhysicalMaterial({ color: 0xFBE58A, roughness: .25, clearcoat: .8 }));
  puddle.scale.set(1.05, .12, .8); puddle.position.y = .05; g.add(puddle);
  const b = makeButter({ sx: .95, sy: .55, sz: .7, r: .14, curl: false });
  b.rotation.y = .4; b.position.y = .05; g.add(b); b.userData.squish(0, 0, 0, .3, .25);
  for (let i = 0; i < 4; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(.16, 16, 10), puddle.material); d.scale.set(1, .35, 1); d.position.set(Math.cos(i * 1.7) * 1.05, .04, Math.sin(i * 1.7) * .8); g.add(d); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}

export function makeGift() {
  const g = new THREE.Group();
  const red = std(0xFF6B3D, { roughness: .5 }), wht = std(0xffffff, { roughness: .5 });
  const box = new THREE.Mesh(new THREE.BoxGeometry(2, 1.5, 2), red); box.position.y = .75; box.castShadow = box.receiveShadow = true; g.add(box);
  const r1 = new THREE.Mesh(new THREE.BoxGeometry(2.02, 1.52, .3), wht); r1.position.y = .75; g.add(r1);
  const r2 = new THREE.Mesh(new THREE.BoxGeometry(.3, 1.52, 2.02), wht); r2.position.y = .75; g.add(r2);
  const lid = new THREE.Group();
  const l = new THREE.Mesh(new THREE.BoxGeometry(2.2, .4, 2.2), red); l.castShadow = true; lid.add(l);
  const l1 = new THREE.Mesh(new THREE.BoxGeometry(2.22, .42, .3), wht); lid.add(l1);
  const l2 = new THREE.Mesh(new THREE.BoxGeometry(.3, .42, 2.22), wht); lid.add(l2);
  for (const s of [-1, 1]) { const bw = new THREE.Mesh(new THREE.TorusGeometry(.32, .1, 8, 20), wht); bw.position.set(s * .3, .45, 0); bw.rotation.set(0, 0, s * .5); lid.add(bw); }
  lid.position.y = 1.7; g.add(lid); g.userData.lid = lid;
  return g;
}

/* ---------- voxel character ---------- */
const faceCache = {};
function faceTex(expr) {
  if (faceCache[expr]) return faceCache[expr];
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#E2A77B'; x.fillRect(0, 0, 256, 256);
  x.fillStyle = '#2a1a12'; x.strokeStyle = '#2a1a12'; x.lineCap = 'round'; x.lineWidth = 12;
  const eye = (cx, big) => { x.fillStyle = '#fff'; x.fillRect(cx - (big ? 24 : 18), 92 - (big ? 26 : 18), big ? 48 : 36, big ? 52 : 36); x.fillStyle = '#20140e'; x.fillRect(cx - 10, 92 - 12, 20, big ? 30 : 24); };
  const brow = (cx, tilt) => { x.beginPath(); x.moveTo(cx - 24, 58 + tilt); x.lineTo(cx + 24, 58 - tilt); x.stroke(); };
  if (expr === 'happy') {
    for (const cx of [80, 176]) { x.beginPath(); x.arc(cx, 98, 20, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); }
    x.fillStyle = '#7a2a1c'; x.beginPath(); x.moveTo(84, 160); x.quadraticCurveTo(128, 236, 172, 160); x.closePath(); x.fill();
    x.fillStyle = '#ff8f8f'; x.globalAlpha = .45; x.fillRect(40, 130, 34, 18); x.fillRect(182, 130, 34, 18); x.globalAlpha = 1;
  } else if (expr === 'shock') {
    eye(80, 1); eye(176, 1); brow(80, -8); brow(176, 8);
    x.fillStyle = '#5a1f16'; x.beginPath(); x.ellipse(128, 186, 26, 34, 0, 0, 7); x.fill();
  } else if (expr === 'stress') {
    eye(80, 0); eye(176, 0); brow(80, 10); brow(176, -10);
    x.beginPath(); x.moveTo(86, 182); for (let i = 0; i <= 6; i++) x.lineTo(86 + i * 14, 182 + (i % 2 ? -9 : 9)); x.stroke();
  } else if (expr === 'chew') {
    eye(80, 0); eye(176, 0);
    x.fillStyle = '#5a1f16'; x.fillRect(98, 168, 60, 26);
  } else {
    eye(80, 0); eye(176, 0);
    x.beginPath(); x.moveTo(98, 180); x.quadraticCurveTo(128, 196, 158, 180); x.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; faceCache[expr] = t; return t;
}

export function makePerson(o = {}) {
  const g = new THREE.Group();
  const skin = std(0xE2A77B), shirt = std(o.shirt || 0xffffff, { roughness: .8 }), hairM = std(o.hair || 0x1d1714, { roughness: .9 }), pants = std(0x2e3a5c);
  const faceM = new THREE.MeshStandardMaterial({ map: faceTex('neutral'), roughness: .7 });
  const head = new THREE.Group(); head.position.y = 2.55; g.add(head);
  const hm = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 1.1), [skin, skin, skin, skin, faceM, skin]); hm.castShadow = true; head.add(hm);
  const hair = new THREE.Mesh(new THREE.BoxGeometry(1.2, .38, 1.2), hairM); hair.position.set(0, .48, -.03); head.add(hair);
  const hairB = new THREE.Mesh(new THREE.BoxGeometry(1.2, .8, .3), hairM); hairB.position.set(0, .2, -.48); head.add(hairB);
  const fr = new THREE.Mesh(new THREE.BoxGeometry(.9, .18, .2), hairM); fr.position.set(.1, .33, .5); head.add(fr);
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.3, .7), shirt); body.position.y = 1.35; body.castShadow = true; g.add(body);
  const collar = new THREE.Mesh(new THREE.BoxGeometry(.5, .25, .05), std(o.tie || 0x3d6bd8)); collar.position.set(0, 1.85, .36); g.add(collar);
  const tie = new THREE.Mesh(new THREE.BoxGeometry(.16, .7, .05), std(o.tie || 0x3d6bd8)); tie.position.set(0, 1.5, .37); g.add(tie);
  const arm = s => { const a = new THREE.Group(); a.position.set(s * .78, 1.9, 0); const m = new THREE.Mesh(new THREE.BoxGeometry(.36, 1.15, .4), shirt); m.position.y = -.5; m.castShadow = true; a.add(m); const h = new THREE.Mesh(new THREE.BoxGeometry(.36, .3, .4), skin); h.position.y = -1.18; a.add(h); g.add(a); return a; };
  const armL = arm(-1), armR = arm(1);
  const legs = new THREE.Mesh(new THREE.BoxGeometry(1.1, .8, .7), pants); legs.position.y = .4; g.add(legs);
  g.userData = { head, armL, armR, faceM, setFace: e => { faceM.map = faceTex(e); faceM.needsUpdate = true; } };
  return g;
}

/* ---------- blocky hand (big, for close-ups) ---------- */
export function makeHand() {
  const skin = std(0xE2A77B, { roughness: .65 });
  const g = new THREE.Group();
  const palm = new THREE.Mesh(new THREE.BoxGeometry(1.1, .36, 1.2), skin); palm.castShadow = true; g.add(palm);
  const sleeve = new THREE.Mesh(new THREE.BoxGeometry(1.2, .55, 1.6), std(0xffffff, { roughness: .8 })); sleeve.position.set(0, 0, 1.4); g.add(sleeve);
  const fingers = [];
  for (let i = 0; i < 4; i++) {
    const f1 = new THREE.Group(); f1.position.set(-.41 + i * .275, 0, -.6); g.add(f1);
    const s1 = new THREE.Mesh(new THREE.BoxGeometry(.24, .3, .5), skin); s1.position.z = -.25; s1.castShadow = true; f1.add(s1);
    const f2 = new THREE.Group(); f2.position.z = -.5; f1.add(f2);
    const s2 = new THREE.Mesh(new THREE.BoxGeometry(.23, .28, .42), skin); s2.position.z = -.2; s2.castShadow = true; f2.add(s2);
    fingers.push([f1, f2]);
  }
  const th = new THREE.Group(); th.position.set(-.6, 0, -.1); g.add(th);
  const ts = new THREE.Mesh(new THREE.BoxGeometry(.28, .3, .6), skin); ts.position.set(-.1, 0, -.25); ts.rotation.y = .5; th.add(ts);
  g.userData = {
    fingers, th,
    pose(curl = 0, point = 0) { // curl 0 open..1 fist ; point: index stays straight
      fingers.forEach((f, i) => { const c = (i === 0 ? curl * (1 - point) : curl); f[0].rotation.x = -c * 1.25; f[1].rotation.x = -c * 1.35; });
      th.rotation.y = -curl * .9; th.rotation.x = -curl * .4;
    }
  };
  return g;
}

/* ---------- textures ---------- */
export function sunburstTex(c1 = '#FFE9A6', c2 = '#FFF7DC') {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d');
  x.fillStyle = c2; x.fillRect(0, 0, 1024, 1024);
  x.translate(512, 512); x.fillStyle = c1;
  for (let i = 0; i < 24; i++) { x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 900, i * Math.PI / 12, i * Math.PI / 12 + Math.PI / 24); x.fill(); }
  const gr = x.createRadialGradient(0, 0, 60, 0, 0, 560); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.45, 'rgba(255,255,255,.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = gr; x.fillRect(-512, -512, 1024, 1024);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function screenTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 320; const x = c.getContext('2d');
  x.fillStyle = '#d8ecff'; x.fillRect(0, 0, 512, 320); x.fillStyle = '#5b8de0'; x.fillRect(0, 0, 512, 34);
  x.fillStyle = '#9fc0ee'; for (let i = 0; i < 6; i++) x.fillRect(30, 60 + i * 38, 200 + (i * 53) % 220, 16);
  x.fillStyle = '#ff9f6b'; x.fillRect(330, 70, 150, 110);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function skyTex() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#7fc4ff'); g.addColorStop(1, '#dff1ff'); x.fillStyle = g; x.fillRect(0, 0, 256, 512);
  x.fillStyle = 'rgba(255,255,255,.9)'; for (const [a, b, r] of [[60, 140, 34], [100, 130, 42], [140, 145, 30], [190, 300, 26], [220, 290, 34]]) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); }
  x.fillStyle = '#a9c7d9'; for (let i = 0; i < 6; i++) x.fillRect(i * 44, 380 - (i * 37) % 90, 40, 200);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/* ---------- butter STICK squishy with printed label ---------- */
function labelTex(kind, w, h, side) {
  const c = document.createElement('canvas'); c.width = 1400; c.height = Math.round(1400 * h / w); const x = c.getContext('2d');
  x.fillStyle = '#FAEA9C'; x.fillRect(0, 0, c.width, c.height);
  const H2 = c.height, blue = '#1E5BB8';
  x.fillStyle = blue; x.textBaseline = 'alphabetic';
  if (side === 'end') { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
  const big = kind === 'jumbo';
  x.font = `600 ${H2 * .11}px KE`; x.fillText('SALTED', c.width * .50, H2 * .36);
  x.font = `${H2 * .36}px K`; x.save(); x.translate(c.width * .44, H2 * .70); x.scale(1.25, 1); x.fillText('BUTTER', 0, 0); x.restore();
  x.font = `${H2 * .24}px K`; x.fillText(big ? '14oz.' : '4oz.', c.width * .05, H2 * .62);
  x.font = `500 ${H2 * .09}px KE`; x.fillText(big ? 'NET WT. (413 G)' : 'NET WT. (113 G)', c.width * .05, H2 * .80);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export function makeStick(kind = 'small') {
  const d = kind === 'jumbo' ? { sx: 3.7, sy: 1.25, sz: 1.15, r: .16 } : { sx: 2.7, sy: .76, sz: .76, r: .1 };
  const pm = map => new THREE.MeshPhysicalMaterial({ color: 0xffffff, map, roughness: .5, sheen: .4, sheenColor: new THREE.Color(0xfff6d0), clearcoat: .15, clearcoatRoughness: .6 });
  const face = pm(labelTex(kind, d.sx, d.sy, 'face')), top = pm(labelTex(kind, d.sx, d.sz, 'face')), end = pm(labelTex(kind, 1, 1, 'end'));
  const mats = [end, end, top, end, face, face];
  const g = makeButter({ ...d, curl: false, ridge: false, mats });
  g.userData.kind = kind; return g;
}
export function makeBag() {
  const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: 0xF7A8C4, roughness: .8, side: THREE.DoubleSide });
  const W2 = 3.4, H2 = 2.2, D = 1.4;
  const wall = (w, h, x, y, z, ry) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.rotation.y = ry; p.castShadow = p.receiveShadow = true; g.add(p); };
  wall(W2, H2, 0, H2 / 2, D / 2, 0); wall(W2, H2, 0, H2 / 2, -D / 2, 0); wall(D, H2, W2 / 2, H2 / 2, 0, Math.PI / 2); wall(D, H2, -W2 / 2, H2 / 2, 0, Math.PI / 2);
  const bot = new THREE.Mesh(new THREE.PlaneGeometry(W2, D), m); bot.rotation.x = -Math.PI / 2; bot.position.y = .02; g.add(bot);
  for (const z of [D / 2, -D / 2]) { const hd = new THREE.Mesh(new THREE.TorusGeometry(.7, .07, 8, 24, Math.PI), new THREE.MeshStandardMaterial({ color: 0xE77FA6 })); hd.position.set(0, H2, z); g.add(hd); }
  const pocket = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .9), new THREE.MeshStandardMaterial({ color: 0xF48FB6 })); pocket.position.set(0, .9, D / 2 + .01); g.add(pocket);
  return g;
}
export function makePen() {
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 1.3, 12), new THREE.MeshStandardMaterial({ color: 0x3B82F6 })); g.add(b);
  const c = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .25, 10), new THREE.MeshStandardMaterial({ color: 0xdddddd, metalness: .6, roughness: .3 })); c.position.y = .75; g.add(c); g.userData.click = c;
  return g;
}
export function makeKnife() {
  const g = new THREE.Group();
  const bl = new THREE.Mesh(new THREE.BoxGeometry(1.2, .03, .28), new THREE.MeshStandardMaterial({ color: 0xd9dde3, metalness: .8, roughness: .25 })); bl.position.x = .6; g.add(bl);
  const h = new THREE.Mesh(new THREE.BoxGeometry(.9, .14, .2), new THREE.MeshStandardMaterial({ color: 0x8a5a33 })); h.position.x = -.45; g.add(h);
  return g;
}
