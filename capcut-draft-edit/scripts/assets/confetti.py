# confetti burst (party popper from both bottom corners) 1080x1920, RGBA -> ProRes 4444 with alpha
import numpy as np, subprocess, math, sys
from PIL import Image, ImageDraw
W,H,FPS,DUR=1080,1920,30,2.4; N=int(FPS*DUR); out=sys.argv[1]
rng=np.random.default_rng(7)
cols=[(255,59,92),(255,196,0),(0,180,255),(0,214,143),(255,120,200),(255,255,255),(255,140,0),(140,90,255)]
P=[]
for side in (0,1):
    for i in range(170):
        ang=math.radians(rng.uniform(48,88)); sp=rng.uniform(1300,3600)
        vx=math.cos(ang)*sp*(1 if side==0 else -1); vy=-math.sin(ang)*sp
        P.append(dict(x=(-20 if side==0 else W+20)+rng.uniform(-30,30), y=H*0.78+rng.uniform(-40,40), vx=vx, vy=vy,
          w=rng.uniform(18,32), h=rng.uniform(10,17), rot=rng.uniform(0,6.28), vr=rng.uniform(-9,9), flip=rng.uniform(4,10),
          ph=rng.uniform(0,6.28), c=cols[rng.integers(len(cols))], t0=rng.uniform(0,0.18), sway=rng.uniform(40,120)))
cmd=["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","rgba","-s",f"{W}x{H}","-r",str(FPS),"-i","-",
     "-c:v","prores_ks","-profile:v","4444","-pix_fmt","yuva444p10le","-alpha_bits","16",out]
pr=subprocess.Popen(cmd,stdin=subprocess.PIPE)
for f in range(N):
    t=f/FPS; im=Image.new("RGBA",(W,H),(0,0,0,0)); dr=ImageDraw.Draw(im)
    fade=1.0 if t<DUR-0.6 else max(0,(DUR-t)/0.6)
    for p in P:
        tt=t-p["t0"]
        if tt<0: continue
        k=2.2  # air drag
        x=p["x"]+p["vx"]*(1-math.exp(-k*tt))/k + p["sway"]*math.sin(tt*3+p["ph"])*min(1,tt)
        vterm=420
        y=p["y"]+(p["vy"]+vterm)*(1-math.exp(-k*tt))/k*1.0 + 0 # rise then drift
        y+= vterm*tt - vterm*(1-math.exp(-k*tt))/k  # falling part
        if y>H+50 or x<-80 or x>W+80: continue
        r=p["rot"]+p["vr"]*tt; sx=abs(math.cos(p["ph"]+p["flip"]*tt))
        w=p["w"]*max(0.15,sx); h=p["h"]
        c=math.cos(r); s=math.sin(r)
        pts=[(x+dx*c-dy*s, y+dx*s+dy*c) for dx,dy in ((-w/2,-h/2),(w/2,-h/2),(w/2,h/2),(-w/2,h/2))]
        shade=0.7+0.3*sx
        dr.polygon(pts,fill=(int(p["c"][0]*shade),int(p["c"][1]*shade),int(p["c"][2]*shade),int(255*fade)))
    pr.stdin.write(im.tobytes())
pr.stdin.close(); pr.wait(); print("ok",out)
