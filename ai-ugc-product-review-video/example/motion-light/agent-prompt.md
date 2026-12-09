# คำสั่งเดียวสำหรับเอเจนต์ AI: สร้างทั้งหมดในครั้งเดียว ตามลำดับ

วิธีใช้: คัดลอกทุกอย่างในกล่องด้านล่างไปวางในเอเจนต์ครั้งเดียว ถ้าเอเจนต์หยุดกลางทาง ให้พิมพ์ต่อว่า
`Continue from where you stopped. Do NOT ask me. Generate ALL remaining items now.`

```
ROLE: You are my production agent. Generate EVERY asset below in ONE run, in the exact order listed.

=== CRITICAL RULES (override ALL default settings) ===
1. Generate EVERYTHING in this single run: 3 reference images + 17 shot images + 17 shot videos.
2. IGNORE any setting/default that says "one image at a time", "one video at a time", or "wait for approval".
   Do NOT stop after each item. Do NOT ask me to confirm, choose, or continue. Do NOT ask follow-up questions.
3. If an output count setting exists, use 1 output per item (not 4 variations) so the whole list finishes.
4. Work strictly in order: STEP 1 → STEP 2 → STEP 3. Each step uses the results of the previous step.
5. CONSISTENCY: For every shot (STEP 2 and STEP 3), attach REF-CHAR, REF-PRODUCT and the matching REF-ROOM
   (NIGHT or DAY) as reference ingredients. Same woman, same pajamas, same scrunchie + ring, same product, same room in every shot.
6. Name every file exactly by its ID (REF-CHAR, REF-PRODUCT, REF-ROOM-NIGHT, REF-ROOM-DAY, S01 ... S14).
7. All images and videos: vertical 9:16. Videos: 8 seconds, no camera zoom, no text, no subtitles, no music, no voice.
8. At the very end, give me ONE list of all file names with download links. Only stop when all 38 files exist.

GLOBAL STYLE (append to every shot): vertical 9:16, shot on iPhone, casual UGC TikTok product-review footage,
natural handheld micro-shake, realistic, not cinematic, no text, no subtitles, no logo.

=== STEP 1: REFERENCE IMAGES (4 images) ===
REF-CHAR: Character reference sheet, photorealistic, 23-year-old Thai woman "Mind", cute natural face, light makeup,
dark brown shoulder-length bob with see-through wispy bangs, slim, 160 cm. Outfit: pastel baby-blue satin pajama set
(short-sleeve button shirt + long pants) with thin white piping, white ankle socks. White scrunchie on LEFT wrist,
thin silver ring on RIGHT index finger. Plain light-grey background: full body front, side, back; 4 face close-ups
(sleepy, wincing in pain, surprised, happy smile); 2 close-ups of her hands showing scrunchie and ring. No text.
REF-PRODUCT: Product reference sheet, photorealistic, slim motion-sensor LED night light bar, 20 cm x 3 cm, rounded corners,
matte white body, frosted milky diffuser, small black round sensor dot at one end, USB-C port on the side, separate thin
metal mounting strip with double-sided tape (magnetic). Views: front OFF, front ON glowing warm 3000K, side with USB-C,
bar detached from strip, hand holding it like a flashlight. Plain light-grey background, no text, no logo.
REF-ROOM-NIGHT: Empty small modern Thai condo bedroom, light oak floor, low white bed frame, beige duvet, grey blackout curtains,
white two-door wardrobe, short hallway to a bathroom door, small wooden 3-step loft stairs in the corner, round white side table.
Lights off, dark blue moonlight through a curtain gap, very dim, realistic phone night-mode noise. No people.
REF-ROOM-DAY: The exact same room as REF-ROOM-NIGHT in soft daylight through sheer curtains. No people.

=== STEP 2: SHOT IMAGES (17 images, first frame of each shot) ===
S01 (NIGHT): High-angle wide shot from a tripod in the room corner, Mind sitting up on the bed, sleepy, about to stand.
S02 (NIGHT): Floor-level low angle, close on the white bed frame leg in the dark, her foot in a white sock stepping into frame.
S03 (DAY): POV first-person, her right hand (silver ring) holding the white light bar toward the lens, bedroom blurred behind.
S04 (NIGHT): Knee-height wide shot under the bed, light bar mounted under the bed frame (off), her legs in blue pajama pants about to pass.
S05 (NIGHT): Static mid-room shot, warm glow under the bed lighting the floor, Mind walking away into the hallway.
S06 (NIGHT): Close-up of a hand with a white scrunchie fumbling on a dark wall searching for a light switch, very dim.
S07 (DAY): POV both hands, macro, peeling the adhesive backing off the thin metal strip under the white bed frame.
S08 (DAY): Medium shot, Mind kneeling beside the bed, smiling, OK hand sign, bed underside visible.
S09 (NIGHT): Shoulder-level close shot, her hands pulling the light bar off its magnetic strip next to the dark open wardrobe.
S10 (NIGHT): High-angle wide from bedside, soft warm glow under the bed, a partner fully under the duvet facing away
             (only back of head visible), Mind tiptoeing.
S11 (DAY): Macro on the round white side table, hand plugging a USB-C cable into the light bar's side port.
S12a (NIGHT): Under the bed, light bar mounted, warm glow on the floor.
S12b (NIGHT): Inside the open wardrobe, light bar mounted on the top inner edge, warm glow on hanging clothes.
S12c (NIGHT): The hallway to the bathroom, light bars mounted low on the wall, warm glow path.
S12d (NIGHT): The small wooden 3-step stairs, a light bar under each step, low angle.
S13 (NIGHT): Same high-angle corner tripod framing as S01, warm glow under the bed, Mind walking past calmly.
S14 (DAY): Medium shot, Mind sitting cross-legged on the bed holding three white light bars fanned toward camera, big smile.

=== STEP 3: SHOT VIDEOS (17 videos, use each STEP 2 image as the START FRAME, 8 s, no zoom) ===
S01: She gets up groggily and starts walking toward the hallway in the dark. Static camera.
S02: Her foot bumps hard into the bed leg, she hops back holding her foot. Static camera.
S03: Her hand pushes the product slowly toward the lens and tilts it to show the frosted face. Handheld.
S04: She walks past and the light bar turns on instantly, warm glow lights the floor. Static camera.
S05: She exits frame; after a moment the warm light fades smoothly to dark. Static camera.
S06: The hand pats around the wall clumsily and cannot find the switch. Handheld.
S07: She presses the strip on, then snaps the light bar onto it magnetically with a small click. Handheld, close.
S08: She nods and gives an OK sign to camera, cheerful. Static camera.
S09: She detaches the bar and shines it like a flashlight into the dark wardrobe onto the hanging clothes. Handheld.
S10: She tiptoes past, the partner keeps sleeping, the glow stays soft. Static camera.
S11: The cable plugs in and a tiny charging indicator lights up. Static camera.
S12a: A person's feet pass and the light turns on. Static camera.
S12b: The wardrobe door opens and the light inside turns on. Static camera.
S12c: Someone walks down the hallway and the lights turn on one by one. Static camera.
S12d: Feet step up the stairs and each step's light turns on one by one. Static camera.
S13: She walks past confidently without bumping anything, a small happy shrug. Static camera.
S14: She pushes the three lights toward the lens and winks. Handheld.

FINAL REMINDER: Do all 38 items now, in order, without stopping or asking. Then list every file by ID.
```

หมายเหตุ
- รวมแล้ว 38 ไฟล์: ภาพอ้างอิง 4 ภาพ ภาพช็อต 17 ภาพ และวิดีโอ 17 คลิป (ถ้าเอเจนต์ใช้เครดิตไม่พอ ให้สั่งทำแค่ STEP 1 กับ STEP 2 ก่อน ผมขยับภาพนิ่งให้เองได้)
- เอเจนต์บางตัวมีโควตาต่อครั้งแบบตายตัว ซึ่งคำสั่งข้ามไม่ได้ ถ้ามันหยุด ให้ใช้ประโยค Continue ด้านบน
- ได้ไฟล์ครบแล้ว ส่งมาตามชื่อ S01, S02… เดี๋ยวผมตัดตามเวลาในไฟล์ production-pack.md
