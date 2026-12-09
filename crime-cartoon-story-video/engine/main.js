const cv = document.getElementById('cv'), X = cv.getContext('2d');
const GR = { night: ['rgba(40,60,140,.22)', .9], moon: ['rgba(50,70,130,.25)', .85], day: ['rgba(255,200,140,.08)', 1], warm: ['rgba(255,170,90,.10)', .95],
  cold: ['rgba(60,90,110,.18)', .9], dark: ['rgba(20,30,80,.35)', .7], red: ['rgba(160,20,20,.25)', .9], none: [null, 1] };
const grain = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 512; const x = c.getContext('2d'); const d = x.createImageData(512, 512);
  for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 22; } x.putImageData(d, 0, 0); return c; })();
const vign = layer('vign', c => { const g = c.createRadialGradient(960, 540, 380, 960, 540, 1150); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.72)'); c.fillStyle = g; c.fillRect(0, 0, W, H); });
function frame(f) {
  const t = f / FPS; const sh = window.SHOTS.find(s => t >= s.s && t < s.e) || window.SHOTS[window.SHOTS.length - 1];
  const lt = t - sh.s, k = ease.io(clamp(lt / (sh.e - sh.s)));
  X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.filter = 'none'; X.fillStyle = '#000'; X.fillRect(0, 0, W, H);
  const [z0, z1, cx, cy] = sh.cam; const z = lerp(z0, z1, k);
  X.save(); X.translate(cx, cy); X.scale(z, z); X.translate(-cx, -cy); sh.draw(X, lt, t); X.restore();
  const [tint, br] = GR[sh.grade] || GR.none;
  if (tint) { X.save(); X.globalCompositeOperation = 'multiply'; X.fillStyle = tint.replace(/,\.\d+\)/, ',1)'); X.globalAlpha = parseFloat(tint.match(/,(\.\d+)\)/)[1]) * 2; X.fillRect(0, 0, W, H); X.restore(); }
  if (br < 1) { X.save(); X.fillStyle = `rgba(0,0,0,${1 - br})`; X.fillRect(0, 0, W, H); X.restore(); }
  if (sh.ui) sh.ui(X, lt, t);
  X.drawImage(vign, 0, 0);
  X.save(); X.globalCompositeOperation = 'overlay'; const ox = (f * 137) % 512, oy = (f * 291) % 512;
  for (let y = -oy; y < H; y += 512) for (let x = -ox; x < W; x += 512) X.drawImage(grain, x, y); X.restore();
  if (!window.NOSUB) subs(X, t);
  // fades: in from black at start, to black before title, out at end
  let fb = 0; if (t < 1.4) fb = 1 - t / 1.4; if (t > window.DUR - .8) fb = (t - (window.DUR - .8)) / .8;
  if (fb > 0) { X.fillStyle = `rgba(0,0,0,${clamp(fb)})`; X.fillRect(0, 0, W, H); }
}
window.renderFrame = f => { frame(f); return cv.toDataURL('image/jpeg', .93); };
window.ready = document.fonts.ready.then(async () => { for (const f of ['600 20px Prompt', '700 20px Kanit', '20px Itim', '20px Cinzel', '500 20px Prompt', '400 20px Prompt', '700 20px Prompt', '600 20px Kanit']) await document.fonts.load(f, 'กขabc'); return true; });
