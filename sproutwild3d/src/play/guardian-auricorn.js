/* AURICORN, the foal made of starlight: here, then not here. The design is in docs/GUARDIANS.md, everything K can do at the top of guardian-kit.js.
   sign     a dim golden foal on a rise in the Gloom, looking at you. Come near and it is gone in a breath of stars, and the stars draw it again farther on: three times, up to its arena
   arrive   the stars come down one by one, draw a foal with lines between them, and it opens its eyes
   day      THE STILL GAME. It grazes with its back to you. Walk while it eats, stand still when its ears go up. Seen moving, it skips away to the next rise and takes one of your three stars along
   keepsake a patch of star-grass beside the place where it stands
   One set of stars does all of it: each one is free (drifts and goes out), on its way (to a place on the foal, or to a point), held there, or circling Will. One draw call, the lines one more. */
import {THREE,part,merge,cyl,clamp,damp,angDiff} from '../core/kit.js';
const TAU=Math.PI*2,sin=Math.sin,cos=Math.cos,hyp=Math.hypot,N=84,GOLD='#ffe27a',CREAM='#fff6cc',TINT=[GOLD,CREAM,GOLD,'#ffd0ea','#c8f0ff'];
/* the foal as stars: x,y,z for a body one metre high, and which of them are joined. Hooves first, the horn last: that is the order they are lit in */
const NODE=[[.095,.02,.17],[-.095,.02,.17],[.095,.02,-.21],[-.095,.02,-.21],[.095,.235,.17],[-.095,.235,.17],[.095,.235,-.255],[-.095,.235,-.255],[.09,.46,.17],[-.09,.46,.17],[.1,.47,-.2],[-.1,.47,-.2],[0,.61,-.2],[0,.59,.02],[0,.3,-.52],[0,.52,-.36],[0,.62,.22],[0,.78,.17],[0,.73,.54],[.075,.82,.4],[-.075,.82,.4],[.1,.98,.23],[-.1,.98,.23],[0,.92,.36],[0,1.12,.42]];
const LINE=[[0,4],[1,5],[2,6],[3,7],[4,8],[5,9],[6,10],[7,11],[8,16],[9,16],[8,10],[9,11],[10,12],[11,12],[12,13],[13,16],[12,15],[15,14],[16,17],[17,23],[16,18],[18,19],[18,20],[19,23],[20,23],[23,21],[23,22],[23,24]],LN=LINE.length,NN=NODE.length;
/* rises of the Gloom with open grass round them, found by looking: x,z. The first of each group is a place where it may wait for you */
const HILLS=[[[260,-249],[239,-243],[266,-237],[248,-234],[248,-261],[218,-261],[218,-216],[230,-219],[260,-267],[275,-228],[287,-246],[203,-258]],
 [[188,-234],[164,-243],[185,-261],[173,-216],[185,-213],[218,-216],[152,-246],[218,-261],[155,-213],[203,-258]],
 [[176,-351],[194,-357],[158,-366],[173,-366],[173,-384],[182,-339],[200,-381],[212,-384],[215,-330],[140,-369],[227,-348],[242,-372],[254,-367],[263,-333],[272,-315],[281,-288]]],ALL=HILLS.flat();
/* a sparkle: four long points, white in the middle */
const spark=()=>{const p=[],P=i=>{const a=i/8*TAU,r=i%2?.2:i%4?.62:1;return[sin(a)*r,cos(a)*r,0]};for(let i=0;i<8;i++)for(const z of[.16,-.16]){const a=P(i),b=P((i+1)%8);p.push(...(z>0?b:a),...(z>0?a:b),0,0,z)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();return part(g,(x,y)=>hyp(x,y)<.1?'#ffffff':hyp(x,y)<.3?'#fffbe6':'#ffe9a0')};
const line=()=>part(cyl(1,1,1,5),'#fff0b4');
/* a ring on the ground with four small points, laid round Will while he is looked at */
const halo=()=>{const a=[part(new THREE.RingGeometry(.93,1,44),'#fff0b0',{r:[-1.5708,0,0]})];for(let i=0;i<4;i++){const b=i/4*TAU;a.push(part(new THREE.CircleGeometry(.09,4),'#ffffff',{r:[-1.5708,0,b],p:[sin(b)*.965,.01,cos(b)*.965]}))}return a};
export function create(K,e){const G=K.G,g=e.g,B=K.body,W=K.will,rnd=K.rnd;
 /* ================= the stars ================= */
 const F=k=>new Float32Array(N*k),m=new Uint8Array(N),node=new Int8Array(N),T=F(1),D=F(1),S=F(1),R=F(1),P=F(3),V=F(3),A={x:0,y:0,z:0,yaw:0,h:3.8,k:1},dn=new Uint8Array(NN),at={x:0,y:0,z:0};
 let pool=null,lines=null,ring=null,glow=1,lineK=0,next=0,tone=0;
 const where=(n,o)=>{const q=NODE[n],s=sin(A.yaw),c=cos(A.yaw),h=A.h;o.x=A.x+(q[0]*c+q[2]*s)*h;o.y=A.y+q[1]*h;o.z=A.z+(q[2]*c-q[0]*s)*h;return o};
 const anchor=(p,yaw,h)=>{A.x=p.x;A.y=p.y;A.z=p.z;A.yaw=yaw;A.h=h};
 function stars(){if(pool&&!pool.dead&&!pool.out)return pool;m.fill(0);dn.fill(0);lineK=0;glow=1;next=0;tone=0;pool=K.pool('stars',spark,N,{glow:true});for(let i=0;i<N;i++)pool.tint(i,TINT[i%TINT.length]);pool.step=step;return pool}
 const drop=()=>{for(const p of[pool,lines,ring])if(p&&!p.dead)p.end();pool=lines=ring=null;m.fill(0);dn.fill(0);lineK=0};
 const slot=()=>{for(let k=0;k<N;k++){next=(next+1)%N;if(!m[next])return next}next=(next+1)%N;return next};
 /* 1 free */
 function free(x,y,z,vx,vy,vz,life,size){stars();const i=slot(),j=i*3;m[i]=1;T[i]=0;D[i]=life;S[i]=size;R[i]=rnd(TAU);P[j]=x;P[j+1]=y;P[j+2]=z;V[j]=vx;V[j+1]=vy;V[j+2]=vz;return i}
 /* 2 on its way to a place on the foal, 4 to a point, both along an arc. T starts below zero: it waits, unseen or where it is */
 function send(i,n,x,y,z,wait,dur,size){const j=i*3;m[i]=n<0?4:2;node[i]=n;T[i]=-wait;D[i]=dur;S[i]=size;R[i]=rnd(TAU);V[j]=x;V[j+1]=y;V[j+2]=z}
 function step(dt){const E=G.camera.matrixWorld.elements,ry=Math.atan2(E[8],E[10]),t=G.time;let any=false;
  for(let i=0;i<N;i++){const s=m[i];if(!s)continue;any=true;const j=i*3,u=T[i]+=dt;let k=1,x=P[j],y=P[j+1],z=P[j+2];
   if(s===1){const q=u/D[i];if(q>=1){m[i]=0;pool.hide(i);continue}V[j]*=1-1.6*dt;V[j+1]*=1-1.1*dt;V[j+2]*=1-1.6*dt;x=P[j]+=V[j]*dt;y=P[j+1]+=V[j+1]*dt;z=P[j+2]+=V[j+2]*dt;k=Math.min(1,q*9)*(1-q*q)}
   else if(s===2||s===4){if(u<0){pool.hide(i);continue}const q=Math.min(1,u/D[i]),w=q*q*(3-2*q);if(s===2)where(node[i],at);else{at.x=V[j];at.y=V[j+1];at.z=V[j+2]}
    const a=(1-w)*2.2+i,o=(1-w)*w*3.4;x+=(at.x-x)*w+sin(a)*o;y+=(at.y-y)*w+sin(w*Math.PI)*1.6;z+=(at.z-z)*w+cos(a)*o;k=Math.min(1,u*7);
    if(q>=1){if(s===4){m[i]=0;pool.hide(i);continue}m[i]=3;T[i]=0;dn[node[i]]=1;P[j]=at.x;P[j+1]=at.y;P[j+2]=at.z;if(node[i]%3===0)K.snd('twinkle',at,{vol:.5,rate:.8+.035*node[i]})}}
   else if(s===3){where(node[i],at);x=at.x;y=at.y;z=at.z;P[j]=x;P[j+1]=y;P[j+2]=z;k=(1+.9*Math.exp(-u*7))*glow}
   k*=.86+.14*sin(t*5+R[i]*3);pool.put(i,x,y,z,Math.max(.001,S[i]*k),ry,0,sin(t*1.3+R[i])*.35)}
  if(lines&&!lines.dead&&!lines.out)for(let i=0;i<LN;i++){const l=LINE[i];if(!dn[l[0]]||!dn[l[1]]||lineK<=.01){lines.hide(i);continue}where(l[0],at);const x=at.x,y=at.y,z=at.z;where(l[1],at);const dx=at.x-x,dy=at.y-y,dz=at.z-z,n=hyp(dx,dy,dz)||1,r=.026*lineK;lines.put(i,x+dx/2,y+dy/2,z+dz/2,r,Math.atan2(dx,dz),Math.acos(clamp(dy/n,-1,1)),0,n/r)}
  if(!any&&pool.hi)pool.clear()}
 /* the stars come together to the foal at p. from: a point they all start at, or null = from all round, high up */
 function draw(p,yaw,h,time,from,size=.2){stars();anchor(p,yaw,h);dn.fill(0);lineK=1;if(!lines||lines.dead||lines.out)lines=K.pool('lines',line,LN,{glow:true});for(let i=0;i<N;i++)if(m[i]===3)m[i]=0;
  for(let n=0;n<NN;n++){const i=slot(),j=i*3,a=n*2.4+rnd(.5);if(from){P[j]=from.x+rnd(-1,1);P[j+1]=from.y+rnd(.4,2.6);P[j+2]=from.z+rnd(-1,1)}else{const r=6+rnd(6);P[j]=p.x+sin(a)*r;P[j+1]=p.y+3.5+rnd(6);P[j+2]=p.z+cos(a)*r}send(i,n,0,0,0,n/NN*time*.62,time*.38,(n===24?1.7:n>17?.85:1.1)*size)}}
 /* and go apart again: k how hard */
 function scatter(k=1,vy=1){for(let i=0;i<N;i++)if(m[i]===3||m[i]===2){const j=i*3,dx=P[j]-A.x,dz=P[j+2]-A.z,d=hyp(dx,dz)||1;m[i]=1;T[i]=0;D[i]=rnd(.8,1.7);V[j]=dx/d*rnd(.6,2.6)*k;V[j+1]=rnd(.2,2.2)*vy;V[j+2]=dz/d*rnd(.6,2.6)*k}dn.fill(0);lineK=0}
 /* a breath of stars where the body stands: it was never quite there */
 function breath(k=1){const h=B.h,s=sin(B.yaw),c=cos(B.yaw),y=B.pos.y+B.lift;for(let n=0;n<NN;n++){const q=NODE[n],x=B.pos.x+(q[0]*c+q[2]*s)*h,z=B.pos.z+(q[2]*c-q[0]*s)*h;free(x,y+q[1]*h,z,rnd(-1.4,1.4)*k,rnd(.3,2.4)*k,rnd(-1.4,1.4)*k,rnd(.9,1.8),rnd(.13,.26))}K.burst('star',B.pos.x,y+h*.55,B.pos.z,16,GOLD,1.2)}
 /* ================= how it holds its head: bent to the grass 1, up 0. Laid over whatever clip is playing ================= */
 let bend=0,want=0,was=null,nk=null,nk2=null,hd=null,chew=0;
 function neck(dt,rate=6){bend=damp(bend,want,rate,dt);const M=B.model;if(!M||!B.on)return;if(M!==was){was=M;nk=nk2=hd=null;M.root.traverse(o=>{if(o.isBone){if(o.name==='neck')nk=o;else if(o.name==='neck2')nk2=o;else if(o.name==='head')hd=o}})}if(!nk||bend<.004)return;chew+=dt;const s=sin(chew*.9)*.10*bend,c=sin(chew*11)*.03*bend*(sin(chew*1.7)>-.2?1:0);nk.rotation.x+=1.15*bend;nk.rotation.y+=s;if(nk2)nk2.rotation.x+=.72*bend;if(hd){hd.rotation.x+=.12*bend+c;hd.rotation.y+=s*.6}}
 /* ================= places ================= */
 const seen=new THREE.Vector3(),toward=new THREE.Vector3(),ray=new THREE.Raycaster();let arches;
 /* nothing solid between two places on the ground, from a little behind the eye to the shoulder, and no crown of leaves in the way */
 const clear=(x,z,x2,z2)=>{const l=hyp(x2-x,z2-z)||1,ux=(x2-x)/l,uz=(z2-z)/l,a=K.y(x,z)+2.4,b=K.y(x2,z2)+1.9,n=Math.ceil(l/1.2);for(let i=1;i<n;i++){const k=i/n,X=x+(x2-x)*k,Z=z+(z2-z)*k,Y=a+(b-a)*k;if(Y<K.y(X,Z)+.2)return false;seen.set(X,Y,Z);G.world.collide(seen,.9);if(Math.abs(seen.x-X)+Math.abs(seen.z-Z)>.02)return false}
  for(const o of G.flora.nodes){if(o.kind!=='tree'||o.alive===false)continue;const dx=o.pos.x-x,dz=o.pos.z-z,f=dx*ux+dz*uz;if(f>-7&&f<l+3&&Math.abs(dx*uz-dz*ux)<2.4*(o.s||1))return false}
  /* the thorn arches round its ring are only drawn, nothing to bump into: look along the line the picture is taken from */
  if(arches===undefined)arches=G.scene.getObjectByName('gloomring')||null;if(!arches)return true;seen.set(x-ux*6,a+1.6,z-uz*6);const e2=toward.set(x2,b,z2).sub(seen),far=e2.length()-1.6;ray.set(seen,e2.normalize());ray.far=far;return!ray.intersectObject(arches,false).length};
 const flat=(x,z,r)=>K.free(x,z,r)&&!K.wet(x,z)&&K.slope(x,z)<.5;
 /* ================= THE SIGN ================= */
 let way=null,si=0,st='',t=0,shy=0,told=false;
 /* a small rise near x,z that can be seen from (fx,fz) */
 function rise(x,z,r,fx,fz,far,px,pz,off){const L=[];for(let d=0;d<=r;d+=2.5){const n=Math.max(1,Math.round(d*1.3));for(let i=0;i<n;i++){const a=i/n*TAU+d,X=x+sin(a)*d,Z=z+cos(a)*d;if(!flat(X,Z,2.3)||K.near(X,Z)<far||hyp(X-px,Z-pz)<off||G.world.dome&&G.world.dome.standing&&!G.world.dome.inside(X,Z))continue;const y=K.y(X,Z);let q=0;for(let k=0;k<6;k++)q+=y-K.y(X+sin(k)*8,Z+cos(k)*8);L.push([q/6-d*.1,X,Z])}}L.sort((a,b)=>b[0]-a[0]);for(let i=0;i<L.length&&i<14;i++)if(clear(fx,fz,L[i][1],L[i][2]))return[L[i][1],L[i][2]];return L.length?[L[0][1],L[0][2]]:null}
 /* where it stands the i-th time: near enough to be seen through the haze, always farther on toward its arena. The last time, if that is not too far, it stands where it really sleeps */
 function ahead(i){const d=K.near(g.x,g.z)||1,ux=(g.x-W.x)/d,uz=(g.z-W.z)/d,q=way||W,past=way?K.near(way[0],way[1]):0;if(i===2&&(d<56||past+12>d))return way=[g.x,g.z];const s=i?clamp(Math.min(33,d-g.r+2),past+10,46):clamp(d*.36,20.5,28),x=W.x+ux*s,z=W.z+uz*s;return way=rise(x,z,i?8:7,W.x,W.z,i?22:20,i?q[0]:W.x,i?q[1]:W.z,i?8:0)||[x,z]}
 const spot={x:0,y:0,z:0};
 /* the stars gather at sighting i, and there it stands */
 function gather(i,from){si=i;const p=ahead(i),s={x:p[0],y:G.world.groundAt(p[0],p[1],K.y(p[0],p[1])+.5),z:p[1]};draw(s,Math.atan2(W.x-p[0],W.z-p[1])+(i%2?.5:-.5),1.8*2.1,from?1.35:1.2,from,.24);lineK=.8;st='come';t=0;K.glance(p[0],p[1],2.2,s.y+2+K.near(p[0],p[1])*.07)}
 function stand(){const p=way;K.show(p[0],p[1],A.yaw,{dark:.42,steps:.1});K.look(true);want=0;st='watch';t=0;shy=0;scatter(.35,.5);K.ring(p[0],p[1],3.4,GOLD,.9);K.snd('twinkle',B.pos,{vol:.9,rate:.7,far:1});K.snd('shine',B.pos,{vol:.4,rate:.7,far:1})}
 function gone(){const p=B.pos;breath();K.snd('puff',p,{vol:.5,rate:1.4});K.snd('twinkle',p,{rate:1.25,far:1});spot.x=p.x;spot.y=p.y;spot.z=p.z;K.hide();if(si<2)gather(si+1,spot);else{/* and the last of its light runs on, to where it sleeps */const d=hyp(g.x-p.x,g.z-p.z);if(d>6){const k=Math.min(1,30/d),x=p.x+(g.x-p.x)*k,z=p.z+(g.z-p.z)*k;for(let q=0;q<18;q++){const i=slot(),j=i*3;P[j]=p.x+rnd(-1,1);P[j+1]=p.y+rnd(1,3);P[j+2]=p.z+rnd(-1,1);send(i,-1,x+rnd(-1,1),K.y(x,z)+rnd(1,3),z+rnd(-1,1),q*.05,1,rnd(.16,.3))}K.glance(g.x,g.z,1.5)}st='home';t=d>6?-1.8:0}}
 const sign={from:[238,-250],
  start(){told=false;way=null;gather(0,null);K.snd('twinkle',{x:way[0],z:way[1]},{vol:.8,rate:.6,far:1})},
  update(dt){t+=dt;if(st==='come'){if(t>(si?1.4:1.25))stand();return false}if(st==='home')return t>.25;
   neck(dt);const d=K.far();if(!told&&t>.4){told=true;K.hint('Something golden is watching you.',3)}
   if(d<(si>1&&way[0]===g.x?g.r+1.5:18.2)||t>[8,6,4.5][si]){gone();return false}
   /* it is not at ease: a hoof on the ground, its light rising and sinking, held quite still once you are close */
   shy+=dt;K.dark(.46+.12*sin(t*1.5)-(d<24?.08:0));if(d<23){if(shy>.8){shy=-3;K.play('hush');K.snd('twinkle',B.pos,{vol:.3,rate:1.5})}}else if(shy>2.6){shy=0;K.play(K.chance(.6)?'paw':'tilt')}
   if(K.chance(dt*5))drift();if(K.facing(W.x,W.z)>.75)K.face('will',1.4);else K.face(null);return d>95},
  stop(){st='';drop()}};
 /* one star off its mane */
 const drift=(k=1)=>{const s=sin(B.yaw),c=cos(B.yaw),h=B.h,f=rnd(-.3,.3);free(B.pos.x+s*f*h+rnd(-.4,.4),B.pos.y+B.lift+h*rnd(.45,.85),B.pos.z+c*f*h+rnd(-.4,.4),rnd(-.35,.35),rnd(.25,.8)*k,rnd(-.35,.35),rnd(1.1,2),rnd(.08,.17))};
 /* ================= THE ARRIVAL ================= */
 let eyed=null;G.on('guardianEvent',v=>{if(eyed&&v.kind==='arrive'&&!v.on){eyed.lookAt(null);eyed=null}});
 const shot={pos:new THREE.Vector3(),look:new THREE.Vector3(),t:1};
 function*arrive(b){const w=b.w,h=w.height,tall=G.camera.aspect<1,y=b.y0;w.pos.set(b.g.x,y,b.g.z);w.yaw=Math.atan2(W.x-b.g.x,W.z-b.g.z);w.model.root.visible=false;w.model.setDark&&w.model.setDark(.78,{now:true});
  /* from its side, low, so that the whole foal stands against the sky */
  const side=.82,a=w.yaw+side,cam=(d,up,fx,ly,tm)=>{shot.pos.set(w.pos.x+sin(a)*d,y+up,w.pos.z+cos(a)*d);shot.look.set(w.pos.x+sin(w.yaw)*fx,y+ly,w.pos.z+cos(w.yaw)*fx);shot.t=tm;K.shot(shot)};cam(tall?9.6:8,1.5,.3,tall?1.7:2.1,0);
  draw(w.pos,w.yaw,h,1.35,null,.25);K.snd('shine',w.pos,{rate:.6});yield 1.4;
  /* the lines are whole: one bright breath, and there is a body inside them, eyes shut */
  let q=0;while(q<.22){q+=yield 0;glow=1+q*3.4;lineK=1+q*8}
  w.model.root.visible=true;w.model.setMove(0,{});w.model.lookAt(null);b.play('dim');w.model.flash&&w.model.flash('#fff2b8');K.ring(w.pos.x,w.pos.z,7,GOLD,.7);K.snd('shine_big',w.pos,{rate:.8});cam(tall?5.2:4.6,h*.62,h*.3,h*.68,1);scatter(.8,.8);glow=1;yield .85;
  /* it opens its eyes and finds you */
  w.model.lookAt(W);eyed=w.model;K.snd('twinkle',w.pos,{rate:1.3});K.burst('light',w.pos.x+sin(w.yaw)*h*.42,y+h*1.1,w.pos.z+cos(w.yaw)*h*.42,18,GOLD,1.3);yield .3;b.play('notice');K.voice('ask');K.ring(w.pos.x,w.pos.z,11,GOLD,.8);K.shake(.25);yield .6}
 /* ================= THE STILL GAME ================= */
 let used=[],kept=3,caught=0,looks=0,wait=0,ax=0,az=0,sx=0,sz=0,best=99,start=0,more=0,ran=0,beside=false,mine=0,peep=0,hop=0,hops=0,won=false,over=false,loud=0,idle=0,round=0,steps=13,turn=1,cx=0,cz=0,walk=0,trail=0,side=1,heard=0,runs=0,fled=0;
 const far2=(p,x,z)=>hyp(p[0]-x,p[1]-z);
 /* the next rise: far enough from you, not too far from it, seen from where you will be */
 function pick(){const L=[],lo=caught>3?18:27,to=Math.max(22,40-caught*4),up=G.world.dome&&G.world.dome.standing;for(const p of ALL){if(up&&hyp(p[0]-195,p[1]+285)>88)continue;/* well inside, while the dome still stands */const d=far2(p,B.pos.x,B.pos.z),w=far2(p,W.x,W.z);if(d<14||d>56||w<lo||w>50||!flat(p[0],p[1],3))continue;/* away from you if it can, back past you only if there is nothing else */const q=Math.abs(angDiff(Math.atan2(W.x-B.pos.x,W.z-B.pos.z),Math.atan2(p[0]-B.pos.x,p[1]-B.pos.z)));L.push([-Math.abs(w-to)*.2-(q<1&&K.far()<d+8?6:q<1.6?2:q<2.1?.7:0)-(used.includes(p)?3:0),p])}
  L.sort((a,b)=>b[0]-a[0]);let b=null;for(let i=0;i<L.length&&L[i][0]>L[0][0]-5;i++)if(clear(W.x,W.z,L[i][1][0],L[i][1][1])){b=L[i][1];break}
  if(!b&&L.length)b=L[0][1];if(!b){const a=Math.atan2(195-B.pos.x,-285-B.pos.z);b=K.open(B.pos.x+sin(a)*26,B.pos.z+cos(a)*26,{r:2.6,max:14,slope:.5})||[B.pos.x,B.pos.z]}used.push(b);if(used.length>5)used.shift();return b}
 /* the picture follows it, a little lower than usual so that it never stands behind the words, unless you look about for yourself */
 function eye(dt,d){const l=G.input.look;if(l.x||l.y)mine=2.5;else mine-=dt;if((peep-=dt)>0||mine>0||won||d<7)return;peep=.4;K.glance(B.pos.x,B.pos.z,.5,B.pos.y+1.6+d*.06)}
 function skip(on){const p=pick();K.look(null);want=0;/* wide round you, never over you */const dx=p[0]-B.pos.x,dz=p[1]-B.pos.z,l=hyp(dx,dz)||1,f=((W.x-B.pos.x)*dx+(W.z-B.pos.z)*dz)/l,c=((W.x-B.pos.x)*dz-(W.z-B.pos.z)*dx)/l;let via=null;if(f>0&&f<l&&Math.abs(c)<5)for(const k of c>0?[-7,7]:[7,-7]){const x=W.x+dz/l*k,z=W.z-dx/l*k;if(flat(x,z,1.6)){via=[x,z];break}}
  K.walk(via?K.route(via[0],via[1]).concat(K.route(p[0],p[1],{x:via[0],z:via[1]})):K.route(p[0],p[1]),clamp(K.speed*1.9,14,19));if(on){more++;t=0;return}ran=0;K.play('');more=hop=hops=trail=0;st='run';t=0;K.snd('whoosh',B.pos,{vol:.5,rate:1.3})}
 function graze(){st='graze';t=0;loud=0;want=1;K.look(null);wait=rnd(1.7,2.7)+(looks<2?.4:0)-(K.far()<14?.5:0);const a=Math.atan2(B.pos.x-W.x,B.pos.z-W.z)+rnd(-.35,.35);K.face(B.pos.x+sin(a)*9,B.pos.z+cos(a)*9,3.4);K.play('')}
 function ears(on,noise){beside=on&&K.far()<7;st='ears';t=0;want=0;/* it whips round if it heard you run */wait=[1.05,.85,.8,.75][Math.min(3,looks)]-(K.speed>4.6&&looks?.2:0)+Math.min(.6,caught*.15);/* and it is patient with you */if(noise)wait=.6+Math.min(.4,caught*.1);runs=noise?1:0;K.play('hush');K.hint(noise?'It hears you run! Stand still.':'Ears up! Stand still.');const h=B.h,x=B.pos.x+sin(B.yaw)*h*.3,z=B.pos.z+cos(B.yaw)*h*.3;K.burst('light',x,B.pos.y+h*1.15,z,14,CREAM,1.2);K.snd('notice',B.pos,{vol:.9,rate:1.1,far:1});side=K.chance(.5)?1:-1;
  /* side on, its head turned to you */
  const a=Math.atan2(W.x-B.pos.x,W.z-B.pos.z)+side*.95;K.face(B.pos.x+sin(a)*9,B.pos.z+cos(a)*9,4.4)}
 function seeYou(){st='look';t=0;looks++;wait=rnd(1.5,2.6);ax=W.x;az=W.z;K.look(true);if(K.speed>4.6)wait+=.6;/* it listens a good while longer after a noise */if(runs)wait+=1;K.hint('Shhh. It is looking at you.');K.snd('twinkle',B.pos,{vol:.5,rate:.8,far:1});ring=K.pool('ring',halo,1,{glow:true})}
 function passed(){K.burst('light',W.x,W.y+1.6,W.z,10,GOLD,.9);K.snd('shine',null,{vol:.6,rate:1.1});K.hint(runs?'Good. Now walk softly.':looks<3?'Good. Now walk up to it.':'Good. Walk on.');graze()}
 function saw(noise){caught++;/* the first fright by noise costs only the way */if(!noise||++fled>1)kept=Math.max(0,kept-1);K.count(kept,3);st='saw';t=0;ringOff();K.look(true);K.play('notice');K.hint(noise?'Too loud! Follow it. Walk softly.':'It saw you move! Follow it.');K.snd('spotted',B.pos,{vol:.6,rate:1.2});for(let i=0;i<9;i++)drift(2.4)}
 const ringOff=()=>{if(ring&&!ring.dead)ring.end();ring=null};
 const ringOn=k=>{if(!ring||ring.dead)return;const x=W.x,z=W.z,y=G.world.groundAt(x,z,W.y+.6),sl=.8,r=1.9-1.1*k,p=clamp((K.y(x,z+sl)-K.y(x,z-sl))/(2*sl),-.6,.6),q=clamp((K.y(x+sl,z)-K.y(x-sl,z))/(2*sl),-.6,.6);ring.put(0,x,y+.16,z,r,0,-Math.atan(p),Math.atan(q))};
 function reached(){st='reach';t=0;won=true;ringOff();want=.35;B.sigil=false;K.look(true);K.face('will',5);K.play('');K.hint('You reached it!');K.snd('trail_end',null,{vol:.7});for(let i=0;i<12;i++)drift(1.6);K.voice('happy')}
 /* n twelfths of a turn round Will, wherever there is room: a full circle, or as far as it goes and back */
 function circle(n=13){cx=W.x;cz=W.z;const a0=Math.atan2(B.pos.x-cx,B.pos.z-cz),go=s=>{const o=[];for(let i=1;i<=n;i++){const a=a0+s*i/12*TAU;let ok=null;for(const r of[2.9,3.4,2.5,4]){const x=cx+sin(a)*r,z=cz+cos(a)*r;if(K.free(x,z,1)&&!K.wet(x,z)&&Math.abs(K.y(x,z)-W.y)<2){ok=[x,z];break}}if(!ok)break;o.push(ok)}return o};let p=go(turn);if(p.length<n){const q=go(-turn);if(q.length>p.length){p=q;turn=-turn}}
  if(p.length<n)p=p.concat(p.slice(0,-1).reverse());if(p.length>1)K.walk(p,3.4,{ease:false});steps=n}
 /* ---- the ring of stars it leaves round Will. They wait where they were let go, then close in and stay with him ---- */
 const LG=10;let lp=null,la=0,lk=0,lt=0;
 function follow(){if(lp&&!lp.dead||G.sky.isNight)return true;lp=K.pool('light',spark,LG,{glow:true,life:'day'});/* it is meant to stay when the event is over */lp.im.name='starlight round Will';lp.step=light;lk=0;for(let i=0;i<LG;i++)lp.tint(i,TINT[i%TINT.length]);return true}
 function light(dt){lt+=dt;la+=dt*.55;const Q=K.P,off=G.sky.isNight||Q.dead||Q.frozen||Q.picture||Q.diving||Q.hidden&&Q.bonded;lk=damp(lk,off?0:1,off?5:1.6,dt);const E=G.camera.matrixWorld.elements,ry=Math.atan2(E[8],E[10]),up=Q.bodyHeight||1.7;for(let i=0;i<LG;i++){const a=la*(i%2?1:.8)+i/LG*TAU,r=(.95+.22*sin(lt*.7+i))*(1+(1-lk)*1.6)*Math.max(1,up*.55);lp.put(i,W.x+sin(a)*r,W.y+up*(.18+.8*((i*.37)%1))+sin(lt*1.3+i*2)*.12,W.z+cos(a)*r,Math.max(.001,(.12+.05*sin(lt*3+i*1.7))*lk),ry,0,sin(lt+i)*.4)}
  if(G.sky.isNight&&lk<.03)lp.end()}
 G.on('mode',({to})=>{if(to==='title'&&lp&&!lp.dead)lp.end()});
 /* loaded on the same day: what was done today is still round him. After guardian.js has put everything back */
 G.on('loaded',()=>queueMicrotask(()=>{const q=G.save.d.guard,o=q&&q.today;if(o&&o.sp===e.sp&&o.done&&o.day===G.guardians.day())follow()}));
 /* no thud and no dust under these hooves, and no Sigil in the picture once you are close */
 const soft=d=>{B.steps=0;B.sigil=d>10};
 const day={label:'Play with AURICORN',news:'AURICORN is out on a hill today.',hint:'Follow it. Walk up softly.',far:84,
  place(){const L=HILLS,k=Math.min(2,K.day('hill')*3|0);for(let i=0;i<3;i++){const n=(k+i)%3,p=L[n][0];if(flat(p[0],p[1],3))return{x:p[0],z:p[1],yaw:K.day('yaw')*TAU}}const p=K.open(L[0][0][0],L[0][0][1],{r:2.5,max:40})||[g.x,g.z];return{x:p[0],z:p[1],yaw:0}},
  /* while it waits it grazes on its hill, and lifts its head when you come */
  idle(dt){const d=K.far();idle-=dt;soft(d);if(d<15){want=0;K.look(true);K.face('will',1.6);if(idle<0){idle=rnd(4,7);K.play(K.chance(.5)?'paw':'happy')}}else{K.look(null);if(idle<0){want=want>.5?0:1;idle=want?rnd(5,9):rnd(1.6,2.6)}if(d<70&&K.chance(dt*1.6))drift()}neck(dt,4)},
  start(){won=over=false;kept=3;caught=looks=heard=runs=fled=0;best=99;start=0;used=[];idle=0;want=0;st='hello';t=0;K.count(3,3);K.look(true);K.face('will',5);K.play('hopspin');K.voice('happy');for(let i=0;i<8;i++)drift(1.8)},
  update(dt){t+=dt;const d=K.far();soft(won?0:d);eye(dt,d);if(K.t>104&&(st==='graze'||st==='ears'||st==='look'||st==='land')){ringOff();want=0;K.look(true);K.face('will',4);K.hint('It wants to rest now.');K.play('bow');st='bye';t=0}
   if(start&&st!=='run'&&st!=='saw')best=Math.min(best,d);
   if(st==='hello'){if(t>.8)skip()}
   else if(st==='run'){ran+=dt;/* long light bounds, a star where each one lands */
    if(K.walking){const v=Math.min(1,B.speed/8);hop+=dt/.46;if(hop>=1){hop-=1;hops++;const p=B.pos;K.ring(p.x,p.z,1.7,GOLD,.45);K.burst('star',p.x,p.y+.2,p.z,5,GOLD,.8);K.snd('twinkle',p,{vol:.35,rate:.8+.08*Math.min(9,hops)})}B.lift=sin(hop*Math.PI)*1.25*v;if((trail+=dt*26*v)>1){trail=0;const s=B.h;free(B.pos.x+rnd(-.5,.5),B.pos.y+B.lift+s*rnd(.25,.75),B.pos.z+rnd(-.5,.5),0,rnd(-.1,.35),0,rnd(1,1.9),rnd(.12,.25))}if(t>9)K.halt()}
    /* you kept up with it: on to one more rise, with no blame */else if(d<(caught>1?17:caught?21:26)&&more<(d<13?3:2)&&ran<6)skip(true);
    else{B.lift=damp(B.lift,0,14,dt);if(!hops||B.lift<.03){B.lift=0;if(!start)start=Math.max(20,d);K.play('shakeoff');for(let i=0;i<5;i++)drift();st='land';t=0}}}
   else if(st==='land'){/* come running after it, and the first thing it does is look round at you */if(t>.55){/* somebody still running at its heels is too loud, once, and that costs only the way */if(d<14&&K.speed>4.6&&!fled)saw(true);else if(d<34)ears(true);else{K.hint(caught?'Walk up while it eats.':'It is eating. Walk up to it.');graze()}}}
   else if(st==='graze'){const v=K.speed;/* it hears running at once, and soft feet much less. Close by, or every second time, that is too much for it and it goes one rise farther. Three times at most, then it only listens */wait-=dt*(v<2.2&&v>.3?.7:1);loud=v>4.6?loud+dt:Math.max(0,loud-dt*2);if(K.chance(dt*3))drift(.6);if(d<3.3)reached();else if(loud>.18&&d>4.5){loud=0;if((++heard%2===0||d<14)&&fled<3)saw(true);else ears(false,true)}else if(wait<=0&&t>.3&&d>5.5)ears()}
   else if(st==='ears'){/* running right up to it, ears up or not. Whoever kept beside it all the way only has to stand still */if(d<3.4&&!beside)saw();else if(t>=wait)seeYou()}
   else if(st==='look'){const q=hyp(W.x-ax,W.z-az);/* a thumb needs a moment to let go */if(t<.22){ax=W.x;az=W.z}ringOn(clamp(t/wait,0,1));if(t>.22&&!K.P.hidden&&(q>.5||K.P.dodging||!K.P.grounded&&K.P.vel.y>1))saw();else if(t>=wait){ringOff();passed()}}
   else if(st==='saw'){if(t>.55)skip()}
   else if(st==='bye'){if(t>1.6)return true}
   else if(st==='reach'){/* its nose comes down to Will */want=t<1.5?.5:0;if(t>.75&&!over){over=true;K.burst('heart',W.x,W.y+1.9,W.z,5,null,1.1)}if(t>1.9){round=0;turn=1;circle();st='round';t=0;trail=0;K.hint('Stay a while.')}}
   else if(st==='round'){/* he goes on: it bends its way round him again, for as much as was left */if(K.walking&&K.near(cx,cz)>2.2&&round++<5)circle(Math.max(2,Math.ceil(steps*K.left/K.len)));
    if((hop+=dt*2.6)>1){hop=0;K.snd('step_stone',B.pos,{vol:.35,rate:1.7})}if((trail+=dt*11)>1){trail=0;const i=free(B.pos.x+(W.x-B.pos.x)*.22+rnd(-.3,.3),B.pos.y+rnd(.5,B.h*.8),B.pos.z+(W.z-B.pos.z)*.22+rnd(-.3,.3),0,rnd(.02,.12),0,7,rnd(.16,.3));T[i]=.8;if(K.chance(.3))K.snd('twinkle',B.pos,{vol:.3,rate:rnd(.8,1.3)})}
    if(!K.walking||t>11||d>14){st='bow';t=0;K.halt();K.look(true);K.face('will',5);
     /* and all of it closes in on Will */for(let i=0;i<N;i++)if(m[i]===1)send(i,-1,W.x+rnd(-.5,.5),W.y+rnd(.4,1.8),W.z+rnd(-.5,.5),rnd(.5),.9,S[i]);K.snd('shine_big',null,{vol:.7})}}
   else if(st==='bow'){if(t>.35&&walk!==1){walk=1;K.play('bow');K.hint('Its light goes with you.')}for(let i=0;i<N;i++)if(m[i]===4){V[i*3]+=(W.x-V[i*3])*dt*3;V[i*3+2]+=(W.z-V[i*3+2])*dt*3}if(t>1.5&&walk===1){walk=0;t=9;K.ring(W.x,W.z,4,GOLD,.8);K.beacon(W.x,W.z,{h:9,t:1.1,r:1,color:GOLD});K.burst('star',W.x,W.y+1,W.z,24,GOLD,1.2);return true}}
   neck(dt,st==='graze'?5:9);return over&&false},
  /* 1 with all three stars, .9 with two, and so on. Not reached: how near you came */
  result:()=>won?.7+.1*kept:clamp(.25+.4*(1-best/(start||99)),0,.62),
  after:follow,stop(){st='';walk=0;want=0;B.lift=0;drop()}};
 /* ================= THE KEEPSAKE: a patch of star-grass ================= */
 let grass=null,flowers=null,gt=0;const GX=g.x+5.4,GZ=g.z+4.6,TF=30,FL=17,tuft=[],stem=[];
 const blades=()=>{const a=[];for(let i=0;i<6;i++){const q=i/6*TAU,l=.52+(i*37%10)*.03,c=Math.cos(q)*.14,s=Math.sin(q)*.14,p=[],px=Math.cos(q+1.57)*.042,pz=Math.sin(q+1.57)*.042,V3=(k,w)=>[c*.4+c*k*k*2.4+px*w,l*(k-.18*k*k*k),s*.4+s*k*k*2.4+pz*w];for(let j=0;j<4;j++){const k0=j/4,k1=(j+1)/4,w0=1-k0*k0,w1=1-k1*k1,A0=V3(k0,w0),B0=V3(k0,-w0),A1=V3(k1,w1),B1=V3(k1,-w1);p.push(...A0,...B0,...A1,...B0,...B1,...A1,...B0,...A0,...A1,...B1,...B0,...A1)}const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(p,3));o.computeVertexNormals();a.push(part(o,(x,y)=>y>.36?'#ffe9a0':y>.2?'#c9b0f0':'#7c63c4'))}return a};
 const flower=()=>{const a=[part(cyl(.012,.018,.9,4),'#b79cf0',{p:[0,-.45,0]})],p=[],P5=i=>{const q=i/10*TAU,r=i%2?.44:1;return[sin(q)*r*.15,cos(q)*r*.15,0]};for(let i=0;i<10;i++)for(const z of[.05,-.05]){const u=P5(i),v=P5((i+1)%10);p.push(...(z>0?v:u),...(z>0?u:v),0,0,z)}const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(p,3));o.computeVertexNormals();a.push(part(o,(x,y)=>hyp(x,y)<.03?'#ffffff':'#ffe37c',{r:[-.5,0,0]}));return a};
 function grow(){if(!tuft.length){let n=0;for(let i=0;tuft.length<TF+FL&&i<200;i++){const a=i*2.39996,r=.32*Math.sqrt(i)*(1+.12*sin(i*5)),x=GX+sin(a)*r*1.25,z=GZ+cos(a)*r;if(!K.free(x,z,.2))continue;(n++%3===1&&stem.length<FL?stem:tuft).push([x,K.y(x,z),z,.75+(i*7%10)*.055,a*3,r])}tuft.length=Math.min(tuft.length,TF)}
  grass=K.pool('star-grass',blades,TF,{life:'keep'});flowers=K.pool('star-flowers',flower,FL,{life:'keep',glow:true});/* it belongs to the arena now */grass.im.name='star-grass of AURICORN';flowers.im.name='star-flowers of AURICORN';grass.step=dt=>{gt+=dt;const u=G.time;if(K.near(GX,GZ)>60)return;const lay=(p,L,i,up)=>{const q=L[i],k=clamp(gt*1.6-q[5]*.35,0,1),s=q[3]*(k<1?1.12*sin(k*1.75):1);let rx=sin(u*1.3+q[0]*2)*.07,rz=cos(u*1.1+q[2]*2)*.07;const dx=q[0]-W.x,dz=q[2]-W.z,d=hyp(dx,dz);if(d<1.3&&W.y-q[1]<1.5){const f=(1.3-d)*.75/(d||1);rx+=dz*f;rz-=dx*f}const h=up*s;/* a head bends about its foot, not about itself */p.put(i,q[0]-Math.sin(rz)*h,q[1]+h*Math.cos(rx)*Math.cos(rz),q[2]+Math.sin(rx)*h,Math.max(.001,up?s*(.92+.16*Math.max(0,sin(u*2.1+i*1.9))):s),up?0:q[4],rx,rz)};for(let i=0;i<tuft.length;i++)lay(grass,tuft,i,0);for(let i=0;i<stem.length;i++)lay(flowers,stem,i,.9)}}
 function keepsake(on,fresh){if(on){if(!grass||grass.dead)grow();gt=fresh?0:9}else{for(const p of[grass,flowers])if(p&&!p.dead)p.end();grass=flowers=null}}
 return{sign,arrive,day,keepsake,dispose:drop}}
