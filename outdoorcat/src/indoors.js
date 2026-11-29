/* =====================================================================
   OUTDOOR CAT — INDOORS
   Places with a roof (drawn cut away, dollhouse style, so you can see in):
   THE THRIFT STORE  the automatic door opens when somebody goes in or out:
                     slip in then. Aisles of shelves, bargain bins, the back
                     room of donations, a clerk at the register and a couple
                     of customers browsing, and DUCHESS, the old store cat,
                     who does not share. Taking from the shelves while
                     someone watches is shoplifting: heat.
   THE KITCHEN       behind the drive-thru, the back door is propped open
                     until dark. Cooks at the fryers (stand in front of them
                     and you get spattered), prep tables, a walk-in fridge
                     full of the good stuff, and kitchen mice (the cooks
                     love you for those).
   Staff who see you come at you; if they get you they pick you up and put
   you out the door, and take back the last thing you grabbed.
   Solo only: in Play Together the doors stay shut.
   WILL AND ERIN'S HOUSE  from the yard, through the cat door. Safe. Sit with
                     Will on the couch, eat, nap in the sunny window (well
                     rested: an extra pounce next trip), knock something off
                     the counter (it is how you find things), look under the
                     couch, visit Louie's bed. Once a day each.
   ===================================================================== */
'use strict';
Object.assign(CONT,{tshelf:{n:'SHELF',t:1.6,n0:1,n1:2,table:[['yarn',3],['toymouse',3],['shades',3],['marble',3],['watch',1],['spoon',1],['button',3],['earring',.6]]},
 bargain:{n:'BARGAIN BIN',t:1.8,n0:2,n1:3,table:[['sock',4],['hairtie',4],['button',4],['string',3],['yarn',2],['toymouse',2],['key',1]]},
 donbox:{n:'DONATION BOX',t:2.4,n0:2,n1:3,table:[['yarn',4],['rope',3],['shades',2],['watch',1.5],['ring',.6],['tag',1],['spoon',1.5]]},
 fridge:{n:'WALK-IN FRIDGE',t:2.6,n0:2,n1:4,table:[['tuna',5],['wing',6],['bones',3],['catnip',.5]]},
 prep:{n:'PREP TABLE',t:1.2,n0:1,n1:1,table:[['wing',5],['bones',3],['tuna',1]]}});
const ROOMS={};
/* a room: floor, walls cut low, a gap for the door */
function room(id,n,w,h,floor,exit){const M=mkMap(w,h,'#1a1a20');M.night=[];M.indoor=id;M.n=n;M.home={x:exit[0],y:exit[1]-18};M.cell=()=>-1;paint(M,0,0,w,h,floor);
 const T=12,wall=(x,y,ww,hh)=>{solid(M,x,y,ww,hh);M.ops.push(b=>b.box(x+ww/2,9,y+hh/2,ww,18,hh,'#8a7a6a','#c8b8a0'))};
 const bot=exit[1]>=h-2,left=exit[0]<=2;wall(-T,-T,w+T*2,T);wall(w,0,T,h);
 if(left){wall(-T,0,T,exit[1]-20);wall(-T,exit[1]+20,T,h-exit[1]-20)}else wall(-T,0,T,h);
 if(bot){wall(-T,h,exit[0]-20+T,T);wall(exit[0]+20,h,w-exit[0]-20+T,T)}else wall(-T,h,w+T*2,T);
 M.wall=wall;M.exit={x:exit[0],y:exit[1],n:'GO BACK OUT'};ROOMS[id]=M;return M}
function furn(M,x,y,w,h,ht,col,top){solid(M,x,y,w,h);M.ops.push(b=>b.box(x+w/2,ht/2,y+h/2,w,ht,h,col,top||col))}
function roomsBuild(){
 /* the thrift store */
 {const M=room('thrift','THE THRIFT STORE',380,300,'#d0c0a0',[190,300]);
  for(const[y,x0,x1]of[[70,40,170],[70,210,340],[130,40,170],[130,210,340],[190,40,170],[190,210,300]]){furn(M,x0,y,x1-x0,14,16,'#8a6a48','#a88a60');
   M.ops.push(b=>{for(let x=x0+6;x<x1-6;x+=11){b.box(x,18+((x*7)%5),y+7,7,4+((x*3)%6),8,['#c03a3a','#3a6ac0','#e8b030','#3a8a5a','#a860d8','#e8e0d0'][(x/11|0)%6])}});
   for(let x=x0+20;x<x1-10;x+=46)cont(M,'tshelf',x,y+22)}
  furn(M,268,244,70,18,14,'#5a4a3a','#7a6a58');M.ops.push(b=>{b.box(300,17,252,16,6,10,'#2a2a30');b.box(300,21,250,10,4,2,'#58c8a0')});
  for(const[x,y]of[[60,250],[110,250]]){furn(M,x-14,y-10,28,20,10,'#3a6ac0','#5a8ae0');cont(M,'bargain',x,y+16)}
  /* the back room, through a doorway */
  M.wall(300,0,12,80);M.wall(312,80,30,12);M.wall(360,80,20,12);
  for(const[x,y]of[[326,30],[356,30]]){furn(M,x-10,y-10,20,20,14,'#a87a48','#c89a60');cont(M,'donbox',x,y+18)}
  M.foes=[['alleycat',340,50,'DUCHESS']];M.staff=[{type:'clerk',x:300,y:236,mesh:'P5',see:150,route:[[300,236],[240,230],[300,236]]},{type:'shopper',x:100,y:100,mesh:'P2',route:[[100,100],[260,100],[260,160],[100,160]]},{type:'shopper',x:240,y:220,mesh:'P6',route:[[240,220],[80,220],[80,160]]}];
  M.light='#fff0d0'}
 /* the kitchen behind the drive-thru */
 {const M=room('kitchen','THE KITCHEN',320,240,'#d8d8d0',[0,190]);for(let x=0;x<320;x+=20)for(let y=0;y<240;y+=20)if(((x+y)/20)%2)paint(M,x,y,20,20,'#c0c0b8');
  furn(M,70,8,150,22,18,'#9a9aa2','#c8c8d0');M.ops.push(b=>{for(let x=86;x<210;x+=34){b.box(x,18.4,19,24,1,14,'#c8a040');b.box(x,24,8,26,10,4,'#5a5a62')}});M.hot={x:70,y:30,w:150,h:24};
  for(const[x,y]of[[90,110],[190,110]]){furn(M,x-30,y-12,60,24,16,'#b8b8c0','#e0e0e8');cont(M,'prep',x,y+20)}
  /* the walk-in, top right, door on its left */
  M.wall(240,0,12,50);M.wall(240,74,80,12);furn(M,268,12,40,14,30,'#e8eef4','#ffffff');cont(M,'fridge',286,44);
  cont(M,'can',30,30);cont(M,'can',290,214);
  M.foes=[['mouse',40,120],['mouse',150,214],['mouse',250,170],['mouse',30,60]];
  M.staff=[{type:'cook',x:120,y:50,mesh:'P1',see:130,route:[[100,46],[190,46],[140,90]]},{type:'cook',x:200,y:160,mesh:'P4',see:130,route:[[200,160],[100,160],[150,200]]}];M.light='#f0f4ff'}
 for(const id in ROOMS){const M=ROOMS[id];mapIndex(M);reachFix(M)}}
/* where the doors are, out on the street */
function doorsBuild(){const M=CITY,D=[];const near=(x,y)=>{let b=null,bd=1e9;for(const B of M.blds){const cx=clamp(x,B.x,B.x+B.w),cy=clamp(y,B.y,B.y+B.h),d=Math.hypot(cx-x,cy-y);if(d<bd){bd=d;b={B,cx,cy}}}return b};
 const mk=(id,x,y,n)=>{const q=near(x,y);if(!q)return;const dx=x-q.cx,dy=y-q.cy,l=Math.hypot(dx,dy)||1,p=nbWalkable(M,q.cx+dx/l*14,q.cy+dy/l*14);D.push({id,x:p[0],y:p[1],n,face:Math.atan2(dx/l,dy/l),fx:q.cx,fy:q.cy})};
 const th=M.spots.thrift,kg=M.spots.king;mk('thrift',th[0],th[1],'THE THRIFT STORE');mk('kitchen',kg[0]+40,kg[1]-30,'THE KITCHEN');M.doors=D}
/* is the door open right now? */
function doorOpen(d){if(d.id==='thrift'){if(night())return false;return(RUN.t%14)<3.4}return!night()}

/* ---------------- going in, coming out ---------------- */
const ISWAP=['foes','vehs','peds','npcs','cont','drops','projs','clouds','traps','digs','spr','treats','accs','prints','pumpkins','lost','tip','flow'];
function goInside(d){if(coop()||RUN.inside)return;const M=ROOMS[d.id];const keep={};for(const k of ISWAP)keep[k]=RUN[k];
 RUN.inside={id:d.id,n:M.n,door:d,keep,M0:RUN.M,exitList:[M.exit],taken:[]};RUN.M=M;
 RUN.foes=(M.foes||[]).map(f=>{const e=mkFoe(f[0],f[1],f[2]);if(f[3])e.name=f[3];return e});RUN.vehs=[];RUN.npcs=[];RUN.cont=[];RUN.drops=[];RUN.projs=[];RUN.clouds=[];RUN.traps=[];RUN.digs=[];RUN.spr=[];RUN.treats=[];RUN.accs=[];RUN.prints=[];RUN.pumpkins=[];RUN.lost=null;RUN.tip=null;RUN.flow=null;
 RUN.peds=(M.staff||[]).map(s=>{const p=pedMk('walker',{free:true});Object.assign(p,{staff:s.type,x:s.x,y:s.y,mesh:s.mesh,see:s.see||0,route:s.route,ri:0,st:'idle',wait:R(0,3)});return p});
 C.x=M.exit.x;C.y=M.exit.y+(M.exit.y>=M.h-2?-20:0)+(M.exit.x<=2?0:0);if(M.exit.x<=2){C.x=20;C.y=M.exit.y}C.up=null;CAM.init=false;RUN.search=null;
 say(M.n+(d.id==='thrift'?'. DO NOT GET SEEN TAKING THINGS.':'. MIND THE FRYERS.'),3,'#ffe9c8');snd(520,.08,700,'triangle',.03)}
function goOutside(eject){const I=RUN.inside;if(!I)return;for(const k of ISWAP)RUN[k]=I.keep[k];RUN.M=I.M0;const d=I.door;C.x=d.x;C.y=d.y;C.up=null;C.kx=C.ky=0;CAM.init=false;RUN.search=null;RUN.inside=null;
 if(eject){C.daze=.6;say(eject,2.6,'#ff8a7a')}snd(400,.08,300,'triangle',.03)}
/* the street side: a prompt at each door; inside: the way out */
function doorNear(){if(!RUN)return null;if(RUN.inside){const x=RUN.M.exit;if(Math.hypot(C.x-(x.x<=2?14:x.x),C.y-(x.y>=RUN.M.h-2?x.y-12:x.y))<26)return{k:'door',out:true,n:'GO BACK OUT'};return null}
 for(const d of CITY.doors||[]){if(Math.hypot(C.x-d.x,C.y-d.y)>24)continue;if(coop())return{k:'door',d,shut:true,n:d.n+' (ONE CAT AT A TIME: SOLO ONLY)'};return doorOpen(d)?{k:'door',d,n:'SLIP IN: '+d.n}:{k:'door',d,shut:true,n:night()?d.n+' IS CLOSED FOR THE NIGHT':'WAIT FOR THE DOOR TO OPEN'}}return null}
function doorUse(P){if(P.out)goOutside();else if(!P.shut)goInside(P.d);else snd(200,.05)}

/* ---------------- the people who work there ---------------- */
function staffUpdate(p,dt){const dc=Math.hypot(C.x-p.x,C.y-p.y),hid=C.sneak&&hideSpot(RUN.M,C.x,C.y);
 const sees=p.see&&!C.down&&dc<p.see&&!(C.sneak&&dc>60)&&mapLOS(RUN.M,p.x,p.y,C.x,C.y);
 if(p.st==='idle'){if(sees){p.st='shoo';p.t=0;pedSay(p,p.staff==='cook'?'HEY! NO CATS IN MY KITCHEN!':'HEY! NO CATS IN THE STORE!','#ff8a7a');return}
  p.wait-=dt;if(p.wait>0)return;const q=p.route[p.ri];if(walkTo(p,q[0],q[1],p.staff==='shopper'?24:30,dt)<5){p.ri=(p.ri+1)%p.route.length;p.wait=R(1.5,4)}return}
 if(p.st==='shoo'){p.t+=dt;if(!sees){p.lost=(p.lost||0)+dt;if(p.lost>4){p.st='idle';p.lost=0;pedSay(p,'...where did it go?');return}}else p.lost=0;
  if(p.t<.9){p.yaw+=wrapA(Math.atan2(C.x-p.x,C.y-p.y)-p.yaw)*Math.min(1,dt*6);return}   /* a double take */
  walkTo(p,C.x,C.y,p.staff==='cook'?56:50,dt);
  if(dc<12&&!C.down&&C.inv<=0){const it=RUN.inside.taken.pop();if(it){const i=RUN.pack.lastIndexOf(it);if(i>=0)RUN.pack.splice(i,1)}p.st='idle';p.wait=2;goOutside(p.staff==='cook'?'THE COOK PUT YOU OUT THE BACK DOOR'+(it?' AND TOOK THE '+ITEMS[it].n:''):'THE CLERK CARRIED YOU OUT'+(it?' AND KEPT THE '+ITEMS[it].n:''))}}}
/* inside, each frame: the fryers spit, and things you take are remembered */
function insideUpdate(dt){const I=RUN.inside,M=RUN.M;if(!I)return;
 if(M.hot&&!C.up&&C.x>M.hot.x&&C.x<M.hot.x+M.hot.w&&C.y>M.hot.y&&C.y<M.hot.y+M.hot.h){I.hotT=(I.hotT||0)+dt;if(I.hotT>.5){I.hotT=0;RUN.hitBy='fryer';hurtCat(5);ftxt(C.x,C.y,'SPATTER!','#ffb030')}}
 /* Duchess has a name */
 for(const e of RUN.foes)if(e.name&&e.al&&!e.said){e.said=1;ftxt(e.x,e.y-8,'DUCHESS: MINE. ALL OF IT.','#c8c8d0')}}
function insideTook(it){if(RUN.inside)RUN.inside.taken.push(it)}
function indoorLight(){const M=RUN.M;setLight([.3,.9,.4],hex(M.light||'#fff0d0').map(v=>v*.9),[.5,.48,.46]);setFog('#141018',600,1200)}
/* the doors, drawn on the street */
function drawDoors(){if(!CITY.doors||RUN.inside)return;for(const d of CITY.doors){if(!seen(d.x,d.y))continue;const o=doorOpen(d);
 mPush();mT(d.fx,0,d.fy);mRY(d.face);mT(0,0,1);draw(MESH.door,{c:o?[.6,.9,.7]:[.7,.7,.75]});mPop();if(o)sprite(d.fx+Math.sin(d.face)*4,10,d.fy+Math.cos(d.face)*4,26,hex('#fff4c0'),.3,true);
 if(d.id==='thrift'&&!night())sprite(d.fx+Math.sin(d.face)*3,24,d.fy+Math.cos(d.face)*3,8,hex(o?'#58e080':'#ff5050'),.9,true)}}

/* ---------------- Will and Erin's house ---------------- */
let HOUSEM=null;const HPT={door:{x:160,y:226},couch:{x:80,y:96},under:{x:80,y:130},bowl:{x:236,y:200},counter:{x:250,y:74},window:{x:150,y:24},louie:{x:40,y:200},erin:{x:236,y:96},will:{x:72,y:84}};
function houseBuild(){const M=mkMap(300,240,'#c8a878');HOUSEM=M;M.night=[];M.home={x:160,y:210};M.cell=()=>-1;paint(M,0,0,300,240,'#c8a878');paint(M,180,0,120,240,'#e0e0d8');paint(M,20,60,130,110,'#8a4a4a');
 const wall=(x,y,w,h)=>{solid(M,x,y,w,h);M.ops.push(b=>b.box(x+w/2,9,y+h/2,w,18,h,'#d8c8a8','#f0e0c0'))};wall(-12,-12,324,12);wall(-12,0,12,240);wall(300,0,12,240);wall(-12,240,160,12);wall(172,240,140,12);
 furn(M,30,70,100,22,12,'#3a6a8a','#4a8aaa');furn(M,190,50,110,16,20,'#e8e0d0','#ffffff');furn(M,40,120,70,30,6,'#6a4a30','#8a6a48');
 M.ops.push(b=>{b.box(150,14,1,60,20,1.5,'#bfe8ff');b.cyl(40,0,200,14,14,4,10,'#c86a3a','#e89060');b.box(236,1.5,200,10,3,10,'#c03a3a');b.box(248,22,58,6,5,6,'#58a8f8');b.box(232,22,58,4,7,4,'#e8b030');b.box(160,2,238,14,4,1,'#1a1418')});
 mapIndex(M);reachFix(M)}
function houseDay(){const d=SV.stats.trips;if(SV.house&&SV.house.d===d)return SV.house;return SV.house={d}}
function houseTargets(){const H=houseDay(),T=[{k:'door',x:HPT.door.x,y:HPT.door.y,n:'OUT TO THE YARD',r:18},{k:'couch',x:HPT.couch.x,y:HPT.couch.y+30,n:'SIT WITH WILL',r:20},{k:'louie',x:HPT.louie.x+18,y:HPT.louie.y,n:"LOUIE'S BED",r:20}];
 if(!H.under)T.push({k:'under',x:HPT.under.x,y:HPT.under.y+26,n:'LOOK UNDER THE COUCH',r:16});if(!H.counter)T.push({k:'counter',x:HPT.counter.x,y:HPT.counter.y,n:'KNOCK SOMETHING OFF THE COUNTER',r:18});
 if(!H.fed)T.push({k:'bowl',x:HPT.bowl.x,y:HPT.bowl.y,n:'EAT',r:16});if(!H.nap)T.push({k:'nap',x:HPT.window.x,y:HPT.window.y+20,n:'NAP IN THE SUNNY WINDOW',r:20});return T}
const WILLCOUCH=['You know the Elder used to have a cat that looked a bit like you?','Marcus wants to start a podcast. About plumbing. I said yes. I regret it.','Gas Guy gave our lawn two stars. Our LAWN.','Erin says you bring her feathers. You bring me bottle caps. I think that says something.','Pip asked if you can come to his birthday. I said you are very busy.','I keep finding the Rootstone thing in my dreams. Weird. Purple. Humming.'];
function houseUpdate(dt){moveCat(HOUSEM,dt,catStats().spd*(IN.sup?.5:1));C.sneak=IN.sup;const H=houseDay();
 PROMPT=null;let bd=1e9;for(const t of houseTargets()){const d=Math.hypot(C.x-t.x,C.y-t.y);if(d<t.r&&d<bd){bd=d;PROMPT=t}}
 if(IN.pa&&PROMPT){const k=PROMPT.k;snd(520,.05);
  if(k==='door'){state='home';catReset(160,70);C.ay=1;CAM.init=false;return}
  if(k==='couch')say('WILL: '+WILLCOUCH[(Math.random()*WILLCOUCH.length)|0],4,'#78e0c8');
  if(k==='louie')say(['LOUIE: My bed. You can have the corner. The small corner.','LOUIE: I dreamed about the ball again.','LOUIE: Did you go OUT? Smell like out. I love out.'][(Math.random()*3)|0],3.5,'#f0a050');
  if(k==='under'){H.under=1;const it=['marble','coin','hairtie','toymouse','button','sock'][(Math.random()*6)|0];SV.stash[it]=(SV.stash[it]||0)+1;say('UNDER THE COUCH: A '+ITEMS[it].n+'. INTO THE STASH.',3,'#ffd94d')}
  if(k==='counter'){H.counter=1;noise(.3,.4,1800);snd(1200,.05,300,'square',.04);const it=['coin','button','hairtie','spoon','key'][(Math.random()*(Math.random()<.2?5:3))|0];SV.stash[it]=(SV.stash[it]||0)+1;say('CRASH. ERIN: NO! ...FINE. (A '+ITEMS[it].n+' FELL DOWN WITH IT. YOURS NOW.)',4,'#c0a8f0')}
  if(k==='bowl'){H.fed=1;SV.buff=Object.assign(SV.buff||{},{fed:1});say('CRUNCH. WELL FED: +15 HEALTH NEXT TRIP.',3,'#a8f080')}
  if(k==='nap'){H.nap=1;SV.buff=Object.assign(SV.buff||{},{rested:1});say('A LONG NAP IN THE SUN. WELL RESTED: AN EXTRA POUNCE NEXT TRIP.',3.5,'#ffe9a0')}
  svSave()}
 else if(IN.pa)meow();
 if(IN.pstart){uiSel=0;pauseFrom='house';state='pause'}}
/* the buffs from home, used when you go out */
function houseBuffs(){const B=SV.buff;if(!B)return;if(B.fed){C.hp+=15}if(B.rested){C.charges+=1}SV.buff=null}
function sceneHouse(dt){setLight([.4,.85,.45],[.95,.88,.74],[.58,.55,.52]);setFog('#3a2a20',500,1000);camSet(lerp(150,C.x,.5),lerp(130,C.y,.6),dt,200,1.05);frameBegin();drawMap(HOUSEM);
 const look=(x,y)=>Math.atan2(C.x-x,C.y-y);shadow(HPT.will.x,HPT.will.y,7);drawCast('WILL',HPT.will.x,HPT.will.y,look(HPT.will.x,HPT.will.y)*.5,{id:'hW',talk:false});
 shadow(HPT.erin.x,HPT.erin.y,7);drawCast('ERIN',HPT.erin.x,HPT.erin.y,look(HPT.erin.x,HPT.erin.y),{id:'hE',npc:'ERIN'});
 shadow(HPT.louie.x,HPT.louie.y,7);drawCast('LOUIE',HPT.louie.x,HPT.louie.y,.6,{id:'hL',happy:Math.hypot(C.x-HPT.louie.x,C.y-HPT.louie.y)<50});
 sprite(150,8,30,60,hex('#fff4c0'),.25,true);drawCat(false);frameEnd()}
function hudHouse(){hudLevel();ctext("WILL AND ERIN'S HOUSE",8,1,'#ffffff','#120a18');
 if(PROMPT)banner((touchSeen?'':bn('a')+'  ')+PROMPT.n,VH-64,'#ffffff');const B=SV.buff||{};let x=12;if(B.fed){text('WELL FED',x,40,1,'#a8f080','#120a18');x+=60}if(B.rested)text('WELL RESTED',x,40,1,'#ffe9a0','#120a18')}

/* ---------------- what it looks like ---------------- */
function buildIndoors(){let b=new MB();b.box(0,10,0,16,20,1.2,'#3a3a44','#5a5a64');b.box(0,10,.4,12,16,.6,'#8ac8e8','#d8f0ff');b.box(0,22,0,18,3,2,'#2a2a30');MESH.door=b.done();
 for(const id in ROOMS)buildMap(ROOMS[id]);buildMap(HOUSEM)}
roomsBuild();doorsBuild();houseBuild();
