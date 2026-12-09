# "15 dec" -> "15 dec_TikTok": 3 JBL speakers by lifestyle (Wind 3S rider / Go 4 cafe / Clip 5 outdoor), VO -1.0 s.
# segment index = track-0 order of the raw project: 0-5 Go 4 woman (garden/pink wall), 6-11 Clip 5 (bag, polka dots),
# 12-19 Wind 3S (man, motorbike).
SRC, NAME = "15 dec", "15 dec_TikTok"
VO_SHIFT = -1.0
END_F = 45.40
STABLE = False
SHOTS = [
    (0.00, 19, 0.00, ("punch", 1.0, 1.2, 0.0, 0.43)),   # hook: rider (Wind 3S)
    (1.20, 8, 8.00, ("slow", 1.0, 1.12)),                # Clip 5 on the bag, walking
    (2.40, 2, 3.00, ("slow", 1.12, 1.0)),                # Go 4 smile
    (3.73, 13, 2.00, ("slow", 1.0, 1.15)),               # man hands Wind 3S to camera
    (5.30, 12, 4.00, None),                              # Wind 3S close
    (6.61, 17, 0.00, ("slow", 1.0, 1.12)),               # mounting on the handlebar
    (8.20, 15, 0.00, ("slow", 1.0, 1.15)),               # mounted on the bike
    (10.32, 16, 0.00, ("punch", 1.0, 1.2, 0.5, 0.3)),
    (12.86, 18, 0.00, ("slow", 1.15, 1.0)),
    (14.40, 14, 1.00, None),                             # rider, helmet
    (15.85, 15, 2.20, ("slow", 1.12, 1.0)),              # mounted on the bike (2nd part)
    (17.40, 19, 1.20, ("slow", 1.0, 1.12)),
    (18.91, 1, 2.00, ("slow", 1.0, 1.12)),               # cafe: Go 4 + phone
    (21.27, 2, 0.50, ("punch", 1.0, 1.15, 0.9, 0.3)),    # Go 4 at her face (name)
    (23.51, 3, 3.00, ("slow", 1.0, 1.15)),               # Go 4 macro
    (25.20, 4, 3.00, None),                              # out of the bag
    (26.93, 4, 7.50, ("slow", 1.0, 1.12)),
    (28.60, 5, 0.00, ("slow", 1.12, 1.0)),
    (30.20, 8, 0.00, ("slow", 1.0, 1.12)),               # Clip 5 on the bag walking
    (32.00, 9, 0.00, ("punch", 1.0, 1.15, 1.2, 0.3)),    # she raises Clip 5 (name)
    (34.56, 6, 1.50, ("slow", 1.0, 1.15)),               # hooking it on the bag
    (36.20, 11, 6.00, None),                             # hanging on jeans
    (37.09, 10, 3.50, ("slow", 1.0, 1.15)),              # Clip 5 macro
    (39.00, 9, 12.00, ("slow", 1.0, 1.1)),
    (41.12, 5, 5.80, None),                              # wrap montage
    (42.40, 13, 8.00, ("slow", 1.12, 1.0)),
    (43.70, 9, 17.00, ("slow", 1.0, 1.15)),
]
TRANS = {3.73: ("Flash Transition", 0.27), 18.91: ("Pull in", 0.4), 30.20: ("Woosh", 0.27), 41.12: ("Faded Swipe", 0.4)}
MEGA = r"D:\Genplus\PNG NEW\JBL\12.12\MHJF-20261130T054018Z-1-001\JBL TH-20261202T162902Z-1-001\JBL TH\JBL-SPEAKERS-MEGA-DEAL-2026.png"
PNGS = [(3.73, 6.61, MEGA, -0.35, 0.62, "Criss-cross Paint")]
EFFECTS = [(3.90, 6.61, "Bling Aura"), (13.30, 14.40, "Zap & Boom"), (43.70, 45.40, "Starforce Field")]
# (start, end, kind, text, y, in-anim, out-anim)   kinds: name / name_o / th / spec (orange) / lbl (small Thai above a spec)
TEXTS = [
    (1.20, 3.73, "th", "พาไปด้วยทุกที่", -0.50, "Rising Blur-In", "Fade Out"),
    (5.55, 6.61, "name", "WIND 3S", 0.62, "Slide Up", "Fade Out"),
    (8.30, 10.32, "th", "ติดแฮนด์จักรยาน\nหรือมอเตอร์ไซค์", 0.58, "Typewriter", "Fade Out"),
    (10.60, 12.86, "lbl", "โหมดเสียง", 0.72, "Slide Up", "Fade Out"),
    (10.60, 12.86, "name", "SPORT & BASS", 0.60, "Quirky Spelling", "Fade Out"),
    (13.30, 15.85, "lbl", "กันน้ำกันฝุ่น", -0.40, "Slide Up", "Fade Out"),
    (13.30, 15.85, "spec", "IP67", -0.53, "Abrupt Glow In", "Fade Out"),
    (17.00, 18.91, "lbl", "แบตใช้งานได้", -0.40, "Slide Up", "Fade Out"),
    (17.00, 18.91, "spec", "5 HOURS", -0.53, "Abrupt Glow In", "Fade Out"),
    (19.40, 21.27, "th", "สายคาเฟ่ชิลๆ", -0.50, "Inhale", "Fade Out"),
    (22.30, 23.51, "name", "GO 4", -0.45, "Slide Up", "Fade Out"),
    (23.60, 25.20, "th", "ไซส์เล็ก พกง่าย", 0.58, "Typewriter", "Fade Out"),
    (25.40, 26.93, "lbl", "กำลังขับ", 0.68, "Slide Up", "Fade Out"),
    (25.40, 26.93, "spec", "4.2 W", 0.55, "Abrupt Glow In", "Fade Out"),
    (27.80, 30.20, "lbl", "แบตใช้งานได้สูงสุด", -0.40, "Slide Up", "Fade Out"),
    (27.80, 30.20, "spec", "7 HOURS", -0.53, "Abrupt Glow In", "Fade Out"),
    (30.40, 32.00, "th", "สายลุยเอาท์ดอร์", 0.55, "Rising Blur-In", "Fade Out"),
    (33.20, 34.56, "name", "CLIP 5", -0.45, "Slide Up", "Fade Out"),
    (34.70, 37.09, "th", "มีหูเกี่ยว\nไม่ต้องถือให้เมื่อย", -0.52, "Typewriter", "Fade Out"),
    (37.20, 39.00, "th", "เบสกระหึ่ม เสียงลึก", -0.52, "Inhale", "Fade Out"),
    (39.30, 41.12, "lbl", "แบตอึดสูงสุด", -0.40, "Slide Up", "Fade Out"),
    (39.30, 41.12, "spec", "12 HOURS", -0.53, "Abrupt Glow In", "Fade Out"),
    (41.70, 43.70, "th", "ไม่ว่าจะเป็นสายไหน", -0.50, "Rising Blur-In", "Fade Out"),
    (43.80, 45.40, "th", "ก็ต้องมี JBL", -0.50, "Slide Up", None),
]
# (start, file under SFX pack | absolute | "cc:<CapCut name>", max dur, volume) - one per caption/transition, >= ~2 s apart
SFX = [
    (0.00, "Riser/3.wav", 1.2, 0.22),
    (1.20, "cc:Twirl/Turn/Rotate", 1.4, 0.30),
    (3.60, "Transition Whoosh/Whoosh.wav", 0.8, 0.28),
    (4.00, "cc:Kiran / Shakin", 1.6, 0.28),
    (5.55, "Interface Sounds/Tactile Click.wav", 0.5, 0.35),
    (8.30, "Ui/dragon-studio-keyboard-typing-sound-effect-335503.mp3", 0.8, 0.22),
    (10.60, "Glitch/Glitch2.wav", 0.7, 0.25),
    (13.30, "Ui/underpixel1475-bass-impact-327529.mp3", 1.4, 0.35),
    (17.00, "Data_counting_graphs/glitchy counter.mp3", 0.9, 0.28),
    (18.85, "Transition Whoosh/CameraWhoosh.wav", 0.9, 0.28),
    (22.30, "cc:Camera shutter", 0.8, 0.30),
    (23.60, "Pops/pop2.wav", 0.5, 0.30),
    (25.40, "digital beeps_clicks_transitions/icon_05.wav", 0.6, 0.30),
    (27.80, "Interface Sounds/Notification4.wav", 0.8, 0.28),
    (30.10, "Transition Whoosh/Click to Whoosh.wav", 0.9, 0.28),
    (33.20, "Cool SFX/anime shine.mp3", 1.2, 0.25),
    (34.70, "Ui/dragon-studio-keyboard-typing-sound-effect-335503.mp3", 0.7, 0.22),
    (37.20, "Small Whoosh/Short Whoosh3.wav", 0.7, 0.25),
    (39.30, "Interface Sounds/Progress Data.wav", 0.9, 0.25),
    (41.05, "Small Whoosh/Short Whoosh2.wav", 0.7, 0.28),
    (43.70, "Risers+Hits/Bell Impact.wav", 1.5, 0.30),
]
BGM = ("Cool and upbeat R&B/funky", "05haier_TikTok", 0.12, 0.0)
