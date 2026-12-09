import sys,glob
from PIL import Image
out=sys.argv[1];fs=sys.argv[3:];h=int(sys.argv[2])
ims=[Image.open(f) for f in fs];ims=[i.resize((int(i.width*h/i.height),h)) for i in ims]
s=Image.new('RGB',(sum(i.width for i in ims)+4*(len(ims)-1),h),'#222');x=0
for i in ims: s.paste(i,(x,0));x+=i.width+4
s.save(out,quality=88)
