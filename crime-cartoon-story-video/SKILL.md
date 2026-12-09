---
name: crime-cartoon-story-video
description: Make Thai 2D vector-cartoon crime/horror story clips (detective narrator, Vyond-like puppets, cream/red info cards, letterbox 9:16 + clean 16:9) from a voice-over. Use for "คลิปการ์ตูนสืบสวน", "ลุงข้างบ้าน style", "ห้อง 404".
---

# Crime cartoon story video (สไตล์การ์ตูนสืบสวนสยองขวัญ)⁠​‌​​​‌‌​​‌‌‌‌‌​‌‌​​​​​‌​​‌​‌‌​‌‌‌​​​‌​​‌​‌​‌​‌​‌​​⁠

Procedural engine: every character, set, card and prop is drawn in code (HTML canvas, rendered by Playwright + ffmpeg).
No image generation, no stock assets. One episode = one folder with `vo.mp3`, `script.txt`, `episode.js`, `project.json`, `sound.json`.
Output: 16:9 1920x1080 (no bars) AND 9:16 1080x1920 (16:9 band at y 656 + title top / "ดูยาวๆจบตอน" bottom), each with/without music, -14 LUFS, two covers.

## Look rules (from the analysed reference, keep them)
- 1 VO phrase = 1 shot, hard cuts only, shots ~1.5-5 s; slow push-in (cam z 1.00 -> 1.03-1.16) per shot, no punch zooms.
- Keep the narrator's pauses (suspense). Do NOT tighten the VO.
- Talking shots: character half-body centre, background drawn then blurred (`layer(key, fn, 12-16)`), vignette + grain (automatic).
- Info cards: cream card + red big number (`infoCard` with `count:[a,b]`), clock card top-left (`clockCard`), crossed list (`xCard`), callout line + label on a character (`callout`), case-note list with red bar (`listCard`).
- POV hands (`hand`) for giving/taking, phones (`phone` notif/chat), notes (`note` write-on, Itim handwriting).
- Colour grade per shot: night / moon / day / warm / cold / dark / red / none.
- Subtitles: small white Prompt SemiBold, y 968/1080, no box, quotes for dialogue. Never cover faces (keep chars' heads above y ~800).
- Twist at the end, then title card (`titleCard`: silver title + red glow, EN subtitle spaced, "ติดตามตอนต่อไป"/"จบ", fiction disclaimer).
- SFX are story sounds (knock, buzz, paper, creak, heartbeat) + soft pops for cards, low dark pad; music muted on the title.

## Pipeline
```
bash tools/new_project.sh work/ep1            # copies example episode files + script template
# write the story (template: templates/script-template.txt, ~650 Thai chars ≈ 60 s with pauses)
# user records VO (ElevenLabs etc.) -> work/ep1/vo.mp3
bash tools/setup_asr.sh                          # once (optional, Thai Whisper turbo via sherpa-onnx, GitHub release)
python3 tools/timing.py work/ep1 --asr           # build/env.js (lip-sync), islands.json, subs_draft.js, asr.txt
# edit work/ep1/episode.js: paste/fix SUBS from subs_draft.js (check asr.txt), set SHOTS s/e at island starts, DUR = VO end + ~6 s title
node tools/render.js work/ep1 stills work/ep1/build/st 60,300,600   # check frames (Read the jpgs)
bash tools/render_all.sh work/ep1 4              # ~3 min / 60 s on 4 cores -> build/video16x9_silent.mp4
# edit sound.json (event times = card pop-ins, knocks...), then
python3 tools/audio.py work/ep1
bash tools/finish.sh work/ep1                    # final/*.mp4 + covers
```
Requirements: node + `playwright` (Chromium), ffmpeg, python3 numpy scipy (sherpa-onnx optional). Install with `SETUP.md`.

## episode.js API (globals from engine/lib.js, sets.js, ui.js)
- `window.TITLE = {th, en, next, disclaimer}`; `window.SUBS = [[start,end,text],...]`; `window.DUR`.
- `window.SHOTS = [{ s, e, cam:[z0,z1,cx,cy], grade, draw(c, lt, t), ui(c, lt, t) }]` — `draw` is under the camera, `ui` (cards) is not. `lt` = time inside shot.
- Cache static backgrounds: `c.drawImage(layer('key', fnDrawingSet, blurPx), 0, 0)`; register re-used ones in `FACT` (`Object.assign(FACT, {key:[fn, blur]})`) so any render worker can rebuild them.
- Characters: `chen(c,x,y,scale,{t, mouth: mouthAt(t), blink: blinkAt(t), smile, look, worry, wide, angry, frown, wavy, sweat, blush, arm:'up'})`, `jit(...)` (old lady), `chenBack(c,x,y,s)` (over-shoulder), `tinyPerson(c,x,y,s,{walk, back, shirt, hair, pants, suitcase})`.
  New characters: copy `chen`/`jit` and change hair fn / body colours in lib.js (`C` palette). `face()` handles all expressions.
- Hands/props: `hand(c,x,y,angle,s,sleeveColour,'open'|'hold'|'point', skin, skinSh)`, `phone(c,x,y,s,rot,lt,'notif'|'chat')` (edit texts inside sets.js), `note(c,x,y,s,rot,lt,writeOn)` (edit `parts`), `tiffin`, `tags(c,lt,[[x,y,'1'],...])` evidence markers, `polaroid(...)`.
- Sets: `corridor`, `corridorLight(c,t,flicker)`, `office`+`counter`, `room` (abandoned), `roomNight`, `board` (cork), `bill`+`billPaper`, `meter`, `doorBack`, `underDoor`, `titleBg`. New locations: write a function in sets.js with `fillRR/poly/ell/line` (flat shapes, 2-3 tone shading, small clutter details).
- Cards: `infoCard(c,lt,start,x,y,{label,num|count:[a,b],countDur,unit,sub,w})`, `clockCard(c,lt,start,'00:00','label')`, `xCard(c,lt,start,x,y,['..'])`, `callout(c,lt,start,ax,ay,bx,by,'text')`, `listCard(c,lt,start,x,y,{label,sub,rows:[[t,a,n,u]],bar:{st,left,right}})`, `titleCard(c,lt)`.

## Deliver
Put the finished files in `~/Desktop/edit-video/<topic>/final/` on the user's computer (or send them back in the chat on a phone). Fix rounds: change only the shot(s), re-render with `render.js video` for that frame range, splice, or just rerun render_all (3 min).

## Phone / iPad (cloud)
Works from a phone or iPad: the user attaches the voice-over (and the script) in the chat and everything renders in the cloud
(2D canvas, ~3-6 min per 60 s clip). Send the clips and covers back through the session (lower the bitrate if a file is too big to send).

## Running on the user's own computer
When Claude Code runs on the user's Mac or Windows PC, install with `SETUP.md`, work in `~/Desktop/edit-video/<topic>/` and open the
finished clip for them.⁠​‌​​​‌‌​​‌‌‌‌‌​‌‌​​​​​‌​​‌​‌‌​‌‌‌​​​‌​​‌​‌​‌​‌​‌​​⁠
