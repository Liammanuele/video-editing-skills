# 07haier: fridge 1-door Haier EHRA147ONL, "อากาศเริ่มเย็น / ปาร์ตี้ข้ามปี" script (old times = 07haier host track)
SRC, NAME = "07haier", "07haier_TikTok"
SIL = [(1.74, 2.31), (4.09, 4.36), (6.22, 6.5), (8.67, 9.02), (11.76, 12.34), (13.16, 13.48), (15.31, 15.57),
       (17.64, 17.98), (19.32, 19.77), (22.11, 22.73), (26.26, 26.71), (30.37, 30.63), (32.35, 32.7), (33.66, 34.04),
       (37.81, 38.14), (40.04, 40.3), (41.97, 42.32), (46.63, 49.43)]
BROLL = [("254", 6.40, 12.23, 0.0), ("260", 15.43, 17.93, 1.0), ("259", 17.93, 19.57, 0.0), ("257", 19.57, 24.00, 1.0),
         ("261", 30.63, 36.03, 2.0), ("256", 36.03, 38.10, 0.5), ("267", 38.10, 40.20, 0.5), ("264", 44.87, 99, 0.0)]
TRANS_AFTER = {"260": "Glare II", "261": "Chromatic Exposure", "256": "Glare II"}
TITLE = (6.40, 12.23)
TITLE_WORD, TITLE_LINE2 = "ตู้เย็น", "1 ประตู รุ่น EHRA147ONL"
# sounds picked for this clip's mood (cold weather -> wind hook, icy sparkle on the freezer, party bell)
MUSIC = ("Happy Groove Party", 0.2)
HOOK_SFX = ("Shun! / Passing / Magic / Wind", 0.35)
TITLE_SFX = "swoosh sci-fi door transition 1"
TRANS_SFX = "Swipe sound, slide sound series"
CAPS = [  # old start, old end, text, place, in-animation, (sound, vol) or None
    (0.0, 4.23, "อากาศเริ่มเย็น\nแต่ของเย็นยังขาดไม่ได้", "low", "From Dream", None),
    (4.36, 6.40, "ใครชอบตุนของกิน\nติดตู้เย็น", "low", "Buffer Text", ("Pop (lower) telop sound", 0.35)),
    (12.34, 15.43, "ไซส์กะทัดรัด", "low", "Typewriter", ("Popo (click, scroll)", 0.3)),
    (15.57, 19.57, "ช่องแช่แข็ง\nทำความเย็นได้รวดเร็ว", "top", "Ghost Water", ("Sparkle,Metal,Shooting Star", 0.3)),
    (19.77, 24.00, "ตุนไอศกรีม แช่เครื่องดื่ม", "top", "From Dream", ("Rapid swish", 0.6)),
    (24.06, 26.57, "ปาร์ตี้คืนข้ามปี", "low", "Buffer Text", ('Bell ring "ding!"', 0.3)),
    (30.63, 36.03, "ชั้นวางกระจกนิรภัย\nFlexible Shelf ปรับระดับได้", "top", "Typewriter", ("typewriter.wav", 0.35)),
    (38.10, 40.20, "ดีไซน์สวย ฟังก์ชันครบ", "top", "Ghost Water", ("Shine with Kiran", 0.3)),
    (40.30, 42.20, "ราคาเข้าถึงง่าย", "low", "From Dream", ("Correct Answer", 0.3)),
    (44.87, 99, "กดสั่งซื้อที่ตะกร้าได้เลย", "top", "Ghost Water", None),
]
