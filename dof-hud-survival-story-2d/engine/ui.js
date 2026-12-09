// ENGINE 2D overlay helpers (classic script, globals): withCtx (draw into another canvas, e.g. a phone screen texture), finish3 (paper + grain + vignette), arrow
function withCtx(ctx, fn) { const o = X; X = ctx; try { fn(); } finally { X = o; } }
function finish3(t, vig = .5) {
  X.save(); X.globalCompositeOperation = 'soft-light'; X.globalAlpha = .3; X.drawImage(PAPER, 0, 0); X.restore();
  X.save(); X.globalCompositeOperation = 'overlay'; X.globalAlpha = .1; X.drawImage(grains[Math.floor(t * 12) % 4], 0, 0, W, H); X.restore();
  X.fillStyle = rad(W / 2, H * .45, H * .3, H * .8, [[0, 'rgba(0,0,0,0)'], [1, `rgba(6,8,18,${vig})`]]); X.fillRect(0, 0, W, H);
}
function arrow(x, y, ang, len, col, sc = 1) {
  X.save(); X.translate(x, y); X.rotate(ang); X.scale(sc, sc); X.fillStyle = col; X.strokeStyle = col; X.lineWidth = 12; X.lineCap = 'round';
  X.beginPath(); X.moveTo(0, -len / 2); X.lineTo(0, len / 2 - 10); X.stroke(); X.beginPath(); X.moveTo(-20, len / 2 - 18); X.lineTo(20, len / 2 - 18); X.lineTo(0, len / 2 + 12); X.fill(); X.restore();
}
