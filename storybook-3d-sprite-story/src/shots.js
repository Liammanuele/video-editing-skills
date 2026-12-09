// shots.js: the 31 shots of "ระฆังที่ตีเร็วไป" (times in the 70.03 s timeline with the build-up pause)
import { THREE, scene, camera, clamp, lerp, sstep, eIO, eOut, eIn, eSine, D2R, noise1, rng, POST, mesh, rbox, toon, group } from './engine.js';
import * as Wd from './world.js';
import { CHARS, pose, toTorso, blinkAt } from './chars.js';
const { ship, shipBody, D, CB, DECK, reef, cabin, signpost, crewRock } = Wd;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const TM = { env: [] };
const talkAt = (t) => { const e = TM.env[Math.round(t * 30)] || 0; return e > .55 ? 1 : e > .25 ? .5 : 0; };
// ---------- helpers ----------
function shipPt(x, y, z) { scene.updateMatrixWorld(); return V(x, y, z).applyMatrix4(shipBody.matrixWorld); }
function shipMotion(t, k = 1) { shipBody.rotation.set(.012 * k * Math.sin(t * .9 + 1), 0, .03 * k * Math.sin(t * .7)); shipBody.position.set(0, .1 * k * Math.sin(t * .8), 0); }
let SH = { a: 0, t: 0 };
function look(pos, tgt, fov = 40, roll = 0) { POST.focus = pos.distanceTo(tgt); camera.position.copy(pos); camera.fov = fov; camera.updateProjectionMatrix(); camera.up.set(0, 1, 0); camera.lookAt(tgt); if (roll) camera.rotateZ(roll * D2R);
  if (SH.a > 0) { const t = SH.t * 22; camera.rotateX(noise1(t) * .02 * SH.a); camera.rotateY(noise1(t + 50) * .02 * SH.a); camera.position.y += noise1(t + 9) * .08 * SH.a; } }
const lp = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
function camS(p0, t0, p1, t1, u, fov = 40, roll = 0) { look(shipPt(...lp(p0, p1, u)), shipPt(...lp(t0, t1, u)), fov, roll); } // ship space
function camW(p0, t0, p1, t1, u, fov = 40, roll = 0) { look(V(...lp(p0, p1, u)), V(...lp(t0, t1, u)), fov, roll); }
function camC(p0, t0, p1, t1, u, fov = 40, roll = 0) { const o = cabin.position; look(V(...lp(p0, p1, u)).add(o), V(...lp(t0, t1, u)).add(o), fov, roll); } // cabin space
function put(C, parent, P) { if (C.g.parent !== parent) parent.add(C.g); pose(C, P); }
const HG = {}; // hand-held sandglasses
function hold(C, k = 0, opts = {}) { // glass at chest, hands on its sides
  const g = HG[C.spec.id]; if (g.parent !== C.torso) C.torso.add(g); g.visible = true; const p = opts.at || [0, .52, .4]; g.position.set(...p); g.rotation.set(0, 0, 0);
  Wd.setSand(g, opts.f ?? .45, true); Wd.setWarm(g, k); return { hL: [p[0] - .17, p[1] - .03, p[2] + .02], hR: [p[0] + .17, p[1] - .03, p[2] + .02], pL: [-1, -.8, -.2], pR: [1, -.8, -.2] };
}
function sideHands(C, center, axisW, r = .16) { const a = toTorso(C, center.clone().addScaledVector(axisW, r)), b = toTorso(C, center.clone().addScaledVector(axisW, -r)); return a.x < b.x ? [a, b] : [b, a]; }
function deckLights(k, t) { scene.updateMatrixWorld(); Wd.lanternOn(D.lantern, k); Wd.lanternOn(D.lantern2, k); Wd.SP.cabinWin.material.emissiveIntensity = k;
  const flick = 1 + .06 * Math.sin(t * 17) + .04 * Math.sin(t * 29);
  if (k > 0) { const a = V(), b = V(); D.lantern.localToWorld(a.set(0, .16, 0)); D.lantern2.localToWorld(b.set(0, .16, 0)); Wd.pts[0].position.copy(a); Wd.pts[0].intensity = 1.5 * k * flick; Wd.pts[0].color.set('#ffb35a'); Wd.pts[1].position.copy(b); Wd.pts[1].intensity = 1.1 * k * flick; Wd.pts[1].color.set('#ffb35a'); } }
function moonAt(dx, dy) { const d = V(); camera.getWorldDirection(d); const r = V().crossVectors(d, V(0, 1, 0)).normalize(); Wd.skyState.moonDir.copy(d).addScaledVector(r, dx).add(V(0, dy, 0)).normalize(); }
const grains = Wd.makeGrains(80);
const SPRAY = []; { const g = new THREE.SphereGeometry(1, 10, 8), m = Wd.sprayMat; for (let i = 0; i < 46; i++) { const ms = new THREE.Mesh(g, m); ms.visible = false; scene.add(ms); SPRAY.push(ms); } }
function spray(dt, at) { const r = rng(31); SPRAY.forEach(ms => { const vx = (r() - .5) * 7, vy = 3 + r() * 6, vz = (r() - .2) * 5, s0 = .15 + r() * .35, d = r() * .12; const tt = dt - d;
  ms.visible = tt > 0 && tt < 1.4; if (!ms.visible) return; ms.position.set(at.x + vx * tt, at.y + vy * tt - 4.9 * tt * tt, at.z + vz * tt); ms.scale.setScalar(s0 * (1 + tt * 1.5) * (tt > 1 ? (1.4 - tt) / .4 : 1)); }); }
// ---------- reset before each shot ----------
function reset(t) {
  SH.a = 0; SH.t = t; if (benchFloor) benchFloor.visible = false;
  Object.values(CHARS).forEach(C => { C.g.visible = false; });
  Object.values(HG).forEach(g => { g.visible = false; });
  ship.position.set(0, 0, 0); ship.rotation.set(0, 0, 0); shipMotion(t); ship.visible = true;
  reef.visible = false; reef.position.set(0, 0, 0); signpost.visible = false; cabin.visible = false; crewRock.visible = false;
  D.shelf.visible = false; D.crate.visible = true; CB.log.visible = false; Wd.rockCrate.visible = false; D.tally.visible = false; grains.visible = false;
  D.glass.rotation.set(0, 0, 0); D.glass.position.set(0, 1.11, 0); Wd.setSand(D.glass, .35 + (t % 30) / 30 * .3); Wd.setWarm(D.glass, 0);
  Wd.setBell(D.bell, 0, 0); Wd.WAVE.amp = 1; SPRAY.forEach(m => { m.visible = false; }); Wd.SP.wheelRot.rotation.z = Math.sin(t * .3) * .2;
  Wd.lanternOn(D.lantern, 0); Wd.lanternOn(D.lantern2, 0); Wd.SP.cabinWin.material.emissiveIntensity = 0;
  Wd.SP.flag.rotation.set(0, 90 * D2R, Math.sin(t * 3) * .1);
}
// v2 helpers: orbit camera around a ship-space point, dof per shot, a sea chest
const orbS = (c, r, a, h) => [c[0] + Math.sin(a * D2R) * r, c[1] + h, c[2] + Math.cos(a * D2R) * r];
const orbW = orbS;
function dof(k) { POST.dof = k; }
const U = (lt, d, e = eIO) => e(clamp(lt / d));
const glowAt = (C, k = .35) => { const gw = V(); HG[C.spec.id].getWorldPosition(gw); Wd.pts[2].position.copy(gw).add(V(0, .12, 0)); Wd.pts[2].intensity = k; Wd.pts[2].color.set('#ff9a3a'); return gw; };
// =====================================================================
// v2 shot list: ~1.7 s median shots, every camera move fast (refs move ~3x more per frame than v1)
export const SHOTS = [];
const S = (id, t0, tr, fn, o = {}) => SHOTS.push({ id, t0, tr, fn, ...o });
const TH = 1.3; // Tim standing head height above deck (s .6)
const BP = [-1.12, DECK, -6.18], BRY = 18; // Tim beside the bell rope, facing out
const chest = D.crate; // Tim's night seat: crate top = DECK + .5
const TIMS = [1.0, DECK + .5, -5.2];

// B01 hook: brig stuck on the reef in night fog, fast push-in
S('B01', 0, 'cut', (lt, t) => {
  Wd.applyLight('nightFog', { fogN: 16, fogF: 150 }); Wd.WAVE.amp = .5;
  ship.position.set(0, -.55, 0); shipBody.rotation.set(-.07, 0, .13); shipBody.position.set(0, 0, 0);
  reef.visible = true; reef.position.set(0, 0, 11); deckLights(.9, t);
  const u = U(lt, 1.9, eOut); camW([44, 6.5, 52], [0, 4.6, 4], [23, 3.6, 25], [0, 4.4, 5], u, 38);
  moonAt(-.25, .14); Wd.setShadowFocus(0, 2, 2, 18);
});
// B02 "...not a storm": calm sea, camera tilts up from the water to the moon
S('B02', 1.74, 'cut', (lt, t) => {
  Wd.applyLight('night'); Wd.WAVE.amp = .35; ship.position.set(0, 0, -60);
  const u = U(lt, 1.0, eIO); camW([4, 1.4, 20], [0, .2, -4], [4, 2.6, 18], [-6, 24, -40], u, 42); moonAt(-.05, .02); Wd.setShadowFocus(0, 0, 0, 18);
});
// B03 "...but a few grains of sand": macro sand, fast push-in
S('B03', 2.77, 'dis', (lt, t) => {
  Wd.applyLight('night'); deckLights(1, t); Wd.setSand(D.glass, .55); grains.visible = true; Wd.updateGrains(grains, D.glass, t, 1);
  const g = [1.75, DECK + 1.11, -6.6]; const u = U(lt, 1.6, eOut);
  camS([g[0] - .45, g[1] + .35, g[2] + 1.9], g, [g[0] - .05, g[1] + .04, g[2] + .72], [g[0], g[1] - .02, g[2]], u, 32); dof(1);
  Wd.setShadowFocus(...shipPt(...g).toArray(), 4);
});
// B04 dusk: fly-by of the brig under sail
S('B04', 4.40, 'whip', (lt, t) => {
  Wd.applyLight('dusk'); const z = lt * 2.6; ship.position.set(0, 0, z);
  const u = U(lt, 1.7, eIO); camW([36, 4.5, 26 + z], [0, 7, z + 2], [20, 10, -16 + z], [0, 7.5, z - 1], u, 40);
  Wd.setShadowFocus(0, 3, z, 18);
});
// B05 dusk deck: tracking past the crew ("no clocks")
S('B05', 5.98, 'cut', (lt, t) => {
  Wd.applyLight('dusk'); deckLights(.25, t); D.crate.visible = false;
  put(CHARS.kai, shipBody, { p: [0, DECK, -9.05], ry: 0, ex: 'calm', blink: blinkAt(t, 3), hL: [-.22, .62, .42], hR: [.22, .62, .42] });
  put(CHARS.boon, shipBody, { p: [2.1, DECK + .7, -4.3], ry: -100, sit: true, seat: .7, ex: 'calm', blink: blinkAt(t, 5), hL: [-.12, .45, .32], hR: [.14, .4, .3] });
  const nx = lerp(-1.6, .2, clamp(lt / 1.4)); put(CHARS.noi, shipBody, { p: [nx, DECK, -2.9], ry: 90, walk: { ph: lt * 10 }, ex: 'neutral', blink: blinkAt(t, 4) });
  const u = U(lt, 1.36, eSine); camS([3.2, DECK + 1.1, -1.0], [1.3, DECK + 1.1, -5.6], [1.0, DECK + 1.35, -2.6], [.6, DECK + 1.1, -9], u, 40);  // v3: Boon whole in frame, then passes out right
  Wd.setShadowFocus(...shipPt(0, DECK, -4).toArray(), 7);
});
// B06 only a half-hour sandglass: crane down onto it
S('B06', 7.34, 'dis', (lt, t) => {
  Wd.applyLight('dusk'); deckLights(.25, t);
  const g = [1.75, DECK + 1.11, -6.6]; const u = U(lt, 1.8, eOut);
  camS([3.0, DECK + 3.4, -4.4], [1.75, DECK + .9, -6.6], [2.2, DECK + 1.32, -5.65], g, u, 38); dof(.7 * u);
  Wd.setShadowFocus(...shipPt(0, DECK, -6.6).toArray(), 6);
});
// B07 ...and one bell: whip up to the bell, it rings (9.62)
S('B07', 9.23, 'whip', (lt, t) => {
  Wd.applyLight('dusk'); deckLights(.25, t); const tim = CHARS.tim;
  const pull = t < 9.45 ? 0 : t < 9.62 ? sstep(9.45, 9.62, t) : Math.exp(-(t - 9.62) * 2.6) * Math.cos((t - 9.62) * 9);
  Wd.setBell(D.bell, pull * .2, pull * .6);
  put(tim, shipBody, { p: BP, ry: BRY, ex: 'calm', blink: blinkAt(t, 2) });
  scene.updateMatrixWorld(); const re = V(); D.bell.userData.clapper.localToWorld(re.set(0, -1.17, 0));
  pose(tim, { p: BP, ry: BRY, ex: 'calm', blink: blinkAt(t, 2), hL: toTorso(tim, re), pL: [-.8, -.5, -.4], head: [-14, -10, 0] });
  const u = U(lt, 1.5, eOut); camS([.3, DECK + .6, -3.9], [-1.3, DECK + 1.4, -6.5], [-.75, DECK + .8, -4.6], [-1.45, DECK + 1.95, -6.6], u, 40);
  Wd.setShadowFocus(...shipPt(-1.45, DECK, -6.6).toArray(), 5);
});
// B08 sand runs out -> Tim flips the glass (orbit)
S('B08', 10.80, 'dis', (lt, t) => {
  Wd.applyLight('dusk'); deckLights(.25, t); const tim = CHARS.tim; const TP = [1.75, DECK, -5.95];
  const ph = clamp((lt - .9) / .8); const th = eIO(ph) * Math.PI; const lift = Math.sin(ph * Math.PI) * .14;
  const fBefore = .985; D.glass.position.set(0, 1.11 + lift, 0);
  if (th < Math.PI / 2) { D.glass.rotation.set(th, 0, 0); Wd.setSand(D.glass, fBefore, ph === 0); } else { D.glass.rotation.set(th - Math.PI, 0, 0); Wd.setSand(D.glass, 1 - fBefore + clamp(lt - 1.7) * .02, ph >= 1); }
  const ex = lt < .8 ? 'calm' : 'determined';
  put(tim, shipBody, { p: TP, ry: 180, ex, blink: blinkAt(t, 1) });
  const gw = V(); D.glass.getWorldPosition(gw); const ax = shipPt(1, 0, 0).sub(shipPt(0, 0, 0)); const [hl, hr] = sideHands(tim, gw, ax, .16);
  const k = sstep(.45, .9, lt); const rest = [V(-.34, .02, .06), V(.34, .02, .06)];
  pose(tim, { p: TP, ry: 180, ex, blink: blinkAt(t, 1), head: [12, 0, 0], hL: rest[0].lerp(hl, k), hR: rest[1].lerp(hr, k), pL: [-1, -.5, -.2], pR: [1, -.5, -.2], lean: 4 });
  const c = [1.75, DECK + 1.05, -6.3]; const u = U(lt, 2.3, eSine); camS(orbS(c, lerp(2.4, 1.9, u), lerp(258, 212, u), lerp(.55, .3, u)), [1.72, DECK + 1.1, -6.2], [0, 0, 0], [0, 0, 0], 0, 40); dof(.5);
  Wd.setShadowFocus(...shipPt(1.75, DECK, -6.4).toArray(), 5);
});
// B09 ...and rings the bell once (13.95): low angle push-up
S('B09', 13.14, 'cut', (lt, t) => {
  Wd.applyLight('dusk'); deckLights(.25, t); const tim = CHARS.tim;
  const pull = t < 13.75 ? 0 : t < 13.95 ? sstep(13.75, 13.95, t) : Math.exp(-(t - 13.95) * 3) * Math.cos((t - 13.95) * 9);
  Wd.setBell(D.bell, pull * .2, pull * .6); const ex = t > 13.9 && t < 14.6 ? 'happy' : 'calm';
  put(tim, shipBody, { p: BP, ry: BRY, ex, blink: blinkAt(t, 2) });
  scene.updateMatrixWorld(); const re = V(); D.bell.userData.clapper.localToWorld(re.set(0, -1.17, 0));
  pose(tim, { p: BP, ry: BRY, ex, blink: blinkAt(t, 2), hL: toTorso(tim, re), hR: [.34, .05, .1], pL: [-.8, -.5, -.4], head: [-8, -6, 0] });
  const u = U(lt, 2.1, eIO), c9 = [-1.2, DECK + 1.12, -6.3]; camS(orbS(c9, lerp(2.8, 2.0, u), lerp(-4, 46, u), lerp(-.35, -.12, u)), c9, [0, 0, 0], c9, 0, 42); dof(.4);
  Wd.setShadowFocus(...shipPt(-1.45, DECK, -6.6).toArray(), 5);
});
// B10 eight rings = eight glasses: fast track along the rail shelf
S('B10', 15.20, 'whip', (lt, t) => {
  Wd.applyLight('dusk', { sunI: 2.6 }); D.shelf.visible = true;
  D.shelfGlasses.forEach((g, k) => { const tk = 15.3 + k * .27; const f = clamp((t - tk) / .22); Wd.setSand(g, f, f > 0 && f < 1); g.position.y = Wd.topY(g.position.z) + .32 + Math.sin(clamp((t - tk) / .25) * Math.PI) * .06; });
  const u = U(lt, 1.6, eSine); const zc = lerp(3.3, -2.6, u);
  camS([Wd.halfW(zc) - 1.5, DECK + 1.5, zc + .95], [Wd.halfW(zc - .6), DECK + 1.0, zc - .6], [0, 0, 0], [0, 0, 0], 0, 38); dof(.35);
  Wd.setShadowFocus(...shipPt(2.5, DECK, 0).toArray(), 6);
});
// B11 four hours pass: crane up over the ship into twilight
S('B11', 16.78, 'dis', (lt, t) => {
  Wd.applyLight('twilight'); deckLights(.6, t); const z = lt * 1.5; ship.position.set(0, 0, z);
  put(CHARS.boon, shipBody, { p: [2.1, DECK + .7, -4.3], ry: -100, sit: true, seat: .7, ex: 'sleepy', blink: blinkAt(t, 5) });
  const u = U(lt, 1.3, eIO); camW([11, 4.0, 9 + z], [0, 4, -2 + z], [17, 16, 17 + z], [0, 3, -3 + z], u, 42);
  Wd.setShadowFocus(0, 3, z, 14);
});
// B12 shift change at the hatch: arc
S('B12', 18.06, 'cut', (lt, t) => {
  Wd.applyLight('twilight'); deckLights(.75, t); const kai = CHARS.kai, noi = CHARS.noi;
  const kw = clamp(lt / .9); const kz = lerp(.6, 2.2, kw); const ky = DECK - Math.max(0, lt - .95) * 1.7;
  put(kai, shipBody, { p: [-.25, ky, kz], ry: 10, walk: lt < .95 ? { ph: lt * 10 } : null, ex: 'sleepy', blink: blinkAt(t, 3) });
  const ny = Math.min(DECK, DECK - 1.2 + lt * 1.6); const nz = lt < .75 ? 2.7 : lerp(2.7, 1.2, clamp((lt - .75) / 1.0));
  put(noi, shipBody, { p: [.35, ny, nz], ry: 170, walk: lt > .75 ? { ph: lt * 10 } : null, ex: 'neutral', blink: blinkAt(t, 4), hR: lt > .6 && lt < 1.4 ? [.3, .9, .2] : null });
  const c = [0, DECK + .9, 2.0]; const u = U(lt, 1.7, eSine); camS(orbS(c, 4.9, lerp(150, 118, u), lerp(1.3, .7, u)), [-.1, DECK + .7, 1.9], [0, 0, 0], [0, 0, 0], 0, 50);
  Wd.setShadowFocus(...shipPt(0, DECK, 1.8).toArray(), 6);
});
// B13 Tim hates the night watch: fast push-in on a yawn
const TIMP = [.6, DECK, -5.5];
S('B13', 19.77, 'dis', (lt, t) => {
  Wd.applyLight('night'); deckLights(1, t); const tim = CHARS.tim;
  const yw = sstep(1.0, 1.35, lt) * (1 - sstep(2.2, 2.6, lt));
  put(tim, shipBody, { p: TIMP, ry: 195, ex: yw > .3 ? 'yawn' : 'sleepy', blink: false, head: [-6 - 12 * yw, 0, 4], lean: -6 * yw,
    hL: [-.3 - .05 * yw, .02 + 1.05 * yw, .06 + .1 * yw], hR: [.3 + .05 * yw, .02 + 1.05 * yw, .06 + .1 * yw], pL: [-.8, .2, -.5], pR: [.8, .2, -.5] });
  const u = U(lt, 1.3, eOut); camS([-.4, DECK + 1.5, -9.0], [.6, DECK + 1.0, -5.5], [.3, DECK + 1.28, -7.15], [.6, DECK + 1.12, -5.5], u, 38); dof(.8);
  moonAt(-.25, .22); Wd.setShadowFocus(...shipPt(.6, DECK, -5.5).toArray(), 5);
});
// B14 Boon leans in from the dark (whip)
S('B14', 22.67, 'whip', (lt, t) => {
  Wd.applyLight('night', { hemiI: 1.3 }); deckLights(1, t); const boon = CHARS.boon;
  const inK = eOut(clamp(lt / .45));
  put(boon, shipBody, { p: [lerp(2.6, 1.9, inK), DECK, -4.65], ry: -125, side: lerp(-16, 0, inK), lean: 8, ex: 'sly', talk: talkAt(t), blink: blinkAt(t, 5), head: [6, 0, -6], hR: [.08, .82, .38], pR: [.8, -.5, -.6] });
  scene.updateMatrixWorld(); const L = V(); boon.hc.localToWorld(L.set(0, -.4, .6)); Wd.pts[2].position.copy(L); Wd.pts[2].intensity = .45; Wd.pts[2].color.set('#ffb35a');
  const u = U(lt, 1.74, eOut), c14 = [1.85, DECK + 1.02, -4.65]; camS(orbS(c14, lerp(3.2, 2.15, u), lerp(-168, -132, u), lerp(.6, .42, u)), c14, [0, 0, 0], c14, 0, 38); dof(.8);
  Wd.setShadowFocus(...shipPt(2.5, DECK, -4.8).toArray(), 5);
});
// B15 Boon mimes hugging a glass, Tim listens (orbit two-shot)
S('B15', 24.41, 'cut', (lt, t) => {
  Wd.applyLight('night'); deckLights(1, t); const boon = CHARS.boon, tim = CHARS.tim;
  const h = hold(boon, 0, { f: .4 });
  put(boon, shipBody, { p: [1.6, DECK, -4.7], ry: -75, ex: lt > .8 ? 'wink' : 'sly', talk: talkAt(t), blink: blinkAt(t, 5), lean: 6, ...h });
  put(tim, shipBody, { p: TIMP, ry: 15, ex: 'sleepy', blink: blinkAt(t, 1), head: [0, 25, 0] });
  const c = [1.1, DECK + .95, -5.1]; const u = U(lt, 1.75, eSine); camS(orbS(c, lerp(3.6, 3.0, u), lerp(-42, 2, u), lerp(.6, .4, u)), c, [0, 0, 0], c, 0, 40); dof(.4);
  Wd.setShadowFocus(...shipPt(1.4, DECK, -5).toArray(), 5);
});
// B16 macro: warm glass on Tim's chest, sand flows faster
S('B16', 26.16, 'dis', (lt, t) => {
  Wd.applyLight('night'); deckLights(1, t); const tim = CHARS.tim;
  const k = sstep(.2, 1.2, lt) * .85; const h = hold(tim, k, { f: .3 + lt * .09 });
  put(tim, shipBody, { p: TIMP, ry: 195, ex: 'happy', blink: false, head: [16, 0, 0], ...h });
  grains.visible = true; Wd.updateGrains(grains, HG.tim, t, 1 + k * 3);
  const gw = V(); HG.tim.getWorldPosition(gw); const fw = shipPt(Math.sin(195 * D2R), 0, Math.cos(195 * D2R)).sub(shipPt(0, 0, 0)); const sd = V(fw.z, 0, -fw.x);
  Wd.pts[2].position.copy(gw).addScaledVector(fw, .5).add(V(0, .1, 0)); Wd.pts[2].intensity = .55 * k + .05; Wd.pts[2].color.set('#ff9a3a');
  const u = U(lt, 1.9, eOut); look(gw.clone().addScaledVector(fw, lerp(1.6, .8, u)).addScaledVector(sd, lerp(.45, .12, u)).add(V(0, lerp(.5, .26, u), 0)), gw.clone().add(V(0, .14, 0)), 34); dof(.9);
  Wd.setShadowFocus(...gw.toArray(), 4);
});
// B17-B19 every night, a little (moon phases), three fast angles
const night = (id, t0, ph, seed, camf) => S(id, t0, 'dis', (lt, t) => {
  Wd.applyLight('night'); deckLights(1, t); Wd.drawMoon(ph); const tim = CHARS.tim;
  const h = hold(tim, .75, { f: .5 }); put(tim, shipBody, { p: TIMS, ry: 165 + seed * 8, sit: true, seat: .5, ex: seed === 1 ? 'happy' : seed === 2 ? 'sneaky' : 'calm', blink: blinkAt(t, seed), head: [10, 0, seed * 3], ...h });
  glowAt(tim, .4); camf(lt); dof(.55); Wd.setShadowFocus(...shipPt(1, DECK, -5.2).toArray(), 5);
});
const TH_S = DECK + .5 + .76; // Tim sitting head height
night('B17', 28.14, .22, 1, lt => { const c = [1.0, DECK + 1.0, -5.2]; const u = U(lt, 1.6, eSine); camS(orbS(c, lerp(2.6, 2.1, u), lerp(215, 175, u), lerp(.5, .25, u)), [1.0, DECK + 1.05, -5.25], [0, 0, 0], [0, 0, 0], 0, 38); moonAt(.3, .25); });
night('B18', 29.51, .5, 2, lt => { const u = U(lt, 1.2, eOut); camS([2.9, DECK + .35, -6.6], [1.0, DECK + 1.05, -5.25], [2.15, DECK + .55, -6.25], [1.0, DECK + 1.1, -5.25], u, 40); moonAt(-.3, .2); });
night('B19', 30.51, .8, 3, lt => { const u = U(lt, 1.2, eOut); camS([1.3, DECK + 5.6, -6.2], [1.0, DECK + .8, -5.2], [1.15, DECK + 3.0, -5.95], [1.0, DECK + .9, -5.2], u, 40); moonAt(.05, .32); });
// B20-B22 the other boys do it too
S('B20', 31.52, 'whip', (lt, t) => {
  Wd.applyLight('night'); deckLights(1, t); const c = CHARS.kai; const h = hold(c, .75, { f: .5 });
  put(c, shipBody, { p: [-2.4, DECK + .7, -2.6], ry: 158, sit: true, seat: .7, ex: 'sneaky', blink: blinkAt(t, 6), head: [8, -14, 0], ...h }); glowAt(c, .38);
  const u = U(lt, 1.2, eOut); camS([-.7, DECK + 1.9, -5.4], [-2.3, DECK + 1.3, -2.6], [-1.6, DECK + 1.6, -4.0], [-2.35, DECK + 1.35, -2.6], u, 38); dof(.7);
  Wd.setShadowFocus(...shipPt(-2.3, DECK, -2.6).toArray(), 5);
});
S('B21', 32.73, 'cut', (lt, t) => {
  Wd.applyLight('night'); deckLights(1, t); const c = CHARS.noi; const h = hold(c, .75, { f: .5 });
  put(c, shipBody, { p: [.75, DECK, -1.15], ry: 162, ex: 'sneaky', blink: blinkAt(t, 7), head: [-2, 0, 0], ...h }); glowAt(c, .28);
  const u = U(lt, 1.0, eOut); camS([2.0, DECK + 1.0, -4.3], [.8, DECK + 1.05, -1.15], [1.5, DECK + 1.2, -3.15], [.8, DECK + 1.15, -1.15], u, 38); dof(.7);
  Wd.setShadowFocus(...shipPt(.7, DECK, -1.2).toArray(), 5);
});
S('B22', 33.73, 'cut', (lt, t) => {
  Wd.applyLight('night'); deckLights(1, t);
  const set = [['pom', [-.3, DECK + .3, 1.78], 188, true, .3], ['kai', [-2.4, DECK + .7, -2.6], 158, true, .7], ['noi', [.75, DECK, -1.15], 162, false, 0]];
  set.forEach(([id, p, ry, sit, seat], i) => { const c = CHARS[id]; const h = hold(c, .75, { f: .5 }); put(c, shipBody, { p, ry, sit, seat, ex: 'sneaky', blink: blinkAt(t, 8 + i), head: [8, i ? 12 : -8, 0], ...h }); });
  glowAt(CHARS.pom, .35);
  const u = U(lt, 1.5, eIO); camS([-.35, DECK + 1.0, .45], [-.3, DECK + .85, 1.78], [-1.1, DECK + 5.6, -8.6], [-.75, DECK + .3, -.6], u, lerp(40, 48, u)); dof(.6 * (1 - u));
  Wd.setShadowFocus(...shipPt(-.5, DECK, -.8).toArray(), 7);
});
// B23 Tim: "everyone?!" snap push-in
S('B23', 35.41, 'cut', (lt, t) => {
  Wd.applyLight('night'); deckLights(1, t); const tim = CHARS.tim; const h = hold(tim, .3, { f: .5 });
  const jump = Math.sin(clamp(lt / .3) * Math.PI) * .07;
  put(tim, shipBody, { p: [TIMS[0], TIMS[1] + jump, TIMS[2]], ry: 172, sit: true, seat: .5, ex: 'shocked', talk: talkAt(t), sweat: lt > .15, head: [-6, 0, 0], ...h });
  const u = U(lt, .55, eOut); camS([.85, DECK + 1.15, -8.2], [1.0, DECK + 1.15, -5.2], [.9, DECK + 1.2, -6.75], [1.0, DECK + 1.12, -5.2], u, 38); dof(.8);
  Wd.setShadowFocus(...shipPt(1, DECK, -5.2).toArray(), 4);
});
// B24 no signposts at sea: floating '?' sign, crane up high
S('B24', 36.77, 'whip', (lt, t) => {
  Wd.applyLight('twilight'); deckLights(.8, t); const z = lt * 1.6; ship.position.set(0, 0, z);
  signpost.visible = true; const sp = [9, 0, 40]; signpost.position.set(sp[0], Wd.waveH(sp[0], sp[2], t) - .2, sp[2]); signpost.rotation.set(Math.sin(t * 1.3) * .08, -.5, Math.sin(t * 1.1 + 1) * .1);
  const u = U(lt, 2.6, eIO); camW([13.2, 1.5, 46.5], [9, 1.9, 40], [34, 30, 76], [0, 3, z], u, 40); moonAt(.2, .25); Wd.setShadowFocus(0, 3, z, 18);
});
// cabin helpers
function cabinLights(dawn = false) { cabin.visible = true; ship.visible = false; Wd.drawWindow(dawn ? 'dawn' : 'night');
  Wd.lanternOn(CB.lantern, 1); scene.updateMatrixWorld(); const cw = V(); CB.candle.localToWorld(cw.set(0, .3, 0)); Wd.pts[0].position.copy(cw); Wd.pts[0].intensity = 1.3; Wd.pts[0].color.set('#ffb35a');
  const lw = V(); CB.lantern.localToWorld(lw.set(0, .16, 0)); Wd.pts[1].position.copy(lw); Wd.pts[1].intensity = 1.7; Wd.pts[1].color.set('#ffc070'); }
// B25 captain plots position: arc around the table
S('B25', 39.96, 'dis', (lt, t) => {
  Wd.applyLight('night', { sunI: .3, hemiI: .9 }); cabinLights(); Wd.drawMap(1); Wd.drawSlate(0);
  const cap = CHARS.cap; const st = Math.floor(lt * 2.4); const dvp = Wd.mapToTable(150 + (st % 6) * 70, 335 + Math.sin(st) * 20); CB.div.position.set(dvp[0], dvp[1] + .21, dvp[2]); CB.div.rotation.y = st * .5;
  CB.tokA.position.set(...Wd.mapToTable(...Wd.MAPC.routeEnd)); CB.tokB.visible = false;
  put(cap, cabin, { p: [-.25, 0, -1.55], ry: 0, lean: 12, ex: 'determined', blink: blinkAt(t, 9), head: [10, 0, 0] });
  scene.updateMatrixWorld(); const dw = V(); CB.div.localToWorld(dw.set(0, 0, 0)); pose(cap, { p: [-.25, 0, -1.55], lean: 12, ex: 'determined', blink: blinkAt(t, 9), head: [12, 0, 0], hR: toTorso(cap, dw), hL: [-.3, .35, .4], pR: [.8, -.2, -.6] });
  const c = [-.2, 1.25, -1.0]; const u = U(lt, 1.8, eSine); camC(orbS(c, lerp(2.5, 2.0, u), lerp(40, 8, u), lerp(1.0, .55, u)), c, [0, 0, 0], c, 0, 40); dof(.4);
  Wd.setShadowFocus(...cabin.position.clone().add(V(0, 1, -.5)).toArray(), 4);
});
// B26 speed x time = position: chalk slate
S('B26', 41.79, 'cut', (lt, t) => {
  Wd.applyLight('night', { sunI: .3, hemiI: .9 }); cabinLights(); Wd.drawMap(1); Wd.drawSlate(clamp((t - 41.85) / 1.5));
  CB.tokA.position.set(...Wd.mapToTable(...Wd.MAPC.routeEnd)); CB.tokB.visible = false; CB.div.position.set(.36, 1.03, .52); CB.div.rotation.set(0, 0, 1.4);
  const u = U(lt, 1.95, eOut); camC([1.72, 3.0, 2.1], [.74, 1.0, -.2], [.72, 2.0, .72], [.88, 1.02, -.27], u, 46, lerp(-14, 0, u)); dof(.3);  // follows the slate (moved up/left off the table edge)
  Wd.setShadowFocus(...cabin.position.clone().add(V(0, 1, -.5)).toArray(), 4);
});
// B27 and all time comes from that glass: fast crane down onto it
S('B27', 43.74, 'whip', (lt, t) => {
  Wd.applyLight('night'); deckLights(1, t); Wd.setSand(D.glass, .5);
  const u = U(lt, 2.2, eOut); camS([.2, DECK + 4.2, -3.6], [1.75, DECK + .9, -6.6], [1.25, DECK + 1.28, -7.55], [1.75, DECK + 1.1, -6.6], u, 38); dof(.8 * u);
  grains.visible = u > .6; if (grains.visible) Wd.updateGrains(grains, D.glass, t, 1); Wd.setShadowFocus(...shipPt(1.75, DECK, -6.6).toArray(), 4);
});
// B28 captain: two more days (low angle push-in)
S('B28', 46.94, 'cut', (lt, t) => {
  Wd.applyLight('night', { sunI: .3, hemiI: .95 }); cabinLights(); Wd.drawMap(1); Wd.drawSlate(1);
  CB.tokA.position.set(...Wd.mapToTable(...Wd.MAPC.routeEnd)); CB.tokB.visible = false; CB.div.position.set(.6, 1.03, .45); CB.div.rotation.set(0, 0, 1.4);
  const cap = CHARS.cap; put(cap, cabin, { p: [-.25, 0, -1.55], ry: 0, lean: 6, ex: 'confident', talk: talkAt(t), blink: blinkAt(t, 9), head: [-8, 0, 0] }); scene.updateMatrixWorld(); const mp = V(...Wd.mapToTable(...Wd.MAPC.routeEnd)).add(V(0, .04 + Math.max(0, Math.sin(t * 9)) * .05, 0)); CB.table.localToWorld(mp);
  pose(cap, { p: [-.25, 0, -1.55], ry: 0, lean: 6, ex: 'confident', talk: talkAt(t), blink: blinkAt(t, 9), head: [-8, 0, 0], hR: toTorso(cap, mp), pR: [.8, -.3, -.5], hL: [-.34, .3, .1] });
  const u = U(lt, 2.2, eOut); camC([1.75, .82, 2.05], [-.1, 1.28, -1.5], [.36, 1.02, .72], [-.25, 1.36, -1.5], u, 42, lerp(8, 0, u)); dof(.5);
  Wd.setShadowFocus(...cabin.position.clone().add(V(0, 1, -.5)).toArray(), 4);
});
// B29 top-down chart: the real position is further ahead (rotating rise)
S('B29', 49.16, 'dis', (lt, t) => {
  Wd.applyLight('night', { sunI: .3, hemiI: .95 }); cabinLights(); const k = sstep(49.5, 51.0, t); Wd.drawMap(1, true, k);
  const A = Wd.MAPC.routeEnd, B = Wd.MAPC.real; CB.tokA.position.set(...Wd.mapToTable(...A)); CB.tokB.visible = true; CB.tokB.position.set(...Wd.mapToTable(lerp(A[0], B[0], k), lerp(A[1], B[1], k)));
  CB.div.position.set(.15, 1.03, .55); CB.div.rotation.set(0, 0, 1.4);
  const mc = Wd.mapToTable(320, 420); mc[2] += CB.table.position.z; const u = U(lt, 2.57, eOut);
  camC([mc[0] - .12, 1.03 + 1.0, mc[2] + .38], [mc[0], 1.0, mc[2] - .02], [mc[0], 1.03 + 2.1, mc[2] + .2], [mc[0], 1.0, mc[2] - .05], u, 40, lerp(-55, 0, u)); Wd.setShadowFocus(...cabin.position.clone().add(V(0, 1, -.5)).toArray(), 3);
});
// B30 that night the bell had not rung eight: 7th ring in fog (52.4), tally 7
S('B30', 51.73, 'whip', (lt, t) => {
  Wd.applyLight('nightFog', { fogN: 5, fogF: 45 }); deckLights(1, t); Wd.WAVE.amp = .5; D.tally.visible = true; Wd.drawTally(7);
  const tim = CHARS.tim; const pull = t < 52.2 ? 0 : t < 52.4 ? sstep(52.2, 52.4, t) : Math.exp(-(t - 52.4) * 2.5) * Math.cos((t - 52.4) * 9);
  Wd.setBell(D.bell, pull * .2, pull * .6);
  put(tim, shipBody, { p: BP, ry: BRY, ex: 'sleepy', blink: blinkAt(t, 1) });
  scene.updateMatrixWorld(); const re = V(); D.bell.userData.clapper.localToWorld(re.set(0, -1.17, 0)); pose(tim, { p: BP, ry: BRY, ex: 'sleepy', blink: blinkAt(t, 1), hL: toTorso(tim, re), pL: [-.8, -.5, -.4], head: [-10, -8, 0] });
  const c = [-1.25, DECK + 1.35, -6.4]; const u = U(lt, 2.6, eSine); camS(orbS(c, lerp(3.4, 2.5, u), lerp(-38, 8, u), lerp(.5, .1, u)), c, [0, 0, 0], c, 0, 40); dof(.4);
  Wd.setShadowFocus(...shipPt(-1.4, DECK, -6.6).toArray(), 5);
});
// B31 build-up silence: the bow glides through fog toward the rocks (camera rides along)
S('B31', 54.33, 'dis', (lt, t) => {
  Wd.applyLight('nightFog', { fogN: 3, fogF: 55 }); deckLights(1, t); Wd.WAVE.amp = .4; const z = lt * 1.4; ship.position.set(0, 0, z);
  reef.visible = true; reef.position.set(0, 0, 32); reef.rotation.y = 0;
  const u = U(lt, 1.95, eSine); camW([-1.3, 4.5, 9.0 + z], [0, 3.0, 30 + z], [-.9, 4.8, 11.0 + z], [0, 2.7, 31 + z], u, 42); Wd.setShadowFocus(0, 3, 12 + z, 14);
});
// B32 Tim hears something: snap push-in
S('B32', 56.28, 'cut', (lt, t) => {
  Wd.applyLight('nightFog', { fogN: 3, fogF: 45 }); deckLights(1, t); Wd.WAVE.amp = .4; const tim = CHARS.tim;
  const turn = sstep(.35, .8, lt); Wd.setBell(D.bell, Math.sin(t * 2) * .03, Math.sin(t * 2.3) * .06);
  put(tim, shipBody, { p: [-1.0, DECK, -5.6], ry: lerp(-80, -8, turn), ex: lt < .4 ? 'sleepy' : 'worried', blink: false, head: [-4, lerp(-10, 0, turn), 0], sweat: lt > .9 });
  const u = U(lt, 1.1, eOut); camS([-.4, DECK + 1.2, -2.7], [-1.0, DECK + 1.2, -5.6], [-.6, DECK + 1.22, -4.0], [-1.0, DECK + 1.12, -5.6], u, 38); dof(.8);
  Wd.setShadowFocus(...shipPt(-1, DECK, -5.6).toArray(), 5);
});
// B33 the hull meets the rock: low waterline view, rock rushing in
S('B33', 57.57, 'cut', (lt, t) => {
  Wd.applyLight('nightFog', { fogN: 3, fogF: 60 }); deckLights(1, t); Wd.WAVE.amp = .4;
  const z = 8.2 + lt * 2.2; ship.position.set(0, 0, z); reef.visible = true; reef.position.set(0, 0, 26); reef.rotation.y = 0;
  const u = U(lt, .85, eIO); camW([13.5, 1.3, 19.6], [0, 1.6, 21.2], [10.6, 1.8, 23.2], [0, 1.6, 22.6], u, 40);
  Wd.setShadowFocus(0, 2, z + 10, 12);
});
// B34 impact (58.45): wide, spray, shake
S('B34', 58.40, 'cut', (lt, t) => {
  Wd.applyLight('nightFog', { fogN: 3, fogF: 60 }); deckLights(1, t); Wd.WAVE.amp = .4;
  const hit = clamp((t - 58.45) / .35); const z = 10 + lt * 1.3 - eOut(hit) * .4; ship.position.set(0, eOut(hit) * .35, z); shipBody.rotation.set(-.08 * eOut(hit), 0, .14 * eOut(hit) + Math.sin(t * 9) * .02 * (1 - hit)); shipBody.position.set(0, 0, 0);
  reef.visible = true; reef.position.set(0, 0, 26); reef.rotation.y = 0;
  SH.a = t > 58.45 ? 1.5 * Math.exp(-(t - 58.45) * 2.2) : 0; spray(t - 58.45, shipPt(0, -.2, 12.5));
  const u = U(lt, 1.3, eOut); camW([16, 2.4, 27], [0, 3.0, 21], [20, 4.6, 32], [0, 3.2, 21.5], u, 40); Wd.setShadowFocus(0, 2, 20, 14);
});
// B35 sunrise: stuck on the reef, crew on the rock, captain facepalm (orbit)
const ROCKT = .62;
S('B35', 59.72, 'sweep', (lt, t) => {
  Wd.applyLight('sunrise'); Wd.WAVE.amp = .5; ship.position.set(0, -.6, 0); shipBody.rotation.set(-.07, 0, .15); shipBody.position.set(0, 0, 0); reef.visible = true; reef.position.set(0, 0, 13);
  crewRock.visible = true; crewRock.position.set(8.2, .02, -3);
  const cast = [['cap', [7.5, ROCKT, -3.6], 40, 'sad'], ['tim', [8.5, ROCKT, -2.3], 60, 'worried'], ['boon', [9.4, ROCKT, -3.5], 45, 'calm'], ['kai', [7.6, ROCKT, -2.2], 70, 'sad'], ['noi', [9.3, ROCKT, -2.0], 40, 'calm'], ['pom', [8.4, ROCKT, -4.3], 55, 'worried']];
  cast.forEach(([id, p, ry, ex], i) => { const c = CHARS[id]; put(c, scene, { p, ry, ex, blink: blinkAt(t, 10 + i) });
    if (id === 'cap') pose(c, { p, ry, ex: 'sad', head: [20, 0, 0], hR: [.04, 1.12, .42], pR: [.8, -.6, -.2], blink: true }); });
  const c = [8.4, 1.3, -3.0]; const u = U(lt, 1.86, eSine); camW(orbW(c, lerp(8.2, 6.6, u), lerp(78, 48, u), lerp(1.4, .8, u)), c, [0, 0, 0], c, 0, 40);
  Wd.setShadowFocus(6, 1, -2, 14);
});
// B36 logbook: "อุ่นระฆัง" = doing it early
S('B36', 61.58, 'dis', (lt, t) => {
  Wd.applyLight('sunrise', { sunI: 1.4, hemiI: 1.5 }); cabinLights(true); Wd.drawMap(1); CB.tokA.visible = false; CB.tokB.visible = false;
  CB.log.visible = true; const k = clamp((t - 61.65) / 2.3); Wd.drawLog(k);
  const qx = k < .62 ? lerp(.05, .45, k / .62) : lerp(.1, .4, (k - .62) / .38), qz = k < .62 ? -.05 + Math.sin(t * 30) * .01 : .1 + Math.sin(t * 30) * .01;
  const qa = sstep(.92, 1, k); CB.quill.position.set(qx + qa * .5, .05 + qa * .1, qz + qa * .25); CB.quill.rotation.set(-.5, 0, -.6);
  const lc = [0, 1.05, -.4]; const u = U(lt, 3.25, eOut); camC([lc[0] - .8, lc[1] + 1.6, lc[2] + 1.55], [lc[0] + .1, lc[1], lc[2]], [lc[0] + .22, lc[1] + 1.3, lc[2] + .95], [lc[0] + .22, lc[1], lc[2] - .02], u, 40, lerp(-12, 0, u)); dof(.3);
  Wd.setShadowFocus(...cabin.position.clone().add(V(0, 1, -.4)).toArray(), 3);
});
// B37 final: Tim on a crate on the rock with his glass; fast pull back to the stranded brig
S('B37', 64.87, 'dis', (lt, t) => {
  Wd.applyLight('sunrise'); Wd.WAVE.amp = .5; ship.position.set(0, -.6, 0); shipBody.rotation.set(-.07, 0, .15); shipBody.position.set(0, 0, 0); reef.visible = true; reef.position.set(0, 0, 13);
  crewRock.visible = true; crewRock.position.set(8.2, .02, -3);
  Wd.rockCrate.visible = true; Wd.rockCrate.position.set(8.6, ROCKT + .2, -2.4); const tim = CHARS.tim; const h = hold(tim, 0, { f: .3 + lt * .03 });
  put(tim, scene, { p: [8.6, ROCKT + .4, -2.4], ry: -70, sit: true, seat: .4, ex: lt < 2.2 ? 'sad' : 'calm', blink: blinkAt(t, 1), head: [16, 0, 0], ...h });
  const boon = CHARS.boon; put(boon, scene, { p: [9.5, ROCKT, -3.3], ry: -95, ex: 'calm', blink: blinkAt(t, 5), hL: [-.15, .5, .35], hR: [.22, 1.0, -.1] });
  grains.visible = lt < 1.8; if (grains.visible) Wd.updateGrains(grains, HG.tim, t, 1);
  const u = U(lt, 4.6, eIO); camW([7.0, 1.75, -1.75], [8.6, 1.55, -2.4], [22, 7.5, 13], [5.5, 2.2, -2.2], u, 38); dof(.6 * (1 - u));
  Wd.setShadowFocus(5, 1, -2, 16);
});

export function initShots(timing) {
  TM.env = timing.env; for (const id of Object.keys(CHARS)) HG[id] = Wd.makeSandglass(.4); // one hand-held prop per cast member (hold())
  for (let i = 0; i < SHOTS.length; i++) SHOTS[i].t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : timing.end;
}
export function runShot(sh, t) { reset(t); sh.fn(t - sh.t0, t); }

// COVER (not in the timeline): worried Tim with his glowing glass under the bell
export const COVER = { id: 'COVER', t0: 0, fn: (lt, t, o = {}) => {
  Wd.applyLight('nightFog', { fogN: 4, fogF: 45 }); deckLights(1, t); Wd.WAVE.amp = .4; const tim = CHARS.tim;
  Wd.setBell(D.bell, .12, .3); D.tally.visible = true; Wd.drawTally(7);
  const h = hold(tim, .9, { f: .55 }); put(tim, shipBody, { p: [-1.0, DECK, -5.6], ry: o.ry ?? -14, ex: 'worried', blink: false, head: [o.hx ?? -8, o.hy ?? -4, 0], sweat: true, ...h });
  glowAt(tim, .35);
  const c = o.cam || [-1.75, DECK + .85, -2.6], g = o.tgt || [-1.25, DECK + 1.75, -5.85];
  camS(c, g, c, g, 0, o.fov || 46); dof(.4); Wd.setShadowFocus(...shipPt(-1, DECK, -5.6).toArray(), 5);
} };

// BENCH (dev only): the whole cast like a group photo (rows of <= 3 on risers), to check the Flow sprites, faces and sizes
// node src/render.js bench out/bench.jpg '{"ry":0,"light":"dusk"}'  (ry -45 = Q view, -90 = S, 180 = B)
let benchFloor = null;
export const BENCH = { id: 'BENCH', t0: 0, fn: (lt, t, o = {}) => {
  Wd.applyLight(o.light || 'dusk'); ship.visible = false; Wd.WAVE.amp = .2;
  if (!benchFloor) { benchFloor = group({ parent: scene }); }
  benchFloor.clear(); benchFloor.visible = true;
  const ids = Object.keys(CHARS), n = ids.length, gap = .8, per = n <= 3 ? n : Math.ceil(n / Math.ceil(n / 3)), rows = Math.ceil(n / per);
  const ex = o.ex || ['neutral', 'sly', 'confident', 'sneaky', 'happy', 'shocked', 'worried', 'calm', 'sad'];
  const wood = toon('#d9b88a');
  for (let r = 0; r < rows; r++) { const k = rows - 1 - r, y = k * 1.35, z = -k * 1.1; mesh(new THREE.BoxGeometry(per * gap + .5, y + .3, 1.0), wood, { p: [0, (y - .3) / 2, z], cast: false, parent: benchFloor }); }
  ids.forEach((id, i) => { const r = Math.floor(i / per), k = rows - 1 - r, inRow = Math.min(per, n - r * per), j = i - r * per;
    put(CHARS[id], scene, { p: [(j - (inRow - 1) / 2) * gap, k * 1.35, -k * 1.1], ry: o.ry ?? 0, ex: ex[i % ex.length], head: [0, 0, 0] }); });
  const d = Math.max(4.5, (per * gap / 2 + .35) / Math.tan(11 * D2R)), cy = ((rows - 1) * 1.35 + 1.25) / 2;
  const c = o.cam || [0, cy + .4, d], g = o.tgt || [0, cy, -(rows - 1) * .55]; camW(c, g, c, g, 0, o.fov || 40);
  Wd.setShadowFocus(0, cy, 0, 4);
} };
