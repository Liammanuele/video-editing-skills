"""Time expressions shared by render.py and audio.py.
A time is a number (seconds) or a string:
  "L3:0.5"   -> 50 % into spoken line index 3 (0-based, from the tightened lines json; fraction may be <0 or >1)
  "cut4"     -> start time of shot 4 (cuts[4]);  "end" -> clip end (last line end + tail)
  "k:B1"     -> project keytimes["B1"] (seconds in the tightened VO; find them with tools/words.py)
  any of them + offset: "cut2+0.1", "k:collab-0.1"
"""
import json, os, re

class Timing:
    def __init__(self, pj_path):
        self.root = os.path.dirname(os.path.abspath(pj_path))
        self.P = json.load(open(pj_path))
        lj = json.load(open(os.path.join(self.root, self.P.get("lines", "lines_tight.json"))))
        lj = lj["lines"] if isinstance(lj, dict) else lj
        self.L = [(l["start"], l["end"]) for l in lj]
        self.end = self.L[-1][1] + self.P.get("tail", 0.9)
        self.K = self.P.get("keytimes", {})
        self.cuts = []
        self.cuts = [self.t(c) for c in self.P["cuts"]]

    def t(self, e):
        if isinstance(e, (int, float)): return float(e)
        e = str(e).strip()
        lm = re.match(r"^L(\d+):(-?\d*\.?\d+)([+-]\d*\.?\d+)?$", e)
        if lm:
            s, en = self.L[int(lm.group(1))]; return s + (en - s) * float(lm.group(2)) + float(lm.group(3) or 0)
        m = re.match(r"^(.*?)([+-]\d*\.?\d+)?$", e)
        base, off = m.group(1), float(m.group(2) or 0)
        if base == "" and m.group(2): return off
        if base == "end": v = self.end
        elif base.startswith("cut"): v = self.cuts[int(base[3:])]
        elif base.startswith("k:"): v = float(self.K[base[2:]])
        elif base.startswith("L"):
            i, f = base[1:].split(":"); s, en = self.L[int(i)]; v = s + (en - s) * float(f)
        else: v = float(base)
        return v + off
