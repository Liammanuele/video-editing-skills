// POSE BENCH: node snap.js bench.html ../pose.jpg ["[['side', pose, opts], ['front', pose, opts], ...]"]
// No argument = the stock poses. With an argument (a JS array, up to 16 cells, 4 per row) you can use every export below, e.g.
//   node snap.js bench.html ../pose.jpg "[['side', Object.assign({}, SIT, {nHT:[70,-300], nod:18}), {expr:'focus'}], ['side', CR, {dir:-1}]]"
import { drawSide, drawFront, walkS, STAND_S, STAND_F, lerpP, breathe, strideS } from './puppet.js';
import { SIT } from './story/shotsA.js';
const CR = { hipY: 128, lean: 40, nFT: [70, -17], fFT: [-30, -17], nHT: [190, -24], fHT: [110, -120], nod: 10 };          // crouch
const PHONE = Object.assign({}, SIT, { nHT: [120, -212], nod: 18 });                                                        // sitting, phone at the face
const SLEEP = Object.assign({}, SIT, { nHT: [70, -96], fHT: [58, -92], nod: 26, lean: -8 });                                // asleep against a tree
const HUG = Object.assign({}, SIT, { lean: -2, nod: 14, nHT: [146, -168], fHT: [132, -160] });                              // cold, hugging the knees
const LAMP = Object.assign({}, STAND_S, { nHT: [80, -560] });                                                               // hand on the headlamp
const WHISTLE = Object.assign({}, STAND_S, { nHT: [86, -468] });                                                            // whistle at the mouth
window.draw = async (arg) => {
  await document.fonts.load('600 40px Kanit');
  X.fillStyle = '#c9c3b8'; X.fillRect(0, 0, W, H);
  const cells = arg ? eval(arg) : [
    ['side', STAND_S, {}], ['side', walkS(0), {}], ['side', walkS(.25), {}], ['side', walkS(.5), {}],
    ['side', SIT, { expr: 'tired', pack: false }], ['side', CR, { expr: 'focus' }], ['side', PHONE, { expr: 'focus', pack: false }], ['side', SLEEP, { expr: 'sleep', pack: false }],
    ['side', HUG, { expr: 'worry', pack: false }], ['side', LAMP, { expr: 'worry', lampOn: true }], ['side', WHISTLE, { expr: 'blow' }], ['side', STAND_S, { dir: -1, expr: 'worry' }],
    ['front', STAND_F, { expr: 'worry' }], ['front', Object.assign({}, STAND_F, { yaw: -.8 }), { expr: 'wide' }], ['front', STAND_F, { back: 1 }], ['front', STAND_F, { sil: '#10131a', shadow: false }],
  ];
  cells.forEach(([v, p, o = {}], i) => {
    const x = 135 + (i % 4) * 270, y = 480 + Math.floor(i / 4) * 470;
    X.strokeStyle = 'rgba(0,0,0,.2)'; X.beginPath(); X.moveTo(x - 130, y); X.lineTo(x + 130, y); X.stroke();
    if (v === 'side') drawSide(x, y, .62, p, o); else drawFront(x, y, .62, p, o);
  });
  txt('stride/cycle at s=1: ' + strideS(1).toFixed(0) + ' px', 540, 1890, 28, '#000', 500);
  return cv.toDataURL('image/jpeg', .9);
};
