/* =====================================================================
   OUTDOOR CAT — LOUIE GOT OUT, AND MOVING DAY
   LOUIE'S BIG ESCAPE  (now and then, from the fourth trip) Louie got out
     of the yard and he is somewhere in town. You hear him (WOOF, quieter
     the farther off) and the map shows where he last barked; his paw
     prints lead somewhere. Walk up and he follows you; lead him home to
     the gate. He is a Shiba: a squirrel and he is gone after it, a hiss
     and he bolts, too far ahead and he wanders off. On a street a car
     has to slam on its brakes for him. Too long and animal control
     picks him up (Will has to go and get him).
   MOVING DAY  (now and then) a family a few streets over is moving out.
     A box truck at the curb with its back open, boxes all over the
     lawn, two movers going back and forth. Things fall out of the boxes
     they carry. Take from a box or the truck with a mover watching and
     it is stealing. Be in the back of the truck when they slam it shut
     at dusk and you go for a ride across town. Once they are gone, what
     they left behind is out on the curb.
   ===================================================================== */
'use strict';
Object.assign(DAYS,{louie:{n:'LOUIE GOT OUT',d:'Louie is loose somewhere in town. Find him and bring him home before animal control does.'},
 moving:{n:'MOVING DAY',d:'A family a few streets over is moving out. Boxes everywhere, and things fall out.'}});
Object.assign(ITEMS,{snowglobe:{n:'A SNOW GLOBE',v:45,r:2,c:'#c8e8ff'},mixtape:{n:'A MIXTAPE',v:30,r:1,c:'#e86a30'}});
Object.assign(CONT,{mbox:{n:'MOVING BOX',t:1.4,n0:1,n1:2,table:[['toymouse',3],['yarn',3],['sock',3],['shades',2],['mixtape',2],['marble',2],['button',2],['watch',1],['snowglobe',.6]]},
 mtruck:{n:'THE BACK OF THE TRUCK',t:2.2,n0:2,n1:3,table:[['mixtape',3],['snowglobe',2],['watch',2],['earring',1],['plush',1],['tape',2],['coin',2]]},
 curb:{n:'LEFT ON THE CURB',t:1.6,n0:2,n1:3,table:[['snowglobe',2],['mixtape',2],['earring',1],['watch',1],['yarn',2],['spoon',1],['key',1]]}});
BADGES.push(['louie','GOOD BOY','Bring Louie home when he gets out.',()=>!!SV.stats.louie,'#f0a050'],['moving','FOR A RIDE','Get shut in the moving truck.',()=>!!SV.stats.truckRide,'#c8a070']);
(()=>{const roll=rollDay;rollDay=function(){roll();const n=SV.stats.trips||0;if(!['quiet','trash','picnic','early'].includes(TODAY))return;const r=Math.random();
 if(n>=3&&r<.12)TODAY='louie';else if(n>=2&&r>.88)TODAY='moving'}})();
function escStart(){RUN.lou=null;RUN.mov=null;if(RUN.today==='louie')louStart();if(RUN.today==='moving')movStart()}
function escUpdate(dt){if(RUN.lou)louUpdate(dt);if(RUN.mov)movUpdate(dt)}
/* ---------------- Louie ---------------- */
function louStart(){const M=RUN.M;let p=null;for(let k=0;k<40&&!p;k++){const a=R(0,6.283),d=R(700,1100),q=nbWalkable(M,M.home.x+Math.cos(a)*d,M.home.y+Math.sin(a)*d);if(q[0]>40&&q[1]>40&&q[0]<M.w-40&&q[1]<M.h-40)p=q}
 if(!p)return;RUN.lou={x:p[0],y:p[1],yaw:0,st:'wander',t:0,stT:0,barkT:1,prints:[],last:[p[0],p[1]],heard:null,warned:false};
 setTimeout(()=>{if(RUN&&RUN.lou)say('LOUIE GOT OUT! FOLLOW HIS BARKING AND HIS PAW PRINTS. BRING HIM HOME BEFORE ANIMAL CONTROL DOES.',5,'#f0a050')},1200)}
function louNearest(L){let b=null,bd=1e9;anyP(()=>{if(C.down||RUN.inside)return false;const d=Math.hypot(C.x-L.x,C.y-L.y);if(d<bd){bd=d;b=C}return false});return[b,bd]}
function louUpdate(dt){const L=RUN.lou,M=RUN.M;if(L.st==='home'||L.st==='gone')return;L.t+=dt;L.stT-=dt;const[c,dc]=louNearest(L);
 if(L.t>150&&!L.warned){L.warned=true;say('THE ANIMAL CONTROL VAN IS OUT LOOKING FOR LOUIE. HURRY.',3,'#ffa020')}
 if(L.t>210){L.st='gone';say('ANIMAL CONTROL PICKED UP LOUIE. WILL HAS TO GO AND GET HIM. (HE IS FINE. HE IS EMBARRASSED.)',5,'#ff8a7a');return}
 /* the bark: heard across town, quieter far off, and the map remembers where */
 L.barkT-=dt;if(L.barkT<=0){L.barkT=L.st==='follow'?R(6,10):R(3.5,7);L.heard={x:L.x,y:L.y,t:2};if(dc<500)ftxt(L.x,L.y-6,'WOOF','#f0a050');if(dc<1400&&typeof ACALL!=='undefined')ACALL.dog(Math.pow(1-dc/1400,2)*1.4)}
 if(L.heard)L.heard.t-=dt;
 /* a squirrel, a hiss */
 if(L.st!=='panic'&&L.st!=='chase'){const s=RUN.foes.find(e=>!e.dead&&e.kind==='squirrel'&&Math.hypot(e.x-L.x,e.y-L.y)<120);if(s&&Math.random()<dt*.6){L.st='chase';L.stT=R(3,5);L.tgt=s;if(dc<300)ftxt(L.x,L.y-6,'!!!','#f0a050')}}
 if(c&&c.hissA>0&&dc<60&&L.st!=='panic'){L.st='panic';L.stT=2.5;L.from=[c.x,c.y];ftxt(L.x,L.y-6,'YIP!','#f0a050')}
 let tx=L.x,ty=L.y,sp=40;
 if(L.st==='chase'){if(!L.tgt||L.tgt.dead||L.stT<=0){L.st='wander'}else{tx=L.tgt.x;ty=L.tgt.y;sp=95;if(Math.hypot(tx-L.x,ty-L.y)<12){L.tgt.flee=3;L.st='wander'}}}
 else if(L.st==='panic'){if(L.stT<=0)L.st='wander';else{const a=Math.atan2(L.y-L.from[1],L.x-L.from[0]);tx=L.x+Math.cos(a)*60;ty=L.y+Math.sin(a)*60;sp=110}}
 else if(L.st==='follow'){if(!c||dc>110){L.st='wander';if(dc<400)ftxt(L.x,L.y-6,'...SNIFF','#f0a050');say('LOUIE WANDERED OFF.',1.8,'#f0a050')}else{const bx=c.x-c.ax*16,by=c.y-c.ay*16;tx=bx;ty=by;sp=Math.min(120,30+Math.hypot(bx-L.x,by-L.y)*2.2)}}
 else{if(c&&dc<40){L.st='follow';if(!SV.stats.louFollow){SV.stats.louFollow=1}say('LOUIE FOLLOWS YOU. LEAD HIM HOME. MIND THE STREETS.',3,'#f0a050')}
  else{if(!L.wp||Math.hypot(L.wp[0]-L.x,L.wp[1]-L.y)<6||L.stT<=0){L.stT=R(3,7);L.wp=nbWalkable(M,L.x+R(-150,150),L.y+R(-150,150))}tx=L.wp[0];ty=L.wp[1];sp=L.stT>5?70:40}}
 const ox=L.x,oy=L.y,dd=walkTo(L,tx,ty,sp,dt);L.mv=Math.hypot(L.x-ox,L.y-oy)>sp*dt*.2;
 /* stuck on a fence corner: a dog finds a way round */
 L.stk=dd>10&&!L.mv?(L.stk||0)+dt:0;if(L.stk>1){L.stk=0;const a=Math.atan2(ty-L.y,tx-L.x),p=nbWalkable(M,L.x+Math.cos(a)*Math.min(dd,40),L.y+Math.sin(a)*Math.min(dd,40));L.x=p[0];L.y=p[1]}
 if(Math.hypot(L.x-L.last[0],L.y-L.last[1])>12){L.last=[L.x,L.y];L.prints.push({x:L.x,y:L.y,yaw:L.yaw,t:40,s:L.prints.length%2});if(L.prints.length>120)L.prints.shift()}for(const p of L.prints)p.t-=dt;
 /* the street: a car slams on its brakes */
 if(M.cell&&M.cell(L.x,L.y)===1)for(const v of RUN.vehs){if(v.wreck||v.spd<20||Math.hypot(v.x-L.x,v.y-L.y)>70)continue;if(!(v.stopT>0)){v.stopT=2.2;if(dc<500){noise(.45,.25,4200,'bandpass');ftxt(v.x,v.y,'SCREEECH','#ffffff')}L.st='panic';L.stT=1.5;L.from=[v.x,v.y]}}
 /* home */
 const H=M.ext.find(e=>e.n==='HOME')||{x:M.home.x,y:M.home.y};if(Math.hypot(L.x-H.x,L.y-H.y)<40){L.st='home';SV.stats.louie=(SV.stats.louie||0)+1;addXP(80);snd(523,.1,0,'triangle');setTimeout(()=>snd(784,.16,0,'triangle'),110);
  say('LOUIE IS HOME. WILL: "LOUIE! WHO LEFT THE GATE OPEN?" ERIN: "...THE CAT BROUGHT HIM BACK?"',5,'#a8f080');svSave()}}
function drawLouieOut(){const L=RUN.lou;if(!L||L.st==='gone'||L.st==='home'&&!seen(L.x,L.y))return;for(const p of L.prints){if(p.t<=0||!seen(p.x,p.y))continue;const ox=Math.cos(p.yaw)*(p.s?2:-2),oz=-Math.sin(p.yaw)*(p.s?2:-2);mPush();mT(p.x+ox,.3,p.y+oz);mS(1.6,1,2);drawT(MESH.disc,{c:hex('#5a4a3a'),a:Math.min(1,p.t/8)*.5,unlit:true});mPop()}
 if(!seen(L.x,L.y))return;shadow(L.x,L.y,7);drawCast('LOUIE',L.x,L.y,L.yaw,{id:'louOut',happy:L.st==='follow'||L.st==='home',nosit:L.mv,scale:.9})}
function louMini(mx,my,k){const L=RUN&&RUN.lou;if(!L||L.st==='gone'||L.st==='home')return;const near=catDist(L.x,L.y)<600,h=L.heard&&L.heard.t>0;if(!near&&!h)return;const x=near?L.x:L.heard.x,y=near?L.y:L.heard.y;r('#120a18',mx+x*k-3,my+y*k-3,6,6);r('#f0a050',mx+x*k-2,my+y*k-2,4,4)}
/* ---------------- moving day ---------------- */
function movStart(){const M=RUN.M,taken=new Set(Object.values(nbHomes(M)).map(o=>o.h));taken.add(M.homeH);taken.add(M.marH);
 const H=(M.H||[]).filter(h=>h.kind==='house'&&!taken.has(h)&&Math.hypot(h.x-M.home.x,h.y-M.home.y)>350&&Math.hypot(h.x-M.home.x,h.y-M.home.y)<1300);if(!H.length)return;
 /* a house whose front door is close to its street, so the truck parks right out front */
 let h,d,door,en,q;for(let k=0;k<30;k++){h=H[(Math.random()*H.length)|0];d=[[0,1],[0,-1],[1,0],[-1,0]][h.face||0];const fd=(h.face||0)<2?h.h:h.w;door=nbWalkable(M,h.x+h.w/2+d[0]*(fd/2+10),h.y+h.h/2+d[1]*(fd/2+10));
  en=nbEdgeNear(door[0]+d[0]*40,door[1]+d[1]*40);if(!en||en.E.fast)continue;q=edgeAt(en.E,en.s);if(Math.hypot(q[0]-door[0],q[1]-door[1])<110)break}if(!en)return;const q2=q,side=Math.sign((door[0]-q[0])*-q[3]+(door[1]-q[1])*q[2])||1,tx=q[0]-q[3]*side*(en.E.hw-12),ty=q[1]+q[2]*side*(en.E.hw-12);
 const yaw=Math.atan2(q[2],q[3]),back=[tx-q[2]*26,ty-q[3]*26];
 const T=RUN.mov={h,door,truck:{x:tx,y:ty,yaw,back},movers:[],left:false,boxes:[]};
 for(let k=0;k<6;k++){const u=(k+1)/7,x=lerp(door[0],back[0],u)+R(-14,14),y=lerp(door[1],back[1],u)+R(-14,14);const c={kind:'mbox',x,y,ry:R(0,3),id:'mv'+k,onLoot:movLooted};RUN.cont.push(c);T.boxes.push(c)}
 const tc={kind:'mtruck',x:back[0],y:back[1],ry:0,id:'mvtruck',onLoot:movLooted};RUN.cont.push(tc);T.tc=tc;
 for(let k=0;k<2;k++){const p=pedSpawnAt('walker',door[0]+k*8,door[1],{mover:1,free:true,leg:k,carry:k===0});T.movers.push(p)}
 setTimeout(()=>{if(RUN&&RUN.mov===T)say('MOVING DAY A FEW STREETS OVER. BOXES EVERYWHERE. THINGS FALL OUT.',4,'#c8a070')},1400)}
/* the movers, back and forth with boxes */
function moverWalk(p,dt,dc){const T=RUN.mov;if(!T||T.left){p.gone=true;return}const to=p.carry?T.truck.back:T.door;
 if(walkTo(p,to[0],to[1],p.spd*.8,dt)<8){p.carry=!p.carry;if(!p.carry&&Math.random()<.4){const t=CONT.mbox.table,it=t[(Math.random()*t.length)|0][0];dropItem(it,p.x,p.y,true);if(dc<300)pedSay(p,'OOPS. ...EH, IT IS FINE.')}}
 if(dc<50&&p.cool<=0&&!C.up&&!C.down){p.cool=9;pedSay(p,['WATCH IT, CAT.','NOT IN THE BOXES.','WHOSE CAT IS THIS?'][(Math.random()*3)|0])}
 if(RUN.t>=RAID.dusk-15&&!T.last){T.last=1;pedSay(p,'LAST LOAD!','#ffd94d')}}
function movLooted(c){const T=RUN.mov;if(!T)return;const L=T.movers.filter(p=>!p.gone&&Math.hypot(p.x-c.x,p.y-c.y)<140&&(mapLOS(RUN.M,p.x,p.y,c.x,c.y)||mapLOS(RUN.M,p.x,p.y,C.x,C.y)));if(L.length){pedSay(L[0],'HEY! THAT IS THEIR STUFF!','#ff8a7a');heatAdd(.7,'STEALING FROM THE MOVERS')}}
function movUpdate(dt){const T=RUN.mov;if(T.left)return;
 if(RUN.t>=RAID.dusk){T.left=true;noise(.5,.5,300,'lowpass');snd(90,.3,60,'square',.05);
  /* anyone in the back goes for a ride */
  anyP(()=>{if(C.down||C.up)return false;if(Math.hypot(C.x-T.truck.back[0],C.y-T.truck.back[1])<16){const a=R(0,6.283),p=nbWalkable(RUN.M,C.x+Math.cos(a)*1800,C.y+Math.sin(a)*1800);C.x=p[0];C.y=p[1];C.daze=1;RUN.search=null;CAM.init=false;SV.stats.truckRide=1;
   say('THE DOOR SLAMS. THE TRUCK DRIVES. A LONG TIME LATER IT OPENS, ACROSS TOWN.',4.5,'#c8a070')}return false});
  for(const p of T.movers)p.gone=true;RUN.cont=RUN.cont.filter(c=>c!==T.tc);RUN.cont.push({kind:'curb',x:T.truck.x-Math.cos(T.truck.yaw)*20,y:T.truck.y+Math.sin(T.truck.yaw)*20,ry:0,id:'mvcurb'});
  if(nearAnyP(T.truck.x,T.truck.y,600))say('THE MOVERS ARE GONE. WHAT THEY LEFT IS OUT ON THE CURB.',3.5,'#c8a070')}}
function drawMoving(){const T=RUN&&RUN.mov;if(!T||RUN.inside||T.left||!seen(T.truck.x,T.truck.y))return;const t=T.truck;shadow(t.x,t.y,26,.35);prop(MESH.mtruck,t.x,0,t.y,t.yaw);
 for(const p of T.movers){if(p.gone||!p.carry||!seen(p.x,p.y))continue;mPush();mT(p.x+Math.sin(p.yaw)*4,22,p.y+Math.cos(p.yaw)*4);mRY(p.yaw);draw(PROP.mbox);mPop()}}
function movMini(mx,my,k){const T=RUN&&RUN.mov;if(!T)return;const x=T.truck.x,y=T.truck.y;r('#120a18',mx+x*k-3,my+y*k-3,6,6);r('#c8a070',mx+x*k-2,my+y*k-2,4,4)}
function buildEscape(){let b;
 b=new MB();b.box(0,14,-6,22,24,40,'#e8e8e0','#ffffff');b.box(0,10,22,20,14,14,'#c83030','#e85050');b.box(0,14,27,16,6,.5,'#9ad0f0');b.box(0,4,-26,20,1,4,'#6a6a70');b.box(0,1,-32,16,1,12,'#8a8a90');
  for(const[x,z]of[[-10,16],[10,16],[-10,-16],[10,-16]])b.cyl(x,4,z,4,4,2.6,8,'#202028','#383840');b.box(0,14,-26.2,18,20,.3,'#3a3a40');MESH.mtruck=b.done();
 b=new MB();b.box(0,4,0,9,8,8,'#c8a070','#d8b888');b.box(0,8.1,0,9.2,.3,1.6,'#c8b090');PROP.mbox=b.done();
 b=new MB();for(let i=0;i<4;i++)b.box(-6+i*4,3+(i%2)*3,(i%3)-1,8,6,7,['#c8a070','#b89060','#d8b888','#a88050'][i]);b.box(4,1.5,4,8,3,4,'#5a7aa8');PROP.curb=b.done();
 b=new MB();b.box(0,.15,0,14,.3,10,'#3a3a40');PROP.mtruck=b.done()}
/* hooks */
(()=>{const md=miniDraw;miniDraw=function(mx,my,k,big){md(mx,my,k,big);louMini(mx,my,k);movMini(mx,my,k)}})();
