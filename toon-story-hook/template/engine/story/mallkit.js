// MALL-AT-NIGHT kit: dark mall atrium + shop row with rolling shutters, exit sign, display bed, escalator, back door,
// friend's bedroom, outdoor parking lot, guard cap. Everything drawn with gradients (no flat fills), no real brands.
import { M, glowAt, shadowE, hexA, mix, beam, starsAt } from '../flat.js';
import { carSide } from './street.js';
export const MALL = { amb: '#1a2140', ambA: .34 };          // ambient tint for characters in the dark mall
export const MALLG = { amb: '#163a2c', ambA: .3 };          // under the green exit light
export const LOT = { amb: '#3a2a20', ambA: .22 };           // sodium-lit parking lot
export const ROOM = { amb: '#1e2244', ambA: .3 };
export const AUNT = { jacket: '#34466e', jacketD: '#222f4e', jacketL: '#4c6290', tee: '#e9eef6', teeD: '#c6cfdc', pants: '#262c40', pantsD: '#181c2a', pantsL: '#3a4258',
  hair: '#6e6a68', hairD: '#4a4644', hairL: '#a09a96', boot: '#2a2622', bootD: '#161412', sole: '#0e0c0a', skin: '#e8b896', skinD: '#c48c6c', skinL: '#f4cfb2' };
export const FRIEND = { jacket: '#8a7ac8', jacketD: '#6a5aa4', jacketL: '#a89ae0', tee: '#efe6f6', teeD: '#d0c4dc', pants: '#6a5aa4', pantsD: '#4a3e7a', pantsL: '#8a7ac8', hair: '#2a1c16', hairD: '#140c08', hairL: '#4a3428' };
const dk = (c, k) => mix(c, '#000000', k), lt_ = (c, k) => mix(c, '#ffffff', k);
const SIGNS = ['เสื้อผ้า', 'รองเท้า', 'ของเล่น', 'เครื่องนอน', 'แว่นตา', 'กระเป๋า', 'ร้านกาแฟ', 'หนังสือ'];

// rolling steel shutter (ribbed), optional padlock + "ปิดแล้ว" hang sign
export function shutterAt(x, y, w, h, o = {}) { const sh = o.shake || 0; X.save(); X.translate(x + sh, y);
  X.fillStyle = vgrad(-h - 40, -h, [[0, '#3a3f4c'], [1, '#22252e']]); rr(-w / 2 - 20, -h - 46, w + 40, 50, 8); X.fill();       // roll box
  X.fillStyle = vgrad(-h, 0, [[0, o.c0 || '#8a93a6'], [.5, o.c1 || '#6c7488'], [1, o.c2 || '#4a5164']]); X.fillRect(-w / 2, -h, w, h);
  for (let yy = -h + 10; yy < 0; yy += o.rib || 22) { X.fillStyle = 'rgba(255,255,255,.13)'; X.fillRect(-w / 2, yy, w, 3); X.fillStyle = 'rgba(0,0,0,.22)'; X.fillRect(-w / 2, yy + 4, w, 4); }
  X.fillStyle = hgrad(-w / 2, w / 2, [[0, 'rgba(0,0,0,.35)'], [.3, 'rgba(0,0,0,0)'], [.7, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.35)']]); X.fillRect(-w / 2, -h, w, h);
  X.fillStyle = vgrad(-26, 0, [[0, '#9aa2b2'], [1, '#3e4454']]); X.fillRect(-w / 2, -26, w, 26);                                        // bottom bar
  X.fillStyle = hgrad(-w / 2 - 24, -w / 2, [[0, '#2a2e38'], [1, '#4a5060']]); X.fillRect(-w / 2 - 24, -h, 24, h); X.fillStyle = hgrad(w / 2, w / 2 + 24, [[0, '#4a5060'], [1, '#2a2e38']]); X.fillRect(w / 2, -h, 24, h);
  if (o.lock) { const lx = o.lockX ?? 0; X.strokeStyle = vgrad(-80, -20, [[0, '#e0e4ea'], [1, '#8a909a']]); X.lineWidth = 12; X.beginPath(); X.arc(lx, -44, 26, Math.PI, 0); X.stroke();
    X.fillStyle = vgrad(-50, 30, [[0, '#f2c94a'], [1, '#a87a14']]); rr(lx - 36, -50, 72, 70, 12); X.fill(); circle(lx, -20, 8, '#3a2a0a'); X.fillStyle = '#3a2a0a'; X.fillRect(lx - 3, -20, 6, 18); }
  if (o.sign) { X.save(); X.translate(o.signX ?? 0, -h * .55); X.rotate(Math.sin((o.t || 0) * 2) * .03); X.strokeStyle = '#2a2a2a'; X.lineWidth = 3; X.beginPath(); X.moveTo(-60, -70); X.lineTo(0, -120); X.lineTo(60, -70); X.stroke();
    X.fillStyle = vgrad(-70, 30, [[0, '#fbf3e0'], [1, '#d8cbb0']]); rr(-110, -70, 220, 100, 12); X.fill(); X.fillStyle = '#c42a20'; X.font = '600 46px Kanit'; X.textAlign = 'center'; X.fillText('ปิดแล้ว', 0, 0); X.restore(); }
  X.restore(); }
// one shop bay: fascia sign (unlit), shutter, side pillars
export function shopBay(x, gy, w, h, name, o = {}) {
  X.fillStyle = vgrad(gy - h - 150, gy - h, [[0, o.fas || '#2c3148'], [1, '#1c2032']]); X.fillRect(x - w / 2 - 30, gy - h - 150, w + 60, 150);
  X.fillStyle = 'rgba(255,255,255,.08)'; X.fillRect(x - w / 2 - 30, gy - h - 150, w + 60, 6);
  X.font = `600 ${Math.min(58, w * .16)}px Kanit`; X.textAlign = 'center'; X.fillStyle = hexA(o.ink || '#8a90b0', .55); X.fillText(name, x, gy - h - 52);
  shutterAt(x, gy, w, h, { c0: o.c0 || '#5a6278', c1: o.c1 || '#454c62', c2: o.c2 || '#30364a', sign: o.sign, t: o.t });
  X.fillStyle = hgrad(x + w / 2 + 20, x + w / 2 + 80, [[0, '#3a3f56'], [.5, '#2a2e42'], [1, '#1a1d2c']]); X.fillRect(x + w / 2 + 24, gy - h - 150, 56, h + 150); }
// dark atrium back: upper floors (railing bands + dim shop rows), skylight, ceiling
export function atriumBack(L, o = {}) { const gy = o.gy ?? 1300, sd = o.seed ?? 3;
  L.push({ Z: 600, draw() { X.fillStyle = vgrad(-M, gy, [[0, '#070912'], [.35, '#111528'], [1, '#1a1f38']]); X.fillRect(-M, -M, W + 2 * M, gy + M + 10);
    X.fillStyle = vgrad(-M, 200, [[0, '#2a3460'], [1, 'rgba(30,40,80,0)']]); for (let i = 0; i < 6; i++) { X.beginPath(); X.moveTo(-M + i * 300, -M); X.lineTo(-M + i * 300 + 220, -M); X.lineTo(-M + i * 300 + 180, 140); X.lineTo(-M + i * 300 + 30, 140); X.closePath(); X.fill(); }   // skylight panes
    const r = rng(sd);
    for (const [fy, fh] of [[gy - 900, 150], [gy - 620, 170]]) {            // upper floors
      X.fillStyle = vgrad(fy, fy + fh, [[0, '#1c2138'], [1, '#262c48']]); X.fillRect(-M, fy, W + 2 * M, fh);
      for (let x = -M + 40; x < W + M; x += 230 + r() * 60) { X.fillStyle = vgrad(fy + 20, fy + fh, [[0, '#30364e'], [1, '#22273c']]); X.fillRect(x, fy + 26, 180, fh - 26); for (let y = fy + 34; y < fy + fh; y += 14) { X.fillStyle = 'rgba(255,255,255,.05)'; X.fillRect(x, y, 180, 2); } }
      X.fillStyle = vgrad(fy + fh, fy + fh + 60, [[0, 'rgba(120,150,200,.22)'], [1, 'rgba(120,150,200,.06)']]); X.fillRect(-M, fy + fh, W + 2 * M, 60);   // glass balustrade
      X.fillStyle = '#8a96b8'; X.fillRect(-M, fy + fh, W + 2 * M, 5); X.fillStyle = vgrad(fy + fh + 60, fy + fh + 100, [[0, '#2a3050'], [1, '#14182a']]); X.fillRect(-M, fy + fh + 60, W + 2 * M, 40);
    }
    if (o.exitFar) { glowAt(o.exitFar[0], o.exitFar[1], 220, '#2aff8a', .35); X.fillStyle = vgrad(o.exitFar[1] - 18, o.exitFar[1] + 18, [[0, '#4dffa0'], [1, '#16a05a']]); rr(o.exitFar[0] - 40, o.exitFar[1] - 16, 80, 32, 5); X.fill(); }
  } });
  L.push({ Z: o.shopZ ?? 48, draw() { const r = rng(sd + 5); let x = -M + 120 + r() * 80; let i = sd;
    while (x < W + M) { const w = 300 + r() * 80; shopBay(x + w / 2, gy, w, 330, SIGNS[i++ % SIGNS.length], { sign: o.signAt === i - 1 - sd }); x += w + 90; }
    X.fillStyle = vgrad(gy - 640, gy - 480, [[0, '#1a1e30'], [1, '#2a3048']]); X.fillRect(-M, gy - 640, W + 2 * M, 150);  // soffit
    for (let lx = -M + 100; lx < W + M; lx += 260) { X.fillStyle = vgrad(gy - 500, gy - 470, [[0, '#4a5068'], [1, '#2a2e40']]); rr(lx - 40, gy - 498, 80, 22, 8); X.fill(); }   // ceiling lamps (off)
  } });
  L.push({ Z: o.floorZ ?? 30, draw() { X.fillStyle = vgrad(gy, H + M, [[0, '#2a3050'], [.25, '#1c2138'], [1, '#0e1020']]); X.fillRect(-M, gy, W + 2 * M, H + M - gy);
    for (let i = -8; i < 10; i++) { X.strokeStyle = 'rgba(160,180,230,.07)'; X.lineWidth = 3; X.beginPath(); X.moveTo(540 + i * 60, gy); X.lineTo(540 + i * 260, H + M); X.stroke(); }   // floor tile lines
    for (let k = 0; k < 6; k++) { const y = gy + 40 + k * k * 34; X.strokeStyle = 'rgba(160,180,230,.06)'; X.beginPath(); X.moveTo(-M, y); X.lineTo(W + M, y); X.stroke(); }
    X.fillStyle = vgrad(gy, gy + 260, [[0, 'rgba(120,140,200,.18)'], [1, 'rgba(120,140,200,0)']]); X.fillRect(-M, gy, W + 2 * M, 260);   // glossy reflection of the shop row
  } });
}
// green exit sign: box + running man + door + arrow + "ทางออก"
export function exitSign(x, y, s, lt = 0, glow = 1) { X.save(); X.translate(x, y); X.scale(s, s);
  if (glow) { glowAt(0, 0, 520, '#2aff8a', .32 * glow); glowAt(0, 0, 200, '#9affc8', .3 * glow); }
  X.fillStyle = vgrad(-80, 80, [[0, '#d8dde4'], [1, '#8a909a']]); rr(-250, -88, 500, 176, 16); X.fill();
  X.fillStyle = vgrad(-74, 74, [[0, '#3df08a'], [.5, '#1fc46a'], [1, '#12904c']]); rr(-238, -76, 476, 152, 10); X.fill();
  X.fillStyle = '#f4fff8'; rr(-220, -58, 130, 116, 6); X.fill(); X.fillStyle = '#1fc46a'; rr(-196, -42, 56, 92, 4); X.fill();   // door
  X.save(); X.translate(-140, 4); X.fillStyle = '#f4fff8'; X.strokeStyle = '#f4fff8'; X.lineCap = 'round'; X.lineWidth = 13; circle(14, -36, 12, '#f4fff8');                     // running man
  X.beginPath(); X.moveTo(8, -20); X.lineTo(-4, 12); X.moveTo(-4, 12); X.lineTo(16, 40); X.moveTo(-4, 12); X.lineTo(-30, 30); X.moveTo(4, -12); X.lineTo(28, 2); X.moveTo(4, -12); X.lineTo(-20, -4); X.stroke(); X.restore();
  X.fillStyle = '#f4fff8'; X.font = '600 64px Kanit'; X.textAlign = 'center'; X.fillText('ทางออก', 80, 22);
  X.fillStyle = 'rgba(255,255,255,.18)'; rr(-238, -76, 476, 30, 10); X.fill(); X.restore(); }
// display bed (side view, headboard on the left) + price stand
export function bedDuvet(x, y, s, col = '#8fb3d9', x0 = -120) { X.save(); X.translate(x, y); X.scale(s, s);
  X.fillStyle = vgrad(-300, -150, [[0, lt_(col, .1)], [1, dk(col, .3)]]); X.beginPath(); X.moveTo(x0, -300); X.quadraticCurveTo(x0 + 30, -200, x0 - 10, -120); X.lineTo(470, -120); X.lineTo(460, -262); X.quadraticCurveTo(200, -330, x0, -300); X.closePath(); X.fill();
  X.strokeStyle = 'rgba(255,255,255,.25)'; X.lineWidth = 6; X.beginPath(); X.moveTo(x0 + 20, -292); X.quadraticCurveTo(200, -318, 450, -256); X.stroke(); X.restore(); }
export function displayBed(x, y, s, o = {}) { X.save(); X.translate(x, y); X.scale(s, s); shadowE(40, 0, 520, .4);
  X.fillStyle = hgrad(-420, -360, [[0, '#4a3326'], [1, '#7a5640']]); rr(-430, -470, 70, 470, 14); X.fill();                                         // headboard
  X.fillStyle = vgrad(-470, -380, [[0, '#9a7258'], [1, '#6a4a38']]); rr(-436, -480, 82, 30, 12); X.fill();
  X.fillStyle = vgrad(-120, 0, [[0, '#6a4a38'], [1, '#3a2820']]); rr(-380, -120, 830, 120, 10); X.fill();                                           // frame
  X.fillStyle = vgrad(-250, -110, [[0, '#f4f1ea'], [1, '#c8c2b6']]); rr(-370, -250, 820, 140, 30); X.fill();                                        // mattress
  if (o.duvet !== false) { X.fillStyle = vgrad(-280, -150, [[0, o.duvet || '#8fb3d9'], [1, dk(o.duvet || '#8fb3d9', .3)]]); X.beginPath(); X.moveTo(-120, -262); X.quadraticCurveTo(160, -300, 460, -258); X.lineTo(470, -120); X.lineTo(-130, -120); X.closePath(); X.fill();   // duvet
    X.strokeStyle = 'rgba(255,255,255,.25)'; X.lineWidth = 6; X.beginPath(); X.moveTo(-100, -240); X.quadraticCurveTo(160, -276, 450, -240); X.stroke(); }
  X.fillStyle = rad(-280, -300, 10, 160, [[0, '#ffffff'], [1, '#d4d0c8']]); X.beginPath(); X.ellipse(-270, -280, 110, 46, -.1, 0, 7); X.fill();          // pillow
  if (o.tag !== false) { X.save(); X.translate(o.tagX ?? 380, 0); X.fillStyle = hgrad(-6, 6, [[0, '#c8ccd4'], [1, '#7a808a']]); X.fillRect(-5, -330, 10, 330);
    X.fillStyle = vgrad(-450, -320, [[0, '#ffe066'], [1, '#f2b81f']]); rr(-110, -460, 220, 130, 14); X.fill(); X.strokeStyle = '#3a2a0a'; X.lineWidth = 4; X.stroke();
    X.fillStyle = '#c42a20'; X.font = '600 30px Kanit'; X.textAlign = 'center'; X.fillText('ลดพิเศษ', 0, -418); X.fillStyle = '#1a1208'; X.font = '600 52px Kanit'; X.fillText('฿30,000', 0, -356); X.restore(); }
  X.restore(); }
// escalator (side view, rising to the right): truss, moving steps, handrail
export function escalator(x, y, s, lt, run = 1, o = {}) { X.save(); X.translate(x, y); X.scale(s, s); const ang = -.62, len = 1500, ca = Math.cos(ang), sa = Math.sin(ang);
  X.save(); X.rotate(ang); X.fillStyle = vgrad(-20, 220, [[0, '#a8b0c0'], [.4, '#7a8294'], [1, '#3e4454']]); X.fillRect(-100, 0, len + 200, 200);   // truss side panel
  X.fillStyle = 'rgba(255,255,255,.15)'; X.fillRect(-100, 0, len + 200, 8); X.restore();
  const step = 70, off = ((lt * run * 70) % step);                                                                               // steps (stair profile)
  X.save(); X.rotate(ang); X.beginPath(); X.rect(-60, -200, len + 120, 200); X.restore(); X.save(); X.clip();
  for (let d = -step * 2 + off; d < len + step; d += step) { const px = d * ca, py = d * sa; X.fillStyle = vgrad(py - 50, py, [[0, '#9aa2b4'], [1, '#596072']]); X.beginPath(); X.moveTo(px, py); X.lineTo(px + step * ca, py); X.lineTo(px + step * ca, py - 48); X.lineTo(px, py - 48); X.closePath(); X.fill();
    X.fillStyle = '#e8c23a'; X.fillRect(px, py - 50, step * ca, 6); }
  X.restore();
  X.save(); X.rotate(ang); X.fillStyle = vgrad(-260, -200, [[0, 'rgba(170,200,240,.28)'], [1, 'rgba(170,200,240,.12)']]); X.fillRect(-40, -270, len + 80, 220);   // glass balustrade
  X.fillStyle = hgrad(0, len, [[0, '#15161c'], [1, '#2a2c34']]); rr(-60, -292, len + 120, 26, 13); X.fill();                                                     // handrail
  X.fillStyle = 'rgba(255,255,255,.18)'; for (let d = -100 + (lt * run * 70) % 120; d < len + 100; d += 120) X.fillRect(d, -290, 40, 6);                        // rail moving marks
  X.restore(); X.restore(); }
// steel back-service door with push bar + small exit sign above
export function backDoor(x, y, w, h, open = 0, lt = 0) { X.save(); X.translate(x, y);
  X.fillStyle = vgrad(-h - 30, 0, [[0, '#4a4e5a'], [1, '#2a2d36']]); X.fillRect(-w / 2 - 30, -h - 30, w + 60, h + 30);
  if (open > 0) { X.fillStyle = vgrad(-h, 0, [[0, '#1a2a3a'], [1, '#3a3020']]); X.fillRect(-w / 2, -h, w, h); glowAt(0, -h * .4, h * .8, '#ffb060', .35 * open); }
  X.save(); X.translate(-w / 2, 0); X.scale(1 - open * .75, 1); X.fillStyle = hgrad(0, w, [[0, '#8a93a2'], [.6, '#6a7282'], [1, '#4a505e']]); X.fillRect(0, -h, w, h);
  X.fillStyle = vgrad(-h * .52, -h * .44, [[0, '#d8dde4'], [1, '#8a909a']]); rr(w * .08, -h * .52, w * .84, h * .07, 10); X.fill(); X.restore();
  exitSign(0, -h - 110, .5, lt, .8); X.restore(); }
// flashlight (hand-held torch) + beam
export function torch(x, y, ang, len, a = .8) { beam(x, y, ang, len, .2, '#fff1c8', a); X.save(); X.translate(x, y); X.rotate(ang);
  X.fillStyle = vgrad(-14, 14, [[0, '#4a4e58'], [1, '#14161c']]); rr(-110, -14, 110, 28, 8); X.fill(); X.fillStyle = vgrad(-20, 20, [[0, '#6a6e78'], [1, '#22242c']]); rr(-14, -20, 22, 40, 6); X.fill();
  circle(8, 0, 16, '#fffbe8'); X.restore(); glowAt(x, y, 120, '#fff1c8', .6 * a); }
// guard peaked cap over a head (head centre hx,hy in screen px, R = head radius px, dir 1/-1 for side, 0 = front)
export function guardCap(hx, hy, R, dir = 0, tilt = 0) { X.save(); X.translate(hx, hy); X.rotate(tilt);
  if (dir) X.scale(dir, 1);
  X.fillStyle = vgrad(-R * 1.5, -R * .5, [[0, '#4c6290'], [1, '#222f4e']]); X.beginPath(); X.moveTo(-R * 1.02, -R * .5); X.bezierCurveTo(-R * 1.1, -R * 1.45, R * 1.1, -R * 1.45, R * 1.02, -R * .5); X.closePath(); X.fill();
  X.fillStyle = vgrad(-R * .72, -R * .44, [[0, '#2a3654'], [1, '#141a2c']]); rr(-R * 1.06, -R * .72, R * 2.12, R * .3, R * .1); X.fill();
  X.fillStyle = vgrad(-R * .5, -R * .3, [[0, '#2a2c34'], [1, '#0e0f14']]);
  if (dir) { X.beginPath(); X.ellipse(R * .9, -R * .46, R * .62, R * .14, .08, 0, 7); X.fill(); } else { X.beginPath(); X.ellipse(0, -R * .4, R * 1.0, R * .2, 0, 0, Math.PI); X.fill(); }
  X.fillStyle = vgrad(-R * 1.1, -R * .8, [[0, '#ffe58a'], [1, '#c89a20']]); X.beginPath(); X.moveTo(dir ? R * .5 : 0, -R * 1.12); X.lineTo((dir ? R * .5 : 0) + R * .16, -R * .9); X.lineTo(dir ? R * .5 : 0, -R * .78); X.lineTo((dir ? R * .5 : 0) - R * .16, -R * .9); X.closePath(); X.fill();
  X.restore(); }
// friend's bedroom at night (back wall + window + moon light), bed seen from the side
export function bedroomBack(L) {
  L.push({ Z: 70, draw() { X.fillStyle = vgrad(-M, 1500, [[0, '#1c2040'], [1, '#2c2a50']]); X.fillRect(-M, -M, W + 2 * M, 1500 + M);
    X.fillStyle = vgrad(300, 900, [[0, '#2a3a70'], [1, '#4a5a90']]); rr(560, 300, 420, 560, 10); X.fill(); circle(820, 440, 46, '#f2efe0'); glowAt(820, 440, 260, '#c8d4ff', .4);
    X.fillStyle = vgrad(300, 860, [[0, '#cfd6e8'], [1, '#8a92aa']]); for (const [x, y, w, h] of [[548, 290, 444, 22], [548, 852, 444, 22], [548, 290, 22, 584], [970, 290, 22, 584], [760, 290, 14, 584]]) X.fillRect(x, y, w, h);
    X.fillStyle = vgrad(250, 960, [[0, '#6a5aa4'], [1, '#3a2e6a']]); X.fillRect(480, 250, 90, 720); X.fillRect(970, 250, 90, 720);   // curtains
    X.fillStyle = vgrad(1500, H + M, [[0, '#3a3050'], [1, '#1a1628']]); X.fillRect(-M, 1500, W + 2 * M, H + M - 1500);
    X.save(); X.globalCompositeOperation = 'screen'; X.fillStyle = 'rgba(120,140,220,.12)'; X.beginPath(); X.moveTo(570, 860); X.lineTo(980, 860); X.lineTo(700, 1600); X.lineTo(160, 1600); X.closePath(); X.fill(); X.restore(); } });
}
// parking lot at night: mall wall behind, sodium lamps, bay lines, parked cars, one empty bay at x=bayX
export function lotBack(L, o = {}) { const gy = o.gy ?? 1180, bayX = o.bayX ?? 540;
  L.push({ Z: 500, draw() { X.fillStyle = vgrad(-M, gy, [[0, '#0a0c1a'], [.6, '#1a1c34'], [1, '#2a2440']]); X.fillRect(-M, -M, W + 2 * M, gy + M);
    starsAt(40, 7, gy - 600);
    X.fillStyle = vgrad(gy - 520, gy, [[0, '#2a2c40'], [1, '#1a1a2a']]); X.fillRect(-M, gy - 520, W + 2 * M, 520);                                     // mall back wall
    for (let x = -M + 60; x < W + M; x += 220) { X.fillStyle = vgrad(gy - 480, gy - 380, [[0, '#3a3e58'], [1, '#2a2d42']]); X.fillRect(x, gy - 470, 150, 70); }
    X.fillStyle = 'rgba(255,255,255,.06)'; X.fillRect(-M, gy - 520, W + 2 * M, 6); } });
  L.push({ Z: 60, draw() { for (const lx of [-120, 520, 1180]) { X.fillStyle = hgrad(lx - 8, lx + 8, [[0, '#9a9ea8'], [1, '#4a4e58']]); X.fillRect(lx - 8, gy - 760, 16, 760); X.fillStyle = vgrad(gy - 780, gy - 750, [[0, '#6a6e78'], [1, '#2a2c34']]); rr(lx - 70, gy - 780, 140, 30, 10); X.fill(); glowAt(lx, gy - 740, 520, '#ffb060', .4); glowAt(lx, gy - 745, 80, '#fff0c8', .8); } } });
  L.push({ Z: 34, draw() { X.fillStyle = vgrad(gy, H + M, [[0, '#3a3438'], [.4, '#2a2628'], [1, '#141214']]); X.fillRect(-M, gy, W + 2 * M, H + M - gy);
    for (const lx of [-120, 520, 1180]) glowAt(lx, gy + 180, 420, '#ff9a40', .22);
    for (let i = -4; i <= 4; i++) { const xb = bayX + i * 330; X.fillStyle = 'rgba(240,236,220,.65)'; X.beginPath(); X.moveTo(xb - 165 - 6, gy + 40); X.lineTo(xb - 165 + 6, gy + 40); X.lineTo(xb - 165 + 6 - i * 30, H + M); X.lineTo(xb - 165 - 6 - i * 30, H + M); X.closePath(); X.fill(); }
    if (o.cars !== false) for (const [cx, col] of [[bayX - 660, '#8a2a2a'], [bayX + 660, '#2a5a8a']]) carSide(cx, gy + 150, .9, col, { dir: 1 }); } });
}
export function coneAt(x, y, s) { X.save(); X.translate(x, y); X.scale(s, s); shadowE(0, 0, 90, .35);
  X.fillStyle = hgrad(-60, 60, [[0, '#ff9a40'], [.5, '#ff6a14'], [1, '#b8420a']]); X.beginPath(); X.moveTo(-60, -10); X.lineTo(-14, -200); X.lineTo(14, -200); X.lineTo(60, -10); X.closePath(); X.fill();
  X.fillStyle = hgrad(-50, 50, [[0, '#ffffff'], [1, '#c8c8c8']]); X.beginPath(); X.moveTo(-44, -76); X.lineTo(-32, -126); X.lineTo(32, -126); X.lineTo(44, -76); X.closePath(); X.fill();
  X.fillStyle = vgrad(-20, 0, [[0, '#ff7a24'], [1, '#a03a08']]); rr(-80, -20, 160, 20, 6); X.fill(); X.restore(); }
