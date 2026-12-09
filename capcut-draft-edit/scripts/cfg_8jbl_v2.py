# "8 JBL_TikTok" round 2 (user 12-03, same notes as 15 dec): VO is already butted/overlapping as the user placed it,
# so only the 1.0 s tail is cut; more read time + slower in/out, more room between stacked lines, scene ambience.
import os, runpy
_B = runpy.run_path(os.path.join(os.path.dirname(os.path.abspath(__file__)), "cfg_8jbl.py"))
SRC, NAME, VO_SHIFT, STABLE, BGM, SHOTS, TRANS, PNGS = (_B[k] for k in ("SRC", "NAME", "VO_SHIFT", "STABLE", "BGM", "SHOTS", "TRANS", "PNGS"))
ANIM_IN, ANIM_OUT, LINE_SPACING = 0.6, 0.45, -0.18   # 12-03: user's own 2-line Thai = -0.18 (15 dec) / -0.23 (9 dec); 0.12 was ugly-wide
END_F = 22.20                                    # last word ends 21.60
EFFECTS = [(a, min(b, END_F), n) for a, b, n in _B["EFFECTS"]]
TEXTS = [
    (0.10, 1.80, "th", "ถ้าซานต้ามาพร้อมของขวัญ", -0.62, "Rising Blur-In", "Fade Out"),
    (5.40, 7.80, "name_o", "BUNDLE SET", 0.72, "Slide Up", "Fade Out"),
    (6.60, 7.80, "th", "ของแถมพิเศษ", 0.53, "Abrupt Glow In", "Fade Out"),
    (9.30, 11.30, "name", "SING & GO", -0.37, "Quirky Spelling", "Fade Out"),
    (10.00, 11.30, "name", "SING & PARTY", -0.56, "Quirky Spelling", "Fade Out"),
    (11.55, 13.30, "th", "ของแถมพิเศษ\nสายสะพาย", -0.50, "Typewriter", "Fade Out"),
    (13.45, 14.95, "th", "ได้ทั้งลำโพง\nได้ทั้งไมค์", 0.58, "Inhale", "Fade Out"),
    (15.15, 17.00, "th", "ร้องเพลงสนุก\nปาร์ตี้มันส์ได้ทุกที่", -0.55, "Typewriter", "Fade Out"),
    (20.25, 22.20, "th", "ครบและคุ้มค่าสุดๆ", -0.55, "Abrupt Glow In", None),
]
MOVE = {5.60: 5.40, 6.90: 6.60, 10.60: 10.00, 11.60: 11.55}     # caption sounds follow their caption
SFX = [(MOVE.get(sx[0], sx[0]),) + tuple(sx[1:]) for sx in _B["SFX"]]
LIB = "D:/Tools/sound/sound effect 2026-20260630T064845Z-3-001/sound effect 2026/"
PK = "D:/Tools/ใช้บ่อย/ใช้บ่อย/SFX pack vol.1/SFX pack vol.1/"
SFX += [   # quiet scene ambience (~ -37..-40 LUFS under the VO)
    (0.00, PK + "dings_bells_gongs/bells_01.wav", 1.9, 0.40, 0.0, (0.0, 0.5)),            # Santa: jingle bells
    (1.85, PK + "Cool SFX/cardboard box1.wav", 1.6, 0.25, 0.0, (0.0, 0.3)),               # box opens
    (14.83, LIB + "Background Crowd Cheering (128 kbps).mp3", 2.24, 0.02, 10.0, (0.4, 0.5)),  # singing on stage
    (17.07, LIB + "Party Sound Fx/AMB_CollegePartyCheersLivelyYells_SDLX.wav", 3.12, 0.06, 2.0, (0.4, 0.6)),  # pink room party
]
END_TPL = r"E:\VideoStudio\JBL_MegaDeal_Dec\backup\8JBL_TikTok_r1_draft_content.json"   # Mahajak END as in round 1

END_PNG = r"D:\Genplus\PNG NEW\JBL\12.12\MHJF-20261130T054018Z-1-001\JBL TH-20261202T162902Z-1-001\JBL TH\JBL-SPEAKERS-MEGA-DEAL-2026.png"   # 12-03 user: end like 9 dec (Echo of Childhood + MEGA DEAL)

