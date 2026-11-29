/* =====================================================================
   OUTDOOR CAT — BEING A GOOD CAT
   The other side of heat. Cats have a job people like: mice by the
   garages and sheds, rats behind the dumpsters. Catch them where people
   can see and the street warms to you. Lost pets go missing: find one,
   it follows you, walk it home. Your REPUTATION (0-100) is how the
   neighborhood sees you, and it is what being good buys:
     20 THE NEIGHBORHOOD CAT  · 40 A GOOD CAT: nobody throws shoes, people
     leave treats · 70 EVERYBODY'S CAT: once, animal control lets you off
     a strike because everyone vouches for you.
   Scenes cost reputation; heat builds slower on a cat people like.
   ===================================================================== */
'use strict';
Object.assign(FOES,{mouse:{n:'MOUSE',hp:1,spd:94,r:3,dmg:0,see:80,xp:5,sc:.42,prey:1,drop:[['mouse',1]]},
 rat:{n:'RAT',hp:1,spd:86,r:4,dmg:0,see:95,xp:8,sc:.62,prey:1,drop:[['rat',1]]}});
TEMPER.mouse='prey';TEMPER.rat='prey';
NOTES.mouse='Lives by the garages, sheds and bins. Quick. Stalk it, then pounce. People are glad when you catch one.';
NOTES.rat='Behind the dumpsters, more after dark. Nobody wants them. Good cat work.';
Object.assign(ITEMS,{mouse:{n:'MOUSE',v:14,r:1,c:'#a0a0a8'},rat:{n:'RAT',v:20,r:1,c:'#6a6058'}});
FAVORS.LOUIE.push(['mouse',1]);FAVORS.OPIE.push(['mouse',1]);NBS.SCOUT.fav.push(['mouse',1]);NBS.RANGER.fav.push(['rat',1]);
const REPN=[[0,'NOBODY KNOWS YOU'],[20,'THE NEIGHBORHOOD CAT'],[40,'A GOOD CAT'],[70,"EVERYBODY'S CAT"]];
const repName=()=>{let n=REPN[0][1];for(const[t,s]of REPN)if((SV.rep||0)>=t)n=s;return n};
function repAdd(n,x,y,line){const r0=SV.rep||0;SV.rep=clamp(r0+n,0,100);if(RUN)RUN.repGain=(RUN.repGain||0)+n;
 if(n>0&&x!==undefined)ftxt(x,y-8,'+'+(Math.round(n*10)/10)+' GOOD CAT','#a8f080');
 for(const[t,s]of REPN)if(r0<t&&SV.rep>=t&&t>0){say('THE STREET KNOWS YOU NOW: '+s,3.5,'#a8f080');snd(660,.1,990,'triangle',.04);setTimeout(()=>snd(880,.12,0,'triangle',.04),120)}
 if(n<0)for(const[t,s]of REPN)if(r0>=t&&SV.rep<t&&t>0)say('PEOPLE ARE TALKING. YOU ARE NO LONGER '+s,3,'#ff8a7a')}
/* a good deed counts more when somebody sees it */
function goodDeed(n,x,y,lines){const w=witness(x,y,170);if(w){repAdd(n,x,y);const l=lines[(Math.random()*lines.length)|0];if(w.ped)pedSay(w,l,'#a8f080');else if(w.B)nbSay(w,l);else ftxt(w.x,w.y,l,'#a8f080');return true}repAdd(n*.3,x,y);return false}

/* ---------------- mice and rats ---------------- */
function prey(e,dt,d,dx,dy,noticed){const F=FOES[e.kind],fr=C.sneak?(has('soft')?18:26):95;
 if(noticed&&d<fr&&!C.up){e.zz=(e.zz||0)+dt*9;const s=Math.sin(e.zz)*.6;foeMove(e,-dx/d+(-dy/d)*s,-dy/d+(dx/d)*s,F.spd,dt);if(Math.random()<dt*.8&&d<200)ftxt(e.x,e.y,'SQUEAK','#d0d0d8');return true}
 /* scurry: quick dashes and stops around its spot */
 e.wt-=dt;if(e.wt<=0){e.wt=R(.6,2.2);const a=Math.random()*6.28,r=R(0,26);e.wx=e.hx+Math.cos(a)*r;e.wy=e.hy+Math.sin(a)*r;e.rest=Math.random()<.5}
 if(!e.rest&&Math.hypot(e.wx-e.x,e.wy-e.y)>3)foeMove(e,e.wx-e.x,e.wy-e.y,F.spd*.55,dt);return true}
function preyCaught(e){ftxt(e.x,e.y-4,'CAUGHT','#ffd94d');SV.stats.caughtPrey=(SV.stats.caughtPrey||0)+1;
 goodDeed(e.kind==='rat'?4:2,e.x,e.y,e.kind==='rat'?['GOOD KITTY! GET THAT RAT!','FINALLY. SOMEBODY DEALT WITH THE RATS.','THAT CAT EARNS ITS KEEP.']:['GOOD KITTY!','AW, IT CAUGHT A MOUSE!','GOOD MOUSER!'])}
function goodSpawn(){const M=RUN.M,spots=[];
 for(const h of M.H||[])if(h.kind==='shed'||h.kind==='garage')spots.push([h.x+h.w/2,h.y+h.h+8]);
 for(const c of M.cont)if(c.kind==='can'||c.kind==='bin')spots.push([c.x+R(-10,10),c.y+12]);
 for(let k=0;k<34&&spots.length;k++){const s=spots.splice((Math.random()*spots.length)|0,1)[0];const o={x:s[0],y:s[1]};if(mapBlocked(M,o.x,o.y,4))mapCollide(M,o,4);if(!mapBlocked(M,o.x,o.y,3))RUN.foes.push(mkFoe('mouse',o.x,o.y))}
 for(const c of M.cont){if(c.kind!=='dump')continue;for(let k=0;k<(Math.random()<.5?2:1);k++){const o={x:c.x+R(-30,30),y:c.y+R(16,30)};mapCollide(M,o,4);RUN.foes.push(mkFoe('rat',o.x,o.y))}}}

/* ---------------- lost pets ---------------- */
const LOSTN=['PEPPER','BISCUIT','MOCHA','NOODLE','PICKLES','GIZMO','LUNA','TATER','MISO','BEANS','SOCKS','WAFFLES'];
function lostStart(){RUN.lost=null;const M=RUN.M;if((SV.stats.trips||0)<2||Math.random()>.45)return;
 const taken=new Set(Object.values(nbHomes(M)).map(o=>o.h).concat([M.homeH,M.marH]));
 const H=(M.H||[]).filter(h=>h.kind==='house'&&!taken.has(h)&&Math.hypot(h.x-M.home.x,h.y-M.home.y)>600&&Math.hypot(h.x-M.home.x,h.y-M.home.y)<2700);if(!H.length)return;
 const h=H[(Math.random()*H.length)|0],d=[[0,1],[0,-1],[1,0],[-1,0]][h.face||0],fd=(h.face||0)<2?h.h:h.w,door=nbWalkable(M,h.x+h.w/2+d[0]*(fd/2+10),h.y+h.h/2+d[1]*(fd/2+10));
 /* it went somewhere quiet: a bush or under a car, a few blocks away */
 let spot=null;for(let k=0;k<200&&!spot;k++){const a=Math.random()*6.28,r=R(420,1100),x=door[0]+Math.cos(a)*r,y=door[1]+Math.sin(a)*r;if(x<20||y<20||x>M.w-20||y>M.h-20)continue;if(hideSpot(M,x,y)&&!mapBlocked(M,x,y,4))spot=[x,y]}
 if(!spot)spot=nbWalkable(M,door[0]+300,door[1]);
 const coat=(Math.random()*COATS.length)|0,name=LOSTN[(Math.random()*LOSTN.length)|0];
 RUN.lost={name,coat,collar:(Math.random()*6)|0,h,door,x:spot[0],y:spot[1],yaw:0,st:'lost',seen:{x:spot[0]+R(-90,90),y:spot[1]+R(-90,90)},meowT:0,girl:Math.random()<.5}}
function lostUpdate(dt){const L=RUN.lost;if(!L||L.st==='home')return;const d=Math.hypot(C.x-L.x,C.y-L.y);
 if(L.st==='lost'){L.meowT-=dt;if(L.meowT<=0&&d<180){L.meowT=R(2.2,4);ftxt(L.x,L.y,'mew?','#f0e0f8');snd(1100,.12,900,'triangle',.02)}
  if(d<24&&!C.down){L.st='follow';say(L.name+' FOLLOWS YOU. WALK '+(L.girl?'HER':'HIM')+' HOME.',3.5,'#a8f080');snd(880,.1,1200,'triangle',.04)}return}
 if(L.st==='follow'){
  /* a fight, a hit, a chase: it panics and hides again */
  if(C.hurt>0||heatLv()>=2||C.down){L.st='lost';const a=Math.random()*6.28,o=nbWalkable(RUN.M,L.x+Math.cos(a)*140,L.y+Math.sin(a)*140);L.x=o[0];L.y=o[1];L.seen={x:L.x+R(-60,60),y:L.y+R(-60,60)};say(L.name+' GOT SCARED AND RAN OFF',2.6,'#ff8a7a');return}
  const e=L;if(d>22){const v=chase(e,C.x-L.x,C.y-L.y,d),l=Math.hypot(v[0],v[1])||1,sp=Math.min(110,d*1.8);L.x+=v[0]/l*sp*dt;L.y+=v[1]/l*sp*dt;L.yaw=Math.atan2(v[0],v[1]);mapCollide(RUN.M,L,4)}
  if(Math.hypot(L.x-L.door[0],L.y-L.door[1])<36){L.st='home';L.homeT=0;lostHome(L)}}}
function lostHome(L){SV.stats.returned=(SV.stats.returned||0)+1;repAdd(15,L.door[0],L.door[1]);const up=addXP(60);RUN.xp+=0;
 const it=['tuna','tuna','catnip','yarn'][(Math.random()*4)|0];dropItem(it,L.door[0],L.door[1],true);dropItem('tuna',L.door[0],L.door[1],true);
 say(L.name+' IS HOME. +60 XP'+(up?' · LEVEL '+SV.lvl+'!':''),4,'#ffd94d');snd(523,.1,0,'triangle');setTimeout(()=>snd(659,.1,0,'triangle'),100);setTimeout(()=>snd(784,.2,0,'triangle'),200);
 L.owner=true;L.ownT=6;ftxt(L.door[0],L.door[1]-6,L.name+'! OH MY GOSH! THANK YOU, KITTY!','#a8f080')}
function drawLost(){const L=RUN.lost;if(!L||!seen(L.x,L.y))return;if(L.st==='home'){L.ownT=(L.ownT||0)-ADT;if(L.ownT<=0)return;drawCast('P3',L.door[0]+8,L.door[1],0,{id:'lostOwner',happy:true,talk:true})}
 shadow(L.x,L.y,5);drawBeast(catModel(L.coat,L.collar),'lostpet',L.x,L.y,L.yaw,{id:0,scale:.82,nosit:L.st==='follow',happy:L.st!=='lost',atk:-1,charge:-1,hurt:-1})}
/* the minimap: a circle where it was last seen, and its house once it is with you */
function lostMini(mx,my,k){const L=RUN&&RUN.lost;if(!L||L.st==='home')return;hx.strokeStyle='#f0e0f8';hx.lineWidth=1;
 if(L.st==='lost'){hx.setLineDash([2,2]);hx.beginPath();hx.arc(mx+L.seen.x*k,my+L.seen.y*k,Math.max(5,140*k),0,6.283);hx.stroke();hx.setLineDash([])}
 else{r('#f0e0f8',mx+L.door[0]*k-2,my+L.door[1]*k-2,4,4);r('#a8f080',mx+L.x*k-1,my+L.y*k-1,2,2)}}

/* ---------------- the trip ---------------- */
function goodStart(){RUN.repGain=0;goodSpawn();lostStart();if(RUN.lost)setTimeout(()=>{if(RUN&&RUN.lost&&state==='raid')say('LOST CAT: '+RUN.lost.name+'. SEEN NEAR '+(areaName(RUN.M,RUN.lost.seen.x,RUN.lost.seen.y)||'HERE')+'. CHECK THE BUSHES AND UNDER CARS.',4.5,'#f0e0f8')},2800)}
function goodUpdate(dt){const L=RUN.lost;if(L)withNearest(L.x,L.y,()=>lostUpdate(dt))}

/* ---------------- what they look like ---------------- */
function buildGood(){let b,m;
 for(const[k,s,s2,belly]of[['mouse','#9a9aa4','#c0c0c8','#e8e0e0'],['rat','#5a5048','#7a6e62','#a89888']]){m={};
  b=new MB();b.sph(0,0,0,3,2.8,5,7,5,s,s2);b.box(0,-1.6,.4,3,.8,5,belly);m.body=b.done();
  b=new MB();b.sph(0,.2,2,2.4,2.2,3,6,4,s,s2);b.sph(0,-.1,4.6,.7,.6,.6,5,3,'#f0a0b0');b.box(-1,.8,3.4,.6,.8,.3,K);b.box(1,.8,3.4,.6,.8,.3,K);b.sph(-1.6,2,1.4,1.3,1.4,.4,6,4,'#f0b8c0',s2);b.sph(1.6,2,1.4,1.3,1.4,.4,6,4,'#f0b8c0',s2);m.head=b.done();
  b=new MB();b.box(0,-1.4,0,1,2.8,1,s);m.leg=b.done();
  b=new MB();b.box(0,.6,-4,.6,.6,8,'#d8a8b0');m.tail=b.done();ANI[k]=m}}
