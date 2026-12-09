// GIANT: the ancient fish under the city (head + flat graphic eyes), water rings/foam, underwater eye glow
import { THREE, canvasTex, rng, clamp, lerp, ease, noise2, fx, softTex } from './core3.js';
import { Batch, C } from './kit.js';

export function irisTex(a = '#3fd0b0', b = '#f2c84a') {
  return canvasTex(512, 512, (c, W) => { const g = c.createRadialGradient(W / 2, W / 2, 30, W / 2, W / 2, W / 2); g.addColorStop(0, b); g.addColorStop(.38, a); g.addColorStop(.86, '#1f7f8a'); g.addColorStop(.95, '#0f4f5f'); g.addColorStop(1, '#0a3440'); c.fillStyle = g; c.beginPath(); c.arc(W / 2, W / 2, W / 2, 0, 6.3); c.fill();
    const r = rng(9); for (let i = 0; i < 150; i++) { const an = r() * 6.283, r0 = 60 + r() * 60, r1 = 170 + r() * 80; c.strokeStyle = `rgba(${r() < .5 ? '255,245,190' : '10,70,80'},${.18 + r() * .3})`; c.lineWidth = 2 + r() * 5; c.beginPath(); c.moveTo(W / 2 + Math.cos(an) * r0, W / 2 + Math.sin(an) * r0); c.lineTo(W / 2 + Math.cos(an) * r1, W / 2 + Math.sin(an) * r1); c.stroke(); }
    c.strokeStyle = 'rgba(255,225,130,.9)'; c.lineWidth = 9; c.beginPath(); c.arc(W / 2, W / 2, 96, 0, 6.3); c.stroke(); });
}
// flat eye made of layered discs. R = sclera radius. returns { g, look(dx,dy), pupil(k), setOpen(k) }
export function bigEye(parent, R = 5.6, o = {}) {
  const g = new THREE.Group(); parent.add(g); const B = (c, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), toneMapped: false, fog: o.fog ?? true });
  const sock = new THREE.Mesh(new THREE.CircleGeometry(R * 1.16, 56), B('#1f3f4a', o.k ?? 1)); g.add(sock);
  const rim = new THREE.Mesh(new THREE.RingGeometry(R * 1.0, R * 1.08, 56), B('#e9c66a', o.k ?? 1)); rim.position.z = .04; g.add(rim);
  const scl = new THREE.Mesh(new THREE.CircleGeometry(R, 56), B('#f6f1dc', o.k ?? 1)); scl.position.z = .06; g.add(scl);
  const ir = new THREE.Group(); ir.position.z = .1; g.add(ir);
  const im = new THREE.MeshBasicMaterial({ map: irisTex(), toneMapped: false, fog: o.fog ?? true }); im.color.setScalar(o.k ?? 1);
  const iris = new THREE.Mesh(new THREE.CircleGeometry(R * .78, 56), im); ir.add(iris);
  const pup = new THREE.Mesh(new THREE.CircleGeometry(R * .36, 48), B('#07090f')); pup.position.z = .04; ir.add(pup);
  const h1 = new THREE.Mesh(new THREE.CircleGeometry(R * .13, 24), B('#ffffff', 1.3)); h1.position.set(-R * .28, R * .3, .08); ir.add(h1);
  const h2 = new THREE.Mesh(new THREE.CircleGeometry(R * .06, 16), B('#ffffff', 1.2)); h2.position.set(R * .22, -R * .2, .08); ir.add(h2);
  return { g, ir, pup, iris, look(dx, dy) { ir.position.x = dx * R * .2; ir.position.y = dy * R * .2; }, pupil(k) { pup.scale.setScalar(k); }, setK(k) { [sock, rim, scl].forEach(m => m.material.color.setScalar(1).multiplyScalar(k)); } };
}
export function giant(parent, o = {}) {
  const g = new THREE.Group(); parent.add(g); const SX = 16, SY = 12, SZ = 16;
  const geo = new THREE.SphereGeometry(1, 44, 30); const p = geo.attributes.position, col = new Float32Array(p.count * 3);
  const cTop = new THREE.Color('#4a7f8f'), cMid = new THREE.Color('#6fa3ad'), cBel = new THREE.Color('#e3eddc'), cMoss = new THREE.Color('#5fa05a'), cSpot = new THREE.Color('#35606f'), t = new THREE.Color();
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const n = noise2(x * 3 + 4, z * 3 + y * 2), n2 = noise2(x * 7 + 1, z * 7 + 9 + y * 5);
    t.copy(y > .2 ? cTop : cMid).lerp(cMid, clamp(.5 - y, 0, 1) * .6); if (y < -.18) t.lerp(cBel, clamp((-.18 - y) * 4, 0, 1)); if (y > .5 && n > .02) t.copy(cMoss).lerp(cTop, .2 + n2); if (y > -.1 && y < .6 && n2 > .2) t.lerp(cSpot, .6);
    col[i * 3] = t.r; col[i * 3 + 1] = t.g; col[i * 3 + 2] = t.b;
    if (z > 0) { y *= 1 - .22 * z * z; x *= 1 + .1 * z * (1 - z); } p.setXYZ(i, x * SX, y * SY, z * SZ); }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true }); const lit = { value: o.lit ?? .22 };
  mat.onBeforeCompile = (sh) => { sh.uniforms.uLit = lit; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLit;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb*uLit;'); };
  const body = new THREE.Mesh(geo, mat); body.castShadow = true; g.add(body);
  // mouth (wide soft line) + lips
  const mth = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), new THREE.MeshBasicMaterial({ color: '#16262f' })); mth.scale.set(8.6, .75, 3); mth.position.set(0, -3.3, 13.5); g.add(mth);
  const lip = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), new THREE.MeshLambertMaterial({ color: '#8fbfc0' })); lip.scale.set(9.6, 1.5, 3.4); lip.position.set(0, -3.5, 12.9); g.add(lip);
  // nostrils
  for (const sx of [-1, 1]) { const nn = new THREE.Mesh(new THREE.SphereGeometry(.7, 10, 8), new THREE.MeshBasicMaterial({ color: '#1f3a44' })); nn.position.set(sx * 3.4, 1.6, 15.15); nn.scale.set(1, .7, .5); g.add(nn); }
  // barbels
  const barbs = []; const bm = new THREE.MeshLambertMaterial({ color: '#9fc9c6', emissive: '#9fc9c6', emissiveIntensity: .2 });
  for (const [sx, len, k] of [[-1, 20, 1], [1, 20, 1], [-1, 12, .6], [1, 12, .6]]) { const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push(new THREE.Vector3(sx * (u * len * .55 + Math.sin(u * 3) * 1.5), -u * u * len * .5 * k + Math.sin(u * 4) * 1, u * len * .45)); }
    const tb = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, .55, 7), bm); const pv = new THREE.Group(); pv.position.set(sx * (k === 1 ? 8.2 : 5.5), -3.2, 12.4 + (k === 1 ? 0 : 1.3)); pv.add(tb); g.add(pv); barbs.push([pv, sx, k]); tb.geometry.scale(1, 1, 1); }
  // eyes
  const eyes = []; for (const sx of [-1, 1]) { const e = bigEye(g, 5.4, o); e.g.position.set(sx * 12.6, 3.4, 8.7); const n = new THREE.Vector3(sx * .86, .16, .49).normalize(); e.g.lookAt(e.g.position.clone().add(n)); e.g.position.addScaledVector(n, .6); e.n = n; eyes.push(e); }
  // back garden: moss blobs, lotus pads, reeds
  const D = new Batch(), r = rng(31); for (let i = 0; i < 46; i++) { const a = r() * 6.283, rr = r() * .62; const x = Math.cos(a) * rr, z = Math.sin(a) * rr * .9 - .12; const y = Math.sqrt(Math.max(0, 1 - x * x - z * z)); const X = x * SX, Y = y * SY, Z = z * SZ; const k = r();
    if (k < .5) D.sph(.8 + r() * 1.3, ['#5fa05a', '#6fb36a', '#4c8f5a'][i % 3], X, Y - .2, Z, 1.4, .5, 1.4, 1); else if (k < .8) D.cyl(.9 + r() * .6, .9, .08, '#7fc46a', X, Y + .12, Z, 9); else for (let j = 0; j < 4; j++) D.add(new THREE.ConeGeometry(.12, 2.4 + r() * 1.6, 4), '#8fbf5a', X + j * .3, Y + 1.2, Z + (j % 2) * .3, 0, (r() - .5) * .3, (r() - .5) * .3); }
  for (let i = 0; i < 5; i++) { const a = r() * 6.283, rr = r() * .4; const x = Math.cos(a) * rr, z = Math.sin(a) * rr - .1, y = Math.sqrt(1 - x * x - z * z); for (let k = 0; k < 6; k++) D.add(new THREE.ConeGeometry(.3, .9, 4), k % 2 ? '#ff9fc0' : '#ffc2d8', x * SX + Math.cos(k) * .3, y * SY + .6, z * SZ + Math.sin(k) * .3, 0, Math.sin(k) * .5, -Math.cos(k) * .5); }
  D.mesh(g);
  // water line foam + ripple rings (world-space y of the water passed in tick)
  const foam = new THREE.Mesh(new THREE.TorusGeometry(1, .06, 6, 60), new THREE.MeshBasicMaterial({ color: '#eaffff', transparent: true, opacity: .85 })); foam.rotation.x = Math.PI / 2; parent.add(foam);
  const rings = []; for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(.94, 1, 72), new THREE.MeshBasicMaterial({ color: '#cfefff', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; parent.add(m); rings.push(m); }
  return { g, body, eyes, lit, barbs, foam, rings,
    tick(t, waterY = -.5, k = 1) { barbs.forEach(([pv, sx, kk], i) => { pv.rotation.z = Math.sin(t * .7 + i) * .08; pv.rotation.x = Math.sin(t * .5 + i * 2) * .06; });
      const dy = waterY - g.position.y, u = clamp(dy / SY, -1, 1); const rad = Math.sqrt(Math.max(0, 1 - u * u)); foam.visible = rad > .02 && g.visible; const sc = Math.max(g.scale.x, .001);
      foam.position.set(g.position.x, waterY + .06, g.position.z + 2 * sc); foam.scale.set(SX * rad * 1.02 * sc, SZ * rad * 1.0 * sc, 14); foam.material.opacity = .8 * k;
      rings.forEach((m, i) => { const q = ((t * .22 + i / 5) % 1); m.position.set(g.position.x, waterY + .08, g.position.z); const s = (SX * rad + 6 + q * 60) * sc; m.scale.set(s, s * 1.2, 1); m.material.opacity = k * (1 - q) * .55 * (rad > .02 ? 1 : 0); m.visible = g.visible; }); } };
}
// glowing eye seen through the water surface (additive disc lying on the water)
export function waterEye(parent, x, y, z, R = 6) {
  const t = canvasTex(512, 512, (c, W) => { const g = c.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.3, 'rgba(0,0,0,1)'); g.addColorStop(.32, 'rgba(255,214,110,1)'); g.addColorStop(.36, 'rgba(120,235,200,1)'); g.addColorStop(.62, 'rgba(60,200,190,.95)'); g.addColorStop(.74, 'rgba(240,240,215,.95)'); g.addColorStop(.86, 'rgba(240,240,215,.9)'); g.addColorStop(.9, 'rgba(230,190,90,.7)'); g.addColorStop(1, 'rgba(120,220,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, W);
    c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.arc(W * .4, W * .38, 22, 0, 6.3); c.fill(); });
  const m = new THREE.Mesh(new THREE.CircleGeometry(R * 1.2, 48), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); parent.add(fx(m));
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex(), color: new THREE.Color('#5fe0d0'), transparent: true, opacity: 0, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); halo.scale.set(R * 7, R * 7, 1); halo.position.set(x, y + .5, z); parent.add(fx(halo));
  const hm = new THREE.Mesh(new THREE.CircleGeometry(R * 3.6, 40), new THREE.MeshBasicMaterial({ map: softTex(), color: '#3fd0c0', transparent: true, opacity: 0, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); hm.rotation.x = -Math.PI / 2; hm.position.set(x, y - .02, z); parent.add(fx(hm));
  return { m, set(k, t = 0, gl = 1, mk = 1) { m.material.opacity = mk * k * (.9 + .1 * Math.sin(t * 7)); hm.material.opacity = k * .75 * gl; halo.material.opacity = 0; m.scale.set(1 + Math.sin(t * 3) * .015, 1 + Math.cos(t * 2.6) * .015, 1); } };
}
