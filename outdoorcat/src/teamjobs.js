/* =====================================================================
   OUTDOOR CAT — TEAM JOBS (Play Together)
   Every party trip a neighbor asks the team for something one cat cannot
   do alone:
   DISTRACT AND GRAB (Mama)  Bean's bunny is in Grove Park, and a loose dog
        is lying on it. Nobody can take it while he is on it: one cat gets
        his attention and leads him off, another grabs it. Bring it to Mama.
   HEAVY HAUL (Ranger)  a sack of birdseed fell off his truck at the plaza.
        It only moves when two cats push it together. Push it to the Grove
        Park shelter.
   CORNER THE RAT (Gas Guy)  a rat the size of a shoe under the drive-thru
        sign. Faster than any cat. It is caught only when two cats close in
        on it at once.
   A job done is team score (shown at the end of the trip and in the lobby),
   XP for the household and the neighbor's thanks. Everything the cats bring
   home counts toward the team score too.
   ===================================================================== */
'use strict';
ITEMS.q_bunny={n:"BEAN'S BUNNY",v:30,r:2,c:'#f8c8d8',q:1};
FOES.bigrat={n:'THE BIG RAT',hp:1,spd:132,r:5,dmg:0,see:150,xp:30,sc:.95,prey:1,drop:[]};TEMPER.bigrat='prey';NOTES.bigrat='The size of a shoe. Faster than any cat. It takes two.';
const TJOBS=[{id:'grab',who:'MAMA',n:'DISTRACT AND GRAB',ask:"MAMA: A loose dog is lying on Bean's bunny in Grove Park. One of you get him moving, one of you grab it. Please. She will not sleep without it.",done:'MAMA: The BUNNY. Oh, you sweet terrible cats. She is asleep already.'},
 {id:'haul',who:'RANGER',n:'HEAVY HAUL',ask:'RANGER: A sack of birdseed fell off my truck at the plaza. Too heavy for one cat. Push it to the Grove Park shelter, together.',done:'RANGER: The birds will eat all winter. That took two of you. That is the point.'},
 {id:'rat',who:'GASGUY',n:'CORNER THE RAT',ask:'GAS GUY: There is a rat the size of a shoe under the drive-thru sign. Faster than any cat. It will take two of you. Zero stars for the rat.',done:'GAS GUY: Five stars. FIVE. For the team. Do not tell anyone.'}];
function teamStart(){if(!coop())return;SV.team=SV.team||{score:0,jobs:0,n:0};const J=TJOBS[SV.team.n%TJOBS.length];SV.team.n++;const P=nbPlaces(CITY),H=nbHomes(CITY),door=H[J.who]?H[J.who].door:[CITY.home.x,CITY.home.y];
 const T=RUN.team={J,done:false,score:0,to:door};
 if(J.id==='grab'){const p=nbWalkable(CITY,P.parkE[0]+60,P.parkE[1]-40);const dog=mkFoe('dog',p[0]+8,p[1]);dog.guard=true;RUN.foes.push(dog);RUN.drops.push({it:'q_bunny',x:p[0],y:p[1],t:9,q:1,guard:dog});T.at=p;T.dog=dog}
 if(J.id==='haul'){const p=nbWalkable(CITY,P.plaza[0]+80,P.plaza[1]+40);T.sack={x:p[0],y:p[1],r:9};T.to=P.shelter;T.at=p}
 if(J.id==='rat'){const p=nbWalkable(CITY,P.drive[0]+30,P.drive[1]-20);const e=mkFoe('bigrat',p[0],p[1]);e.team=1;RUN.foes.push(e);T.rat=e;T.at=p}
 setTimeout(()=>{if(RUN&&RUN.team===T&&state==='raid')say(J.ask,6,(NBS[J.who]||{}).c||'#ffd94d')},3200)}
/* two cats close to something */
function catsNear(x,y,r){return PARTY.filter(p=>!p.out&&!p.c.down&&(p.c.space||'city')==='city'&&Math.hypot(p.c.x-x,p.c.y-y)<r)}
function teamUpdate(dt){const T=RUN.team;if(!T||T.done||!coop())return;const J=T.J;
 if(J.id==='grab'){/* the bunny goes to Mama's porch in somebody's mouth */const who=PARTY.find(p=>!p.out&&(p===CUR?RUN.pack:p.s.pack).includes('q_bunny'));if(who&&Math.hypot(who.c.x-T.to[0],who.c.y-T.to[1])<34){const pk=who===CUR?RUN.pack:who.s.pack;pk.splice(pk.indexOf('q_bunny'),1);teamDone()}}
 if(J.id==='haul'){const S=T.sack,L=catsNear(S.x,S.y,22);T.pushers=L.length;
  for(const p of L){if(p.hx===undefined){p.hx=p.c.x;p.hy=p.c.y}}
  if(L.length>=2){let vx=0,vy=0;for(const p of L){vx+=p.c.x-(p.hx??p.c.x);vy+=p.c.y-(p.hy??p.c.y)}vx/=L.length;vy/=L.length;const l=Math.hypot(vx,vy),mx=38*dt;if(l>mx){vx*=mx/l;vy*=mx/l}S.x+=vx;S.y+=vy;mapCollide(CITY,S,S.r);if(l>.2&&Math.random()<dt*2)ftxt(S.x,S.y-4,'HEAVE','#e8d8a0')}
  else if(L.length===1&&Math.random()<dt*.5)ftxt(S.x,S.y-4,'TOO HEAVY. GET HELP','#ff8a7a');
  for(const p of PARTY){p.hx=p.c.x;p.hy=p.c.y}
  if(Math.hypot(S.x-T.to[0],S.y-T.to[1])<40)teamDone()}
 if(J.id==='rat'){const e=T.rat;if(e.dead){teamDone();return}if(catsNear(e.x,e.y,38).length>=2){e.hp=0;killFoe(e)}}}
/* a swipe at the big rat on your own only scares it */
function ratAlone(e){if(e.kind!=='bigrat')return false;if(coop()&&catsNear(e.x,e.y,70).length>=2)return false;e.flee=1.5;ftxt(e.x,e.y,'IT SLIPS AWAY','#ffb060');return true}
/* the bunny: nobody can take it while the dog is lying on it */
function guarded(d){return d.guard&&!d.guard.dead&&Math.hypot(d.guard.x-d.x,d.guard.y-d.y)<45}
function teamDone(){const T=RUN.team;if(T.done)return;T.done=true;T.score+=100;SV.team.jobs++;addXP(60);nbRel(T.J.who,1,true);say(T.J.done,5,'#ffd94d');snd(523,.1,0,'triangle');setTimeout(()=>snd(784,.16,0,'triangle'),110);setTimeout(()=>snd(1046,.2,0,'triangle'),220);svSave()}
/* at the end of the trip: what came home counts too */
function teamEnd(){const T=RUN.team;if(!T)return 0;const loot=(RUN.pres||[]).reduce((a,p)=>a+(p.val||0),0);T.score+=loot;SV.team.score+=T.score;svSave();return T.score}
/* drawing: the sack, and the marks */
function drawTeam(){const T=RUN&&RUN.team;if(!T||RUN.inside)return;if(T.sack&&!T.done){const S=T.sack;if(seen(S.x,S.y)){shadow(S.x,S.y,9);prop(MESH.sack,S.x,0,S.y,S.x*.01);if((T.pushers||0)<2)sprite(S.x,22,S.y,6,hex('#ffd94d'),.5+.3*Math.sin(time*4),true)}}
 if(!T.done){const to=T.to;if(seen(to[0],to[1]))ringAt(to[0],to[1],26,'#ffd94d',.5+.25*Math.sin(time*3),true)}
 if(T.dog&&!T.done&&guarded(RUN.drops.find(d=>d.it==='q_bunny')||{}))sprite(T.dog.x,20,T.dog.y,5,hex('#ff8a7a'),.8,true)}
function teamMini(mx,my,k){const T=RUN&&RUN.team;if(!T||T.done||!coop())return;const at=T.sack?[T.sack.x,T.sack.y]:T.rat?[T.rat.x,T.rat.y]:T.at;if(at){r('#120a18',mx+at[0]*k-3,my+at[1]*k-3,6,6);r('#ffd94d',mx+at[0]*k-2,my+at[1]*k-2,4,4)}
 r('#120a18',mx+T.to[0]*k-3,my+T.to[1]*k-3,6,6);r('#a8f080',mx+T.to[0]*k-2,my+T.to[1]*k-2,4,4)}
function teamHud(){const T=RUN.team;if(!T||!coop())return;const st=T.done?'DONE! +100':T.J.id==='haul'?(T.pushers>=2?'PUSHING':'NEEDS 2 CATS ON THE SACK'):T.J.id==='rat'?'TWO CATS, CLOSE IN':guarded(((SP.city&&SP.city.drops)||RUN.drops).find(d=>d.it==='q_bunny')||{})?'THE DOG IS LYING ON IT':'GRAB IT, TAKE IT TO MAMA';
 const s='TEAM JOB: '+T.J.n+' · '+st,w=tw(s,1)+12;r('rgba(10,14,22,.78)',6,86,w,13);text(s,12,88,1,T.done?'#a8f080':'#ffd94d',null)}
function buildTeam(){ANI.bigrat=ANI.rat;const b=new MB();b.sph(0,6,0,9,7,7,8,5,'#b8986a','#d8b888');b.box(0,13,0,4,3,4,'#a8885a');b.box(0,9,6.8,8,4,.5,'#3a8a4a');MESH.sack=b.done()}
