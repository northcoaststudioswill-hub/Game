/* =====================================================================
   OUTDOOR CAT — THE TOWN, TOLD APART
   STREETS  Every street is now an even ribbon down its real centre line
            (src/streets.js, from OpenStreetMap), as wide as its kind:
              the MAIN ROAD   four lanes, dark asphalt, double yellow
                              down the middle, white lane dashes and
                              edge lines, zebra crossings
              AVENUES         the through streets, double yellow line
              SIDE STREETS    narrow, paler, no lines, a stop bar where
                              they meet a bigger street
            with a sidewalk two steps wide along both sides.
   HOUSES   Every house faces its own street.
   SHOPS    The real shops, churches, schools, the gas stations and the
            post office are where they really are, with invented names:
            a storefront in the shop's colours, a sign, and for some a
            little more (a steeple, a gas canopy and pumps, a flagpole).
            Walk up to one and its name shows; the map marks them all.
   ===================================================================== */
'use strict';
/* wall, accent (awning, sign), and what the map marks it with */
const SHOPLOOK={auto:['#d8d4cc','#d84a2a','🔧'],storage:['#d0ccc4','#e08a1a','📦'],grocery:['#dfe4cf','#3a8a4a','🛒'],corner:['#e8d8b8','#c83a2a','🥤'],dollar:['#e0d8c0','#2a6ac8','💲'],thrift:['#d8c8b0','#8a4a9a','👕'],
 pet:['#e8e4d4','#e88a20','🐾'],groom:['#f0e2e8','#d85a9a','✂'],salon:['#ece0e4','#b03a7a','✂'],office:['#d4d4cc','#3a5a7a','🏢'],food:['#ecdcbc','#d8382a','🍔'],
 bank:['#dcd8cc','#2a6a4a','🏦'],gas:['#ececE4','#d83a2a','⛽'],church:['#d8ccb4','#6a4a3a','⛪'],school:['#c8806a','#2a4a8a','🏫'],post:['#e4e4e4','#2a4a9a','✉']};
/* the shops along the main road that OpenStreetMap does not name get a business each (invented) */
Object.assign(SHOPLOOK,{laundry:['#dce4ec','#3a8ac8','🧺'],hardware:['#d8d0c0','#c86a1a','🔨'],diner:['#ece4d0','#c83a4a','☕'],games:['#d8d4e4','#6a3ac8','🎮'],
 donut:['#f0e4e8','#e86aa8','🍩'],phone:['#dcdcdc','#2a8a8a','📱'],bike:['#e0e4d4','#3a9a3a','🚲'],flowers:['#f0e8e0','#d84a7a','🌷'],bakery:['#f0e4cc','#b8782a','🥐'],
 books:['#e4dccc','#5a3a8a','📚'],toys:['#ece0d0','#e8b020','🧸'],tailor:['#e0dcd4','#4a4a6a','🧵']});
const GENERIC=[['laundry','SUDSY LAUNDROMAT'],['hardware','NUTS & BOLTS HARDWARE'],['diner','THE BLUE PLATE DINER'],['games','PIXEL PALACE GAMES'],['donut','DOUGHNUT HOLE'],
 ['phone','FIX-IT PHONES'],['bike','SPOKES BIKE SHOP'],['flowers','PETAL PUSHERS'],['bakery','RISE & SHINE BAKERY'],['books','DOG-EARED BOOKS'],['toys','TOY CHEST'],['tailor','NEEDLE & THREAD']];
/* the big real places keep their own walls */
const SHOPWALL={school:'#b0684e',church:'#cfc4ac',post:'#c8ccd4',bank:'#d8d2c2',grocery:'#d8dccb'};
const RKCOL=[null,'#56565e','#4a4a52','#3a3a42','#42424a'];
/* which way a building should face: the side with a street (or a parking lot) closest outside it */
function frontOf(M,x,y,w,h){let best=0,bd=1e9;const S=[[x+w/2,y+h,0,1,0],[x+w/2,y,0,-1,1],[x+w,y+h/2,1,0,2],[x,y+h/2,-1,0,3]];
 for(const[px,py,dx,dy,f]of S)for(let t=3;t<200;t+=4){const c=M.cell(px+dx*t,py+dy*t);if(c===1||c===4){if(t<bd){bd=t;best=f}break}}return best}
/* a house-sized building that is a shop: flat roof, glass front, awning, sign band */
function shopFront(M,x,y,w,h,face,kind){const L=SHOPLOOK[kind]||SHOPLOOK.office,wall=L[0],acc=L[1],cx=x+w/2,cz=y+h/2,ry=[0,Math.PI,Math.PI/2,-Math.PI/2][face];
 const FW=face<2?w:h,FD=face<2?h:w,ht=kind==='church'?34:28,z=FD/2+.4;solid(M,x,y,w,h);M._roof='#8a8680';
 bld(M,x,y,w,h,ht+(kind==='church'?46:10),b=>{b.xf(cx,0,cz,0,ry,0);
  b.box(0,ht/2,0,FW,ht,FD,shade(wall,.8),wall);b.box(0,ht+1.2,0,FW+2,2.4,FD+2,shade(wall,.55),'#8a8680');if(FW*FD>1800)for(const u of[-.25,.2])b.box(FW*u,ht+5,-FD*.15,9,6,7,'#a8acb0','#c8ccd0');
  b.box(0,10,z,FW*.7,14,.8,'#2a3a4a','#8ac8e8');b.box(0,18,z+.2,FW*.72,1.4,1,'#f0f0ec');
  b.box(0,ht-6,z+.3,FW*.8,7,1.2,shade(acc,.8),acc);for(let i=0;i<5;i++)b.box(-FW*.3+i*FW*.15,ht-6,z+1,FW*.08,3,.4,'#fff8e8');
  b.xf(0,19,z+4,.45,0,0).box(0,0,0,FW*.76,1.2,9,shade(acc,.75),acc).rst();
  b.box(0,ht+2.6,FD/2-4,FW+2,.4,8,acc);b.box(0,ht+7,FD/2-3,FW*.7,8,1.6,shade(acc,.8),acc);for(let i=0;i<5;i++)for(const zz of[-.9,.9])b.box(-FW*.26+i*FW*.13,ht+7.4,FD/2-3+zz,FW*.07,3.4,.3,'#fff8e8');
  if(kind==='church'){b.box(0,ht+10,-FD*.1,10,20,10,shade(wall,.85),wall);b.cyl(0,ht+20,-FD*.1,7.5,0,18,4,'#5a4a40','#6a5a50');b.box(0,ht+42,-FD*.1,1,8,1,'#e8d070');b.box(0,ht+43,-FD*.1,5,1,1,'#e8d070')}
  b.rst()})}
/* a sign on the street side of a bigger building (the traced shop strips), and the extras some kinds of place have */
function shopDress(M,B,kind,face,ht,strips){const L=SHOPLOOK[kind==='church0'?'church':kind]||SHOPLOOK.office,acc=L[1],x=B.x,y=B.y,w=B.w,h=B.h,cx=x+w/2,cz=y+h/2,ry=[0,Math.PI,Math.PI/2,-Math.PI/2][face];
 const FW=face<2?w:h,FD=face<2?h:w,wp=(lx,lz)=>[cx+Math.cos(ry)*lx+Math.sin(ry)*lz,cz-Math.sin(ry)*lx+Math.cos(ry)*lz];
 if(strips&&strips.length){/* the sign goes on the wall that really faces the street: the strip of the building furthest forward that side */
  const fr=s=>face===0?s.y+s.h:face===1?-s.y:face===2?s.x+s.w:-s.x,wide=s=>face<2?s.w:s.h,S=strips.filter(s=>wide(s)>=16).sort((a,b)=>fr(b)-fr(a))[0]||strips[0];
  const sx=S.x+S.w/2,sz=S.y+S.h/2,SW=Math.min(wide(S)*.7,70),SD=(face<2?S.h:S.w)/2+.6,sh=(S.ht||ht)+2;
  opAt(M,sx,sz,b=>{b.xf(sx,0,sz,0,ry,0);b.box(0,sh-7,SD,SW,8,1.4,shade(acc,.8),acc);for(let i=0;i<6;i++)b.box(-SW*.38+i*SW*.152,sh-7,SD+.8,SW*.09,3.4,.4,'#fff8e8');
   b.box(0,9,SD,Math.min(wide(S)*.55,60),12,.8,'#2a3a4a','#8ac8e8');b.xf(0,17,SD+4,.45,0,0).box(0,0,0,Math.min(wide(S)*.6,64),1.2,8,shade(acc,.75),acc).rst();
   /* seen from above or from behind too: a stripe along the roof's front edge and a sign standing on the roof */
   b.box(0,sh-1.4,SD-4,SW+8,.4,8,acc);b.box(0,sh+4,SD-3,SW*.8,9,1.6,shade(acc,.8),acc);for(let i=0;i<6;i++)for(const zz of[-.9,.9])b.box(-SW*.3+i*SW*.12,sh+4.4,SD-3+zz,SW*.07,3.6,.3,'#fff8e8');
   for(const xx of[-SW*.3,SW*.3])b.box(xx,sh-.8,SD-3,1,2,1,'#606468');b.rst()})}
 if(kind==='church0')kind='church';else if(kind==='church'&&strips){const S=strips.slice().sort((a,b)=>b.w*b.h-a.w*a.h)[0],tx=S.x+S.w/2,tz=S.y+S.h/2,th=(S.ht||ht)+2;
  opAt(M,tx,tz,b=>{b.box(tx,th+12,tz,12,24,12,'#d8ccb4','#e8dcc4');b.cyl(tx,th+24,tz,9,0,20,4,'#5a4a40','#6a5a50');b.box(tx,th+48,tz,1.2,10,1.2,'#e8d070');b.box(tx,th+50,tz,6,1.2,1.2,'#e8d070')})}
 /* out front: a flagpole for a school or the post office, a tall sign for food, a canopy and pumps for gas */
 const out=(d)=>wp(0,FD/2+d);
 if(kind==='school'||kind==='post'){const[fx,fz]=out(22),ok=M.cell(fx,fz)!==1;if(ok)opAt(M,fx,fz,b=>{b.cyl(fx+FW*.0,0,fz,.8,.6,46,5,'#c8ccd0','#e0e4e8');b.box(fx+5.5,41,fz,10,6,.4,'#c83a3a','#2a4a8a');b.box(fx+3,42.5,fz,5,3,.5,'#2a4a8a')})}
 if(kind==='food'){const s=wp(FW/2+8,FD/2+16);if(M.cell(s[0],s[1])!==1){solid(M,s[0]-2,s[1]-2,4,4);opAt(M,s[0],s[1],b=>{b.cyl(s[0],0,s[1],1.4,1.2,44,5,'#8a8a90','#a0a0a8');b.xf(s[0],50,s[1],0,ry,0).box(0,0,0,18,12,2.4,shade(acc,.8),acc).box(0,0,1.3,12,5,.4,'#fff4d8').rst()})}}
 if(kind==='gas'){const[gx,gz]=out(46);if(M.cell(gx,gz)!==1&&!mapBlocked(M,gx,gz,30)){
   for(const[a,c]of[[-26,-12],[26,-12],[-26,12],[26,12]]){const p=[gx+Math.cos(ry)*a+Math.sin(ry)*c,gz-Math.sin(ry)*a+Math.cos(ry)*c];solid(M,p[0]-2,p[1]-2,4,4)}
   for(const a of[-13,13]){const p=[gx+Math.cos(ry)*a,gz-Math.sin(ry)*a];solid(M,p[0]-4,p[1]-3,8,6,true)}
   opAt(M,gx,gz,b=>{b.xf(gx,0,gz,0,ry,0);b.box(0,.12,0,74,.2,44,'#b8b4ac');for(const[a,c]of[[-26,-12],[26,-12],[-26,12],[26,12]])b.box(a,13,c,2.6,26,2.6,'#e8e8e4');
    b.box(0,27,0,76,3,46,'#f0f0ec','#f4f4f0');b.box(0,27,23.2,76,3,.6,acc);b.box(0,27,-23.2,76,3,.6,acc);
    for(const a of[-13,13]){b.box(a,1,0,9,2,7,'#a8a8a0');b.box(a,7,0,5,10,3.4,shade(acc,.85),acc);b.box(a,9,1.8,3,3,.3,'#203040')}b.rst()})}}}
/* the shops from src/streets.js onto the map: a storefront or a sign, a name for the place, a mark for the map */
/* the school: a canopy over the front doors, the sign out by the street, a yellow bus at the curb, a playground out back */
function schoolDress(M,G,face,ht,rnd){const cx=G.x+G.w/2,cz=G.y+G.h/2,ry=[0,Math.PI,Math.PI/2,-Math.PI/2][face],FW=face<2?G.w:G.h,FD=face<2?G.h:G.w,cs=Math.cos(ry),sn=Math.sin(ry),wp=(lx,lz)=>[cx+cs*lx+sn*lz,cz-sn*lx+cs*lz],free=(p,r)=>M.cell(p[0],p[1])!==1&&!mapBlocked(M,p[0],p[1],r);
 const door=wp(0,FD/2+8);opAt(M,door[0],door[1],b=>{b.xf(cx,0,cz,0,ry,0);const z=FD/2;b.box(0,16,z+8,40,2,18,'#e8e4dc','#f4f0e8');for(const a of[-18,18])b.box(a,8,z+15,2,16,2,'#e8e4dc');b.box(0,7,z+.5,20,14,1,'#3a2a20','#8ac8e8');
  for(let i=0;i<Math.floor(FW/22);i++){const x=-FW/2+11+i*22;if(Math.abs(x)<24)continue;b.box(x,10,z+.4,12,8,.6,'#2a3a4a','#9ad0f0');b.box(x,26,z+.4,12,8,.6,'#2a3a4a','#9ad0f0')}b.rst()});
 const sg=wp(FW*.32,FD/2+40);if(free(sg,10)){solid(M,sg[0]-12,sg[1]-4,24,8,true);opAt(M,sg[0],sg[1],b=>{b.xf(sg[0],0,sg[1],0,ry,0).box(0,3,0,28,6,6,'#8a4a3a','#a85a48').box(0,11,0,24,10,2.4,'#1e3a6a','#2a4a8a');for(let i=0;i<4;i++)b.box(-7.5+i*5,12,1.3,3.6,2,.4,'#ffffff');b.box(0,8,1.3,16,1,.4,'#ffd94d').rst()})}
 for(const[lx,d]of[[-.2,70],[.2,70],[-.2,95],[.2,95],[0,120],[-.35,120],[.35,120]]){const bp=wp(FW*lx,FD/2+d);if(!free(bp,24))continue;const yaw=ry+Math.PI/2;solid(M,bp[0]-(face<2?36:11),bp[1]-(face<2?11:36),face<2?72:22,face<2?22:72);M.cars.push({x:bp[0]-20,y:bp[1]-10,w:40,h:20});
  opAt(M,bp[0],bp[1],b=>{b.xf(bp[0],0,bp[1],0,yaw,0).box(0,12,0,20,18,68,'#d8a018','#f0b820').box(0,15,0,20.4,5,60,'#20242c').box(0,4,0,20.6,2,69,'#2a2a2a').box(0,12,34.4,16,8,.6,'#20242c','#8ac8e8');
   for(const z of[-24,24])for(const x of[-10.4,10.4])b.box(x,3,z,1.4,6,6,'#18181c');b.box(0,22,0,6,2,20,'#e8e8e8').rst()});break}
 for(const d of[60,90]){const pp=wp(FW*.25,-FD/2-d);if(free(pp,40)&&M.cell(pp[0],pp[1])!==4){playset(M,pp[0]-45,pp[1]-35,90,70,rnd);break}}}
/* the church: the steeple over the front door, coloured windows, the sign board out by the street */
function churchDress(M,G,face,strips){const cx=G.x+G.w/2,cz=G.y+G.h/2,ry=[0,Math.PI,Math.PI/2,-Math.PI/2][face],FW=face<2?G.w:G.h,FD=face<2?G.h:G.w,cs=Math.cos(ry),sn=Math.sin(ry),wp=(lx,lz)=>[cx+cs*lx+sn*lz,cz-sn*lx+cs*lz];
 const fr=s=>face===0?s.y+s.h:face===1?-s.y:face===2?s.x+s.w:-s.x,S=strips.slice().sort((a,b)=>fr(b)-fr(a))[0]||G,sx=S.x+S.w/2,sz=S.y+S.h/2,SD=(face<2?S.h:S.w)/2,SW=face<2?S.w:S.h,th=(S.ht||30)+2;
 opAt(M,sx,sz,b=>{b.xf(sx,0,sz,0,ry,0);b.box(0,th+14,SD-8,14,28,14,'#d8ccb4','#e8dcc4');b.box(0,th+20,SD-.8,6,9,.6,'#3a2a20');b.cyl(0,th+28,SD-8,10.5,0,26,4,'#4a3a34','#5a4a40');
  b.box(0,th+60,SD-8,1.4,12,1.4,'#e8d070');b.box(0,th+63,SD-8,7,1.4,1.4,'#e8d070');b.box(0,9,SD+.5,10,18,1,'#5a3a24','#7a4a2a');
  const G2=['#c83a3a','#3a6ac8','#e8b020','#3a9a5a'];for(let i=0;i<Math.floor(SW/18);i++){const x=-SW/2+9+i*18;if(Math.abs(x)<12)continue;b.box(x,14,SD+.4,6,14,.6,'#3a3030',G2[i%4]);b.box(x,14,SD+.8,6,1,.4,'#3a3030');b.box(x,14,SD+.8,1,14,.4,'#3a3030')}b.rst()});
 const mq=wp(FW*.3,FD/2+36);if(M.cell(mq[0],mq[1])!==1&&!mapBlocked(M,mq[0],mq[1],10)){solid(M,mq[0]-13,mq[1]-3,26,6,true);opAt(M,mq[0],mq[1],b=>{b.xf(mq[0],0,mq[1],0,ry,0).box(0,2,0,30,4,6,'#a8a098').box(-13,10,0,2,16,2,'#4a3a34').box(13,10,0,2,16,2,'#4a3a34').box(0,13,0,24,12,1.6,'#f4f0e8','#ffffff');
  for(let r=0;r<3;r++)b.box(-2+(r%2)*3,16-r*3.2,.9,14+(r%2)*4,1.6,.3,'#20242c');b.box(0,20.5,0,26,1.6,2.4,'#4a3a34').rst()})}}
function townShops(M,H,BL,BG,rnd){if(typeof STREETMAP==='undefined')return;M.shops=[];const U=MU;
 for(const[name,kind,t,i,px,py]of STREETMAP.shops){let R,face;
  if(t==='h'){const h=H[i];if(!h||h.shop)continue;h.shop=kind;R=h}
  else{/* a shop in a store: its own bay in the store it stands in (src/stores.js) */
   const b=BL[i];if(!b||b.shop)continue;b.shop=kind;const G=BG.find(g=>b.x>=g.x-1&&b.y>=g.y-1&&b.x+b.w<=g.x+g.w+1&&b.y+b.h<=g.y+g.h+1)||b,m=storeAt(M,b.x+b.w/2,b.y+b.h/2);
   if(kind==='school'||kind==='church'){if(G.shop)continue;G.shop=kind;R=G;face=m?m.face:frontOf(M,G.x,G.y,G.w,G.h);
    if(kind==='school')schoolDress(M,G,face,(m?m.ht:40)+4,rnd);else churchDress(M,G,face,m?m.sibs:[b]);if(m&&!m.bays.length)storeAddShop(M,m,kind,name)}
   else{if(!m)continue;let bay=storeAddShop(M,m,kind,name),mm=m;if(!bay)for(const s of m.sibs){bay=storeAddShop(M,s,kind,name);if(bay){mm=s;break}}if(!bay)continue;
    face=mm.face;shopDress(M,mm,kind,face,mm.ht+4,null);const r=bay.rect;R={x:r[0],y:r[1],w:r[2]-r[0],h:r[3]-r[1]}}}
  if(t==='h')shopDress(M,R,kind,R.face,28,null);
  PLACES.unshift([name,R.x/U-4,R.y/U-4,(R.x+R.w)/U+4,(R.y+R.h)/U+4,0]);M.shops.push({name,kind,x:R.x+R.w/2,y:R.y+R.h/2})}
 /* the rest of the shop buildings on the main road and the avenues get a business each: a sign, a window, an awning */
 const onBig=(g)=>{for(let t=4;t<170;t+=10)for(const[px,py]of[[g.x+g.w/2,g.y+g.h+t],[g.x+g.w/2,g.y-t],[g.x+g.w+t,g.y+g.h/2],[g.x-t,g.y+g.h/2]]){const k=M.rk[((py/MCELL)|0)*M.cols+((px/MCELL)|0)];if(M.cell(px,py)===1&&k>=2&&k<=3)return true}return false};
 /* every other store on the main road and the avenues: a business in each bay it has room for */
 let gi=0;for(const m of STORES.slice().sort((a,b)=>a.y-b.y||a.x-b.x)){if(m.bays.length||m.w*m.h<1200||!onBig(m))continue;const n=bayCap(m);
  for(let k=0;k<n;k++){const[kind,name]=GENERIC[(gi++)%GENERIC.length],bay=storeAddShop(M,m,kind,name);if(!bay)break;const r=bay.rect;
   PLACES.unshift([name,r[0]/U-2,r[1]/U-2,r[2]/U+2,r[3]/U+2,0]);M.shops.push({name,kind,x:bay.door.x,y:bay.door.y})}}
 /* the rest, off the big roads: workaday trades, each with one proper front (roll-up doors for the garages) */
 const TRADE=[['auto','KWIK LUBE & TIRE'],['storage','SAFE-T STORAGE'],['office','PAWS & CLAWS INSURANCE'],['auto','BODY WORKS COLLISION'],['office','MAPLE DENTAL'],['storage','U-STOW-IT'],['office','GROVE REALTY'],['auto','BRAKE BROTHERS']];
 let ti=0;for(const m of STORES.slice().sort((a,b)=>a.y-b.y||a.x-b.x)){if(m.bays.length||m.w*m.h<1200||storeFrame(m).FW<40||storeFrame(m).FD<30)continue;const[kind,name]=TRADE[(ti++)%TRADE.length],bay=storeAddShop(M,m,kind,name);if(!bay)continue;const r=bay.rect;
  PLACES.unshift([name,r[0]/U-2,r[1]/U-2,r[2]/U+2,r[3]/U+2,0]);M.shops.push({name,kind,x:bay.door.x,y:bay.door.y})}
 storeFronts(M);
 M.shopN=M.shops.length}
/* ---------------- the streets, drawn smooth ----------------
   The ground is a grid of 6-unit cells, so on its own a street's edge steps. Each street is also laid down as smooth
   ribbons along its own (smoothed) centre line: the asphalt, a raised curb, and the sidewalk each side; the painted
   lines run as continuous strips and stop short of every junction; a street that runs off the side of the map runs on
   out of sight instead of stopping dead at the edge. */
function streetPaint(M,D,cell){const U=MU,deg=M.cdeg||{},C=M.chains||[];
 const RIB=M.ribs=new Map(),tk=(x,z)=>Math.floor(x/700)+','+Math.floor(z/700)/* the tiles are 700 across (MAPCH, set later) */,ribAdd=(x,z,q)=>{const k=tk(x,z);let L=RIB.get(k);if(!L)RIB.set(k,L=[]);L.push(q);if(x<0||z<0||x>M.w||z>M.h)opAt(M,x,z,()=>{})};
 const SIDE=shade(WALK,1.06),CURB='#c8c4ba',YEL='#e8c040',WHT='#ecece4',RY={1:.02,2:.026,3:.032},APRON=shade(WALK,.94);
 /* each dead end's turnaround: how far the street reaches round its end (the ground decides), for a curb and sidewalk all round */
 const BULB=[];for(const ch of C){for(const[n,p,cu]of[[ch.a,ch.P[0],ch.cut[0]],[ch.b,ch.P[ch.P.length-1],ch.cut[1]]]){if(deg[n]!==1||cu)continue;const x=p[0],z=p[1];if(x<40||z<40||x>M.w-40||z>M.h-40)continue;
  const Ds=[];for(let a=0;a<16;a++){let d=4;while(d<160&&cell(x+Math.cos(a*.3927)*d,z+Math.sin(a*.3927)*d)===1)d+=3;Ds.push(d)}Ds.sort((p,q)=>p-q);
  /* the middle measure (the way the street comes in reads long), no wider than a turnaround is */
  const r=Math.min(Ds[8],ch.hw*2.3);if(r>ch.hw*1.25)BULB.push([x,z,r,ch.k])}}
 for(const[x,z,r,k]of BULB){const n=Math.max(16,Math.round(r/5));for(let i=0;i<n;i++){const a0=i/n*6.283,a1=(i+1)/n*6.283,P=(a,rr)=>[x+Math.cos(a)*rr,z+Math.sin(a)*rr],mx=x+Math.cos((a0+a1)/2)*(r+7),mz=z+Math.sin((a0+a1)/2)*(r+7);
  ribAdd(mx,mz,[P(a0,r-1),P(a1,r-1),[x,z],[x,z],RKCOL[k]||ROAD,.02]);/* the turnaround, filled */
  if(cell(mx,mz)===1)continue;/* where the street comes in: no curb or sidewalk across it */ribAdd(mx,mz,[P(a0,r-1),P(a1,r-1),P(a1,r+1.2),P(a0,r+1.2),CURB,.08]);ribAdd(mx,mz,[P(a0,r+1.2),P(a1,r+1.2),P(a1,r+14),P(a0,r+14),SIDE,.05])}}
 M.bulbs=BULB;let drives=0;
 for(const ch of C){const k=ch.k,hw=ch.hw;let P=ch.P.map(p=>p.slice());if(P.length<2)continue;
  /* off the side of the map: on out of sight */
  for(const end of[0,1]){const A=end?P[P.length-1]:P[0],B=end?P[P.length-2]:P[1],n=end?ch.b:ch.a;if(deg[n]!==1||ch.cut[end])continue;
   const out=A[0]<40||A[1]<40||A[0]>M.w-40||A[1]>M.h-40;if(!out||(typeof MAPNORTH!=='undefined'&&M.limY&&A[1]<M.limY(A[0])+60))continue;
   const dx=A[0]-B[0],dy=A[1]-B[1],l=Math.hypot(dx,dy)||1,far=[A[0]+dx/l*700,A[1]+dy/l*700];if(end)P.push(far);else P.unshift(far)}
  const ext0=P.length>ch.P.length&&P[0][0]===ch.P[0][0]&&P[0][1]===ch.P[0][1]?0:P.length>ch.P.length?Math.hypot(P[0][0]-P[1][0],P[0][1]-P[1][1]):0;
  const R=[];for(let j=0;j+1<P.length;j++){const a=P[j],b=P[j+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(l/48));for(let t=0;t<n;t++)R.push([a[0]+(b[0]-a[0])*t/n,a[1]+(b[1]-a[1])*t/n])}R.push(P[P.length-1]);
  /* the normal at each point, mitred */
  const N=R.map((p,j)=>{const a=R[Math.max(0,j-1)],b=R[Math.min(R.length-1,j+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return[-dy/l,dx/l]});
  const cum=[0];for(let j=1;j<R.length;j++)cum.push(cum[j-1]+Math.hypot(R[j][0]-R[j-1][0],R[j][1]-R[j-1][1]));const L=cum[cum.length-1];
  const at=s=>{let j=1;while(j<R.length-1&&cum[j]<s)j++;const u=clamp((s-cum[j-1])/((cum[j]-cum[j-1])||1),0,1);return[R[j-1][0]+(R[j][0]-R[j-1][0])*u,R[j-1][1]+(R[j][1]-R[j-1][1])*u,N[j-1][0]+(N[j][0]-N[j-1][0])*u,N[j-1][1]+(N[j][1]-N[j-1][1])*u]};
  const onMap=(x,z)=>x>=0&&z>=0&&x<M.w&&z<M.h,ofs=(q,o)=>[q[0]+q[2]*o,q[1]+q[3]*o];
  /* where each side's curb starts and stops: at a junction, where its corner begins */
  const c0=ch.cut[0],c1=ch.cut[1];
  for(const sd of[-1,1]){const a0=c0?(sd>0?c0.tL:c0.tR)+ext0:0,a1=L-(c1?(sd>0?c1.tL:c1.tR):0);if(a1-a0<1)continue;const n=Math.max(1,Math.ceil((a1-a0)/24));
   /* the driveways into the lots along this side: a gap in the curb, the sidewalk carried across as an apron */
   const lotAt=s=>{const q=at(s),p=ofs(q,sd*(hw+22));return onMap(p[0],p[1])&&cell(p[0],p[1])===4},drv=[];
   if(k>=2){let run=-1;for(let s=a0;s<=a1+12;s+=12){const lot=s<=a1&&lotAt(s);if(lot&&run<0)run=s;if(!lot&&run>=0){const len=s-run;if(len>=48){const nd=Math.max(1,Math.floor(len/170));for(let d=0;d<nd;d++){const mid=run+len*(d+.5)/nd;drv.push([mid-15,mid+15])}}run=-1}}}
   const br=[];for(let t=0;t<=n;t++)br.push(a0+(a1-a0)*t/n);for(const d of drv)for(const v of d)if(v>a0&&v<a1)br.push(v);for(const h of ch.holes||[])if(h.sd===sd)for(const v of[h.s0+ext0,h.s1+ext0])if(v>a0&&v<a1)br.push(v);br.sort((p,q)=>p-q);
   for(let t=0;t+1<br.length;t++){const s=br[t],e=br[t+1];if(e-s<.2)continue;const qa=at(s),qb=at(e),cm=ofs(at((s+e)/2),sd*(hw+7)),ox=cm[0],oz=cm[1],c=onMap(ox,oz)?cell(ox,oz):2;
    /* no sidewalk across another street, the highway or the creek */
    const ci=onMap(ox,oz)?((oz/MCELL)|0)*M.cols+((ox/MCELL)|0):-1;if(c===8||ci>=0&&M.rk[ci]===4||ci>=0&&c===1&&M.rk[ci]>0&&M.rk[ci]!==k&&!(M.juncs||[]).some(j=>Math.hypot(j.x-ox,j.y-oz)<j.R+20))continue;
    if(BULB.some(b=>Math.hypot(ox-b[0],oz-b[1])<b[2]+6))continue;
    const nearEdge=!onMap(qa[0],qa[1])||!onMap(qb[0],qb[1])||ox<30||oz<30||ox>M.w-30||oz>M.h-30;
    if(nearEdge)ribAdd(ox,oz,[ofs(qa,0),ofs(qb,0),ofs(qb,sd*hw),ofs(qa,sd*hw),RKCOL[k]||ROAD,RY[k]||.02]);
    if((ch.holes||[]).some(h=>h.sd===sd&&(s+e)/2>h.s0+ext0&&(s+e)/2<h.s1+ext0))continue;const dv=drv.some(d=>(s+e)/2>d[0]&&(s+e)/2<d[1]);if(dv)drives++;
    ribAdd(ox,oz,[ofs(qa,sd*(hw-6)),ofs(qb,sd*(hw-6)),ofs(qb,sd*(hw-1)),ofs(qa,sd*(hw-1)),RKCOL[k]||ROAD,RY[k]||.02]);
    if(!dv)ribAdd(ox,oz,[ofs(qa,sd*(hw-1)),ofs(qb,sd*(hw-1)),ofs(qb,sd*(hw+1.2)),ofs(qa,sd*(hw+1.2)),CURB,.08]);
    else ribAdd(ox,oz,[ofs(qa,sd*(hw-1)),ofs(qb,sd*(hw-1)),ofs(qb,sd*(hw+1.2)),ofs(qa,sd*(hw+1.2)),APRON,.05]);
    ribAdd(ox,oz,[ofs(qa,sd*(hw+1.2)),ofs(qb,sd*(hw+1.2)),ofs(qb,sd*(hw+14)),ofs(qa,sd*(hw+14)),dv?APRON:SIDE,.05])}
   (M.lotDrives||(M.lotDrives=[])).push(...drv.map(d=>{const q=at((d[0]+d[1])/2),p=ofs(q,sd*(hw+8));return{x:p[0],y:p[1],nx:q[2]*sd,ny:q[3]*sd,k}}))}
  /* the painted lines: continuous through every bend, stopping short of each junction (and of a dead end's turnaround) */
  const st=(n,c)=>c?c.S+12:deg[n]===1?hw+4:0;const s0=st(ch.a,c0)+ext0,s1=L-st(ch.b,c1);
  const line=(o,w,col,dash)=>{const step=dash?24:16;for(let s=s0;s<s1-1;s+=step){const e2=Math.min(s1,s+(dash?10:step)),a=at(s),b=at(e2),mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;
    const P4=[[a[0]+a[2]*(o-w/2),a[1]+a[3]*(o-w/2)],[b[0]+b[2]*(o-w/2),b[1]+b[3]*(o-w/2)],[b[0]+b[2]*(o+w/2),b[1]+b[3]*(o+w/2)],[a[0]+a[2]*(o+w/2),a[1]+a[3]*(o+w/2)]];ribAdd(mx,mz,P4.concat([col,.1]))}};
  if(k>=2){line(1.4,1.2,YEL);line(-1.4,1.2,YEL)}
  if(k===3){line(hw*.5,1,WHT,true);line(-hw*.5,1,WHT,true);line(hw-3.5,.9,WHT);line(-hw+3.5,.9,WHT)}
  /* at each junction: a zebra crossing just back from the corners (and a stop bar, where a smaller street meets a bigger one) */
  const shortLink=c0&&c1&&L-ext0-c0.S-c1.S<70;for(const[end,cu]of[[0,c0],[1,c1]]){if(!cu||L<cu.S+20||shortLink&&cu.J.k<=(end?c0:c1).J.k&&end===1)continue;const sA=end===0?cu.S+5+ext0:L-cu.S-5,q=at(clamp(sA,0,L)),dir=[q[3],-q[2]],big=cu.J&&cu.J.k>k;
   for(let x=-hw+4;x<=hw-4;x+=7){const c=[q[0]+q[2]*x,q[1]+q[3]*x];ribAdd(c[0],c[1],[[c[0]-q[2]*1.7-dir[0]*5.5,c[1]-q[3]*1.7-dir[1]*5.5],[c[0]+q[2]*1.7-dir[0]*5.5,c[1]+q[3]*1.7-dir[1]*5.5],[c[0]+q[2]*1.7+dir[0]*5.5,c[1]+q[3]*1.7+dir[1]*5.5],[c[0]-q[2]*1.7+dir[0]*5.5,c[1]-q[3]*1.7+dir[1]*5.5],WHT,.11])}
   if(big){/* the stop bar, just behind the crossing */const sb=clamp(sA+(end===0?9:-9),0,L),qb=at(sb),o0=-(hw-3),o1=hw-3;
    ribAdd(qb[0],qb[1],[[qb[0]+qb[2]*o0-dir[0]*1.2,qb[1]+qb[3]*o0-dir[1]*1.2],[qb[0]+qb[2]*o1-dir[0]*1.2,qb[1]+qb[3]*o1-dir[1]*1.2],[qb[0]+qb[2]*o1+dir[0]*1.2,qb[1]+qb[3]*o1+dir[1]*1.2],[qb[0]+qb[2]*o0+dir[0]*1.2,qb[1]+qb[3]*o0+dir[1]*1.2],WHT,.11])}}}
 if(M.juncs)juncPaint(M,ribAdd,RKCOL,CURB,SIDE);M.driveN=drives;
 /* the ribbons go into the ground of their piece of town (textured like the ground), one face up */
 {const cols=M.cols,rows=M.rows,wj=M.wj=new Uint8Array(cols*rows),S=MCELL;for(const j of M.juncs||[]){const r=j.R+12,x=j.x,z=j.y;for(let rr=Math.max(0,Math.floor((z-r)/S));rr<=Math.min(rows-1,Math.floor((z+r)/S));rr++)for(let cc=Math.max(0,Math.floor((x-r)/S));cc<=Math.min(cols-1,Math.floor((x+r)/S));cc++)if(Math.hypot(cc*S+S/2-x,rr*S+S/2-z)<r)wj[rr*cols+cc]=1}}
 M.ribbonTile=(t,g)=>{const L=RIB.get(t.kx+','+t.ky);if(!L)return;for(const q of L){let p=[q[0],q[1],q[2],q[3]].map(v=>[v[0],q[5],v[1]]);
  if((p[1][0]-p[0][0])*(p[2][2]-p[0][2])-(p[1][2]-p[0][2])*(p[2][0]-p[0][0])>0)p=[p[0],p[3],p[2],p[1]];const c=q[4];
  g.quad(p[0],p[1],p[2],p[3],c,c,c,c,[p[0][0]/40,p[0][2]/40,p[1][0]/40,p[1][2]/40,p[2][0]/40,p[2][2]/40,p[3][0]/40,p[3][2]/40])}}}
