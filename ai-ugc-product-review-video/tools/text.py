#!/usr/bin/env python3
"""Burn style-A text onto base.mp4 -> video.mp4.  usage: text.py project.json [--snap 3.4,7.6]
Style: white, loopless rounded Thai (Prompt Medium; never looped fonts), letters spread apart then close in
(tracking-in 0.35 s), 2nd line follows 0.08 s later, quick fade out, soft dark shadow for bright rooms.
text item: {"t0","t1","lines":[[text,px],...],"y":centre as fraction of height,"icon":null|"cart"}.
Keep y 0.12-0.45 and never over a face; bottom 20% is platform UI."""
import numpy as np,subprocess,unicodedata,sys,json,os
from PIL import Image,ImageDraw,ImageFont,ImageFilter
P=json.load(open(sys.argv[1]));root=os.path.dirname(os.path.abspath(sys.argv[1]))
W,H=1080,1920;FPS=P.get('fps',30);FT=os.path.join(root,P['font']);TX=P['texts'];FB=int(P.get('faux_bold',0))
def clusters(t):
  out=[]
  for i,ch in enumerate(t):
    if out and unicodedata.category(ch)=='Mn': out[-1][1]+=ch
    else: out.append([i,ch])
  return out
def ease(x): x=min(max(x,0),1); return 1-(1-x)**3
def cart(d,cx,cy,s,a):
  col=(255,255,255,a);w=max(3,int(s*0.09))
  d.line([(cx-s*0.62,cy-s*0.42),(cx-s*0.42,cy-s*0.42),(cx-s*0.25,cy+s*0.22),(cx+s*0.42,cy+s*0.22)],fill=col,width=w,joint='curve')
  d.rounded_rectangle([cx-s*0.36,cy-s*0.28,cx+s*0.52,cy+s*0.08],radius=s*0.1,fill=col)
  for x in (cx-s*0.18,cx+s*0.32): d.ellipse([x-s*0.09,cy+s*0.33,x+s*0.09,cy+s*0.51],fill=col)
ICONS={'cart':cart}
def layer(t):
  L=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(L);hit=False
  for it in TX:
    a,b=it['t0'],it['t1']
    if not a<=t<b: continue
    hit=True;dur=min(0.35,(b-a)*0.4);p=ease((t-a)/dur);al=int(255*min(1,(t-a)/0.18)*min(1,(b-t)/0.12))
    lines=it['lines'];icon=it.get('icon');y=it['y']*H-sum(s*1.15 for _,s in lines)/2
    for li,(txt,s) in enumerate(lines):
      f=ImageFont.truetype(FT,s);full=f.getlength(txt);x0=W/2-full/2
      if icon and li==0: x0+=s*0.45
      cxm=x0+full/2;spread=1+1.6*(1-p) if li==0 else 1+0.9*(1-ease((t-a-0.08)/dur))
      la=al if li==0 else int(al*min(1,max(0,(t-a-0.08)/0.18)))
      for i,c in clusters(txt):
        xi=x0+f.getlength(txt[:i]);cw=f.getlength(c);cc=xi+cw/2
        d.text((cxm+(cc-cxm)*spread-cw/2,y),c,font=f,fill=(255,255,255,la),stroke_width=FB,stroke_fill=(255,255,255,la))
      if icon and li==0: ICONS[icon](d,x0-s*0.6,y+s*0.62,s*0.8,al)
      y+=s*1.15
  if not hit: return None
  a=np.array(L)[:,:,3];sh=Image.fromarray(np.minimum(a*1.0,235).astype(np.uint8)).filter(ImageFilter.GaussianBlur(6))
  S=Image.new('RGBA',(W,H),(0,0,0,0));S.putalpha(sh);S=Image.fromarray(np.roll(np.array(S),(4,3),(0,1)))
  return Image.alpha_composite(S,L)
if len(sys.argv)>2 and sys.argv[2]=='--snap':
  for t in map(float,sys.argv[3].split(',')):
    fr=subprocess.run(['ffmpeg','-v','error','-ss',str(t),'-i',os.path.join(root,'base.mp4'),'-frames:v','1','-f','rawvideo','-pix_fmt','rgba','-'],capture_output=True).stdout
    bg=Image.frombytes('RGBA',(W,H),fr);l=layer(t);bg=Image.alpha_composite(bg,l) if l else bg
    bg.convert('RGB').resize((360,640)).save(os.path.join(root,f'snap_{t}.png'));print('snap',t)
  sys.exit()
dec=subprocess.Popen(['ffmpeg','-v','error','-i',os.path.join(root,'base.mp4'),'-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
enc=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-crf','17','-preset','medium','-pix_fmt','yuv420p',os.path.join(root,'video.mp4')],stdin=subprocess.PIPE)
n=0
while True:
  buf=dec.stdout.read(W*H*3)
  if len(buf)<W*H*3: break
  fr=np.frombuffer(buf,np.uint8).reshape(H,W,3).astype(np.float32);l=layer(n/FPS)
  if l is not None: la=np.array(l).astype(np.float32);al=la[:,:,3:4]/255;fr=fr*(1-al)+la[:,:,:3]*al
  enc.stdin.write(fr.astype(np.uint8).tobytes());n+=1
enc.stdin.close();enc.wait();print('video.mp4 frames',n)
