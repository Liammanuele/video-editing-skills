// world.js: sky, sea, light presets, the brig, deck props, rocks, cabin set, small sets.
import { THREE, scene, camera, toon, basic, noOutline, canvasTex, mesh, rbox, group, cylBetween, clamp, lerp, rng, noise3, noise1, D2R } from './engine.js';

// ======================= SKY =======================
const skyU = { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, glow: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(0, .2, -1) }, glowAmt: { value: 1 } };
const skyMat = new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `uniform vec3 top, mid, hor, glow, sunDir; uniform float glowAmt; varying vec3 vD;
  void main(){ float y = vD.y; vec3 c = mix(hor, mid, smoothstep(-0.02, 0.22, y)); c = mix(c, top, smoothstep(0.22, 0.85, y));
    float g = pow(max(dot(normalize(vD), normalize(sunDir)), 0.0), 6.0); c += glow * g * glowAmt;
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }`
});
noOutline(skyMat);
export const sky = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 16), skyMat); sky.userData.noInk = true; sky.renderOrder = -10; scene.add(sky);
// stars
const starGeo = new THREE.BufferGeometry(); { const r = rng(3), a = []; for (let i = 0; i < 900; i++) { const th = r() * Math.PI * 2, y = .05 + Math.pow(r(), .7) * .95, rr = Math.sqrt(1 - y * y); a.push(Math.cos(th) * rr * 1400, y * 1400, Math.sin(th) * rr * 1400); } starGeo.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); }
const starMat = new THREE.PointsMaterial({ color: 0xfff6e0, size: 2.6, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false });
export const stars = new THREE.Points(starGeo, starMat); scene.add(stars);
// moon (phase redrawn on demand)
const moonTex = canvasTex(256, 256, () => { });
let moonPhase = -1;
export function drawMoon(ph) { // ph 0..1 : 0.15 thin crescent .. 0.5 half .. 1 full
  if (Math.abs(ph - moonPhase) < 1e-3) return; moonPhase = ph; const x = moonTex.userData.ctx; x.clearRect(0, 0, 256, 256);
  x.save(); x.beginPath(); x.arc(128, 128, 110, 0, Math.PI * 2); x.clip(); x.fillStyle = '#4b5878'; x.globalAlpha = .35; x.fillRect(0, 0, 256, 256); x.globalAlpha = 1;
  // lit part: circle minus offset circle
  x.fillStyle = '#fff4d6'; x.beginPath(); x.arc(128, 128, 110, 0, Math.PI * 2); x.fill();
  if (ph < .999) { x.globalCompositeOperation = 'destination-out'; const off = (ph) * 2 * 220; x.beginPath(); x.arc(128 - 220 + off * 1.0 - (ph > .5 ? 0 : 0), 128, 112, 0, Math.PI * 2); x.fill(); x.globalCompositeOperation = 'source-over'; }
  x.fillStyle = 'rgba(200,190,170,.35)'; [[100, 90, 16], [150, 150, 22], [120, 170, 10], [165, 95, 9]].forEach(([a, b, r]) => { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); });
  x.restore(); moonTex.needsUpdate = true;
}
drawMoon(1);
const moon = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), basic(0xffffff, { map: moonTex, transparent: true, fog: false, depthWrite: false, noInk: true })); scene.add(moon);
const glowTex = canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
export function glowSprite(color, size, o = {}) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(color), transparent: true, opacity: o.opacity ?? .8, blending: THREE.AdditiveBlending, depthWrite: false, fog: o.fog ?? false })); s.scale.setScalar(size); return s; }
const moonGlow = glowSprite(0xbcd0ff, 260, { opacity: .5 }); scene.add(moonGlow);
export const skyState = { moonDir: new THREE.Vector3(-.4, .35, -1).normalize(), moonOn: false, sunDir: new THREE.Vector3(0, .1, -1) };
// clouds
const cloudMat = toon(0xffffff, { ol: 0, unique: true }); cloudMat.fog = false; cloudMat.userData.noInk = true;
export const clouds = group({ parent: scene });
{ const r = rng(11); for (let c = 0; c < 14; c++) { const cg = group({ parent: clouds }); const th = r() * Math.PI * 2, R = 700 + r() * 300; cg.position.set(Math.cos(th) * R, 60 + r() * 140, Math.sin(th) * R); cg.lookAt(0, cg.position.y, 0);
  const n = 4 + (r() * 4 | 0); for (let i = 0; i < n; i++) { const m = mesh(new THREE.SphereGeometry(1, 16, 10), cloudMat, { cast: false, recv: false }); const s = 18 + r() * 26; m.scale.set(s * 1.5, s * .7, s); m.position.set((i - n / 2) * 26 + r() * 10, r() * 10, r() * 10); cg.add(m); } } }

// ======================= SEA =======================
export const WAVE = { amp: 1, t: 0 };
export function waveH(x, z, t = WAVE.t) { const a = WAVE.amp; return a * (.22 * Math.sin(x * .21 + z * .05 + t * 1.1) + .14 * Math.sin(-x * .08 + z * .27 + t * 1.6) + .06 * Math.sin(x * .5 + z * .41 + t * 2.3)); }
const seaU = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uT: { value: 0 }, uAmp: { value: 1 }, deep: { value: new THREE.Color() }, shallow: { value: new THREE.Color() }, foam: { value: new THREE.Color(0xffffff) }, glint: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(0, .3, -1) }, glintAmt: { value: 1 } }]);
const seaMat = new THREE.ShaderMaterial({
  uniforms: seaU, fog: true,
  vertexShader: `#include <fog_pars_vertex>
  uniform float uT, uAmp; varying vec3 vN; varying vec3 vW;
  float wv(vec2 p){ return uAmp*(0.22*sin(p.x*0.21+p.y*0.05+uT*1.1)+0.14*sin(-p.x*0.08+p.y*0.27+uT*1.6)+0.06*sin(p.x*0.5+p.y*0.41+uT*2.3)); }
  void main(){ vec4 wp = modelMatrix*vec4(position,1.0); float h = wv(wp.xz); float e = 0.4; float hx = wv(wp.xz+vec2(e,0.0)); float hz = wv(wp.xz+vec2(0.0,e));
    wp.y += h; vN = normalize(vec3(-(hx-h)/e, 1.0, -(hz-h)/e)); vW = wp.xyz; vec4 mvPosition = viewMatrix*wp; gl_Position = projectionMatrix*mvPosition;
    #include <fog_vertex>
  }`,
  fragmentShader: `#include <fog_pars_fragment>
  uniform vec3 deep, shallow, foam, glint, sunDir; uniform float glintAmt, uAmp; varying vec3 vN; varying vec3 vW;
  void main(){ vec3 n = normalize(vN); vec3 v = normalize(cameraPosition - vW);
    float fr = pow(1.0 - max(dot(n, v), 0.0), 4.0);
    float l = dot(n, normalize(sunDir));
    float band = l > 0.30 ? 1.0 : (l > 0.12 ? 0.55 : 0.15);
    vec3 c = mix(deep, shallow, band * 0.55 + fr * 0.6);
    vec3 r = reflect(-normalize(sunDir), n); float s = pow(max(dot(r, v), 0.0), 30.0);
    c = mix(c, glint, step(0.45, s) * glintAmt);
    float crest = smoothstep(0.36, 0.41, vW.y / max(uAmp, 0.01)); c = mix(c, foam, crest * 0.18);
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
    #include <fog_fragment>
  }`
});
noOutline(seaMat);
const seaGeo = new THREE.PlaneGeometry(700, 700, 280, 280); seaGeo.rotateX(-Math.PI / 2);
export const sea = new THREE.Mesh(seaGeo, seaMat); sea.receiveShadow = false; seaMat.userData.noInk = true; scene.add(sea);
const farGeo = new THREE.RingGeometry(340, 2600, 64, 1); farGeo.rotateX(-Math.PI / 2);
const seaFar = new THREE.Mesh(farGeo, seaMat); scene.add(seaFar);

// ======================= LIGHTS =======================
export const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1); scene.add(hemi);
export const sun = new THREE.DirectionalLight(0xffffff, 1); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 120 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
scene.add(sun); scene.add(sun.target);
export const pts = [0, 1, 2, 3].map(() => { const l = new THREE.PointLight(0xffb060, 0, 0, 2); scene.add(l); return l; });
scene.fog = new THREE.Fog(0x000000, 60, 900);
const C = (h) => new THREE.Color(h);
export const PRESETS = {
  dusk: { top: '#3b5aa8', mid: '#e48a7c', hor: '#ffc27a', glow: '#ffb35c', glowAmt: .55, sunDir: [-.55, .22, -1], sunC: '#ffc89a', sunI: 3.1, hemiS: '#b8c6ff', hemiG: '#a8705a', hemiI: 2.5, fog: '#f2a77e', fogN: 80, fogF: 700, deep: '#244a7c', shallow: '#5f86b8', glint: '#ffe0a0', glintAmt: 1, stars: 0, moon: 0, cloud: '#ffc7a8' },
  twilight: { top: '#2a3a86', mid: '#6a62b0', hor: '#d98c8c', glow: '#ff9a7a', glowAmt: .35, sunDir: [-.6, .05, -1], sunC: '#c7b8ff', sunI: 1.7, hemiS: '#9aa6ff', hemiG: '#5a4070', hemiI: 1.8, fog: '#9a84c0', fogN: 70, fogF: 650, deep: '#1b2c5c', shallow: '#4a5f9c', glint: '#ffc6a0', glintAmt: .7, stars: .35, moon: 1, cloud: '#8f7fb0' },
  night: { top: '#14246a', mid: '#2f47a8', hor: '#6178d0', glow: '#8da2ff', glowAmt: .25, sunDir: [-.4, .55, -1], sunC: '#bccbff', sunI: 1.55, hemiS: '#8ea0ff', hemiG: '#3c3060', hemiI: 1.75, fog: '#34489a', fogN: 40, fogF: 420, deep: '#16286a', shallow: '#3d5cb0', glint: '#cfe0ff', glintAmt: .8, stars: 1, moon: 1, cloud: '#4a5aa0' },
  nightFog: { top: '#3a4a8e', mid: '#5869b0', hor: '#8c9cd8', glow: '#7e92c8', glowAmt: .2, sunDir: [-.4, .55, -1], sunC: '#a9bcf0', sunI: 1.3, hemiS: '#a9b8ff', hemiG: '#4c4878', hemiI: 2.05, fog: '#7383c0', fogN: 6, fogF: 70, deep: '#22357a', shallow: '#4a64b0', glint: '#bfd0ff', glintAmt: .4, stars: .15, moon: .6, cloud: '#56669e' },
  sunrise: { top: '#5d78c8', mid: '#f0a3b4', hor: '#ffd29a', glow: '#ffe2a8', glowAmt: .7, sunDir: [.7, .12, -1], sunC: '#ffd2a8', sunI: 2.9, hemiS: '#c3c8ff', hemiG: '#a0706a', hemiI: 2.0, fog: '#f3c0b8', fogN: 60, fogF: 600, deep: '#3b5b96', shallow: '#86a6d8', glint: '#fff0c0', glintAmt: 1, stars: 0, moon: 0, cloud: '#ffd0d0' },
};
export const LS = { name: '' };
export function applyLight(name, ov = {}) {
  const p = { ...PRESETS[name], ...ov }; LS.name = name; LS.p = p;
  skyU.top.value.set(p.top); skyU.mid.value.set(p.mid); skyU.hor.value.set(p.hor); skyU.glow.value.set(p.glow); skyU.glowAmt.value = p.glowAmt;
  const sd = new THREE.Vector3(...p.sunDir).normalize(); skyU.sunDir.value.copy(sd); seaU.sunDir.value.copy(sd);
  sun.color.set(p.sunC); sun.intensity = p.sunI; hemi.color.set(p.hemiS); hemi.groundColor.set(p.hemiG); hemi.intensity = p.hemiI;
  scene.fog.color.set(p.fog); scene.fog.near = p.fogN; scene.fog.far = p.fogF;
  seaU.deep.value.set(p.deep); seaU.shallow.value.set(p.shallow); seaU.glint.value.set(p.glint); seaU.glintAmt.value = p.glintAmt;
  starMat.opacity = p.stars; skyState.moonOn = p.moon > 0; moon.material.opacity = p.moon; moonGlow.material.opacity = .45 * p.moon;
  cloudMat.color.set(p.cloud); skyState.sunDir.copy(sd);
  if (name === 'night' || name === 'nightFog' || name === 'twilight') skyState.moonDir.copy(sd);
  pts.forEach(l => { l.intensity = 0; });
}
export function setShadowFocus(x, y, z, size = 16) { // directional light follows a focus point
  const d = skyState.sunDir; sun.position.set(x + d.x * 50, y + Math.max(d.y, .35) * 50, z + d.z * 50); sun.target.position.set(x, y, z); sun.target.updateMatrixWorld();
  Object.assign(sun.shadow.camera, { left: -size, right: size, top: size, bottom: -size }); sun.shadow.camera.updateProjectionMatrix();
}
export function updateSky(t) { // call after camera placement
  sky.position.copy(camera.position); stars.position.copy(camera.position); clouds.position.set(camera.position.x, 0, camera.position.z);
  sea.position.set(Math.round(camera.position.x / 10) * 10, 0, Math.round(camera.position.z / 10) * 10); seaFar.position.copy(sea.position);
  const md = skyState.moonDir; moon.position.copy(camera.position).addScaledVector(md, 1100); moon.lookAt(camera.position); moonGlow.position.copy(moon.position);
  moon.visible = moonGlow.visible = skyState.moonOn;
  seaU.uT.value = t; seaU.uAmp.value = WAVE.amp; WAVE.t = t;
}

// ======================= SHIP =======================
export const DECK = 2.2, HL = 13;
export function halfW(z) { const u = z / HL; if (u > 0) return 3.6 * Math.pow(Math.max(0, 1 - Math.pow(u, 2.2)), .55); return 3.6 * (1 - .26 * Math.pow(-u, 2.6)); }
export function topY(z) { const u = z / HL; return DECK + .78 + (u > 0 ? .95 : .55) * Math.pow(Math.abs(u), 2.2); }
function botY(z) { const u = z / HL; return -1.9 + 1.5 * Math.pow(Math.max(0, u), 3) + .5 * Math.pow(Math.max(0, -u), 3); }
const HULLC = [[-99, '#6e2b28'], [.02, '#efe2c4'], [.22, '#5a3a2a'], [DECK - .05, '#d8a23e'], [DECK + .2, '#2e6662'], [DECK + .62, '#d8a23e'], [99, '#d8a23e']];
function hullColor(y) { for (let i = HULLC.length - 1; i >= 0; i--) if (y >= HULLC[i][0]) return new THREE.Color(HULLC[i][1]); return new THREE.Color(HULLC[0][1]); }
function buildHull() {
  const NZ = 60, NA = 64, pos = [], col = [], idx = [];
  for (let i = 0; i <= NZ; i++) {
    const z = -HL + 2 * HL * i / NZ, w = Math.max(halfW(z), 0.0001), yt = topY(z), yb = botY(z);
    for (let j = 0; j <= NA; j++) {
      const a = -Math.PI / 2 + Math.PI * j / NA, s = Math.sin(a), sx = Math.sign(s) * Math.pow(Math.abs(s), .55);
      const y = yb + (yt - yb) * Math.pow(1 - Math.cos(a), .75); pos.push(w * sx, y, z); const c = hullColor(y); col.push(c.r, c.g, c.b);
    }
  }
  for (let i = 0; i < NZ; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + NA + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
const woodTex = canvasTex(512, 512, (x, w, h) => { const r = rng(5); const cs = ['#c98f55', '#bd8249', '#d39b60', '#c48a50']; for (let i = 0; i < 8; i++) { x.fillStyle = cs[i % 4]; x.fillRect(i * 64, 0, 64, h); x.fillStyle = 'rgba(90,50,25,.9)'; x.fillRect(i * 64, 0, 3, h); for (let k = 0; k < 3; k++) { const yy = r() * h; x.fillRect(i * 64, yy, 64, 3); } x.fillStyle = 'rgba(120,70,30,.18)'; for (let k = 0; k < 6; k++) x.fillRect(i * 64 + 8 + r() * 48, 0, 2, h); } }, { repeat: [.5, .5] });
export const ship = group({ parent: scene });
export const shipBody = group({ parent: ship }); // rolls/pitches
export const SP = {}; // named ship parts
{
  const hull = mesh(buildHull(), toon(0xffffff, { vc: true, side: THREE.DoubleSide }), { parent: shipBody }); SP.hull = hull;
  // transom
  const sh = new THREE.Shape(); const z0 = -HL, w0 = halfW(z0), yt = topY(z0), yb = botY(z0); const NA = 24;
  for (let j = 0; j <= NA; j++) { const a = -Math.PI / 2 + Math.PI * j / NA, s = Math.sin(a), sx = Math.sign(s) * Math.pow(Math.abs(s), .55); const y = yb + (yt - yb) * Math.pow(1 - Math.cos(a), .75); j ? sh.lineTo(w0 * sx, y) : sh.moveTo(w0 * sx, y); }
  const tr = mesh(new THREE.ShapeGeometry(sh), toon('#5a3a2a', { side: THREE.DoubleSide }), { parent: shipBody }); tr.position.z = z0;
  // stern windows (gold frames)
  for (const x of [-1.6, -.55, .55, 1.6]) { mesh(rbox(.7, .55, .08, .05), toon('#d8a23e'), { p: [x, DECK + .2, z0 - .03], parent: shipBody }); mesh(rbox(.5, .38, .1, .04), toon('#ffd27a', { emissive: '#ffb347', ei: .0, unique: true }), { p: [x, DECK + .2, z0 - .05], parent: shipBody }).name = 'sternWin'; }
  // deck
  const ds = new THREE.Shape(); const pts2 = []; for (let i = 0; i <= 40; i++) { const z = -HL + 2 * HL * i / 40; pts2.push([halfW(z) * .985, z]); }
  ds.moveTo(-pts2[0][0], pts2[0][1]); pts2.forEach(([w, z]) => ds.lineTo(-w, z)); for (let i = pts2.length - 1; i >= 0; i--) ds.lineTo(pts2[i][0], pts2[i][1]);
  const dg = new THREE.ShapeGeometry(ds, 24); dg.rotateX(Math.PI / 2); // shape y -> -z? fix: rotate so shape y maps to +z
  { const p = dg.attributes.position; dg.computeVertexNormals(); const n = dg.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0); dg.index && dg.index.array.reverse(); }
  const deck = mesh(dg, toon('#ffffff', { map: woodTex, ol: 0, side: THREE.DoubleSide }), { parent: shipBody, cast: false }); deck.position.y = DECK; SP.deck = deck;
  // rail caps
  for (const sgn of [-1, 1]) { const cps = []; for (let i = 0; i <= 40; i++) { const z = -HL + 2 * HL * i / 40 * .999; cps.push(new THREE.Vector3(sgn * halfW(z), topY(z) + .03, z)); }
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cps), 80, .085, 6), toon('#e2b06a'), { parent: shipBody }); }
  // masts, yards, sails
  const mastM = toon('#8a5a36'), sailM = toon('#f3e6c9', { side: THREE.DoubleSide }), ropeM = toon('#3a2a22', { ol: 0 });
  SP.masts = [];
  for (const [mz, mh] of [[5.8, 19], [-1.8, 21]]) {
    const mg = group({ p: [0, DECK, mz], parent: shipBody }); SP.masts.push(mg);
    mesh(new THREE.CylinderGeometry(.2, .3, mh, 12), mastM, { p: [0, mh / 2, 0], parent: mg });
    mesh(new THREE.CylinderGeometry(.75, .75, .22, 14), toon('#6e4528'), { p: [0, mh * .62, 0], parent: mg }); // top platform
    const yards = [[mh * .32, 9.2, 4.6], [mh * .6, 7.4, 3.9], [mh * .86, 5.4, 2.8]];
    yards.forEach(([yy, yw, sh2], k) => {
      const yd = mesh(new THREE.CylinderGeometry(.11, .11, yw, 8), mastM, { p: [0, yy, .25], r: [0, 0, 90], parent: mg });
      const sg = new THREE.PlaneGeometry(yw * .94, sh2, 10, 8); const sp = sg.attributes.position;
      for (let i = 0; i < sp.count; i++) { const u = sp.getX(i) / (yw * .94) + .5, v = sp.getY(i) / sh2 + .5; sp.setZ(i, Math.sin(Math.PI * u) * (.35 + .65 * Math.sin(Math.PI * v * .9 + .2)) * 1.1); sp.setX(i, sp.getX(i) * (1 - .06 * (1 - v))); }
      sg.computeVertexNormals(); const s = mesh(sg, sailM, { p: [0, yy - sh2 / 2 - .1, .35], parent: mg }); s.name = 'sail';
    });
    // shrouds
    for (const sgn of [-1, 1]) for (const dz of [-1.3, -.4, .5]) cylBetween([0, mh * .62, 0], [sgn * (halfW(mz + dz) + .02), topY(mz + dz) - DECK, dz], .028, ropeM, mg, 4);
  }
  // bowsprit + stays
  const bs = cylBetween([0, topY(HL - .6) - .2, HL - .8], [0, topY(HL) + 2.2, HL + 6], .16, mastM, shipBody, 10);
  cylBetween([0, DECK + 19 * .86, 5.8], [0, topY(HL) + 2.1, HL + 5.6], .03, ropeM, shipBody, 4);
  cylBetween([0, DECK + 21 * .86, -1.8], [0, DECK + 19 * .9, 5.8], .03, ropeM, shipBody, 4);
  cylBetween([0, DECK + 21 * .9, -1.8], [0, topY(-HL) + .1, -HL + .3], .03, ropeM, shipBody, 4);
  // flag
  const flag = mesh(new THREE.PlaneGeometry(1.6, 1, 6, 3), toon('#c8423a', { side: THREE.DoubleSide }), { p: [0, DECK + 21 + .6, -1.8 - .9], r: [0, 90, 0], parent: shipBody }); SP.flag = flag;
  // deckhouse (captain's cabin outside)
  const dh = group({ p: [0, DECK, -11], parent: shipBody }); SP.deckhouse = dh;
  mesh(rbox(4.6, 1.15, 3.4, .08), toon('#7b4f30'), { p: [0, .575, 0], parent: dh });
  mesh(rbox(5.0, .16, 3.8, .06), toon('#2e6662'), { p: [0, 1.22, 0], parent: dh });
  mesh(rbox(1.4, .5, 1.0, .06), toon('#8a5a36'), { p: [-.8, 1.5, -.3], parent: dh }); // skylight
  for (const x of [-1.15, -.8, -.45]) mesh(rbox(.26, .3, .04, .03), toon('#ffd27a', { emissive: '#ffb347', ei: 0, unique: true }), { p: [x, 1.52, .21], parent: dh }).name = 'sky';
  mesh(rbox(.9, .95, .1, .05), toon('#4a2e1c'), { p: [1.0, .5, 1.72], parent: dh }); // door
  mesh(new THREE.SphereGeometry(.05, 8, 6), toon('#d8a23e'), { p: [.7, .55, 1.79], parent: dh });
  SP.cabinWin = mesh(rbox(.8, .45, .1, .05), toon('#ffd27a', { emissive: '#ffb347', ei: 0, unique: true }), { p: [-1.05, .72, 1.72], parent: dh });
  mesh(rbox(.95, .58, .06, .04), toon('#d8a23e'), { p: [-1.05, .72, 1.69], parent: dh });
  // helm wheel
  const wh = group({ p: [0, DECK, -8.3], parent: shipBody }); SP.wheel = wh;
  mesh(rbox(.3, 1.1, .3, .05), toon('#7b4f30'), { p: [0, .55, 0], parent: wh });
  const wr = group({ p: [0, 1.25, .2], parent: wh }); SP.wheelRot = wr;
  mesh(new THREE.TorusGeometry(.55, .045, 6, 24), toon('#a8703e'), { parent: wr }); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; cylBetween([0, 0, 0], [Math.cos(a) * .75, Math.sin(a) * .75, 0], .03, toon('#a8703e'), wr, 5); }
  // hatch
  mesh(rbox(1.8, .28, 1.8, .05), toon('#7b4f30'), { p: [0, DECK + .14, 2.5], parent: shipBody });
  SP.hatchHole = mesh(new THREE.BoxGeometry(1.4, .02, 1.4), basic('#120c08'), { p: [0, DECK + .29, 2.5], parent: shipBody, cast: false });
  // barrels, crates, rope coils
  const barrel = (p, s = 1) => { const g = group({ p, parent: shipBody }); const lg = new THREE.LatheGeometry([[0, 0], [.32, 0], [.38, .35], [.32, .7], [0, .7]].map(([a, b]) => new THREE.Vector2(a * s, b * s)), 14); mesh(lg, toon('#9a6234'), { parent: g }); for (const hy of [.15, .55]) mesh(new THREE.TorusGeometry(.35 * s, .025, 4, 18), toon('#3b3b44'), { p: [0, hy * s, 0], r: [90, 0, 0], parent: g }); return g; };
  [[2.5, DECK, -3.5], [2.1, DECK, -4.3], [-2.6, DECK, 4.2], [-2.4, DECK, -2.6]].forEach(p => barrel(p));
  [[-2.3, DECK, 0.8, .9], [-2.2, DECK + .9, 0.9, .6], [2.4, DECK, 1.5, .8]].forEach(([x, y, z, s]) => mesh(rbox(s, s, s, .05), toon('#b07a45'), { p: [x, y + s / 2, z], r: [0, 12, 0], parent: shipBody }));
  for (const [x, z] of [[1.1, 4.8], [-1.2, -5.0]]) for (let k = 0; k < 3; k++) mesh(new THREE.TorusGeometry(.38 - k * .02, .07, 6, 18), toon('#c9a46a'), { p: [x, DECK + .07 + k * .12, z], r: [90, 0, 0], parent: shipBody });
}

// ======================= PROPS =======================
// --- sandglass: f = fraction drained (0 full top .. 1 empty top); warm 0..1 glows orange
const GPROF = [[0.06, 0], [0.16, .08], [0.34, .26], [0.42, .45], [0.40, .62], [0.30, .78], [0.0, .82]]; // half profile (r, y>=0) scaled by size
function bulbR(y) { y = Math.abs(y); for (let i = 1; i < GPROF.length; i++) if (y <= GPROF[i][1]) { const a = GPROF[i - 1], b = GPROF[i], t = (y - a[1]) / (b[1] - a[1]); return a[0] + (b[0] - a[0]) * t; } return 0; }
export function makeSandglass(size = .5) {
  const g = group(); g.userData.size = size; const S = size / 1.8; // glass height ~ size
  const prof = []; for (let i = GPROF.length - 1; i >= 0; i--) prof.push(new THREE.Vector2(GPROF[i][0] * .98, -GPROF[i][1])); for (let i = 0; i < GPROF.length; i++) prof.push(new THREE.Vector2(GPROF[i][0] * .98, GPROF[i][1]));
  const inner = group({ parent: g }); inner.scale.setScalar(S * 1.05); g.userData.inner = inner;
  const glassM = toon('#dff3ff', { transparent: true, opacity: .32, ol: 0, unique: true, depthWrite: false }); g.userData.glassM = glassM;
  const glass = mesh(new THREE.LatheGeometry(prof, 24), glassM, { parent: inner, cast: false }); glass.renderOrder = 2;
  const sandM = toon('#e7b65c', { ol: 0, unique: true }); g.userData.sandM = sandM;
  const top = mesh(new THREE.BufferGeometry(), sandM, { parent: inner, cast: false }); const bot = mesh(new THREE.BufferGeometry(), sandM, { parent: inner, cast: false });
  const stream = mesh(new THREE.CylinderGeometry(.012, .012, 1, 5), sandM, { parent: inner, cast: false }); g.userData.parts = { top, bot, stream };
  // frame (wood discs + 3 posts)
  const fr = group({ parent: g }); const woodM = toon('#7b4a2b');
  for (const y of [-.86, .86]) mesh(new THREE.CylinderGeometry(.5, .5, .1, 20), woodM, { p: [0, y * S * 1.05, 0], s: [S * 1.05, S * 1.05, S * 1.05], parent: fr });
  for (let k = 0; k < 3; k++) { const a = k * 2 * Math.PI / 3 + .5; mesh(new THREE.CylinderGeometry(.035, .035, 1.72, 6), woodM, { p: [Math.cos(a) * .44 * S * 1.05, 0, Math.sin(a) * .44 * S * 1.05], s: [S * 1.05, S * 1.05, S * 1.05], parent: fr }); }
  g.userData.f = -1; setSand(g, 0); return g;
}
export function setSand(g, f, flow = true) {
  f = clamp(f); const P = g.userData.parts;
  if (Math.abs(f - g.userData.f) > .002) {
    g.userData.f = f;
    // top: sand fills from neck (y=.02) to level hT
    const hT = .02 + (1 - f) * .5; const tp = [new THREE.Vector2(0, .02)]; for (let i = 0; i <= 10; i++) { const y = .02 + (hT - .02) * i / 10; tp.push(new THREE.Vector2(bulbR(y) * .9, y)); } tp.push(new THREE.Vector2(0, hT - .04 * (1 - f)));
    P.top.geometry.dispose(); P.top.geometry = new THREE.LatheGeometry(tp, 18); P.top.visible = f < .995;
    const hB = .05 + f * .42; const bp = [new THREE.Vector2(0, -.8)]; for (let i = 0; i <= 8; i++) { const y = -.8 + (hB * .55) * i / 8; bp.push(new THREE.Vector2(bulbR(y) * .9, y)); } bp.push(new THREE.Vector2(0, -.8 + hB));
    P.bot.geometry.dispose(); P.bot.geometry = new THREE.LatheGeometry(bp, 18);
    const yTop = .02, yBot = -.8 + hB; P.stream.scale.y = Math.max(.01, yTop - yBot); P.stream.position.y = (yTop + yBot) / 2;
  }
  P.stream.visible = flow && f < .995;
}
export function setWarm(g, k) { const m = g.userData.glassM; m.color.set('#dff3ff').lerp(new THREE.Color('#ff9a3c'), k); m.opacity = .32 + .25 * k; m.emissive = m.emissive || new THREE.Color(); m.emissive.set('#ff7a1a').multiplyScalar(k * .55); g.userData.sandM.emissive = g.userData.sandM.emissive || new THREE.Color(); g.userData.sandM.emissive.set('#ff8a2a').multiplyScalar(k * .35); }
// falling grains (macro shots)
const grainGeo = new THREE.SphereGeometry(.006, 5, 4);
export function makeGrains(n = 70) { const gm = noOutline(new THREE.MeshToonMaterial({ color: '#f0c070', gradientMap: null })); gm.userData.noInk = true; const im = new THREE.InstancedMesh(grainGeo, gm, n); im.castShadow = false; im.userData.n = n; return im; }
const _m4 = new THREE.Matrix4();
export function updateGrains(im, glassG, t, speed = 1) { // grains inside glass inner space
  const inner = glassG.userData.inner; if (im.parent !== inner) inner.add(im); const r = rng(9); const yTop = .02, yBot = -.8 + .05 + glassG.userData.f * .42;
  for (let i = 0; i < im.userData.n; i++) { const ph = r(), sp = .6 + r() * .6; const u = ((t * speed * sp * 1.4 + ph) % 1); const y = yTop - u * u * (yTop - yBot); const jx = (r() - .5) * .03 * u, jz = (r() - .5) * .03 * u; _m4.makeTranslation(jx, y, jz); im.setMatrixAt(i, _m4); }
  im.instanceMatrix.needsUpdate = true;
}
// --- bell
export function makeBell() {
  const g = group(); const prof = [[0, .02], [.12, .02], [.16, -.05], [.19, -.25], [.25, -.42], [.31, -.5], [.3, -.52], [0, -.52]].reverse().map(([r, y]) => new THREE.Vector2(r, y));
  const swing = group({ parent: g }); g.userData.swing = swing;
  mesh(new THREE.LatheGeometry(prof, 24), toon('#e8b040', { emissive: '#5a3a10', ei: .35, unique: true }), { parent: swing });
  mesh(new THREE.TorusGeometry(.08, .025, 6, 12), toon('#b07a2a'), { p: [0, .06, 0], parent: swing });
  const cl = group({ p: [0, -.05, 0], parent: swing }); g.userData.clapper = cl; cylBetween([0, 0, 0], [0, -.4, 0], .018, toon('#555'), cl, 5); mesh(new THREE.SphereGeometry(.05, 10, 8), toon('#555'), { p: [0, -.42, 0], parent: cl });
  const rope = cylBetween([0, -.42, 0], [0, -1.15, 0], .02, toon('#d8b98a', { ol: .002 }), cl, 5); mesh(new THREE.SphereGeometry(.045, 8, 6), toon('#d8b98a'), { p: [0, -1.17, 0], parent: cl });
  return g;
}
export function setBell(g, swing, clap) { g.userData.swing.rotation.x = swing; g.userData.clapper.rotation.x = clap; }
// --- lantern
export function makeLantern(on = true) {
  const g = group(); const metal = toon('#2d2a33');
  mesh(new THREE.CylinderGeometry(.13, .15, .05, 10), metal, { p: [0, 0, 0], parent: g });
  const gm = toon('#ffd27a', { emissive: '#ffb347', ei: on ? 1 : 0, unique: true, ol: .003 }); g.userData.glassM = gm;
  mesh(new THREE.CylinderGeometry(.11, .11, .26, 10), gm, { p: [0, .16, 0], parent: g, cast: false });
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + .78; cylBetween([Math.cos(a) * .12, .02, Math.sin(a) * .12], [Math.cos(a) * .12, .3, Math.sin(a) * .12], .012, metal, g, 4); }
  mesh(new THREE.ConeGeometry(.15, .12, 10), metal, { p: [0, .36, 0], parent: g });
  mesh(new THREE.TorusGeometry(.05, .012, 4, 10), metal, { p: [0, .45, 0], parent: g });
  const glow = glowSprite('#ffb04a', 1.6, { opacity: on ? .55 : 0, fog: true }); glow.position.y = .16; g.add(glow); g.userData.glow = glow;
  return g;
}
export function lanternOn(g, k) { g.userData.glassM.emissiveIntensity = k; g.userData.glow.material.opacity = .55 * k; }
// --- rock
export function makeRock(seed, s = 1, col = '#59627a') {
  const geo = new THREE.IcosahedronGeometry(1, 3); const p = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = noise3(v.x * 1.3 + seed, v.y * 1.3, v.z * 1.3) * .28 + noise3(v.x * 3 + seed, v.y * 3, v.z * 3) * .1; v.multiplyScalar(1 + n); if (v.y < -.2) v.y = -.2 + (v.y + .2) * .3; p.setXYZ(i, v.x, v.y, v.z); }
  geo.computeVertexNormals(); const m = mesh(geo, toon(col), {}); m.scale.set(s, s * .9, s); return m;
}
export const reef = group({ parent: scene }); reef.visible = false;
{ const r = rng(21); const spots = [[0, 0, 0, 4.2, 2.6], [-6, 0, 3, 3, 1.6], [6.5, 0, -1, 3.4, 2.1], [-3, 0, -6, 2.4, 1.2], [3, 0, 7, 2.2, 1.0], [-11, 0, -3, 2.8, 1.8], [11, 0, 5, 2.6, 1.5], [0, 0, 12, 3.2, 1.9], [-8, 0, 10, 2, 1.1], [9, 0, -9, 3, 1.4]];
  spots.forEach(([x, y, z, s, h], i) => { const m = makeRock(i * 7.3, s); m.scale.y = h; m.position.set(x, -0.4, z); m.rotation.y = r() * 6; reef.add(m); }); }
// --- signpost (floating, '?')
export const signpost = group({ parent: scene }); signpost.visible = false;
{ mesh(new THREE.CylinderGeometry(.09, .1, 3.2, 8), toon('#8a5a36'), { p: [0, .8, 0], parent: signpost });
  const tx = canvasTex(256, 128, (x, w, h) => { x.fillStyle = '#c99a62'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(90,50,25,.35)'; for (let i = 0; i < 6; i++) x.fillRect(0, 12 + i * 20, w, 3); x.fillStyle = '#3b2414'; x.font = '700 100px Prompt'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('?', w / 2, h / 2 + 6); });
  const bd = group({ p: [0, 2.0, 0], parent: signpost }); mesh(rbox(1.7, .7, .1, .05), toon('#b07a45'), { parent: bd }); mesh(new THREE.PlaneGeometry(1.55, .6), toon('#ffffff', { map: tx, ol: 0 }), { p: [0, 0, .06], parent: bd, cast: false }); signpost.userData.tex = tx;
  mesh(new THREE.CylinderGeometry(.45, .55, .5, 10), toon('#8a5a36'), { p: [0, -.6, 0], parent: signpost }); }
export function redrawSign() { const tx = signpost.userData.tex, x = tx.userData.ctx; x.fillStyle = '#c99a62'; x.fillRect(0, 0, 256, 128); x.fillStyle = 'rgba(90,50,25,.35)'; for (let i = 0; i < 6; i++) x.fillRect(0, 12 + i * 20, 256, 3); x.fillStyle = '#3b2414'; x.font = '700 100px Prompt'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('?', 128, 70); tx.needsUpdate = true; }

// ======================= DECK SET (props placed on the brig) =======================
export const D = {}; // deck props (ship local)
{
  // binnacle cabinet with the ship's sandglass
  const bc = group({ p: [1.75, DECK, -6.6], parent: shipBody }); D.cab = bc;
  mesh(rbox(.75, .8, .55, .05), toon('#7b4f30'), { p: [0, .4, 0], parent: bc });
  mesh(rbox(.85, .08, .65, .03), toon('#5a3a22'), { p: [0, .82, 0], parent: bc });
  D.glass = makeSandglass(.5); D.glass.position.set(0, .86 + .25, 0); bc.add(D.glass);
  // lantern post
  const lp = group({ p: [2.45, DECK, -6.75], parent: shipBody }); mesh(new THREE.CylinderGeometry(.06, .07, 2.1, 8), toon('#5a3a22'), { p: [0, 1.05, 0], parent: lp });
  cylBetween([0, 2.0, 0], [-.45, 2.0, 0], .035, toon('#5a3a22'), lp, 6); D.lantern = makeLantern(); D.lantern.position.set(-.45, 1.55, 0); lp.add(D.lantern); D.lanternPost = lp;
  cylBetween([-.45, 2.0, 0], [-.45, 2.0 - .0, 0], .01, toon('#222'), lp, 3);
  // belfry
  const bf = group({ p: [-1.45, DECK, -6.6], parent: shipBody }); D.belfry = bf;
  for (const x of [-.55, .55]) mesh(rbox(.16, 2.2, .16, .03), toon('#7b4f30'), { p: [x, 1.1, 0], parent: bf });
  mesh(rbox(1.4, .18, .22, .04), toon('#6a4228'), { p: [0, 2.22, 0], parent: bf });
  mesh(rbox(1.6, .1, .3, .04), toon('#2e6662'), { p: [0, 2.37, 0], parent: bf });
  D.bell = makeBell(); D.bell.position.set(0, 2.12, 0); bf.add(D.bell);
  // tally marks on right post (chalk) — redrawn per shot
  D.tallyTex = canvasTex(64, 256, () => { }); const tp = mesh(new THREE.PlaneGeometry(.15, .6), basic('#ffffff', { map: D.tallyTex, transparent: true }), { p: [.55, 1.15, .085], parent: bf, cast: false }); D.tally = tp;
  // second lantern on mainmast
  D.lantern2 = makeLantern(); D.lantern2.position.set(.35, DECK + 1.6, -1.8 + .25); shipBody.add(D.lantern2); cylBetween([.22, DECK + 2.1, -1.55], [.35, DECK + 2.1, -1.55], .02, toon('#222'), shipBody, 3);
  // crate for sitting near binnacle
  D.crate = mesh(rbox(.6, .5, .6, .05), toon('#b07a45'), { p: [1.0, DECK + .25, -5.2], r: [0, 8, 0], parent: shipBody });
  // 8-glass shelf on starboard rail
  const sf = group({ p: [0, 0, 0], parent: shipBody }); D.shelf = sf; sf.visible = false;
  D.shelfGlasses = [];
  for (let k = 0; k < 8; k++) { const z = 2.4 - k * .72; const x = halfW(z) - .05; const sg = makeSandglass(.42); sg.position.set(x, topY(z) + .11 + .21, z); sf.add(sg); D.shelfGlasses.push(sg); }
  const plank = new THREE.Group(); sf.add(plank); for (let k = 0; k < 9; k++) { const z = 2.75 - k * .66; mesh(rbox(.5, .07, .7, .02), toon('#c99a62'), { p: [halfW(z) - .05, topY(z) + .09, z], parent: plank }); }
}
let _tn = -1;
export function drawTally(n) { if (n === _tn) return; _tn = n; const x = D.tallyTex.userData.ctx; x.clearRect(0, 0, 64, 256); x.strokeStyle = 'rgba(255,255,250,.92)'; x.lineWidth = 5; x.lineCap = 'round'; for (let i = 0; i < n; i++) { const grp = Math.floor(i / 4), k = i % 4; const y = 20 + grp * 120; if (k < 4) { x.beginPath(); x.moveTo(12 + k * 12, y); x.lineTo(14 + k * 12, y + 80); x.stroke(); } } D.tallyTex.needsUpdate = true; }

// ======================= CABIN SET (interior, far from the sea) =======================
export const cabin = group({ p: [600, 60, 0], parent: scene }); cabin.visible = false; export const CB = {};
{
  const wallTex = canvasTex(512, 512, (x, w, h) => { const cs = ['#7a4a2c', '#6f4227', '#835233']; for (let i = 0; i < 8; i++) { x.fillStyle = cs[i % 3]; x.fillRect(0, i * 64, w, 64); x.fillStyle = 'rgba(40,20,10,.8)'; x.fillRect(0, i * 64, w, 3); } }, { repeat: [1, 1] });
  const floor = mesh(new THREE.PlaneGeometry(7, 7), toon('#ffffff', { map: woodTex, ol: 0 }), { r: [-90, 0, 0], parent: cabin }); floor.receiveShadow = true;
  const back = mesh(new THREE.PlaneGeometry(7, 3.2), toon('#ffffff', { map: wallTex, ol: 0 }), { p: [0, 1.6, -2.6], parent: cabin });
  for (const s of [-1, 1]) mesh(new THREE.PlaneGeometry(6, 3.2), toon('#ffffff', { map: wallTex, ol: 0 }), { p: [s * 3.1, 1.6, .4], r: [0, -s * 90, 0], parent: cabin });
  mesh(new THREE.PlaneGeometry(7, 7), toon('#4a2e1c', { ol: 0 }), { p: [0, 3.2, 0], r: [90, 0, 0], parent: cabin });
  for (const z of [-2, -.6, .8, 2.2]) mesh(rbox(6.4, .18, .22, .03), toon('#5a3a22'), { p: [0, 3.08, z], parent: cabin });
  // window with night backdrop
  const wg = group({ p: [-1.2, 1.75, -2.58], parent: cabin }); CB.win = wg;
  mesh(rbox(1.5, 1.1, .12, .06), toon('#d8a23e'), { parent: wg });
  CB.winTex = canvasTex(256, 192, () => { }); CB.winPane = mesh(new THREE.PlaneGeometry(1.3, .9), basic('#ffffff', { map: CB.winTex, fog: false }), { p: [0, 0, .07], parent: wg, cast: false });
  cylBetween([0, -.45, .1], [0, .45, .1], .025, toon('#d8a23e'), wg, 5); cylBetween([-.65, 0, .1], [.65, 0, .1], .025, toon('#d8a23e'), wg, 5);
  // table
  const tb = group({ p: [0, 0, -.5], parent: cabin }); CB.table = tb;
  mesh(rbox(2.6, .1, 1.5, .04), toon('#8a5a36'), { p: [0, .95, 0], parent: tb });
  for (const [x, z] of [[-1.15, -.6], [1.15, -.6], [-1.15, .6], [1.15, .6]]) mesh(rbox(.12, .95, .12, .03), toon('#6a4228'), { p: [x, .47, z], parent: tb });
  // chart
  CB.mapTex = canvasTex(640, 900, () => { });
  CB.map = mesh(new THREE.PlaneGeometry(1.0, 1.4), toon('#ffffff', { map: CB.mapTex, ol: 0 }), { p: [-.15, 1.006, .05], r: [-90, 0, 0], parent: tb, cast: false });
  // ship tokens
  const token = (c) => { const g = group(); mesh(new THREE.CapsuleGeometry(.025, .09, 4, 8), toon(c), { r: [90, 0, 0], s: [1, 1, .6], parent: g }); mesh(new THREE.PlaneGeometry(.07, .08), toon('#f3e6c9', { side: THREE.DoubleSide }), { p: [0, .06, 0], parent: g }); return g; };
  CB.tokA = token('#7b4f30'); CB.tokA.position.set(0, 1.03, 0); tb.add(CB.tokA);
  CB.tokB = token('#c8423a'); CB.tokB.position.set(0, 1.03, 0); tb.add(CB.tokB);
  // dividers
  const dv = group({ parent: tb }); CB.div = dv; for (const s of [-1, 1]) { const leg = group({ parent: dv }); leg.rotation.z = s * .35; cylBetween([0, 0, 0], [0, -.22, 0], .007, toon('#c0c4cc'), leg, 4); } mesh(new THREE.SphereGeometry(.018, 8, 6), toon('#c0c4cc'), { parent: dv });
  // slate with chalk
  CB.slateTex = canvasTex(512, 320, () => { });
  // slate sits above the table: y 1.02 sank its lower edge into the table top; frame is the same colour as the table
  const sl = group({ p: [.86, 1.062, .25], r: [-80, -18, 0], parent: tb }); sl.rotation.order = 'YXZ'; CB.slate = sl;  // YXZ: tilt then yaw (XYZ dipped the left end ~10 cm into the table)
  mesh(rbox(.64, .44, .04, .02), toon('#d9a35e'), { parent: sl }); mesh(new THREE.PlaneGeometry(.56, .36), basic('#ffffff', { map: CB.slateTex }), { p: [0, 0, .022], parent: sl, cast: false });
  // candle + compass + logbook
  const cd = group({ p: [-1.0, 1.0, -.45], parent: tb }); mesh(new THREE.CylinderGeometry(.04, .045, .22, 10), toon('#f3ead2'), { p: [0, .11, 0], parent: cd }); mesh(new THREE.CylinderGeometry(.09, .1, .03, 12), toon('#c9a046'), { p: [0, .015, 0], parent: cd });
  const fl = mesh(new THREE.SphereGeometry(.03, 8, 6), basic('#ffcf5a'), { p: [0, .26, 0], s: [1, 1.8, 1], parent: cd, cast: false }); CB.flame = fl; const fg = glowSprite('#ffb04a', .9, { opacity: .7, fog: true }); fg.position.y = .26; cd.add(fg); CB.candle = cd;
  mesh(new THREE.CylinderGeometry(.13, .13, .05, 18), toon('#c9a046'), { p: [.55, 1.025, -.5], parent: tb }); mesh(new THREE.CircleGeometry(.11, 18), toon('#f3ead2', { ol: 0 }), { p: [.55, 1.052, -.5], r: [-90, 0, 0], parent: tb, cast: false });
  // logbook (open)
  CB.logTex = canvasTex(1024, 640, () => { }); const lb = group({ p: [0, 1.0, .1], parent: tb }); CB.log = lb; lb.visible = false;
  mesh(rbox(1.0, .04, .66, .02), toon('#6e2b28'), { p: [0, .02, 0], parent: lb }); const pg = new THREE.PlaneGeometry(.96, .62, 12, 2); { const p = pg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, .03 * Math.abs(Math.sin(x / .48 * Math.PI))); } pg.computeVertexNormals(); }
  CB.logPage = mesh(pg, toon('#ffffff', { map: CB.logTex, ol: 0 }), { p: [0, .045, 0], r: [-90, 0, 0], parent: lb, cast: false });
  const ql = group({ parent: lb }); CB.quill = ql; mesh(new THREE.ConeGeometry(.012, .28, 6), toon('#f5f1e6'), { p: [0, .14, 0], r: [0, 0, 0], parent: ql }); mesh(new THREE.PlaneGeometry(.06, .22), toon('#f5f1e6', { side: THREE.DoubleSide }), { p: [0, .17, 0], parent: ql });
  // hanging lantern + shelf bottles
  CB.lantern = makeLantern(); CB.lantern.position.set(1.6, 2.35, -1.6); cabin.add(CB.lantern); cylBetween([1.6, 2.8, -1.6], [1.6, 3.2, -1.6], .012, toon('#222'), cabin, 3);
  mesh(rbox(1.6, .06, .3, .02), toon('#6a4228'), { p: [1.6, 1.7, -2.45], parent: cabin });
  [['#3d7a5a', .0], ['#7a3d3d', .35], ['#3d4f7a', .7]].forEach(([c, dx]) => mesh(new THREE.CylinderGeometry(.06, .07, .3, 10), toon(c), { p: [1.15 + dx, 1.88, -2.45], parent: cabin }));
  // a rolled map + globe on shelf
  mesh(new THREE.SphereGeometry(.16, 16, 12), toon('#4f8a9a'), { p: [2.1, 1.92, -2.42], parent: cabin });
}
let _wk = '';
export function drawWindow(kind) { if (kind === _wk) return; _wk = kind; const x = CB.winTex.userData.ctx, w = 256, h = 192; const g = x.createLinearGradient(0, 0, 0, h);
  if (kind === 'dawn') { g.addColorStop(0, '#7a8fd6'); g.addColorStop(.6, '#f2a9b6'); g.addColorStop(1, '#ffd29a'); } else { g.addColorStop(0, '#081133'); g.addColorStop(1, '#2a3f84'); }
  x.fillStyle = g; x.fillRect(0, 0, w, h); if (kind !== 'dawn') { x.fillStyle = '#fff6e0'; const r = rng(4); for (let i = 0; i < 40; i++) x.fillRect(r() * w, r() * h * .7, 2, 2); x.beginPath(); x.arc(190, 50, 18, 0, 7); x.fill(); }
  x.fillStyle = kind === 'dawn' ? '#5d7ab0' : '#0b1a44'; x.fillRect(0, h * .78, w, h * .22); CB.winTex.needsUpdate = true; }
// chart: coast on the right, rocks, dotted route; returns map-plane coords helper
export const MAPC = { routeEnd: [0, 0], real: [0, 0] };
let _mapKey = '';
export function drawMap(dotK = 1, showRocks = true, ghost = 0) { const key = [dotK, showRocks, ghost.toFixed(3)].join(); if (key === _mapKey) return; _mapKey = key; const x = CB.mapTex.userData.ctx, w = 640, h = 900;
  x.fillStyle = '#ead7a8'; x.fillRect(0, 0, w, h); const r = rng(8); for (let i = 0; i < 2000; i++) { x.fillStyle = `rgba(140,100,50,${r() * .06})`; x.fillRect(r() * w, r() * h, 3, 3); }
  x.fillStyle = 'rgba(120,160,170,.25)'; x.fillRect(0, 0, w, h);
  x.fillStyle = '#c9b77a'; x.beginPath(); x.moveTo(0, 0); x.lineTo(w, 0); for (let i = 20; i >= 0; i--) { const xx = i * w / 20; x.lineTo(xx, 130 + Math.sin(i * 1.3) * 26 + noise1(i * .7) * 22); } x.closePath(); x.fill();
  x.strokeStyle = '#5a3a22'; x.lineWidth = 4; x.stroke();
  x.fillStyle = '#6e8a4e'; for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(30 + r() * 580, 25 + r() * 70, 9 + r() * 9, 0, 7); x.fill(); }
  x.fillStyle = '#3b2414'; x.font = '600 46px Prompt'; x.textAlign = 'center'; x.fillText('ฝั่ง', 320, 78);
  if (showRocks) { x.fillStyle = '#4a3a30'; [[300, 230], [345, 250], [275, 262], [370, 222], [322, 280]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 11, 0, 7); x.fill(); }); }
  x.save(); x.translate(520, 760); x.strokeStyle = '#5a3a22'; x.fillStyle = '#8a2a20'; x.lineWidth = 3; x.beginPath(); x.arc(0, 0, 50, 0, 7); x.stroke(); for (let k = 0; k < 4; k++) { x.rotate(Math.PI / 2); x.beginPath(); x.moveTo(0, -66); x.lineTo(12, 0); x.lineTo(-12, 0); x.closePath(); x.fill(); } x.restore();
  const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40; pts.push([320 + Math.sin(u * 3.2) * 50 - u * 20, 860 - u * 430]); }
  x.fillStyle = '#3b2414'; const n = Math.floor(40 * dotK); for (let i = 0; i <= n; i++) { if (i % 2) continue; x.beginPath(); x.arc(pts[i][0], pts[i][1], 6, 0, 7); x.fill(); }
  MAPC.routeEnd = pts[40]; MAPC.real = [318, 262];
  if (ghost > 0) { const A = pts[40], B = MAPC.real; x.fillStyle = '#b8322a'; const m = 10; for (let i = 0; i <= m * ghost; i++) { if (i % 2) continue; const u = i / m; x.beginPath(); x.arc(lerp(A[0], B[0], u), lerp(A[1], B[1], u), 6, 0, 7); x.fill(); } }
  CB.mapTex.needsUpdate = true; }
export function mapToTable(px, py) { return [-.15 + (px / 640 - .5) * 1.0, 1.03, .05 + (py / 900 - .5) * 1.4]; }
let _slK = -1;
export function drawSlate(k) { k = Math.round(k * 60) / 60; if (k === _slK) return; _slK = k; const x = CB.slateTex.userData.ctx, w = 512, h = 320; x.fillStyle = '#22302b'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.05)'; const rr = rng(12); for (let i = 0; i < 30; i++) x.fillRect(rr() * w, rr() * h, 60, 4);
  x.save(); x.beginPath(); x.rect(0, 0, w * clamp(k * 2), h * .55); x.rect(0, h * .5, w * clamp(k * 2 - 1), h * .5); x.clip(); x.fillStyle = 'rgba(250,250,240,.95)'; x.textAlign = 'center'; x.font = '60px Itim'; x.fillText('ความเร็ว × เวลา', w / 2, 125); x.font = '48px Itim'; x.fillText('= เรืออยู่ตรงไหน', w / 2, 240); x.restore(); CB.slateTex.needsUpdate = true; }
let _lgK = -1;
export function drawLog(k) { k = Math.round(k * 90) / 90; if (k === _lgK) return; _lgK = k; const x = CB.logTex.userData.ctx, w = 1024, h = 640; x.fillStyle = '#f3e7c8'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(120,80,40,.15)'; x.fillRect(w / 2 - 6, 0, 12, h);
  x.strokeStyle = 'rgba(90,60,30,.55)'; x.lineWidth = 3; const r = rng(2); for (let l = 0; l < 9; l++) { x.beginPath(); let xx = 50; x.moveTo(xx, 80 + l * 58); while (xx < 440) { xx += 8; x.lineTo(xx, 80 + l * 58 + Math.sin(xx * .3 + l) * 5 + (r() - .5) * 4); } x.stroke(); }
  x.save(); x.beginPath(); x.rect(w / 2, 0, w / 2 * clamp(k * 1.6), h * .58); x.rect(w / 2, h * .55, w / 2 * clamp(k * 1.6 - .6), h * .45); x.clip(); x.fillStyle = '#4a2a14'; x.textAlign = 'center'; x.font = '700 104px Mali'; x.fillText('อุ่นระฆัง', w * .75, 260); x.font = '52px Itim'; x.fillText('= ทำก่อนเวลา', w * .75, 420); x.restore(); CB.logTex.needsUpdate = true; }

export const crewRock = makeRock(99, 1, '#66708a'); { const p = crewRock.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > .45) p.setY(i, .45 + (y - .45) * .15); } crewRock.geometry.computeVertexNormals(); } crewRock.scale.set(3.4, 1.1, 2.8); crewRock.visible = false; scene.add(crewRock);

export const sprayMat = toon('#f4f8ff', { ol: 0, unique: true }); sprayMat.userData.noInk = true;

export const rockCrate = mesh(rbox(.6, .4, .6, .05), toon('#b07a45'), {}); rockCrate.visible = false; scene.add(rockCrate);
