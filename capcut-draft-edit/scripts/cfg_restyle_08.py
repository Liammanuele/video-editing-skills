# 08 = "3 ข้อดี" list clip, bright pop -> snappy pop-in / slide / type looks, punchy clicks; zoom + wind transitions
NAME = "08haier_TikTok"
ANIMS = [  # (in, out, sfx, vol) per caption in time order
    ("Inhale", "Fade Out", None, 0),                                   # hook (CINEMATIC hook sound already at 0)
    ("Buffer Text", "Flip Fall", "Cute system Pyui", 0.35),            # ไอเท็มที่สายหอพัก
    ("Slide Up", "Flip Fall", "WhooshCartoon CTE02_88.2", 0.35),       # 1. ขนาดกะทัดรัด
    ("Typewriter", "Fade Out", "Popo (click, scroll) A18", 0.3),       # จัดวางง่าย
    ("Slide Up", "Flip Fall", "Rapid swish", 0.5),                     # 2. ประหยัดไฟ
    ("Slide Up", "Flip Fall", "【Pop motion 23-4】", 0.3),               # 3. ช่องแช่แข็ง
    ("Typewriter", "Fade Out", "typewriter.wav", 0.35),                # แช่ไอศกรีม
    ("Inhale", "Fade Out", "Punch A", 0.35),                           # ตัวเลือกที่คุ้มค่า
    ("Buffer Text", "Fade Out", None, 0),                              # CTA (Ka-ching added by text)
]
TRANS = {"267": ("Scope Zoom", 0.5, "High swishes", 0.35), "260": ("Wind Lines", 0.6, "Shun! / Passing / Magic / Wind", 0.35)}
HOOK_SFX = ("CINEMATIC SF FX_04", 0.36)
TITLE_SFX = ("swoosh sci-fi door transition 1", 0.22)
STAB = ["267", "268", "266", "260"]   # jitter >= 3 px (host shots ~1 px = tripod)
STAB_LEVEL = 2                         # same as the user's 07 pass
