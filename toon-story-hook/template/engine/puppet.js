// CHARACTER: 2D hiker in a flat style — uniform tube limbs with round joints, two-tone cylinder shading,
// small simple face (white eyes + dark pupils, NO nose), olive bucket hat + headlamp, teal jacket, orange pack, red/white scarf.
// Units: ~615 tall, origin = ground point under the pelvis, y down (canvas). Angles in degrees.
// side view pose: { lean, nod, nSh, nEl, fSh, fEl, nHip, nKn, nAn, fHip, fKn, fAn, hipY?, breathe }  (n = near limb, f = far limb;
//   Sh/Hip + = swing forward, El + = forearm folds forward/up, Kn + = shin folds back, An + = toe down)
// front view pose: { lSh, rSh (+ = out), lEl, rEl (+ = forearm in toward belly), lLeg, rLeg (+ = out), lKn, rKn, tilt, yaw, nod, breathe }
import { mix, hexA, shadowE } from './flat.js';
// look variant (flash-flood ep): navy knit beanie + pompom, long dark hair, orange jacket, olive-green pack, dot eyes + blush, thinner limbs
// FB058 night-market story: peach linen overshirt, cream tee, light denim, white sneakers, canvas tote
// MALL-NIGHT story: mustard knit cardigan, cream tee, mid-blue jeans, white sneakers
export const HC = { skin: '#f1c6a6', skinD: '#d49c7c', skinL: '#fbdcc4', jacket: '#e3ad3e', jacketD: '#b07f22', jacketL: '#f4cb6c', tee: '#f6f1e6', teeD: '#d8ccb6', pants: '#4f6fa0', pantsD: '#34507c', pantsL: '#7090c0', boot: '#f6f4ee', bootD: '#cfcac0', sole: '#a8a296',
  hat: '#33476b', hatD: '#24344f', hatL: '#4a6290', band: '#2a3b5a', pom: '#3d5580', pack: '#d9c7a4', packD: '#a8946c', packL: '#efe2c4', roll: '#c9b48a', rollD: '#a8946c', hair: '#33221c', hairD: '#1d1310', hairL: '#5a3d30', scarf: '#c8382e', scarfW: '#efe6d6', lamp: '#2b2d31', eye: '#16100e', bottle: '#4f88b9', ear: '#e8b33a' };
const D = { thigh: 150, shin: 146, ankH: 12, footL: 50, upArm: 112, foreArm: 106, torso: 196, legW: 20, armW: 15, R: 50, neck: 24 };
const r2 = Math.PI / 180, S = (a) => Math.sin(a * r2), Co = (a) => Math.cos(a * r2);
const poly = (pts) => { X.beginPath(); X.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) X.lineTo(pts[i][0], pts[i][1]); };
// tube with a darker shadow rim (light = -1 from left, 1 from right)
function tube(pts, w, col, colD, light) {
  // each bone = tapered quad shaded across its width (light edge -> dark edge) + a round joint between bones
  const cL = mix(col, '#ffffff', .18);
  for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    const w0 = w * (i ? .86 : 1) / 2, w1 = w * (i ? .72 : .86) / 2;
    const g = X.createLinearGradient(a[0] + nx * w0, a[1] + ny * w0, a[0] - nx * w0, a[1] - ny * w0); const lt = light * nx >= 0;
    g.addColorStop(0, lt ? cL : colD); g.addColorStop(.45, col); g.addColorStop(1, lt ? colD : mix(col, colD, .4));
    X.fillStyle = g; X.beginPath(); X.moveTo(a[0] + nx * w0, a[1] + ny * w0); X.lineTo(b[0] + nx * w1, b[1] + ny * w1); X.lineTo(b[0] - nx * w1, b[1] - ny * w1); X.lineTo(a[0] - nx * w0, a[1] - ny * w0); X.closePath(); X.fill();
    if (i === 0) { X.fillStyle = col; X.beginPath(); X.arc(a[0], a[1], w0, 0, 7); X.fill(); } }
  for (let i = 1; i < pts.length - 1; i++) { const r = w * .86 / 2 * 1.04; X.fillStyle = rad(pts[i][0] - r * .3, pts[i][1] - r * .3, 0, r * 1.2, [[0, cL], [.6, col], [1, colD]]); X.beginPath(); X.arc(pts[i][0], pts[i][1], r, 0, 7); X.fill(); }
}
function mitt(x, y, ang, s, col, colD, kind = 'open') { // slender hand pointing along ang (deg, 0 = down)
  s *= .72; X.save(); X.translate(x, y); X.rotate(-ang * r2);
  X.fillStyle = rad(-s * .2, s * .3, 0, s * 1.2, [[0, col], [1, colD]]); X.beginPath(); X.ellipse(0, s * .6, s * .5, s * (kind === 'fist' ? .6 : .9), 0, 0, 7); X.fill();
  X.fillStyle = colD; X.beginPath(); X.ellipse(s * .42, s * .4, s * .16, s * .36, -.5, 0, 7); X.fill();
  X.restore();
}
// legs/feet geometry for side view
function legGeo(P, h, k, an) {
  const kn = [P[0] + D.thigh * S(h), P[1] + D.thigh * Co(h)], s = h - k, ak = [kn[0] + D.shin * S(s), kn[1] + D.shin * Co(s)];
  const fa = (-an - s) * -1; // foot angle: 0 = flat forward, + = toe down
  const ang = (an - s) * r2, f = [Math.cos(ang), Math.sin(ang)], n = [-f[1], f[0]];
  const heel = [ak[0] - f[0] * 16 + n[0] * D.ankH, ak[1] - f[1] * 16 + n[1] * D.ankH], toe = [ak[0] + f[0] * (D.footL - 16) + n[0] * D.ankH, ak[1] + f[1] * (D.footL - 16) + n[1] * D.ankH];
  return { kn, ak, ang, heel, toe, low: Math.max(heel[1], toe[1]) };
}
export function hipHeight(p) { const a = legGeo([0, 0], p.nHip || 0, p.nKn || 0, p.nAn || 0), b = legGeo([0, 0], p.fHip || 0, p.fKn || 0, p.fAn || 0); return Math.max(a.low, b.low); }
function boot(g, col, colD, sole) {
  X.save(); X.translate(g.ak[0], g.ak[1]); X.rotate(g.ang);
  X.fillStyle = vgrad(-8, D.ankH, [[0, col], [1, colD]]); X.beginPath(); X.moveTo(-13, -8); X.lineTo(8, -8); X.quadraticCurveTo(D.footL - 4, -2, D.footL - 8, D.ankH); X.lineTo(-14, D.ankH); X.closePath(); X.fill();
  X.fillStyle = sole; X.fillRect(-14, D.ankH - 4, D.footL - 4, 5); X.fillStyle = hexA('#ffffff', .35); X.fillRect(-8, -5, 14, 3);
  X.restore();
}
const darkK = (c, k) => mix(c, '#141824', k);
// 2-bone IK in side view: returns [upper angle, bend] (deg). arm: elbow folds forward; leg: knee folds back
function ik2(o, t, L1, L2, leg) {
  const dx = t[0] - o[0], dy = t[1] - o[1], d = clamp(Math.hypot(dx, dy), Math.abs(L1 - L2) + 1, L1 + L2 - .5), th = Math.atan2(dx, dy) / r2;
  const al = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)) / r2, be = Math.acos(clamp((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1)) / r2;
  return leg ? [th + al, 180 - be] : [th - al, 180 - be];
}
export function bodyColors(o = {}) { const c = Object.assign({}, HC, o.colors || {}); if (o.sil) for (const k in c) c[k] = o.sil; return c; }

// ---------------- side view (facing +x; o.dir = -1 mirrors) ----------------
export function drawSide(x, y, s, p, o = {}) {
  const c = bodyColors(o), L = o.dir === -1 ? -(o.light ?? -1) : (o.light ?? -1), lean = p.lean || 0, br = (p.breathe || 0);
  const hipH = p.hipY != null ? p.hipY : hipHeight(p);
  X.save(); X.translate(x, y); X.scale(s * (o.dir || 1), s);
  if (o.shadow !== false && !o.sil) shadowE(0, 0, 150, .32);
  const P = [0, -hipH], u = [S(lean), -Co(lean)], T = D.torso * (1 + br * .006);
  const sh = [P[0] + u[0] * T * .94 - Co(lean) * 6, P[1] + u[1] * T * .94 - S(lean) * 6];
  p = Object.assign({}, p);
  if (p.nFT) [p.nHip, p.nKn] = ik2(P, p.nFT, D.thigh, D.shin, true); if (p.fFT) [p.fHip, p.fKn] = ik2(P, p.fFT, D.thigh, D.shin, true);
  if (p.nHT) { const [a, e] = ik2(sh, p.nHT, D.upArm, D.foreArm, false); p.nSh = a - lean * .5; p.nEl = e; }
  if (p.fHT) { const [a, e] = ik2(sh, p.fHT, D.upArm, D.foreArm, false); p.fSh = a - lean * .5; p.fEl = e; }
  if (p.nFT && p.nAn == null) p.nAn = (p.nHip - p.nKn); if (p.fFT && p.fAn == null) p.fAn = (p.fHip - p.fKn);
  const arm = (a, e) => { const el = [sh[0] + D.upArm * S(a), sh[1] + D.upArm * Co(a)], hd = [el[0] + D.foreArm * S(a + e), el[1] + D.foreArm * Co(a + e)]; return { el, hd, fa: a + e }; };
  const fA = arm((p.fSh || 0) + lean * .5, p.fEl || 0), nA = arm((p.nSh || 0) + lean * .5, p.nEl || 0);
  const fL = legGeo(P, p.fHip || 0, p.fKn || 0, p.fAn || 0), nL = legGeo(P, p.nHip || 0, p.nKn || 0, p.nAn || 0);
  const k = o.sil ? 0 : .32;
  // far arm
  tube([[sh[0] - 4, sh[1] + 6], fA.el, fA.hd], D.armW, darkK(c.jacket, k), darkK(c.jacketD, k), L);
  if (p.fHold !== 'hide') mitt(fA.hd[0], fA.hd[1], fA.fa, 17, darkK(c.skin, k), darkK(c.skinD, k), p.fHand);
  // pack (behind the back)
  X.save(); X.translate(P[0], P[1]); X.rotate(lean * r2);
  X.restore();
  // legs
  for (const [g, kk] of [[fL, k], [nL, 0]]) {
    tube([P, g.kn, g.ak], D.legW, darkK(c.pants, kk), darkK(c.pantsD, kk), L);
    boot(g, darkK(c.boot, kk), darkK(c.bootD, kk), darkK(c.sole, kk));
  }
  // torso (jacket)
  X.save(); X.translate(P[0], P[1]); X.rotate(lean * r2);
  const teePath = () => { X.beginPath(); X.moveTo(-24, 26); X.lineTo(-26, -T + 18); X.quadraticCurveTo(-24, -T - 6, -6, -T - 6); X.quadraticCurveTo(20, -T, 24, -T + 26); X.quadraticCurveTo(32, -T * .62, 26, -T * .3); X.lineTo(26, 26); X.closePath(); };
  const cardPath = () => { X.beginPath(); X.moveTo(-30, 70); X.lineTo(-30, -T + 16); X.quadraticCurveTo(-28, -T - 8, -6, -T - 8); X.quadraticCurveTo(12, -T - 4, 16, -T + 24); X.quadraticCurveTo(22, -T * .5, 14, 66); X.quadraticCurveTo(-8, 76, -30, 70); X.closePath(); };
  teePath(); X.fillStyle = hgrad(-26, 32, [[0, c.teeD], [.6, c.tee], [1, mix(c.tee, '#ffffff', .15)]]); X.fill();
  cardPath(); X.fillStyle = hgrad(-32, 22, L < 0 ? [[0, c.jacketL], [.45, c.jacket], [1, c.jacketD]] : [[0, c.jacketD], [.55, c.jacket], [1, c.jacketL]]); X.fill();
  if (!o.sil) {
    X.save(); cardPath(); X.clip(); X.fillStyle = hexA('#000000', .1); X.fillRect(-34, 52, 60, 20);       // ribbed hem
    X.strokeStyle = hexA('#000000', .06); X.lineWidth = 2; for (let yy = -T + 30; yy < 50; yy += 18) { X.beginPath(); X.moveTo(-30, yy); X.lineTo(14, yy + 3); X.stroke(); }   // knit rows
    X.fillStyle = hexA('#000000', .1); X.beginPath(); X.roundRect(-14, -10, 26, 28, 5); X.fill(); X.restore();   // pocket
    X.fillStyle = vgrad(-T - 10, -T + 30, [[0, c.jacketL], [1, c.jacket]]); X.beginPath(); X.moveTo(-20, -T - 8); X.quadraticCurveTo(4, -T - 14, 18, -T + 6); X.lineTo(10, -T + 30); X.quadraticCurveTo(0, -T + 2, -20, -T - 2); X.closePath(); X.fill();   // shawl collar
    // pack strap over the shoulder
    if (o.pack === true) { X.strokeStyle = c.packD; X.lineWidth = 6; X.lineCap = 'round'; X.beginPath(); X.moveTo(-18, -T - 2); X.lineTo(20, -20); X.stroke(); X.fillStyle = hgrad(0, 44, [[0, c.packL], [1, c.packD]]); X.beginPath(); X.roundRect(4, -40, 40, 50, 8); X.fill(); X.fillStyle = c.packD; X.fillRect(4, -40, 40, 12); }
    // scarf: collar + knot + tails
    if (o.scarf === true) {
      X.fillStyle = c.scarf; X.beginPath(); X.roundRect(-30, -T - 16, 62, 30, 13); X.fill();
      X.fillStyle = c.scarfW; for (let i = 0; i < 4; i++) X.fillRect(-24 + i * 15, -T - 14, 6, 26);
      X.fillStyle = c.scarf; X.beginPath(); X.moveTo(22, -T + 4); X.lineTo(40, -T + 58 + Math.sin((o.t || 0) * 3) * 3); X.lineTo(26, -T + 60); X.lineTo(14, -T + 8); X.fill();
      X.fillStyle = c.scarfW; X.fillRect(26, -T + 30, 10, 5);
    }
    if (o.bottle === true) { X.fillStyle = c.bottle; X.beginPath(); X.roundRect(-58, -48, 24, 54, 8); X.fill(); X.fillStyle = hexA('#ffffff', .25); X.fillRect(-54, -42, 5, 40); }
  }
  X.restore();
  // near arm (+ held item drawn by caller via o.hold(handPos, angle))
  tube([[sh[0] - 2, sh[1] + 6], nA.el, nA.hd], D.armW, c.jacket, c.jacketD, L);
  if (!o.sil) { X.save(); X.translate(nA.hd[0], nA.hd[1]); X.rotate(-nA.fa * r2); X.fillStyle = c.jacketD; X.fillRect(-9, -16, 18, 8); X.restore(); }
  if (o.holdN) o.holdN(nA.hd, nA.fa, false);
  if (p.nHold !== 'hide') mitt(nA.hd[0], nA.hd[1], nA.fa, 17, c.skin, c.skinD, p.nHand);
  if (o.holdN) o.holdN(nA.hd, nA.fa, true);
  // head
  const nb = [sh[0] + u[0] * (10 + D.neck) + Co(lean) * 2, sh[1] + u[1] * (10 + D.neck) + S(lean) * 2], hl = lean + (p.nod || 0);
  const hc = [nb[0] + S(hl) * D.R * .92 + Co(hl) * 6, nb[1] - Co(hl) * D.R * .92 + S(hl) * 6];
  X.fillStyle = o.sil ? c.skin : hgrad(nb[0] - 9, nb[0] + 9, [[0, c.skinD], [1, c.skin]]); X.beginPath(); X.roundRect(nb[0] - 8 - u[0] * 8, nb[1] - 18, 16, D.neck + 22, 6); X.fill();
  headSide(hc[0], hc[1], D.R, hl, o, c);
  X.restore();
  return { hc, hl, sh, hand: nA.hd, fhand: fA.hd, P };
}
// eye: solid black dot + highlight + one lash flick at the outer top corner (dir = +1 lash to the right)
function dotEye(x, y, R, c, ex, dir = 1, look = 0) {
  if (ex === 'closed' || ex === 'sleep') { X.strokeStyle = c.eye; X.lineWidth = R * .07; X.lineCap = 'round'; X.beginPath(); X.arc(x, y - R * .02, R * .12, Math.PI * .15, Math.PI * .85); X.stroke(); return; }
  const wide = ex === 'wide' || ex === 'startle', r = R * (wide ? .16 : .135), sy = ex === 'focus' || ex === 'tired' ? .75 : 1;
  if (wide) circle(x, y, r * 1.45, '#fbf6ee');
  X.fillStyle = c.eye; X.beginPath(); X.ellipse(x + look * R * .03, y, r, r * 1.1 * sy, 0, 0, 7); X.fill();
  circle(x + look * R * .03 - r * .35, y - r * .4 * sy, r * .32, '#ffffff');
  X.strokeStyle = c.eye; X.lineWidth = R * .05; X.lineCap = 'round'; X.beginPath(); X.moveTo(x + dir * r * .7, y - r * .7 * sy); X.lineTo(x + dir * r * 1.55, y - r * 1.35 * sy); X.stroke();
  if (ex === 'tired' || ex === 'focus') { X.fillStyle = c.skin; X.fillRect(x - r * 1.3, y - r * 1.7, r * 2.6, r * .9); X.strokeStyle = c.eye; X.lineWidth = R * .04; X.beginPath(); X.moveTo(x - r * 1.1, y - r * .8); X.lineTo(x + r * 1.1, y - r * .8); X.stroke(); }
}
function mouthAt(x, y, R, ex) {
  X.strokeStyle = '#8a3a30'; X.lineWidth = R * .05; X.lineCap = 'round'; X.lineJoin = 'round'; X.beginPath();
  if (ex === 'startle' || ex === 'o' || ex === 'wide') { X.fillStyle = '#5a2a22'; X.beginPath(); X.ellipse(x, y, R * .06, R * .085, 0, 0, 7); X.fill(); return; }
  if (ex === 'blow') { X.fillStyle = '#5a2a22'; X.beginPath(); X.ellipse(x, y, R * .045, R * .05, 0, 0, 7); X.fill(); return; }
  if (ex === 'smile') { X.arc(x, y - R * .08, R * .11, Math.PI * .2, Math.PI * .8); X.stroke(); return; }
  if (ex === 'worry' || ex === 'sad' || ex === 'tired') { X.moveTo(x - R * .12, y); for (let i = 1; i <= 4; i++) X.lineTo(x - R * .12 + i * R * .06, y + (i % 2 ? -R * .04 : R * .02)); X.stroke(); return; }
  X.moveTo(x - R * .06, y); X.quadraticCurveTo(x, y + R * .04, x + R * .06, y); X.stroke();
}
function zombHeadSide(R, c, o) { // zombie: short messy hair, hollow pale eye, dark jagged mouth, no blush
  X.fillStyle = c.skin; X.beginPath(); X.ellipse(R * .05, 0, R * .95, R, 0, 0, 7); X.fill();
  if (o.sil) return;
  X.fillStyle = c.skinD; X.beginPath(); X.ellipse(R * .4, R * .1, R * .3, R * .22, 0, 0, 7); X.globalAlpha = .5; X.fill(); X.globalAlpha = 1;
  X.fillStyle = c.hair; X.beginPath(); X.moveTo(-R * .98, R * .2); X.bezierCurveTo(-R * 1.1, -R * 1.2, R * .8, -R * 1.3, R * .95, -R * .35); for (let i = 0; i < 7; i++) X.lineTo(R * (.8 - i * .26), -R * (i % 2 ? .62 : .38)); X.lineTo(-R * .7, R * .1); X.closePath(); X.fill();
  circle(R * .5, R * .02, R * .17, c.eye); circle(R * .55, R * .04, R * .05, '#3a3a30');
  X.fillStyle = '#2a1a18'; X.beginPath(); X.moveTo(R * .5, R * .5); X.lineTo(R * .9, R * .44); X.lineTo(R * .86, R * .62); X.lineTo(R * .56, R * .66); X.closePath(); X.fill();
  X.strokeStyle = hexA('#3a4a30', .5); X.lineWidth = R * .04; X.beginPath(); X.moveTo(-R * .2, R * .4); X.lineTo(R * .05, R * .55); X.moveTo(-R * .1, R * .3); X.lineTo(R * .15, R * .32); X.stroke();
}
function zombHeadFront(R, c, o, yw) {
  X.fillStyle = c.skin; X.beginPath(); X.ellipse(yw * R * .06, R * .06, R * .9, R * .96, 0, 0, 7); X.fill();
  if (o.sil) return;
  X.fillStyle = c.hair; X.beginPath(); X.moveTo(-R * .95, R * .0); X.bezierCurveTo(-R * 1.05, -R * 1.25, R * 1.05, -R * 1.25, R * .95, R * .0); for (let i = 0; i < 9; i++) X.lineTo(R * (.85 - i * .21), -R * (i % 2 ? .55 : .3)); X.closePath(); X.fill();
  const cx = yw * R * .38; for (const sd of [-1, 1]) { circle(cx + sd * R * .36, R * .1, R * .17, c.eye); circle(cx + sd * R * .36 + yw * R * .05, R * .13, R * .05, '#3a3a30'); X.fillStyle = hexA('#3a4a30', .35); X.beginPath(); X.ellipse(cx + sd * R * .36, R * .3, R * .18, R * .07, 0, 0, 7); X.fill(); }
  X.fillStyle = '#2a1a18'; X.beginPath(); X.moveTo(cx - R * .2, R * .5); X.lineTo(cx + R * .22, R * .48); X.lineTo(cx + R * .16, R * .7); X.lineTo(cx - R * .14, R * .68); X.closePath(); X.fill();
  X.fillStyle = '#e9e4c8'; for (let i = 0; i < 3; i++) X.fillRect(cx - R * .14 + i * R * .11, R * .5, R * .06, R * .06);
}
export function headSide(x, y, R, rot, o = {}, c = bodyColors(o)) {
  X.save(); X.translate(x, y); X.rotate(rot * r2);
  if (o.zomb) { zombHeadSide(R, c, o); X.restore(); return; }
  const ex = o.expr || 'neutral', sw = Math.sin((o.t || 0) * 2.3) * R * .04;
  // layer 1: back hair mass, layered ends below the shoulder
  X.fillStyle = vgrad(-R, R * 2, [[0, c.hair], [1, c.hairD]]); X.beginPath(); X.moveTo(R * .1, -R * 1.02); X.bezierCurveTo(-R * 1.25, -R * 1.05, -R * 1.25, R * .3, -R * 1.05 + sw, R * 1.7);
  X.lineTo(-R * .8 + sw, R * 1.95); X.lineTo(-R * .62 + sw, R * 1.62); X.lineTo(-R * .4 + sw, R * 1.9); X.lineTo(-R * .2 + sw, R * 1.5); X.quadraticCurveTo(0, R * .9, R * .2, R * .3); X.closePath(); X.fill();
  X.fillStyle = vgrad(-R, R, [[0, c.skinL || c.skin], [.5, c.skin], [1, c.skinD]]); X.beginPath(); X.ellipse(R * .05, 0, R * .92, R, 0, 0, 7); X.fill();
  if (!o.sil) {
    X.fillStyle = hexA(c.skinD, .45); X.beginPath(); X.ellipse(-R * .25, R * .35, R * .5, R * .45, 0, 0, 7); X.fill();   // jaw shade
    // layer 2: crown cap with gradient
    X.fillStyle = vgrad(-R * 1.1, R * .4, [[0, c.hairL], [.45, c.hair], [1, c.hairD]]); X.beginPath(); X.moveTo(-R * .98, R * .35); X.bezierCurveTo(-R * 1.08, -R * 1.25, R * .95, -R * 1.35, R * 1.02, -R * .25);
    X.quadraticCurveTo(R * .7, -R * .62, R * .45, -R * .4); X.quadraticCurveTo(R * .25, -R * .72, -R * .05, -R * .5); X.lineTo(-R * .3, R * 1.0); X.quadraticCurveTo(-R * .7, R * .95, -R * .98, R * .35); X.fill();
    // layer 3: side-swept fringe over the brow + a face-framing lock in front of the ear
    X.fillStyle = vgrad(-R, -R * .2, [[0, c.hairL], [1, c.hair]]); X.beginPath(); X.moveTo(-R * .1, -R * .95); X.quadraticCurveTo(R * .75, -R * .95, R * .98, -R * .3); X.lineTo(R * .78, -R * .42); X.lineTo(R * .7, -R * .2); X.quadraticCurveTo(R * .45, -R * .65, -R * .05, -R * .6); X.closePath(); X.fill();
    X.fillStyle = vgrad(-R * .3, R * 1.3, [[0, c.hair], [1, c.hairD]]); X.beginPath(); X.moveTo(-R * .12, -R * .55); X.quadraticCurveTo(R * .08, R * .3, -R * .02 + sw, R * 1.25); X.lineTo(-R * .2 + sw, R * 1.05); X.quadraticCurveTo(-R * .3, R * .2, -R * .3, -R * .5); X.closePath(); X.fill();
    X.strokeStyle = hexA(c.hairL, .8); X.lineWidth = R * .04; X.lineCap = 'round'; X.beginPath(); X.moveTo(-R * .6, -R * .7); X.quadraticCurveTo(-R * .1, -R * .98, R * .45, -R * .78); X.moveTo(-R * .75, -R * .2); X.quadraticCurveTo(-R * .85, R * .6, -R * .8 + sw, R * 1.4); X.stroke();
    X.fillStyle = hexA('#e86f62', .38); X.beginPath(); X.ellipse(R * .5, R * .36, R * .2, R * .13, 0, 0, 7); X.fill();
    dotEye(R * .55, R * .02, R, c, ex, 1, 0); mouthAt(R * .76, R * .52, R, ex);
    X.strokeStyle = hexA(c.hair, .85); X.lineWidth = R * .035; X.lineCap = 'round'; X.beginPath(); if (ex === 'worry' || ex === 'sad' || ex === 'wide' || ex === 'startle') { X.moveTo(R * .45, -R * .28); X.quadraticCurveTo(R * .53, -R * .36, R * .65, -R * .36); } else { X.moveTo(R * .46, -R * .32); X.quadraticCurveTo(R * .56, -R * .38, R * .66, -R * .33); } X.stroke();
    if (o.sweat) { const d = (o.t || 0) % 1.6 / 1.6; X.fillStyle = hexA('#cfe8ff', .9); X.beginPath(); X.ellipse(R * .25, -R * .1 + d * R * .5, R * .06, R * .09, 0, 0, 7); X.fill(); }
  }
  if (o.hat === true) hatSide(R, c, o);
  X.restore();
}
function hatSide(R, c, o) { // knit beanie: dome + ribbed cuff + pompom, headlamp on the cuff
  X.fillStyle = hgrad(-R, R, [[0, c.hatL], [.55, c.hat], [1, c.hatD]]); X.beginPath(); X.moveTo(-R * 1.0, -R * .52); X.bezierCurveTo(-R * 1.08, -R * 1.5, R * 1.05, -R * 1.55, R * 1.0, -R * .55); X.closePath(); X.fill();
  X.strokeStyle = hexA('#000000', .14); X.lineWidth = R * .04; for (let i = -2; i <= 2; i++) { X.beginPath(); X.moveTo(i * R * .32, -R * .7); X.quadraticCurveTo(i * R * .22, -R * 1.1, i * R * .1, -R * 1.3); X.stroke(); }
  X.fillStyle = c.band; X.beginPath(); X.roundRect(-R * 1.06, -R * .78, R * 2.12, R * .34, R * .14); X.fill();
  X.strokeStyle = hexA('#000000', .2); X.lineWidth = R * .035; for (let x = -R * .95; x < R * 1.0; x += R * .13) { X.beginPath(); X.moveTo(x, -R * .74); X.lineTo(x, -R * .48); X.stroke(); }
  circle(-R * .1, -R * 1.42, R * .26, c.pom); circle(-R * .16, -R * 1.48, R * .14, hexA('#ffffff', .12));
  if (o.lamp !== false && !o.sil) { X.fillStyle = c.lamp; X.beginPath(); X.roundRect(R * .72, -R * .82, R * .28, R * .24, R * .06); X.fill(); X.fillStyle = o.lampOn ? '#fff6dc' : '#9aa0a8'; X.beginPath(); X.ellipse(R * .99, -R * .7, R * .045, R * .09, 0, 0, 7); X.fill(); }
}
function beanieFront(R, c, o, yw = 0) {
  X.fillStyle = hgrad(-R, R, [[0, c.hatL], [.5, c.hat], [1, c.hatD]]); X.beginPath(); X.moveTo(-R * 1.02, -R * .5); X.bezierCurveTo(-R * 1.1, -R * 1.62, R * 1.1, -R * 1.62, R * 1.02, -R * .5); X.closePath(); X.fill();
  X.strokeStyle = hexA('#000000', .14); X.lineWidth = R * .04; for (let i = -3; i <= 3; i++) { X.beginPath(); X.moveTo(i * R * .28, -R * .7); X.quadraticCurveTo(i * R * .2, -R * 1.15, i * R * .08, -R * 1.36); X.stroke(); }
  X.fillStyle = c.band; X.beginPath(); X.roundRect(-R * 1.08, -R * .8, R * 2.16, R * .36, R * .15); X.fill();
  X.strokeStyle = hexA('#000000', .2); X.lineWidth = R * .035; for (let x = -R * .98; x < R * 1.02; x += R * .13) { X.beginPath(); X.moveTo(x, -R * .76); X.lineTo(x, -R * .48); X.stroke(); }
  circle(0, -R * 1.5, R * .27, c.pom); circle(-R * .07, -R * 1.56, R * .14, hexA('#ffffff', .12));
  if (o.lamp !== false && !o.sil && !o.back) { const lx2 = yw * R * .72; X.fillStyle = c.lamp; X.beginPath(); X.roundRect(lx2 - R * .17, -R * .84, R * .34, R * .26, R * .06); X.fill(); circle(lx2, -R * .71, R * .085, o.lampOn ? '#fff6dc' : '#9aa0a8'); }
}
// world (layer) position of the headlamp lens for a drawSide(x, y, s, …, {dir}) call; returns [x, y, headAngleRad]
export function lampSide(info, x, y, s, dir = 1) { const R = D.R, th = info.hl * r2, px = R * .98, py = -R * .76; const lx2 = info.hc[0] + px * Math.cos(th) - py * Math.sin(th), ly2 = info.hc[1] + px * Math.sin(th) + py * Math.cos(th); return [x + lx2 * s * dir, y + ly2 * s, th]; }
export function headPosSide(info, x, y, s, dir = 1) { return [x + info.hc[0] * s * dir, y + info.hc[1] * s]; }
export const DIM = D;

// ---------------- front view ----------------
export function drawFront(x, y, s, p, o = {}) {
  const c = bodyColors(o), L = o.light ?? -1, br = p.breathe || 0, yaw = p.yaw || 0, T = D.torso * (1 + br * .006);
  X.save(); X.translate(x, y); X.scale(s, s); X.rotate((p.tilt || 0) * r2 * .3);
  if (o.shadow !== false && !o.sil) shadowE(0, 0, 130, .34);
  const legLen = D.thigh + D.shin, hipY = -(legLen * Co(Math.max(Math.abs(p.lLeg || 0), Math.abs(p.rLeg || 0))) + D.ankH + 8) + (p.drop || 0);
  const P = [0, hipY], k = o.sil ? 0 : .3;
  if (!o.zomb) { const nk0 = [0, hipY - T - 4 - D.neck], hc0 = [nk0[0] + yaw * 4 + S(p.tilt || 0) * 50, nk0[1] - D.R * .95 + (p.nod || 0) * .4]; X.save(); X.translate(hc0[0], hc0[1]); X.rotate((p.tilt || 0) * r2); if (!o.back) hairMassFront(D.R, c, Math.sin((o.t || 0) * 2.3) * D.R * .04); X.restore(); o = Object.assign({}, o, { _noMass: true }); }
  const shL = [-40, hipY - T * .93], shR = [40, hipY - T * .93];
  // pack edges behind
  // legs
  for (const sd of [-1, 1]) {
    const a = (sd < 0 ? p.lLeg : p.rLeg) || 3, kn = (sd < 0 ? p.lKn : p.rKn) || 0, hp = [sd * 20, hipY];
    const knee = [hp[0] + sd * D.thigh * S(a), hp[1] + D.thigh * Co(a)], ak = [knee[0] + sd * D.shin * S(a - kn * .3), knee[1] + D.shin * Co(a - kn * .3)];
    tube([hp, knee, ak], D.legW + 2, c.pants, c.pantsD, L);
    X.fillStyle = vgrad(ak[1] - 6, ak[1] + 16, [[0, c.boot], [1, c.bootD]]); X.beginPath(); X.moveTo(ak[0] - 14, ak[1] - 6); X.lineTo(ak[0] + 14, ak[1] - 6); X.quadraticCurveTo(ak[0] + 20, ak[1] + 8, ak[0] + 16 + sd * 4, ak[1] + 14); X.lineTo(ak[0] - 16 + sd * 4, ak[1] + 14); X.quadraticCurveTo(ak[0] - 20, ak[1] + 8, ak[0] - 14, ak[1] - 6); X.fill();
    X.fillStyle = c.sole; X.fillRect(ak[0] - 17 + sd * 4, ak[1] + 12, 34, 5);
  }
  // torso
  const tp = () => { X.beginPath(); X.moveTo(-36, hipY + 30); X.lineTo(-40, hipY - T + 22); X.quadraticCurveTo(-40, hipY - T - 4, -22, hipY - T - 4); X.lineTo(22, hipY - T - 4); X.quadraticCurveTo(40, hipY - T - 4, 40, hipY - T + 22); X.lineTo(36, hipY + 30); X.closePath(); };
  tp(); X.fillStyle = hgrad(-40, 40, [[0, c.teeD], [.5, c.tee], [1, c.teeD]]); X.fill();
  const panel = (sd) => { X.beginPath(); X.moveTo(sd * 44, hipY + 64); X.lineTo(sd * 46, hipY - T + 20); X.quadraticCurveTo(sd * 44, hipY - T - 8, sd * 22, hipY - T - 8); X.quadraticCurveTo(sd * 14, hipY - T * .5, sd * 12, hipY + 66); X.closePath(); };
  if (o.back) { X.beginPath(); X.moveTo(-46, hipY + 66); X.lineTo(-46, hipY - T + 20); X.quadraticCurveTo(-44, hipY - T - 8, -22, hipY - T - 8); X.lineTo(22, hipY - T - 8); X.quadraticCurveTo(44, hipY - T - 8, 46, hipY - T + 20); X.lineTo(46, hipY + 66); X.closePath(); X.fillStyle = hgrad(-46, 46, [[0, c.jacketL], [.5, c.jacket], [1, c.jacketD]]); X.fill(); }
  else for (const sd of [-1, 1]) { panel(sd); X.fillStyle = hgrad(sd * 46, sd * 12, [[0, sd < 0 ? c.jacketL : c.jacketD], [.7, c.jacket], [1, mix(c.jacket, c.jacketD, .5)]]); X.fill(); }
  if (!o.sil) {
    X.fillStyle = hexA('#000000', .1); X.fillRect(-46, hipY + 48, 92, 18);
    if (!o.back) { X.fillStyle = hexA('#000000', .1); X.beginPath(); X.roundRect(-40, hipY - 4, 22, 24, 4); X.roundRect(18, hipY - 4, 22, 24, 4); X.fill(); X.fillStyle = c.skinD; X.beginPath(); X.moveTo(-10, hipY - T - 6); X.lineTo(10, hipY - T - 6); X.lineTo(0, hipY - T + 12); X.closePath(); X.fill(); }
    if (o.pack === true && !o.back) { X.strokeStyle = c.packD; X.lineWidth = 6; X.beginPath(); X.moveTo(-30, hipY - T); X.lineTo(34, hipY + 10); X.stroke(); X.fillStyle = hgrad(16, 60, [[0, c.packL], [1, c.packD]]); X.beginPath(); X.roundRect(16, hipY - 6, 44, 48, 8); X.fill(); X.fillStyle = c.packD; X.fillRect(16, hipY - 6, 44, 12); }
    if (o.scarf === true && !o.back) { X.fillStyle = c.scarf; X.beginPath(); X.roundRect(-40, hipY - T - 20, 80, 30, 14); X.fill(); X.fillStyle = c.scarfW; for (let i = 0; i < 5; i++) X.fillRect(-32 + i * 15, hipY - T - 17, 6, 25);
      X.fillStyle = c.scarf; X.beginPath(); X.moveTo(18, hipY - T + 2); X.lineTo(36, hipY - T + 50); X.lineTo(22, hipY - T + 54); X.lineTo(8, hipY - T + 6); X.fill(); X.fillStyle = c.scarfW; X.fillRect(22, hipY - T + 30, 11, 5); }
  }
  // arms
  const arms = {};
  for (const sd of [-1, 1]) {
    const a = ((sd < 0 ? p.lSh : p.rSh) ?? 7), e = ((sd < 0 ? p.lEl : p.rEl) ?? 8), s0 = sd < 0 ? shL : shR;
    const el = [s0[0] + sd * D.upArm * S(a), s0[1] + D.upArm * Co(a)], fa = a - e, hd = [el[0] + sd * D.foreArm * S(fa), el[1] + D.foreArm * Co(fa)];
    const front = (sd < 0 ? p.lFront : p.rFront);
    if (!front) { tube([s0, el, hd], D.armW + 2, c.jacket, c.jacketD, L); mitt(hd[0], hd[1], -sd * fa, 17, c.skin, c.skinD, (sd < 0 ? p.lHand : p.rHand)); }
    arms[sd] = { s0, el, hd, fa };
  }
  // head
  const nk = [0, hipY - T - 4 - D.neck]; X.fillStyle = o.sil ? c.skin : hgrad(-9, 9, [[0, c.skinD], [.6, c.skin], [1, c.skinD]]); X.beginPath(); X.roundRect(-8, nk[1] - 10, 16, D.neck + 14, 6); X.fill();
  const hc = [nk[0] + yaw * 4 + S(p.tilt || 0) * 50, nk[1] - D.R * .95 + (p.nod || 0) * .4];
  if (o.back) headBack(hc[0], hc[1], D.R, p.tilt || 0, c, o); else headFront(hc[0], hc[1], D.R, yaw, p.tilt || 0, o, c, p.nod || 0);
  for (const sd of [-1, 1]) { const A = arms[sd], front = (sd < 0 ? p.lFront : p.rFront); if (front) { tube([A.s0, A.el, A.hd], D.armW + 2, c.jacket, c.jacketD, L); mitt(A.hd[0], A.hd[1], -sd * A.fa, 18, c.skin, c.skinD, (sd < 0 ? p.lHand : p.rHand)); } }
  X.restore();
  return { hc, arms, hipY };
}
export function hairMassFront(R, c, sw = 0) {
  X.fillStyle = vgrad(-R, R * 1.9, [[0, c.hair], [1, c.hairD]]); X.beginPath(); X.moveTo(-R * 1.05, -R * .2); X.bezierCurveTo(-R * 1.15, -R * 1.25, R * 1.15, -R * 1.25, R * 1.05, -R * .2);
  X.quadraticCurveTo(R * 1.2, R * .9, R * 1.08 + sw, R * 1.55); X.lineTo(R * .9 + sw, R * 1.78); X.lineTo(R * .78 + sw, R * 1.5); X.lineTo(-R * .78 + sw, R * 1.5); X.lineTo(-R * .9 + sw, R * 1.78); X.lineTo(-R * 1.08 + sw, R * 1.55); X.quadraticCurveTo(-R * 1.2, R * .9, -R * 1.05, -R * .2); X.fill();
}
export function headFront(x, y, R, yaw = 0, tilt = 0, o = {}, c = bodyColors(o), nod = 0) {
  X.save(); X.translate(x, y); X.rotate(tilt * r2);
  const ex = o.expr || 'neutral', yw = clamp(yaw, -1, 1), sw = Math.sin((o.t || 0) * 2.3) * R * .04;
  if (o.zomb) { for (const sd of [-1, 1]) { X.fillStyle = c.skinD; X.beginPath(); X.ellipse(sd * R * .92 - yw * R * .18, R * .12, R * .13, R * .18, 0, 0, 7); X.fill(); } zombHeadFront(R, c, o, yw); X.restore(); return; }
  if (!o._noMass) hairMassFront(R, c, sw);
  for (const sd of [-1, 1]) { const ex2 = sd * R * .9 - yw * R * .18; if (sd * yw > .55) continue; X.fillStyle = c.skinD; X.beginPath(); X.ellipse(ex2, R * .12, R * .13, R * .19, 0, 0, 7); X.fill(); circle(ex2, R * .32, R * .045, c.ear); }
  X.fillStyle = rad(yw * R * .06 - R * .25, -R * .2, R * .1, R * 1.1, [[0, c.skinL || c.skin], [.6, c.skin], [1, c.skinD]]); X.beginPath(); X.ellipse(yw * R * .06, R * .06, R * .86, R * .96, 0, 0, 7); X.fill();
  if (!o.sil) {
    // layer 2: crown with gradient + side-swept fringe (parted on the left)
    const bx = yw * R * .1; X.fillStyle = vgrad(-R * 1.1, R * .1, [[0, c.hairL], [.5, c.hair], [1, c.hairD]]); X.beginPath(); X.moveTo(-R * .95, R * .2); X.bezierCurveTo(-R * 1.05, -R * 1.22, R * 1.05, -R * 1.22, R * .95, R * .2);
    X.quadraticCurveTo(R * .8, -R * .2, R * .55 + bx, -R * .28); X.quadraticCurveTo(R * .1 + bx, -R * .3, -R * .35 + bx, -R * .62); X.quadraticCurveTo(-R * .6, -R * .3, -R * .95, R * .2); X.fill();
    X.fillStyle = hexA(c.hairD, .5); X.beginPath(); X.moveTo(-R * .3 + bx, -R * .95); X.quadraticCurveTo(-R * .4 + bx, -R * .7, -R * .35 + bx, -R * .6); X.lineTo(-R * .25 + bx, -R * .62); X.quadraticCurveTo(-R * .3 + bx, -R * .75, -R * .22 + bx, -R * .95); X.fill();   // part line
    // layer 3: face-framing locks down to the chin
    for (const sd of [-1, 1]) { X.fillStyle = vgrad(-R * .4, R * 1.2, [[0, c.hair], [1, c.hairD]]); X.beginPath(); X.moveTo(sd * R * .95, -R * .1); X.quadraticCurveTo(sd * R * .62, R * .3, sd * R * .7 + sw, R * 1.15); X.lineTo(sd * R * .84 + sw, R * .95); X.quadraticCurveTo(sd * R * 1.0, R * .4, sd * R * 1.02, -R * .1); X.closePath(); X.fill(); }
    X.strokeStyle = hexA(c.hairL, .85); X.lineWidth = R * .04; X.lineCap = 'round'; X.beginPath(); X.moveTo(-R * .1 + bx, -R * .92); X.quadraticCurveTo(R * .45, -R * .85, R * .7, -R * .4); X.moveTo(-R * .55, -R * .75); X.quadraticCurveTo(-R * .75, -R * .4, -R * .82, R * .1); X.stroke();
    const cx = yw * R * .38, ny = nod * .004 * R, ey = R * .12 + ny, gap = R * .34 * (1 - Math.abs(yw) * .22);
    for (const sd of [-1, 1]) { X.fillStyle = hexA('#e86f62', .36); X.beginPath(); X.ellipse(cx + sd * R * .5, R * .46 + ny, R * .18, R * .11, 0, 0, 7); X.fill(); }
    for (const sd of [-1, 1]) { const exx = cx + sd * gap * (1 - sd * yw * .12); dotEye(exx, ey, R, c, ex, sd, o.look ?? yw);
      X.strokeStyle = hexA(c.hair, .85); X.lineWidth = R * .035; X.lineCap = 'round'; X.beginPath(); if (ex === 'worry' || ex === 'sad' || ex === 'wide' || ex === 'startle') { X.moveTo(exx - sd * R * .1, ey - R * .3); X.quadraticCurveTo(exx, ey - R * .37, exx + sd * R * .1, ey - R * .35); } else { X.moveTo(exx - R * .09, ey - R * .33); X.quadraticCurveTo(exx, ey - R * .38, exx + R * .09, ey - R * .33); } X.stroke(); }
    X.fillStyle = hexA(c.skinD, .5); X.beginPath(); X.ellipse(cx + R * .02, R * .36 + ny, R * .04, R * .03, 0, 0, 7); X.fill();   // tiny nose shade
    mouthAt(cx, R * .58 + ny, R, ex);
    if (o.sweat) { const d = (o.t || 0) % 1.4 / 1.4; X.fillStyle = hexA('#d8eeff', .95); X.beginPath(); X.ellipse(cx - R * .7, -R * .1 + d * R * .6, R * .05, R * .08, 0, 0, 7); X.fill(); }
  }
  if (o.hat === true) beanieFront(R, c, o, yw);
  X.restore();
}
function headBack(x, y, R, tilt, c, o) {
  X.save(); X.translate(x, y); X.rotate(tilt * r2);
  if (o.zomb) { X.fillStyle = c.skin; X.beginPath(); X.ellipse(0, R * .05, R * .92, R * .96, 0, 0, 7); X.fill(); X.fillStyle = c.hair; X.beginPath(); X.moveTo(-R * .95, R * .3); X.bezierCurveTo(-R * 1.1, -R * 1.25, R * 1.1, -R * 1.25, R * .95, R * .3); for (let i = 0; i < 9; i++) X.lineTo(R * (.85 - i * .21), R * (i % 2 ? .45 : .2)); X.closePath(); X.fill(); X.restore(); return; }
  for (const sd of [-1, 1]) { X.fillStyle = c.skinD; X.beginPath(); X.ellipse(sd * R * .92, R * .1, R * .13, R * .19, 0, 0, 7); X.fill(); }
  X.fillStyle = vgrad(-R * 1.1, R * 1.9, [[0, c.hairL], [.35, c.hair], [1, c.hairD]]); X.beginPath(); X.moveTo(-R * 1.0, -R * .2); X.bezierCurveTo(-R * 1.1, -R * 1.25, R * 1.1, -R * 1.25, R * 1.0, -R * .2); X.quadraticCurveTo(R * 1.15, R * .9, R * 1.02, R * 1.55);
  for (let i = 0; i <= 6; i++) X.lineTo(R * (1.02 - i * .34), R * (i % 2 ? 1.85 : 1.55)); X.quadraticCurveTo(-R * 1.15, R * .9, -R * 1.0, -R * .2); X.fill();
  X.strokeStyle = hexA(c.hairL, .7); X.lineWidth = R * .04; X.beginPath(); for (const xx of [-.5, -.15, .2, .55]) { X.moveTo(R * xx, -R * .85); X.quadraticCurveTo(R * (xx * 1.2), R * .5, R * xx * 1.1, R * 1.5); } X.stroke();
  X.strokeStyle = hexA(c.hairD, .6); X.beginPath(); for (const xx of [-.32, .02, .38]) { X.moveTo(R * xx, -R * .6); X.quadraticCurveTo(R * (xx * 1.2), R * .6, R * xx * 1.1, R * 1.6); } X.stroke();
  if (o.hat === true) beanieFront(R, c, Object.assign({}, o, { back: 1 }));
  X.restore();
}

// ---------------- motion ----------------
function loopCurve(keys) {
  return (u) => { u = ((u % 1) + 1) % 1; let i = 0; while (i < keys.length - 1 && keys[i + 1][0] <= u) i++;
    const n = keys.length, k0 = keys[(i - 1 + n) % n], k1 = keys[i], k2 = keys[(i + 1) % n], k3 = keys[(i + 2) % n];
    const t0 = k1[0], t1 = i + 1 < n ? k2[0] : 1 + k2[0]; const s = (u - t0) / (t1 - t0);
    const p0 = k0[1], p1 = k1[1], p2 = k2[1], p3 = k3[1]; const s2 = s * s, s3 = s2 * s;
    return .5 * ((2 * p1) + (-p0 + p2) * s + (2 * p0 - 5 * p1 + 4 * p2 - p3) * s2 + (-p0 + 3 * p1 - 3 * p2 + p3) * s3); };
}
// gait data (phase 0 = heel strike of that leg; stance 0-.6, swing .6-1)
const HIP = loopCurve([[0, 27], [.15, 22], [.3, 9], [.5, -9], [.6, -6], [.72, 12], [.86, 30], [.95, 29]]);
const KNEE = loopCurve([[0, 4], [.13, 17], [.3, 9], [.45, 6], [.6, 36], [.72, 60], [.84, 36], [.95, 6]]);
const ANK = loopCurve([[0, -2], [.08, -8], [.3, 4], [.48, 10], [.6, -16], [.68, -10], [.8, 2], [.92, 0]]);
// side-view walk; ph = gait phase (cycles), A = stride amplitude, lean deg
export function walkS(ph, o = {}) {
  const A = o.amp ?? 1, n = ph, f = ph + .5, c = Math.cos(n * 2 * Math.PI), sw = (o.arm ?? 1) * A;
  return { lean: (o.lean ?? 4) + Math.sin(n * 4 * Math.PI) * .8, nod: (o.nod ?? 0) + Math.sin(n * 4 * Math.PI + 1) * 1.2,
    nHip: HIP(n) * A, nKn: KNEE(n) * (.7 + .3 * A), nAn: -ANK(n), fHip: HIP(f) * A, fKn: KNEE(f) * (.7 + .3 * A), fAn: -ANK(f),
    nSh: -c * 24 * sw, fSh: c * 24 * sw, nEl: 14 + Math.max(0, -c) * 26 * sw, fEl: 14 + Math.max(0, c) * 26 * sw, nHand: 'fist', fHand: 'fist' };
}
// ground distance the planted foot travels per gait cycle (units at scale 1)
export function strideS(A = 1) { const ax = (u) => { const g = legGeo([0, 0], HIP(u) * A, KNEE(u) * (.7 + .3 * A), -ANK(u)); return g.ak[0]; }; return (ax(.04) - ax(.56)) / .52; }
export const STAND_S = { lean: 1, nSh: 4, fSh: -3, nEl: 12, fEl: 10, nHip: 2, fHip: -2, nKn: 3, fKn: 3, nAn: 0, fAn: 0 };
export const STAND_F = { lSh: 8, rSh: 8, lEl: 10, rEl: 10, lLeg: 4, rLeg: 4 };
export function lerpP(a, b, k) { const o = {}; for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[key] ?? b[key], y = b[key] ?? a[key]; o[key] = (typeof x === 'number' && typeof y === 'number') ? x + (y - x) * k : (k < .5 ? x : y); } return o; }
export function breathe(p, t, k = 1) { return Object.assign({}, p, { breathe: Math.sin(t * 2.2) * k, nod: (p.nod || 0) + Math.sin(t * 1.1) * 1.2 * k }); }
