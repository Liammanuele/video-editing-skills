// 3d-toy-product-promo-short engine (example = butter-stick squishy). Sections:
//  1. renderer + lights          2. STUDIO set (white floor, sunburst backdrop, lilac pedestal)
//  3. OFFICE set (desk, monitor, window, plant, voxel worker + stress cloud)
//  4. PROPS  <- EDIT per product: build the product with world.js (makeStick/makeButter/... or your own)
//  5. overlay helpers: caption (auto from timeline), title(), capsule(), ytag(), check(), starburst(), confetti(), sparkles(), cta()
//  6. SHOTS  <- EDIT per episode: one entry per VO line (or chunk); times via S(i) line start, C(i,k) caption chunk k of line i
// Time helpers come from engine/timeline.json (tools/tl.py). Render with tools/render.js.
import * as THREE from './three.module.js';
import { W, H, clamp, lerp, ease, eo, back, rng, makeButter, makeStick, makeBag, makePen, makeKnife, makePlate, makeDish, makeToast, makeMelted, makeGift, makePerson, makeHand, sunburstTex, screenTex, skyTex } from './world.js';

const TL = await (await fetch('timeline.json')).json();
await document.fonts.load('80px K'); await document.fonts.load('600 40px KE'); await document.fonts.load('40px KE');
const LN = TL.lines; const S = i => LN[i - 1].start, E = i => LN[i - 1].end, C = (i, k) => LN[i - 1].chunks[Math.min(k, LN[i - 1].chunks.length - 1)].t;
const NEXT = i => (i < 13 ? S(i + 1) : TL.end);

/* ---------- renderer ---------- */
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const ov = document.createElement('canvas'); ov.width = W; ov.height = H; const X = ov.getContext('2d');
const out = document.createElement('canvas'); out.width = W; out.height = H; const O = out.getContext('2d');
document.body.appendChild(out);

const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(44, W / H, .1, 200);
const hemi = new THREE.HemisphereLight(0xffffff, 0xe8dcc8, 1.25); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff4e0, 2.4); sun.position.set(4, 9, 6); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 }); sun.shadow.bias = -.0005; sun.shadow.radius = 4;
scene.add(sun, sun.target);
const fill = new THREE.DirectionalLight(0xdfe8ff, .6); fill.position.set(-6, 4, 3); scene.add(fill);

/* ---------- studio set ---------- */
const studio = new THREE.Group(); scene.add(studio);
const sfloor = new THREE.Mesh(new THREE.CircleGeometry(30, 64), new THREE.MeshStandardMaterial({ color: 0xf3efe8, roughness: .9 }));
sfloor.rotation.x = -Math.PI / 2; sfloor.receiveShadow = true; studio.add(sfloor);
const burst = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.MeshBasicMaterial({ map: sunburstTex(), toneMapped: false }));
burst.position.set(0, 5, -9); studio.add(burst);
const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.6, .22, 64), new THREE.MeshStandardMaterial({ color: 0xE9E0FF, roughness: .6 }));
ped.position.y = .11; ped.receiveShadow = ped.castShadow = true; studio.add(ped);

/* ---------- office set ---------- */
const office = new THREE.Group(); scene.add(office);
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .75, ...o });
const box = (w, h, d, m, x, y, z, par = office) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; par.add(b); return b; };
const ofl = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), M(0xC9A27A)); ofl.rotation.x = -Math.PI / 2; ofl.receiveShadow = true; office.add(ofl);
box(40, 14, .3, M(0xF4E6D2), 0, 7, -6);
const win = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 3.2), new THREE.MeshBasicMaterial({ map: skyTex(), toneMapped: false })); win.position.set(-2.6, 4.6, -5.8); office.add(win);
box(4.5, .18, .2, M(0xffffff), -2.6, 3.0, -5.75); box(4.5, .18, .2, M(0xffffff), -2.6, 6.2, -5.75); box(.18, 3.3, .2, M(0xffffff), -4.85, 4.6, -5.75); box(.18, 3.3, .2, M(0xffffff), -.35, 4.6, -5.75); box(.12, 3.3, .2, M(0xffffff), -2.6, 4.6, -5.75);
box(1.6, 2.2, .1, M(0x6ea0e8), 2.8, 4.8, -5.8); box(1.2, .15, .12, M(0xffffff), 2.8, 5.4, -5.72); box(1.0, .12, .12, M(0xffffff), 2.8, 5.0, -5.72);
// shelf + plant
const pot = new THREE.Mesh(new THREE.CylinderGeometry(.45, .35, .8, 20), M(0xE07A4F)); pot.position.set(4.6, .4, -4); pot.castShadow = true; office.add(pot);
for (let i = 0; i < 7; i++) { const l = new THREE.Mesh(new THREE.IcosahedronGeometry(.55, 0), M(0x4FAE5A, { flatShading: true })); l.position.set(4.6 + Math.cos(i) * .4, 1.2 + (i % 3) * .45, -4 + Math.sin(i * 2) * .35); l.castShadow = true; office.add(l); }
// desk
const deskM = M(0xE8C69A, { roughness: .6 });
const desk = new THREE.Group(); office.add(desk);
box(5.6, .18, 2.4, deskM, 0, 1.6, 0, desk);
for (const [x, z] of [[-2.6, -1], [2.6, -1], [-2.6, 1], [2.6, 1]]) box(.16, 1.6, .16, M(0x8a6a4a), x, .8, z, desk);
box(5.4, 1.1, .08, M(0xd9b688), 0, 1.0, .9, desk);
// monitor, keyboard, mug, papers
box(.3, .5, .25, M(0x333a44), -1.3, 1.95, -.6, desk);
const mon = box(2.2, 1.35, .12, M(0x2b313a), -1.3, 2.75, -.62, desk);
const scrn = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.16), new THREE.MeshBasicMaterial({ map: screenTex(), toneMapped: false })); scrn.position.set(-1.3, 2.75, -.55); desk.add(scrn);
box(1.6, .06, .5, M(0xf2f2f2), -1.3, 1.72, .35, desk);
const mug = new THREE.Mesh(new THREE.CylinderGeometry(.2, .18, .42, 20), M(0x5aa0e0)); mug.position.set(-2.4, 1.9, .3); mug.castShadow = true; desk.add(mug);
box(.9, .03, 1.2, M(0xffffff), 1.9, 1.705, .2, desk).rotation.y = .3;
// worker
const worker = makePerson(); worker.position.set(.2, 0, -1.55); office.add(worker);
// stress cloud
const cloud = new THREE.Group(); for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.38 + (i % 2) * .12, 16, 12), M(0x5d6370)); s.position.set((i - 2.5) * .33, Math.sin(i * 2) * .15, 0); cloud.add(s); } office.add(cloud);

/* ---------- 4. PROPS (edit per product) ---------- */
const butter = makeStick('small'); scene.add(butter);
const bag = makeBag(); scene.add(bag); const pen = makePen(); scene.add(pen); const knife = makeKnife(); scene.add(knife); const hand2 = makeHand(); scene.add(hand2);
const coworker = makePerson({ shirt: 0xFFD9E6, hair: 0x5a3a24, tie: 0xEC4899 }); office.add(coworker);
const plate = makePlate(); scene.add(plate);
const dish = makeDish(); scene.add(dish);
const hand = makeHand(); scene.add(hand);
const gift = makeGift(); scene.add(gift);
const toast = makeToast(); scene.add(toast);
const tbutter = makeButter({ sx: .7, sy: .4, sz: .55, r: .1, curl: false });  tbutter.position.y = .4; tbutter.rotation.y = .4;
const melted = makeMelted(); scene.add(melted);
const b2 = makeStick('jumbo'); scene.add(b2);
const pile = []; { const r = rng(11); const spots = [[-2.1,0,.6],[0,0,.9],[2.1,0,.5],[-1.2,0,-1.0],[1.3,0,-1.1],[-1.0,.76,.6],[1.0,.76,.5],[0,.76,-.9],[0,1.52,.2]]; spots.forEach((p, i) => { const jumbo = i === 3 || i === 4 || i === 7; const b = makeStick(jumbo ? 'jumbo' : 'small'); b.userData.d = { x: p[0], y: jumbo && p[1] ? p[1] + .2 : p[1], z: p[2], ry: (r() - .5) * .5, s: jumbo ? .7 : .8, delay: i * .12 }; scene.add(b); pile.push(b); }); }
// water drops
const drops = []; for (let i = 0; i < 14; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(.09, 12, 10), new THREE.MeshPhysicalMaterial({ color: 0x9ad8ff, transparent: true, opacity: .75, roughness: .05, clearcoat: 1 })); d.scale.set(1, 1.5, 1); scene.add(d); drops.push(d); }

/* ---------- helpers ---------- */
const v3 = new THREE.Vector3();
function scr(x, y, z) { v3.set(x, y, z).project(cam); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H]; }
function camAt(p0, t0, p1, t1, u) { const k = ease(u); cam.position.set(lerp(p0[0], p1[0], k), lerp(p0[1], p1[1], k), lerp(p0[2], p1[2], k)); cam.lookAt(lerp(t0[0], t1[0], k), lerp(t0[1], t1[1], k), lerp(t0[2], t1[2], k)); }
function wobble(t, t0, amp = .35, f = 9, dec = 5) { const d = t - t0; return d < 0 ? 0 : amp * Math.exp(-d * dec) * Math.cos(d * f); }
function dropIn(obj, t, t0, y1, h = 5, dur = .45) { const u = clamp((t - t0) / dur); obj.position.y = y1 + h * (1 - u * u); return u >= 1; }
function hideAll() { for (const o of [studio, office, butter, plate, dish, hand, hand2, gift, toast, melted, b2, cloud, bag, pen, knife, ...pile, ...drops]) o.visible = false; dish.userData.lid.position.set(0, 0, 0); }
function placeButter(b, x, y, z, ry = 0, s = 1) { b.visible = true; b.position.set(x, y, z); b.rotation.set(0, ry, 0); b.scale.setScalar(s); }

/* ---------- overlay drawing ---------- */
const YEL = '#FFD23F', ORG = '#FF7A1A', GRN = '#22C55E';
function fitFont(txt, size, maxW, fam = 'K') { X.font = `${size}px ${fam}`; let w = X.measureText(txt).width; if (w > maxW) { size = Math.floor(size * maxW / w); X.font = `${size}px ${fam}`; } return size; }
function strokeText(parts, cx, cy, size, sc = 1, fam = 'K', maxW = 960) {
  const full = parts.map(p => p[0]).join(''); size = fitFont(full, size, maxW, fam);
  X.save(); X.translate(cx, cy); X.scale(sc, sc); X.font = `${size}px ${fam}`; X.textBaseline = 'middle'; X.lineJoin = 'round';
  let w = 0; for (const p of parts) w += X.measureText(p[0]).width; let x = -w / 2;
  for (const pass of [0, 1, 2]) {
    x = -w / 2;
    for (const [s, col] of parts) {
      const pw = X.measureText(s).width;
      if (pass === 0) { X.fillStyle = 'rgba(0,0,0,.9)'; X.strokeStyle = 'rgba(0,0,0,.9)'; X.lineWidth = size * .26; X.strokeText(s, x + size * .06, size * .08); X.fillText(s, x + size * .06, size * .08); }
      if (pass === 1) { X.strokeStyle = '#111'; X.lineWidth = size * .24; X.strokeText(s, x, 0); }
      if (pass === 2) { X.fillStyle = col; X.fillText(s, x, 0); }
      x += pw;
    }
  }
  X.restore();
}
function popScale(t, t0, d = .22) { const u = clamp((t - t0) / d); return u <= 0 ? 0 : (u < 1 ? .5 + .5 * back(u) : 1); }
function rr(x, y, w, h, r) { X.beginPath(); X.moveTo(x + r, y); X.arcTo(x + w, y, x + w, y + h, r); X.arcTo(x + w, y + h, x, y + h, r); X.arcTo(x, y + h, x, y, r); X.arcTo(x, y, x + w, y, r); X.closePath(); }
function caption(t) {
  let cur = null, lineObj = null;
  for (const l of LN) for (const c of l.chunks) if (c.t <= t && t < l.end + TL.gap + .02) { cur = c; lineObj = l; }
  if (!cur) return;
  const hl = lineObj.hl, s = cur.text, k = s.indexOf(hl);
  let parts = [[s, '#fff']];
  if (k >= 0) parts = [[s.slice(0, k), '#fff'], [hl, YEL], [s.slice(k + hl.length), '#fff']].filter(p => p[0]);
  else { const w = hl.replace(/[!?…]/g, ''); for (let n = w.length; n >= 3; n--) { const sub = w.slice(0, n); const j = s.indexOf(sub); if (j >= 0) { parts = [[s.slice(0, j), '#fff'], [sub, YEL], [s.slice(j + n), '#fff']].filter(p => p[0]); break; } } }
  strokeText(parts, W / 2, 1180, 92, popScale(t, cur.t, .2));
}
function capsule(txt, cx, cy, col, t, t0, t1, size = 38, txtCol = '#fff') {
  if (t < t0 || t > t1) return; const sc = popScale(t, t0) * (t > t1 - .15 ? clamp((t1 - t) / .15) : 1);
  X.save(); X.translate(cx, cy); X.scale(sc, sc); X.font = `${size}px KE`; const w = X.measureText(txt).width + size * 1.3, h = size * 1.55;
  X.fillStyle = 'rgba(0,0,0,.18)'; rr(-w / 2 + 4, -h / 2 + 7, w, h, h / 2); X.fill();
  X.fillStyle = col; rr(-w / 2, -h / 2, w, h, h / 2); X.fill(); X.fillStyle = txtCol; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(txt, 0, 2); X.restore();
}
function title(txt, tag, t, t0, t1) { if (t < t0 || t > t1) return; capsule(tag, W / 2, 255, ORG, t, t0, t1, 40); strokeText([[txt, '#fff']], W / 2, 365, 108, popScale(t, t0 + .08), 'K'); }
function ytag(txt, cx, cy, rot, t, t0, t1, size = 54) {
  if (t < t0 || t > t1) return; const sc = popScale(t, t0, .25) * (t > t1 - .12 ? clamp((t1 - t) / .12) : 1);
  X.save(); X.translate(cx, cy); X.rotate(rot); X.scale(sc, sc); size = fitFont(txt, size, 820, 'K'); X.font = `${size}px K`;
  const w = X.measureText(txt).width + size * .9, h = size * 1.45;
  X.fillStyle = 'rgba(0,0,0,.85)'; rr(-w / 2 + 7, -h / 2 + 8, w, h, 14); X.fill();
  X.fillStyle = YEL; rr(-w / 2, -h / 2, w, h, 14); X.fill(); X.fillStyle = '#141414'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(txt, 0, 3); X.restore();
}
function check(txt, cx, cy, t, t0, t1, dark = false) {
  if (t < t0 || t > t1) return; const sc = popScale(t, t0) * (t > t1 - .12 ? clamp((t1 - t) / .12) : 1);
  X.save(); X.translate(cx, cy); X.scale(sc, sc); const size = 44; X.font = `${size}px KE`;
  const tw = X.measureText(txt).width, w = tw + size * 2.3, h = size * 1.6;
  X.fillStyle = 'rgba(0,0,0,.25)'; rr(-w / 2 + 4, -h / 2 + 7, w, h, h / 2); X.fill();
  X.fillStyle = dark ? '#1b1b1b' : '#fff'; rr(-w / 2, -h / 2, w, h, h / 2); X.fill();
  X.fillStyle = GRN; X.beginPath(); X.arc(-w / 2 + h / 2 + 4, 0, size * .55, 0, 7); X.fill();
  X.strokeStyle = '#fff'; X.lineWidth = 7; X.lineCap = 'round'; X.lineJoin = 'round'; const ox = -w / 2 + h / 2 + 4; X.beginPath(); X.moveTo(ox - 11, 1); X.lineTo(ox - 3, 10); X.lineTo(ox + 12, -9); X.stroke();
  X.fillStyle = dark ? '#fff' : '#161616'; X.textBaseline = 'middle'; X.fillText(txt, -w / 2 + h + 10, 3); X.restore();
}
function starburst(txt, cx, cy, t, t0, dur = .7, col = '#FF5A3C', size = 60, rot = -.12) {
  const d = t - t0; if (d < 0 || d > dur) return;
  const sc = (d < .15 ? back(d / .15) : 1) * (d > dur - .12 ? clamp((dur - d) / .12) : 1) * (1 + .04 * Math.sin(d * 40));
  X.save(); X.translate(cx, cy); X.rotate(rot + .05 * Math.sin(d * 25)); X.scale(sc, sc);
  X.font = `${size}px K`; const tw = X.measureText(txt).width; const R = Math.max(tw * .68, size * 1.1), r2 = R * .74, n = 14;
  const star = (rad, ins) => { X.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n, rr2 = i % 2 ? ins : rad; X.lineTo(Math.cos(a) * rr2 * 1.15, Math.sin(a) * rr2 * .78); } X.closePath(); };
  X.fillStyle = '#111'; star(R + 12, r2 + 12); X.fill(); X.fillStyle = col; star(R, r2); X.fill();
  X.fillStyle = '#fff'; X.strokeStyle = '#111'; X.lineWidth = size * .2; X.lineJoin = 'round'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.strokeText(txt, 0, 3); X.fillText(txt, 0, 3); X.restore();
}
const confs = []; { const r = rng(3); const cl = ['#FF7A1A', '#FFD23F', '#22C55E', '#3B82F6', '#EC4899', '#A855F7']; for (let i = 0; i < 90; i++) confs.push({ x: r() * W, vx: (r() - .5) * 160, vy: 260 + r() * 380, rot: r() * 6, vr: (r() - .5) * 10, c: cl[i % 6], w: 14 + r() * 14, h: 8 + r() * 8, d: r() * .6 }); }
function confetti(t, t0, dur = 3) { const d = t - t0; if (d < 0 || d > dur + 2) return; for (const c of confs) { const e = d - c.d; if (e < 0) continue; const y = -40 + c.vy * e + 60 * e * e * .2, x = c.x + c.vx * e + 30 * Math.sin(e * 3 + c.rot); if (y > H + 40) continue; X.save(); X.translate(x, y); X.rotate(c.rot + c.vr * e); X.scale(1, Math.cos(e * 7 + c.rot)); X.fillStyle = c.c; X.fillRect(-c.w / 2, -c.h / 2, c.w, c.h); X.restore(); } }
function sparkles(t, t0, pts, dur = .9) { const d = t - t0; if (d < 0 || d > dur) return; for (const [x, y, s] of pts) { const k = Math.sin(clamp(d / dur) * Math.PI); X.save(); X.translate(x, y); X.rotate(d * 2); X.scale(k * s, k * s); X.fillStyle = '#fff'; X.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 9 : 34; X.lineTo(Math.cos(a) * r, Math.sin(a) * r); } X.fill(); X.restore(); } }
function stressLines(cx, cy, t) { X.save(); X.strokeStyle = '#E53935'; X.lineWidth = 9; X.lineCap = 'round'; for (let i = 0; i < 3; i++) { const a = -1.9 + i * .5 + .05 * Math.sin(t * 30 + i); X.beginPath(); X.moveTo(cx + Math.cos(a) * 95, cy + Math.sin(a) * 95); X.lineTo(cx + Math.cos(a) * 135, cy + Math.sin(a) * 135); X.stroke(); } X.restore(); }
function cta(t, t0) {
  if (t < t0) return; const sc = popScale(t, t0, .3), cy = 1660;
  X.save(); X.translate(W / 2, cy); X.scale(sc, sc);
  const w = 600, h = 170; X.fillStyle = '#B9500C'; rr(-w / 2, -h / 2 + 12, w, h, 30); X.fill(); X.fillStyle = ORG; rr(-w / 2, -h / 2, w, h, 30); X.fill();
  // basket icon
  X.fillStyle = '#fff'; rr(-w / 2 + 34, -42, 96, 84, 18); X.fill(); X.strokeStyle = ORG; X.lineWidth = 8; X.lineCap = 'round';
  X.beginPath(); X.moveTo(-w / 2 + 52, -12); X.lineTo(-w / 2 + 112, -12); X.lineTo(-w / 2 + 104, 24); X.lineTo(-w / 2 + 60, 24); X.closePath(); X.stroke();
  X.beginPath(); X.arc(-w / 2 + 82, -14, 16, Math.PI, 0); X.stroke();
  X.fillStyle = '#fff'; X.font = '58px K'; X.textBaseline = 'middle'; X.fillText('กดตะกร้า', -w / 2 + 160, -28); X.fillText('ด้านล่างเลย', -w / 2 + 160, 38);
  X.restore();
  const by = 1790 + 18 * Math.abs(Math.sin((t - t0) * 5));
  if (t > t0 + .2) { X.save(); X.strokeStyle = ORG; X.lineWidth = 12; X.lineCap = 'round'; X.lineJoin = 'round'; X.beginPath(); X.moveTo(W / 2, by - 40); X.lineTo(W / 2, by + 20); X.moveTo(W / 2 - 28, by - 6); X.lineTo(W / 2, by + 22); X.lineTo(W / 2 + 28, by - 6); X.stroke(); X.restore(); }
  ytag('ก่อนเนยจะละลายหมด!', W / 2 - 120, cy - 118, -.07, t, C(13, 1) - .05, 999, 46);
}

/* ---------- 6. SHOTS (edit per episode) ---------- */
function officeBase() { office.visible = true; scene.background = new THREE.Color(0xF4E6D2); sun.position.set(5, 10, 7); sun.target.position.set(0, 1.5, 0); worker.userData.setFace('neutral'); worker.userData.armL.rotation.set(0, 0, 0); worker.userData.armR.rotation.set(0, 0, 0); worker.userData.head.rotation.set(0, 0, 0); worker.position.set(.2, 0, -1.55); worker.visible = true; coworker.visible = false; }
function studioBase() { studio.visible = true; scene.background = new THREE.Color(0xFFF7DC); sun.position.set(4, 10, 6); sun.target.position.set(0, 0, 0); }
const DESK_Y = 1.69;
function redX(t, t0, cx, cy) { const sc = popScale(t, t0, .25); if (sc <= 0) return; X.save(); X.translate(cx, cy); X.scale(sc, sc); X.lineCap = 'round'; for (const [c, w] of [['#111', 66], ['#E53935', 44]]) { X.strokeStyle = c; X.lineWidth = w; X.beginPath(); X.moveTo(-150, -150); X.lineTo(150, 150); X.moveTo(150, -150); X.lineTo(-150, 150); X.stroke(); } X.restore(); }
const shots = [
  // L01 hook office
  { t0: 0, t1: () => S(2), f(t, a, b) {
    officeBase(); const u = (t - a) / (b - a);
    plate.visible = true; plate.position.set(.9, DESK_Y, .45); plate.scale.setScalar(.6);
    placeButter(butter, .9, DESK_Y + .08, .45, -.35, .5); butter.userData.squish(0, 0, 0, .3, 0);
    const look = clamp((t - C(1, 1)) / .3); worker.userData.head.rotation.set(.35 * look, -.2 * look, 0);
    worker.userData.setFace('shock'); worker.userData.armR.rotation.set(-.4 * look, 0, .25 * look);
    camAt([1.6, 3.3, 7.4], [.3, 2.1, 0], [1.2, 2.7, 5.2], [.5, 2.0, 0], u);
    over.push(() => { const [x, y] = scr(.2, 3.5, -1.55); starburst('เฮ้ย!', x + 140, y - 60, t, S(1) + .02, .8, '#FF5A3C', 74); const [bx, by] = scr(.9, 2.3, .45); starburst('?', bx + 40, by - 40, t, C(1, 1) + .3, 1.6, '#3B82F6', 70, .1); });
  } },
  // L02 press close-up on the stick
  { t0: () => S(2), t1: () => S(3), f(t, a, b) {
    officeBase(); worker.visible = false; const u = (t - a) / (b - a);
    plate.visible = true; plate.position.set(.9, DESK_Y, .45); plate.scale.setScalar(.6);
    placeButter(butter, .9, DESK_Y + .08, .45, -.35, .5);
    const tp = C(2, 1) + .1;
    const down = clamp((t - (tp - .5)) / .5), up = clamp((t - (tp + .35)) / .35);
    const fingerY = lerp(3.3, DESK_Y + .4, ease(down)) + lerp(0, 1.6, ease(up));
    const rel = t - (tp + .2); const dent = rel < 0 ? .3 * ease(down) : .3 * Math.exp(-rel * .55);
    butter.userData.squish(dent, .2, 0, .4, rel < 0 ? .15 * ease(down) : .15 * Math.exp(-rel * .8));
    hand.visible = true; hand.scale.setScalar(.38); hand.userData.pose(1, 1); hand.rotation.set(-1.15, .2, 0); hand.position.set(.95, fingerY + .12, .45 + .55);
    camAt([2.6, 2.55, 2.6], [.9, 1.85, .45], [2.1, 2.35, 2.0], [.9, 1.85, .45], u);
    over.push(() => { const [x, y] = scr(.9, 2.2, .45); starburst('ยุบ!', x + 150, y - 120, t, tp, .7, '#FF8A00', 64); starburst('ดึ๋ง~', x - 150, y - 160, t, C(2, 4), .9, '#22C55E', 58, .12); });
  } },
  // L03 studio reveal
  { t0: () => S(3), t1: () => S(4), f(t, a, b) {
    studioBase(); const u = (t - a) / (b - a);
    const td = C(3, 1) - .3; placeButter(butter, 0, .22, 0, .35 + (t - a) * .35, .9);
    const landed = dropIn(butter, t, td, .22, 6, .4); const w = landed ? wobble(t, td + .4, .5, 14, 4) : 0;
    butter.userData.squish(0, 0, 0, .3, Math.max(0, w)); if (t < td) butter.visible = false;
    camAt([0, 2.6, 9.6], [0, .9, 0], [0, 2.3, 8.2], [0, .8, 0], u);
    over.push(() => { title('สกุชชี่เนยแท่ง', 'ของเล่นคลายเครียด', t, td + .1, b); confetti(t, td + .35, 2); sparkles(t, td + .4, [[300, 900, 1], [800, 820, .8], [700, 1050, .7]]);
      const [x, y] = scr(0, 1.6, 0); starburst('ไม่ใช่เนยจริง!', x, y - 330, t, S(3) + .05, td - S(3) + .1, '#3B82F6', 56, -.08); });
  } },
  // L04 label macro: face then top
  { t0: () => S(4), t1: () => S(5), f(t, a, b) {
    studioBase(); const u = (t - a) / (b - a); placeButter(butter, 0, .22, 0, 0, .9); butter.userData.squish(0, 0, 0, .3, 0);
    const k = ease(clamp((t - C(4, 3) + .4) / .9)); butter.rotation.x = -k * Math.PI / 2 * 0 ; butter.rotation.y = lerp(-.25, .35, ease(u));
    const ang = lerp(.0, .5, k); cam.position.set(lerp(-.5, .4, ease(u)), lerp(1.5, 3.2, k), lerp(4.6, 3.6, k)); cam.lookAt(lerp(-.2, .1, ease(u)), .4, 0);
    over.push(() => { ytag('เหมือนเนยเค็มจริงเป๊ะ!', W / 2, 340, -.06, t, C(4, 1) - .1, b, 52); check('ตัวหนังสือสีฟ้า ครบทุกด้าน', W / 2, 470, t, C(4, 2), b); });
  } },
  // L05 slow rising squeeze
  { t0: () => S(5), t1: () => S(6), f(t, a, b) {
    studioBase(); const u = (t - a) / (b - a); placeButter(butter, 0, .22, 0, .2, .9);
    const tp = C(5, 3) - .2, tr = C(5, 4) + .1;
    const down = ease(clamp((t - (tp - .35)) / .35)); const rel = t - tr; const relK = rel < 0 ? 1 : Math.exp(-rel * .55);
    const sq = .85 * down * relK; butter.userData.squish(.22 * down * relK, 0, 0, .7, sq * .65);
    hand.visible = true; hand.scale.setScalar(.75); hand.userData.pose(.1, 0); hand.rotation.set(0, 0, 0);
    const hy = rel < 0 ? lerp(3.4, 1.05 - sq * .2, down) : lerp(.9, 4.5, ease(clamp(rel / .5)));
    hand.position.set(0, hy, .25); if (t < tp - .6) hand.visible = false;
    camAt([2.6, 2.4, 6.0], [0, .6, 0], [1.6, 2.0, 5.0], [0, .5, 0], u);
    over.push(() => { title('นุ่มหนึบ', 'ฟีเจอร์ 1', t, a + .05, C(5, 2) - .05); ytag('1. โฟมนุ่ม สโลว์ไรซิ่ง', W / 2, 340, -.05, t, C(5, 2) - .05, b);
      if (t > tr) { const k = clamp((t - tr) / (b - tr - .3)); X.save(); X.translate(W / 2, 600); X.lineWidth = 18; X.strokeStyle = 'rgba(0,0,0,.15)'; X.beginPath(); X.arc(0, 0, 70, 0, 7); X.stroke(); X.strokeStyle = ORG; X.lineCap = 'round'; X.beginPath(); X.arc(0, 0, 70, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); X.stroke(); X.fillStyle = '#222'; X.font = '38px K'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText('ช้า ๆ', 0, 3); X.restore(); }
      const [x, y] = scr(0, 1.3, 0); starburst('หนึบ!', x + 230, y - 60, t, tp, .7, '#FF8A00', 58); });
  } },
  // L06 two sizes: small one, grab
  { t0: () => S(6), t1: () => S(7), f(t, a, b) {
    studioBase(); const u = (t - a) / (b - a); placeButter(butter, 0, .22, 0, .15, .9);
    const g = ease(clamp((t - (C(6, 4) - .3)) / .5)); butter.userData.squish(0, 0, 0, .3, .22 * g);
    hand.visible = t > C(6, 4) - 1; hand.scale.setScalar(.85); hand.rotation.set(-.12, Math.PI, 0); hand.userData.pose(lerp(.05, .8, g), 0);
    hand.position.set(.1, lerp(4.2, .95, ease(clamp((t - (C(6, 4) - 1)) / .7))), -.5);
    camAt([.6, 2.6, 7.0], [0, .6, 0], [.4, 2.2, 6.0], [0, .6, 0], u);
    over.push(() => { ytag('2. มีให้เลือก 2 ไซซ์', W / 2, 340, -.06, t, C(6, 1) - .05, b); capsule('แท่งเล็ก 4 oz · ยาวราว 13 ซม.', W / 2, 470, ORG, t, C(6, 2), b, 40); check('กำมือเดียวอยู่', W / 2, 580, t, C(6, 4), b); });
  } },
  // L07 jumbo arrives, two hands
  { t0: () => S(7), t1: () => S(8), f(t, a, b) {
    studioBase(); ped.visible = false; const u = (t - a) / (b - a);
    placeButter(butter, -.2, 0, 1.5, .1, .9); butter.userData.squish(0, 0, 0, .3, 0);
    const td = a + .05; placeButter(b2, 0, 0, -.6, -.1, 1.0); const ok = dropIn(b2, t, td, 0, 6, .45);
    const tq = C(7, 2) - .1, q = ease(clamp((t - tq) / .4)) * (1 - ease(clamp((t - tq - .9) / .5)));
    b2.userData.squish(.18 * q, 0, 0, 1.3, (ok ? Math.max(0, wobble(t, td + .45, .4, 12, 4)) : 0) + .5 * q);
    for (const [h, s] of [[hand, -1], [hand2, 1]]) { h.visible = t > tq - .6; h.scale.setScalar(.8); h.userData.pose(.15, 0); h.rotation.set(0, s * .25, 0); h.position.set(s * 1.0, lerp(3.6, 1.45 - .3 * q, ease(clamp((t - tq + .6) / .55))), -.35); }
    camAt([0, 3.6, 9.8], [0, .8, 0], [0, 3.2, 8.6], [0, .8, 0], u);
    over.push(() => { capsule('แท่งยักษ์ 14 oz · ยาวราว 25 ซม.', W / 2, 340, ORG, t, a + .1, b, 42); const [x, y] = scr(0, 1.5, -.6); starburst('ยักษ์!', x - 250, y - 260, t, td + .45, .8, '#E53935', 64);
      const p = scr(-.2, .9, 1.5); ytag('4 oz', p[0] - 330, p[1] + 30, -.08, t, td + .3, b, 42); const p2 = scr(0, 1.4, -.6); ytag('14 oz', p2[0] + 330, p2[1] - 140, .07, t, td + .5, b, 46); check('ต้องบีบสองมือ!', W / 2, 460, t, C(7, 2), b); });
  } },
  // L08 light, into bag
  { t0: () => S(8), t1: () => S(9), f(t, a, b) {
    studioBase(); ped.visible = false; const u = (t - a) / (b - a); bag.visible = true; bag.position.set(0, 0, 0); bag.rotation.y = -.25;
    const td = C(8, 2) - .1, k = clamp((t - td) / .55);
    placeButter(butter, 0, lerp(4.2, .6, k * k), .05, -.25, .8); butter.rotation.z = lerp(.6, 0, k); butter.userData.squish(0, 0, 0, .3, k >= 1 ? Math.max(0, wobble(t, td + .55, .3, 14, 6)) : 0);
    if (t < C(8, 1) - .3) { butter.position.set(1.2, 2.2 + .15 * Math.sin(t * 4), 1); butter.rotation.z = .3 * Math.sin(t * 3); }
    camAt([0, 3.8, 9.0], [0, 1.0, 0], [1.0, 3.4, 8.0], [0, 1.0, 0], u);
    over.push(() => { ytag('3. น้ำหนักเบา', W / 2, 340, .05, t, C(8, 1) - .05, b); check('ใส่กระเป๋าไปได้ทุกที่', W / 2, 470, t, C(8, 2), b); const [x, y] = scr(0, 2.4, 0); starburst('ตุ้บ!', x + 240, y - 40, t, td + .55, .6, '#EC4899', 56); if (t < C(8, 1) + .8) { const [fx, fy] = scr(1.2, 2.2, 1); sparkles(t, C(8, 1) - .2, [[fx - 120, fy - 60, .8], [fx + 120, fy + 20, .6]], 1.0); } });
  } },
  // L09 stress relief office
  { t0: () => S(9), t1: () => S(10), f(t, a, b) {
    officeBase(); const u = (t - a) / (b - a); const tq = C(9, 2) + .55, calm = clamp((t - tq) / .4);
    worker.userData.setFace(t < tq + .2 ? 'stress' : 'happy'); worker.userData.armR.rotation.set(-1.9, 0, -.25);
    const sq = t > tq ? Math.max(0, Math.sin(clamp((t - tq) / .5) * Math.PI)) : 0;
    placeButter(butter, .75, 2.12, -.3, -.3, .38); butter.userData.squish(0, 0, 0, .3, sq * .8);
    cloud.visible = calm < 1; cloud.position.set(.2, 3.75 + .05 * Math.sin(t * 6), -1.55); cloud.scale.setScalar(1 - calm);
    worker.userData.head.rotation.z = t < tq ? .05 * Math.sin(t * 22) : 0;
    camAt([0, 3.0, 5.4], [.2, 2.5, -1.2], [.4, 2.9, 4.4], [.2, 2.5, -1.2], u);
    over.push(() => { check('เครียดงาน', 300, 330, t, C(9, 0), b, true); check('ประชุมยาว', 330, 440, t, C(9, 1), b, true); check('รถติด', 270, 550, t, C(9, 2), b, true);
      const [x, y] = scr(.2, 3.1, -1.55); if (t < tq) stressLines(x, y, t); starburst('บีบ!', x + 230, y + 200, t, tq, .6, '#FF8A00', 58); starburst('ฟิ้ว~', x + 210, y - 150, t, C(9, 3), 1.0, '#22C55E', 58, .1); });
  } },
  // L10 pen clicker -> butter, coworker relieved
  { t0: () => S(10), t1: () => S(11), f(t, a, b) {
    officeBase(); const u = (t - a) / (b - a); worker.position.set(1.0, 0, -1.55); coworker.visible = true; coworker.position.set(-1.7, 0, -1.55); coworker.rotation.y = .5;
    const sw = C(10, 2) + .15, after = t > sw;
    worker.userData.armR.rotation.set(-1.7, 0, -.25); worker.userData.setFace(after ? 'happy' : 'neutral');
    pen.visible = !after; pen.position.set(1.55, 2.1, -.45); pen.rotation.set(.3, 0, -.4); pen.userData.click.position.y = .75 - .08 * (Math.floor(t * 6) % 2);
    if (after) { const sq = Math.max(0, Math.sin((t - sw) * 6)); placeButter(butter, 1.55, 2.02, -.35, -.3, .38); butter.userData.squish(0, 0, 0, .3, sq * .7); }
    coworker.userData.setFace(t < C(10, 3) ? 'stress' : 'happy'); coworker.userData.head.rotation.set(0, .4, t < C(10, 3) ? .06 * Math.sin(t * 20) : 0);
    camAt([-.3, 3.1, 6.6], [-.3, 2.4, -1.3], [-.2, 3.0, 5.8], [-.3, 2.4, -1.3], u);
    over.push(() => { const [x, y] = scr(1.55, 2.6, -.45); if (!after && t > C(10, 1)) { const ph = (t - C(10, 1)) % .5; starburst('แก๊ก!', x + 120, y - 80, t, t - ph, .45, '#FF5A3C', 50); }
      const [cx, cy] = scr(-1.7, 3.1, -1.55); if (t < C(10, 3)) stressLines(cx, cy, t); if (after) starburst('หนึบ ๆ', x + 110, y - 90, t, sw, 1.0, '#FF8A00', 50);
      check('มือไม่ว่าง ไม่แก๊กแล้ว', W / 2, 340, t, sw, b); check('เพื่อนไม่รำคาญแล้ว', W / 2, 450, t, C(10, 3), b, true); });
  } },
  // L11 not food warning
  { t0: () => S(11), t1: () => S(12), f(t, a, b) {
    studioBase(); ped.visible = false; const u = (t - a) / (b - a);
    toast.visible = true; toast.position.set(.9, 0, .4); toast.rotation.y = -.3; toast.scale.setScalar(.95);
    placeButter(butter, -1.2, 0, -.2, .5, .8); butter.userData.squish(.12 * clamp((t - C(11, 2)) / .4), .9, 0, .3, 0);
    const kk = clamp((t - C(11, 1)) / 1.0); knife.visible = true; knife.position.set(lerp(2.6, -.2, ease(kk)), lerp(2.2, .95, ease(kk)), .2); knife.rotation.set(0, .3, lerp(.5, -.15, ease(kk)));
    if (t > C(11, 3)) { knife.position.y += (t - C(11, 3)) * 6; }
    camAt([0, 3.4, 8.6], [0, .6, 0], [0, 3.0, 7.4], [0, .6, 0], u);
    over.push(() => { ytag('ระวัง!', W / 2, 340, -.06, t, a + .05, b, 60); const [x, y] = scr(-1.2, .5, -.2); redX(t, C(11, 3), x + 60, y); starburst('กินไม่ได้!', W / 2 + 160, 560, t, C(11, 3) + .1, 1.3, '#E53935', 60, .08);
      capsule('ไม่ใช่อาหาร', W / 2, 470, '#E53935', t, C(11, 3), b, 40); capsule('เด็กเล็กเล่นต้องมีผู้ใหญ่ดูแล', W / 2, 1530, '#333', t, C(11, 3) + .2, b, 32); });
  } },
  // L12 gift
  { t0: () => S(12), t1: () => S(13), f(t, a, b) {
    studioBase(); const u = (t - a) / (b - a); gift.visible = true; gift.position.set(0, 0, 0); gift.rotation.y = .5;
    const to = C(12, 2) - .1, k = clamp((t - to) / .45); const lid = gift.userData.lid; lid.position.set(lerp(0, 1.2, k), 1.7 + 2.6 * Math.sin(k * Math.PI * .6), 0); lid.rotation.z = -k * .9;
    placeButter(butter, 0, lerp(.2, 1.7, back(clamp((t - to - .15) / .5))), 0, .5 + (t - a) * .6, .65); butter.rotation.z = .25; butter.userData.squish(0, 0, 0, .3, 0); if (t < to) butter.visible = false;
    camAt([0, 3.4, 9.0], [0, 1.3, 0], [0, 3.0, 7.8], [0, 1.4, 0], u);
    over.push(() => { ytag('ของขวัญสุดฮา', W / 2, 340, -.05, t, a + .05, b, 56); confetti(t, to + .2, 1.5); starburst('งง?', W / 2 + 230, 800, t, C(12, 3), 1.2, '#3B82F6', 64); starburst('เนย!?', W / 2 - 240, 720, t, to + .4, 1.0, '#EC4899', 58, .1); });
  } },
  // L13 pile + CTA
  { t0: () => S(13), t1: () => TL.end + 1, f(t, a, b) {
    studioBase(); ped.visible = false; const u = clamp((t - a) / 3);
    pile.forEach(p => { const d = p.userData.d; placeButter(p, d.x, d.y, d.z, d.ry, d.s); const t0 = a - .3 + d.delay * .7; const ok = dropIn(p, t, t0, d.y, 7, .4); if (t < t0) p.visible = false; p.userData.squish(0, 0, 0, .3, ok ? Math.max(0, wobble(t, t0 + .4, .4, 14, 6)) : 0); });
    camAt([0, 5.2, 11.0], [0, 1.0, 0], [0, 4.4, 9.6], [0, 1.3, 0], u);
    over.push(() => { strokeText([['สกุชชี่', '#fff'], ['เนยแท่ง', YEL]], W / 2, 330, 104, popScale(t, a + .1)); confetti(t, a - .1, 4); cta(t, a + .05); });
  } },
];

const val = v => typeof v === 'function' ? v() : v;
let over = [];
window.renderFrame = async function (t) {
  hideAll(); ped.visible = true; over = [];
  const s = shots.find(s => t >= val(s.t0) && t < val(s.t1)) || shots[shots.length - 1];
  s.f(t, val(s.t0), Math.min(val(s.t1), TL.end));
  renderer.render(scene, cam);
  X.clearRect(0, 0, W, H); for (const f of over) f(); if (!window.NOCAP) caption(t);
  O.drawImage(renderer.domElement, 0, 0); O.drawImage(ov, 0, 0);
  return out.toDataURL('image/jpeg', .9);
};
await document.fonts.load('80px K'); await document.fonts.load('40px KE');
window.END = TL.end; window.READY = true;
// build 0q9er1pcg4
