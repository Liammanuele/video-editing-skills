# "8 JBL" -> "8 JBL_TikTok": Christmas Bundle Set (Sing & Go / Sing & Party + free strap), VO kept where the user put it.
# segment index = track-0 order of the raw project: 0 Santa box, 1-2 pink speaker + mic case on the star rug,
# 3 host holds both, 4-5 strap, 6 mic in hand, 7 singing on stage, 8 holds both up (tree), 9-10 pink room dancing w/ mic.
SRC, NAME = "8 JBL", "8 JBL_TikTok"
VO_SHIFT = 0.0
END_F = 22.60
STABLE = False
SHOTS = [
    (0.00, 0, 0.47, ("punch", 1.0, 1.2, 0.0, 0.43)),     # hook: Santa + JBL box
    (1.80, 0, 2.40, ("slow", 1.0, 1.12)),                # box open, smile (MEGA DEAL)
    (3.62, 1, 2.20, ("slow", 1.0, 1.15)),                # pink speaker + mic case appear
    (5.05, 3, 0.20, ("slow", 1.0, 1.12)),                # host holds both (BUNDLE SET)
    (6.84, 1, 5.50, ("slow", 1.12, 1.0)),
    (7.93, 3, 2.50, ("punch", 1.0, 1.2, 0.3, 0.3)),
    (9.25, 8, 2.00, ("slow", 1.0, 1.12)),                # SING & GO / SING & PARTY
    (11.41, 4, 1.00, ("slow", 1.0, 1.15)),               # strap
    (12.40, 4, 6.60, None),                              # strap + pink speaker
    (13.40, 6, 0.30, ("slow", 1.0, 1.15)),               # mic in hand
    (14.83, 7, 1.50, ("slow", 1.0, 1.12)),               # singing on stage
    (17.07, 9, 0.00, ("slow", 1.0, 1.12)),               # pink room
    (18.76, 9, 8.50, ("punch", 1.0, 1.15, 0.4, 0.3)),
    (20.19, 8, 6.00, ("slow", 1.0, 1.12)),               # holds both up - end
]
TRANS = {3.62: ("Flash Transition", 0.27), 9.25: ("Faded Swipe", 0.4), 14.83: ("Pull in", 0.4)}
MEGA = r"D:\Genplus\PNG NEW\JBL\12.12\MHJF-20261130T054018Z-1-001\JBL TH-20261202T162902Z-1-001\JBL TH\JBL-SPEAKERS-MEGA-DEAL-2026.png"
PNGS = [(1.90, 5.05, MEGA, -0.35, 0.62, "Criss-cross Paint")]
EFFECTS = [(2.10, 5.05, "Golden Ribbon"), (14.83, 17.07, "Musical Notes"), (20.19, 22.60, "Party Pop")]
TEXTS = [
    (0.10, 1.80, "th", "ถ้าซานต้ามาพร้อมของขวัญ", -0.62, "Rising Blur-In", "Fade Out"),
    (5.60, 7.93, "name_o", "BUNDLE SET", 0.70, "Slide Up", "Fade Out"),
    (6.90, 7.93, "th", "ของแถมพิเศษ", 0.55, "Abrupt Glow In", "Fade Out"),
    (9.30, 11.41, "name", "SING & GO", -0.40, "Quirky Spelling", "Fade Out"),
    (10.60, 11.41, "name", "SING & PARTY", -0.55, "Quirky Spelling", "Fade Out"),
    (11.60, 13.40, "th", "ของแถมพิเศษ\nสายสะพาย", -0.50, "Typewriter", "Fade Out"),
    (13.45, 14.83, "th", "ได้ทั้งลำโพง\nได้ทั้งไมค์", 0.58, "Inhale", "Fade Out"),
    (14.95, 17.07, "th", "ร้องเพลงสนุก\nปาร์ตี้มันส์ได้ทุกที่", -0.55, "Typewriter", "Fade Out"),
    (20.25, 22.60, "th", "ครบและคุ้มค่าสุดๆ", -0.55, "Abrupt Glow In", None),
]
SFX = [
    (0.00, "cc:CINEMATIC SF FX_04", 1.5, 0.30),
    (1.90, "cc:Kiran Kiralin Makeover", 1.6, 0.30),
    (3.55, "Transition Whoosh/Whoosh.wav", 0.8, 0.28),
    (5.60, "cc:Sound effect when telop", 1.0, 0.45),
    (6.90, "Pops/pop3.wav", 0.5, 0.30),
    (9.20, "Small Whoosh/Short Whoosh.wav", 0.6, 0.25),
    (10.60, "Interface Sounds/Tactile Click.wav", 0.5, 0.35),
    (11.60, "Ui/dragon-studio-keyboard-typing-sound-effect-335503.mp3", 0.8, 0.22),
    (13.45, "cc:Pyrroline", 1.0, 0.28),
    (14.80, "Transition Whoosh/CameraWhoosh.wav", 0.9, 0.28),
    (17.07, "cc:Game Click Start", 0.8, 0.40),
    (20.19, "cc:Ka-ching", 1.5, 0.20),
]
BGM = ("A bright and cheerful song, perfect for Christmas", "18 dec", 0.12, 0.0)
