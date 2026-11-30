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
const SHOPLOOK={grocery:['#dfe4cf','#3a8a4a','🛒'],corner:['#e8d8b8','#c83a2a','🥤'],dollar:['#e0d8c0','#2a6ac8','💲'],thrift:['#d8c8b0','#8a4a9a','👕'],
 pet:['#e8e4d4','#e88a20','🐾'],groom:['#f0e2e8','#d85a9a','✂'],salon:['#ece0e4','#b03a7a','✂'],office:['#d4d4cc','#3a5a7a','🏢'],food:['#ecdcbc','#d8382a','🍔'],
 bank:['#dcd8cc','#2a6a4a','🏦'],gas:['#ececE4','#d83a2a','⛽'],church:['#d8ccb4','#6a4a3a','⛪'],school:['#c8806a','#2a4a8a','🏫'],post:['#e4e4e4','#2a4a9a','✉']};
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
  if(kind==='church'){b.box(0,ht+10,-FD*.1,10,20,10,shade(wall,.85),wall);b.cyl(0,ht+20,-FD*.1,7.5,0,18,4,'#5a4a40','#6a5a50');b.box(0,ht+42,-FD*.1,1,8,1,'#e8d070');b.box(0,ht+43,-FD*.1,5,1,1,'#e8d070')}
  b.rst()})}
/* a sign on the street side of a bigger building (the traced shop strips), and the extras some kinds of place have */
function shopDress(M,B,kind,face,ht,strips){const L=SHOPLOOK[kind]||SHOPLOOK.office,acc=L[1],x=B.x,y=B.y,w=B.w,h=B.h,cx=x+w/2,cz=y+h/2,ry=[0,Math.PI,Math.PI/2,-Math.PI/2][face];
 const FW=face<2?w:h,FD=face<2?h:w,wp=(lx,lz)=>[cx+Math.cos(ry)*lx+Math.sin(ry)*lz,cz-Math.sin(ry)*lx+Math.cos(ry)*lz];
 if(strips&&strips.length){/* the sign goes on the wall that really faces the street: the strip of the building furthest forward that side */
  const fr=s=>face===0?s.y+s.h:face===1?-s.y:face===2?s.x+s.w:-s.x,wide=s=>face<2?s.w:s.h,S=strips.filter(s=>wide(s)>=16).sort((a,b)=>fr(b)-fr(a))[0]||strips[0];
  const sx=S.x+S.w/2,sz=S.y+S.h/2,SW=Math.min(wide(S)*.7,70),SD=(face<2?S.h:S.w)/2+.6,sh=(S.ht||ht)+2;
  opAt(M,sx,sz,b=>{b.xf(sx,0,sz,0,ry,0);b.box(0,sh-7,SD,SW,8,1.4,shade(acc,.8),acc);for(let i=0;i<6;i++)b.box(-SW*.38+i*SW*.152,sh-7,SD+.8,SW*.09,3.4,.4,'#fff8e8');
   b.box(0,9,SD,Math.min(wide(S)*.55,60),12,.8,'#2a3a4a','#8ac8e8');b.xf(0,17,SD+4,.45,0,0).box(0,0,0,Math.min(wide(S)*.6,64),1.2,8,shade(acc,.75),acc).rst();b.rst()})}
 if(kind==='church'&&strips){const S=strips.slice().sort((a,b)=>b.w*b.h-a.w*a.h)[0],tx=S.x+S.w/2,tz=S.y+S.h/2,th=(S.ht||ht)+2;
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
function townShops(M,H,BL,BG,rnd){if(typeof STREETMAP==='undefined')return;M.shops=[];const U=MU;
 for(const[name,kind,t,i,px,py]of STREETMAP.shops){let R,face;
  if(t==='h'){const h=H[i];if(!h||h.shop)continue;h.shop=kind;R=h}
  else{/* one shop to a strip of a building: a plaza of shops gets a sign each */
   const b=BL[i];if(!b||b.shop)continue;b.shop=kind;const G=BG.find(g=>b.x>=g.x-1&&b.y>=g.y-1&&b.x+b.w<=g.x+g.w+1&&b.y+b.h<=g.y+g.h+1)||b;face=frontOf(M,G.x,G.y,G.w,G.h);
   const strips=BL.filter(s=>s.x>=G.x-1&&s.y>=G.y-1&&s.x+s.w<=G.x+G.w+1&&s.y+s.h<=G.y+G.h+1),mine=strips.filter(s=>s===b||!s.shop&&Math.hypot(s.x+s.w/2-b.x-b.w/2,s.y+s.h/2-b.y-b.h/2)<Math.max(b.w,b.h));
   R=b;shopDress(M,b,kind,face,(b.ht||30)+4,mine.length?mine:[b])}
  if(t==='h')shopDress(M,R,kind,R.face,28,null);
  PLACES.unshift([name,R.x/U-4,R.y/U-4,(R.x+R.w)/U+4,(R.y+R.h)/U+4,0]);M.shops.push({name,kind,x:R.x+R.w/2,y:R.y+R.h/2})}}
/* the painted lines, by kind of street */
function streetPaint(M,D,cell){const U=MU,deg={},big={};for(const e of D.edges){deg[e[0]]=(deg[e[0]]||0)+1;deg[e[1]]=(deg[e[1]]||0)+1;if((e[5]||1)>=2){big[e[0]]=1;big[e[1]]=1}}
 for(const e of D.edges){const k=e[5]||(e[2]>=6?3:1),hw=e[2]*U;if(k===4)continue;const p=[];for(let j=0;j<e[3].length;j+=2)p.push([e[3][j]*U,e[3][j+1]*U]);if(p.length<2)continue;
  const cum=[0];for(let j=1;j<p.length;j++)cum.push(cum[j-1]+Math.hypot(p[j][0]-p[j-1][0],p[j][1]-p[j-1][1]));const L=cum[cum.length-1];
  const at=s=>{let j=1;while(j<p.length-1&&cum[j]<s)j++;const a=p[j-1],b=p[j],l=(cum[j]-cum[j-1])||1,u=clamp((s-cum[j-1])/l,0,1);return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,Math.atan2(b[0]-a[0],b[1]-a[1])]};
  const s0=(deg[e[0]]||0)>=2?hw+6:4,s1=L-((deg[e[1]]||0)>=2?hw+6:4);
  /* a line along the street, offset sideways, solid (in pieces) or dashed */
  const line=(off,col,wd,dash)=>{const step=dash?24:20;for(let s=s0;s<s1-(dash?10:2);s+=step){const len=dash?10:Math.min(step,s1-s)+.6,q=at(s+len/2),ox=Math.cos(q[2])*off,oz=-Math.sin(q[2])*off,X=q[0]+ox,Z=q[1]+oz;if(cell(X,Z)!==1)continue;
   opAt(M,X,Z,b=>{b.xf(X,0,Z,0,q[2],0).box(0,.14,0,wd,.2,len,col).rst()})}};
  if(k>=2){line(1.3,'#e8c040',1,false);line(-1.3,'#e8c040',1,false)}
  if(k===3){line(hw*.5,'#ecece4',1.1,true);line(-hw*.5,'#ecece4',1.1,true);line(hw-3.5,'#ecece4',1,false);line(-hw+3.5,'#ecece4',1,false)}
  for(const[end,sA]of[[e[0],Math.min(L/2,hw+10)],[e[1],Math.max(L/2,L-hw-10)]]){const d=deg[end]||0;if(d<3&&!(d>=2&&k>=2)||L<hw*3)continue;const q=at(sA);if(cell(q[0],q[1])!==1)continue;
   if(k>=2)opAt(M,q[0],q[1],b=>{b.xf(q[0],0,q[1],0,q[2],0);for(let x=-hw+4;x<=hw-4;x+=7)b.box(x,.15,0,3.4,.2,11,'#e8e8e0');b.rst()});
   else if(big[end])opAt(M,q[0],q[1],b=>{b.xf(q[0],0,q[1],0,q[2],0).box(0,.15,0,hw*2-6,.2,2.4,'#e8e8e0').rst()})}}}
