// ===== UI cards =====
function popIn(ctx, t, st, x, y, fn) {
  const p = prog(t, st, .32); if (p <= 0) return;
  const k = ease.back(p); ctx.save(); ctx.globalAlpha = clamp(p * 2); ctx.translate(x, y); ctx.scale(.86 + .14 * k, .86 + .14 * k); fn(ctx); ctx.restore();
}
function infoCard(ctx, t, st, x, y, o) { // o: {label, num, unit, sub, w}
  popIn(ctx, t, st, x, y, c => {
    const w = o.w || 360, h = o.h || 170;
    c.fillStyle = 'rgba(0,0,0,.28)'; rr(c, 6, 10, w, h, 16); c.fill();
    fillRR(c, 0, 0, w, h, 16, C.cream); fillRR(c, 0, 0, 7, h, 3, C.red);
    fillRR(c, 22, 18, c.measureText ? 20 : 0, 0, 0, '#000');
    c.font = '500 21px Prompt'; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    const lw = c.measureText('• ' + o.label).width + 26; fillRR(c, 22, 16, lw, 34, 17, '#e3dccd'); c.fillStyle = '#5a554f'; c.fillText('• ' + o.label, 35, 40);
    let n = o.num; if (o.count) { const p = ease.out(prog(t, st + .15, o.countDur || .8)); n = Math.round(lerp(o.count[0], o.count[1], p)).toLocaleString('en-US'); }
    c.font = '700 76px Kanit'; c.fillStyle = C.red; c.fillText(n, 24, 122);
    const nw = c.measureText(n).width; c.font = '600 34px Prompt'; c.fillStyle = '#2a2622'; c.fillText(o.unit || '', 34 + nw, 120);
    if (o.sub) { c.font = '500 15px Prompt'; c.fillStyle = '#9a948b'; c.fillText(o.sub, 26, 152); }
  });
}
function clockCard(ctx, t, st, txt, label) {
  popIn(ctx, t, st, 70, 60, c => {
    c.fillStyle = 'rgba(0,0,0,.28)'; rr(c, 5, 8, 250, 104, 14); c.fill();
    fillRR(c, 0, 0, 250, 104, 14, C.cream);
    c.font = '500 18px Prompt'; c.fillStyle = '#7a746b'; c.textAlign = 'left'; c.fillText(label, 22, 32);
    c.beginPath(); c.arc(42, 70, 16, 0, 7); c.strokeStyle = C.red; c.lineWidth = 4; c.stroke(); line(c, 42, 70, 42, 60, C.red, 4); line(c, 42, 70, 50, 74, C.red, 4);
    c.font = '700 50px Kanit'; c.fillStyle = '#211d1a'; c.fillText(txt, 72, 88);
  });
}
function xCard(ctx, t, st, x, y, items) {
  popIn(ctx, t, st, x, y, c => {
    const h = 60 + items.length * 52;
    c.fillStyle = 'rgba(0,0,0,.28)'; rr(c, 6, 10, 330, h, 16); c.fill(); fillRR(c, 0, 0, 330, h, 16, C.cream); fillRR(c, 0, 0, 7, h, 3, C.red);
    c.font = '500 21px Prompt'; fillRR(c, 22, 16, 150, 34, 17, '#e3dccd'); c.fillStyle = '#5a554f'; c.textAlign = 'left'; c.fillText('• ของที่ทิ้งไว้', 35, 40);
    items.forEach((it, i) => {
      const p = prog(t, st + .25 + i * .3, .2); if (p <= 0) return; c.globalAlpha = p;
      const y2 = 92 + i * 52; c.font = '700 34px Kanit'; c.fillStyle = C.red; c.fillText('✕', 28, y2 + 4);
      c.font = '600 30px Prompt'; c.fillStyle = '#2a2622'; c.fillText(it, 72, y2 + 2); c.globalAlpha = 1;
    });
  });
}
function callout(ctx, t, st, ax, ay, bx, by, txt) {
  const p = prog(t, st, .3); if (p <= 0) return;
  const q = ease.out(p); line(ctx, ax, ay, lerp(ax, bx, q), lerp(ay, by, q), 'rgba(255,255,255,.95)', 3);
  ell(ctx, ax, ay, 6, 6, '#fff');
  if (p > .6) {
    ctx.globalAlpha = (p - .6) / .4; ctx.font = '600 24px Prompt'; const w = ctx.measureText(txt).width + 28;
    const x = bx > ax ? bx : bx - w; fillRR(ctx, x, by - 22, w, 44, 8, '#fbf8f1'); ctx.fillStyle = '#222'; ctx.textAlign = 'left'; ctx.fillText(txt, x + 14, by + 9); ctx.globalAlpha = 1;
  }
}

// ===== lip-sync / blink helpers (ENV = VO loudness per frame, from tools/timing.py) =====
const env = t => (window.ENV || [])[Math.floor(t * 30)] || 0;
const mouthAt = t => clamp((env(t) - .06) * 2.6);
const blinkAt = (t, seed = 0) => ((t + seed) % 3.7) < .12;

// generic list card: o = {label, sub, rows:[[start,label,num,unit]], bar:{st,left,right}}
function listCard(ctx, t, st, x, y, o) {
  popIn(ctx, t, st, x, y, c => {
    const h = 150 + o.rows.length * 100 + (o.bar ? 130 : 0);
    c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, 8, 12, 1000, h, 20); c.fill(); fillRR(c, 0, 0, 1000, h, 20, C.cream);
    c.font = '500 22px Prompt'; c.fillStyle = '#7a746b'; c.textAlign = 'left'; c.fillText(o.label || '', 40, 56);
    c.font = '500 15px Prompt'; c.fillStyle = '#a49d93'; c.fillText(o.sub || '', 40, 82);
    o.rows.forEach(([rs, a, n, u], i) => {
      const p = prog(t, st + rs, .25); if (p <= 0) return; c.globalAlpha = p;
      const yy = 150 + i * 100; fillRR(c, 40, yy - 8, 920, 82, 12, '#ebe4d6');
      c.font = '500 34px Prompt'; c.fillStyle = '#3a352f'; c.fillText(a, 70, yy + 46);
      c.font = '700 56px Kanit'; c.fillStyle = '#2a2622'; c.textAlign = 'right'; c.fillText(n, 800, yy + 54); c.font = '600 32px Prompt'; c.fillText(u, 920, yy + 48); c.textAlign = 'left';
      c.globalAlpha = 1;
    });
    if (o.bar) { const p = ease.back(prog(t, st + o.bar.st, .35));
      if (p > 0) { c.save(); c.translate(500, h - 110); c.scale(p, p); fillRR(c, -460, -46, 920, 96, 12, C.red);
        c.font = '600 34px Prompt'; c.fillStyle = '#fff'; c.textAlign = 'left'; c.fillText(o.bar.left, -420, 14);
        c.font = '700 60px Kanit'; c.textAlign = 'right'; c.fillText(o.bar.right, 420, 22); c.restore(); } }
  });
}

// ===== subtitles: window.SUBS = [[start,end,text],...] =====
function subs(ctx, t) {
  for (const [a, b, s] of (window.SUBS || [])) if (t >= a && t < b) {
    ctx.save(); ctx.font = '600 50px Prompt'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.shadowColor = 'rgba(0,0,0,.85)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 2;
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineJoin = 'round'; ctx.strokeText(s, 960, 968);
    ctx.shadowBlur = 0; ctx.fillStyle = '#fff'; ctx.fillText(s, 960, 968); ctx.restore();
  }
}


function titleCard(c, lt, T = window.TITLE || {}) {
  const a = prog(lt, .1, .9);
  c.save(); c.globalAlpha = a;
  const g = c.createRadialGradient(960, 470, 20, 960, 470, 520); g.addColorStop(0, 'rgba(190,20,25,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.font = '700 190px Kanit'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  const tg = c.createLinearGradient(0, 330, 0, 540); tg.addColorStop(0, '#f2f2f4'); tg.addColorStop(.55, '#a9a9b1'); tg.addColorStop(1, '#5d5d66');
  c.shadowColor = 'rgba(200,20,25,.9)'; c.shadowBlur = 40; c.fillStyle = tg; c.fillText(T.th || 'ชื่อเรื่อง', 960, 520); c.shadowBlur = 0;
  const lp = ease.out(prog(lt, .6, .6)); line(c, 960 - 330 * lp, 572, 960 + 330 * lp, 572, '#c41e25', 5);
  c.font = '500 40px Cinzel'; c.fillStyle = '#d9d9de'; c.letterSpacing = '18px'; c.fillText(T.en || '', 975, 640); c.letterSpacing = '0px';
  c.globalAlpha = a * prog(lt, 1.3, .6); c.font = '600 54px Prompt'; c.fillStyle = '#fff'; c.fillText(T.next || 'จบ', 960, 760);
  c.globalAlpha = a * prog(lt, 1.6, .6); c.font = '400 26px Prompt'; c.fillStyle = '#bdb7b0'; c.fillText(T.disclaimer || 'เรื่องนี้เป็นเรื่องแต่ง · ตัวละครและเหตุการณ์ไม่มีอยู่จริง', 960, 1000);
  c.restore();
}
