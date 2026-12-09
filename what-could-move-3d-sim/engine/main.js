// main loop: frame(t) -> JPEG data URL. Shots in shots.js; whip-pan / card-flip transitions between shots; captions from caps.js
import { THREE, renderer, render, scene, camera, PU, POST, lookCam } from './core3.js';
import { SHOTS, END, TRANS, COVERS } from './shots.js';
import { loadModels } from './models.js';
let cur = -1, S = null, G = null;
function dispose(g) { g.traverse(o => { if (o.geometry && !o.geometry.userData.keep) o.geometry.dispose(); if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.dispose()); }); }
function enter(i) { if (G) { scene.remove(G); dispose(G); } G = new THREE.Group(); scene.add(G); scene.fog = null; cur = i; S = SHOTS[i].build(G) || {}; }
function grade(sh) {
  const gd = Object.assign({ sat: 1.08, lift: [.0, .0, .0], tint: [1, 1, 1], exp: 1.12, bloom: .3, gamma: 1 }, sh.grade || {});
  PU.uSat.value = gd.sat; PU.uLift.value.set(...gd.lift); PU.uTint.value.set(...gd.tint); PU.uRed.value = 0; PU.uGamma.value = gd.gamma; PU.uFlash.value = 0;
  PU.exposure.value = gd.exp; PU.bloom.value = gd.bloom; POST.thr = gd.thr ?? 1.3; PU.aperture.value = 0; PU.focus.value = 10;
}
const shotAt = (t) => { const i = SHOTS.findIndex(s => t >= s.t0 && t < s.t1); return i < 0 ? SHOTS.length - 1 : i; };
const WH = .24;   // whip half-length (s)
window.ready = (async () => { await document.fonts.load('700 40px Kanit'); await loadModels(); return true; })();
window.END = END; window.NCOVERS = (COVERS || []).length;
function draw3d(t, i, extra) {
  const sh = SHOTS[i], lt = t - sh.t0; grade(sh); sh.update(t, lt, S);
  let k = 0, dir = [1, 0];
  for (const tr of TRANS) { if (tr.kind !== 'whip') continue; const d = t - tr.t; if (Math.abs(d) < WH) { const p = 1 - Math.abs(d) / WH; k = p * p; const s = tr.dir || 1; camera.rotateY((d < 0 ? -1 : 1) * -s * k * .55); camera.updateMatrixWorld(); dir = [s, 0]; } }
  if (extra) extra();
  if (window.DBGCAM) lookCam(...window.DBGCAM);
  G.traverse(o => o.userData.tick && o.userData.tick(lt)); render();
  X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.clearRect(0, 0, W, H); X.drawImage(renderer.domElement, 0, 0);
  smear(k, dir, 220);
  X.save(); if (sh.ov) sh.ov(t, lt, S); X.restore();
  vignette(.22);
  for (const tr of TRANS) { if (tr.kind !== 'flip') continue; const d = t - tr.t; if (Math.abs(d) < .2) flip(d / .2); }
}
window.frame = (t) => {
  const i = shotAt(t); if (i !== cur) enter(i);
  draw3d(t, i);
  for (const [a, b, s] of CAPS) if (t >= a && t < b) caption(s);
  if (t > END - .35) { X.fillStyle = `rgba(0,0,0,${clamp((t - END + .35) / .35, 0, 1)})`; X.fillRect(0, 0, W, H); }
  return cv.toDataURL('image/jpeg', .93);
};
window.cover = (v) => {
  const c = COVERS[v], i = shotAt(c.t); if (i !== cur) enter(i);
  draw3d(c.t, i, c.cam ? () => c.cam(S) : null); c.draw();
  return cv.toDataURL('image/jpeg', .94);
};
