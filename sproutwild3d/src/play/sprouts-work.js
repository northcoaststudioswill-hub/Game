/* THE TEAMS: sprouts that stay at a building of Sunkeep, and the ones on loan at a scaffold. A buddy makes (home-crew.js), they carry. With no buddy there they make things as well, slowly.
   The truth is b.team=[[kind,stage],...] on the building (at most 3), and G.home alone writes it: join(i,kind,stage), leave(i,n). Here is the throw, the way back, and everything you see.
   A team sprout is not in the squad and not in the count. A sprout at a scaffold still is: s.state 'work', s.target the site (G.home.sites), on loan until it stands.
     team(i) -> the list    call(i,n) -> how many came back    send(i,kind) -> '' or why not    help(site): one of the squad walks over by itself
     real() -> how many work here in all     bodies: the pictures, at most MAX, only near home     called(): CALL was pressed and everybody was with him already
     strike(r,pos,n): a buddy has hit something at building r. They duck, and n bits fly off and lie there
   WHAT YOU SEE: bits lie beside the building. The team waits until the buddy looks the other way, runs in, gets under one of them and staggers to the pile in a line. Then back at a run.
   How a thing is carried, by how many, and the way: sprouts-carry.js. None of it counts anything: the sums are in home/home-jobs.js. */
import {THREE,part,merge,box,ball,cyl,cone,tor,damp,clamp,dist2} from '../core/kit.js';import {TYPES,BUILDS} from '../core/data.js';
import {walker,go,stand,face,show,onHead} from './sprouts-walk.js';import {KEEP} from './sprouts-out.js';import {createCarry,WEIGHT,BIG} from './sprouts-carry.js';
/* BIGGER: a sprout at work puffs itself up a little, so that you can see from the path who is at it */
export const TEAM=3,NEAR=92,BIGGER=BIG;const R=Math.random,HOME=[0,-40],YIELD={};for(const b of BUILDS)if(b.yields)YIELD[b.k]=b.yields;
const TALL={plot:.9,kiln:3,quarry:2.2,sawmill:3.4,cottage:4,barn:4.4,bench:2,pen:1.4,statue:3};
export function createWork(G,S,T){const MAX=G.phone?10:12,bodies=[],marks=new Map(),v=new THREE.Vector3(),c2=new THREE.Vector3();let tick=0,near=false,fresh=true;
 const L=()=>G.home&&G.home.list||[],fx=(k,...a)=>G.fx[k]&&G.fx[k](...a),snd=(n,p,vol=.5)=>G.audio.play&&G.audio.play(n,{pos:p,vol}),teamOf=r=>r&&r.b.team||[],team=i=>teamOf(L()[i]);
 const say=(r,t,c='#fff6c8')=>{v.set(r.b.x,r.y+(TALL[r.b.k]||2)*.6+1.1,r.b.z);const p=G.player.pos,d=dist2(v,p)||1;v.x+=(p.x-v.x)/d*Math.min(d,1.6);v.z+=(p.z-v.z)/d*Math.min(d,1.6);fx('number',v,t,c)};
 /* who else may be asked to carry: one of a team who only stands about */
 const idleB=b=>b.st==='swing'||b.st==='wait'||b.st==='look'||b.st==='laze',mine=b=>({w:b.w,type:b.type,b,free(){if(!bodies.includes(b))return;b.st='back';b.path=null;b.t=0}});
 const C=createCarry(G,S,{nap:()=>T.home.nap(),near:()=>near,others:()=>bodies.length+T.home.list().length,lend(x,z,max){if(T.home.nap())return null;let k=null,bd=max;for(const b of bodies)if(idleB(b)){const d=Math.hypot(b.w.pos.x-x,b.w.pos.z-z);if(d<bd){bd=d;k=b}}if(!k)return null;k.st='haul';k.w.m.play(null);return mine(k)},
  tired(L){const b=L.hands[0]&&L.hands[0].b;if(!b||Math.hypot(L.x-G.home.pile.spot[0],L.z-G.home.pile.spot[1])<7)return false;const y=Y(L.x,L.z);of(b.r).bits.push({i:-1,k:L.k,x:L.x,z:L.z,yaw:L.yaw,y,on:true});C.fly(L.k,{x:L.x,y:y+.7,z:L.z},{x:L.x,y:y+.15,z:L.z},{h:0,T:.2});return true}});S.carry=C.carry;S.loads=C;
 const Y=(x,z)=>G.world.groundAt(x,z,G.world.heightAt(x,z)+.6),real=()=>{let n=0;for(const r of L())n+=teamOf(r).length;return n};
 /* round the edge of its ground, a says where */
 const edge=(r,a,o,out=.3)=>{const x=Math.sin(a),z=Math.cos(a),k=Math.min((r.f[0]/2+out)/(Math.abs(x)||1e-6),(r.f[1]/2+out)/(Math.abs(z)||1e-6));o.x=r.b.x+x*k;o.z=r.b.z+z*k;return o};
 /* ---- throwing one at a building ---- */
 function onHit(r,s){const i=L().indexOf(r);if(i<0)return'back';if(r.con){s.job=r.con;return'work'}
  const n=teamOf(r).length;if(n>=TEAM){say(r,'Full','#ffd0a0');return'back'}
  if(S.count()<=KEEP){/* the last two are never kept: it lends a hand and comes home */const until=G.time+20;s.job={mark:1,solo:1,rec:r,r:(r.f[0]+r.f[1])/4,pos:new THREE.Vector3(r.b.x,r.y,r.b.z),at:(q,o)=>edge(r,q.wa,o),swing:q=>act(r,q.pos,q.type),get gone(){return G.time>until||!L().includes(r)}};return'work'}
  if(!G.home.join||!G.home.join(i,s.type,s.stage))return'back';settleIn(r,s);return'stay'}
 function settleIn(r,s){const x=s.pos.x,y=s.pos.y,z=s.pos.z,yaw=s.yaw,m=S.leave(s);const n=teamOf(r).length;if(near){const b=body(m,s.type,s.stage,r,x,y,z,yaw);b.w.hop=.001;b.hi=.6;while(bodies.length>MAX+1)away(bodies.find(q=>q!==b))}else m.dispose();
  say(r,n+' of '+TEAM,TYPES[s.type].l);snd('sprout_happy',s.pos)}
 function watch(){const list=L();for(const[r,off]of marks)if(!list.includes(r)){off();marks.delete(r)}
  for(const r of list)if(!marks.has(r)){const pos=new THREE.Vector3(r.b.x,r.y,r.b.z);marks.set(r,S.mark({pos,r:(r.f[0]+r.f[1])/4,h:TALL[r.b.k]||2,when:()=>!!r.con||!!YIELD[r.b.k],quiet:()=>G.battle.active||!r.con&&teamOf(r).length>=TEAM,things:false,hit:s=>onHit(r,s)}))}}
 /* twenty seconds without a throw: one goes by itself (G.home asks) */
 function help(site){let b=null,bd=26;for(const s of S.list)if(s.state==='follow'&&!s.ride&&!s.wet){const q=dist2(s.pos,site.pos);if(q<bd){bd=q;b=s}}if(!b||S.list.some(s=>s.target===site))return false;T.startWork(b,site);b.model.play('cheer');b.vy=3;b.air=true;return true}
 /* ---- coming back ---- */
 function give(r,pairs){let k=0;for(const[t,st]of pairs){let b=bodies.find(q=>q.r===r&&q.type===t&&q.stage===st)||bodies.find(q=>q.r===r&&q.type===t),m=null;if(b){v.copy(b.w.pos);m=b.w.m;m.root.rotation.order='XYZ';m.play(null);loose(b)}else{edge(r,Math.atan2(r.front.x-r.b.x,r.front.z-r.b.z)+(k-1)*.5,v,.5);v.y=Y(v.x,v.z)}
   const s=T.add(t,v.clone(),st,m);T.wake(s);s.vy=3.6;s.air=true;s.model.play('cheer');k++}return k}
 function call(i,n=TEAM){const r=L()[i],have=teamOf(r).length;if(!have||!G.home.leave)return 0;const room=S.cap()-S.count();if(room<=0)return 0;const k=give(r,G.home.leave(i,Math.min(n,room,have))||[]);if(k){snd('whistle',G.player.pos);say(r,teamOf(r).length+' of '+TEAM)}return k}
 function send(i,kind){const r=L()[i],p=G.player.pos;if(!r||!YIELD[r.b.k]||r.con)return'Nobody can work there now.';if(Math.hypot(p.x-HOME[0],p.z-HOME[1])>62)return'Only when you are at Sunkeep.';if(teamOf(r).length>=TEAM)return'There is room for three.';
  if(!(S.counts()[kind]>0))return'You have no '+(TYPES[kind]||TYPES[0]).n+' with you.';if(S.count()<=KEEP)return'Keep a couple of sprouts with you.';let b=null,bd=1e9;for(const s of S.list)if(s.type===kind){const d=dist2(s.pos,r.front)+(T.ready(s)?0:99);if(d<bd){bd=d;b=s}}if(!G.home.join||!G.home.join(i,kind,b.stage))return'Nobody can work there now.';settleIn(r,b);return''}
 /* the first CALL is for the squad. Only when they are all here, and he stands still beside a building, it is for the ones who work there */
 function called(){const p=G.player.pos;let b=-1,bd=6;if(G.battle.active)return false;L().forEach((r,i)=>{if(!teamOf(r).length)return;const d=Math.hypot(p.x-r.b.x,p.z-r.b.z);if(d<bd){bd=d;b=i}});if(b<0||S.count()>=S.cap())return false;fx('ring',p,{color:'#fff6b0',r:6,t:.5});const n=call(b);if(n)G.emit('whistle');return n>0}

 /* ---- what they look like ---- */
 function body(m,type,stage,r,x,y,z,yaw=0){const w=walker(m,x,y,z,yaw);m.root.rotation.order='YXZ';const b={w,m,type,stage,r,j:0,st:'go',t:0,n:4,still:0,sw:0,pitch:0,duck:0,hi:-1,look:0,hat:0,state:'work',model:m,path:null,pi:0};bodies.push(b);return b}
 function loose(b){const i=bodies.indexOf(b);if(i>=0)bodies.splice(i,1);C.leave(b.w)}
 function away(b){if(!b)return;loose(b);b.m.dispose()}
 const seen=(x,z)=>dist2(G.player.pos,v.set(x,0,z))<60&&(!G.life||!G.life.seen||G.life.seen(x,z,.6));
 const spotOf=(b,o)=>{const r=b.r,i=L().indexOf(r),q=G.home.workSpot(i,b.j),p=b.j&&G.home.workSpot(i,0);o.x=q[0];o.z=q[1];if(p&&p[0]===q[0]&&p[1]===q[1]){const dx=q[0]-r.b.x,dz=q[1]-r.b.z,d=Math.hypot(dx,dz)||1,k=b.j===1?1.1:-1.1;o.x+=dz/d*k;o.z-=dx/d*k}return o};
 /* who should be in the picture: nearest buildings first, one of each before a second */
 const want=[];function cast(){want.length=0;const c=G.camera.position,A=L().filter(r=>teamOf(r).length).sort((a,b)=>Math.hypot(a.b.x-c.x,a.b.z-c.z)-Math.hypot(b.b.x-c.x,b.b.z-c.z));for(let j=0;j<TEAM;j++)for(const r of A)if(teamOf(r)[j]&&want.length<MAX&&(!j||!G.phone||Math.hypot(r.b.x-c.x,r.b.z-c.z)<38))want.push([r,j]);
  const free=bodies.slice();let made=0;for(const q of want){const[t,st]=teamOf(q[0])[q[1]];let k=free.findIndex(b=>b.r===q[0]&&b.type===t&&b.j===q[1]);if(k<0)k=free.findIndex(b=>b.r===q[0]&&b.type===t);if(k>=0){const b=free.splice(k,1)[0];b.j=q[1];q[2]=b;if(b.stage!==st){b.stage=st;b.m.setStage(st)}}}
  /* those who are not wanted go when nobody looks, or at once if they are nobody's any more */
  for(const b of free)if(!L().includes(b.r)||!teamOf(b.r).some(t=>t[0]===b.type)||!seen(b.w.pos.x,b.w.pos.z)||bodies.length>MAX+3)away(b);
  for(const q of want)if(!q[2]&&made<2&&bodies.length<MAX+3){const[t,st]=teamOf(q[0])[q[1]],r=q[0];made++;const m=G.creatures.makeSprout(t);m.setStage(st);const b=body(m,t,st,r,0,0,0);b.j=q[1];spotOf(b,v);if(seen(v.x,v.z)&&!fresh)edge(r,Math.atan2(r.b.x-G.camera.position.x,r.b.z-G.camera.position.z)+(b.j-1)*.4,v);b.m.root.scale.setScalar(BIGGER);b.w.pos.set(v.x,Y(v.x,v.z),v.z);b.w.yaw=Math.atan2(r.b.x-v.x,r.b.z-v.z);b.n=2+R()*9;b.t=R()*.6;if(T.home.nap())bedOf(b,true)}}
 /* what a blow does */
 function act(r,p,type){const k=r.b.k;v.copy(p);v.x+=(r.b.x-v.x)*.18;v.z+=(r.b.z-v.z)*.18;v.y+=.35;if(r.con)fx('burst','spark',v,{n:3,size:.6});else fx('burst',k==='quarry'?'rock':k==='kiln'?(type===2?'puff':'fire'):k==='sawmill'?'dust':type===2?'water':'leaf',v,{n:4,size:.55});if(R()<.34&&dist2(p,G.player.pos)<16)snd(k==='quarry'?'mine':k==='sawmill'?'chop':k==='kiln'?'puff':type===2?'pour':'rustle',p,.22)}
 const PIECE={plot:'berry',quarry:'stone',kiln:'ingot',sawmill:'wood'},TOOL={plot:'rake',quarry:'pick',kiln:'shovel',sawmill:'axe'},toolOf=b=>b.type===2&&(b.r.b.k==='plot'||b.r.b.k==='kiln')?'t_can':TOOL[b.r.b.k]||'axe';
 /* the buddy at it, if it is there in the flesh, and what lies beside the building */
 const boss=r=>{const c=G.home.crew;return c&&c.at?c.at(r):null},stuff=new Map(),of=r=>{let q=stuff.get(r);if(!q)stuff.set(r,q={bits:[],t:0,own:4+R()*4,held:0,next:0});return q};
 const places=r=>{if(r.lie&&r.lieN===L().length)return r.lie;const f=Math.atan2(r.front.x-r.b.x,r.front.z-r.b.z),o=[];for(const a of[.62,-.62,.92,-.92,1.25,-1.25,.34,-.34]){edge(r,f+a,v,.8);if(G.world.free(v.x,v.z,.3)&&Math.hypot(v.x-r.front.x,v.z-r.front.z)>1.15)o.push([v.x,v.z])}if(!o.length)o.push([r.front.x,r.front.z]);r.lieN=L().length;return r.lie=o};
 function knock(r,p,wait=0){const q=of(r),P=places(r),k=PIECE[r.b.k];if(!k||q.bits.length>=4||q.bits.length>=P.length)return;const a=boss(r),s=P.findIndex((z,i)=>!q.bits.some(b=>b.i===i)&&!(a&&Math.hypot(z[0]-a.pos.x,z[1]-a.pos.z)<a.rad+.45));if(s<0)return;const z=P[s],b={i:s,k,x:z[0]+(R()-.5)*.3,z:z[1]+(R()-.5)*.3,yaw:R()*6.28,on:false};b.y=Y(b.x,b.z);q.bits.push(b);C.fly(k,{x:p.x,y:p.y+.5,z:p.z},{x:b.x,y:b.y+.15,z:b.z},{h:1.1,T:.6,wait,done(){b.on=true;fx('burst','dust',b,{n:3,size:.45});if(dist2(b,G.player.pos)<16)snd('place',b,.18)}})}
 function strike(r,p,n=1){for(const b of bodies)if(b.r===r&&(b.st==='wait'||b.st==='swing')&&dist2(b.w.pos,p)<5.5){b.duck=1;b.w.hop=.001}for(let i=0;i<n;i++)knock(r,p,.1+i*.12)}
 /* off with one of them. The first are those who stand nearest; a log takes them all if the third one would only stand about */
 function sendOff(r,q,dt){q.t-=dt;const a=boss(r);if(!a&&(r.busy||r.b.store>=1)&&(q.own-=dt)<=0){q.own=5+R()*5;edge(r,Math.atan2(r.front.x-r.b.x,r.front.z-r.b.z)+(R()-.5),v,-.6);knock(r,{x:v.x,y:r.y+.6,z:v.z})}
  if(q.t>0||r.con)return;const k=PIECE[r.b.k],b=q.bits.find(b=>b.on);if(!b||!G.home.pile||G.home.pile.room(k)<1)return;if(a&&a.on&&!a.away&&q.held<9){q.held+=dt;return}
  const F=bodies.filter(o=>o.r===r&&idleB(o));if(!F.length)return;F.sort((m,n)=>Math.hypot(m.w.pos.x-b.x,m.w.pos.z-b.z)-Math.hypot(n.w.pos.x-b.x,n.w.pos.z-b.z));const w=WEIGHT[k],H=[];let s=0;const pw=o=>o.type===1?2:1;while(s<w&&F.length){const o=F.shift();H.push(o);s+=pw(o)}
  if(s<w&&bodies.some(o=>o.r===r&&!H.includes(o)))return;/* the rest of them will be back */if(k==='wood'&&F.length&&F.reduce((n,o)=>n+pw(o),0)<w)H.push(...F);
  q.bits.splice(q.bits.indexOf(b),1);q.held=0;q.t=.55;for(const o of H){o.st='haul';o.w.tilt=0;o.w.m.play(null);if(R()<.4)o.w.hop=.001}C.load({k,w,hands:H.map(mine),from:[b.x,b.z],y:b.y,yaw:b.yaw,to:G.home.pile.spot})}
 function next(b){if(b.r.con){b.n=6;return}if(b.type===5&&R()<.5||G.home.pile&&G.home.pile.room(PIECE[b.r.b.k])<1&&R()<.7){b.st='laze';b.t=4+R()*5;b.w.m.play('hug');return}b.st=boss(b.r)&&R()<.7?'wait':'look';b.t=b.st==='wait'?3+R()*5:1.3+R();if(b.st==='look')b.w.m.play('cheer')}
 function drive(b,dt){const w=b.w,r=b.r,fast=b.type===3?1.6:1;b.pitch=0;b.duck=Math.max(0,b.duck-dt*1.9);if((b.hi-=dt)<0&&b.hi>-.5){b.hi=-1;w.m.play('cheer')}
  /* he comes by: a wave, now and then */
  if((b.look-=dt)<0&&b.st==='swing'&&dist2(w.pos,G.player.pos)<3.2){b.look=14+R()*8;b.st='look';b.t=1.1;w.m.play('cheer');w.hop=.001}
  if(b.st==='go'){spotOf(b,v);if(go(G,w,v.x,v.z,3*fast,dt)<.25){const a=boss(r);b.st=a&&R()<.75?'wait':'swing';b.t=b.st==='wait'?3+R()*5:.3;if(b.n<=0)b.n=5+R()*8}}
  /* home from the pile, light on its feet */
  else if(b.st==='back'){if(!b.path){spotOf(b,v);b.path=C.way(w.pos.x,w.pos.z,v.x,v.z);b.pi=0}const q=b.path[b.pi],last=b.pi>=b.path.length-1,d=q?go(G,w,q[0]+(last?0:(b.j-1)*.4),q[1],3.9*fast,dt):0;b.t+=dt;if(d<(last?.35:.8)&&++b.pi>=b.path.length||b.t>40){b.path=null;b.st='go'}}
  else if(b.st==='wait'){/* it peeps at the buddy, and is a little afraid of it */stand(w,dt);const a=boss(r);if(a)face(w,a.pos.x,a.pos.z,dt);else face(w,r.b.x,r.b.z,dt);b.pitch=-.42*b.duck+(b.duck<=0?.1*Math.max(0,Math.sin(G.time*1.7+w.seed)):0);if(!a||(b.t-=dt)<=0){b.st='go';b.n=4+R()*6;b.st='swing';b.t=.3}}
  else if(b.st==='swing'){stand(w,dt);face(w,r.b.x,r.b.z,dt);const P=b.type===3?.42:.72,u=1-clamp(b.t/P,0,1),pour=toolOf(b)==='t_can';b.sw=pour?.95+.1*Math.sin(G.time*3+w.seed):u<.68?1.15-1.95*u/.68:-.8+1.95*(u-.68)/.32;b.pitch=(pour?.12:b.sw*.2+.02)-.5*b.duck;if((b.t-=dt)<=0){b.t+=P;act(r,w.pos,b.type);if(!pour)w.hop=.001;if(--b.n<=0){b.n=5+R()*8;next(b)}}}
  else if(b.st==='laze'){stand(w,dt);w.tilt=damp(w.tilt,1.2,7,dt);if((b.t-=dt)<=0){w.tilt=0;b.st='go';w.m.play(null);w.hop=.001}}
  else if(b.st==='look'){stand(w,dt);face(w,G.player.pos.x,G.player.pos.z,dt);if((b.t-=dt)<=0)b.st='go'}
  if(b.st!=='laze'&&w.tilt)w.tilt=damp(w.tilt,0,9,dt);
  b.still=w.v<.01&&(b.st==='swing'||b.st==='laze'||b.st==='look'||b.st==='wait')?b.still+dt:0;show(G,w,dt,b.still>.6?w.pos.y:undefined);w.m.root.rotation.x=damp(w.m.root.rotation.x,b.pitch,20,dt)}
 /* ---- noon and night: the cart while there is hay left, else against their building ---- */
 function bedOf(b,now){const w=b.w;let k=-1;if(Math.hypot(b.r.b.x+15,b.r.b.z+16.4)<20)for(let i=T.home.list().length;i<6&&k<0;i++)if(!bodies.some(q=>q!==b&&q.bed===i))k=i;b.bed=k;b.st='bed';w.tilt=0;w.up=0;w.asleep=false;w.m.play(null);if(k>=0){w.k=k;if(now){w.asleep=true;w.m.play('hug')}}
  else{edge(b.r,Math.atan2(b.r.front.x-b.r.b.x,b.r.front.z-b.r.b.z)+[-.62,.62,.95][b.j],v,b.r.b.k==='kiln'?-.05:.14);b.x=v.x;b.z=v.z;b.lie=b.r.b.k==='plot'||b.r.b.k==='quarry';if(now){w.pos.set(v.x,Y(v.x,v.z),v.z);w.asleep=true;w.m.play('hug')}}}
 function sleep(b,dt){const w=b.w;if(b.bed>=0){T.home.bed(w,dt);w.m.root.rotation.x=0;return}
  if(!w.asleep){if(go(G,w,b.x,b.z,4,dt)<.3){w.asleep=true;w.m.play('hug')}show(G,w,dt);return}
  w.v=0;w.yaw+=(Math.atan2(b.x-b.r.b.x,b.z-b.r.b.z)+(b.j-1)*.3-w.yaw)*Math.min(1,dt*6);w.tilt=damp(w.tilt,b.lie?1.2:.12*(b.j-1),6,dt);show(G,w,dt);w.m.root.rotation.x=b.lie?0:-.3+Math.sin(G.time*1.5+w.seed)*.02;if((w.z=(w.z||R()*4)-dt)<0){w.z=4+R()*4;v.copy(w.pos).y+=.5;fx('burst','puff',v,{n:1,size:.35})}}
 function rise(b){const w=b.w;if(b.bed>=0&&w.asleep)T.home.wake(w);b.bed=-1;w.asleep=false;w.tilt=0;w.m.play(null);w.m.play('cheer');w.hop=.001;b.st='go'}

 /* ---- tools in hands, beside everything that is carried: all one mesh (sprouts-carry.js) ---- */
 Object.assign(C.PROP,{pick:()=>[part(cyl(.014,.016,.34,5),'#8a5a34',{p:[0,.13,0]}),part(cone(.03,.15,4),'#b8c2ce',{p:[0,.28,.08],r:[Math.PI/2,0,0]}),part(cone(.026,.12,4),'#98a2b2',{p:[0,.28,-.06],r:[-Math.PI/2,0,0]})],
  axe:()=>[part(cyl(.013,.016,.32,5),'#7a4a2c',{p:[0,.13,0]}),part(box(.02,.10,.09),'#c8d0da',{p:[0,.26,.045]})],shovel:()=>[part(cyl(.012,.014,.32,5),'#8a5a34',{p:[0,.12,0]}),part(box(.10,.03,.12),'#8a93a2',{p:[0,.28,.05]}),part(ball(.035,0),'#ff9a3a',{p:[0,.31,.06]})],
  rake:()=>[part(cyl(.012,.014,.36,5),'#c89a5a',{p:[0,.14,0]}),part(box(.17,.022,.022),'#7a8290',{p:[0,.31,.01]}),...[-.07,0,.07].map(x=>part(box(.014,.014,.06),'#7a8290',{p:[x,.31,.045]}))],
  t_can:()=>[part(cyl(.075,.085,.13,8),'#5aa0d8',{p:[0,.04,.04]}),part(cyl(.012,.02,.16,5),'#5aa0d8',{p:[0,.09,.16],r:[1,0,0]}),part(tor(.05,.010,8),'#3a78a8',{p:[0,.12,-.02],r:[0,Math.PI/2,0]})]});
 const M=new THREE.Matrix4(),M2=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),V1=new THREE.Vector3(),FAT=new THREE.Vector3(1.3,1.25,1.3);
 function draw(){for(const b of bodies){if(b.st!=='swing'&&b.st!=='go'&&b.st!=='look'||!b.m.root.visible)continue;b.m.root.updateMatrixWorld();onHead(b.m,.10,M);E.set(b.st==='swing'?b.sw:.35,0,-.12,'YXZ');M.multiply(M2.compose(V1.set(-.13,0,.05),Q.setFromEuler(E),FAT));C.put(toolOf(b),M)}
  for(const[r,q]of stuff){if(r.out)continue;for(const b of q.bits)if(b.on)C.thing(b.k,b.x,b.y+(b.k==='wood'?.15:b.k==='stone'?.2:.13),b.z,b.yaw)}C.flush()}

 /* ---- every frame ---- */
 function update(dt){if(!G.home||!G.home.list)return;if((tick-=dt)<=0){tick=.25;const c=G.camera.position;near=G.mode!=='title'&&Math.hypot(c.x-HOME[0],c.z+34)<NEAR;watch();if(near){cast();for(const r of stuff.keys())if(!L().includes(r)||r.con)stuff.delete(r)}else{while(bodies.length)away(bodies[0]);stuff.clear()}if(L().length)fresh=false}
  if(G.mode==='menu')return;const z=T.home.nap(),p=G.player.pos;if(near&&!z)for(const r of L())if(PIECE[r.b.k]&&(stuff.has(r)||!r.con&&(r.b.team&&r.b.team.length||r.b.worker)))sendOff(r,of(r),dt);
  for(let i=bodies.length-1;i>=0;i--){const b=bodies[i];/* its building was taken down this very moment */if(!L().includes(b.r)){away(b);continue}
   if(b.st==='haul'){/* sprouts-carry.js moves it */}else if(z){if(b.st!=='bed')bedOf(b,false);sleep(b,dt)}else{if(b.st==='bed')rise(b);drive(b,dt)}
   /* round Will, not through him */const w=b.w,dx=w.pos.x-p.x,dz=w.pos.z-p.z,q=Math.hypot(dx,dz);if(q<.7&&q>.01&&b.st!=='bed'){w.pos.x+=dx/q*(.7-q);w.pos.z+=dz/q*(.7-q)}
   const z0=w.m.root.scale.x;if(z0!==BIGGER)w.m.root.scale.setScalar(Math.abs(z0-BIGGER)<.01?BIGGER:damp(z0,BIGGER,3,dt))}
  C.update(dt,near);if(near)draw();else C.flush()}
 G.on('harvest',()=>{for(const b of bodies)if(b.st!=='bed'&&dist2(b.w.pos,G.player.pos)<6){b.hi=.05+R()*.3;b.w.hop=.001}});
 const clear=()=>{C.reset();while(bodies.length)away(bodies[0]);for(const off of marks.values())off();marks.clear();stuff.clear();fresh=true;tick=0};for(const e of['newgame','loaded'])G.on(e,clear);
 /* HATS FOR THE WORKERS, from Pip's shelf: the squad and they are drawn together */
 const all=[],heads=list=>{const D=G.save.d.home;if(!bodies.length||!(D&&D.deco&&D.deco.hats))return list;all.length=0;for(const s of list)all.push(s);for(const b of bodies){b.hat=[2,1,3,4,6,7][b.type];all.push(b)}return all};
 const at=[];return{update,heads,team,call,send,help,real,called,bodies,busy(){at.length=0;for(const p of T.home.workers)at.push(p);for(const b of bodies)if(b.st==='swing')at.push(b.w.pos);return at},strike,stuff,loads:C}}
