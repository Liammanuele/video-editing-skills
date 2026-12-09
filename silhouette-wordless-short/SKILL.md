---
name: silhouette-wordless-short
description: Build 16:9 wordless silhouette animated shorts (black round-head characters with upper-left rim shading, blurred-pill speech captions, grey-to-colour mood arc, synth piano score) from a story idea, rendered with a canvas engine.
---

# Silhouette wordless short (16:9, ~60 s)⁠‌‌‌‌‌‌​​​​​​‌​​​​​‌​​​​​‌​​‌‌‌‌‌‌​​‌‌‌‌​‌​‌‌‌‌​​‌​⁠

Wordless 2.5D vector short in the style of motivational silhouette films. There is **no narrator**. The story is told with pictures, short speech captions, in-world text props, colour and music. The example episode `examples/seed` ("เมล็ด", 60 s) reproduces the finished clip frame-for-frame.

## Look rules (from the user's frame-by-frame review)

### Characters
- Solid near-black body (`SIL #0e0e11`).
- **Perfectly round head.**
- **Rounded-box torso** (not a pear or oval).
- **Cylinder arms and legs** that end in slightly **bulging round hands** and oval feet.
- **Shading:** NO outline. Each part gets only a thin grey crescent of light on its **upper-left** edge. `shade()` does this by filling the part grey and refilling it black shifted (+0.8d, +d).
  - d ≈ 5 % of head radius (`u*.011`, max 15 px).
  - Grey `#aeb2b7` by day, `#8a8f96`–`#9095a0` at night. The rim must read luma ~160 on any background.
- Arms are drawn over the torso, so their own crescent separates them from the body.
- **Face:** small cream eyes (`#efe8d4`) with a white glint, placed low on the face. Grey brows carry the mood: `n`, `sad`, `wide`, `happy`, `closed`.
- Automatic blink and breathing (global `GT`).

### Text
Speech captions use `bubble(text, x, y, col)` and stack four layers:
1. A wide blurred dark puddle behind.
2. A hard drop shadow.
3. A dark outline.
4. Cream fill, or orange for inner thoughts and excuses (`col:'o'`).

Rules:
- Comic font **Mali Bold**.
- Captions sit in the upper third and never cover a face.
- Quote cards: Trirong on pure black, fading in and out.

### Props and scenes
- **Shadows:** every prop casts a soft drop shadow (`shadowOn/shadowOff`). This includes signs, the calendar, the seed packet, pots and the watering can. Text on props gets its own small shadow.
- **Backgrounds:** sets are rooms with perspective (ceiling, track lights, tiled floor, shelves).
- **Ground:** always draw floor wherever a character's feet are visible. The user caught a counter that ran to the frame bottom, which left no floor.
- **Blur:** close-ups blur the background heavily with `blurred(12-16, fn)`. Over-the-shoulder shots blur the foreground head with `blurred(14-16)`.

### Pacing and grade
- Cuts:
  - Montage loops cut every 0.6–1.6 s. Repeat a motif shot (calendar tear → empty pot → action) with a small change each time.
  - The low point uses long, silent shots of 2–4 s.
  - Hard cuts between shots. Fade through black only around quote cards.
- Camera: every shot gets a slow push-in or drift of 3–8 % (`cam:{z0,z1,x0,x1}`). Never punch zoom.
- Colour arc via `gradeFor(time)`: desaturated grey (sat .32), then warming, then vivid (sat 1.15) at the payoff. Vignette and film grain stay on throughout.

### Sound
- No voice-over.
- Gentle piano plus pad score.
- A motif SFX on every repeated beat (a music-box ping rising one step per day).
- Foley: tear, dig, pour, marker, ticks.
- Rain or room tone at the low point. Birds at the payoff.
- `tools/audio.py` sets stems to music −21, SFX −19, ambience −33 LUFS. `finish.sh` then applies one gain to both versions, giving ≈ −16 LUFS for มีเพลง, and limits peaks to −1.5 dBFS.

## Workflow
1. `tools/new_project.sh <dir> "<ชื่อ>"`: copies the seed example into a new folder.
2. Write the story beats. Use the 60 s shape: hook card → want → montage of trying wrong → low point → quote card → advice → new attempt (colour warms) → payoff (vivid, music swells) → title card.
3. Edit `timeline.js`:
   - Call `shot(dur, 'scene', params, cam, bubbles)` once per shot, in order.
   - Bubbles take the form `{a, b, text, x, y, col}`, where `a` and `b` are times local to the shot.
   - End with a `'title'` shot. `window.DUR = cur`.
   - Set the grade boundaries in `gradeFor`.
4. Edit `scenes.js`:
   - Each scene is `S.name = (t, d, p) => {...}` and draws into `ctx`.
   - Use `camApply(ctx, depth)` for parallax: 0.4–0.6 for background, 1 for characters, 1.1+ for foreground.
   - Set `RIMC` per lighting.
   - Characters: `kid(ctx, x, feetY, height, {eyes, look, armL:[dx,dy], armR, step, sit, seed})` and `gardener(...)`.
   - Make new characters by copying `kid` and changing only the accessory, e.g. the sprout tuft or straw hat. **Characters and sets must be original.** Never copy another film's people, sets or props.
5. `tools/stills.sh <dir> 2`: builds a contact sheet in `out/stills/sheet.jpg`. Check it before rendering.
6. Edit `cues.py` for the sound. It gets `shots`, `find(scene, k)`, the `music`/`sfx`/`amb` buses and all of `engine/audio_lib.py`.
7. `tools/finish.sh <dir> 4`: renders in 4 parallel parts (~2.5 min for 60 s on 4 cores) and runs the audio. Outputs:
   - `out/<name> (มีเพลง).mp4`
   - `out/<name> (ไม่มีเพลง).mp4`
   - `out/ปก <name>.jpg` (frame at `project.json` `cover.t` plus serif title and orange subtitle)

## Delivery
Deliver both versions plus the cover.

For a fix round, re-render everything; it is fast. Name each round as a new folder: v2, v2.1, …

## Requirements
- Node 18+ with `playwright` (Chromium).
- Python 3 with `numpy` and `pillow`.
- `ffmpeg`.
- Fonts are bundled in `engine/fonts`: Mali Bold, Trirong, Sarabun.
- Install steps: `SETUP.md`.

## Phone / iPad (cloud)
Everything works from a phone or iPad: the story, scenes, sound and render are all code, with no images or downloads.
Send both versions and the cover back through the session.

## Running on the user's own computer
When Claude Code runs on the user's Mac or Windows PC, install with `SETUP.md`, work in `~/Desktop/edit-video/<topic>/`
and open the finished clip for them. On Windows, run the `.sh` steps in Git Bash or WSL.⁠‌‌‌‌‌‌​​​​​​‌​​​​​‌​​​​​‌​​‌‌‌‌‌‌​​‌‌‌‌​‌​‌‌‌‌​​‌​⁠
