// ---------- grade / post ----------
const noise = document.createElement('canvas'); noise.width = noise.height = 256;
{ const n = noise.getContext('2d'), id = n.createImageData(256, 256); const R = rnd(9); for (let i = 0; i < id.data.length; i += 4) { const v = R() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } n.putImageData(id, 0, 0); }
if (typeof gradeFor !== 'function') window.gradeFor = () => ({ sat: 1, bri: 1, con: 1 });
window.renderFrame = function (time) {
  const s = T.find(x => time >= x.s && time < x.s + x.d) || T[T.length - 1];
  const t = time - s.s, k = ease(t / s.d);
  CAM = { z: lerp(s.cam.z0 || 1, s.cam.z1 || 1, k), x: lerp(s.cam.x0 || 0, s.cam.x1 || 0, k), y: lerp(s.cam.y0 || 0, s.cam.y1 || 0, k) };
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = 'none'; ctx.globalAlpha = 1; ctx.clearRect(0, 0, W, H);
  GT = time; RIMC = '#aeb2b7';
  S[s.scene](t, s.d, s.p);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = gradeFor(time), isCard = s.scene === 'card' || s.scene === 'title';
  out.setTransform(1, 0, 0, 1, 0, 0); out.filter = isCard ? 'none' : `saturate(${g.sat}) brightness(${g.bri}) contrast(${g.con})`; out.drawImage(sc, 0, 0); out.filter = 'none';
  if (!isCard) {
    // vignette
    out.fillStyle = rg(out, W / 2, H / 2, H * .35, H * 1.05, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.55)']]); out.fillRect(0, 0, W, H);
    // bubbles (after grade so orange stays)
    s.bubbles.forEach(b => { const a = clamp((t - b.a) / .15) * clamp((b.b - t) / .15); bubble(out, b.text, b.x, b.y, b.col, a); });
    // fade-in from black after cards
    const prev = T[T.indexOf(s) - 1]; if (prev && (prev.scene === 'card') && t < .5) { out.fillStyle = `rgba(0,0,0,${1 - t / .5})`; out.fillRect(0, 0, W, H); }
    const next = T[T.indexOf(s) + 1]; if (next && (next.scene === 'card' || next.scene === 'title') && s.d - t < .5) { out.fillStyle = `rgba(0,0,0,${1 - (s.d - t) / .5})`; out.fillRect(0, 0, W, H); }
  }
  // grain
  out.globalAlpha = .06; out.globalCompositeOperation = 'overlay'; const R = rnd(Math.floor(time * FPS) + 1);
  const ox = -R() * 256, oy = -R() * 256; for (let y = oy; y < H; y += 256) for (let x = ox; x < W; x += 256) out.drawImage(noise, x, y);
  out.globalAlpha = 1; out.globalCompositeOperation = 'source-over';
  return s.scene;
};

