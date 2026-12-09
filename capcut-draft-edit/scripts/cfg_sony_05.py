# SONY NOV 05 -> storyboard "MDR-3R ตำนานหูฟัง Retro คลาสสิก กลับมาอีกครั้ง...ในเวอร์ชัน Tech ใหม่" (dark board, 12 shots).
# Retro shop + neon, Gen Z dynamic: harder cuts, flash/glitch, 1979 -> 2026 switch, split 3 (เรียน / ทำงาน / เดินทาง).
TOP = 0.575
SRC, NAME, END = "SONY NOV 05", "SONY NOV 05_TikTok", 34.5
VO_VOL = 3.0            # 12-08 r2: user asked lower; file sample peak <= -1 dB
KACHING = "Ka-ching (shopping / cash register sound)(1243277)"
GL = "D:/Tools/ใช้บ่อย/ใช้บ่อย/SFX pack vol.1/SFX pack vol.1/Glitch/"
FISH1, FISH2 = "818070170.638355_31281796377377.MP4", "818069693.531992_27381796376909.MP4"
SHOTS = [
    (0.00, FISH1, 9.4, ("punch", 1.0, 1.2, 0.0, 0.43)),               # 01 low angle push-in hook
    (2.20, "C1065.MP4", 0.0, None),                                   # 02 "1979" (VHS look)
    (3.30, "C1084.MP4", 0.5, None, {"shake": 0.05}),  # 02 "2026" clean
    (4.36, "C1061.MP4", 0.0, ("slow", 1.0, 1.12)),                    # "Sony MDR-3R"
    (6.00, "C1067.MP4", 2.0, None),
    (7.72, "C1085.MP4", 1.6, ("slow", 1.0, 1.18)),                    # 03 macro classic design
    (11.04, "C1070.MP4", 0.4, ("punch", 1.0, 1.25, 1.2, 0.3)),        # 04 USB-C plug (highlight)
    (14.20, "C1060.MP4", 2.2, ("slow", 1.0, 1.1)),                    # 05 music on
    (15.92, "C1072.MP4", 4.8, None),                                  # 06 remote macro
    (17.66, "C1074.MP4", 0.5, ("slow", 1.0, 1.15)),
    (19.40, "C1071.MP4", 2.0, None),                                  # answer calls
    (21.20, "C1084.MP4", 3.6, ("slow", 1.0, 1.1)),                    # 08 lightweight 38 g
    (23.40, "C1078.MP4", 1.0, None),                                  # 07 swap pads
    (24.90, "C1060.MP4", 0.0, None),                                  # 09 split 3 (panels on top)
    (27.56, "C1065.MP4", 7.0, ("slow", 1.0, 1.12)),                   # 10 stylish
    (30.32, "C1069.MP4", 0.0, ("slow", 1.0, 1.15)),                   # 11 hero product
    (31.90, FISH2, 60.0, ("slow", 1.0, 1.1)),                         # 12 CTA to camera
]
PANELS = [(24.90, 27.56, [("C1060.MP4", 0.0, None), ("C1071.MP4", 5.0, None), ("C1083.MP4", 0.3, None)], 0.3, ("Shake Down", 0.3))]
TRANS = {2.20: ("Flash White", 0.15), 3.30: ("Fuzz Lines", 0.3), 7.72: ("Hot Beam Scan", 0.4), 11.04: ("Flash Zoom", 0.3),
         15.92: ("Mid Split", 0.3), 31.90: ("Glare II", 0.4)}
TEXTS = [
    (0.20, 2.20, ["SONY MDR-3R", "Retro is Back!"], TOP, "Speed Shock-I", {"in_dur": 0.3}),
    (2.30, 3.17, ["1979"], 0.12, None, {"scale": 3.4, "out": None, "big": True, "behind": True, "color": [1.0, 0.78, 0.35]}),
    (4.36, 7.72, ["SONY MDR-3R", "การกลับมาของหูฟังในตำนาน"], TOP, "Silent Panic"),
    (7.72, 11.04, ["Classic Look, Modern Feel", "ดีไซน์คลาสสิก เทคโนโลยีใหม่"], TOP, "Stroke Order-I", {"in_dur": 0.8}),
    (11.04, 14.20, ["USB-C Plug & Play", "เสียบปุ๊บ ฟังปั๊บ"], TOP, "Project 2x", {"kw": ("USB-C", [1.0, 0.62, 0.25], 1.15)}),
    (14.20, 15.92, ["Music On!", "ไม่ต้องชาร์จ ไม่ต้องจับคู่"], TOP, "Soundwave"),
    (15.92, 19.40, ["Easy Control", "ปรับเสียง เล่น/หยุดเพลง รับสายได้"], TOP, "Typewriter", {"in_dur": 0.8}),
    (21.20, 23.40, ["Lightweight 38g", "น้ำหนักเบา ใส่สบาย"], TOP, "Up", {"kw": ("38g", [1.0, 0.62, 0.25], 1.2)}),
    (23.40, 24.90, ["Swap Style!", "แมตช์ได้ทุก Outfit"], TOP, "Slinky Bounce"),
    (25.00, 27.56, ["เรียน"], -0.62, "Up", {"track": 1, "x": -0.667, "scale": 0.8, "maxw": 330}),
    (25.30, 27.56, ["ทำงาน"], -0.62, "Up", {"track": 2, "x": 0.0, "scale": 0.8, "maxw": 330}),
    (25.60, 27.56, ["เดินทาง"], -0.62, "Up", {"track": 3, "x": 0.667, "scale": 0.8, "maxw": 330}),
    (27.56, 31.90, ["Stylish & Affordable", "สไตล์เก๋ ฟังก์ชันครบ ราคาสบายกระเป๋า"], TOP, "Hardened Fluid"),
    (31.90, END, ["Shop Now!", "กดพิกัดในตะกร้าเลย"], TOP, "Zoom Out"),
]
SFX = [
    (0.00, "CINEMATIC SF FX_04", 1.8, 0.30),                                        # hook + Camera Shake
    (2.15, "click (camera shutter sound single)(930981)", 0.4, 0.45),               # flash cut to 1979
    (3.25, GL + "Glitch1.wav", 0.6, 0.35),                                          # glitch to 2026
    (7.65, "Light Whoosh Double_01", 1.0, 0.28),                                    # Hot Beam Scan
    (11.04, "Crisp Rising Double Click", 1.0, 0.40),                                # USB-C
    (14.20, "Game Click Start, Pleasing to the Ear", 1.2, 0.30),                    # music on
    (16.40, "Continuous Typing Sound on an Ordinary Keyboard", 0.8, 0.45),          # Typewriter (after Mid Split)
    (21.20, "Cute system Pyui", 0.4, 0.40),                                         # Up
    (24.90, "Punch A", 0.6, 0.30),                                                  # split 3 shake in
    (27.50, "Shun! / Passing / Magic / Wind", 1.2, 0.22),                           # Heat Leak
    (31.90, KACHING, 1.5, 0.25),                                                    # CTA
]
BGM, BGM_VOL = "Funky Stylish Cool Fun", 0.18
EFFECTS = [("Camera Shake", 0.0, 0.6), ("VHS Tape", 2.20, 3.30, "top"), ("Starforce Field", 11.04, 14.20), ("Musical Notes", 14.20, 15.92),
           ("Zap & Boom", 31.90, 33.6)]
FILTERS = []
GLOW = 0.2
# neon retro shop: cooler, punchier
ADJUST = {"temperature": -0.08, "contrast": 0.15, "shadow": 0.15}
LOOKS = [(2.20, 3.30, {"temperature": 0.35, "black": 0.30, "contrast": -0.20})]   # "1979" faded warm

# QA 12-08: dark shots -> brightness
BRIGHT = {FISH1: 0.2, "C1061.MP4": 0.3, "C1085.MP4": 0.25, "C1074.MP4": 0.2, "C1071.MP4": 0.15, FISH2: 0.15}
MIX_SCALE = 0.62   # SFX/BGM scaled with the VO drop so the balance stays

# r3 12-08: Remove BG (user's GO5 recipe)
CUTOUTS = [(2.30, 3.17),      # big "1979" behind her in the retro shop (VHS look on top = whole frame)
           (32.17, END)]      # CTA: Zap & Boom behind her (after Glare II)

# ---- tricks round 12-08 (tricks_library.md) ----
COUNTERS = [(3.30, 4.36, 1979, 2026, "{:.0f}", -0.68, {"scale": 2.4, "big": True, "color": [0.53, 0.78, 1.0], "out": None})]
REVEALS = [(27.56, 0.5)]   # stylish shot opens from the centre (was Heat Leak)
DUCK_UP = 1.8
