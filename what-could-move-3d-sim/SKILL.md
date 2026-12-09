---
name: what-could-move-3d-sim
description: Turn a Thai voice-over into a 9:16 "What Could Move / ต้องใช้อะไรถึงจะ…" 3D simulation explainer built from real downloaded 3D models (rigged animals, vehicles, people, drones, helicopters), huge instanced crowds, in-world numbers and 1-3 word captions.
---

# What Could Move — 3D simulation explainer (real 3D models)⁠​​‌‌​​‌​​‌‌‌​‌‌‌‌‌​‌​‌‌‌‌​​‌​‌‌​‌‌​‌​‌​​​​​‌‌‌​‌​‌⁠

Vertical 1080x1920 30 fps clip in the style of the English shorts "What Could Move A Cybertruck?" / "Could You Move Mount Everest To America?":
a question ("ต้องใช้อะไรถึงจะยกช้างได้?") answered by trying absurd options one by one, each shown as a continuous 3D camera move:
**one item close up -> pull back to reveal thousands of them -> the number in 3D -> the result**. Nonstop fast VO, 1-3 word captions, a light plucky music bed, foley/whoosh SFX.

**Files:** the engine, 14 bundled 3D models, tools and the example are in this skill folder. Copy it into a work folder first; all paths below are relative to its root.

Worked example: "ยกช้างต้องใช้อะไร". The full example is in `engine/` (it is the elephant episode) and a backup copy in `example/elephant/`.

## Look rules (rule 1 matters most)
1. **Every object is a REAL detailed 3D model** (GLB from Sketchfab/Objaverse, PBR textures, HDR environment light). Never sculpt props out of primitives, never paste a flat picture/texture to stand in for many objects (e.g. balloons on a football field must be real 3D balloons, instanced).
2. Bright game-engine look: blue sky dome + soft clouds, light-blue grid "simulation" floor (`stage()`), sun + shadows, ACES, mild bloom. Real places (football fields) use scanned models on the same grid.
3. Almost no hard cuts: shots are joined by a **whip pan** (camera yaw + 2D smear) and at most one **3D card flip**. A new view every ~1.5-3 s; never hold the same framing > 3 s.
4. Scale reveals = close-up of ONE item -> pull back to thousands (instancing). Show counts with a counter label in 3D.
5. Highlight the thing being talked about in **translucent green** (`prepHL` + `hl`, or the elephant's trunk-only highlight).
6. Numbers live inside the 3D world: coral/orange bold Kanit labels with a white outline (`label()`), no glow, no 2D UI cards.
7. Captions: 1-3 words, white bold Kanit 70 px, soft dark shadow only, centred at y 1500 (78 %), cut with the speech, no pop animation.
8. Audio: VO tightened (dead air -> 0.08 s, 1.12x), light C-Am-F-G pluck bed ~112 BPM ducked under VO, phone-swipe "fwip" on every whip, ticks for counters, pops for labels, thumps/clanks for impacts, buzz/rotor for machines. Loudness -14 LUFS. Two files: มีเพลง / ไม่มีเพลง.
9. No intro, no logo, no CTA card. End on a question shot with every option in one frame + a big "?".

## Inputs to ask the user for
- The question/topic, or the VO file (mp3/wav). If there is no VO yet, write a ~60 s Thai script first (hook question -> 4-6 options, each with a sourced number -> a twist -> closing question), with a SPACE between phrases, ~840 Thai chars for 60 s after tightening. Put the numbers' sources in script.md.
- The script text that matches the VO (for alignment and correct spelling). Numbers in captions are written as digits.
- Optional: cover title (2 lines). Otherwise write one.

## Pipeline (all commands from the skill root; engine needs Node 18+, Playwright Chromium, ffmpeg, Python 3 + numpy + Pillow + soundfile; see SETUP.md)
1. **Tighten the VO**: `python3 tools/tighten.py vo.mp3 work/vo-tight.wav [GAP=0.08] [SPEED=1.12]` -> `vo-tight.wav` + `vo-tight-chunks.json`. The VO length after this is the clip length (END).
2. **Align phrases**: `python3 tools/align.py work/vo-tight-chunks.json script.txt work/phrases.json` (no ASR needed when the VO reads the script verbatim; check the printed groups). If the VO differs from the script, run ASR (sherpa-onnx whisper-turbo from GitHub releases works in the cloud) and fix script.txt first.
3. **Captions**: `python3 tools/make_caps.py work/phrases.json work/capsplit.txt engine/caps.js`. The first run writes capsplit.txt (one line per phrase); split each line into 1-3 word pieces with `|`, write numbers as digits (`4,000 กิโลกรัม`), run again.
4. **Models**: list every object the script needs. Reuse the bundled ones (table below) when they fit. For new ones see "Getting new models".
5. **Shots**: write `engine/shots.js` (see the API below; copy patterns from the elephant example). Shot boundaries = phrase starts from phrases.json. One option per shot group, 3-6 s each.
6. **Check stills before rendering**: `cd engine && node render.js stills ../work/st 1 3.5 6 …` (2-3 per shot) then `python3 sheet.py ../work/st ../work/sheet.jpg` and LOOK at the sheet: scale, feet on the floor, nothing floating/clipping, labels readable, captions not covering the subject.
7. **Render**: `bash render_all.sh <END> 4` -> `out/full.mp4` (~2.5 s/frame per worker on cloud SwiftShader: 60 s clip ≈ 20-25 min with 4 workers; `GPU=1` on a Mac/PC with a graphics card is much faster). Run it in the background and wait for it to exit; never poll with sleep loops. For a fix, `bash render_seg.sh <name> <startFrame> <endFrame> 4` renders only that range.
8. **Audio**: edit the SFX timings at the bottom of `engine/audio.py` (fwip at every TRANS time, ticks on counters, pop on labels, etc.) and `END`, then `python3 audio.py ../work/vo-tight.wav ../work/mix` -> `mix-music-raw.wav` + `mix-nomusic-raw.wav`.
9. **Finish**: `bash finish.sh out/full.mp4 ../work/mix/mix-music-raw.wav ../work/mix/mix-nomusic-raw.wav ../final "<ชื่อคลิป>"` (max 24 MB each by default) -> two mp4s at -14 LUFS, crf raised until each file < max MB.
10. **Cover**: `node render.js cover ../final/ปก` -> `ปก-A.jpg` (COVERS in shots.js: a moment + a 2-line title, white outline, dark soft shadow, no glow).
11. Deliver both mp4s + cover + `CREDITS.txt` (CC-BY credit lines for every model used; the user must paste them in the description).

## shots.js API
```js
export const END = 59.7;                       // clip length (s) = tightened VO length
export const SHOTS = [ { t0, t1, grade: { exp, bloom, sat }, build(G) { …add objects to group G…; return S }, update(t, lt, S) { …animate; camera… }, ov(t, lt, S) { optional 2D overlay } } ];
export const TRANS = [ { t: 3.8, kind: 'whip', dir: 1 }, { t: 20.82, kind: 'flip' } ];   // at shot boundaries
export const COVERS = [ { t: 16.7, cam(S) {…}, draw() { title([[line, size, colour], …], y) } } ];
```
- Shots must be stateless (built fresh from t; parallel render workers start mid-clip). `t` = clip time, `lt` = time inside the shot.
- Camera: `camKeys([[lt, [camPos], [target], fov], …], lt, shake)` eased between keys; `lookCam(pos, tgt, fov)` for one-off.
- Helpers in core3.js: `clamp lerp ease eOut eIO rng std D2R setFog`; in shots.js: `kf` keyframes, `pop` label pop, `hlk` highlight window, `fmt` thousands separator.
- props.js: `stage(G,{shadowSize,keyPos})`, `elephant({trunkHL,curl,phase})` (.setTrunk(0..1) J-hook curl, .setHL(k), .nose bones, root.userData.tick), `pickup('hilux'|'red')`, `balloon(col)`, `balloonCloud(G,n,centre,radii,seed)`, `balloonLayer(G,cx,cz,w,d,step,seed).update(fill,cam)` (450k instanced balloons with LOD), `strings`, `lines`, `field(x,z)` (scanned football pitch clipped to 74x103 m), `barbell()`, `crate()`, `log()`, `chinook()` (.spin(t)), `drone()`, `droneFleet(G, places)`, `human('biz'|'strong'|'soldier'|'xbot')` (.pose(P) with world-direction bone aiming, .hands()), `bakeHuman(h)` + `crowdOf(G, parts, places)` for instanced crowds, `label(G,text,pos,height,{fill,size,depthTest})` (.set(text), .alpha(a), .sp sprite), `prepHL(root)` + `hl(root,k)` green highlight, `measure` dimension line.
- Poses (`POSE` in shots.js): stand, grab, chest, deadlift, lockout, overhead; `mixPose(A,B,u)` blends. Each limb is a world direction in the character's own space (facing +Z).

## Bundled models (`engine/models/src`, meshopt-compressed; credits in `engine/models/CREDITS.txt`)
| key in models.js DEF | what | notes |
|---|---|---|
| elephant | rigged African elephant with idle animation | trunk bones BN_Nose_01_017…06_022; `opaque` fix for its BLEND material |
| hilux, redtruck | pickups | redtruck = scan, `robust` bbox, `lit` |
| chinook | CH-47 | rotor blades Line01-06 spun about hub normals |
| barbell, box, log | props | per-axis `sizes`; log `align` (PCA) |
| field | drone-scanned football field | flattened to y=0 + 4 clip planes |
| balloons | "Air Balloons" set | only `Object_5` (latex balloon) used, 28 cm, SimplifyModifier mid LOD + icosahedron far LOD |
| biz, strong, soldier, xbot | rigged humans (Business Man, Daz G8 strongman, three.js Soldier/Xbot) | `strong` needs `bindPose` |
| matrice | DJI Matrice 300 | hide 4 extra meshes; fleet uses a vertex-cluster decimated copy |

## Getting new models
The cloud container cannot reach Sketchfab or Hugging Face. Run the finder on the user's Mac/PC (Remote Control session, or ask the user):
`python3 tools/find_models.py <out_dir> "tiger:tiger rigged,tiger realistic" "truck:dump truck" --per 8`
It searches Sketchfab (CC0/CC-BY only), downloads the GLB from the Objaverse mirror when the uid exists there, saves thumbnails + list.json + SUMMARY.md with credit lines. Then:
1. Stage the GLBs into the container, `cd engine && node inspect.js ../work/inspect <files…>` (thumbnails + mesh/bone/animation stats; `ONLY=` filter) and pick by realism, faces 20k-300k, textures, rig.
2. Copy to `engine/models/src/`, add a DEF entry (`f`, `rot`, `size:[axis,metres]` or `sizes:{x,y,z}`, `k`, `hide`, `opaque`, `lit`, `robust`, `align`, `human`, `bindPose`), real-world size in metres, facing +X.
3. Test in the lab before using it in shots: `node labrun.js ../work/lab sizes '{}'` (lineup next to the elephant for scale) or `elephant`, `chinook`, `field`, `balloons`, `human` scenes (see lab.js).
4. from the skill root `bash tools/compress_glb.sh engine/models/src/new.glb` (meshopt, 2-5x smaller; models.js turns quantized attributes back into float32 on load).
5. Add the credit line to CREDITS.txt.
If a model is missing from Objaverse, the user can download it manually from its Sketchfab page (free login, "Download 3D model" -> glTF/GLB).

## Gotchas
- BLEND alphaMode on a skin texture renders faceted/see-through: set `opaque: true`.
- Scans with stray vertices float above the floor: `robust: true` (percentile bbox).
- Overexposed PBR: keep `scene.environmentIntensity` ≈ .55.
- Shared GLB geometries are flagged `userData.keep`; dispose skips them between shots. Keep this for anything cached.
- Do not scale rigged humans non-uniformly (breaks the bone aiming). Use `size:['y', metres]`.
- Bone axes differ per rig: find a bend axis by testing in the lab (the elephant trunk curls about local Z with weights `[.6,.6,.3,-.6,-1.2,-1.4]`).
- Big instanced sets: use LOD by distance + per-strip counts for fill waves, never one mesh per object.
- Files over 25 MB can't go through device_commit_files to the Mac: keep finish.sh max_MB ≤ 24, or split into 20 MB parts and `cat` them on the device.
- Fix rounds: render only the changed range with render_seg.sh and deliver it as a short clip named by timecode (แก้_00m18s-00m21s.mp4) unless the user asks for the full video.

## Running on the user's own computer
When Claude Code runs on the user's own Mac or Windows PC, do every download / search step (real photos, footage,
3D models, fonts) directly on this machine. Notes about Remote Control, `device_commit_files` or sites being blocked
"in the cloud" apply only when you are running in a cloud container.

## Phone / iPad (cloud)
When you are running in a cloud container (the user is on a phone or iPad), say this to the user in Thai before starting work: "ต้องโหลดโมเดล 3D จาก Sketchfab ซึ่งระบบบนมือถือโหลดไม่ได้ และเรนเดอร์นาน".
Sketchfab/Objaverse are blocked in the cloud and 3D renders are slow: tell the user up front that only the bundled models can be used here and that a computer is recommended.⁠​​‌‌​​‌​​‌‌‌​‌‌‌‌‌​‌​‌‌‌‌​​‌​‌‌​‌‌​‌​‌​​​​​‌‌‌​‌​‌⁠
