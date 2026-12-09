// main loop: frame(t) -> JPEG data URL. Scene layers (2D multiplane) -> per-shot overlay -> grade -> paper/grain/vignette -> UI cards -> captions -> post
import { CAM, drawLayers, bake, frameGrade } from './flat.js';
import { SHOTS, END, COVERS, post } from './story/shots.js';
let cur = -1, S = null;
function enter(i) {
  cur = i; const sh = SHOTS[i]; S = sh.build ? sh.build() : { layers: [] }; S.layers = S.layers || [];
  for (const L of S.layers) { if (L.draw && L.blur == null && !sh.noAutoBlur && L.Z >= 30) L.blur = Math.min(14, (L.Z - 24) * .22); if (L.draw) L.B = bake(L); }
}
const shotAt = (t) => { const i = SHOTS.findIndex(s => t >= s.t0 && t < s.t1); return i < 0 ? SHOTS.length - 1 : i; };
// look post: tilt-shift blur at the top/bottom edges + soft bloom + warm haze
const PB = document.createElement('canvas'); PB.width = W / 2; PB.height = H / 2; const PBX = PB.getContext('2d');
const PM = document.createElement('canvas'); PM.width = W / 2; PM.height = H / 2; const PMX = PM.getContext('2d');
function post2(d) { if (d === false) return; d = Object.assign({ top: .2, bot: .7, blur: 9, bloom: .16, haze: '#ffe8c8', hazeA: .06 }, d || {});
  X.setTransform(1, 0, 0, 1, 0, 0);
  PBX.filter = `blur(${d.blur}px)`; PBX.clearRect(0, 0, W / 2, H / 2); PBX.drawImage(cv, 0, 0, W / 2, H / 2); PBX.filter = 'none';
  if (d.bloom) { X.save(); X.globalCompositeOperation = 'screen'; X.globalAlpha = d.bloom; X.drawImage(PB, 0, 0, W, H); X.restore(); }
  PMX.globalCompositeOperation = 'source-over'; PMX.clearRect(0, 0, W / 2, H / 2); PMX.drawImage(PB, 0, 0); PMX.globalCompositeOperation = 'destination-in';
  const g = PMX.createLinearGradient(0, 0, 0, H / 2); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(d.top, 'rgba(0,0,0,0)'); g.addColorStop(d.bot, 'rgba(0,0,0,0)'); g.addColorStop(Math.min(1, d.bot + .2), 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,1)');
  PMX.fillStyle = g; PMX.fillRect(0, 0, W / 2, H / 2); X.drawImage(PM, 0, 0, W, H);
  if (d.hazeA) { X.save(); X.globalCompositeOperation = 'soft-light'; X.fillStyle = d.haze; X.globalAlpha = d.hazeA * 4; X.fillRect(0, 0, W, H); X.restore(); }
}
function reset2d() { X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.filter = 'none'; X.globalCompositeOperation = 'source-over'; X.clearRect(0, 0, W, H); }
function scene(sh, t, lt) {
  X.fillStyle = '#000'; X.fillRect(0, 0, W, H); CAM.x = CAM.y = CAM.z = CAM.rot = 0;
  if (sh.cam) sh.cam(lt, S); drawLayers(S.layers, lt);
  if (sh.ov) { X.save(); sh.ov(t, lt, S); X.restore(); }
  if (sh.grade) frameGrade(typeof sh.grade === 'function' ? sh.grade(lt) : sh.grade);
  post2(typeof sh.dof === 'function' ? sh.dof(lt) : sh.dof);
}
window.ready = (async () => { await document.fonts.load('600 40px Kanit'); await document.fonts.load('500 40px Kanit'); await document.fonts.load('40px KB'); await document.fonts.load('40px KE'); return true; })();
window.SHOTS = SHOTS; window.END = END; window.NCOVERS = COVERS.length;
window.frame = (t) => {
  reset2d(); const i = shotAt(t); if (i !== cur) enter(i);
  const sh = SHOTS[i], lt = t - sh.t0;
  if (sh.build) { scene(sh, t, lt); finish3(t, sh.vig ?? .5); }
  X.save(); UI[i] && UI[i](t, lt); X.restore();
  for (const [a, b, s] of CAPS) if (t >= a && t < b) caption(s, t, a, b);
  if (post) { X.save(); post(t); X.restore(); }
  return cv.toDataURL('image/jpeg', .93);
};
window.cover = (v) => {
  reset2d(); const c = COVERS[v], i = shotAt(c.t); if (i !== cur) enter(i);
  const sh = SHOTS[i], lt = c.t - sh.t0; const camF = sh.cam; if (c.cam) sh.cam = (l, s) => { camF(l, s); c.cam(l, s); };
  scene(sh, c.t, lt); sh.cam = camF; finish3(1, .6);
  X.save(); c.draw(); X.restore();
  return cv.toDataURL('image/jpeg', .94);
};
