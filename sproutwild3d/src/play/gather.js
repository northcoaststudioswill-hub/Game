/* G.gather: BUDDIES GET THE BIG THINGS, each kind its own way, as well as it does its job at Sunkeep (the one table: core/species-work.js, fieldAt and fieldWay). docs/LORE.md 'Buddies gather the big things'.
   Sprouts take berries, reeds and young trees, and carry. A grown tree or a rock they get down too, slowly and for less; until the first cottage stands they are as quick as ever.
   SENDING: stand at a grown tree, a rock or a vein, facing it: USE sends the buddy that walks with you. If somebody else in the party is better at it, that one is offered by name: it steps out of the light, does it
     and goes back. Fights, whistling, walking FAR off or BOND end it at once.
     FROM AFAR: the one he looks at (gather-far.js) has a mark with the face of whoever would go. While he AIMS a throw USE sends the buddy to what he aims at, and the sprout stays in his hand. Another press while it is
     at work: there next, three at most.
   WHAT FALLS lies there as things. The squad runs in, two or three under a log, and brings it to Will; what he walks over he has. In the pocket when it arrives, and never lost: it is his in the save from the moment
     it falls, and it comes by itself when he is too far off or has waited long enough (save.d.gather.owe).
   THE BIG ONES (world/flora-big.js): only somebody good at it. save.d.gather.big {id: the day it came down}; back after DAYS.
     focus the tree, rock or vein it is about just now: it does not make way for the picture (flora.js)
     offer {n,b,s,lead}|null what USE would do now      send(node,buddy) -> bool      job|null who is at it       pieces [{k,n,st}] st wait fly lie haul
     blow(node,species,{k,pos}) -> {k,n}|null  one blow of somebody who is, or was told by a move, to hit it (battle.js)      smash(node,species) a charge: anything ordinary is in two (player-bond.js)
     sprout(node,dmg,s), tries(node)  one hop of a sprout at it, and how many before it gives up (sprouts.js)      book {fell,got} for tests
   Event harvest{k,n,node,pos,who,sp} as it falls. */
import {THREE,part,ball,cyl,clamp,damp,angDiff} from '../core/kit.js';import {TYPES,sp} from '../core/data.js';import {fieldAt,fieldWay,workOf,talentOf} from '../core/species-work.js';import {WAY} from '../home/home-crew-work.js';import {go,stand,face,show,SIZE} from './sprouts-walk.js';import {createFar} from './gather-far.js';
/* by skill, 0 to 3. blows for an ordinary one; seconds between them; how much falls */
export const BLOWS=[5,4,3,2],EVERY=[1.5,1.25,1.1,.95],GIVES={tree:[2,3,4,5],rock:[1,2,3,4],ore:[1,2,2,3]};
/* the big ones: nobody without the skill */
export const BIGBLOWS=[0,9,7,5],BIGGIVES={tree:[0,14,18,24],rock:[0,10,14,18],ore:[0,5,7,9]},DAYS=3;
/* sprouts at something grown: this much of a blow, and what they get out of it */
export const SLOW=.06,LITTLE={tree:1,rock:1,ore:1};
const RES={tree:'wood',rock:'stone',ore:'ore'},R=Math.random,PI=Math.PI,{sin,cos,hypot,atan2,min,max,ceil,floor}=Math;
const DO={SAW:WAY.SAW,KINDLING:WAY.KINDLING,CHARGE:WAY.CHARGE,QUARRY:WAY.QUARRY,SMASH:{c:['b_smash','strong'],b:'dust',s:'thud',at:.34},DIG:{c:['b_dig'],b:'rock',s:'mine',at:.16},NONE:WAY.NONE};
const TALL=1.65,FAR=48,LONGEST=75,ORDER=['wake','berries','starter','meadow','first','bond','home'];
/* the 2D game's own line; there they went home with the logs, so 'home' is left out */
const TEACH=['MARCUS',['Short on wood? Send a buddy at trees. Sprouts carry the logs. Teamwork. I supervise.']];
export function createGather(G){const P=G.player,S=G.sprouts,F=G.flora,C=G.battle.C,A=C.buddy,V=()=>new THREE.Vector3(),v=V(),u=V(),pieces=[],bigs=F.nodes.filter(n=>n.big),book={fell:0,got:0};
 const fx=(k,...a)=>G.fx[k]&&G.fx[k](...a),snd=(n,p,vol=.5,rate)=>G.audio.play&&G.audio.play(n,{pos:p,vol,rate}),Y=(x,z)=>G.world.groundAt(x,z,G.world.heightAt(x,z)+.6),off=(a,b)=>hypot(a.x-b.x,a.z-b.z),name=b=>b.nick||b.sp;
 const small=n=>!n.big&&(n.young||n.home||n.kind==='bush'||n.kind==='reed'),early=()=>!G.save.d.builds.some(b=>b.k==='cottage');
 const far=createFar(G,C);let next=[],cand=null,candT=0,lostT=0,yaw0=0,calm=0;let downs={},offer=null,job=null,tick=0,slow=0,day=0,stood=0;
 /* ---------- a blow ---------- */
 const gives=(n,id,s)=>{const w=workOf(id);let q=(n.big?BIGGIVES:GIVES)[n.kind][s];if(n.young)q=min(q,2);/* what it is best at, as at home: DIG finds one more in a vein, FORTUNE one more in anything */if(n.kind==='ore'&&talentOf(id)==='DIG')q++;if(w.FORTUNE&&R()<w.FORTUNE*.34)q++;return q};
 function blow(n,id,{k=1,pos}={}){if(!n||!n.alive||n.hidden)return null;if(n.home||!RES[n.kind])return F.hitNode(n,1.5*k,'buddy');
  const s=fieldAt(id,n.kind),p=pos||P.pos;if(n.big&&!s){F.hitNode(n,0,{crew:1,pos:p});return null}
  const all=n.big?BIGBLOWS[s]:max(1,BLOWS[s]-(n.young?1:0)),who={crew:1,raw:1,giant:n.big,n:gives(n,id,s),pos:p};if(n.kind==='tree'){if(n.big){const d=clearing(n,p);who.dir=d;who.angle=d[2];who.lie=3.7}/* it had no idea which way that would go */else if(!s&&pos)who.dir=[p.x-n.x||.1,p.z-n.z]}
  const got=F.hitNode(n,n.maxHp/all*k,who);if(!got){/* big rock and ore come off in pieces as you go */if(n.big&&n.kind!=='tree'){n.off0=(n.off0||0)+k;fx('shake',.12);if(n.off0>=2&&(n.paid||0)<floor(who.n*.6)){n.off0=0;const q=n.kind==='ore'?1:2;n.paid=(n.paid||0)+q;book.fell+=q;scatter(n,RES[n.kind],q,p,1)}}return null}
  if(n.big){downs[n.big]=G.sky.day;got.n-=n.paid||0;n.paid=n.off0=0}fell(n,id,got,p,who);return got}
 function fell(n,id,got,p,who){book.fell+=got.n;G.emit('harvest',{k:got.k,n:got.n,node:n,pos:n.pos,who:'buddy',sp:id});if(n.kind==='tree'&&n.fall){const f=n.fall;/* still in the tree, but his already */const h={k:got.k,n:got.n};hold.push(h);later.push({t:n.big?f.T+f.L:f.T,f(){hold.splice(hold.indexOf(h),1);scatter(n,got.k,got.n,p,0,f)}});if(n.big){creak(n,f);under(n,f)}}
  else{scatter(n,got.k,got.n,p);if(n.big){fx('shake',.7);fx('hitstop',.08);snd('boom',n.pos,.8);for(let i=0;i<8;i++){const a=i*.785;fx('burst','rock',v.set(n.x+sin(a)*2.6,n.y+1.4+(i%3),n.z+cos(a)*2.6),{n:20,size:1.9})}fx('burst','dust',v.set(n.x,n.y+1.5,n.z),{n:40,size:3.2})}else snd('rock_break',n.pos,.45)}}
 /* a charge, as ever: whatever is in the way is in two. The big ones only feel it */
 const smash=(n,id)=>{if(!n||!n.alive||n.hidden)return null;if(n.big){if(G.time<(n.felt||0))return null;n.felt=G.time+1}if(!RES[n.kind]||n.home)return F.hitNode(n,99,'bond');const s=fieldAt(id,n.kind);return blow(n,id,{k:n.big?2:BLOWS[s],pos:P.pos})};
 /* where a giant has room to lie: flat, away from Will and from whoever hit it. [x,z,angle] */
 function clearing(n,p){let b=null,bs=1e9;for(let i=0;i<16;i++){const a=i*.3927,x=sin(a),z=cos(a);let up=-9,s=0;for(const q of[5,10,15,19]){const h=G.world.heightAt(n.x+x*q,n.z+z*q)-n.y;up=max(up,h/q);s+=Math.abs(h)*.5;if(G.world.waterAt(n.x+x*q,n.z+z*q)!==null)s+=6;if(G.world.free&&!G.world.free(n.x+x*q,n.z+z*q,.8))s+=1.2}
   for(const[o,w]of[[p,9],[P.pos,14],[G.camera.position,6]]){const dx=o.x-n.x,dz=o.z-n.z,d=hypot(dx,dz)||1,k=(dx*x+dz*z)/d;if(k>.35)s+=w*k}if(up>.3)s+=20*up;if(s<bs){bs=s;b=[x,z,clamp(1.5-Math.atan(max(-.12,up)),1.05,1.6)]}}return b}

 /* ---------- what lies there ---------- */
 const loads=()=>S.loads,later=[],hold=[],flights=[];
 const PROPS={biglog:()=>[part(new THREE.CylinderGeometry(.25,.27,1.9,9,1,true),'#7a5236',{r:[PI/2,0,0]}),part(cyl(.215,.225,1.92,9),'#ecca94',{r:[PI/2,0,0]}),part(cyl(.05,.07,.34,5),'#7a5236',{p:[.2,.2,.4],r:[0,0,-.8]}),part(ball(.13,0),'#6cb048',{p:[.38,.36,.4],s:[1,.6,1]})],
  block:()=>[part(new THREE.DodecahedronGeometry(.42,0),'#9aa4b2'),part(new THREE.DodecahedronGeometry(.2,0),'#c0c8d4',{p:[.26,.2,.14]}),part(ball(.2,0),'#94b858',{p:[-.05,.31,-.05],s:[1.3,.35,1.2]})],lump:()=>[part(new THREE.DodecahedronGeometry(.3,0),'#6c7488'),part(ball(.13,0),'#ffb040',{p:[.19,.15,.1]}),part(ball(.11,0),'#ffd860',{p:[-.14,.2,.13]}),part(ball(.09,0),'#ffc850',{p:[0,.1,-.26]})]};
 const LOOK={wood:['wood','biglog',.15,.27],stone:['stone','block',.2,.34],ore:['ore','lump',.13,.24]},HANDS={wood:2,stone:2,ore:1,biglog:3,block:3,lump:2};
 /* n of k out of node: as many things as make sense, on the ground round it, or along the trunk where it lay */
 function scatter(n,k,all,p,chip,f){const fat=!!n.big,each=fat?3:2,L=[];for(let left=all;left>0;){const q=min(left,k==='ore'&&!fat?1:each);L.push(q);left-=q}const a0=atan2(p.x-n.x,p.z-n.z);
  if(pieces.length+L.length>22){/* a yard full already: it goes on what lies there */for(const o of pieces)if(o.k===k&&L.length&&o.st!=='haul')o.n+=L.pop()}
  L.forEach((q,i)=>{let x,z;if(f){const d=fat?3.5+i/L.length*14+R():1.3+i*1.15+R()*.5,s=(i%2?1:-1)*(.35+R()*.5)*(fat?2:1);x=n.x+f.dx*d+f.dz*s;z=n.z+f.dz*d-f.dx*s}else{const a=a0+(chip?(R()-.5)*1.6:(i-(L.length-1)/2)*(fat?.5:.8)+(R()-.5)*.3),d=n.r+(fat?1.3+R()*2:.55+R()*.6);x=n.x+sin(a)*d;z=n.z+cos(a)*d}
   if(G.world.free&&!G.world.free(x,z,.2)){v.set(x,Y(x,z),z);G.world.collide(v,.3);x=v.x;z=v.z}const big=fat&&(q>1||k!=='wood'),o={k,n:q,prop:LOOK[k][big?1:0],lift:LOOK[k][big?3:2],x,z,y:Y(x,z),yaw:f?atan2(f.dx,f.dz)+(R()-.5)*.9:R()*6.28,t:0,st:'fly',T:.45+R()*.25+(fat?.25:0),wait:f?i*.04:i*.06,ax:f?x:n.x+(x-n.x)*.3,az:f?z:n.z+(z-n.z)*.3,ay:n.y+(f?(fat?1.4:.5):fat?2.6:.8),L:null,age:0};pieces.push(o)})}
 const C2=()=>loads(),thing=(o,x,y,z,yaw,tilt=0,roll=0)=>C2().thing(o.prop||o,x,y,z,yaw,tilt,roll);
 function take(o,quiet){const i=pieces.indexOf(o);if(i<0)return;pieces.splice(i,1);book.got+=o.n;G.save.give(o.k,o.n);if(quiet)return;if(flights.length<10)flights.push({k:o.prop,x:o.x,y:o.hy||o.y+.5,z:o.z,t:0});v.copy(P.pos).y+=1.9;fx('number',v,'+'+o.n+' '+o.k,'#ffe9a0');snd('pick',P.pos,.5)}
 function drop(o){const L=o.L;if(!L)return;o.L=null;o.st='lie';o.x=L.x;o.z=L.z;o.y=Y(o.x,o.z);o.yaw=L.yaw;const Q=loads().loads,i=Q.indexOf(L);if(i>=0)Q.splice(i,1);L.done=L.at=null;for(const h of L.hands.splice(0))h.free()}
 const mine=s=>{if(s.state==='play')S._.games.drop(s);const m=s.model,w=s.w_||(s.w_={m,pos:s.pos,get yaw(){return s.yaw},set yaw(q){s.yaw=q}});Object.assign(w,{v:0,hop:.001,hopT:R()*.4,stuck:0,ghost:0,seed:s.seed,tilt:0,load:null});s.state='lug';s.air=false;s.vy=0;s.vel.set(0,0,0);s.hopT=1;m.play(null);return{w,s,type:s.type,free(){loose(s)}}};
 function loose(s){const r=s.model.root;r.rotation.x=r.rotation.z=0;r.scale.setScalar(SIZE);if(s.state!=='lug')return;s.state='back';s.t=0;s.vel.set(0,0,0);s.vy=2.4;s.air=true}
 const free=s=>(s.state==='follow'||s.state==='play')&&!s.ride&&!s.wet&&!s.item;
 const dry=o=>{for(let k=.15;k<1;k+=.17){const x=o.x+(P.pos.x-o.x)*k,z=o.z+(P.pos.z-o.z)*k,w=G.world.waterAt(x,z);if(w!==null&&w-G.world.heightAt(x,z)>.35)return false}return true};
 function fetch(o){const need=HANDS[o.prop],H=S.list.filter(s=>free(s)&&off(s.pos,o)<30).sort((a,b)=>off(a.pos,o)-off(b.pos,o)),busy=S.list.some(s=>s.state==='lug');let q=0,k=0;const L0=[];while(q<need&&k<H.length){q+=H[k].type===1?2:1;L0.push(H[k++])}
  /* two will do it if there is no third; one alone drags it, but not while the others are on their way back */
  if(!L0.length||q<min(need,2)&&busy)return false;const hands=L0.map(mine);o.st='haul';let L;const to=()=>{const dx=L.x-P.pos.x,dz=L.z-P.pos.z,d=hypot(dx,dz)||1,r=min(d,2.05+(P.radius>.5?P.radius-.4:0));return{x:P.pos.x+dx/d*r,z:P.pos.z+dz/d*r}};
  L=loads().load({k:o.prop,w:min(need,q),hands,from:[o.x,o.z],y:o.y,yaw:o.yaw,to:()=>L?to():o,fast:2.3,at:(x,y,z)=>{o.x=x;o.z=z;o.hy=y;o.y=Y(x,z);o.L=null;take(o)},done:()=>{if(pieces.includes(o)&&o.L===L){o.L=null;o.st='lie';o.x=L.x;o.z=L.z;o.y=Y(o.x,o.z)}}});L.field=1;L.job=book;L.drop=3+R()*25;if(q<min(need,2))L.drag=1;o.L=L;for(const h of hands)h.hurry=1.9;return true}
 function lying(dt){const fight=C.active||!!G.battle.guardian,near=!P.dead&&!P.frozen;let n=0;const none=!S.list.length;
  for(let i=pieces.length-1;i>=0;i--){const o=pieces[i];if(!o)continue;o.age+=dt;if(o.wait>0){o.wait-=dt;continue}const d=off(o.L||o,P.pos);
   /* he is off, or it has been long enough: it is his all the same */if(d>FAR||o.age>LONGEST&&!fight){drop(o);take(o,d>FAR);continue}
   if(o.st==='fly'){o.t+=dt;const k=min(1,o.t/o.T);thing(o,o.ax+(o.x-o.ax)*k,o.ay+(o.y+o.lift-o.ay)*k+sin(k*PI)*(1.1+o.T),o.az+(o.z-o.az)*k,o.yaw+k*5,k*4);if(k>=1){o.st='lie';o.t=0;fx('burst','dust',o,{n:5,size:.6});snd('place',o,.3);if(o.prop!==o.k&&d<16)fx('shake',.06)}continue}
   if(o.st==='haul'){const L=o.L;if(!L)continue;if(fight){drop(o);continue}for(let j=L.hands.length-1;j>=0;j--){const s=L.hands[j].s;if(s&&(s.state!=='lug'||s.gone)){L.hands.splice(j,1);loose(s);L.drag=1;L.w=1}}if(!L.hands.length){drop(o);continue}/* they keep up with him */L.fast=damp(L.fast,clamp(1.7+(d-3)*.28,2,5.4),3,dt);continue}
   /* a log lies the way the ground goes */if(o.lx!==o.x||o.lz!==o.z){o.lx=o.x;o.lz=o.z;const x=sin(o.yaw)*.8,z=cos(o.yaw)*.8;o.lean=o.k==='wood'?clamp(atan2(Y(o.x-x,o.z-z)-Y(o.x+x,o.z+z),1.6),-.5,.5):0}o.t+=dt;thing(o,o.x,o.y+o.lift,o.z,o.yaw,o.lean);n++;if(near&&!fight&&(d<(P.bonded?2:1.5)||none&&d<14&&o.t>1.2||o.t>4&&d<14&&!dry(o)))take(o)}
  if((slow-=dt)<=0){slow=.3;if(n&&!fight&&G.playing&&!P.dead){const Q=pieces.filter(o=>o.st==='lie'&&o.t>.15&&dry(o)).sort((a,b)=>off(a,P.pos)-off(b,P.pos));for(const o of Q)if(!fetch(o))break}}
  for(let i=flights.length-1;i>=0;i--){const f=flights[i];f.t+=dt/.26;const k=f.t;if(k>=1){flights.splice(i,1);continue}C2().thing(f.k,f.x+(P.pos.x-f.x)*k,f.y+(P.pos.y+1.1-f.y)*k+sin(k*PI)*.5,f.z+(P.pos.z-f.z)*k,k*5,k*4,0,1-k*.55)}}

 /* ---------- a giant goes over, and two of them stand exactly there ---------- */
 let U=null,cam=null;const cut=[];
 function creak(n,f){snd('creak',n.pos,.8,.6);snd('tree_fall',n.pos,.9,.7);fx('shake',.1);cam=null;if(P.bonded||C.active||G.ui.auto||off(P.pos,n)>16)return;
  /* sideways: from the side, as wide as it is long. Upright: from where the top comes down, a little beside it, so that all of it is in the picture and it comes at you. The stick, a button or a fight gives the picture back */
  const tall=innerWidth<innerHeight,sd=(P.pos.x-n.x)*f.dz-(P.pos.z-n.z)*f.dx>0?1:-1,go=tall?[[19,15],[22,13],[16,17],[25,10]]:[[7,19],[10,19],[3,20],[14,18]],m=tall?4:7;for(const s of[sd,-sd])for(const[l,q]of go){const x=n.x+f.dx*l+f.dz*s*q,z=n.z+f.dz*l-f.dx*s*q,mx=n.x+f.dx*m,mz=n.z+f.dz*m,y=max(n.y+(tall?2.4:3.4),G.world.heightAt(x,z)+1.8);if(y>n.y+11||!view(x,y,z,mx,n.y+3,mz))continue;
   cam={t:0,n,s};P.shot({pos:v.set(x,y,z),look:u.set(mx,n.y+(tall?8:4.4),mz),t:.8,fov:tall?64:46});return}}
 const view=(x,y,z,a,b,c)=>{for(let k=.08;k<.85;k+=.09)if(G.world.heightAt(x+(a-x)*k,z+(c-z)*k)>y+(b-y)*k-.5)return false;return true};
 /* and then down to the two who stood there */
 function closer(){const{n,f}=U,tall=innerWidth<innerHeight,D=tall?5.3:4.5,d=5.42;for(const s of[cam.s,-cam.s])for(const q of[0,-1.6,1.6]){const x=n.x+f.dx*(d+q)+f.dz*s*D,z=n.z+f.dz*(d+q)-f.dx*s*D,a=n.x+f.dx*d+f.dz*s*1.1,c=n.z+f.dz*d-f.dx*s*1.1,g=G.world.heightAt(a,c),y=max(g+.85,G.world.heightAt(x,z)+.6);if(y>g+3||!view(x,y,z,a,g+.8,c))continue;P.shot({pos:v.set(x,y,z),look:u.set(a,g+(tall?.8:.7),c),t:.4,fov:tall?56:44});return}}
 const uncam=()=>{if(!cam)return;cam=null;P.shot(null,.7)};
 function camT(dt){if(!cam)return;cam.t+=dt;const I=G.input,m=I.move,f=cam.n.fall;if(cam.t>.9&&(hypot(m.x,m.y)>.3||['jump','dodge','throw','act','bond','m1','m2','m3','m4','whistle','menu'].some(k=>I.pressed(k)))||C.active||P.dead||P.bonded||!f||f.t>f.T+f.L+.3||G.mode!=='play')uncam()}
 function under(n,f){const L=S.list.filter(s=>free(s)&&off(s.pos,n)<26).sort((a,b)=>off(a.pos,n)-off(b.pos,n)).slice(0,2);if(!L.length)return;U={n,f,t:0,hit:0,L:L.map((s,i)=>{const h=mine(s),d=4.85+i*1.15,q=(cam?cam.s:0)*1.2*n.s;h.x=n.x+f.dx*d+f.dz*q;h.z=n.z+f.dz*d-f.dx*q;h.st=0;return h})}}
 function underT(dt){if(!U)return;const{f,L}=U;U.t+=dt;if(!U.hit&&f.hit){U.hit=1;U.t=0;/* the grass is flat too */const un=F.clearArea(U.n.x+f.dx*8.6,U.n.z+f.dz*8.6,5.6);acts.push({t:6.5,f:un});cut.push(un);fx('shake',.8);fx('hitstop',.1);snd('boom',U.n.pos,1);snd('thud',U.n.pos,.8);G.input.rumble&&G.input.rumble(.8,.3);if(job)job.w.play('notice')}
  const t=U.t,over=!f.on||f.o!==U.n||C.active,lift=U.hit?clamp((t-1.35)/.45,0,1):0,wob=lift>=1?sin(t*15):0;
  for(const h of L)F.bend(h.w.pos,2.4);if(U.hit&&t>.25&&!U.near){U.near=1;if(cam)closer()}
  if(U.hit){/* nothing. Then it comes up, all of it, on two pairs of little arms */f.up=(lift*lift*(3-2*lift))*1.02+wob*.05;if(lift>0&&!U.up){U.up=1;snd('creak',U.n.pos,.6,1.3);for(const h of L)fx('burst','dust',h.w.pos,{n:12,size:1.1})}}
  for(let i=L.length-1;i>=0;i--){const h=L[i],w=h.w,s=h.s,r=s.model.root;if(s.state!=='lug'||s.gone){loose(s);L.splice(i,1);continue}
   if(!U.hit){r.scale.setScalar(SIZE);const q=go(G,w,h.x,h.z,7.5,dt);if(q<.4){if(!h.st){h.st=1;w.m.play('carry');w.hop=.001}stand(w,dt);face(w,U.n.x,U.n.z,dt,14)}show(G,w,dt);if(h.st)r.rotation.x=-.35}
   else{w.pos.x=damp(w.pos.x,h.x,20,dt);w.pos.z=damp(w.pos.z,h.z,20,dt);face(w,G.camera.position.x,G.camera.position.z,dt,16);if(t<1.35){w.v=0;show(G,w,dt);const k=min(1,t/.06);r.scale.set(SIZE*(1+.7*k),SIZE*(1-.84*k),SIZE*(1+.7*k))}else{if(h.st<2){h.st=2;w.m.play('carry')}w.v=lift>=1?1.6:.2;w.tilt=sin(t*13+i*2)*.12*lift;show(G,w,dt);const k=lift;/* it puffs itself up for this */r.scale.set(SIZE*(1.7-.25*k),SIZE*(.16+1.29*k),SIZE*(1.7-.25*k));r.rotation.x=0}}}
  if(over||!L.length||U.hit&&t>f.L-.05||U.t>6){for(const h of L){h.w.m.play(null);loose(h.s);if(!C.active){h.s.model.play('cheer');h.s.vy=4.5}}if(U.hit&&!C.active)fx('burst','star',v.set(U.n.x+f.dx*6,U.n.y+1.6,U.n.z+f.dz*6),{n:18,color:'#ffe9a0'});U=null}}

 /* ---------- who does it ---------- */
 /* the one that walks with you, unless another is better at it */
 function best(n){let b=null,s=-1;const l=G.party.lead;for(const q of[l,...G.party.list])if(q&&q.hp>0){const k=fieldAt(q.sp,n.kind);if(k>s){s=k;b=q}}return b?{b,s,lead:b===l}:null}
 /* who steps out for it and goes back afterwards */
 function guest(b){const w={data:b,pos:V(),yaw:P.yaw,model:G.creatures.make(b.sp,{}),guest:1,side0:0,speed:0,k:0,squash:0,get radius(){return w.model.radius||.45},get height(){return w.model.height||1},play:n=>w.model.play(n)};let ok=false;for(const a of[-1.3,-1.8,1.3,1.8,-.8,.8,2.6]){const x=P.pos.x+sin(P.yaw+a)*(1.3+w.radius),z=P.pos.z+cos(P.yaw+a)*(1.3+w.radius);if(!ok&&(!G.world.free||G.world.free(x,z,w.radius*.6))&&Math.abs(Y(x,z)-P.pos.y)<1.6){w.pos.set(x,Y(x,z),z);ok=true}}if(!ok)w.pos.copy(P.pos);
  w.step=(tx,tz,vv,dt)=>{const dx=tx-w.pos.x,dz=tz-w.pos.z,d=hypot(dx,dz);if(d<.05)return d;C.steer(w,dx/d,dz/d);const m=min(d,vv*dt);v.set(w.pos.x+C.dx*m,w.pos.y,w.pos.z+C.dz*m);C.collide(v,w.radius*.7);w.pos.x=v.x;w.pos.z=v.z;if(!w.lock)w.yaw+=clamp(angDiff(w.yaw,atan2(C.dx,C.dz)),-10*dt,10*dt);return d};
  flash(w,true);snd('sendout',w.pos);return w}
 const flash=(w,out)=>{const c=TYPES[sp(w.data.sp).t[0]].l;fx('burst','light',v.set(w.pos.x,w.pos.y+w.height*.5,w.pos.z),{color:c,n:26,size:1.1});fx('ring',v.set(w.pos.x,w.pos.y+.1,w.pos.z),{color:c,r:1.8,t:.45});fx('beam',out?u.set(P.pos.x,P.pos.y+1.1,P.pos.z):u.set(w.pos.x,w.pos.y+.6,w.pos.z),out?v.set(w.pos.x,w.pos.y+.5,w.pos.z):v.set(P.pos.x,P.pos.y+1.1,P.pos.z),{color:'#fff0b0',t:.35})};
 function guestT(w,dt,ox,oz){const m=w.model,wt=C.water(w.pos.x,w.pos.z);let y=C.ground(w.pos.x,w.pos.z,w.pos.y+1.2),air=false,swim=false;if(wt!==null&&wt>y+.35){if(talentOf(w.data.sp)==='GLIDE'){y=wt+.7;air=true}else if(wt-y>w.height*.45){y=wt-w.height*.45;swim=true}}w.pos.y=Math.abs(y-w.pos.y)>2?y:damp(w.pos.y,y,13,dt);w.speed=damp(w.speed,min(12,hypot(w.pos.x-ox,w.pos.z-oz)/max(dt,1e-3)),12,dt);w.k=min(1,w.k+dt*3.2);const k=w.k<.7?w.k/.7*1.12:1.12-(w.k-.7)*.4;m.root.scale.setScalar(max(.01,k));m.root.position.copy(w.pos);m.root.position.y+=w.lift||0;m.root.rotation.y=w.yaw;m.setMove(w.speed<.15?0:w.speed,{air,swim});m.update(dt)}
 function send(n,b,keep){b=b||(best(n)||{}).b;if(!n||!b||!n.alive||C.active||P.bonded)return false;if(job){if(job.n===n||next.some(q=>q.n===n))return false;if(next.length>2)next.pop();next.push({n,b,s:fieldAt(b.sp,n.kind)});offer=null;snd('tick',P.pos,.6);return true}const lead=b===G.party.lead&&A.out&&A.data===b;if(!lead&&b===G.party.lead){if(keep)goHome(keep);return false}const s=fieldAt(b.sp,n.kind),w=lead?A:keep||guest(b),way=DO[fieldWay(b.sp,n.kind)]||DO.NONE,tok={dead:false,auto:true,far:FAR+4},stream=!!way.stream,lean=n.kind==='tree'&&s>1&&w.height>TALL&&!stream;
  job={n,b,w,lead,s,way,tok,stream,lean,st:'go',t:0,hit:.35,sink:0,tries:0,ph:0,pt:0,x:0,z:0,last:0};const r=n.r+w.radius*(lean?.62:.85)+(stream?.9:.22),a0=atan2(P.pos.x-n.x,P.pos.z-n.z),c=G.camera.position,seen=(x,z)=>atan2(x-c.x,z-c.z),aw=seen(P.pos.x,P.pos.z),an=seen(n.x,n.z),dn=hypot(n.x-c.x,n.z-c.z);/* where you see it at work: not behind Will, not behind what it works on */
  let got=false,bs=-1e9;for(let i=0;i<16;i++){const a=a0+i*.3927,x=n.x+sin(a)*r,z=n.z+cos(a)*r;if(Math.abs(Y(x,z)-n.y)>(n.big?2.4:1.7))continue;if(G.world.free&&!G.world.free(x+sin(a)*.08,z+cos(a)*.08,w.radius*.45)||off(P.pos,{x,z})<w.radius+.55)continue;const D=hypot(x-c.x,z-c.z),wide=(w.radius+.3)/D,q=seen(x,z);
   const at=min(1,Math.abs(angDiff(aw,q))/wide)*3-(D>dn+.3*n.r?max(0,1-Math.abs(angDiff(an,q))/(wide+n.r/dn*.7))*4:0)-off(w.pos,{x,z})*.28;if(at>bs){bs=at;job.x=x;job.z=z;got=true}}if(!got){job.x=n.x+sin(a0)*r;job.z=n.z+cos(a0)*r}
  job.way0=off(w.pos,job);if(lead)A.busy=tok;if(job.way0<7)w.play(s?'happy':'tilt');snd('whistle',P.pos,.35);offer=null;return true}
 const goHome=w=>{flash(w,false);snd('recall',w.pos);w.model.dispose()};
 /* that one is done: on to the next he asked for, or home */
 function finish(){const j=job;let q=null;while(next.length&&!q){q=next.shift();if(!q.n.alive||q.n.hidden||q.b.hp<=0||off(q.n,P.pos)>FAR-4)q=null}if(!q){stop();return}const keep=!j.lead&&q.b===j.b?j.w:null,rest=next;next=[];if(keep){job=null;keep.lift=0}else stop(1);next=rest;if(!send(q.n,q.b,keep))next=[]}
 function stop(more){if(!more)next=[];const j=job;if(!j)return;job=null;j.tok.dead=true;j.w.lift=0;if(j.lead){if(A.busy===j.tok)A.busy=null;if(off(A.pos,P.pos)>12)A.roam=G.time+10;if(A.out&&A.model&&(A.model.clip==='lean'||A.model.clip==='b_dig'))A.model.play('')}else goHome(j.w)}
 const play=(w,L)=>{for(const c of L)if(w.play(c))return};
 function swing(j){const{n,w,way:W,s}=j;j.last++;const d=off(w.pos,n)||1,ux=(n.x-w.pos.x)/d,uz=(n.z-w.pos.z)/d;
  if(!j.lean||j.last===1)play(w,j.lean?['lean']:W.c);
  const boom=(k,q)=>{const e=max(.3,d-n.r*.75);v.set(w.pos.x+ux*(w.radius*.9+(e-w.radius*.9)*k),W.stream?w.pos.y+w.height*.62*(1-k)+1.05*k:n.y+(n.kind==='tree'?1:.6),w.pos.z+uz*(w.radius*.9+(e-w.radius*.9)*k));fx('burst',W.b,v,{n:q,size:.55+.16*s+(n.big?.3:0)})};
  if(W.stream)for(let i=0;i<4;i++)after(W.at+i*.12,()=>{if(job===j)boom(i/3,3+s*2)});
  after(j.lean?.75:W.at+(W.stream?.42:0),()=>{if(job!==j||!n.alive)return;if(!W.stream)boom(1,4+s*3);snd(j.lean?'creak':W.s,w.pos,j.lean?.35:.28+.08*s,j.lean?.9+R()*.3:undefined);if(s>2)fx('shake',.07);blow(n,j.b.sp,{pos:w.pos});if(!n.alive)done(j)})}
 /* NO IDEA HOW. It steps back, thinks, and runs at it head first; it flies off it backwards, once round, and has to sit for a moment. The second time it misses. true: that was that */
 function fool(j,dt,a){const{n,w}=j,s=sin(a),c=cos(a),miss=j.tries===1&&!n.big;j.pt+=dt;const next=(p,clip)=>{j.ph=p;j.pt=0;if(clip)w.play(clip)};
  if(j.ph===0){const k=j.kx===undefined?(G.world.free&&!G.world.free(j.x-s*2,j.z-c*2,w.radius*.6)?.7:2):j.kx;j.kx=k;w.lock=1;const d=w.step(j.x-s*k,j.z-c*k,3.6,dt);w.lock=0;w.yaw+=angDiff(w.yaw,a)*(1-Math.exp(-9*dt));if(d<.15||j.pt>.9)next(1,'windup')}
  else if(j.ph===1){w.yaw+=angDiff(w.yaw,a+(miss?.42:0))*(1-Math.exp(-12*dt));if(j.pt>.5){next(2,'attack');snd('charge',w.pos,.35,1.5);fx('burst','dust',w.pos,{n:7,size:.7})}}
  else if(j.ph===2){if(miss){const d=w.step(n.x+c*(n.r+w.radius+.35)+s*2.4,n.z-s*(n.r+w.radius+.35)+c*2.4,10,dt);if(d<.3||j.pt>.6)next(5,'look');return false}const d=w.step(j.x+s*.12,j.z+c*.12,11,dt);if(d<.3||j.pt>.45){next(3,'hurt');j.a=a;const y=w.pos.y+w.height*.7;v.set(w.pos.x+s*w.radius,y,w.pos.z+c*w.radius);fx('burst','star',v,{n:8,size:.7});snd(n.kind==='tree'?'thud':'bounce',w.pos,.6);if(j.b.hp>3){j.b.hp-=1;fx('number',v.setY(y+.7),'-1','#ff7060')}if(n.big)F.hitNode(n,0,{crew:1,pos:w.pos});else{blow(n,j.b.sp,{pos:w.pos});if(!n.alive){j.ph=6;done(j)}}}}
  else if(j.ph===3){const k=min(1,j.pt/.52);v.set(w.pos.x-sin(j.a)*dt*3,w.pos.y,w.pos.z-cos(j.a)*dt*3);C.collide(v,w.radius*.7);w.pos.x=v.x;w.pos.z=v.z;w.lift=sin(k*PI)*.85;j.spin=-k*PI*2;if(k>=1){j.spin=w.lift=0;j.tries++;fx('burst','dust',w.pos,{n:9,size:.9});snd('thud',w.pos,.4,1.4);next(4,'tilt')}}
  else if(j.ph===4){if((j.st4=(j.st4||0)-dt)<0){j.st4=.3;fx('burst','star',v.copy(w.pos).setY(w.pos.y+w.height+.2),{n:2,size:.45})}if(j.pt>.62){j.st4=0;if(n.big&&j.tries>1){G.ui.toast(name(j.b)+' gives up. This one wants somebody who is good at '+(n.kind==='tree'?'trees':n.kind==='rock'?'rocks':'digging')+'.',{sp:j.b.sp});finish();return true}next(0,'notice')}}
  else if(j.ph===5&&j.pt>.95){j.tries++;next(0,'notice')}
  return false}
 function done(j){j.st='done';j.t=0;const n=j.n,w=j.w;if(!j.s&&n.kind==='tree'&&!n.big){/* it stands exactly where it falls */after(.82,()=>{if(job!==j)return;j.flat=1;snd('thud',w.pos,.6);fx('burst','star',v.copy(w.pos).setY(w.pos.y+.5),{n:9});if(j.b.hp>4)j.b.hp-=2})}else after(j.lean?.05:.2,()=>{if(job===j){if(w.model&&w.model.clip==='lean')w.play('');w.play('happy');if(j.s>1)fx('burst','note',v.copy(w.pos).setY(w.pos.y+w.height+.1),{n:1,size:.7})}})}
 const acts=[],after=(t,f)=>acts.push({t,f});
 function work(dt){const j=job;if(!j)return;const{n,w}=j,ox=w.pos.x,oz=w.pos.z;if(j.lead&&(A.busy!==j.tok||!A.out||A.data!==j.b||G.party.lead!==j.b)||j.b.hp<=0||P.bonded||P.dead||C.active||G.input.pressed('whistle')||j.st!=='done'&&!n.alive||off(P.pos,n)-n.r>FAR){stop();return}
  j.t+=dt;if(j.st==='go'){const d=w.step(j.x,j.z,clamp(off(w.pos,j)*3,2.5,j.way0>9?10.5:8.5),dt);if(j.near===undefined||d<j.near-.3){j.near=d;j.jam=0}else j.jam=(j.jam||0)+dt;if(d<.16||j.jam>1&&d<1.1){j.st='at';j.t=0}/* it can see it and cannot get round whatever that is: then it is light for a moment */else if(j.jam>1.7){flash(w,true);w.pos.x=j.x;w.pos.z=j.z;w.pos.y=Y(j.x,j.z);flash(w,true);j.st='at';j.t=0}}
  else{const a=atan2(n.x-w.pos.x,n.z-w.pos.z);if(j.st==='at'){if(!j.s){if(fool(j,dt,a))return}
    else{/* a big one only leans on it: its side to the trunk */w.yaw+=angDiff(w.yaw,a+(j.lean?LEANS:0))*(1-Math.exp(-11*dt));if((j.hit-=dt)<=0){j.hit=EVERY[j.s]*(.92+R()*.16);swing(j)}}}
   else{if(!j.flat&&!n.big)w.yaw+=angDiff(w.yaw,atan2(P.pos.x-w.pos.x,P.pos.z-w.pos.z))*(1-Math.exp(-6*dt));else if(n.big&&n.fall)w.yaw+=angDiff(w.yaw,atan2(n.x+n.fall.dx*8-w.pos.x,n.z+n.fall.dz*8-w.pos.z))*(1-Math.exp(-6*dt));if(j.t>(n.big&&n.kind==='tree'?6.6:j.flat?2.4:next.length?.9:j.lead?1.3:1.7)){finish();return}}}
  j.sink=damp(j.sink,j.way===DO.DIG&&j.st==='at'?.1*w.height:0,6,dt);
  if(!j.lead)guestT(w,dt,ox,oz);const r=w.model&&w.model.root;if(!r)return;if(j.sink>.01)r.position.y-=j.sink;if(j.spin){/* once round its own middle */const h=w.height*.5,z=j.spin;r.rotation.order='YXZ';r.rotation.x=z;const q=sin(z)*h;r.position.x-=sin(w.yaw)*q;r.position.y+=h*(1-cos(z));r.position.z-=cos(w.yaw)*q}else if(!j.lead)r.rotation.x=0;
  if(j.flat){/* flat as a leaf, a moment to think about it, and up again */const t=j.flat+=dt,k=t<1.95?.14:t<2.25?.14+(t-1.95)/.3*1.12:max(1,1.26-(t-2.25)*1.5);r.scale.set(1/Math.sqrt(k)*.9+.1,k,1/Math.sqrt(k)*.9+.1);if(t>1.95&&!j.up){j.up=1;w.play('hurt')}}}
 const LEANS=PI/2;

 /* ---------- what USE would do here ---------- */
 const may=()=>G.playing&&!P.bonded&&!P.dead&&!P.frozen&&P.grounded&&!P.swimming&&!C.active&&!G.battle.guardian&&!(G.guardians&&G.guardians.event&&G.guardians.event.kind!=='sign')&&!!G.party.lead&&P.pos.x<900&&!(G.story&&G.story.busy)&&!(G.asks&&G.asks.busy)&&!P.picture&&!(S.item&&S.item());
 function look(dt){if((tick-=dt)>0)return;tick=.1;const was=offer;offer=null;if(!may()){stood=0;cand=null;return}if(P.aim.ready||P.sneaking){stood=0;cand=null;aimed(was);return}const taken=n=>job&&job.n===n||next.some(q=>q.n===n);const vv=hypot(P.vel.x,P.vel.z);if(vv>(was?5.4:4.2)){stood=0;cand=null;return}
  const ahead=(n,k)=>{const dx=n.x-P.pos.x,dz=n.z-P.pos.z,d=hypot(dx,dz)||1;return(dx*sin(P.yaw)+dz*cos(P.yaw))/d>k};let n=null,bd=1e9;const fits=o=>!taken(o)&&o.alive&&!o.hidden&&Math.abs(o.y-P.pos.y)<4;
  for(const o of bigs)if(fits(o)){const d=off(o,P.pos)-o.r;if(d<(was&&was.n===o?4:3.2)&&ahead(o,.1)){n=o;bd=-9}}
  if(!n){const q=was&&!was.n.big&&fits(was.n)&&off(was.n,P.pos)-was.n.r<2.4&&ahead(was.n,.1)?was.n:null;if(q)n=q;else for(const k of['tree','rock','ore']){const o=F.nearestNode(P.pos,k,3.6);if(!o||small(o)||o.big||!fits(o)||!ahead(o,.45))continue;const d=off(o,P.pos)-o.r;if(d<1.9&&d<bd){bd=d;n=o}}}
  if(!n){stood=0;afar(was,taken);return}cand=null;offer=offerOf(was,n,0);if(!offer)return;
  stood=vv<1?stood+.1:0;if(stood>.6&&!G.save.d.flags.sendTold&&!(G.ui&&(G.ui.talking||G.ui.meeting))&&!(G.joins&&G.joins.busy)&&!(G.tales&&G.tales.now)&&!(G.voice&&G.voice.busy)){const q=ORDER.indexOf(G.save.d.quest);if(q<0||q===3||q===6){G.save.d.flags.sendTold=1;stood=0;G.ui.say(...TEACH)}}}
 const same=(was,n,how)=>was&&was.n===n&&was.how===how&&was.b.hp>0&&was.lead===(was.b===G.party.lead);
 /* how: 0 he stands at it, 1 he looks at it, 2 he aims a throw at it */
 function offerOf(was,n,how){o.r=off(n,P.pos)+1.5;if(same(was,n,how))return was;const b=best(n);if(!b)return null;const no=how&&!far.reach(b.b.sp,b.lead&&A.out?A.pos:P.pos,b.lead&&A.out?A.radius:.5,n);return{n,...b,how,no,quiet:no,l:no?name(b.b)+' cannot get there':'Send '+name(b.b)+(b.s?/* never the arrows alone on a line */'\u00a0'+'>'.repeat(b.s):' (no idea how)')}}
 function aimed(was){const n=P.aim.active&&P.aim.target;if(n&&RES[n.kind]&&n.alive&&!n.hidden&&!n.home&&!(job&&job.n===n)&&!next.some(q=>q.n===n))offer=offerOf(was,n,2)}
 /* you look at it. It has to be the one for a fifth of a second before it is, and it may be gone for a third of one. Not while you whirl round, not over the walls of Sunkeep, and not while you are turned to your buddy: that is for stroking */
 function afar(was,taken){const w=was&&was.how===1?was:null,turn=Math.abs(angDiff(yaw0,P.camYaw))/.1;yaw0=P.camYaw;calm=turn>.06||hypot(P.vel.x,P.vel.z)>.3?0:calm+.1;const keep=()=>{if(w&&w.n.alive&&!w.n.hidden&&!taken(w.n)&&(lostT+=.1)<.35)offer=offerOf(was,w.n,1)};if(hypot(P.pos.x,P.pos.z+40)<46)return;if(turn>1.6){cand=null;return keep()}
  /* nothing has moved for three seconds, not even the picture: then it is time for the one beside him */if(calm>3&&A.stroke&&A.stroke.offered){cand=null;return}
  if(!job&&A.out&&A.model){const dx=A.pos.x-P.pos.x,dz=A.pos.z-P.pos.z,d=hypot(dx,dz)||1;if(d<2.7+A.radius&&(dx*sin(P.yaw)+dz*cos(P.yaw))/d>.6&&hypot(P.vel.x,P.vel.z)<.3){cand=null;return}}
  const n=far.pick(w&&w.n,q=>!taken(q));if(!n){cand=null;return keep()}lostT=0;if(w&&w.n===n){cand=null;offer=offerOf(was,n,1);return}if(cand===n)candT+=.1;else{cand=n;candT=0}if(candT>=.19){cand=null;offer=offerOf(was,n,1)}else if(w&&w.n.alive&&!w.n.hidden&&!taken(w.n))offer=offerOf(was,w.n,1)}
 const list=[];function marks(){list.length=0;if(offer&&offer.how===1&&G.interact.now===o){offer.k='now';list.push(offer)}if(job&&job.far&&job.st==='go'){job.k='go';list.push(job)}for(const q of next){q.k='next';list.push(q)}far.draw(list)}
 const o={get quiet(){return!!(offer&&offer.no)},pos:()=>offer&&offer.n.pos,r:4,anyY:true,/* everybody and everything else comes first, but for stroking: for that you look at your buddy, for this at the tree */pri:-60,when:()=>!!offer&&offer.n.alive&&may(),label:()=>offer?offer.l:'',fn:()=>{const q=offer;if(!q)return;if(q.no){snd('deny',P.pos,.6);if(q.lead&&!A.busy)A.play('tilt');return}if(q.how===2)P.aim.cancel();if(send(q.n,q.b)&&job&&job.n===q.n)job.far=q.how>0}};G.interact.add(o);

 /* ---------- sprouts at it ---------- */
 function sprout(n,dmg,s){/* somebody big is at it: they help, and the last blow is his */if(job&&job.n===n&&RES[n.kind]&&!n.home){const q=max(0,min(dmg*(n.big?.1:early()||n.young?.5:SLOW*2),n.hp-.05));return F.hitNode(n,q,{crew:1,raw:1,giant:n.big,pos:s.pos})}if(n.big)return F.hitNode(n,0,s);if(n.home||early()||!RES[n.kind])return F.hitNode(n,dmg,s);const q=F.hitNode(n,n.young?dmg:dmg*SLOW,{raw:!n.young,n:LITTLE[n.kind],pos:s.pos,sprout:s});/* and the PEB who only helped has nothing in the other hand */if(q)q.less=1;return q}
 const tries=n=>job&&job.n===n?60:n.big?5:small(n)||early()?11:60;

 /* ---------- every frame, and the save ---------- */
 function days(){const d=G.sky.day;if(d===day)return;day=d;for(const k in downs)if(d-downs[k]>=DAYS){const n=bigs.find(n=>n.big==k);delete downs[k];if(n&&!n.alive)F.setBig(n,true)}}
 G.on('waited',()=>{/* hours only waited away bring nothing */const d=G.sky.day-day;if(d>0)for(const k in downs)downs[k]+=d;day=G.sky.day});
 const owe=()=>{const q={};for(const L of[pieces,hold])for(const p of L)q[p.k]=(q[p.k]||0)+p.n;return q};
 function clear(){for(const a of acts)if(cut.includes(a.f))a.f();cut.length=0;if(job){const j=job;job=null;j.tok.dead=true;if(j.lead){if(A.busy===j.tok)A.busy=null}else j.w.model.dispose()}U=null;next=[];cand=null;if(cam){cam=null;P.shot(null,0)}for(const L of[pieces,hold,later,flights,acts])L.length=0;offer=null;stood=0;for(const n of bigs)n.paid=n.off0=0}
 G.on('saving',d=>{d.gather={owe:owe(),big:{...downs}}});G.on('newgame',()=>{clear();downs={};day=G.sky.day});
 G.on('loaded',()=>{clear();const d=G.save.d,g=d.gather&&typeof d.gather==='object'?d.gather:{},w=g.owe&&typeof g.owe==='object'?g.owe:{};for(const k in w)if(d.res[k]!==undefined&&w[k]>0)d.res[k]+=floor(w[k]);d.gather={owe:{},big:{}};downs={};day=d.day||G.sky.day;for(const k in g.big||{}){const n=bigs.find(n=>n.big==k);if(n&&typeof g.big[k]==='number'&&day-g.big[k]<DAYS){downs[k]=g.big[k];F.setBig(n,false)}}});
 let props=false;
 const T={get offer(){return offer},get job(){return job},get next(){return next},far,get focus(){return job?job.n:offer&&offer.n},pieces,bigs,book,send,stop,blow,smash,sprout,tries,best,small,early,get downs(){return downs},get under(){return U},owe,
  update(dt){if(G.mode==='title'||G.mode==='menu')return;if(!props&&loads()){props=true;Object.assign(loads().PROP,PROPS)}
   if(G.playing){for(const L of[acts,later])for(let i=0;i<L.length;i++)if((L[i].t-=dt)<=0){const f=L.splice(i--,1)[0].f;f()}look(dt);work(dt);underT(dt);days()}else if(job&&!job.lead)guestT(job.w,dt,job.w.pos.x,job.w.pos.z);
   marks();camT(dt);lying(dt)}};return T}
