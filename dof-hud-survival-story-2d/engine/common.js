// shared helpers for shots
import { CAM, Z0, tinted, lx, hexA } from './flat.js';
export { CAM };
// character layer: fn(lt) draws the puppet in authored px; box = [x, y, w, h] region it may cover (for the ambient tint pass)
export function hikerL(Z, P, box, fn, k = 1) { return { Z, dyn: (lt) => { const b = typeof box === 'function' ? box(lt) : box; tinted(b[0], b[1], b[2], b[3], () => fn(lt), P.amb, P.ambA * k); } }; }
// authored x that stays at screen x sx at depth Z for the current camera (for tracking shots)
export function fixX(sx, Z = Z0) { const [s, tx] = lx(Z); return (sx - tx) / s; }
export function fixY(sy, Z = Z0) { const [s, , ty] = lx(Z); return (sy - ty) / s; }
// scatter helper: deterministic list of n items
export function many(n, seed, f) { const r = rng(seed); const out = []; for (let i = 0; i < n; i++) out.push(f(r, i)); return out; }
export function birdsD(lt, x0, y0, n, s, col, sp = 60, seed = 3) { const r = rng(seed); X.strokeStyle = col; X.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = x0 + lt * sp * (1 + r() * .3) + r() * 160, y = y0 + r() * 80 + Math.sin(lt * 2 + i) * 6, f = Math.sin(lt * 9 + i * 2) * .6; X.lineWidth = s * .14; X.beginPath(); X.moveTo(x - s, y - s * f); X.quadraticCurveTo(x - s * .4, y - s * .2, x, y); X.quadraticCurveTo(x + s * .4, y - s * .2, x + s, y - s * f); X.stroke(); } }
// rings (sound / signal) in screen space
export function rings(x, y, lt, col, n = 3, period = 1, rmax = 260, w = 6) { for (let i = 0; i < n; i++) { const u = ((lt / period + i / n) % 1); X.strokeStyle = hexA(col, (1 - u) * .8); X.lineWidth = w * (1 - u * .5); X.beginPath(); X.arc(x, y, 30 + u * rmax, 0, 7); X.stroke(); } }
export function redPulse(lt, k = 1) { const a = (.25 + .2 * Math.sin(lt * 7)) * k; X.fillStyle = rad(W / 2, H / 2, H * .28, H * .75, [[0, 'rgba(200,20,20,0)'], [1, `rgba(200,20,20,${a})`]]); X.fillRect(0, 0, W, H); }
