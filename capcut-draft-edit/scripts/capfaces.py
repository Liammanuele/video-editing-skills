# Face check: for every caption AND every compound title (text inside a "drafts" compound clip), grab frames at
# 15/50/85 % from the top visible footage under it (cropped by its clip scale) and draw the text box in red.
#   python capfaces.py <project> <outdir>      -> tile the jpgs and look: no red box may sit on the host's face.
import json,os,sys,subprocess
P=os.path.expandvars(r"%LOCALAPPDATA%\CapCut\User Data\Projects\com.lveditor.draft")
name=sys.argv[1]; out=sys.argv[2]; os.makedirs(out,exist_ok=True)
d=json.load(open(os.path.join(P,name,"draft_content.json"),encoding="utf-8"))
M={}
for k,v in d["materials"].items():
    if isinstance(v,list):
        for m in v:
            if isinstance(m,dict) and "id" in m: M[m["id"]]=(k,m)
def path(m):
    p=m.get("path","")
    if "placeholder" in p: p=os.path.join(P,name,p.split("_##/",1)[1])
    return p
vtr=[t for t in d["tracks"] if t["type"]=="video"]
items=[]   # (start, dur, [y centres], label)
for t in d["tracks"]:
    for s in t["segments"]:
        st=s["target_timerange"]["start"];du=s["target_timerange"]["duration"]
        if t["type"]=="text":
            items.append((st,du,[s["clip"]["transform"]["y"]],json.loads(M[s["material_id"]][1]["content"])["text"].replace("\n","/")))
        elif t["type"]=="video":
            dr=[M[r][1] for r in s.get("extra_material_refs",[]) if r in M and M[r][0]=="drafts"]
            if dr:
                oy=s["clip"]["transform"]["y"]
                ys=[x["clip"]["transform"]["y"]+oy for tt in dr[0]["draft"]["tracks"] if tt["type"]=="text" for x in tt["segments"]]
                if ys: items.append((st,du,ys,"[compound title]"))
for st,du,ys,txt in sorted(items):
    for f in (0.15,0.5,0.85):
        tt=st+du*f; src=None
        for vt in vtr:
            for v in vt["segments"]:
                a=v["target_timerange"]["start"]
                if a<=tt<a+v["target_timerange"]["duration"]:
                    m=M.get(v["material_id"],("",{}))[1]
                    if m.get("type")=="video" and path(m) and os.path.exists(path(m)) and not path(m).lower().endswith(".png") and "confetti" not in path(m).lower() and m.get("type") != "photo":
                        src=(path(m),(v["source_timerange"]["start"]+(tt-a)*v.get("speed",1))/1e6,v["clip"]["scale"]["x"])
        if not src: continue
        boxes=",".join(f"drawbox=x=140:y={int(960-y*960)-110}:w=800:h=220:color=red:t=6" for y in ys)
        fn=os.path.join(out,f"{st/1e6:06.2f}_{int(f*100)}.jpg")
        subprocess.run(["ffmpeg","-v","error","-y","-ss",str(src[1]),"-i",src[0],"-frames:v","1","-vf",
          f"scale=1080:1920,crop=iw/{src[2]}:ih/{src[2]},scale=1080:1920,{boxes},scale=270:480",fn])
    print(f"{st/1e6:6.2f} {du/1e6:5.2f} y={','.join(f'{y:.2f}' for y in ys)} {txt}")
