# 10haier: Haier twin-tub washer HTW110-1217BS (lid "11kg", host "รุ่น 1217 Series"), cozy winter / blanket script
SRC, NAME = "10haier", "10haier_TikTok"
SIL = [(0.0, 0.0), (2.68, 3.03), (27.09, 27.39), (29.81, 30.21), (33.76, 34.04), (36.33, 36.59), (45.73, 46.87)]
# (num, start, end, source start) in the ORIGINAL timeline; edges on the user's host cut points
BROLL = [("215", 2.93, 6.57, 0.6), ("216", 6.57, 9.57, 7.0), ("239", 9.57, 14.43, 0.7), ("220", 14.43, 17.73, 5.0),
         ("237", 17.73, 21.13, 0.5), ("226", 24.00, 27.37, 8.0), ("235", 30.17, 33.90, 3.4), ("238", 33.90, 36.50, 2.0),
         ("218", 39.73, 44.27, 12.0), ("229", 44.27, 99, 4.5)]
BROLL_KF = {"216": (1.2, 1.0)}
TRANS_AFTER = {}            # set by restyle
TITLE = (9.57, 14.43)
TITLE_WORD, TITLE_LINE2 = "ตู้เย็น", "1 ประตู"   # replaced by title_from.py
MUSIC = ("For kids and animals", 0.2)
HOOK_SFX = ("CINEMATIC SF FX_04", 0.3)
TITLE_SFX = "swoosh sci-fi door transition 1"
TRANS_SFX = "Swipe sound, slide sound series"
CAPS = [
    (0.0, 2.93, "ลมหนาวเดือนธันวา\nมาแล้ว", "low", "From Dream"),
    (2.93, 6.57, "ได้เวลาซัก\nผ้านวมผืนโปรด", "top", "From Dream"),
    (6.57, 9.57, "ฟินรับลมหนาว", "top", "From Dream"),
    (14.43, 17.73, "ถังซักใหญ่\nผ้านวมก็ซักได้", "top", "From Dream"),
    (17.73, 21.13, "จานซักเคลือบสาร\nป้องกันแบคทีเรีย", "top", "From Dream"),
    (24.00, 27.37, "พลังซักจัดการคราบ", "top", "From Dream"),
    (28.67, 30.17, "Shower Rinse", "low", "From Dream"),
    (30.17, 36.50, "ม่านน้ำชะล้างฟอง\nระหว่างปั่นแห้ง", "top", "From Dream"),
    (39.73, 44.27, "ผ้านวมสะอาด\nพร้อมรับหน้าหนาว", "top", "From Dream"),
    (44.27, 99, "กดสั่งซื้อที่ตะกร้าได้เลย", "cta", "From Dream"),
]
