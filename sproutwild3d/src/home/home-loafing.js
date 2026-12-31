/* What the buddies at Sunkeep do when they have nothing to do: nothing, but with conviction.
   watch: sits three metres from a scaffold or a busy building and follows the work with its whole face. Some fall asleep doing it.
   play:  two of them, one after the other, round the well or the hay cart, until the front one turns round and it all goes the other way.
   sun:   noon to four, on its back by the hay, feet in the air. For home-crew.js: pick(a) -> took something on   live(a,dt,pd) once it is under way   lie(a,root,dt) turns it over */
import {THREE,damp} from '../core/kit.js';import {runs,bask} from './home-odd.js';
const ROUND=[[-9.5,-27.5,3.1],[-15,-16.4,3.2]],HAY=[-15,-16.4],SUN=[[-3.4,1.2],[-3.6,-1.4],[-1.6,3.4],[2.8,3.0]];
const UP={air:true},FLAT={};
export function createLoafing(G,H,A,{free}){const R=Math.random,v=new THREE.Vector3();
 const n=st=>{let k=0;for(const a of A)if(a.st===st)k++;return k};
 /* somebody is really working there, and it is not nap time */
 const busy=()=>{const h=G.sky.hour,L=[];for(const c of H.sites)if(c.hands)L.push([c.r,c]);if(h>=6.5&&h<20&&!(h>=12&&h<13.4))for(const r of H.list)if(!r.con&&(r.b.worker||r.b.team&&r.b.team.length))L.push([r,null]);return L};
 function watch(a){const L=busy();if(!L.length)return false;const site=L.find(q=>q[1]),q=site&&R()<.75?site:L[(R()*L.length)|0],r=q[0],f=r.f,i0=(R()*8)|0;
  for(let i=0;i<8;i++){const an=r.b.yaw+((i+i0)%8-3.5)*.42,s=Math.sin(an),c=Math.cos(an),d=Math.min(f[0]*.5/Math.max(.01,Math.abs(s)),f[1]*.5/Math.max(.01,Math.abs(c)))+2.6+a.rad+R()*.6,x=r.b.x+s*d,z=r.b.z+c*d;if(!free(x,z,a.rad+.2)||Math.hypot(x,z+40)>39)continue;let near=false;for(const o of A)if(o!==a&&o.st==='watch'&&Math.hypot(o.tx-x,o.tz-z)<o.rad+a.rad+.35)near=true;if(near)continue;
   a.st='watch';a.tx=x;a.tz=z;a.fx=r.b.x;a.fz=r.b.z;a.of=r;a.run=q[1]?1:0;a.t=22+R()*22;a.nod=R()<.4?8+R()*8:1e9;a.act=2;a.pose=null;return true}return false}
 function play(a){if(!runs(a.sp))return false;let o=null;for(const b of A)if(b!==a&&runs(b.sp)&&b.st==='idle'&&!b.met&&!b.heart&&Math.hypot(b.pos.x-a.pos.x,b.pos.z-a.pos.z)<16){o=b;break}if(!o)return false;const c=ROUND[Math.hypot(a.pos.x-ROUND[0][0],a.pos.z-ROUND[0][1])<Math.hypot(a.pos.x-ROUND[1][0],a.pos.z-ROUND[1][1])?0:1],T=11+R()*7,g={c,dir:R()<.5?1:-1,sw:3+R()*3,lead:a,an:Math.atan2(a.pos.x-c[0],a.pos.z-c[1])};
  for(const b of[a,o]){b.st='play';b.g=g;b.t=T;b.act=1;b.run=0;b.pose=null}step(a,0);step(o,0);return true}
 function step(a,dt){const g=a.g,r=g.c[2]+a.rad,lead=g.lead===a;if(lead){g.an=Math.atan2(a.pos.x-g.c[0],a.pos.z-g.c[1]);g.sw-=dt}const an=lead?g.an+g.dir*.75:Math.atan2(a.pos.x-g.c[0],a.pos.z-g.c[1])+g.dir*.75;a.tx=g.c[0]+Math.sin(an)*r;a.tz=g.c[1]+Math.cos(an)*r;a.fast=lead?3.5:3.7}
 function sun(a){for(let i=0;i<4;i++){const q=SUN[(i+(R()*4|0))%4],x=HAY[0]+q[0]+R()*.5,z=HAY[1]+q[1]+R()*.5;if(!free(x,z,a.rad+.15)||A.some(o=>o!==a&&(o.st==='sun')&&Math.hypot(o.tx-x,o.tz-z)<o.rad+a.rad+.3))continue;a.st='sun';a.tx=x;a.tz=z;a.t=35+R()*40;a.act=1;a.run=0;a.pose=null;return true}return false}
 return{
  pick(a){const h=G.sky.hour;if(a.heart)return false;if(h>=12&&h<16&&n('sun')<3&&R()<.42&&sun(a))return true;if(n('watch')<(H.sites.length?4:3)&&R()<(H.sites.length?.85:.5)&&watch(a))return true;if(h>6&&h<19&&n('play')<2&&R()<.35)return play(a);return false},
  live(a,dt,pd){
   if(a.st==='play'){if(a.g.lead===a&&a.g.sw<=0){a.g.sw=3+R()*4;a.g.dir*=-1;a.m.play('hopspin')||a.m.play('happy')}step(a,dt);if(a.t<1.6&&a.act>-1){a.tx=a.pos.x;a.tz=a.pos.z;if(a.act<50){a.act=99;a.m.play('happy')}}return}
   if(!a.here)return;
   if(a.st==='sun'){if(!a.flip&&a.v<.05){a.flip=1;a.act=.9;a.m.play('sleep')}else if(a.flip&&a.act<=0){a.act=4+R()*5;if(a.m.clip!=='sleep')a.m.play('sleep');if(pd<18&&G.fx.burst)G.fx.burst('puff',v.copy(a.pos).setY(a.pos.y+a.m.height),{n:1,size:.45})}return}
   /* watching: it nods along, is proud when something lands, and drops off */
   if((a.nod-=dt)<=0){if(a.pose!=='sleep'){a.pose='sleep';a.m.play('sleep')}if(pd<18&&a.act<=0){a.act=3+R()*3;G.fx.burst&&G.fx.burst('puff',v.copy(a.pos).setY(a.pos.y+a.m.height),{n:1,size:.4})}return}
   if(a.act<=0){a.act=2.5+R()*4;const k=R();a.m.play(k<.35?'tilt':k<.6?'look':k<.8?'stretch':'happy')}},
  /* over it goes, and back again. The upright ones lie on their backs and look at the sky, those on four legs roll right over, feet on top (home-odd.js). How high it has to be lifted for that
    depends on the body and on how it sleeps, so once it lies still its underside is looked for and put on the ground */
  air:a=>a.over>.05?UP:FLAT,
  lie(a,r,dt){const how=bask(a.sp),to=a.flip&&a.st==='sun'&&how!=='flat'?1:0,k=a.over=Math.abs((a.over||0)-to)<.004?to:damp(a.over||0,to,5,dt);if(k<=0){a.low=null;a.still=0;if(r.rotation.order!=='XYZ'){r.rotation.set(0,a.yaw,0);r.rotation.order='XYZ'}return}const h=a.m.height,over=how==='over',w=Math.sin(G.time*1.3+a.rad*9)*.05;r.rotation.order='YXZ';
   if(over)r.rotation.z=k*(Math.PI-.2+w);else r.rotation.x=-k*(1.5+w*.6);
   if(to&&k>.97&&(a.still=(a.still||0)+dt)>.7){a.still=-6;const g=a.m.mesh,n=g.geometry.attributes.position.count;const Y=[];r.updateMatrixWorld(true);if(g.skeleton)g.skeleton.update();for(let i=0;i<n;i+=5){g.getVertexPosition(i,v);g.localToWorld(v);Y.push(v.y)}/* not the lowest hair of it: leaves and tails give way */Y.sort((p,q)=>p-q);a.low=r.position.y-Y[(Y.length*.09)|0]}
   const up=a.low!==null&&a.low!==undefined?a.low:over?h*.8:h*.3;a.lift=a.lift===undefined||k<.05?up:damp(a.lift,up,4,dt);r.position.y+=a.lift*k+Math.sin(k*Math.PI)*.12}}}
