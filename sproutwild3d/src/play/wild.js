/* The wild buddies: who is out, what they do all day, how they notice you, and how light brings them home.
   While w.state==='fight' the battle system moves them (w.pos, w.yaw, w.speed); this file always places and animates the model.
   w.onShine(points,opts) / w.onHit(o): a guardian's owner may set these; return true to say "handled".
   w.sign is what the UI may draw over it: null, notice, spotted, warn, sleep, eat, happy.
   wild-sense.js: the numbers (what it sees, what light does). wild-quirks.js: habits and reactions. wild-bait.js: food. wild-big.js: the one that is twice your size (w.big), which runs its own mind.
   For others: W.lightFor, W.throwsLeft, W.first (the buddy staged for the first lesson), W.quiet (places where nobody new turns up), W.note, W.placeBait. */
import {THREE,damp,clamp,angDiff,dist2} from '../core/kit.js';import {sp as spOf,statsOf,WILDS,SPECIES,TYPES,SPOTS,POSTS} from '../core/data.js';import {REGIONS,regionAt,ROADS,riverside,riverAt} from '../core/height.js';
import {senseRate,offNose,landBetween,badSpot,pickSpecies,pickRiver,levelsOf,shore,WATER,MOST,isOut,NOCTURNAL,SWIMMERS,SIDE,inArena,nearHome,CAUGHT,SLIDES,need,points,stir,family,landLight} from './wild-sense.js';
import {createBait} from './wild-bait.js';import {createQuirks} from './wild-quirks.js';import {createBig,BIGS} from './wild-big.js';import {FAV} from './battle-buddy-stroke.js';
/* a newer kind carries its favourite spot in its own row of the species table */
for(const s of SPECIES)if(s.fav&&!FAV[s.id])FAV[s.id]=s.fav;
/* how deep, in heights, before it swims. These two stand in it for a living */
const WADES={RIVETROUT:.7,HAGWASH:.5};
const CAP=16,ZONE=35,NEAR=45,FAR=110,GONE=140,AHEAD=84,PASSED=62;
/* open country round Sunkeep belongs to the nearest wild place, so no road is empty. The Rocky River is a place of its own, whatever land it runs through,
   and the open grass on both sides of it is Meadow folk: it is the first walk out of the west gate, not the foot of the Peak */
const wildReg=(x,z)=>{if(riverside(x,z))return'RIVER';const q=regionAt(x,z),r=q.id;if(z>-140&&x<-40&&x>-230&&Math.hypot(x-q.x,z-q.z)>q.r&&riverAt(x,z).d<95)return'MEADOW';if(WILDS[r])return r;let b='MEADOW',bd=1e9;for(const q of REGIONS)if(WILDS[q.id]){const d=Math.hypot(x-q.x,z-q.z)/q.r;if(d<bd){bd=d;b=q.id}}return b};
export function createWild(G){
 const R=Math.random,list=[],friends=[],fading=[],quiet=[];let first=null,myZone=null,kinFam=null,kinLead=null,kinT=0,strayT=0,uid=1,frame=0,spawnT=0,lastX=0,lastZ=0,friendT=0,rush=0;
 const v=new THREE.Vector3(),head=new THREE.Vector3(),fwd=new THREE.Vector3(),SW={swim:false,air:false},sense={noise:0,sneaking:false,hidden:false,cloak:0},ws={sleep:false,eat:false};
 const fx=(n,a,b,c)=>G.fx[n]&&G.fx[n](a,b,c),snd=(n,pos,vol)=>G.audio.play&&G.audio.play(n,{pos,vol});
 /* a big one is written down on the page of its small one */
 const note=(id,k,n=1)=>{if(BIGS[id])id=family(id);const N=G.save.d.notes,o=N[id]=N[id]||{seen:0,calmed:0,unseen:0,fed:0,watched:0,moves:0};o[k]=(o[k]||0)+n;G.emit('note',{sp:id,k,n})};
 /* its own voice when there is one, else a plain sound */
 const talk=(w,mood,plain)=>{if(G.audio.voice)try{G.audio.voice(w.sp,mood,{pos:w.pos,dark:1-w.light});return}catch(e){}snd(plain,w.pos)};
 const knows=w=>{try{return!!(G.notes&&G.notes.knows&&G.notes.knows(w.sp))}catch(e){return false}};
 const setLight=(w,l)=>{w.light=clamp(l,0,1);const d=1-w.light;if(Math.abs(d-w.darkShown)>.004){w.darkShown=d;w.model.setDark(d)}};
 function body(id,lv,x,z,dark,scale){const s=spOf(id),st=statsOf(s,lv),model=G.creatures.make(id,scale?{dark,scale}:{dark}),y=G.world.heightAt(x,z);
  const w={id:uid++,sp:id,lv,pos:new THREE.Vector3(x,y,z),yaw:R()*6.28,hp:st.hp,maxHp:st.hp,stats:st,light:1-dark,darkShown:dark,state:'roam',act:'look',model,guardian:false,awareness:0,sign:null,temper:s.temper,types:s.t,height:model.height||s.h,radius:model.radius||s.h*.45,swims:!!SWIMMERS[id],
   speed:0,run:4.9+s.spd*.17,t:R()*3,goal:new THREE.Vector3(x,y,z),home:new THREE.Vector3(x,y,z),leader:null,cool:0,shineT:99,animT:0,acc:0,senseT:R()*.1,tick:0,stuck:0,gone:false,lit:0,familiar:0,seenBy:0,watchT:0,bait:null,calmT:0,wet:false,fightT:0,turn:0,near:false,eyes:false,
   d:99,fam:family(id),base:0,far:15,caught:0,shutT:0,hold:0,nap:0,hopTo:0,hop:0,snuck:0,qt:0,qd:0,qb:0,qn:0,qs:0,qr:0,qa:0,qz:1,yaw0:0,peek:0,soft:0,snub:0,rocky:0,shell:null,seenW:0,gather:null,staged:false};
  {const D=G.world.dome;w.inn=!!D&&D.standing&&D.inside(x,z)}model.root.position.copy(w.pos);model.root.rotation.y=w.yaw;return w}
 function spawn(id,lv,x,z,o={}){const base=o.guardian||o.dark!==undefined?0:landLight(wildReg(x,z),G.save.d.sigils||[]),w=body(id,lv,x,z,o.dark??1-base,o.scale);w.base=base;w.big=o.big?1:0;w.guardian=!!o.guardian;w.acc=(w.id%5)/60;if(o.leader){w.leader=o.leader;w.home=o.leader.home}
  if(o.gather){w.gather=o.gather;w.home.set(o.gather.x,0,o.gather.z)}list.push(w);return w}
 const drop=w=>{w.gone=true;w.model.dispose&&w.model.dispose()};
 function remove(w){const i=list.indexOf(w);if(i>=0)list.splice(i,1);if(!w.gone)drop(w);for(const o of list)if(o.leader===w)o.leader=null;if(w===first)unstage()}
 function clear(){for(const w of list)if(!w.guardian)drop(w);for(const w of friends)drop(w);for(const f of fading)drop(f.w);list.length=friends.length=fading.length=0;Big.reset();bait.clear();Q.clear();unstage();kinLead=null;spawnT=0}

 /* ---- who is out ---- */
 const inView=(x,z)=>{G.camera.getWorldDirection(fwd);const dx=x-G.camera.position.x,dz=z-G.camera.position.z,d=Math.hypot(dx,dz)||1,f=Math.hypot(fwd.x,fwd.z)||1;return(dx*fwd.x+dz*fwd.z)/(d*f)>.55};
 const hushed=(x,z)=>{for(const q of quiet)if((x-q.x)**2+(z-q.z)**2<q.r*q.r)return true;return false};
 /* nobody turns up behind the shut Iron Dome, or in its wall */
 const ironed=(x,z)=>{const D=G.world.dome;return!!D&&D.standing&&(D.bars(x,z)||D.wall(x,z,G.world.heightAt(x,z),1.5))};
 let trX=0,trZ=0; /* where you were about a second ago */
 /* a pack of one kind round the first of them. near: no closer to you than this */
 function pack(id,n,x,z,lv,near,fresh){const p=G.player.pos;let lead=null;
  for(let i=0;i<n;i++){let X=x,Z=z;if(i){const b=R()*6.28,q=2.2+R()*2.5;X+=Math.sin(b)*q;Z+=Math.cos(b)*q;if(hushed(X,Z)||ironed(X,Z)||badSpot(G,X,Z,id))continue;const D=Math.hypot(X-p.x,Z-p.z);if(D<near||D>AHEAD+34||!fresh&&D<AHEAD-3&&inView(X,Z))continue}
   const w=spawn(id,lv[0]+Math.floor(R()*(lv[1]-lv[0]+1)),X,Z,{leader:lead});if(!lead)lead=w;if(sleepy(w)&&R()<.75)doze(w)}
  return true}
 const room=(x,z)=>{for(const w of list)if(Math.hypot(w.pos.x-x,w.pos.z-z)<16)return false;return true};
 const best=()=>{let m=1;for(const b of G.save.d.party.concat(G.save.d.box))m=Math.max(m,b.lv||1);return m},wants={best:1,seen:null};
 /* the Rocky River waits until you have shown the light once and walked your first light trail, so the lessons stay easy */
 /* how many may be out at once. A gathering close by keeps room for its four */
 const cap=()=>{const F=G.finds,g=F&&F.gathering;return CAP+(Big.now?1:0)-(g&&dist2(g,G.player.pos)<125?Math.max(0,Math.min(4,g.left)-F.gathered.length):0)};
 const trySpawn=fresh=>{if(list.length>=cap())return false;if(G.save.d.shown>0&&!learning()&&R()<.5)for(let i=fresh?4:2;i--;)if(tryOne(fresh,true))return true;return tryOne(fresh,false)};
 function tryOne(fresh,river){if(list.length>=cap())return false;const p=G.player.pos,near=fresh?32:NEAR,shown=G.save.d.shown>0;let x,z;const q=river?pickRiver(R,p,near,AHEAD+28):null;if(river&&!q)return false;
  if(q){x=q.x;z=q.z}else{const mv=Math.hypot(p.x-trX,p.z-trZ),ahead=!fresh&&mv>1.2&&R()<.7,a=ahead?Math.atan2(p.x-trX,p.z-trZ)+(R()-.5)*1.5:R()*6.283,d=ahead?AHEAD+R()*30:near+R()*(FAR-near);x=p.x+Math.sin(a)*d;z=p.z+Math.cos(a)*d}
  const seen=(X,Z)=>{const D=Math.hypot(X-p.x,Z-p.z);return D<near||D>AHEAD+34||!fresh&&D<AHEAD&&inView(X,Z)};if(seen(x,z))return false;const reg=wildReg(x,z),W=WILDS[reg];if(!W||reg==='RIVER'&&!shown)return false;let here=0;for(const w of list)if(!w.guardian&&!w.big&&wildReg(w.pos.x,w.pos.z)===reg)here++;if(here>=W.n)return false;
  wants.best=best();wants.seen=shown?G.save.d.seen:null;const id=pickSpecies(reg,G.sky.hour,R,wants);if(!id)return false;/* no more than three of a kind along the river, or it is all DRIZZLETs */let most=MOST[id]||(reg==='RIVER'?3:9);if(most<9){for(const w of list)if(w.sp===id&&!w.big)most--;if(most<1)return false}
  /* a pothole is where the road is. No road, no pothole */if(id==='TOADHOLE'){const[rx,rz]=roadNear(x,z),l=Math.hypot(x-rx,z-rz);if(l>=95)return false;if(l>4){const k=(2.6+R()*1.6)/l;x=rx+(x-rx)*k;z=rz+(z-rz)*k;if(seen(x,z)||wildReg(x,z)!==reg)return false}}
  /* and some want to stand in the water */if(WATER[id]){const o=shore(G,x,z,id,R,reg==='RIVER'?26:44);if(!o||seen(o.x,o.z)||wildReg(o.x,o.z)!==reg&&!(id==='HAGWASH'))return false;x=o.x;z=o.z}
  if(hushed(x,z)||ironed(x,z)||badSpot(G,x,z,id)||!room(x,z))return false;
  const s=spOf(id),n=Math.min(cap()-list.length,W.n-here,most,id==='FLAMINGONE'?2+Math.floor(R()*2.6):s.h>1.4||s.temper==='fierce'||id==='TOADHOLE'?1+(R()<.3&&s.h<2?1:0):1+Math.floor(R()*2.7));
  return pack(id,n,x,z,levelsOf(reg,id),near,fresh)}

 const sleepy=w=>G.sky.isNight&&!NOCTURNAL[w.sp]&&!w.gather;

 /* ---- moving about ---- */
 const over=(w,x,z)=>{const D=G.world.dome;return!!D&&D.standing&&D.inside(x,z)!==w.inn}; /* the other side of the dome */
 const blocked=(w,x,z)=>{if(w.kept)return Math.hypot(x,z+40)>40||Math.abs(x-SPOTS.soil[0])<8.2&&Math.abs(z-SPOTS.soil[1])<5.4;if(over(w,x,z)||inArena(x,z,1)||nearHome(x,z)||Math.abs(x)>470||Math.abs(z)>470)return true;if(myZone&&!w.staged&&(x-myZone.x)**2+(z-myZone.z)**2<ZONE*ZONE)return true;const L=G.world.waterAt(x,z);return L!==null&&!w.swims&&L-G.world.heightAt(x,z)>.35};
 function go(w,x,z,speed,dt){const dx=x-w.pos.x,dz=z-w.pos.z,d=Math.hypot(dx,dz);if(d<.35){w.speed=damp(w.speed,0,8,dt);return true}
  const want=Math.atan2(dx,dz)+w.turn,df=angDiff(w.yaw,want);w.yaw+=df*(1-Math.exp(-(speed>3?9:4.5)*dt));const k=Math.max(.15,Math.cos(Math.min(1.5,Math.abs(df))));w.speed=damp(w.speed,Math.min(speed,d*3+.4)*k,6,dt);
  const nx=w.pos.x+Math.sin(w.yaw)*w.speed*dt,nz=w.pos.z+Math.cos(w.yaw)*w.speed*dt;
  /* feel ahead a few times a second and lean round what is in the way */
  if(w.tick%6===0){const a=w.radius+.6+w.speed*.35,X=w.pos.x+Math.sin(w.yaw)*a,Z=w.pos.z+Math.cos(w.yaw)*a;
   if(blocked(w,X,Z)||Math.abs(G.world.heightAt(X,Z)-w.pos.y)>a*1.15+(w.wet?1:0)){const s=w.lean||(w.lean=R()<.5?1:-1);w.turn=clamp(w.turn+s*.55,-2.6,2.6);w.stuck++;if(Math.abs(w.turn)>2.5){w.lean=-s;w.turn=0}}else{w.turn*=.6;if(w.stuck>0)w.stuck-=.5}}
  if(!blocked(w,nx,nz)||blocked(w,w.pos.x,w.pos.z)){w.pos.x=nx;w.pos.z=nz}else{w.speed*=.5;w.stuck+=dt*4}
  return false}
 const stop=(w,dt)=>{w.speed=damp(w.speed,0,7,dt)};
 const face=(w,p,dt,l=5)=>{w.yaw+=angDiff(w.yaw,Math.atan2(p.x-w.pos.x,p.z-w.pos.z))*(1-Math.exp(-l*dt))};
 const anim=(w,name,every)=>{if(w.animT>0)return;const s=w.model.play(name);w.animT=Math.max(every||0,s||1)};
 function pickGoal(w,r){for(let i=0;i<5;i++){const a=R()*6.28,d=2+R()*r,x=w.home.x+Math.sin(a)*d,z=w.home.z+Math.cos(a)*d;if(!blocked(w,x,z)){w.goal.set(x,0,z);return true}}return false}
 function findWater(w){for(let i=0;i<14;i++){const a=R()*6.28,sx=Math.sin(a),sz=Math.cos(a);for(let d=4;d<30;d+=4)if(G.world.waterAt(w.pos.x+sx*d,w.pos.z+sz*d)!==null){for(let e=d;e>d-4;e-=.7)if(G.world.waterAt(w.pos.x+sx*e,w.pos.z+sz*e)===null){w.goal.set(w.pos.x+sx*e,0,w.pos.z+sz*e);return true}break}}return false}
 function doze(w){w.state='sleep';w.sign='sleep';w.awareness=Math.min(w.awareness,.2);w.act='sleep';w.animT=0;w.nap=0}
 const mate=w=>{for(const o of w.kept?friends:list)if(o!==w&&!o.big&&o.state==='roam'&&(w.kept||o.sp===w.sp)&&o.act!=='play'&&o.act!=='wonder'&&dist2(o.pos,w.pos)<9)return o;return null};
 /* what next? */
 function think(w){w.act='look';w.t=1.5+R()*2.5;w.turn=0;w.stuck=0;w.yawTo=undefined;const l=w.leader;if(w.gather){w.act='ring';w.t=9;return}if(!w.kept&&sleepy(w)&&R()<.55&&(!l||l.state==='sleep'||R()<.3))return doze(w);
  /* a guest of one of the places (places-kit.js, K.guest): it goes to its post and stands there, being itself */
  if(w.post){const q=w.post;if(Math.hypot(q.x-w.pos.x,q.z-w.pos.z)>(q.y===undefined?.9:2.6)){w.goal.set(q.x,0,q.z);w.act='walk';w.t=12;return}if(q.act==='habit'&&R()<.75&&Q.habit(w))return;w.act='post';w.t=2+R()*2;w.yawTo=q.yaw;w.home.set(q.x,0,q.z);if(typeof q.act==='string'&&q.act!=='habit')anim(w,q.act);return}
  if(w.staged){if(R()<.6)return Q.habit(w);w.act=R()<.6?'graze':'look';w.t=2+R()*2;w.animT=0;return}
  if(l&&dist2(l.pos,w.pos)>6){w.act='follow';w.t=6;return}
  if(!w.kept&&Q.has(w.sp)&&R()<Q.likes(w)&&Q.habit(w))return;
  const r=R();if(r<.36){if(pickGoal(w,w.kept?26:13)){w.act='walk';w.t=12}}else if(r<.68){w.act='graze';w.t=3+R()*4;w.animT=0}else if(r<.76&&!w.kept){if(findWater(w)){w.act='toDrink';w.t=16}}
  else if(r<.9){const m=mate(w);if(m){w.act='play';w.pal=m;w.t=4+R()*3;m.act='play';m.pal=w;m.t=w.t}else if(R()<.4)anim(w,'happy')}}
 function roam(w,dt){w.t-=dt;const spd=1.05+w.stats.spd*.015;if(w===kinLead)return trot(w,dt);if(w.t<=0||w.stuck>9){if(w.stuck>9&&!w.leader&&!w.kept)w.home.copy(w.pos);return think(w)}
  switch(w.act){case'walk':if(go(w,w.goal.x,w.goal.z,spd,dt))w.t=0;break;
   case'follow':{const l=w.leader;if(!l||l.gone||dist2(l.pos,w.pos)<2.6){w.t=0;break}go(w,l.pos.x,l.pos.z,spd*1.5,dt);break}
   case'quirk':Q.run(w,dt);break;/* an OOMPAPAW is playing. It would rather not */case'dance':stop(w,dt);if(w.dance&&!w.dance.gone)face(w,w.dance.pos,dt,3);w.hopTo=.3*Math.abs(Math.sin(G.time*3.25+w.id*.2));break;case'ring':if(w.gather)ring(w,dt);else w.t=0;break;
   case'graze':stop(w,dt);anim(w,'eat',1.4+w.id%3*.3);break;
   case'toDrink':if(go(w,w.goal.x,w.goal.z,spd,dt)){w.act='drink';w.t=5;w.animT=0}break;case'drink':stop(w,dt);anim(w,'eat',1.5);break;
   case'play':{const m=w.pal;if(!m||m.gone||m.state!=='roam'){w.t=0;break}const c=(w.pos.x+m.pos.x)/2,e=(w.pos.z+m.pos.z)/2,a=Math.atan2(w.pos.x-c,w.pos.z-e)+1.1;go(w,c+Math.sin(a)*2.2,e+Math.cos(a)*2.2,3.4,dt);if(w.t<.6){anim(w,'happy');w.t=0}break}
   default:stop(w,dt);if(!w.staged&&R()<dt*.5)w.yawTo=w.yaw+(R()-.5)*2;if(w.yawTo!==undefined)w.yaw+=angDiff(w.yaw,w.yawTo)*(1-Math.exp(-2*dt))}}
 /* a gathering: round the ring together, and every few seconds all of them hop at once */
 function ring(w,dt){const g=w.gather;if(!g)return;const k=G.time%4.4;if(k<3){w.rung=0;const a=Math.atan2(w.pos.x-g.x,w.pos.z-g.z)+Math.max(.3,2/g.r);go(w,g.x+Math.sin(a)*g.r,g.z+Math.cos(a)*g.r,2.4,dt)}else{stop(w,dt);if(!w.rung){w.rung=1;w.model.play('happy');w.animT=1.35;if(w.d<30)fx('burst','petal',w.pos,{n:3})}}}
 /* while you are one of them, the nearest of your kind trots after you */
 function trot(w,dt){const p=G.player.pos,d=dist2(p,w.pos);w.sign=null;w.act='look';w.t=2;if(d>3.1)go(w,p.x,p.z,clamp(1.2+(d-3)*1.9,1.2,8.5),dt);else{stop(w,dt);face(w,p,dt);if(R()<dt*.5)anim(w,'happy')}w.kinT=(w.kinT||0)+dt;if(w.kinT>3&&!w.kinNote){w.kinNote=1;note(w.sp,'kin')}}

 /* ---- noticing you ---- */
 const unseen=w=>!w.guardian&&(w.state==='sleep'||w.state==='eat'||w.state==='roam'&&w.awareness<1&&!w.familiar);
 function look(w,dt,d){const p=G.player;if(G.battle.guardian||p.hp<=0)return;
  if(isKin(w)){w.awareness=Math.max(0,w.awareness-dt*2);if(w.state==='alert'||w.state==='flee'||w.state==='fight'){w.fought=0;settle(w,1)}else if(w.sign==='notice')w.sign=null;return}
  if(w.hold>0)return;sense.noise=p.noise||0;sense.sneaking=p.sneaking;sense.hidden=p.hidden;sense.cloak=G.save.d.items.cloak;ws.sleep=w.state==='sleep'||!!w.bg&&w.bg.lie>0;ws.eat=w.state==='eat';
  let k=d<20?senseRate(d,offNose(w,p.pos),sense,ws,G.sky.isNight):0;if(k>0&&d>7&&landBetween(G,w.pos,w.height*.8,p.pos,1.2))k=0;if(k>0&&(w.staged||knows(w)))k*=.67;
  if(k>0){w.awareness=Math.min(1,w.awareness+k*dt);w.lit=0}else{w.lit+=dt;if(w.lit>1.2)w.awareness=Math.max(0,w.awareness-dt*.16)}
  if(w.familiar>0)w.awareness=1;if((w.state==='eat'||w.q6&&w.act==='quirk'&&d>w.q6)&&d>2.6)w.awareness=Math.min(w.awareness,.95);
  if(w.big)return Big.felt(w);
  if(w.state==='sleep'){if(w.awareness<=.75)return;w.state='roam';w.act='wonder';w.t=2;w.sign='notice';w.nap=0;w.animT=0;w.model.play('notice')}
  if(w.awareness>=.4&&w.sign!=='notice'&&w.state==='roam'&&!w.familiar){w.sign='notice';if(!(w.q6&&w.act==='quirk')){w.act='wonder';w.t=2.5;w.animT=0;w.model.play('notice')}talk(w,'ask','notice');G.emit('notice',{wild:w})}
  else if(w.awareness<.25&&w.sign==='notice')w.sign=null;
  if(w.awareness>=1&&(w.state==='roam'||w.state==='eat')&&w.cool<=0&&!w.familiar)spotted(w)}
 /* while you are still learning to sneak and to BOND they only growl: nobody starts a fight in the first two lessons */
 const learning=()=>!!first||G.save.d.quest==='bond';
 const fighting=()=>{let n=0;for(const w of list)if(w.state==='fight')n++;return n};
 /* it sees you: first its own reaction, then its temper */
 function spotted(w){if(isKin(w))return;w.sign='spotted';w.bait=null;w.awareness=1;w.animT=0;w.caught=Q.reacts(w.sp)||w.temper!=='timid'?CAUGHT:0;
  if(w.temper!=='fierce'){talk(w,'ask','spotted');G.emit('spotted',{wild:w})}if(!Q.react(w))temper(w)}
 function temper(w){w.animT=0;w.hopTo=0;w.flying=false;if(w.big)return Big.wake(w);if(w.staged)return refuge(w);
  if(w.temper==='fierce'){w.state='alert';w.act='warn';w.sign='warn';w.t=w.base>0?2.4:1.4;w.model.play('roar');talk(w,'angry','growl');return}
  if(w.temper==='timid'){if(R()<.34&&knows(w)){w.state='alert';w.act='glance';w.t=2.4;w.model.play('happy');talk(w,'happy','heart');return}bolt(w,w.soft?1.6:0)}
  else if(w.temper==='curious'){w.state='alert';w.act='come';w.t=11;w.cameT=0;w.model.play('notice')}
  else{w.state='alert';w.act='glance';w.t=2.2}}
 /* run. In a lit Guardian's land the shy ones only go half as far */
 function bolt(w,t){const k=w.base>0?.5:1;if(w.state==='sleep'||w.state==='eat'||w.state==='roam'){w.bait=null;w.sign='spotted';w.awareness=1;G.emit('spotted',{wild:w})}w.state='flee';w.act='run';w.nap=0;w.caught=0;w.t=(t||3.2+R()*1.4)*k;w.far=15*k;w.animT=0;w.model.play('notice')}
 /* a growl fetches one friend from nearby */
 function aid(w){let o=null,m=24;for(const q of list){if(q===w||q.sp!==w.sp||q.guardian||q.big||q.staged||q.gather||isKin(q)||q.state!=='roam'&&q.state!=='sleep'&&q.state!=='eat')continue;const d=dist2(q.pos,w.pos);if(d<m){m=d;o=q}}if(!o)return;o.called=1;o.bait=null;o.nap=0;o.state='alert';o.act='aid';o.pal=w;o.t=5;o.sign='spotted';o.awareness=1;o.animT=0;o.turn=0;o.model.play('notice')}
 function fight(w){w.state='fight';w.sign='spotted';w.fightT=0;w.caught=0;w.hopTo=0;w.awareness=1;w.animT=0;G.emit('spotted',{wild:w})}
 const settle=(w,cool,familiar)=>{if(w.big)return Big.settle(w,cool);w.state='roam';w.act='look';w.t=1.5;w.sign=null;w.awareness=Math.min(w.awareness,.3);w.cool=cool;w.familiar=familiar||0;w.turn=0;w.caught=0;w.soft=0;w.hopTo=0;w.flying=false;if(!w.leader&&!w.gather&&!nearHome(w.pos.x,w.pos.z)&&!inArena(w.pos.x,w.pos.z))w.home.copy(w.pos)};
 function alert(w,dt,d){const p=G.player.pos;if(w.act==='react'){if(Q.step(w,dt)&&w.act==='react'&&w.state==='alert')temper(w);return}w.t-=dt;
  if(w.act==='aid'){const o=w.pal;if(!o||o.gone||o.state==='calm'||o.state==='roam')return settle(w,4);if(dist2(o.pos,w.pos)<3.4||w.t<=0||d<4)return temper(w);go(w,o.pos.x,o.pos.z,w.run*.85,dt);return}
  if(w.act==='warn'){/* the first group (bond.js) came for you: walking on does not make them lose interest, they run after you */if(w.gang){if(w.t>0){stop(w,dt);face(w,p,dt,7)}else if(d>34||nearHome(w.pos.x,w.pos.z)&&d>6||w.t<-14){w.gang=0;settle(w,6)}else if(d>13)go(w,p.x,p.z,w.run+1,dt);else if(fighting()<2)fight(w);return}stop(w,dt);face(w,p,dt,7);if(d>19||w.awareness<.5)return settle(w,3);if(w.t<=0){if(learning())settle(w,7);else if(fighting()<2)fight(w);else w.t=1.5}return}
  if(w.act==='come'){w.cameT+=dt;if(w.sp==='LANTERNWISP'){w.hopTo=.25;if(G.player.sneaking&&w.cameT<30)w.t=Math.max(w.t,3)}if(d>24||w.t<=0)return settle(w,4,16);if(G.player.noise>.85&&d<4.5){w.state='flee';w.t=1.6;return}if(d>3.4)go(w,p.x,p.z,d>8?2.4:1.3,dt);else{stop(w,dt);face(w,p,dt);if(w.animT<=0&&R()<dt*.6)anim(w,'happy')}return}
  stop(w,dt);if(!w.snub)face(w,p,dt,3);if(w.t<=0){w.snub=0;settle(w,3,14)}}
 function flee(w,dt,d){const p=G.player.pos;w.t-=dt;if(w.staged){if(go(w,w.goal.x,w.goal.z,w.run*.8,dt)||Math.hypot(w.goal.x-w.pos.x,w.goal.z-w.pos.z)<.9||w.t<0){settle(w,2.5);w.awareness=0;w.cameT=0;Q.habit(w);w.yaw0=w.yawTo=Math.atan2(w.pos.x-p.x,w.pos.z-p.z)}return}if(w.t<=0&&d>w.far||w.t<-5)return settle(w,2.5);const a=Math.atan2(w.pos.x-p.x,w.pos.z-p.z)+Math.sin(G.time*2.1+w.id)*.45;go(w,w.pos.x+Math.sin(a)*8,w.pos.z+Math.cos(a)*8,w.t>0?w.run:3.2,dt)}

 /* ---- your own kind: while you are bonded they take you for one of them ---- */
 const isKin=w=>kinFam!==null&&w.fam===kinFam&&!w.cross&&!w.guardian&&!w.minion&&!w.staged&&!G.battle.guardian;
 function kin(dt){const b=G.player.bonded;kinFam=b?family(b.sp):null;if(!b){kinLead=null;return}if((kinT-=dt)>0&&!(kinLead&&(kinLead.gone||kinLead.state!=='roam')))return;kinT=.5;let n=null,m=kinLead?16:14;for(const w of list){if(!isKin(w)||w.state!=='roam'||w.gather)continue;const d=dist2(w.pos,G.player.pos)-(w===kinLead?2:0)-(w.big?5:0);if(w.big&&w.bg.tired>0)continue;if(d<m){m=d;n=w}}kinLead=n}
 /* you step out right beside one: for a moment it still thinks nothing of it. Once each */
 G.on('unbond',({buddy})=>{const f=buddy&&family(buddy.sp);for(const w of list)if(w.fam===f&&!w.trust&&!w.cross&&!w.guardian&&!w.minion&&(w.state==='roam'||w.state==='eat')&&dist2(w.pos,G.player.pos)<6){w.trust=1;w.hold=2.5;w.awareness=0;w.familiar=0;w.cool=0;w.sign=null;if(w.state==='roam'){w.act='look';w.t=3.5;w.yawTo=undefined}}});

 /* ---- the first lesson: one small CINDERCAP by the tall grass, back to the road, and nobody else about ---- */
 const roadNear=(x,z)=>{let m=1e9,X=0,Z=0;for(const L of ROADS)for(let i=1;i<L.length;i++){const[ax,az]=L[i-1],[bx,bz]=L[i],dx=bx-ax,dz=bz-az,t=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz),0,1),px=ax+dx*t,pz=az+dz*t,d=Math.hypot(x-px,z-pz);if(d<m){m=d;X=px;Z=pz}}return[X,Z]};
 let lesson=null;function lessonSpot(){if(lesson)return lesson;const P=POSTS.find(p=>p.id==='MEADOW'),L=(G.flora.patches||[]).map(p=>({p,d:Math.hypot(p.x-P.x,p.z-P.z)+(p.z<P.z+4?45:0)})).filter(o=>o.d<80).sort((a,b)=>a.d-b.d);
  /* past the post, not on the way to it. The grass lies between the road and the buddy, so there is somewhere to creep */
  for(const{p}of L){const[rx,rz]=roadNear(p.x,p.z),l=Math.hypot(p.x-rx,p.z-rz)||1,dx=(p.x-rx)/l,dz=(p.z-rz)/l;for(const q of[p.r+1.2,p.r+2.2,p.r+3.4]){const x=p.x+dx*q,z=p.z+dz*q;const[qx,qz]=roadNear(x,z),m=Math.hypot(x-qx,z-qz)||1;if(((x-qx)*dx+(z-qz)*dz)/m>.94&&!badSpot(G,x,z,'CINDERCAP')&&(!G.world.free||G.world.free(x,z,.9)))return lesson={x,z,yaw:Math.atan2(dx,dz)}}}
  return lesson={x:0,z:104,yaw:0}}
 function stage(){if(first||G.save.d.shown>0||waiting().length)return;const s=lessonSpot();for(let i=list.length-1;i>=0;i--){const w=list[i];if(!w.guardian&&w.state!=='calm'&&Math.hypot(w.pos.x-s.x,w.pos.z-s.z)<ZONE)remove(w)}
  const w=spawn('CINDERCAP',1,s.x,s.z,{dark:1});w.staged=true;w.yaw=s.yaw;w.t=0;first=w;myZone={x:s.x,z:s.z,r:ZONE};quiet.push(myZone)}
 function unstage(){if(first)first.staged=false;first=null;if(myZone){const i=quiet.indexOf(myZone);if(i>=0)quiet.splice(i,1);myZone=null}}
 /* spooked, it only goes 15 m and starts again */
 function refuge(w){const p=G.player.pos,a0=Math.atan2(w.pos.x-p.x,w.pos.z-p.z);let ok=false;for(let q=0;q<2&&!ok;q++)for(let i=0;i<13&&!ok;i++){const a=a0+(i%2?1:-1)*Math.ceil(i/2)*.42,x=p.x+Math.sin(a)*(15.5+q*3),z=p.z+Math.cos(a)*(15.5+q*3);if(Math.hypot(x-lesson.x,z-lesson.z)<28&&!badSpot(G,x,z,w.sp)){w.goal.set(x,0,z);ok=true}}
  if(!ok)w.goal.set(lesson.x,0,lesson.z);w.state='flee';w.act='run';w.t=8;w.caught=0;w.turn=0;w.stuck=0;w.model.play('notice')}
 /* anyone who strays in leaves again: out of sight if nobody is looking, on foot if somebody is */
 function strays(dt){if(!myZone||(strayT-=dt)>0)return;strayT=.6;for(let i=list.length-1;i>=0;i--){const w=list[i];if(w===first||w.guardian||w.big||w.state==='fight'||w.state==='calm'||w.state==='flee')continue;const dx=w.pos.x-myZone.x,dz=w.pos.z-myZone.z,q=Math.hypot(dx,dz);if(q>=ZONE)continue;if(!inView(w.pos.x,w.pos.z)||w.d>45){remove(w);continue}const k=(ZONE+6)/(q||1);w.home.set(myZone.x+dx*k,0,myZone.z+dz*k);if(w.state==='roam'){w.act='walk';w.goal.copy(w.home);w.t=8}}}
 G.on('quest',({id})=>{if(id==='meadow'||id==='first')stage();else if(first)unstage()});
 G.on('guardianLit',()=>{for(const w of list)if(!w.guardian&&!w.minion&&!w.big&&w.state!=='calm'){const k=landLight(wildReg(w.pos.x,w.pos.z),G.save.d.sigils||[]);if(k>w.base){w.base=k;if(w.light<k)setLight(w,k)}}});

 /* ---- light and harm ---- */
 /* battle.js multiplies the amount before it gets here, so the factor is only used to foretell and to name what happened */
 const factor=w=>{const f=G.battle&&G.battle.lightFactor,q=w.big?Big.thick(w):1;if(f)try{const k=f(w);if(Number.isFinite(k))return k*q}catch(e){}return q};
 const stateOf=(w,un)=>!un?'plain':w.state==='sleep'?'asleep':w.state==='eat'&&w.act==='munch'?'eating':'unseen';
 /* nobody is caught from behind while running or fighting: a back is all you see of those */
 const behindIt=(w,from)=>!!from&&w.state!=='flee'&&w.state!=='fight'&&offNose(w,from)>SIDE;
 /* points of light one takes. The big ones take more */
 const needOf=w=>need(w.lv)*(w.needK||1);
 const baseOf=(w,type,stage)=>{const t=type??(G.sprouts&&G.sprouts.type);return(w.types.includes(t)?2:1)*(stage===2?1.5:1)};
 const soft=w=>w.hp<w.maxHp*.5,stirred=(w,aw,st,back)=>w.staged?Math.min(.9,aw+.15):stir(aw,st,back);
 function lightFor(w,{type,stage=0,from=G.player.pos}={}){if(!w||w.guardian||w.shutT>0)return 0;const st=stateOf(w,unseen(w));return points(baseOf(w,type,stage)*factor(w),st,behindIt(w,from),w.caught>0,soft(w))}
 /* one hit at a time, because each one wakes it a little more */
 function throwsLeft(w,{type,stage=0}={}){if(!w||w.guardian||w.gone||w.state==='calm')return 0;const f=factor(w);if(f<=SLIDES||w.shutT>0)return Infinity;
  const base=baseOf(w,type,stage)*f,nd=needOf(w),low=soft(w);let st=stateOf(w,unseen(w)),back=behindIt(w,G.player.pos),aw=w.awareness,c=w.caught,l=w.light,n=0;
  while(n<99){n++;l=clamp(l+points(base,st,back,c>0,low)/nd,0,1);if(l>=1)break;if(st==='plain'){if(c>0)c--;continue}aw=stirred(w,aw,st,back);if(aw>=1){st='plain';c=Q.reacts(w.sp)||w.temper!=='timid'?CAUGHT:0;if(!c)back=false}else if(st==='asleep')st='unseen'}return n}
 const WORD={asleep:'ASLEEP',eating:'EATING'};
 function shine(w,amount,o={}){if(!w||w.gone||w.state==='calm')return 0;amount=+amount||0;if(w.onShine&&w.onShine(amount,o))return amount;const un=o.unseen??unseen(w),st=stateOf(w,un),back=behindIt(w,o.from||o.sprout&&o.sprout.from);
  if(w.guardian)return amount;if(w.shutT>0&&amount<99){Q.knock(w);v.copy(w.pos);v.y+=w.height+.7;fx('number',v,'SHUT',w.sp==='LUCKNUT'?'#c8f08a':'#9fd0ff');fx('burst',w.sp==='LUCKNUT'?'leaf':'water',v,{n:6});snd('hit_soft',w.pos);G.emit('shone',{wild:w,pts:0,state:'shrug',behind:back,left:needOf(w)*(1-w.light)});return 0}
  if(w.big)amount*=Big.thick(w);const pts=points(amount,st,back,w.caught>0,soft(w)),slid=st==='plain'&&factor(w)<=SLIDES,was=w.darkShown;w.shineT=0;setLight(w,w.light+pts/needOf(w));const done=w.light>=1;if(done)w.model.setDark(was);
  v.copy(w.pos);v.y+=w.height*.6;fx('burst','light',v,{color:'#fff0a8',n:Math.round(6+Math.min(16,pts*3)),size:.8+w.light*.6});snd(un?'shineBig':'shine',w.pos);if(un)fx('ring',w.pos,{color:'#fff2b0',r:w.radius*3,t:.5});
  if(back){fx('ring',w.pos,{color:'#ffc62e',r:w.radius*4+1.1,t:.75});snd('behind',w.pos);if(!w.backNote){w.backNote=1;note(w.sp,'behind')}}if(st==='asleep'&&!w.napNote){w.napNote=1;note(w.sp,'asleep')}
  if(!done&&(back||WORD[st])){v.y=w.pos.y+w.height+1.3;fx('number',v,WORD[st]||'BEHIND','#ffe27a')}
  G.emit('shone',{wild:w,pts,state:slid?'shrug':st,behind:back,left:needOf(w)*(1-w.light)});
  if(un)w.kindly=true;if(done){calm(w,un,was);return pts}
  if(st==='plain'){if(w.caught>0)w.caught--;if(w.big)Big.plain(w);return pts}
  /* it felt that. One or two quiet hits only make it wonder */
  w.awareness=stirred(w,w.awareness,st,back);w.lit=0;if(w.awareness>=1){w.familiar=0;w.cool=0;w.nap=0;w.state='roam';spotted(w);return pts}
  if(w.big){if(w.state!=='eat')Big.peep(w,2.6);return pts}
  if(w.state!=='eat'){const slept=w.state==='sleep';w.state='roam';w.nap=0;if(!w.staged||slept){w.act='wonder';w.t=2.5}if(w.sign!=='notice'||slept){w.sign='notice';w.animT=0;w.model.play('notice');talk(w,'ask','notice')}}
  return pts}
 /* what you have won is yours at the last sprout. It waits in the save (d.joining) while the light has its moment, and joins when that is over;
    if the game is saved and left in between, it joins as soon as you are back */
 const waiting=()=>{const d=G.save.d;return Array.isArray(d.joining)?d.joining:d.joining=[]};
 function calm(w,un,was){if(w.big)Big.won(w);const b=G.party.make(w.sp,w.big?Big.joinLevel(w):w.lv);b.hp=Math.max(1,Math.ceil(b.hp*w.hp/w.maxHp));w.won={b,un:un?1:0,x:+w.pos.x.toFixed(1),z:+w.pos.z.toFixed(1),yaw:+w.yaw.toFixed(2),paid:w.xpDone?1:0,ring:w.gather?1:0};waiting().push(w.won);w.state='calm';w.act='calm';w.calmT=0;w.wasUnseen=!!un;w.sign='happy';w.bait=null;w.animT=0;w.hopTo=0;w.shutT=0;w.flying=false;if(w===first)unstage();if(w===kinLead)kinLead=null;
  const J=G.joins;if(J&&J.start&&J.step)try{J.start(w,{unseen:w.wasUnseen,first:!G.save.d.caught[w.sp]});w.joins=true;return}catch(e){console.error('joins',e)}
  w.calmDark=was;w.model.lookAt&&w.model.lookAt(head);v.copy(w.pos);v.y+=w.height*.6;fx('ring',w.pos,{color:'#fff4b8',r:4,t:1.1});fx('burst','star',v,{n:14,color:'#fff0a0'});snd('calm',w.pos)}
 function calmStep(w,dt){const t=w.calmT+=dt,p=G.player.pos;
  if(w.joins){let done=t>6;try{done=G.joins.step(w,dt)||done}catch(e){console.error('joins',e);done=true}if(done)join(w);return}
  w.speed=damp(w.speed,0,6,dt);face(w,p,dt,3);if(w.calmDark>0){w.calmDark=Math.max(0,w.calmDark-dt*.6);w.model.setDark(w.calmDark)}
  w.moteT=(w.moteT||0)-dt;if(w.moteT<=0){w.moteT=.16;const a=t*3.4,r=w.radius*1.5;v.set(w.pos.x+Math.sin(a)*r,w.pos.y+w.height*(.15+t*.38),w.pos.z+Math.cos(a)*r);fx('burst',Math.floor(t*6)%4===3?'heart':'light',v,{n:2,color:'#ffeaa0',size:.7})}
  if(t>.7&&!w.cheered){w.cheered=1;w.model.play('happy')}
  if(t>2.6){if(!w.beamed){w.beamed=1;v.copy(w.pos);v.y+=w.height*.5;fx('beam',v.clone(),new THREE.Vector3(p.x,p.y+1.1,p.z),{color:TYPES[w.types[0]].l,t:.6});snd('join',p)}w.model.root.scale.setScalar(Math.max(.02,1-(t-2.6)/.5))}
  if(t>3.1)join(w)}
 function join(w){const d=G.save.d,first=!d.caught[w.sp],b=w.won.b,L=waiting(),i=L.indexOf(w.won);if(i>=0)L.splice(i,1);remove(w);d.shown++;note(w.sp,'calmed');if(w.wasUnseen)note(w.sp,'unseen');fx('burst','heart',G.player.pos,{n:6});const to=G.party.add(b);G.emit('calmed',{wild:w,unseen:w.wasUnseen,buddy:b,first,to,pos:w.pos.clone(),yaw:w.yaw});
  /* a first of its kind gets its own moment: ui.js queues that on 'joined' */
  if(!first)G.ui.toast(to==='party'?w.sp+' walks with you now.':w.sp+' is on its way to Sunkeep.',{icon:'heart'})}
 function rejoin(){const L=G.save.d.joining;if(!L||!L.length)return;for(const e of L.slice()){if(list.some(w=>w.won===e))continue;if(!e||!e.b||!spOf(e.b.sp)){L.splice(L.indexOf(e),1);continue}const w=body(e.b.sp,e.b.lv,e.x,e.z,0);w.won=e;w.yaw=e.yaw;w.state='calm';w.wasUnseen=!!e.un;w.xpDone=!!e.paid;w.ringed=!!e.ring;join(w)}}
 function hit(w,o){if(!w||w.gone||w.state==='calm')return 0;if(w.onHit&&w.onHit(o))return o.dmg;const n=Math.max(0,o.dmg||0);w.hp=Math.max(w.staged||w.spare?Math.ceil(w.maxHp*.3):0,w.hp-n);if(o.by==='buddy'||o.by==='bond')w.cross=1;
  if(w.guardian)return n;if(o.by!=='buddy'){w.model.flash&&w.model.flash('#ffffff');w.model.play('hurt')}w.animT=.4;if(w.hp<=0){lose(w);return n}
  w.awareness=1;w.familiar=0;w.bait=null;w.nap=0;w.hopTo=0;w.flying=false;if(w.staged){w.cross=0;if(w.state!=='flee'){G.emit('spotted',{wild:w});refuge(w)}return n}if(w.state==='fight')return n;if(w.temper==='timid'){if(w.state!=='flee'){w.state='flee';w.act='run';w.sign='spotted';w.t=3;w.caught=0;G.emit('spotted',{wild:w})}}else fight(w);return n}
 function lose(w){const i=list.indexOf(w);if(i>=0)list.splice(i,1);for(const o of list)if(o.leader===w)o.leader=null;w.gone=true;w.state='lost';w.sign=null;Q.tidy(w);w.model.root.rotation.x=0;w.model.lookAt&&w.model.lookAt(null);w.model.play('faint');fading.push({w,t:0});G.save.d.lost++;snd('lost',w.pos);G.emit('lostBuddy',{wild:w})}
 /* it lies down, goes grey, and a few petals drift up where it was */
 function fade(dt){for(let i=fading.length-1;i>=0;i--){const f=fading[i],w=f.w;f.t+=dt;w.model.setMove(0,SW);w.model.update(dt);if(f.t>1.5){w.model.root.scale.setScalar(Math.max(.01,1-(f.t-1.5)/1.3));w.model.root.position.y-=dt*.12;if(R()<dt*7){v.copy(w.pos);v.y+=.3;fx('burst','petal',v,{n:1,color:'#c8c0d8'})}}if(f.t>2.8){w.model.dispose();fading.splice(i,1)}}}

 /* ---- buddies who simply live at Sunkeep ---- */
 function keepFriends(dt){friendT-=dt;if(friendT<=0){friendT=2;const p=G.player.pos,near=Math.hypot(p.x,p.z+40)<95,ids=G.save.d.shown>5&&near?Object.keys(G.save.d.caught).filter(k=>spOf(k)&&spOf(k).h<1.5):[],want=ids.length?Math.min(5,1+Math.floor(G.save.d.shown/4)):0;
   while(friends.length>want)drop(friends.pop());for(let n=0;friends.length<want&&n<8;n++){const a=R()*6.28,d=16+R()*20,x=Math.sin(a)*d,z=-40+Math.cos(a)*d,D=Math.hypot(x-p.x,z-p.z);if(D<8||inView(x,z)&&D<45)continue;const w=body(ids[friends.length%ids.length],5,x,z,0);w.kept=true;if(blocked(w,x,z)){drop(w);continue}w.home.set(x,0,z);friends.push(w)}}
  for(const w of friends){w.near=true;w.animT-=dt;if(w.act==='look'&&dist2(w.pos,G.player.pos)<5){face(w,G.player.pos,dt);if(R()<dt*.25)anim(w,'happy')}roam(w,dt);place(w,dt)}}

 /* ---- every frame ---- */
 function place(w,dt){w.tick++;if(w.near&&w.speed>.2&&w.state!=='fight')G.world.collide(w.pos,w.radius*.8);{const D=G.world.dome;if(D&&D.standing&&!w.kept&&!w.guardian)w.inn=D.hold(w.pos,w.radius*.8,w.height,w.inn)}if(w.tick%4===1){const L=G.world.waterAt(w.pos.x,w.pos.z);w.wl=L;w.wet=L!==null&&L-G.world.heightAt(w.pos.x,w.pos.z)>w.height*(WADES[w.sp]||.35)}
  let y=G.world.groundAt(w.pos.x,w.pos.z,w.pos.y+1);if(w.wet&&w.wl!==null)y=Math.max(y,w.wl-w.height*.3);
  if(!w.free){w.pos.y=damp(w.pos.y,y,w.near?16:30,dt);if(w.pos.y<y-1.5)w.pos.y=y}const r=w.model.root;r.position.copy(w.pos);r.rotation.y=w.yaw;if(w.hop>.004||w.hopTo){w.hop=damp(w.hop,w.hopTo,14,dt);r.position.y+=w.hop}
  /* rolled up and rolling: over its own middle, not over its feet */if(w.roll||r.rotation.x){const a=w.roll||0,q=w.height*.42;r.rotation.order='YXZ';r.rotation.x=a;if(a){const f=-q*Math.sin(a);r.position.y+=q-q*Math.cos(a);r.position.x+=Math.sin(w.yaw)*f;r.position.z+=Math.cos(w.yaw)*f}}SW.swim=w.wet&&!w.flying;SW.air=!!w.flying;w.model.setMove(w.speed,SW);SW.air=false;w.model.update(dt)}
 function one(w,dt,d){w.animT-=dt;w.cool=Math.max(0,w.cool-dt);if(w.familiar>0&&(w.familiar-=dt)<=0){w.familiar=0;w.awareness=.35}w.shineT+=dt;w.near=d<60;w.d=d;w.hopTo=0;if(w.shutT>0)w.shutT-=dt;if(w.hold>0)w.hold-=dt;w.q6=w.sp==='BOULDERHOUND'||w.sp==='TOADHOLE'?6:w.sp==='FLAMINGONE'?3:0;if((w.roll||w.model.stay||w.bit||w.keep||w.off||w.model.still||w.flying&&w.sp==='BLIMPLE')&&(w.state==='fight'||w.state==='calm'||w.act!=='quirk'&&w.act!=='react'))Q.tidy(w);
  if(w.guardian){place(w,dt);return}
  /* far off, a buddy's shadow is a speck that costs as much as the buddy */
  {const sh=d<(w.casts===false?30:33);if(sh!==w.casts){w.casts=sh;w.model.root.traverse(o=>{if(o.isMesh){if(o.sh0===undefined)o.sh0=o.castShadow;o.castShadow=sh&&o.sh0}})}}
  if(w.shineT>7&&w.light>w.base&&w.state!=='calm'&&!w.staged)setLight(w,Math.max(w.base,w.light-dt*(w.state==='fight'?.008:w.big?.011:.022)));
  if(w.state==='calm'){G.flora.bend&&G.flora.bend(w.pos,w.radius*2+1);calmStep(w,dt);if(!w.gone&&!w.joinHeld)place(w,dt);return}
  if(w.state!=='fight'){if(w.fought){w.fought=0;settle(w,5)}w.senseT-=dt;if(w.senseT<=0){const s=.1-w.senseT;w.senseT=.1;look(w,Math.min(s,.25),d)}}
  if(w.big&&(w.state==='roam'||w.state==='sleep'||w.state==='alert'||w.state==='flee'))Big.run(w,dt,d);else switch(w.state){case'roam':/* a lawn ornament does not walk while you look at it */if(w.sp==='FLAMINGONE'&&w.act!=='quirk'&&d<46&&inView(w.pos.x,w.pos.z)){w.speed=0;w.t-=dt;w.model.still=true;if(w.awareness<.3&&w.act!=='ring')w.act='look'}else if(w.act==='wonder'){w.t-=dt;stop(w,dt);if(w.awareness>.3)face(w,G.player.pos,dt,1.6);if(w.t<=0)think(w)}else roam(w,dt);break;
   case'sleep':stop(w,dt);anim(w,'sleep',2);if(w.nap>0?(w.nap-=dt)<=0:!sleepy(w)&&R()<dt*.2){w.state='roam';w.nap=0;w.sign=null;w.animT=0;think(w)}
    if(d<14&&!w.watched&&(w.watchT+=dt)>3){w.watched=1;note(w.sp,'watched');G.emit('watched',{wild:w})}break;
   case'eat':bait.eat(w,dt);break;case'alert':alert(w,dt,d);break;case'flee':flee(w,dt,d);break;
   case'fight':{w.fought=1;w.fightT+=dt;const f=G.battle.foes,mine=f&&f.includes(w);if(!mine){stop(w,dt);if(w.fightT>1)face(w,G.player.pos,dt);if(d>30||w.fightT>(f?14:25)){w.fought=0;settle(w,6)}}else{w.fightT=0;w.speed=damp(w.speed,w.fightSpeed||0,8,dt)}break}}
  /* eyes on you when you are interesting */
  const eyes=w.state!=='sleep'&&!(w.bg&&w.bg.k>.3)&&(w.sign==='notice'||w.state==='alert');if(eyes!==w.eyes){w.eyes=eyes;w.model.lookAt&&w.model.lookAt(eyes?head:null)}
  if(!w.seenBy&&d<26&&inView(w.pos.x,w.pos.z)){w.seenBy=1;G.save.d.seen[w.sp]=1;note(w.sp,'seen')}
  if(!w.nightBy&&d<26&&G.sky.isNight&&inView(w.pos.x,w.pos.z)){w.nightBy=1;note(w.sp,'night')}
  /* you have watched it be itself for 3 s, from close enough to see, and it has no idea */
  if(!w.quirkNote&&!w.big&&(w.sp!=='FLAMINGONE'||w.turned)&&d<Q.SEE&&(w.state==='roam'&&w.act==='quirk'||w.nap>0&&w.state==='sleep')&&w.awareness<.4&&!isKin(w)&&inView(w.pos.x,w.pos.z)&&(w.seenW+=dt)>3){w.quirkNote=1;note(w.sp,'quirk');v.copy(w.pos);v.y+=w.height+.35;fx('burst','star',v,{n:4,size:.6});snd('twinkle',w.pos,.5)}
  if(d<36&&G.flora.bend)G.flora.bend(w.pos,w.radius*1.5+.5);
  place(w,dt)}
 function update(dt){if(G.mode==='title'||G.mode==='menu')return;frame++;const p=G.player.pos;head.set(p.x,p.y+1.35,p.z);
  if(!G.playing){for(const w of list)if(dist2(w.pos,p)<60&&!w.guardian){w.model.setMove(0,SW);w.model.update(dt)}for(const w of friends){w.model.setMove(0,SW);w.model.update(dt)}return}
  rejoin();kin(dt);strays(dt);
  const jumped=Math.hypot(p.x-lastX,p.z-lastZ)>40;lastX=p.x;lastZ=p.z;
  /* which way you have been travelling over the last second or so */
  {const k=Math.min(1,dt/1.2);trX+=(p.x-trX)*k;trZ+=(p.z-trZ)*k}const hl=Math.hypot(p.x-trX,p.z-trZ),moving=hl>1.2&&hl<60,hx=(p.x-trX)/(hl||1),hz=(p.z-trZ)/(hl||1);
  for(let i=list.length-1;i>=0;i--){const w=list[i];if(!w)continue;const d=dist2(w.pos,p);if(!w.guardian&&!w.staged&&!w.big&&w.state!=='fight'&&w.state!=='calm'&&(d>GONE||!w.gather&&(d>PASSED&&moving&&(w.pos.x-p.x)*hx+(w.pos.z-p.z)*hz<-.5*d&&!inView(w.pos.x,w.pos.z)||d>70&&!isOut(w.sp,G.sky.hour)))){remove(w);continue}
   if(d>70&&w.state!=='fight'&&!w.guardian){/* far ones take turns, but never fewer than 12 times a second */w.acc+=dt;if(w.acc+dt<1/12)continue;const t=Math.min(.2,w.acc);w.acc=0;one(w,t,d)}else{w.acc=0;one(w,dt,d)}}
  /* keep a little room between them */
  for(let i=0;i<list.length;i++){const a=list[i];if(!a.near||a.guardian||a.state==='fight')continue;for(let j=i+1;j<list.length;j++){const b=list[j];if(!b.near||b.guardian||b.state==='fight')continue;const dx=b.pos.x-a.pos.x,dz=b.pos.z-a.pos.z,m=a.radius+b.radius,q=dx*dx+dz*dz;if(q<m*m&&q>1e-6){const l=Math.sqrt(q),k=(m-l)/l*.5*Math.min(1,dt*8),ka=a.big?0:b.big?2:1,kb=b.big?0:a.big?2:1;/* the big one stays where it is */a.pos.x-=dx*k*ka;a.pos.z-=dz*k*ka;b.pos.x+=dx*k*kb;b.pos.z+=dz*k*kb}}}
  if(!W.off){if(jumped){rush=30;Big.jumped()}if(rush>0){rush--;trySpawn(true)||trySpawn(true)}else if((spawnT-=dt)<=0){spawnT=.35;trySpawn(false)}}
  if(!W.off||Big.now)Big.update(dt);bait.update(dt);Q.update(dt);fade(dt);keepFriends(dt)}
 const bait=createBait(G,{list,go,stop,face,anim,settle,note,unseen,blocked,fx,snd}),Q=createQuirks(G,{list,go,stop,face,anim,bolt,aid,doze,blocked,inView,talk,fx,snd}),
  Big=createBig(G,{list,spawn,remove,bolt,go,stop,face,anim,fight,spotted,talk,fx,snd,blocked,isKin,trot,kinLead:()=>kinLead,inView,setLight,note,quiet,lesson:lessonSpot});
 const W={list,friends,big:Big,baits:bait.baits,quiet,quirks:Q,get first(){return first},lightFor,throwsLeft,habit:(w,t)=>Q.habit(w,t),spot:spotted,off:false,spawn,remove,clear(){const L=waiting();for(const w of list){const i=L.indexOf(w.won);if(i>=0)L.splice(i,1)}clear()},hit,shine,calm:w=>shine(w,999,{unseen:false}),unseen,note,need:x=>typeof x==='object'&&x?needOf(x):need(x),placeBait:bait.place,update,
  nearest(pos,r,filter){let b=null,m=r;for(const w of list){if(w.state==='calm'||filter&&!filter(w))continue;const d=dist2(w.pos,pos);if(d<m){m=d;b=w}}return b}};
 const fresh=()=>{clear();lastX=1e6};G.on('newgame',fresh);G.on('loaded',fresh);return W}
