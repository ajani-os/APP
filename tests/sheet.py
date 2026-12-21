import sys
from PIL import Image
fs=sys.argv[2:]; out=sys.argv[1]; H=1100
ims=[]
for f in fs:
  i=Image.open(f); i=i.crop((0,0,i.width,min(i.height,int(i.width*2.4)))); ims.append(i.resize((int(i.width*H/i.height),H)))
W=sum(i.width for i in ims)+20*(len(ims)-1)
c=Image.new('RGB',(W,H),'white'); x=0
for i in ims: c.paste(i,(x,0)); x+=i.width+20
c.save(out)
