/* =====================================================================
   OUTDOOR CAT — THE STORES, BUILT ON PURPOSE
   Every shop building (the traced ones) is rebuilt as a designed store:
   a clean rectangle (or two or three joined, for a big L-shaped one) fitted
   to the traced footprint, facing its street or its parking lot. Each shop
   in it has its own bay: a glass storefront with mullions and a kick plate,
   a centred glass door with a frame and handles, lights either side, an
   awning in the shop's colour, and a sign band with its name in letters.
   Out front: a concrete entry pad, a doormat, two planters, and a walk to the
   sidewalk or the lot. Round the back: a service door with a light, a
   downspout, a ladder up to the roof; on the roof a parapet, AC units and a
   hatch. A building with no shop in it gets a plain front and a metal door.
   Kind-by-kind touches: the bank's columns and ATM, the grocery's wide
   doors and cart corral, the salon's pole, the laundromat's dryers, the pet
   shop's paw, the diner's booths in the window.
   FOR KITTY FEATURES  M.stores (STORES) lists every store unit with what it
   has: {x,y,w,h,ht,face, bays:[{kind,name,door:{x,y},awning:{rect,h}}],
   back:{x,y}, ladder:{x,y}, roof:{rect,h}}. The awnings and the roof are
   already places to get up to (move.js reads M.storePerches): jump up onto
   an awning from the entry pad, or climb the ladder at the back to the roof.
   ===================================================================== */
'use strict';
const STORES=[];
/* the biggest rectangle of 1s in a grid (histogram method) */
function maxRect(g,cw,ch){const hgt=new Int32Array(cw);let best=[0,0,0,0,0];
 for(let r=0;r<ch;r++){for(let c=0;c<cw;c++)hgt[c]=g[r*cw+c]?hgt[c]+1:0;const st=[];
  for(let c=0;c<=cw;c++){const h=c<cw?hgt[c]:0;let s=c;while(st.length&&st[st.length-1][1]>=h){const[sc,sh]=st.pop();const a=sh*(c-sc);if(a>best[0])best=[a,sc,r-sh+1,c,r+1];s=sc}st.push([s,h])}}
 return best}
const STOREWALL=['#d8cfc0','#c8c0b4','#e0d6c4','#bcc4c8','#d0c4b0','#c4b8a8','#d8d0c8'];
function storeShape(M,o){const S=MCELL,x0=o.x,y0=o.y,cw=Math.round((o.X-o.x)/S),ch=Math.round((o.Y-o.y)/S);if(cw<2||ch<2)return bldShape(M,o);
 const g=new Uint8Array(cw*ch);let ht=0,wallCol=null,roofCol=null;
 for(const b of o.S){ht=Math.max(ht,b.ht||30);if(b.wallCol)wallCol=b.wallCol;if(b.roofCol)roofCol=b.roofCol;const c0=Math.round((b.x-x0)/S),r0=Math.round((b.y-y0)/S),c1=c0+Math.round(b.w/S),r1=r0+Math.round(b.h/S);for(let r=Math.max(0,r0);r<Math.min(ch,r1);r++)for(let c=Math.max(0,c0);c<Math.min(cw,c1);c++)g[r*cw+c]=1}
 let total=0;for(const v of g)total+=v;const rects=[];const rem=g.slice();
 for(let k=0;k<3;k++){const R=maxRect(rem,cw,ch);if(R[0]<Math.max(12,total*(k?.16:0)))break;rects.push(R);for(let r=R[2];r<R[4];r++)for(let c=R[1];c<R[3];c++)rem[r*cw+c]=0}
 if(!rects.length)return bldShape(M,o);
 /* the traced strips give way to the store's own walls */
 const strips=new Set(o.S);M.solids=M.solids.filter(s=>!strips.has(s.strip));
 const gb={x:o.x,y:o.y,w:o.X-o.x,h:o.Y-o.y},mods=[];
 rects.forEach((R,i)=>{const x=x0+R[1]*S,y=y0+R[2]*S,w=(R[3]-R[1])*S,h=(R[4]-R[2])*S;solid(M,x,y,w,h);M.solids[M.solids.length-1].store=1;
  const m={x,y,w,h,ht:Math.max(24,Math.min(44,ht+(i?-4:0))),wall:wallCol||STOREWALL[(hh(x,y,61)*STOREWALL.length)|0],roofCol:roofCol,main:i===0,group:gb,bays:[],sibs:mods,id:STORES.length};
  mods.push(m);STORES.push(m)});
 for(const m of mods){m.face=storeFace(M,m);bld(M,m.x,m.y,m.w,m.h,m.ht+14,b=>storeMesh(b,m))}
 M.stores=STORES;return mods}
/* which side is the front: the one with a street or a lot soonest out from it (not the side against its other half) */
function storeFace(M,m){let best=0,bd=1e9;const S=[[m.x+m.w/2,m.y+m.h,0,1,0],[m.x+m.w/2,m.y,0,-1,1],[m.x+m.w,m.y+m.h/2,1,0,2],[m.x,m.y+m.h/2,-1,0,3]];
 for(const[px,py,dx,dy,f]of S){if(m.sibs.some(o=>o!==m&&px+dx*4>o.x&&px+dx*4<o.x+o.w&&py+dy*4>o.y&&py+dy*4<o.y+o.h))continue;for(let t=3;t<220;t+=4){const c=M.cell(px+dx*t,py+dy*t);if(c===1||c===4||c===2){if(t<bd){bd=t;best=f}break}}}return best}
/* the store unit nearest a spot (the one it is in, if any) */
function storeAt(M,x,y){let b=null,bd=1e9;for(const m of STORES){const dx=Math.max(m.x-x,0,x-m.x-m.w),dy=Math.max(m.y-y,0,y-m.y-m.h),d=Math.hypot(dx,dy);if(d<bd){bd=d;b=m}}return bd<24?b:null}
/* local frame helpers: across the front (lx), out from the front wall (lz) */
const storeFrame=m=>{const f=m.face,ry=[0,Math.PI,Math.PI/2,-Math.PI/2][f],FW=f<2?m.w:m.h,FD=f<2?m.h:m.w,cx=m.x+m.w/2,cz=m.y+m.h/2,cs=Math.cos(ry),sn=Math.sin(ry);return{ry,FW,FD,cx,cz,wp:(lx,lz)=>[cx+cs*lx+sn*lz,cz-sn*lx+cs*lz]}};
/* how many shops fit across the front, and where each one's bay is */
const bayCap=m=>{const{FW}=storeFrame(m);return Math.max(1,Math.min(4,Math.floor(FW/44)))};
function storeBays(m){const{FW}=storeFrame(m),n=Math.max(1,m.bays.length),w=FW/n;return m.bays.map((b,i)=>({...b,lx:-FW/2+w*(i+.5),bw:w}))}
/* put a shop into a store: its own bay (and the door, the pad and the walk out front) */
function storeAddShop(M,m,kind,name){if(!m||m.bays.length>=bayCap(m))return null;const bay={kind,name};m.bays.push(bay);storeLayout(M,m);return bay}
function storeLayout(M,m){const F=storeFrame(m),B=storeBays(m);m.bays.forEach((b,i)=>{const lx=B[i].lx;b.lx=lx;b.bw=B[i].bw;b.door=(()=>{const p=F.wp(lx,F.FD/2+8);return{x:p[0],y:p[1]}})();
  {const r0=F.wp(lx-b.bw/2,-F.FD/2),r1=F.wp(lx+b.bw/2,F.FD/2+22);b.rect=[Math.min(r0[0],r1[0]),Math.min(r0[1],r1[1]),Math.max(r0[0],r1[0]),Math.max(r0[1],r1[1])]}
  const a=F.wp(lx-b.bw*.45,F.FD/2),c=F.wp(lx+b.bw*.45,F.FD/2+9);b.awning={rect:[Math.min(a[0],c[0]),Math.min(a[1],c[1]),Math.max(a[0],c[0]),Math.max(a[1],c[1])],h:20};if(b.kind==='auto'||b.kind==='storage')b.awning=null});
 const bk=F.wp(-F.FW*.25,-F.FD/2-8),ld=F.wp(F.FW*.35,-F.FD/2-6);m.back={x:bk[0],y:bk[1]};m.ladder={x:ld[0],y:ld[1]};
 m.roof={rect:[m.x+4,m.y+4,m.x+m.w-4,m.y+m.h-4],h:m.ht+3.2}}
/* ---------------- the look ---------------- */
const BAYLOOK=k=>SHOPLOOK[k]||SHOPLOOK.office;
function storeMesh(b,m){const F=storeFrame(m),FW=F.FW,FD=F.FD,ht=m.ht,z=FD/2,wall=m.wall,trim=shade(wall,.62),roof=m.roofCol||'#8a8884';if(!m.back)storeLayout(null,m);
 b.xf(F.cx,0,F.cz,0,F.ry,0);
 b.box(0,ht/2,0,FW,ht,FD,shade(wall,.8),wall);b.box(0,1.1,0,FW+.6,2.2,FD+.6,'#6a6660','#7a766e');
 b.box(0,ht+1.6,0,FW+1.4,3.2,FD+1.4,trim,shade(wall,.72));b.box(0,ht+.3,0,FW-2,.4,FD-2,shade(roof,.9),roof);
 /* on the roof: AC units, a hatch, a vent */
 const nAC=FW*FD>5000?3:FW*FD>2200?2:1;for(let i=0;i<nAC;i++){const x=-FW*.3+i*FW*.3,zz=-FD*.15;b.box(x,ht+4,zz,10,7,8,'#a8acb0','#c8ccd0');b.box(x,ht+7.8,zz,8,.6,6,'#70747a');b.cyl(x,ht+7.6,zz,2.6,2.6,.4,8,'#3a3e44')}
 b.box(FW*.3,ht+1.4,-FD*.25,7,2.2,7,'#7a7a7e','#9a9a9e');b.cyl(-FW*.4,ht,FD*.2,1.2,1.2,6,6,'#8a8e94','#a8acb0');
 const bays=storeBays(m);
 if(!bays.length){/* no shop: a plain front, a metal door, high windows */
  b.box(0,7.5,z+.3,9,15,.5,'#4a4e56','#5a5e66');b.box(0,15.6,z+.4,11,1.2,.6,trim);for(const x of[-FW*.3,FW*.3])b.box(x,ht-9,z+.3,FW*.22,5,.5,'#2a3a4a','#7aa8c8');b.box(0,17.5,z+1.2,3,2,2,'#e8e8d0')}
 for(const B of bays){const L=BAYLOOK(B.kind),acc=L[1],lx=B.lx,bw=B.bw,gw=bw*.84,wide=B.kind==='grocery',dw=wide?18:10;
  /* a garage: roll-up doors, a person door, no glass */
  if(B.kind==='auto'||B.kind==='storage'){const nd=Math.max(1,Math.min(3,Math.floor(gw/22))),rw=Math.min(18,gw/nd-4);for(let i=0;i<nd;i++){const x=lx-gw/2+(i+.5)*gw/nd;b.box(x,8,z+.3,rw+1.6,16.4,.5,trim);b.box(x,7.8,z+.6,rw,15.6,.4,'#9aa0a8','#b8bcc4');for(let y=1.5;y<15.5;y+=1.6)b.box(x,y,z+.85,rw,.25,.15,'#7a8088');b.box(x,3,z+.9,4,.6,.3,'#4a4e54')}
   b.box(lx,.2,z+3,gw,.3,6,'#e8c040');}
  else{
  /* the storefront: kick plate, glass, mullions, the door */
  b.box(lx,1.6,z+.35,gw,3.2,.6,trim);b.box(lx,10,z+.3,gw,13,.5,'#22303c','#8ac8e8');for(let x=-gw/2;x<=gw/2+.1;x+=gw/Math.max(2,Math.round(gw/9)))b.box(lx+x,10,z+.6,.8,13.4,.6,trim);b.box(lx,16.9,z+.6,gw+.8,.9,.7,trim);
  b.box(lx,8,z+.75,dw+1.6,16,.5,'#1c2228');b.box(lx,7.6,z+1.05,dw,15,.4,'#20262e','#a8d8f0');b.box(lx,7.6,z+1.3,.6,15,.3,'#1c2228');for(const s of[-1,1])b.box(lx+s*2.2,8,z+1.5,.5,4,.5,'#c8c8c8');
  /* lights either side of the door, an OPEN sign in the window */
  for(const s of[-1,1])b.box(lx+s*(dw/2+3),15,z+1.2,1.6,2.2,1.6,'#2a2a2a','#fff0c0');b.box(lx+dw/2+6,12,z+.7,5,2,.3,'#f04870','#ff90a8');}
  /* the awning, striped or plain */
  if(B.awning){const aw=F.wp(lx,z+4.2);b.xf(aw[0],19.5,aw[1],.42,F.ry,0).box(0,0,0,bw*.9,1,9.4,shade(acc,.75),acc);if(hh(m.x,m.y,B.lx|0)<.6)for(let x=-bw*.45+2;x<bw*.45;x+=5)b.box(x,.55,0,2.4,.15,9.4,'#f4f0e8');b.xf(F.cx,0,F.cz,0,F.ry,0);
  b.box(lx,19.5,z+8.8,bw*.9,1.8,.4,shade(acc,.7))}
  /* the sign band: the name in letters */
  const sh=Math.min(ht-4,26.5);b.box(lx,sh,z+.8,bw*.86,6.6,1.2,shade(acc,.6),acc);const nm=(B.name||'').slice(0,14),lw=Math.min(3.8,bw*.8/Math.max(4,nm.length)),x0=lx-lw*(nm.length-1)/2;
  for(let i=0;i<nm.length;i++)if(nm[i]!==' ')b.box(x0+i*lw,sh,z+1.5,lw*.72,3.8,.3,'#fff8e8');
  /* what kind of shop it is, at a glance */
  if(B.kind==='bank')for(const s of[-1,1])b.cyl(lx+s*(gw/2-2),0,z+4,1.8,1.8,18,8,'#e8e4d8','#f4f0e8');
  if(B.kind==='bank')b.box(lx+gw/2+4,6,z+.8,5,9,1.4,'#3a4a5a','#58a8f8');
  if(B.kind==='salon'||B.kind==='groom'){b.cyl(lx-dw/2-6,4,z+1.6,1,1,12,6,'#e84a4a','#ffffff');b.cyl(lx-dw/2-6,10,z+1.6,1.05,1.05,2,6,'#3a6ad8')}
  if(B.kind==='laundry')for(const s of[-1,1]){const q=F.wp(lx+s*gw*.3,z+.75);b.xf(q[0],9,q[1],Math.PI/2,F.ry,0).cyl(0,0,0,3.4,3.4,.4,10,'#c8ccd0','#58708a');b.xf(F.cx,0,F.cz,0,F.ry,0)}
  if(B.kind==='pet'||B.kind==='groom'){b.box(lx,sh+5.4,z+1.5,3.4,2.6,.3,'#fff8e8');for(const s of[-1.6,0,1.6])b.box(lx+s,sh+7.4,z+1.5,1.2,1.2,.3,'#fff8e8')}
  if(B.kind==='diner'||B.kind==='food'){for(const s of[-1,1])b.box(lx+s*gw*.3,6,z-1,8,3,5,'#c84a3a')}}
 /* round the back: the service door, its light, a downspout, the ladder to the roof */
 const bz=-z;b.box(-FW*.25,7,bz-.3,8,14,.5,'#4a4e56','#5a5e66');b.box(-FW*.25,15.6,bz-.8,2,2,1.6,'#2a2a2a','#fff0c0');b.box(-FW*.25,.6,bz-3,12,1.2,6,'#a8a49c','#c0bcb4');
 b.cyl(-FW/2+1.5,0,bz-1,1,1,ht,6,'#7a7e84','#9a9ea4');
 const lx2=FW*.35;for(const s of[-1.8,1.8])b.box(lx2+s,ht/2+1,bz-.8,.5,ht+2,.5,'#5a5e64');for(let y=3;y<ht;y+=3)b.box(lx2,y,bz-.8,3.6,.4,.4,'#6a6e74');
 b.rst()}
/* ---------------- out front: the pad, the mat, planters, the walk ---------------- */
function storeFronts(M){let walks=0;for(const m of STORES){if(!m.bays.length)continue;const F=storeFrame(m);
 for(const B of m.bays){const lx=B.lx,pw=Math.min(B.bw*.7,(B.kind==='grocery'?34:22)),p0=F.wp(lx,F.FD/2+7),dir=[F.wp(lx,F.FD/2+20)[0]-p0[0],F.wp(lx,F.FD/2+20)[1]-p0[1]].map(v=>v/13);
  opAt(M,p0[0],p0[1],q=>{q.xf(F.cx,0,F.cz,0,F.ry,0);q.box(lx,.12,F.FD/2+7,pw,.24,14,'#b8b4aa','#cfcbc2');q.box(lx,.28,F.FD/2+3,(B.kind==='grocery'?16:9),.1,4,'#5a4a3a','#7a5a40');
   for(const s of[-1,1]){const px=lx+s*(pw/2+3);q.box(px,2.4,F.FD/2+4,5,4.8,5,'#8a7a6a','#9a8a7a');q.sph(px,6.4,F.FD/2+4,3.4,3,3.4,6,4,'#3a8a3a','#58a848')}q.rst()});
  for(const s of[-1,1]){const p=F.wp(lx+s*(pw/2+3),F.FD/2+4);solid(M,p[0]-2.5,p[1]-2.5,5,5,true)}
  if(B.kind==='grocery'){const c=F.wp(lx+pw/2+16,F.FD/2+12);solid(M,c[0]-8,c[1]-5,16,10,true);opAt(M,c[0],c[1],q=>{q.xf(c[0],0,c[1],0,F.ry,0);for(let i=0;i<3;i++)q.box(-5+i*5,4,0,4,6,8,'#a8acb0','#c8ccd0');q.box(0,1,-5,16,2,.6,'#58a848');q.rst()})}
  /* the walk: straight out to the sidewalk, the lot or the street */
  let end=null;for(let t=14;t<150;t+=3){const x=p0[0]+dir[0]*t,y=p0[1]+dir[1]*t,c=M.cell(x,y);if(c===1||c===2||c===4){end=t;break}if(mapBlocked(M,x,y,2))break}
  if(end&&end>16){const a=F.wp(lx,F.FD/2+14),L=end-7,mid=[a[0]+dir[0]*L/2,a[1]+dir[1]*L/2];opAt(M,mid[0],mid[1],q=>{q.xf(mid[0],0,mid[1],0,F.ry,0);q.box(0,.1,0,10,.2,L,'#c4c0b6','#d4d0c6');q.rst()});walks++}}}
 /* a front that faces lawn: find the nearest pavement on foot and lay a sidewalk to it */
 for(const m of STORES)for(const B of m.bays){const F=storeFrame(m),q=F.wp(B.lx,F.FD/2+14),P=storePath(M,q[0],q[1],45);if(!P||P.length<3)continue;
  for(const j of P)for(const k of[j,j+1,j+M.cols,j+M.cols+1])if(M.cg[k]===0||M.cg[k]===3)M.cg[k]=2;B.walk=P.length;walks++}
 M.storeWalks=walks}
/* on foot from (x,y) to the nearest street, sidewalk or lot: the cells along the way (empty if already there), or null */
function storePath(M,x,y,maxN){const cols=M.cols,s=((y/MCELL)|0)*cols+((x/MCELL)|0),paved=v=>v===1||v===2||v===4;if(paved(M.cg[s]))return[];
 const from=new Map([[s,-1]]),q=[s];let n=0;while(q.length&&n<maxN*maxN*4){const j=q.shift();n++;const c=j%cols,r=(j/cols)|0;
  if(Math.abs(c-(s%cols))>maxN||Math.abs(r-((s/cols)|0))>maxN)continue;
  for(const k of[j-1,j+1,j-cols,j+cols]){if(from.has(k)||k<0||k>=M.cg.length)continue;const kx=(k%cols+.5)*MCELL,ky=(((k/cols)|0)+.5)*MCELL;if(mapBlocked(M,kx,ky,2))continue;from.set(k,j);
   if(paved(M.cg[k])){const P=[];let t=j;while(t!==-1){P.push(t);t=from.get(t)}return P}q.push(k)}}
 return null}
/* ---------------- parking lots: the trace left holes of lawn in some; pave them ---------------- */
function storeLots(M){const cols=M.cols,rows=M.rows,cg=M.cg,seen=new Uint8Array(cols*rows);let filled=0;
 for(let i=0;i<cols*rows;i++){if(seen[i]||cg[i]!==0)continue;const q=[i],comp=[];seen[i]=1;let edgeOk=true,touchesLot=false;
  while(q.length&&comp.length<120){const j=q.pop();comp.push(j);const c=j%cols,r=(j/cols)|0;if(c===0||r===0||c===cols-1||r===rows-1){edgeOk=false}
   for(const k of[j-1,j+1,j-cols,j+cols]){if(k<0||k>=cols*rows||seen[k])continue;const v=cg[k];if(v===0){seen[k]=1;q.push(k)}else if(v===4)touchesLot=true;else if(v!==1)edgeOk=false}}
  if(q.length||!edgeOk||!touchesLot||comp.length>90)continue;
  /* lawn walled in by lot (and street) on every side, and small: lot */
  for(const j of comp){cg[j]=4;filled++}}
 M.lotFill=filled;return filled}
/* the places to get up to, for move.js */
function storePerches(M,c){const L=[];for(const m of STORES){if(Math.abs(m.x+m.w/2-c.x)>m.w/2+40||Math.abs(m.y+m.h/2-c.y)>m.h/2+40)continue;
  for(const B of m.bays){const R=B.awning&&B.awning.rect;if(!R)continue;L.push({x:clamp(c.x,R[0],R[2]),y:clamp(c.y,R[1],R[3]),h:B.awning.h,perch:'awning',surf:{rect:R},reach:14})}
  if(m.ladder&&m.roof&&Math.hypot(m.ladder.x-c.x,m.ladder.y-c.y)<14){const R=m.roof.rect;L.push({x:clamp(m.ladder.x,R[0],R[2]),y:clamp(m.ladder.y,R[1],R[3]),h:m.roof.h,perch:'roof',surf:{rect:R},reach:18})}}
 return L}
