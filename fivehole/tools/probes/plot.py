import json
from PIL import Image, ImageDraw
D=json.load(open(__import__('os').path.join(__import__('os').path.dirname(__file__),'out','pos.json')));RX,RZ,GX,BLX=D['RX'],D['RZ'],D['GX'],D['BLX']
S=2.2;W=int(RX*2*S)+20;H=int(RZ*2*S)+20
def rink(title):
  im=Image.new('RGB',(W,H+24),(240,246,252));d=ImageDraw.Draw(im)
  def P(x,z):return (10+(x+RX)*S,24+10+(z+RZ)*S)
  d.rounded_rectangle([P(-RX,-RZ),P(RX,RZ)],radius=int(46*S),outline=(40,40,60),width=2)
  for x in(-BLX,BLX):d.line([P(x,-RZ),P(x,RZ)],fill=(60,100,220),width=3)
  d.line([P(0,-RZ),P(0,RZ)],fill=(220,40,50),width=3)
  for x in(-GX,GX):d.line([P(x,-RZ+12),P(x,RZ-12)],fill=(220,40,50),width=1);d.rectangle([P(x-2,-13),P(x+2,13)],outline=(220,40,50))
  d.text((10,6),title,fill=(0,0,0));return im,d,P
out=[]
for zone in('rush','ozone'):
  im,d,P=rink(('RUSH: carrier before their blue line' if zone=='rush' else 'IN THEIR ZONE: carrier past the blue line')+'  (attacking right; carrier yellow, F green, D blue, defenders red)')
  for s in D['snaps']:
    if s['own']<0:continue
    car=[q for q in s['P'] if q[0]==s['own']]
    if not car:continue
    c=car[0];dd=c[5];fz=1 if c[4]*dd>=0 else -1
    ax=c[3]*dd
    if (zone=='rush')!=(ax<BLX):continue
    for q in s['P']:
      x=q[3]*dd;z=q[4]*dd*fz
      col=(240,190,0) if q[0]==c[0] else ((40,170,80) if q[2]!=2 else (40,90,220)) if q[1]==c[1] else (220,60,60)
      X,Y=P(x,z);r=3 if q[0]==c[0] else 2.4;d.ellipse([X-r,Y-r,X+r,Y+r],fill=col)
  out.append(im)
im=Image.new('RGB',(W,(H+24)*2),(255,255,255));im.paste(out[0],(0,0));im.paste(out[1],(0,H+24));im.save(__import__('os').path.join(__import__('os').path.dirname(__file__),'out','shape.png'));print('ok')
