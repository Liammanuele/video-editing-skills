"""Mix funky BGM + SFX under the rendered presenter clip, -14 LUFS, plus 720p preview.
python mix_audio.py   (run from this folder)"""
import json, re, subprocess, os
HERE = os.path.dirname(os.path.abspath(__file__))
P = os.path.join(HERE, "fb058")
SFX = os.path.join(HERE, "sfx")
MUSIC = r"E:\VideoStudio\01_Affiliate\goojodoq_fb058\music\cand\quirky_funky.mp3"
SRC = os.path.join(P, "renders", "fb058.mp4")
OUT = os.path.join(HERE, "fb058_toon_explainer.mp4")
PREV = os.path.join(HERE, "fb058_toon_explainer_preview_720.mp4")

tj = open(os.path.join(P, "timing.js"), encoding="utf8").read()
T = json.loads(re.search(r"TTS_TIMING = (\{.*?\});", tj).group(1))
html = open(os.path.join(P, "index.html"), encoding="utf8").read()
SC = {m[0]: float(m[1]) for m in re.findall(r'data-shot="([^"]+)" data-start="([^"]+)"', html)}
cap = open(os.path.join(P, "captions.js"), encoding="utf8").read()
lines = re.findall(r'\{ t: "([^"]+)".*?key: "(\w+)"', cap)
KEYS = {k: i for i, (_, k) in enumerate(lines)}
TXT = {k: t.replace("[", "").replace("]", "") for t, k in lines}

def B(k, w=None):
    i = KEYS[k]; c = T["chunks"][i]
    if not w: return c["start"]
    idx = TXT[k].find(w)
    return T["chars"][i][idx] if idx >= 0 else c["start"]

ev = [  # (time, sfx, gain dB)
    (0.0, "buzz", -6), (B("a1", "ทุกที"), "wrong", 2), (B("a2", "ข้อมือ"), "swip", -2),
    (SC["reveal"] + 0.1, "whoosh", 0), (B("b1", "GOOJODOQ"), "shine", 2),
    (SC["call"] + 0.1, "popup", -6), (B("c1", "ข้อมือ"), "click", -2), (B("c1", "บลูทูธ"), "pop2", -4),
    (B("c2"), "bubble", -2), (B("c2", "เห็นทันที"), "bubble", -2),
    (SC["screen"] + 0.1, "whoosh", -4), (B("d1", "จอติด"), "pop1", -4),
    (B("e1", "ก้าว") - 0.1, "pop2", -4), (B("e1", "แคลอรี่"), "pop3", -4), (B("e1", "ระยะทาง"), "pop1", -4),
    (B("e2", "กว่า") - 0.2, "boing", -4),
    (SC["sleep"] + 0.1, "sneak", -6), (SC["faces"] + 0.1, "swip", -4),
    (B("g2", "ดำ"), "pop1", -4), (B("g2", "เงิน"), "pop2", -4), (B("g2", "ทอง"), "pop3", -4), (B("g2", "โรสโกลด์"), "popup", -6),
    (B("h1", "700mAh") - 0.1, "clink", -2), (B("h2", "เปิดจอบ่อย"), "scratch", 0),
    (B("h3", "แปะ"), "suck", 2), (B("h3", "แม่เหล็ก"), "clink", -4),
    # toon infographic extras: reveal callouts, 2.01" diagonal, sport grid, sleep chart, battery fill
    (SC["reveal"] + 0.55, "pop1", -8), (SC["reveal"] + 0.95, "pop2", -8), (SC["reveal"] + 1.35, "pop3", -8), (SC["reveal"] + 1.75, "pop1", -8),
    (SC["screen"] + 0.5, "swip", -6), (B("e2") + 0.05, "pop2", -8), (B("e2") + 0.45, "pop3", -8),
    (SC["sleep"] + 0.3, "paper", -10), (B("h1", "700mAh") - 0.15, "shine", -10),
    (SC["end"] + 0.1, "whoosh", -4), (B("i1", "กดตะกร้า") + 0.35, "cart", 0), (B("i1", "กดตะกร้า") + 0.5, "popper", -6),
]
dur = T["duration"]
# synth phone vibration buzz (0–1.3 s)
buzz = os.path.join(SFX, "buzz.wav")
subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", "sine=f=150:d=1.3:sample_rate=44100", "-f", "lavfi", "-i", "sine=f=300:d=1.3:sample_rate=44100",
                "-filter_complex", "[0][1]amix=inputs=2,volume='if(lt(mod(t,0.5),0.35),1,0)':eval=frame,tremolo=f=28:d=0.6,afade=out:st=1.1:d=0.2,volume=0.8[a]",
                "-map", "[a]", buzz], check=True)
inputs = ["-i", SRC, "-stream_loop", "-1", "-i", MUSIC]
fl = ["[1:a]atrim=0:%.2f,asetpts=N/SR/TB,volume=-19dB,afade=in:d=0.3,afade=out:st=%.2f:d=1.2[bgm]" % (dur, dur - 1.2)]
mix = ["[0:a]", "[bgm]"]
for n, (t, name, g) in enumerate(ev):
    inputs += ["-i", os.path.join(SFX, name + ".wav")]
    fl.append("[%d:a]aresample=44100,volume=%ddB,adelay=%d:all=1[s%d]" % (n + 2, g - 8, max(0, int(t * 1000)), n))
    mix.append("[s%d]" % n)
fl.append("%samix=inputs=%d:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,volume=2.3dB,alimiter=limit=0.84:level=false[out]" % ("".join(mix), len(mix)))
subprocess.run(["ffmpeg", "-y", "-v", "error", *inputs, "-filter_complex", ";".join(fl), "-map", "0:v", "-map", "[out]",
                "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", OUT], check=True)
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", OUT, "-vf", "scale=720:1280", "-c:v", "libx264", "-crf", "26", "-preset", "fast",
                "-c:a", "aac", "-b:a", "128k", PREV], check=True)
for t, name, g in ev: print("%.2f %s" % (t, name))
print("ok", OUT)
