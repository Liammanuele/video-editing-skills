// episode scenes for "เมล็ด" (shop, room, pot inserts, calendar, low point)
// ---------- scenes ----------
// each scene: (t local seconds, d duration, p params)
function shopBack(c, light) {
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#d9dcd8'], [.62, '#c5c9c4'], [.63, '#9fa29d'], [1, '#7f827e']]); c.fillRect(-400, -300, W + 800, H + 600);
  // big window left with soft light
  c.fillStyle = '#eef0ec'; rr(c, -120, 120, 520, 420, 6); c.fill();
  c.strokeStyle = '#b3b7b1'; c.lineWidth = 10; c.strokeRect(-120, 120, 520, 420); c.beginPath(); c.moveTo(140, 120); c.lineTo(140, 540); c.stroke();
  // shelves
  const tone = { pot: '#9a8b7c', leaf: '#7f9484', leaf2: '#93a796' };
  for (let r = 0; r < 3; r++) {
    const y = 250 + r * 150;
    c.fillStyle = '#a7aaa4'; c.fillRect(500, y, 1500, 14);
    c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(500, y + 14, 1500, 10);
    for (let i = 0; i < 13; i++) plantBlob(c, 560 + i * 112 + (r % 2) * 40, y, 70 + ((i * 7 + r * 3) % 4) * 8, 11 + i * 7 + r * 31, tone);
  }
  // hanging plants
  for (let i = 0; i < 5; i++) { const x = 300 + i * 360; c.strokeStyle = '#8d908b'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, -300); c.lineTo(x, 70); c.stroke();
    plantBlob(c, x, 130, 80, 99 + i, { pot: '#8f857a', leaf: '#76887a', leaf2: '#8a9c8d' }); }
  // light shaft
  c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.moveTo(-100, 120); c.lineTo(400, 120); c.lineTo(900, H); c.lineTo(100, H); c.fill();
}
function counter(c, y) {
  c.fillStyle = '#8e918c'; c.fillRect(-400, y, W + 800, 40);
  c.fillStyle = '#a5a8a3'; c.fillRect(-400, y + 40, W + 800, 400);
  c.fillStyle = 'rgba(0,0,0,.07)'; for (let i = -400; i < W + 400; i += 46) c.fillRect(i, y + 40, 3, 400);
}

S.shopWide = (t, d, p) => {
  camApply(ctx, .6); shopBack(ctx);
  camApply(ctx, .85); gardener(ctx, 1240, 830, 520, { eyes: p.gE || 'n', armL: p.gArmL, armR: p.gArmR });
  counter(ctx, 640);
  ctx.fillStyle = '#7a7d79'; rr(ctx, 1450, 560, 170, 80, 8); ctx.fill(); // till
  pot(ctx, 1000, 640, 70, { col: '#9c7a64', rim: '#a8866f' });
  camApply(ctx, 1); kid(ctx, 640, 1010, 560, { eyes: p.kE || 'n', armL: p.kArmL, armR: p.kArmR, step: p.step || 0 });
};
S.shopOTSgard = (t, d, p) => { // gardener medium, kid head blurred fg
  blurred(7, c => { camApply(c, .4); c.translate(-200, -150); c.scale(1.35, 1.35); shopBack(c); });
  camApply(ctx, .8); gardener(ctx, 1150, 1500, 1250, { eyes: p.gE || 'n', armL: p.gArmL || [-.03, .3], armR: p.gArmR || [.03, .3] });
  counter(ctx, 900);
  if (p.packet) { const k = easeOut((t - p.packet) / .6); ctx.save(); ctx.translate(lerp(1230, 900, k), lerp(820, 880, k)); ctx.rotate(-.1);
    ctx.fillStyle = '#e8dfc8'; rr(ctx, -70, -95, 140, 190, 8); ctx.fill(); ctx.fillStyle = '#6f9a4f'; ell(ctx, 0, -10, 40, 22, -.4); ctx.fill(); ell(ctx, 10, -40, 30, 15, .5); ctx.fill();
    ctx.fillStyle = '#5a4a3a'; ctx.font = '700 26px Mali'; ctx.textAlign = 'center'; ctx.fillText(p.pkLabel || '30 วัน', 0, 60); ctx.restore(); }
  blurred(14, c => { camApply(c, 1.15); kid(c, 300, 1500, 1300, { eyes: 'n' }); });
};
S.shopOTSkid = (t, d, p) => { // kid medium, hat blurred fg right
  blurred(8, c => { camApply(c, .4);
    c.fillStyle = '#cfd3cf'; c.fillRect(-300, -300, W + 600, H + 600);
    c.fillStyle = '#e6e9e5'; c.fillRect(150, 100, 1620, 560); // shop window street
    c.fillStyle = '#b9bdb8'; for (let i = 0; i < 6; i++) c.fillRect(220 + i * 270, 300 - (i % 3) * 40, 200, 360);
    c.fillStyle = '#a3a7a2'; c.fillRect(150, 560, 1620, 100);
    c.strokeStyle = '#9fa39e'; c.lineWidth = 12; c.strokeRect(150, 100, 1620, 560);
  });
  camApply(ctx, .85); kid(ctx, 860, 1420, 1150, { eyes: p.kE || 'n', armL: p.kArmL || [-.02, .3], armR: p.kArmR || [.02, .3] });
  counter(ctx, 880);
  if (p.packetHeld) { ctx.save(); ctx.translate(860, 870); ctx.rotate(.05); ctx.fillStyle = '#e8dfc8'; rr(ctx, -60, -80, 120, 160, 8); ctx.fill(); ctx.fillStyle = '#6f9a4f'; ell(ctx, 0, -10, 34, 18, -.4); ctx.fill(); ctx.restore(); }
  blurred(16, c => { camApply(c, 1.2); gardener(c, 1750, 1700, 1500, {}); });
};

function table(c) {
  c.fillStyle = '#6d6058'; c.fillRect(-400, -400, W + 800, H + 800);
  for (let i = -6; i < 16; i++) { c.fillStyle = i % 2 ? '#74665d' : '#695c54'; c.fillRect(-400, i * 120, W + 800, 116); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(-400, i * 120 + 116, W + 800, 4); }
}
function potTop(c, x, y, r, o = {}) {
  c.fillStyle = 'rgba(0,0,0,.25)'; ell(c, x + 18, y + 22, r * 1.04, r * 1.04); c.fill();
  c.fillStyle = '#b07656'; ell(c, x, y, r, r); c.fill();
  c.fillStyle = '#8f5d43'; ell(c, x, y, r * .86, r * .86); c.fill();
  c.fillStyle = '#4a3a31'; ell(c, x, y, r * .8, r * .8); c.fill();
  const R = rnd(5); c.fillStyle = 'rgba(30,22,18,.6)'; for (let i = 0; i < 70; i++) { const a = R() * 7, d = Math.sqrt(R()) * r * .75; ell(c, x + Math.cos(a) * d, y + Math.sin(a) * d, 3 + R() * 6, 2 + R() * 4, R() * 3); c.fill(); }
  if (o.hole) { c.fillStyle = '#2a201b'; ell(c, x + 10, y - 5, r * .22 * o.hole, r * .16 * o.hole, .3); c.fill(); }
  if (o.sign) { c.save(); c.translate(x - r * .1, y + r * .05); c.rotate(-.08); c.fillStyle = '#f2ecdc'; rr(c, -r * .62, -r * .3, r * 1.24, r * .6, 10); c.fill(); c.restore(); }
  if (o.sprout) sproutTop(c, x, y, r, o.sprout);
}
function sproutTop(c, x, y, r, g) { c.save(); c.translate(x, y); const s = r * .5 * easeOut(g); c.fillStyle = '#7cc44d'; c.beginPath(); c.ellipse(-s * .5, 0, s * .55, s * .25, -.3, 0, 7); c.fill(); c.beginPath(); c.ellipse(s * .5, -s * .05, s * .55, s * .25, .3, 0, 7); c.fill(); c.restore(); }

S.topPot = (t, d, p) => {
  camApply(ctx, 1); table(ctx);
  const cx = 960, cy = 560, r = 300;
  potTop(ctx, cx, cy, r, { hole: p.hole ? clamp(p.hole(t)) : 0, sprout: p.sprout ? p.sprout(t) : 0 });
  if (p.seedIn) { const k = clamp((t - .3) / .9); // seed placed then finger presses
    ctx.fillStyle = '#d9c39a'; ell(ctx, cx + 10, cy - 5, 16, 11, .4); ctx.fill();
    const fx = cx + 10, fy = lerp(cy + 700, cy - 5, easeOut(k)) + (k >= 1 ? Math.sin(clamp((t - 1.2) / .5) * Math.PI) * 30 : 0);
    arm(ctx, fx + 200, fy + 700, fx + 30, fy + 60, 95);
  }
  if (p.dig) { const ph = (t * 3.2) % 1; const fx = cx + 20 + Math.sin(t * 9) * 25, fy = cy + 20 + Math.cos(t * 7) * 15;
    arm(ctx, fx + 350, fy + 760, fx + 50, fy + 80, 95);
    ctx.fillStyle = '#3a2d26'; const R = rnd(Math.floor(t * 12)); for (let i = 0; i < 8; i++) { ell(ctx, fx - 80 + R() * 160, fy - 60 - R() * 80 * ph, 10, 7, 0); ctx.fill(); }
    if (p.digSeed) { ctx.fillStyle = p.digSeed; ell(ctx, cx - 30, cy - 40, 18, 12, .2); ctx.fill(); }
  }
  if (p.palm) { // open palm with dark seed
    const k = easeOut(t / .8); ctx.save(); ctx.translate(cx + 120, lerp(cy + 600, cy + 140, k));
    const U = 1400; blob(ctx, U, () => { ctx.beginPath(); ctx.roundRect(-110, 60, 220, 700, 40); });
    for (let i = 0; i < 4; i++) blob(ctx, U, () => { ctx.beginPath(); ctx.roundRect(-150 + i * 82, -280 + Math.abs(i - 1.5) * 20, 68, 210, 34); }); blob(ctx, U, () => { ctx.beginPath(); ctx.roundRect(120, -70, 180, 64, 32); });
    blob(ctx, U, () => { ctx.beginPath(); ctx.ellipse(0, 0, 175, 155, 0, 0, 7); }); ctx.fillStyle = SIL; ctx.fillRect(-100, 60, 200, 120);
    ctx.fillStyle = '#2b2a22'; ell(ctx, 0, -10, 26, 18, .3); ctx.fill(); ctx.fillStyle = '#4b4a3c'; ell(ctx, -6, -16, 10, 6, .3); ctx.fill(); ctx.restore();
  }
  if (p.write) { // paper sign + marker writing "ห้ามขุด"
    ctx.save(); ctx.translate(cx - 30, cy + 30); ctx.rotate(-.06);
    shadowOn(ctx, 34, 16, .4); ctx.fillStyle = '#f2ecdc'; rr(ctx, -330, -150, 660, 300, 12); ctx.fill(); shadowOff(ctx);
    const k = clamp((t - .3) / 1.6);
    ctx.font = '700 150px Mali'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const txt = 'ห้ามขุด'; const tw = ctx.measureText(txt).width;
    ctx.save(); ctx.beginPath(); ctx.rect(-tw / 2 - 10, -140, (tw + 20) * k, 280); ctx.clip(); shadowOn(ctx, 4, 3, .3); ctx.fillStyle = '#c4362c'; ctx.fillText(txt, 0, 8); shadowOff(ctx); ctx.restore();
    const mx = -tw / 2 + tw * k, my = 10 + Math.sin(t * 30) * 25 * (k < 1 ? 1 : 0);
    arm(ctx, mx + 520, my + 800, mx + 60, my + 60, 60);
    ctx.fillStyle = '#c4362c'; ctx.save(); ctx.translate(mx + 20, my + 20); ctx.rotate(-1.0); rr(ctx, -12, -110, 24, 120, 6); ctx.fill(); ctx.restore();
    ctx.restore();
  }
};

function windowOutside(c, x, y, w, h, tod, rain, tt) { // tod: 0 night .. 1 day; warm: sunny gold
  c.save(); rr(c, x, y, w, h, 4); c.clip();
  const sky = tod.day;
  c.fillStyle = lg(c, 0, y, 0, y + h, [[0, mixc('#1b2030', tod.warm ? '#f2c27a' : '#c9ced3', sky)], [1, mixc('#2a2f3c', tod.warm ? '#f7e3b5' : '#dde1e2', sky)]]); c.fillRect(x, y, w, h);
  c.fillStyle = mixc('#151820', tod.warm ? '#8aa067' : '#a3a8a6', sky);
  for (let i = 0; i < 7; i++) { c.beginPath(); c.ellipse(x + i * w / 6, y + h * .92, w * .14, h * .28, 0, 0, 7); c.fill(); }
  c.fillStyle = mixc('#20242c', tod.warm ? '#9bb37a' : '#b9bdbb', sky); c.fillRect(x, y + h * .9, w, h * .1);
  if (rain) { c.strokeStyle = 'rgba(220,225,235,.35)'; c.lineWidth = 2; const R = rnd(3 + Math.floor(tt * 24));
    for (let i = 0; i < 70; i++) { const rx = x + R() * w, ry = y + R() * h; c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx - 8, ry + 40); c.stroke(); } }
  c.restore();
}
function roomWall(c, tod) {
  const L = tod.day; const warm = tod.warm || 0;
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, mixc(mixc('#2b2d33', '#a9aca9', L), '#d8c3a0', warm * L)], [1, mixc(mixc('#1e2025', '#8d908c', L), '#b89d78', warm * L)]]);
  c.fillRect(-400, -400, W + 800, H + 800);
}
S.room = (t, d, p) => { // window + sill pot + calendar; kid
  const tod = p.tod ? p.tod(t) : { day: .8, warm: 0 };
  camApply(ctx, .9); roomWall(ctx, tod);
  windowOutside(ctx, 560, 150, 760, 520, tod, p.rain, t);
  ctx.strokeStyle = mixc('#3a3d44', '#c9ccc8', tod.day); ctx.lineWidth = 18; ctx.strokeRect(560, 150, 760, 520);
  ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(940, 150); ctx.lineTo(940, 670); ctx.stroke();
  // light patch on wall from window
  ctx.fillStyle = `rgba(255,${230 - 40 * (tod.warm || 0)},${200 - 90 * (tod.warm || 0)},${.10 * tod.day + .12 * (tod.warm || 0)})`;
  ctx.beginPath(); ctx.moveTo(560, 670); ctx.lineTo(1320, 670); ctx.lineTo(1500, H); ctx.lineTo(460, H); ctx.fill();
  // sill
  ctx.fillStyle = mixc('#3a3c42', '#bfc2be', tod.day); ctx.fillRect(500, 670, 880, 34); ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(500, 704, 880, 14);
  pot(ctx, 940, 672, 150, { sprout: p.sprout ? p.sprout(t) : 0, label: p.sign ? 'ห้ามขุด' : null });
  // calendar
  const day = p.day ? p.day(t) : 1;
  ctx.fillStyle = mixc('#2f3137', '#e9e6dd', tod.day); rr(ctx, 1500, 240, 240, 300, 6); ctx.fill();
  ctx.fillStyle = mixc('#5a2a28', '#c4362c', tod.day); ctx.fillRect(1500, 240, 240, 70);
  ctx.fillStyle = mixc('#45474d', '#2c2c2c', tod.day); ctx.font = '120px Trirong'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(day), 1620, 430);
  ctx.fillStyle = '#f2efe8'; ctx.font = '700 30px Sarabun'; ctx.fillText('วันที่', 1620, 276);
  // kid
  camApply(ctx, 1.05);
  if (p.kid) { const k = p.kid; const kx = k.x ? k.x(t) : 960; kid(ctx, kx, k.y || 1180, k.h || 900, { eyes: k.eyes ? k.eyes(t) : 'n', armL: k.armL, armR: k.armR, step: k.step ? k.step(t) : 0, sit: k.sit, look: k.look || 0 }); }
  if (p.pour) { const k = clamp((t - .2) / .5); // watering can from top right
    ctx.save(); ctx.translate(lerp(1500, 1200, easeOut(k)), 380); ctx.rotate(lerp(0, .55, easeOut(k)));
    ctx.fillStyle = '#4f8f8a'; rr(ctx, -90, -70, 180, 140, 20); ctx.fill(); ctx.strokeStyle = '#4f8f8a'; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(-80, 0); ctx.lineTo(-200, -60); ctx.stroke();
    ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(0, -70, 60, Math.PI, 0); ctx.stroke(); ctx.restore();
    if (k >= 1) { ctx.strokeStyle = 'rgba(190,215,235,.7)'; ctx.lineWidth = 6; const R = rnd(Math.floor(t * 20)); for (let i = 0; i < 9; i++) { const x = 990 + R() * 50 - 25; ctx.beginPath(); ctx.moveTo(x + 40, 330); ctx.quadraticCurveTo(x, 450, x - 20, 560 + R() * 30); ctx.stroke(); }
      ctx.fillStyle = 'rgba(190,215,235,.5)'; ell(ctx, 960, 560, 90, 12); ctx.fill(); }
  }
};
S.calendar = (t, d, p) => { // close-up tear-off page
  camApply(ctx, .5); ctx.fillStyle = p.warm ? '#c7b391' : '#9a9d99'; ctx.fillRect(-300, -300, W + 600, H + 600);
  camApply(ctx, 1);
  const x = 960, y = 540;
  ctx.fillStyle = 'rgba(0,0,0,.25)'; rr(ctx, x - 300 + 20, y - 380 + 24, 600, 760, 12); ctx.fill();
  const page = (n, dx, dy, rot, a) => { ctx.save(); ctx.globalAlpha = a; ctx.translate(x + dx, y + dy); ctx.rotate(rot);
    ctx.fillStyle = '#ece9e0'; rr(ctx, -300, -380, 600, 760, 10); ctx.fill(); ctx.fillStyle = '#c4362c'; ctx.fillRect(-300, -380, 600, 150);
    ctx.fillStyle = '#f2efe8'; ctx.font = '700 64px Sarabun'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('วันที่', 0, -305);
    ctx.fillStyle = '#2b2b2b'; ctx.font = '330px Trirong'; ctx.fillText(String(n), 0, 70); ctx.restore(); };
  page(p.n + 1, 0, 0, 0, 1);
  const k = clamp((t - (p.at || .25)) / .45);
  if (k < 1) page(p.n, lerp(0, 380, k * k), lerp(0, 900, k * k), lerp(0, .7, k), 1);
  ctx.fillStyle = '#5b5e5a'; for (let i = 0; i < 6; i++) { ell(ctx, x - 250 + i * 100, y - 370, 12, 12); ctx.fill(); }
  if (k > 0 && k < 1) arm(ctx, x + 900, y - 600 + k * 700, x + 200 + 300 * k, y - 300 + 700 * k * k, 60);
};
S.peek = (t, d, p) => { // pot side close-up, kid eyes peeking from bottom
  const tod = p.tod ? p.tod(t) : { day: .8, warm: 0 };
  blurred(6, c => { camApply(c, .5); roomWall(c, tod); windowOutside(c, 300, 0, 1300, 640, tod, false, t); c.fillStyle = mixc('#3a3c42', '#bfc2be', tod.day); c.fillRect(-300, 640, W + 600, 60); });
  camApply(ctx, 1);
  ctx.fillStyle = mixc('#3a3c42', '#c3c6c2', tod.day); ctx.fillRect(-300, 700, W + 600, 40);
  ctx.fillStyle = mixc('#2a2c31', '#9da09c', tod.day); ctx.fillRect(-300, 740, W + 600, 400);
  pot(ctx, 960, 712, 420, { sprout: p.sprout ? p.sprout(t) : 0, label: p.sign ? 'ห้ามขุด' : null });
  if (p.kid !== false) { const rise = easeOut(t / .5); kid(ctx, p.kx || 1450, 1580 + (1 - rise) * 300 + (p.kidDy || 0), 1300, { eyes: p.eyes || 'n', look: p.look || -1 }); }
};
S.low = (t, d, p) => { // sitting hugging knees under window, rain, dark
  const tod = { day: .25, warm: 0 };
  camApply(ctx, .7); roomWall(ctx, tod); windowOutside(ctx, 460, 120, 1000, 560, tod, true, t);
  ctx.strokeStyle = '#30333a'; ctx.lineWidth = 18; ctx.strokeRect(460, 120, 1000, 560); ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(960, 120); ctx.lineTo(960, 680); ctx.stroke();
  ctx.fillStyle = 'rgba(160,175,195,.10)'; ctx.beginPath(); ctx.moveTo(460, 680); ctx.lineTo(1460, 680); ctx.lineTo(1700, H); ctx.lineTo(260, H); ctx.fill();
  ctx.fillStyle = '#2b2d33'; ctx.fillRect(-300, 840, W + 600, 400);
  camApply(ctx, 1); kid(ctx, 900, 900, 560, { sit: 1, eyes: 'sad', bob: Math.sin(t * 1.4) * .004 });
  pot(ctx, 1220, 900, 110, { col: '#6e4d3c', rim: '#7d5947' });
};

// ---------- v2 scene overrides ----------
const VX = 960, VY = 380;  // vanishing point of the shop
function cubbyPlant(c, x, y, w, seed) { // small potted plant inside a cubby (y = shelf line)
  const R = rnd(seed), kind = seed % 4;
  const potc = ['#a77a5f', '#9b9c97', '#b58b6c', '#8c8f93'][seed % 4];
  c.fillStyle = 'rgba(0,0,0,.12)'; c.beginPath(); c.ellipse(x, y - 2, w * .38, w * .06, 0, 0, 7); c.fill();
  c.fillStyle = potc; c.beginPath(); c.moveTo(x - w * .26, y); c.lineTo(x - w * .32, y - w * .42); c.lineTo(x + w * .32, y - w * .42); c.lineTo(x + w * .26, y); c.fill();
  c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(x - w * .34, y - w * .46, w * .68, w * .08);
  const g1 = ['#7d9a6e', '#8aa47c', '#6f8f66', '#97ad86'][(seed >> 2) % 4], g2 = '#a9bf98';
  c.fillStyle = g1;
  if (kind === 0) { for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * .42; c.beginPath(); c.ellipse(x + Math.cos(a) * w * .22, y - w * .46 + Math.sin(a) * w * .22, w * .2, w * .07, a, 0, 7); c.fill(); } }
  else if (kind === 1) { c.beginPath(); c.ellipse(x, y - w * .66, w * .26, w * .24, 0, 0, 7); c.fill(); c.fillStyle = g2; c.beginPath(); c.ellipse(x - w * .08, y - w * .72, w * .1, w * .08, 0, 0, 7); c.fill(); }
  else if (kind === 2) { for (let i = 0; i < 3; i++) { c.beginPath(); c.roundRect(x - w * .14 + i * w * .1, y - w * .9 + (i % 2) * w * .1, w * .08, w * .5, w * .04); c.fill(); } }
  else { c.lineWidth = w * .03; c.strokeStyle = g1; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x, y - w * .44); c.quadraticCurveTo(x + (i - 1.5) * w * .2, y - w * .7, x + (i - 1.5) * w * .3, y - w * (.62 + R() * .2)); c.stroke(); c.beginPath(); c.arc(x + (i - 1.5) * w * .3, y - w * (.66 + .05 * i % 2), w * .06, 0, 7); c.fill(); } }
}
function cubbyUnit(c, x, y, w, h, cols, rows, seed) {
  shadowOn(c, 30, 10, .18); c.fillStyle = '#eef0ef'; c.fillRect(x, y, w, h); shadowOff(c);
  const cw = w / cols, ch = h / rows;
  for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
    const bx = x + k * cw, by = y + r * ch;
    c.fillStyle = lg(c, 0, by, 0, by + ch, [[0, '#d5d9d8'], [1, '#e4e7e6']]); c.fillRect(bx + 7, by + 7, cw - 14, ch - 14);
    c.fillStyle = 'rgba(0,0,0,.06)'; c.fillRect(bx + 7, by + 7, cw - 14, 10);
    if ((seed + r * 7 + k * 3) % 9 !== 0) cubbyPlant(c, bx + cw / 2, by + ch - 9, Math.min(cw, ch) * .9, seed + r * 13 + k * 5);
  }
}
function shopBack2(c) {
  const L = 270, R = 1650, T0 = 95, B0 = 640;
  // back wall
  c.fillStyle = lg(c, 0, T0, 0, B0, [[0, '#d6d9db'], [1, '#c9cdcf']]); c.fillRect(-400, -300, W + 800, H + 600);
  // ceiling
  c.fillStyle = '#e1e3e4'; c.beginPath(); c.moveTo(-400, -300); c.lineTo(W + 400, -300); c.lineTo(R, T0); c.lineTo(L, T0); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 10; c.beginPath(); c.moveTo(VX, T0); c.lineTo(VX, -300); c.stroke();
  [[L, -400], [R, W + 400]].forEach(([a, b]) => { c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 6; c.beginPath(); c.moveTo(a + (VX - a) * .1, T0 - 10); c.lineTo(b, -300); c.stroke(); });
  // side walls
  c.fillStyle = '#bfc3c6'; c.beginPath(); c.moveTo(-400, -300); c.lineTo(L, T0); c.lineTo(L, B0); c.lineTo(-400, H + 300); c.fill();
  c.fillStyle = '#c4c8cb'; c.beginPath(); c.moveTo(W + 400, -300); c.lineTo(R, T0); c.lineTo(R, B0); c.lineTo(W + 400, H + 300); c.fill();
  // floor tiles (perspective)
  c.fillStyle = lg(c, 0, B0, 0, H, [[0, '#b4b8bb'], [1, '#a2a6a9']]); c.beginPath(); c.moveTo(L, B0); c.lineTo(R, B0); c.lineTo(W + 600, H + 300); c.lineTo(-600, H + 300); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 2;
  for (let i = -12; i <= 12; i++) { c.beginPath(); c.moveTo(VX + i * 60, B0); c.lineTo(VX + i * 330, H + 300); c.stroke(); }
  for (let k = 1; k < 9; k++) { const yy = B0 + (H + 300 - B0) * Math.pow(k / 9, 1.8); c.beginPath(); c.moveTo(-600, yy); c.lineTo(W + 600, yy); c.stroke(); }
  // track lights + soft cones on the back wall
  c.fillStyle = '#7d8185'; c.fillRect(L - 30, 62, R - L + 60, 7);
  for (let i = 0; i < 7; i++) { const x = 380 + i * 195;
    c.fillStyle = rg(c, x, T0 + 40, 10, 190, [[0, 'rgba(255,255,255,.55)'], [1, 'rgba(255,255,255,0)']]); c.beginPath(); c.ellipse(x, T0 + 90, 120, 170, 0, 0, 7); c.fill();
    c.fillStyle = '#6d7175'; c.beginPath(); c.roundRect(x - 9, 66, 18, 26, 6); c.fill(); }
  // shelving
  cubbyUnit(c, 360, 175, 520, 420, 5, 4, 3); cubbyUnit(c, 1030, 175, 560, 420, 5, 4, 17);
  c.fillStyle = '#dfe2e3'; c.fillRect(905, T0, 100, B0 - T0); c.fillStyle = 'rgba(0,0,0,.06)'; c.fillRect(990, T0, 15, B0 - T0);
  // left wall: framed botanical print + bench
  c.save(); c.transform(1, .13, 0, 1, 0, 0); shadowOn(c, 20, 8, .25); c.fillStyle = '#9aa29b'; c.fillRect(110, 230, 120, 190); shadowOff(c);
  c.fillStyle = '#c8d0c4'; c.fillRect(120, 240, 100, 170); c.strokeStyle = '#6f8a66'; c.lineWidth = 5; c.beginPath(); c.moveTo(170, 400); c.quadraticCurveTo(160, 320, 175, 255); c.stroke();
  c.fillStyle = '#7f9a74'; for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(170 + (i % 2 ? 22 : -22), 380 - i * 28, 22, 9, i % 2 ? .5 : -.5, 0, 7); c.fill(); } c.restore();
  c.fillStyle = '#55595d'; c.beginPath(); c.moveTo(80, 600); c.lineTo(300, 575); c.lineTo(300, 595); c.lineTo(80, 625); c.fill(); c.fillRect(110, 620, 10, 90); c.fillRect(270, 590, 10, 80);
  // right wall: hanging shop sign (own text) + stacked terracotta pots
  c.save(); c.transform(1, -.12, 0, 1, 0, 0); shadowOn(c, 20, 8, .3); c.fillStyle = '#4f5a4c'; c.fillRect(1700, 430, 170, 110); shadowOff(c);
  c.fillStyle = '#e9e3cf'; c.font = '700 34px Mali'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('สวนลุงสม', 1785, 470); c.font = '22px Sarabun'; c.fillText('ต้นไม้ · เมล็ดพันธุ์', 1785, 510); c.restore();
  for (let i = 0; i < 3; i++) { const px = 1760 + (i % 2) * 40, py = 760 - i * 38; c.fillStyle = '#a8704f'; c.beginPath(); c.moveTo(px - 50, py); c.lineTo(px - 62, py - 45); c.lineTo(px + 62, py - 45); c.lineTo(px + 50, py); c.fill(); c.fillStyle = '#b97f5d'; c.fillRect(px - 66, py - 52, 132, 12); }
  // haze
  c.fillStyle = 'rgba(235,238,240,.12)'; c.fillRect(-400, -300, W + 800, H + 600);
}
function counter2(c, y, h = 420) {
  shadowOn(c, 30, -6, .2); c.fillStyle = '#eceeef'; c.fillRect(-400, y, W + 800, 26); shadowOff(c);
  c.fillStyle = '#a3a8ac'; c.fillRect(-400, y + 26, W + 800, h);
  for (let i = -400; i < W + 400; i += 22) { c.fillStyle = i % 44 ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.08)'; c.fillRect(i, y + 26, 9, h); }
  c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(-400, y + 26, W + 800, 14);
}
function seedPacket(c, x, y, s, rot, label) {
  c.save(); c.translate(x, y); c.rotate(rot); shadowOn(c, 22, 10, .35);
  c.fillStyle = '#ebe2c9'; c.beginPath(); c.roundRect(-70 * s, -95 * s, 140 * s, 190 * s, 8 * s); c.fill(); shadowOff(c);
  c.fillStyle = '#d9cdb0'; c.fillRect(-70 * s, -95 * s, 140 * s, 22 * s);
  c.fillStyle = '#6f9a4f'; ell(c, -6 * s, -12 * s, 38 * s, 18 * s, -.45); c.fill(); ell(c, 16 * s, -38 * s, 28 * s, 13 * s, .5); c.fill();
  c.strokeStyle = '#5c843f'; c.lineWidth = 4 * s; c.beginPath(); c.moveTo(0, 30 * s); c.quadraticCurveTo(-4 * s, 0, 4 * s, -30 * s); c.stroke();
  if (label) { c.fillStyle = '#5a4a3a'; c.font = `700 ${26 * s}px Mali`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, 0, 62 * s); }
  c.restore();
}
S.shopWide = (t, d, p) => {
  RIMC = '#aeb2b7';
  camApply(ctx, .6); shopBack2(ctx);
  camApply(ctx, .85);
  gardener(ctx, 1240, 860, 540, { eyes: p.gE || 'n', armL: [.05, .27], armR: [-.05, .27], nod: t > 2.2 });
  counter2(ctx, 650, 230);
  // shop floor in front of the counter (tiles in perspective) + kick plate shadow
  ctx.fillStyle = lg(ctx, 0, 906, 0, H + 200, [[0, '#a9adb0'], [1, '#bcc0c3']]); ctx.fillRect(-400, 906, W + 800, 600);
  ctx.fillStyle = '#6f7478'; ctx.fillRect(-400, 892, W + 800, 16);
  ctx.fillStyle = lg(ctx, 0, 906, 0, 960, [[0, 'rgba(0,0,0,.28)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(-400, 906, W + 800, 54);
  ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 2;
  for (let i = -14; i <= 14; i++) { ctx.beginPath(); ctx.moveTo(VX + i * 150, 908); ctx.lineTo(VX + i * 430, H + 200); ctx.stroke(); }
  [950, 1010, 1085, 1180].forEach(yy => { ctx.beginPath(); ctx.moveTo(-400, yy); ctx.lineTo(W + 400, yy); ctx.stroke(); });
  // doormat
  ctx.fillStyle = '#8a8f93'; ctx.beginPath(); ctx.moveTo(760, 1000); ctx.lineTo(1180, 1000); ctx.lineTo(1260, 1100); ctx.lineTo(680, 1100); ctx.fill();
  shadowOn(ctx, 16, 6, .25); ctx.fillStyle = '#7f8488'; rr(ctx, 1460, 585, 150, 65, 8); ctx.fill(); ctx.fillStyle = '#5d6266'; rr(ctx, 1480, 560, 110, 34, 6); ctx.fill(); shadowOff(ctx);
  pot(ctx, 1010, 650, 70, { col: '#9c7a64', rim: '#a8866f' });
  ctx.save(); ctx.translate(820, 650); shadowOn(ctx, 10, 4, .3); ctx.fillStyle = '#f3efe4'; rr(ctx, -55, -50, 110, 50, 4); ctx.fill(); shadowOff(ctx);
  ctx.fillStyle = '#3d3d3d'; ctx.font = '700 18px Sarabun'; ctx.textAlign = 'center'; ctx.fillText('ปลูกง่าย', 0, -30); ctx.font = '15px Sarabun'; ctx.fillText('รดน้ำพอดีๆ', 0, -10); ctx.restore();
  camApply(ctx, 1);
  const wk = clamp(t / 1.3), kx = lerp(380, 640, easeOut(wk));
  ctx.fillStyle = rg(ctx, kx, 1020, 0, 150, [[0, 'rgba(0,0,0,.35)'], [1, 'rgba(0,0,0,0)']]); ctx.beginPath(); ctx.ellipse(kx + 10, 1018, 150, 26, 0, 0, 7); ctx.fill();
  kid(ctx, kx, 1020, 560, { eyes: wk < 1 ? 'n' : (p.kE || 'n'), armL: wk < 1 ? [-.06 - Math.sin(t * 9) * .05, .28] : [-.03, .3], armR: wk < 1 ? [.06 + Math.sin(t * 9) * .05, .28] : [.12, .1], step: wk < 1 ? Math.sin(t * 9) : 0, look: 1 });
};
S.shopOTSgard = (t, d, p) => {
  RIMC = '#aeb2b7';
  blurred(4, c => { camApply(c, .4); c.translate(-330, -180); c.scale(1.45, 1.45); shopBack2(c); });
  camApply(ctx, .8);
  const talk = p.packet ? t < p.packet : true;
  gardener(ctx, 1130, 1500, 1250, { eyes: p.gE || 'n', armL: p.gArmL || [.06, .3], armR: p.gArmR || [-.06, .3], nod: talk });
  counter2(ctx, 905);
  ctx.save(); ctx.translate(1500, 905); shadowOn(ctx, 14, 6, .3); ctx.fillStyle = '#f3efe4'; rr(ctx, -80, -100, 160, 100, 6); ctx.fill(); shadowOff(ctx);
  ctx.fillStyle = '#3a3a3a'; ctx.font = '700 30px Sarabun'; ctx.textAlign = 'center'; ctx.fillText('ปลูกง่าย', 0, -60); ctx.font = '22px Sarabun'; ctx.fillText('รดน้ำพอดีๆ', 0, -25); ctx.restore();
  if (p.packet) { const k = easeOut((t - p.packet) / .6); seedPacket(ctx, lerp(1240, 880, k), lerp(840, 860, k) - Math.sin(k * Math.PI) * 60, 1, lerp(.15, -.08, k), p.pkLabel || '30 วัน'); }
  blurred(16, c => { camApply(c, 1.15); kid(c, 290, 1560, 1300, { eyes: 'n' }); });
};
function streetView(c, x, y, w, h) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  c.fillStyle = '#dfe3e6'; c.fillRect(x, y, w, h);
  const bl = [[x - 40, 300, '#c9b8a6'], [x + 330, 240, '#d3cdbd'], [x + 700, 330, '#bfc4c2'], [x + 1050, 210, '#cdbfae'], [x + 1380, 280, '#b8bcbf']];
  bl.forEach(([bx, bh, col], i) => { c.fillStyle = col; c.fillRect(bx, y + h - 150 - bh, 340, bh + 20);
    c.fillStyle = 'rgba(70,78,86,.45)'; for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) c.fillRect(bx + 40 + k * 100, y + h - 130 - bh + 40 + r * 75, 50, 45);
    c.fillStyle = ['#8f6f63', '#6f8579', '#8a8f72', '#7b7591', '#94806a'][i]; c.fillRect(bx + 10, y + h - 175, 320, 22); });
  c.fillStyle = '#a7adb2'; c.fillRect(x, y + h - 140, w, 90); c.fillStyle = '#c3c8cc'; c.fillRect(x, y + h - 60, w, 60);
  c.fillStyle = 'rgba(255,255,255,.6)'; for (let i = 0; i < 8; i++) c.fillRect(x + 40 + i * 230, y + h - 98, 110, 6);
  // parked scooter (own prop)
  c.fillStyle = '#7d8a93'; c.beginPath(); c.roundRect(x + 180, y + h - 185, 150, 60, 20); c.fill(); c.fillStyle = '#4a4f54'; c.beginPath(); c.arc(x + 200, y + h - 120, 26, 0, 7); c.arc(x + 315, y + h - 120, 26, 0, 7); c.fill();
  c.strokeStyle = '#4a4f54'; c.lineWidth = 8; c.beginPath(); c.moveTo(x + 320, y + h - 180); c.lineTo(x + 340, y + h - 235); c.stroke();
  // tree
  c.strokeStyle = '#6c6460'; c.lineWidth = 16; c.beginPath(); c.moveTo(x + 1150, y + h - 60); c.lineTo(x + 1150, y + 120); c.stroke();
  c.lineWidth = 8; [[-90, 60], [80, 30], [-40, -10]].forEach(([dx, dy]) => { c.beginPath(); c.moveTo(x + 1150, y + 220 + dy); c.lineTo(x + 1150 + dx, y + 120 + dy); c.stroke(); });
  c.fillStyle = 'rgba(164,180,140,.9)'; const R = rnd(4); for (let i = 0; i < 26; i++) { c.beginPath(); c.ellipse(x + 1150 + (R() - .5) * 320, y + 60 + R() * 200, 24, 18, 0, 0, 7); c.fill(); }
  c.restore();
}
S.shopOTSkid = (t, d, p) => {
  RIMC = '#aeb2b7';
  blurred(3, c => { camApply(c, .4);
    c.fillStyle = '#d2d6d8'; c.fillRect(-300, -300, W + 600, H + 600);
    c.fillStyle = '#e3e5e6'; c.beginPath(); c.moveTo(-300, -300); c.lineTo(W + 300, -300); c.lineTo(W + 300, 60); c.lineTo(-300, 60); c.fill();
    streetView(c, 40, 110, 1840, 600);
    c.strokeStyle = '#6b7075'; c.lineWidth = 18; c.strokeRect(40, 110, 1840, 600); c.lineWidth = 12; [520, 1360].forEach(xx => { c.beginPath(); c.moveTo(xx, 110); c.lineTo(xx, 710); c.stroke(); }); c.beginPath(); c.moveTo(40, 260); c.lineTo(1880, 260); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.moveTo(200, 110); c.lineTo(420, 110); c.lineTo(120, 710); c.lineTo(-100, 710); c.fill();
    shadowOn(c, 20, 8, .2); c.fillStyle = '#f1f2f2'; c.fillRect(300, 640, 200, 90); c.fillRect(1380, 620, 260, 110); shadowOff(c);
  });
  camApply(ctx, .85);
  kid(ctx, 860, 1430, 1150, { eyes: p.kE || 'n', armL: p.kArmL || [-.02, .3], armR: p.kArmR || [.02, .3] });
  // counter top + drawers of seed boxes
  shadowOn(ctx, 30, -6, .2); ctx.fillStyle = '#eceeef'; ctx.fillRect(-300, 880, W + 600, 70); shadowOff(ctx);
  ctx.fillStyle = '#7f868c'; ctx.fillRect(-300, 950, W + 600, 300);
  for (let k = 0; k < 7; k++) for (let r = 0; r < 2; r++) { const bx = -40 + k * 300, by = 975 + r * 125;
    ctx.fillStyle = '#5f676e'; ctx.fillRect(bx, by, 280, 110); ctx.fillStyle = '#e8e0c8'; ctx.fillRect(bx + 18, by + 10, 115, 92); ctx.fillRect(bx + 146, by + 10, 115, 92);
    ctx.fillStyle = '#7c9a62'; ell(ctx, bx + 75, by + 55, 22, 11, -.4); ctx.fill(); ell(ctx, bx + 203, by + 55, 22, 11, .4); ctx.fill(); }
  if (p.packetHeld) seedPacket(ctx, 860, 860, .9, .05, '30 วัน');
  blurred(16, c => { camApply(c, 1.2); gardener(c, 1760, 1720, 1500, {}); });
};
// pot shadow + room furniture
const _pot = pot;
pot = function (c, x, y, w, o = {}) { c.save(); c.fillStyle = rg(c, x, y, 0, w * .7, [[0, 'rgba(0,0,0,.35)'], [1, 'rgba(0,0,0,0)']]); c.beginPath(); c.ellipse(x + w * .08, y, w * .7, w * .12, 0, 0, 7); c.fill(); c.restore(); _pot(c, x, y, w, o); };
function roomFurniture(c, tod) {
  const L = tod.day, w = tod.warm || 0;
  const col = (a, b) => mixc(mixc(a, b, L), '#e0c79e', w * L * .35);
  // floor + baseboard
  c.fillStyle = col('#1f2126', '#8e9295'); c.fillRect(-400, 900, W + 800, 500);
  c.fillStyle = col('#2a2c31', '#b7babc'); c.fillRect(-400, 890, W + 800, 18);
  // curtains
  c.fillStyle = col('#2c3038', '#b9bec3');
  [[470, 1], [1330, -1]].forEach(([cx, s]) => { c.beginPath(); c.moveTo(cx, 120); c.lineTo(cx + s * 120, 120); c.quadraticCurveTo(cx + s * 70, 420, cx + s * 110, 740); c.lineTo(cx - s * 10, 740); c.quadraticCurveTo(cx + s * 20, 420, cx, 120); c.fill();
    c.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < 3; i++) c.fillRect(cx + s * (25 + i * 30), 130, 6, 600); c.fillStyle = col('#2c3038', '#b9bec3'); });
  c.fillStyle = col('#3b3e44', '#8b8f93'); c.fillRect(440, 108, 1020, 12);
  // light switch
  shadowOn(c, 8, 3, .25); c.fillStyle = col('#3a3d43', '#e2e3e1'); rr(c, 300, 520, 46, 74, 6); c.fill(); shadowOff(c); c.fillStyle = col('#2b2d33', '#b2b5b4'); rr(c, 316, 538, 14, 34, 4); c.fill();
  // desk + lamp + books (right)
  shadowOn(c, 20, 10, .3); c.fillStyle = col('#2d2f34', '#a3a7aa'); c.fillRect(1440, 740, 420, 26); shadowOff(c);
  c.fillStyle = col('#24262b', '#8e9296'); c.fillRect(1460, 766, 20, 140); c.fillRect(1820, 766, 20, 140); c.fillRect(1560, 766, 260, 90);
  c.fillStyle = col('#33363c', '#6f7478'); c.fillRect(1700, 600, 14, 140); c.beginPath(); c.moveTo(1660, 610); c.lineTo(1760, 610); c.lineTo(1735, 560); c.lineTo(1685, 560); c.fill(); c.fillRect(1670, 734, 75, 8);
  [['#6a7f8f', 30], ['#8f7a6a', 24], ['#7a8f6e', 34]].forEach(([cc, bw], i) => { c.fillStyle = mixc('#25272c', cc, L); c.fillRect(1480 + i * 38, 640 + (i % 2) * 10, bw, 100 - (i % 2) * 10); });
}
function calendarWall(c, x, y, day, tod) {
  shadowOn(c, 22, 10, .35); c.fillStyle = mixc('#2f3137', '#ece9e0', tod.day); rr(c, x, y, 220, 270, 6); c.fill(); shadowOff(c);
  c.fillStyle = mixc('#5a2a28', '#c4362c', tod.day); c.fillRect(x, y, 220, 62);
  c.fillStyle = '#f2efe8'; c.font = '700 28px Sarabun'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('วันที่', x + 110, y + 32);
  c.save(); shadowOn(c, 4, 3, .25); c.fillStyle = mixc('#45474d', '#2c2c2c', tod.day); c.font = '120px Trirong'; c.fillText(String(day), x + 110, y + 170); c.restore();
  c.fillStyle = '#6b6e72'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(x + 40 + i * 47, y + 6, 7, 0, 7); c.fill(); }
}
S.room = (t, d, p) => {
  const tod = p.tod ? p.tod(t) : { day: .8, warm: 0 };
  RIMC = mixc('#8a8f96', '#aeb2b7', tod.day);
  camApply(ctx, .9); roomWall(ctx, tod);
  windowOutside(ctx, 560, 150, 760, 520, tod, p.rain, t);
  ctx.strokeStyle = mixc('#3a3d44', '#d3d6d4', tod.day); ctx.lineWidth = 18; ctx.strokeRect(560, 150, 760, 520);
  ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(940, 150); ctx.lineTo(940, 670); ctx.stroke();
  roomFurniture(ctx, tod);
  ctx.fillStyle = `rgba(255,${230 - 40 * (tod.warm || 0)},${200 - 90 * (tod.warm || 0)},${.10 * tod.day + .12 * (tod.warm || 0)})`;
  ctx.beginPath(); ctx.moveTo(560, 690); ctx.lineTo(1320, 690); ctx.lineTo(1500, H); ctx.lineTo(460, H); ctx.fill();
  shadowOn(ctx, 16, 8, .3); ctx.fillStyle = mixc('#3a3c42', '#d0d3d0', tod.day); ctx.fillRect(500, 670, 880, 34); shadowOff(ctx);
  pot(ctx, 940, 672, 150, { sprout: p.sprout ? p.sprout(t) : 0, label: p.sign ? 'ห้ามขุด' : null });
  calendarWall(ctx, 1520, 300, p.day ? p.day(t) : 1, tod);
  camApply(ctx, 1.05);
  if (p.kid) { const k = p.kid; const kx = k.x ? k.x(t) : 960; kid(ctx, kx, k.y || 1180, k.h || 900, { eyes: k.eyes ? k.eyes(t) : 'n', armL: k.armL, armR: k.armR, step: k.step ? k.step(t) : 0, sit: k.sit, look: k.look || 0 }); }
  if (p.pour) { const k = clamp((t - .2) / .5);
    ctx.save(); ctx.translate(lerp(1350, 1130, easeOut(k)), 420); ctx.rotate(lerp(0, .5, easeOut(k)));
    shadowOn(ctx, 14, 8, .3); ctx.fillStyle = '#4f8f8a'; rr(ctx, -80, -60, 160, 120, 18); ctx.fill(); shadowOff(ctx);
    ctx.strokeStyle = '#4f8f8a'; ctx.lineWidth = 20; ctx.beginPath(); ctx.moveTo(-70, 0); ctx.lineTo(-185, -55); ctx.stroke(); ctx.lineWidth = 13; ctx.beginPath(); ctx.arc(0, -60, 52, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.2)'; rr(ctx, -70, -50, 30, 100, 10); ctx.fill(); ctx.restore();
    if (k >= 1) { ctx.strokeStyle = 'rgba(200,222,240,.75)'; ctx.lineWidth = 6; const R = rnd(Math.floor(t * 20)); for (let i = 0; i < 9; i++) { const x = 975 + R() * 40 - 20; ctx.beginPath(); ctx.moveTo(x + 30, 400); ctx.quadraticCurveTo(x, 480, x - 15, 545 + R() * 20); ctx.stroke(); }
      ctx.fillStyle = 'rgba(190,215,235,.5)'; ell(ctx, 950, 548, 70, 10); ctx.fill();
      ctx.fillStyle = 'rgba(190,215,235,.65)'; for (let i = 0; i < 6; i++) { const R2 = rnd(i + Math.floor(t * 8)); ell(ctx, 890 + R2() * 120, 540 - R2() * 40, 5, 5); ctx.fill(); } }
  }
};
S.calendar = (t, d, p) => {
  camApply(ctx, .5); ctx.fillStyle = p.warm ? '#c7b391' : '#9a9d99'; ctx.fillRect(-300, -300, W + 600, H + 600);
  ctx.fillStyle = rg(ctx, 960, 400, 50, 900, [[0, 'rgba(255,255,255,.18)'], [1, 'rgba(0,0,0,.15)']]); ctx.fillRect(-300, -300, W + 600, H + 600);
  camApply(ctx, 1);
  const x = 960, y = 540;
  const page = (n, dx, dy, rot, sh) => { ctx.save(); ctx.translate(x + dx, y + dy); ctx.rotate(rot);
    if (sh) shadowOn(ctx, 40, 18, .4); ctx.fillStyle = '#ece9e0'; rr(ctx, -300, -380, 600, 760, 10); ctx.fill(); shadowOff(ctx);
    ctx.fillStyle = '#c4362c'; ctx.fillRect(-300, -380, 600, 150);
    ctx.fillStyle = '#f2efe8'; ctx.font = '700 64px Sarabun'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('วันที่', 0, -305);
    shadowOn(ctx, 6, 4, .25); ctx.fillStyle = '#2b2b2b'; ctx.font = '330px Trirong'; ctx.fillText(String(n), 0, 70); shadowOff(ctx);
    ctx.fillStyle = 'rgba(0,0,0,.05)'; ctx.fillRect(-300, 300, 600, 80); ctx.restore(); };
  page(p.n + 1, 0, 0, 0, true);
  const k = clamp((t - (p.at || .25)) / .45);
  if (k < 1) page(p.n, lerp(0, 380, k * k), lerp(0, 900, k * k), lerp(0, .7, k), k > 0);
  ctx.fillStyle = '#5b5e5a'; for (let i = 0; i < 6; i++) { ell(ctx, x - 250 + i * 100, y - 370, 12, 12); ctx.fill(); }
  RIMC = '#aeb2b7';
  if (k > 0 && k < 1) arm(ctx, x + 900, y - 600 + k * 700, x + 200 + 300 * k, y - 300 + 700 * k * k, 62);
};
S.peek = (t, d, p) => {
  const tod = p.tod ? p.tod(t) : { day: .8, warm: 0 };
  RIMC = mixc('#8a8f96', '#aeb2b7', tod.day);
  blurred(12, c => { camApply(c, .5); roomWall(c, tod); windowOutside(c, 300, 0, 1300, 640, tod, false, t); c.strokeStyle = mixc('#3a3d44', '#d3d6d4', tod.day); c.lineWidth = 30; c.strokeRect(300, 0, 1300, 640); roomFurniture(c, tod); c.fillStyle = mixc('#3a3c42', '#bfc2be', tod.day); c.fillRect(-300, 640, W + 600, 60); });
  camApply(ctx, 1);
  shadowOn(ctx, 20, 10, .3); ctx.fillStyle = mixc('#3a3c42', '#d0d3d0', tod.day); ctx.fillRect(-300, 700, W + 600, 40); shadowOff(ctx);
  ctx.fillStyle = mixc('#2a2c31', '#a5a8a5', tod.day); ctx.fillRect(-300, 740, W + 600, 400);
  pot(ctx, 960, 712, 420, { sprout: p.sprout ? p.sprout(t) : 0, label: p.sign ? 'ห้ามขุด' : null });
  if (p.kid !== false) { const rise = easeOut(t / .5); kid(ctx, p.kx || 1450, 1600 + (1 - rise) * 300 + (p.kidDy || 0), 1300, { eyes: p.eyes || 'n', look: p.look || -1 }); }
};
S.low = (t, d, p) => {
  const tod = { day: .25, warm: 0 }; RIMC = '#8d9299';
  camApply(ctx, .7); roomWall(ctx, tod); windowOutside(ctx, 460, 120, 1000, 560, tod, true, t);
  ctx.strokeStyle = '#30333a'; ctx.lineWidth = 18; ctx.strokeRect(460, 120, 1000, 560); ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(960, 120); ctx.lineTo(960, 680); ctx.stroke();
  // rain streaks on the glass
  ctx.save(); ctx.beginPath(); ctx.rect(460, 120, 1000, 560); ctx.clip(); ctx.strokeStyle = 'rgba(200,210,225,.18)'; ctx.lineWidth = 3;
  for (let i = 0; i < 22; i++) { const R = rnd(i * 7 + 1), sx = 480 + R() * 960, sy = 120 + ((t * (60 + R() * 80) + R() * 560) % 560); ctx.beginPath(); ctx.moveTo(sx, sy - 40); ctx.lineTo(sx + 2, sy); ctx.stroke(); } ctx.restore();
  ctx.fillStyle = 'rgba(160,175,195,.10)'; ctx.beginPath(); ctx.moveTo(460, 680); ctx.lineTo(1460, 680); ctx.lineTo(1700, H); ctx.lineTo(260, H); ctx.fill();
  ctx.fillStyle = '#24262b'; ctx.fillRect(-300, 840, W + 600, 400); ctx.fillStyle = '#2b2d33'; ctx.fillRect(-300, 832, W + 600, 14);
  camApply(ctx, 1); kid(ctx, 880, 900, 560, { sit: 1, eyes: 'sad', look: .6 });
  pot(ctx, 1230, 900, 110, { col: '#6e4d3c', rim: '#7d5947' });
};
S.lowClose = (t, d, p) => { // medium close, rainy window heavily blurred behind (for sad close-ups)
  const tod = { day: .25, warm: 0 }; RIMC = '#9095a0';
  blurred(16, c => { camApply(c, .5); c.translate(-300, -60); c.scale(1.4, 1.4); roomWall(c, tod); windowOutside(c, 460, 120, 1000, 560, tod, true, t); c.strokeStyle = '#30333a'; c.lineWidth = 18; c.strokeRect(460, 120, 1000, 560); });
  camApply(ctx, 1);
  const sink = easeOut(t / d) * 20;
  kid(ctx, 960, 1650 + sink, 1300, { eyes: 'sad', look: 0, armL: [-.01, .32], armR: [.01, .32] });
};

