# Put the 11 built DJI clips INTO project "DJI 1" as extra timelines (CapCut multi-timeline), then move the
# separate projects (DJI 1-01..11, DJI 1_cut) out to %TEMP% (recoverable) and drop them from the registry.
import json, os, shutil, uuid, time, glob
ROOT = os.path.expandvars(r"%LOCALAPPDATA%\CapCut\User Data\Projects\com.lveditor.draft")
P = os.path.join(ROOT, "DJI 1"); BK = os.path.join(os.environ["TEMP"], "DJI1_backup_" + time.strftime("%H%M%S"))
def nid(): return str(uuid.uuid4()).upper()
shutil.copytree(P, BK); print("backup", BK)
pj_p = os.path.join(P, "Timelines", "project.json"); pj = json.load(open(pj_p, encoding="utf-8"))
lay_p = os.path.join(P, "timeline_layout.json"); lay = json.load(open(lay_p, encoding="utf-8"))
main = pj["main_timeline_id"]; MT = os.path.join(P, "Timelines", main)
now = int(time.time() * 1e6)
N = 12
for no in range(1, N + 1):
    src = os.path.join(ROOT, "DJI 1-%02d" % no, "draft_content.json")
    d = json.load(open(src, encoding="utf-8"))
    tid = nid(); d["id"] = tid; out = json.dumps(d, ensure_ascii=False)
    T = os.path.join(P, "Timelines", tid); os.makedirs(os.path.join(T, "common_attachment"))
    for f in ("attachment_editing.json", "attachment_pc_common.json"):
        if os.path.exists(os.path.join(MT, f)): shutil.copy2(os.path.join(MT, f), os.path.join(T, f))
    for f in glob.glob(os.path.join(MT, "common_attachment", "*")): shutil.copy2(f, os.path.join(T, "common_attachment"))
    for f in ("draft_content.json", "draft_content.json.bak", "template-2.tmp"):
        open(os.path.join(T, f), "w", encoding="utf-8").write(out)
    name = "DJI %02d" % no
    pj["timelines"].append({"create_time": now + no, "id": tid, "is_marked_delete": False, "name": name, "update_time": now + no})
    lay["dockItems"][0]["timelineIds"].append(tid); lay["dockItems"][0]["timelineNames"].append(name)
    print(name, tid)
for f in (pj_p, pj_p + ".bak"):
    json.dump(pj, open(f, "w", encoding="utf-8"), ensure_ascii=False)
json.dump(lay, open(lay_p, "w", encoding="utf-8"), ensure_ascii=False)
# move the separate copies out
OLD = os.path.join(os.environ["TEMP"], "DJI_separate_projects_" + time.strftime("%H%M%S")); os.makedirs(OLD)
names = ["DJI 1-%02d" % i for i in range(1, N + 1)] + ["DJI 1_cut"]
for n in names:
    if os.path.exists(os.path.join(ROOT, n)): shutil.move(os.path.join(ROOT, n), os.path.join(OLD, n))
rp = os.path.join(ROOT, "root_meta_info.json"); shutil.copy2(rp, os.path.join(OLD, "root_meta_info.json"))
r = json.load(open(rp, encoding="utf-8"))
r["all_draft_store"] = [x for x in r["all_draft_store"] if x["draft_name"] not in names]
json.dump(r, open(rp, "w", encoding="utf-8"), ensure_ascii=False)
print("moved separate projects to", OLD)
