# SONY NOV 07 -> Sony Alpha 7 V "tips" clip (no storyboard: user 12-08 "ตัดตาม Styles Sony และใช้สกิลที่เราบันทึกไว้").
# Order follows the user's VO (whisper scratchpad s78/a07.wav.txt) + their rough shot order. Record-tree location, golden hour.
TOP = 0.575
SRC, NAME, END = "SONY NOV 07", "SONY NOV 07_TikTok", 46.4
VO_VOL = 2.2            # file peak -8.0 dB -> about -1.2 dB
KACHING = "Ka-ching (shopping / cash register sound)(1243277)"
PH = {"scale": 1.186}   # 4672x7008 photos filled to 9:16 (user's own value 1.1858)
SHOTS = [
    (0.00, "VID_20261127_171906_152.mp4", 1.0, ("punch", 1.0, 1.2, 0.0, 0.43)),   # hook: camera up to the eye
    (1.73, "VID_20261127_171759_148.mp4", 0.3, None, {"ramp": True}),  # walks in with the camera ("alpha 7 V" behind her)
    (4.50, "VID_20261127_173006_164.mp4", 4.5, ("slow", 1.0, 1.15)),              # body + dials in hand: Full-Frame Hybrid
    (7.77, "C9822.MP4", 1.0, None),                                               # stills + video (panels on top)
    (10.63, "DSC00259.JPG", 0, ("slow", 1.0, 1.06), PH),                          # 33MP photo burst
    (11.93, "DSC00266.JPG", 0, ("slow", 1.0, 1.06), PH),
    (13.23, "DSC00267.JPG", 0, ("slow", 1.0, 1.08), PH),                          # detail
    (14.60, "DSC00275.JPG", 0, ("slow", 1.06, 1.0), PH),
    (15.97, "DSC00345.JPG", 0, ("slow", 1.0, 1.08), PH),                          # trick 1: light trails (slow shutter)
    (17.60, "DSC00348.JPG", 0, ("slow", 1.0, 1.08), PH),
    (19.17, "DSC00353.JPG", 0, ("slow", 1.0, 1.1), PH),
    (20.90, "C9820.MP4", 8.0, ("slow", 1.0, 1.12)),                               # video: slow shutter motion blur (waves)
    (24.53, "C9822.MP4", 1.0, ("slow", 1.1, 1.0)),
    (27.10, "VID_20261127_173243_171.mp4", 0.3, ("punch", 1.0, 1.2, 0.5, 0.3)),   # AI AF on the screen
    (30.23, "C9820.MP4", 14.0, None),                                             # she moves, AF keeps up ("AI AF" behind her)
    (32.97, "VID_20261127_175128_187.mp4", 2.0, None),                            # pre-capture: gallery shoot
    (35.53, "DSC00291.JPG", 0, None, PH),                                         # burst = the pre-capture frames
    (36.69, "DSC00292.JPG", 0, None, PH),
    (37.85, "DSC00293.JPG", 0, None, PH),
    (39.01, "DSC00294.JPG", 0, ("slow", 1.0, 1.05), PH),
    (40.17, "VID_20261127_172004_154.mp4", 0.5, ("slow", 1.0, 1.1)),              # CTA: points at the camera
    (42.27, "VID_20261127_171939_153.mp4", 1.0, ("slow", 1.0, 1.08)),             # CTA hero
]
PANELS = [(7.77, 10.63, [("C9822.MP4", 1.0, None), ("C9820.MP4", 2.0, None), ("VID_20261127_172004_154.mp4", 2.5, None)], 0.3, ("Slide Up", 0.3))]
TRANS = {4.50: ("Flash Zoom", 0.3), 10.63: ("Flash White", 0.15), 11.93: ("Flash White", 0.15), 15.97: ("Heat Leak", 0.5),
         27.10: ("Fuzz Lines", 0.3), 35.53: ("Flash White", 0.1), 36.69: ("Flash White", 0.1),
         37.85: ("Flash White", 0.1), 39.01: ("Flash White", 0.1), 40.17: ("Glare II", 0.4)}
TEXTS = [
    (0.10, 2.40, ["Shoot Like a Pro"], TOP, "Speed Shock-I", {"in_dur": 0.4}),
    (1.73, 4.50, ["α7 V"], 0.30, "Abrupt Glow In", {"scale": 3.4, "big": True, "behind": True, "color": [1.0, 0.86, 0.45], "out": None}),
    (4.50, 7.77, ["SONY α7 V", "กล้อง Full-Frame Hybrid"], TOP, "Hardened Fluid"),
    (7.77, 10.63, ["Photo + Video", "ครบทั้งภาพนิ่งและวิดีโอ"], TOP, "Rapid Unfurl"),
    (10.63, 15.97, ["33MP Full-Frame", "เก็บรายละเอียดครบ สวยคม"], TOP, "Royal Text"),
    (15.97, 20.90, ["Tip 1: Light Trails", "ชัตเตอร์ช้าลง + ถือกล้องให้นิ่ง"], TOP, "Path Writing", {"kw": ("Light Trails", [1.0, 0.86, 0.45], 1.1)}),
    (20.90, 27.10, ["Cinematic Motion Blur", "สายวิดีโอ ลองใช้ชัตเตอร์ช้าลง"], TOP, "Rising Blur-In", {"kw": ("Motion Blur", [1.0, 0.86, 0.45], 1.1)}),
    (27.10, 30.23, ["AI Recognition AF", "จับโฟกัส ติดตามตัวแบบแบบ Real-time"], TOP, "Radiant Echo"),
    (30.23, 32.97, ["AI AF"], 0.36, "Abrupt Glow In", {"scale": 3.2, "big": True, "behind": True, "color": [1.0, 1.0, 1.0], "out": None}),
    (32.97, 35.53, ["Pre-Capture", "กลัวพลาดจังหวะสำคัญ?"], TOP, "Quirky Spelling", {"kw": ("Pre-Capture", [1.0, 0.86, 0.45], 1.1)}),
    (35.53, 40.17, ["Up to 1 sec Before", "เก็บภาพก่อนกดชัตเตอร์สุดได้"], TOP, "Typewriter"),
    (40.17, 42.27, ["Level Up Your Shots", "อัปเดตงานภาพให้ดูโปรขึ้น"], TOP, "Project 2x"),
    (42.27, END, ["SONY α7 V", "กดดูพิกัดในตะกร้าได้เลย"], TOP, "Luminous Flip"),
]
SFX = [
    (0.00, "CINEMATIC SF FX_04", 1.6, 0.30),                                        # hook
    (2.00, "Light image sound Piken _ 01 _ mono", 1.2, 0.28),                       # big alpha 7 V behind her
    (4.45, "swish_whoosh (large)(794558)", 0.8, 0.26),                              # Flash Zoom
    (7.77, "Pop-up, click sound(1256196)", 0.6, 0.30),                              # panels slide up
    (10.58, "Camera shutter sound(1077027)", 0.5, 0.42),                            # 33MP burst
    (13.23, "Kiran / Shakin ☆ star, light, magic sound effect 1", 1.2, 0.24),
    (15.97, "Sparkle,Metal,Shooting Star,Telop,Magic effect(1225026)", 1.5, 0.24),  # light trails
    (20.85, "Sparkling opening sound_3(1462420)", 1.3, 0.22),                       # Blissful Flare
    (27.05, "UI Prompt", 0.6, 0.32),                                                # AF on screen
    (30.20, "Punch A", 0.5, 0.26),                                                  # big AI AF
    (32.97, "Simple clock clock sound", 1.2, 0.30),                                 # pre-capture
    (35.50, "click (camera shutter sound single)(930981)", 0.4, 0.42),              # burst
    (37.85, "Canon50DShutterClickSnglShotCa PEHD065503", 0.5, 0.38),
    (40.15, "Level up / ability up / cute", 1.2, 0.26),                             # level up
    (42.40, KACHING, 1.5, 0.25),                                                    # CTA
]
BGM, BGM_VOL = "Cool and upbeat R&B/funky(1699379)", 0.17   # file -13.4 LUFS -> ~-35 LUFS in the mix
EFFECTS = [("Bling Aura", 0.0, 1.73), ("Twinkly Fireflies", 15.97, 20.90), ("Anime Bigbang", 42.27, 44.60)]
FILTERS = []
GLOW = 0.25
# golden-hour footage: warm cinematic grade
ADJUST = {"temperature": 0.15, "contrast": 0.10, "shadow": 0.10, "brightness": 0.03}
LOOKS = []
BRIGHT = {"DSC00267.JPG": 0.15, "DSC00275.JPG": 0.15}
MIX_SCALE = 0.50   # VO about -21 LUFS after VO_VOL -> SFX/BGM scaled to keep the balance

# Remove BG (user's GO5 recipe): talent in front of the big word / effect
CUTOUTS = [(1.73, 4.50),     # "α7 V" behind her as she walks in
           (30.23, 32.97),   # "AI AF" behind her
           (42.27, END)]     # CTA: Anime Bigbang behind her

# ---- tricks round 12-08 (tricks_library.md) ----
COUNTERS = [(10.70, 13.20, 0, 33, "{:.0f}MP", -0.55, {"scale": 2.6, "big": True, "color": [1.0, 0.86, 0.45]})]
REVEALS = [(20.90, 0.6)]   # motion-blur shot opens from the centre (was Blissful Flare)
DUCK_UP = 1.8
