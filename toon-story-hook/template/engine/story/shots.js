import { A0, A1, A2, A3, A4, A5, A6, A7, A8, A9, A10, A11, A12, A13, A14 } from './shotsA.js';
import { B15, B16, B17, B18, B19, B20, B21, B22, B23, B24 } from './shotsB.js';
export const END = 47.0;
export const SHOTS = [A0, A1, A2, A3, A4, A5, A6, A7, A8, A9, A10, A11, A12, A13, A14, B15, B16, B17, B18, B19, B20, B21, B22, B23, B24];
export function post(t) { if (t > END - .4) { X.fillStyle = `rgba(0,0,0,${clamp((t - (END - .4)) / .4, 0, 1)})`; X.fillRect(0, 0, W, H); } }
// cover = the hook frame with the hook line
export const COVERS = [{ t: .9, draw() { strokeLine([['ถ้าคุณ', '#fff'], ['ติดในห้าง', YEL]], W / 2, 1180, 110, 1, 800); strokeLine([['ตอนห้างปิด!', '#fff']], W / 2, 1320, 110, 1, 800); } }];
