# Copy the product-title compound layout (texts, sizes, scale, position of text + logo) from the user's finished
# project into others, keeping each target's timing.  python title_from.py 07haier_TikTok 08haier_TikTok 09haier_TikTok
# Inner pieces are matched by role: logo png / text containing "รุ่น" (line 2) / other text (line 1).
import json, os, sys, shutil, time, copy
ROOT = os.path.expandvars(r"%LOCALAPPDATA%\CapCut\User Data\Projects\com.lveditor.draft")
def comp(d):
    ids = {x["id"]: x for x in d["materials"].get("drafts", [])}
    for t in d["tracks"]:
        for s in t["segments"]:
            for r in s["extra_material_refs"]:
                if r in ids: return ids[r]["draft"]
def roles(dm):
    di = {x["id"]: (k, x) for k, v in dm["materials"].items() if isinstance(v, list) for x in v if isinstance(x, dict) and "id" in x}
    out, texts = {}, []
    for t in dm["tracks"]:
        for s in t["segments"]:
            k, x = di[s["material_id"]]
            if k == "texts": texts.append((s, x))
            elif x.get("path", "").endswith(".png"): out["logo"] = (s, x)
    texts.sort(key=lambda p: -p[0]["clip"]["transform"]["y"])   # upper line = line 1 (next to the logo), lower = line 2
    out["line1"], out["line2"] = texts[0], texts[1]
    return out
#   --line1 "เครื่องซักผ้า 2 ถัง" --line2 "รุ่น HTW110-1217BS": new words, same look. Line 1 keeps its right edge next to
#   the logo, then text+logo shift together to stay centred; line 2 fits <= 660 px.
from PIL import ImageFont
FONT = r"C:\Users\liamv\AppData\Local\Microsoft\Windows\Fonts\PSL245pro.otf"
_f = ImageFont.truetype(FONT, 100); KPX = 551.0 / (_f.getlength("QLED รุ่น 65H6F") * 11 / 100 * 1.6)
def wpx(text, size, sc): return _f.getlength(text) * size / 100 * KPX * sc
args = sys.argv[1:]; opt = {}
for k in ("--line1", "--line2"):
    if k in args: i = args.index(k); opt[k] = args[i + 1]; del args[i:i + 2]
def retext(x, new):
    c = json.loads(x["content"]); st = copy.deepcopy(c["styles"][0]); st["range"] = [0, len(new)]
    c["styles"] = [st]; c["text"] = new; x["content"] = json.dumps(c, ensure_ascii=False); return st["size"]
src = roles(comp(json.load(open(os.path.join(ROOT, args[0], "draft_content.json"), encoding="utf-8"))))
for n in args[1:]:
    D = os.path.join(ROOT, n); fp = os.path.join(D, "draft_content.json"); d = json.load(open(fp, encoding="utf-8"))
    dst = roles(comp(d))
    for role, (ss, sx) in src.items():
        ts, tx = dst[role]
        ts["clip"] = copy.deepcopy(ss["clip"])
        if role != "logo":
            for k in ("content", "border_width", "has_shadow", "line_spacing", "font_size", "text_size"):
                if k in sx: tx[k] = copy.deepcopy(sx[k])
    if "--line1" in opt:
        s1, x1 = dst["line1"]; ls, _ = dst["logo"]; old = json.loads(x1["content"])["text"]; sc = s1["clip"]["scale"]["x"]
        size = retext(x1, opt["--line1"])
        # Haier Blue.png 1600 px wide, scale 1 = canvas width; visible logo = 1155/1600 of it, centred
        lsc = ls["clip"]["scale"]["x"]; logo_w = 1080 * lsc * 1155 / 1600
        old_w = wpx(old, size, sc); gap = (540 + ls["clip"]["transform"]["x"] * 540 - logo_w / 2) - (540 + s1["clip"]["transform"]["x"] * 540 + old_w / 2)
        new_w = wpx(opt["--line1"], size, sc); total = new_w + gap + logo_w
        k = min(1.0, 800 / total)             # whole line (text + logo) <= 800 px, keep one line, centred
        new_w, gap, logo_w, total = new_w * k, gap * k, logo_w * k, total * k
        left = 540 - total / 2
        s1["clip"]["scale"] = {"x": sc * k, "y": sc * k}; ls["clip"]["scale"] = {"x": lsc * k, "y": lsc * k}
        s1["clip"]["transform"]["x"] = (left + new_w / 2 - 540) / 540
        ls["clip"]["transform"]["x"] = (left + new_w + gap + logo_w / 2 - 540) / 540
        print("  line1 %.0f..%.0f px, logo %.0f..%.0f px, shrink %.2f" % (left, left + new_w, left + new_w + gap, left + total, k))
    if "--line2" in opt:
        s2, x2 = dst["line2"]; size = retext(x2, opt["--line2"])
        sc = round(min(s2["clip"]["scale"]["x"], 660 / wpx(opt["--line2"], size, 1)), 3); s2["clip"]["scale"] = {"x": sc, "y": sc}
    shutil.copy2(fp, os.path.join(D, "draft_content.before_title_" + time.strftime("%H%M%S") + ".json"))
    out = json.dumps(d, ensure_ascii=False)
    for p in (D, os.path.join(D, "Timelines", d["id"])):
        for fn in ("draft_content.json", "draft_content.json.bak", "template-2.tmp"):
            if fn == "draft_content.json" or os.path.exists(os.path.join(p, fn)): open(os.path.join(p, fn), "w", encoding="utf-8").write(out)
    print("title copied ->", n)
