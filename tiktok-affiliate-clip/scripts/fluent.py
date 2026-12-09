"""Microsoft Fluent Emoji (MIT licence) — flat cartoon props for the 2D engine, fetched on demand.

fluent.get("Mobile phone")      -> Path to cached flat SVG (E:\\VideoStudio\\01_Affiliate\\_assets2d\\fluent)
fluent.find("fridge")           -> list of matching asset names (searches the repo index)
python fluent.py find water     -> print matches
"""
import json, sys, urllib.parse, urllib.request
from pathlib import Path

CACHE = Path(r"E:\VideoStudio\01_Affiliate\_assets2d\fluent")
RAW = "https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/"
TREE = "https://api.github.com/repos/microsoft/fluentui-emoji/git/trees/main?recursive=1"


def _index():
    CACHE.mkdir(parents=True, exist_ok=True)
    f = CACHE / "_index.json"
    if not f.exists():
        with urllib.request.urlopen(urllib.request.Request(TREE, headers={"User-Agent": "clip-tool"})) as r:
            tree = json.load(r)["tree"]
        flat = sorted({p["path"] for p in tree if p["path"].startswith("assets/") and "/Flat/" in p["path"] and p["path"].endswith(".svg")})
        f.write_text(json.dumps(flat, ensure_ascii=False), encoding="utf-8")
    return json.loads(f.read_text(encoding="utf-8"))


def find(q):
    q = q.lower()
    names = sorted({p.split("/")[1] for p in _index()})
    return [n for n in names if q in n.lower()]


def get(name):
    paths = [p for p in _index() if p.split("/")[1].lower() == name.lower()]
    if not paths:
        m = find(name)
        if not m:
            raise KeyError(f"no fluent asset like '{name}'")
        paths = [p for p in _index() if p.split("/")[1] == m[0]]
    # prefer the default skin tone variant for people/hands
    p = next((x for x in paths if "/Default/" in x), paths[0])
    out = CACHE / (Path(p).name)
    if not out.exists():
        url = RAW + urllib.parse.quote(p[len("assets/"):])
        with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "clip-tool"})) as r:
            out.write_bytes(r.read())
    return out


if __name__ == "__main__":
    if sys.argv[1] == "find":
        print("\n".join(find(sys.argv[2])))
    else:
        print(get(" ".join(sys.argv[1:])))
