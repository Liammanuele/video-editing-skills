// frame(t) -> JPEG data URL: 3D shot (story/shots.js) + captions (white + lime keyword) + game HUD clock + fades
import { THREE, renderer, render, scene, camera, PU, POST, BEAMS, rng } from './core3.js';
const W = 1080, H = 1920; const cv = document.getElementById('c'); const X = cv.getContext('2d');
let TL = null, SHOTS = null, HUD = null, cur = -1, S = null, G = null;
let COVER = { t: 1, pill: '', l1: '', l2: '', y: 940 };   // story/shots.js exports COVER = { t: frame time, pill, l1 (white), l2 (lime, big), y }
function dispose(g) { g.traverse(o => { if (o.isLight && o.shadow && o.shadow.map) o.shadow.map.dispose(); if (o.geometry) o.geometry.dispose(); if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); }); }
function enter(i) { if (G) { for (const c of [...G.children]) if (c.userData.keep) G.remove(c); scene.remove(G); dispose(G); } BEAMS.length = 0; G = new THREE.Group(); scene.add(G); scene.fog = null; cur = i; S = SHOTS[i].build(G) || {}; }
function grade(sh) { const gd = Object.assign({ sat: 1.08, lift: [.0, .0, .0], tint: [1, 1, 1], exp: 1, bloom: .35, red: 0, gamma: 1, thr: 1.15 }, sh.grade || {});
  PU.uSat.value = gd.sat; PU.uLift.value.set(...gd.lift); PU.uTint.value.set(...gd.tint); PU.uRed.value = 0; PU.uGamma.value = gd.gamma; PU.uFlash.value = 0; PU.exposure.value = gd.exp; PU.bloom.value = gd.bloom; POST.thr = gd.thr; }
const shotAt = (t) => { const i = SHOTS.findIndex(s => t >= s.t0 && t < s.t1); return i < 0 ? SHOTS.length - 1 : i; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const GR = [0, 1, 2].map(s => { const c = document.createElement('canvas'); c.width = 540; c.height = 960; const g = c.getContext('2d'); const id = g.createImageData(540, 960); const r = rng(77 + s); for (let i = 0; i < id.data.length; i += 4) { const v = 128 + (r() - .5) * 110; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } g.putImageData(id, 0, 0); return c; });
function finish(t, vig = .22) {
  X.save(); X.globalCompositeOperation = 'overlay'; X.globalAlpha = .045; X.drawImage(GR[Math.floor(t * 15) % 3], 0, 0, W, H); X.restore();
  if (vig > 0) { const g = X.createRadialGradient(W / 2, H * .47, H * .3, W / 2, H * .47, H * .78); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(6,8,20,${vig})`); X.fillStyle = g; X.fillRect(0, 0, W, H); }
}
// ---------- captions: 1-4 words, Kanit ExtraBold, white + one lime keyword, black outline, y ~64.5% ----------
const CF = '800 68px Kanit', LIME = '#BDEB3F', CY = 1240;
function caption(t) {
  const c = TL.caps.find(c => t >= c[0] && t < c[1]); if (!c) return; const parts = c[2].split('*').map((s, i) => [s, i % 2 === 1]).filter(p => p[0]);
  X.save(); X.font = CF; X.textBaseline = 'middle'; X.textAlign = 'left'; X.lineJoin = 'round';
  const ws = parts.map(p => X.measureText(p[0]).width), tw = ws.reduce((a, b) => a + b, 0); const k = 1 + .1 * (1 - ease((t - c[0]) / .09));
  X.translate(W / 2, CY); X.scale(k, k); let x = -tw / 2;
  X.shadowColor = 'rgba(0,0,0,.5)'; X.shadowBlur = 10; X.shadowOffsetY = 4; X.lineWidth = 13; X.strokeStyle = '#0c0c12'; parts.forEach((p, i) => { X.strokeText(p[0], x, 0); x += ws[i]; });
  X.shadowColor = 'transparent'; x = -tw / 2; parts.forEach((p, i) => { X.fillStyle = p[1] ? LIME : '#ffffff'; X.fillText(p[0], x, 0); x += ws[i]; }); X.restore();
}
// ---------- HUD: "คืนปลาเลือก" + big clock + red rule pill (top-left, like a game overlay) ----------
function rr(x, y, w, h, r) { X.beginPath(); X.moveTo(x + r, y); X.arcTo(x + w, y, x + w, y + h, r); X.arcTo(x + w, y + h, x, y + h, r); X.arcTo(x, y + h, x, y, r); X.arcTo(x, y, x + w, y, r); X.closePath(); }
function fishIcon(x, y, s, col = '#fff') { X.save(); X.translate(x, y); X.scale(s, s); X.fillStyle = col; const px = [[1, 0], [2, 0], [3, 0], [0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [6, 1], [0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [5, 2], [6, 2], [0, 3], [1, 3], [2, 3], [3, 3], [4, 3], [6, 3], [1, 4], [2, 4], [3, 4]]; for (const [a, b] of px) X.fillRect(a * 4, b * 4, 4, 4); X.fillStyle = '#0c0c12'; X.fillRect(4, 8, 4, 4); X.restore(); }
function hud(t) {
  if (!HUD || t < HUD.t0 || t > HUD.t1) return; const a = ease((t - HUD.t0) / .35) * (1 - ease((t - HUD.t1 + .3) / .3)); let k = HUD.times[0]; for (const q of HUD.times) if (t >= q[0]) k = q;
  X.save(); X.globalAlpha = a; X.textBaseline = 'alphabetic'; X.textAlign = 'left'; X.lineJoin = 'round';
  const g = X.createLinearGradient(0, 0, 0, 420); g.addColorStop(0, 'rgba(4,6,20,.5)'); g.addColorStop(1, 'rgba(4,6,20,0)'); X.fillStyle = g; X.fillRect(0, 0, W, 420);
  if (HUD.icon !== false) fishIcon(64, 96, 1.25); X.font = '600 31px Kanit'; X.fillStyle = '#fff'; X.shadowColor = 'rgba(0,0,0,.6)'; X.shadowBlur = 8; X.fillText(HUD.title, HUD.icon !== false ? 112 : 62, 121);
  const pop = 1 + .16 * (1 - ease((t - k[0]) / .18)); X.save(); X.translate(60, 232); X.scale(pop, pop); X.font = '800 104px Kanit'; X.fillStyle = k[2] || '#fff'; X.fillText(k[1], 0, 0); X.restore(); X.shadowColor = 'transparent';
  X.font = '600 27px Kanit'; const r1 = HUD.rule[0], r2 = HUD.rule[1], w1 = X.measureText(r1).width, w2 = X.measureText(r2).width, pw = w1 + w2 + 74;
  X.fillStyle = '#e02a45'; rr(60, 262, pw, 50, 25); X.fill(); X.fillStyle = '#fff'; X.fillText(r1, 82, 297); X.fillStyle = 'rgba(255,255,255,.6)'; X.fillRect(82 + w1 + 13, 275, 2, 25); X.fillStyle = '#fff'; X.fillText(r2, 82 + w1 + 30, 297);
  X.restore();
}
window.ready = (async () => { for (const f of ['800 68px Kanit', '700 54px Kanit', '600 30px Kanit', '500 30px Kanit']) await document.fonts.load(f, 'กขค');
  TL = await (await fetch('story/tl.json')).json(); window.TL = TL; const m = await import(new URLSearchParams(location.search).get('shots') || './story/shots.js'); SHOTS = m.SHOTS; HUD = m.HUD; COVER = m.COVER || COVER; window.END = TL.end; window.NSHOT = SHOTS.length; window.SHOTT = SHOTS.map(s => [s.t0, s.t1]); return true; })();
window.frame = (t, o = {}) => {
  X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.filter = 'none'; X.fillStyle = '#000'; X.fillRect(0, 0, W, H);
  const i = shotAt(t); if (i !== cur) enter(i); const sh = SHOTS[i], lt = t - sh.t0; grade(sh);
  sh.update(t, lt, S); G.traverse(o => o.userData.tick && o.userData.tick(lt));
  if (!sh.flat2d) { render(); X.drawImage(renderer.domElement, 0, 0); }
  if (sh.ui) sh.ui(X, t, lt, S);
  finish(t, sh.vig ?? .22);
  if (sh.fadeIn && lt < sh.fadeIn) { X.fillStyle = `rgba(0,0,0,${1 - ease(lt / sh.fadeIn)})`; X.fillRect(0, 0, W, H); }
  if (sh.fadeOut && t > sh.t1 - sh.fadeOut) { X.fillStyle = `rgba(0,0,0,${ease((t - (sh.t1 - sh.fadeOut)) / sh.fadeOut)})`; X.fillRect(0, 0, W, H); }
  if (sh.black) { for (const [a, b] of sh.black) if (t >= a && t < b) { X.fillStyle = '#000'; X.fillRect(0, 0, W, H); } }
  if (!o.clean) { if (!sh.noHud) hud(t); if (!sh.noCap) caption(t); }
  if (sh.over) sh.over(X, t, lt, S);
  return cv.toDataURL('image/jpeg', .93);
};
// ---------- cover ----------
window.cover = () => {
  const C = COVER, y = C.y ?? 940; window.frame(C.t, { clean: true });
  const g = X.createLinearGradient(0, y - 110, 0, y + 550); g.addColorStop(0, 'rgba(8,14,30,0)'); g.addColorStop(.45, 'rgba(8,14,30,.5)'); g.addColorStop(1, 'rgba(8,14,30,0)'); X.fillStyle = g; X.fillRect(0, y - 110, W, 660);
  X.save(); X.textAlign = 'center'; X.textBaseline = 'middle'; X.lineJoin = 'round';
  const fit = (txt, wt, px) => { X.font = `${wt} ${px}px Kanit`; while (X.measureText(txt).width > W - 120 && px > 40) { px -= 4; X.font = `${wt} ${px}px Kanit`; } return px; };
  const st = (txt, wt, px, yy, col, lw) => { px = fit(txt, wt, px); X.lineWidth = lw * px / 270 + 8; X.strokeStyle = '#0c0c12'; X.shadowColor = 'rgba(0,0,0,.45)'; X.shadowBlur = 14; X.shadowOffsetY = 8; X.strokeText(txt, W / 2, yy); X.shadowColor = 'transparent'; X.fillStyle = col; X.fillText(txt, W / 2, yy); };
  if (C.pill) { X.font = '700 46px Kanit'; const pw = X.measureText(C.pill).width + 72; X.fillStyle = '#e02a45'; X.beginPath(); X.roundRect(W / 2 - pw / 2, y, pw, 84, 42); X.fill(); X.fillStyle = '#fff'; X.fillText(C.pill, W / 2, y + 44); }
  if (C.l1) st(C.l1, 800, 128, y + 180, '#ffffff', 40); if (C.l2) st(C.l2, 800, 270, y + 385, LIME, 26);
  X.restore(); return cv.toDataURL('image/jpeg', .93);
};
