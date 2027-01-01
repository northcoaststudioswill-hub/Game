/* 3. THE FREE PILE (docs/WORLD.md C.3): a bed four mattresses high, by the Meadow road, and what came with it. The things are drawn in place-pile-things.js, three seats elsewhere are in place-pile-seats.js.
   THE BOUNCE. Whoever comes down on the bed sinks in for a fifth of a second and is thrown up again. JUMP any time from a little before he touches it until it lets go: one step higher, 1.6, 2.9, 4.6, 6.7 m.
   No JUMP: lower, and lower, and he stands. Up there, hold JUMP: the ordinary glide takes over. The player keeps his own physics; only while he is over the bed his height follows the curve he was thrown on,
   so a tap that comes too early never opens the glider and spoils it.
   Kept: leg 1 (the bed has lost it), and the days he came: one crack in the glass for each, three at most. */
import {THREE,damp,clamp,angDiff} from '../core/kit.js';import {ROCK} from './terrain-paint.js';
import {still,soft,screen,glass,bedMaterial,BED,SOFA,TV,WARD,SIGN,POT,LAMP,BOX,RUG} from './place-pile-things.js';import {createSeats} from './place-pile-seats.js';
const {sin,cos,abs,max,min,hypot,sqrt,exp,PI,random:R}=Math,TAU=PI*2,GR=23;
export const RISE=[.55,1.6,2.9,4.6,6.7],EARLY=.25/* s before he lands */,SINK=[.15,.17,.19,.21,.23]/* s in the mattress */;
export function createPile(G,W,K){const X=-8,Z=142,F=2.88-PI/2,s=sin(F),c=cos(F),g=K.H(X,Z),V=K.V,P=()=>G.player;
 const wx=(x,z)=>X+x*c+z*s,wz=(x,z)=>Z-x*s+z*c,lx=(x,z)=>(x-X)*c-(z-Z)*s,lz=(x,z)=>(x-X)*s+(z-Z)*c,gy=(x,z)=>K.H(wx(x,z),wz(x,z))-g,at=(x,z,y)=>y===undefined?[wx(x,z),wz(x,z)]:[wx(x,z),wz(x,z),g+y],vec=(x,y,z,o)=>(o||V()).set(wx(x,z),g+y,wz(x,z));
 /* ---- put down ---- */
 const root=new THREE.Group();root.position.set(X,g,Z);root.rotation.y=F;root.name='pile';G.scene.add(root);const put=(m,sh=true)=>{m.castShadow=m.receiveShadow=sh;root.add(m);return m};
 const rest=put(new THREE.Mesh(still(gy),ROCK)),S=soft(gy),bed=put(new THREE.Mesh(S.g,bedMaterial())),tv=screen(),mir=glass(WARD.gw,WARD.gh,G.phone);rest.name='pile rest';bed.name='pile bed';S.g.boundingSphere=new THREE.Sphere(new THREE.Vector3(-1,1.2,0),5);
 const tvY=gy(TV.x,TV.z),bedY=gy(BED.x,BED.z),TOP=bedY+BED.top;put(tv.mesh,false);put(mir.mesh,false);
 {const w=WARD,a=w.yaw,x=-w.w/2+.12+w.gw/2,z=w.d/2+.035;mir.mesh.position.set(w.x+x*cos(a)+z*sin(a),gy(w.x,w.z)+.32+w.gh/2,w.z-x*sin(a)+z*cos(a));mir.mesh.rotation.y=a}
 const GL=mir.mesh.position,gn=[sin(WARD.yaw),cos(WARD.yaw)],far=K.far(null,{see:150,cast:60,also:[root]});
 /* what is in the way. The bed is a box as high as its lowest corner will ever be, and three planks that lie on it as it leans */
 /* half of the seat makes way while he sits on it, or he would stand on the cushion */
 const box=(x,z,w,d,yaw,y0,y1)=>K.solid({x:wx(x,z),z:wz(x,z),w,d,yaw:F+yaw,y0:g+y0,y1:g+y1});
 box(BED.x,BED.z,BED.w-.04,BED.d-.04,0,bedY-1,TOP-.3);box(BED.x-BED.w/2-.05,BED.z,.2,BED.d,0,bedY-1,bedY+1.85);let planks=[],room=null;
 const LEAN=(x,z)=>.14+.085*(x-BED.x)/(BED.w/2)+.055*(z-BED.z)/(BED.d/2),floor=()=>{for(const f of planks)f();planks=[-1,0,1].map(i=>{const x=BED.x+i*BED.w/3,y=z=>g+TOP-(broke?LEAN(x,z):0),a=y(BED.z-BED.d/2),b=y(BED.z+BED.d/2);return K.solid({x:wx(x,BED.z),z:wz(x,BED.z),w:BED.w/3+.01,d:BED.d,yaw:F,ys:[a,b],y1:max(a,b)})})};
 {const q=SOFA,y=gy(q.x,q.z),dx=sin(q.yaw),dz=cos(q.yaw);for(const e of[-1,1]){const f=()=>box(q.x+e*(q.w/4+.07)*dz,q.z-e*(q.w/4+.07)*dx,q.w/2+.14,1,q.yaw,y-1,y+q.h);let off=f();if(e>0)room=on=>{off&&off();off=on?null:f()}}box(q.x-dx*.52,q.z-dz*.52,q.w+.2,.34,q.yaw,y-1,y+1.2);for(const e of[-1,1])box(q.x+e*(q.w/2+.04)*dz,q.z-e*(q.w/2+.04)*dx,.32,1,q.yaw,y-1,y+.78)}
 {const q=WARD,y=gy(q.x,q.z);box(q.x,q.z,q.w+.06,q.d+.06,q.yaw,y-1,y+q.h+.06)}{const y=tvY;box(TV.x,TV.z,1.06,.62,TV.yaw,y-1,y+1.2)}
 for(const[q,r,t]of[[SIGN,.14],[POT,.34,1],[LAMP,.2]])K.solid({x:wx(q.x,q.z),z:wz(q.x,q.z),r,top:t&&g+gy(q.x,q.z)+t});for(const[x,z,w,h,a]of BOX)box(x,z,w,w*.8,a,gy(x,z)-1,gy(x,z)+h);box(RUG.x,RUG.z,2.5,.46,.1,gy(RUG.x,RUG.z)-1,gy(RUG.x,RUG.z)+.46);
 K.clear([[...at(-2.1,.2),2.6],[...at(4.1,1),2],[...at(-5.9,-.3),1.6],[...at(1.4,-1.4),1.5],[...at(-3,-6.3),1.6],[...at(6.9,1.9),1],[...at(.6,3),.9],[...at(2.8,-2.5),1.3],[...at(-2.4,-2.1),1.4],[...at(-4.6,1.1),1.1],[...at(5.4,-.7),.7]]);
 K.quiet(X,Z,13);
 /* ================= the cloth moves ================= */
 let broke=0,lean=0,leanV=0,jolt=0,kickT=9,dirty=true,legT=9;const D=[{x:0,z:0,k:0},{x:0,z:0,k:0},{x:0,z:0,k:0},{x:0,z:0,k:0}],sp={y:0,v:0,x:0,z:0},m4=new THREE.Matrix4(),q4=new THREE.Quaternion(),eu=new THREE.Euler(),v=V(),one=V(1,1,1),pa=S.g.attributes.position,na=S.g.attributes.normal;
 const leg0=[BED.w/2-.12,0,BED.d/2-.08],legEnd=[BED.w/2-.25,.11,BED.d/2+1.75];
 const move=(r,mt)=>{const A=pa.array,B=S.base,NA=na.array,N0=S.nor;for(let i=r.a*3;i<(r.a+r.n)*3;i+=3){v.set(B[i],B[i+1],B[i+2]).applyMatrix4(mt);A[i]=v.x;A[i+1]=v.y;A[i+2]=v.z;v.set(N0[i],N0[i+1],N0[i+2]).transformDirection(mt);NA[i]=v.x;NA[i+1]=v.y;NA[i+2]=v.z}};
 function shape(){const A=pa.array,B=S.base,NA=na.array,N0=S.nor,H=BED.top-BED.frame,drop=(x,z)=>lean*LEAN(x+BED.x,z+BED.z);
  for(const k of['bed','mat','pil']){const r=S.R[k],e=k==='bed'?0:k==='mat'?1:2;for(let i=r.a*3;i<(r.a+r.n)*3;i+=3){let x=B[i],y=B[i+1],z=B[i+2];const X0=x,Z0=z,top=N0[i+1]>.5;
    if(e){const w=e===2?1:clamp((y-BED.frame)/H,0,1),w8=w*sqrt(w);let d=sp.y*w8*(.35+.65*exp(-((x-sp.x)**2+(z-sp.z)**2)/1.5)),nx=0,nz=0;for(const q of D)if(q.k>.002){const dx=x-q.x,dz=z-q.z,f=q.k*exp(-(dx*dx+dz*dz)/q.r);d+=f*w8;if(top){nx-=f*2*dx/q.r;nz-=f*2*dz/q.r}}
     if(e===2)d-=max(0,-sp.v)*.035+max(0,sp.y)*.2;y-=min(d,(H*.72)*w);const b=1+clamp(sp.y,-.1,.5)*.22*w*(1-w)*4;x*=b;z*=b;if(top){const l=hypot(N0[i]-nx*-1,N0[i+1],N0[i+2]+nz)||1;NA[i]=(N0[i]+nx)/l;NA[i+1]=N0[i+1]/l;NA[i+2]=(N0[i+2]+nz)/l}}
    A[i]=x+BED.x;A[i+1]=y+bedY-drop(X0,Z0);A[i+2]=z+BED.z}}
  /* the leg: under its corner, or on its way, or in the grass for good */
  {const u=broke?min(1,legT/.75):0,x=leg0[0]+(legEnd[0]-leg0[0])*u,z=leg0[2]+(legEnd[2]-leg0[2])*u,y=.14*(1-u)+u*legEnd[1]+sin(u*PI)*.8+(broke?gy(BED.x+legEnd[0],BED.z+legEnd[2])-bedY:0)*u;m4.compose(v.set(BED.x+x,bedY+y,BED.z+z),q4.setFromEuler(eu.set(u*(PI*4.5),u*.9,0)),one);move(S.R.leg,m4)}
  {const j=jolt;m4.compose(v.set(TV.x-sin(TV.yaw)*j*.12,tvY,TV.z-cos(TV.yaw)*j*.12),q4.setFromEuler(eu.set(-j*.2,TV.yaw+j*.06,j*.07,'YXZ')),one);move(S.R.tv,m4);tv.mesh.position.set(-.11,.81,.348).applyMatrix4(m4);tv.mesh.quaternion.copy(q4)}
  pa.needsUpdate=na.needsUpdate=true}
 for(const q of D)q.r=.42;D[0].r=.55;
 /* ================= the bounce ================= */
 const B={ph:'',lvl:-1,t:0,v0:0,y0:0,v:0,good:0,pt:9,held:0,was:true,A:0,T:.2,on:0,flip:0,spin:0,quiet:9,best:0,n:0,look:0,px:0,pz:0};
 const topAt=(x,z)=>g+TOP-lean*LEAN(x,z),over=(x,z,m=.08)=>abs(x-BED.x)<BED.w/2+m&&abs(z-BED.z)<BED.d/2+m,body=()=>P().bonded?P().bondModel:P().model,big=()=>P().bonded&&P().bodyHeight>2.5;
 const squash=k=>{const p=P();if(!p.bonded)p.model.root.scale.set(1+k*.5,1-k,1+k*.5)};
 function land(vy,x,z){const p=P();let l=B.lvl;if(l<0)l=vy<-12.5?2:vy<-7.5?1:0;if(vy>-2.4&&B.lvl<0&&B.pt>EARLY){D[0].k=max(D[0].k,.2);sp.v+=1.2;sp.x=x-BED.x;sp.z=z-BED.z;return}
  B.ph='press';B.t=0;B.lvl=l;B.T=SINK[l];B.A=.2+.075*l;B.good=B.pt<EARLY?1:0;B.off=B.good?B.pt:9;B.sx=x;B.sz=z;p.vel.x*=.3;p.vel.z*=.3;sp.x=x-BED.x;sp.z=z-BED.z;if(big()){B.good=0;B.lvl=0}
  K.snd('hit_soft',p.pos,{vol:.3+.08*l,rate:.7});for(const k of kids)thrown(k,l);/* and whoever only followed him up here */if(l)for(const q of G.sprouts.list)if((q.state==='follow'||q.state==='idle')&&!q.air&&over(lx(q.pos.x,q.pos.z),lz(q.pos.x,q.pos.z))&&abs(q.pos.y-p.pos.y)<.7){q.vy=2.4+1.3*l+R();q.air=true;q.model.play('cheer')}if(l===4&&!broke)snap()}
 function launch(){const p=P(),l=B.lvl,to=B.good?min(4,l+1):l===1?0:l-2;p.pos.y=max(p.pos.y,topAt(lx(p.pos.x,p.pos.z),lz(p.pos.x,p.pos.z)));sp.y=0;sp.v=-B.A*PI/B.T*.55;B.quiet=0;
  if(to<0){B.ph='';B.lvl=-1;K.snd('bounce',p.pos,{vol:.14,rate:.6});return}
  B.ph='fly';B.lvl=to;B.t=0;B.y0=p.pos.y;B.v0=sqrt(2*GR*RISE[to]);B.v=B.v0;B.flip=to>2?to-2:0;B.back=hypot(p.vel.x,p.vel.z)>.8?1:R()<.5?1:-1;B.n++;B.best=max(B.best,to);p.vel.y=B.v0;p.grounded=false;const h=hypot(p.vel.x,p.vel.z);if(h>2.6){p.vel.x*=2.6/h;p.vel.z*=2.6/h}
  K.snd('bounce',p.pos,{vol:.3+.1*to,rate:.72+.15*to});v.copy(p.pos);v.y-=.1;K.fx('burst','puff',v,{n:3+to*2,size:.45+.1*to});if(to>1)K.fx('burst','petal',v,{n:4+to*5,size:.8,color:'#fff6ea'});if(B.good&&(B.off<.11)){K.fx('burst','star',v,{n:4+to*2,size:.55});K.fx('ring',v,{color:'#fff2b0',r:1.1+to*.35,t:.4})}
  if(to>2)K.snd('glide',p.pos,{vol:.3,rate:1.3});G.input.rumble(.15+.12*to,.07)}
 const stop=()=>{B.ph='';B.lvl=-1;squash(0)};
 /* a slow phone: in one picture he may fall further than the ground looks for him. Never so far that he is past the mattress */
 const catchHim=(dt,top)=>{const p=P(),y=p.pos.y-top,q=max(dt,.034);if(y>-.05&&p.vel.y<0)p.vel.y=max(p.vel.y,GR*q-(y+.3)/q)};
 function bounce(dt,d){const p=P(),I=G.input,x=lx(p.pos.x,p.pos.z),z=lz(p.pos.x,p.pos.z),play=G.playing&&!p.frozen&&!p.dead&&!p.swimming;B.pt=play&&I.pressed('jump')?0:B.pt+dt;B.held=play&&I.held('jump')?B.held+dt:0;B.quiet+=dt;
  if(hypot(p.pos.x-B.px,p.pos.z-B.pz)>2.5){stop();B.was=true}B.px=p.pos.x;B.pz=p.pos.z;
  if(!play||d>16){if(B.ph)stop();B.was=p.grounded;D[0].k=damp(D[0].k,0,9,dt);B.v=p.vel.y;B.look=0;return}
  const on=over(x,z),top=topAt(x,z),y=p.pos.y;
  if(B.ph==='press'){B.t+=dt;if(B.pt===0&&!B.good){B.good=1;B.off=B.t}
   if(!on)stop();else{/* his own legs were quicker than the mattress: that was the press */if(!p.grounded&&p.vel.y>2){p.pos.y=top;p.vel.y=0;p.grounded=true}const u=min(1,B.t/B.T),k=sin(u*PI);D[0].x=x-BED.x;D[0].z=z-BED.z;D[0].k=B.A*k;sp.y=B.A*.4*k;sp.v=0;body().root.position.y-=B.A*1.25*k;squash(.16*k);if(B.t>=B.T){squash(0);launch()}}}
  else if(B.ph==='fly'){B.t+=dt;const vy=B.v0-GR*B.t,Y=B.y0+B.v0*B.t-GR/2*B.t*B.t,rem=(vy+sqrt(max(0,vy*vy+2*GR*(Y-top))))/GR;D[0].k=damp(D[0].k,0,14,dt);
   if(p.grounded&&vy<0){squash(0);if(on&&abs(y-top)<.12)land(B.v,x,z);else stop()}
   else if(vy<.6&&p.gliding&&B.held>.17&&rem>.26||vy<0&&!over(x,z,.5)){/* off he goes */stop();p.vel.y=max(p.vel.y,vy)}
   else{p.vel.y=vy;p.pos.y=max(Y,on||vy<0?top:-1e9);p.grounded=false;const h=body().root;h.position.y=p.pos.y;const st=hypot(I.move.x,I.move.y);
    if(st<.3&&over(x,z,1.4)){const q=max(rem,.2),tx=clamp(x,BED.x-BED.w/2+.75,BED.x+BED.w/2-.5),tz=clamp(z,BED.z-BED.d/2+.55,BED.z+BED.d/2-.55),ax=(tx-x)/q,az=(tz-z)/q,a=1-exp(-8*dt);p.vel.x+=(ax*c+az*s-p.vel.x)*a;p.vel.z+=(-ax*s+az*c-p.vel.z)*a}
    squash(-.1*clamp(vy/12,0,1));B.v=vy;catchHim(dt,top)}}
  if(!B.ph){if(on&&p.grounded&&abs(y-top)<.12){if(!B.was)land(B.v,x,z);if(!B.ph){const k=.05+.035*min(1,hypot(p.vel.x,p.vel.z)/3);D[0].x=x-BED.x;D[0].z=z-BED.z;D[0].k=damp(D[0].k,k,12,dt);body().root.position.y-=D[0].k*.9;B.on+=dt}}
   else{D[0].k=damp(D[0].k,0,12,dt);/* an ordinary jump from the bed is the first step up */if(on&&B.was&&B.on>0&&!p.grounded&&p.vel.y>4&&!big()){B.ph='fly';B.lvl=1;B.t=0;B.y0=top;B.v0=sqrt(2*GR*RISE[1]);B.v=B.v0;B.flip=0;p.vel.y=B.v0;sp.v=-2.4;sp.x=x-BED.x;sp.z=z-BED.z;B.quiet=0;K.snd('bounce',p.pos,{vol:.3,rate:.8})}B.on=0}B.v=p.vel.y;if(on&&!p.grounded)catchHim(dt,top)}
  /* head over heels, twice from the very top. It is done with before he glides */
  let want=0;if(B.ph==='fly'&&B.flip){const T=2*B.v0/GR,u=clamp((B.t/T-.1)/(p.gliding?.32:.7),0,1);want=B.flip*TAU*u*u*(3-2*u)}if(want)B.spin=want;else if(B.spin){const r=TAU-(B.spin%TAU);B.spin=r<.05||r>TAU-.05||p.grounded?0:B.spin+min(r,15*dt)}
  if(B.spin%TAU>.01&&!p.bonded){const r=p.model.root,h=.82,a=B.spin*B.back;q4.setFromEuler(eu.set(a,p.yaw,0,'YXZ'));r.quaternion.copy(q4);v.set(0,h,0).applyQuaternion(q4);r.position.x-=v.x;r.position.z-=v.z;r.position.y+=h-v.y}
  /* the higher he is, the more the camera looks down: he has to see what he is coming down on */
  const lk=B.ph?clamp((p.pos.y-top-1)/5,0,1)*(innerWidth<innerHeight?.3:.42):0,l1=damp(B.look,lk,B.ph?5:2.2,dt);if(l1>.002||B.look){p.camPitch+=l1-B.look;B.look=l1>.002||lk?l1:0}
  B.was=p.grounded}
 /* the first time he comes down from the very top */
 function snap(){broke=1;legT=0;leanV=0;K.mem().leg=1;floor();const p=at(BED.x+leg0[0],BED.z+leg0[2],bedY+.3);K.snd('crack',p,{vol:.9});K.snd('rock_break',p,{vol:.5,rate:1.4});K.fx('burst','rock',V(p[0],p[2],p[1]),{n:12,size:.6,color:'#a8683a'});K.fx('burst','dust',V(p[0],p[2]-.2,p[1]),{n:10});K.fx('shake',.3);G.input.rumble(.8,.2)}
 /* ================= the little ones take turns ================= */
 const kids=[];let wait=0,hold=0;const QX=i=>BED.x+1.15-i*.72,QZ=BED.z+BED.d/2+.75;
 const sent=()=>{K.home();kids.length=0;hold=14};
 const arc=(k,x,z,y,t,h,then)=>{k.st='arc';k.t=0;k.T=t;k.h=h;k.a=[lx(k.o.pos.x,k.o.pos.z),lz(k.o.pos.x,k.o.pos.z),k.o.pos.y-g];k.b=[x,z,y];k.then=then};
 function thrown(k,l){if(k.st!=='bed')return;k.vy=max(k.vy,3.4+1.75*l);k.y=max(k.y,.01);k.fl=l>0?1+(l>2):0;k.sp=0;k.o.model.play('cheer');if(l>1)K.snd('giggle',k.o.pos,{vol:.35,rate:1.25+R()*.3})}
 function little(dt,d){const p=P(),S0=G.sprouts,hot=B.quiet<3||sofa.on;hold=max(0,hold-dt);
  if(kids.length){if(p.bonded&&!hot||d>17||p.aim.active&&S0.count()<2)return sent();for(let i=kids.length-1;i>=0;i--)if(kids[i].o.gone){kids.splice(i,1);hold=max(hold,6)}}
  else{wait=d<8.5&&(hypot(p.vel.x,p.vel.z)<2.5||hot)&&!K.busy()?wait+dt:0;if(wait>(hot?.7:1.6)&&!hold&&S0.count()){wait=0;for(const h of K.lend(3,{lost:()=>{hold=6}}))kids.push({o:h,st:'go',y:0,vy:0,n:0,fl:0,sp:0,tuck:0,s:0});if(kids.length)K.snd('giggle',kids[0].o.pos,{vol:.3,rate:1.4})}return}
  const room=hot&&B.quiet<3?2:1;let up=kids.filter(k=>k.st==='bed'||k.st==='arc'&&k.then==='bed').length,line=0,seen=0;
  for(const k of kids){const h=k.o;h.air=false;if(k.st==='go'||k.st==='wait'){/* the television is on: whoever is not next goes and looks */const look=tv.u.uM.value>0&&line>0,a=TV.yaw,i=seen,qx=look?TV.x+sin(a)*1.75+cos(a)*(i-.4)*.75:QX(line),qz=look?TV.z+cos(a)*1.75-sin(a)*(i-.4)*.75:QZ;if(look)seen++;const there=K.go(h,wx(qx,qz),wz(qx,qz),dt,3);
     if(there){const to=look?F+a+PI:F+PI;h.yaw+=angDiff(h.yaw,to)*min(1,dt*8);k.st='wait';if(line===0&&up<room&&(k.w=(k.w||0)+dt)>.25){k.w=0;up++;k.n=0;const wx0=clamp(lx(p.pos.x,p.pos.z),BED.x-1,BED.x+1),dx=over(lx(p.pos.x,p.pos.z),lz(p.pos.x,p.pos.z))?(wx0>BED.x-.1?-1.05:1.05):(R()-.5)*1.6,dz=(R()-.5)*1;arc(k,BED.x+dx*.95,BED.z+dz,TOP-(broke?LEAN(BED.x+dx,BED.z+dz):0),.5,1.1,'bed');h.model.play('cheer');K.snd('jump',h.pos,{vol:.25,rate:1.7})}}else k.w=0;line++}
   else if(k.st==='arc'){k.t+=dt;const u=min(1,k.t/k.T),[x0,z0,y0]=k.a,[x1,z1,y1]=k.b,x=x0+(x1-x0)*u,z=z0+(z1-z0)*u;h.pos.set(wx(x,z),g+y0+(y1-y0)*u+4*k.h*u*(1-u),wz(x,z));h.yaw+=angDiff(h.yaw,Math.atan2(wx(x1,z1)-wx(x0,z0),wz(x1,z1)-wz(x0,z0)))*min(1,dt*12);h.air=true;h.speed=2;if(u>=1){k.st=k.then;k.y=0;k.vy=k.then==='bed'?3:0;k.s=1;if(k.then==='bed'){h.speed=0;dip(k,.1)}else{K.fx('burst','dust',h.pos,{n:3,size:.4});kids.push(kids.splice(kids.indexOf(k),1)[0]);break}}}
   else if(k.st==='bed'){k.vy-=15*dt;k.y+=k.vy*dt;h.speed=0;h.air=k.y>.12;const x=lx(h.pos.x,h.pos.z),z=lz(h.pos.x,h.pos.z);
     if(k.y<=0){k.y=0;k.s=1;k.fl=0;k.sp=0;dip(k,.1+.015*k.n);k.n++;const l=[3.2,4,4.8,5.6,6.2][min(4,k.n)];if(k.n>5&&line+up>1||k.n>11){up--;K.snd('sprout_happy',h.pos,{vol:.3});arc(k,QX(kids.length-1)-.2,QZ,gy(QX(kids.length-1),QZ),.62,1.5,'go');h.model.play('cheer');continue}k.vy=l;if(k.n>=4)k.fl=1;K.snd('bounce',h.pos,{vol:.1+.02*k.n,rate:1.35+.08*k.n});if(k.n%2)h.yaw+=(R()-.5)*1.2}
     h.pos.y=topAt(x,z)+k.y;if(k.fl){k.sp=min(1,k.sp+dt/max(.45,.13*abs(l0(k))))}}
   /* round, flat, long, and round again */
   k.s=damp(k.s,0,10,dt);const spin=k.fl&&k.st==='bed'?k.sp*k.sp*(3-2*k.sp)*TAU*k.fl:0;h.model.setTuck(spin>.2&&spin%TAU>.2);const r=h.model.root,e=1.3,q=.34*k.s-(h.air?.08:0);r.scale.set(e*(1+q*.5),e*(1-q),e*(1+q*.5));if(spin){const a=spin,C0=.3;eu.set(a,h.yaw,0,'YXZ');r.quaternion.setFromEuler(eu);v.set(0,C0,0).applyQuaternion(r.quaternion);r.position.set(h.pos.x-v.x,h.pos.y+C0-v.y,h.pos.z-v.z)}else{r.position.copy(h.pos);r.rotation.set(0,h.yaw,0)}
   if(k.st==='bed')r.position.y-=.22*k.s}}
 const l0=k=>max(3,k.vy+15*.4),dip=(k,a)=>{const q=D[1+kids.indexOf(k)%3];q.x=lx(k.o.pos.x,k.o.pos.z)-BED.x;q.z=lz(k.o.pos.x,k.o.pos.z)-BED.z;q.k=max(q.k,a)};
 /* ================= the television, the sofa ================= */
 let glow=null,pop=0;const kick=()=>{const p=P();K.kicked=(K.kicked|0)+1;p.yaw=Math.atan2(wx(TV.x,TV.z)-p.pos.x,wz(TV.x,TV.z)-p.pos.z);p.vel.x=p.vel.z=0;p.model.play('kickit');kickT=0};
 const hit=()=>{jolt=1;const at0=at(TV.x,TV.z,tvY+.8);K.snd('clang',at0,{vol:.5,rate:1.25});K.fx('burst','spark',vec(TV.x+sin(TV.yaw)*.35,tvY+1,TV.z+cos(TV.yaw)*.35),{n:7,size:.6});K.fx('shake',.08);const u=tv.u,m=u.uM.value;/* six stripes, then snow. Kick it in the snow and it has had enough */if(m===2&&u.uOn.value>1.2){u.uM.value=0;K.snd('ui_back',at0,{vol:.4,rate:.6})}else{u.uM.value=1;u.uOn.value=0;pop=3.2}};
 {const a=TV.yaw;K.use({pos:at(TV.x+sin(a)*.95,TV.z+cos(a)*.95,tvY+.5),r:1.5,pri:.2,label:'KICK IT',when:()=>kickT>1&&!sofa.on&&P().pos.y<g+tvY+.6,fn:kick})}
 const sofa=(()=>{const q=SOFA,a=q.yaw,y=gy(q.x,q.z),sx=sin(a),cz=cos(a),seat=(side,f)=>[q.x+sx*f+cz*side,q.z+cz*f-sx*side],A=seat(.6,.16),b=seat(-.58,.06),use=seat(0,.95);
  const cam=tall=>tall?{pos:vec(7.6,3.7,3.5),look:vec(-1.6,.55,-.35),fov:62}:{pos:vec(7.2,2.65,3.2),look:vec(-1.3,.75,-.35),fov:50};
  return K.sit({at:[...at(...A),g+y],yaw:F+a,h:q.h+.03,cam,r:1.7,use:at(...use),out:at(...seat(.4,1.15)),beside:at(...b,y+q.h),on(){K.snd('burp',at(q.x,q.z),{vol:.12,rate:1.7});room(1);wait=9},off(){room(0)}})})();
 /* ================= the glass ================= */
 const show=[],lights=[];let lookT=0,odd=0;const tint=new THREE.Color();const LN=(o)=>{while(o){if(!o.visible)return false;o=o.parent}return true};
 function mirror(dt,d){const u=mir.u,e=G.camera.position,x=lx(e.x,e.z)-GL.x,z=lz(e.x,e.z)-GL.z,front=x*gn[0]+z*gn[1];u.uHit.value=damp(u.uHit.value,0,6,dt);if(front<.3||d>40)return;const f=G.scene.fog,S1=G.sky.sun,S2=G.sky.hemi;if(f)u.uSky.value.copy(f.color);tv.u.uSky.value.copy(u.uSky.value);/* the painted meadow in it is lit like the real one */u.uL.value.copy(S1.color).multiplyScalar(S1.intensity*.25).add(tint.copy(S2.color).multiplyScalar(S2.intensity*.4));
  const p=P().pos,near=hypot(lx(p.x,p.z)-GL.x,lz(p.x,p.z)-GL.z);if(near>13||hypot(x,z)>19||G.q.low||mir.off||(G.phone||hypot(x,z)>9)&&(odd^=1)){if(near>15||G.q.low||mir.off)u.uLive.value=0;return}
  if((lookT-=dt)<=0){lookT=1.5;lights.length=0;G.scene.traverse(o=>{if(o.isLight||o.name==='sprouts')lights.push(o)})}
  show.length=0;for(const o of lights)if(LN(o))show.push(o);const b=body();if(b&&b.root)show.push(b.root);for(const w of G.wild.list)if(!w.gone&&hypot(w.pos.x-wx(GL.x,GL.z),w.pos.z-wz(GL.x,GL.z))<9)show.push(w.model.root);const k=G.battle&&G.battle.buddy;if(k&&k.out&&k.model&&hypot(k.pos.x-p.x,k.pos.z-p.z)<9)show.push(k.model.root);show.push(bed,rest);
  if(P().bonded||P().model.root.visible)try{if(mir.draw(G.renderer,G.scene,G.camera,show))u.uLive.value=1}catch(err){u.uLive.value=0;if(!mir.bad){mir.bad=1;console.error('pile glass',err)}}}
 /* who likes it there. In the day it fights the other one. In the evening somebody else looks it in the eye, and will not lose */
 const gd=1.55,ga=[GL.x+gn[0]*gd,GL.z+gn[1]*gd],face=F+WARD.yaw+PI,gw=[wx(GL.x+gn[0]*.05,GL.z+gn[1]*.05),wz(GL.x+gn[0]*.05,GL.z+gn[1]*.05)],see=V(gw[0],0,gw[1]);
 const day=K.guest({id:'day',sp:'PECKLET',lv:[3,4],at:at(...ga),yaw:face,hour:[5.4,18.2],act:'habit',when:()=>!eve.live.length}),eve=K.guest({id:'eve',sp:'LUCKNUT',lv:[3,5],at:at(...ga),yaw:face,hour:[18.2,5.4],stays:1,act:'habit',when:()=>!day.live.length});
 function guests(){/* the one in the glass is all they care about, until something hits them */for(const g of[day,eve])for(const w of g.live)K.mind(w);
  for(const w of day.live)if(w.act==='quirk'){if(!w.pileSee)w.pileSee=[gw[0],gw[1],.12];w.see=w.pileSee;const n=w.qb|0;if(n>(w.pileB|0))mir.u.uHit.value=1;w.pileB=n}for(const w of eve.live)if(w.act==='quirk')w.see=see}
 /* ================= remembered ================= */
 const read=()=>{const m=K.mem();broke=m.leg?1:0;lean=broke;leanV=0;legT=9;floor();kids.length=0;hold=4;wait=0;B.ph='';B.lvl=-1;B.spin=0;tv.u.uM.value=0;tv.u.uOn.value=9;jolt=0;for(const q of D)q.k=0;sp.y=sp.v=0;dirty=true;if(G.player)squash(0)};
 K.fresh(read);K.ready(()=>{glow=G.sky.addGlow?G.sky.addGlow(vec(TV.x+sin(TV.yaw)*1.1,tvY+.8,TV.z+cos(TV.yaw)*1.1),{color:'#a8d4ff',r:6,k:0,flicker:.16}):null;G.on('whistle',()=>{if(kids.length)sent()});read()});floor();shape();
 const seats=createSeats(G,W,K);
 return{x:X,z:Z,r:8,read,B,D,kids,tv,mir,sofa,seats,day,eve,far,bed,BED,at,wx,wz,lx,lz,topAt,over,kick,get broke(){return broke},
  update(dt,d){seats.update(dt);if(d>70){if(kids.length)sent();if(B.ph)stop();return}
   bounce(dt,d);little(dt,d);guests();mir.u.uN.value=min(3,K.days());
   kickT+=dt;if(kickT-dt<.42&&kickT>=.42)hit();const u=tv.u;u.uTv.value=(u.uTv.value+dt)%97;u.uOn.value+=dt;if(u.uM.value===1&&(pop-=dt)<=0){u.uM.value=2;K.snd('cut',at(TV.x,TV.z,tvY+.8),{vol:.25})}else if(u.uM.value===2&&u.uOn.value>75&&d>12)u.uM.value=0;if(glow)glow.set({k:u.uM.value?.32:0});
   if(jolt>0){jolt=max(0,jolt-dt*3.6);dirty=true}if(legT<1){legT+=dt;dirty=true}if(broke&&(lean<1||leanV)){leanV+=dt*30;lean+=leanV*dt;if(lean>=1){lean=1;leanV=leanV>1.5?-leanV*.35:0}dirty=true}
   for(let i=1;i<4;i++)D[i].k=damp(D[i].k,0,9,dt);if(B.ph!=='press'){const n=max(1,Math.ceil(dt/.017)),h=dt/n;for(let i=0;i<n;i++){sp.v+=(-420*sp.y-8*sp.v)*h;sp.y+=sp.v*h}if(abs(sp.y)<.0015&&abs(sp.v)<.03)sp.y=sp.v=0}
   const live=sp.y||sp.v||B.ph||D.some(q=>q.k>.003);if((live||dirty)&&d<60){shape();dirty=!!live}
   mirror(dt,d)}}}
