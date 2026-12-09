// POP LAYER (classic script, globals) — the s1 "3D toy" punch layer ported onto the s2 2D world:
// bold outlined captions (Kanit Black, white + yellow keyword, [red pill]), yellow tags, check capsules, comic starbursts, flash.
// Text is outline + drop shadow only (no glow/halo). Everything stays inside x 120–960 and above y 1620.
const KB = 'KB', KE = 'KE', YEL = '#FFD23F', RED2 = '#E5392F', GRN2 = '#22B35A', INK = '#141414';
const SAFE_L = 130, SAFE_R = 950;
const popIn = (t, t0, d = .22) => { const u = clamp((t - t0) / d, 0, 1); return u <= 0 ? 0 : (u < 1 ? .55 + .45 * back(u) : 1); };
const fadeOut = (t, t1, d = .12) => clamp((t1 - t) / d, 0, 1);
function fitSize(s, size, maxW, fam) { X.font = `${size}px ${fam}`; const w = X.measureText(s).width; return w > maxW ? Math.floor(size * maxW / w) : size; }
// parse "a *b* [c]" -> [[kind, text]] kind n|y|r
function capParts(s) { const parts = []; const re = /(\*[^*]+\*|\[[^\]]+\])/g; let last = 0, m;
  while ((m = re.exec(s))) { if (m.index > last) parts.push(['n', s.slice(last, m.index)]); parts.push([m[0][0] === '*' ? 'y' : 'r', m[0].slice(1, -1)]); last = re.lastIndex; }
  if (last < s.length) parts.push(['n', s.slice(last)]); return parts; }
// big outlined caption (replaces the engine's soft caption): centre y 1240, max width 800 (x 140–940)
function caption(s, t, t0, t1) {
  const a = clamp((t1 - t) / .06, 0, 1); if (a <= 0 || t < t0) return;
  const parts = capParts(s), plainS = parts.map(p => p[1]).join(''), cy = 1240;
  let size = fitSize(plainS, 92, 760, KB); const padR = size * .26;
  X.font = `${size}px ${KB}`; const ws = parts.map(([k, p]) => X.measureText(p).width + (k === 'r' ? padR * 2 : 0)); const total = ws.reduce((q, w) => q + w, 0);
  const sc = popIn(t, t0, .18);
  X.save(); X.globalAlpha = a; X.translate(W / 2, cy); X.scale(sc, sc); X.font = `${size}px ${KB}`; X.textBaseline = 'middle'; X.textAlign = 'left'; X.lineJoin = 'round';
  for (const pass of [0, 1, 2]) { let x = -total / 2;
    parts.forEach(([k, p], i) => { const w = ws[i];
      if (k === 'r') {
        if (pass === 0) { X.fillStyle = 'rgba(0,0,0,.8)'; rr(x + 6, -size * .72 + 9, w, size * 1.44, size * .3); X.fill(); }
        if (pass === 1) { X.fillStyle = INK; rr(x - 5, -size * .72 - 5, w + 10, size * 1.44 + 10, size * .34); X.fill(); X.fillStyle = vgrad(-size * .7, size * .7, [[0, '#F0493C'], [1, '#C42A20']]); rr(x, -size * .72, w, size * 1.44, size * .3); X.fill(); }
        if (pass === 2) { X.fillStyle = '#fff'; X.fillText(p, x + padR, size * .04); }
      } else {
        if (pass === 0) { X.fillStyle = 'rgba(0,0,0,.85)'; X.strokeStyle = 'rgba(0,0,0,.85)'; X.lineWidth = size * .26; X.strokeText(p, x + size * .05, size * .1); X.fillText(p, x + size * .05, size * .1); }
        if (pass === 1) { X.strokeStyle = INK; X.lineWidth = size * .24; X.strokeText(p, x, 0); }
        if (pass === 2) { X.fillStyle = k === 'y' ? YEL : '#fff'; X.fillText(p, x, 0); }
      }
      x += w; }); }
  X.restore();
}
// outlined headline text (end card / hook)
function strokeLine(parts, cx, cy, size, sc = 1, maxW = 800) {
  const full = parts.map(p => p[0]).join(''); size = fitSize(full, size, maxW, KB);
  X.save(); X.translate(cx, cy); X.scale(sc, sc); X.font = `${size}px ${KB}`; X.textBaseline = 'middle'; X.textAlign = 'left'; X.lineJoin = 'round';
  let w = 0; for (const p of parts) w += X.measureText(p[0]).width;
  for (const pass of [0, 1, 2]) { let x = -w / 2; for (const [s, col] of parts) { const pw = X.measureText(s).width;
    if (pass === 0) { X.fillStyle = 'rgba(0,0,0,.85)'; X.strokeStyle = 'rgba(0,0,0,.85)'; X.lineWidth = size * .26; X.strokeText(s, x + size * .05, size * .1); X.fillText(s, x + size * .05, size * .1); }
    if (pass === 1) { X.strokeStyle = INK; X.lineWidth = size * .24; X.strokeText(s, x, 0); }
    if (pass === 2) { X.fillStyle = col; X.fillText(s, x, 0); } x += pw; } }
  X.restore();
}
// yellow tag (tilted label with hard drop)
function ytag(s, cx, cy, rot, t, t0, t1, size = 56) {
  if (t < t0 || t > t1) return; const sc = popIn(t, t0, .25) * fadeOut(t, t1);
  X.save(); X.translate(cx, cy); X.rotate(rot); X.scale(sc, sc); size = fitSize(s, size, 700, KB); X.font = `${size}px ${KB}`;
  const w = X.measureText(s).width + size * .9, h = size * 1.45;
  X.fillStyle = INK; rr(-w / 2 + 7, -h / 2 + 8, w, h, 14); X.fill(); X.fillStyle = INK; rr(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8, 16); X.fill();
  X.fillStyle = vgrad(-h / 2, h / 2, [[0, '#FFE066'], [1, '#FFC81F']]); rr(-w / 2, -h / 2, w, h, 14); X.fill();
  X.fillStyle = INK; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(s, 0, size * .05); X.restore();
}
// white capsule with a green tick (or red cross when bad)
function checkCap(s, cx, cy, t, t0, t1, bad = false, size = 44) {
  if (t < t0 || t > t1) return; const sc = popIn(t, t0) * fadeOut(t, t1);
  X.save(); X.translate(cx, cy); X.scale(sc, sc); X.font = `${size}px ${KE}`;
  const w = X.measureText(s).width + size * 2.4, h = size * 1.6, ox = -w / 2 + h / 2 + 4;
  X.fillStyle = 'rgba(0,0,0,.35)'; rr(-w / 2 + 4, -h / 2 + 8, w, h, h / 2); X.fill();
  X.fillStyle = INK; rr(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8, h / 2 + 4); X.fill();
  X.fillStyle = '#fff'; rr(-w / 2, -h / 2, w, h, h / 2); X.fill();
  X.fillStyle = bad ? RED2 : GRN2; X.beginPath(); X.arc(ox, 0, size * .56, 0, 7); X.fill();
  X.strokeStyle = '#fff'; X.lineWidth = size * .15; X.lineCap = 'round'; X.lineJoin = 'round'; X.beginPath();
  if (bad) { const r = size * .22; X.moveTo(ox - r, -r); X.lineTo(ox + r, r); X.moveTo(ox + r, -r); X.lineTo(ox - r, r); } else { X.moveTo(ox - size * .24, size * .02); X.lineTo(ox - size * .06, size * .22); X.lineTo(ox + size * .26, -size * .2); }
  X.stroke(); X.fillStyle = INK; X.textAlign = 'left'; X.textBaseline = 'middle'; X.fillText(s, -w / 2 + h + 8, size * .05); X.restore();
}
// comic starburst with outlined word
function starburst(s, cx, cy, t, t0, dur = .9, col = '#FF5A3C', size = 64, rot = -.12) {
  const d = t - t0; if (d < 0 || d > dur) return;
  const sc = (d < .15 ? .3 + .7 * back(d / .15) : 1) * (d > dur - .12 ? clamp((dur - d) / .12, 0, 1) : 1) * (1 + .035 * Math.sin(d * 38));
  X.save(); X.translate(cx, cy); X.rotate(rot + .04 * Math.sin(d * 24)); X.scale(sc, sc);
  size = fitSize(s, size, 520, KB); X.font = `${size}px ${KB}`; const tw2 = X.measureText(s).width; const R = Math.max(tw2 * .66, size * 1.15), r2 = R * .74, n = 14;
  const star = (rad_, ins) => { X.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n, q = i % 2 ? ins : rad_; X.lineTo(Math.cos(a) * q * 1.12, Math.sin(a) * q * .8); } X.closePath(); };
  X.fillStyle = 'rgba(0,0,0,.45)'; X.save(); X.translate(8, 10); star(R + 12, r2 + 12); X.fill(); X.restore();
  X.fillStyle = INK; star(R + 12, r2 + 12); X.fill(); X.fillStyle = col; star(R, r2); X.fill();
  X.fillStyle = 'rgba(255,255,255,.22)'; star(R * .82, r2 * .7); X.fill();
  X.fillStyle = '#fff'; X.strokeStyle = INK; X.lineWidth = size * .22; X.lineJoin = 'round'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.strokeText(s, 0, size * .05); X.fillText(s, 0, size * .05); X.restore();
}
// speed lines from the edges (zoom-punch accent), screen space
function speedLines(t, t0, dur = .35, a0 = .55) { const d = t - t0; if (d < 0 || d > dur) return; const k = 1 - d / dur; const r = rng(7);
  X.save(); X.strokeStyle = `rgba(255,255,255,${a0 * k})`; X.lineCap = 'round';
  for (let i = 0; i < 26; i++) { const a = r() * Math.PI * 2, r0 = 620 + r() * 200, r1 = r0 + 260 + r() * 300; X.lineWidth = 4 + r() * 8; X.beginPath(); X.moveTo(W / 2 + Math.cos(a) * r0, H * .42 + Math.sin(a) * r0 * 1.2); X.lineTo(W / 2 + Math.cos(a) * r1, H * .42 + Math.sin(a) * r1 * 1.2); X.stroke(); }
  X.restore(); }
function flashW(t, t0, dur = .14, a0 = .55) { const d = t - t0; if (d < 0 || d > dur) return; X.fillStyle = `rgba(255,255,255,${a0 * (1 - d / dur)})`; X.fillRect(0, 0, W, H); }
// zoom punch for camKeys: extra CAM.z right after an accent (quick in, ease back)
function punch(lt, at, amt = .5, dur = .5) { const d = lt - at; if (d < 0 || d > dur) return 0; const u = d / dur; return amt * (u < .18 ? u / .18 : Math.pow(1 - (u - .18) / .82, 2)); }
