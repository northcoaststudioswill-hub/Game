#!/usr/bin/env python3
"""swarm3 (hills): Mort's hill and Lantern Hill move out onto two new headlands; the outer road across them is level and flat.
usage: python3 patch.py in.html out.html   (exact string replacements; each anchor must occur exactly once)"""
import sys
R=[
[
"function terrainH(x,z){\n",
"/* swarm3 (hills): Mort's hill and Lantern Hill move out into the bay. Will: \"the incline of this slope is bad ... the cars all get stuck\n   in it, and they drive through the ground, so the grading of that needs to be less ... you have all that water. You could smooth out\n   that slope nice, so it's, you know, even if it's not a perfect circle, that's okay.\"\n   Before: the outer road ran over the near foot of both hills. It climbed 1.6 m, leaned up to 2.6 m across its own width toward the\n   river (the river deck's ramp pulled its inner side down), the pavement on the high side sat 4 m up the bank, and the cars (which\n   don't tilt) and the van (pitch capped at 0.12) drove half into it. Now each hill stands 17 m further out, on two new headlands,\n   lower and wider, its foot a metre past the outer pavement; the road between is level across and flat along.\n   HL3.on stays false until the seeded layout is done (Math.random=_MR), so every random placement sees the old ground exactly. Then the\n   new ground switches on, the ground mesh is re-shaped, and everything that stood on the two hills goes out with them. */\nvar HL3={on:false,K:[{id:'mort',x:-58,z:-62,U:20,A:5.5,Rin:27,Rout:18,Rt:28,e0:.14,L0:19,Q:.66},{id:'lan',x:64,z:-50,U:19,A:4.6,Rin:22.5,Rout:18,Rt:23,e0:.15,L0:19,Q:.68}]};\n{const H=HL3,D=Math.PI/180;\n for(const k of H.K){const r=Math.hypot(k.x,k.z);k.ux=k.x/r;k.uz=k.z/r;k.nx=k.x+k.ux*k.U;k.nz=k.z+k.uz*k.U;k.th=Math.atan2(k.z,k.x);k.cl=null}\n H.ad=(x,z,k)=>{let d=Math.atan2(z,x)-k.th;d-=Math.round(d/(2*Math.PI))*2*Math.PI;return Math.abs(d)/D};      /* degrees off the hill's axis */\n H.loc=(k,x,z)=>{const dx=x-k.nx,dz=z-k.nz;return[dx*k.ux+dz*k.uz,dz*k.ux-dx*k.uz]};                         /* out from the island, along the shore */\n /* the new hill: a round top, then an even slope, then a round foot */\n H.bump=(k,x,z)=>{const[a,t]=H.loc(k,x,z),ea=a/(a<0?k.Rin:k.Rout),et=t/k.Rt,e=Math.sqrt(ea*ea+et*et);if(e>=1)return 0;\n  const s=Math.max(0,(e-k.e0)/(1-k.e0));return k.A*(s<.2?1-3.125*s*s:s<.8?1.125-1.25*s:3.125*(1-s)*(1-s))};\n H.old=(x,z)=>9*Math.exp(-((x+58)**2+(z+64)**2)/300)+7.5*Math.exp(-((x-64)**2+(z+50)**2)/230);\n H.hill=(x,z)=>{const r=Math.hypot(x,z);let h=0;for(const k of H.K){const o=k.id==='mort'?9*Math.exp(-((x+58)**2+(z+64)**2)/300):7.5*Math.exp(-((x-64)**2+(z+50)**2)/230);\n   h+=o*(1-sstep(66.5,68.5,r)*sstep(52,42,H.ad(x,z,k)))+H.bump(k,x,z)}return h};\n /* the shore: the island's circle, and round each headland an oval; a 4 m soft corner where they meet */\n H.rE=(x,z)=>{let r=Math.hypot(x,z);for(const k of H.K){const[a,t]=H.loc(k,x,z),m=95+Math.hypot(a,t*k.Q)-k.L0,d=Math.abs(r-m);r=Math.min(r,m)-(d<4?(4-d)*(4-d)/16:0)}return r};\n /* the outer road across each hill: level across, and along it a smoothed line (built once, when the new ground switches on) */\n H.road=(x,z,h)=>{const rr=Math.hypot(x,z),q=Math.abs(rr-RING2);if(q>=8)return h;for(const k of H.K){if(!k.cl)continue;const ad=H.ad(x,z,k);if(ad>=34)continue;\n   let d=Math.atan2(z,x)-k.th;d-=Math.round(d/(2*Math.PI))*2*Math.PI;const f=(d/D+34)*2,i=Math.min(135,Math.floor(f)),t=f-i,c=k.cl[i]+(k.cl[i+1]-k.cl[i])*t;\n   h=lerp(h,c,(rr>RING2?sstep(8,4.9,q):sstep(6,4.9,q))*sstep(34,26,ad))}return h};\n H.buildCl=T=>{for(const k of H.K)k.cl=null;for(const k of H.K){const raw=[];for(let i=0;i<=136;i++){const a=k.th+(i/2-34)*D;raw.push(T(Math.cos(a)*RING2,Math.sin(a)*RING2))}\n   k.cl=raw.map((v,i)=>{let s=0;for(let j=-12;j<=12;j++)s+=raw[Math.max(0,Math.min(136,i+j))];return s/25})}};\n}\n/* the shore in the shaders (sand and the shallow water follow the headlands), the old shore radius at an angle, and the map's outline */\nHL3.glsl=`float rIsl(vec2 p){float r=length(p),m,d;vec2 q;\n${HL3.K.map(k=>` q=p-vec2(${k.nx.toFixed(4)},${k.nz.toFixed(4)});m=95.+length(vec2(dot(q,vec2(${k.ux.toFixed(5)},${k.uz.toFixed(5)})),(q.y*${k.ux.toFixed(5)}-q.x*${k.uz.toFixed(5)})*${k.Q.toFixed(3)}))-${k.L0.toFixed(2)};d=abs(r-m);r=min(r,m)-(d<4.?(4.-d)*(4.-d)/16.:0.);`).join('\\n')}\n return r;}\n`;\nHL3.shoreR=(deg,r0)=>{if(!HL3.on)return r0;const a=deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a);let lo=r0,hi=r0+70;if(HL3.rE(c*r0,s*r0)>=r0-1e-6)return r0;\n for(let i=0;i<30;i++){const m=(lo+hi)/2;if(HL3.rE(c*m,s*m)<r0)lo=m;else hi=m}return (lo+hi)/2};\nHL3.map=(c,X,Z)=>{if(!HL3.on)return;if(!HL3.ol){HL3.ol=[];for(let d=0;d<360;d+=2){const r=HL3.shoreR(d,ISL-6),a=d*Math.PI/180;HL3.ol.push([Math.cos(a)*r,Math.sin(a)*r])}}\n c.beginPath();for(const[x,z]of HL3.ol)c.lineTo(X(x),Z(z));c.closePath();c.fill()};\nfunction terrainH(x,z){\n",
"the new hills, the headland shore and the level road (HL3), defined before terrainH; off until the seeded layout is done"
],
[
" h+=9*Math.exp(-((x+58)**2+(z+64)**2)/300);      /* Mort's hill */\n",
" h+=HL3.on?0:9*Math.exp(-((x+58)**2+(z+64)**2)/300);      /* Mort's hill */\n",
"old Mort's hill only while HL3 is off (identical arithmetic)"
],
[
" h+=7.5*Math.exp(-((x-64)**2+(z+50)**2)/230);     /* Lantern Hill */\n",
" h+=HL3.on?HL3.hill(x,z):7.5*Math.exp(-((x-64)**2+(z+50)**2)/230);     /* Lantern Hill */\n",
"old Lantern Hill while off; both new hills (and what is left of the old ones inside the river) when on"
],
[
"+9*Math.exp(-((cx+58)**2+(cz+64)**2)/300)+1.6*Math.exp(-((cx+16)**2+(cz+22)**2)/90)+7.5*Math.exp(-((cx-64)**2+(cz+50)**2)/230);",
"+(HL3.on?HL3.hill(cx,cz):9*Math.exp(-((cx+58)**2+(cz+64)**2)/300))+1.6*Math.exp(-((cx+16)**2+(cz+22)**2)/90)+(HL3.on?0:7.5*Math.exp(-((cx-64)**2+(cz+50)**2)/230));",
"the outer ring's no-lean line uses the same hills"
],
[
" if(r>ISL-9)h=lerp(h,-4.5,sstep(ISL-9,ISL+10,r));\n",
" if(HL3.on)h=HL3.road(x,z,h);\n {const rc=HL3.on?HL3.rE(x,z):r;if(rc>ISL-9)h=lerp(h,-4.5,sstep(ISL-9,ISL+10,rc))}\n",
"level road across the hills; the shore follows the headlands"
],
[
"const GLSL_GROUND_COL=`\n",
"const GLSL_GROUND_COL=`\n${HL3.glsl}\n",
"ground shader gets the shore function"
],
[
"||r>${F(ISL-11)}){float hy",
"||rIsl(p)>${F(ISL-11)}){float hy",
"beach sand follows the headlands"
],
[
"${F(ISL-7.5)},r+(vnoise(p*.4)",
"${F(ISL-7.5)},rIsl(p)+(vnoise(p*.4)",
"beach sand follows the headlands"
],
[
"varying vec3 vW;void main(){float r=length(vW.xz);\n float shd=min(r-${ISL}.,",
"varying vec3 vW;\n${HL3.glsl}\nvoid main(){float r=length(vW.xz);\n float shd=min(rIsl(vW.xz)-${ISL}.,",
"shallow water follows the headlands"
],
[
"Math.random=_MR;\n",
"Math.random=_MR;\n/* swarm3 (hills): the seeded layout is done; the new ground switches on (see HL3 by terrainH). Everything that stood on the old\n   ground near the two hills follows it: each thing keeps its height above the ground under it. The Wheel and the Lantern go out 20 and\n   19 m with the hills, and so does what stands with them (the Wheel's ticket stand, its J and its part; the Lantern's sign, hatch,\n   vents, tree, spawn and J, Lil Cache and the five who live up there). Nothing else changes place. Bills keep their ids. */\n{const H=HL3,K=H.K,old=(x,z)=>{H.on=false;const h=terrainH(x,z);H.on=true;return h};\n K[0].Rc=10;K[1].Rc=13;H.on=true;H.buildCl(terrainH);\n const near=(x,z)=>{if(Math.hypot(x,z)<62)return false;for(const k of K)if(H.ad(x,z,k)<64)return true;return false};\n const crowd=new Set();for(const n of TOWN)if(LANTERN_SET.has(n.id)||n.id==='cache')crowd.add(n.x.toFixed(3)+','+n.z.toFixed(3));\n /* where a point goes: out with its hill (dx,dz) if it stood with the Wheel or the Lantern, and up or down by the change in the ground */\n const mv=(x,z)=>{let dx=0,dz=0;if(near(x,z)){for(const k of K)if(Math.hypot(x,z)>76.9&&Math.hypot(x-k.x,z-k.z)<k.Rc||k.id==='lan'&&crowd.has(x.toFixed(3)+','+z.toFixed(3))){dx=k.ux*k.U;dz=k.uz*k.U;break}}\n  else return[0,0,0];return[dx,dz,terrainH(x+dx,z+dz)-old(x,z)]};\n H.mv=mv;const S={n:0,c:0,d:0,v:0};H.stat=S;\n /* 1. the ground mesh */\n {const T=GROUNDT.slice(0,16),g=T[0].geometry,P=g.attributes.position,Nn=g.attributes.normal,W1=Math.round(Math.sqrt(P.count)),hit=new Uint8Array(P.count);\n  for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i);if(!near(x,z))continue;const d=Math.abs(Math.hypot(x,z)-RR);\n   const y=d<RW+3.43?lerp(-2.7,DECK-.14,sstep(RW+1.7,RW+3.05,d)):d<RW+4?Math.min(terrainH(x,z),DECK-.03):terrainH(x,z);if(Math.abs(y-P.getY(i))>1e-6){P.setY(i,y);hit[i]=1;S.v++}}\n  const nm=new Uint8Array(P.count),A=new THREE.Vector3(),B=new THREE.Vector3(),C=new THREE.Vector3(),n=new THREE.Vector3(),e1=new THREE.Vector3(),e2=new THREE.Vector3();\n  for(let i=0;i<P.count;i++)if(hit[i]){const ix=i%W1,iz=(i-ix)/W1;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const jx=ix+a,jz=iz+b;if(jx>=0&&jz>=0&&jx<W1&&jz<W1)nm[jx+W1*jz]=1}}\n  const tri=(a,b,c)=>{A.fromBufferAttribute(P,a);B.fromBufferAttribute(P,b);C.fromBufferAttribute(P,c);e1.subVectors(C,B);e2.subVectors(A,B);return e1.cross(e2)};\n  for(let i=0;i<P.count;i++)if(nm[i]){const ix=i%W1,iz=(i-ix)/W1;n.set(0,0,0);\n   for(let cz=iz-1;cz<=iz;cz++)for(let cx=ix-1;cx<=ix;cx++){if(cx<0||cz<0||cx>=W1-1||cz>=W1-1)continue;const a=cx+W1*cz,b=cx+W1*(cz+1),c=cx+1+W1*(cz+1),d=cx+1+W1*cz;\n    if(i===a||i===b||i===d)n.add(tri(a,b,d));if(i===b||i===c||i===d)n.add(tri(b,c,d))}\n   n.normalize();Nn.setXYZ(i,n.x,n.y,n.z)}\n  P.needsUpdate=true;Nn.needsUpdate=true;\n  for(const m of T){const t=m.geometry,ix=t.index,bb=new THREE.Box3(),v=new THREE.Vector3();for(let j=0;j<ix.count;j++){v.fromBufferAttribute(P,ix.getX(j));bb.expandByPoint(v)}\n   t.boundingBox=bb;t.boundingSphere=bb.getBoundingSphere(new THREE.Sphere());m.userData.tc=t.boundingSphere.center.clone();m.userData.tr=t.boundingSphere.radius}}\n /* 2. the Wheel and the Lantern */\n for(const k of K){const[dx,dz,dy]=mv(k.id==='mort'?WHEEL.x:LANTERN.x,k.id==='mort'?WHEEL.z:LANTERN.z);k.d=[dx,dz,dy]}\n {const[dx,dz,dy]=K[0].d;WHEEL.x+=dx;WHEEL.z+=dz;WHEEL.b+=dy;WHEEL.cy+=dy}\n {const[dx,dz,dy]=K[1].d;LANTERN.x+=dx;LANTERN.z+=dz;LANTERN.b+=dy;LANTERN.hatch=[LANTERN.hatch[0]+dx,LANTERN.hatch[1]+dz]}\n H.mk=[];for(const m of MARKS)if(m[1]===\"Mort's Wheel\"||m[1]==='Lantern Hill'){const p=m[0],k=K[m[1]==='Lantern Hill'?1:0];H.mk.push([p,k.d[0],k.d[1]]);if(p===LANTERN)continue;p.x+=k.d[0];p.z+=k.d[1]}\n /* the van's stop for Lantern Hill was the Lantern itself, 8 m off the road; it is 28 m off now, so the van stops on the road below\n    it, on the hill's line, and you walk up (as at Gas-N-Go, the stop is a spot, not the thing) */\n {const d=DESTS.find(d=>d[0]==='Lantern Hill');if(d)d[1]={x:K[1].ux*79,z:K[1].uz*79}}\n /* 3. what is drawn (the wheel's gondolas are placed from WHEEL every frame) */\n const skip=new Set([...WHEEL.plats.map(p=>p.m),...TOWN.map(n=>n.rig&&n.rig.root),...GROUNDT,ocean,river,sky,dome].filter(Boolean)),bx=new THREE.Box3(),sz=new THREE.Vector3();\n for(const par of[world,scene])for(const o of par.children){if(skip.has(o)||o===world||o.isLight||o.isCamera)continue;const p=o.position;if(!near(p.x,p.z))continue;\n  bx.setFromObject(o);if(!bx.isEmpty()&&(bx.getSize(sz),sz.x>40||sz.z>40))continue;const[dx,dz,dy]=mv(p.x,p.z);if(!dx&&!dz&&Math.abs(dy)<1e-4)continue;p.x+=dx;p.z+=dz;p.y+=dy;o.updateMatrixWorld(true);S.n++}\n /* 4. what is solid */\n const pc=new Set(WHEEL.plats.map(p=>p.c));H.cm=[];\n for(const c of COLS){if(pc.has(c)||c.y1<-50||!near(c.x,c.z))continue;const[dx,dz,dy]=mv(c.x,c.z);if(!dx&&!dz&&Math.abs(dy)<1e-4)continue;c.x+=dx;c.z+=dz;c.y0+=dy;c.y1+=dy;H.cm.push([c,dx,dz,dy]);S.c++}\n CG.n=-1;\n /* 5. the lists the game keeps */\n const pt=(o,fx='x',fy='y',fz='z')=>{if(!o||!isFinite(o[fx])||!near(o[fx],o[fz]))return null;const r=mv(o[fx],o[fz]);o[fx]+=r[0];o[fz]+=r[1];if(fy&&isFinite(o[fy])&&o[fy]>-100)o[fy]+=r[2];S.d++;return r};\n for(const n of TOWN){const ox=n.x,oz=n.z,r=pt(n);if(!r)continue;if(n.ai&&Math.abs(n.ai.hx-ox)<1e-6&&Math.abs(n.ai.hz-oz)<1e-6){n.ai.hx=n.x;n.ai.hz=n.z}\n  if(n.col3&&n.col3.y1<-50){n.col3.x+=r[0];n.col3.z+=r[1]}if(n.rig&&n.rig.root){n.rig.root.position.x+=r[0];n.rig.root.position.z+=r[1];n.rig.root.position.y+=r[2]}}\n for(const j of JT.list)pt(j);for(const p of PARTS)pt(p);\n for(const s of SPAWNS){const r=pt(s);if(r){s.hx+=r[0];s.hz+=r[1];const b=s.bill;if(b&&(r[0]||r[1])){b.x+=r[0];b.z+=r[1];b.ox+=r[0];b.oz+=r[1]}}}\n for(const w of CASH){if(SPAWNS.some(s=>s.bill===w))continue;const r=pt(w,'ox','oy','oz');if(r){w.x+=r[0];w.z+=r[1];if(w.y>-100)w.y+=r[2];if(w.m)w.m.position.set(w.ox,w.oy,w.oz)}}\n if(typeof updWheel==='function'){updWheel(0);for(const p of WHEEL.plats){p.c.dx=p.c.dz=p.c.dy=0}}\n}\n",
"switch the new ground on after the seeded layout; move and re-seat what stood on the hills"
],
[
"const BR={};const brolly=(deg,ci,r=96.4)=>{",
"const BR={};const brolly=(deg,ci,r=HL3.shoreR(deg,96.4))=>{",
"beach umbrellas on the new shore"
],
[
"const rocks=(deg,n,r=98.3)=>{",
"const rocks=(deg,n,r=HL3.shoreR(deg,98.3))=>{",
"waterline stones on the new waterline"
],
[
"const bush=(deg,n=3,r=93.9)=>{",
"const bush=(deg,n=3,r=HL3.shoreR(deg,93.9))=>{",
"bushes where the new lawn meets the new sand"
],
[
"c.fillStyle='#6cc84a';c.beginPath();c.arc(0,0,(ISL-6)*MS,0,TAU);c.fill();",
"c.fillStyle='#6cc84a';c.beginPath();c.arc(0,0,(ISL-6)*MS,0,TAU);c.fill();HL3.map(c,x=>x*MS,z=>z*MS);",
"the map shows the headlands"
],
[
"c.beginPath();c.arc(X(0),Z(0),(ISL-6)*S,0,TAU);c.fill();",
"c.beginPath();c.arc(X(0),Z(0),(ISL-6)*S,0,TAU);c.fill();HL3.map(c,X,Z);",
"the phone map shows the headlands"
],
[
"XT.crates=[];XT.bonus=XT.bonus||0;\n",
"XT.crates=[];XT.bonus=XT.bonus||0;\n/* swarm3 (hills): crates choose their spots from the places on the map and the ground; their ids are where they stand, and saves keep\n   broken crates by id. So they choose on the old hills, with the Wheel, the Lantern and what moved with them back where they were. */\n{const H=HL3;H.on=false;for(const[c,dx,dz,dy]of H.cm){c.x-=dx;c.z-=dz;c.y0-=dy;c.y1-=dy}for(const[p,dx,dz]of H.mk){p.x-=dx;p.z-=dz}CG.n=-1}\n",
"crates pick their spots from the old hills, so every crate keeps its id (saves)"
],
[
"broke:false})}}\nfunction crateBreak",
"broke:false})}}\n/* swarm3 (hills): the new hills come back; a crate on them moves with its hill if it stood with the Wheel or the Lantern, and sits on\n   the new ground (on its lowest corner, so no corner hangs in the air). */\n{const H=HL3;for(const[c,dx,dz,dy]of H.cm){c.x+=dx;c.z+=dz;c.y0+=dy;c.y1+=dy}for(const[p,dx,dz]of H.mk){p.x+=dx;p.z+=dz}H.on=true;CG.n=-1;\n for(const k of XT.crates){const[dx,dz,dy]=H.mv(k.x,k.z);if(!dx&&!dz&&Math.abs(dy)<1e-4)continue;const x=k.x+dx,z=k.z+dz;let h=1e9;\n  for(const[a,b]of[[0,0],[-.55,-.55],[.55,-.55],[-.55,.55],[.55,.55]])h=Math.min(h,terrainH(x+a,z+b));\n  k.x=x;k.z=z;k.y=h;k.m.position.set(x,h+.55,z);k.c.x=x;k.c.z=z;k.c.y0=h;k.c.y1=h+1.1;H.stat.k=(H.stat.k||0)+1}}\nfunction crateBreak",
"then the new hills come back and crates on them sit on the new ground"
]
]
s=open(sys.argv[1],encoding='utf-8').read()
for old,new,why in R:
    assert s.count(old)==1,('anchor not found exactly once: '+why+' :: '+old[:80])
    s=s.replace(old,new,1)
open(sys.argv[2],'w',encoding='utf-8').write(s)
print('swarm3 (hills): applied',len(R),'replacements')
