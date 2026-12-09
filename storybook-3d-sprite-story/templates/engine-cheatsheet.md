# Engine cheatsheet (src/)

Units: metres, y up. Times: seconds on the `src/timing.json` timeline, which includes the build-up pause.

## Files
| file | what it holds | edit for a new story? |
|---|---|---|
| engine.js | renderer, toon materials, mesh helpers, easing, post pass (ink lines, DOF, grade, leaks) | no (tune `POST` only) |
| world.js | sky, stars, moon, clouds, sea, lights + presets (lines 1-120 = generic) then the SETS (brig, deck props `D`, cabin `CB`, reef, signpost, rocks) | yes: keep the top, replace/add sets |
| chars.js | faces (`EX`, `drawFace`), stick limbs + IK (`pose`), Flow 2D sprites (`makeChar2D`, `updateSprites`), `makeCast` | rarely (new expression = add to `EX`) |
| shots.js | helpers + the shot list `S(...)`, `COVER`, `BENCH` | yes: the whole story lives here |
| main.js | frame(t): shot pick, transitions, bloom, one-word captions (y 1350), end fade | no (caption y/size only) |
| render.js | headless Chromium driver: stills / video / cover / bench / list | no |
| project.json | title, vo, pause, lines, cast, cover | yes |

## Materials and meshes (engine.js)
- `toon(color, {map, emissive, ei, ol, noInk, grad, unique})` cel material (3-step `GRAD`; `GRAD_FLAT`/`GRAD_2` softer). Ink lines come from the screen-space pass, so `ol` (hull outline) is only for characters.
- `basic(color, {transparent, opacity, map, side, depthWrite, fog, noInk})` unlit.
- `mesh(geo, mat, {p:[x,y,z], r:[deg,deg,deg], s, parent, cast, recv})`, `group({p, r, parent})`, `rbox(w,h,d)` (crisp box so the ink draws its edges), `cylBetween(a, b, r, mat, parent)`.
- `canvasTex(w, h, (ctx,w,h)=>{...}, {repeat})` for signs, maps, wood, labels. Redraw later via `tex.userData.ctx` + `tex.needsUpdate = true` (cache by a key so you redraw only when it changes, like `drawSlate(k)`).
- `obj.userData.noInk = true` keeps glass, water, spray and glows out of the ink pass.
- Tilted props on a table: set `g.rotation.order = 'YXZ'` (tilt then yaw), or an edge dips into the table. Give props a colour that differs from what they lie on.

## Light presets (world.js)
`Wd.applyLight('dusk' | 'twilight' | 'night' | 'nightFog' | 'sunrise', {overrides})`: sky gradient, sun, hemi, fog, sea colours, stars, moon. Overrides take any preset key (`fogN`, `fogF`, `sunI`, `top`...). Bright is the rule: even 'night' is a readable blue, never black.
`Wd.setShadowFocus(x, y, z, size)` once per shot, centred on the action (smaller size = sharper shadows).
`Wd.pts[0..3]` = 4 point lights (lanterns, glows); `applyLight` turns them off, the shot turns them on.
`moonAt(dx, dy)` puts the moon relative to the camera view. `Wd.WAVE.amp` sea swell. No sea: `Wd.sea.visible = false` + build a ground.

## Characters (chars.js)
- Cast comes from `project.json` `cast`: `{id, sprite:'C01', s:.55-.7 (child small, adult big), beard:'#hex', stache:true, stacheC, browC, browW, mouthY:.68-.74 (lower for a beard), eyeY, faceY, faceV, glasses2D:true, cheek, sink:105}`. Access as `CHARS.<id>`.
- `put(C, parent, P)` adds the char to a parent (scene, `shipBody`, a set group) and poses it. `pose(C, P)` fields:
  - `p:[x,y,z]` feet position in the parent, `ry` yaw deg (0 = facing +z), `rx`/`rz`
  - `lean` (fwd +), `twist`, `side` torso deg; `head:[pitch, yaw, roll]` deg (pitch + = look down)
  - `hL`, `hR` hand targets in TORSO space (`[x,y,z]` or Vector3; `toTorso(C, worldVec)` converts); `pL`, `pR` elbow poles
  - `sit:true` + `seat` (seat height), `hipY`, `fL`/`fR` feet in hips space, `walk:{ph, stride}` (ph = phase, e.g. `ph: lt * 10`, and move `p` forward with it)
  - `ex` expression, `blink` (`blinkAt(t, seed)`), `talk` (`talkAt(t)` from the VO envelope: lip-sync for whoever speaks), `look:[x,y]` pupils -1..1, `sweat:true`
- Expressions `EX`: neutral, calm, sleepy, yawn, sly, wink, shocked, scared, confident, worried, happy, sneaky, frown, sad, determined.
- `hold(C, warm, {f, at})` puts the char's hand prop (the sandglass in the example; swap `Wd.makeSandglass` in `initShots` for the new story's prop) at the chest and returns `{hL, hR, pL, pR}` to spread into the pose.
- Sprite rules (already in code, do not undo): view F < 24° < Q < 60° < S < 128° < B from the camera angle, mirrored on the other side; head anchored to the costume collar in the billboard plane and sunk `sink` px (2x sprite px) into the collar, so the neck hole never shows when leaning or nodding.

## Shots (shots.js)
```js
S('B07', 9.23, 'whip', (lt, t) => {            // id, start time, transition IN, body (lt = time in shot, t = global)
  Wd.applyLight('night'); deckLights(1, t);       // light first
  const tim = CHARS.tim;
  put(tim, shipBody, { p: [-1.1, DECK, -6.2], ry: 18, ex: 'sly', blink: blinkAt(t, 1), talk: talkAt(t) });
  const u = U(lt, 1.6, eOut);                     // 0..1 over 1.6 s with an easing
  camS([0.2, DECK + 1.4, -3.4], [-1.1, DECK + 1.2, -6.2], [-0.4, DECK + 1.3, -4.6], [-1.1, DECK + 1.25, -6.2], u, 40);
  dof(.5); Wd.setShadowFocus(...shipPt(-1.1, DECK, -6.2).toArray(), 6);
});
```
- Transitions: `'cut'`, `'dis'` (0.28 s dissolve), `'whip'` (motion-blur whip pan between shots, use on energy), `'sweep'` (warm light sweep, use for time skips).
- Cameras: `camW(p0, t0, p1, t1, u, fov, roll)` world space; `camS` ship space (moves with the ship's roll); `camC` cabin space. `p` = camera pos, `t` = look-at, interpolated by `u`. Orbit points: `orbS(center, r, angleDeg, h)`.
- `U(lt, dur, ease)` with `eIO`, `eOut`, `eIn`, `eSine`; `sstep(a, b, x)`; `lerp`; `clamp`. Shake: `SH.a = 1.5 * Math.exp(-(t - hit) * 2.2)` on an impact.
- `dof(k)` 0..1 background blur (focus = camera-to-target distance). `glowAt(C, k)` warm point light on the held prop.
- `reset(t)` runs before every shot: it hides all chars and optional sets and resets props. Every new set or prop must be reset there, then each shot shows only what it needs.
- `COVER` = the cover still (not on the timeline); `BENCH` = cast line-up for checking sprites (`node src/render.js bench out/bench.jpg '{"light":"dusk"}'`).

## Pacing that works (example)
37 shots in 70 s, median ~1.7 s, every shot moves (push-in, orbit, crane or whip), ~1 setup per caption line, fast cuts on the cheating montage, slow 3-4 s shots + silence for the build-up before the crash, one 'sweep' per time jump. Each shot answers the line being said (show the sand, the bell, the map, the rocks).

## Commands
- `node src/render.js stills out/chk 1.0 5.5 9.8` → out/chk/t1.00.jpg ... (~5 s each). `bash tools/sheet.sh out/chk out/sheet_` → 8x2 contact sheets. `NOCAP=1` hides captions, `NOFACE=1` hides faces.
- `node src/render.js list` prints the shot ids and times.
- `node src/render.js video out/x.mp4 <startFrame> <endFrame>` renders a frame range (30 fps).
