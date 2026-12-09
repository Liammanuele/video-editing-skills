# CapCut tricks library (research 12-08, chat game-37 = CapCut lead)

Goal (user 12-08): cuts must be better with MORE tricks. Pick 5-8 tricks per clip from this list, vary them between sibling clips (rule 11),
and use them on purpose (hook / feature / CTA), not everywhere.
Status tags: **[OK]** = seen in the user's own drafts (safe to copy). **[TEST]** = comes from open-source libraries only. Before using a [TEST] trick
in a client clip, build a 1-clip test project, have the user open it once in CapCut, then mark it [OK] here.

## A. Tricks ranked for product/brand clips
| # | Trick | When | How in the draft | Tag |
|---|---|---|---|---|
| 1 | **Speed ramp** (fast → slow-mo on the hero detail → fast) | hook, feature reveal, 2-4 shots | `speeds[]` `mode 1` + `curve_speed {id, name, speed_points[{x,y}]}`. User's real one ("Present งานแต่ง"): "Flash in" id 6768731653402530307, points (0,0.9875)(0.365,0.9875)(0.775,0.1)(1,0.1). Other presets: Montage, Hero, Bullet, Flash Out (ids: copy from a test draft) | OK (Flash in) / TEST (others) |
| 2 | **Cuts on the beat**: cuts, punches and caption ins land on BGM beats | whole clip | measure beats with ffmpeg/librosa on the BGM, snap cut times to the nearest beat ±2 frames. `beats` materials exist (1986 in drafts) but we don't need them | OK |
| 3 | **Keyword caption pop**: line in white, the key word (price/spec) in brand colour + bigger | every caption, 1 word | 2+ `styles[]` ranges on one text (we already do two sizes) | OK |
| 4 | **Impact frame**: 4-8 frame shake + zoom on the price / big word | 2-4 times | keyframes Position/Rotation small uneven values, or video effect "Camera Shake" (cached) | OK |
| 5 | **Flash frame on a hard cut** | 3-5 times | transitions "Flash White" / "White Flash" / "Flash Zoom" (all in the user's drafts) | OK |
| 6 | **Mask reveal transition** (line wipe / circle opens on the product) | 1-2 | `common_mask` + mask keyframes (`KFTypeCommonMaskPositionX/Y`, `…SizeWidth/Height`, `…Feather`, `…Rotation` — one user draft has these) | OK |
| 7 | **Before/after split** with a moving line (Haier dirty/clean, Sony day/night) | 1 | two layers, top one `Split` mask (7374020197990011409) + keyframe mask position + a thin white bar | OK |
| 8 | **Circle spotlight / freeze + ring** on a product part | 1-2 | freeze = still png of the frame (we already do), circle mask 7374021188315517456 inverted on a dark layer | TEST (circle id from VectCutAPI) |
| 9 | **Shape masks**: Filmstrip 7374021024985125377 / Rectangle 7374021450748924432 / Split / Circle / Heart 7350964630979613186 (aspect 1.1148) / Stars 7374021798087627265 (aspect 1.0471) / Text-shaped 7439320146876830225 | PIP, strips, fun reveals | `materials.common_mask` {config: centerX, centerY, width, height, feather 0-1, invert, rotation, roundCorner 0-1, expansion, aspectRatio}, `resource_type`, `resource_id`; id in segment `extra_material_refs` | OK for Filmstrip/Rectangle/Split, TEST others |
| 10 | **Picture-in-picture host** (rounded box with stroke) over B-roll so the talk continues | B-roll stretches | Rectangle mask roundCorner + `video_strokes` | TEST |
| 11 | **Blend-mode overlays** (light leak, film burn, flare: Screen; texture: Overlay/Soft light) | premium look (Sony/DJI), 2-3 | `mix_mode` material, value 1.0, in `extra_material_refs`. JianYing ids (may differ in CapCut!): Screen …0760323597/871339, Overlay …9931295240/871340, Soft light …9212556814/871337, Multiply 6758325895519277582/871333 — need a CapCut test draft to get the real ids | TEST |
| 12 | **Opacity / colour keyframes** (fade a layer, flash brightness, desaturate then pop colour) | 2-3 | `KFTypeAlpha`, `KFTypeBrightness`, `KFTypeSaturation`, `KFTypeContrast` | TEST (only Volume/Scale/Position/Rotation seen) |
| 13 | **Volume keyframes = duck the BGM** under VO, rise in gaps / on the end card | every clip | `KFTypeVolume` (6 in user drafts) | OK |
| 14 | **Easing**: every zoom/punch eased, never Line | all keyframes | `curveType` FreeCurveIn / FreeCurveOut / FreeCurveInOut (user uses all three; JBL 4/9 dec, GO5) | OK |
| 15 | **Number counter** (price, %, hours count up) | 1-2 | several text segments 0.07 s each with rising numbers + Ka-ching at the end (no counter feature needed) | OK (built from texts) |
| 16 | **Callout line + dot + spec label** on a product part, HUD style | 1 per feature, 3-4 | thin white rectangle png + Linear mask keyframed to "draw" it, text "Path Writing" in; stickers "Guidance EN Bar Graph Arrow Up", "EN Battery Power Icon" exist in user drafts | OK (parts) |
| 17 | **Progress bar** at the top filling over the clip | retention, long clips (>45 s) | white 1080x12 png, ScaleX keyframe 0→1 over the clip, anchor left (PositionX keyframe with it) | OK (keyframes) |
| 18 | **Open loop hook**: 1 s of the best result shot first + teaser line, then start | hook | just shot order | OK |
| 19 | **Blurred canvas** for 16:9 footage | DJI / landscape sources | `canvases` type "canvas_blur", blur 0.0625/0.375/0.75/1.0 | TEST |
| 20 | **Text box / shadow / bubble** (price badge, sticker-like label) | prices, CTA | `background_style/_color/_alpha/_round_radius/...`; `check_flag` 7 +8 border +16 background +32 shadow; bubbles `text_shape`, flower text `text_effect` + `effectStyle` | TEST |
| 21 | **Chroma key** (green-screen product/UI clips) | only if footage has green | `chromas` {color "#rrggbbaa", intensity_value, shadow_value, edge_smooth_value, spill_value, version "v2"} — one in user draft "1112" | OK |
| 22 | **CTA end card**: product cut-out pops in + shine sweep (Linear mask keyframe) + pulsing arrow + "กดตะกร้า" + ding | last 2-3 s | combine 6/9/13 + loop anim "Jitter"/pulse | OK (parts) |

## B. Things we already have but use too little (from the user's 115 drafts, 12-08)
- Transitions (34 kinds) — most used: Flash White, Glare II, Heat Leak, Faded Swipe, Cinematic Flare, Woosh, Circle Spread, Fuzz Lines, Flash Zoom, Pull in, Blissful Flare, Mid Split, Jello Star, Hot Beam Scan, Golden Cut, Burning Hole, Snap Back, White Strobe, Split Panels.
- Video effects (23 cached ones used): Bling Aura, Golden Ribbon, Twinkly Fireflies, Musical Notes, VHS Tape, Bright Idea, Camera Shake, Party Pop, Concert Pulse, Starforce Field, Play Pendulum, Anime Bigbang, Gold Coins, Zap & Boom, Cartoon Confetti 2, Retro DV 2/3, Film Wave, Flash 2, Holiday Doodles, Glitchy Music.
- Text in-anims (40 kinds): beyond our usual — Abrupt Glow In, Quirky Spelling, Hardened Fluid, Rapid Unfurl, Project 2x, Luminous Flip, Slinky Bounce, Speed Shock-I, Royal Text, Flash Gather, Shake Down, Magic Cube 3, Silent Panic, Sweet Nova, Criss-cross Paint, Stroke Order-I. Loops: Jitter, Handprint Cuts. Outs: Sparkle Duo-O, Ghost Pass, Blur to the Left II, Sparkle Swirl.
- Full list: `E:\VideoStudio\capcut_inventory_1208.txt` (re-run `inv.py` idea: scan all drafts' materials).

## B2. User's corrections to the tricks round (Sony 06, 12-08) — see SKILL.md "User's own pass on SONY NOV 06_TikTok"
More tricks ≠ more stuff on screen: the user REMOVED an effect + cut-out copy and a giant word, and kept effects short and on-topic.
What they ADDED was mostly SOUND: theme BGM louder (0.31 hook / 0.20 VO), SFX 0.3-0.45, rhythmic triple swish, shutter click, End Credit card.
→ Sound design and fit to the theme come first; visual tricks second, 1 per beat of the story.

## C. Recipes
- **Hook 0-3 s**: open loop (best result shot) → speed ramp Flash in to the product → impact frame + flash frame on the keyword caption (keyword coloured) → first cut on beat 1. Optional progress bar.
- **Feature block 5-8 s each**: mask reveal or Flash Zoom in → slow-mo ramp on the detail → callout line + spec label drawn on → spec counter → keyword pop on a beat → something changes every 2-3 s (angle, zoom, graphic, caption).
- **Sale / CTA last 5-8 s**: before/after or spotlight on the main benefit → price counter + impact shake + Ka-ching → product cut-out end card with shine sweep, pulsing arrow, "กดตะกร้า", BGM volume up.

## D. Sources to read when building a [TEST] trick
- pyCapCut (CapCut Windows 8.2/9.5) https://github.com/GuanYixuan/pyCapCut and pyJianYingDraft (Apache-2.0) — masks, mix modes, chroma, canvas, text bubble/shadow/background, keyframe types.
- VectCutAPI (Apache-2.0, CapCut mode) https://github.com/sun-guannan/VectCutAPI — `capcut_mask_meta`, `capcut_animation_meta` (43 intro / 23 outro / 108 combo anim ids), `capcut_transition_meta`, `capcut_effect_meta`.
- capcut-cli-david draft schema https://cdn.jsdelivr.net/npm/capcut-cli-david@2.5.0/docs/draft-schema/ — all 54 materials keys, keyframe easing, `keyframe_graph_list`.
- Not documented anywhere: blend-mode ids for CapCut, other curve_speed presets, freeze, motion tracking (`video_trackings`), text templates → make one in a test project and diff the draft.
- Read only; nothing downloaded or installed. If we ever install one, virus-scan first.

## E. Built 12-08 (Sony NOV 05-09 tricks round, build_sony2.py options) - built, รอผู้ใช้ดู
All from [OK] rows with the user's own JSON samples; no [TEST] trick was used (no tag changed).
- #1 speed ramp: shot opt `{"ramp": True}` = clone of "Present งานแต่ง" Flash in curve (speed 0.297, source = target x 0.297; cut-out copies follow).
- #3 keyword pop: text opt `"kw": (word, colour, size x)`. #4 impact frame: shot opt `{"shake": t}` (eased punch + 7-frame shake).
- #6 mask reveal: `REVEALS = [(t, dur)]` Rectangle opening from the centre (6 KFTypeCommonMask* tracks, SOURCE time, like 15 dec_TikTok).
- #13 BGM duck: `DUCK_UP = 1.8` (KFTypeVolume absolute, BGM rises in pauses >= 1 s and after the last word). #14 all zooms eased.
- #15 counter: `COUNTERS = [(t0, t1, from, to, fmt, y, opts)]`. #17 progress bar: `PROGRESS = (r, g, b)` png sliding PositionX -2 -> 0.
Skipped (no CapCut id/sample yet): #11 blend modes, #8/#9 Circle/Heart/Stars masks, #12 alpha/brightness keyframes, #19 blur canvas,
#20 text box, other curve presets; also #2 beat cuts (VO-driven cuts), #7 before/after, #16 callout lines, #18 open loop.
