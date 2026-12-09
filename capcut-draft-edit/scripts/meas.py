import sys
from PIL import Image
import numpy as np
for t in ['2.5','9.9','16.8','23.0','41.5']:
    a=np.asarray(Image.open(sys.argv[1]+f'/r_{t}.png').convert('RGB')).astype(int)
    r,g,b=a[...,0],a[...,1],a[...,2]
    blue=(b>140)&(r<40)&(g>60)&(g<120)
    blue[:200]=False   # skip logo
    ys,xs=np.nonzero(blue)
    if len(ys)==0: print(t,'none'); continue
    rows=np.bincount(ys,minlength=a.shape[0])
    lines=[];inl=False
    for y,c in enumerate(rows):
        if c>3 and not inl: s=y;inl=True
        if c<=3 and inl: lines.append((s,y));inl=False
    lines=[l for l in lines if l[1]-l[0]>6]
    print(t,'blue bbox x',xs.min(),xs.max(),'y',ys.min(),ys.max(),'lines',lines)
    # stroke: from a blue pixel go left until non-white
    y=int(np.median(ys)); row=a[y]
    x0=xs[ys==y].min()
    w=0
    for x in range(x0-1,max(0,x0-30),-1):
        p=row[x]
        if p.min()>200: w+=1
        elif w>0: break
    print('  stroke px approx',w, 'at y',y)
