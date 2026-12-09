// silhouette-wordless-short engine: canvas, camera, characters, props, captions
// "เมล็ด" — 60 s silhouette short, original characters (kid "นิล" with sprout tuft, gardener with straw hat)
const W = 1920, H = 1080, FPS = 30;
const SIL = '#0e0e11';
const cv = document.getElementById('c'); cv.width = W; cv.height = H;
const out = cv.getContext('2d');
const sc = document.createElement('canvas'); sc.width = W; sc.height = H;
const ctx = sc.getContext('2d');
const lay = document.createElement('canvas'); lay.width = W; lay.height = H;
const lctx = lay.getContext('2d');

// ---------- utils ----------
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => { t = clamp(t); return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
function rnd(seed) { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function ell(c, x, y, rx, ry, rot = 0) { c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, Math.PI * 2); }
function lg(c, x0, y0, x1, y1, stops) { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; }
function rg(c, x, y, r0, r1, stops) { const g = c.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; }
function mixc(a, b, t) { const pa = hex(a), pb = hex(b); return `rgb(${pa.map((v, i) => Math.round(lerp(v, pb[i], t))).join(',')})`; }
function hex(h) { if (h.startsWith('rgb')) return h.match(/[\d.]+/g).slice(0, 3).map(Number); h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); }

// blurred layer: draw fn into lay canvas then composite with blur
function blurred(px, fn, alpha = 1) {
  if (px < 0.5) { fn(ctx); return; }
  lctx.setTransform(1, 0, 0, 1, 0, 0); lctx.clearRect(0, 0, W, H);
  lctx.save(); fn(lctx); lctx.restore();
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = alpha; ctx.filter = `blur(${px}px)`; ctx.drawImage(lay, 0, 0); ctx.restore();
}

// camera: zoom about (W/2,H/2), pan; depth multiplies parallax
let CAM = { z: 1, x: 0, y: 0 };
function camApply(c, depth = 1) {
  const z = 1 + (CAM.z - 1) * depth;
  c.setTransform(z, 0, 0, z, W / 2 - (W / 2 + CAM.x * depth) * z, H / 2 - (H / 2 + CAM.y * depth) * z);
}

// ---------- characters (v2: round head, rounded-box torso, cylinder arms w/ bulb hands, light rim outline) ----------
let GT = 0;                 // global time (blink / breathing)
let RIMC = '#aeb2b7';       // rim/outline colour (set per scene)
function rimW(u) { return Math.min(7, Math.max(2.5, u * .0058)); }
function capPath(c, x0, y0, x1, y1, w) { // capsule as a path (round ends)
  const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0);
  const ca = Math.cos(a), sa = Math.sin(a), r = w / 2;
  c.beginPath(); c.arc(x0, y0, r, a + Math.PI / 2, a + Math.PI * 1.5); c.arc(x1, y1, r, a - Math.PI / 2, a + Math.PI / 2); c.closePath();
}
// shading: black part with a thin light crescent on its UPPER-LEFT edge only (fake 3D rim light), no outline
function shade(c, u, pathFn) {
  const d = Math.min(15, Math.max(3.5, u * .011));
  c.save(); pathFn(); c.fillStyle = SIL; c.fill(); c.clip();
  pathFn(); c.fillStyle = RIMC; c.fill();
  c.translate(d * .8, d); pathFn(); c.fillStyle = SIL; c.fill();
  c.restore();
}
function capsule(c, x0, y0, x1, y1, w, u) { shade(c, u, () => capPath(c, x0, y0, x1, y1, w)); }
function blob(c, u, pathFn) { shade(c, u, pathFn); }
function disc(c, x, y, r, u) { blob(c, u, () => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); }); }
function blinkOn(seed) { const ph = (GT + seed * 1.37) % 3.4; return ph < .11; }
function face(c, x, y, r, e, look, seed, brow = '#8f9298') {
  // r = head radius. eyes low on face like a silhouette mascot, grey brows carry the mood
  const ex = r * .36, ey = y + r * .16, er = r * (e === 'wide' ? .17 : .13), lx = look * r * .12;
  const cream = '#efe8d4';
  c.save(); c.lineCap = 'round';
  let mode = e; if ((e === 'n' || e === 'sad' || e === 'wide') && blinkOn(seed)) mode = 'blink';
  if (mode === 'happy') { c.strokeStyle = cream; c.lineWidth = r * .07; [-1, 1].forEach(s => { c.beginPath(); c.arc(x + s * ex + lx, ey + r * .05, r * .12, Math.PI * 1.12, Math.PI * 1.88); c.stroke(); }); }
  else if (mode === 'closed' || mode === 'blink') { c.strokeStyle = cream; c.lineWidth = r * .055; [-1, 1].forEach(s => { c.beginPath(); c.moveTo(x + s * ex + lx - r * .1, ey); c.lineTo(x + s * ex + lx + r * .1, ey); c.stroke(); }); }
  else {
    c.fillStyle = cream; [-1, 1].forEach(s => { c.beginPath(); c.arc(x + s * ex + lx, ey, er, 0, 7); c.fill(); });
    c.fillStyle = '#ffffff'; [-1, 1].forEach(s => { c.beginPath(); c.arc(x + s * ex + lx + er * .35, ey - er * .35, er * .28, 0, 7); c.fill(); });
  }
  // brows
  c.strokeStyle = brow; c.lineWidth = r * .06;
  const by = y - r * .14;
  [-1, 1].forEach(s => {
    const bx = x + s * ex + lx * .6; c.beginPath();
    if (e === 'sad') { c.moveTo(bx + s * r * .2, by + r * .1); c.quadraticCurveTo(bx, by - r * .04, bx - s * r * .17, by - r * .1); }
    else if (e === 'wide') { c.moveTo(bx - r * .17, by - r * .06); c.quadraticCurveTo(bx, by - r * .2, bx + r * .17, by - r * .06); }
    else if (e === 'happy') { c.moveTo(bx - r * .16, by - r * .02); c.quadraticCurveTo(bx, by - r * .14, bx + r * .16, by - r * .02); }
    else if (e === 'closed') { c.moveTo(bx - r * .16, by + r * .02); c.lineTo(bx + r * .16, by + r * .02); }
    else { c.moveTo(bx - r * .17, by + r * .02); c.quadraticCurveTo(bx, by - r * .06, bx + r * .17, by + r * .02); }
    c.stroke();
  });
  c.restore();
}
function tuft(c, x, y, u) { // sprout tuft — the kid's signature (original design element)
  c.save(); c.translate(x, y);
  capsule(c, 0, 0, u * .015, -u * .09, u * .022, u);
  blob(c, u, () => { c.beginPath(); c.ellipse(-u * .055, -u * .1, u * .06, u * .026, -.45, 0, 7); });
  blob(c, u, () => { c.beginPath(); c.ellipse(u * .07, -u * .115, u * .055, u * .024, .5, 0, 7); });
  c.restore();
}
// o: eyes, look, armL/armR = hand offset from shoulder (units of h), step, sit, lean, seed
function kid(c, x, y, h, o = {}) {
  const u = h, e = o.eyes || 'n', seed = o.seed || 1;
  const br = 1 + Math.sin(GT * 2.2 + seed) * .007;
  c.save(); c.translate(x, y); c.rotate(o.lean || 0);
  if (o.sit) { kidSit(c, u, e, o, br); c.restore(); return; }
  const st = o.step || 0;
  // legs + feet
  const hipY = -.3 * u;
  [[-1, st], [1, -st]].forEach(([s, k]) => {
    const fx = s * .075 * u + k * .06 * u, fy = -.045 * u - Math.max(0, k) * .03 * u;
    capsule(c, s * .07 * u, hipY, fx, fy, .085 * u, u);
    blob(c, u, () => { c.beginPath(); c.ellipse(fx + s * .02 * u, fy + .02 * u, .068 * u, .036 * u, 0, 0, 7); });
  });
  // torso: rounded box
  const tw = .35 * u, tTop = -.63 * u * br, tBot = -.27 * u;
  blob(c, u, () => { c.beginPath(); c.roundRect(-tw / 2, tTop, tw, tBot - tTop, [u * .09, u * .09, u * .05, u * .05]); });
  // head
  const hr = .205 * u, hy = tTop - hr * .82;
  disc(c, 0, hy, hr, u);
  tuft(c, u * .01, hy - hr * .97, u);
  face(c, 0, hy, hr, e, o.look || 0, seed);
  // arms (cylinders, bulb hands) drawn over torso so the rim separates them
  const aL = o.armL || [-.035, .3], aR = o.armR || [.035, .3];
  [[-1, aL], [1, aR]].forEach(([s, a]) => {
    const sx = s * .145 * u, sy = tTop + .06 * u, hx = sx + a[0] * u, hy2 = sy + a[1] * u;
    capsule(c, sx, sy, hx, hy2, .075 * u, u);
    disc(c, hx, hy2, .052 * u, u);
  });
  c.restore();
}
function kidSit(c, u, e, o, br) {
  // sitting on floor hugging knees
  const tw = .33 * u, tTop = -.42 * u * br, tBot = -.03 * u;
  blob(c, u, () => { c.beginPath(); c.roundRect(-tw / 2 - .02 * u, tTop, tw, tBot - tTop, [u * .09, u * .09, u * .05, u * .05]); });
  const hr = .205 * u, hy = tTop - hr * .78;
  disc(c, -.01 * u, hy, hr, u); tuft(c, 0, hy - hr * .97, u); face(c, -.01 * u, hy, hr, e, o.look || 0, o.seed || 1);
  // shins up in front (knee high), feet on floor
  [[-.03, 0], [.05, .02]].forEach(([dx, dy]) => {
    capsule(c, (-.02 + dx) * u, -.08 * u, (.15 + dx) * u, (-.3 + dy) * u, .09 * u, u);
    capsule(c, (.15 + dx) * u, (-.3 + dy) * u, (.2 + dx) * u, -.05 * u, .085 * u, u);
    blob(c, u, () => { c.beginPath(); c.ellipse((.23 + dx) * u, -.025 * u, .07 * u, .035 * u, 0, 0, 7); });
  });
  // arms wrapped round the knees
  [[-.1, .19], [.1, .22]].forEach(([sx, kx]) => { capsule(c, sx * u, tTop + .07 * u, kx * u, -.26 * u, .07 * u, u); disc(c, kx * u, -.26 * u, .048 * u, u); });
}
function gardener(c, x, y, h, o = {}) {
  const u = h, e = o.eyes || 'n', seed = o.seed || 2;
  const br = 1 + Math.sin(GT * 1.8 + seed) * .006, nod = o.nod ? Math.sin(GT * 7) * .012 * u : 0;
  c.save(); c.translate(x, y);
  // legs
  [-1, 1].forEach(s => { capsule(c, s * .07 * u, -.2 * u, s * .08 * u, -.04 * u, .08 * u, u);
    blob(c, u, () => { c.beginPath(); c.ellipse(s * .1 * u, -.02 * u, .07 * u, .035 * u, 0, 0, 7); }); });
  // long work coat: tall rounded box
  const tw = .4 * u, tTop = -.68 * u * br, tBot = -.17 * u;
  blob(c, u, () => { c.beginPath(); c.roundRect(-tw / 2, tTop, tw, tBot - tTop, [u * .1, u * .1, u * .04, u * .04]); });
  // apron pocket line (subtle)
  c.strokeStyle = 'rgba(160,165,172,.35)'; c.lineWidth = rimW(u) * .8; c.beginPath(); c.roundRect(-.1 * u, -.42 * u, .2 * u, .1 * u, .02 * u); c.stroke();
  // head + beard
  const hr = .15 * u, hy = tTop - hr * .85 + nod;
  disc(c, 0, hy, hr, u);
  blob(c, u, () => { c.beginPath(); c.moveTo(-hr * .78, hy + hr * .35); c.quadraticCurveTo(-hr * .5, hy + hr * 1.6, 0, hy + hr * 1.75); c.quadraticCurveTo(hr * .5, hy + hr * 1.6, hr * .78, hy + hr * .35); c.closePath(); });
  c.fillStyle = SIL; c.beginPath(); c.arc(0, hy, hr - 1, 0, 7); c.fill(); // hide beard rim inside the face
  face(c, 0, hy - hr * .05, hr, e, o.look || 0, seed, '#c9cbcf');
  c.strokeStyle = '#a9adb3'; c.lineWidth = hr * .045; [-1, 1].forEach(s => { c.beginPath(); c.arc(s * hr * .36, hy + hr * .11, hr * .2, 0, 7); c.stroke(); });
  c.beginPath(); c.moveTo(-hr * .16, hy + hr * .1); c.lineTo(hr * .16, hy + hr * .1); c.stroke();
  // straw hat (his one colour)
  const hat = o.hat || '#b9975b', hyT = hy - hr * .55;
  c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, hyT + hr * .12, hr * 2.0, hr * .3, 0, 0, 7); c.fill();
  c.fillStyle = hat; c.beginPath(); c.ellipse(0, hyT, hr * 2.15, hr * .36, 0, 0, 7); c.fill();
  c.beginPath(); c.moveTo(-hr * .82, hyT); c.quadraticCurveTo(-hr * .85, hyT - hr * 1.05, 0, hyT - hr * 1.05); c.quadraticCurveTo(hr * .85, hyT - hr * 1.05, hr * .82, hyT); c.fill();
  c.fillStyle = '#7b5f35'; c.fillRect(-hr * .83, hyT - hr * .32, hr * 1.66, hr * .2);
  c.strokeStyle = 'rgba(110,80,40,.35)'; c.lineWidth = hr * .025;
  for (let i = -7; i <= 7; i++) { c.beginPath(); c.moveTo(i * hr * .27, hyT - hr * .1); c.lineTo(i * hr * .3, hyT + hr * .2); c.stroke(); }
  c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(-hr * .3, hyT - hr * .75, hr * .35, hr * .12, -.3, 0, 7); c.fill();
  // arms
  const aL = o.armL || [-.03, .3], aR = o.armR || [.03, .3];
  [[-1, aL], [1, aR]].forEach(([s, a]) => { const sx = s * .17 * u, sy = tTop + .06 * u, hx = sx + a[0] * u, hy2 = sy + a[1] * u;
    capsule(c, sx, sy, hx, hy2, .07 * u, u); disc(c, hx, hy2, .048 * u, u); });
  c.restore();
}

// ---------- props ----------
function pot(c, x, y, w, o = {}) { // y = bottom
  const h = w * .85;
  c.save(); c.translate(x, y);
  c.fillStyle = o.col || '#a86f50';
  c.beginPath(); c.moveTo(-w * .4, 0); c.lineTo(-w * .5, -h * .82); c.lineTo(w * .5, -h * .82); c.lineTo(w * .4, 0); c.closePath(); c.fill();
  c.fillStyle = o.rim || '#bd7f5d'; rr(c, -w * .56, -h, w * 1.12, h * .2, w * .03); c.fill();
  c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.moveTo(w * .12, 0); c.lineTo(w * .1, -h * .82); c.lineTo(w * .5, -h * .82); c.lineTo(w * .4, 0); c.fill();
  c.fillStyle = '#3d3029'; ell(c, 0, -h, w * .5, w * .06); c.fill();
  if (o.label) { c.fillStyle = '#efe6cf'; c.save(); c.translate(0, -h * .45); c.rotate(-.04); rr(c, -w * .26, -w * .12, w * .52, w * .24, 6); c.fill();
    c.fillStyle = '#c0392b'; c.font = `700 ${w * .13}px Mali`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(o.label, 0, w * .01); c.restore(); }
  if (o.sprout) sprout(c, 0, -h, w * .9, o.sprout);
  c.restore();
}
function sprout(c, x, y, s, g) { // g 0..1 growth
  if (g <= 0) return;
  c.save(); c.translate(x, y);
  const st = s * .5 * easeOut(g);
  c.strokeStyle = '#5c9a3c'; c.lineWidth = s * .035; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(s * .04, -st * .5, 0, -st); c.stroke();
  const lf = s * .2 * easeOut((g - .25) / .75);
  if (lf > 1) {
    c.fillStyle = '#76c04a';
    c.beginPath(); c.ellipse(-lf * .8, -st - lf * .15, lf, lf * .45, -.35, 0, 7); c.fill();
    c.beginPath(); c.ellipse(lf * .8, -st - lf * .25, lf, lf * .45, .4, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.ellipse(-lf * .9, -st - lf * .25, lf * .55, lf * .15, -.35, 0, 7); c.fill();
  }
  c.restore();
}
function plantBlob(c, x, y, w, r, tone) { // shelf plant: pot + leaves
  const R = rnd(r);
  c.fillStyle = tone.pot; c.beginPath(); c.moveTo(x - w * .35, y); c.lineTo(x - w * .45, y - w * .6); c.lineTo(x + w * .45, y - w * .6); c.lineTo(x + w * .35, y); c.fill();
  c.fillStyle = tone.leaf;
  const n = 4 + (R() * 4 | 0);
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (R() - .5) * 2.2; const L = w * (.4 + R() * .5);
    c.beginPath(); c.ellipse(x + Math.cos(a) * L * .6, y - w * .6 + Math.sin(a) * L * .6, L * .5, L * .18, a, 0, 7); c.fill(); }
  c.fillStyle = tone.leaf2; c.beginPath(); c.ellipse(x, y - w * .75, w * .25, w * .18, 0, 0, 7); c.fill();
}
function shadowOn(c, blur = 28, oy = 12, a = .35) { c.shadowColor = `rgba(0,0,0,${a})`; c.shadowBlur = blur; c.shadowOffsetY = oy; c.shadowOffsetX = oy * .4; }
function shadowOff(c) { c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0; c.shadowOffsetX = 0; }
// speech caption: long soft dark ellipse behind, cream comic text with dark outline + drop shadow (layered)
function bubble(c, text, x, y, col, a, size = 44) {
  if (a <= 0) return;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = a;
  c.font = `700 ${size}px Mali`; const lines = text.split('\n');
  const tw = Math.max(...lines.map(l => c.measureText(l).width)), th = lines.length * size * 1.3;
  // layer 1: wide blurred shadow puddle (offset left/up a little, like a cast shadow)
  c.filter = 'blur(26px)'; c.fillStyle = 'rgba(10,10,12,.58)';
  c.beginPath(); c.ellipse(x - 30, y - 6, tw * .62 + 90, th * .5 + 34, 0, 0, 7); c.fill(); c.filter = 'none';
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  lines.forEach((l, i) => { const ly = y - th / 2 + size * 1.3 * (i + .5);
    // layer 2: hard drop shadow
    c.fillStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 9; c.strokeStyle = 'rgba(0,0,0,.55)'; c.strokeText(l, x + 3, ly + 4); c.fillText(l, x + 3, ly + 4);
    // layer 3: dark outline
    c.lineWidth = 8; c.strokeStyle = '#231a12'; c.strokeText(l, x, ly);
    // layer 4: fill
    c.fillStyle = col === 'o' ? '#f4a453' : '#f8f1dc'; c.fillText(l, x, ly);
  });
  c.restore();
}
// black arm from off-screen with rim + bulb mitten hand
function arm(c, x0, y0, x1, y1, w, hand = 1) {
  c.save(); const u = w * 12;
  capsule(c, x0, y0, x1, y1, w, u);
  if (hand) { const a = Math.atan2(y1 - y0, x1 - x0); c.translate(x1, y1); c.rotate(a);
    blob(c, u, () => { c.beginPath(); c.ellipse(w * .35, 0, w * .95, w * .78, 0, 0, 7); });
    for (let i = -1.5; i <= 1.5; i++) blob(c, u, () => { c.beginPath(); c.roundRect(w * .7, i * w * .36 - w * .14, w * .85, w * .28, w * .14); });
    blob(c, u, () => { c.beginPath(); c.roundRect(w * .05, -w * .95, w * .62, w * .28, w * .14); });
    c.fillStyle = SIL; c.beginPath(); c.ellipse(w * .35, 0, w * .93, w * .76, 0, 0, 7); c.fill(); // merge palm over finger roots
  }
  c.restore();
}

// ---------- scene registry + generic black quote card ----------
const S = {};

S.card = (t, d, p) => {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const a = clamp(t / .8) * clamp((d - t) / .7);
  ctx.globalAlpha = a; ctx.fillStyle = '#e9e6de'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  p.lines.forEach((l, i) => { const la = clamp((t - (p.stag || 0) * i) / .8);
    ctx.globalAlpha = a * la; ctx.font = `${p.size || 46}px ${p.font || 'Trirong'}`; ctx.fillText(l, W / 2, H / 2 + (i - (p.lines.length - 1) / 2) * (p.size || 46) * 1.6); });
  if (p.sub) { ctx.globalAlpha = a * clamp((t - 1.2) / .8) * .6; ctx.font = `34px Sarabun`; ctx.fillText(p.sub, W / 2, H / 2 + 130); }
  ctx.globalAlpha = 1;
};


S.title = (t, d, p) => S.card(t, d, p);   // end title card (same look)
