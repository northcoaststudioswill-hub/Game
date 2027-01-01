/* What the eight big ones from Northeast Ohio do (docs/OHIO.md C3): DUNKLUMP asleep in the river, PECKERHEAD fighting a pond, NUTSACKER on guard, DAMNIT on battery power, ABYSMAL in the
   way, HICCENTAUR where it fell over, RETCHARD on time, ZEPPELOAF under its own weather. Same rules as wild-big-moods.js, which lends the tools T; X is what wild-big.js lends. */
import {clamp,damp,angDiff} from '../core/kit.js';
const sin=Math.sin,cos=Math.cos,R=Math.random,TAU=6.283;
export function ohioMoods(X,T){const{G,K}=X,{v,every,once,play,amble,wave}=T,fx=K.fx,P=X.P;
 /* the way to the nearest water, as a yaw, and how far */
 const water=w=>{let b=null,m=30;for(let i=0;i<20;i++){const a=i*.3142;for(let d=1.5;d<m;d+=1)if(G.world.waterAt(w.pos.x+sin(a)*d,w.pos.z+cos(a)*d)!==null){m=d;b=a;break}}return b===null?null:{a:b,d:m}};
 const turn=(w,a,l,dt)=>{w.yaw+=angDiff(w.yaw,a)*(1-Math.exp(-l*dt))};
 const down=w=>{w.bg.lie=1;w.bg.k=1;w.model.play('sleep');w.state='sleep';w.sign='sleep'};
 /* flat out until something wakes it. wait: it stays on its feet for a breath after it comes home */
 const lies=(w,dt)=>{const b=w.bg;K.stop(w,dt);turn(w,b.yaw0,2,dt);X.lie(w,true);if(!b.eye&&w.state!=='sleep'&&b.k>.9){w.state='sleep';w.sign='sleep'}return!b.eye};
 /* true once a breath, when the air goes out */
 const out=w=>{const m=w.bg.m,u=w.bg.br,r=m.u!==undefined&&m.u<.4&&u>=.4;m.u=u;return r};
 /* a swing round itself, shown first */
 const sweep=(w,r,t,dmg,f)=>X.bomb(w,w.pos.x,w.pos.z,r,t,{dmg,color:'#ff5630',f});
 return{
 /* ---- once the terror of the sea. Asleep in the shallows, and the whole pool breathes with it ---- */
 DUNKLUMP:{begin:down,
  self(w,dt,d){const m=w.bg.m;m.wv=0;if(!lies(w,dt))return;if(out(w)&&d<110){const y=(w.wl??w.pos.y)+.06;v.set(w.pos.x,y,w.pos.z);fx('ring',v,{color:'#cfeeff',r:6.5,t:2.2});fx('ring',v,{color:'#8fd0f0',r:4,t:1.6});if(d<34)X.cry(w,'sleep',1.3,.6)}
   if(d<60&&every(m,'bub',dt,.28)){const f=2.1+R()*.5;X.mote(w.pos.x+sin(w.yaw)*f+(R()-.5)*.7,(w.wl??w.pos.y)+.05,w.pos.z+cos(w.yaw)*f+(R()-.5)*.7,0,.35+R()*.4,0,.7,.07,.16,.08,3,'#d8f4ff',.4)}
   /* nine metres of monster, once. This is what is left */if(d<30&&every(m,'burp',dt,24)){X.loud('burp',w,1,.6);w.bg.tw=.6;X.puff(w,'water',2,.2,18,null,1.4)}},
  up(w){X.puff(w,'water',0,.2,40,null,2);X.loud('splash',w,1.2,.7);X.loud('clack',w,1,.6)},
  wake(w,dt,t){const m=w.bg.m;if(w.bg.usual&&t>.9&&!m.wv){m.wv=1;wave(w,8.5,1.5,9)}return false}},

 /* ---- there is one in the pond too, and it is just as big ---- */
 PECKERHEAD:{begin(w){const q=water(w);w.bg.m.q=q?q.a:w.bg.yaw0;w.bg.m.go=q?Math.max(0,q.d-2.4):0;w.bg.m.n=0},
  self(w,dt,d){const b=w.bg,m=b.m;if(m.go>0&&!m.near){const x=b.home.x+sin(m.q)*m.go,z=b.home.z+cos(m.q)*m.go;if(!K.go(w,x,z,2.4,dt)&&w.stuck<9)return;m.near=1;w.stuck=0;w.turn=0}K.stop(w,dt);turn(w,m.q,7,dt);if(w.animT>0)return;
   /* jab, jab, the right hand, and then a look to see how the other one is taking it */const k=m.n++%7;if(k<4){play(w,k===3?'strong':'attack');w.animT=k===3?.95:.6;const r=k===3?1.8:1.1;X.puff(w,'water',2.3,.12,k===3?34:16,null,r);if(d<90)X.loud('splash',w,.5,1.1);if(k===3)X.shake(w,.12,16);v.set(w.pos.x+sin(w.yaw)*3,w.pos.y,w.pos.z+cos(w.yaw)*3);const y=G.world.waterAt(v.x,v.z);if(y!==null){v.y=y+.05;fx('ring',v,{color:'#d8f2ff',r:1.6+r,t:.7})}}
   else if(k===4)play(w,'look');else if(k===5){play(w,'crownfix')}else{play(w,'roar');X.cry(w,'angry',1,.8)}},
  wake(w,dt,t){const m=w.bg.m;m.near=0;if(w.bg.usual&&t>1.3&&!m.sw){m.sw=1;sweep(w,4.6,1.3,9,()=>{w.model.play('strong');X.puff(w,'star',1.6,.5,14,'#ffd060',1.4);X.shake(w,.35)})}if(t<.4&&!w.bg.usual)m.sw=0;return false}},

 /* ---- on guard. Nobody has asked it what ---- */
 NUTSACKER:{busy:0,
  self(w,dt,d){const m=w.bg.m;m.sw=0;if(m.cl>0&&(m.cl-=dt)<=0){/* the wrong hand. The one with the visor in the way */X.loud('clang',w,.8,1.1);X.puff(w,'spark',.7,.95,10,'#ffe8a0',1.2)}amble(w,dt,10,1.5,(q,m)=>{m.n=(m.n||0)+1;const k=m.n%4;if(k===1||k===3){play(q,'bow');m.cl=.65}else if(k===2)play(q,'scratch');else play(q,'look')});if(w.speed>.5&&every(m,'st',dt,.8)&&d<40)X.loud('thud',w,.35,1.2)},
  wake(w,dt,t){const m=w.bg.m;if(w.bg.usual&&t>1.2&&!m.sw){m.sw=1;sweep(w,5.4,1.5,10,()=>{w.model.play('strong');X.puff(w,'leaf',0,.5,30,null,1.8);X.puff(w,'dust',0,.05,16,null,1.8);X.loud('tree_fall',w,.7,1.2);X.shake(w,.4)})}return false}},

 /* ---- sparks in the dark, down by the water ---- */
 DAMNIT:{begin(w){const m=w.bg.m;m.at=w.pos.clone();m.glow=G.sky.addGlow?G.sky.addGlow(m.at,{color:'#ffe26a',r:11,k:.6,flicker:.3}):null;m.k=.5},end(w){const g=w.bg.m.glow;g&&g();w.bg.m.glow=null},
  far(w,dt,d){const m=w.bg.m;m.at.set(w.pos.x,w.pos.y+w.height*.7,w.pos.z);m.k=damp(m.k,m.hot>0?2.2:.45,m.hot>0?18:3,dt);if(m.hot>0)m.hot-=dt;m.glow&&m.glow.set({k:m.k});if(d<170&&every(m,'zz',dt,m.hot>0?.04:.5)){const a=R()*TAU;X.mote(w.pos.x+sin(a)*1.1,w.pos.y+w.height*(.4+R()*.5),w.pos.z+cos(a)*1.1,0,0,0,.2,.6,.15,.02,2,'#fff27a',1)}},
  self(w,dt,d){const m=w.bg.m;m.sw=0;amble(w,dt,9,1.7,(q,m)=>{m.n=(m.n||0)+1;if(m.n%2){/* jump start. Both ears */play(q,'hum');m.hot=1.1;X.loud('zap',q,.8,.7);X.puff(q,'spark',.2,.9,18,'#fff27a',1.3)}else{play(q,'scratch');if(q.d<50)X.loud('hit_metal',q,.7,.8)}})},
  wake(w,dt,t){const m=w.bg.m;if(w.bg.usual&&t>1.2&&!m.sw){m.sw=1;m.hot=2;sweep(w,4.8,1.4,10,()=>{w.model.play('hum');X.puff(w,'spark',0,.5,40,'#fff27a',1.8);X.loud('zap',w,1.2,.6);fx('ring',w.pos,{color:'#fff27a',r:4.8,t:.4});X.shake(w,.35)})}return false}},

 /* ---- there was a road here. It is looking at you ---- */
 ABYSMAL:{begin:down,
  self(w,dt,d){const m=w.bg.m;m.sw=0;if(!lies(w,dt))return;if(d<46&&every(m,'gl',dt,11)){w.bg.tw=.5;X.loud('burp',w,1,.42);X.puff(w,'dust',0,.3,14,'#6c6f7c',1.8);X.shake(w,.12,16)}
   /* everything near it leans in, a little. You too */const p=P(),e=w.radius*.58+p.radius;if(d<6.5&&d>e+.6&&p.grounded&&!p.bonded&&!p.frozen){const q=dt*.45/d;p.pos.x+=(w.pos.x-p.pos.x)*q;p.pos.z+=(w.pos.z-p.pos.z)*q;if(every(m,'gr',dt,.25))X.mote(p.pos.x+(R()-.5),w.pos.y+.2,p.pos.z+(R()-.5),(w.pos.x-p.pos.x)*.8,.25,(w.pos.z-p.pos.z)*.8,.8,.1,.04,.1,1,'#c8a878',.1)}},
  up(w){X.puff(w,'rock',0,.4,24,'#6c6f7c',1.7);X.loud('rock_break',w,1,.6)},
  wake(w,dt,t){const m=w.bg.m;if(w.bg.usual&&t>1.2&&!m.sw){m.sw=1;sweep(w,6,1.6,10,()=>{w.model.play('strong');X.puff(w,'rock',0,.3,34,'#6c6f7c',1.8);X.loud('boom',w,1,.7);X.shake(w,.5)})}return false}},

 /* ---- it fell over here, and here is fine ---- */
 HICCENTAUR:{begin:down,
  self(w,dt,d){const m=w.bg.m;m.sw=0;if(!lies(w,dt))return;if(d<40&&out(w))X.cry(w,'sleep',1.3,.62);if(d<50&&every(m,'hic',dt,7)){w.bg.tw=.7;X.loud('burp',w,.8,1.3);fx('number',X.at(w,0,1.15),'HIC','#c8f0ff',1.4);X.puff(w,'light',.6,.8,5,'#fff4c0')}},
  wake(w,dt,t){const m=w.bg.m;/* up, and then a good deal further to the left */if(w.bg.usual&&t>1.4&&t<2.3){const a=w.yaw+1.57,x=w.pos.x+sin(a)*dt*2.2,z=w.pos.z+cos(a)*dt*2.2;if(!K.blocked(w,x,z)){w.pos.x=x;w.pos.z=z}}if(w.bg.usual&&t>1.5&&!m.sw){m.sw=1;w.model.play('stretch')}return false}},

 /* ---- half past five to one. Not a minute more ---- */
 RETCHARD:{self(w,dt,d){const m=w.bg.m;amble(w,dt,8,1,(q,m)=>{m.n=(m.n||0)+1;const k=m.n%4;if(k===1){play(q,'look');if(q.d<30)X.loud('tick',q,1,.7)}else if(k===2)play(q,'bow');else if(k===3){play(q,'dim');if(q.d<34)X.loud('cough',q,.7,.8)}else play(q,'look')})},
  /* he is very sorry about this */
  wake(w,dt,t){const m=w.bg.m;if(!w.bg.usual){K.stop(w,dt);K.face(w,P().pos,dt,4);if(once(w,1)){play(w,'bow');K.talk(w,'ask','notice')}if(t<1.6)return;m.sw=0;return false}if(t>1&&!m.sw){m.sw=1;const p=P().pos;X.bomb(w,p.x,p.z,2.6,1.4,{dmg:9,color:'#c8e04a',f:q=>{w.model.play('strong');v.set(q.x,q.y+.3,q.z);fx('burst','water',v,{n:34,color:'#a8c838',size:1.5});X.loud('splash',w,1,.8);X.loud('burp',w,1,.7)}})}return false}},

 /* ---- the only cloud for miles, and it is indoors ---- */
 ZEPPELOAF:{gentle:0,far(w,dt,d){const m=w.bg.m;if(d<150&&w.state!=='calm'&&every(m,'ra',dt,.07)){const a=R()*TAU,r=1.7*Math.sqrt(R());X.mote(w.pos.x+sin(a)*r,w.pos.y+w.hop+w.height*.9,w.pos.z+cos(a)*r,0,-5.2,0,.62,.07,.05,.02,3,'#bfe4ff',.4)}},
  self(w,dt,d){const m=w.bg.m;m.sw=0;w.hopTo=1.5+.35*sin(G.time*.7);m.a=(m.a||0)+dt*.12;const x=w.bg.home.x+sin(m.a)*6,z=w.bg.home.z+cos(m.a)*6;K.go(w,x,z,.9,dt);if(d<45&&every(m,'sq',dt,9)){X.loud('bounce',w,.8,.5);play(w,'stretch')}},
  wake(w,dt,t){const m=w.bg.m;w.hopTo=Math.max(0,1.5-t*1.2)*(w.bg.usual?.5:1);if(w.bg.usual&&t>1&&!m.sw){m.sw=1;const p=P().pos;X.bomb(w,p.x,p.z,3.4,1.6,{dmg:9,color:'#48a8ff',f:q=>{for(let i=0;i<4;i++){v.set(q.x+(R()-.5)*4,q.y+.4,q.z+(R()-.5)*4);fx('burst','water',v,{n:18,size:1.4})}X.loud('splash',w,1.2,.8)}})}return false}}}}
