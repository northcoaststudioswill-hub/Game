#!/usr/bin/env python3
"""Swarm lane LAYOUT AND TRAVEL LANES: fixes for Brick's Wet World build 36.0.
usage: python3 patch.py in.html out.html
Every change is an exact string replacement that must match exactly once."""
import sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()
def rep(old, new, why):
    global s
    assert s.count(old) == 1, (why, s.count(old))
    s = s.replace(old, new)

# 1. The Brickland road started 2 m inside the ring road, so its round end poked a stub of asphalt, kerb and pavement into the
#    lawn where the Gas-N-Go car wash used to stand. It now starts on the ring road's centre line (physics and paint together).
rep("const R2X=[Math.cos(R2A)*RING2,Math.sin(R2A)*RING2,Math.cos(R2B)*RING2,Math.sin(R2B)*RING2];\n",
    "const R2X=[Math.cos(R2A)*RING2,Math.sin(R2A)*RING2,Math.cos(R2B)*RING2,Math.sin(R2B)*RING2];\n"
    "/* swarm (lanes): the Brickland road starts on the ring road's centre line. It used to start 2 m inside the ring, and its round end\n"
    "   left a stub of road in the lawn where the Gas-N-Go car wash stood before 36.0. */\n"
    "const BLR=(()=>{const ax=BL.x-30,az=BL.z-38,l=Math.hypot(20,24),ux=20/l,uz=24/l,b=ax*ux+az*uz,t=-b+Math.sqrt(b*b-(ax*ax+az*az-RING*RING));return[ax+ux*t,az+uz*t]})();\n",
    'BLR const')
rep(" d=Math.min(d,segDist(x,z,BL.x-30,BL.z-38,BL.x-10,BL.z-14));return d}",
    " d=Math.min(d,segDist(x,z,BLR[0],BLR[1],BL.x-10,BL.z-14));return d}", 'roadD brickland road')
rep("const GROUND_SEGS=()=>ROADS.concat([[BL.x-30,BL.z-38,BL.x-10,BL.z-14],",
    "const GROUND_SEGS=()=>ROADS.concat([[BLR[0],BLR[1],BL.x-10,BL.z-14],", 'shader brickland road')

# 2. The van left the road up any slope. At Lantern Hill it parked on the bank beside the outer road with its back wheels in the air.
rep("const[s]=supportAt(x,z,99);if(s-terrainH(x,z)>.35&&!(inChannel(x,z,0)&&s>DECK-.2&&s<DECK+.4)||inChannel(x,z,0)&&s<DECK-.5){ok=false;break}}",
    "const[s]=supportAt(x,z,99);if(s-terrainH(x,z)>.35&&!(inChannel(x,z,0)&&s>DECK-.2&&s<DECK+.4)||inChannel(x,z,0)&&s<DECK-.5||Math.abs(terrainH(x,z)-terrainH(x-nz,z+nx))>.6){ok=false;break}}   /* swarm (lanes): nor up or down a steep bank (it parked on the side of Lantern Hill with two wheels in the air) */",
    'clearLine slope')
rep("if(waterAt(nx,nz)>-50||inChannel(nx,nz,.5)){VS.parkT=0;return}VS.x=nx;VS.z=nz;placeVan()}",
    "if(waterAt(nx,nz)>-50||inChannel(nx,nz,.5)){VS.parkT=0;return}\n"
    " if(!h&&Math.abs(terrainH(VS.x+gx/l*1.2,VS.z+gz/l*1.2)-terrainH(VS.x,VS.z))>.5){VS.parkT=0;return}   /* swarm (lanes): the kerb is a steep bank here: stay on the road */\n"
    " VS.x=nx;VS.z=nz;placeVan()}", 'vanPark slope')

# 3. Van stops for three of the new climbs that a road already reaches (mine, flagged): the names are the places' own.
rep("['Mistake Motel',{x:213,z:-252}]];",
    "['Mistake Motel',{x:213,z:-252}],\n"
    " /* swarm (lanes), mine: three climbs a road already reaches get a van stop. The Pump House and the Buoy Line: by their sign boards.\n"
    "    The Floatie Run: on the back road, short of the corner where the road leans against the motel's lot. */\n"
    " ['The Pump House',{x:-203,z:-282.5}],['The Buoy Line',{x:-116,z:-203}],['The Floatie Run',{x:170,z:-306}]];",
    'DESTS')

# 4. The Gas-N-Go's staff lot ran from its back wall "out to the ring road". At the bayfront site there is no road behind it, so the
#    lot ran its full 20 m into the lawn, half buried, with a lamp in the grass and no way in for a car.
rep(" for(let t=D/2+.3;t<D/2+20;t+=.3){const[x,,z]=toWorld(g,0,0,-t);if(roadD(x,z)<RW/2+.2)break;L=t-D/2}",
    " for(let t=D/2+.3;t<D/2+20;t+=.3){const[x,,z]=toWorld(g,0,0,-t);if(roadD(x,z)<RW/2+.2)break;L=t-D/2}\n"
    " if(L>19)L=0;   /* swarm (lanes): no road behind the shop (the Gas-N-Go at its bayfront site) means no back lot: it ran 20 m into the lawn with no way in */",
    'backLot')

# 5. The 36.0 drives: on the van's road graph, joined to the boulevard on its centre line, nothing standing on them.
rep("{for(const x of[GASN.x,GAS.wash.x])ROADS.push([x,zbv(x),x,GASN.z+8]);RDG.n=-1;",
    "/* swarm (lanes): the two drives start on the boulevard's centre line (zbv is the curve; the boulevard is straight pieces, so a drive\n"
    "   that started on the curve bulged out of the far kerb), and so do the Mall's and Gutter Lanes'. The drives join the van's road graph,\n"
    "   which was built before they existed: the van parked on the next road over, 24 m behind the shop. It now pulls up short of the pumps.\n"
    "   Three things were put down before the drives were there and ended up on them: a crate on the pump drive, Kevin's historical marker\n"
    "   on the car wash drive's kerb, and the bayfront's main valve (which lands at random) on its kerb or sidewalk. They step off. */\n"
    "{const bvz=x=>{const a=Math.floor(x/60)*60;return zbv(a)+(x-a)/60*(zbv(a+60)-zbv(a))};\n"
    " for(const R of ROADS)if(R[0]===R[2]&&R[0]%60&&R[1]===zbv(R[0]))R[1]=bvz(R[0]);\n"
    " for(const x of[GASN.x,GAS.wash.x]){ROADS.push([x,bvz(x),x,GASN.z+8]);let p=nearNode(x,bvz(x));for(const z of[bvz(x)-6.5,GASN.z+17.5]){const n=node(x,z);link(p,n);p=n}}\n"
    " RDG.n=-1;\n"
    " {const d=DESTS.find(d=>d[0]==='Gas-N-Go');if(d)d[1]={x:GASN.x,z:GASN.z+11}}   /* the pumps, not the middle of the shop */\n"
    " /* the nearest free spot at least 'min' from any road; c is the thing's own collider, which must not block its own move */\n"
    " const clr=(x,z,min,c,ok)=>{const y1=c?c.y1:0;if(c)c.y1=-99;let b=null;for(let r=.25;r<14&&!b;r+=.25)for(let a=0;a<32&&!b;a++){const X=x-Math.cos(a/32*TAU)*r,Z=z-Math.sin(a/32*TAU)*r;if(roadD(X,Z)>=min&&spotFree(X,Z)&&(!ok||ok(X,Z)))b=[X,Z,terrainH(X,Z)]}if(c)c.y1=y1;return b};\n"
    " for(const k of XT.crates){if(roadD(k.x,k.z)>=RW/2+2.2)continue;   /* clear of where the van turns round, too */\n"
    "  const b=clr(k.x,k.z,RW/2+7,k.c,(x,z)=>!COLS.some(c=>c!==k.c&&Math.hypot(c.x-x,c.z-z)<(c.k==='cyl'?c.r:Math.max(c.hx,c.hz))+1.4&&c.y1>terrainH(x,z)+.2&&c.y0<terrainH(x,z)+2));\n"
    "  if(b){k.x=k.c.x=b[0];k.z=k.c.z=b[1];k.y=k.c.y0=b[2];k.c.y1=b[2]+1.1;k.m.position.set(b[0],b[2]+.55,b[1]);k.m.updateMatrix()}}\n"
    " for(const h of HIST.list){if(roadD(h.x,h.z)>=3.9)continue;const c=COLS.find(c=>c.k==='cyl'&&c.x===h.x&&c.z===h.z),b=clr(h.x,h.z,6,c);\n"
    "  if(b){h.x=b[0];h.z=b[1];h.y=b[2];h.g.position.set(b[0],b[2],b[1]);h.g.rotation.y=Math.atan2(HIST_M[h.i][2]-b[0],HIST_M[h.i][3]-b[1])+Math.PI;if(c){c.x=b[0];c.z=b[1];c.y0=b[2];c.y1=b[2]+1.4}}}\n"
    " for(const L of LEAKS){if(roadD(L.x,L.z)>=RW/2+2.55)continue;const c=COLS.find(c=>c.k==='cyl'&&c.x===L.x&&c.z===L.z),b=clr(L.x,L.z,RW/2+2.55,c);\n"
    "  if(b&&L.g){L.x=b[0];L.z=b[1];L.g.position.set(b[0],b[2],b[1]);if(c){c.x=b[0];c.z=b[1];c.y0=b[2];c.y1=b[2]+1.3}}}",
    'gas drives')

# 5b. A power pole stood in the pump drive's sidewalk (the poles were set out along the boulevard before the drive existed) and the
#     van's corner passed through it as it turned round. It stands 5 m further along the boulevard, on the lawn; its wires follow.
rep("let prev=null;for(let s=8;s<L-6;s+=24){const x=a+ux*s+nx*6.6,z=b+uz*s+nz*6.6;",
    "let prev=null;for(let s=8;s<L-6;s+=24){let x=a+ux*s+nx*6.6,z=b+uz*s+nz*6.6;\n"
    "   if(Math.abs(ux)>.5&&z>GASN.z+6)for(const gx of[GASN.x,GAS.wash.x]){const q=x-gx;if(Math.abs(q)<9){const k=((q<0?-9:9)-q)/ux;x+=ux*k;z+=uz*k}}   /* swarm (lanes): clear of the Gas-N-Go's drives (added later) and of the van turning round on them */",
    'pole')

# 6. The bayfront ground mesh was shaped before these drives were added and before 35.9 trimmed the lot drives, so Brick stood up to
#    0.23 m above (or 0.04 m below) the ground he could see at the pumps, the car wash and the Lucky Dome's front.
rep("\nvar LOTX={pud:[],lots:[]};",
    "\n"
    "/* swarm (lanes): the bayfront ground mesh was shaped before the Gas-N-Go drives were added and the lot drives were trimmed; roads level the\n"
    "   ground, so what Brick stands on had moved up to 0.23 m away from what is drawn (pumps, car wash, the Lucky Dome's front). Put the mesh back on it. */\n"
    "try{const p=GROUNDT.find(m=>m.userData.tc.z<-150).geometry.attributes.position;let n=0;for(let i=0;i<p.count;i++){const z=p.getZ(i);if(z>-190||z<-252)continue;const h=terrainH(p.getX(i),z);if(Math.abs(h-p.getY(i))>.01){p.setY(i,h);n++}}if(n)p.needsUpdate=true}catch(e){}\n"
    "var LOTX={pud:[],lots:[]};", 'ground resync')

open(dst, 'w', encoding='utf-8').write(s)
print('patched', dst, len(s))
