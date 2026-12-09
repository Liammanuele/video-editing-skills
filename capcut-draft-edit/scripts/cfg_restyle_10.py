# 10 = cozy winter blanket clip, warm heartfelt BGM -> soft Typewriter / Ghost Water / blur looks; Ice Cube + water-ripple transitions
NAME = "10haier_TikTok"
ANIMS = [
    ("Ghost Water", "Slow Fade-Out", None, 0),                                             # hook
    ("Typewriter", "Fade Out", "typewriter.wav", 0.35),                                     # ได้เวลาซักผ้านวม
    ("Rising Blur-In", "Slow Fade-Out", "Lovely", 0.3),                                     # ฟินรับลมหนาว
    ("Ghost Water", "Fade Out", "Shun! / Passing / Magic / Wind", 0.3),                     # ถังซักใหญ่
    ("Typewriter", "Fade Out", "Popo (click, scroll) A18", 0.3),                            # จานซักเคลือบสาร
    ("Rising Blur-In", "Slow Fade-Out", "Flash (cupine", 0.3),                              # พลังซักจัดการคราบ
    ("Ghost Water", "Fade Out", "[Poko] The sound of cute creatures", 0.3),                 # Shower Rinse
    ("Typewriter", "Slow Fade-Out", "typewriter.wav", 0.35),                                # ม่านน้ำ
    ("Rising Blur-In", "Slow Fade-Out", "A short ringtone that received a message", 0.3),   # ผ้านวมสะอาด
    ("Ghost Water", "Fade Out", None, 0),                                                   # CTA (Ka-ching)
]
TRANS = {"215": ("Ice Cube Turn", 0.6, "Whoosh 03.wav", 0.35), "235": ("Bottom Ripple", 0.6, "WhooshCartoon CTE02_88.2", 0.35)}
HOOK_SFX = ("Sound logo that makes the stars shine 04", 0.25)
TITLE_SFX = ("Shine 2.wav", 0.3)
STAB = ["226", "235", "218", "229"]   # jitter >= 3 px (host 0.5 px)
STAB_LEVEL = 2
