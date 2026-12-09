# ตัวอย่าง: ใครตัดสายอินเทอร์เน็ตโลก? (64 วินาที)
- `voice.mp3` เสียงพากย์ (ElevenLabs), `script.txt` บทแบบมีเครื่องหมาย | และ *คำเน้น*
- `lines.js` / `lines.json` เวลาแคปชันของคลิปตัวอย่าง (ตรวจด้วย ASR แล้ว)
- `scenes.js` 17 ฉาก: HOOK, A ชายฝั่ง, B ลงใต้น้ำ, C1 ฮีโร่ซีเปีย, C2 ในใยแก้ว, D ลูกโลกกระดาษ, E สายขาดเรืองแดง, F สมอเรือ, G ฉลาม, H1 สายขาดระยะใกล้, H2 เรือซ่อมยามเย็น, I ตะขอ, J1 ต่อสาย, J2 หย่อนสายกลับ, K1 มือถือโหลด, K2 เรือกลางคืน, K3 สายมีแสงอีกครั้ง
- `audio.py` เสียงประกอบ + ดนตรีของคลิปนี้

ลองประกอบใหม่:
```
mkdir -p W && cp example/undersea-cable/{scenes.js,audio.py,lines.js,lines.json} W/
python3 engine/align.py W2 example/undersea-cable/voice.mp3 example/undersea-cable/script.txt && cp W2/vo48.wav W/   # ได้ vo48.wav (เวลาแคปชันใช้ของตัวอย่างใน W)
bash engine/render_all.sh W undersea-cable
```
