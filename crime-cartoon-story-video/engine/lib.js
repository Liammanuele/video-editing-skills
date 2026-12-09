// ===== Room 404 — 2D vector cartoon engine (Vyond-like look) =====
const W = 1920, H = 1080, FPS = 30;
const C = {
  ink: '#1d1b22', red: '#B3262E', cream: '#F4EEE3', cream2: '#E9E1D2', grey: '#8a8580',
  skin: '#E9B48C', skinSh: '#D49A72', skinOld: '#DDA77F', skinOldSh: '#C48C66',
  hair: '#26252d', jacket: '#3b4250', jacketSh: '#2c3240', tee: '#ECEBE6',
  blouse: '#6E3A6E', blouseSh: '#562B57', silver: '#C9C9CF'
};
const ease = {
  io: t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
  out: t => 1 - Math.pow(1 - t, 3),
  back: t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
};
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const prog = (t, a, d) => clamp((t - a) / d);

function rr(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function fillRR(ctx, x, y, w, h, r, fill) { rr(ctx, x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); }
function ell(ctx, x, y, rx, ry, fill) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); }
function poly(ctx, pts, fill) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); }
function line(ctx, x1, y1, x2, y2, col, w) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke(); }
function rnd(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function shade(hex, k) { // k<0 darker, k>0 lighter
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255;
  const f = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
  return `rgb(${f(r)},${f(g)},${f(b)})`;
}

// ---------- offscreen cache (static, optionally blurred, backgrounds) ----------
const CACHE = {};
const FACT = {};
function layer(key, fn, blur = 0, w = W, h = H) {
  if (CACHE[key]) return CACHE[key];
  if (!fn && FACT[key]) { fn = FACT[key][0]; blur = FACT[key][1]; }
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'); fn(x);
  if (blur) {
    const c2 = document.createElement('canvas'); c2.width = w; c2.height = h;
    const x2 = c2.getContext('2d'); x2.filter = `blur(${blur}px)`;
    x2.drawImage(c, -blur * 2, -blur * 2, w + blur * 4, h + blur * 4); // avoid dark edges
    CACHE[key] = c2; return c2;
  }
  CACHE[key] = c; return c;
}

// ---------- characters ----------
// local coords: head centre at (0,0); head ~ 210 wide. Body goes down to ~+560.
function headShape(ctx) {
  ctx.beginPath();
  ctx.moveTo(0, -122);
  ctx.bezierCurveTo(70, -122, 106, -80, 106, -10);
  ctx.bezierCurveTo(106, 60, 82, 112, 0, 118);
  ctx.bezierCurveTo(-82, 112, -106, 60, -106, -10);
  ctx.bezierCurveTo(-106, -80, -70, -122, 0, -122);
  ctx.closePath();
}
function face(ctx, o, skin, skinSh) {
  // ears
  ell(ctx, -104, 8, 22, 28, skinSh); ell(ctx, 104, 8, 22, 28, skin);
  ell(ctx, -104, 8, 11, 16, shade(skinSh, -.12)); ell(ctx, 104, 8, 11, 16, skinSh);
  // head + shading
  ctx.save(); headShape(ctx); ctx.fillStyle = skin; ctx.fill(); ctx.clip();
  ell(ctx, -70, 20, 80, 150, skinSh + '00'); // noop placeholder
  ctx.globalAlpha = .55; ell(ctx, -150, 30, 90, 170, skinSh); ctx.globalAlpha = 1;
  ctx.globalAlpha = .18; ell(ctx, 40, -60, 60, 40, '#fff'); ctx.globalAlpha = 1;
  ctx.restore();
  const lx = (o.look || 0) * 8, ly = (o.lookY || 0) * 6;
  // cheeks
  ctx.globalAlpha = o.blush ? .5 : .22; ell(ctx, -58, 52, 20, 12, '#E07A6E'); ell(ctx, 58, 52, 20, 12, '#E07A6E'); ctx.globalAlpha = 1;
  // brows
  const bw = o.worry ? 1 : 0, ang = o.angry ? -1 : 0;
  ctx.lineCap = 'round';
  line(ctx, -58, -30 - bw * 6 + ang * -6, -22, -34 + bw * 4 + ang * 6, o.browCol || '#2a2324', 7);
  line(ctx, 22, -34 + bw * 4 + ang * 6, 58, -30 - bw * 6 + ang * -6, o.browCol || '#2a2324', 7);
  // eyes
  const blink = o.blink;
  for (const s of [-1, 1]) {
    const ex = s * 38 + lx, ey = 4 + ly;
    if (blink) { line(ctx, ex - 10, ey, ex + 10, ey, '#1b1718', 4); continue; }
    const sc = o.wide ? 1.35 : 1;
    if (o.wide) ell(ctx, ex, ey, 15, 17, '#fff');
    ell(ctx, ex, ey, 9 * sc, 12 * sc, '#1b1718');
    ell(ctx, ex + 3, ey - 4, 3, 3.5, '#fff');
  }
  // nose
  ctx.beginPath(); ctx.moveTo(-6, 34); ctx.quadraticCurveTo(0, 40, 6, 34); ctx.strokeStyle = skinSh; ctx.lineWidth = 4; ctx.stroke();
  // mouth
  const m = o.mouth || 0;
  if (m > .08) {
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, 66, 16 + m * 4, 4 + m * 14, 0, 0, Math.PI * 2); ctx.fillStyle = '#6d2027'; ctx.fill(); ctx.clip();
    ell(ctx, 0, 66 + 6 + m * 10, 14, 8, '#d9707a'); ctx.restore();
  } else if (o.frown) {
    ctx.beginPath(); ctx.moveTo(-16, 72); ctx.quadraticCurveTo(0, 60, 16, 72); ctx.strokeStyle = '#6d2027'; ctx.lineWidth = 5; ctx.stroke();
  } else if (o.wavy) {
    ctx.beginPath(); ctx.moveTo(-18, 68); for (let i = 0; i <= 6; i++) ctx.lineTo(-18 + i * 6, 68 + (i % 2 ? -4 : 3)); ctx.strokeStyle = '#6d2027'; ctx.lineWidth = 4; ctx.stroke();
  } else {
    const s = o.smile == null ? .5 : o.smile;
    ctx.beginPath(); ctx.moveTo(-22, 64); ctx.quadraticCurveTo(0, 64 + 16 * s, 22, 64); ctx.strokeStyle = '#6d2027'; ctx.lineWidth = 5; ctx.stroke();
  }
  if (o.sweat) { ctx.globalAlpha = .9; ctx.beginPath(); ctx.moveTo(84, -50); ctx.quadraticCurveTo(96, -26, 84, -20); ctx.quadraticCurveTo(72, -26, 84, -50); ctx.fillStyle = '#9fd3f3'; ctx.fill(); ctx.globalAlpha = 1; }
}

function chenHair(ctx) {
  ctx.save(); headShape(ctx); ctx.clip();
  ctx.beginPath(); ctx.moveTo(-120, -20); ctx.bezierCurveTo(-110, -70, -80, -62, -40, -72); ctx.quadraticCurveTo(0, -80, 40, -72);
  ctx.bezierCurveTo(80, -62, 110, -70, 120, -20); ctx.lineTo(120, -140); ctx.lineTo(-120, -140); ctx.closePath();
  ctx.fillStyle = C.hair; ctx.fill();
  // ridges (like ref buzz-cut)
  ctx.strokeStyle = 'rgba(255,255,255,.10)'; ctx.lineWidth = 4;
  for (let i = -5; i <= 5; i++) { ctx.beginPath(); ctx.moveTo(i * 19, -76 + Math.abs(i) * 3); ctx.quadraticCurveTo(i * 22, -105, i * 12, -125); ctx.stroke(); }
  ctx.restore();
}
function jitHair(ctx) {
  ell(ctx, 0, -128, 46, 36, '#B9B6BC'); ell(ctx, -10, -138, 22, 14, '#D7D5DA');
  ctx.save(); headShape(ctx); ctx.clip();
  ctx.beginPath(); ctx.moveTo(-120, 10); ctx.bezierCurveTo(-112, -60, -60, -70, -10, -78); ctx.quadraticCurveTo(50, -62, 120, 10);
  ctx.lineTo(120, -140); ctx.lineTo(-120, -140); ctx.closePath(); ctx.fillStyle = '#B9B6BC'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 3;
  for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(i * 22, -70); ctx.quadraticCurveTo(i * 26 + 10, -100, i * 18, -126); ctx.stroke(); }
  ctx.restore();
  // wrinkles
  ctx.strokeStyle = 'rgba(120,70,50,.35)'; ctx.lineWidth = 3;
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 58, 24); ctx.quadraticCurveTo(s * 64, 30, s * 60, 38); ctx.stroke(); ctx.beginPath(); ctx.moveTo(s * 34, 46); ctx.quadraticCurveTo(s * 40, 62, s * 32, 78); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-26, -50); ctx.quadraticCurveTo(0, -56, 26, -50); ctx.stroke();
}
function chenBody(ctx, o) {
  const sw = Math.sin((o.t || 0) * 1.3) * 2;
  fillRR(ctx, -36, 96, 72, 70, 20, C.skinSh);
  // torso
  ctx.beginPath(); ctx.moveTo(-170, 230); ctx.bezierCurveTo(-170, 160, -120, 150, -60, 146); ctx.lineTo(60, 146);
  ctx.bezierCurveTo(120, 150, 170, 160, 170, 230); ctx.lineTo(186, 640); ctx.lineTo(-186, 640); ctx.closePath();
  ctx.fillStyle = C.jacket; ctx.fill();
  poly(ctx, [[-48, 146], [48, 146], [40, 640], [-40, 640]], C.tee);
  poly(ctx, [[-60, 146], [-20, 150], [-46, 300], [-82, 240]], C.jacketSh);
  poly(ctx, [[60, 146], [20, 150], [46, 300], [82, 240]], C.jacketSh);
  line(ctx, -50, 300, -46, 640, '#2a303b', 5); line(ctx, 50, 300, 46, 640, '#2a303b', 5);
  fillRR(ctx, -150, 330, 70, 50, 8, C.jacketSh);
  // arms
  if (o.arm === 'up') {
    fillRR(ctx, 150 + sw, 190, 66, 220, 30, C.jacketSh);
    ctx.save(); ctx.translate(200, 380); ctx.rotate(-2.4); fillRR(ctx, -30, 0, 60, 190, 28, C.jacket); ctx.restore();
    hand(ctx, 330, 300, -0.6, .55, null, 'open');
  } else {
    fillRR(ctx, 150 + sw, 190, 66, 420, 30, C.jacketSh);
  }
  fillRR(ctx, -216 - sw, 190, 66, 420, 30, C.jacketSh);
}
function jitBody(ctx, o) {
  fillRR(ctx, -32, 96, 64, 70, 20, C.skinOldSh);
  ctx.beginPath(); ctx.moveTo(-160, 230); ctx.bezierCurveTo(-160, 170, -110, 152, -50, 148); ctx.lineTo(50, 148);
  ctx.bezierCurveTo(110, 152, 160, 170, 160, 230); ctx.lineTo(176, 640); ctx.lineTo(-176, 640); ctx.closePath();
  ctx.fillStyle = C.blouse; ctx.fill();
  ctx.globalAlpha = .5; poly(ctx, [[-160, 230], [-100, 170], [-90, 640], [-176, 640]], C.blouseSh); ctx.globalAlpha = 1;
  // collar
  poly(ctx, [[-52, 146], [0, 196], [-30, 214], [-74, 160]], '#8a4e8a'); poly(ctx, [[52, 146], [0, 196], [30, 214], [74, 160]], '#8a4e8a');
  for (let i = 0; i < 4; i++) ell(ctx, 0, 236 + i * 70, 9, 9, '#E8D9B0');
  // necklace + pattern dots
  ctx.beginPath(); ctx.arc(0, 120, 64, .35, Math.PI - .35); ctx.strokeStyle = '#D9B24A'; ctx.lineWidth = 4; ctx.stroke();
  const r = rnd(7); ctx.globalAlpha = .35;
  for (let i = 0; i < 40; i++) ell(ctx, -150 + r() * 300, 250 + r() * 380, 5, 5, '#c79bc7'); ctx.globalAlpha = 1;
  fillRR(ctx, -204, 196, 60, 400, 28, C.blouseSh); fillRR(ctx, 144, 196, 60, 400, 28, C.blouseSh);
}
// earrings for Jit
function jitEar(ctx) { ell(ctx, -104, 40, 7, 7, '#E3C25A'); ell(ctx, 104, 40, 7, 7, '#E3C25A'); }

function chen(ctx, x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const bob = Math.sin((o.t || 0) * 2.1) * 2;
  chenBody(ctx, o);
  ctx.translate(0, bob); ctx.rotate((o.tilt || 0));
  face(ctx, o, C.skin, C.skinSh); chenHair(ctx);
  ctx.restore();
}
function jit(ctx, x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const bob = Math.sin((o.t || 0) * 1.9) * 2;
  jitBody(ctx, o);
  ctx.translate(0, bob); ctx.rotate(o.tilt || 0);
  face(ctx, Object.assign({ browCol: '#8d8790' }, o), C.skinOld, C.skinOldSh); jitHair(ctx); jitEar(ctx);
  ctx.restore();
}
// back of Chen's head + shoulders (over-the-shoulder)
function chenBack(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-200, 240); ctx.bezierCurveTo(-190, 160, -120, 140, 0, 140); ctx.bezierCurveTo(120, 140, 190, 160, 200, 240); ctx.lineTo(220, 600); ctx.lineTo(-220, 600); ctx.closePath();
  ctx.fillStyle = C.jacketSh; ctx.fill();
  fillRR(ctx, -40, 90, 80, 70, 20, C.skinSh);
  ell(ctx, -104, 8, 22, 28, C.skinSh); ell(ctx, 104, 8, 22, 28, C.skinSh);
  headShape(ctx); ctx.fillStyle = C.hair; ctx.fill();
  ctx.save(); headShape(ctx); ctx.clip(); ctx.fillStyle = C.skinSh; ctx.fillRect(-120, 70, 240, 60);
  ctx.strokeStyle = 'rgba(255,255,255,.08)'; ctx.lineWidth = 5;
  for (let i = -5; i <= 5; i++) { ctx.beginPath(); ctx.moveTo(i * 20, 70); ctx.quadraticCurveTo(i * 24, -40, i * 10, -125); ctx.stroke(); }
  ctx.restore(); ctx.restore();
}
// small full-body figure (wide shots)
function tinyPerson(ctx, x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const ph = (o.walk || 0);
  const l1 = Math.sin(ph) * 14, l2 = -l1;
  fillRR(ctx, -14 + l1 * .3, 70, 13, 80, 6, o.pants || '#2b2e38'); fillRR(ctx, 2 + l2 * .3, 70, 13, 80, 6, o.pants || '#2b2e38');
  fillRR(ctx, -24, 0, 48, 84, 16, o.shirt || C.jacket);
  ell(ctx, 0, -24, 22, 25, o.skin || C.skin);
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, -24, 22, 25, 0, 0, 7); ctx.clip(); ctx.fillStyle = o.hair || C.hair; ctx.fillRect(-30, -60, 60, o.back ? 60 : 24); ctx.restore();
  if (o.suitcase) { fillRR(ctx, 26, 60, 36, 56, 6, o.suitcase); line(ctx, 34, 60, 22, 26, '#555', 3); ell(ctx, 32, 118, 4, 4, '#222'); ell(ctx, 56, 118, 4, 4, '#222'); }
  ctx.restore();
}

// ---------- POV hands ----------
function hand(ctx, x, y, ang, s, sleeve, pose = 'open', skin = C.skin, skinSh = C.skinSh) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  if (sleeve) { fillRR(ctx, -95, 120, 190, 700, 40, sleeve); fillRR(ctx, -100, 110, 200, 50, 20, shade(sleeve, -.2)); }
  fillRR(ctx, -70, -10, 140, 150, 50, skin); // palm
  const fingers = pose === 'point' ? [[-46, 0, 1.12], [-14, 1, .5], [16, 1, .48], [44, 1, .42]]
    : pose === 'hold' ? [[-48, 1, .55], [-16, 1, .62], [16, 1, .62], [46, 1, .55]]
      : [[-50, 0, .82], [-17, 0, .95], [17, 0, .92], [49, 0, .78]];
  for (const [fx, curl, len] of fingers) {
    const L = 120 * len;
    fillRR(ctx, fx - 15, -L + 10, 30, L, 15, skin);
    ctx.globalAlpha = .9; fillRR(ctx, fx - 9, -L + 16, 18, 20, 8, '#F6D2BC'); ctx.globalAlpha = 1; // nail
    line(ctx, fx - 9, -L * .45, fx + 9, -L * .45, skinSh, 3);
  }
  ctx.save(); ctx.translate(-70, 70); ctx.rotate(pose === 'hold' ? -.2 : -.9); fillRR(ctx, -18, -100, 36, 110, 18, skinSh); ctx.restore();
  ctx.globalAlpha = .45; ell(ctx, 30, 80, 50, 45, skinSh); ctx.globalAlpha = 1;
  ctx.restore();
}
// build 8syr4pw9am
