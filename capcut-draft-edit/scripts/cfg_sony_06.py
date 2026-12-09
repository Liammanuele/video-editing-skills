# SONY NOV 06 -> storyboard "MDR-3R Fashion Item / Your Music, Your Style" (pink board). Y2K look on the retro/Y2K lines.
TOP = 0.575
SRC, NAME, END = "SONY NOV 06", "SONY NOV 06_TikTok", 50.4
VO_VOL = 1.2            # 12-08 r2: user asked lower; file sample peak <= -1 dB
LIB = "D:/Tools/sound/sound effect 2026-20260630T064845Z-3-001/sound effect 2026/"
KACHING = "Ka-ching (shopping / cash register sound)(1243277)"
# (t, file, src start, zoom, opts)  zoom ("slow", a, b) | ("punch", a, b, at, dur)
SHOTS = [
    (0.00, "C1012.MP4", 0.0, ("punch", 1.0, 1.2, 0.0, 0.43)),        # S1 detail headphones + outfit (hook)
    (1.80, "C1019.MP4", 0.3, ("slow", 1.0, 1.1)),                     # S2 medium, puts them on
    (3.12, "C0993.MP4", 9.5, None),                                   # S4 mirror / reflection
    (5.46, "C0995.MP4", 0.0, ("slow", 1.15, 1.0)),                    # S3 product beauty close-up "Sony MDR-3R"
    (7.84, "C1012.MP4", 2.2, ("slow", 1.0, 1.15)),                    # retro design detail  (Y2K look starts)
    (9.70, "C1023.MP4", 0.8, None),
    (11.68, "C1009.MP4", 0.0, None, {"shake": 0.15}),  # S8 pose "Retro Vibes, Y2K Style"
    (14.84, "C1015.MP4", 0.0, ("punch", 1.0, 1.2, 0.3, 0.3)),         # S5 2 earpad colours
    (16.70, "C1030.MP4", 0.0, None, {"ramp": True}),  # S6 changing the earpad
    (18.10, "C1030.MP4", 4.3, ("slow", 1.0, 1.1)),                    # blue
    (19.65, "C1010.MP4", 7.8, None),                                  # orange
    (21.20, "C1007.MP4", 2.4, None),                                  # S7 montage (panels on top)
    (25.04, "C1009.MP4", 7.0, ("slow", 1.0, 1.12)),
    (28.48, "C0998.MP4", 3.0, ("slow", 1.0, 1.1)),                    # S10 lightweight, eyes closed
    (30.20, "C1005.MP4", 0.3, None),
    (31.88, "C0999.MP4", 0.0, ("punch", 1.0, 1.2, 0.6, 0.3)),         # S9 USB-C plug
    (34.66, "C1003.MP4", 0.0, None),                                  # S11 daily use
    (36.66, "C1034.MP4", 2.6, None),
    (38.46, "C1010.MP4", 0.0, ("slow", 1.0, 1.12)),                   # S12 colourful party light (effect)
    (42.04, "C1023.MP4", 5.0, None),
    (44.04, "C1019.MP4", 4.5, ("slow", 1.0, 1.12)),                   # S13 hero
    (47.14, "C1007.MP4", 4.8, ("slow", 1.0, 1.1)),                    # S14 product + talent CTA
]
# (t0, t1, [(file, src, zoom)], stagger s, (video in-anim, s))  -> 3 vertical strips like the board's montage
PANELS = [(21.20, 25.04, [("C1007.MP4", 2.4, None), ("C1025.MP4", 1.0, None), ("C1019.MP4", 6.0, None)], 0.33, ("Slide Up", 0.3))]
TRANS = {5.46: ("Flash White", 0.2), 7.84: ("Fuzz Lines", 0.4), 14.84: ("Glare II", 0.4), 25.04: ("Jello Star", 0.4),
         38.46: ("Flash Zoom", 0.3), 44.04: ("Blissful Flare", 0.5)}
# (start, end, [lines], y, in-anim, opts)
TEXTS = [
    (0.20, 3.10, ["MDR-3R", "หูฟังที่เป็น Fashion Item!"], TOP, "Abrupt Glow In", {"kw": ("Fashion Item!", [1.0, 0.45, 0.72], 1.1)}),
    (5.46, 7.84, ["SONY MDR-3R", "Retro is Back!"], TOP, "Luminous Flip"),
    (7.84, 11.68, ["Classic Design", "ความคลาสสิกของ Sony กลับมาแล้ว"], TOP, "Typewriter", {"in_dur": 1.0}),
    (11.68, 14.84, ["Retro Vibes, Y2K Style", "ได้ฟีล Y2K แบบไม่ต้องพยายาม"], -0.45, "Quirky Spelling", {"kw": ("Y2K", [1.0, 0.45, 0.72], 1.2), "in_dur": 0.6}),
    (11.68, 14.64, ["Y2K"], 0.56, "Abrupt Glow In", {"scale": 3.2, "big": True, "behind": True, "color": [1.0, 0.45, 0.72], "out": None}),
    (14.84, 18.10, ["Swap Earpads", "เปลี่ยน Earpad ได้ 2 สี"], TOP, "Slinky Bounce"),
    (18.10, 21.20, ["Blue or Orange?", "สีฟ้าก็เท่ สีส้มก็วินเทจ"], TOP, "Rapid Unfurl"),
    (21.20, 25.04, ["Match Every Look", "แมตช์ได้ทุกลุค"], TOP, "Paper Plane"),
    (21.30, 25.04, ["Street"], -0.62, "Up", {"track": 1, "x": -0.667, "scale": 0.62, "maxw": 330}),
    (21.63, 25.04, ["Café"], -0.62, "Up", {"track": 2, "x": 0.0, "scale": 0.62, "maxw": 330}),
    (21.96, 25.04, ["Vintage"], -0.62, "Up", {"track": 3, "x": 0.667, "scale": 0.62, "maxw": 330}),
    (28.48, 30.20, ["Lightweight", "น้ำหนักเบา ใส่สบาย"], TOP, "Up"),
    (30.20, 34.66, ["USB-C Plug & Play", "เสียบปุ๊บ ฟังเพลงได้เลย"], TOP, "Speed Shock-I", {"kw": ("USB-C", [1.0, 0.45, 0.72], 1.15)}),
    (34.66, 38.46, ["No Charge, No Pairing", "ไม่ต้องชาร์จ ไม่ต้องจับคู่ Bluetooth"], TOP, "Radiant Echo"),
    (38.46, 42.04, ["Fashion Lover?", "ตัวนี้โดนใจแน่นอน!"], TOP, "Hardened Fluid"),
    (42.04, 47.14, ["Your Music, Your Style", "ทั้งฟังเพลง ทั้งแมตช์กับชุด"], TOP, "From Dream", {"in_dur": 0.8}),
    (47.14, END, ["SONY MDR-3R", "MAKE RETRO YOUR OWN", "พิกัดในตะกร้าด้านล่างเลย"], TOP, "Project 2x"),
]
SFX = [
    (0.20, "Sparkle,Metal,Shooting Star,Telop,Magic effect(1225026)", 1.5, 0.30),   # hook: jewellery sparkle (Bling Aura)
    (5.40, "Shine with Kiran", 1.5, 0.30),                                          # product title
    (7.84, "Continuous Typing Sound on an Ordinary Keyboard", 1.0, 0.50),           # Typewriter + Fuzz Lines
    (11.68, "Popo (click, scroll) A18(898865)", 1.0, 0.35),                         # Quirky Spelling
    (14.84, "【Pop motion 23-4】(75889)", 1.0, 0.35),                                # Slinky Bounce
    (18.10, "Swipe sound, slide sound series(161542)", 0.7, 0.30),                  # Rapid Unfurl
    (21.20, "High swishes", 1.1, 0.30),                                             # panels slide in
    (25.00, "WhooshCartoon CTE02_88.2", 0.5, 0.30),                                 # Jello Star
    (28.48, "Cute system Pyui", 0.4, 0.40),                                         # Up
    (31.88, "Crisp Rising Double Click", 1.0, 0.40),                                # USB-C plug
    (34.66, "Notification sound & window pop-up sound(166899)", 1.2, 0.30),         # no pairing
    (38.40, "Light image sound Piken _ 01 _ mono", 1.5, 0.30),                      # Flash Zoom + party light
    (42.04, "Sound logo that makes the stars shine 04(940859)", 2.0, 0.22),         # From Dream
    (47.14, KACHING, 1.5, 0.25),                                                    # CTA
]
BGM, BGM_VOL = "Bright, fun, cute, stylish, pop(1490992)", 0.15
EFFECTS = [("Bling Aura", 0.0, 3.10), ("Retro DV 2", 7.84, 14.84, "top"), ("Bright Idea", 34.66, 36.66), ("Concert Pulse", 38.46, 42.04), ("Party Pop", 47.14, 49.5)]
FILTERS = [("Party Tonight", 38.46, 42.04, 0.6)]
GLOW = 0.2
ADJUST = {"temperature": 0.10, "contrast": 0.05, "brightness": 0.03}
# Y2K "filter" on the retro/Y2K lines: warm, faded blacks, softer contrast (on top of the global grade)
LOOKS = [(7.84, 14.84, {"temperature": 0.30, "black": 0.25, "contrast": -0.15, "white": -0.10})]

# QA 12-08: luma < 90 -> clip brightness (user: faces must not be dark)
BRIGHT = {"C0995.MP4": 0.2}
MIX_SCALE = 0.37   # SFX/BGM scaled with the VO drop so the balance stays

# r3 12-08 (user: "เพิ่มเอฟเฟค ฟิลเตอร์ หรือหัดลงใช้ Remove bg" - study GO5 / 8 JBL / 9 dec): Remove BG cut-outs of the talent on top of
# a big word / effect that sits BEHIND her. (t0, t1) inside one main shot; keep clear of transitions.
CUTOUTS = [(11.68, 14.64),    # big pink "Y2K" behind her cap (Retro DV 2 stays on top = whole frame)
           (38.63, 42.04),    # Concert Pulse lights behind her only (after the Flash Zoom)
           (47.14, END)]      # CTA: Party Pop confetti behind her

# ---- tricks round 12-08 (tricks_library.md) ----
PROGRESS = (1.0, 0.45, 0.72)
DUCK_UP = 1.8
