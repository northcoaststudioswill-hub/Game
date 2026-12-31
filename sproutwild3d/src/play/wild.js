/* The wild buddies: who is out, what they do all day, how they notice you, and how light brings them home.
   While w.state==='fight' the battle system moves them (w.pos, w.yaw, w.speed); this file always places and animates the model.
   w.onShine(points,opts) / w.onHit(o): a guardian's owner may set these; return true to say "handled".
   w.sign is what the UI may draw over it: null, notice, spotted, warn, sleep, eat, happy. */
import {THREE,part,mesh,merge,ball,cyl,damp,clamp,angDiff,dist2} from '../core/kit.js';import {sp as spOf,statsOf,WILDS,TYPES,SPOTS} from '../core/data.js';import {REGIONS,regionAt} from '../core/height.js';
import {senseRate,offNose,landBetween,badSpot,pickSpecies,isOut,NOCTURNAL,SWIMMERS,inArena,nearHome} from './wild-sense.js';
const CAP=16,NEAR=45,FAR=110,GONE=140,AHEAD=84,PASSED=62;
/* open country round Sunkeep belongs to the nearest wild place, so no road is empty */
const wildReg=(x,z)=>{const r=regionAt(x,z).id;if(WILDS[r])return r;let b='MEADOW',bd=1e9;for(const q of REGIONS)if(WILDS[q.id]){const d=Math.hypot(x-q.x,z-q.z)/q.r;if(d<bd){bd=d;b=q.id}}return b};
export function createWild(G){
 const R=Math.random,list=[],friends=[],fading=[],baits=[];let uid=1,frame=0,spawnT=0,lastX=0,lastZ=0,friendT=0,rush=0;
 const v=new THREE.Vector3(),head=new THREE.Vector3(),fwd=new THREE.Vector3(),SW={swim:false,air:false},sense={noise:0,sneaking:false,hidden:false,cloak:0},ws={sleep:false,eat:false};
 const fx=(n,a,b,c)=>G.fx[n]&&G.fx[n](a,b,c),snd=(n,pos)=>G.audio.play&&G.audio.play(n,{pos});
 const note=(id,k,n=1)=>{const N=G.save.d.notes,o=N[id]=N[id]||{seen:0,calmed:0,unseen:0,fed:0,watched:0,moves:0};o[k]=(o[k]||0)+n};
 const need=lv=>6+lv*.9;
 const setLight=(w,l)=>{w.light=clamp(l,0,1);const d=1-w.light;if(Math.abs(d-w.darkShown)>.004){w.darkShown=d;w.model.setDark(d)}};
 function body(id,lv,x,z,dark){const s=spOf(id),st=statsOf(s,lv),model=G.creatures.make(id,{dark}),y=G.world.heightAt(x,z);
  const w={id:uid++,sp:id,lv,pos:new THREE.Vector3(x,y,z),yaw:R()*6.28,hp:st.hp,maxHp:st.hp,stats:st,light:1-dark,darkShown:dark,state:'roam',act:'look',model,guardian:false,awareness:0,sign:null,temper:s.temper,types:s.t,height:model.height||s.h,radius:model.radius||s.h*.45,swims:!!SWIMMERS[id],
   speed:0,run:4.9+s.spd*.17,t:R()*3,goal:new THREE.Vector3(x,y,z),home:new THREE.Vector3(x,y,z),leader:null,cool:0,shineT:99,animT:0,acc:0,senseT:R()*.1,tick:0,stuck:0,gone:false,lit:0,familiar:0,seenBy:0,watchT:0,bait:null,calmT:0,wet:false,fightT:0,turn:0,near:false,eyes:false};
  model.root.position.copy(w.pos);model.root.rotation.y=w.yaw;return w}
 function spawn(id,lv,x,z,o={}){const w=body(id,lv,x,z,o.dark??1);w.guardian=!!o.guardian;if(o.leader){w.leader=o.leader;w.home=o.leader.home}list.push(w);return w}
 const drop=w=>{w.gone=true;w.model.dispose&&w.model.dispose()};
 function remove(w){const i=list.indexOf(w);if(i>=0)list.splice(i,1);if(!w.gone)drop(w);for(const o of list)if(o.leader===w)o.leader=null}
 function clear(){for(const w of list)if(!w.guardian)drop(w);for(const w of friends)drop(w);for(const f of fading)drop(f.w);list.length=friends.length=fading.length=0;for(const b of baits)G.scene.remove(b.mesh);baits.length=0;spawnT=0}

 /* ---- who is out ---- */
 const inView=(x,z)=>{G.camera.getWorldDirection(fwd);const dx=x-G.camera.position.x,dz=z-G.camera.position.z,d=Math.hypot(dx,dz)||1,f=Math.hypot(fwd.x,fwd.z)||1;return(dx*fwd.x+dz*fwd.z)/(d*f)>.55};
 let trX=0,trZ=0; /* where you were about a second ago */
 function trySpawn(fresh){if(list.length>=CAP)return false;const p=G.player.pos,near=fresh?32:NEAR,mv=Math.hypot(p.x-trX,p.z-trZ),ahead=!fresh&&mv>1.2&&R()<.7,a=ahead?Math.atan2(p.x-trX,p.z-trZ)+(R()-.5)*1.5:R()*6.283,d=ahead?AHEAD+R()*30:near+R()*(FAR-near),x=p.x+Math.sin(a)*d,z=p.z+Math.cos(a)*d;
  if(!fresh&&d<AHEAD&&inView(x,z))return false;const reg=wildReg(x,z),W=WILDS[reg];if(!W)return false;let here=0;for(const w of list)if(!w.guardian&&wildReg(w.pos.x,w.pos.z)===reg)here++;if(here>=W.n)return false;
  const id=pickSpecies(reg,G.sky.hour,R);if(!id||badSpot(G,x,z,id))return false;for(const w of list)if(Math.hypot(w.pos.x-x,w.pos.z-z)<16)return false;
  const s=spOf(id),n=Math.min(CAP-list.length,W.n-here,s.h>1.4||s.temper==='fierce'?1+(R()<.3?1:0):1+Math.floor(R()*2.7));let lead=null;
  for(let i=0;i<n;i++){let X=x,Z=z;if(i){const b=R()*6.28,q=2.2+R()*2.5;X+=Math.sin(b)*q;Z+=Math.cos(b)*q;if(badSpot(G,X,Z,id))continue;const D=Math.hypot(X-p.x,Z-p.z);if(D<near||D>AHEAD+34||!fresh&&D<AHEAD-3&&inView(X,Z))continue}
   const lv=W.lv[0]+Math.floor(R()*(W.lv[1]-W.lv[0]+1)),w=spawn(id,lv,X,Z,{leader:lead});if(!lead)lead=w;if(sleepy(w)&&R()<.75)doze(w)}
  return true}
 const sleepy=w=>G.sky.isNight&&!NOCTURNAL[w.sp];

 /* ---- moving about ---- */
 const blocked=(w,x,z)=>{if(w.kept)return Math.hypot(x,z+40)>40||Math.abs(x-SPOTS.soil[0])<8.2&&Math.abs(z-SPOTS.soil[1])<5.4;if(inArena(x,z,1)||nearHome(x,z)||Math.abs(x)>470||Math.abs(z)>470)return true;const L=G.world.waterAt(x,z);return L!==null&&!w.swims&&L-G.world.heightAt(x,z)>.35};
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
 function doze(w){w.state='sleep';w.sign='sleep';w.awareness=Math.min(w.awareness,.2);w.act='sleep';w.animT=0}
 const mate=w=>{for(const o of w.kept?friends:list)if(o!==w&&o.state==='roam'&&(w.kept||o.sp===w.sp)&&o.act!=='play'&&o.act!=='wonder'&&dist2(o.pos,w.pos)<9)return o;return null};
 /* what next? */
 function think(w){w.act='look';w.t=1.5+R()*2.5;w.turn=0;w.stuck=0;w.yawTo=undefined;const l=w.leader;if(!w.kept&&sleepy(w)&&R()<.55&&(!l||l.state==='sleep'||R()<.3))return doze(w);
  if(l&&dist2(l.pos,w.pos)>6){w.act='follow';w.t=6;return}
  const r=R();if(r<.36){if(pickGoal(w,w.kept?26:13)){w.act='walk';w.t=12}}else if(r<.68){w.act='graze';w.t=3+R()*4;w.animT=0}else if(r<.76&&!w.kept){if(findWater(w)){w.act='toDrink';w.t=16}}
  else if(r<.9){const m=mate(w);if(m){w.act='play';w.pal=m;w.t=4+R()*3;m.act='play';m.pal=w;m.t=w.t}else if(R()<.4)anim(w,'happy')}}
 function roam(w,dt){w.t-=dt;const spd=1.05+w.stats.spd*.015;if(w.t<=0||w.stuck>9){if(w.stuck>9&&!w.leader&&!w.kept)w.home.copy(w.pos);return think(w)}
  switch(w.act){case'walk':if(go(w,w.goal.x,w.goal.z,spd,dt))w.t=0;break;
   case'follow':{const l=w.leader;if(!l||l.gone||dist2(l.pos,w.pos)<2.6){w.t=0;break}go(w,l.pos.x,l.pos.z,spd*1.5,dt);break}
   case'graze':stop(w,dt);anim(w,'eat',1.4+w.id%3*.3);break;
   case'toDrink':if(go(w,w.goal.x,w.goal.z,spd,dt)){w.act='drink';w.t=5;w.animT=0}break;case'drink':stop(w,dt);anim(w,'eat',1.5);break;
   case'play':{const m=w.pal;if(!m||m.gone||m.state!=='roam'){w.t=0;break}const c=(w.pos.x+m.pos.x)/2,e=(w.pos.z+m.pos.z)/2,a=Math.atan2(w.pos.x-c,w.pos.z-e)+1.1;go(w,c+Math.sin(a)*2.2,e+Math.cos(a)*2.2,3.4,dt);if(w.t<.6){anim(w,'happy');w.t=0}break}
   default:stop(w,dt);if(R()<dt*.5)w.yawTo=w.yaw+(R()-.5)*2;if(w.yawTo!==undefined)w.yaw+=angDiff(w.yaw,w.yawTo)*(1-Math.exp(-2*dt))}}

 /* ---- noticing you ---- */
 const unseen=w=>!w.guardian&&(w.state==='sleep'||w.state==='eat'||w.state==='roam'&&w.awareness<1&&!w.familiar);
 function look(w,dt,d){const p=G.player;if(G.battle.guardian||p.hp<=0)return;sense.noise=p.noise||0;sense.sneaking=p.sneaking;sense.hidden=p.hidden;sense.cloak=G.save.d.items.cloak;ws.sleep=w.state==='sleep';ws.eat=w.state==='eat';
  let k=d<20?senseRate(d,offNose(w,p.pos),sense,ws,G.sky.isNight):0;if(k>0&&d>7&&landBetween(G,w.pos,w.height*.8,p.pos,1.2))k=0;
  if(k>0){w.awareness=Math.min(1,w.awareness+k*dt);w.lit=0}else{w.lit+=dt;if(w.lit>1.2)w.awareness=Math.max(0,w.awareness-dt*.16)}
  if(w.familiar>0)w.awareness=1;if(w.state==='eat'&&d>2.6)w.awareness=Math.min(w.awareness,.95);
  if(w.state==='sleep'){if(w.awareness<=.75)return;w.state='roam';w.act='wonder';w.t=2;w.sign='notice';w.animT=0;w.model.play('notice')}
  if(w.awareness>=.4&&w.sign!=='notice'&&w.state==='roam'&&!w.familiar){w.sign='notice';w.act='wonder';w.t=2.5;w.model.play('notice');snd('notice',w.pos);G.emit('notice',{wild:w})}
  else if(w.awareness<.25&&w.sign==='notice')w.sign=null;
  if(w.awareness>=1&&(w.state==='roam'||w.state==='eat')&&w.cool<=0&&!w.familiar)spotted(w)}
 const fighting=()=>{let n=0;for(const w of list)if(w.state==='fight')n++;return n};
 function spotted(w){w.sign='spotted';w.bait=null;w.awareness=1;w.animT=0;
  if(w.temper==='fierce'){w.state='alert';w.act='warn';w.sign='warn';w.t=1.4;w.model.play('roar');snd('roar',w.pos);return}
  if(w.temper==='timid'){w.state='flee';w.t=3.2+R()*1.4;w.model.play('notice')}
  else if(w.temper==='curious'){w.state='alert';w.act='come';w.t=11;w.model.play('notice')}
  else{w.state='alert';w.act='glance';w.t=2.2}
  snd('spotted',w.pos);G.emit('spotted',{wild:w})}
 function fight(w){w.state='fight';w.sign='spotted';w.fightT=0;w.awareness=1;w.animT=0;G.emit('spotted',{wild:w})}
 const settle=(w,cool,familiar)=>{w.state='roam';w.act='look';w.t=1.5;w.sign=null;w.awareness=Math.min(w.awareness,.3);w.cool=cool;w.familiar=familiar||0;w.turn=0;if(!w.leader&&!nearHome(w.pos.x,w.pos.z)&&!inArena(w.pos.x,w.pos.z))w.home.copy(w.pos)};
 function alert(w,dt,d){const p=G.player.pos;w.t-=dt;
  if(w.act==='warn'){stop(w,dt);face(w,p,dt,7);if(d>19||w.awareness<.5)return settle(w,3);if(w.t<=0){if(fighting()<2)fight(w);else w.t=1.5}return}
  if(w.act==='come'){if(d>24||w.t<=0)return settle(w,4,16);if(G.player.noise>.85&&d<4.5){w.state='flee';w.t=1.6;return}if(d>3.4)go(w,p.x,p.z,d>8?2.4:1.3,dt);else{stop(w,dt);face(w,p,dt);if(w.animT<=0&&R()<dt*.6)anim(w,'happy')}return}
  stop(w,dt);face(w,p,dt,3);if(w.t<=0)settle(w,3,14)}
 function flee(w,dt,d){const p=G.player.pos;w.t-=dt;if(w.t<=0&&d>15||w.t<-5)return settle(w,2.5);const a=Math.atan2(w.pos.x-p.x,w.pos.z-p.z)+Math.sin(G.time*2.1+w.id)*.45;go(w,w.pos.x+Math.sin(a)*8,w.pos.z+Math.cos(a)*8,w.t>0?w.run:3.2,dt)}

 /* ---- bait ---- */
 let baitGeo=null;
 /* placeBait() uses one of yours; placeBait(pos) means the caller has already paid */
 function placeBait(pos){const d=G.save.d;const p=G.player;if(!pos){if(!(d.items.bait>0))return false;d.items.bait--;pos=v.set(p.pos.x+Math.sin(p.yaw)*2.2,0,p.pos.z+Math.cos(p.yaw)*2.2)}
  if(!baitGeo)baitGeo=merge([part(cyl(.42,.34,.09,9),'#6fae3e',{p:[0,.05,0]}),...[[0,.2,0,.17],[.19,.15,.05,.13],[-.17,.15,.1,.14],[.02,.15,-.2,.13],[-.08,.15,.22,.11]].map(([x,y,z,r],i)=>part(ball(r,1),i%2?'#d83a6a':'#f05a78',{p:[x,y,z]})),part(ball(.05,1),'#b8f078',{p:[0,.38,0]})]);
  const m=mesh(baitGeo),b={pos:new THREE.Vector3(pos.x,G.world.heightAt(pos.x,pos.z),pos.z),t:60,left:3,mesh:m};m.position.copy(b.pos);G.scene.add(m);baits.push(b);fx('burst','leaf',b.pos,{n:8});snd('drop',b.pos);G.emit('bait',{pos:b.pos});return true}
 function baitUpdate(dt){for(let i=baits.length-1;i>=0;i--){const b=baits[i];b.t-=dt;if(b.t<=0||b.left<=0){for(const w of list)if(w.bait===b){w.bait=null;if(w.state==='eat')settle(w,3)}G.scene.remove(b.mesh);baits.splice(i,1);continue}
   b.mesh.scale.setScalar(.55+b.left*.15);if((frame+i)%20===0)for(const w of list)if(!w.bait&&!w.guardian&&w.state==='roam'&&dist2(w.pos,b.pos)<28&&w.fedAt!==b){w.bait=b;w.state='eat';w.act='toBait';w.t=20;w.sign='eat';break}}}
 function eat(w,dt){const b=w.bait;w.t-=dt;if(!b||w.t<=0)return settle(w,2);if(w.act==='toBait'){if(dist2(w.pos,b.pos)<w.radius+.9){w.act='munch';w.t=9;w.animT=0}else go(w,b.pos.x,b.pos.z,1.9,dt);return}
  stop(w,dt);face(w,b.pos,dt);anim(w,'eat',1.2);if(w.t<1){b.left--;w.fedAt=b;w.bait=null;note(w.sp,'fed');fx('burst','heart',w.pos,{n:4});settle(w,4,6);G.emit('fed',{wild:w})}}

 /* ---- light and harm ---- */
 function shine(w,amount,o={}){if(!w||w.gone||w.state==='calm')return 0;amount=+amount||0;if(w.onShine&&w.onShine(amount,o))return amount;const un=o.unseen??unseen(w),pts=amount*(un?2.5:1)*(w.hp<w.maxHp*.5?1.6:1);
  if(w.guardian)return pts;w.shineT=0;setLight(w,w.light+pts/need(w.lv));v.copy(w.pos);v.y+=w.height*.6;fx('burst','light',v,{color:'#fff0a8',n:Math.round(6+Math.min(16,pts*3)),size:.8+w.light*.6});snd(un?'shineBig':'shine',w.pos);if(un)fx('ring',w.pos,{color:'#fff2b0',r:w.radius*3,t:.5});
  if(un)w.kindly=true;if(w.light>=1){calm(w,un);return pts}
  /* it felt that. One or two quiet hits only make it wonder */
  if(w.state==='sleep'){w.awareness=Math.max(w.awareness,.55);w.state='roam';w.act='wonder';w.t=2.5;w.sign='notice';w.animT=0;w.model.play('notice')}else if(w.state==='eat')w.awareness=Math.min(.95,w.awareness+.12);
  else if(w.state==='roam'){w.awareness=Math.min(1,w.awareness+.36);w.act='wonder';w.t=2.5;w.lit=0;if(w.sign!=='notice'){w.sign='notice';w.model.play('notice')}if(w.awareness>=1){w.familiar=0;w.cool=0;spotted(w)}}
  return pts}
 function calm(w,un){w.state='calm';w.act='calm';w.calmT=0;w.wasUnseen=!!un;w.sign='happy';w.bait=null;w.animT=0;w.calmDark=.5;w.model.lookAt&&w.model.lookAt(head);fx('ring',w.pos,{color:'#fff4b8',r:4,t:1.1});fx('burst','star',v,{n:14,color:'#fff0a0'});snd('calm',w.pos)}
 function calmStep(w,dt){const t=w.calmT+=dt,p=G.player.pos;w.speed=damp(w.speed,0,6,dt);face(w,p,dt,3);if(w.calmDark>0){w.calmDark=Math.max(0,w.calmDark-dt*.5);w.model.setDark(w.calmDark)}
  w.moteT=(w.moteT||0)-dt;if(w.moteT<=0){w.moteT=.16;const a=t*3.4,r=w.radius*1.5;v.set(w.pos.x+Math.sin(a)*r,w.pos.y+w.height*(.15+t*.38),w.pos.z+Math.cos(a)*r);fx('burst',Math.floor(t*6)%4===3?'heart':'light',v,{n:2,color:'#ffeaa0',size:.7})}
  if(t>.7&&!w.cheered){w.cheered=1;w.model.play('happy')}
  if(t>2.6){if(!w.beamed){w.beamed=1;v.copy(w.pos);v.y+=w.height*.5;fx('beam',v.clone(),new THREE.Vector3(p.x,p.y+1.1,p.z),{color:TYPES[w.types[0]].l,t:.6});snd('join',p)}w.model.root.scale.setScalar(Math.max(.02,1-(t-2.6)/.5))}
  if(t>3.1)join(w)}
 function join(w){const d=G.save.d,first=!d.caught[w.sp],b=G.party.make(w.sp,w.lv);b.hp=Math.max(1,Math.ceil(b.hp*w.hp/w.maxHp));remove(w);d.shown++;note(w.sp,'calmed');if(w.wasUnseen)note(w.sp,'unseen');fx('burst','heart',G.player.pos,{n:6});const to=G.party.add(b);G.emit('calmed',{wild:w,unseen:w.wasUnseen,buddy:b,first,to});
  if(first&&G.ui.reveal)G.ui.reveal(b);else G.ui.toast(to==='party'?w.sp+' walks with you now.':w.sp+' is on its way to Sunkeep.',{icon:'heart'})}
 function hit(w,o){if(!w||w.gone||w.state==='calm')return 0;if(w.onHit&&w.onHit(o))return o.dmg;const n=Math.max(0,o.dmg||0);w.hp=Math.max(0,w.hp-n);
  if(w.guardian)return n;if(o.by!=='buddy'){w.model.flash&&w.model.flash('#ffffff');w.model.play('hurt')}w.animT=.4;if(w.hp<=0){lose(w);return n}
  w.awareness=1;w.familiar=0;w.bait=null;if(w.state==='fight')return n;if(w.temper==='timid'){if(w.state!=='flee'){w.state='flee';w.sign='spotted';w.t=3;G.emit('spotted',{wild:w})}}else fight(w);return n}
 function lose(w){const i=list.indexOf(w);if(i>=0)list.splice(i,1);for(const o of list)if(o.leader===w)o.leader=null;w.gone=true;w.state='lost';w.sign=null;w.model.lookAt&&w.model.lookAt(null);w.model.play('faint');fading.push({w,t:0});G.save.d.lost++;snd('lost',w.pos);G.emit('lostBuddy',{wild:w})}
 /* it lies down, goes grey, and a few petals drift up where it was */
 function fade(dt){for(let i=fading.length-1;i>=0;i--){const f=fading[i],w=f.w;f.t+=dt;w.model.setMove(0,SW);w.model.update(dt);if(f.t>1.5){w.model.root.scale.setScalar(Math.max(.01,1-(f.t-1.5)/1.3));w.model.root.position.y-=dt*.12;if(R()<dt*7){v.copy(w.pos);v.y+=.3;fx('burst','petal',v,{n:1,color:'#c8c0d8'})}}if(f.t>2.8){w.model.dispose();fading.splice(i,1)}}}

 /* ---- buddies who simply live at Sunkeep ---- */
 function keepFriends(dt){friendT-=dt;if(friendT<=0){friendT=2;const p=G.player.pos,near=Math.hypot(p.x,p.z+40)<95,ids=G.save.d.shown>5&&near?Object.keys(G.save.d.caught).filter(k=>spOf(k)&&spOf(k).h<1.5):[],want=ids.length?Math.min(5,1+Math.floor(G.save.d.shown/4)):0;
   while(friends.length>want)drop(friends.pop());for(let n=0;friends.length<want&&n<8;n++){const a=R()*6.28,d=16+R()*20,x=Math.sin(a)*d,z=-40+Math.cos(a)*d,D=Math.hypot(x-p.x,z-p.z);if(D<8||inView(x,z)&&D<45)continue;const w=body(ids[friends.length%ids.length],5,x,z,0);w.kept=true;if(blocked(w,x,z)){drop(w);continue}w.home.set(x,0,z);friends.push(w)}}
  for(const w of friends){w.near=true;w.animT-=dt;if(w.act==='look'&&dist2(w.pos,G.player.pos)<5){face(w,G.player.pos,dt);if(R()<dt*.25)anim(w,'happy')}roam(w,dt);place(w,dt)}}

 /* ---- every frame ---- */
 function place(w,dt){w.tick++;if(w.near&&w.speed>.2&&w.state!=='fight')G.world.collide(w.pos,w.radius*.8);if(w.tick%4===1){const L=G.world.waterAt(w.pos.x,w.pos.z);w.wl=L;w.wet=L!==null&&L-G.world.heightAt(w.pos.x,w.pos.z)>w.height*.35}
  let y=G.world.groundAt(w.pos.x,w.pos.z,w.pos.y+1);if(w.wet&&w.wl!==null)y=Math.max(y,w.wl-w.height*.3);
  if(!w.free){w.pos.y=damp(w.pos.y,y,w.near?16:30,dt);if(w.pos.y<y-1.5)w.pos.y=y}const r=w.model.root;r.position.copy(w.pos);r.rotation.y=w.yaw;SW.swim=w.wet;w.model.setMove(w.speed,SW);w.model.update(dt)}
 function one(w,dt,d){w.animT-=dt;w.cool=Math.max(0,w.cool-dt);if(w.familiar>0&&(w.familiar-=dt)<=0){w.familiar=0;w.awareness=.35}w.shineT+=dt;w.near=d<60;
  if(w.guardian){place(w,dt);return}
  if(w.shineT>7&&w.light>0&&w.state!=='calm')setLight(w,w.light-dt*(w.state==='fight'?.008:.022));
  if(w.state==='calm'){G.flora.bend&&G.flora.bend(w.pos,w.radius*2+1);calmStep(w,dt);if(!w.gone)place(w,dt);return}
  if(w.state!=='fight'){if(w.fought){w.fought=0;settle(w,5)}w.senseT-=dt;if(w.senseT<=0){const s=.1-w.senseT;w.senseT=.1;look(w,Math.min(s,.25),d)}}
  switch(w.state){case'roam':if(w.act==='wonder'){w.t-=dt;stop(w,dt);if(w.awareness>.3)face(w,G.player.pos,dt,1.6);if(w.t<=0)think(w)}else roam(w,dt);break;
   case'sleep':stop(w,dt);anim(w,'sleep',2);if(!sleepy(w)&&R()<dt*.2){w.state='roam';w.sign=null;w.animT=0;think(w)}
    if(d<14&&!w.watched&&(w.watchT+=dt)>3){w.watched=1;note(w.sp,'watched');G.emit('watched',{wild:w})}break;
   case'eat':eat(w,dt);break;case'alert':alert(w,dt,d);break;case'flee':flee(w,dt,d);break;
   case'fight':{w.fought=1;w.fightT+=dt;const f=G.battle.foes,mine=f&&f.includes(w);if(!mine){stop(w,dt);if(w.fightT>1)face(w,G.player.pos,dt);if(d>30||w.fightT>(f?14:25)){w.fought=0;settle(w,6)}}else{w.fightT=0;w.speed=damp(w.speed,w.fightSpeed||0,8,dt)}break}}
  /* eyes on you when you are interesting */
  const eyes=w.state!=='sleep'&&(w.sign==='notice'||w.state==='alert');if(eyes!==w.eyes){w.eyes=eyes;w.model.lookAt&&w.model.lookAt(eyes?head:null)}
  if(!w.seenBy&&d<26&&inView(w.pos.x,w.pos.z)){w.seenBy=1;G.save.d.seen[w.sp]=1;note(w.sp,'seen')}
  if(d<36&&G.flora.bend)G.flora.bend(w.pos,w.radius*1.5+.5);
  place(w,dt)}
 function update(dt){if(G.mode==='title'||G.mode==='menu')return;frame++;const p=G.player.pos;head.set(p.x,p.y+1.35,p.z);
  if(!G.playing){for(const w of list)if(dist2(w.pos,p)<60&&!w.guardian){w.model.setMove(0,SW);w.model.update(dt)}for(const w of friends){w.model.setMove(0,SW);w.model.update(dt)}return}
  const jumped=Math.hypot(p.x-lastX,p.z-lastZ)>40;lastX=p.x;lastZ=p.z;
  /* which way you have been travelling over the last second or so */
  {const k=Math.min(1,dt/1.2);trX+=(p.x-trX)*k;trZ+=(p.z-trZ)*k}const hl=Math.hypot(p.x-trX,p.z-trZ),moving=hl>1.2&&hl<60,hx=(p.x-trX)/(hl||1),hz=(p.z-trZ)/(hl||1);
  for(let i=list.length-1;i>=0;i--){const w=list[i];if(!w)continue;const d=dist2(w.pos,p);if(!w.guardian&&w.state!=='fight'&&w.state!=='calm'&&(d>GONE||d>PASSED&&moving&&(w.pos.x-p.x)*hx+(w.pos.z-p.z)*hz<-.5*d&&!inView(w.pos.x,w.pos.z)||d>70&&!isOut(w.sp,G.sky.hour))){remove(w);continue}
   if(d>70&&w.state!=='fight'&&!w.guardian){w.acc+=dt;if((frame+w.id)%4)continue;const t=Math.min(.2,w.acc);w.acc=0;one(w,t,d)}else{w.acc=0;one(w,dt,d)}}
  /* keep a little room between them */
  for(let i=0;i<list.length;i++){const a=list[i];if(!a.near||a.guardian||a.state==='fight')continue;for(let j=i+1;j<list.length;j++){const b=list[j];if(!b.near||b.guardian||b.state==='fight')continue;const dx=b.pos.x-a.pos.x,dz=b.pos.z-a.pos.z,m=a.radius+b.radius,q=dx*dx+dz*dz;if(q<m*m&&q>1e-6){const l=Math.sqrt(q),k=(m-l)/l*.5*Math.min(1,dt*8);a.pos.x-=dx*k;a.pos.z-=dz*k;b.pos.x+=dx*k;b.pos.z+=dz*k}}}
  if(!W.off){if(jumped)rush=30;if(rush>0){rush--;trySpawn(true)||trySpawn(true)}else if((spawnT-=dt)<=0){spawnT=.35;trySpawn(false)}}
  baitUpdate(dt);fade(dt);keepFriends(dt)}
 const W={list,friends,baits,off:false,spawn,remove,clear,hit,shine,calm:w=>shine(w,999,{unseen:false}),unseen,note,need,placeBait,update,
  nearest(pos,r,filter){let b=null,m=r;for(const w of list){if(w.state==='calm'||filter&&!filter(w))continue;const d=dist2(w.pos,pos);if(d<m){m=d;b=w}}return b}};
 const fresh=()=>{clear();lastX=1e6};G.on('newgame',fresh);G.on('loaded',fresh);return W}
