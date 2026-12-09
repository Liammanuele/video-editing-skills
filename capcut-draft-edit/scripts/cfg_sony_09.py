# SONYNOV 09 -> storyboard "Sony ZV-E10K - My Christmas Cafe Diary" (20 shots). Cosy/festive vlog.
TOP = 0.575
SRC, NAME, END = "SONYNOV 09", "SONYNOV 09_TikTok", 60.6
VO_VOL = 0.7            # 12-08 r2: user asked lower; file sample peak <= -1 dB
KACHING = "Ka-ching (shopping / cash register sound)(1243277)"
PH = {"scale": 1.19}    # 4000x6000 photos filled to 9:16
SHOTS = [
    (0.00, "C0787.MP4", 0.7, ("punch", 1.0, 1.2, 0.0, 0.43)),         # 1 tree / cafe reveal (Holiday Doodles)
    (2.00, "C0775.MP4", 0.0, ("slow", 1.0, 1.1)),                     # 3 MC holds the camera, smiles
    (3.90, "C0776.MP4", 0.5, None),                                   # 4 camera covers the face (transition)
    (5.66, "C0787.MP4", 3.3, ("slow", 1.0, 1.12)),                    # 5 walk the cafe
    (8.16, "C0777.MP4", 0.0, ("slow", 1.15, 1.0)),                    # 6 product close-up
    (10.86, "C0779.MP4", 0.0, None),                                  # shooting from every angle
    (14.16, "C9808.MP4", 0.0, ("slow", 1.0, 1.15)),                   # 7 macro detail
    (15.32, "DSC00894.JPG", 0, ("slow", 1.0, 1.06), PH),              # 8 portrait 24.2MP - photo burst
    (16.60, "DSC00893.JPG", 0, ("slow", 1.0, 1.06), PH),
    (17.86, "DSC00889.JPG", 0, ("slow", 1.0, 1.08), PH),
    (19.12, "C0780.MP4", 0.0, None),                                  # checks the picture
    (20.92, "C9806.MP4", 0.5, ("slow", 1.0, 1.12)),  # 9 food reveal
    (22.56, "C0795.MP4", 1.8, None),                                  # 10 over-the-shoulder showcase
    (24.22, "C9814.MP4", 0.0, ("slow", 1.0, 1.12)),                   # lifts the cup to the camera
    (27.94, "C9807.MP4", 0.5, ("punch", 1.0, 1.2, 0.2, 0.3)),         # 12 focus jumps to the cup
    (29.58, "C9814.MP4", 4.0, None),
    (32.28, "C0795.MP4", 4.2, None),
    (33.98, "C0782.MP4", 4.0, ("slow", 1.0, 1.1)),                    # 13 tree corner
    (37.12, "C0792.MP4", 0.6, ("punch", 1.0, 1.25, 0.3, 0.3)),        # 14 button detail
    (38.98, "C0780.MP4", 1.8, None),                                  # 15 bokeh (Twinkly Fireflies)
    (40.48, "C9812.MP4", 1.0, None, {"shake": 0.1}),  # 17 talking head
    (42.24, "C0790.MP4", 0.5, ("slow", 1.0, 1.2)),                    # 16 3-capsule mic
    (46.40, "C9818.MP4", 3.0, None),                                  # 18 montage (panels on top)
    (49.40, "C0779.MP4", 2.2, None),                                 # 19 lens to lens
    (51.90, "C0777.MP4", 1.6, ("slow", 1.0, 1.15)),                   # 20 hero product
    (54.50, "C0790.MP4", 6.0, ("slow", 1.0, 1.1)),                    # CTA with talent
]
PANELS = [(46.40, 49.40, [("C9818.MP4", 3.0, None), ("C9807.MP4", 0.2, None), ("C9806.MP4", 0.5, None)], 0.3, ("Slide Left", 0.3))]
TRANS = {3.90: ("Pull in", 0.3), 15.32: ("Flash White", 0.15), 16.60: ("Flash White", 0.15), 17.86: ("Flash White", 0.15),
         33.98: ("Blissful Flare", 0.5), 51.90: ("Cinematic Flare", 0.5)}
TEXTS = [
    (0.20, 2.00, ["My Christmas", "Café Diary"], TOP, "Light-drawn Heart", {"in_dur": 0.8}),
    (2.00, 5.66, ["SONY ZV-E10", "เก็บทุก Moment วันคริสต์มาส"], TOP, "Sweet Nova"),
    (5.66, 8.16, ["Christmas Café Walk", "พาไป Walk Café ธีมคริสต์มาส"], TOP, "Slide Up"),
    (10.86, 14.16, ["Small & Fun", "ตัวเล็ก พกพาง่าย ถ่ายสนุกทุกมุม"], TOP, "Slinky Bounce"),
    (15.32, 19.12, ["24.2MP APS-C Sensor", "เก็บภาพสวย คมชัด ละเอียด"], TOP, "Royal Text", {"kw": ("24.2MP", [1.0, 0.86, 0.45], 1.15)}),
    (22.56, 27.94, ["Product Showcase", "ยกแก้วโชว์ โฟกัสย้ายมาทันที"], TOP, "Rising Blur-In"),
    (29.58, 33.98, ["Easy Content", "ไม่ต้องคอยปรับโฟกัสเอง"], TOP, "Bounce In"),
    (33.98, 38.98, ["Background Defocus", "กดปุ่มเดียว ละลายฉากหลัง"], TOP, "Blurry Puff-O", {"kw": ("Defocus", [1.0, 0.86, 0.45], 1.15)}),
    (40.48, 42.24, ["VLOG"], 0.42, "Abrupt Glow In", {"scale": 3.4, "big": True, "behind": True, "color": [1.0, 0.86, 0.45], "out": None}),
    (42.24, 46.40, ["3-Capsule Mic", "เก็บเสียงพูดชัดเจน"], TOP, "Soundwave", {"kw": ("3-Capsule", [1.0, 0.86, 0.45], 1.15)}),
    (51.90, 56.20, ["SONY ZV-E10", "กล้องเล็ก พกพาสะดวก"], TOP, "Luminous Flip"),
    (56.20, END, ["Let's Vlog!", "กดพิกัดในตะกร้าด้านล่างได้เลย"], TOP, "Zoom Out"),
]
SFX = [
    (0.10, 'Bell ring "ding!"', 1.5, 0.30),                                         # hook + Holiday Doodles
    (2.15, "Kiran Kiralin Makeover Level up etc", 1.5, 0.28),                       # SONY ZV-E10
    (5.60, "Swipe sound, slide sound series(161542)", 0.7, 0.28),                   # Slide Up
    (8.16, "Light", 1.5, 0.22),                                                     # product close-up
    (10.86, "Pop sound, jump, etc. (effect) 03(1453071)", 1.0, 0.30),               # Slinky Bounce
    (15.25, "click (camera shutter sound single)(930981)", 0.4, 0.45),              # photo 1
    (17.80, "Canon50DShutterClickSnglShotCa PEHD065503", 0.5, 0.40),              # photo 3 (wink)
    (20.92, "Lovely", 1.3, 0.28),                                                   # food reveal
    (27.94, "Soft objects (skin, touch, etc.) Pit(1270574)", 0.3, 0.45),            # focus snaps to the cup
    (33.90, "Sparkling opening sound_3(1462420)", 1.3, 0.25),                       # Blissful Flare + Defocus
    (37.30, "Tap sound (smartphone)", 0.2, 0.50),
    (40.24, "Light image sound Piken _ 01 _ mono", 1.2, 0.28),                      # big VLOG behind her                                   # button press
    (42.24, "Answer Right", 0.9, 0.25),                                             # 3-Capsule Mic
    (46.40, "Pop / balloons / fireworks", 1.5, 0.25),                               # montage panels
    (51.80, "Sound logo that makes the stars shine 04(940859)", 2.0, 0.22),         # hero product
    (56.20, KACHING, 1.5, 0.25),                                                    # CTA
]
BGM, BGM_VOL = "A bright and cheerful song, perfect for Christmas commercials.(1747762)", 0.13
EFFECTS = [("Holiday Doodles", 0.0, 2.0), ("Twinkly Fireflies", 38.98, 40.48), ("Golden Ribbon", 51.90, 54.50), ("Cartoon Confetti 2", 56.20, 58.4)]
FILTERS = []
GLOW = 0.3
# evening footage: warm cosy grade, lift shadows a bit
ADJUST = {"temperature": 0.20, "contrast": 0.05, "shadow": 0.20, "brightness": 0.06}
LOOKS = []

# QA 12-08: evening footage, measured centre luma per shot -> brightness (Y<60: .35, <80: .25, <90: .15)
BRIGHT = {"C0787.MP4": 0.35, "C0775.MP4": 0.25, "C0776.MP4": 0.15, "C0777.MP4": 0.25, "DSC00894.JPG": 0.25, "DSC00893.JPG": 0.25,
          "DSC00889.JPG": 0.35, "C0780.MP4": 0.25, "C0795.MP4": 0.25, "C9814.MP4": 0.3, "C0782.MP4": 0.35, "C0792.MP4": 0.25,
          "C9812.MP4": 0.35, "C0790.MP4": 0.25, "C9818.MP4": 0.15}
MIX_SCALE = 0.30   # SFX/BGM scaled with the VO drop so the balance stays

# r3 12-08: Remove BG (user's GO5 recipe) - talent in front of a big word / effect
CUTOUTS = [(40.48, 42.24),    # "VLOG" (gold) behind the talking head
           (54.50, END)]      # CTA: Cartoon Confetti 2 behind her, like GO5

# ---- tricks round 12-08 (tricks_library.md) ----
PROGRESS = (1.0, 0.86, 0.45)
COUNTERS = [(15.40, 17.80, 0, 24.2, "{:.1f}MP", -0.55, {"scale": 2.4, "big": True, "color": [1.0, 0.86, 0.45]})]
REVEALS = [(20.92, 0.5)]   # food reveal opens from the centre (was Circle Spread)
DUCK_UP = 1.8
