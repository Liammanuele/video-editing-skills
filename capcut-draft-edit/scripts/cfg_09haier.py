# 09haier: fridge 1-door Haier EHRA147ONL, "เหลือเงินเที่ยวปีใหม่" script
SRC, NAME = "09haier", "09haier_TikTok"
SIL = [(1.27, 1.64), (4.12, 4.48), (6.53, 6.85), (9.6, 9.88), (11.15, 11.48), (12.99, 13.36), (14.6, 14.91),
       (16.38, 16.64), (22.67, 22.92), (23.86, 24.12), (27.11, 27.43), (30.86, 31.31), (36.07, 36.41), (39.6, 41.47)]
# user's 07 pass: title B-roll 254 from 6.3 s (door opening), no transition freezer->freezer-door (260->259),
# slow zoom-out 1.2->1.0 on one B-roll, end shot 266 (Haier logo + energy label) with the CTA at the bottom
BROLL = [("254", 4.33, 9.73, 6.3), ("256", 11.37, 13.27, 0.5), ("261", 13.27, 16.57, 2.0), ("262", 16.57, 18.50, 0.5),
         ("260", 18.50, 20.63, 1.0), ("259", 20.63, 22.87, 0.0), ("267", 24.03, 27.27, 0.0), ("268", 31.20, 34.37, 1.0),
         ("266", 38.10, 99, 1.47)]
BROLL_KF = {"267": (1.2, 1.0)}
TRANS_AFTER = {"261": "Glare II"}
TITLE = (4.33, 9.73)
TITLE_WORD, TITLE_LINE2 = "ตู้เย็น", "1 ประตู รุ่น EHRA147ONL"
# money-saving / holiday trip clip -> holiday-shopping bossa nova, big whoosh hook
MUSIC = ("Bossa Nova / Fun Holiday Shopping", 0.2)
HOOK_SFX = ("swish_whoosh (large)", 0.35)
TITLE_SFX = "swoosh sci-fi door transition 1"
TRANS_SFX = "Swipe sound, slide sound series"
CAPS = [
    (0.0, 4.33, "อยากได้ตู้เย็นใหม่\nแต่อยากเหลือเงินเที่ยว", "low", "From Dream", None),
    (9.88, 11.37, "ฟังก์ชันครบ", "low", "Buffer Text", ("Answer Right", 0.3)),
    (13.36, 16.57, "ชั้นวางกระจกนิรภัย\nFlexible Shelf", "top", "Typewriter", ("typewriter.wav", 0.35)),
    (18.50, 22.87, "ช่องแช่แข็ง\nทำเครื่องดื่มเกล็ดหิมะได้", "top", "Ghost Water", ("Sparkle,Metal,Shooting Star", 0.3)),
    (22.92, 24.03, "คุ้มค่าสุดๆ", "low", "From Dream", ("Level up / ability up / cute", 0.3)),
    (24.12, 27.27, "สีสวย ดีไซน์โมเดิร์น", "top", "Buffer Text", ("Shine with Kiran", 0.3)),
    (28.83, 31.20, "ราคาเข้าถึงง่าย", "low", "Typewriter", ("Correct Answer", 0.3)),
    (31.31, 34.37, "ประหยัดไฟเบอร์ 5", "top", "From Dream", ('Bell ring "ding!"', 0.3)),
    (38.10, 99, "พิกัดอยู่ที่ตะกร้าเลย", "cta", "Ghost Water", None),
]
