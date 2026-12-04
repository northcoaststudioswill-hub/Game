/* =====================================================================
   POCKET LANTERN VS MISTAKE BAY — stages
   Ten from the Pocket Lantern side, ten from Mistake Bay (see stages2.js). Each is a
   raised floor (rect or round) with walls or open edges; fall off an
   open edge and it is a ring out. Tall scenery sits far out so the
   camera can circle the fight.
   ===================================================================== */
'use strict';
const SM={};
function tileTex(kind){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');let s=11;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647};
 const fill=(col)=>{x.fillStyle=col;x.fillRect(0,0,64,64)},dots=(n,cols,w,h)=>{for(let i=0;i<n;i++){x.fillStyle=cols[i%cols.length];x.fillRect((rnd()*64)|0,(rnd()*64)|0,w,h)}};
 if(kind==='grass'){fill('#b8e088');dots(160,['#a0d070','#c8f098','#90c060'],2,3)}
 else if(kind==='wood'||kind==='lane'){fill(kind==='lane'?'#f0d090':'#d8b078');for(let i=0;i<64;i+=kind==='lane'?8:16){x.fillStyle='rgba(0,0,0,.2)';x.fillRect(0,i,64,1);x.fillStyle='rgba(255,255,255,.12)';x.fillRect(0,i+1,64,1)}dots(40,['rgba(0,0,0,.08)','rgba(255,255,255,.1)'],6,1);
  if(kind==='wood'){x.fillStyle='rgba(0,0,0,.25)';for(let i=0;i<4;i++)x.fillRect((rnd()*60)|0,i*16,1,16)}}
 else if(kind==='stone'){fill('#c8c4d0');for(const sy of[0,32])for(const sx of[0,32]){x.fillStyle='rgba(255,255,255,.1)';x.fillRect(sx,sy,32,2);x.fillRect(sx,sy,2,32);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(sx,sy+30,32,2);x.fillRect(sx+30,sy,2,32)}dots(50,['rgba(0,0,0,.1)','rgba(255,255,255,.08)'],3,2)}
 else if(kind==='asphalt'){fill('#a8a8b0');dots(260,['#9898a0','#b8b8c0','#888890'],2,2)}
 else if(kind==='metal'){fill('#b0b8c8');for(const sy of[0,32])for(const sx of[0,32]){x.fillStyle='rgba(0,0,0,.3)';x.fillRect(sx,sy,32,1);x.fillRect(sx,sy,1,32);x.fillStyle='rgba(255,255,255,.2)';x.fillRect(sx+3,sy+3,2,2);x.fillRect(sx+27,sy+27,2,2)}}
 else if(kind==='carpet'){fill('#8a6890');dots(420,['#7a5880','#9a78a0','#84628a'],2,2);for(let i=0;i<64;i+=32){x.fillStyle='rgba(0,0,0,.12)';x.fillRect(i,0,1,64);x.fillRect(0,i,64,1)}}
 else if(kind==='slop'){fill('#f0e0c0');dots(26,['rgba(255,46,136,.28)','rgba(182,255,0,.26)','rgba(25,227,255,.24)','rgba(200,168,255,.3)'],9,6);dots(60,['rgba(255,255,255,.3)','rgba(0,0,0,.06)'],4,3);for(let i=0;i<2;i++)for(let j=0;j<2;j++){x.fillStyle=(i+j)%2?'rgba(255,0,255,.5)':'rgba(16,16,16,.5)';x.fillRect(54+i*3,54+j*3,3,3)}}
 else if(kind==='ice'){fill('#d8ecf8');dots(30,['rgba(255,255,255,.5)','rgba(120,170,210,.25)'],12,2);x.strokeStyle='rgba(90,140,190,.35)';x.lineWidth=1;x.beginPath();x.moveTo(4,10);x.lineTo(30,26);x.lineTo(44,20);x.moveTo(30,26);x.lineTo(36,58);x.stroke()}
 else if(kind==='sand'){fill('#d8b880');dots(240,['#c8a870','#e8c890','#b89860'],2,2)}
 else if(kind==='tile'){fill('#e8f4f8');x.fillStyle='rgba(40,140,190,.35)';for(let i=0;i<64;i+=16){x.fillRect(i,0,1,64);x.fillRect(0,i,64,1)}dots(20,['rgba(56,176,232,.25)'],16,16)}
 else if(kind==='road'){fill('#c8b088');dots(200,['#b8a078','#d8c098','#a89068'],2,2);x.fillStyle='rgba(0,0,0,.06)';x.fillRect(0,28,64,8)}
 else{fill('#c8c8c8');dots(80,['rgba(0,0,0,.08)'],3,3)}
 return mkTex(c)}
/* a sign with real words on it */
function signTex(lines,bg,fg,w,h){const c=document.createElement('canvas');c.width=w||256;c.height=h||64;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,c.width,c.height);x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';
 const L=[].concat(lines),fs=Math.floor(c.height/(L.length*1.25));x.font='900 '+fs+'px "Arial Black",Impact,Arial,sans-serif';L.forEach((l,i)=>{let f=fs*(i&&L.length>1?.72:1);x.font='900 '+f+'px "Arial Black",Impact,Arial,sans-serif';const m=x.measureText(l).width;if(m>c.width*.94){f*=c.width*.94/m;x.font='900 '+f+'px "Arial Black",Impact,Arial,sans-serif'}x.fillText(l,c.width/2,c.height*(i+.5)/L.length+2)});return mkTex(c,true)}
function drawSign(tex,x,y,z,w,h,yaw,add){yaw=yaw||0;if((RN.eye[0]-x)*Math.sin(yaw)+(RN.eye[2]-z)*Math.cos(yaw)<0)return;mPush();mT(x,y,z);mRY(yaw);mS(w,-h,1);drawT(MESH.quad,{tex,unlit:true,nocull:true,add:add||0,a:1});mPop()}
/* per-stage look: floor texture and tint, skirt, what is below, wall style, light, fog */
const SLOOK={
 garden:{tex:'grass',fc:[.86,1,.8],skirt:'#7a5a38',gnd:'#58a048',gy:8,wall:['#f4f4f4','#ffffff',7,2],L:[[.35,.85,.4],[.95,.9,.78],[.5,.52,.5]],fog:['#a8d8f8',260,900]},
 hearth:{tex:'stone',fc:[.8,.68,.62],skirt:'#3a2c30',gnd:'#241a20',gy:6,wall:['#5a4a4a','#8a7468',9,5],L:[[.3,.9,.45],[.9,.66,.46],[.42,.34,.36]],fog:['#140c12',200,640]},
 vault:{tex:'stone',fc:[.6,.84,.96],skirt:'#2a4858',gnd:'#1c5878',gy:12,L:[[.25,.9,.4],[.55,.74,.92],[.34,.46,.58]],fog:['#081420',200,700],water:'#3890c0'},
 core:{tex:'stone',fc:[.9,.6,.5],skirt:'#3a1c18',gnd:'#e85820',gy:16,L:[[.3,.85,.45],[1,.6,.4],[.5,.3,.26]],fog:['#200808',220,720],lava:1},
 sunkeep:{tex:'stone',fc:[1,.96,.84],skirt:'#a89878',gnd:'#689850',gy:40,wall:['#c8b890','#f0e4c0',9,6],L:[[.5,.8,.3],[1,.94,.78],[.52,.5,.5]],fog:['#f8d8a0',300,950]},
 lantern:{tex:'grass',fc:[.5,.66,.74],skirt:'#283848',gnd:'#182838',gy:22,L:[[.1,.8,.6],[.6,.66,.9],[.3,.32,.46]],fog:['#0a1024',240,820]},
 stand:{tex:'wood',fc:[1,.94,.84],skirt:'#6a4a30',gnd:'#787880',gy:8,wall:['#c89858','#f0c888',9,6],L:[[.4,.85,.35],[1,.92,.76],[.5,.5,.5]],fog:['#b8dcf8',280,900]},
 gas:{tex:'asphalt',fc:[.8,.8,.92],skirt:'#484850',gnd:'#202028',gy:6,wall:['#c83030','#f06050',12,6],L:[[.2,.9,.4],[.8,.8,.98],[.36,.36,.48]],fog:['#0c0c1c',240,760]},
 hall:{tex:'stone',fc:[.9,.86,1],skirt:'#787090',gnd:'#586078',gy:46,L:[[.4,.85,.35],[.9,.84,1],[.5,.48,.58]],fog:['#c8b8f0',300,900]},
 data:{tex:'metal',fc:[.6,.72,.9],skirt:'#182030',gnd:'#0c1220',gy:6,wall:['#182030','#283850',16,7],L:[[.2,.9,.4],[.5,.7,.96],[.3,.36,.5]],fog:['#060a16',200,640]},
 pier:{tex:'wood',fc:[1,.82,.66],skirt:'#5a3a26',gnd:'#285878',gy:12,wall:['#a85838','#d88858',12,7],L:[[.6,.6,.3],[1,.78,.56],[.5,.42,.46]],fog:['#f8a878',280,900],water:'#4888b0'},
 lanes:{tex:'lane',fc:[1,.94,.82],skirt:'#282030',gnd:'#181420',gy:7,wall:['#402858','#7048a0',9,6],L:[[.2,.9,.4],[.9,.8,.96],[.44,.36,.52]],fog:['#100a1c',240,760]}};
function inFloor(s,x,z,m){m=m||0;return s.r?Math.hypot(x,z)<=s.r-m:(Math.abs(x)<=s.hx-m&&Math.abs(z)<=s.hz-m)}
function buildStage(id){if(SM[id])return SM[id];const s=STX[id],K2=SLOOK[id],f=new MB(),b=new MB(),gy=K2.gy,G=16;
 const lum=(x,z)=>{const d=s.r?Math.hypot(x,z)/s.r:Math.max(Math.abs(x)/s.hx,Math.abs(z)/s.hz),v=clamp(1.1-d*d*.28,.6,1.1)+Math.sin(x*.21+z*.13)*.03;return[v,v,v]};
 if(s.r){const n=28;for(let i=0;i<n;i++){const a0=i/n*6.2832,a1=(i+1)/n*6.2832;for(let j=0;j<3;j++){const r0=s.r*j/3,r1=s.r*(j+1)/3,P=(r,a)=>[Math.cos(a)*r,0,Math.sin(a)*r],U=p=>[p[0]/32,p[2]/32];
    const A=P(r0,a0),B=P(r0,a1),C=P(r1,a1),D=P(r1,a0);f.quad(A,B,C,D,lum(A[0],A[2]),lum(B[0],B[2]),lum(C[0],C[2]),lum(D[0],D[2]),[...U(A),...U(B),...U(C),...U(D)])}}
  b.cyl(0,-gy,0,s.r*.9,s.r,gy,28,shade(K2.skirt,.6),K2.skirt,true);
  for(let i=0;i<28;i++){const a=i/28*6.2832;b.box(Math.cos(a)*(s.r-1.2),.3,Math.sin(a)*(s.r-1.2),3,.5,3,s.edge[0]?shade(K2.skirt,1.5):i%2?shade(K2.skirt,1.9):'#f4e8c8')}}
 else{for(let z=-s.hz;z<s.hz;z+=G)for(let x=-s.hx;x<s.hx;x+=G){const X=Math.min(x+G,s.hx),Z=Math.min(z+G,s.hz);
   f.quad([x,0,Z],[X,0,Z],[X,0,z],[x,0,z],lum(x,Z),lum(X,Z),lum(X,z),lum(x,z),[x/32,Z/32,X/32,Z/32,X/32,z/32,x/32,z/32])}
  b.box(0,-gy/2-.05,0,s.hx*2,gy,s.hz*2,shade(K2.skirt,.55),K2.skirt);
  /* walls on closed edges, a painted lip on open ones */
  const W=K2.wall||['#888','#aaa',8,4],E=s.edge,wl=(x,z,w,d,on)=>{if(on)b.box(x,W[2]/2,z,w,W[2],d,W[0],W[1]);else{/* an open edge: a striped lip, so the ring out line reads from across the room */const n=Math.max(1,Math.round(Math.max(w,d)/8)),al=w>d;for(let i=0;i<n;i++){const u=-.5+(i+.5)/n;b.box(x+(al?u*w:0),.3,z+(al?0:u*d),al?w/n:w+.4,.6,al?d+.4:d/n,i%2?shade(K2.skirt,1.9):'#f4e8c8')}}};
  wl(0,-s.hz-W[3]/2,s.hx*2+W[3]*2,W[3],E[0]);wl(0,s.hz+W[3]/2,s.hx*2+W[3]*2,W[3],E[1]);wl(-s.hx-W[3]/2,0,W[3],s.hz*2,E[2]);wl(s.hx+W[3]/2,0,W[3],s.hz*2,E[3])}
 /* the ground below */
 b.quad([-900,-gy,900],[900,-gy,900],[900,-gy,-900],[-900,-gy,-900],K2.gnd);
 const far=(n,r0,r1,fn)=>{let sd=id.length*7+3;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};for(let i=0;i<n;i++){const a=(i+rnd()*.6)/n*6.2832,r=r0+rnd()*(r1-r0);fn(Math.cos(a)*r,Math.sin(a)*r,rnd,a)}};
 const tree=(x,z,h,c1,c2)=>{pb.cyl(x,-gy,z,5,3.6,h*.5+gy,6,'#6a4628','#8a6038');pb.sph(x,h*.8,z,h*.4,h*.45,h*.4,7,5,c1,c2)};
 /* tall scenery close to the floor is sorted into eight sectors, so the fight camera can drop whatever stands between it and the fighters */
 const sec=[],used=[];for(let i=0;i<8;i++)sec.push(new MB());const pb={};
 let xfm=null;pb.xf=(...a)=>{xfm=a;return pb};pb.rst=()=>{xfm=null;return pb};
 for(const k of['box','cyl','sph'])pb[k]=(...a)=>{let t=b;const X=xfm?xfm[0]:a[0],Z=xfm?xfm[2]:a[2],d=Math.hypot(X,Z),top=xfm?xfm[1]+12:k==='box'?a[1]+a[4]/2:k==='cyl'?a[1]+a[5]:a[1]+a[4];if(d>20&&d<235&&top>11.5){const i=((Math.atan2(X,Z)/6.2832*8+8.5)|0)%8;t=sec[i];used[i]=1}if(xfm)t.xf(...xfm);t[k](...a);if(xfm)t.rst();return pb};
 /* anything solid standing on the fighting floor at body height becomes something you bump into (see propPush in fight.js) */
 const props=[],PR=['box','cyl','sph'].map(k=>[k,MB.prototype[k]]);PR.forEach(([k,o])=>{MB.prototype[k]=function(...a){const n0=this.v.length,r=o.apply(this,a),v=this.v;if(v.length===n0)return r;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,z0=1e9,z1=-1e9;
   for(let i=n0;i<v.length;i+=11){x0=Math.min(x0,v[i]);x1=Math.max(x1,v[i]);y0=Math.min(y0,v[i+1]);y1=Math.max(y1,v[i+1]);z0=Math.min(z0,v[i+2]);z1=Math.max(z1,v[i+2])}
   const cx=(x0+x1)/2,cz=(z0+z1)/2,hw=(x1-x0)/2,hd=(z1-z0)/2;
   if(y1>2.5&&y0<10&&hw<40&&hd<40&&(s.r?Math.hypot(cx,cz)<s.r-3&&Math.hypot(cx,cz)-Math.max(hw,hd)<s.r-1:(x1>-s.hx+1&&x0<s.hx-1&&z1>-s.hz+1&&z0<s.hz-1&&Math.abs(cx)<s.hx&&Math.abs(cz)<s.hz)))props.push([cx,cz,Math.max(hw,.8),Math.max(hd,.8),y1]);return r}});
 try{DECO[id](pb,s,gy,far,tree);if(DECOX[id])DECOX[id](pb,s,gy,far,tree);if(DECO3[id])DECO3[id](pb,s,gy,far,tree)}finally{PR.forEach(([k,o])=>{MB.prototype[k]=o})}
 return SM[id]={props,sec:sec.map((m,i)=>used[i]?m.done():null),floor:f.done(),deco:b.done(),tex:TT[K2.tex]||(TT[K2.tex]=tileTex(K2.tex)),K:K2}}
const TT={},SIGN={};
const DECO={
 garden(b,s,gy,far,tree){far(22,270,360,(x,z,r)=>tree(x,z,70+r()*50,'#3c8840','#78c870'));
  for(let i=0;i<12;i++){const sx=i%2?1:-1,z=-60+((i/2)|0)*24;b.box(sx*(s.hx+26),-gy+2,z,22,4,14,'#7a5a38','#9a7a50');for(let j=0;j<3;j++)b.sph(sx*(s.hx+19+j*7),-gy+6,z,3,3,3,6,4,['#f05888','#f8d030','#f4f4f4','#9070d0'][(i+j)%4])}
  for(let x=-s.hx;x<=s.hx;x+=12)for(const z of[-s.hz-2,s.hz+2])b.box(x,6,z,2.4,10,2.4,'#ffffff');for(let z=-s.hz;z<=s.hz;z+=12)for(const x of[-s.hx-2,s.hx+2])b.box(x,6,z,2.4,10,2.4,'#ffffff');
  b.sph(0,-gy-40,-420,260,120,160,10,6,'#3c8840','#78c870');b.box(0,96,-420,14,34,14,'#383040');b.box(0,116,-420,22,6,22,'#584838')},
 hearth(b,s,gy,far){far(12,250,270,(x,z)=>{b.cyl(x,-gy,z,16,13,220,8,'#3a2c30','#5a4a4a')});far(18,290,360,(x,z,r)=>b.cyl(x,-gy,z,8+r()*10,2,80+r()*90,6,'#3a2428','#6a4a40'));
  for(const sx of[-1,1])for(const sz of[-1,1]){b.box(sx*(s.hx+8),6,sz*(s.hz+8),6,24,6,'#5a4a4a','#8a7468');b.cyl(sx*(s.hx+8),18,sz*(s.hz+8),3.6,2.4,3,6,'#383040')}
  b.box(0,-gy+3,-s.hz-40,60,6,30,'#5a3a26','#8a6038');for(let i=-2;i<=2;i++)b.sph(i*11,-gy+8,-s.hz-40,4,4,4,6,4,'#58c048','#a8f080')},
 vault(b,s,gy,far){far(16,240,330,(x,z,r)=>{const h=40+r()*120;b.cyl(x,-gy,z,12,11,h,8,'#2a4858','#5a90a8');b.box(x,h-gy,z,30,6,30,'#3a6078','#6aa8c0')});
  far(10,120,200,(x,z,r)=>b.cyl(x,-gy,z,7,6,10+r()*14,7,'#2a4858','#5a90a8'))},
 core(b,s,gy,far){far(26,150,340,(x,z,r)=>b.cyl(x,-gy,z,10+r()*16,0,50+r()*150,5,'#2a1210','#703020'));far(8,90,130,(x,z,r)=>b.sph(x,-gy+1,z,12,5,12,6,4,'#3a1c18','#5a2c20'))},
 sunkeep(b,s,gy,far,tree){for(const sx of[-1,1]){b.cyl(sx*290,-gy,0,46,40,gy+90,10,'#a89878','#f0e4c0');b.cyl(sx*290,90,0,50,0,60,10,'#c03030','#e86050')}
  for(let x=-s.hx+6;x<s.hx;x+=18)for(const z of[-s.hz-3,s.hz+3])b.box(x,12.5,z,9,7,6,'#c8b890','#f0e4c0');
  far(26,300,420,(x,z,r)=>tree(x,z,50+r()*40-gy,'#3c8840','#78c870'));b.box(0,-gy+14,-300,700,28+gy,30,'#a89878','#d8c8a0');b.sph(0,-gy-100,-520,420,220,200,10,6,'#588848','#88b868')},
 lantern(b,s,gy,far,tree){b.sph(0,-gy-150,0,330,150,330,14,8,'#182838','#284858');far(18,280,380,(x,z,r)=>tree(x,z,60+r()*40,'#182838','#2c4860'));
  b.box(0,20,-250,60,12,60,'#383040');b.box(0,140,-250,70,12,70,'#383040');for(const sx of[-1,1])for(const sz of[-1,1])b.box(sx*28,80,-250+sz*28,6,120,6,'#383040');b.cyl(0,146,-250,34,0,40,6,'#383040','#584858')},
 stand(b,s,gy,far,tree){const z0=-s.hz-16;b.box(0,5,z0,120,10,18,'#a87848','#d8a868');for(let i=-3;i<=3;i++){b.box(i*17,12,z0,13,4,13,'#7a5a38');for(let j=0;j<3;j++)b.sph(i*17-4+j*4,15.5,z0,2.6,2.6,2.6,6,4,['#e83030','#f8a020','#58c048','#f8d030','#9070d0'][(i+3+j)%5])}
  for(const x of[-58,58])b.box(x,22,z0,3,44,3,'#f4f4f4');for(let i=0;i<10;i++)b.box(-54+i*12,46,z0+2,12,3,30,i%2?'#e86a5a':'#f4f4f4');
  for(let i=0;i<4;i++)b.box(-s.hx-12,-gy+5+0,-36+i*24,16,10+gy,20,'#d8b848','#f0d878');
  for(let x=-860;x<860;x+=60)b.box(x,-gy+.2,s.hz+60,30,.3,3,'#f8d030');far(20,290,380,(x,z,r)=>{if(z<0)tree(x,z,60+r()*40,'#3c8840','#78c870')});
  for(let i=0;i<9;i++)for(let j=0;j<4;j++)b.box(-320+i*80,-gy+2,-200-j*40,60,4,10,'#58a048','#88c868')},
 gas(b,s,gy,far){const z0=-s.hz-6;for(let i=-2;i<=2;i++){b.box(i*30,9,z0,10,18,7,'#e8e8f0','#ffffff');b.box(i*30,13,z0+3.6,7,5,.4,'#182838');b.box(i*30,20,z0,12,3,8,'#c83030')}
  for(const x of[-86,86])for(const z of[z0-4,z0+60])b.cyl(x,-gy,z,3,3,84+gy,6,'#e8e8f0');b.box(0,86,z0+28,200,6,90,'#c83030','#f4f4f4');
  b.box(0,24,-280,220,60,60,'#3a3a48','#585868');b.box(0,22,-249,150,34,1,'#fff8c0');far(16,300,400,(x,z,r)=>b.box(x,20+r()*40,z,50,90+r()*80,50,'#181828','#282840'));
  for(let x=-860;x<860;x+=60)b.box(x,-gy+.2,s.hz+70,30,.3,3,'#f8d030')},
 hall(b,s,gy,far){far(34,150,420,(x,z,r)=>{const h=10+r()*26;b.box(x,-gy+h/2,z,30+r()*20,h,30+r()*20,['#d8c8b8','#b8c8d8','#e8d8a8','#c8b8d8'][(r()*4)|0],'#f4f4f4');b.cyl(x,-gy+h,z,16,0,10,4,'#a84838','#d86858')});
  b.cyl(s.hx-8,0,-s.hz+8,.8,.8,40,5,'#e8e8f0');b.box(s.hx-1,35,-s.hz+8,13,8,.6,'#8a78d8','#b8a8e8');for(const sx of[-1,1])b.box(sx*(s.hx-10),3,s.hz-10,10,6,10,'#888098','#b8b0c8')},
 data(b,s,gy,far){for(let i=-4;i<=4;i++)for(const z of[-s.hz-16,s.hz+16]){b.box(i*18,20,z,14,40,12,'#182030','#283850')}for(let i=-2;i<=2;i++)for(const x of[-s.hx-16,s.hx+16])b.box(x,20,i*20,12,40,14,'#182030','#283850');
  far(26,250,330,(x,z)=>b.box(x,60,z,30,150,30,'#101828','#203050'));b.cyl(0,0,-s.hz-44,10,8,12,8,'#484858','#686878');b.cyl(0,12,-s.hz-44,7,6,4,10,'#c02020','#ff4040')},
 pier(b,s,gy,far){for(let x=-s.hx;x<=s.hx;x+=26)for(const z of[-s.hz-1.5,s.hz+1.5]){b.cyl(x,-gy,z,2.2,2.2,gy+8,6,'#5a3a26','#8a6038')}
  b.box(s.hx+34,16,0,56,32,60,'#a85838','#d88858');b.cyl(s.hx+34,32,0,48,0,22,4,'#583828','#8a5838');
  far(14,330,420,(x,z,r)=>b.sph(x,-gy,z,60+r()*60,24+r()*30,60,8,5,'#385868','#587888'));for(let i=0;i<3;i++)b.sph(-180+i*26,-gy-2,-170,13-i*2,9-i,13,7,5,'#48b868','#88e0a0')},
 lanes(b,s,gy,far){for(const sz of[-1,1])for(let l=1;l<=2;l++){const z=sz*(s.hz+10+ (l-1)*84+42);b.box(0,-.4,z,s.hx*2,.8,72,'#d8b078','#f0d090');for(let i=0;i<10;i++){const r=i<4?0:i<7?1:i<9?2:3,k=i<4?i-1.5:i<7?i-5:i<9?i-7.5:0;b.cyl(-s.hx+10+r*5,0,z+k*6,1.5,1,7,6,'#f4f4f4','#ffffff')}}
  b.box(-s.hx-30,30,0,40,70,500,'#281838','#503070');b.box(s.hx+60,6,0,60,12,500,'#402858','#7048a0');for(let i=0;i<10;i++){const r=i<4?0:i<7?1:i<9?2:3,k=i<4?i-1.5:i<7?i-5:i<9?i-7.5:0;b.cyl(-s.hx-9+r*-0+ -r*0,9,k*6,1.5,1,7,6,'#f4f4f4','#ffffff')}
  b.box(0,90,0,500,4,560,'#181020','#281838')}};
/* things that move or glow, drawn every frame */
function stageDyn(id,s,K2){const gy=K2.gy,t=time;
 /* a fighter near an open edge lights it up under them: the closer, the brighter */
 if(FT.on&&FT.f&&G.scr==='fight')for(const f of FT.f){if(f.st==='out')continue;
  if(s.r){if(s.edge[0])continue;const l=Math.hypot(f.x,f.z)||1,dd=s.r-l;if(dd<20){const k=1-dd/20;for(let j=-3;j<=3;j++){const a=Math.atan2(f.z,f.x)+j*.07;sprite(Math.cos(a)*(s.r-.6),1.2,Math.sin(a)*(s.r-.6),7+k*5,[1,.3+.3*(1-k),.15],Math.min(1,k*1.7)*(1-Math.abs(j)/4.5),true)}}}
  else for(const[e,dd,ex,ez]of[[0,s.hz+f.z,f.x,-s.hz],[1,s.hz-f.z,f.x,s.hz],[2,s.hx+f.x,-s.hx,f.z],[3,s.hx-f.x,s.hx,f.z]]){if(s.edge[e]||dd>=20)continue;const k=1-dd/20;
   for(let j=-3;j<=3;j++){const along=e<2;sprite(ex+(along?j*5:0),1.2,ez+(along?0:j*5),7+k*5,[1,.3+.3*(1-k),.15],Math.min(1,k*1.7)*(1-Math.abs(j)/4.5),true)}}}
 if(K2.water){mPush();mT(0,-gy+1.4+Math.sin(t)*.4,0);mS(900,1,900);drawT(MESH.disc,{c:hex(K2.water),a:.55,unlit:true});mPop();for(let i=0;i<10;i++){const a=i*2.4+t*.05,r=120+i*23;sprite(Math.cos(a)*r,-gy+2,Math.sin(a)*r,18+6*Math.sin(t*2+i),[.8,.95,1],.25,true)}}
 if(K2.lava){for(let i=0;i<16;i++){const a=i*1.7,r=80+((i*53)%170),u=(t*.3+i*.37)%1;sprite(Math.cos(a)*r,-gy+u*70,Math.sin(a)*r,5*(1-u)+2,[1,.6,.2],.9*(1-u),true)}sprite(0,-gy,0,330,[1,.4,.1],.35,true)}
 const sg=(k,l,bg,fg,w,h)=>SIGN[k]||(SIGN[k]=signTex(l,bg,fg,w,h));
 if(id==='hearth'){for(const sx of[-1,1])for(const sz of[-1,1]){const fl=Math.sin(t*9+sx+sz*2);sprite(sx*(s.hx+8),23+fl*.4,sz*(s.hz+8),9+fl,[1,.62,.25],.95,true);sprite(sx*(s.hx+8),24,sz*(s.hz+8),30,[1,.5,.2],.22,true)}sprite(0,70,-s.hz-40,50+4*Math.sin(t*2),[1,.85,.4],.5,true)}
 else if(id==='lantern'){sprite(0,84,-250,110+10*Math.sin(t*1.7),[1,.86,.4],.75,true);sprite(0,84,-250,260,[1,.7,.3],.22,true);sprite(8,70,-246,30,[1,1,.9],.5+.4*Math.sin(t*13),true);for(let i=0;i<40;i++){const a=i*2.399,r=500,y=120+((i*97)%300);sprite(Math.cos(a)*r,y,Math.sin(a)*r,5+2*Math.sin(t*2+i),[1,1,1],.8,true)}}
 else if(id==='garden'){sprite(0,112,-420,60+6*Math.sin(t*2),[1,.86,.4],.6,true);for(let i=0;i<10;i++){const sx=i%2?1:-1,z=-50+((i/2)|0)*26,hop=Math.abs(Math.sin(t*6+i))*3;mPush();mT(sx*(s.hx+12),-gy+hop,z);mRY(sx*-1.57);mS(.9);draw(OBJ.sprout);mPop()}}
 else if(id==='stand')drawSign(sg('stand',["JUNE'S FARM STAND"],'#f0d890','#a83828',512,64),0,56,-s.hz-12,110,14,0);
 else if(id==='gas'){drawSign(sg('gas',['GAS-N-GO'],'#c83030','#fff8c0',256,64),0,64,-248,130,30,0,.15);drawSign(sg('gas2',['AIR IS FREE'],'#f4f4f4','#c83030',256,48),-60,30,-248.5,50,10,0);sprite(0,80,-s.hz+22,160,[1,1,.8],.14,true);for(let i=-2;i<=2;i++)sprite(i*30,13,-s.hz-2,6,[.4,1,.5],.8,true)}
 else if(id==='hall'){for(let i=0;i<7;i++){mPush();mT(0,-gy,0);mRY(i*.449);mRX(1.5708);mS(700,1,700);drawT(MESH.ring,{c:[1,1,1],a:.07+.03*Math.sin(t*1.5+i),unlit:true,nocull:true,glow:true});mPop()}drawSign(sg('hall',['TEMPORARILY'],'#b8a8e8','#ffffff',256,48),0,10,-s.hz-1,60,10,0)}
 else if(id==='data'){for(let i=0;i<40;i++){const side=i%4,k=(i*37)%9-4,on=Math.sin(t*(3+i%5)+i)>0;if(!on)continue;const c=i%3?[.3,1,.5]:[1,.3,.3],y=6+((i*13)%30);
   if(side<2)sprite(k*18+((i*7)%9)-4,y,(side?1:-1)*(s.hz+9.6),2.6,c,.95,true);else sprite((side===2?1:-1)*(s.hx+9.6),y,(k/2|0)*20+((i*5)%9)-4,2.6,c,.95,true)}
  sprite(0,16,-s.hz-44,26+8*Math.sin(t*4),[1,.2,.2],.6,true);drawSign(sg('data',['DO NOT PRESS'],'#101828','#ff4040',256,48),0,30,-s.hz-52,44,8,0)}
 else if(id==='pier'){sprite(-300,60,-560,150,[1,.7,.4],.8,true);drawSign(sg('pier',['BAIT'],'#f4e8c0','#a83828',128,48),s.hx+5.8,22,0,22,9,-1.5708);const bob=Math.sin(t*.8)*3;sprite(-154,-gy+10+bob,-170,3,[1,1,.6],.9,true)}
 else if(id==='lanes'){drawSign(sg('lanes',['GUTTER LANES'],'#281838','#ff60c0',512,64),-s.hx-9.6,40,0,150,18,1.5708,.2);drawSign(sg('lanes2',['GARY  300'],'#101018','#40ff80',256,48),-s.hx-9.4,62,0,60,10,1.5708,.2);for(let i=0;i<8;i++)sprite(-90+i*26,88,(i%2?1:-1)*60,40,[[1,.4,.8],[.4,.8,1]][i%2],.18+.08*Math.sin(t*3+i),true)}
 else if(id==='sunkeep'){sprite(380,260,-600,170,[1,.95,.7],.85,true);for(const sx of[-1,1]){const w=Math.sin(t*3+sx)*.2;mPush();mT(sx*290,150,0);mRY(w);mS(1,18,30);draw(MESH.cube,{c:[.8,.2,.2]});mPop()}}
 else if(id==='vault'){for(let i=0;i<14;i++){const a=i*2.1,r=70+((i*41)%160),u=(t*.5+i*.31)%1;sprite(Math.cos(a)*r,90-u*100,Math.sin(a)*r,2.4,[.8,.95,1],.7*(1-u),true)}}
 else if(id==='core'){}
}
function drawStage(id,camA){const S=buildStage(id),s=STX[id],K2=S.K;draw(S.deco);S.sec.forEach((m,i)=>{if(m&&!(camA!==undefined&&Math.abs(wrapA(i/8*6.2832-camA))<1.2))draw(m)});draw(S.floor,{tex:S.tex,c:K2.fc});stageDyn(id,s,K2);stageLife(id,s,K2,camA)}
function stageLight(id){const K2=SLOOK[id];setLight(K2.L[0],K2.L[1],K2.L[2]);setFog(K2.fog[0],K2.fog[1],K2.fog[2])}
