/* THE RING. At half past eight in the evening some of the buddies who live at Sunkeep walk over and sit down on the paving before the Great Lantern, a small one
   leaning on a big one, until it gets light. Two at first, one more for every Sigil, six at most, and always out of the crew that is there anyway.
   Nobody mentions it. Come close and they look at you, shuffle, and look back at the light. */
import {THREE,dist2} from '../core/kit.js';import {SPOTS} from '../core/data.js';import {leans} from './home-odd.js';
const [LX,LZ]=SPOTS.lantern,R=9.25,FROM=20.5,TO=5.4,PAIR=[-.3,.42,-.86];/* the way from the south stays open */
export function createRing(G,A){let forced=null,key='',T=[];const flame=new THREE.Vector3(LX,G.world.heightAt(LX,LZ)+7.2,LZ),eye=new THREE.Vector3();
 const want=()=>{const d=G.save.d;if(d.quest==='end')return 0;if(forced!==null)return forced;const h=G.sky.hour;return h>=FROM||h<TO?Math.min(6,2+d.sigils.length):0};
 /* biggest beside smallest, the next two likewise. The small one sits on the side it leans from */
 function seats(){const L=T.slice().sort((a,b)=>b.m.height-a.m.height),n=L.length;for(let i=0;i<n;i++){const big=i<n-i-1||n%2&&i===n>>1,k=big?i:n-1-i,mate=big?L[n-1-i]:L[k],two=mate!==L[i];let t=PAIR[k%3];if(!big)t-=(mate.rad+L[i].rad)*.82/R;const a=L[i],r=R+(k===1?.35:0);a.seat={x:LX+Math.sin(t)*r,z:LZ+Math.cos(t)*r,lean:!big&&two&&leans(a.sp)&&leans(mate.sp),k:i}}}
 const put=(a,q)=>{a.pos.set(q.x,G.world.groundAt(q.x,q.z,a.pos.y+3),q.z);a.yaw=Math.atan2(LX-q.x,LZ-q.z);a.v=0;a.here=1;a.stuck=0};
 const F={
  force(n){if(n!==undefined)forced=n===null?null:Math.max(0,Math.min(6,n|0));return T.slice()},
  update(near,snap,live){const n=near?Math.min(want(),A.length):0;T=T.filter(a=>A.includes(a)&&!a.met).slice(0,n);if(T.length<n)for(const a of A){if(T.length>=n)break;if(!a.met&&a.st!=='wait'&&!T.includes(a))T.push(a)}
   const k=T.map(a=>a.b.uid+a.sp).join();if(k!==key){key=k;for(const a of A)if(a.seat&&!T.includes(a)){a.seat=null;if(a.st==='ring'){a.st='idle';a.t=0;a.pose=null;a.m.play('stretch')}}seats();for(const a of T)a.t=0}
   if(T.length&&live)for(const a of T)if(a.st==='ring'&&!a.here){const p=G.player.pos,q=a.seat,l=G.life,far=Math.hypot(p.x-q.x,p.z-q.z)>45;/* out of sight, or the hours just jumped: they have been sitting there all along */
    if(snap||far||l&&l.seen&&!l.seen(q.x,q.z)&&!l.seen(a.pos.x,a.pos.z))put(a,q)}},
  send(a){const q=a.seat;if(!q)return false;a.st='ring';a.run=0;a.tx=q.x;a.tz=q.z;a.fx=LX;a.fz=LZ;a.t=2.5;return true},
  /* once there. Late at night the big ones nod off, the small ones never */
  sit(a,dt){const q=a.seat;if(!q)return;if(!a.here){a.pose=null;return}const h=G.sky.hour,p=q.lean?'lean':h<TO&&h>1+q.k*.4?'sleep':'sit',d=dist2(a.pos,G.player.pos);
   if(a.shy>0){a.shy-=dt;if(a.shy<=0){a.shyT=5+Math.random()*4;a.pose=null;a.m.play('tilt')||a.m.play('stretch')}}else{a.shyT=(a.shyT||0)-dt;if(d<4.2&&a.shyT<=0&&p!=='sleep'){a.shy=2.1+Math.random()*.8;a.m.play('')}}
   /* a pose holds until it takes a step, so it waits for the last one */
   if(!(a.shy>0)&&a.v<.04&&(a.pose!==p||p!=='sit'&&!a.m.clip)&&a.m.clip!=='tilt'&&a.m.clip!=='stretch'){a.pose=p;a.m.play(p)}},
  eye(a){if(a.shy>0){eye.copy(G.player.pos).y+=1.2;return eye}return a.pose==='sleep'?null:flame}};
 return F}
