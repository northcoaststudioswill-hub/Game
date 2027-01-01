/* The one with the other lane. 134 scratches, not one pin. It bowls for as long as nobody bothers it, and it has found four different ways to miss.
   Get all ten down in one throw and it comes over and shakes your hand. It has eight. */
import {THREE,part,merge,ball as orb,cyl,MAT,clamp,damp,angDiff} from '../core/kit.js';import {LX,LINE,HEAD,END,BACK,GUT,PIT,GD} from './place-lanes-build.js';
const POST=[-LX+.1,-8.6],BR=.2,TRAY=[.02,.2,LINE-1.15],{sin,cos,abs,hypot,min,max,PI}=Math,GAPS=[.95,.85,.78,.66,.55,.46,.4,.9];
export function createOhfer(G,W,K,L){const{AT,at,wx,wz,lx,lz,dyn,racks,mine,onFloor,smell,balls}=L,R=Math.random,v=K.V(),q=new THREE.Quaternion(),ax=K.V(1,0,0);
 const m=new THREE.Mesh(merge([part(orb(BR,2),(x,y,z)=>sin(x*23+z*9)*sin(y*21)>.45?'#6f7fc4':'#33407e'),...[[0,.05],[.055,-.02],[-.055,-.02]].map(([x,z])=>part(cyl(.02,.02,.02,6),'#14101e',{p:[x,.192,z]}))]),MAT);m.castShadow=m.receiveShadow=true;m.position.set(...TRAY);dyn.add(m);
 const o={ph:'tray',t:0,x:0,y:0,z:0,vx:0,vz:0,how:0,turn:0,wait:2.5,hand:null,shook:0,throws:0};let w=null;
 K.guest({id:'ohfer',sp:'OHFER',lv:[6,8],at:[wx(...POST),wz(...POST),AT.y],yaw:AT.yaw,stays:1,act,born(b){w=b;o.wait=1.5;o.hand=null}});
 const home=()=>{const p=w.post;p.x=wx(...POST);p.z=wz(...POST);p.yaw=AT.yaw};
 const say=(n,p,vol,rate)=>K.snd(n,p,{vol,rate});
 /* what it does every frame it stands there */
 function act(b,dt){w=b;const me=b.pos;
  if(o.hand)return shake(b,dt);const x=lx(me.x,me.z),z=lz(me.x,me.z);
  if(hypot(x-POST[0],z-POST[1])>1.4)return;
  if(o.ph==='tray'){o.wait-=dt;const busy=mine()===1&&onFloor()||racks[1].mode!=='stand'||racks[1].judge>0||balls.some(q=>q.rack===racks[1]);if(o.wait<0&&!busy){o.ph='take';o.t=0;b.model.play('notice')}else if(o.wait<0&&busy&&R()<dt*.3)b.model.play('tilt')}
  else if(o.ph==='take'&&o.t>.9){o.ph='up';o.t=0;b.model.play('windup')}
  else if(o.ph==='up'&&o.t>1.15){o.ph='roll';o.t=0;b.model.play('attack');o.how=o.throws++%4;o.x=-LX+.05;o.z=z+.75;o.y=.55;o.vy=.4;o.vz=6.2;o.vx=0;o.turn=0;o.side=R()<.5?-1:1;o.done=0;say('throw',me,.35,.8)}
  if(o.done===1){o.done=2;o.sad=.35}if(o.sad>0&&(o.sad-=dt)<=0)b.model.play(o.how===2?'hurt':o.how===3?'notice':'tilt')}
 /* the ball itself: never, ever a pin */
 function roll(dt){o.t+=dt;const n=racks[1];
  if(o.ph==='tray'){o.x=damp(o.x,TRAY[0],9,dt);o.y=damp(o.y,TRAY[1],9,dt);o.z=damp(o.z,TRAY[2],9,dt)}
  else if((o.ph==='take'||o.ph==='up')){if(!w||w.gone||w.state!=='roam'){o.ph='tray';o.wait=4;return}const X=lx(w.pos.x,w.pos.z),Z=lz(w.pos.x,w.pos.z),up=o.ph==='up'?min(1,o.t/.35):0;o.x=damp(o.x,X+(up?.42:.12),8,dt);o.y=damp(o.y,up?1.06:.62,8,dt);o.z=damp(o.z,Z+(up?-.05:.5),8,dt)}
  else if(o.ph==='roll'){if(o.y>BR||o.vy>0){o.vy-=13*dt;o.y+=o.vy*dt;if(o.y<=BR){o.y=BR;const k=-o.vy;o.vy=k>1.4?k*.3:0;if(k>1){at(o.x,0,o.z,v);say('thud',v,.5,1.3);K.fx('burst','dust',v,{n:4,size:.5})}}}
   if(o.how===0&&o.z>-3.8||o.how===1&&o.z>3.1)o.vx=damp(o.vx,o.side*(o.how?6.4:2.6),5,dt);
   /* it does look good, for a while. Then it stops, a hand short of the first pin, thinks, and comes all the way back */
   if(o.how===2){const s=HEAD-.47-o.z;if(o.vz>0){o.vz=min(o.vz,max(.02,s*1.5));if(s<.05&&(o.stop=(o.stop||0)+dt)>1.1){o.vz=-.2;o.stop=0}o.y=BR+(s<.05?abs(sin(o.t*38))*.012:0)}else{o.vz=max(-5.5,o.vz-1.6*dt);if(o.z<-6.2){o.ph='tray';o.wait=6+R()*4;o.done=1;at(o.x,0,o.z,v);say('hit_soft',v,.5,.7);return}}}
   if(o.how===3&&o.z>HEAD-2.1&&!o.lept){o.lept=1;o.vy=7.1;o.vz=8.2;at(o.x,0,o.z,v);say('bounce',v,.8,.9)}
   o.x+=o.vx*dt;o.z+=o.vz*dt;o.turn+=o.vz/BR*dt;if((o.tk=(o.tk||0)-abs(o.vz)*dt)<0){o.tk=.7;at(o.x,0,o.z,v);if(o.y<BR+.05)say('step_wood',v,.32,.7)}
   if(abs(o.x+LX)>1.15&&o.y<.4){o.ph='gut';o.gx=-LX+Math.sign(o.x+LX)*GUT;o.done=1;at(o.x,0,o.z,v);say('clack',v,.45,.6)}if(o.z>BACK-.25)pit()}
  else if(o.ph==='gut'){o.x=damp(o.x,o.gx,14,dt);o.y=damp(o.y,BR-GD*.8,14,dt);o.vz=damp(o.vz,5,2,dt);o.z+=o.vz*dt;o.turn+=o.vz/BR*dt;if(o.z>BACK-.25)pit()}
  else if(o.ph==='pit'){o.y=damp(o.y,BR-PIT,9,dt);if(o.t>.8){o.ph='ret';o.t=0}}
  else if(o.ph==='ret'){o.x=damp(o.x,0,9,dt);o.y=damp(o.y,.09,9,dt);if(o.t>.4){o.z-=9*dt;o.turn-=9/BR*dt}if(o.z<LINE-.9){o.ph='tray';o.wait=4.5+R()*4;at(0,.2,LINE-.9,v);say('clack',v,.3,.9)}}
  m.position.set(o.x,o.y,o.z);if(o.ph!=='tray')m.quaternion.setFromAxisAngle(ax,o.turn)}
 const pit=()=>{o.ph='pit';o.t=0;o.vz=o.vx=0;o.z=BACK-.26;o.lept=0;if(!o.done)o.done=1;at(o.x,0,o.z,v);say('thud',v,.6,.9);K.fx('burst','dust',v,{n:6,size:.7})};
 /* over it comes. One hand, the next hand, the next. It is in no hurry until about the fifth */
 function shake(b,dt){const h=o.hand,P=G.player,p=b.post,X=lx(P.pos.x,P.pos.z),Z=lz(P.pos.x,P.pos.z);h.t+=dt;const off=P.bonded||h.t>16||abs(X)>4.6||Z<-15||Z>1&&h.t>7;if(off&&h.n<8){o.hand=null;home();o.wait=3;return}
  if(h.n<8&&!h.bye){const dx=b.pos.x-P.pos.x,dz=b.pos.z-P.pos.z,d=hypot(dx,dz)||1;let gx=P.pos.x+dx/d*1.12,gz=P.pos.z+dz/d*1.12;/* round the tray, not through it */const X0=lx(p.x,p.z),Z0=lz(p.x,p.z);if(X>.2&&X0<.75&&Z>-9.9){const zz=Z0>-9.9&&X0<-.7?[-1.2,-10.1]:[.9,-10.1];gx=wx(...zz);gz=wz(...zz)}const e=hypot(gx-p.x,gz-p.z),s=min(e,3.4*dt);if(e>.02){p.x+=(gx-p.x)/e*s;p.z+=(gz-p.z)/e*s}b.speed=e>.15?2.4:0;p.yaw=e>.5?Math.atan2(gx-p.x,gz-p.z):Math.atan2(-dx,-dz);b.yaw+=angDiff(b.yaw,p.yaw)*min(1,dt*8);
   const still=hypot(P.vel.x,P.vel.z)<.6&&!P.frozen&&P.grounded&&!P.picture;if(d<1.55&&still){if(!h.near){h.near=1;h.k=.15}P.yaw+=angDiff(P.yaw,Math.atan2(dx,dz))*min(1,dt*9);h.k-=dt;if(h.k<.02&&!h.gap){h.gap=1;b.model.play('')}if(h.k<=0){h.gap=0;h.k=GAPS[h.n];h.n++;b.model.play('bow');if(h.n%2)P.model.play('dap');v.copy(P.pos).lerp(b.pos,.5);v.y+=.62;K.snd('clack',v,{vol:.3,rate:1.5+h.n*.07});K.fx('burst','petal',v,{n:3,size:.5});if(h.n===8){K.fx('burst','heart',v,{n:6});h.bye=1.5;o.shook++}}}}
  else if((h.bye-=dt)<=0){b.model.play('happy');o.hand=null;home();o.wait=5}}
 return{o,get w(){return w},strike(){o.owes=12},
  update(dt,d){if(w&&(w.gone||w.state==='calm'||w.state==='lost'))w=null;/* it has a game on. It sees you when you hit it */K.mind(w,.6);if(o.hand&&(!w||w.state!=='roam')){o.hand=null;if(w)home()}if(o.owes>0){o.owes-=dt;if(w&&w.state==='roam'&&!o.hand&&d<20){o.owes=0;o.hand={n:0,t:0,k:.2};if(o.ph==='take'||o.ph==='up'){o.ph='tray';o.wait=8}w.act='post';w.t=20;w.model.play('notice')}}if(w&&o.hand){w.act=w.act==='walk'?'post':w.act;w.t=max(w.t,1)}if(smell[0]+smell[1]>1.5&&w&&w.state==='roam'&&!o.sick){o.sick=6;w.model.play('hurt')}if(o.sick>0)o.sick-=dt;else o.sick=0;roll(dt)},reset(){o.ph='tray';o.hand=null;o.owes=0}}}
