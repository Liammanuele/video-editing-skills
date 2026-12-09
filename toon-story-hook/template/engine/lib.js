// helpers, palette, trees, character, phone, UI cards, captions
const W = 1080, H = 1920;
const cv = document.getElementById('c'); let X = cv.getContext('2d');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const eOut = t => { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); };
const back = t => { t = clamp(t, 0, 1); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function rr(x, y, w, h, r) { X.beginPath(); X.roundRect(x, y, w, h, r); }
function vgrad(y0, y1, stops) { const g = X.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
function hgrad(x0, x1, stops) { const g = X.createLinearGradient(x0, 0, x1, 0); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
function rad(x, y, r0, r1, stops) { const g = X.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
function circle(x, y, r, fill) { X.beginPath(); X.arc(x, y, r, 0, Math.PI * 2); X.fillStyle = fill; X.fill(); }

const F = 'Kanit';
const C = {
  cream: '#F5EFE1', creamD: '#E6DCC6', ink: '#2A2622', inkS: '#6B6257', red: '#D63B30', yel: '#FFD24A',
  green: '#3E9A5C', skin: '#f3c7a5', skinS: '#dda07c', hat: '#33476B', hatS: '#24344F', jacket: '#d9c6a2', jacketS: '#a8946f',
  pants: '#2C3348', pack: '#E5862C', packS: '#B9651B', boot: '#4A3527'
};

// ---------- camera ----------
// keys: [[t, scale, fx, fy]] interpolated smoothly; hard jump if key has cut:true
function camAt(keys, t) {
  let k0 = keys[0], k1 = keys[keys.length - 1];
  for (let i = 0; i < keys.length - 1; i++) if (t >= keys[i][0] && t <= keys[i + 1][0]) { k0 = keys[i]; k1 = keys[i + 1]; break; }
  if (t < keys[0][0]) k1 = k0;
  if (k1.cut) return { s: k0[1], x: k0[2], y: k0[3] };
  const u = k1 === k0 ? 0 : (t - k0[0]) / (k1[0] - k0[0]);
  const e = u; // linear drift = constant slow push
  return { s: lerp(k0[1], k1[1], e), x: lerp(k0[2], k1[2], e), y: lerp(k0[3], k1[3], e) };
}
function applyCam(c, depth = 1) {
  const s = 1 + (c.s - 1) * depth;
  X.translate(W / 2, H / 2); X.scale(s, s); X.translate(-W / 2 - (c.x - W / 2) * depth * 0 , -H / 2);
  X.translate(-(c.x - W / 2) * depth * 0.15, -(c.y - H / 2) * depth * 0.15);
}
// zoom around focal point fx,fy
function camXf(c, depth = 1) {
  const s = 1 + (c.s - 1) * depth;
  X.translate(c.x, c.y); X.scale(s, s); X.translate(-c.x, -c.y);
}

// ---------- grain / vignette ----------
const grains = [];
for (let i = 0; i < 4; i++) {
  const g = document.createElement('canvas'); g.width = 540; g.height = 960; const gx = g.getContext('2d');
  const im = gx.createImageData(540, 960); const r = rng(77 + i);
  for (let p = 0; p < im.data.length; p += 4) { const v = 128 + (r() - .5) * 120; im.data[p] = im.data[p + 1] = im.data[p + 2] = v; im.data[p + 3] = 255; }
  gx.putImageData(im, 0, 0); grains.push(g);
}
function finish(t, vig = .55) {
  X.save(); X.globalCompositeOperation = 'overlay'; X.globalAlpha = .13;
  X.drawImage(grains[Math.floor(t * 12) % 4], 0, 0, W, H); X.restore();
  X.fillStyle = rad(W / 2, H * .45, H * .28, H * .75, [[0, 'rgba(0,0,0,0)'], [1, `rgba(8,10,20,${vig})`]]); X.fillRect(0, 0, W, H);
}

// ---------- environment ----------
function sky(top, mid, bot) { X.fillStyle = vgrad(0, H, [[0, top], [.55, mid], [1, bot]]); X.fillRect(-400, -400, W + 800, H + 800); }
function pine(x, y, h, col, shade, trunk = '#3a2f2a') {
  const w = h * .42;
  X.fillStyle = trunk; X.fillRect(x - h * .025, y - h * .18, h * .05, h * .2);
  for (let i = 0; i < 3; i++) {
    const ty = y - h * (.12 + i * .27), th = h * (.5 - i * .06), tw = w * (1 - i * .22);
    X.beginPath(); X.moveTo(x, ty - th); X.lineTo(x - tw / 2, ty); X.quadraticCurveTo(x, ty + th * .08, x, ty + th * .06); X.closePath(); X.fillStyle = col; X.fill();
    X.beginPath(); X.moveTo(x, ty - th); X.lineTo(x + tw / 2, ty); X.quadraticCurveTo(x, ty + th * .08, x, ty + th * .06); X.closePath(); X.fillStyle = shade; X.fill();
  }
}
function broad(x, y, h, col, shade, trunk = '#3a2f2a') {
  X.strokeStyle = trunk; X.lineWidth = h * .06; X.lineCap = 'round';
  X.beginPath(); X.moveTo(x, y); X.lineTo(x, y - h * .55); X.stroke();
  const r = h * .26;
  const blobs = [[0, -.72, 1], [-.55, -.6, .75], [.55, -.6, .75], [-.25, -.9, .7], [.3, -.88, .72]];
  for (const [bx, by, br] of blobs) circle(x + bx * r, y + by * h, r * br, col);
  X.save(); X.beginPath(); X.rect(x + r * .1, y - h * 1.2, r * 2, h); X.clip();
  for (const [bx, by, br] of blobs) circle(x + bx * r, y + by * h, r * br, shade); X.restore();
}
// a row of trees; dx = horizontal parallax shift
function treeRow(seed, y, n, hmin, hmax, col, shade, dx = 0, mix = .6, x0 = -250, x1 = W + 250) {
  const r = rng(seed);
  const list = [];
  for (let i = 0; i < n; i++) list.push([lerp(x0, x1, (i + r() * .8) / n), y + r() * 40, lerp(hmin, hmax, r()), r() < mix]);
  list.sort((a, b) => a[1] - b[1]);
  for (const [x, yy, h, p] of list) (p ? pine : broad)(x + dx, yy, h, col, shade);
}
function mist(y, h, col, a) { X.fillStyle = vgrad(y - h, y + h, [[0, 'rgba(0,0,0,0)'], [.5, col.replace('A', a)], [1, 'rgba(0,0,0,0)']]); X.fillRect(-400, y - h, W + 800, h * 2); }
function ground(y, col1, col2, wobble = 30, seed = 3) {
  const r = rng(seed); X.beginPath(); X.moveTo(-400, H + 400); X.lineTo(-400, y);
  for (let x = -400; x <= W + 400; x += 120) X.lineTo(x, y + Math.sin(x * .004 + seed) * wobble + r() * 8);
  X.lineTo(W + 400, H + 400); X.closePath(); X.fillStyle = vgrad(y - wobble, H, [[0, col1], [1, col2]]); X.fill();
}
function rays(x, y, ang, spread, len, col, a) {
  X.save(); X.globalCompositeOperation = 'screen';
  for (let i = 0; i < 5; i++) {
    const a0 = ang + (i - 2) * spread * .35, w = spread * (.08 + (i % 2) * .05);
    X.beginPath(); X.moveTo(x, y); X.lineTo(x + Math.cos(a0 - w) * len, y + Math.sin(a0 - w) * len); X.lineTo(x + Math.cos(a0 + w) * len, y + Math.sin(a0 + w) * len); X.closePath();
    const g = X.createLinearGradient(x, y, x + Math.cos(a0) * len, y + Math.sin(a0) * len); g.addColorStop(0, col.replace('A', a)); g.addColorStop(1, col.replace('A', 0));
    X.fillStyle = g; X.fill();
  }
  X.restore();
}
function beam(x, y, ang, len, half, a = .55) {
  X.save(); X.globalCompositeOperation = 'screen';
  X.beginPath(); X.moveTo(x, y); X.lineTo(x + Math.cos(ang - half) * len, y + Math.sin(ang - half) * len); X.lineTo(x + Math.cos(ang + half) * len, y + Math.sin(ang + half) * len); X.closePath();
  const g = X.createLinearGradient(x, y, x + Math.cos(ang) * len, y + Math.sin(ang) * len); g.addColorStop(0, `rgba(255,236,170,${a})`); g.addColorStop(1, 'rgba(255,236,170,0)');
  X.fillStyle = g; X.fill();
  X.fillStyle = rad(x, y, 0, 60, [[0, `rgba(255,245,200,${a * 1.4})`], [1, 'rgba(255,245,200,0)']]); X.fillRect(x - 60, y - 60, 120, 120);
  X.restore();
}
function rock(x, y, w, h, col, shade) {
  X.beginPath(); X.moveTo(x - w / 2, y); X.lineTo(x - w * .42, y - h * .7); X.lineTo(x - w * .1, y - h); X.lineTo(x + w * .3, y - h * .85); X.lineTo(x + w / 2, y); X.closePath(); X.fillStyle = col; X.fill();
  X.beginPath(); X.moveTo(x - w * .1, y - h); X.lineTo(x + w * .3, y - h * .85); X.lineTo(x + w / 2, y); X.lineTo(x + w * .05, y); X.closePath(); X.fillStyle = shade; X.fill();
}
function bush(x, y, r, col, shade) {
  for (const [bx, by, br] of [[-.8, 0, .7], [0, -.3, 1], [.8, 0, .75], [.35, .1, .7], [-.35, .1, .7]]) circle(x + bx * r, y + by * r, r * br, col);
  X.save(); X.beginPath(); X.rect(x, y - r * 2, r * 3, r * 3); X.clip();
  for (const [bx, by, br] of [[0, -.3, 1], [.8, 0, .75], [.35, .1, .7]]) circle(x + bx * r, y + by * r, r * br, shade); X.restore();
}

// ---------- character ----------
// side view, unit coords: feet y=0, height ~600. angles 0 = straight down, + = forward
function limb(x, y, a1, l1, a2, l2, dir, w, col) {
  const kx = x + Math.sin(a1) * l1 * dir, ky = y + Math.cos(a1) * l1;
  const fx = kx + Math.sin(a1 + a2) * l2 * dir, fy = ky + Math.cos(a1 + a2) * l2;
  X.strokeStyle = col; X.lineWidth = w; X.lineCap = 'round'; X.lineJoin = 'round';
  X.beginPath(); X.moveTo(x, y); X.lineTo(kx, ky); X.lineTo(fx, fy); X.stroke();
  return [fx, fy, a1 + a2];
}
function foot(x, y, a, dir, col) { X.fillStyle = col; X.save(); X.translate(x, y); X.scale(dir, 1); rr(-14, -12, 50, 26, 12); X.fill(); X.restore(); }
function hand(x, y, col) { circle(x, y, 13, col); }
function head(cx, cy, dir, face = {}, lamp = 0) {
  // neck
  X.fillStyle = C.skinS; X.fillRect(cx - 12, cy + 30, 24, 40);
  // head
  X.beginPath(); X.ellipse(cx, cy, 46, 54, 0, 0, Math.PI * 2); X.fillStyle = C.skin; X.fill();
  X.save(); X.beginPath(); X.ellipse(cx, cy, 46, 54, 0, 0, Math.PI * 2); X.clip();
  X.fillStyle = C.skinS; X.fillRect(cx - 46 * dir - (dir < 0 ? 0 : 0), cy - 60, dir > 0 ? 18 : -18, 120); X.restore();
  // ear
  if (dir) circle(cx - 10 * dir, cy + 4, 10, C.skinS);
  // face
  const ex = dir === 0 ? [cx - 16, cx + 16] : [cx + 24 * dir];
  X.fillStyle = '#1d1a18';
  for (const e of ex) { if (face.wide) { circle(e, cy - 2, 7, '#fff'); circle(e, cy - 2, 4, '#1d1a18'); } else if (face.closed) { X.fillRect(e - 7, cy - 2, 14, 3); } else circle(e, cy - 2, 5, '#1d1a18'); }
  X.strokeStyle = '#3a2a22'; X.lineWidth = 4; X.lineCap = 'round';
  for (const e of ex) { X.beginPath(); const w = face.worry ? 7 : 0; X.moveTo(e - 9, cy - 16 + (face.worry ? (dir >= 0 ? w : -w) * (e < cx ? -1 : 1) * (dir === 0 ? 1 : 0) : 0)); X.lineTo(e + 9, cy - 16 - (face.worry ? 5 : 0)); X.stroke(); }
  const mx = dir === 0 ? cx : cx + 20 * dir;
  X.beginPath();
  if (face.o) { circle(mx, cy + 26, 7, '#5a2e26'); }
  else if (face.worry) { X.moveTo(mx - 9, cy + 28); X.quadraticCurveTo(mx, cy + 21, mx + 9, cy + 28); X.stroke(); }
  else { X.moveTo(mx - 8, cy + 25); X.lineTo(mx + 8, cy + 25); X.stroke(); }
  // hat
  X.fillStyle = C.hat; X.beginPath(); X.ellipse(cx, cy - 40, 66, 16, 0, 0, Math.PI * 2); X.fill();
  X.beginPath(); X.moveTo(cx - 44, cy - 42); X.quadraticCurveTo(cx - 44, cy - 92, cx, cy - 94); X.quadraticCurveTo(cx + 44, cy - 92, cx + 44, cy - 42); X.closePath(); X.fill();
  X.fillStyle = C.hatS; X.beginPath(); X.moveTo(cx + 4 * (dir || 1), cy - 94); X.quadraticCurveTo(cx + 44, cy - 92, cx + 44, cy - 42); X.lineTo(cx + 4, cy - 42); X.closePath(); X.fill();
  X.fillStyle = '#2b2b2b'; X.fillRect(cx - 44, cy - 54, 88, 9);
  // headlamp
  const lx = dir === 0 ? cx : cx + 40 * dir;
  rr(lx - 13, cy - 60, 26, 20, 6); X.fillStyle = '#3b3b3b'; X.fill();
  circle(lx + (dir || 0) * 6, cy - 50, 7, lamp ? '#FFF3BF' : '#9aa');
  return [lx + (dir || 0) * 12, cy - 50];
}
// pose: {hip:[x,y], lean, legs:[[a1,a2],[a1,a2]], arms:[[a1,a2],[a1,a2]], face, lamp}
function guySide(x, y, s, dir, p) {
  X.save(); X.translate(x, y); X.scale(s, s);
  const hip = p.hip || [0, -290];
  const lean = p.lean || 0;
  const sh = [hip[0] + Math.sin(lean) * 200 * dir, hip[1] - Math.cos(lean) * 200];
  const hc = [sh[0] + Math.sin(lean) * 95 * dir, sh[1] - Math.cos(lean) * 95];
  const L = p.legs || [[.2, 0], [-.2, 0]], A = p.arms || [[.15, -.2], [-.15, -.2]];
  // back arm & leg
  let f = limb(sh[0], sh[1], A[1][0], 120, A[1][1], 115, dir, 22, C.jacketS); hand(f[0], f[1], C.skinS);
  f = limb(hip[0], hip[1], L[1][0], 145, L[1][1], 145, dir, 30, '#232a3d'); foot(f[0], f[1], 0, dir, C.boot);
  // backpack
  X.save(); X.translate(sh[0] - 52 * dir * Math.cos(lean), (sh[1] + hip[1]) / 2 - 10); X.rotate(lean * dir);
  rr(-42, -90, 84, 170, 22); X.fillStyle = C.pack; X.fill(); rr(-42, -90, 84, 60, 22); X.fillStyle = C.packS; X.fill(); X.restore();
  // torso
  X.strokeStyle = C.jacket; X.lineWidth = 92; X.lineCap = 'round'; X.beginPath(); X.moveTo(hip[0], hip[1] - 20); X.lineTo(sh[0], sh[1] + 25); X.stroke();
  X.strokeStyle = C.jacketS; X.lineWidth = 30; X.beginPath(); X.moveTo(hip[0] - 22 * dir, hip[1] - 20); X.lineTo(sh[0] - 22 * dir, sh[1] + 25); X.stroke();
  X.strokeStyle = C.pack; X.lineWidth = 12; X.beginPath(); X.moveTo(sh[0] + 10 * dir, sh[1] + 10); X.lineTo(lerp(sh[0], hip[0], .6) + 8 * dir, lerp(sh[1], hip[1], .6)); X.stroke();
  // front leg
  f = limb(hip[0], hip[1], L[0][0], 145, L[0][1], 145, dir, 30, C.pants); foot(f[0], f[1], 0, dir, C.boot);
  const lamp = head(hc[0], hc[1], dir, p.face || {}, p.lamp);
  // front arm
  f = limb(sh[0], sh[1], A[0][0], 120, A[0][1], 115, dir, 22, C.jacket); hand(f[0], f[1], C.skin);
  X.restore();
  return { lamp: [x + lamp[0] * s, y + lamp[1] * s], hand: [x + f[0] * s, y + f[1] * s] };
}
function walkPose(ph, dir = 1, fast = 1) {
  const a = Math.sin(ph) * .5 * fast;
  return { lean: .08 * fast, legs: [[a, Math.max(0, -Math.sin(ph + .6)) * .9], [-a, Math.max(0, Math.sin(ph + .6)) * .9]], arms: [[-a * .8, -.35], [a * .8, -.35]], hip: [0, -290 + Math.abs(Math.cos(ph)) * -8] };
}
const sitPose = (extra = {}) => Object.assign({ hip: [0, -40], lean: -.12, legs: [[1.75, -1.5], [1.6, -1.35]], arms: [[.7, -1.1], [.5, -1]] }, extra);

// ---------- phone ----------
function phone(x, y, w, h, ang, drawScreen) {
  X.save(); X.translate(x, y); X.rotate(ang);
  X.shadowColor = 'rgba(0,0,0,.45)'; X.shadowBlur = 40; X.shadowOffsetY = 18;
  rr(-w / 2, -h / 2, w, h, w * .12); X.fillStyle = '#16181d'; X.fill(); X.shadowColor = 'transparent';
  rr(-w / 2 + 12, -h / 2 + 12, w - 24, h - 24, w * .1); X.save(); X.clip();
  X.translate(-w / 2 + 12, -h / 2 + 12); drawScreen(w - 24, h - 24); X.restore();
  rr(-w * .12, -h / 2 + 22, w * .24, 18, 9); X.fillStyle = '#000'; X.fill();
  X.restore();
}
function handHold(x, y, s, skin = C.skin, sleeve = C.jacket) {
  X.save(); X.translate(x, y); X.scale(s, s);
  X.fillStyle = sleeve; X.beginPath(); X.moveTo(-60, 200); X.lineTo(200, 200); X.lineTo(320, 1000); X.lineTo(-20, 1000); X.fill();
  X.fillStyle = C.jacketS; X.fillRect(-60, 190, 260, 40);
  X.fillStyle = skin; rr(-200, -260, 360, 470, 150); X.fill();
  X.fillStyle = C.skinS; rr(40, -200, 120, 400, 60); X.fill();
  X.restore();
}
function fingers(x, y, s, side) { // fingers wrapping on phone edge
  X.save(); X.translate(x, y); X.scale(s, s); X.fillStyle = C.skin;
  for (let i = 0; i < 4; i++) { rr(side > 0 ? -10 : -40, i * 62, 50, 52, 24); X.fill(); }
  X.restore();
}

// ---------- text ----------
function txt(s, x, y, size, col, weight = 600, align = 'center', base = 'alphabetic') {
  X.font = `${weight} ${size}px ${F}`; X.fillStyle = col; X.textAlign = align; X.textBaseline = base; X.fillText(s, x, y);
}
function tw(s, size, weight = 600) { X.font = `${weight} ${size}px ${F}`; return X.measureText(s).width; }

// ---------- UI card ----------
function card(t, t0, x, y, w, h, drawIn, t1 = 1e9) {
  const k = back((t - t0) / .32), out = ease((t1 - t) / .2);
  const a = clamp((t - t0) / .15, 0, 1) * out; if (a <= 0) return;
  X.save(); X.globalAlpha = a; X.translate(x + w / 2, y + h / 2); const s = lerp(.82, 1, k) * lerp(.92, 1, out); X.scale(s, s); X.translate(-w / 2, -h / 2);
  X.shadowColor = 'rgba(0,0,0,.35)'; X.shadowBlur = 30; X.shadowOffsetY = 12;
  rr(0, 0, w, h, 26); X.fillStyle = C.cream; X.fill(); X.shadowColor = 'transparent';
  X.strokeStyle = 'rgba(255,255,255,.7)'; X.lineWidth = 2; rr(1, 1, w - 2, h - 2, 25); X.stroke();
  drawIn(w, h); X.restore();
}
function cardHead(label, icon, col = C.inkS, dot = C.red) {
  circle(30, 32, 7, dot); txt(label, 46, 42, 26, col, 500, 'left');
}
function pill(s, x, y, size, bg, fg = '#fff', align = 'center') {
  const w = tw(s, size, 600) + size * .9, h = size * 1.45;
  const x0 = align === 'center' ? x - w / 2 : x;
  rr(x0, y - h / 2, w, h, h * .28); X.fillStyle = bg; X.fill(); txt(s, x0 + w / 2, y + size * .36, size, fg, 600);
  return w;
}
function check(x, y, on, k = 1) {
  k = clamp(k, 0, 1);
  rr(x, y, 40, 40, 10); X.fillStyle = on ? C.green : '#fff'; X.fill(); X.strokeStyle = on ? C.green : '#c9bfaa'; X.lineWidth = 3; X.stroke();
  if (on) { X.strokeStyle = '#fff'; X.lineWidth = 6; X.lineCap = 'round'; X.beginPath(); X.moveTo(x + 10, y + 21); X.lineTo(x + 10 + 7 * Math.min(1, k * 2), y + 21 + 7 * Math.min(1, k * 2)); if (k > .5) X.lineTo(x + 17 + 13 * (k - .5) * 2, y + 28 - 17 * (k - .5) * 2); X.stroke(); }
}
function xmark(x, y, r, col = C.red, w = 10) { X.strokeStyle = col; X.lineWidth = w; X.lineCap = 'round'; X.beginPath(); X.moveTo(x - r, y - r); X.lineTo(x + r, y + r); X.moveTo(x + r, y - r); X.lineTo(x - r, y + r); X.stroke(); }
function clockCard(t, t0, x, y, label, time, t1) {
  card(t, t0, x, y, 300, 128, (w, h) => {
    cardHead(label); circle(48, 88, 20, '#fff'); X.strokeStyle = C.ink; X.lineWidth = 4; X.beginPath(); X.arc(48, 88, 20, 0, 7); X.stroke();
    X.beginPath(); X.moveTo(48, 88); X.lineTo(48, 74); X.moveTo(48, 88); X.lineTo(58 + Math.sin(t * 3) * 2, 92); X.stroke();
    txt(time, 84, 108, 58, C.ink, 600, 'left');
  }, t1);
}

// ---------- captions ----------
// markup: *yellow*  [red pill]
function caption(s, t, t0, t1) {
  const a = clamp((t - t0) / .08, 0, 1) * clamp((t1 - t) / .06, 0, 1); if (a <= 0) return;
  const size = 58, y = 1240;
  const parts = []; let re = /(\*[^*]+\*|\[[^\]]+\])/g, last = 0, m;
  while ((m = re.exec(s))) { if (m.index > last) parts.push(['n', s.slice(last, m.index)]); parts.push([m[0][0] === '*' ? 'y' : 'r', m[0].slice(1, -1)]); last = re.lastIndex; }
  if (last < s.length) parts.push(['n', s.slice(last)]);
  const padR = 24; let total = 0; const ws = parts.map(([k, p]) => { const w = tw(p, size) + (k === 'r' ? padR * 2 : 0); total += w; return w; });
  let x = W / 2 - total / 2;
  X.save(); X.globalAlpha = a; X.translate(0, (1 - eOut((t - t0) / .15)) * 10);
  parts.forEach(([k, p], i) => {
    if (k === 'r') { X.shadowColor = 'rgba(0,0,0,.35)'; X.shadowBlur = 16; rr(x, y - size * .98, ws[i], size * 1.42, 14); X.fillStyle = C.red; X.fill(); X.shadowColor = 'transparent'; txt(p, x + padR, y, size, '#fff', 600, 'left'); }
    else { X.shadowColor = 'rgba(0,0,0,.65)'; X.shadowBlur = 14; X.shadowOffsetY = 3; txt(p, x, y, size, k === 'y' ? C.yel : '#fff', 600, 'left'); X.shadowColor = 'transparent'; X.shadowOffsetY = 0; }
    x += ws[i];
  });
  X.restore();
}

function thumbR(x, y, w, h, ang) { // hand fingers over the phone edges
  X.save(); X.translate(x, y); X.rotate(ang); X.fillStyle = C.skin;
  for (let i = 0; i < 3; i++) { rr(w / 2 - 22, h * .08 + i * 74, 58, 62, 28); X.fill(); }
  X.fillStyle = C.skinS; for (let i = 0; i < 3; i++) { rr(w / 2 + 8, h * .08 + i * 74 + 8, 28, 46, 14); X.fill(); }
  X.fillStyle = C.skin; X.save(); X.translate(-w / 2 + 6, h * .3); X.rotate(.35); rr(-36, -20, 70, 170, 34); X.fill(); X.restore();
  X.restore();
}
