// ---------- timeline ----------
const day = (a, b, t0, t1) => t => Math.round(lerp(a, b, clamp((t - t0) / (t1 - t0))));
const TOD_G = { day: .8, warm: 0 };
const T = [];
let cur = 0;
function shot(d, scene, p = {}, cam = {}, bubbles = []) { T.push({ s: cur, d, scene, p, cam, bubbles }); cur += d; }
// ACT 1
shot(3.2, 'card', { lines: ['ของบางอย่าง', 'ยิ่งเร่ง ยิ่งไม่โต'], size: 52, stag: .5 });
shot(3.2, 'shopWide', { kArmR: [.08, .2] }, { z0: 1.0, z1: 1.05 }, [{ a: .5, b: 3.1, text: 'อยากได้ต้นไม้\nที่โตเร็วที่สุดครับ', x: 640, y: 210 }]);
shot(3.3, 'shopOTSgard', { packet: 1.4, gArmR: [-.2, .28] }, { z0: 1.0, z1: 1.06, x0: -20, x1: 20 }, [{ a: .3, b: 3.2, text: 'เมล็ดนี้ ราวสามสิบวัน', x: 1150, y: 150 }]);
shot(2.6, 'shopOTSkid', { kE: 'wide', packetHeld: 1, kArmL: [.12, .26], kArmR: [-.12, .26] }, { z0: 1.03, z1: 1.09 }, [{ a: .3, b: 2.5, text: 'สามสิบวัน... นานจัง', x: 860, y: 150, col: 'o' }]);
shot(2.2, 'topPot', { seedIn: 1 }, { z0: 1.0, z1: 1.08 });
shot(2.4, 'room', { day: () => 1, kid: { x: () => 1180, h: 760, y: 1120, eyes: () => 'happy', armL: [-.12, .14], armR: [.12, .14] } }, { z0: 1.0, z1: 1.04, x0: 10, x1: -10 });
// ACT 2 montage (fast)
const M = [
  ['calendar', { n: 1 }, .9],
  ['peek', { eyes: 'n', look: -1 }, 1.1, [{ a: .2, b: 1.1, text: 'ยังไม่ขึ้นเลย', x: 520, y: 170, col: 'o' }]],
  ['topPot', { dig: 1, hole: t => t / 1.2 }, 1.2],
  ['calendar', { n: 2 }, .8],
  ['room', { day: () => 3, pour: 1, kid: { x: () => 1500, h: 760, y: 1120, eyes: () => 'n', look: -1, armL: [-.2, -.1] } }, 1.4, [{ a: .2, b: 1.4, text: 'รดเยอะๆ จะได้โตไว', x: 520, y: 140, col: 'o' }]],
  ['calendar', { n: 3 }, .75],
  ['peek', { eyes: 'sad', look: -1 }, .9],
  ['topPot', { dig: 1, hole: t => .6 + t, digSeed: '#c7b088' }, 1.1, [{ a: .1, b: 1.1, text: 'ยังอยู่ไหมนะ', x: 1500, y: 170, col: 'o' }]],
  ['calendar', { n: 4 }, .7],
  ['peek', { eyes: 'sad', look: -1, kx: 600 }, .8],
  ['calendar', { n: 5 }, .65],
  ['topPot', { dig: 1, hole: t => 1, digSeed: '#3b3a2e' }, 1.0],
  ['calendar', { n: 6 }, .6],
];
M.forEach(m => shot(m[2], m[0], m[1], { z0: 1.0, z1: 1.06 }, m[3] || []));
shot(2.0, 'topPot', { palm: 1 }, { z0: 1.0, z1: 1.05 }, [{ a: .7, b: 2.0, text: 'มันเน่าแล้ว...', x: 1450, y: 200, col: 'o' }]);
// low point (slow)
shot(1.8, 'low', {}, { z0: 1.0, z1: 1.06 });
shot(2.2, 'lowClose', {}, { z0: 1.0, z1: 1.08 }, [{ a: .4, b: 2.2, text: 'ฉันคงปลูกอะไรไม่ขึ้น', x: 960, y: 115, col: 'o' }]);
shot(3.4, 'card', { lines: ['รากโตอยู่ใต้ดิน', 'ก่อนที่เราจะได้เห็นใบ'], size: 46, stag: .7 });
// ACT 3
shot(3.2, 'shopOTSgard', { gE: 'n', gArmR: [-.12, .2] }, { z0: 1.04, z1: 1.1 }, [{ a: .2, b: 1.5, text: 'มันไม่ได้เสียหรอก', x: 1150, y: 150 }, { a: 1.6, b: 3.2, text: 'มันแค่ไม่เคยได้อยู่เงียบๆ', x: 1150, y: 150 }]);
shot(2.8, 'shopOTSgard', { packet: .2, pkLabel: 'ลองใหม่', gArmR: [-.2, .28] }, { z0: 1.1, z1: 1.14 }, [{ a: .4, b: 2.8, text: 'ปลูกแล้ว อย่าขุดดูนะ', x: 1150, y: 150 }]);
shot(2.6, 'topPot', { write: 1 }, { z0: 1.0, z1: 1.05 });
// time-lapse: days pass, light cycles, kid resists
const tl = 4.2;
shot(tl, 'room', {
  sign: 1, day: day(7, 29, .2, tl - .3),
  tod: t => { const ph = (t / tl) * 5; const dd = .5 + .5 * Math.cos(ph * Math.PI * 2); return { day: .25 + .7 * dd, warm: clamp((t / tl - .3) * 1.4) }; },
  kid: { x: t => lerp(300, 1650, (t * 0.8) % 1), h: 760, y: 1120, eyes: () => 'closed', step: t => Math.sin(t * 18), armL: [.12, .1], armR: [-.12, .1] }
}, { z0: 1.0, z1: 1.06 }, [{ a: .4, b: 2.4, text: 'ไม่ดู... ไม่ดู...', x: 520, y: 140, col: 'o' }]);
// sprout reveal
const sp = t => clamp((t - .5) / 2.0);
shot(3.0, 'peek', { sign: 1, eyes: 'wide', look: -1, sprout: sp, tod: () => ({ day: 1, warm: 1 }) }, { z0: 1.0, z1: 1.12 });
shot(2.6, 'room', { sign: 1, sprout: () => 1, day: () => 30, tod: () => ({ day: 1, warm: 1 }), kid: { x: () => 1250, h: 760, y: 1120, eyes: () => 'happy', armL: [-.3, -.5], armR: [.3, -.5] } }, { z0: 1.06, z1: 1.0 }, [{ a: .3, b: 2.5, text: 'ขึ้นแล้ว!', x: 1250, y: 230 }]);
shot(60 - cur, 'title', { lines: ['เมล็ด'], size: 92, sub: 'ปลูกแล้ว ให้เวลามันบ้าง' });
window.TIMELINE = T.map(s => ({ s: s.s, d: s.d, scene: s.scene, bubbles: s.bubbles.map(b => ({ ...b })), p: Object.fromEntries(Object.entries(s.p).filter(([k, v]) => typeof v !== 'function' && typeof v !== 'object')) }));
window.DUR = cur;

// colour arc: grey -> warm (from the sign shot) -> vivid (sprout)
const GW = T.find(x => x.p.write).s, GS = T.find(x => x.p.sign && x.scene === 'peek').s;
window.gradeFor = function(time) { // colour arc: grey -> warm -> vivid
  if (time < GW) return { sat: .32, bri: 1.0, con: 1.02 };
  if (time < GS) { const k = (time - GW) / (GS - GW); return { sat: lerp(.32, .75, k), bri: 1.0, con: 1.03 }; }
  return { sat: lerp(.75, 1.15, clamp((time - GS) / 2)), bri: 1.03, con: 1.05 };
}


