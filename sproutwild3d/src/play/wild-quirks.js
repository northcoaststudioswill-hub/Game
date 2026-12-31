/* What makes a PEBBLIT a PEBBLIT. Each ordinary kind has one habit while it has not noticed you, and one reaction of 1 to 2 s when it does;
   after that wild.js gives it back its normal temper. BLOOMBOAR and AURICORN have neither.
   w.act 'quirk' (state roam) runs a habit, w.act 'react' (state alert) a reaction. w.qt seconds in, w.qd how long, w.qb next beat, w.qn beats so far.
   w.rocky: seconds it still passes for a stone.
   w.roll turns the whole body over (radians, wild.js place). model.stay: where NEIGHSAYER's head waits while the rest of it is elsewhere.
   Ten more, with things of their own to put in the grass: wild-quirks-ohio.js. w.keep, w.off: it has something out, it is out of sight; tidy() puts both right.
   w.hopTo lifts the model for this frame, w.shutT is how long light slides off a closed TIDEBUD. */
import {THREE,part,mesh,merge,ball,cone,cyl,tor,box,clamp,damp,dist2} from '../core/kit.js';import {createOhio} from './wild-quirks-ohio.js';
const sin=Math.sin,cos=Math.cos;
/* K: what wild.js lends: list, go, stop, face, anim, bolt, aid, doze, blocked, inView, talk, fx, snd */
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

 /* ---- what a TOADHOLE has swallowed over the years: a boot, a wheel. Three of them at most, one mesh each ---- */
 const bits=[],BIT={};
 const bootGeo=()=>merge([part(cyl(.13,.15,.36,7),'#8a4a2c',{p:[0,.30,-.08]}),part(ball(.17,1),(x,y)=>y>.06?'#a86038':'#7a3e24',{p:[0,.12,.08],s:[.86,.72,1.5]}),part(box(.27,.05,.50),'#2c2430',{p:[0,.03,.06]}),part(cyl(.115,.115,.02,7),'#2c1a14',{p:[0,.485,-.08]}),part(box(.03,.20,.02),'#f0e0b8',{p:[0,.30,.065]})]);
 const tyreGeo=()=>merge([part(tor(.26,.105,14),'#2a2830',{r:[0,0,0],p:[0,.30,0]}),part(cyl(.18,.18,.10,10),'#b8c2ce',{p:[0,.30,0],r:[Math.PI/2,0,0]}),part(ball(.07,1),'#e8503a',{p:[0,.30,.06]})]);
 function cough(w){let b=bits.find(q=>!q.w);const k=w.id+w.qn&1?'boot':'tyre';if(!b){if(bits.length>=3)return;b={m:mesh(BIT[k]||(BIT[k]=k==='boot'?bootGeo():tyreGeo()))};bits.push(b);G.scene.add(b.m)}else b.m.geometry=BIT[k]||(BIT[k]=k==='boot'?bootGeo():tyreGeo());b.w=w;b.t=0;b.back=0;b.yaw=w.yaw+(R()-.5)*.5;b.m.visible=true;w.bit=b}
 const drop=b=>{if(b.w)b.w.bit=null;b.w=null;b.m.visible=false};
 /* up in the air, down on the grass before its mouth, and later the same way back */
 function bitUpdate(dt){for(const b of bits){const w=b.w;if(!w)continue;b.t+=dt;if(w.gone||w.state!=='roam'&&!b.back){drop(b);continue}const far=w.radius+.85,s=w.height,x=w.pos.x+sin(b.yaw)*far,z=w.pos.z+cos(b.yaw)*far,y=G.world.heightAt(x,z);let k=clamp(b.t/.62,0,1),h=sin(k*Math.PI)*1.5;if(b.back){b.back+=dt;const q=clamp(b.back/.34,0,1);k=1-q;h=sin(q*Math.PI)*.8;if(q>=1){drop(b);continue}}
   b.m.position.set(w.pos.x+(x-w.pos.x)*k,(w.pos.y+s*.4)*(1-k)+y*k+h,w.pos.z+(z-w.pos.z)*k);const e=k<1?1:0;b.m.rotation.set(e*b.t*9,b.yaw+.8,e?b.t*4:b.t<.95?.25*sin(b.t*40)*(.95-b.t)*3:0);b.m.scale.setScalar(1.15*Math.min(1,.4+k))}}
 /* ---- what leans towards an open pothole: leaves and grit, all in one draw ---- */
 let specks=null,speckN=0;const M4=new THREE.Matrix4(),SP=Array.from({length:14},(_,i)=>({a:i*2.4,r:0,h:.2+(i*7%5)*.16,on:false})),qt=new THREE.Quaternion(),eu=new THREE.Euler(),sv=new THREE.Vector3();
 function drawIn(w,k){if(!specks){const g=part(ball(.09,1),'#ffffff',{s:[1,.3,1.7]});specks=new THREE.InstancedMesh(g,mesh(g).material,SP.length);specks.frustumCulled=false;specks.castShadow=false;SP.forEach((p,i)=>specks.setColorAt(i,new THREE.Color(['#7cc84a','#ffb0d8','#c8a878','#a0e060'][i%4])));G.scene.add(specks)}specks.visible=k>0&&k<1;if(!specks.visible)return;speckN=.2;
  SP.forEach((p,i)=>{const u=(k*1.7+i/SP.length)%1,r=w.radius*.25+(1-u*u)*3.6,a=p.a+u*1.1,s=Math.min(1,u*5)*(.5+.5*Math.min(1,(1-u)*4))*Math.min(1,(1-k)*8);v.set(w.pos.x+sin(a)*r,w.pos.y+.15+p.h*sin(u*Math.PI)+w.height*.35*u,w.pos.z+cos(a)*r);M4.compose(v,qt.setFromEuler(eu.set(u*9,a,u*7)),sv.setScalar(Math.max(.001,s*1.3)));specks.setMatrixAt(i,M4)});specks.instanceMatrix.needsUpdate=true}

 /* the nearest thing with a shine on it: water first, then a smooth stone. Gives [x, z, how near to go] in w.see */
 function mirror(w){let b=null,m=12;const P=w.pos,W=G.world;for(let i=0;i<12;i++){const a=i*.5236;for(let d=2;d<m;d+=1.5)if(W.waterAt(P.x+sin(a)*d,P.z+cos(a)*d)!==null){m=d;b=[P.x+sin(a)*d,P.z+cos(a)*d,.55];break}}
  for(const n of G.flora.nodes||[])if(n.kind==='rock'&&n.alive!==false&&n.pos){const d=dist2(n.pos,P);if(d<m){m=d;b=[n.pos.x,n.pos.z,.9*(n.s||1)+.35]}}return b||[P.x+sin(w.yaw)*1.4,P.z+cos(w.yaw)*1.4,1]}
 /* somebody or something to outstare */
 function victim(w){let b=null,m=9;for(const o of K.list)if(o!==w&&!o.gone&&!o.big){const d=dist2(o.pos,w.pos);if(d<m){m=d;b=o.pos}}if(!b)for(const n of G.flora.nodes||[])if(n.alive!==false&&n.pos&&n.kind!=='tree'){const d=dist2(n.pos,w.pos);if(d<m){m=d;b=n.pos}}return b}
 const see=new THREE.Vector3(),word=(w,s,c,u=1.12)=>{if(close(w)&&w.d<26)fx('number',at(w,0,u),s,c)},shout=(w,mood)=>{if(close(w))K.talk(w,mood,'notice')};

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
  /* there is another one in the water, and it is looking at it. Three with the forehead, back off, check the muscles, once more */
  PECKLET(w,dt){if(once(w,1))w.see=mirror(w);const s=w.see,d=Math.hypot(s[0]-w.pos.x,s[1]-w.pos.z),near=s[2]+w.radius;see.set(s[0],0,s[1]);if(!w.qa&&d>near+.25&&w.qr<4){w.qr+=dt;K.go(w,s[0],s[1],2.6,dt);return}
   if(!w.qa){w.qa=1;w.qr=0;w.qz=0}w.qr+=dt;stop(w,dt);face(w,see,dt,10);const t=w.qr;if(w.qz<3&&t>.15+w.qz*.62){w.qz++;play(w,'attack');w.animT=.6}
   /* the blow lands a moment after it starts */if(w.qb<3&&t>.34+w.qb*.62){w.qb++;puff(w,'spark',w.radius+.35,.6,5,'#ffd060',.7);puff(w,'star',w.radius+.35,.75,2,'#fff0a0',.6);if(w.d<24)snd('hit_soft',w.pos,.35)}
   if(t>2.05&&t<2.7){w.pos.x-=sin(w.yaw)*dt*1.1;w.pos.z-=cos(w.yaw)*dt*1.1}if(t>2.7&&w.qz<7){w.qz=7;play(w,'tilt');w.animT=1.4}if(t>4.3){w.qa=0;w.qr=0;w.qz=0;w.qb=0}},
  /* it does not blink. It has never lost */
  LUCKNUT(w,dt){stop(w,dt);const c=5.6,k=w.qt%c;if(k<dt||!w.see){w.see=victim(w)||see.set(w.pos.x+sin(w.yaw)*4,0,w.pos.z+cos(w.yaw)*4).clone();w.qz=0}if(k<4){face(w,w.see,dt,4);if(w.qz<1&&k>.4){w.qz=1;play(w,'hush')}w.animT=1}else if(w.qz<2){w.qz=2;play(w,'hopspin');w.animT=1.1;puff(w,'star',0,1.05,7,'#ffe27a',.8);if(w.d<24)snd('plink',w.pos,.5)}},
  /* one arm up. Wait. Wave nobody through */
  HONKOLITH(w,dt){stop(w,dt);const k=w.qt%5.2,c=1+Math.floor(w.qt/5.2);if(w.qn!==c){w.qn=c;play(w,'raise');w.qz=0;w.yawTo=w.yaw+(c%2?1:-1)*1.35}w.animT=1;if(k>2.6&&w.qz<1){w.qz=1;shout(w,'idle');if(close(w)&&w.d<26)word(w,'HONK','#ffe0a0',1.06)}if(k>3.2)w.yaw+=clamp(w.yawTo-w.yaw,-dt*.75,dt*.75)},
  /* open. shut. CLACK. Then it is a rock for a while */
  CODPIECE(w,dt){stop(w,dt);w.model.clack=()=>{if(close(w)&&w.d<24&&(w.state==='roam'))snd('clack',w.pos,.5)};const k=w.qt%12;if(k<7.4){if(w.qz){w.qz=0;w.model.play('')}w.animT=1}else{if(!w.qz){w.qz=1;play(w,'curl','sleep');puff(w,'dust',0,.05,6,'#b8b0a0')}w.animT=1}},
  /* a puddle beside the road. It has eaten a boot and it is thinking about it */
  TOADHOLE(w,dt){stop(w,dt);const k=w.qt%8.4;if(k<dt*1.5||w.qt<dt*1.5){play(w,'hush');w.qz=0}w.animT=1;
   if(k>2.9&&w.qz<1){w.qz=1;play(w,'puff')}if(k>3.45&&w.qz<2){w.qz=2;w.qn++;cough(w);puff(w,'water',.1,.7,5,'#8fb8d0',.7);if(close(w)&&w.d<26)snd('burp',w.pos,.6)}
   if(k>4.3&&w.qz<3){w.qz=3;play(w,'look')}if(k>6.2&&w.qz<4){w.qz=4;play(w,'eat')}if(k>6.5&&w.bit&&!w.bit.back){w.bit.back=.001;if(close(w)&&w.d<26)snd('munch',w.pos,.5)}},
  /* the body goes round. The head stands in the middle and has opinions about it */
  NEIGHSAYER(w,dt){const r=2.9;if(once(w,1)){const a=w.yaw+(w.qz>0?1:-1)*1.571;w.qr=[w.pos.x+sin(a)*r,w.pos.z+cos(a)*r];w.qa=Math.atan2(w.pos.x-w.qr[0],w.pos.z-w.qr[1]);w.qz=w.qz>0?-1:1}const c=w.qr,m=w.model;
   if(w.qt>w.qd-1.1||w.stuck>4){m.stay=null;stop(w,dt);return}w.qa=Math.atan2(w.pos.x-c[0],w.pos.z-c[1])+w.qz*.75;K.go(w,c[0]+sin(w.qa)*r,c[1]+cos(w.qa)*r,4.6,dt);const s=m.stay||(m.stay={x:0,z:0,yaw:0});s.x=c[0];s.z=c[1];s.yaw=Math.atan2(w.pos.x-c[0],w.pos.z-c[1]);
   if(beat(w,dt,2.1)&&w.qn>1){shout(w,'idle');if(close(w)&&w.d<26)fx('number',v.set(c[0],w.pos.y+w.height*1.12,c[1]),['LEFT!','LEFT!','OTHER LEFT!'][(w.qn-2)%3],'#ffc890')}},
  /* flat out, like something that rolled down the hill. It means it, until you are 6 m away */
  BOULDERHOUND(w,dt){stop(w,dt);if(once(w,1)){w.still=play(w,'curl')?1:play(w,'sleep')?1:0;puff(w,'dust',0,.1,8,'#a8a090');if(close(w))snd('thud',w.pos,.3)}w.animT=1;if(w.qt>w.qd-1.05){if(once(w,2))w.model.play('shakeoff')}else{w.rocky=.35;shell(w,'rock')}}};
 /* seconds a habit goes on, and how likely it is when a buddy wonders what to do next */
 const LONG={BOULDERHOUND:[11,7],VOLTHARE:[4.4,1.1],MELONKIN:[5.4,2.7],FERNFANG:[6.8,0],CLOVERIMP:[7.2,0],TIDEBUD:[6,0],ZIPWIG:[5,2.5],PECKLET:[9,4.3],LUCKNUT:[11.2,0],HONKOLITH:[10.4,5.2],CODPIECE:[12,0],TOADHOLE:[16.6,0],NEIGHSAYER:[8,4]},LIKES={BOULDERHOUND:.8,MAGMOSS:.4,PECKLET:.6,CODPIECE:.7,TOADHOLE:.85,HONKOLITH:.7,NEIGHSAYER:.6};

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
  /* it looks behind itself for whoever you are staring at. Oh. OH. */
  PECKLET(w,dt){stop(w,dt);const p=G.player.pos;if(once(w,1)){play(w,'notice');shout(w,'ask')}if(w.qt<.95){see.set(2*w.pos.x-p.x,0,2*w.pos.z-p.z);if(w.qt>.3)face(w,see,dt,9)}else{face(w,p,dt,12);if(once(w,2)){play(w,'happy');word(w,'ME?!','#ffd0a0',1.25);puff(w,'star',0,1,8,'#ffd060',.8)}}return w.qt>2.1},
  /* SNAP. And away it rolls */
  LUCKNUT(w,dt){w.speed=0;const p=G.player.pos,T0=.3,T1=1.25;if(once(w,1)){play(w,'curl');w.shutT=1.7;w.qa=Math.atan2(w.pos.x-p.x,w.pos.z-p.z)+(R()-.5)*.7;puff(w,'leaf',0,.6,6);if(close(w))snd('clack',w.pos,.7)}
   if(w.qt>T0&&w.qt<T1){const s=4.4*dt/(T1-T0),x=w.pos.x+sin(w.qa)*s,z=w.pos.z+cos(w.qa)*s;w.yaw=w.qa;if(!K.blocked(w,x,z)&&G.world.waterAt(x,z)===null){w.pos.x=x;w.pos.z=z}w.roll=(w.qt-T0)/(T1-T0)*Math.PI*4;w.animT=9;if(beat(w,dt,.16))puff(w,'dust',0,.05,2,'#c8b890',.6)}
   else w.roll=0;if(w.qt>1.7){face(w,p,dt,10);if(once(w,2)){play(w,'peek','look');w.model.play('hush');if(close(w))snd('notice',w.pos,.5)}}return w.qt>2.5},
  /* STOP. Stand still for a second and a half and you may pass, and it is easy to reach while it is being gracious. Walk on, and it is the horn */
  HONKOLITH(w,dt){stop(w,dt);const P=G.player;face(w,P.pos,dt,2.6);if(once(w,1)){play(w,'raise');word(w,'STOP','#ff9a80',1.06);if(close(w))snd('thud',w.pos,.35);w.qr=0}w.animT=9;
   if(w.qz===7){/* cross */if(beat(w,dt,.75)&&w.qn<=2){play(w,'roar');if(close(w)){snd('honk',w.pos,.9);fx('ring',w.pos,{color:'#ffe0a0',r:5,t:.4});if(w.d<12)fx('shake',.16)}word(w,'HONK!','#ffe0a0',1.06)}return w.qn>2}
   if(w.qt>.7){if(Math.hypot(P.vel.x,P.vel.z)>.9){w.qz=7;w.qb=0;w.qn=0;return false}w.qr+=dt}if(w.qr>1.5&&once(w,2)){play(w,'bow');word(w,'GO AHEAD','#c8f0a0',1.06);w.caught+=2;w.soft=1}return w.qr>3.1},
  /* clack clack clack, a lunge, and then its own head is too heavy for it. Nobody saw that */
  CODPIECE(w,dt){const p=G.player.pos;w.model.clack=null;if(w.qt<1){stop(w,dt);face(w,p,dt,9);if(once(w,1)){play(w,'notice');shout(w,'angry')}if(w.qn<3&&beat(w,dt,.27)&&close(w))snd('clack',w.pos,.8);return false}
   if(once(w,2)){play(w,'strong');w.caught+=1;if(close(w))snd('dash',w.pos,.5)}if(w.qt>1.38&&w.qt<1.6){const x=w.pos.x+sin(w.yaw)*dt*7,z=w.pos.z+cos(w.yaw)*dt*7;w.speed=0;if(!K.blocked(w,x,z)){w.pos.x=x;w.pos.z=z}}
   if(w.qt>1.6&&once(w,3)){play(w,'faint');puff(w,'dust',w.radius,.1,14,'#b8b0a0');puff(w,'star',w.radius,.4,5,'#ffe27a',.7);if(close(w)){snd('thud',w.pos,.8);if(w.d<10)fx('shake',.14)}}
   if(w.qt>2.75&&once(w,4)){play(w,'shakeoff')}w.speed=0;w.animT=9;return w.qt>3.5},
  /* everything near it leans in. Then it was the wind */
  TOADHOLE(w,dt){stop(w,dt);const P=G.player,d=dist2(P.pos,w.pos);if(w.bit)drop(w.bit);if(once(w,1)){play(w,'roar');if(close(w))snd('burp',w.pos,.8)}w.animT=9;const k=(w.qt-.15)/1.2;drawIn(w,clamp(k,0,1));if(G.flora.bend&&k>0&&k<1)G.flora.bend(w.pos,2.5+2*sin(k*Math.PI));
   if(k>0&&k<1&&d<8&&d>w.radius+1.1&&P.grounded&&!P.frozen&&!P.bonded){const q=dt*.62/d;P.pos.x+=(w.pos.x-P.pos.x)*q;P.pos.z+=(w.pos.z-P.pos.z)*q}
   if(w.qt>1.4&&once(w,2)){play(w,'curl','sleep');puff(w,'dust',0,.2,8,'#8a8c98');if(close(w))snd('thud',w.pos,.4)}return w.qt>2.5},
  /* the body has gone. The head has not */
  NEIGHSAYER(w,dt){const p=G.player.pos,m=w.model;if(once(w,1)){m.head.getWorldPosition(v);m.stay={x:v.x,z:v.z,yaw:Math.atan2(p.x-v.x,p.z-v.z)};w.qa=Math.atan2(w.pos.x-p.x,w.pos.z-p.z)+(R()<.5?1:-1)*.8;shout(w,'ask');puff(w,'fire',0,.8,8,null,.7)}
   if(w.qt<1.05){K.go(w,w.pos.x+sin(w.qa)*9,w.pos.z+cos(w.qa)*9,8.5,dt)}else{stop(w,dt);face(w,p,dt,6)}
   const s=m.stay;if(s){if(w.qt>1&&w.qt<2){if(once(w,2)&&close(w)&&w.d<30)fx('number',v.set(s.x,w.pos.y+w.height*1.12,s.z),'OH, FOR...','#ffc890');s.yaw=Math.atan2(w.pos.x-s.x,w.pos.z-s.z)}if(w.qt>1.9)m.stay=null}return w.qt>2.9},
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
 const OH=createOhio(G,K,{stop,face,anim,fx,snd,close,at,beat,once,play,puff,word,shout,v});Object.assign(H,OH.H);Object.assign(E,OH.E);Object.assign(LONG,OH.LONG);Object.assign(LIKES,OH.LIKES);
 const FRESHZ={PECKLET:1,LUCKNUT:1,HONKOLITH:1,CODPIECE:1,TOADHOLE:1};for(const k in OH.H)FRESHZ[k]=1;
 const begin=w=>{w.qt=0;w.qb=0;w.qn=0;w.qs=0;w.yaw0=w.yaw;w.animT=0;w.peek=0;w.soft=0;w.turn=0;w.qa=w.qr=0;w.see=null;w.roll=0;w.model.stay=null;w.stuck=0;if(FRESHZ[w.sp])w.qz=0};
 return{SEE:12,/* metres: from further off a habit is too small to make out, and does not count as watched */habits:H,reactions:E,has:id=>!!H[id]||id==='MAGMOSS',reacts:id=>!!E[id],
  likes:w=>(LIKES[w.sp]||.42)*(w.d<36?1:.5),
  /* start its habit now. MAGMOSS simply nods off, wherever the sun is */
  habit(w,long){if(w.sp==='MAGMOSS'){K.doze(w);w.nap=6+R()*4;return true}if(!H[w.sp])return false;begin(w);const L=LONG[w.sp]||[4.5,1.5];w.qd=long||L[0]+R()*L[1];w.act='quirk';w.t=w.qd;w.speed*=.5;return true},
  run(w,dt){w.qt+=dt;H[w.sp](w,dt)},
  react(w){if(!E[w.sp])return false;begin(w);w.state='alert';w.act='react';w.nap=0;return true},
  step(w,dt){w.qt+=dt;return w.qt>7||!!E[w.sp](w,dt)},
  /* whatever it was in the middle of: over */
  tidy(w){w.roll=0;if(w.model.stay)w.model.stay=null;if(w.bit&&!w.bit.back)w.bit.back=.001;w.keep=0;if(w.off){w.off=0;w.model.root.visible=true}if(w.sp==='BLIMPLE')w.flying=false;if(w.model.still!==undefined)w.model.still=undefined},
  /* a sprout bounced off a closed bud */
  knock(w){if(w.shell)w.shell.hit=1},
  update(dt){OH.update(dt);petalUpdate(dt);shellUpdate(dt);bitUpdate(dt);if(speckN>0&&(speckN-=dt)<=0&&specks)specks.visible=false},
  clear(){for(const p of petals){p.t=0;p.m.visible=false}for(const b of shells){b.w=null;b.m.visible=false}for(const b of bits)drop(b);OH.clear();if(specks)specks.visible=false},petals,shells,bits,things:OH.things}}
