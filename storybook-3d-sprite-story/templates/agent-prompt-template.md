# พรอมต์สร้างตัวละคร 2D (หัว + ชุด) เรื่อง "<ชื่อเรื่อง>"

**จะได้อะไร:** ตัวละคร <N> ตัว ตัวละ 4 มุม (หน้า เฉียง ข้าง หลัง) รวม <N×4> รูป
- พื้นหลังสีเขียว
- หัวเป็นลูกบอลขาว ไม่มีหน้า และลอยแยกจากตัวนิดหน่อย
- ไม่มีแขน ขา หรือคอ (เอนจินวาดหน้า แขน ขา และมือที่จับของเองตอนทำแอนิเมชัน)

**แนบรูปอะไร (ภาพสไตล์):**
- `STYLE-faceless-cast.jpg` = ตัวละครหัว + ชุดตัวอย่างของสไตล์นี้ (ลายเส้น เงา สีพื้นเขียว การเว้นช่องหัวกับตัว)
- `STYLE-views-FQSB.jpg` = ตัวอย่าง 4 มุมของตัวเดียวกัน
- ถ้าผู้ใช้ส่งภาพที่ตัดจากคลิปของคนอื่นมาให้แนบ ให้ใช้ชื่อ ORIG-xx และใช้กฎข้อ 2 ตามด้านล่าง (ห้ามใส่ภาพพวกนั้นลงในสกิล)
- แล้ววางกล่องด้านล่าง ถ้าทำทีละตัว พิมพ์ต่อท้ายว่า `Only generate C0x (4 views) this time.`

**ส่งกลับ:** zip <N×4> ไฟล์ ชื่อ C01-F, C01-Q, C01-S, C01-B ไปจนถึง C0<N>-B

| ID | ตัวละคร |
|---|---|
| C01 | <ชื่อ บทบาท> |
| C02 | ... |

```
ROLE: You are my image production agent for a 2D cartoon. Generate all <N×4> images below in ONE run, in the order listed.

=== CRITICAL RULES ===
1. Generate ALL <N×4> images (<N> characters x 4 views) in this single run. Never stop, never ask me anything. Exactly 1 image per ID.
2. Attached refs:
   - STYLE refs = STYLE-faceless-cast and STYLE-views-FQSB (and ORIG-xx if attached). Copy their DRAWING TECHNIQUE exactly: the white ball heads with soft shading, thick dark outlines, cel shading, painted fabric texture, warm colour mood, the green background and the gap between head and torso.
   - ORIGINALITY: never copy the characters in the refs (outfits, hats, props, colours, backgrounds). My characters below must look clearly different from them. If a result looks like a character from a ref, redo it.
3. CUT-OUT PUPPET PARTS ONLY: draw only the HEAD (with its hat or hair piece) and the costume TORSO.
   - NO FACE: no eyes, eyebrows, nose, mouth, cheeks, ears, hair on the face, beard, moustache or glasses. The head is a clean blank ball. Faces are animated later.
   - NO LIMBS: no arms, hands, sleeves sticking out, legs, feet or neck. The torso is a closed rounded shape. Limbs are animated later.
   - The head floats above the collar with a clear empty gap (about 3-4% of the image height) between the bottom of the head and the top of the torso, so they can be cut apart.
4. BACKGROUND: flat solid chroma-key green #00B140 over the whole image, perfectly even. No gradient, floor, cast shadow, props or frame. Never use green or teal anywhere on a character.
5. FRAMING: 9:16 portrait, at least 1080x1920. One character per image, centred, whole head and torso visible. Top of the hat about 12% below the top edge, bottom of the torso about 15% above the bottom edge. Same size and same head height in all 4 views of one character.
6. VIEWS: F = front, facing the camera. Q = three-quarter, turned CLEARLY 45 degrees toward the viewer's LEFT (the costume front must look visibly rotated, buttons and collar shifted to the left). S = exact side profile facing the viewer's LEFT. B = straight back view. Keep every costume detail consistent between views.
7. SIZES: characters have different body sizes as written below (child small, adult big). Keep the ball head the same size relative to that character's torso.
8. LIGHTING: soft neutral daylight from the upper left. One soft shadow tone on the lower right of each shape plus a thin lighter rim on the right edge. No coloured light, no glow, no bloom, no shadow on the background.
9. ORIGINALITY: these are original characters. They must not resemble any existing cartoon, game, film or web-series character or any reference video. If a result looks like a known character, redo it.
10. No text, letters, numbers, logos, signatures or watermarks anywhere.
11. Name files exactly: C01-F, C01-Q, C01-S, C01-B, C02-F ... C0<N>-B. At the end give me ONE list of all files with download links.

GLOBAL STYLE (apply to every image):
2D hand-drawn cartoon illustration for a children's storybook animation, clean digital painting, thick dark brown-black outline (#1c1420) of steady weight around every shape and on inner fold lines, cel shading (base colour + one shadow tone with a soft gradient edge), subtle painterly brush texture on fabric and knitwear, warm gently saturated colours, simple rounded friendly shapes, crisp edges for easy cut-out.
Proportions: the head is a big smooth ivory-white ball (#F7F2E8) about 1.3x as wide as the torso, very lightly shaded (pale grey-violet on the lower right), completely featureless. The torso is a tall rounded bean / capsule shape about 1.4x the head height, slightly wider at the bottom, with a rounded hem. The hat sits snugly on the ball head.

CHARACTERS (write colours as hex; never green/teal):
C01 <NAME> - <role, age, size>. <Costume: garment, pattern, colours (#hex), 1-2 small details>. <Hat: type, colour (#hex), how it sits>.
C02 <NAME> - ...
```

## ตัวอย่างบรรทัดตัวละครจากเรื่องระฆัง (ใช้ดูระดับรายละเอียด)
```
C01 TIM - ship's boy, about 12, the smallest. Top with horizontal navy (#24418a) and cream (#f6f2e8) stripes, thin brown leather belt with a small brass buckle, a tiny cream patch sewn on the chest. Red (#e0453a) chunky knit beanie with a darker red folded cuff and a cream pompom, tilted slightly back.
C02 BOON - old sailor with a round belly. Rust-brown (#a0522d) cable-knit fisherman sweater with a thick rolled collar and ribbed hem, one small darned patch. Charcoal-grey (#4a4a58) knit watch cap with a darker rolled cuff, worn low.
C03 CAPTAIN - the biggest and roundest. Navy (#26346e) double-breasted captain's coat with two rows of gold buttons, gold fringe epaulettes on the shoulders, white shirt collar at the top, coat tails split at the back (view B). Black bicorne hat worn side to side with a small red cockade and a thin gold trim line.
C05 NOI - slim young sailor. Sky-blue (#6fa6dc) shirt with a white square sailor collar (the square flap shows in view B) and a small navy neck tie. Wide-brim straw hat (#ecc964) with a maroon (#8a3a2a) band.
```
