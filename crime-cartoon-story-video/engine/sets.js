// ===== sets (backgrounds) =====
// one-point-perspective apartment corridor (night)
function corridor(ctx, o = {}) {
  const vx = 960, vy = 470, bw = 300, bh = 250;           // back wall
  const bx = vx - bw / 2, by = vy - bh / 2;
  // ceiling / floor / walls
  poly(ctx, [[0, 0], [W, 0], [bx + bw, by], [bx, by]], '#2b2f45');
  poly(ctx, [[0, H], [W, H], [bx + bw, by + bh], [bx, by + bh]], '#3e3b47');
  poly(ctx, [[0, 0], [bx, by], [bx, by + bh], [0, H]], '#4a5568');
  poly(ctx, [[W, 0], [bx + bw, by], [bx + bw, by + bh], [W, H]], '#46506a');
  // dado (lower wall paint) and floor tiles
  const P = (side, d, yy) => { // point on wall at depth d (0 front .. 1 back), yy 0 top..1 bottom
    const xf = side < 0 ? 0 : W, xb = side < 0 ? bx : bx + bw;
    const x = lerp(xf, xb, d); const top = lerp(0, by, d), bot = lerp(H, by + bh, d);
    return [x, lerp(top, bot, yy)];
  };
  for (const s of [-1, 1]) {
    poly(ctx, [P(s, 0, .62), P(s, 1, .62), P(s, 1, 1), P(s, 0, 1)], s < 0 ? '#3b4658' : '#384257');
    line(ctx, ...P(s, 0, .62), ...P(s, 1, .62), '#5c6a80', 3);
  }
  ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 2;
  for (let i = -8; i <= 8; i++) { ctx.beginPath(); ctx.moveTo(vx + i * 240, H); ctx.lineTo(vx + i * 18, by + bh); ctx.stroke(); }
  const dd = [0.08, 0.2, 0.36, 0.55, 0.78, 1.05, 1.4, 1.9];
  for (const q of dd) { const d = 1 - 1 / (1 + q * 2.2); const y = lerp(H, by + bh, d); ctx.beginPath(); ctx.moveTo(lerp(0, bx, d), y); ctx.lineTo(lerp(W, bx + bw, d), y); ctx.stroke(); }
  // doors along walls
  const doors = [[.18, '403', '405'], [.48, '402', '406'], [.7, '401', '407']];
  for (const [d0, nl, nr] of doors) {
    for (const s of [-1, 1]) {
      const d1 = d0 + (1 - d0) * .16;
      const a = P(s, d0, .18), b = P(s, d1, .2), c = P(s, d1, 1), e = P(s, d0, 1);
      poly(ctx, [a, b, c, e], '#6b4f3b');
      const m = 0.12; const ia = [lerp(a[0], b[0], m), lerp(a[1], c[1], .06)];
      poly(ctx, [[lerp(a[0], b[0], .1), lerp(a[1], b[1], .1) + 8], [lerp(a[0], b[0], .9), lerp(a[1], b[1], .9) + 8], [lerp(e[0], c[0], .9), lerp(e[1], c[1], .9) - 6], [lerp(e[0], c[0], .1), lerp(e[1], c[1], .1) - 6]], '#7d5d45');
      // plaque
      const px = lerp(a[0], b[0], .5), py = lerp(a[1], c[1], .14), sc = 1 - d0 * .75;
      fillRR(ctx, px - 22 * sc, py - 11 * sc, 44 * sc, 22 * sc, 4, '#d8cfb8');
      ctx.fillStyle = '#3a2e25'; ctx.font = `600 ${15 * sc}px Prompt`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s < 0 ? nl : nr, px, py + 1);
      // knob
      ell(ctx, lerp(e[0], c[0], s < 0 ? .85 : .15), lerp(a[1], e[1], .58), 6 * sc, 6 * sc, '#c9b27a');
    }
  }
  // back wall + door 404
  ctx.fillStyle = '#545a72'; ctx.fillRect(bx, by, bw, bh);
  fillRR(ctx, vx - 58, by + 50, 116, bh - 50, 3, '#5a3b30'); fillRR(ctx, vx - 50, by + 58, 100, bh - 62, 3, '#6d4838');
  fillRR(ctx, vx - 20, by + 74, 40, 18, 3, '#d8cfb8'); ctx.fillStyle = '#7a1d22'; ctx.font = '700 14px Prompt'; ctx.textAlign = 'center'; ctx.fillText('404', vx, by + 84);
  ell(ctx, vx + 34, by + 160, 4, 4, '#c9b27a');
  // ceiling lamps
  for (const q of [0.12, .4, .66, .86]) {
    const y = lerp(0, by, q) + 10, w2 = lerp(260, 50, q);
    fillRR(ctx, vx - w2 / 2, y, w2, 10 * (1 - q * .7), 4, '#e9f0ff');
  }
  // clutter: shoe racks, bins, pipes
  const r = rnd(4);
  for (const [s, d] of [[-1, .1], [1, .33], [-1, .6]]) {
    const p = P(s, d, .9), sc = 1 - d * .7;
    fillRR(ctx, p[0] - 30 * sc * (s < 0 ? 0 : 1), p[1] - 50 * sc, 60 * sc, 50 * sc, 4, '#2f3646');
    for (let i = 0; i < 3; i++) ell(ctx, p[0] - 18 * sc * (s < 0 ? -1 : 1) + i * 14 * sc * (s < 0 ? 1 : -1), p[1] - 14 * sc, 9 * sc, 5 * sc, ['#b33a3a', '#e6e2d6', '#4e6fa8'][i]);
  }
  line(ctx, 0, 60, bx, by + 6, '#353b52', 8); line(ctx, W, 90, bx + bw, by + 10, '#353b52', 8);
}
function corridorLight(ctx, t, flick = true) {
  const vx = 960, vy = 470;
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  const g = ctx.createRadialGradient(vx, vy, 10, vx, vy, 700); g.addColorStop(0, 'rgba(170,190,255,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  let a = .55; if (flick) { const k = (t * 7.3) % 5; if (k < .25 || (k > .5 && k < .6)) a = .1; }
  const g2 = ctx.createRadialGradient(vx, 80, 10, vx, 300, 600); g2.addColorStop(0, `rgba(230,240,255,${a})`); g2.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

// landlady office (day/evening, warm)
function office(ctx) {
  ctx.fillStyle = '#E6DCC6'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#d3c6aa'; ctx.fillRect(0, 700, W, 380);
  line(ctx, 0, 700, W, 700, '#b9a986', 6);
  // key cabinet
  fillRR(ctx, 640, 170, 520, 380, 10, '#7a5638'); fillRR(ctx, 660, 190, 480, 340, 6, '#e8dfca');
  const r = rnd(11);
  for (let row = 0; row < 4; row++) for (let col = 0; col < 6; col++) {
    const x = 700 + col * 78, y = 230 + row * 76; ell(ctx, x, y, 5, 5, '#6b5a44');
    if (r() > .2) { line(ctx, x, y, x, y + 26, '#a88e4c', 4); fillRR(ctx, x - 12, y + 26, 24, 26, 4, ['#d24b4b', '#3c7bd0', '#e2b33c', '#4ba36a'][Math.floor(r() * 4)]); }
  }
  // empty hook for 404 (red tag on side)
  // window with bars
  fillRR(ctx, 1300, 150, 420, 330, 8, '#8d7b62'); fillRR(ctx, 1316, 166, 388, 298, 4, '#9fb8c9');
  for (let i = 1; i < 6; i++) line(ctx, 1316 + i * 65, 166, 1316 + i * 65, 464, '#5d5245', 6);
  // calendar + clock
  fillRR(ctx, 330, 180, 200, 250, 6, '#fbf8f1'); fillRR(ctx, 330, 180, 200, 60, 6, C.red);
  for (let i = 0; i < 20; i++) ctx.fillRect(350 + (i % 5) * 36, 260 + Math.floor(i / 5) * 38, 24, 22);
  ell(ctx, 1500, 90, 0, 0, '#000');
  ell(ctx, 520, 600, 0, 0, '#000');
  // plant + shelf
  fillRR(ctx, 120, 470, 120, 230, 10, '#6b4f3b'); ell(ctx, 180, 450, 90, 70, '#4f7d4f'); ell(ctx, 140, 410, 60, 50, '#5f9460'); ell(ctx, 220, 420, 55, 45, '#447043');
  // fan
  ell(ctx, 1820, 380, 80, 80, '#cfd5d8'); ell(ctx, 1820, 380, 24, 24, '#9aa3a8'); fillRR(ctx, 1810, 450, 20, 250, 6, '#9aa3a8');
}
// counter in front
function counter(ctx) {
  fillRR(ctx, -20, 860, W + 40, 260, 0, '#8a6444'); fillRR(ctx, -20, 850, W + 40, 30, 6, '#a77b55');
  // bell + book
  fillRR(ctx, 1380, 780, 260, 80, 6, '#efe6d2'); line(ctx, 1400, 800, 1620, 800, '#c9bba0', 4); line(ctx, 1400, 822, 1600, 822, '#c9bba0', 4);
  ell(ctx, 400, 840, 50, 22, '#c9a64a'); ell(ctx, 400, 812, 40, 34, '#dcb85a'); ell(ctx, 400, 776, 7, 7, '#9c7c2c');
}

// room 404 interior (night, abandoned)
function room(ctx, o = {}) {
  ctx.fillStyle = '#5f6b6a'; ctx.fillRect(0, 0, W, H);
  // wall stains + paint
  const r = rnd(21); ctx.globalAlpha = .12;
  for (let i = 0; i < 30; i++) ell(ctx, r() * W, r() * 600, 30 + r() * 120, 20 + r() * 90, '#2d3332'); ctx.globalAlpha = 1;
  ctx.fillStyle = '#4b5352'; ctx.fillRect(0, 660, W, 420);
  ctx.fillStyle = '#3c3936'; ctx.fillRect(0, 760, W, 320);
  ctx.strokeStyle = 'rgba(0,0,0,.2)'; ctx.lineWidth = 2; for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.moveTo(i * 160 - 200, 1080); ctx.lineTo(i * 120 + 40, 760); ctx.stroke(); }
  // window with moonlight
  fillRR(ctx, 1240, 130, 420, 380, 8, '#3d4040'); fillRR(ctx, 1258, 148, 384, 344, 4, '#2c3f63');
  ell(ctx, 1520, 240, 40, 40, '#dfe8ff'); for (let i = 1; i < 6; i++) line(ctx, 1258 + i * 64, 148, 1258 + i * 64, 492, '#2b2b2b', 5);
  line(ctx, 1258, 320, 1642, 320, '#2b2b2b', 5);
  // curtain half
  poly(ctx, [[1230, 120], [1330, 120], [1300, 520], [1230, 520]], '#7d5b5b');
  // bed + messy blanket
  fillRR(ctx, 150, 640, 820, 180, 14, '#5a4a3c'); fillRR(ctx, 170, 590, 780, 90, 20, '#d7d2c7');
  ctx.beginPath(); ctx.moveTo(300, 610); ctx.bezierCurveTo(420, 540, 560, 640, 700, 580); ctx.bezierCurveTo(820, 540, 900, 600, 960, 640); ctx.lineTo(950, 700); ctx.lineTo(320, 700); ctx.closePath(); ctx.fillStyle = '#8b6f9b'; ctx.fill();
  fillRR(ctx, 190, 580, 170, 70, 30, '#ece7dc');
  // wall frame with photo
  fillRR(ctx, 470, 200, 200, 240, 6, '#6e4a2e'); fillRR(ctx, 488, 218, 164, 204, 2, '#d9cdb5');
  ell(ctx, 570, 300, 40, 46, C.skin); ctx.fillStyle = '#3a2a2a'; ctx.fillRect(530, 252, 80, 30); fillRR(ctx, 520, 350, 100, 70, 20, '#5d7aa8');
  // calendar stopped
  fillRR(ctx, 820, 220, 160, 200, 4, '#f2eee4'); fillRR(ctx, 820, 220, 160, 46, 4, C.red);
  ctx.fillStyle = '#333'; ctx.font = '700 64px Kanit'; ctx.textAlign = 'center'; ctx.fillText('14', 900, 360);
  ctx.font = '500 20px Prompt'; ctx.fillStyle = '#fff'; ctx.fillText('ก.ค.', 900, 252);
  // suitcase open + clothes + boxes + shoes
  fillRR(ctx, 1080, 760, 320, 170, 12, '#c25b6a'); fillRR(ctx, 1100, 640, 280, 130, 12, '#a54a58');
  for (let i = 0; i < 6; i++) fillRR(ctx, 1110 + i * 44, 780 + (i % 2) * 20, 70, 50, 14, ['#e1d7c4', '#5e7fae', '#d9a441', '#efefef', '#7aa36a', '#b06a8c'][i]);
  fillRR(ctx, 1480, 700, 220, 200, 6, '#b8956a'); fillRR(ctx, 1480, 700, 220, 40, 6, '#a3825a'); fillRR(ctx, 1560, 610, 160, 110, 6, '#c9a679');
  ell(ctx, 600, 900, 46, 18, '#2a2a2a'); ell(ctx, 680, 916, 46, 18, '#2a2a2a'); ell(ctx, 820, 940, 60, 22, '#e5e5e5');
  fillRR(ctx, 1000, 560, 120, 80, 8, '#e3dac9'); ell(ctx, 1060, 556, 30, 8, '#6d4a2f');
}
function tags(ctx, t, list, start = 0.2) {
  list.forEach(([x, y, n], i) => {
    const p = ease.back(prog(t, start + i * .18, .3)); if (p <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(p, p);
    poly(ctx, [[-26, 30], [26, 30], [18, -24], [-18, -24]], '#F2C230'); poly(ctx, [[-26, 30], [-18, -24], [-10, 30]], '#cf9f17');
    ctx.fillStyle = '#1b1b1b'; ctx.font = '700 30px Kanit'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(n, 2, 6);
    ctx.restore();
  });
}

// cork board with 5 missing tenants
function board(ctx) {
  ctx.fillStyle = '#3a3330'; ctx.fillRect(0, 0, W, H);
  fillRR(ctx, 80, 50, 1760, 980, 14, '#6e4a2e'); fillRR(ctx, 104, 74, 1712, 932, 8, '#b98d5e');
  const r = rnd(5); ctx.globalAlpha = .25; for (let i = 0; i < 900; i++) ell(ctx, 104 + r() * 1712, 74 + r() * 932, 2, 2, '#7d5a38'); ctx.globalAlpha = 1;
  // sticky notes & map scraps
  fillRR(ctx, 1460, 640, 170, 160, 4, '#f3e27a'); fillRR(ctx, 220, 760, 300, 200, 4, '#efe9db');
  ctx.strokeStyle = '#a99'; ctx.lineWidth = 3; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(240, 800 + i * 30); ctx.lineTo(490, 800 + i * 30); ctx.stroke(); }
}
const TENANTS = [
  { hair: '#2b2220', long: true, shirt: '#6f8fc0', skin: '#EBC09A', yr: '2566' },
  { hair: '#4a2f22', long: false, shirt: '#c97a5b', skin: '#E2AF86', yr: '2566' },
  { hair: '#1f1f25', long: true, shirt: '#8ab08a', skin: '#EFC6A4', yr: '2567' },
  { hair: '#5a3a28', long: true, shirt: '#c7a24c', skin: '#E6B58E', yr: '2567' },
  { hair: '#24232a', long: false, shirt: '#9a6aa8', skin: '#DDA87F', yr: '2568' },
];
function polaroid(ctx, x, y, rot, p, idx, k = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  ctx.fillStyle = 'rgba(0,0,0,.25)'; rr(ctx, -112, -132, 236, 290, 6); ctx.fill();
  fillRR(ctx, -120, -140, 240, 290, 4, '#f7f4ee'); fillRR(ctx, -104, -124, 208, 200, 2, '#c9d3d8');
  ctx.save(); rr(ctx, -104, -124, 208, 200, 2); ctx.clip();
  if (p.long) fillRR(ctx, -60, -90, 120, 170, 50, p.hair);
  fillRR(ctx, -70, 30, 140, 80, 30, p.shirt);
  ctx.save(); ctx.translate(0, -24); ctx.scale(.42, .42); face(ctx, { smile: .5 }, p.skin, shade(p.skin, -.1));
  ctx.beginPath(); headShape(ctx); ctx.save(); ctx.clip(); ctx.fillStyle = p.hair; ctx.fillRect(-130, -150, 260, 90); ctx.restore(); ctx.restore();
  ctx.restore();
  ctx.fillStyle = '#333'; ctx.font = '500 22px Prompt'; ctx.textAlign = 'center'; ctx.fillText(`ผู้เช่า #${idx + 1} · ${p.yr}`, 0, 118);
  ell(ctx, 0, -128, 12, 12, '#c0282f'); ell(ctx, -3, -131, 4, 4, '#ff8d8d');
  ctx.restore();
}

// electricity bill
function bill(ctx, t) {
  ctx.fillStyle = '#5d4532'; ctx.fillRect(0, 0, W, H);
  const r = rnd(2); ctx.globalAlpha = .2; for (let i = 0; i < 40; i++) fillRR(ctx, -100, i * 30 + r() * 10, W + 200, 6, 3, '#3e2c1f'); ctx.globalAlpha = 1;
}
function billPaper(ctx, t) {
  ctx.save(); ctx.translate(960, 560); ctx.rotate(-.04);
  ctx.fillStyle = 'rgba(0,0,0,.3)'; rr(ctx, -410, -430, 840, 900, 8); ctx.fill();
  fillRR(ctx, -420, -450, 840, 900, 6, '#fbf8f1');
  ctx.fillStyle = '#222'; ctx.textAlign = 'left'; ctx.font = '700 40px Kanit'; ctx.fillText('ใบแจ้งค่าไฟฟ้า', -370, -370);
  ctx.font = '500 26px Prompt'; ctx.fillStyle = '#666'; ctx.fillText('หอพักจิตเมตตา · ชั้น 4 · ประจำเดือน ต.ค.', -370, -322);
  line(ctx, -370, -295, 370, -295, '#bbb', 3);
  ctx.font = '600 28px Prompt'; ctx.fillStyle = '#888';
  ctx.fillText('ห้อง', -370, -250); ctx.fillText('ผู้เช่า', -200, -250); ctx.textAlign = 'right'; ctx.fillText('หน่วย', 220, -250); ctx.fillText('บาท', 370, -250);
  const rows = [['401', 'มี', '118', '590'], ['402', 'มี', '96', '480'], ['403', 'มี', '134', '670'], ['404', 'ว่าง', '300', '1,500'], ['405', 'มี', '87', '435'], ['406', 'มี', '121', '605']];
  rows.forEach((rw, i) => {
    const y = -180 + i * 84, hot = rw[0] === '404';
    if (hot) { ctx.globalAlpha = .18 * prog(t, .6, .3); fillRR(ctx, -390, y - 50, 780, 72, 8, C.red); ctx.globalAlpha = 1; }
    ctx.font = (hot ? '700 ' : '500 ') + '34px Prompt'; ctx.fillStyle = hot ? C.red : '#333';
    ctx.textAlign = 'left'; ctx.fillText(rw[0], -370, y); ctx.fillText(rw[1], -200, y); ctx.textAlign = 'right'; ctx.fillText(rw[2], 220, y); ctx.fillText(rw[3], 370, y);
    line(ctx, -370, y + 26, 370, y + 26, '#e4ded2', 2);
  });
  ctx.textAlign = 'left'; ctx.font = '500 24px Prompt'; ctx.fillStyle = '#999'; ctx.fillText('* อัตรา 5 บาท/หน่วย', -370, 380);
  // red marker circle around 404 row (draw-on)
  const p = ease.io(prog(t, .9, .7));
  if (p > 0) { ctx.beginPath(); ctx.ellipse(0, 60, 430, 58, -.01, -1.2, -1.2 + p * Math.PI * 2.1); ctx.strokeStyle = C.red; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke(); }
  ctx.restore();
}

// electricity meter close-up
function meter(ctx, t) {
  ctx.fillStyle = '#4d544f'; ctx.fillRect(0, 0, W, H);
  const r = rnd(9); ctx.globalAlpha = .15; for (let i = 0; i < 25; i++) ell(ctx, r() * W, r() * H, 60 + r() * 140, 40 + r() * 90, '#222'); ctx.globalAlpha = 1;
  line(ctx, 960, 0, 960, 200, '#2a2a2a', 26); line(ctx, 900, 900, 900, H, '#2a2a2a', 22); line(ctx, 1020, 900, 1020, H, '#2a2a2a', 22);
  fillRR(ctx, 640, 170, 640, 760, 40, '#d9d9d2'); fillRR(ctx, 660, 190, 600, 720, 34, '#c4c5be');
  ell(ctx, 960, 540, 250, 250, '#e7ece8'); ell(ctx, 960, 540, 232, 232, '#f3f5f0');
  ctx.fillStyle = '#333'; ctx.font = '600 30px Prompt'; ctx.textAlign = 'center'; ctx.fillText('kWh  ·  ห้อง 404', 960, 400);
  // digits drum
  fillRR(ctx, 800, 440, 320, 90, 8, '#1d1d1d');
  const val = 1830 + t * 2.4; const digs = Math.floor(val).toString().padStart(5, '0');
  for (let i = 0; i < 5; i++) {
    const x = 830 + i * 62; fillRR(ctx, x - 26, 450, 54, 70, 4, i === 4 ? '#7a1d22' : '#0e0e0e');
    ctx.fillStyle = '#fff'; ctx.font = '700 52px Kanit'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (i === 4) { const fr = val % 1; ctx.save(); rr(ctx, x - 26, 450, 54, 70, 4); ctx.clip(); ctx.fillText(digs[i], x, 486 - fr * 70); ctx.fillText((+digs[i] + 1) % 10, x, 486 + 70 - fr * 70); ctx.restore(); }
    else ctx.fillText(digs[i], x, 486);
  }
  // spinning disc
  fillRR(ctx, 760, 600, 400, 40, 20, '#2a2a2a');
  const ph = (t * 3.2) % 1; fillRR(ctx, 770 + ph * 360, 604, 30, 32, 6, C.red);
  ctx.fillStyle = '#555'; ctx.font = '500 22px Prompt'; ctx.textBaseline = 'alphabetic'; ctx.fillText('220V  50Hz', 960, 690);
  // glass highlight
  ctx.globalAlpha = .25; ell(ctx, 880, 420, 110, 60, '#fff'); ctx.globalAlpha = 1;
}

// back of the apartment door (inside)
function doorBack(ctx, o = {}) {
  ctx.fillStyle = '#56605e'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#434b4a'; ctx.fillRect(0, 900, W, 180);
  fillRR(ctx, 560, 20, 800, 1100, 6, '#3f2c22'); fillRR(ctx, 590, 50, 740, 1060, 4, '#6a4a37');
  fillRR(ctx, 640, 110, 640, 380, 6, '#5f4231'); fillRR(ctx, 640, 560, 640, 460, 6, '#5f4231');
  ell(ctx, 960, 180, 16, 16, '#c8b37b'); ell(ctx, 960, 180, 7, 7, '#2a2a2a');
  // chain lock
  fillRR(ctx, 1220, 440, 60, 22, 4, '#bfb08a'); ctx.strokeStyle = '#c9c0a0'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(1230, 452); ctx.quadraticCurveTo(1270, 520, 1300, 470); ctx.stroke();
  // knob
  ell(ctx, 1250, 620, 40, 40, '#bda46a'); ell(ctx, 1250, 620, 30, 30, '#d8c287'); fillRR(ctx, 1236, 560, 28, 26, 6, '#9b8655');
}
function note(ctx, x, y, s, rot, t, writeOn = true) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.moveTo(-232, -152); ctx.lineTo(242, -140); ctx.lineTo(236, 170); ctx.lineTo(-226, 164); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-240, -160); ctx.lineTo(236, -150); for (let i = 0; i <= 10; i++) ctx.lineTo(230 - i * 46, 156 + (i % 2 ? 8 : -2)); ctx.closePath(); ctx.fillStyle = '#f1ead9'; ctx.fill();
  ctx.strokeStyle = 'rgba(160,180,210,.5)'; ctx.lineWidth = 2; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-230, -80 + i * 44); ctx.lineTo(228, -78 + i * 44); ctx.stroke(); }
  ctx.globalAlpha = .7; fillRR(ctx, -60, -184, 120, 46, 4, '#e8deb3'); ctx.globalAlpha = 1; // tape
  const parts = [['กฎข้อ 1', C.red, 64, -60, 0], ['ห้ามเปิดประตู', '#1f1f28', 70, 30, .45], ['หลังเที่ยงคืน', C.red, 70, 116, .9]];
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  for (const [txt, col, sz, yy, st] of parts) {
    ctx.font = `${sz}px Itim`; const w = ctx.measureText(txt).width; const p = writeOn ? prog(t, st, .45) : 1;
    if (p <= 0) continue;
    ctx.save(); ctx.beginPath(); ctx.rect(-200, yy - sz, w * p + 4, sz * 1.5); ctx.clip(); ctx.fillStyle = col; ctx.fillText(txt, -200, yy); ctx.restore();
    if (txt !== 'กฎข้อ 1' && p >= 1) { const u = prog(t, st + .45, .25); line(ctx, -200, yy + 14, -200 + w * u, yy + 10, col, 5); }
  }
  ctx.restore();
}
// under-door low angle
function underDoor(ctx, t) {
  ctx.fillStyle = '#141318'; ctx.fillRect(0, 0, W, H);
  fillRR(ctx, 260, -40, 1400, 760, 4, '#2c211b'); fillRR(ctx, 300, 0, 1320, 700, 4, '#3a2a21');
  // light strip
  const g = ctx.createLinearGradient(0, 700, 0, 760); g.addColorStop(0, 'rgba(255,90,70,.95)'); g.addColorStop(1, 'rgba(255,90,70,0)');
  ctx.fillStyle = g; ctx.fillRect(260, 700, 1400, 60);
  ctx.fillStyle = '#d8573f'; ctx.fillRect(260, 700, 1400, 10);
  // floor glow
  const g2 = ctx.createRadialGradient(960, 720, 20, 960, 760, 700); g2.addColorStop(0, 'rgba(200,60,45,.55)'); g2.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g2; ctx.fillRect(0, 700, W, 380);
  ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 3; for (let i = 0; i < 10; i++) { ctx.beginPath(); ctx.moveTo(i * 220 - 80, H); ctx.lineTo(560 + i * 90, 760); ctx.stroke(); }
  // feet shadows (shift)
  const sh = Math.sin(t * 1.4) * 14;
  ctx.fillStyle = '#100c0c'; fillRR(ctx, 820 + sh, 698, 110, 14, 6, '#100c0c'); fillRR(ctx, 1000 + sh * .6, 698, 110, 14, 6, '#100c0c');
}
// phone (POV)
function phone(ctx, x, y, s, rot, t, mode) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  fillRR(ctx, -190, -380, 380, 760, 54, '#151517'); fillRR(ctx, -176, -366, 352, 732, 44, '#0f1116');
  ctx.save(); rr(ctx, -176, -366, 352, 732, 44); ctx.clip();
  if (mode === 'notif') {
    const g = ctx.createLinearGradient(0, -366, 0, 366); g.addColorStop(0, '#2b3557'); g.addColorStop(1, '#4b2d4a'); ctx.fillStyle = g; ctx.fillRect(-176, -366, 352, 732);
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = '600 92px Kanit'; ctx.fillText('00:01', 0, -170);
    ctx.font = '500 22px Prompt'; ctx.fillText('วันศุกร์ 14', 0, -126);
    const p = ease.back(prog(t, .15, .35));
    ctx.globalAlpha = clamp(p); ctx.save(); ctx.translate(0, -30); ctx.scale(.9 + .1 * p, .9 + .1 * p);
    fillRR(ctx, -158, -48, 316, 110, 20, 'rgba(240,240,245,.92)');
    ell(ctx, -116, 6, 26, 26, '#c06a8a'); ctx.fillStyle = '#fff'; ctx.font = '600 26px Prompt'; ctx.fillText('จ', -116, 15);
    ctx.textAlign = 'left'; ctx.fillStyle = '#111'; ctx.font = '600 22px Prompt'; ctx.fillText('ป้าจิต (เจ้าของหอ)', -80, -6);
    ctx.fillStyle = '#555'; ctx.font = '400 19px Prompt'; ctx.fillText('ส่งข้อความถึงคุณ', -80, 26);
    ctx.restore(); ctx.globalAlpha = 1;
  } else if (mode === 'chat') {
    ctx.fillStyle = '#e9e6ef'; ctx.fillRect(-176, -366, 352, 732);
    fillRR(ctx, -176, -366, 352, 120, 0, '#ffffff');
    ell(ctx, -116, -296, 26, 26, '#c06a8a'); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = '600 26px Prompt'; ctx.fillText('จ', -116, -287);
    ctx.textAlign = 'left'; ctx.fillStyle = '#111'; ctx.font = '600 22px Prompt'; ctx.fillText('ป้าจิต', -80, -300); ctx.fillStyle = '#7a7a7a'; ctx.font = '400 16px Prompt'; ctx.fillText('เจ้าของหอ', -80, -276);
    // earlier bubble
    fillRR(ctx, -150, -210, 230, 64, 18, '#fff'); ctx.fillStyle = '#222'; ctx.font = '400 19px Prompt'; ctx.fillText('ทานข้าวยังลูก ป้าวางไว้หน้าห้องนะ', -136, -172);
    ctx.fillStyle = '#999'; ctx.font = '400 13px Prompt'; ctx.fillText('18:42', 88, -150);
    const msgs = [[.5, ['ป้าค้างบ้านลูกสาว', 'ที่ต่างจังหวัดนะ']], [3.35, ['พรุ่งนี้ค่อยเจอกัน']]];
    let yy = -90;
    for (const [st, lines] of msgs) {
      const p = ease.back(prog(t, st, .3)); const h = 30 + lines.length * 34;
      if (p > 0) {
        ctx.save(); ctx.translate(-150, yy); ctx.scale(p, p); ctx.globalAlpha = clamp(p);
        fillRR(ctx, 0, 0, 272, h, 18, '#fff'); ctx.fillStyle = '#111'; ctx.font = '500 25px Prompt';
        lines.forEach((l, i) => ctx.fillText(l, 16, 40 + i * 34));
        ctx.restore(); ctx.fillStyle = '#999'; ctx.font = '400 13px Prompt'; ctx.globalAlpha = clamp(p); ctx.fillText('00:01', 128, yy + h + 18); ctx.globalAlpha = 1;
      }
      yy += h + 40;
    }
    fillRR(ctx, -176, 290, 352, 76, 0, '#fff'); fillRR(ctx, -150, 306, 260, 44, 22, '#eee');
  }
  ctx.restore();
  fillRR(ctx, -60, -356, 120, 30, 15, '#000');
  ctx.restore();
}
// tiffin carrier (ปิ่นโต)
function tiffin(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const cols = ['#C8463C', '#D9B04A', '#3F7FB0'];
  for (let i = 0; i < 3; i++) { fillRR(ctx, -90, -40 + i * 70, 180, 64, 14, cols[i]); ctx.globalAlpha = .25; fillRR(ctx, -90, -40 + i * 70, 50, 64, 14, '#000'); ctx.globalAlpha = 1; line(ctx, -84, -40 + i * 70 + 8, 84, -40 + i * 70 + 8, 'rgba(255,255,255,.4)', 4);
    for (let k = 0; k < 4; k++) ell(ctx, -50 + k * 34, -8 + i * 70, 7, 7, 'rgba(255,255,255,.55)'); }
  fillRR(ctx, -100, -60, 200, 24, 10, '#c5c9cc'); fillRR(ctx, -112, -150, 18, 330, 8, '#b5babe'); fillRR(ctx, 94, -150, 18, 330, 8, '#b5babe');
  ctx.beginPath(); ctx.arc(0, -150, 103, Math.PI, 0); ctx.strokeStyle = '#b5babe'; ctx.lineWidth = 16; ctx.stroke();
  ctx.restore();
}
// room wide at night with bed (Chen sitting up) and door on the right
function roomNight(ctx) {
  ctx.fillStyle = '#26303f'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#1c2431'; ctx.fillRect(0, 760, W, 320);
  // window moon light patch
  fillRR(ctx, 220, 140, 360, 320, 6, '#151b26'); fillRR(ctx, 236, 156, 328, 288, 4, '#2d4573'); for (let i = 1; i < 5; i++) line(ctx, 236 + i * 66, 156, 236 + i * 66, 444, '#151b26', 5);
  ctx.globalAlpha = .18; poly(ctx, [[236, 444], [564, 444], [900, 1080], [420, 1080]], '#9fb7e8'); ctx.globalAlpha = 1;
  // door right
  fillRR(ctx, 1300, 160, 420, 700, 4, '#2a1d17'); fillRR(ctx, 1320, 180, 380, 680, 4, '#4a3428');
  ell(ctx, 1640, 540, 18, 18, '#a8915a');
  // bed
  fillRR(ctx, 120, 700, 860, 160, 10, '#3b3129'); fillRR(ctx, 140, 650, 820, 80, 18, '#a9a6b6'); fillRR(ctx, 160, 640, 160, 60, 24, '#cfccd6');
  ctx.beginPath(); ctx.moveTo(340, 680); ctx.bezierCurveTo(500, 620, 700, 700, 960, 660); ctx.lineTo(960, 740); ctx.lineTo(340, 740); ctx.closePath(); ctx.fillStyle = '#5d4f75'; ctx.fill();
  // note on door
  ctx.save(); ctx.translate(1510, 380); ctx.rotate(.04); fillRR(ctx, -60, -40, 120, 80, 3, '#e8e1cf'); ctx.restore();
}

// title card background (cracked wall)
function titleBg(ctx) {
  ctx.fillStyle = '#0a0808'; ctx.fillRect(0, 0, W, H);
  const r = rnd(33); ctx.globalAlpha = .07; for (let i = 0; i < 300; i++) ell(ctx, r() * W, r() * H, 10 + r() * 80, 10 + r() * 60, '#8a7f74'); ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(0,0,0,.9)'; ctx.lineWidth = 3;
  for (const sx of [380, 1500]) { ctx.beginPath(); let x = sx, y = 0; ctx.moveTo(x, y); while (y < H) { x += (r() - .5) * 60; y += 40 + r() * 40; ctx.lineTo(x, y); } ctx.stroke(); }
}
