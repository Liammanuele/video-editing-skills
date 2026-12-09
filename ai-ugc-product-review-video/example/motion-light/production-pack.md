# ชุดเตรียมสร้างคลิป: ไฟเซนเซอร์ใต้เตียง 30 วิ (ไม่มีฟุตเทจ ใช้ AI สร้างภาพ/วิดีโอแทน)

สไตล์เป้าหมาย: **vlog-product-review แบบ A (คลิปไม้เซลฟี่ชมพู)** คือดูเหมือนถ่ายจริงด้วยมือถือในห้อง ตัดทุก ~1-2 วิ ใช้ฮาร์ดคัตล้วน ไม่ซูม ตัวหนังสือน้อย
เสียงที่ใช้: `vo-tight.wav` / `vo-tight.mp3` (ตัด dead air เหลือช่องหายใจ ~0.07 วิ และเร่ง 1.12 เท่า จาก 37.1 วิ เหลือ **29.8 วิ**) ส่วนต้นฉบับอยู่ที่ `vo-elevenlabs.mp3`

เครื่องมือที่แนะนำ: Google Flow (สร้างภาพด้วย Nano Banana หรือ Imagen, ทำวิดีโอด้วย Veo แบบ Ingredients / Frames to video) หรือเครื่องมืออื่นที่ใส่ภาพอ้างอิงได้
**กฎที่ทำให้ภาพเหมือนกันทุกช็อต:** สร้าง 3 ภาพอ้างอิงในขั้นที่ 1 ก่อน (ตัวละคร, สินค้า, ห้อง) แล้วแนบทั้ง 3 ภาพทุกครั้งที่สร้างช็อตในขั้นที่ 2

---

## ขั้นที่ 1: ออกแบบตัวละคร สินค้า และฉาก (ภาพอ้างอิง)

### 1A. ตัวละคร "มายด์" (ผู้หญิงที่พูดในคลิป)
แนวคิด: สาวคอนโดอายุ 23 ขี้เกียจแบบน่ารัก ให้เข้ากับเสียงพากย์ที่ฟังสดใส จุดจำต้องชัดและไม่เปลี่ยนในทุกช็อต ได้แก่ **หน้าม้าซีทรู ผมบ็อบยาวประบ่าสีน้ำตาลเข้ม ชุดนอนผ้าซาตินสีฟ้าพาสเทลขอบขาว ยางรัดผมสีขาวที่ข้อมือซ้าย และแหวนเงินเส้นเล็กที่นิ้วชี้ขวา** (มือจะออกกล้องบ่อยในช็อต POV จึงต้องมีจุดจำที่มือ)

พรอมต์ (ภาษาอังกฤษ ใช้ได้ดีกว่ากับตัวสร้างภาพ):
```
Character reference sheet, photorealistic, a 23-year-old Thai woman named Mind, cute natural face, light makeup,
dark brown shoulder-length bob hair with see-through wispy bangs, slim build, 160 cm.
Outfit: pastel baby-blue satin pajama set (short-sleeve button shirt + long pants) with thin white piping, white ankle socks.
Accessories: white scrunchie on LEFT wrist, thin silver ring on RIGHT index finger.
Sheet layout on plain light-grey background: full body front view, side view, back view, plus 4 close-up expressions
(sleepy half-closed eyes, wincing in pain, surprised wow, happy smile), plus 2 close-ups of her hands (showing scrunchie and ring).
Soft even studio light, consistent identity across all views, no text.
```

### 1B. สินค้า (ไฟเซนเซอร์)
```
Product reference sheet, photorealistic, a slim motion-sensor LED night light bar, 20 cm long, 3 cm wide, rounded corners,
matte white body with frosted milky diffuser, small black round motion sensor dot at one end, USB-C port on the side,
separate thin metal mounting strip with double-sided adhesive tape (magnetic attachment).
Show: front view light OFF, front view light ON glowing warm 3000K amber-white, side view showing USB-C port,
the bar detached from the metal strip, and a hand holding it like a flashlight. Plain light-grey background, no text, no logo.
```

### 1C. ฉาก (ห้องคอนโด) ให้สร้าง 2 ภาพ คือกลางคืนกับกลางวัน
```
Empty small modern Thai condo bedroom, vertical 9:16 phone photo, light oak wood floor, low white bed frame with beige duvet,
grey blackout curtains, white wardrobe with two doors, short hallway leading to a bathroom door, small wooden 3-step loft stairs in the corner,
round white side table. [NIGHT version: lights off, dark blue moonlight through curtain gap, very dim, realistic phone night-mode noise]
[DAY version: soft daylight through sheer curtains]. Shot on iPhone, casual UGC, not cinematic, no people, no text.
```

---

## ขั้นที่ 2: รายการช็อต ตามเวลาของเสียง `vo-tight` (29.8 วิ)

**คำต่อท้ายที่ใส่ในทุกพรอมต์ (STYLE):**
`vertical 9:16, shot on iPhone, casual UGC TikTok review footage, natural handheld micro-shake, realistic, not cinematic, no text, no subtitles, no music.`
**ตอนสร้างวิดีโอ (Veo):** ใส่ `no camera zoom` ไว้ทุกครั้ง ให้สร้างคลิป 8 วิ แล้วผมจะเลือกตัดเอาท่อนที่ดีที่สุดมาใช้เอง ถ้าคลิปสั้นกว่าเสียง ผมจะสโลว์ภาพแทนการวนซ้ำ

| ช็อต | เวลา (วิ) | บทพูด | มุมกล้อง | ตัวหนังสือบนจอ |
|---|---|---|---|---|
| S01 | 0.0-1.6 | "ตีสองลุกไปเข้าห้องน้ำ" | **ไวด์มุมสูง** จากขาตั้งมุมห้อง มองลงเตียง ห้องมืด | - |
| S02 | 1.6-3.1 | "เดินชนขอบเตียงอีกแล้ว…" | **โลว์แองเกิลระดับพื้น** เห็นเท้าใส่ถุงเท้าเดินชนขาเตียง | - |
| S03 | 3.1-5.2 | "ตั้งแต่มีอันนี้ ชีวิตเปลี่ยนเลย" | **POV มือถือสินค้า** ยื่นเข้าหาเลนส์ ฉากหลังห้องกลางวันเบลอ | ชื่อร้าน/แบรนด์ (ตัวอักษรหุบเข้าหากัน) |
| S04 | 5.2-6.9 | "แค่เดินผ่าน ไฟติดเอง" | **ไวด์ระดับเข่า** ใต้เตียง มายด์เดินผ่าน ไฟใต้เตียงสว่างทันที | ไฟติดเอง |
| S05 | 6.9-8.9 | "เดินออกไปยี่สิบวิก็ดับเอง" | **กล้องตั้งนิ่ง กลางห้อง** มายด์เดินออกจากเฟรม แสงไฟค่อย ๆ หรี่ลง | 20 วิ ดับเอง |
| S06 | 8.9-9.9 | "ไม่ต้องหาสวิตช์" | **ใกล้ มือคลำผนัง** มืด ๆ หาสวิตช์ไม่เจอ (ภาพ "แบบเก่า") | - |
| S07 | 9.9-12.8 | "ติดยังไง? แปะเทปกาว แล้วดูดแม่เหล็กเข้าไป" | **POV สองมือ มาโคร** ลอกเทป แปะแผ่นเหล็กใต้โครงเตียง แล้วดูดตัวไฟเข้าไป | - |
| S08 | 12.8-14.1 | "จบ ไม่ต้องเจาะผนัง" | **มีเดียมช็อต** มายด์ยิ้ม ชูมือโอเค ข้างเตียง (กลางวัน) | ไม่ต้องเจาะ |
| S09 | 14.1-17.0 | "ถอดออกมาใช้เป็นไฟฉายก็ได้ ไฟดับก็ยังรอด" | **ใกล้ระดับไหล่** ดึงไฟออกจากฐาน แล้วส่องเข้าไปในตู้เสื้อผ้าที่มืด | - |
| S10 | 17.0-19.0 | "แสงวอร์มไม่แยงตา ไม่ปลุกแฟน" | **ไวด์มุมสูงข้างเตียง** แสงวอร์มอ่อน ๆ จากใต้เตียง แฟนหลับต่อในผ้าห่ม (เห็นแค่หลังศีรษะ) | - |
| S11 | 19.0-22.0 | "ชาร์จ USB-C ทีเดียว ใช้ได้เป็นเดือน" | **มาโครบนโต๊ะ** เสียบสาย USB-C เข้าตัวไฟ ไฟสถานะติด | ชาร์จ 1 ครั้ง ≈ 1 เดือน |
| S12a | 22.0-22.9 | "ติดใต้เตียง" | ไวด์ใต้เตียงกลางคืน ไฟติด | ใต้เตียง |
| S12b | 22.9-23.9 | "ในตู้เสื้อผ้า" | เปิดประตูตู้ ไฟข้างในติด | ตู้เสื้อผ้า |
| S12c | 23.9-24.8 | "ทางเดิน" | ไวด์ทางเดินไปห้องน้ำ ไฟติดตามทาง | ทางเดิน |
| S12d | 24.8-25.7 | "บันได ได้หมด" | โลว์แองเกิลบันได 3 ขั้น ไฟติดทีละขั้น | บันได |
| S13 | 25.7-27.5 | "ใครเดินชนเตียงทุกคืนเหมือนเรา" | **ไวด์มุมสูงแบบเดียวกับ S01** (เปิดกับปิดเป็นวงกลม) ห้องมืด ไฟติด เดินผ่านสบาย ๆ | - |
| S14 | 27.5-29.8 | "จิ้มตะกร้าเลย แพ็กสามถูกกว่า" | **มีเดียม** มายด์นั่งบนเตียง ชูไฟ 3 อันเข้ากล้อง ยิ้ม | จิ้มตะกร้า + แพ็ก 3 (ไอคอนตะกร้าเป็นเวกเตอร์) |

**ช็อตทั้งหมด:** 17 ช็อต เฉลี่ยช็อตละ ~1.75 วิ (เป้าช็อตละ ~1.5 วิ) โดยช็อตที่ยาวกว่า 2 วิ (S07, S09, S11) จะตัดแบ่งเป็น 2 ท่อนจากคลิปเดียวกัน (มุมกว้างกับมุมใกล้)
**สัดส่วนมุมกล้อง:** ไวด์ห้อง 6 ช็อต / POV มือกับสินค้า 4 ช็อต / มาโครรายละเอียด 3 ช็อต / มีเดียมเห็นหน้า 2 ช็อต (ตัวหนังสือวางไว้เหนือหัว ไม่ทับหน้า)

---

## ขั้นที่ 3: พรอมต์แต่ละช็อต (แนบภาพ 1A + 1B + 1C ทุกครั้ง แล้วต่อท้ายด้วย STYLE)

**S01** ภาพ: `High-angle wide shot from a tripod in the room corner, dark bedroom at night (use NIGHT room), Mind in blue pajamas sitting up on the bed, sleepy, about to stand.` วิดีโอ: `She gets up groggily and starts walking toward the hallway in the dark. Static camera.`

**S02** ภาพ: `Floor-level low angle, close on the white bed frame leg in the dark, her foot in white sock walking into frame.` วิดีโอ: `Her foot bumps hard into the bed leg, she hops back holding her foot. Static camera.`

**S03** ภาพ: `POV first-person, her right hand (silver ring on index finger) holding the white light bar toward the lens, daytime bedroom softly blurred behind.` วิดีโอ: `Hand pushes the product slowly toward the lens and tilts it to show the frosted face. Handheld.`

**S04** ภาพ: `Knee-height wide shot, underside of the bed in the dark, the light bar mounted under the bed frame, Mind's legs in blue pajama pants about to pass.` วิดีโอ: `She walks past, the light bar turns on instantly with warm glow lighting the floor. Static camera.`

**S05** ภาพ: `Static mid-room shot at night, warm glow under the bed lighting the floor, Mind walking away into the hallway.` วิดีโอ: `She exits frame, after a moment the warm light fades smoothly to dark. Static camera.`

**S06** ภาพ: `Close-up of a hand with white scrunchie fumbling on a dark wall searching for a light switch, very dim.` วิดีโอ: `Hand pats around the wall clumsily, cannot find the switch. Handheld.`

**S07** ภาพ: `POV both hands, macro, peeling the adhesive backing off the thin metal strip under the white bed frame, daylight.` วิดีโอ: `She presses the strip on, then snaps the light bar onto it magnetically with a small satisfying click. Handheld, close.`

**S08** ภาพ: `Medium shot daytime, Mind kneeling beside the bed smiling, making an OK hand sign, bed underside visible.` วิดีโอ: `She nods and gives an OK sign to camera, cheerful. Static camera.`

**S09** ภาพ: `Shoulder-level close shot, her hands pulling the light bar off its magnetic strip, then dark open wardrobe.` วิดีโอ: `She detaches the bar and shines it like a flashlight into the dark wardrobe, light beam on hanging clothes. Handheld.`

**S10** ภาพ: `High-angle wide from bedside at night, soft warm glow from under the bed, a partner fully under the duvet facing away (only back of head visible), Mind tiptoeing.` วิดีโอ: `She tiptoes past, the partner keeps sleeping, glow stays soft. Static camera.`

**S11** ภาพ: `Macro on round white side table, daytime, hand plugging a USB-C cable into the light bar's side port.` วิดีโอ: `Cable plugs in, a tiny charging indicator lights up. Static camera.`

**S12a-d** ภาพ (สร้าง 4 ภาพ): `Night, [under the bed / inside the open wardrobe / the hallway to the bathroom / small wooden 3-step stairs], white light bars mounted, warm glow, realistic phone night shot.` วิดีโอ: `A person passes, the lights turn on one by one. Static camera.`

**S13** ภาพ: เหมือน S01 แต่ไฟใต้เตียงสว่าง `Same high-angle corner tripod shot as S01, night, warm glow under the bed, Mind walking past calmly.` วิดีโอ: `She walks past confidently without bumping anything, little happy shrug. Static camera.`

**S14** ภาพ: `Medium shot, Mind sitting cross-legged on the bed in daytime, holding three white light bars fanned out toward camera, big smile.` วิดีโอ: `She pushes the three lights toward the lens and winks. Handheld.`

---

## ขั้นที่ 4: ส่งไฟล์ให้ผมตัดต่อ

ตั้งชื่อไฟล์ตามรหัสช็อต เช่น `S01.mp4`, `S12b.mp4` (ถ้าได้แค่ภาพนิ่งให้ส่ง `S01.jpg` ได้ ผมจะใส่การขยับกล้องเบา ๆ ให้เอง) แล้วบอกชื่อร้านที่จะขึ้นในช็อต S03
สิ่งที่ผมจะทำต่อ: ตัดภาพตามเวลาด้านบน, ใส่ตัวหนังสือ (ขาว โค้งมน ตัวอักษรหุบเข้าหากัน วางเหนือสินค้า), ใส่ SFX เบา ๆ (เสียงเท้าชน, คลิกแม่เหล็ก, ไฟติด), ปรับเสียงเป็น -14 LUFS, แล้วส่งทั้งแบบมีเพลงกับไม่มีเพลง พร้อมปก
