# Troubleshooting

Run `node "$TD" doctor` first (add `--online` to test edge-tts and which hosts are reachable).

## Red "SCENE data error" card / empty sheet / "scene not ready"
- The scene is a plain 2D canvas + GSAP clock: no GPU or WebGL is needed. `node "$TD" lint` (also run by `check` and `sync`) prints every named error with the path (`shots[1].labels[2].layer`), what is wrong, the valid names and a one-line fix, with a "did you mean".
- `node "$TD" catalog` lists every palette, shot type, camera, part (and alias), preset with its layer ids, material, act and key.
- Every shot id in `scene.js` needs the caption keys it lists in `captions.js` and a `<section id="sc-<id>" data-shot="<id>">` in `index.html`: run `node "$TD" sync` after adding or removing shots.
- `scene.js` must be ONE assignment `window.TD_SCENE = { ... }` of plain data: no functions, no variables, no `Math.random`.
- `no layer "x"`: a label / focus / act / dive names a layer the product does not have — `catalog` → `layersOf` lists them per preset.
- A label or act that never happens: its `at` names a caption key that does not exist (`"b2+0.4"` needs a line with `key: "b2"`), or it is later than the shot's end.
- `brand name in text`: the look is for generic products — write "สมาร์ตโฟน", not a brand or model.

## Picture
- Product small in an explode shot with labels: fewer layers (≤ 6), `spread: 0.26`, `pitch: 32`, or follow with `focus` / `camera: { move: "dive", on: "<layer>" }`.
- A label disappears during a dive: its anchor left the view (on purpose). Label a layer that stays in frame.
- A focused layer looks faint or scattered: focus a compact layer; the other layers fade on purpose.
- Grid half empty at the start: parts drop in over `grid.dur` (default 2.4 s); give the shot ≥ 3 s.

## Fonts and Thai text
- IBM Plex Sans Thai SemiBold / Bold and JetBrains Mono 400 / 700 from `fonts/` (SIL OFL, local). No emoji: emoji in text is an error.
- Subtitles wrap to 2 balanced lines; captions over 64 characters, label names over 14 and spec values that do not fit are flagged: shorten them.
- Safe area: the layout is fixed inside y 250–1520 and left of x 960 (header y 258–346, product y 352–1302, subtitles y 1360–1470). Text is painted on the canvas, so also look at the frames.

## Voice (edge-tts)
- `edge-tts failed ... No audio was received`: the free Microsoft service throttles bursts or blocks the network. The script retries missing lines up to 3 times with pauses; run `voice` once more after a minute (finished lines are cached). If it keeps failing, use a provider key (`references/ai-providers.md`), make a silent clip (`new <slug> --silent`, or `sync --silent`), or run on your own computer. Do not loop.
- English text with a Thai voice (or the reverse) gives silence or this same error: set `video.json -> voice.voice` and `voice.language` to match the captions, and `<html lang>`.
- `no <section data-shot="x">` / `no caption for shot "x"`: every shot id in captions.js needs a `<section id="sc-x" data-shot="x">` in index.html, in the same order (`sync`).

## HyperFrames / Chrome
- `render` needs Chrome, Edge or Chromium (or HyperFrames' own headless shell). None found: `node "$TD" chrome` (about 100 MB download) or set `CHROME_PATH`.
- `audio_src_not_found assets/voice/voiceover.wav`: run `voice` first (or `sync --silent` for a silent clip).
- `check` hides HyperFrames' routine warnings (nested #stage / #captions) and contrast notes. `check --verbose` shows them all.
- The first run downloads HyperFrames through `npx` (internet once, then cached).

## Render time
- Measured on an Apple-silicon Mac (2026-11-22): about 0.8 s of render per second of video plus about 10 s for check and mix. If the render crashes on a headless server, add `--software`; `--quality draft` is faster for tests.

## Sound
- Everything is synthesized by ffmpeg / JS (no samples). `node "$TD" sfx --list` names every sound; there is no scene-cut sound by default (set `sfx.scene_cut` in video.json to `"whoosh"` if you want one); cues come from `sfx:` on caption lines, e.g. `"tick@0.5"`. An unknown cue name in captions.js stops `sfx` / `render` with the list of valid names.
- The final has no audio? `render` warns when the mean level is below -60 dB; check `music.mood` and the voice step.

## Windows
- Use `node "%TD%" ...` from PowerShell or cmd. `npx` is started through the shell automatically (`winfix.mjs`). Windows is untested here.
<!-- genhaha:af4ccaa76026 -->
