---
name: dof-hud-survival-story-2d
description: Make 9:16 Thai second-person ("ถ้า…คุณ…") survival/horror story shorts in a cream-HUD cartoon style - slim jointed cute girl with gradient shading, blurred DOF backgrounds, varied cinematic angles (OTS, POV hands, ECU, low/high), cream HUD cards + story clock, 3-tier captions, ElevenLabs VO with build-up pauses.
---

# dof-hud-survival-story-2d⁠​​​​‌‌​‌​‌‌‌​​‌‌​‌​‌‌​‌‌‌‌​‌‌​​‌​‌​​‌‌​‌‌‌​​‌​‌​​‌⁠

9:16 60 s story short. The narrator tells "you" living through a disaster (zombies, flood, blackout...). Everything is drawn by the engine in code: canvas 2D multiplane, rendered in headless Chromium via Playwright. There are no AI images. Example: `engine/story` = "ซอมบี้บุกเมือง ตอนที่ 1 / ติดคอนโดชั้น 8" (60.3 s, 37 shots + end card). `example/zombie-condo` holds its script, raw VO, final VO and island timing.

## Look rules (these are the core of this style)

**Character**
- Slim body, not a thick tube puppet. Arms and legs have visible round joints at the elbows and knees.
- A visible neck.
- Layered hair: back mass with stepped ends, side-swept fringe, face-framing locks and strand highlights.
- Small black dot eyes with a lash flick, soft brows and blush.
- No nose line, only a tiny shade.
- The outfit must fit the situation. Change `HC` in `engine/puppet.js` for every new story. Never reuse the old hiker or hoodie look.

**Gradients**
- EVERY element gets colour gradients for volume. Flat fills are not allowed.
- Use `vgrad`, `hgrad` and `rad` for walls, furniture, cars, buildings, props and skin.

**Depth**
- Backgrounds are blurred. Every static layer with Z ≥ 30 is blurred automatically by `min(14, (Z-24)*.22)` px. Set `noAutoBlur: true` on diagrams, footage-like shots, or when the far layer must stay sharp.
- Add blurred FOREGROUND objects at Z 4–20 with `blur: 14–22`: plants, lamp, coffee table, door frame, buckets, traffic cone. Use `blurD(px, fn)` for dynamic ones, such as the back of her head in OTS shots.
- Per-shot `dof: {top, bot, blur, bloom, haze, hazeA}` adds tilt-shift blur at the top and bottom, plus bloom and soft haze. Use `dof: false` on the end card. The UI and captions stay sharp.

**Camera**
- ~1–2.5 s per shot.
- Mix these angles: over-the-shoulder, POV hands (`pointHand`, `grabHand`), extreme close-ups (door shaking, last water drop, peephole), low angle up at the tower, high angle down on the crowd, long lens down the corridor, and a profile head close-up.
- Always use a slow push or drift with `camKeys`. Never hold the same framing for more than 3 s.

**Furniture, TV and sitting**
- Furniture must face where the character looks. If she watches TV, the TV screen turns toward her (`tvFacingLeft`).
- A seated character is drawn in side view on `sofaSide` with legs visible (`SITS` pose in zA.js). Never use a front view with the legs clipped.

**Detail**
- City and street shots need layers and detail: hazy far skyline (blur), then Thai shophouse row (`shophouseRow`: signs, awnings, AC units, balconies, shutters), then poles and tangled wires, then sidewalk props, then road with detailed cars (`carSide`: glass, doors, rims, lights, crash damage, hazard blink), then zombies in varied clothes, then a blurred foreground cone. An empty flat street was rejected.

**Composition**
- Faces sit above the caption band (y ≈ 1240). The HUD card sits at the top-left and the clock at the top-right. Keep subjects inside the focus band between the DOF blur strips.

**Text**
- Captions use 3 tiers: white, `*gold keyword*` and `[red pill warning]`, at y ≈ 1240.
- Font is Kanit. No glow or halo on text.

**Audio**
- VO from ElevenLabs. Insert horror build-up pauses with `tools/pauses.py`.
- Synth ambience and event cues are in `story/audio.py`.
- Transition whooshes are ONLY the bundled swooshes (`engine/sfx/swoosh-1/2`).
- Deliver both มีเพลง and ไม่มีเพลง at -14 LUFS, plus 2 covers. No watermark.

## Workflow

**1. Script (if asked)**
- 60 s ≈ 700 Thai chars, second person, continuous cause and consequence with "แต่" turns.
- NO "กฎข้อ 1/2/3" headings.
- End on a cliffhanger, with the next episode teased on the end card.
- Plain narration with no speaker tags (ElevenLabs reads tags aloud).
- Send only script.txt and wait for the user's OK.

**2. VO**
- ElevenLabs eleven_v4. The user makes the VO in the ElevenLabs app and sends `vo-raw.mp3`, or, if they set `ELEVENLABS_API_KEY` themselves, call the API. Never ask for the key in chat and never print it.
- In the episode folder with `vo-raw.mp3`, run `python3 tools/tighten.py`. This gives `vo-gap.wav`, then `vo-tight.wav` (atempo step inside) and `islands.json`.
- Pick 8–10 suspense spots (island index → seconds) in `pauses.json`.
- Run `python3 tools/pauses.py pauses.json`. This gives `vo-final.wav` and `islands-final.json`. Shot cuts go on island boundaries.

**3. Captions**
- Run `python3 engine/caps_from_vo.py vo-final.wav capsdir`.
- Replace the ASR text with the script wording, mark `*keyword*` and `[warning]`, then paste into `engine/story/caps.js`.

**4. Story files** (copy engine/ to a new work folder per episode)
- `story/zkit.js` holds palettes (`DAY`, `NIGHTP`, `ZC`) and sets: room, sofa, TV, door, hall, lift, tower, skyline, zombies, bath, tub, buckets, pump and shaft diagrams.
- `story/street.js` holds shophouses, poles and wires, cars, scooter, stools, trash, papers, traffic light, side sofa, cushion, side TV and coffee table.
- `story/zA.js` and `story/zB.js` hold the shots.
- `story/shots.js` lists `SHOTS`, `END` and `COVERS`.
- `story/ui-story.js` has `STORY_CLOCK` keyframes, the HUD cards (`cards(t)`) and the end card.

**Shot format**

```js
export const A12 = { t0, t1, vig, noAutoBlur?, dof?: {top, bot, blur, haze},
  build() { const L = []; L.push({ Z, draw() {...} | dyn: (lt) => {...}, blur?, op? }); L.push(hikerL(Z, P, box, (lt) => drawFront(x, y, s, pose, g({ expr, pack, t: lt })), k)); return { layers: L }; },
  cam(lt) { camKeys([[t, x, y, zoom], ...], lt, shake); } };
```

**Character API**
- `drawSide(x, floorY, s, pose, o)` and `drawFront(...)`.
- Poses: `STAND_S`, `STAND_F`, `walkS(ph)`, `SIT`, `SITS`, `HUG`, `lerpP`, `breathe`.
- `o.expr`: neutral | worry | wide | tired | sad | smile | focus.
- Other options: `o.pack === true` adds the crossbody bag; `o.dir` = -1 or 1; `o.zomb` gives a zombie head; `o.colors` overrides colours.
- Head-only close-ups: `headSide` and `headFront`, inside `X.scale()`.
- Zombies: `zombie(x, y, s, t, {dir, view:'side'|'front', colors, shadow})`.

**5. Check and render**
- Stills: `node render.js stills ../st 0.5 1.6 ...` (one time per shot, middle).
- Contact sheet: `python3 sheet.py ../st out.jpg 4`. Look at every frame for faces under captions, cut-off subjects, empty or flat areas and missing gradients.
- Full render: `bash render_all.sh 60.3 4`, about 10 min on 4 cores, giving out/full.mp4. Run it in the background and wait on the result; never poll in a loop.
- Audio: `python3 story/audio.py <vo-final.wav> ../mix`. Retime the cue list to the new shots.
- Finish: `bash finish.sh out/full.mp4 ../mix/mix-music-raw.wav ../mix/mix-nomusic-raw.wav ../final "ชื่อคลิป" 22`.
- Covers: `node render.js cover ../final/cover`, which gives cover-A/B.jpg. Rename them to ปก-A/B.jpg.

**6. Fix rounds**
- Render ONLY the changed frames: `node render.js video out/fix.mp4 <t0*30> <t1*30>`.
- Splice them into out/full.mp4 with ffmpeg trim/concat. Check the frame count, then finish again with the same mixes.

**7. Deliver**
- The project's `final/` folder (both versions + 2 covers), sent back through the session on phone/cloud.

## Files
- `engine/`: render.js, main2d.js (post2 DOF, auto blur), flat.js (layers, camera), lib.js, lib2.js (draw helpers, vgrad/hgrad/rad, pointHand), puppet.js (slim girl rig), common.js (hikerL, rings, redPulse), ui.js, finish.sh, render_all.sh, fix_clip.sh, caps_from_vo.py, sheet.py, snap.js + bench.html (pose bench), fonts/, sfx/ (bundled swooshes), story/ (zombie example).
- `tools/`: tighten.py, pauses.py.
- `example/zombie-condo/`: script.txt, vo-raw.mp3, vo-final.wav, islands-final.json, pauses.json.
- `style-ref/`: frames from the bundled example clip.

Needs node 18+ with playwright (Chromium), ffmpeg, python3 with numpy and soundfile. Captions ASR is optional: sherpa-onnx whisper-turbo, with the model from GitHub releases.

## Phone / iPad (cloud)
Everything runs in the cloud (2D canvas, about 10 min render for 60 s on 4 cores). The user sends the VO in the chat; send stills, both versions and the covers back through the session.

## Running on the user's own computer
Install with `SETUP.md`, work in `~/Desktop/edit-video/<project>/` and open the finished clip for the user.
On Windows, run the `.sh` steps in Git Bash or WSL.⁠​​​​‌‌​‌​‌‌‌​​‌‌​‌​‌‌​‌‌‌‌​‌‌​​‌​‌​​‌‌​‌‌‌​​‌​‌​​‌⁠
