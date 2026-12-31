/* The buddies who live at Sunkeep: they wander, work, sleep, sit by the fire, and are glad to see you. */
import {THREE,part,merge,ball,GLOWMAT,damp,angDiff,dist2} from '../core/kit.js';import {blob} from "./home-kit.js";import {sp} from '../core/data.js';
const LINES=['is very happy here.','leans on your leg.','shows you a nice pebble.','hums a little. You feel it in your boots.','has decided you are furniture.','remembers the light.'];
export function createCrew(G,H){const A=[],MAX=G.phone?8:10,v=new THREE.Vector3(),FIRE=[13.2,-22];
 const hg=merge([part(blob(.17),'#ff6a9a',{p:[-.1,.08,0],s:[1,1,.6]}),part(blob(.17),'#ff6a9a',{p:[.1,.08,0],s:[1,1,.6]}),part(new THREE.ConeGeometry(.24,.32,8),'#ff6a9a',{p:[0,-.13,0],r:[Math.PI,0,0],s:[1,1,.6]})]),hearts=new THREE.InstancedMesh(hg,GLOWMAT,MAX);hearts.count=0;hearts.frustumCulled=false;G.scene.add(hearts);
 const free=(x,z,r)=>G.world.free?G.world.free(x,z,r):true;let acc=0,hT=50,near=false;
 const spot=(a,cx,cz,r0,r1)=>{for(let i=0;i<14;i++){const an=Math.random()*6.283,r=r0+Math.random()*(r1-r0),x=cx+Math.sin(an)*r,z=cz+Math.cos(an)*r;if(Math.hypot(x,z+40)>39||Math.hypot(x,z+52)<8)continue;if(x>-25&&x<-7&&z>-44&&z<-32)continue;if(!free(x,z,a.rad+.25))continue;a.tx=x;a.tz=z;return true}return false};
 const make=b=>{const m=G.creatures.make(b.sp,{dark:0}),s=sp(b.sp),a={b,sp:b.sp,m,rad:Math.max(.28,m.radius||s.h*.4),pos:new THREE.Vector3(),yaw:Math.random()*6.28,tx:0,tz:0,t:0,st:'idle',v:0,stuck:0,side:0,act:1+Math.random()*2,heart:0,run:0};
  if(!spot(a,0,-20,4,17)){a.tx=6;a.tz=-10}a.pos.set(a.tx,G.world.heightAt(a.tx,a.tz),a.tz);a.st='idle';a.t=1+Math.random()*4;m.root.position.copy(a.pos);return a};
 /* it grew: the new form stands where the old one stood */
 const regrow=a=>{const m=G.creatures.make(a.b.sp,{dark:0}),o=a.m;a.sp=a.b.sp;a.m=m;a.rad=Math.max(.28,m.radius||sp(a.sp).h*.4);m.root.position.copy(a.pos);m.root.rotation.y=a.yaw;o.dispose();a.act=4;m.play('happy');v.copy(a.pos).y+=m.height*.6;G.fx.burst&&G.fx.burst('star',v,{color:'#ffe070',n:20})};
 const drop=i=>{const a=A[i];a.m.dispose();A.splice(i,1)};
 const jobOf=b=>H.list.findIndex(r=>r.b.worker===b.uid&&!r.con);
 function sync(){const box=near?G.save.d.box:[],want=[];for(const b of box)if(jobOf(b)>=0&&want.length<MAX)want.push(b);for(const b of box)if(want.length<MAX&&!want.includes(b))want.push(b);
  for(let i=A.length-1;i>=0;i--)if(!want.includes(A[i].b))drop(i);else if(A[i].sp!==A[i].b.sp)regrow(A[i]);for(const b of want)if(!A.some(a=>a.b===b)){A.push(make(b));break}}
 function think(a,night){const j=jobOf(a.b),site=H.sites[0];
  if(site){a.st='help';const r=H.list[site.i],an=(A.indexOf(a)*1.9);a.tx=r.b.x+Math.sin(an)*(r.f[0]*.5+1.2);a.tz=r.b.z+Math.cos(an)*(r.f[1]*.5+1.2);a.t=3;return}
  if(night){a.st='bed';const h=H.list.find(r=>r.b.k==='cottage'&&!r.con)||H.list.find(r=>r.b.k==='barn'&&!r.con);if(h)spot(a,h.b.x,h.b.z,4.4,7.5);else spot(a,FIRE[0],FIRE[1],4.6,8);a.t=20+Math.random()*10;return}
  if(j>=0){const w=H.workSpot(j);a.st='work';a.tx=w[0];a.tz=w[1];a.fx=H.list[j].b.x;a.fz=H.list[j].b.z;a.j=j;a.t=14+Math.random()*10;return}
  const h=G.sky.hour;if(h>18.2&&Math.random()<.7&&spot(a,FIRE[0],FIRE[1],4.4,6.5)){a.st='fire';a.fx=FIRE[0];a.fz=FIRE[1];a.t=16;return}
  a.st='idle';a.run=Math.random()<.2?1:0;if(Math.random()<.45)spot(a,0,-20,3,22);else spot(a,a.pos.x,a.pos.z,3,11);a.t=5+Math.random()*7}
 function drive(a,dt,night){const dx=a.tx-a.pos.x,dz=a.tz-a.pos.z,d=Math.hypot(dx,dz),me=G.player.pos,pd=dist2(me,a.pos),greet=a.st==='idle'&&pd<3.2&&a.greet>0;let sp0=0;
  if(d>.45&&!greet){const want=(a.st==='help'||a.run)?3.1:1.45;sp0=want*Math.min(1,.35+d*.5);let y=Math.atan2(dx,dz)+a.side;a.yaw+=angDiff(a.yaw,y)*(1-Math.exp(-6*dt));const ox=a.pos.x,oz=a.pos.z;a.pos.x+=Math.sin(a.yaw)*sp0*dt;a.pos.z+=Math.cos(a.yaw)*sp0*dt;G.world.collide(a.pos,a.rad*.8);const mv=Math.hypot(a.pos.x-ox,a.pos.z-oz);
   if(mv<sp0*dt*.45){a.stuck+=dt;if(a.stuck>.35&&!a.side)a.side=(Math.random()<.5?-1:1)*1.35;if(a.stuck>5){if(G.fx.burst)G.fx.burst('puff',a.pos,{n:6});a.pos.x=a.tx;a.pos.z=a.tz;a.stuck=0}}else{a.stuck=Math.max(0,a.stuck-dt*.6);if(a.side&&(a.sideT=(a.sideT||0)+dt)>1.1){a.side=0;a.sideT=0}}a.here=0}
  else{a.here=1;a.side=0;a.stuck=0;let fy=null;if(a.st==='work'||a.st==='fire')fy=Math.atan2(a.fx-a.pos.x,a.fz-a.pos.z);else if(a.st==='help'&&H.sites[0]){const r=H.list[H.sites[0].i];fy=Math.atan2(r.b.x-a.pos.x,r.b.z-a.pos.z)}else if(pd<4&&!night)fy=Math.atan2(me.x-a.pos.x,me.z-a.pos.z);if(fy!==null)a.yaw+=angDiff(a.yaw,fy)*(1-Math.exp(-5*dt))}
  a.greet=pd<6?(a.greet===undefined?4:a.greet-dt):4;a.v=damp(a.v,sp0,9,dt);a.pos.y=G.world.groundAt?G.world.groundAt(a.pos.x,a.pos.z,a.pos.y):G.world.heightAt(a.pos.x,a.pos.z);
  a.act-=dt;if(a.act<=0&&a.here){if(a.st==='work'||a.st==='help'){a.m.play('attack');a.act=1.7+Math.random()*1.6;H.workFx(a)}else if(a.st==='bed'){a.act=Math.max(2,a.m.play('sleep')||3);if(pd<18)G.fx.burst&&G.fx.burst('puff',v.copy(a.pos).setY(a.pos.y+a.m.height),{n:1,size:.5})}else{const r=Math.random();a.m.play(r<.3?'happy':r<.55?'notice':'eat');a.act=5+Math.random()*7}}
  a.t-=dt;if(a.t<=0||(a.st!=='help'&&H.sites.length))think(a,night)}
 G.on('grown',b=>{const a=A.find(x=>x.b===b);if(a&&a.sp!==b.sp)regrow(a)});
 return{list:A,hearts,sync,actor:u=>A.find(a=>a.b.uid===u),
  nearest(p,r){let b=null,bd=r;for(const a of A){const d=dist2(a.pos,p);if(d<bd){bd=d;b=a}}return b},
  pet(a){a.m.play('happy');a.yaw=Math.atan2(G.player.pos.x-a.pos.x,G.player.pos.z-a.pos.z);a.t=3;a.tx=a.pos.x;a.tz=a.pos.z;a.st='idle';v.copy(a.pos).y+=a.m.height+.2;G.fx.burst&&G.fx.burst('heart',v,{color:'#ff7ab0',n:5});G.audio.play('pet',{pos:a.pos});if(a.heart)this.take(a);else G.ui.toast((a.b.nick||a.b.sp)+' '+LINES[(Math.random()*LINES.length)|0],{icon:'heart'})},
  take(a){a.heart=0;v.copy(a.pos).y+=a.m.height+.4;G.fx.burst&&G.fx.burst('heart',v,{color:'#ff7ab0',n:9});G.audio.play('heart',{pos:a.pos});G.save.give('heart',1);G.save.d.home.hearts=(G.save.d.home.hearts||0)+1;G.ui.toast('A gratitude heart from '+(a.b.nick||a.b.sp)+'.',{icon:'heart'})},
  scatter(){for(const a of A){a.t=0;a.st='idle'}},
  update(dt,isNear){near=isNear;acc-=dt;if(acc<=0){acc=.25;sync()}const h=G.sky.hour,night=h>21.6||h<5.8;
   if(!near){hearts.count=0;return}for(const a of A){if(G.mode==='play'||G.mode==='build'||G.mode==='talk')drive(a,dt,night);a.m.setMove(a.v,{});const r=a.m.root;r.position.copy(a.pos);r.rotation.y=a.yaw;a.m.update(dt)}
   if(G.playing&&A.length){hT-=dt;if(hT<=0){hT=(H.has('statue')?45:85)+Math.random()*50;const a=A[(Math.random()*A.length)|0];a.heart=1}}
   let n=0;for(const a of A)if(a.heart){v.copy(a.pos);v.y+=a.m.height+.55+Math.sin(G.time*3+a.yaw)*.08;const c=Math.cos(G.time*2),s=Math.sin(G.time*2);M.set(c,0,s,v.x,0,1,0,v.y,-s,0,c,v.z,0,0,0,1);hearts.setMatrixAt(n++,M);if(G.playing&&dist2(a.pos,G.player.pos)<1.35+a.rad)this.take(a)}hearts.count=n;hearts.visible=n>0;if(n)hearts.instanceMatrix.needsUpdate=true}}}
const M=new THREE.Matrix4();
