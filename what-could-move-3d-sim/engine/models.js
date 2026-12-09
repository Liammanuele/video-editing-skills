// Real downloaded GLB models (Sketchfab / Objaverse, CC-BY — see CREDITS.txt), preloaded once, cloned per shot.
// Every model is normalised: faces +X, centred on x/z, feet at y = 0, real-world metres.
import { THREE, scene, renderer, mergeGeometries } from './core3.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { SimplifyModifier } from 'three/addons/modifiers/SimplifyModifier.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

// size: [axis, metres] measured after rotation (or k: fixed scale); rot: [rx, ry, rz, order] applied first; hide: mesh names to drop
export const DEF = {
  elephant: { f: 'elephant_a8e7e10f.glb', size: ['y', 3.1], opaque: true },
  hilux: { f: 'pickup_0234ebed.glb', rot: [0, Math.PI / 2, 0], size: ['x', 5.26] },
  redtruck: { f: 'pickup_cad83751.glb', rot: [0, Math.PI / 2, 0], size: ['x', 4.7], lit: true, robust: true },
  chinook: { f: 'chinook_0b76d30d.glb', rot: [0, -.462, 0], size: ['x', 30] },
  barbell: { f: 'barbell_8acd766e.glb', hide: ['Box001_mat_0'], sizes: { x: 2.2, y: .46, z: .46 } },
  box: { f: 'box_7ec06f3b.glb', sizes: { x: .55, y: .4, z: .4 } },
  log: { f: 'log_c65a00ca.glb', align: true, sizes: { x: 3.4, y: .44, z: .44 } },
  field: { f: 'stadium_a8b461b0.glb', rot: [-Math.PI / 2, -.728, 0, 'YXZ'], k: .955, noShadow: true },
  balloons: { f: 'balloon_72fedbfe.glb', k: 1 },
  soldier: { f: 'Soldier.glb', rot: [0, Math.PI, 0], size: ['y', 1.78], human: true },
  xbot: { f: 'Xbot.glb', size: ['y', 1.78], human: true },
  biz: { f: 'person2_b6f6740f.glb', size: ['y', 1.76], human: true },
  strong: { f: 'strongman2_187badd1.glb', size: ['y', 1.9], human: true, bindPose: true },
  matrice: { f: 'drone2_6677d02d.glb', hide: ['polySurface4181_lambert32_0', 'polySurface4181_lambert33_0', 'polySurface4181_lambert34_0', 'polySurface4181_lambert35_0'], size: ['x', 2.4] },
};
const RAW = {};
let ENV = null;
const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);

export async function loadModels(names = Object.keys(DEF)) {
  const hdr = await new RGBELoader().loadAsync('models/royal_esplanade_1k.hdr');
  const pm = new THREE.PMREMGenerator(renderer); ENV = pm.fromEquirectangular(hdr).texture; hdr.dispose();
  scene.environment = ENV; scene.environmentIntensity = .55;
  await Promise.all(names.map(async n => { const d = DEF[n]; const g = await loader.loadAsync('models/src/' + d.f); g.scene.traverse(o => { if (o.geometry) { floatify(o.geometry); o.geometry.userData.keep = true; } }); RAW[n] = { g, d }; }));
  prepBalloon(); prepChinook(); for (const k of ['hi', 'mid', 'lo']) BAL[k].userData.keep = true;
  renderer.localClippingEnabled = true;
}

// meshopt-compressed GLBs (tools/compress_glb.sh) come quantized + interleaved; turn every attribute back into plain float32
// so the vertex-reading code (bbox, decimation, SimplifyModifier, baking) works the same as on the original files
function floatify(g) {
  for (const k of Object.keys(g.attributes)) {
    const a = g.attributes[k]; if (!a.isInterleavedBufferAttribute && !a.normalized) continue;
    const n = a.count, s = a.itemSize, out = new Float32Array(n * s), get = ['getX', 'getY', 'getZ', 'getW'];
    for (let i = 0; i < n; i++) for (let j = 0; j < s; j++) out[i * s + j] = a[get[j]](i);
    g.setAttribute(k, new THREE.BufferAttribute(out, s));
  }
}
// unlit (MeshBasic) scans -> lit standard material so they take light and shadow
function litify(o) { if (o.material && o.material.isMeshBasicMaterial) { const m = o.material; o.material = new THREE.MeshStandardMaterial({ map: m.map, color: m.color, roughness: .75, metalness: 0, side: m.side }); } }

// returns { root, inner, mixer, clips, bones, size }
export function model(name) {
  const { g, d } = RAW[name];
  const inner = SkeletonUtils.clone(g.scene);
  if (d.bindPose) { inner.updateMatrixWorld(true); inner.traverse(o => { if (o.isSkinnedMesh) o.skeleton.pose(); }); }
  if (d.rot) inner.rotation.set(...d.rot);
  inner.traverse(o => { if (o.isMesh) { if (d.hide && d.hide.includes(o.name)) o.visible = false; o.castShadow = !d.noShadow; o.receiveShadow = true; if (d.lit) litify(o); if (d.opaque) { o.material = o.material.clone(); o.material.transparent = false; o.material.alphaTest = .5; o.material.depthWrite = true; } o.frustumCulled = !o.isSkinnedMesh; } });
  const pivot = new THREE.Group(); pivot.add(inner); pivot.updateMatrixWorld(true);
  if (d.align) {   // principal axis of the footprint -> X
    let sxx = 0, szz = 0, sxz = 0, mx = 0, mz = 0, n = 0; const v = new THREE.Vector3(), P = [];
    inner.traverse(o => { if (o.isMesh) { const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i += 3) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); P.push(v.x, v.z); mx += v.x; mz += v.z; n++; } } });
    mx /= n; mz /= n; for (let i = 0; i < P.length; i += 2) { const x = P[i] - mx, z = P[i + 1] - mz; sxx += x * x; szz += z * z; sxz += x * z; }
    const th = .5 * Math.atan2(2 * sxz, sxx - szz); inner.rotation.y += th; pivot.updateMatrixWorld(true);
  }
  const bb = new THREE.Box3(); inner.traverse(o => { if (o.isMesh && o.visible) bb.expandByObject(o); });
  if (d.robust) {   // scans with stray vertices: bbox from the 0.3–99.7 % vertex percentiles
    const A = [[], [], []], v = new THREE.Vector3(); inner.traverse(o => { if (o.isMesh) { const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); A[0].push(v.x); A[1].push(v.y); A[2].push(v.z); } } });
    const q = (a, f) => a[Math.floor(f * (a.length - 1))]; A.forEach(a => a.sort((x, y) => x - y));
    bb.min.set(q(A[0], .003), q(A[1], .003), q(A[2], .003)); bb.max.set(q(A[0], .997), q(A[1], .997), q(A[2], .997));
  }
  const sz = bb.getSize(new THREE.Vector3()), k = d.k || (d.sizes ? 1 : d.size[1] / sz[d.size[0]]);
  const K = d.sizes ? new THREE.Vector3(d.sizes.x / sz.x, d.sizes.y / sz.y, d.sizes.z / sz.z) : new THREE.Vector3(k, k, k);
  const c = bb.getCenter(new THREE.Vector3());
  // scale in the pivot (world-aligned) so per-axis sizes apply after the model's own rotation
  pivot.scale.copy(K); inner.position.x -= c.x; inner.position.y -= bb.min.y; inner.position.z -= c.z;
  const root = new THREE.Group(); root.add(pivot);
  const bones = {}; inner.traverse(o => { if (o.isBone) bones[o.name] = o; });
  const mixer = g.animations.length ? new THREE.AnimationMixer(inner) : null;
  const out = { root, inner, mixer, clips: g.animations, bones, size: sz.multiply(K), k };
  if (name === 'chinook') chinookRotors(out);
  return out;
}

// ---------- latex balloon: the round balloon mesh out of "Air Balloons" (leha_pu), 11-inch (28 cm) ----------
export const BAL = {};
function prepBalloon() {
  let src = null; RAW.balloons.g.scene.updateMatrixWorld(true);
  RAW.balloons.g.scene.traverse(o => { if (o.isMesh && o.name === 'Object_5') src = o; });
  let g = src.geometry.clone(); g.applyMatrix4(src.matrixWorld); g.deleteAttribute('uv'); g.deleteAttribute('tangent');
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
  g.computeBoundingBox(); const b = g.boundingBox, c = b.getCenter(new THREE.Vector3()), w = b.max.x - b.min.x;
  g.translate(-c.x, -b.max.y, -c.z); g.scale(.28 / w, .28 / w, .28 / w);   // top of balloon at y = 0 … knot hangs below
  g.computeBoundingBox(); BAL.h = -g.boundingBox.min.y;
  BAL.hi = g;
  const simp = new SimplifyModifier();
  BAL.mid = simp.modify(g, Math.floor(g.attributes.position.count * .8)); BAL.mid.computeVertexNormals();
  const lo = new THREE.IcosahedronGeometry(.14, 1); lo.scale(1, BAL.h / .3, 1); lo.translate(0, -BAL.h / 2, 0); BAL.lo = lo;
}
export const BCOL = ['#e8202a', '#ffc21a', '#1f6fe0', '#21b04b', '#ff4fa3', '#ff7a12', '#7b45e0', '#18c3d6', '#f2f2f2'];
export function balloonMat() { return new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .28, metalness: 0, envMapIntensity: 1.2 }); }

// ---------- Chinook rotor blades: Line01–06, two 3-blade rotors; spin them about each hub ----------
let ROT = null;
function prepChinook() {
  const s = RAW.chinook.g.scene; s.updateMatrixWorld(true); const bl = [];
  s.traverse(o => { if (o.isMesh && /^Line0[1-6]-FACES/.test(o.name)) { const p = o.geometry.attributes.position, v = new THREE.Vector3(), c = new THREE.Vector3(); const pts = []; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); pts.push(v.clone()); c.add(v); } c.divideScalar(p.count); bl.push({ name: o.name, c, pts }); } });
  // split into two rotors by distance between blade centres along the fuselage
  bl.sort((a, b) => a.c.x - b.c.x); const A = [], B = []; const mid = (bl[0].c.x + bl[5].c.x) / 2;
  // assign by nearest of two farthest-apart seeds
  const s0 = bl[0].c, s1 = bl[5].c; for (const b of bl) (b.c.distanceTo(s0) < b.c.distanceTo(s1) ? A : B).push(b);
  const hub = (G) => { const c = new THREE.Vector3(); let n = 0; for (const b of G) for (const p of b.pts) { c.add(p); n++; } c.divideScalar(n); const d = G.map(b => b.c.clone().sub(c)); const nrm = new THREE.Vector3().crossVectors(d[0], d[1]).normalize(); if (nrm.y < 0) nrm.negate(); return { c, nrm, names: G.map(b => b.name) }; };
  ROT = [hub(A), hub(B)];
}
function chinookRotors(m) {
  const map = {}; m.inner.traverse(o => { if (o.isMesh) map[o.name] = o; });
  m.inner.updateMatrixWorld(true);
  m.rotors = ROT.map(r => {
    const piv = new THREE.Object3D(); piv.position.copy(r.c); piv.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), r.nrm);
    // pivot lives in the glTF scene space (inner's local space)
    m.inner.add(piv); piv.updateMatrixWorld(true);
    for (const n of r.names) piv.attach(map[n]);
    piv.userData.q0 = piv.quaternion.clone(); return piv;
  });
  const q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
  m.spin = (t) => m.rotors.forEach((p, i) => { p.quaternion.copy(p.userData.q0).multiply(q.setFromAxisAngle(Y, (i ? -1 : 1) * t * 26)); });
}
