/* =====================================================================
   OUTDOOR CAT — THE BUILD SITE
   A new house is going up on an empty lot (GROVE BUILD CO., the sign
   says). A chain-link fence with a gate; you can squeeze under it.
   It goes up over the trips: a slab and rebar, then the frame, then the
   walls in house wrap, then a roof and windows and a SOLD sign.
   BY DAY   the crew is on: three in hard hats who chase a cat off the
            site, and a skid steer going round and round. It beeps. It
            does not stop for cats: get hit and it is bad.
            The excavator is parked to one side (you can get up on it).
   BY NIGHT the crew goes home and the night watchman walks the fence
            with his dog and a flashlight.
   CLIMB    the scaffolding along the frame is a high perch (frame and
            walls stages): dogs cannot follow, and you see the whole site.
   LOOT     a lunchbox (wings, tuna, change), a toolbox (screws, a tape
            measure, a carpenter's pencil, the odd key) and the scrap pile.
            Take from them with someone watching and it is stealing.
   ===================================================================== */
'use strict';
Object.assign(ITEMS,{screw:{n:'A SHINY SCREW',v:10,r:1,c:'#c8ccd4'},tape:{n:'A TAPE MEASURE',v:35,r:2,c:'#f8d030'},pencil:{n:"A CARPENTER'S PENCIL",v:15,r:1,c:'#e86a30'}});
Object.assign(CONT,{lunchbox:{n:'LUNCHBOX',t:1.2,n0:1,n1:2,table:[['wing',4],['tuna',3],['coin',2],['chicken',.5]]},toolbox:{n:'TOOLBOX',t:1.8,n0:1,n1:2,table:[['screw',5],['tape',2],['pencil',3],['key',1],['coin',1]]},
 scrap:{n:'SCRAP PILE',t:1.4,n0:1,n1:3,table:[['screw',4],['cap',3],['coin',2],['marble',1],['button',1],['spoon',.5]]}});
Object.assign(VNAME,{skid:'THE SKID STEER'});
/* the lot: found once when the town is built, the same every time. A free patch of grass by a street, a fair walk from home */
function siteBuild(M){const W=132,H=110,cell=M.cell||(()=>0),hx=M.home.x,hy=M.home.y,B=new Map();
 for(const s of M.solids){for(let x=Math.floor(s.x/120);x<=Math.floor((s.x+s.w)/120);x++)for(let y=Math.floor(s.y/120);y<=Math.floor((s.y+s.h)/120);y++){const k=x+','+y;let L=B.get(k);if(!L)B.set(k,L=[]);L.push(s)}}
 const clear=(x,y,w,h)=>{for(let bx=Math.floor(x/120);bx<=Math.floor((x+w)/120);bx++)for(let by=Math.floor(y/120);by<=Math.floor((y+h)/120);by++)for(const s of B.get(bx+','+by)||[])if(s.x<x+w&&s.x+s.w>x&&s.y<y+h&&s.y+s.h>y)return false;return true};
 let best=null;for(let y=200;y<Math.min(M.h,hy+2200)-H;y+=24)for(let x=60;x<M.w-W-60;x+=24){const d=Math.hypot(x+W/2-hx,y+H/2-hy);if(d<500||d>1800)continue;
  let ok=true;for(let i=0;i<=4&&ok;i++)for(let j=0;j<=4&&ok;j++)if(cell(x+W*i/4,y+H*j/4)!==0)ok=false;if(!ok||!clear(x-6,y-6,W+12,H+12))continue;
  let side=-1;for(const[k,px,py]of[[0,x+W/2,y+H+16],[1,x+W/2,y-16],[2,x+W+16,y+H/2],[3,x-16,y+H/2]]){const c=cell(px,py);if(c===1||c===2){side=k;break}}if(side<0)continue;
  const sc=Math.abs(d-900);if(!best||sc<best.sc)best={sc,x,y,side}}
 if(!best){M.site=null;return}const{x,y,side}=best,S=M.site={x,y,w:W,h:H,side},g=[[S.x+W/2-18,S.x+W/2+18]],gv=[[S.y+H/2-18,S.y+H/2+18]],col='#9aa0a8';
 fenceH(M,x,x+W,y,side===1?g:[],col,14);fenceH(M,x,x+W,y+H,side===0?g:[],col,14);fenceV(M,x,y,y+H,side===3?gv:[],col,14);fenceV(M,x+W,y,y+H,side===2?gv:[],col,14);
 S.gate=side===0?[x+W/2,y+H+12]:side===1?[x+W/2,y-12]:side===2?[x+W+12,y+H/2]:[x-12,y+H/2];
 /* the house: posts at its corners from day one; scaffolding along the back */
 S.hx=x+34;S.hy=y+34;S.hw=64;S.hh=44;for(const[px,py]of[[S.hx,S.hy],[S.hx+S.hw-4,S.hy],[S.hx,S.hy+S.hh-4],[S.hx+S.hw-4,S.hy+S.hh-4]])solid(M,px,py,4,4);
 S.scaff={x:S.hx-4,y:S.hy-14,w:S.hw+8,h:9,ht:24};for(const px of[S.scaff.x,S.scaff.x+S.scaff.w-3])solid(M,px,S.scaff.y,3,3);
 /* the excavator, parked: a high perch like a car */
 S.ex={x:x+W-40,y:y+H-30,w:30,h:20};solid(M,S.ex.x,S.ex.y,S.ex.w,S.ex.h);M.solids[M.solids.length-1].car=1;M.cars.push({x:S.ex.x,y:S.ex.y,w:S.ex.w,h:S.ex.h,ex:1});
 /* a porta-potty in the corner */solid(M,x+6,y+6,12,12);S.potty=[x+12,y+12];
 for(const[k,px,py]of[['lunchbox',x+18,y+H-18],['toolbox',x+W-18,y+18],['scrap',x+24,y+34]]){const c=cont(M,k,px,py);c.site=1}
 /* the path the skid steer drives, round the house */
 S.path=[[S.hx-12,S.hy+S.hh+14],[S.hx+S.hw+12,S.hy+S.hh+14],[S.hx+S.hw+12,S.hy-22],[S.hx-12,S.hy-22]];
 PLACES.unshift(['THE BUILD SITE',x/MU,y/MU,(x+W)/MU,(y+H)/MU,0])}
const siteStage=()=>Math.min(3,Math.floor(((SV.stats&&SV.stats.trips)||0)/2));
/* the scaffolding is a perch */
(()=>{const pn=perchNear;perchNear=function(M,c){const b=pn(M,c),S=M.site;if(!S||siteStage()<1||siteStage()>2)return b;const P=S.scaff,x=clamp(c.x,P.x+3,P.x+P.w-3),y=clamp(c.y,P.y+2,P.y+P.h-2),d=Math.hypot(x-c.x,y-c.y);
 if(d<14&&(!b||d<Math.hypot(b.x-c.x,b.y-c.y)))return{x,y,h:P.ht,perch:'scaffold'};return b}})();
(()=>{const ju=jumpUp;jumpUp=function(p){ju(p);if(p.perch==='scaffold'&&!SV.stats.scaffold){SV.stats.scaffold=1;say('UP ON THE SCAFFOLDING. THE WHOLE SITE BELOW YOU.',3,'#ffd94d')}}})();
/* a trip: who is on site */
function siteStart(){RUN.site={crew:[],watch:null,skid:null,t:0};const S=RUN.M.site;if(!S)return;if(siteStage()<3)RUN.site.skid={i:0,x:S.path[0][0],y:S.path[0][1],yaw:0,bt:0,near:false}}
function siteUpdate(dt){const S=RUN.M.site,R0=RUN.site;if(!S||!R0||RUN.inside&&!coop())return;const cx=S.x+S.w/2,cy=S.y+S.h/2,near=nearAnyP(cx,cy,900),day=RUN.t<RAID.dusk+20,st=siteStage();
 /* the crew by day, the watchman by night, nobody once it is sold */
 if(near&&day&&st<3&&!R0.crew.length){for(let k=0;k<3;k++){const p=pedSpawnAt('walker',S.hx+R(0,S.hw),S.hy+S.hh+R(8,20),{siteW:1,free:true,cool:R(0,3)});R0.crew.push(p)}}
 if(R0.crew.length&&(!day||!nearAnyP(cx,cy,1500))){for(const p of R0.crew)if(!day)p.leave=1;else p.gone=true;if(!day)R0.crewOut=1}
 R0.crew=R0.crew.filter(p=>!p.gone);
 if(near&&!day&&!R0.watch&&st<3){R0.watch=pedSpawnAt('dogwalker',S.gate[0],S.gate[1],{siteW:2,free:true,wi:0});say('THE NIGHT WATCHMAN IS ON AT THE BUILD SITE. HE HAS A DOG.',2.6,'#ffd94d')}
 if(R0.watch&&(R0.watch.gone||!nearAnyP(cx,cy,1600))){if(R0.watch)R0.watch.gone=true;R0.watch=null}
 /* the skid steer */
 const K=R0.skid;if(K&&day&&R0.crew.length){const p=S.path[K.i],dx=p[0]-K.x,dy=p[1]-K.y,d=Math.hypot(dx,dy),sp=34;if(d<3)K.i=(K.i+1)%S.path.length;else{K.x+=dx/d*Math.min(d,sp*dt);K.y+=dy/d*Math.min(d,sp*dt);K.yaw=Math.atan2(dx,dy)}
  K.bt-=dt;if(K.bt<=0){K.bt=.6;if(nearAnyP(K.x,K.y,300))snd(1000,.08,0,'square',.012)}
  anyP(()=>{if(C.down||C.up||RUN.inside)return false;const dc=Math.hypot(C.x-K.x,C.y-K.y);if(dc<11&&C.inv<=0){RUN.hitBy='skid';hurtCat(35);const l=dc||1;C.kx=(C.x-K.x)/l*200;C.ky=(C.y-K.y)/l*200;ftxt(C.x,C.y-8,'BEEP BEEP','#ffd94d');C.skidNear=0}
   else if(dc<24)C.skidNear=1;else if(C.skidNear&&dc>40){C.skidNear=0;if(!SV.stats.skidDodge){SV.stats.skidDodge=1}}return false})}}
/* the crew and the watchman, walking the site (the dog on the leash does its own thing) */
function siteWalk(p,dt,dc){const S=RUN.M.site;if(!S){p.gone=true;return}
 if(p.leave){if(walkTo(p,S.gate[0],S.gate[1],40,dt)<8)p.gone=true;return}
 if(p.siteW===2){/* round the inside of the fence */const c=[[S.x+10,S.y+10],[S.x+S.w-10,S.y+10],[S.x+S.w-10,S.y+S.h-10],[S.x+10,S.y+S.h-10]],q=c[p.wi%4];if(walkTo(p,q[0],q[1],26,dt)<6)p.wi++;
  if(dc<150&&p.cool<=0&&!C.up&&!C.down&&mapLOS(RUN.M,p.x,p.y,C.x,C.y)&&Math.abs(wrapA(Math.atan2(C.x-p.x,C.y-p.y)-p.yaw))<.8&&!(C.sneak&&hideSpot(RUN.M,C.x,C.y))){p.cool=6;pedSay(p,'WHO IS THERE? ...A CAT?','#ffd94d')}return}
 /* the crew: busy, and no cats on site */
 p.wT=(p.wT||0)-dt;if(!p.wp||p.wT<=0){p.wT=R(2,5);p.wp=[S.hx+R(-10,S.hw+10),S.hy+R(-16,S.hh+16)]}walkTo(p,p.wp[0],p.wp[1],p.spd*.8,dt);
 if(dc<60&&p.cool<=0&&!C.up&&!C.down&&!(C.sneak&&hideSpot(RUN.M,C.x,C.y))){p.cool=8;pedSay(p,['HEY! NO CATS ON SITE!','HARD HATS ONLY, BUDDY.','SHOO! THIS IS A WORK ZONE!'][(Math.random()*3)|0],'#ff8a7a');const l=dc||1;C.kx=(C.x-p.x)/l*140;C.ky=(C.y-p.y)/l*140}}
/* raided something on site: stealing, if anyone saw */
function siteLooted(c){if(c.kind==='lunchbox'){SV.stats.lunch=(SV.stats.lunch||0)+1}
 const R0=RUN.site;if(!R0)return;const L=R0.crew.concat(R0.watch?[R0.watch]:[]).filter(p=>!p.gone&&Math.hypot(p.x-c.x,p.y-c.y)<140&&mapLOS(RUN.M,p.x,p.y,c.x,c.y));
 if(L.length){pedSay(L[0],c.kind==='lunchbox'?'HEY! THAT IS MY LUNCH!':'HEY! PUT THAT DOWN!','#ff8a7a');heatAdd(.8,'STEALING ON THE SITE')}}
/* drawing */
function drawSite(){if(RUN.inside)return;const S=RUN.M.site;if(!S||!seen(S.x+S.w/2,S.y+S.h/2))return;const st=siteStage(),wood='#d8b070',wood2='#c09050';
 mPush();mT(S.x+S.w/2,.12,S.y+S.h/2);mS(S.w-4,.1,S.h-4);draw(MESH.cube,{c:hex('#8a6a4a')});mPop();
 mPush();mT(S.hx+S.hw/2,1,S.hy+S.hh/2);mS(S.hw,2,S.hh);draw(MESH.cube,{c:hex('#b8b8b0')});mPop();
 const box=(x,y,z,w,h,d,c,yaw)=>{mPush();mT(x,y,z);if(yaw)mRY(yaw);mS(w,h,d);draw(MESH.cube,{c:hex(c)});mPop()};
 if(st===0){for(let i=0;i<7;i++)for(let j=0;j<5;j++)box(S.hx+6+i*9,4,S.hy+6+j*9,.8,6,.8,'#8a5a3a')}
 if(st>=1){for(let px=S.hx;px<=S.hx+S.hw;px+=8){box(px,13,S.hy,1.4,22,1.4,wood);box(px,13,S.hy+S.hh,1.4,22,1.4,wood)}for(let pz=S.hy;pz<=S.hy+S.hh;pz+=8){box(S.hx,13,pz,1.4,22,1.4,wood);box(S.hx+S.hw,13,pz,1.4,22,1.4,wood)}
  for(const[x,z,w,d]of[[S.hx+S.hw/2,S.hy,S.hw,1.6],[S.hx+S.hw/2,S.hy+S.hh,S.hw,1.6],[S.hx,S.hy+S.hh/2,1.6,S.hh],[S.hx+S.hw,S.hy+S.hh/2,1.6,S.hh]])box(x,24,z,w,1.6,d,wood2)}
 if(st>=2){for(const[x,z,w,d]of[[S.hx+S.hw/2,S.hy+S.hh+.5,S.hw,1],[S.hx-.5,S.hy+S.hh/2,1,S.hh],[S.hx+S.hw+.5,S.hy+S.hh/2,1,S.hh]])box(x,12,z,w,22,d,'#eef2f6');box(S.hx+S.hw/2,12,S.hy-.5,S.hw,22,1,'#d8c098');
  box(S.hx+S.hw/2,14,S.hy+S.hh+1.2,30,3,.4,'#3a6ac0')}
 if(st>=3){mPush();mT(S.hx+S.hw/2,30,S.hy+S.hh/4);mRX(-.5);mS(S.hw+6,1.6,S.hh*.6);draw(MESH.cube,{c:hex('#5a4a5a')});mPop();mPush();mT(S.hx+S.hw/2,30,S.hy+S.hh*.75);mRX(.5);mS(S.hw+6,1.6,S.hh*.6);draw(MESH.cube,{c:hex('#5a4a5a')});mPop();
  for(let i=0;i<3;i++)box(S.hx+12+i*20,13,S.hy+S.hh+1.4,9,8,.4,'#9ad0f0');box(S.gate[0]+14,10,S.gate[1],1,20,1,'#6a6a70');box(S.gate[0]+14,20,S.gate[1],14,8,1,'#e84a3a')}
 if(st>=1&&st<=2){const P=S.scaff;box(P.x+P.w/2,P.ht,P.y+P.h/2,P.w,1.4,P.h,'#8a8a90');for(let px=P.x;px<=P.x+P.w;px+=12){box(px,P.ht/2,P.y,1.2,P.ht,1.2,'#b8b8c0');box(px,P.ht/2,P.y+P.h,1.2,P.ht,1.2,'#b8b8c0')}box(P.x+P.w/2,P.ht+5,P.y,P.w,1,1,'#ffb030')}
 /* the sign, the porta-potty, the excavator, the skid steer */
 box(S.gate[0]-16,9,S.gate[1],1.2,18,1.2,'#6a6a70');box(S.gate[0]-16,18,S.gate[1],22,10,1,'#f8d030');box(S.gate[0]-16,18,S.gate[1]+.6,18,2,.3,'#282038');
 box(S.potty[0],10,S.potty[1],12,20,12,'#3a8ac8');box(S.potty[0],20.5,S.potty[1],13,1.4,13,'#e8e8e8');
 const E=S.ex,ea=Math.sin(time*.4)*.6;prop(MESH.excav,E.x+E.w/2,0,E.y+E.h/2,0);mPush();mT(E.x+E.w/2,16,E.y+E.h/2);mRY(ea);mT(0,0,8);mRX(-.5);mS(3,3,28);mT(0,0,.5);draw(MESH.cube,{c:hex('#f8c020')});mPop();
 const K=RUN.site&&RUN.site.skid;if(K){shadow(K.x,K.y,9,.3);prop(MESH.skid,K.x,0,K.y,K.yaw);if(RUN.site.crew.length&&((time*3)|0)%2)sprite(K.x,14,K.y,4,hex('#ffa020'),.9,true)}
 /* hard hats on the crew, a flashlight on the watchman */
 for(const p of RUN.peds){if(!p.siteW||p.gone||!seen(p.x,p.y))continue;if(p.siteW===1){mPush();mT(p.x,25.5,p.y);mS(6.4,2.6,6.4);draw(MESH.sph,{c:hex('#f8d030')});mPop()}
  else{const dk=darkness(),lx=p.x+Math.sin(p.yaw)*30,lz=p.y+Math.cos(p.yaw)*30;sprite(lx,2,lz,44,hex('#fff4c0'),.25*Math.max(.4,dk),true);sprite(p.x+Math.sin(p.yaw)*5,11,p.y+Math.cos(p.yaw)*5,4,hex('#fff4c0'),.9,true)}}}
function buildSite(){let b;
 b=new MB();b.box(0,6,0,26,9,18,'#f8c020','#ffd850');b.box(-5,14,0,12,8,12,'#f8c020','#ffd850');b.box(-5,15,6.2,9,5,.4,'#9ad0f0');for(const z of[-8,8])b.box(0,2.5,z,30,5,4,'#2a2a30','#3a3a40');MESH.excav=b.done();
 b=new MB();b.box(0,5,0,10,7,12,'#f8c020','#ffd850');b.box(0,10,-1,8,5,6,'#2a2a30');b.box(0,4,8,11,5,3,'#6a6a70');for(const[x,z]of[[-5.5,-4],[5.5,-4],[-5.5,4],[5.5,4]])b.cyl(x,2.5,z,2.5,2.5,1.6,8,'#202028','#383840');MESH.skid=b.done();
 b=new MB();b.box(0,3,0,9,6,6,'#3a6ac0','#5a8ae0');b.box(0,6.6,0,6,1,1.4,'#202028');PROP.lunchbox=b.done();
 b=new MB();b.box(0,3,0,12,6,6,'#c03030','#e05050');b.box(0,7,0,8,1,1.4,'#202028');PROP.toolbox=b.done();
 b=new MB();for(let i=0;i<6;i++)b.box(-6+i*2.6,1+(i%3),((i*7)%5)-2,10,1.6,2,['#8a8a90','#c8a070','#6a6a70'][i%3]);b.cyl(4,0,3,3,3,4,6,'#9a9aa2');PROP.scrap=b.done()}
/* the skid steer warns like a car does (the red ! and the arrow, and its beep) when it is about to run into you */
(()=>{const cw=carWarn;carWarn=function(dt){const r=cw.apply(this,arguments);if(!RUN||RUN.warn||RUN.inside||C.down||C.up)return r;const K=RUN.site&&RUN.site.skid;if(!K||!RUN.site.crew.length)return r;
 const tx=Math.sin(K.yaw),ty=Math.cos(K.yaw),dx=C.x-K.x,dy=C.y-K.y,along=dx*tx+dy*ty,side=Math.abs(-dx*ty+dy*tx);
 if(along>0&&along<34*1.4&&side<19){RUN.warn={x:K.x,y:K.y,tx,ty,spd:34,kind:'skid'};if(!(K.beepT>RUN.t)){K.beepT=RUN.t+2;snd(1200,.12,0,'square',.04);setTimeout(()=>snd(1200,.12,0,'square',.04),220)}}return r}})();
