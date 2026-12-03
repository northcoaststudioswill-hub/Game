/* =====================================================================
   OUTDOOR CAT — the two maps
   HOME: Will and Erin's back yard (Marcus is over the east fence).
   CITY: the neighborhood, traced from Will's own map screenshot
   (tools/mapgen.py -> src/mapdata.js): the real streets, parks and
   house footprints, with home under the blue dot. See buildCity.

   The simulation is flat (x across, y down the map = z in the picture),
   in Rootdeep's units. Every map is a list of boxes you bump into,
   things you can search, places animals start, and a list of drawing
   steps that are baked into one mesh when the game boots.
   ===================================================================== */
'use strict';
const W=320,H=260; /* the yard; also what the shared input layer calls the play area */
function seeded(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function mkMap(w,h,base){return{w,h,base,cars:[],trees:[],blds:[],solids:[],bushes:[],cont:[],spawns:[],ext:[],lamps:[],bowls:[],paint:[],ops:[],quest:{},names:[]}}
const GRASS='#5c9a3e',WALK='#a8a498',ROAD='#484850',LOT='#5a5a62',ALLEY='#3e3c44',DIRT='#8a7450',PARK='#3aa05a',PATH='#c8b080',WATER='#3a88c8',STONE='#b0a8a0',SOIL='#5a3c24';
function paint(M,x,y,w,h,c){M.paint.push({x,y,w,h,c})}
/* a drawing step that knows where it is, so the map can be baked in tiles and only nearby tiles drawn */
function opAt(M,x,y,fn){fn.at=[x,y];M.ops.push(fn)}
function solid(M,x,y,w,h,low){M.solids.push({x,y,w,h,low:!!low})}
function cont(M,kind,x,y,ry){const c={kind,x,y,ry:ry||0,id:M.cont.length};M.cont.push(c);return c}
function spawn(M,kind,x,y){M.spawns.push({kind,x,y})}

/* ---- pieces ---- */
/* a building is its own mesh, so it can turn to glass when the cat walks behind it */
function bld(M,x,y,w,h,ht,fn){M.blds.push({x,y,w,h,ht,fn,roof:M._roof||null,poly:M._poly||null});M._roof=null;M._poly=null}
function house(M,x,y,w,h,wall,roof,trim,ht){ht=ht||34;solid(M,x,y,w,h);
 /* where the windows are, so they can light up after dark */
 const win=w>=44?[[x+w*.2,ht*.56,y+h+1.4],[x+w*.8,ht*.56,y+h+1.4]]:[[x+w/2,9,y+h+1.4]];
 bld(M,x,y,w,h,ht+18,b=>{const cx=x+w/2,cz=y+h/2;b.box(cx,ht/2,cz,w,ht,h,shade(wall,.8),wall);
  b.box(cx,ht+2.5,cz,w+6,5,h+6,shade(roof,.75),roof);b.box(cx,ht+8,cz,w*.72,6,h*.66,shade(roof,.9),shade(roof,1.15));b.box(cx,ht+13,cz,w*.4,5,h*.3,roof,shade(roof,1.25));
  /* the side you can see: door, windows, a step */
  const z=y+h+.5;b.box(cx,8,z,8,16,1.2,shade(trim,.7),trim);b.box(cx+2.4,8,z+.7,1,1,.6,'#ffd94d');b.box(cx,1,z+3,12,2,6,STONE);
  if(w>=44)for(const wx of[x+w*.2,x+w*.8]){b.box(wx,ht*.56,z,12,10,1,'#fff8e0');b.box(wx,ht*.56,z+.4,9.6,7.6,.6,'#8ac8e8','#d8f0ff');b.box(wx,ht*.56,z+.8,.8,7.6,.4,'#fff8e0')}
  b.box(x+w*.75,ht+17,cz-h*.1,6,12,6,'#8a4a3a','#a86050')});M.blds[M.blds.length-1].win=win}
/* ---------- a house as the map has it: its real footprint, turned to face the street it is on ----------
   face: 0 south, 1 north, 2 east, 3 west (which way the front door looks, on the map). kind: house, garage, shed.
   Front walk, driveway and mailbox run from the front to the street. */
const WALLS=['#ece6da','#d8cdb8','#c8ccd0','#e8dcb0','#b8c8d8','#c0c8b0','#d8c0b0','#f4f0e8','#a8b8c0','#c07a62','#d0c0a0','#b0a898'];
const ROOFS=['#4a4a50','#5a4a40','#3a3a40','#6a5a50','#4a5060','#5a6058','#7a3a30','#5a5248'];
const DOORS=['#2a4a6a','#7a2a2a','#2a5a3a','#3a3a3a','#8a6a3a','#f0f0f0','#c84a3a','#3a3a6a'];
const CONC='#c8c4bc',PATHC='#b8b0a4';
function houseD(M,x,y,w,h,face,rnd,kind,pal){const cx=x+w/2,cz=y+h/2,ry=[0,Math.PI,Math.PI/2,-Math.PI/2][face],sy=Math.sin(ry),cy=Math.cos(ry);
 const FW=face<2?w:h,FD=face<2?h:w,F2=FD/2,W2=FW/2,wp=(lx,lz)=>[cx+cy*lx+sy*lz,cz-sy*lx+cy*lz],dir=[[0,1],[0,-1],[1,0],[-1,0]][face];
 const wall=pal?pal[0]:WALLS[(rnd()*WALLS.length)|0],roof=pal?pal[1]:ROOFS[(rnd()*ROOFS.length)|0],trim=pal?pal[2]:DOORS[(rnd()*DOORS.length)|0];
 const ht=kind==='shed'?12:kind==='garage'?15:(FW>62||FD>62)&&rnd()<.35?34:24,rh=Math.min(FW,FD)*(kind==='house'?.3:.24)+3,o=kind==='house'?3:1.5,hip=kind==='house'&&rnd()<.35;
 const garage=kind==='garage'||(kind==='house'&&FW>=44&&rnd()<.55),gx=garage?(kind==='garage'?0:(rnd()<.5?-1:1)*(W2-11)):0,dx=kind==='house'?(garage?-Math.sign(gx)*Math.min(W2*.35,W2-10):(rnd()-.5)*W2*.6):0;
 solid(M,x,y,w,h);M._roof=roof;
 bld(M,x,y,w,h,ht+rh+4,b=>{b.xf(cx,0,cz,0,ry,0);
  b.box(0,ht/2,0,FW,ht,FD,shade(wall,.82),wall);b.box(0,1.1,0,FW+.6,2.2,FD+.6,'#8a8680');
  /* roof: a gable or a hip, ridge along the longer side */
  const along=FW>=FD*.8,L=(along?FW:FD)/2,Fh=(along?FD:FW)/2,R=(u,v,w2)=>along?[u,v,w2]:[w2,v,-u],rc=shade(roof,.8),rc2=roof;
  const Lr=hip?Math.max(1,L-Fh*.9):L+o;
  b.quad(R(-L-o,ht,Fh+o),R(L+o,ht,Fh+o),R(Lr,ht+rh,0),R(-Lr,ht+rh,0),rc,rc,rc2,rc2);
  b.quad(R(L+o,ht,-Fh-o),R(-L-o,ht,-Fh-o),R(-Lr,ht+rh,0),R(Lr,ht+rh,0),rc,rc,rc2,rc2);
  if(hip){b.quad(R(L+o,ht,Fh+o),R(L+o,ht,-Fh-o),R(Lr,ht+rh,0),R(Lr,ht+rh,0),rc,rc,rc2,rc2);b.quad(R(-L-o,ht,-Fh-o),R(-L-o,ht,Fh+o),R(-Lr,ht+rh,0),R(-Lr,ht+rh,0),rc,rc,rc2,rc2)}
  else{const wc=shade(wall,.9);b.quad(R(L,ht,Fh),R(L,ht,-Fh),R(L,ht+rh,0),R(L,ht+rh,0),wc,wc,wall,wall);b.quad(R(-L,ht,-Fh),R(-L,ht,Fh),R(-L,ht+rh,0),R(-L,ht+rh,0),wc,wc,wall,wall)}
  /* the underside of the eaves, so the roof does not look like paper from low down */
  b.quad(R(-L-o,ht-.01,-Fh-o),R(L+o,ht-.01,-Fh-o),R(L+o,ht-.01,Fh+o),R(-L-o,ht-.01,Fh+o),shade(roof,.5));
  if(kind==='house'&&rnd()<.45)b.box(W2*(rnd()<.5?-.3:.3),ht+rh*.55,-F2*.2,3.6,rh+5,3.6,'#7a4a3a','#9a6050');
  const z=F2+.45;
  if(kind==='shed'){b.box(0,6,z,6,11,.6,shade(wall,.6),shade(wall,.7));return}
  /* garage door with its panel lines */
  if(garage){b.box(gx,7,z,18,13,.6,'#c8c8c0','#e8e8e0');for(let k=1;k<4;k++)b.box(gx,k*3.4,z+.35,17.6,.4,.3,'#a8a8a0')}
  if(kind==='garage')return;
  /* front door, step, porch */
  b.box(dx,8,z,7,15,.8,shade(trim,.75),trim);b.box(dx+2.2,8,z+.6,.9,.9,.5,'#ffd94d');b.box(dx,.8,z+2.6,11,1.6,5,'#b8b4ac');
  if(rnd()<.4){b.box(dx,1.2,z+4.5,18,2.4,9,'#a8a49c');for(const s2 of[-1,1])b.box(dx+s2*8,8,z+8,1.4,14,1.4,'#f0ece4');b.box(dx,15.5,z+4.6,20,1.4,10.4,shade(roof,.85),roof)}
  /* windows: front (not over the door or garage), sides, back */
  const wy=ht>28?ht*.36:ht*.56,fwin=[];for(const u of[-.38,0,.38]){const wx=u*FW;if(Math.abs(wx-dx)<11||(garage&&Math.abs(wx-gx)<15)||Math.abs(wx)>W2-6)continue;fwin.push(wx)}
  const W=(px,pz,ax)=>{const s3=ax?[.8,9,11]:[11,9,.8],g3=ax?[.5,7,9]:[9,7,.5];b.box(px,wy,pz,...s3,'#f8f4ec');b.box(px+(ax?Math.sign(px)*.35:0),wy,pz+(ax?0:Math.sign(pz)*.35),...g3,'#7aa8c8','#c8e4f4')};
  for(const wx of fwin)W(wx,z,false);
  if(ht>28)for(const wx of fwin){const b2=b;b2.box(wx,ht*.72,z,11,9,.8,'#f8f4ec');b2.box(wx,ht*.72,z+.35,9,7,.5,'#7aa8c8','#c8e4f4')}
  for(const s2 of[-1,1])W(s2*(W2+.45),0,true);for(const u of[-.25,.25])W(u*FW,-F2-.45,false);
  /* the finishing touches, chosen by where the house is (not by the town's dice) */
  {const h0=hh(x,y,11),h1=hh(x,y,12),h2=hh(x,y,13),h3=hh(x,y,14),tr='#f4f0e8';
   b.box(0,ht-.6,F2+.4,FW+1,1.2,.6,tr,tr);
   if(along)b.box(0,ht+rh+.3,0,2*Lr+1.2,1,2.2,shade(roof,.55),shade(roof,.7));else b.box(0,ht+rh+.3,0,2.2,1,2*Lr+1.2,shade(roof,.55),shade(roof,.7));
   const shc=['#2a4a3a','#3a3a48','#6a2a2a','#2a3a5a','#f0ece4','#4a3a2a'][(h1*6)|0];
   for(const wx of fwin){if(h0<.6)for(const sx of[-1,1])b.box(wx+sx*7.4,wy,z+.25,2.8,9.6,.6,shade(shc,.85),shc);
    if(h2<.4){b.box(wx,wy-6.2,z+1.4,11,2.4,2.6,'#8a5a3a','#a87a48');for(let i=0;i<2;i++)b.box(wx-2+i*4,wy-4.4,z+1.4,2.4,1.8,1.8,['#f070a8','#f8e070','#e84a4a','#ffffff'][(i+((h2*40)|0))%4])}}
   b.box(dx+6,12,z+.6,1.4,2.2,1.2,'#3a3a3a');b.box(dx+6,12,z+1.1,1,1.6,.4,'#ffe9a0');
   if(h3<.6){const spots=[];for(let u=-W2+6;u<=W2-6;u+=9){if(Math.abs(u-dx)<8||(garage&&Math.abs(u-gx)<12))continue;spots.push(u)}
    if(spots.length){const lo=Math.min(...spots)-4,hi=Math.max(...spots)+4;b.box((lo+hi)/2,.35,z+4,hi-lo,.7,6,'#4a3020','#5a3c24')}
    spots.filter((u,i)=>i===0||i===spots.length-1||i===(spots.length>>1)).forEach((u,i)=>{if((i+((h3*10)|0))%3===2){b.box(u-1.2,2.4,z+3.8,1.8,1.8,1.8,'#f070a8');b.box(u+1.2,2.4,z+4.2,1.8,1.8,1.8,'#f8e070')}else b.box(u,3,z+4,7,5.6,5,'#2a6a2c','#5ab048')})}}});
 const B=M.blds[M.blds.length-1];B.win=[];
 if(kind==='house'){const wy=ht>28?ht*.36:ht*.56;for(const u of[-.38,0,.38]){const wx=u*FW;if(Math.abs(wx-dx)<11||(garage&&Math.abs(wx-gx)<15)||Math.abs(wx)>W2-6)continue;const q=wp(wx,F2+1.4);B.win.push([q[0],wy,q[1]])}
  if(!B.win.length){const q=wp(dx,F2+1.4);B.win.push([q[0],9,q[1]])}}
 if(kind==='shed')return;
 /* out to the street: how far is it straight out the front? */
 const reach=(lx)=>{const s0=wp(lx,F2);for(let t=2;t<170;t+=3){const c=M.cell(s0[0]+dir[0]*t,s0[1]+dir[1]*t);if(c===1)return t;if(c===3||c===4||c===5)return 0}return 0};
 const rect=(lx0,lz0,lx1,lz1,col,y)=>{const a=wp(lx0,lz0),c=wp(lx1,lz1),X0=Math.min(a[0],c[0]),X1=Math.max(a[0],c[0]),Z0=Math.min(a[1],c[1]),Z1=Math.max(a[1],c[1]);
  opAt(M,(X0+X1)/2,(Z0+Z1)/2,b=>b.quad([X0,y,Z1],[X1,y,Z1],[X1,y,Z0],[X0,y,Z0],col))};
 if(garage){const L2=reach(gx);if(L2>6){rect(gx-10,F2,gx+10,F2+L2,CONC,.3);const dv={a:wp(gx,F2+24),b:wp(gx,F2+L2+14),dir:dir,parked:false};if(L2>40)(M.drives||(M.drives=[])).push(dv);
   if(L2>58&&rnd()<.4){dv.parked=true;const a=wp(gx,F2+8+23),cw=face<2?22:46,ch=face<2?46:22,X=a[0]-cw/2,Y=a[1]-ch/2;if(!mapBlocked(M,a[0],a[1],12))car(M,X,Y,['#c03a3a','#3a6ac0','#e8e0d0','#3a8a5a','#e8b030','#888a90','#2a2a30'][(rnd()*7)|0],face>=2)}}}
 if(kind==='house'){const L3=reach(dx);if(L3>6){rect(dx-2.6,F2+5,dx+2.6,F2+L3,PATHC,.28);
   if(L3>24&&hh(x,y,15)<.7)for(let lz=F2+8;lz<F2+L3-6;lz+=12){const q1=wp(-W2+1,lz+3),q2=wp(W2-1,lz+3),q3=wp(0,lz+3);if(M.cell(q1[0],q1[1])!==0||M.cell(q2[0],q2[1])!==0||M.cell(q3[0],q3[1])!==0)break;rect(-W2+1,lz,W2-1,lz+6,'#589339',.06)}
   /* a mailbox where the walk meets the street */
   const m=wp(dx+6,F2+L3-6);opAt(M,m[0],m[1],b=>{b.box(m[0],4,m[1],1,8,1,'#5a4a3a');b.box(m[0],8.6,m[1],3,2.6,4.4,'#3a3a40','#5a5a62');b.box(m[0]+1.7,9.4,m[1],.3,2.6,.8,'#e84a4a')})}}}
function shop(M,x,y,w,h,wall,awn,ht){ht=ht||42;solid(M,x,y,w,h);
 bld(M,x,y,w,h,ht+4,b=>{const cx=x+w/2,cz=y+h/2,z=y+h+.5;b.box(cx,ht/2,cz,w,ht,h,shade(wall,.75),wall);b.box(cx,ht+1.5,cz,w+3,3,h+3,shade(wall,.55));
  b.box(cx,13,z,w*.74,18,1,'#2a3a4a','#8ac8e8');b.box(cx-w*.3,10,z+.3,8,20,1,shade(awn,.6));
  b.xf(cx,26,z+5,.5,0,0).box(0,0,0,w*.86,1.4,12,shade(awn,.8),awn).rst();
  for(let i=0;i<4;i++)b.box(x+w*(.2+i*.2),ht-8,z,8,7,.8,'#1c2430','#506070')})}
function fenceH(M,x0,x1,y,gaps,col,ht){gaps=(gaps||[]).slice().sort((a,b)=>a[0]-b[0]);let x=x0;const seg=[];
 for(const g of gaps){if(g[0]>x)seg.push([x,g[0]]);x=g[1]}if(x<x1)seg.push([x,x1]);
 for(const s of seg){solid(M,s[0],y-1.5,s[1]-s[0],3);M.solids[M.solids.length-1].fence=1;(M.fences||(M.fences=[])).push({x0:s[0],y0:y,x1:s[1],y1:y,ht:ht||12});M.ops.push(b=>{const c=col||'#e8e0d0',h2=ht||12;b.box((s[0]+s[1])/2,h2*.55,y,s[1]-s[0],h2*.7,1.2,shade(c,.8),c);
   for(let px=s[0];px<=s[1]+.1;px+=Math.max(10,(s[1]-s[0])/Math.max(1,Math.round((s[1]-s[0])/22))))b.box(px,h2/2,y,2,h2,2,shade(c,.7),c)})}}
function fenceV(M,x,y0,y1,gaps,col,ht){gaps=(gaps||[]).slice().sort((a,b)=>a[0]-b[0]);let y=y0;const seg=[];
 for(const g of gaps){if(g[0]>y)seg.push([y,g[0]]);y=g[1]}if(y<y1)seg.push([y,y1]);
 for(const s of seg){solid(M,x-1.5,s[0],3,s[1]-s[0]);M.solids[M.solids.length-1].fence=1;(M.fences||(M.fences=[])).push({x0:x,y0:s[0],x1:x,y1:s[1],ht:ht||12});M.ops.push(b=>{const c=col||'#e8e0d0',h2=ht||12;b.box(x,h2*.55,(s[0]+s[1])/2,1.2,h2*.7,s[1]-s[0],shade(c,.8),c);
   for(let pz=s[0];pz<=s[1]+.1;pz+=Math.max(10,(s[1]-s[0])/Math.max(1,Math.round((s[1]-s[0])/22))))b.box(x,h2/2,pz,2,h2,2,shade(c,.7),c)})}}
/* a number from 0 to 1 that only depends on where a thing is: variety without touching the town's dice */
const hh=(a,b,k)=>{const s=Math.sin(a*127.1+b*311.7+(k||0)*74.7)*43758.5453;return s-Math.floor(s)};
const tint=(c,k)=>shade(c,k);
function tree(M,x,y,s,pine){s=s||1;solid(M,x-4,y-4,8,8);M.trees.push({x,y,s,pine:!!pine});const v=hh(x,y),g=.88+hh(y,x)*.24,k=hh(x,y,3);opAt(M,x,y,b=>{
  if(pine){b.cyl(x,0,y,3.2*s,2.2*s,22*s,6,'#5a3a20','#7a5230');const P=k<.5;b.cyl(x,10*s,y,17*s,0,24*s,7,tint('#1c5a30',g),tint('#3c8a48',g));b.cyl(x,22*s,y,13*s,0,22*s,7,tint('#226a38',g),tint('#4ca058',g));if(P)b.cyl(x,34*s,y,8*s,0,18*s,7,tint('#226a38',g),tint('#56aa60',g));return}
  if(v<.14){/* a birch: white bark, light leaves */b.cyl(x,0,y,2.4*s,1.6*s,30*s,6,'#e8e4dc','#f8f4ec');for(let i=0;i<4;i++)b.box(x,6*s+i*6*s,y+2.2*s,2.4*s,1*s,.4,'#3a3a3a');
   b.sph(x,36*s,y,12*s,15*s,12*s,8,6,tint('#5a9a3a',g),tint('#a8e070',g));b.sph(x+5*s,44*s,y+2*s,8*s,9*s,8*s,7,5,tint('#6aa840',g),tint('#b8f080',g));return}
  if(v<.26){/* a poplar: tall and narrow */b.cyl(x,0,y,2.6*s,1.8*s,16*s,6,'#5a3a20','#7a5230');b.sph(x,36*s,y,9*s,26*s,9*s,8,6,tint('#2a6a2c',g),tint('#5ab048',g));return}
  b.cyl(x,0,y,3.2*s,2.2*s,22*s,6,'#5a3a20','#7a5230');
  let c1='#2c7028',c2='#68c850',c3='#80e060';if(v<.34){c1='#a85a28';c2='#e8a040';c3='#f8c060'}else if(v<.4){c1='#4a8a3a';c2='#9ad060';c3='#f8b8d0'}
  if(v<.6){/* a round maple */b.sph(x,32*s,y,19*s,15*s,18*s,8,5,tint(c1,g),tint(c2,g));b.sph(x+7*s,40*s,y-4*s,11*s,9*s,11*s,7,5,tint(c1,g*1.08),tint(c3,g));b.sph(x-8*s,39*s,y+5*s,10*s,8*s,10*s,7,5,tint(c1,g),tint(c2,g))}
  else{b.sph(x,32*s,y,17*s,14*s,16*s,8,6,tint(c1,g),tint(c2,g));b.sph(x+8*s,41*s,y-3*s,10*s,9*s,10*s,7,5,tint('#3c8840',g),tint(c3,g));b.sph(x-9*s,38*s,y+4*s,9*s,8*s,9*s,7,5,tint(c1,g),tint('#60c048',g))}
  if(v>=.34&&v<.4)for(let i=0;i<10;i++){const a=i*2.4;b.box(x+Math.cos(a)*15*s,30*s+(i%3)*5*s,y+Math.sin(a)*15*s,2*s,2*s,2*s,'#f8a8c8','#ffd8e8')}})}
function bush(M,x,y,r){r=r||12;M.bushes.push({x,y,r});const g=.86+hh(x,y,5)*.26,fl=hh(y,x,6);opAt(M,x,y,b=>{b.sph(x,r*.5,y,r,r*.72,r*.9,7,5,tint('#1c5a24',g),tint('#4ca83c',g));b.sph(x+r*.6,r*.4,y+r*.3,r*.6,r*.5,r*.6,6,4,tint('#226a2c',g),tint('#58b848',g));b.sph(x-r*.55,r*.42,y-r*.2,r*.62,r*.5,r*.6,6,4,tint('#1c5a24',g),tint('#44a038',g));
  if(fl<.3){const fc=['#f070a8','#f8e070','#ffffff','#e84a4a','#b090f0'][(fl*16|0)%5];for(let i=0;i<7;i++){const a=i*2.3;b.box(x+Math.cos(a)*r*.7,r*(.7+(i%2)*.2),y+Math.sin(a)*r*.6,2,2,2,fc)}}})}
function car(M,x,y,col,horiz){const w=horiz?46:22,h=horiz?22:46;solid(M,x,y,w,h);M.solids[M.solids.length-1].car=1;M.cars.push({x,y,w,h});
 opAt(M,x,y,b=>{const cx=x+w/2,cz=y+h/2;if(typeof carGeo==='function'){carGeo(b,col,(hh(x,y,21)*4)|0,1,1,{x:cx,z:cz,ry:horiz?1.5708:0});return}b.box(cx,6,cz,w,8,h,shade(col,.7),col);b.box(cx,13,cz,horiz?w*.56:w*.86,7,horiz?h*.86:h*.56,'#28303c','#8ab0c8');b.box(cx,17,cz,horiz?w*.5:w*.8,1.4,horiz?h*.8:h*.5,shade(col,.9),col);
  for(const[sx,sz]of[[-1,-1],[1,-1],[-1,1],[1,1]])b.box(cx+sx*(w/2-(horiz?8:0)),3,cz+sz*(h/2-(horiz?0:8)),horiz?8:3,6,horiz?3:8,'#18141c')})}
function lamp(M,x,y){M.lamps.push({x,y});opAt(M,x,y,b=>{b.cyl(x,0,y,1.6,1.1,40,5,'#2c3038','#50586a');b.box(x,41,y+3,3,2,9,'#2c3038');b.box(x,39.6,y+6,3.4,1.4,4,'#fff3b0')})}
function junk(M,x,y,w,h,rnd){solid(M,x,y,w,h);opAt(M,x,y,b=>{for(let i=0;i<5;i++){const s=8+rnd()*10;b.xf(x+rnd()*w,s*.4,y+rnd()*h,0,rnd()*3,rnd()*.4-.2).box(0,0,0,s*1.4,s*.8,s,['#6a5a48','#585a66','#7a4a3a','#4a5a4a'][i%4]).rst()}
  b.box(x+w/2,5,y+h/2,w*.8,10,h*.8,'#4a4238','#6a6050')})}
function table(M,x,y){solid(M,x-13,y-7,26,14,true);opAt(M,x,y,b=>{b.box(x,9,y,28,1.6,13,'#8a5a38','#b07848');b.box(x,5,y-10,28,1.4,5,'#7a4a28');b.box(x,5,y+10,28,1.4,5,'#7a4a28');
  for(const sx of[-10,10]){b.box(x+sx,4.5,y,2,9,22,'#6a4028')}})}

/* a house on its lot: front on the street, fenced yard behind with a gap, and a few things worth a look */
function lot(M,x,y,w,h,face,rnd,o){o=o||{};const hw=w-44,hh=66,hx=x+22,hy=face==='N'?y+18:y+h-hh-18;
 const pal=o.pal||[['#e8d8b8','#8a4a3a','#3a6a8a'],['#c8d8e0','#4a5a6a','#a03a3a'],['#e0c8a0','#5a6a3a','#6a4a2a'],['#d8c0d0','#5a4a6a','#2a6a5a'],['#f0e8d0','#a85a30','#2a4a6a']][(rnd()*5)|0];
 house(M,hx,hy,hw,hh,pal[0],pal[1],pal[2]);
 const yb=face==='N'?y+h-4:y+4,ys=face==='N'?hy+hh:hy,y0=Math.min(yb,ys),y1=Math.max(yb,ys);
 const gx=x+20+rnd()*(w-70);fenceH(M,x+3,x+w-3,yb,o.nogap?[]:[[gx,gx+28]]);fenceV(M,x+3,y0,y1);fenceV(M,x+w-3,y0,y1);
 const yardY=a=>face==='N'?lerp(hy+hh+14,y+h-16,a):lerp(y+16,hy-14,a),front=face==='N'?hy-8:hy+hh+8;
 if(!o.bare){
  cont(M,'can',hx-9,face==='N'?hy+10:hy+hh-10);
  if(rnd()<.55)cont(M,'pkg',hx+hw/2+14,face==='N'?hy-7:hy+hh+10);
  if(rnd()<.45)cont(M,'bin',hx+hw+9,face==='N'?hy+12:hy+hh-12);
  if(rnd()<.6)cont(M,'feeder',x+20+rnd()*(w-40),yardY(.3+rnd()*.5));
  if(rnd()<.35)M.bowls.push({x:hx+hw*.3,y:face==='N'?hy+hh+8:hy-8});
  tree(M,x+18+rnd()*(w-36),yardY(.25+rnd()*.6),.8+rnd()*.3,rnd()<.3);
  if(rnd()<.5)tree(M,x+18+rnd()*(w-36),yardY(.5+rnd()*.4),.7+rnd()*.3);
  bush(M,x+16+rnd()*(w-32),yardY(rnd()),10+rnd()*4);if(rnd()<.6)bush(M,x+14,front,9);
  if(rnd()<.5)spawn(M,'squirrel',x+w/2,yardY(.5))}
 return{hx,hy,hw,hh,front}}

/* ---------------- THE NEIGHBORHOOD ---------------- */
/* Traced from Will's own map screenshot by tools/mapgen.py into MAPDATA: every street, sidewalk, park and
   shop lot as ground rectangles, and every building footprint where it really stands (about 1,200 of
   them). 1 screenshot pixel = 6 units (a car is about 3 screenshot pixels wide, so a street fits two). Home is the house under the blue dot.
   What is IN the houses' yards and the parks (bins, trees, animals) is scattered here from a fixed seed,
   so it is the same every time; only the handful of named places are put down by hand. */
const MU=MAPDATA.unit,MCELL=MAPDATA.cell*MAPDATA.unit;
/* the north side of the main road (src/mapnorth.js) moved the screenshot down this many pixels: hand-placed spots below add it */
const NY=typeof MAPNORTH!=='undefined'?MAPNORTH.h:0,PY=v=>(v+NY)*MU;
/* street names, as lines in screenshot pixels. The shapes are real; the NAMES ARE MADE UP, at Will's word
   (cat and flower names; the plaza is named for the town). Rename freely. */
const STREETS=[['FAIRLOOK RD',0,322,585,0],['HOLLYHOCK AVE',575,187,1320,210],['NORTH POND DR',570,368,1320,365],['PEPPERMINT AVE',568,600,885,605],['SUNBEAM AVE',568,720,1320,735],
 ['CRICKET AVE',560,862,905,868],['SARDINE AVE',555,1003,1320,1018],['ROBIN AVE',552,1133,1320,1145],['ELDERBERRY AVE',550,1230,935,1240],['OWL DR',545,1355,920,1340],
 ['WHISKER ST',575,0,540,1400],['TABBY ST',432,180,425,535],['CALICO ST',300,180,297,935],['MARIGOLD AVE',0,528,565,540],['MITTENS ST',187,540,183,1005],['TUXEDO ST',85,540,78,1010],
 ['SPARROW LN',80,1008,360,1012],['SHADY LN',120,1125,385,1125],['MAPLE DR',70,1225,385,1225],['SANDBOX LN',30,1330,540,1338],
 ['WEST GROVE DR',930,380,885,600],['WEST GROVE DR',885,600,875,740],['WEST GROVE DR',875,740,910,860],['WEST GROVE DR',910,860,940,1010],['WEST GROVE DR',940,1010,945,1135],['WEST GROVE DR',945,1135,915,1400],
 ['SOUTH GROVE DR',1000,640,1250,570],['SOUTH GROVE DR',1250,570,1320,530],['SIAMESE ST',1250,570,1245,1010],['ELM DR',1010,1260,1320,1250],['PERSIAN ST',1140,0,1140,200]];

/* the strip south of the screenshot (src/mapext.js) brings its own invented street and place names */
const XNAMES=typeof MAPEXT!=='undefined'?MAPEXT:{streets:[],places:[]};
if(NY){for(const s of STREETS){s[2]+=NY;s[4]+=NY}}STREETS.push(...XNAMES.streets);
/* with src/streets.js the names run down the real streets' own centre lines */
if(typeof STREETMAP!=='undefined'){STREETS.length=0;for(const e of STREETMAP.edges)if(e[6]>=0){const p=e[3];for(let k=2;k<p.length;k+=2)STREETS.push([STREETMAP.names[e[6]],p[k-2],p[k-1],p[k],p[k+1]])}}
const PLACES=[['MARIGOLD PARK',240,540,475,795,3],['GROVE PARK',880,380,1320,1010,3],['FAIRLOOK PLAZA',585,0,960,160,4],['THE THRIFT STORE',440,40,585,150,4],['THE DRIVE-THRU',0,275,110,350,0]];if(NY){for(const p of PLACES){p[2]+=NY;p[4]+=NY}}PLACES.push(...XNAMES.places);
/* tennis courts: one fenced block on the map holds two or three courts side by side */
/* one pitch from OpenStreetMap: c centre, l length, w width (screenshot pixels), a the long side's angle; s the sport */
function pitch(M,p){const P_=v=>v*MU,cx=P_(p.c[0]),cz=P_(p.c[1]),L=P_(p.l),Wd=P_(p.w),ry=Math.atan2(Math.cos(p.a),Math.sin(p.a)),sp=p.s,
 S=sp==='tennis'?'#3a7088':sp==='pickleball'?'#3a6a5a':sp==='basketball'?'#a8584a':sp==='baseball'?'#6a9a48':'#4a8a7a',LN='#f0f0ec';
 opAt(M,cx,cz,b=>{b.xf(cx,0,cz,0,ry,0);const Q=(x0,z0,x1,z1,c,y)=>b.quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],c),w2=Wd/2,l2=L/2,ln=(x0,z0,x1,z1)=>Q(x0,z0,x1,z1,LN,.33);
  Q(-w2,-l2,w2,l2,S,.28);ln(-w2+2,-l2+2,w2-2,-l2+2.8);ln(-w2+2,l2-2.8,w2-2,l2-2);ln(-w2+2,-l2+2,-w2+2.8,l2-2);ln(w2-2.8,-l2+2,w2-2,l2-2);ln(-.4,-l2+2,.4,l2-2);
  if(sp==='tennis'||sp==='pickleball'){b.box(0,2.2,0,Wd-2,3.4,.4,'#e8e8e8','#202020');for(const s of[-1,1])b.box(s*(w2-.5),2.6,0,.8,5.2,.8,'#3a3a3a');ln(-w2+2,-l2*.45,w2-2,-l2*.45+.8);ln(-w2+2,l2*.45-.8,w2-2,l2*.45)}
  else if(sp==='basketball'){for(const s of[-1,1]){b.box(0,9,s*(l2-1),1,18,1,'#5a5a60');b.box(0,17,s*(l2-3),9,6,.6,'#f0f0f0');b.box(0,15,s*(l2-5.6),4,.5,4,'#e86020');ln(-6,s*(l2-14),6,s*(l2-14)+.8*s)}}
  else if(sp==='baseball'){b.quad([0,.3,-l2+6],[w2*.7,.3,-l2+6+w2*.7],[0,.3,-l2+6+w2*1.4],[-w2*.7,.3,-l2+6+w2*.7],'#a87a50')}});
 /* tennis and pickleball are fenced, with a gate */
 if(sp==='tennis'||sp==='pickleball'){const hx=Math.abs(Math.cos(p.a))>.7?L/2:Wd/2,hz=Math.abs(Math.cos(p.a))>.7?Wd/2:L/2,x=cx-hx-3,y=cz-hz-3,w=hx*2+6,h=hz*2+6,g=x+w/2;
  fenceH(M,x,x+w,y,[],'#5a6a60',18);fenceH(M,x,x+w,y+h,[[g-10,g+10]],'#5a6a60',18);fenceV(M,x,y,y+h,[],'#5a6a60',18);fenceV(M,x+w,y,y+h,[],'#5a6a60',18)}}
function courts(M,x,y,w,h){const longZ=h>=w*.75,n=Math.max(1,Math.round((longZ?w:h)/68)),S='#3a7088',S2='#4a8a7a',L='#f0f0ec';
 opAt(M,x+w/2,y+h/2,b=>{b.quad([x,.25,y+h],[x+w,.25,y+h],[x+w,.25,y],[x,.25,y],S2);
  for(let k=0;k<n;k++){const a0=(longZ?x:y)+k*((longZ?w:h)/n)+5,a1=a0+(longZ?w:h)/n-10,b0=(longZ?y:x)+6,b1=(longZ?y+h:x+w)-6,Q=(p0,p1,q0,q1,c,yy)=>longZ?b.quad([p0,yy,q1],[p1,yy,q1],[p1,yy,q0],[p0,yy,q0],c):b.quad([q0,yy,p1],[q1,yy,p1],[q1,yy,p0],[q0,yy,p0],c);
   Q(a0,a1,b0,b1,S,.3);const ln=(p0,p1,q0,q1)=>Q(p0,p1,q0,q1,L,.34);ln(a0,a1,b0,b0+.8);ln(a0,a1,b1-.8,b1);ln(a0,a0+.8,b0,b1);ln(a1-.8,a1,b0,b1);
   const m=(b0+b1)/2;ln(a0+4,a1-4,m-12-.4,m-12+.4);ln(a0+4,a1-4,m+12-.4,m+12+.4);ln((a0+a1)/2-.4,(a0+a1)/2+.4,m-12,m+12);
   /* the net, across the middle */
   if(longZ){b.box((a0+a1)/2,2.2,m,a1-a0+2,3.4,.4,'#e8e8e8','#202020');for(const s of[a0-1,a1+1])b.box(s,2.6,m,.8,5.2,.8,'#3a3a3a')}
   else{b.box(m,2.2,(a0+a1)/2,.4,3.4,a1-a0+2,'#e8e8e8','#202020');for(const s of[a0-1,a1+1])b.box(m,2.6,s,.8,5.2,.8,'#3a3a3a')}}});
 /* chain-link all round, a gate in the side facing the path */
 const g=(x+w/2);fenceH(M,x,x+w,y,[],'#5a6a60',18);fenceH(M,x,x+w,y+h,[[g-10,g+10]],'#5a6a60',18);fenceV(M,x,y,y+h,[[y+h/2-10,y+h/2+10]],'#5a6a60',18);fenceV(M,x+w,y,y+h,[],'#5a6a60',18)}
/* the park shelter: a roof on posts, picnic tables under it. The cat walks right through */
function pavilion(M,x,y,w,h,rnd){const cx=x+w/2,cz=y+h/2,ht=22,R='#6a4a3a';
 for(const[px,pz]of[[x+4,y+4],[x+w-4,y+4],[x+4,y+h-4],[x+w-4,y+h-4]])solid(M,px-1.5,pz-1.5,3,3);
 opAt(M,cx,cz,b=>{b.quad([x,.26,y+h],[x+w,.26,y+h],[x+w,.26,y],[x,.26,y],'#a8a49c');for(const[px,pz]of[[x+4,y+4],[x+w-4,y+4],[x+4,y+h-4],[x+w-4,y+h-4]])b.box(px,ht/2,pz,2.6,ht,2.6,'#5a3a24','#7a5230')});
 bld(M,x,y,w,h,ht+16,b=>{const o=5,X0=x-o,X1=x+w+o,Z0=y-o,Z1=y+h+o,top=ht+14,r1=shade(R,.8);
  b.quad([X0,ht,Z1],[X1,ht,Z1],[cx+w*.15,top,cz],[cx-w*.15,top,cz],r1,r1,R,R);b.quad([X1,ht,Z0],[X0,ht,Z0],[cx-w*.15,top,cz],[cx+w*.15,top,cz],r1,r1,R,R);
  b.quad([X1,ht,Z1],[X1,ht,Z0],[cx+w*.15,top,cz],[cx+w*.15,top,cz],r1,r1,R,R);b.quad([X0,ht,Z0],[X0,ht,Z1],[cx-w*.15,top,cz],[cx-w*.15,top,cz],r1,r1,R,R);
  b.quad([X0,ht-.02,Z0],[X1,ht-.02,Z0],[X1,ht-.02,Z1],[X0,ht-.02,Z1],'#3a2a20')});M.blds[M.blds.length-1].roofOnly=1;
 for(let i=0;i<2;i++)table(M,cx,y+h*(.32+i*.36))}
/* playground gear on a patch of mulch, as much as fits */
function playset(M,x,y,w,h,rnd){const cx=x+w/2,cz=y+h/2,big=w*h>4500;
 opAt(M,cx,cz,b=>{if(big||w>50){/* swings */const sx=x+w*.3,sz=y+h*.3;b.box(sx-12,13,sz,2,26,2,'#e84a5f');b.box(sx+12,13,sz,2,26,2,'#e84a5f');b.box(sx,26,sz,26,2,2,'#e84a5f');
   for(const o of[-6,6]){b.box(sx+o,17,sz,.5,18,.5,'#c8c8d0');b.box(sx+o,7.4,sz,5,1.2,3,'#303038')}}
  /* slide and its ladder */const lx=x+w*(big?.68:.5),lz=y+h*(big?.62:.5);b.box(lx,8,lz-6,8,1,8,'#ffd94d');for(const s of[-3.4,3.4])for(const t of[-3.4,3.4])b.box(lx+s,4,lz-6+t,1.2,8,1.2,'#58a8f8');
  b.xf(lx,4.6,lz+4,-.6,0,0).box(0,0,0,6,1,15,'#58a8f8','#8ad0ff').rst();for(let k=0;k<4;k++)b.box(lx,1+k*2,lz-11,6,.6,.8,'#58a8f8');
  if(big){const kx=x+w*.25,kz=y+h*.75;for(let k=0;k<3;k++)b.box(kx+k*6-6,5,kz,1,10,1,'#3aa858');b.box(kx,10,kz,14,1,1,'#3aa858');b.box(kx,5,kz,14,1,1,'#3aa858')}});
 solid(M,x+w*(big?.68:.5)-5,y+h*(big?.62:.5)-11,10,10,true)}
function playground(M,x,y){paint(M,x,y,130,100,'#d8c090');solid(M,x+28,y+22,34,10,true);solid(M,x+101,y+30,8,44,true);
 opAt(M,x+60,y+50,b=>{b.box(x+65,.3,y+50,130,.6,100,'#c8b080','#d8c090');b.box(x+20,13,y+27,4,26,4,'#e84a5f');b.box(x+36,13,y+27,4,26,4,'#e84a5f');b.box(x+28,26,y+27,22,2,10,'#ffd94d');b.xf(x+52,13,y+27,0,0,-.75).box(0,0,0,36,1.6,9,'#58a8f8','#8ad0ff').rst();
  b.box(x+105,22,y+32,3,44,3,'#58a8f8');b.box(x+105,22,y+72,3,44,3,'#58a8f8');b.box(x+105,43,y+52,3,3,44,'#58a8f8');for(const z of[y+44,y+60]){b.box(x+105,26,z,.6,34,.6,'#c8c8d0');b.box(x+105,9,z,8,1.4,5,'#e84a5f')}})}
/* a whole shop building from the strips the trace gives: its outline traced round the strips and straightened (no pixel
   steps on a slanted wall), walls stood up on it, a flat roof with a parapet */
function bldShape(M,o){const S=MCELL,x0=o.x,y0=o.y,cw=Math.round((o.X-o.x)/S)+2,ch=Math.round((o.Y-o.y)/S)+2,g=new Uint8Array(cw*ch);let ht=0,col=(o.S.find(b=>b.wallCol)||o.S[0]).wallCol||o.S[0].col;
 for(const b of o.S){ht=Math.max(ht,b.ht);const c0=Math.round((b.x-x0)/S)+1,r0=Math.round((b.y-y0)/S)+1,c1=c0+Math.round(b.w/S),r1=r0+Math.round(b.h/S);for(let r=r0;r<r1;r++)for(let c=c0;c<c1;c++)g[r*cw+c]=1}
 /* fill holes so only the outside is traced */
 {const out=new Uint8Array(cw*ch),q=[0];out[0]=1;while(q.length){const i=q.pop(),c=i%cw,r=(i/cw)|0;for(const j of[c>0?i-1:-1,c<cw-1?i+1:-1,r>0?i-cw:-1,r<ch-1?i+cw:-1])if(j>=0&&!out[j]&&!g[j]){out[j]=1;q.push(j)}}for(let i=0;i<cw*ch;i++)if(!out[i])g[i]=1}
 /* boundary edges, inside on the left, linked into loops */
 const E=new Map(),add=(ax,ay,bx,by)=>{E.set(ax+','+ay,[bx,by,ax,ay])};const at=(c,r)=>c>=0&&r>=0&&c<cw&&r<ch&&g[r*cw+c];
 for(let r=0;r<ch;r++)for(let c=0;c<cw;c++){if(!at(c,r))continue;if(!at(c,r-1))add(c+1,r,c,r);if(!at(c,r+1))add(c,r+1,c+1,r+1);if(!at(c-1,r))add(c,r,c,r+1);if(!at(c+1,r))add(c+1,r+1,c+1,r)}
 let best=[];const used=new Set();for(const k of E.keys()){if(used.has(k))continue;const L=[];let cur=k;for(let n=0;n<20000&&!used.has(cur);n++){used.add(cur);const e=E.get(cur);if(!e)break;L.push([e[2],e[3]]);cur=e[0]+','+e[1]}if(L.length>best.length)best=L}
 if(best.length<3)return;
 /* straighten: drop the corners a pixel step makes (Ramer-Douglas-Peucker on the closed loop) */
 const rdp=(P,eps)=>{if(P.length<3)return P;const[a,b]=[P[0],P[P.length-1]];let md=0,mi=0;const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;for(let i=1;i<P.length-1;i++){const d=Math.abs((P[i][0]-a[0])*dy-(P[i][1]-a[1])*dx)/l;if(d>md){md=d;mi=i}}
  return md>eps?rdp(P.slice(0,mi+1),eps).slice(0,-1).concat(rdp(P.slice(mi),eps)):[a,b]};
 let far=0,fi=0;for(let i=0;i<best.length;i++){const d=Math.hypot(best[i][0]-best[0][0],best[i][1]-best[0][1]);if(d>far){far=d;fi=i}}
 const shape=eps=>{let poly=rdp(best.slice(0,fi+1),eps).slice(0,-1).concat(rdp(best.slice(fi).concat([best[0]]),eps).slice(0,-1));
 poly=poly.map(p=>[x0+(p[0]-1)*S,y0+(p[1]-1)*S]);if(poly.length<3)return null;
 const inside=(x,y)=>{let k=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])k=!k}return k};
 /* the roof: ear clipping */
 const tris=[];{const V=poly.map((p,i)=>i);let area=0;for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length];area+=a[0]*b[1]-b[0]*a[1]}const ccw=area>0;
  const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),inT=(p,a,b,c)=>{const d1=cross(a,b,p),d2=cross(b,c,p),d3=cross(c,a,p);return ccw?(d1>0&&d2>0&&d3>0):(d1<0&&d2<0&&d3<0)};
  let guard=0;while(V.length>3&&guard++<4000){let cut=false;for(let i=0;i<V.length;i++){const a=poly[V[(i+V.length-1)%V.length]],b=poly[V[i]],c=poly[V[(i+1)%V.length]],cr=cross(a,b,c);if(ccw?cr<=0:cr>=0)continue;
    if(V.some(j=>j!==V[i]&&j!==V[(i+V.length-1)%V.length]&&j!==V[(i+1)%V.length]&&inT(poly[j],a,b,c)))continue;tris.push([a,b,c]);V.splice(i,1);cut=true;break}if(!cut)break}
  if(V.length===3)tris.push(V.map(i=>poly[i]))}
 let pa=0,ta=0;for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length];pa+=a[0]*b[1]-b[0]*a[1]}for(const[a,b,c]of tris)ta+=Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]));
 return{poly,tris,inside,ok:Math.abs(Math.abs(pa)-ta)<=Math.abs(pa)*.01,pa:Math.abs(pa)/2,ta:ta/2}};
 /* a coarse outline can cross itself (and the roof overlap): trace finer until the roof covers the footprint exactly once */
 let sh=null;for(const eps of[1.3,.8,.45,.01]){const t=shape(eps);if(t)sh=t;if(t&&t.ok)break}
 /* still crossing itself: the plain stepped outline of its cells, walls and roof (the roof then from the cells) */
 if(sh&&!sh.ok){const t=shape(0);if(t){t.ok=false;sh=t}}if(!sh)return;const{poly,tris,inside}=sh;
 const roofR=[];{const seen=new Uint8Array(cw*ch);for(let r=0;r<ch;r++)for(let c=0;c<cw;c++){const i=r*cw+c;if(!g[i]||seen[i])continue;let w=1;while(c+w<cw&&g[i+w]&&!seen[i+w])w++;let h=1;out:while(r+h<ch){for(let k=0;k<w;k++){const j=(r+h)*cw+c+k;if(!g[j]||seen[j])break out}h++}
  for(let y=0;y<h;y++)seen.fill(1,(r+y)*cw+c,(r+y)*cw+c+w);roofR.push([c,r,w,h])}}
 (M.shapeDbg||(M.shapeDbg=[])).push([sh.pa,sh.ok?sh.ta:roofR.reduce((a,q)=>a+q[2]*q[3]*S*S,0),poly.length,o.x,o.y]);
 M._poly=poly;bld(M,o.x,o.y,o.X-o.x,o.Y-o.y,ht+4,b=>{const wc=shade(col,.72);
  for(let i=0;i<poly.length;i++){const p=poly[i],q=poly[(i+1)%poly.length],mx=(p[0]+q[0])/2,mz=(p[1]+q[1])/2,ex=q[0]-p[0],ez=q[1]-p[1],l=Math.hypot(ex,ez)||1,nx=ez/l,nz=-ex/l;
   const outw=!inside(mx+nx*2,mz+nz*2),A=[p[0],0,p[1]],B=[q[0],0,q[1]],Cq=[q[0],ht,q[1]],Dp=[p[0],ht,p[1]],A2=[p[0],ht,p[1]],B2=[q[0],ht,q[1]],C2=[q[0],ht+2.4,q[1]],D2=[p[0],ht+2.4,p[1]];
   const k=1-Math.abs(nx)*.12;if(outw){b.quad(A,B,Cq,Dp,shade(col,.6*k),shade(col,.6*k),shade(col,k),shade(col,k));b.quad(A2,B2,C2,D2,shade(col,.5),shade(col,.5),shade(col,.55),shade(col,.55))}
   else{b.quad(B,A,Dp,Cq,shade(col,.6*k),shade(col,.6*k),shade(col,k),shade(col,k));b.quad(B2,A2,D2,C2,shade(col,.5),shade(col,.5),shade(col,.55),shade(col,.55))}
   if(l>40&&Math.abs(nz)>.5){const g0=.2,g1=.8,gy=9,gx0=p[0]+ex*g0+nx*.6,gz0=p[1]+ez*g0+nz*.6,gx1=p[0]+ex*g1+nx*.6,gz1=p[1]+ez*g1+nz*.6;const G1=[gx0,gy-6,gz0],G2=[gx1,gy-6,gz1],G3=[gx1,gy+6,gz1],G4=[gx0,gy+6,gz0];if(outw)b.quad(G1,G2,G3,G4,'#2a3a4a','#2a3a4a','#8ac8e8','#8ac8e8');else b.quad(G2,G1,G4,G3,'#2a3a4a','#2a3a4a','#8ac8e8','#8ac8e8')}}
  const rf=(o.S.find(b=>b.roofCol)||{}).roofCol,RC=rf?shade(rf,.92):'#7c7e82',RC2=rf||'#8c8e92';
  /* the roof from the building's own cells, merged into rectangles: covers the footprint exactly once, whatever its shape */
  if(sh.ok)for(const t of tris){let[a,c2,d]=t;const up=(c2[0]-a[0])*(d[1]-a[1])-(c2[1]-a[1])*(d[0]-a[0]);if(up>0){const s=c2;c2=d;d=s}b.quad([a[0],ht+.2,a[1]],[c2[0],ht+.2,c2[1]],[d[0],ht+.2,d[1]],[d[0],ht+.2,d[1]],RC,RC2,RC2,RC2)}
  else for(const q of roofR){const X0=x0+(q[0]-1)*S,Z0=y0+(q[1]-1)*S,X1=X0+q[2]*S,Z1=Z0+q[3]*S;b.quad([X0,ht+.2,Z1],[X1,ht+.2,Z1],[X1,ht+.2,Z0],[X0,ht+.2,Z0],RC,RC2,RC2,RC)}})}
function block(M,x,y,w,h,wall,ht){solid(M,x,y,w,h);bld(M,x,y,w,h,ht+4,b=>{const cx=x+w/2,cz=y+h/2,z=y+h+.4;b.box(cx,ht/2,cz,w,ht,h,shade(wall,.72),wall);b.box(cx,ht+2.5,cz,w-1.6,.3,h-1.6,'#707276','#8c8e92');b.box(cx,ht+1.2,cz,w+2,2.4,h+2,shade(wall,.5));
  if(w>36){b.box(cx,9,z,Math.min(w*.7,90),12,.8,'#2a3a4a','#8ac8e8');b.box(cx,19,z,Math.min(w*.8,110),3,1,shade(wall,.5))}})}
function buildCity(){const D=MAPDATA,M=mkMap(D.w*MU,D.h*MU,GRASS),rnd=seeded(11),P=v=>v*MU;M.gen=true;
 /* what the ground is, cell by cell: 0 grass 1 street 2 sidewalk 3 park 4 shop lot */
 const cols=M.cols=D.w/D.cell|0,rows=M.rows=D.h/D.cell|0,cg=M.cg=new Uint8Array(cols*rows);
 [['road',1],['walk',2],['park',3],['lot',4],['court',5],['dirt',6],['trail',7]].forEach(([k,v])=>{const L=D[k];for(let i=0;i<L.length;i+=4)for(let r=L[i+1];r<L[i+1]+L[i+3];r++)cg.fill(v,r*cols+L[i],r*cols+L[i]+L[i+2])});
 /* public OpenStreetMap detail on top (src/osmdata.js): woods, parking lots, the creek, park paths (paths cross the
    creek on footbridges). It never covers a street or sidewalk. 8 water, 9 woods. */
 /* sidewalks: the trace drew them as wide as its anti-aliasing; a real one is a couple of steps wide. Keep the two
    cells nearest the street, grass beyond */
 {const near=new Uint8Array(cols*rows);let q=[];for(let i=0;i<cols*rows;i++)if(cg[i]===1){near[i]=1;q.push(i)}
  for(let d=2;d<=3;d++){const nq=[];for(const i of q){const c=i%cols;for(const j of[i-1,i+1,i-cols,i+cols]){if(j<0||j>=cols*rows||near[j]||(j===i-1&&c===0)||(j===i+1&&c===cols-1))continue;if(cg[j]===2){near[j]=d;nq.push(j)}}}q=nq}
  for(let i=0;i<cols*rows;i++)if(cg[i]===2&&!near[i])cg[i]=0}
 if(typeof OSMDATA!=='undefined'){const O=OSMDATA,lay=(L,v,ok)=>{for(let i=0;i<L.length;i+=4)for(let r=L[i+1];r<L[i+1]+L[i+3];r++){if(r<0||r>=rows)continue;for(let c=Math.max(0,L[i]);c<Math.min(cols,L[i]+L[i+2]);c++){const k=r*cols+c;if(ok(cg[k]))cg[k]=v}}};
  lay(O.wood,9,g=>g===0||g===3);lay(O.lot,4,g=>g===0);lay(O.water,8,g=>g===0||g===3||g===9||g===6);lay(O.trail,7,g=>g===0||g===3||g===9||g===8)}
 /* what kind of street each street cell is (1 side street, 2 avenue, 3 main road, 4 highway) */
 M.rk=new Uint8Array(cols*rows);if(typeof STREETMAP!=='undefined')for(const k in STREETMAP.kind){const L=STREETMAP.kind[k];for(let i=0;i<L.length;i+=4)for(let r=L[i+1];r<L[i+1]+L[i+3];r++)for(let c=L[i];c<L[i]+L[i+2];c++){const j=r*cols+c;if(cg[j]===1)M.rk[j]=+k}}
 /* where the town ends, north of the shops on the north side of the main road: woods */
 if(NY){const L=MAPNORTH.wood;for(let i=0;i<L.length;i+=4)for(let r=L[i+1];r<L[i+1]+L[i+3];r++)for(let c=L[i];c<L[i]+L[i+2];c++){const k=r*cols+c;if(cg[k]===0)cg[k]=9}}
 const cell=M.cell=(x,y)=>x<0||y<0||x>=M.w||y>=M.h?1:cg[(y/MCELL|0)*cols+(x/MCELL|0)];
 const free=(x,y,r)=>!mapBlocked(M,x,y,r),ground=(x,y)=>{const c=cell(x,y);return c!==1};
 /* nearest open ground to where something is meant to go */
 const spot=(x,y,r,grass)=>{for(let d=0;d<260;d+=10)for(let a=0;a<(d?10:1);a++){const X=x+Math.cos(a*.628+d)*d,Y=y+Math.sin(a*.628+d)*d;if(free(X,Y,r)&&(grass?cell(X,Y)!==1&&cell(X,Y)!==2:ground(X,Y)))return[X,Y]}return[x,y]};
 const put=(kind,x,y)=>{if(free(x,y,5)&&ground(x,y))return cont(M,kind,x,y);return null};
 const dumpAt=(x,y)=>{solid(M,x-20,y-10,40,20);M.dumps.push([x,y]);return cont(M,'dump',x,y)};M.dumps=[];

 /* --- every building on the map --- */
 const PAL=[['#e8d8b8','#8a4a3a','#3a6a8a'],['#c8d8e0','#4a5a6a','#a03a3a'],['#e0c8a0','#5a6a3a','#6a4a2a'],['#d8c0d0','#5a4a6a','#2a6a5a'],['#f0e8d0','#a85a30','#2a4a6a'],['#d0d8c0','#6a3a3a','#3a3a5a']];
 const H=[];for(let i=0;i<D.houses.length;i+=4)H.push({x:P(D.houses[i])+1,y:P(D.houses[i+1])+1,w:P(D.houses[i+2])-2,h:P(D.houses[i+3])-2});
 const hpx=P(D.home[0]),hpy=P(D.home[1]);let home=H[0],bd=1e9;for(const h of H){const d=Math.hypot(h.x+h.w/2-hpx,h.y+h.h/2-hpy);if(d<bd){bd=d;home=h}}
 let mar=null;bd=1e9;for(const h of H){const dx=h.x-home.x,dy=Math.abs(h.y+h.h/2-home.y-home.h/2);if(dx>20&&dx<P(42)&&dy<P(10)&&dx<bd){bd=dx;mar=h}}
 /* every house, garage and shed on the map, facing its street */
 /* past the town limit (src/mapnorth.js) nothing is built: the old top edge cut some buildings in half there */
 const past=(x,y)=>NY&&y<(()=>{const E=MAPNORTH.edge,i=clamp(x/MU/8,0,E.length-1),k=Math.floor(i);return Math.min(NY,E[k]+(E[Math.min(E.length-1,k+1)]-E[k])*(i-k))})()*MU+4;
 M.H=H;M.homeH=home;M.marH=mar;H.forEach((h,i)=>{if(past(h.x+h.w/2,h.y+h.h*.6)){h.kind='gone';return}const a=D.houses[i*4+2]*D.houses[i*4+3],kind=h===home||h===mar?'house':a<70?'shed':a<130?'garage':'house';h.kind=kind;h.face=h===home||h===mar?0:D.faces[i]||0;
  const pal=h===home?['#f0e0a8','#30786c','#30a898']:h===mar?['#e8c8a0','#284878','#e88020']:null;
  const sh=typeof STREETMAP!=='undefined'&&h!==home&&h!==mar&&STREETMAP.shops.find(s=>s[2]==='h'&&s[3]===i);if(sh){h.kind='shop';shopFront(M,h.x,h.y,h.w,h.h,h.face,sh[1]);return}houseD(M,h.x,h.y,h.w,h.h,h===home||h===mar?0:D.faces[i]||0,rnd,kind,pal)});
 /* shops and big buildings: the strips of one building share one colour and one height, with roof units on top */
 const BL=[],SC=['#c8b8a8','#b8b0c0','#d0c4a8','#a8b0b8','#c8b090','#b8a8a0','#d8d0c0'];let bcol=SC[0],bht=30,bi=0;
 for(let i=0;i<D.blocks.length;i+=4){const k=i/4;if(k===D.bstart[bi]){bi++;bcol=SC[(rnd()*SC.length)|0];bht=28+((rnd()*3)|0)*6}
  const b={x:P(D.blocks[i]),y:P(D.blocks[i+1]),w:P(D.blocks[i+2]),h:P(D.blocks[i+3])};BL.push(b);if(past(b.x+b.w/2,b.y+b.h*.6)){b.gone=true;continue}solid(M,b.x,b.y,b.w,b.h);M.solids[M.solids.length-1].strip=b;b.col=bcol;b.ht=bht;
  /* a real place keeps its own colour (brick school, stone church) and height (see src/townlook.js) */
  {const sk=typeof STREETMAP!=='undefined'&&STREETMAP.shops.find(s=>s[2]==='b'&&s[3]===k);if(sk&&SHOPWALL[sk[1]]){b.wallCol=SHOPWALL[sk[1]];if(sk[1]==='school'){b.ht=Math.max(b.ht,40);b.roofCol='#5a6470'}if(sk[1]==='church'){b.ht=Math.max(b.ht,32);b.roofCol='#5a4440'}}}
  if(b.w*b.h>3000)opAt(M,b.x+b.w/2,b.y+b.h/2,q=>{for(let j=0;j<2;j++){const ux=b.x+b.w*(.3+j*.4),uz=b.y+b.h*.5;q.box(ux,bht+4+3,uz,9,6,7,'#a8acb0','#c8ccd0');q.box(ux,bht+4+6.2,uz,6,.6,4,'#606468')}})}
 /* the big buildings arrive as strips; group touching strips back into whole buildings (their outline boxes) */
 const BG=[];{const par=BL.map((_,i)=>i),f=i=>par[i]===i?i:(par[i]=f(par[i]));
  for(let i=0;i<BL.length;i++)for(let j=i+1;j<BL.length;j++){const a=BL[i],b=BL[j];if(a.gone||b.gone)continue;if(a.x<=b.x+b.w+3&&b.x<=a.x+a.w+3&&a.y<=b.y+b.h+3&&b.y<=a.y+a.h+3)par[f(i)]=f(j)}
  const g=new Map();BL.forEach((b,i)=>{if(b.gone)return;const r=f(i),o=g.get(r);if(!o)g.set(r,{x:b.x,y:b.y,X:b.x+b.w,Y:b.y+b.h,S:[b]});else{o.x=Math.min(o.x,b.x);o.y=Math.min(o.y,b.y);o.X=Math.max(o.X,b.x+b.w);o.Y=Math.max(o.Y,b.y+b.h);o.S.push(b)}});
  for(const o of g.values()){BG.push({x:o.x,y:o.y,w:o.X-o.x,h:o.Y-o.y});const nb=M.blds.length;storeShape(M,o);if(M.blds.length===nb)(M.shapeMiss||(M.shapeMiss=[])).push([o.x,o.y,o.X-o.x,o.Y-o.y,o.S.length])}}
 /* the parking lots: pave the little lawns the trace left walled in by lot */
 storeLots(M);
 townShops(M,H,BL,BG,rnd);for(let i=H.length-1;i>=0;i--)if(H[i].kind==='gone')H.splice(i,1);
 /* places kept clear of trees, cars and junk, so nothing grows over an exit or a mission item */
 const KEEP=[];const kept=(x,y,r)=>KEEP.some(k=>Math.hypot(k[0]-x,k[1]-y)<k[2]+r);
 const around=(b,r)=>[[b.x+b.w/2,b.y-r],[b.x+b.w/2,b.y+b.h+r],[b.x-r-4,b.y+b.h/2],[b.x+b.w+r+4,b.y+b.h/2],[b.x+b.w*.2,b.y-r],[b.x+b.w*.8,b.y+b.h+r]];
 M.home={x:home.x+home.w/2,y:home.y+home.h+12};M.homeRect=home;M.marRect=mar;
 /* --- the named places, put down by hand (screenshot pixels) --- */
 /* THE DRIVE-THRU on Fairlook Rd. Its building is under the map pin in the screenshot, so it is rebuilt here; the King has the bins. */
 {const[dx,dy]=spot(P(46),PY(312),60,true);solid(M,dx-44,dy-30,88,60);bld(M,dx-44,dy-30,88,60,50,b=>{b.box(dx,15,dy,88,30,60,'#d8c8a8','#f4ecd8');b.box(dx,32,dy,94,4,66,'#c8281c');b.box(dx,37,dy,70,6,44,'#a81c14','#d83828');b.box(dx,26,dy+30.6,88,3,1,'#ffc820');
   b.box(dx,12,dy+30.5,60,12,1,'#2a3a4a','#8ac8e8');b.box(dx,46,dy,5,14,5,'#ffc820');b.box(dx,54,dy,18,7,3,'#ffc820','#ffe060')});
  const[kx,ky]=spot(dx+110,dy+70,74,true);fenceV(M,kx-46,ky-60,ky+60,[[ky+6,ky+40]],'#8a6a48',16);fenceH(M,kx-46,kx+46,ky+60,[],'#8a6a48',16);fenceV(M,kx+46,ky-60,ky+60,[],'#8a6a48',16);fenceH(M,kx-46,kx+46,ky-60,[],'#8a6a48',16);
  dumpAt(kx-22,ky-46);dumpAt(kx+22,ky-46);cont(M,'hoard',kx+28,ky+42);spawn(M,'king',kx,ky);spawn(M,'raccoon',kx-26,ky+30);spawn(M,'raccoon',kx+26,ky-16);
  const q=spot(dx-60,dy+10,8);M.quest.q_phone={x:q[0],y:q[1]};for(const[ox,oy]of[[-56,40],[20,44],[60,-40]]){const c=spot(dx+ox,dy+oy,6);put('can',c[0],c[1])}
  M.spots={king:[kx-70,ky+24]}}
 /* THE THRIFT STORE: donation bins out front */
 {const[tx,ty]=spot(P(505),PY(134),20,true);for(let i=0;i<3;i++)put('donate',tx-18+i*18,ty);spawn(M,'alleycat',tx+40,ty+30);M.spots.thrift=[tx,ty+30]}
 /* FAIRLOOK PLAZA: dumpsters behind the big buildings, alley cats, a few crates, and a storm drain out the back */
 {const big=BG.filter(b=>b.x>P(585)&&b.x<P(960)&&b.y>=PY(-2)&&b.y<PY(160)&&b.w*b.h>2500).sort((a,b)=>b.w*b.h-a.w*a.h).slice(0,6);
  for(const b of big){const s=around(b,16).find(p=>p[1]>30&&free(p[0],p[1],22)&&ground(p[0],p[1]));if(s)dumpAt(s[0],s[1]);const c=spot(b.x-12,b.y+b.h/2,8);put(rnd()<.5?'crate':'can',c[0],c[1])}
  for(let i=0;i<10;i++){const s=spot(P(600+rnd()*340),PY(10+rnd()*140),10);if(cell(s[0],s[1])===4)spawn(M,'alleycat',s[0],s[1])}
  const e=spot(P(944),PY(140),14);M.ext.push({x:e[0],y:e[1],n:'STORM DRAIN'});opAt(M,e[0],e[1],b=>{b.box(e[0],.5,e[1],16,1,14,'#2a2830');for(let i=0;i<4;i++)b.box(e[0]-6+i*4,1.1,e[1],1.4,.4,12,'#101014')});
  const f=spot(P(760),PY(90),10);M.spots.fair=[f[0],f[1]];
  /* BIG TOM holds the middle of the lot, with what he has taken */
  const tm=spot(P(800),PY(118),22,true);spawn(M,'tom',tm[0],tm[1]);const th=spot(tm[0]+50,tm[1]+20,14);cont(M,'hoard',th[0],th[1]);M.spots.tom=[tm[0]-70,tm[1]+30]}
 /* the other shops along Fairlook Rd get a dumpster each */
 for(const b of BG.filter(b=>b.y>=PY(-2)&&b.y<PY(330)&&b.x<P(585)&&b.x>P(120)&&b.w*b.h>1500).slice(0,5)){const s=around(b,16).find(p=>free(p[0],p[1],22)&&ground(p[0],p[1]));if(s){dumpAt(s[0],s[1]);spawn(M,'alleycat',s[0]+30,s[1]+20)}}
 /* every dumpster is somewhere a raccoon can climb out of after dark; add a few behind houses so the night comes from all sides */
 for(let i=0,n=0;i<400&&n<6;i++){const h=H[(rnd()*H.length)|0],x=h.x+h.w/2,y=h.y-20;if(Math.hypot(x-M.home.x,y-M.home.y)>500&&free(x,y,22)&&cell(x,y)===0){dumpAt(x,y);n++}}
 /* MARIGOLD PARK: the playground, Louie's ball, the path out the bottom */
 /* the parks' own features, from the map: courts (fenced), the Grove Park shelter, a playground on each dirt patch */
 /* courts and fields from OpenStreetMap, each with its own sport (the screenshot shows them only as blue blocks); the park shelter too */
 if(typeof OSMDATA!=='undefined'){for(const p of OSMDATA.pitches)pitch(M,p);for(const s of OSMDATA.shelters)pavilion(M,P(s[0]),P(s[1]),Math.max(P(s[2]),70),Math.max(P(s[3]),56),rnd)}
 else for(let i=0;i<D.courts.length;i+=4){const x=P(D.courts[i]),y=P(D.courts[i+1]),w=P(D.courts[i+2]),h=P(D.courts[i+3]);if(D.courts[i]>880)pavilion(M,x,y,w,h,rnd);else courts(M,x,y,w,h)}
 const PG=[];M.pg=PG;for(let i=0;i<D.dirts.length;i+=4){const x=P(D.dirts[i]),y=P(D.dirts[i+1]),w=P(D.dirts[i+2]),h=P(D.dirts[i+3]);PG.push([x+w/2,y+h/2]);playset(M,x,y,w,h,rnd)}
 {const pg=PG[0],px=pg[0],py=pg[1];const q=spot(px+4,py+30,6);M.quest.q_ball={x:q[0],y:q[1]};
  const e=spot(P(300),PY(726),14);M.ext.push({x:e[0],y:e[1],n:'MARIGOLD PARK PATH'});M.spots.parkW=[px,py+80]}
 /* GROVE PARK: Erin's glove by the cabin, the dog and a junk pile in the south end, the culvert at the bottom */
 /* the geese keep to the open grass along the trail in Grove Park (screenshot pixels) */
 /* the creek through Grove Park (OpenStreetMap): the geese keep to its banks, and the koi are in it */
 {const ST=typeof OSMDATA!=='undefined'?OSMDATA.streams:[],bank=[];for(const L of ST)for(let k=0;k<L.length;k+=2){const x=P(L[k]),y=P(L[k+1]);if(x>P(880)&&x<M.w&&y>0&&y<M.h)bank.push([x,y])}
  if(bank.length){for(let k=0;k<6;k++){const b=bank[(k*bank.length/6)|0],g=spot(b[0]+18,b[1],8,true);spawn(M,'goose',g[0],g[1])}const m=bank[bank.length>>1],c2=spot(m[0]+14,m[1],8);cont(M,'pond',c2[0],c2[1])}
  else for(const[gx,gy]of[[1150,470],[1100,500],[1050,560],[1000,620],[960,690],[1220,450]]){const g=spot(P(gx),PY(gy),8);spawn(M,'goose',g[0],g[1])}}
 {const S0=typeof OSMDATA!=='undefined'&&OSMDATA.shelters[0],sh=S0?[P(S0[0]+S0[2]/2),P(S0[1]+S0[3])+30]:[P(938),PY(708)],g=spot(sh[0],sh[1],6);M.quest.q_glove={x:g[0],y:g[1]};const d=spot(P(945),PY(895),16,true);spawn(M,'dog',d[0],d[1]);
  const j=spot(P(950),PY(950),40,true);junk(M,j[0]-25,j[1]-20,50,40,rnd);for(const[ox,oy]of[[-44,0],[44,6],[0,40]]){const c=spot(j[0]+ox,j[1]+oy,8);put('crate',c[0],c[1])}
  const e=spot(P(947),PY(990),14);M.ext.push({x:e[0],y:e[1],n:'THE CULVERT'});opAt(M,e[0],e[1],b=>{b.cyl(e[0],0,e[1]+14,11,11,1,8,'#2a2830','#101014')});M.spots.parkE=[g[0],g[1]+30]}

 for(const e of M.ext)KEEP.push([e.x,e.y,30]);for(const k in M.quest)KEEP.push([M.quest[k].x,M.quest[k].y,18]);
 /* --- what is around each house --- */
 for(const h of H){const cx=h.x+h.w/2;if(h===home){M.bowls.push({x:h.x+8,y:h.y+h.h+8});continue}
  if(h===mar){put('can',h.x+h.w+8,h.y+h.h*.6);continue}
  if(rnd()<.22)put('can',rnd()<.5?h.x+h.w+8:h.x-8,h.y+h.h*(.3+rnd()*.5));
  if(rnd()<.08)put('pkg',cx+9,h.y+h.h+8);
  if(rnd()<.09)put('bin',rnd()<.5?h.x-8:h.x+h.w+8,h.y+h.h*.3);
  if(rnd()<.08){const x=cx+rnd()*30-15,y=h.y-22;if(cell(x,y)===0)put('feeder',x,y)}
  if(rnd()<.06&&free(h.x+8,h.y+h.h+8,5))M.bowls.push({x:h.x+8,y:h.y+h.h+8});
  if(rnd()<.1){const x=cx,y=h.y-26;if(cell(x,y)===0&&free(x,y,6))spawn(M,'squirrel',x,y)}
  else if(rnd()<.035){const x=cx+12,y=h.y-24;if(cell(x,y)===0&&free(x,y,6)&&Math.hypot(x-M.home.x,y-M.home.y)>420)spawn(M,'skunk',x,y)}}
 /* --- trees, bushes, lamps --- */
 for(const c of M.cont)KEEP.push([c.x,c.y,c.kind==='dump'||c.kind==='hoard'?24:14]);KEEP.push([M.home.x,M.home.y,40]);
 const far=(x,y,d)=>Math.hypot(x-M.home.x,y-M.home.y)>d,rp=()=>[rnd()*M.w,rnd()*M.h];
 const inPark=()=>{const L=D.park,i=((rnd()*L.length/4)|0)*4;return[(L[i]+rnd()*L[i+2])*MCELL,(L[i+1]+rnd()*L[i+3])*MCELL]},inLot=()=>{const L=D.lot,i=((rnd()*L.length/4)|0)*4;return[(L[i]+rnd()*L[i+2])*MCELL,(L[i+1]+rnd()*L[i+3])*MCELL]};
 /* as many trees for each piece of town as the screenshot had: more town, more trees */
 const TN=Math.round(560*M.h/(2575*MCELL));for(let i=0,n=0;i<TN*8&&n<TN;i++){const[x,y]=rp();if(cell(x,y)!==0||!free(x,y,14)||!far(x,y,40)||kept(x,y,8))continue;tree(M,x,y,.8+rnd()*.4,rnd()<.3);n++}
 /* the tree line where the town ends, north of the main road */
 if(NY){const E=MAPNORTH.edge,lim=x=>{const i=clamp(x/8,0,E.length-1),k=Math.floor(i),u=i-k;return Math.min(NY,E[k]+(E[Math.min(E.length-1,k+1)]-E[k])*u)};M.limY=x=>lim(x/MU)*MU;
  /* a backyard fence all along it (the cat cannot get past), the trees thick behind */
  const pts=[];for(let x=0;x<=M.w;x+=24)pts.push([x,M.limY(x)-4]);
  for(let i=1;i<pts.length;i++){const[a0,b0]=pts[i-1],[a1,b1]=pts[i],L=Math.hypot(a1-a0,b1-b0),yaw=Math.atan2(a1-a0,b1-b0),mx=(a0+a1)/2,mz=(b0+b1)/2;
   for(let t=0;t<L;t+=8){const x=a0+(a1-a0)*t/L,y=b0+(b1-b0)*t/L;solid(M,x-5,y-5,10,10)}
   opAt(M,mx,mz,q=>{q.xf(mx,0,mz,0,yaw,0).box(0,8,0,1.4,16,L+.6,'#8a6a48','#a88660').box(-.9,13,0,.6,2,L,'#7a5a3a').box(-.9,4,0,.6,2,L,'#7a5a3a').rst();q.box(a1,9,b1,2.4,18,2.4,'#6a4a30','#8a6a48')})}
  const T=MAPNORTH.trees;for(let i=0;i<T.length;i+=2){const x=T[i]*MU,y=T[i+1]*MU;if(y<M.limY(x)-260||cell(x,y)!==9||!free(x,y,11))continue;tree(M,x,y,.85+hh(x,y,4)*.5,hh(y,x,2)<.45)}}
 /* the woods are woods: close-set trees, with room to slip between them */
 if(typeof OSMDATA!=='undefined'){const L=OSMDATA.wood;let area=0;for(let i=0;i<L.length;i+=4)area+=L[i+2]*L[i+3];
  for(let i=0,n=0;i<20000&&n<Math.min(450,area*MU*MU/2200);i++){const k=((rnd()*L.length/4)|0)*4,x=(L[k]+rnd()*L[k+2])*MCELL,y=(L[k+1]+rnd()*L[k+3])*MCELL;if(cell(x,y)!==9||!free(x,y,13)||kept(x,y,10))continue;tree(M,x,y,.8+rnd()*.5,rnd()<.25);n++}}
 for(let i=0,n=0;i<900&&n<170;i++){const[x,y]=inPark();if(cell(x,y)!==3||!free(x,y,16)||kept(x,y,8))continue;tree(M,x,y,.9+rnd()*.5,rnd()<.35);n++}
 for(let i=0,n=0;i<TN*4&&n<Math.round(TN*.46);i++){const[x,y]=i%4?rp():inPark();const c=cell(x,y);if((c!==0&&c!==3)||!free(x,y,12)||kept(x,y,10))continue;bush(M,x,y,10+rnd()*5);n++}
 {const L=D.walk,got=[];for(let i=0,n=0;i<3000&&n<170;i++){const k=((rnd()*L.length/4)|0)*4,x=(L[k]+rnd()*L[k+2])*MCELL,y=(L[k+1]+rnd()*L[k+3])*MCELL;if(!free(x,y,6)||got.some(g=>Math.hypot(g[0]-x,g[1]-y)<210))continue;got.push([x,y]);lamp(M,x,y);n++}}
 /* --- painted streets, by kind (src/townlook.js) --- */
 streetPaint(M,D,cell);
 /* --- parking lots: rows of painted stalls on one grid across town (two facing rows, then a driving aisle),
    wherever the whole stall is lot; cars nosed into some of them --- */
 {const cols6=['#c03a3a','#3a6ac0','#e8e0d0','#3a8a5a','#e8b030','#888a90','#2a2a30','#6a3a8a'];let parked=0,stalls=0;const lotAt=(x,y)=>cell(x,y)===4;
  for(let y0=0;y0<M.h-50;y0+=150)for(const y of[y0+6,y0+56])for(let x=6;x<M.w-30;x+=27){
   if(!lotAt(x,y)||!lotAt(x+26,y)||!lotAt(x,y+46)||!lotAt(x+26,y+46)||!lotAt(x+13,y+23)||mapBlocked(M,x+13,y+23,14))continue;stalls++;
   opAt(M,x,y,b=>{b.box(x,.14,y+23,1.2,.2,44,'#e8e8e0');b.box(x+27,.14,y+23,1.2,.2,44,'#e8e8e0')});
   if(parked<140&&rnd()<.42&&free(x+13,y+23,24)&&!kept(x+13,y+23,30)){car(M,x+3,y+1,cols6[parked%8],false);parked++}}
  M.lotDbg={stalls,parked}}
 /* --- the parks: tables, baskets, feeders, and who lives there --- */
 for(let i=0,n=0;i<300&&n<10;i++){const[x,y]=inPark();if(cell(x,y)!==3||!free(x,y,26)||kept(x,y,14))continue;table(M,x,y);if(n%3!==2)cont(M,'basket',x,y-12);else{const c=cont(M,'basket',x+20,y+14);c.ev='picnic'}n++}
 for(let i=0,n=0;i<300&&n<6;i++){const[x,y]=inPark();if(cell(x,y)!==3||!free(x,y,10))continue;if(n<3)cont(M,'feeder',x,y);else if(n<5)cont(M,'can',x,y);else cont(M,'basket',x,y).ev='picnic';n++}
 /* deer: a herd in Grove Park, a couple in Marigold Park */
 for(let i=0,n=0,m=0;i<800&&(n<5||m<2);i++){const[x,y]=inPark();if(cell(x,y)!==3||!free(x,y,10))continue;if(x>P(880)&&n<5){spawn(M,'deer',x,y);n++}else if(x<P(500)&&m<2){spawn(M,'deer',x,y);m++}}
 for(let i=0,n=0;i<300&&n<18;i++){const[x,y]=inPark();if(cell(x,y)===3&&free(x,y,8)){spawn(M,'squirrel',x,y);n++}}
 for(let i=0,n=0;i<300&&n<9;i++){const[x,y]=inPark();if(cell(x,y)===3&&free(x,y,8)){spawn(M,'crow',x,y);n++}}
 /* --- out on the streets: strays and crows, never right outside the gate --- */
 for(let i=0,n=0;i<4000&&n<34;i++){const[x,y]=rp();if(cell(x,y)===2&&free(x,y,8)&&far(x,y,300)){spawn(M,'alleycat',x,y);n++}}
 for(let i=0,n=0;i<2000&&n<16;i++){const[x,y]=rp();const c=cell(x,y);if((c===0||c===4)&&free(x,y,8)&&far(x,y,260)){spawn(M,'crow',x,y);n++}}
 for(let i=0,n=0;i<600&&n<8;i++){const[x,y]=inLot();if(cell(x,y)===4&&free(x,y,8)){spawn(M,'alleycat',x,y);n++}}
 M.night=M.dumps.map(d=>spot(d[0],d[1]+26,10));
 M.ext.push({x:M.home.x,y:M.home.y,n:'HOME'});
 {const cans=M.cont.filter(c=>c.kind==='can').sort((a,b)=>Math.hypot(a.x-M.home.x,a.y-M.home.y)-Math.hypot(b.x-M.home.x,b.y-M.home.y));M.spots.can=cans[0]}
 siteBuild(M);mapIndex(M);reachFix(M);return M}
/* walk the whole map once from home: anything placed where the cat cannot get to (boxed in by cars,
   fences, buildings) moves to the nearest spot it can */
function reachFix(M){const G=10,cw=Math.ceil(M.w/G),ch=Math.ceil(M.h/G),ok=new Uint8Array(cw*ch),q=[],s0=((M.home.y/G)|0)*cw+((M.home.x/G)|0);ok[s0]=1;q.push(s0);
 /* what is blocked, painted once from the solids (the same test as mapBlocked(x,y,5) at each cell's middle), then a flood fill */
 const bl=new Uint8Array(cw*ch),h=G/2;for(const s of M.solids){const c0=Math.max(0,Math.floor((s.x-5-h)/G)+1),c1=Math.min(cw-1,Math.ceil((s.x+s.w+5-h)/G)-1),r0=Math.max(0,Math.floor((s.y-5-h)/G)+1),r1=Math.min(ch-1,Math.ceil((s.y+s.h+5-h)/G)-1);
  for(let r=r0;r<=r1;r++){const o=r*cw;for(let c=c0;c<=c1;c++)bl[o+c]=1}}
 for(let r=0;r<ch;r++)for(let c=0;c<cw;c++){const x=c*G+h,y=r*G+h;if(x<8||y<8||x>M.w-8||y>M.h-8)bl[r*cw+c]=1}
 const go=j=>{if(!ok[j]&&!bl[j]){ok[j]=1;q.push(j)}};
 while(q.length){const i=q.pop(),cx=i%cw,cy=(i/cw)|0;if(cx+1<cw)go(i+1);if(cx>0)go(i-1);if(cy+1<ch)go(i+cw);if(cy>0)go(i-cw)}
 const near=(x,y,r)=>{const c0=Math.max(0,((x-r)/G)|0),c1=Math.min(cw-1,((x+r)/G)|0),r0=Math.max(0,((y-r)/G)|0),r1=Math.min(ch-1,((y+r)/G)|0);for(let yy=r0;yy<=r1;yy++)for(let xx=c0;xx<=c1;xx++)if(ok[yy*cw+xx]&&Math.hypot(xx*G+G/2-x,yy*G+G/2-y)<=r)return true;return false};
 const move=o=>{for(let r=G;r<400;r+=G)for(let a=0;a<16;a++){const x=o.x+Math.cos(a/16*6.283)*r,y=o.y+Math.sin(a/16*6.283)*r,cx=(x/G)|0,cy=(y/G)|0;if(cx>=0&&cy>=0&&cx<cw&&cy<ch&&ok[cy*cw+cx]){o.x=cx*G+G/2;o.y=cy*G+G/2;return}}};
 let moved=0;for(const s of M.spawns)if(!near(s.x,s.y,10)){move(s);moved++}
 for(const k in M.quest)if(!near(M.quest[k].x,M.quest[k].y,8)){move(M.quest[k]);moved++}
 for(const e of M.ext)if(!near(e.x,e.y,12)){move(e);moved++}
 M.night=M.night.map(p=>{const o={x:p[0],y:p[1]};if(!near(o.x,o.y,10))move(o);return[o.x,o.y]});
 M.walk=ok;M.wcw=cw;M.wch=ch;M.wG=G;
 M.cont=M.cont.filter(c=>near(c.x,c.y,(c.kind==='dump'||c.kind==='hoard'?27:19)-3));M.cont.forEach((c,i)=>c.id=i);M.reachMoved=moved}
/* what to call where you are standing: a named place if you are in one, else the street you are on or beside */
function areaName(M,x,y){if(!M.gen)return'';const px=x/MU,py=y/MU,c=M.cell(x,y),R=M.homeRect,Q=M.marRect;
 if(x>R.x-14&&x<R.x+R.w+14&&y>R.y-40&&y<R.y+R.h+24)return'HOME';if(Q&&x>Q.x-6&&x<Q.x+Q.w+14&&y>Q.y-40&&y<Q.y+Q.h+24)return"MARCUS'S";
 for(const p of PLACES)if(px>=p[1]&&py>=p[2]&&px<p[3]&&py<p[4]&&(!p[5]||c===p[5]||(p[5]===4&&c!==1)||(p[5]===3&&c>=5)))return p[0];
 let b='',bd=c===1||c===2?16:9;for(const s of STREETS){const vx=s[3]-s[1],vy=s[4]-s[2],t=clamp(((px-s[1])*vx+(py-s[2])*vy)/(vx*vx+vy*vy),0,1),d=Math.hypot(px-s[1]-vx*t,py-s[2]-vy*t);if(d<bd){bd=d;b=s[0]}}return b}

/* ---------------- HOME: the back yard ---------------- */
const HOMEPT={
 gate:{x:160,y:246},
 tree:{x:92,y:66,n:'SCRATCHING POST'},stash:{x:228,y:62,n:'THE STASH'},decor:{x:276,y:124,n:'THE TOY BOX'},
 WILL:{x:132,y:70},ERIN:{x:62,y:150},LOUIE:{x:180,y:176},MARCUS:{x:306,y:150,sx:330,sy:150},CROW:{x:52,y:236,sx:40,sy:252},OPIE:{x:196,y:58}
};
function buildHome(){const M=mkMap(W,H,GRASS);
 paint(M,-300,-300,920,340,GRASS);paint(M,60,40,200,44,STONE);paint(M,24,128,60,50,SOIL);paint(M,146,200,28,360,PATH);
 solid(M,-40,-40,400,80);solid(M,34,208,8,8);
 M.ops.push(b=>{/* the house, seen from the yard */
  b.box(160,23,20,330,46,40,'#c8b888','#f0e0a8');b.box(160,48.5,22,340,5,48,'#245a52','#30786c');b.box(160,56,14,250,10,30,'#2a6a60','#3a8a7c');
  b.box(160,10,40.6,12,20,1.2,'#267a6e','#30a898');b.box(160,3.4,41.4,5,5,.6,'#1a1418');/* the cat door */
  for(const wx of[70,250]){b.box(wx,22,40.4,26,16,1,'#fff8e0');b.box(wx,22,40.9,22,12.6,.6,'#8ac8e8','#d8f0ff');b.box(wx,22,41.3,1,12.6,.4,'#fff8e0')}
  b.box(160,1,46,30,2,10,STONE);b.box(215,7,44,3,14,3,'#5a3a20');b.box(215,15,44,10,2,6,'#ffd94d');
  /* fences: ours white, the one on Marcus's side is his */
  for(let z=40;z<=256;z+=24){b.box(4,7,z,2,14,2,'#c8c0b0','#f0e8d8');b.box(316,7,z,2,14,2,'#6a4a30','#8a6a48')}
  b.box(4,8,148,1.2,9,216,'#d8d0c0','#f8f0e0');b.box(316,8,148,1.2,9,216,'#7a5a3a','#9a7a50');
  for(let x=4;x<=316;x+=24){if(x>140&&x<180)continue;b.box(x,7,256,2,14,2,'#c8c0b0','#f0e8d8')}
  b.box(74,8,256,140,9,1.2,'#d8d0c0','#f8f0e0');b.box(246,8,256,140,9,1.2,'#d8d0c0','#f8f0e0');b.box(144,9,256,3,18,3,'#8a6a48');b.box(176,9,256,3,18,3,'#8a6a48');
  /* Erin's garden bed */
  b.box(54,1.2,153,64,2.4,54,'#6a4a2a','#8a6238');for(let i=0;i<8;i++){const x=32+(i%4)*15,z=138+((i/4)|0)*26;b.cyl(x,2,z,.6,.4,6,4,'#2c6030');b.sph(x,9,z,3.4,3,3.4,6,4,i%3?'#2c7028':'#c03a3a',i%3?'#68d050':'#f86050')}
  /* Marcus's place over the fence */
  b.box(390,22,120,90,44,150,'#b89870','#e8c8a0');b.box(390,47,120,98,6,158,'#1c3458','#284878');b.box(344.4,20,150,1,14,20,'#8ac8e8')});
 tree(M,38,212,1.15);bush(M,290,226,12);bush(M,22,96,9);
 M.lamps.push({x:215,y:44,low:1});
 return M}

/* ---------------- shared map helpers ---------------- */
/* big maps keep their boxes in a coarse grid, so bumping into things only looks at what is nearby */
const SG=140;
function mapIndex(M){const gw=M.sgw=Math.ceil(M.w/SG)+2,gh=Math.ceil(M.h/SG)+2,g=M.sg=[];for(let i=0;i<gw*gh;i++)g.push([]);
 for(const s of M.solids){const c0=Math.max(0,(s.x/SG|0)+1),c1=Math.min(gw-1,((s.x+s.w)/SG|0)+1),r0=Math.max(0,(s.y/SG|0)+1),r1=Math.min(gh-1,((s.y+s.h)/SG|0)+1);for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++)g[r*gw+c].push(s)}
 const tg=M.tg=[];for(let i=0;i<gw*gh;i++)tg.push([]);for(const t of M.trees){const c=clamp((t.x/SG|0)+1,0,gw-1),r=clamp((t.y/SG|0)+1,0,gh-1);tg[r*gw+c].push(t)}
 const bg=M.bg=[];for(let i=0;i<gw*gh;i++)bg.push([]);for(const b of M.bushes){const c=clamp((b.x/SG|0)+1,0,gw-1),r=clamp((b.y/SG|0)+1,0,gh-1);bg[r*gw+c].push(b)}}
const _near=[];
function solidsNear(M,x0,y0,x1,y1){if(!M.sg)return M.solids;_near.length=0;const gw=M.sgw,gh=M.sg.length/gw,c0=clamp((Math.min(x0,x1)/SG|0)+1,0,gw-1),c1=clamp((Math.max(x0,x1)/SG|0)+1,0,gw-1),r0=clamp((Math.min(y0,y1)/SG|0)+1,0,gh-1),r1=clamp((Math.max(y0,y1)/SG|0)+1,0,gh-1);
 if(c0===c1&&r0===r1)return M.sg[r0*gw+c0];for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){const L=M.sg[r*gw+c];for(let i=0;i<L.length;i++)_near.push(L[i])}return _near}
/* push a circle out of every box; keep it on the map */
function mapCollide(M,o,r,under){for(let n=0;n<2;n++){const L=solidsNear(M,o.x-r-2,o.y-r-2,o.x+r+2,o.y+r+2);for(let i=0;i<L.length;i++){const s=L[i];if(under&&(s.car||s.fence))continue;const nx=clamp(o.x,s.x,s.x+s.w),ny=clamp(o.y,s.y,s.y+s.h),dx=o.x-nx,dy=o.y-ny,d2=dx*dx+dy*dy;
  if(d2>=r*r)continue;if(d2>.0001){const d=Math.sqrt(d2);o.x=nx+dx/d*r;o.y=ny+dy/d*r}
  else{const l=o.x-s.x,rr=s.x+s.w-o.x,t=o.y-s.y,bb=s.y+s.h-o.y,m=Math.min(l,rr,t,bb);if(m===l)o.x=s.x-r;else if(m===rr)o.x=s.x+s.w+r;else if(m===t)o.y=s.y-r;else o.y=s.y+s.h+r}}}
 o.x=clamp(o.x,8,M.w-8);o.y=clamp(o.y,8,M.h-8)}
function mapBlocked(M,x,y,r){const L=solidsNear(M,x-r,y-r,x+r,y+r);for(let i=0;i<L.length;i++){const s=L[i];if(x>s.x-r&&x<s.x+s.w+r&&y>s.y-r&&y<s.y+s.h+r)return true}return x<8||y<8||x>M.w-8||y>M.h-8}
/* can a see b? walls and houses block, low things (tables, the pond) do not */
function mapLOS(M,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,L=solidsNear(M,ax,ay,bx,by);for(let i=0;i<L.length;i++){const s=L[i];if(s.low||s.w<4||s.h<4)continue;
  let t0=0,t1=1,hit=true;const e=[[-dx,ax-s.x],[dx,s.x+s.w-ax],[-dy,ay-s.y],[dy,s.y+s.h-ay]];
  for(const[p,q]of e){if(p===0){if(q<0){hit=false;break}}else{const t=q/p;if(p<0){if(t>t1){hit=false;break}if(t>t0)t0=t}else{if(t<t0){hit=false;break}if(t<t1)t1=t}}}
  if(hit)return false}return true}
/* the nearest tree trunk within r, if any */
function treeNear(M,x,y,r){if(!M.tg)return null;const gw=M.sgw,gh=M.tg.length/gw,c=clamp((x/SG|0)+1,1,gw-2),rr=clamp((y/SG|0)+1,1,gh-2);let b=null,bd=r;
 for(let j=rr-1;j<=rr+1;j++)for(let i=c-1;i<=c+1;i++)for(const t of M.tg[j*gw+i]){const d=Math.hypot(x-t.x,y-t.y);if(d<bd){bd=d;b=t}}return b}
/* under a parked car (only a sneaking cat goes there) */
function underCar(M,x,y){const L=solidsNear(M,x-2,y-2,x+2,y+2);for(let i=0;i<L.length;i++){const s=L[i];if(s.car&&x>s.x&&x<s.x+s.w&&y>s.y&&y<s.y+s.h)return true}return false}
const hideSpot=(M,x,y)=>inBush(M,x,y)||underCar(M,x,y);
function inBush(M,x,y){if(M.bg){const gw=M.sgw,gh=M.bg.length/gw,c=clamp((x/SG|0)+1,1,gw-2),r=clamp((y/SG|0)+1,1,gh-2);for(let j=r-1;j<=r+1;j++)for(let i=c-1;i<=c+1;i++)for(const b of M.bg[j*gw+i])if(Math.hypot(x-b.x,y-b.y)<b.r*.85)return true;return false}
 for(const b of M.bushes)if(Math.hypot(x-b.x,y-b.y)<b.r*.85)return true;return false}
const HOME=buildHome(),CITY=buildCity();
