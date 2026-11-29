/* =====================================================================
   OUTDOOR CAT — HEAT (how much the neighborhood wants you gone)
   Keep your head down and nobody cares: sneak, loot, go home. Make a scene
   where people can see it and the paws fill up:
     fighting in front of people, scratching a person or a leashed dog,
     taking a porch package, raiding bins with someone watching,
     making a car swerve and crash.
   1 NOTICED      grumps throw shoes; people shout where you are
   2 REPORTED     an animal control van comes to where you were last seen
   3 ANIMAL CONTROL  two vans, faster officers who do not give up
   4 MANHUNT      police help; people come at you with brooms
   5 PEST SQUAD   three vans, police, the whole street
   Out of sight for long enough (hidden, up a tree, blocks away) and it
   cools off. Get home with heat on you and it pays: MOST WANTED XP.
   ===================================================================== */
'use strict';
const HEATN=['','NOTICED','REPORTED','ANIMAL CONTROL','MANHUNT','PEST SQUAD'];
const heatLv=()=>RUN&&RUN.heat?Math.floor(RUN.heat):0;
function heatStart(){RUN.heat=0;RUN.heatSeen=null;RUN.heatUnseen=0;RUN.heatPeak=0;RUN.crimeCd={};RUN.hitBy=null;RUN.yellT=0}
/* who can see a spot: people, and anyone in a van or police car */
function witness(x,y,r){r=r||150;if(Math.hypot(x-C.x,y-C.y)<20&&C.sneak&&hideSpot(RUN.M,C.x,C.y)&&!(C.stink>0))r*=.3;
 let b=null,bd=1e9;
 for(const p of RUN.peds||[]){if(p.gone||p.stunT>0)continue;const d=Math.hypot(p.x-x,p.y-y);if(d<r&&d<bd&&mapLOS(RUN.M,p.x,p.y,x,y)){b=p;bd=d}}
 if(!b)for(const n of RUN.npcs||[]){if(n.hidden||nbLv(n.id)>=2||n.B.turtle)continue;const d=Math.hypot(n.x-x,n.y-y);if(d<r&&d<bd&&mapLOS(RUN.M,n.x,n.y,x,y)){b=n;bd=d}}
 if(!b)for(const v of RUN.vehs||[]){if(v.gone||v.kind==='bike'||v.wreck)continue;const d=Math.hypot(v.x-x,v.y-y);if(d<r*(v.kind==='van'||v.kind==='police'?1.2:.7)&&d<bd&&mapLOS(RUN.M,v.x,v.y,x,y)){b=v;bd=d}}
 return b}
function heatAdd(n,why){n*=1-(SV.rep||0)/200;if(typeof repAdd==='function')repAdd(-n*10);const lv0=heatLv();RUN.heat=Math.min(5.99,(RUN.heat||0)+n);RUN.heatSeen={x:C.x,y:C.y};RUN.heatUnseen=0;const lv=heatLv();
 RUN.heatPeak=Math.max(RUN.heatPeak||0,lv);SV.stats.heat=Math.max(SV.stats.heat||0,lv);
 if(lv>lv0){say(lv===1&&!SV.stats.heatTold?'PEOPLE SAW THAT. GET OUT OF SIGHT TO COOL OFF.':HEATN[lv]+(why?' - '+why:''),3,lv>=3?'#ff5a4a':'#ff8a7a');SV.stats.heatTold=1;
  snd(520+lv*90,.12,300,'square',.04);setTimeout(()=>snd(520+lv*90,.12,300,'square',.04),160)}}
/* something only counts if somebody saw it */
function crime(n,x,y,kind,line){if(!RUN||C.down)return false;const cd=RUN.crimeCd||(RUN.crimeCd={});if(cd[kind]>RUN.t)return false;const w=witness(x,y,160);if(!w)return false;
 cd[kind]=RUN.t+(kind==='fight'?1.2:.5);if(w.B)nbRel(w.id,-.08,true);if(w.ped&&line)pedSay(w,line,'#ff8a7a');else if(!w.ped&&line&&Math.hypot(w.x-C.x,w.y-C.y)<330)ftxt(w.x,w.y,line,'#ff8a7a');heatAdd(n,line);return true}

/* each frame: who sees you, the hunt, cooling off */
function heatUpdate(dt){if(!RUN||RUN.heat===undefined)heatStart();const lv=heatLv();
 if(RUN.heat<1)RUN.heat=Math.max(0,RUN.heat-dt*.03);   /* a little scene is forgotten quickly */
 if(lv<1)return;
 let w=null,wx=C.x,wy=C.y,wup=C.up;anyP(()=>{if(!w&&!C.down){w=witness(C.x,C.y,lv>=3?190:150);if(w){wx=C.x;wy=C.y;wup=C.up}}return false});
 if(w&&!(wup&&!w.ped)){RUN.heatSeen={x:wx,y:wy};RUN.heatUnseen=0;
  if(w.ped&&(RUN.yellT-=dt)<=0&&w.type!=='catcher'&&w.type!=='cop'){RUN.yellT=R(3,6);pedSay(w,['THERE! THAT CAT!','IT WENT THAT WAY!','SOMEBODY CALL IT IN!','THAT\'S THE ONE!'][(Math.random()*4)|0],'#ff8a7a')}}
 else{RUN.heatUnseen+=dt*(snowDay()&&(RUN.prints||[]).length?.6:1)*(C.sneak&&hideSpot(RUN.M,C.x,C.y)?2.2:1)*(C.up?1.6:1)*(RUN.heatSeen&&Math.hypot(C.x-RUN.heatSeen.x,C.y-RUN.heatSeen.y)>240+lv*60?1.8:1);
  if(RUN.heatUnseen>4){const lv0=lv;RUN.heat=Math.max(0,RUN.heat-dt/(5+lv*1.5));
   if(heatLv()<lv0){if(heatLv()===0){RUN.heat=0;say('THEY LOST YOU. HEAT IS OFF.',2.5,'#a8f080');snd(660,.1,880,'triangle',.04);for(const v of RUN.vehs)if(v.hunt){v.hunt=false;delete v.goal}}else say(HEATN[heatLv()],1.6,'#ffb060')}}}
 /* the hunt: every few seconds the vans and police head for where you were last seen */
 RUN.huntT=(RUN.huntT||0)-dt;if(RUN.huntT<=0&&RUN.heatSeen){RUN.huntT=2;huntAim();for(const v of RUN.vehs)if(v.hunt&&!v.out&&!v.wreck){huntGoal(v);if(v.stopT>0&&v.stopT<900)v.stopT=0}}}
/* the street spot nearest where the cat was last seen, and the crossing at the near end of it */
function huntAim(){const h=RUN.heatSeen;let b=null,bd=1e9;for(const E of NETW.edges){if(Math.min(Math.abs(E.p[0][0]-h.x),Math.abs(E.p[E.p.length-1][0]-h.x))>E.len+400)continue;for(let s=0;s<=E.len;s+=12){const q=edgeAt(E,s),d=Math.hypot(q[0]-h.x,q[1]-h.y);if(d<bd){bd=d;b={E,s,x:q[0],y:q[1]}}}}
 if(!b){RUN.huntGo={n:nearestNode(h.x,h.y),t:null};return}RUN.huntGo={E:b.E,s:b.s,t:{x:b.x,y:b.y,e:b.E.i}}}
/* each van comes in from whichever end of that street is nearer to it by road */
function huntGoal(v){const G=RUN.huntGo;if(!G)return;v.tgt=G.t;if(!G.E){v.goal=G.n;return}const vn=nearestNode(v.x,v.y),a=netDistTo(G.E.a)[vn]+G.s,b=netDistTo(G.E.b)[vn]+G.E.len-G.s;v.goal=a<=b?G.E.a:G.E.b}
/* how many vans and police the heat wants out */
const heatWant=()=>{const lv=heatLv();return{van:lv>=5?3:lv>=3?2:lv>=2?1:0,police:lv>=5?2:lv>=4?1:0}};
function heatSpawn(){const W=heatWant();for(const k of['van','police']){const have=RUN.vehs.filter(v=>v.kind===k&&v.hunt&&!v.gone).length;if(have>=W[k])continue;
 /* a patrol already out joins in, or a new one comes from out of sight */
 let v=RUN.vehs.find(w=>w.kind===k&&!w.hunt&&!w.resp&&!w.out&&!w.done&&!w.gone&&!w.wreck);if(!v&&RUN.heatSeen){huntAim();const G=RUN.huntGo;if(G.E){const Da=netDistTo(G.E.a),Db=netDistTo(G.E.b);let best=null,bc=1e9;
  for(let i=0;i<24;i++){const f=streetNear(520,1000);if(!f)continue;const E=f.E;for(const [dir,s0,end] of[[1,f.s,E.b],[-1,E.len-f.s,E.a]]){const left=E.len-s0,c=left+Math.min(Da[end]+G.s,Db[end]+G.E.len-G.s);if(c<bc){bc=c;best={E,dir,s:s0}}}}
  if(best){v=vSpawn(k,{min:0,max:1e9});if(v){v.e=best.E.i;v.dir=best.dir;v.s=best.s;place(v,true)}}}}
 if(!v)v=vSpawn(k,{min:500,max:1000});
 if(v){v.hunt=true;v.done=false;if(RUN.heatSeen){huntAim();huntGoal(v)}if(heatLv()>=2&&!RUN.vanSaid&&k==='van'){RUN.vanSaid=1;say('SOMEBODY CALLED ANIMAL CONTROL',3,'#ff8a7a')}}}}

/* ---------------- getting hit, realistically ---------------- */
/* a car at speed does not knock a cat about: it kills it. Slow bumps and bikes hurt */
const VNAME={car:'A CAR',bus:'THE BUS',garbage:'THE GARBAGE TRUCK',police:'A POLICE CAR',icecream:'THE ICE CREAM TRUCK',van:'THE ANIMAL CONTROL VAN',bike:'A BIKE'};
function runOver(v){if(C.down)return;RUN.shake=22;noise(.35,.6,200,'lowpass');snd(90,.4,40,'sawtooth',.07);RUN.hitBy=v.kind;
 if(has('nine')&&!RUN.nine){RUN.nine=true;C.hp=Math.max(1,Math.round(catStats().hp*.2));C.inv=2.5;C.daze=1.2;C.kx=-v.ty*220;C.ky=v.tx*220;say('NINE LIVES. THAT WAS ONE OF THEM.',3,'#ffd94d');RUN.rings.push({x:C.x,y:C.y,r:50,t:.5,c:'#ffd94d'});return}
 C.hp=0;C.kx=v.tx*v.spd*.5;C.ky=v.ty*v.spd*.5;RUN.hitBy=null;knockedOut(v.kind)}
const LETHAL=40;   /* faster than this (about a third of town speed) and nothing on four paws walks away */
function vehicleHit(v,q){const K=VK[v.kind],f=Math.min(1,v.spd/v.vmax),sg=Math.sign(q[1])||1;SV.stats.cars=(SV.stats.cars||0)+1;
 if(v.kind!=='bike'&&v.spd>LETHAL){runOver(v);if(!v.att&&Math.random()<.5)v.stopT=4;return}
 const dmg=v.kind==='bike'?Math.round(10+16*f):Math.round(catStats().hp*(.3+.5*v.spd/LETHAL));RUN.hitBy=v.kind;
 C.kx=v.tx*v.spd*1.3-v.ty*sg*150;C.ky=v.ty*v.spd*1.3+v.tx*sg*150;C.daze=.9;hurtCat(dmg);RUN.shake=14;noise(.2,.5,280,'lowpass');snd(110,.25,60,'sawtooth',.06);
 if(!C.down&&SV.stats.cars<=2)say(v.kind==='bike'?'A BIKE! THEY HURT TOO.':'CLIPPED BY '+VNAME[v.kind]+'. ANY FASTER AND THAT WAS IT. WATCH FOR PHONES GLOWING.',3.2,'#ff8a7a');if(v.kind==='bike'&&Math.random()<.4)pedSay(v,'WHOA! SORRY!')}
/* the driver saw the cat late and slammed on the brakes: a screech, and now and then they swerve into something */
function slamBrakes(v){if(v.screech>RUN.t)return;v.screech=RUN.t+3;if(Math.hypot(v.x-C.x,v.y-C.y)<500){noise(.45,.25,4200,'bandpass');ftxt(v.x,v.y,'SCREEECH','#ffffff')}
 if(v.kind==='car'&&v.spd>70&&Math.random()<.22){crash(v,'cat');heatAdd(1.2,'A CRASH. BECAUSE OF YOU.')}}

/* ---------------- people fight back ---------------- */
/* the cat scratched a person (or their dog) */
function scratchPed(p,dog){
 if(dog){const g=p.dog;g.scared=3;snd(900,.12,1400,'sawtooth',.03);ftxt(g.x,g.y,'YELP','#ffffff');pedSay(p,'HEY! LEAVE MY DOG ALONE!','#ff8a7a');heatAdd(1.05,'YOU WENT FOR SOMEBODY\'S DOG');p.angry=1;p.state='angry';p.t3=0;return}
 ftxt(p.x,p.y-6,'OW!','#ff6a5a');snd(700,.1,500,'square',.04);puff(p.x,p.y,'#ffffff',4);
 if(p.type==='catcher'||p.type==='cop'){p.stunT=1.4;pedSay(p,'AGH! IT GOT ME!','#ff8a7a');heatAdd(.8,'YOU SCRATCHED AN OFFICER');return}
 heatAdd(1.15,'YOU SCRATCHED A PERSON');
 if(p.type==='kid'){p.state='cry';p.t3=0;pedSay(p,'WAAAH!','#ff8a7a');p.cool=40;return}
 if(p.type==='jogger'||Math.random()<.4&&p.type!=='grump'){p.state='flee';p.t3=0;pedSay(p,'GET IT AWAY FROM ME!','#ff8a7a');p.cool=30;return}
 p.state='angry';p.t3=0;p.angry=1;pedSay(p,'OH, YOU LITTLE...','#ff8a7a')}
function clawPeds(rg){let any=false;for(const n of RUN.npcs||[]){if(n.hidden)continue;const dx=n.x-C.x,dy=n.y-C.y,d=Math.hypot(dx,dy);if(d>rg+4||(d>4&&(dx*C.ax+dy*C.ay)/d<.35)||n.hitT>RUN.t)continue;n.hitT=RUN.t+.8;nbScratch(n);any=true}for(const p of RUN.peds||[]){if(p.gone||p.home)continue;const g=p.dog;
  for(const [x,y,dog] of g?[[g.x,g.y,true],[p.x,p.y,false]]:[[p.x,p.y,false]]){const dx=x-C.x,dy=y-C.y,d=Math.hypot(dx,dy);if(d>rg+4)continue;if(d>4&&(dx*C.ax+dy*C.ay)/d<.35)continue;
   if(p.hitT>RUN.t)break;p.hitT=RUN.t+.6;scratchPed(p,dog);any=true;break}}return any}
/* people who have had enough: a broom, a thrown shoe. Run, or it ends badly */
function pedHostile(p,dt,dc,sees){const lv=heatLv();
 if(p.stunT>0){p.stunT-=dt;return true}
 if(p.state==='cry'){p.t3+=dt;if(p.t3>4){p.state=null}else if(Math.random()<dt*.6)pedSay(p,'WAAAH','#ff8a7a');return true}
 if(p.state==='flee'){p.t3+=dt;if(p.t3>3)p.state=null;else{walkTo(p,p.x-(C.x-p.x),p.y-(C.y-p.y),p.spd*1.6,dt);return true}}
 if(p.state==='angry'){p.t3+=dt;if(dc>220||p.t3>(lv>=4?14:9)||C.down||(C.up&&p.t3>4)){p.state=null;p.cool=20;pedSay(p,C.down?'THAT\'LL TEACH YOU':'AND STAY OUT!');return true}
  if(C.up){walkTo(p,C.x,C.y+16,30,dt);if(Math.random()<dt*.8)pedSay(p,'COME DOWN FROM THERE!','#ff8a7a');return true}
  p.broom=true;walkTo(p,C.x,C.y,lv>=4?66:58,dt);p.swT=(p.swT||0)-dt;
  if(dc<15&&p.swT<=0&&C.inv<=0){p.swT=1.1;p.swing=.3;RUN.hitBy='broom';const l=dc||1;hurtCat(lv>=4?16:12);C.kx=(C.x-p.x)/l*190;C.ky=(C.y-p.y)/l*190;C.daze=.4;noise(.12,.3,700);pedSay(p,'GET!','#ff8a7a')}
  return true}
 /* starting trouble: who decides they have had enough */
 if(!sees||C.down||p.type==='catcher'||p.type==='cop'||p.type==='kid'||p.type==='mail'||p.watch||p.truck)return false;
 if(p.type==='grump'&&lv>=1&&(SV.rep||0)<40&&(p.shoeT=(p.shoeT||0)-dt)<=0&&dc>24&&dc<120){p.shoeT=R(2.4,3.6);const dx=C.x-p.x,dy=C.y-p.y;
  RUN.projs.push({x:p.x,y:p.y,vx:dx/dc*170,vy:dy/dc*170,life:1,dmg:lv>=3?14:10,c:'#5a3a2a',big:1,by:'shoe'});pedSay(p,lv>=3?'TAKE THAT!':'GO ON, GIT!','#ff8a7a');snd(400,.06,200,'square',.03)}
 if(lv>=(p.type==='grump'?2:4)&&p.cool<=0&&dc<110&&Math.random()<dt*(lv>=5?2:.8)){p.state='angry';p.t3=0;pedSay(p,'I\'VE GOT IT!','#ff8a7a');return true}
 return false}
