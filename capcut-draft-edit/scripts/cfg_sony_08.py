# SONY NOV 08 -> Sony Alpha 7C II "street portrait" story (no storyboard: user 12-08 "ตัดตาม Styles Sony ...").
# 0-27.13 = the user's own opening (selfie intro + asking a stranger "เกด" to shoot, live sound) kept as is (KEEP);
# then the user's VO "เสียงบรรยาย2" 27.13-69.07 with new shots (whisper scratchpad s78/a08.wav.txt).
TOP = 0.575
LOW = -0.58             # captions over the opening selfie/table shots: under the faces
SRC, NAME, END = "SONY NOV 08", "SONY NOV 08_TikTok", 69.9
VO_VOL = 0.85           # file peak 0.0 dB -> -1.4 dB
KACHING = "Ka-ching (shopping / cash register sound)(1243277)"
PH = {"scale": 1.186}
KEEP = (27.1333, {"VID_20261202_132615_534.mp4": 1.8, "VID_20261202_132644_535.mp4": 1.0})   # selfie talk -24 LUFS -> lifted
SHOTS = [
    (27.1333, "VID_20261202_132720_536.mp4", 2.0, ("slow", 1.0, 1.1)),            # Full Frame: she holds the camera
    (29.10, "DSC01046.JPG", 0, ("slow", 1.0, 1.06), PH),                           # 33MP portraits
    (31.06, "DSC01053.JPG", 0, ("slow", 1.0, 1.06), PH),
    (32.66, "DSC01048.JPG", 0, ("slow", 1.06, 1.0), PH),
    (34.27, "VID_20261202_142746_555.mp4", 0.5, ("slow", 1.0, 1.15)),             # AI Focus: eye box on screen
    (37.00, "VID_20261202_142746_555.mp4", 19.5, None),                            # she waves, AF follows
    (39.57, "VID_20261202_142305_550.mp4", 1.0, ("punch", 1.0, 1.2, 0.6, 0.3)),   # Creative Look menu
    (42.80, "VID_20261202_142419_551.mp4", 44.0, ("slow", 1.0, 1.1)),             # 10 looks: result on screen
    (45.63, "C0017.MP4", 2.6, None, {"ramp": True}),  # mood & tone: hair flip, wave
    (49.07, "VID_20261202_142134_549.mp4", 8.5, ("slow", 1.0, 1.1)),              # stabiliser: handheld shoot
    (51.60, "C0015.MP4", 4.5, None),                                               # smooth handheld walk-in
    (54.10, "VID_20261202_142134_549.mp4", 22.0, None),                            # shows her the photos
    (57.67, "DSC01080.JPG", 0, ("slow", 1.0, 1.08), PH),                           # "ชอบมาก" - sharp, deep
    (59.50, "VID_20261202_140146_539.mp4", 0.5, None),                             # hero with the camera ("α7C II" behind her)
    (62.00, "C0024.MP4", 10.0, None),                                              # montage (panels on top)
    (65.03, "VID_20261202_140146_539.mp4", 3.5, ("slow", 1.0, 1.08)),             # CTA
]
PANELS = [(62.00, 65.03, [("C0024.MP4", 10.0, None), ("C0017.MP4", 7.0, None), ("C0015.MP4", 6.0, None)], 0.3, ("Slide Left", 0.3))]
TRANS = {29.10: ("Flash White", 0.15), 31.06: ("Flash White", 0.15), 32.66: ("Flash White", 0.15), 
         39.57: ("Woosh", 0.3), 45.63: ("Circle Spread", 0.4), 49.07: ("Faded Swipe", 0.3), 54.10: ("Golden Cut", 0.4),
         57.67: ("Flash White", 0.15), 59.50: ("Cinematic Flare", 0.5)}
TEXTS = [
    (0.20, 4.36, ["SONY α7C II", "พกกล้องมาถ่ายรูปเล่นกัน"], LOW, "Sweet Nova"),
    (4.36, 10.20, ["Who's Next?", "หาน้องสาวสวยๆ มาถ่ายรูปด้วยกัน"], LOW, "Bounce In"),
    (12.00, 16.10, ["Hi!", "ว่างไหมคะ?"], LOW, "Inhale"),
    (18.88, 23.88, ["Photo Time!", "ชวนถ่ายรูปกับกล้อง Sony ตัวนี้"], LOW, "Slinky Bounce"),
    (25.88, 27.10, ["Let's Go!"], LOW, "Up"),
    (27.13, 31.06, ["Full-Frame 33MP", "เก็บรายละเอียดได้คมชัด"], TOP, "Royal Text", {"kw": ("33MP", [1.0, 0.78, 0.62], 1.15)}),
    (31.06, 34.27, ["Portrait", "ภาพดูมีมิติ สวยเด่น"], TOP, "Light-drawn Heart"),
    (34.27, 39.57, ["AI Focus", "จับดวงตา ติดตามได้แม่นยำ"], TOP, "Radiant Echo"),
    (39.57, 42.80, ["Creative Look", "โทนภาพแบบจบหลังกล้อง"], TOP, "Paper Plane"),
    (42.80, 45.63, ["10 Looks", "เลือกได้ถึง 10 แบบ"], TOP, "Buffer Text"),
    (45.63, 49.07, ["Mood & Tone", "เข้ากับสถานที่และสไตล์งาน"], TOP, "From Dream"),
    (49.07, 54.10, ["5-Axis Stabilization", "ถือกล้องถ่ายได้มั่นใจขึ้น"], 0.70, "Speed Shock-I", {"kw": ("5-Axis", [1.0, 0.78, 0.62], 1.15)}),
    (54.10, 57.67, ["She Loves It!", "ให้พี่เขาดูรูป ชอบมาก"], 0.70, "Rapid Unfurl", {"kw": ("Loves", [1.0, 0.55, 0.65], 1.2)}),
    (59.50, 62.00, ["α7C II"], 0.40, "Abrupt Glow In", {"scale": 3.2, "big": True, "behind": True, "color": [1.0, 0.78, 0.62], "out": None}),
    (62.00, 65.03, ["Everyday Moments", "เปลี่ยนโมเมนต์ธรรมดาให้สวยจึ้ง"], TOP, "Slide Up"),
    (65.03, END, ["SONY α7C II", "กดดูพิกัดในตะกร้าได้เลย"], TOP, "Zoom Out"),
]
SFX = [
    (0.10, "Sparkling opening sound_3(1462420)", 1.3, 0.22),                       # intro
    (4.40, "[Poko] The sound of cute creatures appearing", 1.0, 0.26),              # who's next
    (12.00, "Notification sound & window pop-up sound(166899)", 0.6, 0.26),         # hi!
    (18.90, "Pop sound, jump, etc. (effect) 03(1453071)", 1.0, 0.26),               # photo time
    (25.90, "Rapid swish", 0.6, 0.24),                                              # let's go
    (29.05, "Camera shutter sound(1077027)", 0.5, 0.40),                            # 33MP photos
    (31.06, "Lovely", 1.3, 0.22),                                                   # portrait
    (34.27, "Crisp Rising Double Click", 0.6, 0.30),                                # AI focus
    (37.00, "Tap sound (smartphone)", 0.2, 0.45),                                   # AF follows the wave
    (39.57, "Twirl/Turn/Rotate(857109)", 0.8, 0.26),                                # creative look
    (42.80, "Popo (click, scroll) A18(898865)", 0.5, 0.30),                         # 10 looks
    (45.63, "Shine with Kiran", 1.2, 0.24),                                         # mood & tone
    (49.07, "Light Whoosh Double_01", 0.8, 0.26),                                   # stabiliser
    (54.10, "Correct Answer", 1.0, 0.24),                                           # she loves it
    (57.67, "click (camera shutter sound single)(930981)", 0.4, 0.42),              # photo
    (59.70, "Light image sound Piken _ 01 _ mono", 1.2, 0.28),                      # big α7C II behind her
    (62.00, "Pop / balloons / fireworks", 1.5, 0.22),                               # montage
    (65.20, KACHING, 1.5, 0.25),                                                    # CTA
]
BGM, BGM_VOL = "Bossa Nova / Fun Holiday Shopping(1226332)", 0.16   # file -12.9 LUFS -> ~-32 LUFS under the talk
EFFECTS = [("Bling Aura", 0.0, 2.2), ("Golden Ribbon", 57.67, 59.50), ("Gold Coins", 65.03, 67.80)]
FILTERS = []
GLOW = 0.25
# bright day cafe: soft warm, gentle contrast
ADJUST = {"temperature": 0.10, "contrast": 0.06, "shadow": 0.08, "brightness": 0.0}
LOOKS = []
BRIGHT = {}
MIX_SCALE = 0.68   # VO about -18 LUFS after VO_VOL

CUTOUTS = [(59.50, 62.00),   # "α7C II" behind her
           (65.03, END)]     # CTA: Gold Coins behind her

# ---- tricks round 12-08 (tricks_library.md) ----
PROGRESS = (1.0, 0.78, 0.62)
COUNTERS = [(42.86, 45.63, 1, 10, "{:.0f}", -0.45, {"scale": 3.0, "big": True, "color": [1.0, 0.78, 0.62]})]
REVEALS = [(34.27, 0.5)]   # AI Focus screen opens from the centre (was Pull in)
DUCK_UP = 1.8
