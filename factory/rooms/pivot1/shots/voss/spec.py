import json,numpy as np,wave
from PIL import Image,ImageDraw
rate,marks=json.load(open('play.json'));x=np.fromfile('play.raw',dtype='<i2').astype(float)/32768
w=wave.open('play.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(int(rate));w.writeframes(open('play.raw','rb').read());w.close()
N=2048;H=1024;F=np.array([np.abs(np.fft.rfft(x[i:i+N]*np.hanning(N))) for i in range(0,len(x)-N,H)]);f=np.fft.rfftfreq(N,1/rate)
edges=np.geomspace(35,12000,181);S=np.array([[r[(f>=a)&(f<b)].max() if ((f>=a)&(f<b)).any() else 0 for a,b in zip(edges,edges[1:])] for r in F]);db=20*np.log10(S+1e-3);im=np.clip((db+20)/60,0,1)
h,wd=360,1500;I=Image.fromarray((im.T[::-1]*255).astype('uint8')).resize((wd,h));O=Image.new('RGB',(wd,h+120));O.paste(I,(0,0));d=ImageDraw.Draw(O);T=len(x)/rate
rms=np.array([np.sqrt((x[i:i+2205]**2).mean()) for i in range(0,len(x)-2205,2205)]);
for i,r in enumerate(rms):
  X=int(i/len(rms)*wd);d.line([(X,h+110),(X,h+110-min(100,r*260))],fill=(120,220,160))
last=-99
for n,t in marks:
  if n=='footfall':d.line([(t/T*wd,h),(t/T*wd,h+6)],fill=(90,140,255));continue
  X=t/T*wd;d.line([(X,0),(X,h+110)],fill=(255,120,60));d.text((X+2,h+8 if X-last>60 else h+22),n,fill=(255,200,120));last=X
O.save('spec.png');print('seconds',round(T,1),'peak',abs(x).max().round(2),'rms p10/p50/p95',np.percentile(rms,[10,50,95]).round(4),'silent share',(rms<.002).mean().round(3))
