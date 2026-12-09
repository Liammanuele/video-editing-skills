// core: soft-lit 3D renderer (PCF soft shadows, fog, DOF, bloom, grade) + shared helpers
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export { THREE, RoundedBoxGeometry, mergeGeometries };

export const RW = 1080, RH = 1920;
export const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setSize(RW, RH); renderer.setPixelRatio(1);
renderer.toneMapping = THREE.NoToneMapping;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
export const scene = new THREE.Scene();
export const camera = new THREE.PerspectiveCamera(35, RW / RH, .05, 900);
camera.layers.enable(1);

// ---------- post: cheap gather DOF from a half/quarter-res blur pyramid + bloom chain + ACES + grade (one composite pass) ----------
const HF = THREE.HalfFloatType, LIN = { type: HF, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
const SAMPLES = 0;
const _dt = new THREE.DepthTexture(RW, RH); _dt.format = THREE.DepthStencilFormat; _dt.type = THREE.UnsignedInt248Type;
const rtMain = new THREE.WebGLRenderTarget(RW, RH, { type: HF, samples: SAMPLES, stencilBuffer: true, depthTexture: _dt });
const mk = (w, h) => new THREE.WebGLRenderTarget(w, h, LIN);
const hA = mk(RW / 2, RH / 2), hB = mk(RW / 2, RH / 2), qA = mk(RW / 4, RH / 4), qB = mk(RW / 4, RH / 4), eA = mk(RW / 8, RH / 8), eB = mk(RW / 8, RH / 8), bQA = mk(RW / 4, RH / 4), bQB = mk(RW / 4, RH / 4), bEA = mk(RW / 8, RH / 8), bEB = mk(RW / 8, RH / 8);
const VS = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); const qScene = new THREE.Scene(); qScene.add(quad); const qCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.frustumCulled = false;
const sm = (fs, u) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: fs, depthTest: false, depthWrite: false });
const MDown = sm(`uniform sampler2D t; uniform vec2 px; uniform float thr; varying vec2 vUv;
  void main(){ vec3 c=(texture2D(t,vUv+px*vec2(-.5,-.5)).rgb+texture2D(t,vUv+px*vec2(.5,-.5)).rgb+texture2D(t,vUv+px*vec2(-.5,.5)).rgb+texture2D(t,vUv+px*vec2(.5,.5)).rgb)*.25;
    if(thr>0.){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(thr,thr*1.6,l); } gl_FragColor=vec4(min(c,vec3(40.)),1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() }, thr: { value: 0 } });
const MBlur = sm(`uniform sampler2D t; uniform vec2 dir; varying vec2 vUv;
  void main(){ vec3 c=texture2D(t,vUv).rgb*.227; c+=(texture2D(t,vUv+dir*1.385).rgb+texture2D(t,vUv-dir*1.385).rgb)*.316; c+=(texture2D(t,vUv+dir*3.23).rgb+texture2D(t,vUv-dir*3.23).rgb)*.07; gl_FragColor=vec4(c,1.); }`, { t: { value: null }, dir: { value: new THREE.Vector2() } });
export const PU = { tC: { value: null }, tD: { value: null }, tH: { value: hA.texture }, tQ: { value: qA.texture }, tE: { value: eA.texture }, tBQ: { value: bQA.texture }, tBE: { value: bEA.texture },
  near: { value: .05 }, far: { value: 900 }, focus: { value: 5 }, aperture: { value: .6 }, nearK: { value: 1 }, bloom: { value: .5 }, exposure: { value: 1 },
  uSat: { value: .92 }, uLift: { value: new THREE.Vector3(.03, .035, .06) }, uTint: { value: new THREE.Vector3(1, 1, 1) }, uFlash: { value: 0 }, uRed: { value: 0 }, uGamma: { value: 1 } };
const MComp = sm(`#include <packing>
  uniform sampler2D tC,tD,tH,tQ,tE,tBQ,tBE; uniform float near,far,focus,aperture,nearK,bloom,exposure,uSat,uFlash,uRed,uGamma; uniform vec3 uLift,uTint; varying vec2 vUv;
  vec3 RRT(vec3 v){ vec3 a=v*(v+0.0245786)-0.000090537; vec3 b=v*(0.983729*v+0.4329510)+0.238081; return a/b; }
  vec3 aces(vec3 c){ const mat3 I=mat3(vec3(0.59719,0.07600,0.02840),vec3(0.35458,0.90834,0.13383),vec3(0.04823,0.01566,0.83777)); const mat3 O=mat3(vec3(1.60475,-0.10208,-0.00327),vec3(-0.53108,1.10813,-0.07276),vec3(-0.07367,-0.00605,1.07602)); c*=exposure/.6; c=I*c; c=RRT(c); c=O*c; return clamp(c,0.,1.); }
  vec3 srgb(vec3 c){ return mix(c*12.92, 1.055*pow(c,vec3(1./2.4))-.055, step(.0031308,c)); }
  void main(){ float d=texture2D(tD,vUv).x; float z=-perspectiveDepthToViewZ(d,near,far);
    float coc=aperture*abs(z-focus)/max(z,.001); if(z<focus) coc*=nearK; float b=clamp(coc,0.,1.)*3.;
    vec3 s=texture2D(tC,vUv).rgb, h=texture2D(tH,vUv).rgb, q=texture2D(tQ,vUv).rgb, e=texture2D(tE,vUv).rgb;
    vec3 c= b<1. ? mix(s,h,b) : b<2. ? mix(h,q,b-1.) : mix(q,e,b-2.);
    c+= (texture2D(tBQ,vUv).rgb*.55+texture2D(tBE,vUv).rgb*.9)*bloom;
    c=aces(c); c=srgb(c);
    float l=dot(c,vec3(.299,.587,.114)); c=mix(vec3(l),c,uSat)*uTint; c=pow(max(c,0.),vec3(uGamma)); c=uLift+c*(1.-uLift);
    float dv=length((vUv-.5)*vec2(.75,1.)); c=mix(c,vec3(.85,.12,.1),uRed*smoothstep(.25,.7,dv)); c=mix(c,vec3(1.,.98,.95),uFlash);
    gl_FragColor=vec4(c,1.); }`, PU);
function pass(mat, target) { quad.material = mat; renderer.setRenderTarget(target); renderer.render(qScene, qCam); }
function down(src, dst, thr = 0) { MDown.uniforms.t.value = src.texture; MDown.uniforms.px.value.set(1 / src.width, 1 / src.height); MDown.uniforms.thr.value = thr; pass(MDown, dst); }
function blur(a, b, k = 1) { MBlur.uniforms.t.value = a.texture; MBlur.uniforms.dir.value.set(k / a.width, 0); pass(MBlur, b); MBlur.uniforms.t.value = b.texture; MBlur.uniforms.dir.value.set(0, k / a.height); pass(MBlur, a); }
export const POST = { thr: 1.1 };
export function render() {
  beamGuard();
  renderer.setRenderTarget(rtMain); renderer.render(scene, camera);
  down(rtMain, hA); blur(hA, hB, 1.2); down(hA, qA); blur(qA, qB, 1.4); blur(qA, qB, 2.2); down(qA, eA); blur(eA, eB, 1.5); blur(eA, eB, 2.5);
  down(hA, bQA, POST.thr); blur(bQA, bQB, 1.5); down(bQA, bEA); blur(bEA, bEB, 2);
  PU.tC.value = rtMain.texture; PU.tD.value = rtMain.depthTexture; PU.near.value = camera.near; PU.far.value = camera.far;
  pass(MComp, null);
}
export function focusOn(dist, aperture = .6, nearK = 1) { PU.focus.value = dist; PU.aperture.value = aperture; PU.nearK.value = nearK; }

// ---------- random / noise ----------
export function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const PERM = (() => { const r = rng(99), p = [...Array(256).keys()]; for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } return p.concat(p); })();
const fade = t => t * t * t * (t * (t * 6 - 15) + 10);
function grad2(h, x, y) { const a = h & 7; const u = a < 4 ? x : y, v = a < 4 ? y : x; return ((a & 1) ? -u : u) + ((a & 2) ? -2 * v : 2 * v); }
export function noise2(x, y) {
  const X0 = Math.floor(x) & 255, Y0 = Math.floor(y) & 255; x -= Math.floor(x); y -= Math.floor(y); const u = fade(x), v = fade(y);
  const a = PERM[X0] + Y0, b = PERM[X0 + 1] + Y0;
  return .25 * ((1 - v) * ((1 - u) * grad2(PERM[a], x, y) + u * grad2(PERM[b], x - 1, y)) + v * ((1 - u) * grad2(PERM[a + 1], x, y - 1) + u * grad2(PERM[b + 1], x - 1, y - 1)));
}
export function fbm(x, y, oct = 4) { let s = 0, a = 1, f = 1, n = 0; for (let i = 0; i < oct; i++) { s += a * noise2(x * f, y * f); n += a; a *= .5; f *= 2.03; } return s / n; }
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export const eOut = t => { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); };
export const eIO = t => { t = clamp(t, 0, 1); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
export const D2R = Math.PI / 180;

// ---------- materials ----------
export const Mat = (o = {}) => { o = Object.assign({}, o); delete o.roughness; delete o.metalness; return new THREE.MeshLambertMaterial(o); };
export const std = (color, o = {}) => Mat(Object.assign({ color }, o));
export const flat = (color, o = {}) => std(color, Object.assign({ flatShading: true }, o));
export const vcol = (o = {}) => Mat(Object.assign({ vertexColors: true, flatShading: true }, o));
export const emis = (color, k = 1, o = {}) => new THREE.MeshBasicMaterial(Object.assign({ color: new THREE.Color(color).multiplyScalar(k), toneMapped: false }, o));
export function colorize(g, col) { const c = new THREE.Color(col), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }

// ---------- canvas textures ----------
export function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.userData = { c, x, draw }; return t; }
export function redraw(tex, ...a) { const { c, x, draw } = tex.userData; x.clearRect(0, 0, c.width, c.height); draw(x, c.width, c.height, ...a); tex.needsUpdate = true; }
const TEX = {};
export function softTex() { return TEX.soft || (TEX.soft = canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); })); }
export function cloudTex(seed = 1) {
  const k = 'cl' + seed; if (TEX[k]) return TEX[k];
  return TEX[k] = canvasTex(512, 256, (c) => {
    const r = rng(seed); for (let i = 0; i < 70; i++) { const x = 60 + r() * 392, y = 70 + r() * 120, rr = 30 + r() * 70; const g = c.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, `rgba(255,255,255,${.22 + r() * .2})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
  });
}
export function blobTex() { return TEX.blob || (TEX.blob = canvasTex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(.5, 'rgba(0,0,0,.3)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); })); }
export function blob(parent, r, x = 0, y = 0, z = 0, a = 1) { const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false, opacity: a })); m.rotation.x = -Math.PI / 2; m.position.set(x, y + .01, z); m.renderOrder = 1; parent.add(m); return m; }
export function fx(m) { m.layers.set(1); m.traverse(o => o.layers.set(1)); return m; }

// ---------- sky dome ----------
export function skyDome(parent, o) {
  const u = { top: { value: new THREE.Color(o.top) }, mid: { value: new THREE.Color(o.mid) }, bot: { value: new THREE.Color(o.bot) }, sunDir: { value: new THREE.Vector3(...(o.sunDir || [0, .1, -1])).normalize() }, sunCol: { value: new THREE.Color(o.sunCol || '#ffd9a0') }, sunK: { value: o.sunK ?? .8 }, midH: { value: o.midH ?? .12 } };
  const m = new THREE.Mesh(new THREE.SphereGeometry(800, 48, 24), new THREE.ShaderMaterial({ uniforms: u, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: `varying vec3 vD; void main(){ vD=normalize(position); vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=p.xyww; }`,
    fragmentShader: `uniform vec3 top,mid,bot,sunDir,sunCol; uniform float sunK,midH; varying vec3 vD;
    void main(){ float h=vD.y; vec3 c=h>midH? mix(mid,top,smoothstep(midH,.65,h)) : mix(bot,mid,smoothstep(-.12,midH,h));
      float s=max(dot(normalize(vD),sunDir),0.); c+=sunCol*(pow(s,8.)*.35+pow(s,64.)*.6)*sunK; gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }));
  m.renderOrder = -10; m.frustumCulled = false; parent.add(m); m.userData.u = u; return m;
}
export function sunDisc(parent, pos, r, col, glowR, glowCol, a = 1) {
  const g = new THREE.Group(); g.position.set(...pos); parent.add(g);
  const d = new THREE.Mesh(new THREE.CircleGeometry(r, 48), emis(col, 1.6, { fog: false })); g.add(d);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex(), color: new THREE.Color(glowCol), transparent: true, opacity: a, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.scale.set(glowR, glowR, 1); g.add(s);
  fx(g); g.lookAt(0, pos[1], 0); return g;
}
export function stars(parent, n, seed = 3, minY = .12) {
  const r = rng(seed), p = [], s = [];
  for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, y = minY + r() * (1 - minY); const q = Math.sqrt(1 - y * y); p.push(Math.cos(a) * q * 700, y * 700, Math.sin(a) * q * 700); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  const m = new THREE.Points(g, new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false, color: new THREE.Color(1.4, 1.4, 1.5), transparent: true, opacity: .8, fog: false, depthWrite: false, toneMapped: false }));
  parent.add(fx(m)); return m;
}

// ---------- volumetric light: soft cone (headlamp / god ray) ----------
export const BEAMS = [];
const _bl = new THREE.Vector3();
// dim a beam when the camera sits inside its cone (avoids the facet streaks seen from inside)
export function beamGuard() { for (const b of BEAMS) { if (!b.parent) continue; b.updateMatrixWorld(true); _bl.copy(camera.position); b.worldToLocal(_bl); const { len, rad, k } = b.userData.beam; const zr = clamp(_bl.z / len, 0, 1); const rr = Math.hypot(_bl.x, _bl.y) / Math.max(rad * zr, .05); const inside = _bl.z > -.3 && _bl.z < len * 1.1 ? clamp(1.6 - rr, 0, 1) : 0; b.userData.u.uK.value = k * (1 - .9 * inside); } }
export function beam(parent, len, rad, col, k = 1, o = {}) {
  const g = new THREE.ConeGeometry(rad, len, 40, 8, true); g.translate(0, -len / 2, 0); g.rotateX(-Math.PI / 2);
  const u = { uCol: { value: new THREE.Color(col) }, uK: { value: k }, uLen: { value: len }, uSoft: { value: o.soft ?? 1.6 }, uNear: { value: o.near ?? .08 } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false,
    vertexShader: `varying float vZ; varying vec3 vN; varying vec3 vV; varying float vD; void main(){ vZ=position.z; vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); vD=length(mv.xyz); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 uCol; uniform float uK,uLen,uSoft,uNear; varying float vZ; varying vec3 vN; varying vec3 vV; varying float vD;
    void main(){ float z=clamp(vZ/uLen,0.,1.); float e=pow(abs(dot(normalize(vN),normalize(vV))),uSoft); float a=pow(1.-z,1.4)*smoothstep(0.,uNear,z)*e*uK*smoothstep(.5,2.5,vD); gl_FragColor=vec4(uCol*a,1.); }` }));
  m.renderOrder = 5; m.frustumCulled = false; parent.add(fx(m)); m.userData.u = u; m.userData.beam = { len, rad, k }; BEAMS.push(m); return m;
}
// floating particles (dust / fireflies / motes): additive sprites drifting in a box
export function motes(parent, n, box, col, size, seed = 1, o = {}) {
  const r = rng(seed), p = new Float32Array(n * 3), base = [];
  for (let i = 0; i < n; i++) base.push([box[0] + r() * (box[3] - box[0]), box[1] + r() * (box[4] - box[1]), box[2] + r() * (box[5] - box[2]), r() * 6.28, .3 + r() * .7]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.Points(g, new THREE.PointsMaterial({ size, map: softTex(), color: new THREE.Color(col).multiplyScalar(o.k || 1.6), transparent: true, opacity: o.a ?? .9, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, sizeAttenuation: true }));
  m.userData.tick = (t) => { const amp = o.amp ?? .25, rise = o.rise ?? .05; base.forEach(([x, y, z, ph, sp], i) => { p[i * 3] = x + Math.sin(t * .7 * sp + ph) * amp; p[i * 3 + 1] = y + Math.sin(t * .9 * sp + ph * 2) * amp * .6 + t * rise * sp; p[i * 3 + 2] = z + Math.cos(t * .6 * sp + ph) * amp; }); g.attributes.position.needsUpdate = true; if (o.blink) m.material.opacity = (o.a ?? .9) * (.65 + .35 * Math.sin(t * 3)); };
  m.userData.tick(0); m.frustumCulled = false; parent.add(fx(m)); return m;
}
// layered mist card (soft cloud texture), always horizontal-ish facing camera Z
export function mist(parent, w, h, pos, col, a, seed = 1, o = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: cloudTex(seed), color: new THREE.Color(col), transparent: true, opacity: a, depthWrite: false, fog: o.fog ?? false, toneMapped: true }));
  m.position.set(...pos); if (o.rotX != null) m.rotation.x = o.rotX; if (o.rotY != null) m.rotation.y = o.rotY; m.renderOrder = o.order ?? 3; parent.add(fx(m)); return m;
}

// ---------- lighting rig per scene ----------
export function lights(parent, o) {
  const hemi = new THREE.HemisphereLight(o.sky, o.ground, o.hemi ?? 1.2); parent.add(hemi);
  const key = new THREE.DirectionalLight(o.key, o.keyI ?? 2.2); key.position.set(...o.keyPos); key.target.position.set(...(o.keyTgt || [0, 0, 0]));
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); const S = o.shadowSize || 6, sc = key.shadow.camera; sc.left = -S; sc.right = S; sc.top = S; sc.bottom = -S; sc.near = .5; sc.far = o.shadowFar || 80; key.shadow.bias = -.0004; key.shadow.normalBias = .02; key.shadow.radius = 3;
  parent.add(key, key.target);
  let fill = null; if (o.fill) { fill = new THREE.DirectionalLight(o.fill, o.fillI ?? .6); fill.position.set(...(o.fillPos || [-5, 3, 4])); parent.add(fill); }
  return { hemi, key, fill };
}
export function setFog(col, near, far) { scene.fog = new THREE.Fog(col, near, far); }

// ---------- camera ----------
const _t = new THREE.Vector3();
export function lookCam(pos, tgt, fov = 35, roll = 0) { camera.position.set(...pos); camera.fov = fov * (window.FOVK || 1.2); camera.updateProjectionMatrix(); camera.up.set(Math.sin(roll), Math.cos(roll), 0); _t.set(...tgt); camera.lookAt(_t); camera.updateMatrixWorld(); }
// keys: [t, [px,py,pz], [tx,ty,tz], fov, {cut}]  linear drift between keys, hard cut when next key has cut
export function camKeys(keys, t, shake = .004) {
  let a = keys[0], b = keys[keys.length - 1];
  for (let i = 0; i < keys.length - 1; i++) if (t >= keys[i][0] && t < keys[i + 1][0]) { a = keys[i]; b = keys[i + 1]; break; }
  if (t < keys[0][0]) b = a; if (t >= keys[keys.length - 1][0]) a = b;
  const u = (b === a || (b[4] && b[4].cut)) ? 0 : clamp((t - a[0]) / (b[0] - a[0]), 0, 1); const e = u * u * (3 - 2 * u) * .35 + u * .65;
  const P = a[1].map((v, i) => lerp(v, b[1][i], e)), T = a[2].map((v, i) => lerp(v, b[2][i], e));
  P[0] += Math.sin(t * 1.3) * shake + Math.sin(t * 3.1) * shake * .3; P[1] += Math.sin(t * 1.7 + 1) * shake * .8;
  lookCam(P, T, lerp(a[3], b[3], e), Math.sin(t * .9) * shake * .15);
  return T;
}
export const distTo = (p) => camera.position.distanceTo(_t.set(...p));
// project a world point to output-canvas pixels
export function toScreen(v) { const p = v.clone().project(camera); return [(p.x * .5 + .5) * RW, (-p.y * .5 + .5) * RH, p.z]; }
