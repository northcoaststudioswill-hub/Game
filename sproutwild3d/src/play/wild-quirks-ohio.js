/* What makes the ten newer ones from Northeast Ohio themselves (docs/OHIO.md A4 to A6): RIVETROUT, DANGIT, FLAMINGONE, HAGWASH, SOURPUFF, NICKELKID, OHFER,
   BLIMPLE, RETCHLING, OOMPAPAW. H: what it does while it has not noticed you. E: the 1 to 4 s after it has; true when that is over. LONG, LIKES: as in wild-quirks.js, which owns the
   clock (w.qt and the rest) and lends the tools T. A few things they need lie about in the grass: a stone with a cup on it, a green puddle. Eight at most, one mesh each. */
import {THREE,part,mesh,merge,ball,cyl,tor,clamp,damp,dist2,angDiff} from '../core/kit.js';import {upstream} from './wild-sense.js';
const sin=Math.sin,cos=Math.cos,R=Math.random;
export function createOhio(G,K,T){const{stop,face,anim,fx,snd,close,at,beat,once,play,puff,word,shout,v}=T,u=new THREE.Vector3(),P=()=>G.player;
 const loud=(name,w,vol,rate)=>{if(close(w)&&G.audio.play)G.audio.play(name,{pos:w.pos,vol,rate})};
 /* something for it to be busy with: the nearest tree or rock. [x, z, how near to go] */
 function near(w,kinds,m=10){let b=null;for(const n of G.flora.nodes||[])if(n.alive!==false&&n.pos&&kinds.includes(n.kind)){const d=dist2(n.pos,w.pos);if(d<m){m=d;b=[n.pos.x,n.pos.z,(n.kind==='tree'?.55:.8)*(n.s||1)+.2]}}return b}
 /* a step of its own, not walking: it is pushed, it rolls, it charges */
 function shove(w,a,m){const x=w.pos.x+sin(a)*m,z=w.pos.z+cos(a)*m;if(K.blocked(w,x,z))return false;w.pos.x=x;w.pos.z=z;return true}
 const turn=(w,a,l,dt)=>{w.yaw+=angDiff(w.yaw,a)*(1-Math.exp(-l*dt))};

 /* ---- the things ---- */
 const things=[],GEO={};
 const MAKE={stone:()=>[part(cyl(.17,.22,.17,8),(x,y,z,nx,ny)=>ny>.6?'#b4bcc8':'#7c8494',{p:[0,.085,0],s:[1.2,1,1]}),part(ball(.09,1),'#7fb85a',{p:[.12,.16,.06],s:[1.3,.4,1]})],
  cup:()=>[part(cyl(.085,.062,.13,10),(x,y)=>y>.015&&y<.04?'#4fa0c8':'#f4ecd8',{p:[0,.065,0]}),part(cyl(.072,.072,.012,10),'#6a4028',{p:[0,.126,0]}),part(tor(.042,.014,10),'#f4ecd8',{p:[.105,.066,0]})],
  sick:()=>[part(ball(.6,2),(x,y)=>y>.03?'#c0d850':'#9ab832',{s:[1,.07,1]}),...[[.52,.22,.24],[-.46,.34,.2],[.1,-.55,.26],[-.3,-.46,.17],[.42,-.4,.14]].map(([x,z,r])=>part(ball(r,1),'#a8c83c',{p:[x,0,z],s:[1,.16,1]})),...[[.2,.1],[-.18,.22],[-.05,-.2],[.32,-.12]].map(([x,z],i)=>part(ball(.055,1),i%2?'#f07850':'#e8d070',{p:[x,.045,z],s:[1,.6,1]}))]};
 function thing(w,k,x,z,t,up=0){let b=things.find(q=>q.t<=0&&q.k===k)||things.find(q=>q.t<=0);if(!b){if(things.length>=8)return null;b={m:null};things.push(b)}const g=GEO[k]||(GEO[k]=merge(MAKE[k]()));if(!b.m){b.m=mesh(g);G.scene.add(b.m)}else b.m.geometry=g;b.m.castShadow=k!=='sick';b.k=k;b.w=w;b.t=t;b.age=0;b.fall=b.gone=b.down=0;b.x=x;b.z=z;b.up=up;b.y=G.world.heightAt(x,z);b.yaw=w.yaw;b.m.visible=true;
  /* flat things lie with the land */b.rx=k==='sick'?Math.atan(G.world.heightAt(x,z+.5)-G.world.heightAt(x,z-.5)):0;b.rz=k==='sick'?-Math.atan(G.world.heightAt(x+.5,z)-G.world.heightAt(x-.5,z)):0;return b}
 function update(dt){for(const b of things){if(!(b.t>0))continue;b.t-=dt;b.age+=dt;if(b.k!=='sick'&&b.w&&(b.w.gone||b.w.act!=='quirk'))b.t=Math.min(b.t,.35);if(b.t<=0){b.m.visible=false;b.w=null;continue}
   const s=Math.min(1,b.age*5)*Math.min(1,b.t*3);let y=b.y+b.up,x=b.x,z=b.z,r=0;if(b.fall){/* over the edge, once round, and gone when it lands */b.fall+=dt;const f=b.fall,o=Math.min(.42,f*1.5);x+=sin(b.yaw)*o;z+=cos(b.yaw)*o;y=Math.max(b.y+.05,y+.5*f-5.2*f*f);r=f*7;if(f>.32&&!b.down){b.down=1;b.gone=1;if(b.w){loud('shield_crack',b.w,.5,1.3);v.set(x,b.y+.1,z);if(b.w.d<40)fx('burst','rock',v,{n:7,color:'#f4ecd8',size:.5})}}}
   b.m.visible=!b.gone;b.m.position.set(x,y,z);b.m.rotation.set(b.rx+r*cos(b.yaw)*.5,b.yaw,b.rz-r*.4);b.m.scale.set(s,b.k==='sick'?s:Math.max(.01,s),s)}}

 const H={
  /* walks into the river for three seconds. Is pushed back for three seconds. It has been at this all day */
  RIVETROUT(w,dt){if(once(w,1)){const a=upstream(w.pos.x,w.pos.z);w.qa=a===null?w.yaw0:a;w.qz=0}const k=w.qt%6.6;turn(w,w.qa,5,dt);
   /* it stands in it, it does not swim in it: up to the knees and no deeper */if(w.wl!=null&&w.wl-G.world.heightAt(w.pos.x,w.pos.z)>.45){const H=G.world.heightAt,c=cos(w.qa)*.7,s=sin(w.qa)*.7,l=H(w.pos.x+c,w.pos.z-s)>H(w.pos.x-c,w.pos.z+s)?1:-1;shove(w,w.qa+l*1.571,dt*1.3)}
   if(k<3.1){w.animT=0;K.go(w,w.pos.x+sin(w.qa)*4,w.pos.z+cos(w.qa)*4,1,dt);w.qz=0;if(beat(w,dt,.42)){puff(w,'water',w.radius*.8,.12,w.wl!==null&&w.wl!==undefined?6:2,null,.6);if(w.qn%2&&w.d<20)snd('swim',w.pos,.3)}}
   else if(k<6){w.speed=0;const q=(k-3.1)/2.9,s=1.4*sin(Math.min(1,q)*Math.PI)*dt*1.15;shove(w,w.qa+Math.PI,s);if(beat(w,dt,.3))puff(w,'water',w.radius,.2,4,null,.55)}
   else{stop(w,dt);if(!w.qz){w.qz=1;play(w,'thump');loud('clang',w,.35,1.3)}w.animT=.5}},
  /* bumper for lunch */
  DANGIT(w,dt){if(once(w,1))w.see=near(w,['tree','rock']);const s=w.see;if(s&&!w.qa&&w.qr<4){w.qr+=dt;if(Math.hypot(s[0]-w.pos.x,s[1]-w.pos.z)>s[2]+w.radius+.1){K.go(w,s[0],s[1],1.9,dt);return}}if(!w.qa){w.qa=1;w.qr=0;w.qb=0}
   w.qr+=dt;stop(w,dt);if(s){u.set(s[0],0,s[1]);face(w,u,dt,6)}const k=w.qr%6;if(k<3.5){anim(w,'eat',1.65);if(beat(w,dt,.42)){puff(w,'spark',w.radius+.12,.62,3,'#ffd060',.5);if(w.qn%2)loud('hit_metal',w,.28,1.5);w.qz=0}}
   else if(w.qz<1){/* taps it with its tail, and listens */w.qz=1;play(w,'scratch');for(const i of[0,1,2])puff(w,'dust',-.3,.3,2,'#c8a878',.5);loud('chop',w,.35,1.2)}else if(w.qz<2&&k>5.1){w.qz=2;play(w,'look')}},
  /* it is a lawn ornament. Look away and it is a nearer lawn ornament */
  FLAMINGONE(w,dt){const p=P().pos,d=dist2(p,w.pos);w.animT=.5;if(K.inView(w.pos.x,w.pos.z)){w.speed=0;if(w.snuck>1){w.snuck=0;w.seenW=Math.max(w.seenW,1.2);w.turned=1}w.model.still=true;return}
   w.model.still=false;if(d<34&&d>4.6&&w.d<60){const a=Math.atan2(p.x-w.pos.x,p.z-w.pos.z)+.35*sin(w.id*2.4+w.qt*.7),m=Math.min(3.4*dt,d-4.4);w.yaw=a+(w.id%3-1)*.5;if(shove(w,a,m))w.snuck=(w.snuck||0)+m}},
  /* combs, combs, sings. Turn her way and it gets sweeter */
  HAGWASH(w,dt){stop(w,dt);const k=w.qt%6.4,c=Math.floor(w.qt/6.4);if(w.qn!==c+1){w.qn=c+1;w.qz=0}w.animT=1;if(k<3.3){const i=k<1.65?1:2;if(w.qz<i){w.qz=i;play(w,'scratch');puff(w,'water',.2,.7,3,'#8fc8a0',.5)}return}
   if(w.qz<3){w.qz=3;play(w,'stretch');shout(w,K.inView(w.pos.x,w.pos.z)&&w.d<24?'join':'idle');puff(w,'note',.1,1.05,3,'#a8f0c0',.9)}if(k>3.5&&k<5.2&&(w.qb-=dt)<=0){w.qb=.55;if(close(w))fx('ring',w.pos,{color:'#a8f0d8',r:1.4+k*.55,t:.9});puff(w,'note',.2,1.05,1,'#d8ffb0',.8)}},
  /* a stone, a cup, and nobody who can stop it */
  SOURPUFF(w,dt){stop(w,dt);if(once(w,1)){w.keep=1;const f=w.radius*.15+.40,x=w.pos.x+sin(w.yaw)*f,z=w.pos.z+cos(w.yaw)*f;w.qa=thing(w,'stone',x,z,w.qd+2);w.qr=0;w.qz=9}w.yaw=w.yaw0;const k=w.qt%7;w.animT=1;
   if(k<.9&&w.qz>4){w.qz=0;const o=w.qa;if(o&&o.x!==undefined)w.qr=thing(w,'cup',o.x,o.z,7.2,.17);loud('tick',w,.4,1)}
   if(k>1.1&&w.qz<1){w.qz=1;play(w,'paw')}const c=w.qr;if(c&&k>1.38&&k<2.15){const n=k>1.65?.09:.05;c.x+=(w.qa.x+sin(w.yaw)*n-c.x)*Math.min(1,dt*12);c.z+=(w.qa.z+cos(w.yaw)*n-c.z)*Math.min(1,dt*12)}
   if(k>2.18&&w.qz<2){w.qz=2;if(c)c.fall=.001}if(k>3.2&&w.qz<3){w.qz=3;play(w,'look')}if(k>5.6&&w.qz<5){w.qz=5}},
  /* picks a rock, scrapes, charges, misses it, sits down, and loves whatever is there */
  NICKELKID(w,dt){const k=w.qt%8.2;if(k<dt*1.5||!w.see){const s=near(w,['rock','tree','bush'],11);w.see=s||[w.pos.x+sin(w.yaw)*6,w.pos.z+cos(w.yaw)*6,.6];w.qz=0;w.qa=0}u.set(w.see[0],0,w.see[1]);w.animT=1;
   if(k<1.5){stop(w,dt);face(w,u,dt,6);if(w.qz<1){w.qz=1;play(w,'windup')}if(beat(w,dt,.3))puff(w,'dust',-.35,.05,3,'#c8b8a0',.7);w.qa=w.yaw}
   else if(k<2.9){if(w.qz<2){w.qz=2;w.model.play('');loud('dash',w,.35,1.1)}/* the bend is not in the ground, it is in the goat */w.qa+=dt*(w.id%2?1.15:-1.15);w.yaw=w.qa;w.speed=5.2;if(!shove(w,w.qa,5.2*dt))w.speed=0;if(beat(w,dt,.1))puff(w,'dust',-.3,.05,2,'#d8ccb8',.6)}
   else{w.speed=0;if(w.qz<3){w.qz=3;play(w,'hurt');puff(w,'star',.4,.7,6,'#ffe27a',.8);loud('thud',w,.5,1.2)}if(k>3.5&&w.qz<4){w.qz=4;play(w,'sit')}if(k>4.6&&w.qz<5){w.qz=5;play(w,'cuddle');puff(w,'heart',.4,.8,2)}if(k>6.9&&w.qz<6){w.qz=6;play(w,'sit');word(w,'HIC','#c8f0ff',1.2);puff(w,'light',.3,1,3,'#fff4c0',.6);loud('burp',w,.3,1.8)}}},
  /* swings. Misses. The count is the count */
  OHFER(w,dt){stop(w,dt);w.animT=1;const c=1.75,n=Math.floor(w.qt/c);if(w.qn!==n+1){w.qn=n+1;w.qz=0;if(n%5===4){play(w,'look');word(w,'0 FOR '+(w.ofer||4),'#ffe0b0',1.15);loud('stamp',w,.25,.8);w.qz=9}else play(w,'tilt')}
   if(w.qz<1&&w.qt%c>.5){w.qz=1;w.ofer=(w.ofer||0)+1;puff(w,'puff',.6,.6,2,'#f4ecd8',.28);loud('throw',w,.3,.8)}},
  /* leaks, sinks, holds its breath, goes up, forgets to hold on */
  BLIMPLE(w,dt){stop(w,dt);const k=w.qt%6.4;w.hopTo=k<4.6?.28+.12*sin(w.qt*1.9):.1;if(k<4.7){w.animT=.4;w.qz=0;if(beat(w,dt,.9)&&w.qn%2)puff(w,'puff',-.45,.62,1,'#fff8d8',.35)}else if(w.qz<1){w.qz=1;play(w,'puff');loud('bounce',w,.6,.42);puff(w,'puff',-.4,.6,6,'#ffffff',.6)}else w.animT=.5},
  /* the sun. The time. A bow. Excuse me one moment. A bow */
  RETCHLING(w,dt){stop(w,dt);const k=w.qt%7.6,c=1+Math.floor(w.qt/7.6);if(w.qn!==c){w.qn=c;w.qz=0}w.animT=1;const go=(n,t,clip,f)=>{if(w.qz<n&&k>t){w.qz=n;play(w,clip);f&&f()}};go(1,0,'look');go(2,2.3,'bow');go(3,4.3,'puff');if(w.qz===3&&k>4.95){w.qz=4;loud('burp',w,.45,1.5);puff(w,'water',.35,.55,8,'#a8c838',.6)}go(5,5.7,'bow')},
  /* everybody within eight metres has to dance. Nobody asked */
  OOMPAPAW(w,dt){stop(w,dt);w.animT=.5;if(beat(w,dt,1.45)){shout(w,'idle');puff(w,'note',0,1.05,2,'#ffe0a0',.9)}for(const o of K.list)if(o!==w&&!o.big&&!o.guardian&&!o.staged&&!o.gather&&(o.state==='roam'||o.state==='sleep')&&o.sp!=='OOMPAPAW'&&o.sp!=='FLAMINGONE'&&dist2(o.pos,w.pos)<8){if(o.state==='sleep'){o.state='roam';o.nap=0;o.sign=null;o.animT=0}if(o.act==='quirk'||o.act==='walk'||o.act==='graze'||o.act==='look'||o.act==='dance'){o.act='dance';o.t=.4;o.dance=w}}}};

 const E={
  /* one glove. You. Two knocks on its own head: still there */
  RIVETROUT(w,dt){stop(w,dt);face(w,P().pos,dt,7);if(once(w,1)){play(w,'notice');shout(w,'angry')}if(w.qt>.95&&once(w,2))play(w,'thump');if(w.qt>1.2&&once(w,3)||w.qt>1.55&&once(w,4)){loud('clang',w,.75,w.qs===3?1.15:1);puff(w,'spark',.25,.95,7,'#fff0c0',.7)}return w.qt>2.15},
  /* what bumper */
  DANGIT(w,dt){stop(w,dt);const p=P().pos;if(once(w,1)){play(w,'notice');w.qa=Math.atan2(p.x-w.pos.x,p.z-w.pos.z)+(w.id%2?.8:-.8)}turn(w,w.qa,6,dt);if(w.qt>.6&&once(w,2)){w.model.play('');w.animT=9}if(w.qt>.75&&once(w,3)||w.qt>1.5&&once(w,4)){loud('whistle',w,.4,w.qs===3?1.25:1.05);puff(w,'note',.2,1.05,2,'#ffe8b0',.9);w.caught+=1}w.snub=1;return w.qt>2.4},
  /* it has not moved. You blinked */
  FLAMINGONE(w,dt){w.speed=0;w.model.still=true;w.animT=.5;const seen=K.inView(w.pos.x,w.pos.z);if(once(w,1)){w.model.play('');w.caught+=2;w.hold=1.6}if(w.qt>2&&!seen||w.qt>3.4){w.model.still=false;return true}return false},
  /* the high note. Oh dear */
  HAGWASH(w,dt){stop(w,dt);face(w,P().pos,dt,w.qt<.4?7:.5);if(once(w,1)){play(w,'strong');shout(w,'happy')}if(w.qt>.42&&once(w,2)){loud('burp',w,1,.8);loud('zap',w,.6,.9);const m=at(w,.45,.75).clone();for(let i=0;i<3;i++){u.set(m.x+sin(w.yaw+(i-1)*.5)*3.2,m.y+1.6+i%2,m.z+cos(w.yaw+(i-1)*.5)*3.2);if(close(w))fx('beam',m,u.clone(),{color:'#e8ff70',t:.25,w:.13})}puff(w,'puff',.5,.75,9,'#a8d070',.8);puff(w,'spark',.6,.75,10,'#f4ff90')}
   if(w.qt>1.15&&once(w,3)){play(w,'look');word(w,'PARDON.','#d8ffb0',1.12);w.caught+=1}return w.qt>2.3},
  /* out like a candle. It is behind you. It has been there for hours */
  SOURPUFF(w,dt){stop(w,dt);const p=P(),r=w.model.root;if(once(w,1)){play(w,'notice');shout(w,'ask')}if(w.qt>.45&&once(w,2)){puff(w,'puff',0,.5,10,'#c8ccd8',.8);loud('puff',w,.6,1.2);w.off=1;r.visible=false}
   if(w.qt>1&&once(w,3)){const a0=p.yaw+Math.PI;for(const q of[0,.5,-.5,1,-1,1.6,-1.6]){const a=a0+q,x=p.pos.x+sin(a)*5,z=p.pos.z+cos(a)*5;if(K.blocked(w,x,z)||G.world.waterAt(x,z)!==null||G.world.free&&!G.world.free(x,z,.5)||Math.abs(G.world.heightAt(x,z)-p.pos.y)>3)continue;w.pos.set(x,G.world.heightAt(x,z),z);break}w.yaw=Math.atan2(p.pos.x-w.pos.x,p.pos.z-w.pos.z)+1.9;w.off=0;r.visible=true;puff(w,'puff',0,.5,7,'#c8ccd8',.6);play(w,'scratch');w.caught+=2;w.hold=1.8}
   return w.qt>3.1},
  /* this one is for you. Oh. Where did you go */
  NICKELKID(w,dt){const p=P().pos;if(w.qt<.75){stop(w,dt);face(w,p,dt,9);if(once(w,1)){play(w,'windup');shout(w,'ask');puff(w,'dust',-.4,.05,7,'#c8b8a0')}const d=Math.max(2,dist2(w.pos,p));w.qa=Math.atan2(p.x-w.pos.x,p.z-w.pos.z)+Math.atan(1.7/d)*(w.id%2?1:-1);w.qr=(d+3.5)/8;return false}
   const t=w.qt-.75,T=Math.min(1.9,w.qr);if(t<T){if(once(w,2)){w.model.play('');loud('dash',w,.6,1)}w.yaw=w.qa+.12*sin(t*9);w.speed=8;if(!shove(w,w.qa,8*dt))w.qr=0;if(beat(w,dt,.08))puff(w,'dust',-.4,.05,2,'#d8ccb8',.7);return false}
   w.speed=0;if(once(w,3)){play(w,'look');word(w,'HIC?','#c8f0ff',1.25);loud('burp',w,.4,1.8);w.caught+=2}if(t>T+1.3){face(w,p,dt,6);if(once(w,4))play(w,'tilt')}return t>T+2.1},
  /* good game. Good game. Good game. It has eight of them, so there is time */
  OHFER(w,dt){stop(w,dt);const p=P().pos,d=dist2(p,w.pos);face(w,p,dt,6);w.hold=.3;if(once(w,1)){play(w,'notice');shout(w,'ask');w.caught+=3}if(w.qt>.8&&once(w,2)||w.qt>2.7&&once(w,3))play(w,'bow');if(d<w.radius+2.1&&w.qr<1&&w.qt>1){w.qr=1;play(w,'happy');word(w,'GOOD GAME','#ffe0b0',1.2);puff(w,'heart',.4,.9,3);loud('pet',w,.6,1)}return w.qt>4.5},
  /* lets go of the end */
  BLIMPLE(w,dt){const p=P().pos;if(w.qt<.4){stop(w,dt);face(w,p,dt,8);if(once(w,1)){play(w,'notice');shout(w,'ask');w.qa=Math.atan2(w.pos.x-p.x,w.pos.z-p.z);w.qr=dist2(w.pos,p);w.qz=w.id%2?1:-1}return false}
   const k=w.qt-.4;if(k<2.1){if(beat(w,dt,.62)){play(w,'puff');loud('bounce',w,1,.36+.08*(w.qn%3))}w.qa+=w.qz*dt*(3.4+2.2*sin(k*7));w.qr+=clamp(3+1.3*sin(k*5.1)-w.qr,-9*dt,9*dt);const x=p.x+sin(w.qa)*w.qr,z=p.z+cos(w.qa)*w.qr;w.yaw=Math.atan2(x-w.pos.x,z-w.pos.z);w.pos.x=x;w.pos.z=z;w.speed=0;w.hopTo=.9+.7*sin(k*8.3);w.flying=true;if(w.qn%2)puff(w,'puff',-.4,.6,1,'#ffffff',.5);return false}
   w.flying=false;w.speed=0;if(once(w,2)){play(w,'faint');puff(w,'dust',0,.05,7,null,.7);loud('puff',w,.5,.7);w.caught+=2}if(k>3.3&&once(w,3)){play(w,'puff');loud('glide',w,.5,1.3)}return k>4.3&&!K.blocked(w,w.pos.x,w.pos.z)||k>5.4},
  /* in front of you, this time. And now it is behind a desk */
  RETCHLING(w,dt){stop(w,dt);face(w,P().pos,dt,w.qt<.6?9:1);if(once(w,1)){play(w,'notice');shout(w,'ask')}if(w.qt>.6&&once(w,2))play(w,'strong');if(w.qt>1.0&&once(w,3)){loud('burp',w,.9,1.25);loud('splash',w,.5,1.3);const f=w.radius+.85,x=w.pos.x+sin(w.yaw)*f,z=w.pos.z+cos(w.yaw)*f;puff(w,'water',w.radius+.3,.5,16,'#a8c838',.9);thing(w,'sick',x,z,16)}if(w.qt>1.75&&once(w,4)){play(w,'bow');word(w,'NEXT, PLEASE','#e8f0a0',1.25);w.caught+=1}return w.qt>3.5},
  /* that was not a chord. The rest of the air has to go somewhere */
  OOMPAPAW(w,dt){stop(w,dt);if(once(w,1)){play(w,'notice');loud('honk',w,.7,.62);loud('guitar',w,.35,.55);puff(w,'note',0,1.05,4,'#ff9a90',1)}if(w.qt>.85&&once(w,2)){w.model.play('');w.animT=9;loud('glide',w,.7,.55)}if(w.qt>.9&&w.qt<2.4&&beat(w,dt,.22))puff(w,'puff',.4,.8,1,'#f0e4d0',.45);if(w.qt>1.2)face(w,P().pos,dt,2);if(w.qt>1&&once(w,3))w.caught+=1;return w.qt>2.9}};
 const LONG={RIVETROUT:[13.2,6.6],DANGIT:[12,4],FLAMINGONE:[14,8],HAGWASH:[12.8,6.4],SOURPUFF:[14,7],NICKELKID:[8.2,8.2],OHFER:[8.7,8.7],BLIMPLE:[12.6,6.4],RETCHLING:[15.2,0],OOMPAPAW:[13,8]},
  LIKES={RIVETROUT:.85,DANGIT:.65,FLAMINGONE:.97,HAGWASH:.85,SOURPUFF:.7,NICKELKID:.6,OHFER:.65,BLIMPLE:.6,RETCHLING:.7,OOMPAPAW:.75};
 return{H,E,LONG,LIKES,update,things,clear(){for(const b of things){b.t=0;b.w=null;if(b.m)b.m.visible=false}}}}
