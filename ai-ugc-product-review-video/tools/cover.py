#!/usr/bin/env python3
"""Cover 1080x1920 from base.mp4 (no burned text): yellow #F8F070 hook + white sub, top 9-22%, face stays clear.
usage: cover.py project.json -> final/ปก.jpg"""
import json,sys,os,subprocess,numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
P=json.load(open(sys.argv[1]));root=os.path.dirname(os.path.abspath(sys.argv[1]));C=P['cover'];FB=int(P.get('faux_bold',0))
fr=subprocess.run(['ffmpeg','-v','error','-ss',str(C['time']),'-i',os.path.join(root,'base.mp4'),'-frames:v','1','-f','rawvideo','-pix_fmt','rgba','-'],capture_output=True).stdout
im=Image.frombytes('RGBA',(1080,1920),fr);W,H=im.size;L=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(L)
def ct(t,y,s,col,font):
  f=ImageFont.truetype(os.path.join(root,font),s);w=f.getlength(t)
  while w>W-80: s-=4;f=ImageFont.truetype(os.path.join(root,font),s);w=f.getlength(t)
  d.text(((W-w)/2,y),t,font=f,fill=col,stroke_width=FB,stroke_fill=col)
if P.get('text_style')=='brow':  # brow-tattoo layers: cream + brown outline title, pink + white outline sub
  def lt(t,y,s,fill,ol,ow,bold):
    f=ImageFont.truetype(os.path.join(root,C['font_title']),s)
    while f.getlength(t)>W-120: s-=4;f=ImageFont.truetype(os.path.join(root,C['font_title']),s)
    x=(W-f.getlength(t))/2;d.text((x,y),t,font=f,fill=ol+(255,),stroke_width=ow,stroke_fill=ol+(255,));d.text((x,y),t,font=f,fill=fill+(255,),stroke_width=bold,stroke_fill=fill+(255,))
  lt(C['title'],170,124,(250,242,150),(92,52,40),9,3);lt(C['sub'],350,88,(255,95,165),(255,255,255),8,2)
else:
  ct(C['title'],180,116,(248,240,112,255),C['font_title']);ct(C['sub'],355,84,(255,255,255,255),C['font_sub'])
a=np.array(L)[:,:,3];sh=Image.fromarray(np.minimum(a*1.0,235).astype(np.uint8)).filter(ImageFilter.GaussianBlur(9))
S=Image.new('RGBA',(W,H),(0,0,0,0));S.putalpha(sh);S=Image.fromarray(np.roll(np.array(S),(5,4),(0,1)))
g=np.zeros((H,W,4),np.uint8);g[:,:,3]=(np.clip(1-np.arange(H)/700,0,1)*90).astype(np.uint8)[:,None]
out=Image.alpha_composite(Image.alpha_composite(Image.alpha_composite(im,Image.fromarray(g)),S),L).convert('RGB')
os.makedirs(os.path.join(root,'final'),exist_ok=True);out.save(os.path.join(root,'final','ปก.jpg'),quality=90);print('final/ปก.jpg ok')
