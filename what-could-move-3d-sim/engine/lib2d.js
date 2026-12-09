// 2D overlay helpers (classic script, globals): captions, motion-blur smear, card flip, vignette
const W = 1080, H = 1920, F = 'Kanit';
const cv = document.getElementById('c'); let X = cv.getContext('2d');
const TMP = document.createElement('canvas'); TMP.width = W; TMP.height = H; const TX = TMP.getContext('2d');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
function txt(s, x, y, size, col, weight = 700, align = 'center') { X.font = `${weight} ${size}px ${F}`; X.fillStyle = col; X.textAlign = align; X.textBaseline = 'alphabetic'; X.fillText(s, x, y); }

// one-to-three-word caption, white bold, soft dark shadow, no box, fixed at y 1500 (78%)
function caption(s) {
  X.save(); X.font = `700 70px ${F}`; X.textAlign = 'center'; X.textBaseline = 'alphabetic';
  X.shadowColor = 'rgba(0,0,0,.55)'; X.shadowBlur = 18; X.shadowOffsetY = 4; X.fillStyle = '#fff'; X.fillText(s, W / 2, 1500);
  X.shadowColor = 'rgba(0,0,0,.35)'; X.shadowBlur = 4; X.shadowOffsetY = 2; X.fillText(s, W / 2, 1500);
  X.restore();
}
// directional motion blur of the whole frame: k = 0..1, dir = [dx, dy] unit, len px
function smear(k, dir, len = 150) {
  if (k <= .01) return;
  TX.clearRect(0, 0, W, H); TX.drawImage(cv, 0, 0);
  const n = 10, L = len * k;
  for (let i = 1; i < n; i++) { const o = (i / (n - 1) - .5) * L; X.globalAlpha = 1 / (i + 1); X.drawImage(TMP, dir[0] * o, dir[1] * o); }
  X.globalAlpha = 1;
}
// 3D card flip (vertical axis): s = -1..1 (0 = edge-on). negative = old frame folding away, positive = new one opening
function flip(s) {
  const c = Math.abs(s); if (c >= .999) return;
  TX.clearRect(0, 0, W, H); TX.drawImage(cv, 0, 0);
  X.fillStyle = '#000'; X.fillRect(0, 0, W, H);
  const w = W * c, x0 = (W - w) / 2, sh = (1 - c) * 120;     // fake perspective: slices shrink toward one edge
  const N = 24;
  for (let i = 0; i < N; i++) {
    const u0 = i / N, sx = u0 * W, sw = W / N, f = s < 0 ? u0 : 1 - u0;
    const hh = H - sh * 2 * f, y0 = (H - hh) / 2;
    X.drawImage(TMP, sx, 0, sw + 1, H, x0 + u0 * w, y0, w / N + 1, hh);
  }
  X.fillStyle = `rgba(0,0,0,${(1 - c) * .5})`; X.fillRect(x0, 0, w, H);
}
function vignette(k = .28) {
  const g = X.createRadialGradient(W / 2, H * .45, H * .35, W / 2, H * .45, H * .82); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(10,20,45,${k})`);
  X.fillStyle = g; X.fillRect(0, 0, W, H);
}
