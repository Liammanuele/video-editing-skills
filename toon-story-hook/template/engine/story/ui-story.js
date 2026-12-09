// HUD (classic script): cream status card top-left (battery % + exit status), story clock pill top-right, pop-layer accents, end card.
// All times are absolute seconds (VO timeline). HUD sits at y 172 (below the phone status bar), x 60–1000.
const HY = 172, HX = 60, END_T = 40.45;
const CLOCK = [[0, '23:47'], [3.79, '23:49'], [7.48, '23:55'], [11.19, '00:02'], [15.92, '00:14'], [23.38, '00:21'], [29.14, '00:30'], [34.92, '00:41']];
const BATT = [[0, 9], [14.1, 8], [21.9, 6], [29.2, 4], [38.5, 2]];
const EXIT = [[0, 'ปิดหมด', '#D63B30'], [4.95, 'เห็นป้าย', '#D9A21B'], [9.72, 'ล็อก!', '#D63B30'], [29.14, 'ประตูหลัง', '#2F9A55'], [38.5, 'รถหาย?!', '#D63B30']];
const at = (arr, t) => { let c = arr[0], t0 = arr[0][0]; for (const k of arr) if (t >= k[0]) { c = k; t0 = k[0]; } return [c, t - t0]; };
function battIcon(x, y, pct, lt) { const blink = pct <= 4 ? (Math.sin(lt * 9) > -.2 ? 1 : .35) : 1;
  X.strokeStyle = C.ink; X.lineWidth = 5; rr(x, y, 92, 46, 10); X.stroke(); X.fillStyle = C.ink; rr(x + 94, y + 14, 9, 18, 3); X.fill();
  X.save(); X.globalAlpha *= blink; X.fillStyle = vgrad(y, y + 46, [[0, '#F0574A'], [1, '#C42A20']]); rr(x + 7, y + 7, Math.max(8, 78 * pct / 100 * 3.2), 32, 6); X.fill(); X.restore(); }
function hudCard(t) {
  if (t > END_T) return;
  const [b, bl] = at(BATT, t), [e, el] = at(EXIT, t), pct = b[1];
  card(t, -1, HX, HY, 420, 176, (w, h) => {
    txt('แบตมือถือ', 30, 46, 25, C.inkS, 600, 'left');
    battIcon(30, 64, pct, t); const ps = 1 + .25 * Math.max(0, 1 - bl / .3);
    X.save(); X.translate(150, 104); X.scale(ps, ps); txt(pct + '%', 0, 0, 52, C.red, 600, 'left'); X.restore();
    txt('ทางออก', 30, 156, 27, C.inkS, 600, 'left');
    const es = 1 + .3 * Math.max(0, 1 - el / .25); X.save(); X.translate(150, 146); X.scale(es, es);
    const pw = tw(e[1], 28) + 34; rr(0, -22, pw, 44, 22); X.fillStyle = e[2]; X.fill(); txt(e[1], pw / 2, 10, 28, '#fff', 600); X.restore();
  }, END_T, '#C9A24A');
}
function storyClock(t) {
  if (t > END_T) return; const [c, cl] = at(CLOCK, t); const s = c[1] + ' น.';
  X.save(); const w = tw(s, 34) + 74, x = 1000 - w, y = HY + 4, k = 1 + .12 * Math.max(0, 1 - cl / .25);
  X.translate(x + w / 2, y + 30); X.scale(k, k); X.translate(-w / 2, -30);
  X.fillStyle = 'rgba(22,24,30,.82)'; rr(0, 0, w, 60, 30); X.fill(); X.strokeStyle = 'rgba(255,255,255,.18)'; X.lineWidth = 2; X.stroke();
  circle(34, 30, 15, '#F3C46A'); circle(41, 24, 12, 'rgba(22,24,30,1)'); txt(s, 58, 42, 34, '#f4efe4', 600, 'left'); X.restore();
}
// pop-layer accents (s1 look) on the beats
function pops(t) {
  ytag('ติดอยู่ในห้างคนเดียว', 540, 560, -.06, t, -1, 1.6, 58);
  starburst('ห้างปิด!', 540, 580, t, 2.33, 1.15, '#FF5A3C', 80, -.1);
  checkCap('ประตูหน้า', 540, 1410, t, 9.9, 11.15, true);
  ytag('เพื่อนหลับปุ๋ย', 540, 560, .05, t, 14.5, 15.85, 54);
  starburst('ครืดดด...', 540, 600, t, 18.05, 1.35, '#7A5CFF', 70, .08);
  checkCap('แค่ป้ายาม', 540, 1410, t, 23.6, 25.35);
  starburst('ว้ายยย!', 540, 560, t, 27.5, 1.5, '#FF5A3C', 96, -.12);
  checkCap('เจอทางออกแล้ว', 540, 1410, t, 29.4, 31.85);
  ytag('ค่านอนฟรี 6 ชั่วโมง?!', 540, 560, -.07, t, 33.3, 34.85, 60);
  checkCap('รอดแล้ว', 540, 1410, t, 36.15, 37.05);
  starburst('รถหาย!?', 540, 560, t, 39.06, 1.38, '#FF5A3C', 96, -.1);
}
// end card: question + 3 choices + comment bait + follow (blurred last scene underneath)
function endCard(t) {
  if (t < END_T) return; const lt = t - END_T;
  X.save(); X.globalAlpha = clamp(lt / .25, 0, 1) * .55; X.fillStyle = '#0b0d16'; X.fillRect(0, 0, W, H); X.restore();
  if (lt > .02) strokeLine([['ถ้าเป็น', '#fff'], ['คุณ', YEL]], W / 2, 330, 104, popIn(t, END_T + .02, .25), 760);
  if (lt > .55) strokeLine([['จะทำยังไงต่อ?', '#fff']], W / 2, 455, 104, popIn(t, END_T + .55, .25), 760);
  const opts = [['A', 'โทรเรียกตำรวจ', '#3B82F6'], ['B', 'กลับไปนอนเตียงโชว์ต่อ', '#EC4899'], ['C', 'ถามป้ายามว่าเห็นไหม', '#22B35A']];
  opts.forEach(([k, s, col], i) => { const t0 = END_T + 1.1 + i * .35; if (t < t0) return; const sc = popIn(t, t0, .22);
    X.save(); X.translate(W / 2, 640 + i * 132); X.scale(sc, sc); const w = 740, h = 100;
    X.fillStyle = 'rgba(0,0,0,.45)'; rr(-w / 2 + 6, -h / 2 + 9, w, h, 28); X.fill(); X.fillStyle = INK; rr(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8, 30); X.fill();
    X.fillStyle = vgrad(-h / 2, h / 2, [[0, '#ffffff'], [1, '#efe8da']]); rr(-w / 2, -h / 2, w, h, 26); X.fill();
    circle(-w / 2 + 56, 0, 34, col); X.fillStyle = '#fff'; X.font = `44px ${KB}`; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(k, -w / 2 + 56, 2);
    const fs = fitSize(s, 46, w - 150, KE); X.fillStyle = INK; X.font = `${fs}px ${KE}`; X.textAlign = 'left'; X.fillText(s, -w / 2 + 110, 3); X.restore(); });
  ytag('คอมเมนต์มาเลย! A / B / C', 540, 1050, -.04, t, END_T + 2.0, 99, 54);
  if (t > END_T + 3.0) { const sc = popIn(t, END_T + 3.0, .25); X.save(); X.translate(W / 2, 1440); X.scale(sc, sc);
    const s = 'ตอนหน้ามาเฉลย · กดติดตามไว้'; X.font = `44px ${KE}`; const w = X.measureText(s).width + 80, h = 86;
    X.fillStyle = INK; rr(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8, h / 2 + 4); X.fill(); X.fillStyle = vgrad(-h / 2, h / 2, [[0, '#F0493C'], [1, '#C42A20']]); rr(-w / 2, -h / 2, w, h, h / 2); X.fill();
    X.fillStyle = '#fff'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(s, 0, 3); X.restore(); }
}
const UI_ALL = (t) => { storyClock(t); hudCard(t); pops(t); endCard(t); };
const UI = Array.from({ length: 60 }, () => UI_ALL);
