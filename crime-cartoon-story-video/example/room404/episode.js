// ===== EPISODE: ห้อง 404 (example) =====
// Everything story-specific lives here: TITLE, SUBS, FACT (cached backgrounds), SHOTS, DUR.
// Engine API: see SKILL.md (chen/jit/tinyPerson/hand/phone/note/tiffin/infoCard/clockCard/xCard/callout/listCard/titleCard, sets).
window.TITLE = { th: 'ห้อง 404', en: 'THE TENANT', next: 'ติดตามตอนต่อไป', disclaimer: 'เรื่องนี้เป็นเรื่องแต่ง · ตัวละครและเหตุการณ์ไม่มีอยู่จริง' };
// ===== subtitles (from VO islands) =====
window.SUBS = [
  [0.0, 2.3, 'ถ้าห้องเช่าที่ถูกที่สุดในซอย…'], [2.45, 3.95, 'ถูกจนน่าสงสัย'], [4.15, 5.9, 'คุณจะยังเซ็นสัญญาไหม?'],
  [6.2, 7.2, 'ผมชื่อเชน'], [7.25, 8.6, 'นักสืบกองปราบ'], [8.7, 10.6, 'สองปีที่ผ่านมา'], [10.6, 12.9, 'คนเช่าห้อง 404 ย้ายออกไปห้าคน'],
  [13.0, 14.9, 'ทุกคนย้ายออกตอนกลางคืน'], [14.95, 15.9, 'และทุกคน…'], [15.9, 17.7, 'ทิ้งของไว้ในห้องทั้งหมด'],
  [17.8, 20.45, '"ห้องนี้ป้าให้เดือนละพันห้าพอ"'], [20.45, 21.6, '"อยู่ไปเถอะลูก"'], [21.6, 22.95, '"ป้าดูแลเอง"'],
  [23.0, 24.85, 'ป้าจิตใจดีที่สุดในซอย'], [24.85, 27.2, 'ทำกับข้าวมาเคาะประตูให้ทุกเย็น'], [27.25, 30.3, 'แต่ใบแจ้งค่าไฟของหอ… บอกอีกเรื่อง'],
  [30.4, 33.15, 'ห้อง 404 ไม่มีคนอยู่มาสามเดือน'], [33.15, 36.0, 'แต่มิเตอร์ยังวิ่ง เดือนละสามร้อยหน่วย'],
  [36.0, 37.8, 'แล้วคืนแรกที่ผมย้ายเข้า…'], [37.8, 39.25, 'ผมเจอกระดาษแผ่นนี้'], [39.25, 40.7, 'แปะอยู่หลังประตู'],
  [40.7, 41.7, '"กฎข้อ 1"'], [41.75, 43.9, '"ห้ามเปิดประตู หลังเที่ยงคืน"'],
  [43.95, 45.3, 'เที่ยงคืนตรง'], [45.3, 46.95, 'มีเสียงเคาะประตู สามครั้ง'],
  [47.0, 47.85, '"เชน…"'], [47.85, 48.75, '"ป้าเอง"'], [48.75, 49.75, '"เปิดหน่อยลูก"'],
  [49.8, 51.7, 'ผมกำลังจะเอื้อมมือไปที่ลูกบิด'], [51.7, 53.1, 'แล้วโทรศัพท์ก็สั่น'], [53.15, 54.45, 'ข้อความจากป้าจิต'],
  [54.5, 56.9, '"ป้าค้างบ้านลูกสาวที่ต่างจังหวัดนะ"'], [56.9, 58.5, '"พรุ่งนี้ค่อยเจอกัน"'],
];
// ===== shot list =====
Object.assign(FACT, {
  corB: [corridor, 14],
  corDay: [ctx2 => { ctx2.filter = 'sepia(.35) saturate(.8) brightness(1.35)'; ctx2.drawImage(layer('corB', corridor, 14), 0, 0); }, 0],
  roomN: [roomNight, 0], doorback: [doorBack, 0], doorbackB: [doorBack, 14],
});
// each: s,e, cam:[z0,z1,cx,cy], grade, draw(ctx,lt,t) [scene, under camera], ui(ctx,lt,t) [over camera]

window.SHOTS = [
  { s: 0, e: 5.9, cam: [1.0, 1.16, 960, 480], grade: 'night',
    draw: (c, lt, t) => { c.drawImage(layer('cor', corridor), 0, 0); corridorLight(c, t);
      tinyPerson(c, 960, 520, .55, { back: 1, shirt: '#2c3240', walk: 0 }); } },
  { s: 5.9, e: 8.6, cam: [1.0, 1.05, 960, 400], grade: 'night',
    draw: (c, lt, t) => { c.drawImage(layer('corB', corridor, 14), 0, 0); corridorLight(c, t, false);
      chen(c, 960, 420, 1.15, { t, mouth: mouthAt(t), blink: blinkAt(t), smile: .2 }); },
    ui: (c, lt) => { callout(c, lt, .5, 1060, 330, 1360, 250, 'เชน · นักสืบกองปราบ'); } },
  { s: 8.6, e: 12.95, cam: [1.08, 1.0, 960, 540], grade: 'warm',
    draw: (c, lt, t) => { c.drawImage(layer('board', board), 0, 0);
      const pos = [[330, 300, -.06], [640, 330, .05], [950, 290, -.03], [1260, 340, .07], [560, 680, .04]];
      // red strings
      pos.forEach(([x, y], i) => { const p = prog(lt, .4 + i * .35, .3); if (p > 0 && i) { const [x0, y0] = pos[i - 1]; line(c, x0, y0 - 128, lerp(x0, x, p), lerp(y0 - 128, y - 128, p), '#b0222a', 3); } });
      pos.forEach(([x, y, r], i) => { const p = ease.back(prog(lt, .25 + i * .35, .3)); if (p > 0) polaroid(c, x, y, r, TENANTS[i], i, p); });
      fillRR(c, 1450, 360, 300, 150, 4, '#f7f4ee'); c.fillStyle = C.red; c.font = '700 64px Kanit'; c.textAlign = 'center'; c.fillText('404', 1600, 460); },
    ui: (c, lt) => infoCard(c, lt, .3, 1420, 600, { label: 'ผู้เช่าห้อง 404 ที่ย้ายออก', count: [1, 5], countDur: 1.6, unit: 'คน', sub: 'TENANTS MOVED OUT · 2 YEARS', w: 400 }) },
  { s: 12.95, e: 14.95, cam: [1.0, 1.06, 960, 480], grade: 'night',
    draw: (c, lt, t) => { c.drawImage(layer('corB2', corridor, 3), 0, 0); corridorLight(c, t);
      const k = lt / 2; tinyPerson(c, lerp(900, 950, k), lerp(760, 610, k), lerp(1.3, .8, k), { back: 1, hair: '#2b2220', shirt: '#6f8fc0', pants: '#3a3d4a', walk: lt * 9, suitcase: '#c25b6a' }); },
    ui: (c, lt) => clockCard(c, lt, .1, '02:14', 'เวลาที่ย้ายออก') },
  { s: 14.95, e: 17.75, cam: [1.12, 1.02, 900, 600], grade: 'moon',
    draw: (c, lt, t) => { c.drawImage(layer('room', room), 0, 0); tags(c, lt, [[640, 860, '1'], [1240, 720, '2'], [560, 330, '3'], [1600, 590, '4'], [1060, 520, '5']], .9); },
    ui: (c, lt) => xCard(c, lt, .3, 80, 60, ['ย้ายของ', 'คืนกุญแจ', 'บอกลา']) },
  { s: 17.75, e: 23.0, cam: [1.0, 1.06, 960, 420], grade: 'day',
    draw: (c, lt, t) => { c.drawImage(layer('officeB', office, 12), 0, 0);
      jit(c, 960, 430, 1.12, { t, mouth: mouthAt(t), blink: blinkAt(t, 1), smile: .9, blush: 1 }); c.drawImage(layer('counter', ctx2 => counter(ctx2)), 0, 0); },
    ui: (c, lt) => { callout(c, lt, .6, 860, 260, 520, 200, 'ป้าจิต · เจ้าของหอ 30 ปี');
      infoCard(c, lt, 1.0, 1380, 380, { label: 'ค่าเช่าห้อง 404', num: '1,500', unit: 'บาท/เดือน', sub: 'ห้องอื่นในหอ 3,500 บาท', w: 440 }); } },
  { s: 23.0, e: 24.9, cam: [1.0, 1.04, 1100, 480], grade: 'day',
    draw: (c, lt, t) => { c.drawImage(layer('corDay', ctx2 => { ctx2.filter = 'sepia(.35) saturate(.8) brightness(1.35)'; ctx2.drawImage(layer('corB', corridor, 14), 0, 0); }), 0, 0);
      jit(c, 1180, 420, 1.0, { t, blink: blinkAt(t, 2), smile: 1, blush: 1 }); tiffin(c, 1180, 820, .9); ell(c, 1085, 900, 30, 24, C.skinOld); ell(c, 1275, 900, 30, 24, C.skinOld); chenBack(c, 420, 640, 1.35); } },
  { s: 24.9, e: 27.25, cam: [1.0, 1.05, 960, 540], grade: 'day',
    draw: (c, lt, t) => { c.drawImage(layer('corDay', null), 0, 0);
      const k = ease.io(prog(lt, 0, 1.6)); const tx = lerp(1350, 1000, k);
      hand(c, lerp(1650, 1240, k), 760, -1.75, 1.0, C.blouse, 'hold', C.skinOld, C.skinOldSh);
      hand(c, lerp(420, 720, k), 860, 1.65, 1.0, C.jacket, 'open');
      tiffin(c, tx, 600, 1.15); } },
  { s: 27.25, e: 30.35, cam: [1.06, 1.12, 960, 520], grade: 'warm',
    draw: (c, lt, t) => { c.drawImage(layer('billbg', bill), 0, 0); billPaper(c, lt); } },
  { s: 30.35, e: 33.15, cam: [1.0, 1.03, 960, 540], grade: 'moon',
    draw: (c, lt, t) => { c.drawImage(layer('roomB', room, 16), 0, 0); },
    ui: (c, lt) => listCard(c, lt, .05, 460, 230, { label: 'ห้อง 404 · บันทึกการสืบสวน', sub: 'ROOM 404 · CASE NOTE', rows: [[.3, 'ผู้เช่าตอนนี้', '0', 'คน'], [.9, 'ห้องว่างมาแล้ว', '3', 'เดือน']], bar: { st: 2.9, left: 'ค่าไฟยังวิ่ง', right: '300 หน่วย ?' } }) },
  { s: 33.15, e: 36.05, cam: [1.0, 1.12, 960, 540], grade: 'cold',
    draw: (c, lt, t) => { meter(c, t); },
    ui: (c, lt) => infoCard(c, lt, .35, 1380, 120, { label: 'ค่าไฟห้องว่าง', count: [0, 300], countDur: 1.6, unit: 'หน่วย/เดือน', sub: 'METER STILL RUNNING', w: 460 }) },
  { s: 36.05, e: 37.85, cam: [1.0, 1.05, 1000, 420], grade: 'night',
    draw: (c, lt, t) => { c.drawImage(layer('corB', corridor, 14), 0, 0); corridorLight(c, t, false);
      chen(c, 820, 440, 1.05, { t, blink: blinkAt(t, .5), smile: 0, look: 1 });
      fillRR(c, 1330, 260, 300, 700, 6, '#4a3226'); fillRR(c, 1350, 280, 260, 680, 4, '#6d4838'); fillRR(c, 1420, 340, 120, 56, 6, '#d8cfb8');
      c.fillStyle = '#7a1d22'; c.font = '700 44px Kanit'; c.textAlign = 'center'; c.fillText('404', 1480, 384); ell(c, 1580, 640, 14, 14, '#c9b27a'); },
    ui: (c, lt) => clockCard(c, lt, .1, '21:30', 'คืนแรก') },
  { s: 37.85, e: 40.75, cam: [1.0, 1.08, 960, 420], grade: 'moon',
    draw: (c, lt, t) => { c.drawImage(layer('doorback', doorBack), 0, 0); note(c, 960, 340, .55, .03, 0, false);
      const k = ease.io(prog(lt, .6, 1.5)); hand(c, lerp(1500, 1090, k), lerp(1100, 560, k), -.35, 1.05, C.jacket, 'point'); } },
  { s: 40.75, e: 43.95, cam: [1.0, 1.08, 960, 540], grade: 'warm',
    draw: (c, lt, t) => { c.drawImage(layer('doorbackB', doorBack, 14), 0, 0); note(c, 960, 520, 1.55, -.025, lt); } },
  { s: 43.95, e: 47.0, cam: [1.0, 1.05, 1300, 500], grade: 'dark',
    draw: (c, lt, t) => { c.drawImage(layer('roomN', roomNight), 0, 0);
      // knock shake on door
      const kn = [1.25, 1.65, 2.05].reduce((a, k) => a + (lt > k && lt < k + .12 ? 1 : 0), 0);
      if (kn) { c.save(); c.globalAlpha = .5; c.translate((Math.random() - .5) * 8, 0); c.drawImage(layer('roomN', null), 1300, 160, 420, 700, 1300, 160, 420, 700); c.restore(); }
      c.save(); c.globalAlpha=.35; ell(c, 600, 560, 260, 200, '#9fb7e8'); c.restore(); chen(c, 600, 540, .6, { t, wide: true, worry: 1, look: 1 }); c.drawImage(layer('blanket', x => { x.beginPath(); x.moveTo(340, 680); x.bezierCurveTo(500, 620, 700, 700, 960, 660); x.lineTo(980, 860); x.lineTo(330, 860); x.closePath(); x.fillStyle = '#5d4f75'; x.fill(); }), 0, 0); },
    ui: (c, lt) => { clockCard(c, lt, .05, '00:00', 'เที่ยงคืน');
      [1.25, 1.65, 2.05].forEach((k, i) => { const p = prog(lt, k, .5); if (p > 0 && p < 1) { c.save(); c.globalAlpha = 1 - p; c.font = '700 48px Kanit'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText('ก๊อก', 1510 + (i - 1) * 110, 330 - p * 40); c.restore(); } }); } },
  { s: 47.0, e: 49.8, cam: [1.0, 1.1, 960, 700], grade: 'red',
    draw: (c, lt, t) => { underDoor(c, t); } },
  { s: 49.8, e: 51.75, cam: [1.05, 1.18, 1250, 620], grade: 'moon',
    draw: (c, lt, t) => { c.drawImage(layer('doorback', null), 0, 0); note(c, 960, 340, .55, .03, 0, false);
      const k = ease.io(prog(lt, 0, 1.9)); hand(c, lerp(1350, 1230, k), lerp(1150, 770, k), -.15, 1.0, C.jacket, 'open'); } },
  { s: 51.75, e: 53.15, cam: [1.0, 1.0, 960, 540], grade: 'dark',
    draw: (c, lt, t) => { fillRR(c, -20, -20, W + 40, H + 40, 0, '#3a3550'); c.globalAlpha = .4; for (let i = 0; i < 9; i++) line(c, -100, i * 140, W + 100, i * 140 + 200, '#4a4466', 40); c.globalAlpha = 1;
      const sh = (Math.floor(lt * 30) % 4 < 2 && (lt % .6) < .35) ? (Math.random() - .5) * 14 : 0;
      phone(c, 960 + sh, 540, .95, -.18, lt, 'notif'); } },
  { s: 53.15, e: 58.55, cam: [1.0, 1.06, 960, 540], grade: 'moon',
    draw: (c, lt, t) => { c.drawImage(layer('doorbackB', null), 0, 0);
      hand(c, 1060, 980, -.05, 1.25, C.jacket, 'hold'); phone(c, 960, 520, 1.12, -.03, lt, 'chat');
      // fingers over phone edge
      ell(c, 1172, 560, 22, 30, C.skin); ell(c, 1172, 660, 22, 30, C.skin); ell(c, 1166, 760, 22, 28, C.skin); } },
  { s: 58.55, e: 59.7, cam: [1.2, 1.3, 1250, 620], grade: 'red',
    draw: (c, lt, t) => { c.drawImage(layer('doorback', null), 0, 0);
      c.save(); c.translate(1250, 620); c.rotate(-ease.io(prog(lt, .2, .7)) * .9); fillRR(c, -14, -50, 28, 100, 8, '#e5d39b'); c.restore(); } },
  { s: 59.7, e: 64.5, cam: [1.0, 1.04, 960, 540], grade: 'none',
    draw: (c, lt, t) => { c.drawImage(layer('title', titleBg), 0, 0); titleCard(c, lt); } },
];
window.DUR = 64.5;
