/* What makes a PEBBLIT a PEBBLIT. Each ordinary kind has one habit while it has not noticed you, and one reaction of 1 to 2 s when it does;
   after that wild.js gives it back its normal temper. BLOOMBOAR and AURICORN have neither.
   w.act 'quirk' (state roam) runs a habit, w.act 'react' (state alert) a reaction. w.qt seconds in, w.qd how long, w.qb next beat, w.qn beats so far.
   w.rocky: seconds it still passes for a stone.
   w.hopTo lifts the model for this frame, w.shutT is how long light slides off a closed TIDEBUD. */
import {THREE,part,mesh,merge,ball,cone,clamp,damp,dist2} from '../core/kit.js';
const sin=Math.sin,cos=Math.cos;
/* K: what wild.js lends: list, go, stop, face, anim, bolt, aid, doze, blocked, talk, fx, snd */
export function createQuirks(G,K){const R=Math.random,v=new THREE.Vector3(),{stop,face,anim,fx,snd}=K;
 const close=w=>w.near&&w.d<48;
 /* a point on the buddy: f metres ahead, u of its height up */
 const at=(w,f,u)=>v.set(w.pos.x+sin(w.yaw)*f,w.pos.y+w.height*u,w.pos.z+cos(w.yaw)*f);
 /* true once every `every` seconds */
 const beat=(w,dt,every)=>{w.qb-=dt;if(w.qb>0)return false;w.qb+=every;if(w.qb<0)w.qb=every;w.qn++;return true};
 const once=(w,n)=>{if(w.qs>=n)return false;w.qs=n;return true}; /* step n of a reaction, the first time it is reached */
 const play=(w,a,b)=>{const t=w.model.play(a)||(b?w.model.play(b):0);w.animT=9;return t};
 const puff=(w,kind,f,u,n,color,size)=>{if(close(w))fx('burst',kind,at(w,f,u),{n,color,size})};

 /* ---- petals a CLOVERIMP drops. One mesh each, six at most, gone after a while ---- */
 const petals=[];let petalGeo=null;
 function petal(x,z){if(!petalGeo)petalGeo=merge([0,1,2,3].map(i=>part(ball(.13,1),i%2?'#ff9ed0':'#ffc4e2',{p:[sin(i*1.571)*.13,.06,cos(i*1.571)*.13],s:[1,.38,1]})).concat(part(ball(.07,1),'#ffe27a',{p:[0,.1,0]})));
  let p=petals.find(q=>q.t<=0);if(!p){if(petals.length>=6)return;p={t:0,vy:0,y:0,m:mesh(petalGeo)};p.m.castShadow=false;petals.push(p);G.scene.add(p.m)}
  p.t=45;p.x=x;p.z=z;p.g=G.world.groundAt?G.world.groundAt(x,z,G.world.heightAt(x,z)+1.5):G.world.heightAt(x,z);p.y=p.g+.7;p.vy=3;p.m.visible=true}
 function petalUpdate(dt){for(const p of petals){if(p.t<=0)continue;p.t-=dt;p.vy-=9*dt;p.y+=p.vy*dt;if(p.y<p.g+.12){p.y=p.g+.12;p.vy=0}const q=G.player.pos,got=p.vy===0&&Math.abs(q.x-p.x)<1.5&&Math.abs(q.z-p.z)<1.5&&Math.abs(q.y-p.y)<2;
   if(got){G.save.give('petal',1);fx('burst','petal',p.m.position,{n:6});snd('pick',p.m.position);p.t=0}p.m.position.set(p.x,p.y+(p.vy?0:.06*sin(G.time*3+p.x)),p.z);p.m.rotation.y+=dt*1.6;p.m.scale.setScalar(1.15*Math.min(1,p.t));p.m.visible=p.t>0}}

 /* ---- shells: the closed bud round a TIDEBUD, and the stone a PEBBLIT or a BOULDERHOUND makes of itself. Four of each at most ---- */
 const shells=[],GEO={};
 function budGeo(){const g=ball(1,3).toNonIndexed(),P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),a=Math.atan2(x,z),up=Math.max(0,y),fold=1+.085*Math.abs(sin(a*2.5+up*1.1)),n=(1-.72*up*up*up)*fold;P.setXYZ(i,x*n,(y>0?y*1.42:y*.92)+.86,z*n)}g.computeVertexNormals();
  return merge([part(g,(x,y,z)=>{const f=Math.abs(sin(Math.atan2(x,z)*2.5+Math.max(0,(y-.86)/1.42)*1.1));return y<.42?(f>.35?'#58c048':'#3a8a34'):f<.2?'#1f5a9c':y>1.9?'#d8f2fc':y>1.35?'#7cc0f6':'#48a0f0'}),...[0,1,2,3,4].map(i=>part(cone(.3,.62,5),'#4cae40',{p:[sin(i*1.2566)*.9,.3,cos(i*1.2566)*.9],r:[.5*cos(i*1.2566),0,-.5*sin(i*1.2566)],s:[1,1,.5]}))])}
 /* a lump of hillside, flat-faced, still a bit stained by the dark at the foot */
 function rockGeo(){const lump=(d,k,q)=>{const g=ball(1,d).toNonIndexed(),P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),n=1+k*sin(x*4.1+q)*cos(z*3.7-q)+k*.7*sin(y*5.3+q*2);P.setXYZ(i,x*n,Math.min(y*n,.86),z*n)}g.computeVertexNormals();return g};
  const col=(x,y,z,nx,ny)=>y<.16?'#5a5070':ny>.72?'#b9c2cf':ny>.2?'#98a0b0':'#7a8394';return merge([part(lump(1,.13,1.3),col,{p:[0,.52,0],s:[1,.98,1.12]}),part(lump(1,.15,4.1),col,{p:[.72,.2,.52],s:.42,r:[0,1,0]}),part(lump(0,.1,2.2),col,{p:[-.7,.16,-.66],s:.36}),part(ball(.3,1),'#7fb85a',{p:[-.3,1.33,-.12],s:[1.5,.36,1.2]}),part(ball(.2,1),'#6ca84a',{p:[.3,1.32,.3],s:[1.3,.36,1]})])}
 function shell(w,k){if(w.shell)return;let b=shells.find(q=>!q.w&&q.k===k);if(!b){if(shells.filter(q=>q.k===k).length>=4)return;b={k,w:null,t:0,s:0,hit:0,m:mesh(GEO[k]||(GEO[k]=k==='bud'?budGeo():rockGeo()))};shells.push(b);G.scene.add(b.m)}b.w=w;b.t=b.s=b.hit=0;b.m.visible=true;w.shell=b}
 function shellUpdate(dt){for(const b of shells){const w=b.w;if(!w)continue;b.t+=dt;const rock=b.k==='rock';if(rock)w.rocky-=dt;const open=w.gone||w.state==='calm'||!(rock?w.rocky>0:w.shutT>0);if(open&&rock){b.s=0;if(b.t>.2){puff(w,'rock',0,.4,12);puff(w,'dust',0,.25,8,'#b8b0a8')}}
   b.s=damp(b.s,open?0:1,open?16:13,dt);if(open&&b.s<.08){b.w=null;b.m.visible=false;w.shell=null;continue}
   b.hit=Math.max(0,b.hit-dt*4);const j=b.hit*sin(b.t*50)*.12+(rock&&w.qs===2?.05*sin(b.t*46):0),q=1+.12*Math.exp(-b.t*5)*sin(b.t*22),k=w.radius*(rock?1.24:1.18)*b.s*(2-q);b.m.position.copy(w.pos);b.m.position.y-=.05;b.m.rotation.set(j,w.yaw+(rock?.4:(1-b.s)*1.6),j);b.m.scale.set(k,w.height*(rock?.56+.013*sin(b.t*2.4):.56)*b.s*q,k*(rock?1.15:1))}}

 /* ---- habits: w stands where it is unless the habit moves it ---- */
 const H={
  PEBBLIT(w,dt){stop(w,dt);anim(w,'dig',1.7);if(beat(w,dt,.26)){puff(w,'dust',-.45,.12,3,'#a8855c',.8);if(w.qn%3===0)puff(w,'rock',-.4,.2,2);if(w.qn%6===1&&w.d<22)snd('dig',w.pos,.3)}},
  VOLTHARE(w,dt){stop(w,dt);anim(w,'thump',1.1);if(beat(w,dt,1.1)&&w.qn>1&&close(w)){fx('ring',w.pos,{color:'#ffe970',r:1.9,t:.4});puff(w,'dust',-.4,.05,4);snd('thud',w.pos,.35)}},
  MELONKIN(w,dt){stop(w,dt);anim(w,'duck',2.7);if(beat(w,dt,2.7))puff(w,'leaf',0,.5,6)},
  DRIZZLET(w,dt){stop(w,dt);anim(w,'hopspin',1.05);if(beat(w,dt,1.05)&&w.qn>1)puff(w,'water',0,.5,8,null,.8);if(w.qn%2)w.hopTo=.12},
  CINDERCAP(w,dt){stop(w,dt);anim(w,'puff',1.5);if(beat(w,dt,1.5)&&w.qn>1){puff(w,'puff',0,1.05,5,'#f0dcc8',.75);puff(w,'spark',0,1,4,'#ffb040',.6);if(w.d<22)snd('puff',w.pos,.3)}},
  FERNFANG(w,dt){const k=w.qt%3.4;if(k<1.95){stop(w,dt);anim(w,'sniff',1.9);if(beat(w,dt,.65))puff(w,'dust',.5,.08,2,'#cfe8b0',.5)}else{w.qb=.4;w.animT=0;const a=w.yaw0+sin(w.qt*1.3)*.9;K.go(w,w.pos.x+sin(a)*3,w.pos.z+cos(a)*3,1.5,dt)}},
  LANTERNWISP(w,dt){stop(w,dt);anim(w,'raise',2.5);if(beat(w,dt,1.25)&&w.qn%2===0&&close(w)){puff(w,'light',.25,1.05,5,'#ffe9a0',.8);fx('ring',w.pos,{color:'#ffe9a8',r:2.2,t:.8})}},
  CLOVERIMP(w,dt){stop(w,dt);const k=w.qt%3.6;if(k<1.7){anim(w,'scratch',1.6);if(beat(w,dt,.5))puff(w,'leaf',.35,.1,2,'#7cc84a',.7)}else if(k<2.5){w.qb=.1;w.animT=Math.min(w.animT,0);anim(w,'look',.75)}else{if(w.animT<=0&&beat(w,dt,.1))puff(w,'petal',.1,1,6);anim(w,'hopspin',1.05)}},
  ZIPWIG(w,dt){stop(w,dt);anim(w,'buzz',1.25);const k=w.qt%2.5;w.hopTo=k<1.9?.5+.12*sin(w.qt*9):0;if(k<1.9)w.yaw+=dt*2.6;if(beat(w,dt,.3)&&k<1.9)puff(w,'spark',0,.6,3,'#ffe850',.5);if(w.qn%8===1&&w.d<18&&w.qb>.29)snd('zap',w.pos,.12)},
  TIDEBUD(w,dt){stop(w,dt);const k=w.qt%3;if(k<1.95)anim(w,'stretch',1.9);else{w.animT=Math.min(w.animT,.2);anim(w,'hopspin',1)}if(beat(w,dt,1))puff(w,'water',0,1,5,'#b8ecff',.7)},
  /* flat out, like something that rolled down the hill. It means it, until you are 6 m away */
  BOULDERHOUND(w,dt){stop(w,dt);if(once(w,1)){w.still=play(w,'curl')?1:play(w,'sleep')?1:0;puff(w,'dust',0,.1,8,'#a8a090');if(close(w))snd('thud',w.pos,.3)}w.animT=1;if(w.qt>w.qd-1.05){if(once(w,2))w.model.play('shakeoff')}else{w.rocky=.35;shell(w,'rock')}}};
 /* seconds a habit goes on, and how likely it is when a buddy wonders what to do next */
 const LONG={BOULDERHOUND:[11,7],VOLTHARE:[4.4,1.1],MELONKIN:[5.4,2.7],FERNFANG:[6.8,0],CLOVERIMP:[7.2,0],TIDEBUD:[6,0],ZIPWIG:[5,2.5]},LIKES={BOULDERHOUND:.8,MAGMOSS:.4};

 /* ---- reactions: true when it is over ---- */
 const E={
  PEBBLIT(w,dt){stop(w,dt);if(once(w,1)){play(w,'curl','sleep');puff(w,'dust',0,.15,9,'#a8a090');if(close(w))snd('crack',w.pos,.35)}if(w.qt<1.95){w.rocky=.2;shell(w,'rock')}if(w.qt>1.5)once(w,2);return w.qt>2.05},
  VOLTHARE(w,dt){stop(w,dt);if(once(w,1)){play(w,'thump','notice')}if(w.qt>.45&&once(w,2)){fx('ring',w.pos,{color:'#ffe23a',r:10,t:.5});fx('ring',w.pos,{color:'#fff6b0',r:3.4,t:.35});puff(w,'spark',0,.1,14,'#ffe850');snd('boom',w.pos,.5);for(const o of K.list)if(o!==w&&o.fam===w.fam&&!o.guardian&&(o.state==='roam'||o.state==='sleep'||o.state==='eat')&&dist2(o.pos,w.pos)<10)K.bolt(o)}return w.qt>.95},
  /* a melon. Just a melon. Move and it runs; stand still for 3 s and it has a look, and is easier to reach while it does */
  MELONKIN(w,dt){stop(w,dt);const P=G.player,mv=Math.hypot(P.vel.x,P.vel.z)>.9;if(w.qs<1||!w.peek&&w.animT<=7.3){if(once(w,1))puff(w,'leaf',0,.5,10);play(w,'duck');w.animT=9}
   if(w.peek){face(w,P.pos,dt,4);w.peek-=dt;if(w.peek<=0||mv&&w.peek<1.3){w.peek=0;w.soft=1;return true}return false}
   if(mv&&w.qt>1.2)return true;if(w.qt>3){w.peek=2.2;w.caught+=2;play(w,'peek','look');fx('number',at(w,0,1.5),'?','#d8ffb0');if(close(w))snd('notice',w.pos,.6)}return false},
  DRIZZLET(w,dt){const p=G.player.pos,k=(w.qt-.45)%.42;if(w.qt<.45){stop(w,dt);face(w,p,dt,9);if(once(w,1))w.model.play('notice');return false}
   if(dist2(w.pos,p)>3.2)K.go(w,p.x,p.z,5,dt);else{stop(w,dt);face(w,p,dt,8)}w.hopTo=.75*sin(k/.42*Math.PI);if(beat(w,dt,.42)){puff(w,'water',0,.05,7);if(close(w))snd('plink',w.pos,.5)}return w.qt>2},
  CINDERCAP(w,dt){stop(w,dt);face(w,G.player.pos,dt,8);if(once(w,1))play(w,'windup','puff');
   if(w.qt>.6&&once(w,2)){play(w,'attack');puff(w,'fire',.55,.55,9,null,.7);puff(w,'spark',.7,.55,14,'#ffc040');if(close(w))snd('puff',w.pos,.9)}
   if(w.qt>1.1&&once(w,3)){play(w,'attack');puff(w,'spark',.6,.5,7,'#ffc040',.7);puff(w,'puff',0,1.05,5,'#f0dcc8',.8);if(close(w))snd('puff',w.pos,.5)}return w.qt>1.6},
  FERNFANG(w,dt){stop(w,dt);face(w,G.player.pos,dt,8);if(once(w,1)){play(w,'windup');K.talk(w,'angry','growl')}if(w.qt>.55&&once(w,2)){puff(w,'leaf',0,.7,8);if(!w.called){w.called=1;K.aid(w)}}return w.qt>1.15},
  /* no. It would rather look at the hill */
  MAGMOSS(w,dt){stop(w,dt);const p=G.player.pos;v.set(2*w.pos.x-p.x,0,2*w.pos.z-p.z);face(w,v,dt,4.5);if(once(w,1))w.model.play('notice');if(w.qt>1&&once(w,2)){play(w,'dim');puff(w,'dust',0,.05,8);puff(w,'puff',-.2,1,4,'#e8d8c0',.7);if(close(w))snd('thud',w.pos,.35)}w.snub=1;return w.qt>1.9},
  LANTERNWISP(w,dt){stop(w,dt);face(w,G.player.pos,dt,5);w.hopTo=.35*Math.min(1,w.qt);if(once(w,1))play(w,'raise','notice');if(w.qt>.6&&once(w,2)){fx('ring',w.pos,{color:'#ffe9a8',r:4,t:.9});puff(w,'light',.3,1.05,10,'#ffe9a0')}return w.qt>1.5},
  CLOVERIMP(w,dt){stop(w,dt);if(once(w,1))w.model.play('notice');if(w.qt>.35&&once(w,2)){puff(w,'petal',0,.9,9);if(close(w))snd('pluck',w.pos,.5);if(!w.dropped){w.dropped=1;for(let i=0,n=R()<.5?1:2;i<n;i++)petal(w.pos.x+(R()-.5)*1.6,w.pos.z+(R()-.5)*1.6)}}return w.qt>.9},
  /* one quick lap round you, then it lands and means it */
  ZIPWIG(w,dt){const p=G.player.pos;if(once(w,1)){play(w,'buzz');w.qa=Math.atan2(w.pos.x-p.x,w.pos.z-p.z);w.qr=dist2(w.pos,p);w.qz=R()<.5?1:-1;if(close(w))snd('zap',w.pos,.4)}
   const k=Math.min(1,w.qt/1.9);w.qr+=clamp(3.5-w.qr,-13*dt,13*dt);w.qa+=w.qz*dt*3.6;const x=p.x+sin(w.qa)*w.qr,z=p.z+cos(w.qa)*w.qr;w.speed=6;w.yaw=Math.atan2(x-w.pos.x,z-w.pos.z);w.pos.x=x;w.pos.z=z;w.hopTo=1.1*sin(Math.min(1,k*1.12)*Math.PI)+.1;w.flying=k<.95;
   if(w.animT<8)play(w,'buzz');if(beat(w,dt,.07))puff(w,'spark',0,.5,2,'#ffe850',.6);if(k>=1&&(w.qt>3||!K.blocked(w,x,z))){w.flying=false;w.speed=0;return true}return false},
  TIDEBUD(w,dt){stop(w,dt);if(once(w,1)){play(w,'curl','sleep');w.shutT=2;shell(w,'bud');if(close(w))snd('shield',w.pos,.35)}if(w.qt>1.98&&once(w,2)){puff(w,'water',0,.7,14,'#b8ecff');w.model.play('notice')}return w.qt>2.35},
  BOULDERHOUND(w,dt){stop(w,dt);if(once(w,1)){play(w,'shakeoff');w.rocky=0;puff(w,'dust',0,.2,8,'#a8a090',1.2);if(close(w)){snd('crack',w.pos,.6);if(w.d<9)fx('shake',.12)}}if(w.qt>.6)face(w,G.player.pos,dt,7);return w.qt>1.15}};
 const begin=w=>{w.qt=0;w.qb=0;w.qn=0;w.qs=0;w.yaw0=w.yaw;w.animT=0;w.peek=0;w.soft=0;w.turn=0};
 return{SEE:12,/* metres: from further off a habit is too small to make out, and does not count as watched */habits:H,reactions:E,has:id=>!!H[id]||id==='MAGMOSS',reacts:id=>!!E[id],
  likes:w=>(LIKES[w.sp]||.42)*(w.d<36?1:.5),
  /* start its habit now. MAGMOSS simply nods off, wherever the sun is */
  habit(w,long){if(w.sp==='MAGMOSS'){K.doze(w);w.nap=6+R()*4;return true}if(!H[w.sp])return false;begin(w);const L=LONG[w.sp]||[4.5,1.5];w.qd=long||L[0]+R()*L[1];w.act='quirk';w.t=w.qd;w.speed*=.5;return true},
  run(w,dt){w.qt+=dt;H[w.sp](w,dt)},
  react(w){if(!E[w.sp])return false;begin(w);w.state='alert';w.act='react';w.nap=0;return true},
  step(w,dt){w.qt+=dt;return w.qt>7||!!E[w.sp](w,dt)},
  /* a sprout bounced off a closed bud */
  knock(w){if(w.shell)w.shell.hit=1},
  update(dt){petalUpdate(dt);shellUpdate(dt)},
  clear(){for(const p of petals){p.t=0;p.m.visible=false}for(const b of shells){b.w=null;b.m.visible=false}},petals,shells}}
