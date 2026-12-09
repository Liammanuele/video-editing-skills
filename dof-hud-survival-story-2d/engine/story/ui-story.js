// ZOMBIE-CONDO HUD (classic script): one timeline-driven overlay for every shot: story clock pill (top-right) + cream info cards (top-left)
const eIO = (t) => { t = clamp(t, 0, 1); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const CX = 46, CY = 92;   // card anchor (top-left), clock pill top-right
const STORY_CLOCK = [[0, '07:12'], [18.1, '07:15'], [25.75, '10:00', 1], [37.65, '19:40', 1], [48.6, '02:00', 1]];
function storyClock(t) {
  if (t > 56.9) return; let cur = STORY_CLOCK[0], skip = 0;
  for (const k of STORY_CLOCK) if (t >= k[0]) { cur = k; skip = k[2] ? clamp(1 - (t - k[0] - 1.2) / .3, 0, 1) : 0; }
  X.save(); X.font = `600 28px Kanit`; const s = cur[1] + ' น.', w = X.measureText(s).width + 40, x = W - 46 - w, y = CY;
  X.fillStyle = 'rgba(22,24,30,.78)'; rr(x, y, w, 50, 25); X.fill(); X.strokeStyle = 'rgba(255,255,255,.16)'; X.lineWidth = 2; X.stroke();
  const pop = cur[2] ? clamp((t - cur[0]) / .25, 0, 1) : 1; X.globalAlpha = pop; txt(s, x + 20, y + 35, 28, '#f4efe4', 600, 'left'); X.globalAlpha = 1;
  if (skip > 0) { X.globalAlpha = skip; X.fillStyle = 'rgba(22,24,30,.78)'; rr(x - 66, y, 54, 50, 25); X.fill(); X.fillStyle = C.yel; for (const dx of [0, 15]) { X.beginPath(); X.moveTo(x - 52 + dx, y + 14); X.lineTo(x - 37 + dx, y + 25); X.lineTo(x - 52 + dx, y + 36); X.closePath(); X.fill(); } }
  X.restore();
}
function head(label, col = C.inkS) { txt(label, 26, 44, 25, col, 600, 'left'); }
function tag(s, x, y, bg) { pill(s, x, y, 22, bg); }
function swatch(x, y, w, h, top, bot, lines) { rr(x, y, w, h, 14); X.fillStyle = vgrad(y, y + h, [[0, top], [1, bot]]); X.fill(); X.strokeStyle = 'rgba(255,255,255,.4)'; X.lineWidth = 3; for (let i = 0; i < lines; i++) { const yy = y + 20 + i * 18; X.beginPath(); X.moveTo(x + 20 + (i % 2) * 30, yy); X.lineTo(x + 80 + (i % 2) * 30, yy); X.stroke(); } }
function okMark(x, y, k) { if (k <= 0) return; X.save(); X.translate(x, y); X.scale(back(k), back(k)); circle(0, 0, 22, C.green); X.strokeStyle = '#fff'; X.lineWidth = 5; X.lineCap = 'round'; X.lineJoin = 'round'; X.beginPath(); X.moveTo(-9, 0); X.lineTo(-2, 7); X.lineTo(10, -7); X.stroke(); X.restore(); }
function noMark(x, y, k) { if (k <= 0) return; X.save(); X.translate(x, y); X.scale(back(k), back(k)); circle(0, 0, 22, C.red); X.strokeStyle = '#fff'; X.lineWidth = 5; X.lineCap = 'round'; X.beginPath(); X.moveTo(-8, -8); X.lineTo(8, 8); X.moveTo(8, -8); X.lineTo(-8, 8); X.stroke(); X.restore(); }
function person(x, y, h, col = '#3b4a66', rot = 0) { X.save(); X.translate(x, y); X.rotate(rot); const s = h / 100; circle(0, -88 * s, 12 * s, '#f1c3a0'); X.fillStyle = col; rr(-12 * s, -74 * s, 24 * s, 40 * s, 8 * s); X.fill(); X.strokeStyle = col; X.lineCap = 'round'; X.lineWidth = 9 * s; X.beginPath(); X.moveTo(-6 * s, -36 * s); X.lineTo(-8 * s, 0); X.moveTo(6 * s, -36 * s); X.lineTo(8 * s, 0); X.stroke(); X.restore(); }
function miniCar(x, y, w, rot = 0) { X.save(); X.translate(x, y); X.rotate(rot); const s = w / 200; X.fillStyle = '#d9d3c6'; rr(-100 * s, -50 * s, 200 * s, 34 * s, 10 * s); X.fill(); X.beginPath(); X.moveTo(-60 * s, -50 * s); X.lineTo(-36 * s, -84 * s); X.lineTo(40 * s, -84 * s); X.lineTo(66 * s, -50 * s); X.closePath(); X.fill(); X.fillStyle = '#8fb3cf'; X.fillRect(-44 * s, -78 * s, 38 * s, 24 * s); X.fillRect(4 * s, -78 * s, 40 * s, 24 * s); for (const sd of [-1, 1]) circle(sd * 58 * s, -14 * s, 18 * s, '#2a2a30'); X.restore(); }
function waterBand(x, y, w, h, col, t) { X.save(); rr(x, y - 200, w, h + 200, 12); X.clip(); X.fillStyle = col; X.beginPath(); X.moveTo(x, y + h); X.lineTo(x, y); for (let xx = x; xx <= x + w; xx += 6) X.lineTo(xx, y + Math.sin(xx * .08 + t * 6) * 3); X.lineTo(x + w, y + h); X.closePath(); X.fill(); X.restore(); }


function bldg(x, y, hl, lit) { for (let f = 0; f < 10; f++) { const yy = y - (f + 1) * 16; X.fillStyle = f + 1 === hl ? C.red : '#d8ccb2'; X.fillRect(x, yy, 70, 12); } X.fillStyle = '#b5ab98'; X.fillRect(x - 6, y, 82, 6); }
function cards(t) {
  if (t > .2 && t < 2.15) { const a = clamp((t - .2) / .25, 0, 1) * clamp((2.15 - t) / .2, 0, 1); X.save(); X.globalAlpha = a; pill('ซอมบี้บุกเมือง', W / 2, 190, 34, C.red); txt('ตอนที่ 1', W / 2, 286, 60, 'rgba(255,255,255,.94)', 500); X.restore(); }
  // C1 status: alone, floor 8
  card(t, 3.6, CX, CY, 440, 200, (w, h) => { head('สถานะของคุณ'); bldg(w - 110, 186, 8); txt('ชั้น 8', 26, 120, 46, C.ink, 600, 'left'); tag('อยู่คนเดียว', 100, 160, C.red); }, 5.6, C.red);
  // C2 noise meter
  card(t, 7.7, CX, CY, 500, 190, (w, h) => { head('ระดับเสียง'); const k = t < 7.75 ? .1 : clamp(1 - (t - 9.2) / 6, .55, 1); rr(26, 76, w - 52, 34, 17); X.fillStyle = '#e3d9c2'; X.fill(); rr(26, 76, (w - 52) * k, 34, 17); X.fillStyle = hgrad(26, w - 26, [[0, C.green], [.5, C.yel], [1, C.red]]); X.fill();
    txt('ติ๊ง!', 26, 160, 34, C.red, 600, 'left'); if (t > 9.3) tag('ดังทั่วโถง', 200, 150, C.red); if (t > 12.9) tag('ห้อง 812', 380, 150, '#2b2f3a'); }, 13.95, C.red);
  // C3 lift in a blackout
  card(t, 15.5, CX, CY, 540, 230, (w, h) => { head('ลิฟต์ตอนไฟดับ', C.red); X.fillStyle = '#efe6d2'; rr(24, 60, 236, 130, 12); X.fill(); rr(280, 60, 236, 130, 12); X.fill();
    X.fillStyle = '#9aa2b0'; X.fillRect(110, 76, 60, 90); X.fillStyle = '#d8cdb4'; X.fillRect(116, 86, 48, 70); txt('ไฟปกติ', 142, 222, 26, C.ink, 600); okMark(230, 82, (t - 15.7) / .25);
    X.fillStyle = '#4a5060'; X.fillRect(368, 76, 60, 90); X.fillStyle = '#2a2e38'; X.fillRect(374, 100, 48, 50); txt('ติดค้าง', 398, 222, 26, C.red, 600); noMark(488, 82, (t - 16.6) / .25); }, 18.0, C.red);
  // C4 make it silent
  card(t, 18.3, CX, CY, 480, 310, (w, h) => { head('ทำให้ห้องเงียบที่สุด'); [['ล็อกประตู', 19.45], ['ปิดเสียงมือถือ', 20.3], ['ปิดทีวี', 21.3], ['เดินเท้าเปล่า', 22.95]].forEach(([s, at], i) => { const on = t > at; check(26, 66 + i * 58, on, (t - at) / .3); txt(s, 82, 98 + i * 58, 32, on ? C.ink : '#b5ab98', on ? 600 : 500, 'left'); }); }, 25.6, C.green);
  // C5 water in the building
  card(t, 28.6, CX, CY, 470, 200, (w, h) => { head('น้ำในตึก'); const off = t > 31.05, lv = off ? 1 - eIO((t - 31.7) / 1.6) * .9 : 1; X.fillStyle = '#e3d9c2'; rr(30, 66, 70, 116, 10); X.fill(); X.fillStyle = '#4f88c9'; rr(30, 66 + 116 * (1 - lv), 70, 116 * lv, 10); X.fill();
    txt('ปั๊มน้ำ', 130, 110, 30, C.ink, 600, 'left'); tag(off ? 'หยุด' : 'ทำงาน', 290, 100, off ? C.red : C.green); if (t > 32.4) tag('น้ำใกล้หมด', 220, 160, C.red); }, 33.35, '#4f88c9');
  // C6 stored water
  card(t, 33.6, CX, CY, 460, 190, (w, h) => { head('น้ำสำรอง'); X.fillStyle = '#e3d9c2'; rr(26, 70, 120, 60, 18); X.fill(); X.fillStyle = '#6fb2d8'; rr(32, 86, 108, 40, 14); X.fill(); txt('อ่าง', 86, 166, 26, C.ink, 600); okMark(150, 72, (t - 34.2) / .25);
    const n = clamp(Math.floor((t - 34.35) / .3) + 1, 0, 4); for (let i = 0; i < 4; i++) { X.fillStyle = i < n ? ['#d8655a', '#4f88b9', '#e2a93b', '#6aa06a'][i] : '#e3d9c2'; X.beginPath(); X.moveTo(200 + i * 60, 80); X.lineTo(244 + i * 60, 80); X.lineTo(238 + i * 60, 130); X.lineTo(206 + i * 60, 130); X.closePath(); X.fill(); } txt(`ถัง ${n}/4`, 320, 166, 26, C.ink, 600); }, 37.5, '#4f88c9');
  // C7 lit rooms
  card(t, 40.3, CX, CY, 500, 190, (w, h) => { head('ห้องที่ยังเปิดไฟ'); txt('1', 30, 150, 86, C.red, 600, 'left'); txt('ห้อง', 100, 148, 30, C.inkS, 500, 'left'); bldg(w - 100, 180, 0); X.fillStyle = C.yel; X.fillRect(w - 100, 180 - 5 * 16, 70, 12); if (t > 43.75) tag('พวกมันเห็นแล้ว', 255, 140, C.red); }, 45.5, C.red);
  // C8 knock counter
  card(t, 49.5, CX, CY, 420, 170, (w, h) => { head('เสียงเคาะประตู'); [51.15, 51.45, 51.75].forEach((b, i) => { const on = t > b; circle(70 + i * 100, 110, 34, on ? C.yel : '#e3d9c2'); if (on) txt(String(i + 1), 70 + i * 100, 123, 36, C.ink, 600); }); }, 53.95, C.yel);
}
function endCard(t) { if (t < 57.0) return; const a = clamp((t - 57.0) / .35, 0, 1); X.save(); X.globalAlpha = a;
  pill('• ตอนต่อไป', W / 2, 820, 30, 'rgba(30,32,40,.85)'); txt('ซอมบี้บุกเมือง ตอนที่ 2', W / 2, 950, 76, '#f4efe4', 600); X.fillStyle = C.red; X.fillRect(W / 2 - 150, 990, 300, 6);
  txt('ใครอยู่หน้าประตู?', W / 2, 1066, 40, '#ff6a5a', 600); txt('กดติดตาม แล้วไปต่อด้วยกัน', W / 2, 1130, 30, 'rgba(244,239,228,.85)', 500); X.restore(); }
const UI_ALL = (t) => { storyClock(t); cards(t); endCard(t); };
const UI = Array.from({ length: 40 }, () => UI_ALL);
