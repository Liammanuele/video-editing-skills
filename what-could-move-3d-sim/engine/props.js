// Props for "what could lift an elephant": grid stage, elephant, pickup, balloons, people, strongman, drones, Chinook, log, football fields, 3D labels
import { model, BAL, BCOL, balloonMat } from './models.js';
import { THREE, RoundedBoxGeometry, mergeGeometries, std, emis, canvasTex, redraw, softTex, cloudTex, rng, lights, skyDome, setFog, clamp, lerp, ease, D2R, colorize, Mat } from './core3.js';
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
const mesh = (g, m, cast = true) => { const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = true; return o; };

// ---------- stage: light-blue floor with white grid, bright sky, clouds ----------
let GRID = null;
function gridTex() {
  if (GRID) return GRID;
  GRID = canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#62b9f2'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3; for (let i = 0; i <= 4; i++) { const p = i * w / 4; c.beginPath(); c.moveTo(p, 0); c.lineTo(p, h); c.moveTo(0, p); c.lineTo(w, p); c.stroke(); }
    c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 9; c.beginPath(); c.moveTo(0, 2); c.lineTo(w, 2); c.moveTo(2, 0); c.lineTo(2, h); c.stroke();
  });
  GRID.wrapS = GRID.wrapT = THREE.RepeatWrapping; GRID.anisotropy = 8; return GRID;
}
export function stage(G, o = {}) {
  const t = gridTex().clone(); t.needsUpdate = true; t.repeat.set(200, 200);   // one tile = 10 m, minor lines 2.5 m
  const fl = mesh(new THREE.PlaneGeometry(2000, 2000), std('#ffffff', { map: t }), false); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; G.add(fl);
  skyDome(G, { top: '#1f6fcf', mid: '#5aa8ec', bot: '#d4ecfb', sunDir: [.5, .45, -.6], sunCol: '#fff4dc', sunK: .5, midH: .06 });
  const r = rng(o.seed || 7);
  for (let i = 0; i < 26; i++) {   // flat cloud banks low on the horizon
    const a = r() * Math.PI * 2, d = 330 + r() * 120, y = 25 + r() * 70, s = 120 + r() * 160;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s * .45), new THREE.MeshBasicMaterial({ map: cloudTex(1 + (i % 5)), color: '#ffffff', transparent: true, opacity: .75 + r() * .25, depthWrite: false, fog: false }));
    m.position.set(Math.cos(a) * d, y, Math.sin(a) * d); m.lookAt(0, y, 0); m.renderOrder = -5; G.add(m);
  }
  const L = lights(G, { sky: '#cfe9ff', ground: '#6aa8d8', hemi: 1.25, key: '#fff3e0', keyI: 2.4, keyPos: o.keyPos || [14, 26, 10], keyTgt: o.keyTgt || [0, 0, 0], fill: '#bfe0ff', fillI: .55, fillPos: [-10, 8, -6], shadowSize: o.shadowSize || 14, shadowFar: 120 });
  setFog('#c4e3fa', o.fogNear ?? 70, o.fogFar ?? 380);
  return L;
}

// ---------- green "x-ray" highlight on any group (fades with k) ----------
export function prepHL(root) { root.traverse(m => { if (m.isMesh && m.material && m.material.color && !m.userData.noHL) { m.material = m.material.clone(); m.userData.c0 = m.material.color.clone(); } }); }
const GREEN = new THREE.Color('#39e75f');
export function hl(root, k) {
  root.traverse(m => { if (!m.userData.c0) return; m.material.color.copy(m.userData.c0).lerp(GREEN, k * .75); if (m.material.emissive) m.material.emissive.copy(GREEN).multiplyScalar(k * .42); });
}

// ---------- elephant: rigged GLB (faces +X, feet at y=0, 3.1 m tall), idle animation + bendable trunk bones ----------
const CURL = [.6, .6, .3, -.6, -1.2, -1.4];          // per trunk bone (base -> tip), local z: J-hook that cradles a log
export function elephant(o = {}) {
  const m = model('elephant'); const clip = m.clips[0], act = m.mixer.clipAction(clip); act.play();
  const nose = [1, 2, 3, 4, 5, 6].map(i => m.bones['BN_Nose_0' + i + '_0' + (16 + i)]);
  let curl = o.curl || 0; const q = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1), ph = o.phase ?? Math.random() * 3;
  const anim = new Set(clip.tracks.map(tr => tr.name.split('.')[0])), q0 = nose.map(b => b.quaternion.clone());
  function tick(t) { m.mixer.setTime((t + ph) % clip.duration); nose.forEach((b, i) => (anim.has(b.name) ? b.quaternion : b.quaternion.copy(q0[i])).multiply(q.setFromAxisAngle(Z, curl * .5 * CURL[i]))); }
  m.root.userData.tick = tick; tick(0);
  // green highlight on the trunk only: tint by the skin weights of the six trunk bones
  const U = { uHL: { value: 0 } }; let sk = null; m.inner.traverse(o => { if (o.isSkinnedMesh) sk = o; });
  if (o.trunkHL && sk) { const ids = nose.map(b => sk.skeleton.bones.indexOf(b)); const mat = sk.material.clone(); sk.material = mat;
    mat.onBeforeCompile = (sh) => { sh.uniforms.uHL = U.uHL;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vNose;').replace('#include <skinning_vertex>', '#include <skinning_vertex>\n vNose = 0.; ' + ['x', 'y', 'z', 'w'].map(c => ids.map(id => `if (abs(skinIndex.${c} - ${id}.) < .5) vNose += skinWeight.${c};`).join(' ')).join(' '));
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vNose; uniform float uHL;').replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.22,.9,.37), clamp(vNose,0.,1.) * uHL * .85);').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vec3(.22,.9,.37) * clamp(vNose,0.,1.) * uHL * .35;'); };
    mat.customProgramCacheKey = () => 'trunkHL'; }
  return { root: m.root, m, setHL(k) { U.uHL.value = k; }, setTrunk(u) { curl = u; }, tip() { m.root.updateMatrixWorld(true); return nose[5].getWorldPosition(new THREE.Vector3()); }, nose };
}

// ---------- pickups: Toyota Hilux (white) and a red Toyota pickup, both 5 m-class, ~2 t ----------
export function pickup(kind = 'hilux') { return model(kind === 'red' ? 'redtruck' : 'hilux').root; }

// ---------- balloons: real latex balloon mesh (models.js BAL), instanced; top of balloon at the instance origin ----------
export { BCOL };
export function balloon(col = '#e8202a') { const m = mesh(BAL.hi, balloonMat()); m.material.color.set(col); return m; }
const _d = new THREE.Object3D(), _c = new THREE.Color();
// cloud of n balloons in an ellipsoid around c; order = bottom-centre outward (for "count up"); LOD by camera distance
export function balloonCloud(G, n, c, R, seed = 5) {
  const r = rng(seed), list = [];
  for (let i = 0; i < n; i++) { const u = r() * 2 - 1, a = r() * Math.PI * 2, q = Math.sqrt(1 - u * u), sh = Math.pow(r(), .25); list.push([c[0] + Math.cos(a) * q * R[0] * sh, c[1] + u * R[1] * sh, c[2] + Math.sin(a) * q * R[2] * sh, r()]); }
  list.sort((p, q) => (p[1] - c[1] + R[1]) / R[1] + Math.hypot(p[0] - c[0], p[2] - c[2]) / R[0] * .6 - ((q[1] - c[1] + R[1]) / R[1] + Math.hypot(q[0] - c[0], q[2] - c[2]) / R[0] * .6));
  const m = new THREE.InstancedMesh(BAL.mid, balloonMat(), n);
  list.forEach(([x, y, z, k], i) => { _d.position.set(x, y + BAL.h / 2, z); _d.rotation.set((k - .5) * .5, k * 6, (k - .5) * .4); _d.scale.setScalar(.92 + k * .16); _d.updateMatrix(); m.setMatrixAt(i, _d.matrix); m.setColorAt(i, _c.set(BCOL[Math.floor(k * 997) % BCOL.length])); });
  m.castShadow = true; G.add(m); m.userData.pts = list; return m;
}
// one flat layer of balloons over a rectangle (cx, cz, w along x, d along z), split into strips along z for culling + LOD + a fill wave
export function balloonLayer(G, cx, cz, w, d, step = .28, seed = 3) {
  const r = rng(seed), nx = Math.floor(w / step), nz = Math.floor(d / step), SZ = 16, strips = [];
  for (let s = 0; s < SZ; s++) {
    const z0 = Math.floor(nz * s / SZ), z1 = Math.floor(nz * (s + 1) / SZ), n = nx * (z1 - z0);
    const hi = new THREE.InstancedMesh(BAL.mid, balloonMat(), n), lo = new THREE.InstancedMesh(BAL.lo, balloonMat(), n); let i = 0;
    for (let iz = z0; iz < z1; iz++) for (let ix = 0; ix < nx; ix++) { const k = r(); _d.position.set(cx - w / 2 + (ix + .5 + (iz % 2) * .5) * step + (k - .5) * .05, BAL.h * .92 + k * .05, cz + d / 2 - (iz + .5) * step); _d.rotation.set((k - .5) * .7, k * 9, (r() - .5) * .7); _d.scale.setScalar(.95 + k * .1); _d.updateMatrix(); hi.setMatrixAt(i, _d.matrix); lo.setMatrixAt(i, _d.matrix); _c.set(BCOL[Math.floor(r() * BCOL.length)]); hi.setColorAt(i, _c); lo.setColorAt(i, _c); i++; }
    for (const m of [hi, lo]) { m.computeBoundingSphere(); m.receiveShadow = true; G.add(m); }
    strips.push({ hi, lo, n, zc: cz + d / 2 - (z0 + z1) / 2 * step, zTop: cz + d / 2 - z0 * step, zBot: cz + d / 2 - z1 * step });
  }
  // fill: 0..1 wave from +z edge to -z edge; cam: camera position for LOD
  return { strips, n: strips.reduce((a, s) => a + s.n, 0), update(fill, cam) {
    const zf = cz + d / 2 - fill * d * 1.0001;
    for (const s of strips) { const f = clamp((s.zTop - zf) / (s.zTop - s.zBot), 0, 1), c = Math.round(f * s.n);
      const dist = Math.hypot(cam.x - cx, cam.y, cam.z - s.zc) - Math.max(w, d / SZ) * .5; const useHi = dist < 30;
      s.hi.visible = useHi && c > 0; s.lo.visible = !useHi && c > 0; s.hi.count = s.lo.count = c; } } };
}
// bundle of straight lines from many points to one anchor
export function strings(G, from, to, col = '#ffffff', a = .7) {
  const p = []; for (const f of from) p.push(f[0], f[1], f[2], to[0], to[1], to[2]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: a })); G.add(l); return l;
}
export function lines(G, pairs, col = '#ff4d6d', a = .85) {
  const p = []; for (const [f, t] of pairs) p.push(...f, ...t);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: a })); G.add(l); return l;
}

// ---------- people (stylised mannequin, faces +Z, feet at y=0, 1.75 m) ----------
// pose: { sh:[rx,rz] shoulder (deg, rx<0 raises forward/up), el: elbow bend, hip: forward bend of legs, kn: knee, lean: torso pitch }
export function person(o = {}) {
  const c = Object.assign({ skin: '#f0c9a4', shirt: '#2f6fd8', pants: '#2b3446', shoe: '#1d1d22', hair: '#2a1d16' }, o.colors || {});
  const bw = o.bulk || 1, root = new THREE.Group(), hips = new THREE.Group(); hips.position.y = .92; root.add(hips);
  const M = {}; for (const k in c) M[k] = std(c[k]);
  const torso = new THREE.Group(); hips.add(torso);
  const ch = mesh(new RoundedBoxGeometry(.42 * bw, .56, .25 * Math.sqrt(bw), 3, .1), o.shirtless ? M.skin : M.shirt); ch.position.y = .31; torso.add(ch);
  if (o.shirtless) { const sh = mesh(new RoundedBoxGeometry(.4 * bw, .2, .26 * Math.sqrt(bw), 2, .08), M.pants); sh.position.y = .02; torso.add(sh); }
  const neck = mesh(new THREE.CylinderGeometry(.055 * bw, .06 * bw, .1, 10), M.skin); neck.position.y = .63; torso.add(neck);
  const head = new THREE.Group(); head.position.y = .79; torso.add(head);
  const hd = mesh(new THREE.SphereGeometry(.125, 20, 14), M.skin); hd.scale.set(1, 1.12, 1.02); head.add(hd);
  if (!o.bald) { const hr = mesh(new THREE.SphereGeometry(.13, 20, 12, 0, Math.PI * 2, 0, Math.PI * .5), M.hair); hr.position.set(0, .02, -.01); hr.scale.set(1.02, 1.1, 1.04); head.add(hr); }
  for (const s of [1, -1]) { const e = mesh(new THREE.SphereGeometry(.017, 8, 6), std('#151515'), false); e.position.set(s * .045, .02, .118); head.add(e); }
  const limb = (r0, r1, len, m) => { const g = new THREE.Group(); const l = mesh(new THREE.CylinderGeometry(r0, r1, len, 12), m); l.position.y = -len / 2; g.add(l); const j = mesh(new THREE.SphereGeometry(r1, 10, 8), m); j.position.y = -len; g.add(j); return g; };
  const arms = [], legs = [];
  for (const s of [1, -1]) {
    const sh = limb(.055 * bw, .048 * bw, .3, o.shirtless ? M.skin : M.shirt); sh.position.set(s * (.25 * bw), .54, 0); torso.add(sh);
    const sj = mesh(new THREE.SphereGeometry(.062 * bw, 10, 8), o.shirtless ? M.skin : M.shirt); sh.add(sj);
    const el = limb(.046 * bw, .04 * bw, .27, M.skin); el.position.y = -.3; sh.add(el);
    const hn = mesh(new THREE.SphereGeometry(.05 * Math.sqrt(bw), 10, 8), M.skin); hn.position.y = -.3; el.add(hn);
    arms.push({ sh, el, s });
    const th = limb(.08 * Math.sqrt(bw), .065 * Math.sqrt(bw), .44, o.shirtless ? M.skin : M.pants); th.position.set(s * .1, 0, 0); hips.add(th);
    const kn = limb(.062 * Math.sqrt(bw), .05, .42, o.shirtless ? M.skin : M.pants); kn.position.y = -.44; th.add(kn);
    const ft = mesh(new RoundedBoxGeometry(.1, .07, .22, 2, .03), M.shoe); ft.position.set(0, -.44, .05); kn.add(ft);
    legs.push({ th, kn, ft });
  }
  if (o.shirtless) { const sh = mesh(new RoundedBoxGeometry(.34 * bw, .22, .24, 2, .06), M.pants); sh.position.y = -.06; hips.add(sh); }
  function pose(p) {
    const P = Object.assign({ sh: [0, 8], el: 10, hip: 0, kn: 0, lean: 0, head: 0 }, p);
    torso.rotation.x = P.lean * D2R; head.rotation.x = P.head * D2R;
    for (const a of arms) { a.sh.rotation.set(P.sh[0] * D2R, 0, a.s * P.sh[1] * D2R); a.el.rotation.x = -P.el * D2R; }
    for (const l of legs) { l.th.rotation.x = -P.hip * D2R; l.kn.rotation.x = P.kn * D2R; l.ft.rotation.x = (P.hip - P.kn) * D2R; }
    // keep feet on the floor: drop hips by the leg's lost height
    const a = P.hip * D2R, b = (P.hip - P.kn) * D2R; hips.position.y = .92 - (.88 - (.44 * Math.cos(a) + .42 * Math.cos(b)));
  }
  pose(o.pose || {});
  return { root, pose, hands: arms.map(a => a.el), head };
}
// bake a posed person into one vertex-coloured geometry (for crowds)
export function bake(root) {
  root.updateMatrixWorld(true); const gs = [];
  root.traverse(m => { if (!m.isMesh) return; const g = m.geometry.clone().toNonIndexed(); g.applyMatrix4(m.matrixWorld); for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); colorize(g, m.material.color); gs.push(g); });
  return mergeGeometries(gs);
}
export function crowd(G, geo, places) {   // places: [[x,z,rotY,scale],...]
  const m = new THREE.InstancedMesh(geo, Mat({ vertexColors: true }), places.length), d = new THREE.Object3D();
  places.forEach(([x, z, ry, s = 1, y = 0], i) => { d.position.set(x, y, z); d.rotation.set(0, ry, 0); d.scale.setScalar(s); d.updateMatrix(); m.setMatrixAt(i, d.matrix); });
  m.castShadow = true; m.receiveShadow = true; G.add(m); return m;
}

// ---------- strongman + barbell ----------
export function strongman() { return person({ bulk: 1.65, shirtless: true, bald: true, colors: { skin: '#d9a179', pants: '#16161a', shoe: '#c23b2b' } }); }
export function barbell() { const b = model('barbell').root; return b; }

// ---------- heavy-lift drone: DJI Matrice 300 RTK GLB scaled up to a 2.4 m cargo quad; spinning props shown as blur discs ----------
let DR = null;
function prepDrone() {
  if (DR) return DR; const m = model('matrice'); m.root.updateMatrixWorld(true);
  const pts = [], v = new THREE.Vector3(); m.root.traverse(o => { if (o.isMesh && o.visible && /Copper/.test(o.name)) { const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i += 7) pts.push(v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).clone()); } });
  const c = pts.reduce((a, p) => a.add(p), new THREE.Vector3()).divideScalar(pts.length), Q = [0, 1, 2, 3].map(() => ({ s: new THREE.Vector3(), n: 0, r: 0 }));
  for (const p of pts) { const q = Q[(p.x > c.x ? 1 : 0) + (p.z > c.z ? 2 : 0)]; q.s.add(p); q.n++; }
  for (const q of Q) q.s.divideScalar(Math.max(1, q.n)); for (const p of pts) { const q = Q[(p.x > c.x ? 1 : 0) + (p.z > c.z ? 2 : 0)]; q.r = Math.max(q.r, Math.hypot(p.x - q.s.x, p.z - q.s.z)); }
  // decimated, vertex-coloured copy for big fleets (vertex clustering on a 2.5 cm grid)
  const cell = .025, map = new Map(), P = [], C = [], I = [], col = new THREE.Color();
  m.root.traverse(o => { if (!o.isMesh || !o.visible) return; const g = o.geometry, pa = g.attributes.position, idx = g.index; col.copy(o.material.color || col.set('#888')); if (o.material.map) col.multiplyScalar(.55);
    const loc = new Int32Array(pa.count); for (let i = 0; i < pa.count; i++) { v.fromBufferAttribute(pa, i).applyMatrix4(o.matrixWorld); const k = Math.round(v.x / cell) + ',' + Math.round(v.y / cell) + ',' + Math.round(v.z / cell) + ',' + o.material.uuid.slice(0, 4); let j = map.get(k); if (j === undefined) { j = P.length / 3; map.set(k, j); P.push(Math.round(v.x / cell) * cell, Math.round(v.y / cell) * cell, Math.round(v.z / cell) * cell); C.push(col.r, col.g, col.b); } loc[i] = j; }
    const n = idx ? idx.count : pa.count; for (let t = 0; t < n; t += 3) { const a = loc[idx ? idx.getX(t) : t], b = loc[idx ? idx.getX(t + 1) : t + 1], cc = loc[idx ? idx.getX(t + 2) : t + 2]; if (a !== b && b !== cc && a !== cc) I.push(a, b, cc); } });
  const lo = new THREE.BufferGeometry(); lo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); lo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); lo.setIndex(I); lo.computeVertexNormals(); lo.userData.keep = true;
  DR = { rotors: Q.map(q => [q.s.x, q.s.y + .02, q.s.z, .52]), lo, tris: I.length / 3 }; console.log('drone lo tris', DR.tris, 'rotors', JSON.stringify(DR.rotors.map(r => r.map(x => +x.toFixed(2))))); return DR;
}
export function rotorDiscs(n, r = .7) { const g = new THREE.CircleGeometry(r, 32); g.rotateX(-Math.PI / 2); g.userData.keep = false; return new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: '#d8e4ee', transparent: true, opacity: .28, depthWrite: false, side: THREE.DoubleSide }), n); }
export function drone() { const D = prepDrone(), g = new THREE.Group(); g.add(model('matrice').root); const d = rotorDiscs(4, D.rotors[0][3]), o = new THREE.Object3D(); D.rotors.forEach((p, i) => { o.position.set(p[0], p[1], p[2]); o.updateMatrix(); d.setMatrixAt(i, o.matrix); }); g.add(d); return g; }
export function droneFleet(G, places) {
  const D = prepDrone(), m = new THREE.InstancedMesh(D.lo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .2 }), places.length), rd = rotorDiscs(places.length * 4, D.rotors[0][3]), d = new THREE.Object3D(), o = new THREE.Object3D();
  const set = (i, p) => { d.position.set(...p); d.updateMatrix(); m.setMatrixAt(i, d.matrix); D.rotors.forEach((q, j) => { o.position.set(p[0] + q[0], p[1] + q[1], p[2] + q[2]); o.updateMatrix(); rd.setMatrixAt(i * 4 + j, o.matrix); }); };
  places.forEach((p, i) => set(i, p)); m.castShadow = true; G.add(m, rd);
  return { m, rd, set, done() { m.instanceMatrix.needsUpdate = true; rd.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); rd.computeBoundingSphere(); } };
}
export function crate() { const b = model('box').root; b.scale.setScalar(1.3); return b; }   // 70 cm cardboard parcel

// ---------- CH-47 Chinook GLB (faces +X, 30 m over rotors), rotors spin about their hubs ----------
export function chinook() { const m = model('chinook'); const ys = m.size.y; return { root: m.root, spin: m.spin, m, hook: V(0, .6, 0) }; }

// ---------- log: scanned mossy tree log (3.4 m) ----------
export function log() { return model('log').root; }
// ---------- football field: drone-scanned pitch, clipped to a rectangle so copies can sit side by side ----------
let FLAT = null;
export function field(x, z, hw = 37, hl = 51.6) {
  if (!FLAT) {   // flatten the drone scan onto y = 0 (drops scanned goal/bench blobs and terrain dips below the floor)
    const f = model('field'); f.root.updateMatrixWorld(true); let src = null; f.root.traverse(o => { if (o.isMesh) src = o; });
    const g = src.geometry.clone(); g.applyMatrix4(src.matrixWorld); const pa = g.attributes.position; for (let i = 0; i < pa.count; i++) pa.setY(i, 0); g.computeVertexNormals(); g.userData.keep = true;
    FLAT = { g, mat: src.material };
  }
  const mat = FLAT.mat.clone(); mat.roughness = .95; mat.color.setScalar(.72); mat.side = THREE.DoubleSide;
  const cx = x + 1.1, cz = z + 1;
  mat.clippingPlanes = [new THREE.Plane(new THREE.Vector3(1, 0, 0), -(cx - hw)), new THREE.Plane(new THREE.Vector3(-1, 0, 0), cx + hw), new THREE.Plane(new THREE.Vector3(0, 0, 1), -(cz - hl)), new THREE.Plane(new THREE.Vector3(0, 0, -1), cz + hl)];
  const m = new THREE.Mesh(FLAT.g, mat); m.position.set(x, .03, z); m.receiveShadow = true;
  return m;
}

// ---------- 3D label (billboard sprite, glowing salmon text, e.g. "1732 years") ----------
export function label(G, text, pos, height, o = {}) {
  const col = o.col || '#ffd2bd', glow = o.glow || '#ff6a3d', WW = 1024, HH = 300;
  const tex = canvasTex(WW, HH, (c, w, h, s = text) => { c.font = `700 ${o.size || 190}px Kanit`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.shadowColor = 'rgba(40,10,0,.35)'; c.shadowBlur = 8; c.shadowOffsetY = 5; c.lineWidth = 16; c.strokeStyle = '#ffffff'; c.strokeText(s, w / 2, h / 2 + 10);
    c.shadowColor = 'transparent'; c.fillStyle = o.fill || '#ff5f2e'; c.fillText(s, w / 2, h / 2 + 10); });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: o.depthTest ?? false, fog: false, toneMapped: false }));
  sp.scale.set(height * WW / HH, height, 1); sp.position.set(...pos); sp.renderOrder = 20; G.add(sp);
  let last = text; return { sp, set(s) { if (s !== last) { redraw(tex, s); last = s; } }, alpha(a) { sp.material.opacity = a; sp.visible = a > .01; } };
}
// dimension line in 3D (vertical), green-white
export function measure(G, a, b, col = '#c8ffb8') { const g = new THREE.BufferGeometry().setFromPoints([V(...a), V(...b)]); const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: col, depthTest: false, transparent: true })); l.renderOrder = 19; G.add(l); return l; }

// ---------- rigged humans (any Mixamo-style rig): pose by aiming bones along world directions ----------
// character faces +Z in its own space; P = { spine:[x,y,z], head:[..], armL:[upper, fore], armR:[..], legL:[thigh, shin], legR:[..], hipY }
const RIGS = [
  { hips: 'Hips', spine: 'Spine', neck: 'Neck', head: 'Head', armL: 'LeftArm', foreL: 'LeftForeArm', handL: 'LeftHand', armR: 'RightArm', foreR: 'RightForeArm', handR: 'RightHand', legL: 'LeftUpLeg', shinL: 'LeftLeg', footL: 'LeftFoot', toeL: 'LeftToeBase', legR: 'RightUpLeg', shinR: 'RightLeg', footR: 'RightFoot', toeR: 'RightToeBase' },
  { hips: 'Hips', spine: 'Spine', neck: 'Neck', head: 'Head', armL: 'Upper_Arm_L', foreL: 'Lower_Arm_L', handL: 'Hand_L', armR: 'Upper_Arm_R', foreR: 'Lower_Arm_R', handR: 'Hand_R', legL: 'Upper_Leg_L', shinL: 'Lower_Leg_L', footL: 'Foot_L', toeL: 'Toes_L', legR: 'Upper_Leg_R', shinR: 'Lower_Leg_R', footR: 'Foot_R', toeR: 'Toes_R' },
  { hips: 'hip', spine: 'abdomenLower', neck: 'neckLower', head: 'head', armL: 'lShldrBend', foreL: 'lForearmBend', handL: 'lHand', armR: 'rShldrBend', foreR: 'rForearmBend', handR: 'rHand', legL: 'lThighBend', shinL: 'lShin', footL: 'lFoot', toeL: 'lToe', legR: 'rThighBend', shinR: 'rShin', footR: 'rFoot', toeR: 'rToe' },
];
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _m = new THREE.Matrix4();
function findBones(inner) { const by = {}; inner.traverse(o => { if (o.isBone) by[o.name.replace(/_\d+$/, '').replace(/^mixamorig:?/, '')] = o; });
  for (const R of RIGS) { if (by[R.armL] && by[R.legL]) { const B = {}; for (const k in R) B[k] = by[R[k]]; return B; } } throw new Error('unknown rig'); }
// rotate bone so that (bone -> child) points along world dir d
function aim(bone, child, d) {
  bone.updateMatrixWorld(true); bone.getWorldPosition(_a); child.getWorldPosition(_b); _b.sub(_a).normalize();
  _q.setFromUnitVectors(_b, _a.copy(d).normalize());                       // world-space delta
  bone.parent.getWorldQuaternion(_q2); const pinv = _q2.clone().invert();
  bone.getWorldQuaternion(_q2); _q2.premultiply(_q); bone.quaternion.copy(pinv.multiply(_q2)); bone.updateMatrixWorld(true);
}
export function human(kind = 'soldier', o = {}) {
  const m = model(kind), B = findBones(m.inner), rest = {}; for (const k in B) rest[k] = B[k].quaternion.clone();
  const face = new THREE.Group(); face.add(m.root);                   // m.root faces +Z already
  const W = (v) => { const r = new THREE.Vector3(...v); return r.applyQuaternion(face.getWorldQuaternion(new THREE.Quaternion())); };
  const hipY0 = (() => { m.root.updateMatrixWorld(true); return B.hips.getWorldPosition(new THREE.Vector3()).y; })();
  function pose(P) {
    for (const k in B) B[k].quaternion.copy(rest[k]);
    face.updateMatrixWorld(true);
    const Q = Object.assign({ spine: [0, 1, 0], head: [0, 1, .05], armL: [.12, -1, 0], foreL: [.1, -1, .15], armR: [-.12, -1, 0], foreR: [-.1, -1, .15], legL: [.04, -1, 0], shinL: [0, -1, -.02], legR: [-.04, -1, 0], shinR: [0, -1, -.02] }, P);
    if (B.spine && B.neck) aim(B.spine, B.neck, W(Q.spine));
    if (B.neck && B.head) aim(B.neck, B.head, W(Q.head));
    for (const s of ['L', 'R']) {
      aim(B['arm' + s], B['fore' + s], W(Q['arm' + s])); aim(B['fore' + s], B['hand' + s], W(Q['fore' + s]));
      aim(B['leg' + s], B['shin' + s], W(Q['leg' + s])); aim(B['shin' + s], B['foot' + s], W(Q['shin' + s]));
      if (B['foot' + s] && B['toe' + s]) aim(B['foot' + s], B['toe' + s], W(Q['foot' + s] || [0, -.25, 1]));
    }
    // feet back on the floor
    m.root.position.y = 0; face.updateMatrixWorld(true);
    const fy = Math.min(B.footL.getWorldPosition(_a).y, B.footR.getWorldPosition(_b).y), gy = face.getWorldPosition(new THREE.Vector3()).y;
    m.root.position.y = -(fy - gy) + .08 * m.k * 0 + (o.footH ?? .085);
    face.updateMatrixWorld(true);
  }
  pose({});
  const hand = (s) => B['hand' + s].getWorldPosition(new THREE.Vector3());
  return { root: face, m, B, pose, hands: () => hand('L').add(hand('R')).multiplyScalar(.5) };
}
// bake a posed skinned character into static geometry per material (for instanced crowds)
export function bakeHuman(h) {
  h.root.updateMatrixWorld(true); const parts = []; const inv = new THREE.Matrix4().copy(h.root.matrixWorld).invert();
  h.root.traverse(o => { if (!o.isSkinnedMesh) return; const g = o.geometry, pos = g.attributes.position, out = new Float32Array(pos.count * 3), v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); o.applyBoneTransform(i, v); v.applyMatrix4(o.matrixWorld).applyMatrix4(inv); out.set([v.x, v.y, v.z], i * 3); }
    const ng = new THREE.BufferGeometry(); ng.setAttribute('position', new THREE.BufferAttribute(out, 3)); if (g.attributes.uv) ng.setAttribute('uv', g.attributes.uv); if (g.index) ng.setIndex(g.index); ng.computeVertexNormals();
    parts.push({ geo: ng, mat: o.material }); });
  return parts;
}
export function crowdOf(G, parts, places) {   // places: [[x,z,rotY,scale,y]]
  const d = new THREE.Object3D(); return parts.map(({ geo, mat }) => { const m = new THREE.InstancedMesh(geo, mat, places.length);
    places.forEach(([x, z, ry, s = 1, y = 0], i) => { d.position.set(x, y, z); d.rotation.set(0, ry, 0); d.scale.setScalar(s); d.updateMatrix(); m.setMatrixAt(i, d.matrix); });
    m.castShadow = true; m.receiveShadow = true; m.computeBoundingSphere(); G.add(m); return m; });
}
