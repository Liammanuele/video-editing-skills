# Print a CapCut project's tracks: python read_draft.py <project name>
import json, sys, os
ROOT = os.environ.get("CAPCUT_ROOT") or os.path.expandvars(r"%LOCALAPPDATA%\CapCut\User Data\Projects\com.lveditor.draft")
p = os.path.join(ROOT, sys.argv[1])
d = json.load(open(p + "/draft_content.json", encoding="utf-8"))
ids = {}
for k, v in d["materials"].items():
    if isinstance(v, list):
        for x in v:
            if isinstance(x, dict) and "id" in x: ids[x["id"]] = (k, x)
pj = json.load(open(p + "/Timelines/project.json", encoding="utf-8"))
print("id", d["id"], "main_timeline", pj["main_timeline_id"], "dur", d["duration"] / 1e6)
for ti, t in enumerate(d["tracks"]):
    print("T", ti, t["type"], "flag", t.get("flag"), len(t["segments"]))
    for s in t["segments"]:
        k, m = ids.get(s["material_id"], ("?", {}))
        tr = s["target_timerange"]; sr = s.get("source_timerange") or {}
        name = os.path.basename(m.get("path", "")) or m.get("name", "")
        if k == "texts": name = json.loads(m["content"])["text"].replace("\n", "/")
        print(f"   {tr['start']/1e6:6.2f}-{(tr['start']+tr['duration'])/1e6:6.2f} src {(sr.get('start') or 0)/1e6:6.2f} {name[:40]} vol {s.get('volume')}")
