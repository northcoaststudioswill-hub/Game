// node tools/world-map.mjs [name]   A map of the country from above, without a browser. (Moss)
import { execFileSync } from 'child_process'; import fs from 'fs'; import * as L from '../game/src/world/land.js';
export function map(name, { marks = [], box } = {}) { const f = '/tmp/hill-map.bin'; const b = new Float32Array(L.NN * 2); b.set(L.H); b.set(L.D, L.NN); fs.writeFileSync(f, Buffer.from(b.buffer)); fs.writeFileSync('/tmp/hill-map.json', JSON.stringify({ N: L.N, S: L.SIZE, marks, box, out: new URL(`../team/shots/${name}.png`, import.meta.url).pathname }));
  execFileSync('python3', ['-c', `
import json,numpy as np
from PIL import Image,ImageDraw
o=json.load(open('/tmp/hill-map.json'));n=o['N'];a=np.fromfile('/tmp/hill-map.bin',np.float32).reshape(2,n,n);h,d=a
c=o['S']/n;gx=np.gradient(h,c,axis=1);gz=np.gradient(h,c,axis=0);nl=1/np.sqrt(1+(gx*2.2)**2+(gz*2.2)**2);L=np.clip((gx*2.2*.62+gz*2.2*.35+.70)*nl,0,1.2)
def mix(a,b,t): return a[None,None,:]*(1-t[...,None])+b[None,None,:]*t[...,None]
s=np.clip(h/160,0,1);col=mix(np.array([205,170,105.]),np.array([150,95,70.]),s);sn=np.clip((h-230)/90,0,1)[...,None];col=col*(1-sn)+np.array([245,245,250.])*sn
col*=(.35+.8*L)[...,None];sea=(h<0);t=np.clip(-h/30,0,1);col[sea]=(np.array([70,150,160.])*(1-t[...,None])+np.array([25,70,110.])*t[...,None])[sea]
w=(d>0)&~sea;t=np.clip(d/8,0,1);col[w]=(np.array([90,185,205.])*(1-t[...,None])+np.array([20,80,150.])*t[...,None])[w]
im=Image.fromarray(np.clip(col,0,255).astype(np.uint8))
if o.get('box'):
  x,z,r=o['box'];p=lambda v:(v+o['S']/2)/c;im=im.crop((int(p(x-r)),int(p(z-r)),int(p(x+r)),int(p(z+r))));k=1000/im.size[0];im=im.resize((1000,1000),Image.BICUBIC);f=lambda x_,z_:((p(x_)-int(p(x-r)))*k,(p(z_)-int(p(z-r)))*k)
else:
  im=im.resize((1024,1024),Image.BICUBIC);f=lambda x,z:((x+o['S']/2)/o['S']*1024,(z+o['S']/2)/o['S']*1024)
D=ImageDraw.Draw(im)
for m in o['marks']:
  x,y=f(m[0],m[1]);D.ellipse((x-5,y-5,x+5,y+5),outline=(255,30,30),width=2);D.text((x+8,y-5),str(m[2]),fill=(20,0,0))
im.save(o['out'])`]); }
if (process.argv[1].endsWith('world-map.mjs')) { map(process.argv[2] || 'Moss-map'); let t = performance.now(), s = 0; for (let i = 0; i < 1e6; i++) s += L.land((i * 37 % 6000) - 3000, (i * 91 % 6000) - 3000); console.log('one read', ((performance.now() - t) / 1000).toFixed(3), 'microseconds'); }
