# 11 = year-end laundry "mission", up-tempo BGM -> punchy Slide Up / Inhale / Radiant Echo / Buffer Text; circle + glitch-line transitions
NAME = "11haier_TikTok"
ANIMS = [
    ("Inhale", "Flip Fall", None, 0),                                          # hook
    ("Slide Up", "Flip Fall", "Punch A", 0.35),                                # ผ้ากองโต
    ("Buffer Text", "Fade Out", "Cute system Pyui", 0.35),                     # ต้องเคลียร์
    ("Radiant Echo", "Fade Out", "Level up / ability up / cute", 0.3),         # ดีที่มีตัวช่วย
    ("Inhale", "Flip Fall", "Crisp Rising Double Click", 0.35),                # Soak Master
    ("Slide Up", "Flip Fall", "Rapid swish", 0.5),                             # จัดการคราบ
    ("Radiant Echo", "Fade Out", "Correct Answer", 0.3),                       # 99.9%
    ("Buffer Text", "Flip Fall", "【Pop motion 23-4】", 0.3),                   # Magic Filter
    ("Slide Up", "Flip Fall", "WhooshCartoon CTE02_88.2", 0.35),               # ถังซักขนาดใหญ่
    ("Inhale", "Fade Out", "Answer Right", 0.3),                               # ซักและปั่นแห้ง
    ("Radiant Echo", "Fade Out", 'Bell ring "ding!"', 0.3),                    # ส่งท้ายปี
    ("Slide Up", "Fade Out", None, 0),                                         # CTA (Ka-ching)
]
TRANS = {"221": ("Circle Spread", 0.5, "Swipe sound, slide sound series", 0.45), "236": ("Fuzz Lines", 0.5, "glitch4.mp3", 0.25)}
HOOK_SFX = ("Notification sound & window pop-up sound(166899)", 0.3)
TITLE_SFX = ("Sound logo that makes the stars shine 04", 0.25)
STAB = ["227", "226", "236", "235", "223", "240"]   # jitter >= 3 px (host 0.5 px)
STAB_LEVEL = 2
