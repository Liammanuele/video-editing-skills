# 08haier: fridge 1-door Haier EHRA147ONL, "3 ข้อดี / สายหอพัก" script
SRC, NAME = "08haier", "08haier_TikTok"
SIL = [(0.0, 0.68), (3.17, 3.87), (6.6, 7.6), (10.21, 10.8), (12.83, 13.22), (14.87, 15.15), (15.2, 15.51),
       (16.07, 16.43), (21.33, 21.8), (24.62, 24.99), (26.58, 26.95), (28.97, 29.5), (31.39, 31.68), (32.86, 33.12),
       (34.86, 35.2), (38.4, 38.71), (41.37, 42.05), (43.59, 44.15), (46.64, 47.08), (50.26, 50.56), (52.56, 54.8)]
# user's 07 pass: title B-roll 254 from 6.3 s, slow zoom-out 1.2->1.0 on the food-stocking shot 257,
# end shot = 266 fridge front with Haier logo + energy label (later part of the clip; first part is on "เบอร์ 5")
BROLL = [("254", 3.70, 7.30, 6.3), ("255", 10.73, 13.17, 0.5), ("267", 15.13, 18.57, 0.0), ("268", 18.57, 21.57, 1.0),
         ("266", 21.57, 24.97, 0.3), ("260", 26.77, 29.37, 1.0), ("257", 29.37, 33.03, 2.0), ("264", 38.53, 41.97, 0.0),
         ("266", 50.50, 99, 3.7)]
BROLL_KF = {"257": (1.2, 1.0)}
TRANS_AFTER = {"267": "Glare II", "260": "Chromatic Exposure"}
TITLE = (3.70, 7.30)
TITLE_WORD, TITLE_LINE2 = "ตู้เย็น", "1 ประตู รุ่น EHRA147ONL"
# "3 reasons" list clip -> bright pop BGM, quiz-style ticks on the numbered points
MUSIC = ("Bright, fun, cute, stylish, pop", 0.2)
HOOK_SFX = ("CINEMATIC SF FX_04", 0.36)
TITLE_SFX = "swoosh sci-fi door transition 1"
TRANS_SFX = "Swipe sound, slide sound series"
CAPS = [
    (0.68, 3.70, "3 ข้อดี ตู้เย็น 1 ประตู", "low", "From Dream", None),
    (7.60, 10.73, "ไอเท็มที่สายหอพัก\nไม่ควรพลาด", "low", "Buffer Text", ("Pop (lower) telop sound", 0.35)),
    (15.15, 18.57, "1. ขนาดกะทัดรัด ดีไซน์สวย", "top", "Typewriter", ("Answer Right", 0.3)),
    (18.57, 21.57, "จัดวางง่ายทุกมุมห้อง", "top", "Ghost Water", ("Rapid swish", 0.6)),
    (21.80, 24.97, "2. ประหยัดไฟเบอร์ 5", "top", "From Dream", ("Crisp Rising Double Click", 0.35)),
    (26.95, 29.37, "3. ช่องแช่แข็ง", "top", "Buffer Text", ("Sparkle,Metal,Shooting Star", 0.3)),
    (29.50, 33.03, "แช่ไอศกรีม เครื่องดื่ม\nให้เย็นพอดี", "top", "Typewriter", ("typewriter.wav", 0.35)),
    (42.05, 47.07, "ตัวเลือกที่คุ้มค่า\nสำหรับห้องขนาดกะทัดรัด", "low", "Ghost Water", ("Shine 2.wav", 0.3)),
    (50.50, 99, "กดสั่งซื้อที่ตะกร้าได้เลย", "cta", "Ghost Water", None),   # user 07: CTA at the bottom
]
