import { THREE, renderer, render, scene, camera, PU, POST, lookCam } from './core3.js';
import { loadModels, model, BAL, BCOL, balloonMat } from './models.js';
import { stage, human, bakeHuman, crowdOf } from './props.js';
let G = null;
function reset() { if (G) scene.remove(G); G = new THREE.Group(); scene.add(G); scene.fog = null; PU.exposure.value = 1.12; PU.bloom.value = .3; PU.uSat.value = 1.08; PU.uLift.value.set(0, 0, 0); PU.uTint.value.set(1, 1, 1); PU.uGamma.value = 1; PU.uRed.value = 0; PU.uFlash.value = 0; PU.aperture.value = 0; POST.thr = 1.3; }
function snap() { render(); X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, W, H); X.drawImage(renderer.domElement, 0, 0); return cv.toDataURL('image/jpeg', .9); }
const L = {};
L.elephant = (a) => { reset(); stage(G); const e = model('elephant'); G.add(e.root); if (e.mixer) { e.mixer.clipAction(e.clips[0]).play(); e.mixer.setTime(1); }
  for (let i = 1; i <= 6; i++) { const b = e.bones['BN_Nose_0' + i + '_0' + (16 + i)]; for (const ax of ['x','y','z']) if (a[ax]) b.rotation[ax] += a[ax] * (a.w ? a.w[i-1] : 1); }
  lookCam(a.cam || [7.5, 2, 6.5], a.tgt || [.6, 1.6, 0], 40); return snap(); };
L.lineup = (a) => { reset(); stage(G); const names = ['hilux', 'redtruck', 'barbell', 'box', 'log', 'chinook']; let x = 0;
  const e = model('elephant'); e.root.position.set(0, 0, 0); G.add(e.root);
  const h = model('hilux'); h.root.position.set(0, 0, 4); G.add(h.root); const r = model('redtruck'); r.root.position.set(0, 0, 7); G.add(r.root);
  const b = model('barbell'); b.root.position.set(5, 0, 0); G.add(b.root); const bx = model('box'); bx.root.position.set(5, 0, 2); G.add(bx.root); const lg = model('log'); lg.root.position.set(5, 0, 4); G.add(lg.root);
  lookCam(a.cam || [16, 5, 14], a.tgt || [2, 1, 3], 40); return snap(); };
L.chinook = (a) => { reset(); stage(G); const c = model('chinook'); c.root.position.set(0, 0, 0); G.add(c.root); c.spin(a.t || 0); const e = model('elephant'); e.root.position.set(0, 0, 9); G.add(e.root); lookCam(a.cam || [30, 12, 34], a.tgt || [0, 3, 2], 40); return snap(); };
L.field = (a) => { reset(); stage(G); scene.fog = null; const f = model('field'); G.add(f.root); const mk = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), new THREE.MeshBasicMaterial({ color: 'red' })); G.add(mk); for (const z of [-52.5, 52.5]) { const m2 = mk.clone(); m2.position.z = z; G.add(m2); } for (const x of [-34, 34]) { const m2 = mk.clone(); m2.position.x = x; G.add(m2); } lookCam(a.cam || [0, 230, 1], a.tgt || [0, 0, 0], 50); return snap(); };
L.balloons = (a) => { reset(); stage(G); const geo = BAL[a.lod || 'hi']; const n = 60, m = new THREE.InstancedMesh(geo, balloonMat(), n); const d = new THREE.Object3D();
  for (let i = 0; i < n; i++) { d.position.set((i % 10) * .32 - 1.5, 1.2 + Math.floor(i / 10) * .4, 0); d.rotation.set(0, i, 0); d.updateMatrix(); m.setMatrixAt(i, d.matrix); m.setColorAt(i, new THREE.Color(BCOL[i % BCOL.length])); } m.castShadow = true; G.add(m);
  lookCam([0, 2.2, 4.2], [0, 2.1, 0], 40); return snap(); };
L.sizes = () => { const o = {}; for (const n of ['elephant','hilux','redtruck','chinook','barbell','box','log','field']) o[n] = model(n).size.toArray().map(v => +v.toFixed(2)); console.log(JSON.stringify(o)); return snap(); };
L.human = (a) => { reset(); stage(G); const xs = [-1.2, 0, 1.2]; const poses = a.poses || [{}, {}, {}];
  poses.forEach((P, i) => { const h = human(a.kind || 'soldier'); h.root.position.x = xs[i]; G.add(h.root); h.pose(P); });
  lookCam(a.cam || [0, 1.2, 5.5], a.tgt || [0, .95, 0], 40); return snap(); };
window.lab = (n, a) => L[n](a || {});
window.ready = (async () => { await document.fonts.load('700 40px Kanit'); await loadModels(); return true; })();
window.ok = true;
