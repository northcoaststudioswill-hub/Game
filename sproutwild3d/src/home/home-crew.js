/* The buddies who live at Sunkeep: they wander, work, sleep, sit by the fire, and are glad to see you.
   For home-friends.js: near · first (uids who must be out) · stage(spot) waits them by the gate · meet(buddies,spot) runs them to you · wave(buddies,t) one hop each · fly(from,actor,n,done) hearts */
import {THREE,part,merge,ball,GLOWMAT,damp,angDiff,dist2} from '../core/kit.js';import {blob} from "./home-kit.js";import {sp} from '../core/data.js';import {signs,growing} from '../play/battle-buddy-signs.js';
const LINES=['is very happy here.','leans on your leg.','shows you a nice pebble.','hums a little. You feel it in your boots.','has decided you are furniture.','remembers the light.'];
export function createCrew(G,H){const A=[],MAX=G.phone?8:10,v=new THREE.Vector3(),FIRE=[13.2,-22];
 const hg=merge([part(blob(.17),'#ff6a9a',{p:[-.1,.08,0],s:[1,1,.6]}),part(blob(.17),'#ff6a9a',{p:[.1,.08,0],s:[1,1,.6]}),part(new THREE.ConeGeometry(.24,.32,8),'#ff6a9a',{p:[0,-.13,0],r:[Math.PI,0,0],s:[1,1,.6]})]),FLY=9,hearts=new THREE.InstancedMesh(hg,GLOWMAT,MAX+FLY);hearts.count=0;hearts.frustumCulled=false;G.scene.add(hearts);
 const free=(x,z,r)=>G.world.free?G.world.free(x,z,r):true;let acc=0,hT=50,near=false,first=null,gift=false;const flights=[];for(let i=0;i<FLY;i++)flights.push({on:false,t:0,s:0,from:new THREE.Vector3(),a:null,end:null});
 const spot=(a,cx,cz,r0,r1)=>{for(let i=0;i<14;i++){const an=Math.random()*6.283,r=r0+Math.random()*(r1-r0),x=cx+Math.sin(an)*r,z=cz+Math.cos(an)*r;if(Math.hypot(x,z+40)>39||Math.hypot(x,z+52)<8)continue;if(x>-25&&x<-7&&z>-44&&z<-32)continue;if(!free(x,z,a.rad+.25))continue;a.tx=x;a.tz=z;return true}return false};
 const make=b=>{const m=G.creatures.make(b.sp,{dark:0}),s=sp(b.sp),a={b,sp:b.sp,m,rad:Math.max(.28,m.radius||s.h*.4),pos:new THREE.Vector3(),yaw:Math.random()*6.28,tx:0,tz:0,t:0,st:'idle',v:0,stuck:0,side:0,act:1+Math.random()*2,heart:0,run:0,sg:{},hop:0,off:0,met:0,petT:-99,noT:-99};
  if(!spot(a,0,-20,4,17)){a.tx=6;a.tz=-10}a.pos.set(a.tx,G.world.heightAt(a.tx,a.tz),a.tz);a.st='idle';a.t=1+Math.random()*4;m.root.position.copy(a.pos);return a};
 /* it grew: the new form stands where the old one stood */
 const regrow=a=>{const m=G.creatures.make(a.b.sp,{dark:0}),o=a.m;a.sp=a.b.sp;a.m=m;a.rad=Math.max(.28,m.radius||sp(a.sp).h*.4);m.root.position.copy(a.pos);m.root.rotation.y=a.yaw;o.dispose();a.act=4;m.play('happy');v.copy(a.pos).y+=m.height*.6;G.fx.burst&&G.fx.burst('star',v,{color:'#ffe070',n:20})};
 const drop=i=>{const a=A[i];a.m.dispose();A.splice(i,1)};
 const jobOf=b=>H.list.findIndex(r=>r.b.worker===b.uid&&!r.con);
 function sync(){const box=near?G.save.d.box:[],want=[];if(first&&near)for(const u of first){const b=box.find(q=>q.uid===u);if(b&&want.length<MAX)want.push(b)}for(const b of box)if(jobOf(b)>=0&&!want.includes(b)&&want.length<MAX)want.push(b);for(const b of box)if(want.length<MAX&&growing(b)===3&&!want.includes(b))want.push(b);for(const b of box)if(want.length<MAX&&!want.includes(b))want.push(b);
  for(let i=A.length-1;i>=0;i--)if(!want.includes(A[i].b))drop(i);else if(A[i].sp!==A[i].b.sp)regrow(A[i]);for(const b of want)if(!A.some(a=>a.b===b)){A.push(make(b));break}}
 /* running to meet Will: a place in an arc in front of him, the middle left open. Then its own hop, a look, and back to its day */
 const HOP={curious:'hopspin',timid:'happy',calm:'cuddle',fierce:'happy'};
 function greetTo(a,dt){const p=G.player.pos,me=G.player.yaw+a.off,r=1.9+a.rad+(Math.abs(a.off)>1.2?.5:0);let x=p.x+Math.sin(me)*r,z=p.z+Math.cos(me)*r;/* while Will is still in the gate: two rows just inside it, the way through left open */
  const c=Math.hypot(p.x,p.z+40);let slot=false;if(c>38.6||Math.hypot(x,z+40)>40){const nx=p.x/(c||1),nz=(p.z+40)/(c||1),i=Math.max(0,OFF.indexOf(a.off)),row=39.6-(i>>1)*1.7,l=(i%2?-1:1)*(1.35+.25*(i>>1)+a.rad*.5);x=nx*row+nz*l;z=nz*row-nx*l-40;slot=true}
  if(free(x,z,a.rad*.8)){a.tx=x;a.tz=z}a.mt+=dt;const d=dist2(p,a.pos);if(a.met===1&&(a.here||!slot&&d<r+.7&&d>1)){a.met=2;a.mt=0;a.tx=a.pos.x;a.tz=a.pos.z;const h=HOP[sp(a.sp).temper]||'happy';if(!a.m.play(h))a.m.play('happy');v.copy(a.pos).y+=a.m.height+.3;if(gift&&d<9){gift=false;G.save.give('heart',1);G.save.d.home.hearts=(G.save.d.home.hearts||0)+1;G.audio.play('heart',{pos:a.pos});G.fx.burst&&G.fx.burst('heart',v,{color:'#ff7ab0',n:9})}else G.fx.burst&&G.fx.burst('heart',v,{color:'#ff7ab0',n:3});try{G.audio.voice&&G.audio.voice(a.sp,'happy',{pos:a.pos})}catch(e){}}
  else if(a.met===2){a.tx=a.pos.x;a.tz=a.pos.z;if(a.mt>3.4)a.met=3}if(a.met===1&&a.mt>16||a.met===3){a.met=0;a.st='idle';a.t=0;first=null}}
 function think(a,night){if(a.met){a.st='meet';a.t=9;return}const j=jobOf(a.b),site=H.sites[0];
  if(site){a.st='help';const r=H.list[site.i],an=(A.indexOf(a)*1.9);a.tx=r.b.x+Math.sin(an)*(r.f[0]*.5+1.2);a.tz=r.b.z+Math.cos(an)*(r.f[1]*.5+1.2);a.t=3;return}
  if(night){a.st='bed';const h=H.list.find(r=>r.b.k==='cottage'&&!r.con)||H.list.find(r=>r.b.k==='barn'&&!r.con);if(h)spot(a,h.b.x,h.b.z,4.4,7.5);else spot(a,FIRE[0],FIRE[1],4.6,8);a.t=20+Math.random()*10;return}
  if(j>=0){const w=H.workSpot(j);a.st='work';a.tx=w[0];a.tz=w[1];a.fx=H.list[j].b.x;a.fz=H.list[j].b.z;a.j=j;a.t=14+Math.random()*10;return}
  const h=G.sky.hour;if(h>18.2&&Math.random()<.7&&spot(a,FIRE[0],FIRE[1],4.4,6.5)){a.st='fire';a.fx=FIRE[0];a.fz=FIRE[1];a.t=16;return}
  a.st='idle';a.run=Math.random()<.2?1:0;if(Math.random()<.45)spot(a,0,-20,3,22);else spot(a,a.pos.x,a.pos.z,3,11);a.t=5+Math.random()*7}
 function drive(a,dt,night){const dx=a.tx-a.pos.x,dz=a.tz-a.pos.z,d=Math.hypot(dx,dz),me=G.player.pos,pd=dist2(me,a.pos),greet=a.st==='idle'&&pd<3.2&&a.greet>0;let sp0=0;
  if(d>.45&&!greet){const want=a.st==='meet'?5.4:(a.st==='help'||a.run)?3.1:1.45;sp0=want*Math.min(1,.35+d*.5);let y=Math.atan2(dx,dz)+a.side;a.yaw+=angDiff(a.yaw,y)*(1-Math.exp(-6*dt));const ox=a.pos.x,oz=a.pos.z;a.pos.x+=Math.sin(a.yaw)*sp0*dt;a.pos.z+=Math.cos(a.yaw)*sp0*dt;G.world.collide(a.pos,a.rad*.8);const mv=Math.hypot(a.pos.x-ox,a.pos.z-oz);
   if(mv<sp0*dt*.45){a.stuck+=dt;if(a.stuck>.35&&!a.side)a.side=(Math.random()<.5?-1:1)*1.35;if(a.stuck>5){if(G.fx.burst)G.fx.burst('puff',a.pos,{n:6});a.pos.x=a.tx;a.pos.z=a.tz;a.stuck=0}}else{a.stuck=Math.max(0,a.stuck-dt*.6);if(a.side&&(a.sideT=(a.sideT||0)+dt)>1.1){a.side=0;a.sideT=0}}a.here=0}
  else{a.here=1;a.side=0;a.stuck=0;let fy=null;if(a.st==='work'||a.st==='fire')fy=Math.atan2(a.fx-a.pos.x,a.fz-a.pos.z);else if(a.st==='help'&&H.sites[0]){const r=H.list[H.sites[0].i];fy=Math.atan2(r.b.x-a.pos.x,r.b.z-a.pos.z)}else if(a.st==='meet'||pd<4&&!night)fy=Math.atan2(me.x-a.pos.x,me.z-a.pos.z);if(fy!==null)a.yaw+=angDiff(a.yaw,fy)*(1-Math.exp(-5*dt))}
  a.greet=pd<6?(a.greet===undefined?4:a.greet-dt):4;a.v=damp(a.v,sp0,9,dt);a.pos.y=G.world.groundAt?G.world.groundAt(a.pos.x,a.pos.z,a.pos.y):G.world.heightAt(a.pos.x,a.pos.z);
  if(a.hop>0&&(a.hop-=dt)<=0){a.m.play('happy');a.act=3}
  a.act-=dt;if(a.act<=0&&a.here&&a.st!=='meet'){if(a.st==='work'||a.st==='help'){a.m.play('attack');a.act=1.7+Math.random()*1.6;H.workFx(a)}else if(a.st==='bed'){a.act=Math.max(2,a.m.play('sleep')||3);if(pd<18)G.fx.burst&&G.fx.burst('puff',v.copy(a.pos).setY(a.pos.y+a.m.height),{n:1,size:.5})}else{const r=Math.random();a.m.play(r<.3?'happy':r<.55?'notice':'eat');a.act=5+Math.random()*7}}
  if(a.st==='meet'){greetTo(a,dt);return}a.t-=dt;if(a.t<=0||(a.st!=='help'&&H.sites.length))think(a,night)}
 /* new friends join the run as soon as their body is there: four a second */
 let meeting=null;const OFF=[-.62,.62,-1.15,1.15,-1.6];
 function muster(dt){const Q=meeting,p=G.player.pos;Q.t+=dt;let left=0;Q.L.forEach((b,i)=>{const a=A.find(x=>x.b===b);if(a&&a.met)return;if(!a||!G.playing){left++;return}
   if(dist2(a.pos,p)>13){const f=G.player.yaw;let ok=false;Q.spot(i,v);if(dist2(v,p)<14)ok=true;for(let k=0;k<8&&!ok;k++){const an=f+[.5,-.5,.9,-.9,.2,1.4,-1.4,2.4][(k+i)%8],r=9;v.set(p.x+Math.sin(an)*r,0,p.z+Math.cos(an)*r);ok=Math.hypot(v.x,v.z+40)<38&&Math.hypot(v.x,v.z+52)>8&&free(v.x,v.z,a.rad+.25)}if(ok){a.pos.set(v.x,G.world.heightAt(v.x,v.z),v.z)}}
   a.met=1;a.mt=0;a.off=OFF[i];a.st='meet';a.t=9;a.here=0;a.stuck=0;a.side=0;a.tx=p.x;a.tz=p.z;face(a,p)});if(!left||Q.t>6)meeting=null}
 G.on('newgame',()=>{meeting=first=null;gift=false;for(const f of flights)f.on=false});G.on('loaded',()=>{meeting=first=null;gift=false;for(const f of flights)f.on=false});
 G.on('grown',b=>{const a=A.find(x=>x.b===b);if(a&&a.sp!==b.sp)regrow(a)});
 const face=(a,p)=>{a.yaw=Math.atan2(p.x-a.pos.x,p.z-a.pos.z)};
 return{list:A,hearts,sync,get near(){return near},get first(){return first},set first(u){first=u},
  /* they wait just inside the gate you are nearest, looking out */
  stage(spot){let i=0;for(const a of A)if(first&&first.includes(a.b.uid)&&!a.met){spot(i++,v);if(a.st!=='wait'){a.pos.copy(v);a.pos.y=G.world.heightAt(v.x,v.z);a.st='wait';a.v=0;face(a,G.player.pos)}a.tx=a.pos.x;a.tz=a.pos.z;a.t=4}},
  meet(L,spot){first=L.map(b=>b.uid);gift=true;meeting={L,spot,t:0}},
  wave(L,t){for(const b of L){const a=A.find(x=>x.b===b);if(a)a.hop=t+Math.min(2.4,dist2(a.pos,G.player.pos)*.07)}},
  fly(from,to,n,done){for(let i=0;i<Math.min(n,FLY);i++){const f=flights[i];f.on=true;f.t=-i*.1;f.s=(i%3-1)*.35;f.from.copy(from);f.a=to;f.end=i===Math.min(n,FLY)-1?done:null}},actor:u=>A.find(a=>a.b.uid===u),
  nearest(p,r){let b=null,bd=r;for(const a of A){const d=dist2(a.pos,p);if(d<bd){bd=d;b=a}}return b},
  pet(a){a.m.play('happy');a.yaw=Math.atan2(G.player.pos.x-a.pos.x,G.player.pos.z-a.pos.z);a.t=3;a.tx=a.pos.x;a.tz=a.pos.z;a.st='idle';a.met=0;a.petT=G.time;v.copy(a.pos).y+=a.m.height+.2;G.fx.burst&&G.fx.burst('heart',v,{color:'#ff7ab0',n:5});G.audio.play('pet',{pos:a.pos});if(a.heart)this.take(a);else G.ui.toast((a.b.nick||a.b.sp)+' '+LINES[(Math.random()*LINES.length)|0],{icon:'heart'})},
  take(a){a.heart=0;v.copy(a.pos).y+=a.m.height+.4;G.fx.burst&&G.fx.burst('heart',v,{color:'#ff7ab0',n:9});G.audio.play('heart',{pos:a.pos});G.save.give('heart',1);G.save.d.home.hearts=(G.save.d.home.hearts||0)+1;G.ui.toast('A gratitude heart from '+(a.b.nick||a.b.sp)+'.',{icon:'heart'})},
  scatter(){for(const a of A)if(!a.met){a.t=0;a.st='idle'}},
  update(dt,isNear){near=isNear;acc-=dt;if(acc<=0){acc=.25;sync()}if(meeting)muster(dt);const h=G.sky.hour,night=h>21.6||h<5.8;
   let n=0;for(const f of flights)if(f.on){if(G.mode!=='menu')f.t+=dt;if(f.t<0)continue;const k=Math.min(1,f.t/.62),e=k*k*(3-2*k),q=f.a.pos;v.set(f.from.x+(q.x-f.from.x)*e+f.s*Math.sin(k*3.14),f.from.y+(q.y+f.a.m.height*.62-f.from.y)*e+Math.sin(k*3.14)*.75,f.from.z+(q.z-f.from.z)*e+f.s*Math.sin(k*3.14));const c=G.camera.matrixWorld.elements,z=.55*(1-.35*k);M.set(c[0]*z,c[4]*z,c[8]*z,v.x,c[1]*z,c[5]*z,c[9]*z,v.y,c[2]*z,c[6]*z,c[10]*z,v.z,0,0,0,1);hearts.setMatrixAt(n++,M);if(k>=1){f.on=false;G.fx.burst&&G.fx.burst('heart',v,{color:'#ff9ac0',n:2,size:.6});if(f.end)f.end();f.end=null;f.a=null}}
   if(!near){hearts.count=n;hearts.visible=n>0;if(n)hearts.instanceMatrix.needsUpdate=true;return}for(const a of A){if(G.mode==='play'||G.mode==='build'||G.mode==='talk')drive(a,dt,night);a.m.setMove(a.v,{});const r=a.m.root;r.position.copy(a.pos);r.rotation.y=a.yaw;const foot=signs(G,a.sg,a.b,a.m,a.pos,a.yaw,dt,a.st==='meet'||a.v>.4)&&a.here,lk=a.st==='meet'||a.st==='wait'?2:foot?1:0;if(lk===2){a.eye=a.eye||new THREE.Vector3();a.eye.copy(G.player.pos).y+=1.3;a.m.lookAt(a.eye)}else if(lk)a.m.lookAt(a.sg.look);else if(a.lk)a.m.lookAt(null);a.lk=lk;a.m.update(dt)}
   if(G.playing&&A.length){hT-=dt;if(hT<=0){hT=(H.has('statue')?45:85)+Math.random()*50;const a=A[(Math.random()*A.length)|0];a.heart=1}}
   for(const a of A)if(a.heart){v.copy(a.pos);v.y+=a.m.height+.55+Math.sin(G.time*3+a.yaw)*.08;const c=Math.cos(G.time*2),s=Math.sin(G.time*2);M.set(c,0,s,v.x,0,1,0,v.y,-s,0,c,v.z,0,0,0,1);hearts.setMatrixAt(n++,M);if(G.playing&&dist2(a.pos,G.player.pos)<1.35+a.rad)this.take(a)}hearts.count=n;hearts.visible=n>0;if(n)hearts.instanceMatrix.needsUpdate=true}}}
const M=new THREE.Matrix4();
