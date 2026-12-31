/* Two loners from Northeast Ohio: OHFER, a lost old ball on eight legs with a hand on the end of each, which has not hit anything in its life,
   and OOMPAPAW, a badger whose whole middle is an accordion. Data: core/species-ohio-g.js. Design: docs/OHIO.md A5 and A6.
   Each moves its own way: opt.move, called by creatures-anim.js after its own pose and before the feet are planted. Nothing is allocated per frame. */
import {THREE,damp} from '../core/kit.js';
import {mix,tube,blade,block,orb} from './creatures-geo.js';
import {T,base,cutout} from './creatures-species.js';
const sin=Math.sin,cos=Math.cos,abs=Math.abs,PI=Math.PI,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},bump=(a,b,x)=>x<=a||x>=b?0:sin((x-a)/(b-a)*PI);
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
/* loose four-sided pieces, each with the way it should face */
function mesh(){const P=[],N=[];return{q(a,b,c,d,na,nb=na,nc=nb,nd=na){const u=V(...b).sub(V(...a)),w=V(...c).sub(V(...a)),f=u.cross(w).dot(V(...na))<0,t=f?[a,c,b,a,d,c]:[a,b,c,a,c,d],n=f?[na,nc,nb,na,nd,nc]:[na,nb,nc,na,nc,nd];for(const v of t)P.push(...v);for(const v of n)N.push(...v)},
 g(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));return g}}}

/* ---------- OHFER ---------- */
const BC=[0,.43,0],BR=.255,SW=.30;
/* the seam of a ball, turned so that the lower loop hangs under the eyes like a moustache with nothing to look forward to */
const seam=t=>{const A=.75,B=.25,x=A*cos(t)+B*cos(3*t),y=A*sin(t)-B*sin(3*t),z=.866*sin(2*t),q=.7071,X=(x-y)*q,Y=(x+y)*q,s=sin(SW*.55),c=cos(SW*.55);return V(X,Y*c+z*s,z*c-Y*s).normalize()};
const onBall=(d,k=1.006)=>[BC[0]+d.x*BR*k,BC[1]+d.y*BR*k,BC[2]+d.z*BR*k];
function ohfer(M){const{b}=M,bd=b('body'),bs=b('base'),hd=b('head'),tf=b('tuft'),W=new Float32Array(8),G=new Float32Array(24),R0=new Float32Array(16);let was='',which=0,spin=0,dz=0,z=0,drop=0,lift=0,ty=0,sk=0,wake=0,sd=1;
 for(let i=0;i<8;i++){const a=LEGA[i%4]*(i<4?1:-1);R0[i*2]=sin(a);R0[i*2+1]=cos(a)}
 /* send hand i somewhere: a share, and a place measured from between its feet */
 const go=(i,w,x,y,zz)=>{if(w<=W[i])return;W[i]=w;G[i*3]=x;G[i*3+1]=y;G[i*3+2]=zz};
 return Object.assign(M,{pose(P){const{t,dt,mg,run,clip,ct,air,swim,ph}=M,sl=clip==='sleep'||clip==='curl'?1:0,wk=mg*(1-run),rn=mg*run;W.fill(0);
  if(clip!==was){if(was==='attack'||was==='strong'||was==='hurt')dz=1.5;if(clip==='tilt'||clip==='attack'||clip==='strong'||clip==='windup'||clip==='bow'){which=(which+1)%4;sd=which%2?-1:1}was=clip;spin=0}dz=Math.max(0,dz-dt);z=damp(z,sl,sl?3.2:7,dt);const s8=i=>i<4?1:-1;
  let y=0,fz=0,sx=0,yaw=0;
  /* the ball hangs in the legs and is never quite still, the way these spiders bob */
  const u=(t*.19+M.c.seed)%1,bob=bump(.62,.86,u)*sin(t*17)*.022*(1-mg)*(clip?0:1);y+=.012*sin(t*1.6)*(1-z)+bob+wk*(-.02+.030*sin(ph*2))+rn*(.03+.055*sin(ph*2+.6));sx+=.018*sin(t*.9)*(1-mg)+wk*.055*sin(ph)+rn*.03*sin(ph);bd.rotation.z+=wk*.09*sin(ph-.7);bd.rotation.x+=rn*.10;hd.rotation.x+=-.10+rn*.16*sin(ph*2)-wk*.05*sin(ph*2);hd.rotation.z+=wk*.16*sin(ph-1.2)+rn*.20*sin(ph);hd.rotation.y+=M.ly*.35;
  if(!clip&&mg<.1)for(let i=0;i<8;i++){/* drums its fingers while it waits */const q=bump(.10,.40,u)*Math.max(0,sin(t*11-(i%4)*1.1-(i<4?0:2)));if(q>0)go(i,q*.9,R0[i*2]*FR,.045,R0[i*2+1]*FR)}
  const i0=sd>0?0:4,i1=sd>0?4:0,far=1-sd;
  if(clip==='tilt'){/* one swing at nothing. It misses the nothing */const a=sm(0,.38,ct)*(1-sm(.46,.62,ct)),h=sm(.46,.64,ct)*(1-sm(1.0,1.4,ct));go(i0,Math.max(a,h),sd*(.62*a-.72*h),.62*a+.52*h,-.10*a+.62*h);yaw=sd*(.45*a-.85*h);hd.rotation.z+=-.10*h;y+=.03*a-.05*h;bd.rotation.y+=yaw*.25}
  else if(clip==='bow'){const a=sm(0,.35,ct)*(1-sm(1.6,1.95,ct));go(i0,a,sd*.30,.46+.10*sin(ct*13)*sm(.4,.5,ct),.95);y-=.04*a;hd.rotation.x-=.05*a;P.pitch*=.4;bd.rotation.x*=.4}
  else if(clip==='notice'){const a=sm(.05,.22,ct),q=sm(.42,.62,ct);go(i0,a*(1-q),sd*.2,.52,.84);go(i1,q*(1-sm(.75,.85,ct)),-sd*.2,.52,.84);y+=.10*bump(0,.45,ct)}
  else if(clip==='windup'){/* the stance: both hands up on one shoulder, and the wiggle */const a=sm(0,.35,ct),w=sin(ct*15);go(i0,a,sd*(.42+.03*w),.88+.03*w,-.12+.05*w);go(i1,a,sd*(.34+.03*w),.76+.03*w,-.04+.05*w);yaw=sd*.35*a;y-=.07*a;sx+=.03*w*a;bd.rotation.x=0;hd.rotation.x+=.10*a}
  else if(clip==='attack'){const a=sm(0,.13,ct)*(1-sm(.16,.26,ct)),h=sm(.16,.28,ct)*(1-sm(.40,.55,ct));go(i0,Math.max(a,h),sd*(.55*a-.55*h),.68*a+.42*h,-.25*a+.80*h);spin=-sd*T*sm(.25,.55,ct);y-=.05*h;fz=.10*h;bd.rotation.x*=.4}
  else if(clip==='strong'){/* everything it has, twice round, nothing hit */const a=sm(0,.25,ct)*(1-sm(.38,.48,ct)),h=sm(.38,.52,ct)*(1-sm(.74,.95,ct));go(i0,Math.max(a,h),sd*(.50*a-.62*h),.92*a+.46*h,-.35*a+.86*h);go(i1,Math.max(a,h)*.96,sd*(.40*a-.80*h),.80*a+.34*h,-.25*a+.66*h);spin=-sd*T*2*sm(.47,.95,ct);y+=.05*a-.12*h;fz=-.08*a+.14*h;bd.rotation.y+=-sd*.5*h+sd*.3*a;bd.rotation.x*=.3}
  else if(clip==='hurt'){const a=bump(-.12,.45,ct);for(let i=0;i<8;i++)go(i,a,R0[i*2]*1.02,.10+.10*(i%2),R0[i*2+1]*1.02-.1);spin=T*sm(0,.44,ct);y-=.06*a;bd.rotation.x*=.3}
  else if(clip==='happy'){/* high five. High five. High... no */const a=sm(0,.12,ct)*(1-sm(1.15,1.35,ct)),c=sin(ct*14),q=.10+.34*c;for(let i=0;i<8;i+=4){const s=s8(i);go(i,a,s*q,1.02+.05*s,.24);go(i+1,a,s*(.18-.36*c),.84-.04*s,.42)}y+=.05*a}
  else if(clip==='roar'){const a=sm(0,.18,ct)*(1-sm(.28,.36,ct)),h=sm(.30,.42,ct)*(1-sm(1.1,1.4,ct));y+=-.12*a+.20*h;for(let i=0;i<8;i+=4){const s=s8(i);go(i,h,s*.42,1.10+.03*sin(ct*41+i),.42);go(i+1,h,s*.80,.96+.03*sin(ct*37+i),.18)}bd.rotation.x*=.4;hd.rotation.x-=.12*h}
  else if(clip==='eat'){const a=sm(0,.3,ct)*(1-sm(1.4,1.7,ct));y-=.13*a;const q=sin(ct*12);go(0,a,.10,.24+.07*q,.34);go(4,a,-.10,.24-.07*q,.34);bd.rotation.x*=.3}
  else if(clip==='cuddle'||clip==='lean'){const a=sm(0,.4,ct)*(clip==='lean'?1:1-sm(1.6,2,ct));for(let i=0;i<8;i+=4){go(i,a,s8(i)*(.10+.03*sin(ct*5+i)),.30,.42);go(i+1,a,s8(i)*.30,.42,.40)}y-=.05*a}
  else if(P.arm>.05||P.armF>.05){const a=cl(P.arm*.6+P.armF*.5);for(let i=0;i<8;i+=4)go(i,a,s8(i)*(.20+.34*cl(P.arm)),.40+.42*cl(P.arm),.70-.25*cl(P.arm))}
  if(P.dig>.01){for(let i=0;i<8;i+=4)go(i,P.dig,s8(i)*.18,.12+.12*sin(t*22+i),.55+.12*cos(t*22+i))}
  /* asleep: the ball on the ground, and its own knees folded up over it like a tent nobody checked */
  if(z>.003){const br=.03*sin(t*1.5);y+=(-.165+.006*sin(t*1.5))*z;P.crouch=0;for(let i=0;i<8;i++)go(i,z,R0[i*2]*(.50+br),.0,R0[i*2+1]*(.50+br));hd.rotation.set(.10*z,hd.rotation.y*(1-z),.34*z)}
  /* off its feet: hands tucked up under it, trailing */
  if(air>.02)for(let i=0;i<8;i++)go(i,air*.95,R0[i*2]*.70,.18+.10*sin(t*7+i*1.7),R0[i*2+1]*.70-.22);
  if(swim>.02)for(let i=0;i<8;i++)go(i,swim*.8,R0[i*2]*(.80+.10*sin(t*4+i)),.22+.05*sin(t*5+i*2),R0[i*2+1]*.8);
  lift=damp(lift,y,clip?26:16,dt);bd.position.y+=lift;bd.position.x+=sx;bd.position.z+=fz;ty=damp(ty,yaw,20,dt);hd.rotation.y+=ty+spin;
  /* down for good: over on its back, eight hands folded over it. One of them still wants to shake */
  const f=P.fall;if(f>.01){bs.rotation.z=0;bs.position.y=0;bd.rotation.set(0,0,f*PI);bd.position.y=(.43+.28*bump(0,.55,ct))*(1-f)+(BR+.01)*f;for(let i=0;i<8;i++){W[i]=0;const q=(i%2?.06:0)+.02*sin(t*2+i);go(i,f,-R0[i*2]*(.34+q),.93+q*1.5,R0[i*2+1]*(.34+q))}W[0]=0;go(0,f,-.12+.09*sin(t*5)*sm(1.2,1.5,ct),1.10,.40);hd.rotation.y=0;hd.rotation.x-=.25*f}
  tf.rotation.x+=-rn*.35+.12*sin(ph*2)*mg-bob*6;tf.rotation.z+=.10*sin(t*1.1)-hd.rotation.z*.5;
  sk=clip==='hurt'||clip==='happy'||clip==='faint'?0:1;wake=damp(wake,clip==='notice'||clip==='windup'||clip==='strong'||clip==='attack'||clip==='roar'||run>.3?1:0,12,dt)},
 foot(F,L,l){const i=+L.n[3]-1+(L.left?0:4),w=W[i];/* picks its feet up like someone crossing a wet floor */F.y+=l*(.9+.5*M.run);if(w>0){const k=w,x=G[i*3],y=G[i*3+1],zz=G[i*3+2];F.x+=(x-F.x)*k;F.z+=(zz-F.z)*k;F.y+=(y+M.gx*x+M.gz*zz-F.y)*k}},
 face(P,f){const F=f.uFace.value,g=f.uGaze.value;if(M.clip==='bow'&&P.lid>.5)F.x=0;if(sk&&F.z<.5&&F.w<.5&&(P.lid<.5||M.clip==='bow')){F.x=Math.max(F.x,.64*(1-wake*.9));if(M.dark<.5&&P.angry<.3)F.y=-.55*(1-wake*.6)}if(dz>0&&!M.clip){g.x=.25*cos(dz*13);g.y=.22*sin(dz*13);F.x=Math.min(F.x,.2)}}})}
/* the way the four legs of a side point, from the nose round to the back; how far out the hands stand */
const LEGA=[.62,1.24,1.86,2.52],FR=.72;

/* ---------- OOMPAPAW ---------- */
const HY=.235,CY=.575,L0=CY-HY,SH=[.265,.655,.0],EL=[.470,.480,-.03],HA=[.385,.235,.07];
const _w=V(),_n=V(),_b=V(),_e=V(),_f=V(),_x=V(),_mA=new THREE.Matrix4(),_mB=new THREE.Matrix4(),_q=new THREE.Quaternion(),_p=V(),_h=V(),_g=V();
/* the badger's arms: two bones, a place for the hand, and an elbow that always points out, so the keys do too */
function limb(up,lo,s){const S=V(SH[0]*s,SH[1],SH[2]),E=V(EL[0]*s,EL[1],EL[2]),W=V(HA[0]*s,HA[1],HA[2]),a=S.distanceTo(E),b=E.distanceTo(W),un=E.clone().sub(S).normalize(),ln=W.clone().sub(E).normalize(),n0=W.clone().sub(S).normalize(),bn=E.clone().sub(S);bn.addScaledVector(n0,-bn.dot(n0)).normalize();
 const fr=(m,y,o)=>{_x.copy(o).addScaledVector(y,-o.dot(y)).normalize();_f.crossVectors(_x,y);return m.makeBasis(_x,y,_f)},U0=fr(new THREE.Matrix4(),un,bn).clone().transpose(),L0i=fr(new THREE.Matrix4(),ln,bn).clone().transpose();
 return(tx,ty,tz,ox,oy,oz)=>{/* target and elbow side, both in the chest's own rest space */_w.set(tx,ty,tz).sub(S);let l=_w.length()||.001;_n.copy(_w).divideScalar(l);l=cl(l,abs(a-b)+.05,(a+b)*.995);_b.set(ox*s,oy,oz);_b.addScaledVector(_n,-_b.dot(_n)).normalize();const x=(a*a-b*b+l*l)/(2*l),y=Math.sqrt(Math.max(0,a*a-x*x));
  _e.copy(_n).multiplyScalar(x).addScaledVector(_b,y);_p.copy(_n).multiplyScalar(l).sub(_e).normalize();_e.normalize();_mA.multiplyMatrices(fr(_mB,_e,_b),U0);up.quaternion.setFromRotationMatrix(_mA);_mA.multiplyMatrices(fr(_mB,_p,_b),L0i);_q.setFromRotationMatrix(_mA);lo.quaternion.copy(up.quaternion).invert().multiply(_q)}}
function oompapaw(M){const{b}=M,bd=b('body'),bs=b('base'),ch=b('chest'),hd=b('head'),jw=b('jaw'),tl=b('tail1'),bL=b('browL'),bR=b('browR'),AL=limb(b('armL'),b('foreL'),1),AR=limb(b('armR'),b('foreR'),-1);
 let len=1,vl=0,bx=0,bz=0,z=0,was='',wh=0,arm=0,rn=0,tap=0,mode=0,peek=0,song=0,feel=0,hf=0,rs=0,rc=0,st=.4;
 const e3=x=>x<0||x>.33?0:sm(0,.05,x)*(1-sm(.08,.31,x));
 return Object.assign(M,{pose(P){const{t,dt,mg,run,clip,ct,air,swim,ph}=M,sl=clip==='sleep'||clip==='curl'?1:0,f=P.fall;z=damp(z,sl,sl?3:7,dt);rn=mg*run*(1-swim);const wk=mg*(1-run);
  if(clip!==was){if(was==='notice')wh=1.7;was=clip}if(clip&&clip!=='notice'||mg>.2)wh=0;wh=Math.max(0,wh-dt);
  /* OOM pa pa. It breathes through the song, so it has no way of stopping */
  song=(song+dt/1.45)%1;const u=song,o1=e3(u),o2=e3(u-.333),o3=e3(u-.666),pl=(1-mg)*(1-z)*(clip||wh?0:1)*(1-air);tap=pl*(o1>0?1:0);
  let L=1+pl*(.12-.42*o1-.16*o2-.16*o3),tx=0,tz=pl*(.05*sin(t*1.1)+.26*o2-.26*o3),k=170,d=19,A=0;feel=pl*.10*sin(t*1.1);
  /* a waltz to wherever it is going: the bellows close on the foot that is down and gape on the other side */
  L+=wk*(.02+.17*cos(ph*2));tz+=wk*.36*sin(ph);hd.rotation.z-=wk*.20*sin(ph)-feel;bd.position.x+=wk*.035*sin(ph);
  if(clip==='attack'){const h=sm(.14,.21,ct)*(1-sm(.30,.50,ct));L=ct<.14?.5:.75+1.55*h;tx=ct<.14?-.1:1.0*h;k=900;d=46;A=h*.8;hd.rotation.x-=.75*h}
  else if(clip==='strong'){const a=sm(0,.30,ct)*(1-sm(.38,.44,ct)),h=sm(.40,.48,ct)*(1-sm(.60,.72,ct)),r=sm(.62,.74,ct)*(1-sm(.80,.95,ct));L=1+1.0*a-.66*h+.45*r;tx=-.30*a+.85*h;k=800;d=42;A=Math.max(a,r);hd.rotation.x-=.25*h}
  else if(clip==='windup'){const a=sm(0,.5,ct);L=1+.95*a+.05*sin(t*40)*a;tx=-.16*a;tz=.05*sin(t*31)*a;A=a;k=260}
  else if(clip==='b_smash'){const a=sm(0,.2,ct)*(1-sm(.28,.36,ct)),h=sm(.31,.39,ct)*(1-sm(.62,.80,ct));L=1+1.0*a-.66*h;tx=-.30*a+.85*h;k=800;d=42;A=a}
  else if(clip==='hurt'){L=ct<.16?.30:1.35;tz=.35*sin(ct*30)*(1-cl(ct/.45));k=700;d=26;A=.4}
  else if(clip==='notice'){L=1.62;tz=.42;tx=-.10;k=700;d=30;A=.35}
  else if(clip==='happy'){L=1.25+.42*sin(ct*13.96);tz=.42*sin(ct*13.96*.5+.6);k=520;d=30;A=1}
  else if(clip==='roar'){const a=sm(0,.25,ct)*(1-sm(.32,.38,ct)),h=sm(.34,.46,ct)*(1-sm(1.1,1.4,ct));L=1-.55*a+.95*h+.05*sin(t*43)*h;tx=.10*a-.22*h;k=520;d=32;A=h;hd.rotation.x+=.42*h}
  else if(clip==='stretch'){const a=bump(0,1.9,ct);L=1+.85*a;A=a}
  else if(clip==='hopspin'){L=1+.45*bump(.1,.75,ct)-.4*bump(0,.18,ct);A=bump(0,1,ct)*.8;k=400}
  else if(clip==='eat'){L=.72+.14*P.mouth;tx=.35*sm(0,.3,ct)*(1-sm(.8,1,ct))}
  else if(clip==='look'||clip==='tilt'){L=1.05;tz=P.hr*.6}
  else if(clip)L=1+cl(P.sq*3,-.6,.9)+.10*sin(t*3),A=cl(P.arm*.6);
  /* a wrong chord, a look to see who heard, and then the rest of the air, slowly, through the nose */
  if(wh>0){const q=wh/1.7;L=.42+1.15*q+.02*sin(t*50)*q;tz=.42*q*q;k=300;d=30}
  /* asleep, folded shut like the box it is, and still in three-four time */
  if(z>.003){const v=(t*.30)%1,s=sm(.0,.30,v)-.55*sm(.36,.46,v)-.45*sm(.62,.76,v);L+=(.34+.42*s-L)*z;tz*=1-z;tz+=z*(.10+.05*s);hd.rotation.x+=z*(.12-.22*s);hd.rotation.z+=.16*z;P.crouch=.9*z;rs=s}else rs=0;
  L+=air*(.35+.12*sin(t*5)-(L-1)*.5)+swim*.10*sin(t*3);A=Math.max(A,air);
  /* in a hurry it goes down on all fours and travels like a caterpillar: hands out, bellows long, feet after them */
  const s=sin(ph),c=cos(ph);rs=s;rc=c;st=.36;if(rn>.01){L+=(1.02+.62*s-L)*rn;tx*=1-rn;tz*=1-rn;k=900;d=54}
  if(f>.01){L=ct<.75?.55:.55+1.0*sm(.75,2.6,ct);tz=.12*f;A=0;k=120}
  vl+=((L-len)*k-vl*d)*dt;len+=vl*dt;len=cl(len,.26,2.7);bx=damp(bx,tx,clip?30:12,dt);bz=damp(bz,tz,clip?26:12,dt);arm=damp(arm,A,16,dt);
  bd.scale.set(1,1,1);bd.rotation.x+=1.16*rn-(clip==='attack'||clip==='strong'||clip==='b_smash'?P.pitch*.55:0);bd.position.z+=rn*(-.20-s*.17);bd.position.y+=rn*(.04+.05*Math.max(0,-c));
  /* the chest sits on the far end of a bend: half the angle to get there, the whole angle on arrival */
  const Lm=L0*len,hx=bx*.5,hz=bz*.5;ch.position.set(-sin(hz)*Lm,cos(hx)*cos(hz)*Lm+.0,sin(hx)*Lm);ch.rotation.order='YXZ';ch.rotation.x+=bx-rn*.30;ch.rotation.z+=bz;const w=1+cl(1-len,-.35,.5)*.12;ch.scale.set(w,1,w);
  hd.rotation.x-=rn*(.92+.10*s)+pl*(.16*o1+.05*sin(t*1.1+1));hd.rotation.y+=pl*.12*sin(t*.55);hd.position.y+=.012*o1*pl;
  /* hands: on the hips, on the ground, or thrown out */
  const hp=1-Math.max(arm,rn,z,f);for(let i=0;i<2;i++){const q=i?-1:1,put=i?AR:AL;/* where the hip handle is, seen from the chest */_h.set(HA[0]*q,HA[1]-HY,HA[2]).sub(ch.position);_q.setFromEuler(ch.rotation).invert();_h.applyQuaternion(_q);_h.y+=CY;
   const wv=clip==='happy'?.10*sin(ct*14+i*PI):0;_g.set(q*.64,.93+wv,.06);_h.lerp(_g,arm*(1-f));
   if(rn>.01){/* down through the base: a hand on the ground in front */_g.set(q*.25,.03+.10*Math.max(0,c)+M.gx*q*.25+M.gz*(.50+s*.20),.50+s*.20);_g.sub(bs.position);_g.y+=bs.position.y;_g.sub(bd.position).applyQuaternion(_q.copy(bd.quaternion).invert()).sub(ch.position).applyQuaternion(_q.setFromEuler(ch.rotation).invert());_g.y+=CY;_h.lerp(_g,rn)}
   if(z>.01){_g.set(q*.44,CY+.055-bd.position.y-ch.position.y,.16);_h.lerp(_g,z)}if(f>.01){_g.set(q*.50,CY-.12+(i?.22:0),.10);_h.lerp(_g,f)}if(clip==='cuddle'||clip==='lean'){_g.set(q*.10,.52,.36);_h.lerp(_g,P.happy?1:.5)}
   put(_h.x,_h.y,_h.z,1,.12+arm*-.5,-.35*(1-arm)-.3*rn)}
  jw.rotation.x=.62*cl(P.mouth)+pl*(.30*o1+.14*o2+.14*o3)+wh*.10+rn*.16*(1+s)+z*.10*(1+rs*0);const br=.018*(pl*(1+o1)+cl(P.arm))+(clip==='notice'||wh>0?.03:0);bL.position.y+=br;bR.position.y+=br;const bq=pl*.30+(wh>0?.4:0)-P.angry*.6;bL.rotation.z+=-bq;bR.rotation.z+=bq;
  tl.rotation.x+=-.25*o1*pl+rn*.3*c;hf=z;const eye=clip?clip==='notice'||clip==='hurt'?2:P.angry>.3?2:0:wh>0||run>.3||M.dark>.5?2:abs(M.ly)>.002||abs(M.lp)>.002?1:0;mode=eye;peek=damp(peek,eye,14,dt)},
 foot(F,L,l){if(rn>.01){const q=L.left?.03:-.03;F.z+=(-.12-rs*.20+q-F.z)*rn;F.y+=(Math.max(0,-rc)*.10+M.gx*F.x+M.gz*F.z-F.y)*rn;F.x*=1+.15*rn}else if(tap&&!L.left){F.z+=.02*tap}if(hf>.01){F.z+=.10*hf;F.x*=1+.15*hf}},
 /* it plays with its eyes shut. Stand in front of it and one of them opens, to see how you are taking it */
 face(P,f){const F=f.uFace.value,tp=f.uTip.value;tp.z=0;if(F.z>.5||F.w>.5||P.lid>.5)return;if(peek<1.5){const a=cl(peek);F.x=1-a*.72;tp.z=a>.05?1:0;F.y=0}else if(M.clip==='notice'||M.clip==='hurt')F.x=0}})}

export const OHIO_ART_G={
OHFER(S){const LE='#e8dfc8',DI='#b09a74',RD='#c03a30',LG='#5a4a3a',LD='#43362b',MO='#6aa848',MD='#4a8434';
 base(S,BC[1],{rig:'beetle',iris:'#6a5a30',step:.27,smile:-.75,mouthW:.55,cross:.05,top:1,habits:['tilt','look','bow'],move:ohfer,lash:'#2a1c16'});
 S.bone('head','body',BC).bone('tuft','head',[.02,BC[1]+BR*.98,-.02]);
 LEGA.forEach((a,i)=>{const r=(q,y,da=0)=>[sin(a+da)*q,y,cos(a+da)*q],h=r(.17,.50-.02*(i%2),i?0:.14),kn=r(.43,.955-.03*(i%2)),f=r(FR,0);S.leg(`leg${i+1}L`,'body',h,f,kn);
  /* thread-thin, with a knob at the knee */
  S.add(`leg${i+1}L`,tube([h,kn.map((v,j)=>(v+h[j])/2+(j===1?.03:0)),kn],[.026,.020,.019],5,3),(x,y)=>mix(LD,LG,cl((y-.45)*3)));S.add(`leg${i+1}L`,orb(.031,1),'#7a644c',{p:kn});
  const w=kn.map((v,j)=>f[j]+(v-f[j])*.115),up=V(kn[0]-f[0],kn[1]-f[1],kn[2]-f[2]).normalize();S.add(`shin${i+1}L`,tube([kn,w],[.019,.013],5,2),(x,y)=>mix(LD,LG,cl(y*1.4)));
  /* and a hand on the end, worn the same colour as the ball */
  const m=new THREE.Matrix4(),z=V(sin(a),0,cos(a));z.addScaledVector(up,-z.dot(up)).normalize();m.makeBasis(V().crossVectors(up,z),up,z).setPosition(...f);const sn=`shin${i+1}L`;S.add(sn,new THREE.CylinderGeometry(.026,.030,.034,7),RD,{m:m.clone().multiply(new THREE.Matrix4().makeTranslation(0,.118,0))});S.add(sn,orb(.042,1),LE,{m:m.clone().multiply(new THREE.Matrix4().makeTranslation(0,.082,.004)).multiply(new THREE.Matrix4().makeScale(1,.85,.62))});
  for(const[x,z2,q]of[[-.052,.040,1],[0,.062,1],[.052,.040,1],[i%2?.055:-.055,-.030,.9]])S.add(sn,tube([[x*.35,.078,z2*.2],[x*.95,.050,z2*.85],[x*1.05,.008,z2]],[.015,.016,.012],4,2),'#dfd4ba',{m})});
 /* the ball: a hundred years in the long grass */
 S.skin({tris:760,shade:.22,soft:.02},[S.E('head',(x,y,z)=>mix(LE,DI,cl(.12+.40*sin(x*17+y*9+1)*sin(z*15-y*13)+(.42-y)*2.6)),BC,[BR,BR*.985,BR])],
  [S.mark([.16,.27,.12],[.10,.06,.09],'#8a7450',{soft:.06,a:.85}),S.mark([-.21,.50,.12],[.05,.10,.07],'#8fa060',{soft:.05,a:.8}),S.mark([-.12,.25,.14],[.05,.04,.06],'#94805c',{soft:.04,a:.8}),S.mark([.24,.42,-.08],[.05,.11,.09],'#a08c66',{soft:.06,a:.8}),S.mark([-.22,.36,-.10],[.05,.09,.09],'#94805c',{soft:.06,a:.75}),S.mark([.02,.60,.17],[.05,.035,.06],'#a89470',{soft:.03,a:.8}),S.mark([.095,.405,.23],[.075,.07,.07],'#b89a84',{sym:1,soft:.05,a:.55})]);
 {const a=mesh(),b=mesh(),n=60,ns=34,off=(p,q,d)=>V(p.x+q.x*d,p.y+q.y*d,p.z+q.z*d).normalize();const P=[];for(let i=0;i<=n;i++){const u=i/n*T,p=seam(u),t2=seam(u+.01).sub(p).normalize();P.push([p,V().crossVectors(p,t2).normalize()])}
  for(let i=0;i<n;i++){const[p,s]=P[i],[q,r]=P[i+1];a.q(onBall(off(p,s,-.022)),onBall(off(p,s,.022)),onBall(off(q,r,.022)),onBall(off(q,r,-.022)),[p.x,p.y,p.z],[p.x,p.y,p.z],[q.x,q.y,q.z],[q.x,q.y,q.z])}
  for(let i=0;i<ns;i++){const u=(i+.5)/ns*T,p=seam(u),t2=seam(u+.01).sub(p).normalize(),s=V().crossVectors(p,t2).normalize();for(const e of[-1,1]){const A=off(off(p,s,e*.03),t2,-.035),B=off(off(p,s,e*.155),t2,.050),w=.026,c=[p.x,p.y,p.z];b.q(onBall(off(A,t2,-w),1.012),onBall(off(A,t2,w),1.012),onBall(off(B,t2,w*.7),1.014),onBall(off(B,t2,-w*.7),1.014),c)}}
  S.add('head',a.g(),'#8e2c26');S.add('head',b.g(),RD);
  /* the score so far, scratched in the back in fives */
  const g=mesh(),pt=(x,y)=>V(x,y,-Math.sqrt(Math.max(.05,1-x*x-y*y))),bar=(x,y,X,Y,w=.017)=>{const p=pt(x,y),q=pt(X,Y),d=q.clone().sub(p).normalize(),s=V().crossVectors(p,d).normalize(),c=[p.x,p.y,p.z];g.q(onBall(off(p,s,-w),1.008),onBall(off(p,s,w),1.008),onBall(off(q,s,w),1.008),onBall(off(q,s,-w),1.008),c)};
  for(const[y,x0,n2]of[[.34,-.42,3],[.10,-.55,4],[-.14,-.56,4],[-.38,-.46,3]])for(let j=0;j<n2;j++){const x=x0+j*.30;for(let i=0;i<4;i++)bar(x+i*.05,y+.075,x+i*.05+.008,y-.075);bar(x-.04,y-.05,x+.19,y+.05)}S.add('head',g.g(),'#5e4630')}
 /* what grew on it while it lay there: moss, and one clover with a leaf that has given up too */
 const ms=(a,v,k=1.03)=>[sin(a)*sin(v)*BR*k,BC[1]+cos(v)*BR*k,cos(a)*sin(v)*BR*k];
 S.skin({tris:390,shade:.4},[S.E('head',MO,[-.035,BC[1]+.205,-.055],[.180,.075,.165]),...[[-1.15,1.0,.062],[-1.45,1.38,.046],[-.50,.70,.056],[2.0,.85,.060],[2.5,1.2,.054],[-2.4,1.05,.062],[.80,.62,.050]].map(([a,v,q],i)=>S.E('head',i%2?MD:MO,ms(a,v),[q,q*1.2,q],{k:.05}))]);
 const cy=BC[1]+BR+.15;S.add('tuft',tube([[.02,cy-.15,-.02],[.035,cy-.06,-.02],[.02,cy,-.01]],[.014,.012,.011],4,3),'#4c8a34');
 const heart=[[0,0],[.045,.035],[.062,.080],[.042,.108],[0,.088],[-.042,.108],[-.062,.080],[-.045,.035]];for(const[a,q,d]of[[0,1,.35],[T/4,1,.35],[T/2,1,.35],[T*3/4,.9,-1.25]])S.add('tuft',cutout(heart.map(([x,y])=>[x*q*1.45,y*q*1.45]),.004,.006),(x,y)=>mix('#3f8a30','#8fd05a',cl(y*10)),{m:new THREE.Matrix4().makeTranslation(.02,cy,-.01).multiply(new THREE.Matrix4().makeRotationY(a+.5)).multiply(new THREE.Matrix4().makeRotationX(PI/2-d)),wave:(x,y)=>-y*.08});
 S.eyes({p:[.092,BC[1]+.022,0],rx:.078,ry:.078,dir:[-.10,0,-1],bulge:.20});S.mouth({p:[0,BC[1]-.165,0],w:.05,h:.03});S.sigil({b:'head',p:[0,BC[1],0],dir:[0,0,1],r:.12})},

OOMPAPAW(S){const FU='#5a5560',FD='#46414e',WH='#f0ece4',BK='#2c2832',RE='#c03850',CR='#f0d8b0',KE='#fffaf0',FM='#7a2032',BR2='#e0b050';
 base(S,HY,{rig:'biped',iris:'#8a5a2a',step:.21,heavy:.8,smile:.4,cross:.08,top:1,jaw:0,lash:'#efe2c4',habits:['stretch','hopspin','look'],move:oompapaw});
 S.bone('chest','body',[0,CY,0]).bone('head','chest',[0,.70,.01]).bone('jaw','head',[0,.775,.07]).bone('browL','head',[.085,.90,.12]).bone('armL','chest',SH).bone('foreL','armL',EL).bone('tail1','body',[0,.17,-.17]).bone('keyA','armL',SH).bone('keyB','foreL',EL).bone('butA','armR',[-SH[0],SH[1],SH[2]]).bone('butB','foreR',[-EL[0],EL[1],EL[2]]).leg('legL','body',[.135,.15,0],[.145,0,.02]);
 const slab=(b,c,p,q,o)=>S.B(b,c,p,q,.05,o);
 /* below: short thick legs and the bottom end of the box. Above: shoulders and the top end */
 S.skin({tris:600,shade:.35},[S.E('body',FU,[0,.165,0],[.245,.085,.19]),S.C('legL',FU,[.135,.15,0],[.145,.055,.01],.088,.082,{k:.03}),S.E('legL',BK,[.150,.034,.055],[.085,.036,.125],{k:.02}),S.C('tail1',FU,[0,.17,-.17],[0,.21,-.27],.055,.050,{k:.03}),S.E('tail1',WH,[0,.23,-.30],[.045,.050,.05],{k:.02})]);
 S.skin({tris:480,shade:.35},[S.E('chest',FU,[0,.655,0],[.265,.095,.185]),S.E('chest',FU,[.20,.665,0],[.105,.085,.115],{sym:1,k:.04}),S.E('chest',FU,[0,.70,-.02],[.17,.09,.14],{k:.05})],[S.mark([0,.67,.17],[.13,.10,.10],WH)]);
 for(const[b,y]of[['body',HY-.022],['chest',CY+.022]]){S.add(b,block(.485,.052,.360,.03),FM,{p:[0,y,0]});S.add(b,block(.505,.016,.380,.02),CR,{p:[0,y+(b==='body'?.022:-.022),0]});for(const x of[-.20,.20])S.add(b,orb(.018,0),BR2,{p:[x,y,.185]})}
 /* the bellows: six folds, each point tied to the two ends in proportion, so it opens like a fan and never tears */
 const W=(x,y)=>{const u=cl((y-HY)/L0);return[['body',1-u],['chest',u]]},red=mesh(),rim=mesh(),n=16,sq=(a,rx,rz)=>{const c=cos(a),s=sin(a),q=Math.pow(Math.pow(abs(s),5)+Math.pow(abs(c),5),-1/5);return[s*q*rx,c*q*rz]},ri=[.165,.115],ro=[.300,.226],F=6;
 for(let j=0;j<F;j++){const y0=HY+L0*j/F,y1=HY+L0*(j+1)/F,ym=(y0+y1)/2,h=.0075;for(let i=0;i<n;i++){const a=(i-.5)/n*T,c=(i+.5)/n*T,at=(r,y,q)=>{const[x,z]=sq(q,r[0],r[1]);return[x,y,z]},nm=q=>[sin(q),0,cos(q)],m=(a+c)/2;
  red.q(at(ri,y0,a),at(ri,y0,c),at(ro,ym-h,c),at(ro,ym-h,a),[sin(m)*.6,-.8,cos(m)*.6]);red.q(at(ro,ym+h,a),at(ro,ym+h,c),at(ri,y1,c),at(ri,y1,a),[sin(m)*.6,.8,cos(m)*.6]);rim.q(at(ro,ym-h,a),at(ro,ym-h,c),at(ro,ym+h,c),at(ro,ym+h,a),nm(a),nm(c),nm(c),nm(a))}}
 S.add('body',red.g(),(x,y,z)=>mix('#7e1c32',RE,cl((Math.max(abs(x)/.300,abs(z)/.226)-.58)*3)),{weights:W});S.add('body',rim.g(),CR,{weights:W});
 /* head: a wedge with two black stripes and a nose that has been in everything */
 const stripe=(x,y,z)=>Math.max(abs(abs(x)-(.088+(.18-z)*.10))-(.040+.02*cl((.14-z)*4)),.775+.10*cl((z-.10)*4)-y,z-.245);
 S.skin({tris:1000,shade:.28,cols:.01},[S.E('head',WH,[0,.835,-.005],[.195,.145,.165]),S.E('head',WH,[.115,.785,.0],[.105,.085,.115],{sym:1,k:.05}),S.C('head',WH,[0,.835,.10],[0,.815,.255],.095,.056,{k:.05}),S.E('head',FU,[0,.80,-.125],[.185,.135,.085],{k:.04}),S.C('head',FD,[.140,.935,-.045],[.165,.975,-.05],.046,.036,{k:.02,sym:1})],
  [S.cut(stripe,BK),S.mark([.170,.985,-.045],[.030,.026,.05],WH,{sym:1}),S.cut((x,y,z)=>Math.max(y-.782-.05*cl((z-.2)*3),.09-z,abs(x)-.075),'#7a2436')]);
 S.skin({tris:220,shade:.25,cols:.008},[S.C('jaw',WH,[0,.752,.06],[0,.758,.215],.062,.042),S.E('jaw',WH,[0,.745,.13],[.085,.035,.09],{k:.03})],[S.cut((x,y,z)=>Math.max(.772-y,Math.hypot(x*1.25,z-.14)-.085),'#5e1a2a')]);
 S.add('jaw',orb(.045,1),'#ef7684',{p:[0,.772,.15],s:[.85,.35,1.3]});S.add('head',orb(.046,1),'#241e28',{p:[0,.848,.300],s:[1.15,.80,.75]});S.add('head',new THREE.ConeGeometry(.012,.036,5).rotateX(PI),KE,{p:[.040,.772,.238],sym:1});
 {const q=[[.040,.925],[.082,.945],[.125,.930]].map(([x,y])=>S.on([x,y,0],[0,0,-1]).p.map((v,i)=>i===2?v+.002:v));S.add('browL',tube(q,[.011,.019,.008],5,3),WH)}
 /* arms: piano keys down one, buttons down the other */
 S.skin({tris:600,shade:.25},[S.C('armL',FU,SH,EL,.070,.060),S.C('foreL',FU,EL,HA,.060,.056,{k:.02}),S.E('foreL',BK,[HA[0]-.005,HA[1]-.015,HA[2]+.01],[.062,.060,.070],{k:.02})]);
 const row=(s,fn)=>{for(const[bn,A,B,m,f0]of[['arm',SH,EL,4,.20],['fore',EL,HA,4,.12]]){const a=V(A[0]*s,A[1],A[2]),b2=V(B[0]*s,B[1],B[2]),y=b2.clone().sub(a).normalize(),o=V(s,bn==='arm'?.85:-.35,-.12);o.addScaledVector(y,-o.dot(y)).normalize();const z=V().crossVectors(o,y);for(let i=0;i<m;i++){const p=a.clone().lerp(b2,f0+(i+.5)/m*(bn==='arm'?.80:.66));fn((s>0?'key':'but')+(bn==='arm'?'A':'B'),new THREE.Matrix4().makeBasis(o,y,z).setPosition(p),i,bn)}}};
 row(1,(b,m,i)=>{S.add(b,block(.075,.044,.118,.010).translate(.050,0,0),KE,{m});if(i%4!==1)S.add(b,new THREE.BoxGeometry(.050,.024,.066).translate(.074,.028,-.018),'#2a2530',{m})});
 row(-1,(b,m,i)=>{for(const z of[-.036,.036])S.add(b,orb(.024,0).translate(.062,0,z),i%2===(z>0?1:0)?KE:RE,{m})});
 S.eyes({p:[.092,.862,0],rx:.052,ry:.056,dir:[-.16,0,-1],bulge:.16,lid:BK});S.sigil({b:'chest',p:[0,.66,0],dir:[0,0,1],r:.13})}};
