# Engine cheatsheet

Units are metres. A shot is `S(t0, t1, { grade, build(G) { … return things }, update(t, lt, s) { … } })`.
`build` runs when the shot starts (the previous shot's group is disposed), `update` runs every frame and must set the
camera. Paper pieces are re-aimed at the camera after `update`, automatically.

## The world (`soi.js`) — 3D
- The soi runs along **z**. The arch with the soi name is at z ≈ 18, the lane is 6 m wide (x -3 … 3), kerbs and
  pavements at |x| 3-4.6, 13 shophouses per side (`hz(i)` = centre z of house i, 4.2 m apart), the canal railing at
  z ≈ -38 and open water beyond (water level y -0.55, far bank ≈ z -190).
- Hero rooftop: `soi().home` = `{ x0 4.6, x1 13.6, z0, z1, y, cz }` (house 12, right side, z ≈ -34.4).
  Neighbour roof: `soi().aunt` (house 11). `roofs()` adds stools, tank, clothesline, plants, bulb strings.
- `soi()` returns `{ G, basin, home, aunt, setNight(n), setLan(on), setWin(k), tick(t) }` (lanterns, window glow).
  `basin.ripple(t, k)` animates the lotus basin by the hero's door (x 3.95, z -35.45).
- Sign texts: `Object.assign(TXT, { arch, ruleHead, ruleNo, rule1, rule2, ruleIcon(c, cx, cy, R) })` before the first
  `soi()` call. The blue rule sign stands on the left pavement near z 0.4.
- `sky(G, mode, { keyTgt: [x,y,z], shadow: size, hemiK, keyK, fogK })`, modes `day morn dusk night silver dead dawn`.
  Point `keyTgt` at the subject and keep `shadow` small (6-16) for close shots, 20-30 for wide ones.
- `moon(G, [x,y,z], r)`, `clouds(G, [[x,y,z,scale]…], colour, { emisK })`, `motes`, `mist`, `beam` (core3.js).
- The `world(G, mode, o)` helper in the story files does all of that and sets the paper tint for the light.

## Building extra sets and props (`kit.js`) — 3D
- `const B = new Batch(); B.box(w,h,d,col,x,y,z,ry) .rbox .cyl(r1,r2,h,col,x,y,z,seg) .sph(r,col,x,y,z,sx,sy,sz)
  .cone .lathe(pts,col,…); B.mesh(G)` merges everything into one flat-shaded mesh. `B.mesh(G, { emis: true })` = unlit glow.
- Ready props: `stool(B,col,x,z,y)`, `pot(B,x,z,s,kind,y)`, `dragonJar(B,x,z,s)`, `cart(G,x,z,ry)`, `basin(G,x,z,s)`,
  `bread(parent,s)`, `glassOfWater(G,x,y,z,s)`, `shopBag(parent,col)`.
  Attach a prop to a hand with `bread(p.armR.low)` then `position.set(0, -.3, .04)`.
- `label(G, w, h, draw(c, W, H), x, y, z, ry, { px, emis, alpha })` = a flat sign drawn with canvas 2D (Thai text OK).
- `glowSprite(G, col, size, x, y, z, a)`, a `THREE.PointLight` for a warm lamp. `canvasTex(w, h, draw)` for textures.
- The example `story/shots.js` has `room()` (bedroom with window) and `schoolSet()` as patterns for small sets.

## Paper characters (`paper.js`) — 2D pieces in the 3D world
`person(G, o)` returns the rig `{ root, body, head, hair, armL, armR, legL, legR, setFace(e) }`.
- Options: `s` size (kid .66, adult .9-1), `wide`, `skin`, `shirt`, `shirt2` (pattern colour), **`pat`** (`stripe dot
  check zig diamond leaf plain`), `ps` pattern size (.05-.09), `pants`, `pantsPat`, `shorts`, `long` (long sleeves),
  `skirt` + `skirtLen`, `apron`, `bag`, `pack`, `cap`, `glasses`, `hair`, `hairStyle` (`short tuft bob long bun pony pig
  bald`), `shoes`.
- Place and turn: `p.root.position.set(x, y, z); p.root.rotation.y = a` (0 faces +z, PI faces the canal).
- Poses (from kit.js): `stand(p, t)`, `walk(p, phase)` (phase = time × 6.2), `sit(p, t, seatH)`, `unsit(p)`.
  Then override joints: `p.head.rotation.set(pitch, yaw, 0)`, `p.armR.up.rotation.set(-2.4, 0, .4)` (raised),
  `p.armR.low.rotation.x`, `p.body.rotation.x` (lean). `p.setFace('normal' | 'happy' | 'shock' | 'sad' | 'talk' | 'sleep')`.
- Seen from behind, the face features hide and the back hair shows. That works; profile shows one eye.

`pmat({ c1, c2, pat, ps, pk, ang, c3, pat2, ps2, pk2, c4, gk, gr, piv, layer, emis, grain })` = the paper material.
- Patterns: `plain stripe dot check scale zig fan blotch diamond leaf`. `fan` = ribs around `piv` (`ps` = radians per
  rib, use it for fins, wings, tails). `pat2`/`c3` adds a second pattern on top. `c4`+`gk`+`gr` = radial colour fade.
- **`layer`** decides what is on top (higher = nearer) and which piece drops a shadow on which.
- `emis` 0-1 keeps a piece bright at night (glowing creatures). `PAPER.tint` darkens all paper to match the scene.

Creatures:
- `flyer(G, (cd, pm) => { cd.add(geometry, pm({…}), x, y); …; return (t) => { animate rotations }; }, { s, seed })`
  → `{ root, swim(t), ph }`. Side view, +x is the head, about 1 unit long. Geometry helpers: `poly(points)`,
  `smooth(points, n, closed)`, `fanGeo(0, 0, points)` (a fin that rotates around its root), `rrect(w, h, r)`,
  `new THREE.CircleGeometry(r, 20)`. See `kiteBird` in `templates/shots-starter.js`.
- Move them with `place(f, x, y, z, yaw, pitch)` or `hover(f, t, cx, cy, cz, radius, speed, phase, bob)`; call
  `f.swim(t)` when you use `place`. The card flips by itself so the belly stays down.
- `fish(G, kind, { s, seed, selfLit })` = the 11 bundled sky fish (`koi koiRed gold betta bettaT mack aro puff neon cat
  angel`). `school(G, n, { s, seed, lit })` + `sc.set((d, i) => [x, y, z, yaw, pitch, 0, scale])` = hundreds of small
  paper fish (d.a … d.d are random 0-1 per fish). For another creature redraw `schoolTex` in paper.js.
- `giantP(G, { lit })` = the giant paper head: `g.g.position / g.g.scale`, `g.aim = { idx: 0, pos: [x, y, z] }` pins one
  eye at a world point, `g.eyes[i].look(dx, dy)`, `.pupil(k)`, `g.eyes[i].g.visible = false` shows a sleeping lid,
  `g.tick(t, waterY, k)` every frame. It is a stage flat that turns to the camera around the vertical axis.
  For another giant, copy `giantP` and replace the pieces. `bigEye(G, R)` (giant.js) is the flat eye alone.

## Camera, look, overlays
- `ck([[lt0, [camera xyz], [look-at xyz], fov], [lt1, …]], lt, aperture, shake)` moves between keys and focuses on the
  look-at point. aperture 0 = all sharp, .1-.3 wide shots, .5 close-ups. Always give two keys a little apart.
- `grade: { sat, exp, bloom, thr, tint: [r,g,b], gamma }`. Sepia flashback: `sat .16, tint [1.12, 1, .8]`.
- Shot flags: `noHud`, `noCap`, `vig`, `fadeIn`, `fadeOut`, `black: [[t0, t1]]` (dip to black),
  `flat2d: true` + `ui(X, t, lt)` = a pure 2D card drawn with canvas (1080×1920), `over(X, t, lt, s)` = 2D drawing on
  top of the 3D frame (speech bubble, icons; `toScreen(v)` gives pixel coordinates of a 3D point).
- `HUD = { t0, t1, title, rule: [label, text], times: [[t, 'HH:MM'], …], icon: false }`.
- `COVER = { t, pill, l1, l2, y }`: frame time for the background, red pill text, white line, big lime line.

## Sound (`audio.py`)
SFX makers: `tick clock swish blup pop thud hollow paper steps birds wind swell rumble drone bell buzz flicker heart
breath splashy rattle film ping` — call them with clip times in the EPISODE cue sheet. No whoosh on cuts.
Music: `secA(a, b)` bright, `secC(a, b)` uneasy, `secD(a, b)` low pulse for the reveal, `padc`/`pluck` for accents.
Gates `(from, to, level)` silence the music in the build-up pauses.
