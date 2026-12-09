// STARTER story file. Copy it to story/shots.js and rewrite it for the new story (or run it as is:
//   SHOTS=./templates/shots-starter.js node render.js review out/starter ).
// One S(t0, t1, { build(G), update(t, lt, s) }) per shot. build() runs when the shot starts and returns the things update() moves.
// t = clip seconds, lt = seconds since the shot started. Times come from story/tl.json through at(k) = start of phrase k.
import { THREE, lookCam, focusOn, camKeys, clamp, lerp, ease, eOut, camera, rng } from '../core3.js';
import { walk, stand, sit, hover, place, Batch, stool } from '../kit.js';
import { person, giantP, flyer, PAPER, fanGeo, poly, smooth } from '../paper.js';
import { soi, roofs, sky, clouds, moon, TXT } from '../soi.js';

// texts painted on the set (the arch over the soi and the blue rule sign): set them before the first soi() call
Object.assign(TXT, { arch: 'ซอยว่าวนก ๗', ruleHead: 'กฎของว่าวนก', ruleNo: 'ข้อ ๑', rule1: 'ห้ามตัดเชือก', rule2: 'ก่อนมันเลือกคุณ' });

const PH = window.TL.ph, END = window.TL.end, PI = Math.PI, _v = new THREE.Vector3();
const at = (k) => k >= PH.length ? END : Math.max(0, +(PH[k][1] - .08).toFixed(2));     // cut 0.08 s before phrase k is spoken
export const HUD = { t0: at(30), t1: at(56), title: 'คืนว่าวเลือก', rule: ['กฎ', 'ห้ามตัดเชือก · ก่อนมันเลือกคุณ'], times: [[at(30), '23:59'], [at(34), '00:00'], [at(40), '02:41']], icon: false };
export const COVER = { t: at(56) + 1.2, pill: 'คืนที่ว่าวเลือกคุณ', l1: 'โลกที่มี', l2: 'ว่าวนก', y: 940 };
export const SHOTS = [];
const S = (a, b, o) => { const u = o.update; o.update = (t, lt, s) => { soi().tick(t); PAPER.t = t; u(t, lt, s); }; SHOTS.push(Object.assign({ t0: a, t1: b }, o)); };
// camera: keys = [[localTime, position, lookAt, fov], ...]; ap = depth-of-field strength (0 = everything sharp)
function ck(keys, lt, ap = 0, shake = .004) { const T = camKeys(keys, lt, shake); focusOn(camera.position.distanceTo(_v.set(...T)), ap); return T; }
// the 3D world. mode: day | morn | dusk | night | silver | dead | dawn. The paper tint follows the light of the scene.
const TINT = { day: '#ffffff', morn: '#fff3e6', dusk: '#ffdcd6', night: '#a9b2f0', silver: '#cfdcff', dead: '#98a4ec', dawn: '#ffe9df' };
function world(G, mode, o = {}) { PAPER.tint.set(o.tint || TINT[mode]); const w = soi(), night = mode === 'night' || mode === 'silver' || mode === 'dead'; w.setNight(o.lit ?? night); G.add(w.G); const r = roofs(); G.add(r.G); r.bulbs.visible = !!(o.lit ?? night); const sk = sky(G, mode, o); if (o.moon) moon(G, o.moon === true ? [-150, 330, -560] : o.moon, o.moonR || 30); if (o.cl) clouds(G, o.cl, o.clCol || '#ffffff'); return { w, sk, r }; }
const RY = soi().home.y;          // height of the hero's rooftop (the roof spans x 4.6-13.6, z about -36.5 to -32.3)
const GD = { sat: 1.12, exp: 1.0, bloom: .25 }, GN = { sat: 1.18, exp: 1.12, bloom: .6, thr: 1.0 };

// ---------- cast: every character gets its own shirt pattern (stripe | dot | check | zig | diamond | leaf | plain) ----------
const CAST = {
  you: { s: .9, shirt: '#3f8fd0', pants: '#33364a', shorts: true, hairStyle: 'tuft', pat: 'zig', ps: .07 },
  gran: { s: .95, wide: 1.15, shirt: '#ffe27a', shirt2: '#f2b63a', pants: '#6a5a8a', hair: '#d9d9de', hairStyle: 'bun', apron: '#fff3d6', glasses: 1, pat: 'leaf', ps: .08 },
  kid: { s: .66, shirt: '#8ff0c2', pants: '#e8544a', shorts: true, hairStyle: 'pig', pat: 'dot', ps: .06 },
  man: { s: 1, shirt: '#f6c9d6', shirt2: '#e58fb0', pants: '#3a4a5a', long: 1, hairStyle: 'short', cap: '#2f7f6f', pat: 'stripe', ps: .06 },
};
const P = (G, key, x, y, z, ry = 0, ex) => { const p = person(G, Object.assign({}, CAST[key], ex)); p.root.position.set(x, y, z); p.root.rotation.y = ry; stand(p); return p; };

// ---------- an ORIGINAL paper creature: a kite-bird made of layered patterned pieces (side view, +x = head) ----------
const KITE = [['#ff8a5c', '#ffd45e', '#2f7f6f'], ['#7fd6ff', '#ffffff', '#e8544a'], ['#b69cff', '#ffe27a', '#33364a'], ['#8ff0c2', '#ff8fc0', '#3f6fd0']];
function kiteBird(G, o = {}) { const [c1, c2, c3] = KITE[(o.seed ?? 0) % KITE.length];
  return flyer(G, (cd, pm) => {
    const wing = fanGeo(0, 0, smooth([[.06, .1], [-.08, .46], [-.34, .56], [-.3, .3], [-.52, .26], [-.36, .06]], 5, false));
    const tails = [-1, 1].map(k => cd.add(poly([[0, .02], [-.5, .05 + k * .05], [-.56, k * .05], [0, -.02]]), pm({ c1: c3, c2: c2, pat: 'stripe', ps: .06, pk: 1, layer: 0 }), -.3, k * .02));
    const wB = cd.add(wing, pm({ c1: c2, c2: c1, pat: 'fan', ps: .2, pk: .8, layer: 1 }), .02, .03);
    cd.add(poly(smooth([[.36, .0], [.1, .12], [-.32, .03], [-.36, 0], [-.3, -.04], [.1, -.11]], 6)), pm({ c1, c2: c3, pat: 'zig', ps: .09, pk: .55, layer: 2 }));
    cd.add(poly(smooth([[.3, -.03], [.08, -.02], [-.26, -.01], [.08, -.1]], 5)), pm({ c1: '#fffaf0', c2: c2, pat: 'stripe', ps: .03, ang: PI / 2, pk: .8, layer: 3 }), 0, 0, false);
    cd.add(poly([[.34, .035], [.5, 0], [.34, -.03]]), pm({ c1: '#ffb52e', layer: 3, grain: 0 }), 0, 0, false);
    cd.add(new THREE.CircleGeometry(.045, 18), pm({ c1: '#fdfdf6', layer: 5, grain: 0, emis: .5 }), .24, .035, false); cd.add(new THREE.CircleGeometry(.028, 14), pm({ c1: '#16161c', layer: 6, grain: 0 }), .248, .035, false);
    cd.add(new THREE.CircleGeometry(.032, 14), pm({ c1: '#ff9aa8', layer: 4, grain: 0 }), .19, -.03, false);
    const wF = cd.add(wing, pm({ c1: c2, c2: '#ffffff', pat: 'fan', ps: .2, pk: .8, c4: c1, gk: .5, gr: .5, layer: 4 }), .04, .0);
    return (t) => { const a = Math.sin(t * 7); wF.rotation.z = -.25 + a * .55; wB.rotation.z = .1 + a * .4; tails.forEach((m, i) => m.rotation.z = Math.sin(t * 4 + i * 1.3) * .22); };
  }, o);
}
// a creature that floats next to someone's head
function tag(f, t, p, off = [.5, .3, 0], wob = .06) { p.head.getWorldPosition(_v); place(f, _v.x + off[0] + Math.sin(t * 1.1 + f.ph) * wob, _v.y + off[1] + Math.sin(t * 1.7 + f.ph) * wob, _v.z + off[2], p.root.rotation.y + Math.sin(t * .8 + f.ph) * .25, Math.sin(t * 1.3 + f.ph) * .08); f.swim(t); }

// ================= SHOTS (about one sentence each, 2-4 s; this starter has only 8 long ones: split them) =================
// 1 hook: the hero on the roof at dusk, the sky is full of the creatures
S(at(0), at(4), { grade: GD, build(G) { world(G, 'dusk', { lit: 1, keyTgt: [6, RY, -35], shadow: 9, cl: [[-30, 50, -120, 6], [40, 70, -160, 8]], clCol: '#ffd0c0' }); const you = P(G, 'you', 6.1, RY, -35.3, PI);
    const bs = [...Array(9)].map((_, i) => [kiteBird(G, { s: 1.6 + (i % 3) * .5, seed: i }), 3 + (i % 4) * 3 - 5, RY + 3.2 + (i % 3) * 1.6, -44 - (i % 5) * 4, i]); return { you, bs }; },
  update(t, lt, s) { stand(s.you, t); s.you.head.rotation.x = -.5; s.bs.forEach(([f, x, y, z, i]) => hover(f, t, x, y, z, 2.2, .45, i * 1.3, .3));
    ck([[0, [7.6, RY + 2.0, -31.3], [5.6, RY + 2.2, -40], 36], [4, [7.2, RY + 1.85, -31.9], [5.6, RY + 2.5, -40], 36]], lt, .1); } });
// 2 the rule of the world: people walk the soi, each with a creature
S(at(4), at(9), { grade: GD, build(G) { world(G, 'day', { keyTgt: [0, 0, -4], shadow: 22, cl: [[-40, 70, -150, 7], [35, 95, -190, 9]] }); const ps = [['man', -.9, 1, 1], ['gran', 1.0, 2.5, -1], ['kid', .2, -6, 1]].map(([k, x, z, d], i) => [P(G, k, x, 0, z, d > 0 ? 0 : PI), kiteBird(G, { s: .7, seed: i + 1 }), z, d]); return { ps }; },
  update(t, lt, s) { s.ps.forEach(([p, f, z, d]) => { p.root.position.z = z + d * 1.2 * lt; walk(p, lt * 6.2 + z); tag(f, t, p, [d * .1 + .45, .35, 0]); });
    ck([[0, [.6, 1.5, 10.5], [0, 1.9, -6], 36], [5, [.2, 1.7, 8.2], [0, 2.1, -6], 36]], lt, .15); } });
// 3 close-up: one character and its creature (faces are flat: dot eyes, cheeks, small mouth; setFace: normal | happy | shock | sad | talk | sleep)
S(at(9), at(14), { grade: GD, build(G) { world(G, 'day', { keyTgt: [1.5, 0, -14], shadow: 8 }); const k = P(G, 'kid', 1.5, 0, -14, PI * .85); k.setFace('happy'); const f = kiteBird(G, { s: .55, seed: 3 }); return { k, f }; },
  update(t, lt, s) { stand(s.k, t); s.k.head.rotation.set(-.25, .35, 0); s.k.armR.up.rotation.set(-2.2, 0, .5); hover(s.f, t, 1.05, 1.25, -14.5, .22, 1.6, 0, .05);
    ck([[0, [.3, 1.0, -16.6], [1.4, .95, -14], 30], [5, [.55, 1.02, -16.2], [1.4, .95, -14], 30]], lt, .5); } });
// 4 the neighbour on her roof
S(at(14), at(30), { grade: GD, build(G) { world(G, 'dusk', { lit: 1, keyTgt: [6.5, RY, -31.6], shadow: 8 }); const a = P(G, 'gran', 6.5, RY, -31.6, PI + .15); const f = kiteBird(G, { s: 1.2, seed: 0 }); return { a, f }; },
  update(t, lt, s) { stand(s.a, t); s.a.armR.up.rotation.set(-2.5 + Math.sin(t * 5) * .2, 0, .4); hover(s.f, t, 7.7, RY + 1.7, -31.2, .5, .8, 1, .08);
    ck([[0, [5.2, RY + 1.35, -34.6], [6.6, RY + 1.3, -31.6], 34], [16, [4.9, RY + 1.4, -34.9], [6.6, RY + 1.3, -31.6], 34]], lt, .3); } });
// 5 the night of choosing: HUD clock on, hero waits on a stool (a build-up beat: little movement, quiet music)
S(at(30), at(40), { grade: GN, build(G) { world(G, 'night', { keyTgt: [6, RY, -35], shadow: 9, moon: [-60, 190, -560], moonR: 34 }); const B = new Batch(); stool(B, '#3f8fd0', 6.1, -35.3, RY); B.mesh(G); const you = P(G, 'you', 6.1, RY, -35.3, PI); sit(you, 0); return { you }; },
  update(t, lt, s) { sit(s.you, t); s.you.head.rotation.x = -.5;
    ck([[0, [7.6, RY + 2.0, -31.3], [5.6, RY + 1.9, -40], 36], [10, [7.0, RY + 1.8, -32.2], [5.6, RY + 2.2, -40], 36]], lt, .1); } });
// 6 the twist: something huge rises behind the soi. giantP = the bundled giant paper fish head; design your own with card() for another story
S(at(40), at(56), { grade: { sat: 1.15, exp: 1.12, bloom: .6, thr: 1.0 }, build(G) { const { w } = world(G, 'dead', { keyTgt: [0, 0, -30], shadow: 30, hemiK: 1.25 }); w.setLan(0); w.setWin(.1); const g = giantP(G, { lit: .3 }); g.g.scale.setScalar(1.5); g.aim = { idx: 0, pos: [.6, 0, -68] }; return { g }; },
  update(t, lt, s) { s.g.aim.pos[1] = lerp(-15, 8.6, ease(lt / 3)); s.g.tick(t, -.5, 1); s.g.eyes.forEach(e => { e.look(0, -.5); e.pupil(.8); });
    ck([[0, [0, 1.2, -9.5], [1, 5.5, -50], 42], [3, [0, 1.45, -13.5], [1, 12.5, -50], 42]], lt, 0, .03); } });
// 7 dawn: the hero and the giant eye, question for the comments
S(at(56), at(61), { noHud: true, grade: { sat: 1.12, exp: 1.02, bloom: .45 }, build(G) { world(G, 'dawn', { lit: 0, keyTgt: [6, RY, -35], shadow: 9 }); const you = P(G, 'you', 6.1, RY, -36.4, PI); you.setFace('happy'); const g = giantP(G, { lit: .1 }); g.g.scale.setScalar(1.25); g.aim = { idx: 0, pos: [-1.5, 17.5, -58] }; return { you, g }; },
  update(t, lt, s) { stand(s.you, t); s.you.armR.up.rotation.set(-2.4 + Math.sin(t * 5) * .15, 0, -.5); s.g.tick(t, -.5, .7); s.g.eyes[0].look(.5, .1); s.g.eyes[0].pupil(1.3);
    ck([[0, [8.2, RY + 2.3, -33.1], [-.4, RY + 3.75, -51.5], 40], [5, [8.45, RY + 2.4, -32.6], [-.3, RY + 3.6, -51.5], 40]], lt, .1); } });
// 8 end card (2D): series name + question
S(at(61), END + 1, { flat2d: true, noHud: true, noCap: true, vig: 0, fadeIn: .25, build() { return {}; }, update() { },
  ui(X, t, lt) { X.fillStyle = '#07080f'; X.fillRect(0, 0, 1080, 1920); X.textAlign = 'center'; X.textBaseline = 'middle'; X.globalAlpha = ease(lt / .4); X.fillStyle = '#cfd6e6'; X.font = '500 40px Kanit'; X.fillText('ติดตาม', 540, 800); X.fillStyle = '#BDEB3F'; X.font = '800 84px Kanit'; X.fillText('โลกที่มีว่าวนก', 540, 900); X.fillStyle = '#cfd6e6'; X.font = '500 40px Kanit'; X.fillText('ตอนหน้า: ว่าวของคุณชื่ออะไรดี', 540, 1040); X.globalAlpha = 1; } });
