# Video editing skills (ส่วนตัว — ไว้ย้ายเครื่องทำงาน)

สกิลตัดต่อ/ทำคลิปทั้งหมดของ Claude Code (คัดลอกจาก `~/.claude/skills`) — 28 สกิล
วันที่สำรอง: 2026-12-09

> **ส่วนตัวเท่านั้น** สกิลที่ซื้อมา (tadmaipen.com, videos.genhaha.com) มีเงื่อนไขห้ามขายต่อหรือแจกจ่าย — ห้ามเปิด repo นี้เป็นสาธารณะหรือแชร์ให้คนอื่น

## ลงสกิลบนเครื่องใหม่

ต้องมีก่อน (ลงครั้งเดียวต่อเครื่อง): Git, Node.js, Python 3.10+, FFmpeg
```powershell
winget install Git.Git OpenJS.NodeJS.LTS Python.Python.3.12 Gyan.FFmpeg GitHub.cli
```

### แบบ ก — เลือกได้ทีละเครื่อง (แนะนำ)
แต่ละเครื่องมี "กุญแจ" ของตัวเอง อ่านได้อย่างเดียว อยากเลิกให้เครื่องไหนเห็น ก็ลบกุญแจของเครื่องนั้น
1. เอาไฟล์ `add-machine.ps1` ไปไว้ที่เครื่องใหม่ (USB / LINE / Drive)
2. คลิกขวาที่ไฟล์ → Run with PowerShell
3. หน้าจอจะขึ้นลิงก์ + กุญแจ (ก๊อปให้แล้ว) → เปิดลิงก์ ตั้งชื่อตามเครื่อง วางกุญแจ กด Add key (ไม่ต้องติ๊ก write access) → กลับมากด Enter
4. รอมันโหลดและลงสกิลให้เอง → เปิด Claude Code ใหม่

อัปเดตเครื่องนั้นทีหลัง: รัน `add-machine.ps1` อีกครั้ง
ถอนสิทธิ์เครื่อง: หน้า repo → Settings → Deploy keys → ลบชื่อเครื่องนั้น

### แบบ ข — ล็อกอินบัญชี GitHub เดียวกัน (ง่ายสุด แต่เห็นทุกเครื่องที่ล็อกอิน)
```powershell
gh auth login
gh repo clone Liammanuele/video-editing-skills $HOMEideo-editing-skills
powershell -ExecutionPolicy Bypass -File $HOMEideo-editing-skills\install.ps1
```

### แบบ ค — โหลดเป็น zip
ล็อกอิน GitHub บนเว็บ → หน้า repo → ปุ่ม Code → Download ZIP → แตกไฟล์ → คลิกขวา `install.ps1` → Run with PowerShell

### หลังลงเสร็จ
คีย์ต่างๆ ไม่ได้อยู่ใน repo นี้ ต้องตั้งใหม่บนเครื่องนั้นเอง เช่น `setx ELEVENLABS_API_KEY "..."`
`install.ps1` จะ: ก๊อปสกิลไป `~/.claude/skills` + ลง `npm` (playwright, three) + `playwright chromium` + แพ็กเกจ Python (edge-tts, numpy, scipy, pillow, pythainlp, soundfile)

ไม่มีใน repo: `node_modules`, ไฟล์ `.bak`, คีย์ API ใดๆ

## รายการสกิล
| สกิล | ที่มา | ทำอะไร |
|---|---|---|
| `3d-toy-product-promo-short` | ทำเอง / อื่นๆ | Make 9:16 ~60 s TikTok Shop affiliate product clips fully in 3D toy style (self-modelled product, voxel box-head people, white studio + office scenes, yellow tags, check capsules, comic starbursts, "กดตะกร้า" CTA) wit... |
| `affiliate-script-room` | ทำเอง / อื่นๆ | Writer's room for Thai TikTok Shop / Shopee affiliate clips — deep pre-production before rendering: product angle research, hook bank, story formulas, soft-sell sales talk, shot-by-shot storyboard built only from the ... |
| `ai-ugc-product-review-video` | tadmaipen.com | Turn a Thai sales voice-over (no footage) into a 9:16 TikTok/Shopee product-review clip that looks like real phone footage in a room, using AI-generated shots (character/product/room refs, one-run agent prompt), then ... |
| `capcut-draft-edit` | ทำเอง / อื่นๆ | Edit the user's CapCut PC projects (draft_content.json) to match a reference video - TikTok-style captions in a brand style, jump cuts / dead-air removal, punch-in zooms, B-roll over talk, SFX matched to text animatio... |
| `crime-cartoon-story-video` | tadmaipen.com | Make Thai 2D vector-cartoon crime/horror story clips (detective narrator, Vyond-like puppets, cream/red info cards, letterbox 9:16 + clean 16:9) from a voice-over. Use for "คลิปการ์ตูนสืบสวน", "ลุงข้างบ้าน style", "ห้... |
| `cute-pastel-product-review-short` | ทำเอง / อื่นๆ | Turn a few phone clips of a product into a 25-45 s 9:16 Thai TikTok Shop / IG affiliate review in a cute pastel style (rounded white title + pink keyword, small typewriter captions on top, speech bubbles, clip note, s... |
| `dof-hud-survival-story-2d` | tadmaipen.com | Make 9:16 Thai second-person ("ถ้า…คุณ…") survival/horror story shorts in a cream-HUD cartoon style - slim jointed cute girl with gradient shading, blurred DOF backgrounds, varied cinematic angles (OTS, POV hands, ECU... |
| `effects` | ทำเอง / อื่นๆ | Add any of 51 video effects to a talking-head video (orbit, spotlight, glass widgets, timeline, checklist, headline wall, comment box, phone fan, liquid glass graph, match-cut, iPhone toggles, LED sign, over-the-shoul... |
| `ffmpeg-skill` | ทำเอง / อื่นๆ | Edit video and audio with local FFmpeg: cut, join, reframe, speed, captions, overlays, silence removal, sync, loudness, HDR to SDR, platform exports and checks. Use whenever the user mentions a video or audio file (mp... |
| `genhaha-brand-promo` | videos.genhaha.com | ทำคลิปโปรโมทแบรนด์ สินค้า ร้านค้า หรืออีเวนต์ แนวตั้ง 9:16 ลุคมินิมอลแบบนิตยสาร ตัวอักษรใหญ่ สีแบรนด์สีเดียว ใช้โลโก้และรูปสินค้าจริงของคุณ (นำเข้าจากไฟล์ในเครื่อง) มีเสียงพากย์ ซับ และปุ่มชวนทำต่อชัดเจน บนคอมของคุณใน... |
| `genhaha-kinetic-cards` | videos.genhaha.com | ทำคลิปตัวอักษรเคลื่อนไหว (kinetic type) คำยักษ์บนการ์ดสี ดำ/ครีม/ส้ม สลับกัน ทุกคำขึ้นตรงที่เสียงพูดคำนั้น ดูรู้เรื่องแม้ปิดเสียง มี 5 ฉากสำเร็จรูป (เปิดเรื่อง ประโยคเด็ด ตัวเลขนับ ลิสต์ สรุป) เขียนเป็นข้อมูล รองรับทั... |
| `genhaha-pictogram-motion` | videos.genhaha.com | ทำคลิปอธิบายแนวตั้ง 9:16 แบบแฟลชการ์ดพิกโตแกรม การ์ดละหนึ่งเรื่อง พื้นหลังกริดลายวงกลมห้าโทนของสีเดียวที่ขยับตามบีต เวทีจานกลม พิกโตแกรมไร้หน้า 61 แบบวาดจากโค้ด การ์ด 9 แบบ (หัวเรื่อง นับจำนวน เทียบ เส้นทาง 1 ใน 10 ไท... |
| `genhaha-presenter-explainer` | videos.genhaha.com | ทำคลิปอธิบายแนวตั้ง 9:16 ที่มีพิธีกรครึ่งตัวปากขยับตามเสียง เล่าคู่ไดอะแกรม แผนที่ หน้าจอแอป ตัวเลขใหญ่ และซับคาราโอเกะ บนคอมของคุณใน Claude Code ฟรี ไม่ต้องมี API key ใช้พิธีกรการ์ตูนในชุดหรือใส่ภาพของคุณเอง Make a p... |
| `genhaha-stickman-talk` | videos.genhaha.com | ทำคลิปแนวตั้ง 9:16 ให้ตัวการ์ตูนหัวกลมสีเรียบสองตัวคุยกันถาม-ตอบ ปากขยับตามเสียงพูดจริง มือทำท่าตามจังหวะ สีหน้าเปลี่ยนตามคำ กล้องซูมหาคนพูด ซับขาวขอบดำอยู่ใต้เท้า เสียงชายกับหญิงคนละเสียง เหมาะกับเรื่องน่ารู้ เช็กควา... |
| `genhaha-teardown` | videos.genhaha.com | ทำคลิปแนวตั้ง 9:16 แกะดูข้างในของใช้หนึ่งชิ้น สินค้าไม่มีแบรนด์บนพื้นสตูดิโอมืด ชั้นต่างๆ ยกแยกขึ้นตามแกนเดียว ป้ายเลข 01 02 โยงเส้นไปคอลัมน์ข้าง ซูมดูชิ้นสำคัญพร้อมการ์ดสเปก ชิ้นส่วนทำงานจริง วางเรียงนับชิ้น เทียบสอง... |
| `genhaha-telestrator` | videos.genhaha.com | ทำคลิปสไตล์รายการวิเคราะห์บอล ภาพมุมบนนิ่งๆ แล้วนักวิเคราะห์ขีดวง ลูกศร เส้นสายตา ไม้บรรทัด สปอตไลต์ ทับภาพตรงคำที่พูดพอดี มีฟรีซเฟรม ไฟกะพริบ และตราประทับปิดคดี เสียงผู้บรรยายคนเดียว ซับขาวขอบดำ ทำได้ทั้งแนวตั้ง 9:16... |
| `genhaha-variety-captions` | videos.genhaha.com | ทำคลิปแนวตั้ง 9:16 สไตล์รายการวาไรตี้ แคปชันตัวหนาไทยระเบิดขึ้นตรงคำที่พูดพอดี 9 แบบ (ระเบิด สั่น ตราประทับ ไฮไลต์ ซ้อนบรรทัด เด้ง เอียง ตัวเลขนับขึ้น หมายเหตุ) พร้อมสติกเกอร์การ์ตูนวาดด้วยโค้ด 38 แบบ ชุดสี 4 ชุด กล้อ... |
| `ink-line-3d-explainer` | tadmaipen.com | ทำคลิปอธิบายแนวตั้ง 9:16 สไตล์ 3D ลายเส้น (โมเดลสีถ่าน ขอบครีม แดงจุดเดียว เปิดด้วยฮุกปริศนาแบบหนัง) จากเสียงบรรยาย สร้างทุกฉากด้วยโค้ด ไม่ต้องใช้ภาพ ใช้เมื่อผู้ใช้อยากได้คลิปสไตล์นี้หรือเรียกสกิลนี้ ถ้ายังไม่ได้ส่งเส... |
| `paper-puppet-3d-soi-story` | tadmaipen.com | Make 9:16 Thai "ลองนึกภาพว่าโลกนี้มี…" what-if story shorts (~90 s, series with a cliffhanger) from a voice-over, in a 3D low-poly Thai soi with flat layered patterned paper cut-out characters and creatures, lime keyw... |
| `pastel-life-review` | ทำเอง / อื่นๆ | "คลิปคนขายของ" (user's name, 12-03) = ป้ายยาไลฟ์สไตล์พาสเทล (Pastel Life Review) — THE DEFAULT for every selling / ปักตะกร้า clip (replaces tiktok-affiliate-clip's motion-graphic style). Make a finished 9:16, 30–40 s ... |
| `silhouette-wordless-short` | tadmaipen.com | Build 16:9 wordless silhouette animated shorts (black round-head characters with upper-left rim shading, blurred-pill speech captions, grey-to-colour mood arc, synth piano score) from a story idea, rendered with a can... |
| `storybook-3d-sprite-story` | tadmaipen.com | Make 9:16 Thai storybook story clips (นิทาน/เรื่องเล่า ~60-75 s) from a VO in a bright 3D-that-looks-2D toon world with ink lines, where the characters are Flow-made 2D head+costume sprites and the code adds faces, st... |
| `thai-documentary-narration` | ทำเอง / อื่นๆ | Thai documentary / case-file narration for long-form true-story YouTube (16:9, 8–30 min, channel ซอยสมมติ "แฟ้มคดี") and its teaser cuts — how to order the story, write spoken (not written) Thai, place connectors, pau... |
| `thai-story-narration` | ทำเอง / อื่นๆ | Thai viral-story narration style for TikTok/affiliate clips (from the user's 3 reference clips, 11-30) — how to order sentences, pick words, break phrases, pace the voice and show captions one short phrase at a time. ... |
| `tiktok-affiliate-clip` | ทำเอง / อื่นๆ | OLDER motion-graphic selling style — the default selling clip is now pastel-life-review ("คลิปคนขายของ", user 12-03); use this one only when the user asks for this older style or its tools. Make TikTok affiliate / "ปั... |
| `toon-explainer` | videos.genhaha.com | พี่การ์ตูนอธิบาย (Toon Explainer) — make a finished 9:16 Thai explainer clip: a cartoon presenter (bottom, lip-synced) talks the viewer through a topic with karaoke subtitles (middle) and ONE big purpose-built toon in... |
| `toon-story-hook` | videos.genhaha.com | เรื่องเล่าการ์ตูนเรียกยอดวิว (Toon Story Hook) — make a finished 9:16, 40–55 s Thai TikTok STORY clip for views and followers that sells nothing: second-person "ถ้าคุณ…" light survival-comedy told in a 2D cartoon worl... |
| `what-could-move-3d-sim` | tadmaipen.com | Turn a Thai voice-over into a 9:16 "What Could Move / ต้องใช้อะไรถึงจะ…" 3D simulation explainer built from real downloaded 3D models (rigged animals, vehicles, people, drones, helicopters), huge instanced crowds, in-... |
