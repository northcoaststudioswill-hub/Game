/* =====================================================================
   OUTDOOR CAT — LIFE IN THE YARDS
   THINGS TO DO AND FIND (in the back yards, hold CLAW like any search)
     SUNNY SPOT     curl up in the sun on a deck or patio: health back
     CATNIP PLANT   in a garden bed: roll in it (ZOOMIES: faster for a while)
                    and take a sprig home
     MOUSE HOLE     in the vegetable patch: something squeaks out
     PATIO TABLE    knock what is on it off the edge (it is loud)
     THE GRILL      scraps under it after a cookout
     TOYS IN THE GRASS  a tennis ball, a squeaky toy, a lost sock
     BIRD BATH / KIDDIE POOL  a long drink (a little health, wet paws)
   DOGS  Some front yards have a dog on a chain: it comes for you as far as
         its chain goes and no further. Some back yards with a doghouse
         have a dog loose behind the fence.
   YARD WORK  People out mowing (keep clear of the mower), raking (the leaf
         pile is a hiding place, with things in it), watering (they will
         hose you), and leaf-blowing (it blows you off your feet).
   DELIVERIES  A delivery truck pulls up, the driver walks a package to the
         door and drives off. The package is on the porch.
   SOMEONE KIND  Now and then a person, a question mark over them, comes up
         slowly and waits. Sit by them a moment and they read your collar
         tag and carry you home: a trip home, with everything you carry.
   SOMEONE NOT  Rarely, mostly at dusk and after dark, someone in a dark
         hoodie with a pet carrier puts down a treat and says HERE KITTY.
         Eat the treat, or let them come up behind you, and they grab you:
         mash CLAW (or POUNCE, or HISS) to wriggle free before they reach
         their car. If they get you there, the trip is over and what you
         carried is gone.
   ===================================================================== */
'use strict';
Object.assign(ITEMS,{tball:{n:'A TENNIS BALL',v:18,r:1,c:'#d8e840',k:'toy',d:'Fuzzy, a little slobbery. Not yours. Yours now.'},
 squeaky:{n:'A SQUEAKY TOY',v:22,r:1,c:'#f070a8',k:'toy',d:'A rubber hot dog. It squeaks when you bite it. Every time.'},
 lostsock:{n:'A LOST SOCK',v:10,r:0,c:'#e8e8f0',k:'soft',d:'Off a clothesline. Its other half is still up there, waiting.'},
 treat:{n:'A CAT TREAT',v:8,r:0,c:'#c87840',k:'food',d:'Crunchy outside, soft inside. Do not take one from a stranger.'},
 sprig:{n:'A SPRIG OF CATNIP',v:20,r:1,c:'#58b848',k:'curio',d:'From a garden bed. Smells like the best five minutes of your life.'},
 burger:{n:'HALF A BURGER',v:26,r:1,c:'#b87838',k:'food',d:'Dropped by the grill at a cookout. The other half was eaten by a person.'}});
Object.assign(CONT,{
 sunspot:{n:'SUNNY SPOT',t:2.2,n0:0,n1:0,table:[['cap',1]],verb:'NAP'},
 catnipplant:{n:'CATNIP PLANT',t:1.6,n0:1,n1:1,table:[['sprig',5],['catnip',2]]},
 mousehole:{n:'MOUSE HOLE',t:1.8,n0:0,n1:1,table:[['acorn',3],['button',2],['coin',1]]},
 patiotable:{n:'PATIO TABLE',t:1.2,loud:1,n0:1,n1:1,table:[['coin',4],['spoon',2],['cap',3],['key',1],['ring',1]]},
 grill:{n:'THE GRILL',t:1.8,n0:1,n1:2,table:[['hotdog',4],['burger',4],['wing',4],['bones',3]]},
 yardtoys:{n:'TOYS IN THE GRASS',t:1.3,n0:1,n1:1,table:[['tball',5],['squeaky',4],['lostsock',4],['yarn',1]]},
 waterbowl:{n:'A LONG DRINK',t:1.6,n0:0,n1:0,table:[['cap',1]]},
 leaves:{n:'LEAF PILE',t:1.5,n0:1,n1:1,table:[['acorn',4],['feather',3],['coin',2],['button',2],['key',1]]}});
/* ---------------- what each spot looks like ---------------- */
(()=>{const bp=buildProps;buildProps=function(){const r0=bp.apply(this,arguments);let b;
 b=new MB();b.quad([-10,.06,10],[10,.06,10],[10,.06,-10],[-10,.06,-10],'#f8e080','#f8e080','#f8e080','#f8e080');b.box(0,.6,0,6,1.2,4,'#e8d8b0','#f8ecd0');PROP.sunspot=b.done();
 b=new MB();b.cyl(0,0,0,4,3.4,4,8,'#b8683a','#8a4a2a');for(let i=0;i<6;i++){const a=i*1.05;b.box(Math.cos(a)*2,5.5+(i%2),Math.sin(a)*2,2.2,3,2.2,'#58b848','#78d868')}PROP.catnipplant=b.done();
 b=new MB();b.cyl(0,0,0,4,3,.6,8,'#3a2818','#1a100a');b.box(4.5,.6,0,3,1.2,3,'#6a4a2a','#8a6a40');PROP.mousehole=b.done();
 b=new MB();b.cyl(0,0,0,6,6,1,8,'#e8e8e4','#f4f4f0');b.cyl(0,1,0,.8,.8,8,4,'#c8c8c8');b.cyl(0,9,0,9,9,.8,10,'#d8d4cc','#ecebe6');b.cyl(3,9.8,1,1.4,1.2,3,6,'#e84a4a','#f86a6a');b.box(-3,10.4,-2,3,1.2,3,'#58a8f8');PROP.patiotable=b.done();
 b=new MB();for(const s of[-4,4])b.box(s,5,0,1,10,1,'#2a2a30');b.box(0,11,0,12,4,8,'#2a2a30','#3a3a40');b.box(0,13.4,0,11,.6,7,'#5a5a60');b.box(5,8,4,1,1,1,'#c84a3a');PROP.grill=b.done();
 b=new MB();b.sph(-3,2.4,0,2.4,2.4,2.4,6,4,'#d8e840','#e8f060');b.box(3,1.2,2,4,2.4,3,'#f070a8','#ff90c0');b.box(1,.5,-3,6,1,2.4,'#e8e8f0');PROP.yardtoys=b.done();
 b=new MB();b.cyl(0,0,0,5,5,1.2,8,'#9ab8c8','#58a8e8');PROP.waterbowl=b.done();
 b=new MB();for(let i=0;i<9;i++){const a=i*.7,d=(i%3)*3;b.sph(Math.cos(a)*d,2.4,Math.sin(a)*d,5-(i%3),3,5-(i%3),6,3,['#c8782a','#d89a3a','#a85a28','#e8b848'][i%4],['#d88a3a','#e8b050','#b86a30','#f0c860'][i%4])}PROP.leaves=b.done();
 b=new MB();b.box(0,14,0,22,26,44,'#7a5236','#8a6244');b.box(0,10,25,20,16,10,'#7a5236','#8a6244');b.box(0,16,30.2,16,8,.4,'#20242c','#8ac8e8');for(const z of[-14,16])for(const x of[-11,11])b.box(x,4,z,2,8,8,'#18181c');b.box(0,18,-22.2,18,20,.4,'#5a3a24');b.box(0,24,22,18,3,.6,'#f0c030');MESH.dtruck=b.done();
 b=new MB();b.box(0,3,0,7,6,10,'#8a8a8e','#a8a8b0');b.box(0,4,5.1,5,4,.3,'#2a2a30');b.box(0,7,0,1.4,1.4,6,'#3a3a40');MESH.carrier=b.done();
 b=new MB();b.box(0,3.5,0,12,5,16,'#c83a2a','#e84a3a');b.box(0,7,-2,9,2,8,'#2a2a30');for(const x of[-6,6])for(const z of[-6,6])b.cyl(x,1.5,z,1.6,1.6,1.4,6,'#18181c');b.box(0,9,-12,1,10,1,'#3a3a40');b.box(0,13,-14,8,1,1,'#3a3a40');MESH.mower=b.done();
 b=new MB();b.box(0,6,0,1,12,1,'#8a6a40');for(let i=-3;i<=3;i++)b.box(i*1.2,.6,6,.4,1,3,'#8a8a90');b.box(0,.8,5,8,.6,.6,'#8a8a90');MESH.rake=b.done();
 b=new MB();b.box(0,6,0,4,4,8,'#e8a020','#f8c040');b.box(0,4,6,2,2,8,'#3a3a40');b.box(0,8,-3,6,5,3,'#3a3a40');MESH.blower=b.done();
 return r0}})();
/* ---------------- putting the spots in the yards ---------------- */
function yardSpots(M){let n=0;const near=[];const put=(k,x,y)=>{const q=nbWalkable(M,x,y);if(Math.hypot(q[0]-x,q[1]-y)>24||near.some(p=>Math.hypot(p[0]-q[0],p[1]-q[1])<30))return;near.push(q);cont(M,k,q[0],q[1]);n++};
 for(const Y of M.yardList||[]){const h=hh(Y.x0,Y.y0,90);
  if(Y.patio&&h<.55){const p=Y.patio;put(p.grill?'grill':'patiotable',p.x+(h<.3?10:-10),p.y)}
  else if(Y.patio&&h<.75)put('sunspot',Y.patio.x+12,Y.patio.y+4);
  for(const T of Y.things){const[x,y,r,k]=T,j=hh(x,y,91);
   if((k==='beds'||k==='veg')&&j<.55)put(j<.3?'catnipplant':'mousehole',x+r+6,y);
   else if((k==='birdbath'||k==='kpool')&&j<.6)put('waterbowl',x+r+5,y);
   else if((k==='sandbox'||k==='tramp'||k==='swings'||k==='playhouse')&&j<.5)put('yardtoys',x+r+6,y+4)}}
 M.yardSpots=n;return n}
yardSpots(CITY);reachFix(CITY);mapIndex(CITY);
/* what the activities do */
(()=>{const lu=lootUpdate;lootUpdate=function(dt){lu(dt);yardLifeTick(dt)}})();
function yardDoneSpot(c){if(c.kind==='sunspot'){const mx=catStats().hp;C.hp=Math.min(mx,C.hp+mx*.4);C.cheer=1;ftxt(C.x,C.y-6,'A NAP IN THE SUN. PURRR','#ffd94d');snd(180,.6,150,'sine',.04)}
 else if(c.kind==='catnipplant'){C.zoom=12;ftxt(C.x,C.y-6,'ZOOMIES!','#78e858');snd(800,.08,1600,'triangle',.04);if(!SV.zoomTold){SV.zoomTold=1;say('CATNIP. YOU ROLL IN IT. ZOOMIES: FASTER FOR A LITTLE WHILE.',3.5,'#78e858')}}
 else if(c.kind==='waterbowl'){C.hp=Math.min(catStats().hp,C.hp+10);C.wet=Math.max(C.wet||0,3);ftxt(C.x,C.y-6,'+10 A LONG DRINK','#88c8ff')}
 else if(c.kind==='mousehole'&&Math.random()<.6){const m=mkFoe('mouse',c.x+6,c.y,{flee:2});RUN.foes.push(m);ftxt(c.x,c.y-4,'SQUEAK!','#e0e0e8')}
 else if(c.kind==='patiotable'){noise(.25,.4,1800,'highpass');snd(1400,.05,600,'square',.04);ftxt(c.x,c.y-6,'CRASH','#ffffff');crime(.3,c.x,c.y,'table','THE CAT KNOCKED MY GLASS OFF THE TABLE!')}}
(()=>{const g=CONT;for(const k of['sunspot','catnipplant','waterbowl','mousehole','patiotable'])g[k].onDone=1})();
/* zoomies: a little faster for a while */
(()=>{const cs=catStats;catStats=function(){const s=cs.apply(this,arguments);if(RUN&&C&&C.zoom>0)s.spd*=1.3;return s}})();
/* a leaf pile is a place to hide */
(()=>{const ib=inBush;inBush=function(M,x,y){if(ib.apply(this,arguments))return true;if(!RUN||M!==RUN.M)return false;return(RUN.leafPiles||[]).some(p=>Math.hypot(p.x-x,p.y-y)<11)}})();
/* ---------------- who is about: one tick a frame, for the street ---------------- */
function yardLifeTick(dt){if(!RUN||RUN.M!==CITY||RUN.inside)return;const L=RUN.yl||(RUN.yl={actors:[],t:R(4,9),dogs:false});
 if(!L.dogs){L.dogs=true;yardDogs()}
 /* the done-searching effects: watch for spots that just got looted */
 for(const c of CITY.cont)if(CONT[c.kind]&&CONT[c.kind].onDone&&RUN.looted[c.id]&&!(L.did||(L.did={}))[c.id]){L.did[c.id]=1;withNearest(c.x,c.y,()=>yardDoneSpot(c))}
 for(const c of RUN.cont||[])if(c.kind==='leaves'&&RUN.looted[c.id]&&!(L.did||(L.did={}))[c.id]){L.did[c.id]=1}
 eachCat(()=>{if(C.zoom>0)C.zoom-=dt});
 /* someone new now and then, near one of the cats */
 L.t-=dt;if(L.t<=0){L.t=R(9,18);if(L.actors.filter(a=>!a.gone).length<5)ylSpawn()}
 for(const a of L.actors)if(!a.gone)withNearest(a.x,a.y,()=>ylUpdate(a,dt));
 L.actors=L.actors.filter(a=>!a.gone)}
function ylCatNear(){return typeof spawnCenter==='function'?spawnCenter():C}
function ylHouseNear(minD,maxD){const c=ylCatNear(),L=CITY.H.filter(h=>h.kind==='house'&&h!==CITY.homeH&&h!==CITY.marH&&(()=>{const d=Math.hypot(h.x+h.w/2-c.x,h.y+h.h/2-c.y);return d>minD&&d<maxD})());return L.length?L[(Math.random()*L.length)|0]:null}
/* a spot on a house's front lawn: lx across, depth out from the front wall */
function frontAt(h,lx,dz){const f=h.face||0,d=[[0,1],[0,-1],[1,0],[-1,0]][f],l=[Math.abs(d[1]),Math.abs(d[0])],fd=f<2?h.h:h.w,cx=h.x+h.w/2,cy=h.y+h.h/2;return[cx+l[0]*lx+d[0]*(fd/2+dz),cy+l[1]*lx+d[1]*(fd/2+dz),d,l]}
function ylSpawn(){const dusk_=dusk()||night(),r=Math.random(),trips=SV.stats.trips||0,far=(()=>{const c=ylCatNear();return Math.hypot(c.x-CITY.home.x,c.y-CITY.home.y)})();
 const has_=t=>RUN.yl.actors.some(a=>a.type===t&&!a.gone);
 let type=null;
 if(dusk_&&trips>=3&&!has_('napper')&&!RUN.yl.napDone&&r<.22)type='napper';
 else if(!dusk_&&trips>=2&&far>900&&!has_('kind')&&r<.2)type='kind';
 else if(!dusk_&&r<.42)type=['mower','raker','gardener','blower'][(Math.random()*4)|0];
 else if(!night()&&r<.62&&!has_('delivery'))type='delivery';
 if(!type)return;
 if(type==='kind'||type==='napper'){const c=ylCatNear(),a=R(0,6.283),q=nbWalkable(CITY,c.x+Math.cos(a)*260,c.y+Math.sin(a)*260);RUN.yl.actors.push({type,x:q[0],y:q[1],yaw:0,t:0,st:'come',mesh:type==='kind'?'P'+((Math.random()*8)|0):'P3',id:Math.random()});return}
 const h=ylHouseNear(200,620);if(!h)return;
 if(type==='delivery'){const[px,py,d]=frontAt(h,0,0);let sx=px,sy=py;for(let t=10;t<160;t+=6){const x=px+d[0]*t,y=py+d[1]*t;if(CITY.cell(x,y)===1){sx=x+d[0]*12;sy=y+d[1]*12;break}}
  const door=frontAt(h,0,6);RUN.yl.actors.push({type,x:sx,y:sy,tx:sx,ty:sy,truck:{x:sx,y:sy,yaw:Math.atan2(d[1],-d[0])},door,st:'out',t:0,yaw:0,mesh:'MAIL',id:Math.random()});return}
 const[x,y,d,l]=frontAt(h,0,30);if(CITY.cell(x,y)!==0)return;
 RUN.yl.actors.push({type,h,x,y,yaw:0,t:0,st:'work',mesh:'P'+((Math.random()*8)|0),id:Math.random(),dir:1,lane:0});}
/* ---------------- each of them ---------------- */
function ylUpdate(a,dt){a.t+=dt;const dc=Math.hypot(C.x-a.x,C.y-a.y),far=Math.hypot(a.x-ylCatNear().x,a.y-ylCatNear().y);if(far>1500&&a.st!=='grab'){a.gone=true;return}
 if(a.say>0)a.say-=dt;const talk=(s,c)=>{if(dc<330&&!(a.say>0)){ftxt(a.x,a.y-6,s,c||'#ffffff');a.say=2.2}};
 if(a.type==='mower'||a.type==='raker'||a.type==='gardener'||a.type==='blower'){const h=a.h,span=Math.min(70,(h.face<2?h.w:h.h)*.7);
  if(a.type==='mower'){/* back and forth across the lawn, a stripe at a time */a.u=(a.u===undefined?-span:a.u)+a.dir*28*dt;if(Math.abs(a.u)>span){a.dir=-a.dir;a.lane=(a.lane+1)%4}
   const[x,y,d,l]=frontAt(h,a.u,16+a.lane*10);a.yaw=Math.atan2(l[0]*a.dir,l[1]*a.dir);a.x=x;a.y=y;a.mx=x+Math.sin(a.yaw)*10;a.my=y+Math.cos(a.yaw)*10;
   if(Math.random()<dt*2&&dc<500)snd(70+Math.random()*10,.12,60,'sawtooth',.012);
   if(!C.up&&!C.down&&C.inv<=0&&Math.hypot(C.x-a.mx,C.y-a.my)<10){hurtCat(10);C.kx=(C.x-a.mx)*18;C.ky=(C.y-a.my)*18;ftxt(C.x,C.y-6,'THE MOWER!','#ff6a5a')}}
  else if(a.type==='raker'){a.u=Math.sin(a.t*.3)*span;const[x,y]=frontAt(h,a.u,26);a.x=x;a.y=y;a.yaw=Math.sin(a.t*3)*.5;
   if(!a.pile&&a.t>6){const q=nbWalkable(CITY,x+14,y);a.pile={kind:'leaves',x:q[0],y:q[1],ry:0,id:'lv'+Math.random().toString(36).slice(2,7)};RUN.cont.push(a.pile);(RUN.leafPiles||(RUN.leafPiles=[])).push(a.pile)}
   if(dc<60&&!C.sneak)talk(Math.random()<.5?'HEY, KITTY.':'MIND THE PILE.','#e8d8b0')}
  else if(a.type==='gardener'){a.u=Math.sin(a.t*.2)*span*.8;const[x,y]=frontAt(h,a.u,14);a.x=x;a.y=y;
   if(dc<50&&!C.up&&!C.sneak&&!(a.spray>0)){a.spray=2.4;talk('SHOO! OUT OF MY TULIPS!','#88c8ff');C.wet=Math.max(C.wet||0,8);const l=dc||1;C.kx=(C.x-a.x)/l*160;C.ky=(C.y-a.y)/l*160;snd(900,.3,300,'noise',.02)}
   a.yaw=Math.atan2(C.x-a.x,C.y-a.y);if(a.spray>0)a.spray-=dt}
  else if(a.type==='blower'){a.u=Math.sin(a.t*.35)*span;const[x,y]=frontAt(h,a.u,22);a.x=x;a.y=y;a.yaw+=Math.sin(a.t)*.02;a.yaw=Math.atan2(Math.cos(a.t*.4),Math.sin(a.t*.4));
   if(Math.random()<dt*3&&dc<500)snd(200,.1,180,'sawtooth',.01);const fx=Math.sin(a.yaw),fy=Math.cos(a.yaw),along=(C.x-a.x)*fx+(C.y-a.y)*fy,side=Math.abs(-(C.x-a.x)*fy+(C.y-a.y)*fx);
   if(along>0&&along<70&&side<along*.5+6&&!C.up&&!C.down){C.kx=fx*140;C.ky=fy*140;if(!(a.blew>a.t)){a.blew=a.t+2;ftxt(C.x,C.y-6,'WHOOSH','#c8d8e8')}}}
  if(a.t>70)a.gone=true;return}
 if(a.type==='delivery'){const D=a.door;
  if(a.st==='out'){if(walkTo(a,D[0],D[1],46,dt)<6){a.st='drop';a.t=0;const q=nbWalkable(CITY,D[0]+D[3][0]*10,D[1]+D[3][1]*10);RUN.cont.push({kind:'pkg',x:q[0],y:q[1],ry:0,id:'dl'+Math.random().toString(36).slice(2,7)});talk('PACKAGE FOR...','#e8d8b0')}}
  else if(a.st==='drop'){if(a.t>1)a.st='back'}
  else if(a.st==='back'){if(walkTo(a,a.truck.x,a.truck.y,52,dt)<6){a.st='drive';a.t=0;a.inside=true}}
  else if(a.st==='drive'){const T=a.truck,sp=Math.min(90,a.t*40);T.x+=Math.sin(T.yaw)*sp*dt;T.y+=Math.cos(T.yaw)*sp*dt;if(a.t>6)a.gone=true}
  return}
 if(a.type==='kind'){/* comes up slowly and waits; sit by them and they read your tag */
  if(a.st==='come'){a.yaw=Math.atan2(C.x-a.x,C.y-a.y);if(dc>26)walkTo(a,C.x,C.y,30,dt);else{a.st='wait';a.t=0}if(a.t>40)a.st='leave';if(dc<120)talk('OH, HELLO. ARE YOU LOST?','#a8f080')}
  else if(a.st==='wait'){a.yaw=Math.atan2(C.x-a.x,C.y-a.y);if(dc>90){a.st='leave';talk('OKAY THEN. BE SAFE.','#a8f080');return}
   const still=dc<34&&!C.mv&&!C.down&&!C.up;a.sit=still?(a.sit||0)+dt:Math.max(0,(a.sit||0)-dt*.5);
   if(!a.told){a.told=1;if(!SV.kindTold){SV.kindTold=1;say('SOMEONE KIND. SIT BY THEM AND THEY WILL READ YOUR TAG AND TAKE YOU HOME.',4.5,'#a8f080')}}
   if(a.sit>2.2){a.st='done';talk('YOUR TAG SAYS YOU LIVE ON... OH, I KNOW THAT STREET. COME ON.','#a8f080');ftxt(C.x,C.y-10,'CARRIED HOME','#a8f080');SV.stats.kindHome=(SV.stats.kindHome||0)+1;
    setTimeout(()=>{if(RUN&&state==='raid')extractNow()},1600)}
   if(a.t>30)a.st='leave'}
  else if(a.st==='leave'){const q=[a.x+(a.x-C.x),a.y+(a.y-C.y)];walkTo(a,q[0],q[1],40,dt);if(dc>400)a.gone=true}
  return}
 if(a.type==='napper'){const T=RUN.yl;
  if(a.st==='come'){/* sets a treat down a little way off, then waits by a car, watching */a.yaw=Math.atan2(C.x-a.x,C.y-a.y);if(dc>90)walkTo(a,C.x,C.y,34,dt);
   else{a.st='lure';a.t=0;const q=nbWalkable(CITY,a.x+(C.x-a.x)*.45,a.y+(C.y-a.y)*.45);a.treat={x:q[0],y:q[1]};talk('HERE KITTY KITTY... I HAVE A TREAT.','#d8b8b8');if(!SV.napTold){SV.napTold=1;say('A DARK HOODIE AND A PET CARRIER. THAT IS NOT YOUR PERSON. DO NOT TAKE THE TREAT.',4.5,'#ff8a7a')}}
   if(a.t>50)a.st='leave'}
  else if(a.st==='lure'){/* eat the treat, or turn your back while they are close: they lunge */
   const behind=dc<46&&(C.ax*(a.x-C.x)+C.ay*(a.y-C.y))/(dc||1)<-.2;a.yaw=Math.atan2(C.x-a.x,C.y-a.y);
   if(a.treat&&Math.hypot(C.x-a.treat.x,C.y-a.treat.y)<8){a.treat=null;ftxt(C.x,C.y-6,'MMM, A TREAT','#c87840');a.st='lunge';a.t=0}
   else if(behind&&!C.up){a.st='lunge';a.t=0}else if(dc>200||a.t>25){a.st='leave';a.treat=null}
   else if(dc>50)walkTo(a,C.x,C.y,18,dt)}
  else if(a.st==='lunge'){walkTo(a,C.x,C.y,150,dt);if(dc<10&&!C.up&&!C.down&&C.dashT<=0){a.st='grab';a.t=0;a.esc=0;C.held=99;C.mouthDrop=0;snd(200,.3,120,'square',.05);ftxt(C.x,C.y-6,'GRABBED!','#ff6a5a');say('YOU ARE GRABBED! MASH CLAW, POUNCE OR HISS TO WRIGGLE FREE!',3,'#ff6a5a')}
   if(a.t>1.6&&a.st==='lunge'){a.st='leave'}}
  else if(a.st==='grab'){/* carried off toward the street; struggle */C.x=a.x+Math.sin(a.yaw)*5;C.y=a.y+Math.cos(a.yaw)*5;C.held=99;
   if(IN.pa||IN.pdash)a.esc+=1;if(IN.pb)a.esc+=1.5;if(Math.random()<dt*6)ftxt(C.x,C.y-8,'WRIGGLE','#ffd94d');
   const need=6+Math.min(4,(SV.stats.trips||0)/10);
   if(a.esc>=need){a.st='leave';a.stun=3;C.held=0;C.inv=1.6;const l=Math.hypot(C.x-a.x,C.y-a.y)||1;C.kx=(C.x-a.x)/l*200;C.ky=(C.y-a.y)/l*200;ftxt(C.x,C.y-6,'WRIGGLED FREE!','#a8f080');say('FREE! THEY WILL NOT TRY THAT AGAIN TODAY.',3,'#a8f080');T.napDone=1;SV.stats.napEscapes=(SV.stats.napEscapes||0)+1;snd(660,.1,990,'triangle',.05)}
   else{const q=a.car||(a.car=(()=>{const f=streetNear(60,400,null,a.x,a.y);return f?edgeAt(f.E,f.s):[a.x+120,a.y]})());walkTo(a,q[0],q[1],36,dt);
    if(a.t>4.2){a.st='gone';a.gone=true;C.held=0;T.napDone=1;SV.stats.catnapped=(SV.stats.catnapped||0)+1;say('CATNAPPED. YOU SLIPPED OUT OF THE CARRIER AT A RED LIGHT AND FOUND YOUR WAY HOME. THE LOOT IS GONE.',5,'#ff8a7a');C.hp=0;knockedOut('catnapper')}}}
  else if(a.st==='leave'){if(a.stun>0){a.stun-=dt;return}const q=[a.x+(a.x-C.x),a.y+(a.y-C.y)];walkTo(a,q[0],q[1],60,dt);if(dc>420)a.gone=true}
  return}}
/* ---------------- dogs: on chains in front yards, loose behind back-yard fences ---------------- */
function yardDogs(){const M=CITY,rnd=seeded(4242+(SV.stats.trips||0));let n=0;
 const H=M.H.filter(h=>h.kind==='house'&&h!==M.homeH&&h!==M.marH&&Math.hypot(h.x-M.home.x,h.y-M.home.y)>500);
 for(let k=0;k<140&&n<16;k++){const h=H[(rnd()*H.length)|0],[x,y]=frontAt(h,(rnd()-.5)*20,30);if(M.cell(x,y)!==0||mapBlocked(M,x,y,8))continue;
  const e=mkFoe('dog',x,y,{pers:'guard',tether:{x,y,r:46}});RUN.foes.push(e);n++}
 for(const Y of M.yardList||[])if(Y.fenced&&Y.things.some(t=>t[3]==='doghouse')&&rnd()<.7){const t=Y.things.find(t=>t[3]==='doghouse'),q=nbWalkable(M,t[0]+18,t[1]);if(mapBlocked(M,q[0],q[1],6))continue;RUN.foes.push(mkFoe('dog',q[0],q[1],{pers:'guard',yardDog:1}));n++}
 RUN.yl.dogN=n}
/* a chained dog goes only as far as its chain */
(()=>{const fm=foeMove;foeMove=function(e,dx,dy,sp,dt){const r0=fm.apply(this,arguments);const T=e.tether;if(T){const ox=e.x-T.x,oy=e.y-T.y,d=Math.hypot(ox,oy);if(d>T.r){e.x=T.x+ox/d*T.r;e.y=T.y+oy/d*T.r;if(e.al&&!(e.yankT>RUN.t)){e.yankT=RUN.t+1.5;ftxt(e.x,e.y-4,'YANK','#c8c8c8')}}}return r0}})();
/* ---------------- how they all look ---------------- */
(()=>{const dt0=drawTraffic;drawTraffic=function(){dt0.apply(this,arguments);if(!RUN||!RUN.yl)return;
 for(const e of RUN.foes)if(e.tether&&!e.dead&&seen(e.x,e.y)){const T=e.tether,dx=e.x-T.x,dy=e.y-T.y,l=Math.hypot(dx,dy);mPush();mT(T.x,0,T.y);draw(MESH.cube,{c:hex('#5a5a60')});mPop();
  if(l>1){mPush();mT((T.x+e.x)/2,2.4,(T.y+e.y)/2);mRY(Math.atan2(dx,dy));mS(.5,.5,l);draw(MESH.cube,{c:hex('#9a9aa0')});mPop()}}
 for(const a of RUN.yl.actors){const P=a.type==='delivery'?a.truck:null;
  if(P&&seen(P.x,P.y)){shadow(P.x,P.y,22,.3);mPush();mT(P.x,0,P.y);mRY(P.yaw);draw(MESH.dtruck);mPop()}
  if(a.inside||a.gone||!seen(a.x,a.y))continue;shadow(a.x,a.y,5);
  drawCast(a.mesh,a.x,a.y,a.yaw,{id:'yl'+a.id,talk:a.say>1,c:a.type==='napper'?[.32,.32,.38]:undefined});
  if(a.type==='mower'){mPush();mT(a.mx,0,a.my);mRY(a.yaw);draw(MESH.mower);mPop()}
  if(a.type==='raker'){mPush();mT(a.x+3,0,a.y+3);mRY(a.yaw);draw(MESH.rake);mPop()}
  if(a.type==='blower'){mPush();mT(a.x,8,a.y);mRY(a.yaw);draw(MESH.blower);mPop();if(Math.random()<.5)sprite(a.x+Math.sin(a.yaw)*16,3,a.y+Math.cos(a.yaw)*16,6,hex('#d8e8f0'),.35,false)}
  if(a.type==='gardener'&&a.spray>0)for(let i=1;i<6;i++){const t=i/6;sprite(a.x+(C.x-a.x)*t,12-t*8,a.y+(C.y-a.y)*t,3,hex('#88c8ff'),.7,true)}
  if(a.type==='kind'&&a.st!=='leave'){sprite(a.x,30+Math.sin(time*3),a.y,7,hex('#a8f080'),.9,true);if(a.st==='wait'&&a.sit>0)sprite(a.x,36,a.y,3+a.sit*2,hex('#ffffff'),.6,true)}
  if(a.type==='napper'){mPush();mT(a.x+Math.cos(a.yaw)*5,0,a.y-Math.sin(a.yaw)*5);mRY(a.yaw);draw(MESH.carrier);mPop();if(a.treat)sprite(a.treat.x,2,a.treat.y,3,hex('#e8a050'),.9,true)}}}})();
/* what the prompt says at each: a nap, a roll, a drink, not a "search" */
const YVERB={sunspot:'NAP IN THE SUN',catnipplant:'ROLL IN THE CATNIP',waterbowl:'HAVE A LONG DRINK',patiotable:'KNOCK THINGS OFF THE TABLE',grill:'SNIFF UNDER THE GRILL',mousehole:'WAIT AT THE MOUSE HOLE',leaves:'DIG IN THE LEAF PILE',yardtoys:'PLAY WITH THE TOYS'};
(()=>{const nt=nearThing;nearThing=function(){const p=nt.apply(this,arguments);if(p&&p.k==='cont'&&p.c&&YVERB[p.c.kind])p.n=YVERB[p.c.kind];return p}})();
