/* EXPEDITIONS, from Will's 2D game. Three of a kind leave by the south gate carrying the light, are gone for three minutes of play, and come home muddy with
   what their kind finds and a gratitude heart. If the squad has no room for them all, one stays out there for good, and the game says so in its own 2D sentence.
   save.d.exp = [{i,n,t,s:[how grown each is],home,stay}]   i kind, n how many are still to come, t seconds of play left, home 1: they are back at the gate, stay 1: that sentence is owed.
   A sprout is at every moment either in the squad, in the soil, or in here. Who you see walking is only a picture of an entry. */
import {THREE,dist2} from '../core/kit.js';import {TYPES} from '../core/data.js';import {RING} from '../home/home-models.js';
import {walker,go,stand,face,show,load,drop} from './sprouts-walk.js';
export const AWAY=180,PARTY=3,KEEP=2;
export const FAR=[['the Ember Wastes','ore',2],['the Far Quarry','stone',3],['the Long Lake','berry',4],['the Spark Hills','fiber',3],['the Deep Woods','wood',3],['the Old Road','petal',15]];
const ROAD=[[1.1,1.4],[.4,7],[0,30],[-8,70],[4,120]],SIGN=[4.4,1.2],HOME=[0,-40],STAYED='One stayed out there to carry the light on.';
export function createOut(G,S,T){const live=new Map(),v=new THREE.Vector3(),D=()=>G.save.d,fx=(n,...a)=>G.fx[n]&&G.fx[n](...a),snd=(n,p)=>G.audio.play&&G.audio.play(n,{pos:p});
 const H=(x,z,y=99)=>G.world.groundAt?G.world.groundAt(x,z,y):G.world.heightAt(x,z),fromHome=()=>Math.hypot(G.player.pos.x-HOME[0],G.player.pos.z-HOME[1]);
 const out=()=>D().exp||[],open=()=>{const L=G.story&&G.story.STEPS;if(!L)return false;const q=L.findIndex(s=>s.id===D().quest);return q>L.findIndex(s=>s.id==='home')};
 const max=()=>!(G.home&&G.home.has&&G.home.has('barn'))?1:G.home.level>=5?3:2,parties=()=>out().filter(e=>e.n>0).length;
 /* the game's own voice: the caption if there is one, else a small message. Answers whether it was really read */
 async function tell(text){const V=G.voice;if(V&&V.play){const r=await Promise.race([V.play([['',text]]),new Promise(ok=>setTimeout(()=>ok('cut'),15000))]);return r==='done'}G.ui.toast(text,{icon:'sprout'});return true}
 function why(i){if(!open())return'Get a roof on Sunkeep first. Then the Lantern can send them.';if(parties()>=max())return max()>2?'Three parties are out already.':max()>1?'Two parties are out already.':'A party is out already. A BUDDY BARN lets you send two.';
  const n=S.counts()[i]||0;if(!FAR[i]||n<PARTY)return'It takes '+PARTY+' '+(TYPES[i]||TYPES[0]).n+' sprouts to make a party.';if(S.count()-PARTY<KEEP)return'Keep a couple of sprouts with you.';return''}
 function send(i){const no=why(i);if(no)return no;const got=S.pull(i,PARTY),e={i,n:got.length,t:AWAY,s:got.map(s=>s.stage)},big=G.home&&G.home.dash?G.home.dash():0;/* a fast one from home runs ahead of them: back sooner, and more in the bag */if(big>0){e.t=AWAY*(1-.1*big);e.d=Math.max(1,Math.floor(big))}(D().exp=out()).push(e);
  const L=got.map((s,k)=>{const w=walker(s.model,s.pos.x,s.pos.y,s.pos.z,s.yaw);w.stage=s.stage;w.wait=k*.42;w.i=0;load(w,k?'bundle':null);w.m.play('carry');w.hop=.001;return w});live.set(e,{e,L,st:'line',t:0,k:0});snd('sprout_throw',got[0]&&got[0].pos);G.emit('out',{i,back:false});G.save.write();return''}
 function forget(P){for(const w of P.L)drop(w);live.delete(P.e)}
 const seen=(x,z,y)=>{const p=G.player.pos;return Math.hypot(x-p.x,z-p.z)<70&&(!G.life||!G.life.seen||G.life.seen(x,z,.6))};
 /* ---- off they go. First they line up where he is looking, clear of him, the sign and the thumb buttons, and the light goes up. Then in single file
    through the gate and down the south road, till the road takes them ---- */
 const LINE=.62,q3=new THREE.Vector3();
 function lineUp(P){const p=G.player.pos,c=G.camera;c.updateMatrixWorld();const fx0=p.x-c.position.x,fz0=p.z-c.position.z,l=Math.hypot(fx0,fz0)||1,fx=fx0/l,fz=fz0/l,rx=-fz,rz=fx;let best=null,bs=1e9;
  /* f metres beyond him, the middle one s metres to the right of him in the picture; the first in line is the one nearer the gate */
  for(const f of[1.6,2.4,3.2,4.2,.8])for(const s of[-1.7,-2.4,1.5,2.2,-3.1,0]){const mx=p.x+fx*f+rx*s,mz=p.z+fz*f+rz*s,e=Math.hypot(mx+rx-ROAD[0][0],mz+rz-ROAD[0][1])<Math.hypot(mx-rx-ROAD[0][0],mz-rz-ROAD[0][1])?1:-1;let ok=true;const L=[];
   for(let k=0;k<P.L.length&&ok;k++){const o=(1-k)*LINE*e,x=mx+rx*o,z=mz+rz*o,y=H(x,z,p.y+1.2);if(Math.hypot(x-HOME[0],z-HOME[1])>RING-1.1||Math.abs(y-p.y)>.7||G.world.free&&!G.world.free(x,z,.2)||Math.hypot(x-SIGN[0],z-SIGN[1])<.7){ok=false;break}
    q3.set(x,y+.3,z).project(c);if(q3.z>1||Math.abs(q3.x)>.8||q3.y>.55||q3.y<-.42||q3.x>.42&&q3.y<.12)ok=false;L.push([x,z])}
   if(!ok)continue;const w=Math.abs(Math.abs(s)-1.7)+Math.abs(f-1.6)*.6;if(w<bs){bs=w;best=L}}
  P.at=best||P.L.map((w,k)=>[ROAD[0][0]+k*.2,ROAD[0][1]-k*LINE])}
 function muster(P,dt){if(!P.at){if(!G.playing)return true;lineUp(P)}P.t+=dt;let there=0;P.L.forEach((w,k)=>{const[x,z]=P.at[k];if(dist2(w.pos,w.to||(w.to=new THREE.Vector3(x,0,z)))>.3)go(G,w,x,z,5.2,dt);else{there++;stand(w,dt);face(w,G.camera.position.x,G.camera.position.z,dt)}show(G,w,dt)});
  if(!P.up&&(there===P.L.length||P.t>2.6)){P.up=P.t;const w=P.L[0];load(w,'light');w.m.play('cheer');w.hop=.001;v.copy(w.pos).y+=.95;fx('burst','light',v,{n:14,size:.9});fx('ring',w.pos,{color:'#ffe28a',r:1.3,t:.6});snd('heart',w.pos)}
  if(P.up){const u=P.t-P.up;for(let k=1;k<P.L.length;k++)if(u>.22*k&&P.hops!==k&&(P.hops||0)<k){P.hops=k;P.L[k].hop=.001;P.L[k].m.play('cheer')}if(u>1.25){P.st='go';P.t=0;for(const w of P.L)w.m.play('carry')}}return true}
 function leave(P,dt){P.t+=dt;let any=false;for(const w of P.L){if(w.gone)continue;if(w.wait>0){w.wait-=dt;stand(w,dt);face(w,ROAD[0][0],ROAD[0][1],dt)}else{const r=ROAD[w.i],d=go(G,w,r[0],r[1],w.i?3.3:2.6,dt);if(d<(w.i?1.6:.5)&&w.i<ROAD.length-1)w.i++}
   show(G,w,dt);const c=G.camera.position.distanceTo(w.pos);if(c>74||w.pos.z>8&&c>16&&!seen(w.pos.x,w.pos.z)){w.gone=true;w.m.root.visible=false}else any=true}
  if(P.L[0]&&!P.L[0].gone&&G.creatures.motes&&(P.k-=dt)<0){P.k=.09;const w=P.L[0].pos;G.creatures.motes.emit(w.x+(Math.random()-.5)*.2,w.y+.85,w.z+(Math.random()-.5)*.2,0,.25,0,.9,.05,.012,.03,2,'#ffe28a',1)}
  if(!any||P.e.t<=0)forget(P)}
 /* ---- home again ---- */
 /* the wall beside the gate, on the town side, where the road comes in: sitting on it with their legs over the edge */
 const seat=(k,o)=>{const a=(5.0+k*.62)/RING;o.x=HOME[0]-Math.sin(a)*(RING+.33);o.z=HOME[1]+Math.cos(a)*(RING+.33);o.y=G.world.heightAt(HOME[0]-Math.sin(a)*RING,HOME[1]+Math.cos(a)*RING)+.95;return o};
 function bodies(e,st){const P={e,L:[],st,t:0,k:0,gave:0};for(let k=0;k<e.n;k++){const m=G.creatures.makeSprout(e.i);m.setStage((e.s||[])[k]??1);const w=walker(m,0,0,0);w.stage=(e.s||[])[k]??1;load(w,'back'+e.i+' '+FAR[e.i][1],T.geo);m.play('carry');
   if(st==='wall'){seat(k,v);w.pos.copy(v);w.yaw=-.12}else{/* the nearest bend of the road you cannot see */let z=62;for(const q of[16,24,34,46])if(!seen(-Math.max(0,q-30)*.2,q)){z=q;break}z+=k*.8;w.pos.set(-Math.max(0,z-30)*.2,0,z);w.pos.y=H(w.pos.x,z);w.yaw=Math.PI;w.wait=k*.3}w.i=st==='road'?2:0;P.L.push(w)}live.set(e,P);return P}
 function ready(){return G.playing&&!G.battle.active&&!G.battle.guardian&&!(G.story&&G.story.busy)&&!G.player.dead}
 function home(P,dt){const p=G.player.pos,hd=fromHome();P.t+=dt;
  if(P.st==='wall'){for(let k=0;k<P.L.length;k++){const w=P.L[k];seat(k,v);w.pos.x=v.x;w.pos.z=v.z;w.v=.34+.12*Math.sin(P.t*.7+k*2);w.yaw=-.12+Math.sin(P.t*.5+k)*.25;w.hop=0;show(G,w,dt,v.y-.03);if(P.t>P.k&&k===0){P.k=P.t+3+Math.random()*3;P.L[(Math.random()*P.L.length)|0].m.play('cheer')}}
   let d=1e9;for(const w of P.L)d=Math.min(d,dist2(w.pos,p));if(d<13||hd<RING-1){P.st='run';P.t=0;P.L.forEach((w,k)=>{w.wait=k*.22;w.hop=.001;w.m.play('carry')})}return}
  if(hd>RING+34){/* he went away again: up on the wall with them, once nobody looks */if(P.L.every(w=>!seen(w.pos.x,w.pos.z)))forget(P);return}
  /* to him, by the gate if the wall is between them */
  let near=0;P.L.forEach((w,k)=>{if(w.wait>0){w.wait-=dt;show(G,w,dt);return}const out=Math.hypot(w.pos.x-HOME[0],w.pos.z-HOME[1])>RING-.6,wall=out!==(hd>RING-.6);let x=p.x,z=p.z;
   if(P.st==='road'&&out&&w.pos.z>9){x=-Math.max(0,w.pos.z-34)*.2;z=w.pos.z-3}else if(wall||P.st==='road'&&out){const dg=Math.hypot(w.pos.x,w.pos.z-3.5);x=0;z=dg>2.2&&Math.abs(w.pos.x)>1.4?(out?6.4:.4):(out?.2:6.6)}
   const d=dist2(w.pos,p);if(d>2+k*.35)go(G,w,x,z,P.st==='road'?4.2:5.6,dt);else{stand(w,dt);face(w,p.x,p.z,dt)}show(G,w,dt);if(d<5)near++});
  if(near===P.L.length&&ready()&&!P.gave){P.gave=.001;pay(P)}
  if(P.gave){P.gave+=dt;if(P.gave>.75)hand(P)}}
 /* first the find and the heart, a hop each; then they are the squad's own again */
 function pay(P){const e=P.e,[,k,q]=FAR[e.i];P.L.forEach((w,j)=>{load(w,null);w.m.play('cheer');w.hop=.001;v.copy(w.pos).y+=.75;fx('projectile',{from:v.clone(),target:G.player,speed:7,kind:'light',color:TYPES[e.i].l,size:.7,arc:.7+j*.15,quiet:true})});
  if(!e.paid){e.paid=1;G.save.give(k,q+(e.d||0));G.save.give('heart',1)}v.copy(G.player.pos).y+=1.5;fx('burst','heart',v,{n:4});snd('pick',P.L[0]?P.L[0].pos:G.player.pos);snd('heart',G.player.pos);G.save.write()}
 function hand(P){const e=P.e;P.L.forEach((w,k)=>{take(e.i,w.stage,w.pos,w.yaw)});e.n=0;e.s=[];const Q=D().home;if(Q)Q.trips=(Q.trips||0)+1;/* parties home, for Sunkeep's next levels */forget(P);if(!e.stay)strike(e);G.emit('out',{i:e.i,back:true});G.save.write()}
 const strike=e=>{const L=out(),i=L.indexOf(e);if(i>=0)L.splice(i,1)};
 /* into the squad; no room: into the Lantern's soil; no room there either: the squad bulges a little. Never nowhere */
 function take(type,stage,pos,yaw){if(S.count()<S.cap()||!S.garden.plant(type,S.GROW[stage],pos.clone())){const s=S.add(type,pos,stage);if(yaw!==undefined)s.yaw=yaw}}
 let owed=false,oweT=0;
 async function owe(e){owed=true;let ok=false;try{ok=await tell(STAYED)}catch(x){}owed=false;oweT=G.time+8;if(ok){e.stay=0;if(!e.n)strike(e);G.save.write()}}
 function update(dt){const L=out();if(!L.length&&!live.size)return;for(const P of live.values())if(!L.includes(P.e))forget(P);const near=G.camera.position.distanceTo(v.set(0,14,3))<105||fromHome()<80;
  for(let k=L.length-1;k>=0;k--){const e=L[k];if(e.t>0&&G.playing)e.t=Math.max(0,e.t-dt);
   if(e.t<=0&&!e.home){/* back at last. Is there room for all of them? */if(live.has(e))forget(live.get(e));e.home=1;const more=L.reduce((a,q)=>a+(q!==e&&q.home?q.n:0),0);if(S.count()+more+e.n>S.cap()&&e.n>1){e.n--;e.s=(e.s||[]).slice(0,e.n);e.stay=1}if(near)bodies(e,fromHome()<RING+2?'road':'wall');G.save.write()}
   let P=live.get(e);if(e.home&&e.n>0&&!P&&near)P=bodies(e,'wall');if(!P){if(e.home&&!e.n&&e.stay&&!owed&&G.time>oweT&&ready()&&!(G.voice&&G.voice.busy))owe(e);else if(e.home&&!e.n&&!e.stay)strike(e);continue}
   if(P.st==='line')muster(P,dt);else if(P.st==='go')leave(P,dt);else if(!near)forget(P);else home(P,dt)}}
 /* ---- the signpost inside the south gate ---- */
 async function ask(){const c=S.counts(),rows=[];if(parties()<max()&&S.count()-PARTY>=KEEP)for(let i=0;i<6;i++)if(c[i]>=PARTY)rows.push(i);
  if(!rows.length){let b=0;for(let i=1;i<6;i++)if(c[i]>c[b])b=i;return void tell(parties()<max()&&S.count()-PARTY<KEEP?'Keep a couple of sprouts with you.':why(b))}
  const k=await G.ui.choice('Spare sprouts carry the light to far places.',rows.map(i=>PARTY+' '+TYPES[i].n+' to '+FAR[i][0]).concat('Not now'));if(k>=0&&k<rows.length){const no=send(rows[k]);if(no)tell(no)}}
 G.interact.add({pos:new THREE.Vector3(SIGN[0],G.world.heightAt(...SIGN)+1,SIGN[1]),r:2.5,long:1,label:'Send sprouts',when:()=>open()&&!G.battle.active&&S.count()>0,fn:ask});
 const clear=()=>{for(const P of[...live.values()])forget(P);owed=false;oweT=0};G.on('newgame',clear);
 G.on('loaded',()=>{clear();const d=D();if(!Array.isArray(d.exp))return;d.exp=d.exp.filter(e=>e&&FAR[e.i]&&(e.n>0||e.stay));for(const e of d.exp){e.n=Math.max(0,Math.min(PARTY,e.n|0));e.t=Math.max(0,+e.t||0);if(e.home)e.t=0}});
 return{update,send,why,ask,take,open,clear,get out(){return out()},get live(){return[...live.values()]}}}
