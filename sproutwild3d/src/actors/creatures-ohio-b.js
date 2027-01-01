/* Three buddies from Northeast Ohio, second table: LUCKNUT the buckeye, CODPIECE the river monster while it is still mostly helmet,
   TOADHOLE the pothole. Data: core/species-ohio-b.js. Each has a gait of its own: opt.move(rig) gives {pose(P),face(P,uniforms)}, which
   creatures-anim.js calls after its own pose and before the feet are planted. Nothing in them allocates per frame. */
import {THREE,clamp,damp} from '../core/kit.js';
import {mix,tube,blade,rock,block,orb} from './creatures-geo.js';
import {T,leaf,base,cutout,quad} from './creatures-species.js';
const sin=Math.sin,cos=Math.cos,abs=Math.abs,PI=Math.PI,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const geo=(P,N)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(N)g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));else g.computeVertexNormals();return g};
/* stand a piece on a point, its y along n */
const onto=(p,n,s=1,spin=0)=>{const y=V(...n).normalize(),z=V(0,0,1);if(abs(y.z)>.9)z.set(0,1,0);z.addScaledVector(y,-z.dot(y)).normalize();const m=new THREE.Matrix4().makeBasis(V(0,0,0).crossVectors(y,z),y,z);if(spin)m.multiply(new THREE.Matrix4().makeRotationY(spin));m.scale(V(s,s,s));return m.setPosition(...p)};

/* ---- LUCKNUT ---- the husk is its hat, its brow and its front door. The eye never shuts: the husk shuts over it */
const NC=[0,.60,0],HR=[.372,.345,.385];
const onHusk=(a,v,k=1)=>[NC[0]+sin(a)*sin(v)*HR[0]*k,NC[1]+cos(v)*HR[1]*k,NC[2]+cos(a)*sin(v)*HR[2]*k];
/* one valve of the husk, from the crown down to its rim, between two ragged cracks */
function valve(S,b,a0,a1,rim){const na=6,nv=5,at=(i,j)=>{const v=.02+(rim((a0+(a1-a0)*i/na))-.02)*j/nv,w=j/nv;let a=a0+(a1-a0)*i/na;const jag=(.05+.055*sin(j*2.7+a0*3))*w;if(i===0)a+=jag;if(i===na)a-=jag;return[a,v]};
 const O=[],ON=[],I=[],IN=[],E=[],q=(P,N,A,k,flip)=>{for(const t of flip?[0,2,1,0,3,2]:[0,1,2,0,2,3]){const p=onHusk(A[t][0],A[t][1],k),n=onHusk(...A[t]);P.push(...p);const v=V(n[0]-NC[0],n[1]-NC[1],n[2]-NC[2]).normalize();if(flip)v.negate();N.push(v.x,v.y,v.z)}};
 for(let i=0;i<na;i++)for(let j=0;j<nv;j++){const A=[at(i,j),at(i,j+1),at(i+1,j+1),at(i+1,j)];q(O,ON,A,1,false);if(j)q(I,IN,A,.91,true)}
 const lip=(A,B)=>{const a=onHusk(...A),b2=onHusk(...B),c=onHusk(A[0],A[1],.91),d=onHusk(B[0],B[1],.91);E.push(...a,...c,...b2,...b2,...c,...d)};
 for(let i=0;i<na;i++)lip(at(i,nv),at(i+1,nv));for(let j=0;j<nv;j++){lip(at(0,j),at(0,j+1));lip(at(na,j+1),at(na,j))}
 S.add(b,geo(O,ON),(x,y)=>mix('#5f9a2c','#a6d04c',cl((y-.62)*3.2)));S.add(b,geo(I,IN),'#e9e2b4');S.add(b,geo(E),'#f6f1cf')}
const spine=(S,b,a,v,l=.1)=>{const p=onHusk(a,v,.99),n=[p[0]-NC[0],(p[1]-NC[1])*1.05+.03,p[2]-NC[2]];S.add(b,tube([[0,0,0],[0,l*.5,0],[.0,l,.012]],[.034,.019,.003],6,3),(x,y)=>mix('#86b83a','#e6f59a',cl(y/l*1.2)),{m:onto(p,n)})};
function lucknut(R){const b=R.b,hd=b('head'),nk=b('neck'),bd=b('body'),bs=b('base'),hk=b('husk'),bl=b('browL'),br=b('browR'),t1=b('tail1'),lf=b('stem'),k=R.k,ax=V(.80,0,.60),bx=V(-.80,0,.60),seed=R.c.seed;let shut=0,vs=0,brow=0,lt=0,tl=0,pu=1,tilt=0,tT=0,tG=0,py=0;
 return{t:0,dt:0,pose(P){const M=this,dt=M.dt,t=M.t,run=M.run*M.mg,wk=M.mg*(1-M.run),sl=M.clip==='sleep'||M.clip==='curl'?1:0,hurt=M.clip==='hurt',c=M.clip;
  /* running, it goes up and down on four stiff legs like a deer that has seen a dog */
  const hop=abs(sin(M.ph));bs.position.y+=run*hop*.30;bd.rotation.x+=run*(.20*cos(M.ph*2)-.10)-M.mg*M.run*.14*sin(M.ph+2.2);
  /* walking, the legs do what they like and the eye stays exactly where it is, like the head of a hen */
  const rx=bd.rotation.x+b('chest').rotation.x;nk.rotation.x-=rx*.55*(1-P.fall);nk.rotation.z-=bd.rotation.z*.8*(1-P.fall);nk.position.y-=wk*M.up*.95;nk.position.y+=wk*.012*sin(M.ph*2);nk.rotation.y-=b('chest').rotation.y;
  /* standing, it stares, and now and then puts its head over like an owl */
  tT-=dt;if(tT<0){tT=1.6+((t*7.31)%1)*3.2;tG=((t*3.77)%1)<.45?0:(((t*5.13)%1)-.5)*.75}tilt=damp(tilt,M.mv<.1&&!c&&!M.dark?tG:0,16,dt);hd.rotation.z+=tilt;
  if(sl){bd.position.y+=(.105*k-bd.position.y)*cl(P.crouch);hd.rotation.x-=.25*P.crouch;hd.rotation.z*=.4}
  /* the husk: how far down it is pulled */
  const G=sl?1.32*Math.min(1,P.crouch*1.1):hurt?1.15:c==='faint'?.75*P.fall:c==='notice'||c==='hush'?-.38:c==='happy'||c==='hopspin'||c==='cuddle'?-.22-.16*sin(t*19):P.angry*.13+(M.dark>.5?.05:0)+run*(.14*cos(M.ph*2+1.2));
  vs+=((G-shut)*(hurt?620:260)-vs*(hurt?30:17))*dt;shut+=vs*dt;shut=cl(shut,-.55,1.4);hk.rotation.x=shut+.015*sin(t*1.3);
  const ang=cl(P.angry+(M.dark>.5?.35:0)),wor=c==='hurt'||c==='windup'?0:c==='happy'?-.25:-.10;brow=damp(brow,ang*.20+(c==='notice'||c==='hush'?-.30:wor)*(1-ang),14,dt);const open=c==='happy'?.12+.10*sin(t*19):run*.10*hop+P.cap*.06;
  bl.quaternion.setFromAxisAngle(ax,brow);br.quaternion.setFromAxisAngle(bx,-brow);bl.rotation.y+=open;br.rotation.y-=open;
  if(lf)lf.rotation.set(-shut*.35-run*.4*cos(M.ph*2),0,.08*sin(t*1.9)-tilt*.6);
  /* the tail says what the face will not */
  tl=damp(tl,c==='notice'||c==='hush'||c==='roar'||run>.3?1.1:P.happy||P.wag>.3?.7+.6*sin(t*30):((t*.23+seed)%1)<.10?.7*sin(t*38):sl?-.5:0,18,dt);t1.rotation.set(-tl*.9,P.wag*.5*sin(t*26),0);
  pu=damp(pu,c==='happy'||c==='cuddle'||c==='lean'?1.42:c==='eat'?1.25:hurt||c==='faint'||c==='notice'?.42:ang>.5?.70:1,13,dt);lt=hurt?t*60:0},
 face(P,f){const F=f.uFace.value;F.x=0;F.z=0;F.w=0;F.y*=.88;f.uGaze.value.z=pu;f.uGaze.value.x*=1.25;if(lt){f.uGaze.value.x=.14*sin(lt);f.uGaze.value.y=.10*cos(lt*.8)}}}}

/* ---- CODPIECE ---- a head that got here millions of years ago, and what it could find to carry it */
function codpiece(R){const b=R.b,hd=b('head'),lid=b('lid'),jw=b('jaw'),bd=b('body'),bs=b('base'),T1=b('tail1'),T2=b('tail2'),T3=b('tail3'),aL=b('armL'),aR=b('armR'),k=R.k,seed=R.c.seed;let gap=.1,vg=0,shy=0,hit=0,face=0,sink=0,look=0;
 return{t:0,dt:0,pose(P){const M=this,dt=M.dt,t=M.t,c=M.clip,ct=M.ct,mg=M.mg,run=M.run*mg,ph=M.ph,sl=c==='sleep'||c==='curl'?1:0,s=sin(ph);
  /* the mouth. Left alone it opens slowly, thinks, and drops: CLACK */
  let G,fast=0;const u=(t*.30+seed)%1,idle=u<.72?.10+.62*sm(.18,.66,u):0;
  if(sl)G=.02;else if(c==='happy'||c==='cuddle'){G=.42+.42*sin(t*31);fast=1}else if(c==='notice'){G=.45+.5*sin(ct*22-1.5);fast=1}else if(c==='hurt'){G=.8+.25*sin(t*70);fast=1}else if(c==='eat'){G=P.mouth;fast=1}else if(c)G=Math.max(P.mouth*1.05,.07);
  else if(mg>.1){G=.16+(.16+.42*run)*(.5+.5*cos(ph*2));fast=1}else{G=idle;fast=u>.72&&u<.80?1:0}
  const w0=gap;vg+=((G-gap)*(fast?900:150)-vg*(fast?46:20))*dt;gap+=vg*dt;if(gap<.0){gap=0;if(vg<-3){hit=1;if(R.c.clack&&!sl)R.c.clack()}vg*=-.25}hit=damp(hit,0,13,dt);
  lid.rotation.x=-gap*.62+hit*.05*sin(t*90);jw.rotation.x=gap*.30;hd.position.y+=gap*.035-hit*.022*k;hd.rotation.x+=gap*.10;
  /* the head weighs more than the rest: it nods into each step, and when it runs the feet are only trying to keep up with it */
  hd.rotation.x+=mg*(.07*abs(s)+.05)+run*.20;bd.position.z+=run*.05;hd.rotation.z+=mg*(1-M.run)*-.06*s;bd.rotation.z+=mg*.05*s;
  /* a lunge ends on its face */
  let F=c==='attack'?sm(.30,.42,ct)*(1-sm(.50,.62,ct))*.55:c==='strong'?sm(.50,.60,ct)*(1-sm(.84,1.02,ct))*.95:0;face=damp(face,F,22,dt);if(face>.005){bd.rotation.x+=face;bd.position.y+=face*.05}
  if(P.fall>.01){/* over it goes, onto the front, feet in the air */const f=P.fall;bs.rotation.z=.10*sin(ct*18)*(1-f);bs.rotation.x=f*1.45;bs.position.y+=f*.12-.10*f;bs.position.z-=f*.25;hd.rotation.x-=f*.12}
  /* asleep it is one more rock on the bank, with a tail */
  sink=damp(sink,sl,5,dt);bd.position.y+=((.04+.004*sin(t*1.7))*k-bd.position.y)*sink;hd.rotation.x-=sink*(P.hp*.6);hd.position.y+=sink*(-.03+.008*sin(t*1.7));
  /* the tail is shy: it wags while nobody looks and hides behind the helmet when somebody does */
  shy=damp(shy,c==='notice'||c==='roar'||(abs(M.ly)>.02||abs(M.lp)>.05)&&!mg&&!c?1:0,6,dt);const hp=c==='happy'||c==='lean'||c==='cuddle'?1:0,wg=(1-shy)*(.30+.55*hp)+run*.5,wf=t*(hp?17:run>.3?20:3.1);
  T1.rotation.set(-.10-.35*hp+shy*.45+sink*.3,sin(wf)*wg*.7+shy*.55+sink*.7,0);T2.rotation.set(-.22+shy*.25,sin(wf-.9)*wg+shy*.95+sink*.8,run*sin(wf)*.4);T3.rotation.set(-.15,sin(wf-1.8)*wg*1.2+shy*.9+sink*.6,0);
  if(aL){const f=run*1.1+hp*.4,q=.10*sin(t*2.3)+f*sin(t*(run>.3?26:20))*.45;aL.rotation.z=q+P.arm*.55-shy*.25-sink*.55;aR.rotation.z=-aL.rotation.z;aL.rotation.y=-shy*.35-P.armF*.35;aR.rotation.y=-aL.rotation.y}
  look=c==='happy'||c==='notice'||c==='hurt'||sl||P.angry>.3?0:hit>.25?1:0},
 face(P,f){const F=f.uFace.value;if(look)F.x=Math.max(F.x,.9)}}}

/* ---- TOADHOLE ---- flat when it stands, a puddle when it sleeps, a wheel when it is in a hurry */
const _q=new THREE.Quaternion(),_z=V(0,0,1),_y=V(0,1,0),_x=V(1,0,0);
function toadhole(R){const b=R.b,bs=b('base'),bd=b('body'),hd=b('head'),jw=b('jaw'),eL=b('eyeL'),eR=b('eyeR'),tg=b('tong'),pd=b('puddle'),F=['FL','FR','BL','BR'].map(n=>b('foot'+n)),LG=['FL','FR','BL','BR'].map(n=>b('leg'+n)),k=R.k,Y0=.24*k,RR=1.0*k,seed=R.c.seed;let w=0,spin=0,dizzy=0,yaw=0,tilt=.3,lip=0,vl=0,flat=0,pop=0,wide=0,vw=0;
 return{t:0,dt:0,pose(P){const M=this,dt=M.dt,t=M.t,c=M.clip,ct=M.ct,mg=M.mg*(1-M.swim),sl=c==='sleep'||c==='curl'||c==='hush'?1:0,fall=P.fall;
  const W=M.run>.30&&mg>.3?1:0;if(W)dizzy=1.5;else if(w<.1)dizzy=Math.max(0,dizzy-dt);w=damp(w,W,W?6.5:5,dt);if(w<.002)w=0;
  if(w>.25)spin+=M.sp/R.h*dt/RR*(.4+.6*w);else spin=damp(spin,Math.round(spin/T)*T,6,dt);if(spin>1e3)spin-=T*100;
  flat=damp(flat,sl,sl?4:7,dt);const wk=mg*(1-w),up=Math.max(0,M.up);
  /* how it holds itself: sat back on its heels with the hole tipped your way */
  const hap=c==='happy'?1:0,at=c==='attack'?sm(0,.14,ct)*(1-sm(.20,.28,ct)):c==='strong'?sm(0,.2,ct)*(1-sm(.36,.46,ct)):c==='windup'?sm(0,.3,ct)*.8:c==='roar'?sm(.1,.35,ct)*(1-sm(1.1,1.35,ct))*.35:0;
  tilt=damp(tilt,(.25+.12*P.mouth)*(1-flat)*(1-M.swim*.8)*(1-w),9,dt);bd.scale.set(1,1,1);
  bd.rotation.set(tilt+P.pitch*.55+(wk>.01?M.pitch-P.pitch:0)*.9-at*.26+(c==='hurt'?-.25*P.mouth:0)-Math.atan(M.gz)*.9*(1-w),0,M.roll*(1-w)*(1-fall));
  if(hap){const f=sm(.18,.62,ct/1.35);bd.rotation.x-=f*T;bs.rotation.y=0;bs.position.y+=.55*sin(f*PI)*k}
  yaw=damp(yaw,(M.ly*.55)*(1-w),7,dt);bd.rotation.order='YXZ';bd.rotation.y=yaw;
  const lift=(.10+.27*Math.sin(tilt))*k*(1-flat);bd.position.set(0,Y0*.80+lift-flat*.115*k,0);
  const q=1+cl(M.sq,-.4,.5)*(1-w);bd.scale.set(1/Math.sqrt(q),q,1/Math.sqrt(q));
  if(w>0){/* up on its edge */_q.setFromAxisAngle(_z,w*1.50-M.turn*.05*w);bd.quaternion.premultiply(_q);_q.setFromAxisAngle(_y,-spin);bd.quaternion.multiply(_q);bd.position.y+=(RR*(1+.02*sin(spin*2+1))-bd.position.y)*Math.sin(w*PI/2);bs.position.y=Math.max(0,M.up)*(1-w)+w*abs(sin(spin*2.5))*.03}
  else if(abs(sin(spin/2))>.002){_q.setFromAxisAngle(_y,-spin);bd.quaternion.multiply(_q)}
  if(fall>.01){/* goes down like a coin on a bar */const a=ct*17,z=(1-fall)*.5+.10*Math.max(0,1-ct*.8);bs.rotation.set(sin(a)*z,0,cos(a)*z);bs.position.y=0;bd.rotation.set(0,0,0);bd.position.y=Y0*.80-.04*k}
  /* the front lip */
  const munch=c==='eat'?.5+.5*sin(t*19):0;let L=c==='attack'?2.35*sm(.20,.26,ct)*(1-sm(.40,.55,ct))-at*.4:c==='strong'?2.5*sm(.42,.48,ct)*(1-sm(.68,.9,ct))-at*.5:c==='windup'?-at*.45:c==='hurt'?1.1*(1-sm(.22,.42,ct)):c==='eat'?1.25*munch:c==='puff'?1.7*sm(0,.3,ct)*(1-sm(.52,.58,ct)):-.18*P.mouth*(1-flat)+.03*sin(t*1.7)+wk*.30*(M.up>.02?1:0)*(1-M.run);L*=1-w;
  vl+=((L-lip)*700-vl*36)*dt;lip+=vl*dt;jw.rotation.set(-lip,0,0);const pull=cl(lip/2);jw.position.z-=pull*.16*k;jw.position.y+=pull*.10*k;
  hd.rotation.set(-.16*P.mouth*(1-flat)-.10*at+pull*.12,0,0);hd.position.y+=0;
  const O=c==='roar'||c==='notice'||c==='strong'||c==='b_glow'?P.mouth*.11:0;vw+=((O-wide)*260-vw*15)*dt;wide+=vw*dt;bd.scale.x*=1+wide;bd.scale.z*=1+wide*.7;
  /* eyes on their bumps: up for a look, right down when it is being a puddle */
  const e=(c==='notice'||c==='look'||c==='tilt'?.10:0)+P.ear*.03+.012*sin(t*2.1)-flat*.36-at*.03-(c==='hurt'?.12:0);pop=damp(pop,e,14,dt);const wd=dizzy>0&&!W&&w<.4?.05*Math.min(1,dizzy):0;eL.position.y+=pop*k+wd*sin(t*13)*k;eR.position.y+=pop*k-wd*sin(t*13)*k;eL.rotation.set(0,0,-.10*sin(t*1.3)-P.hr*.5);eR.rotation.set(0,0,-.10*sin(t*1.3+.6)-P.hr*.5);
  const es=1-flat*.35;eL.scale.set(es,es,es);eR.scale.set(es,es,es);
  /* the hubcap: a tongue, and on the move it is a hubcap */
  const out=c==='eat'?.3+.3*munch:c==='happy'?.5+.3*sin(t*24):c==='hurt'?.7:P.mouth*.55;tg.rotation.set((.34+.10*sin(t*1.6)-out*.30)*(1-w)*(1-flat),0,.05*sin(t*1.1)*(1-w)+(c==='happy'?.3*sin(t*17):0));tg.position.z+=(-.30*w-.2*flat+.16*out*(1-pull)-.42*pull)*k;tg.position.y+=(.10*w+.06*out-.22*flat-.14*pull)*k;const hs=(1+.30*w)*(1-flat*.6);tg.scale.set(hs,hs,hs);
  const p=Math.max(.001,flat*flat);pd.scale.set(p,1,p);pd.position.y+=(flat-1)*.12*k+.006*k*sin(t*2)*flat;
  /* four stub legs: planted, dangling in the air, or put away */
  const ct1=cos(tilt),st1=sin(tilt);for(let i=0;i<4;i++){const f=F[i],l=LG[i],bk=i>1,sd=i%2?-1:1,air=Math.max(cl(up*9)*wk,M.air,hap*cl(up*9)),ww=Math.max(.02,1-w*.55-flat*.98);
   /* how far down the ground is from this hip, straight down */
   const hy=(bd.position.y+l.position.y*0+(-.12*ct1-l.position.z/k*st1)*k)/k,d=Math.max(.05,(hy-.055)*(1-air)+.17*air)*(1-w)+.05*w,a=-tilt*(1-w)+air*(bk?.75:-.55)+(P.dig&&!bk?P.dig*.6*sin(t*22+i*PI):0)+M.swim*.5*sin(t*4+i),sa=sin(a),ca=cos(a);
   l.rotation.set(a,0,sd*air*.3);l.scale.set(ww,Math.max(.12,d/.16),ww);f.position.y-=d*ca*k;f.position.z-=d*sa*k;if(!bk){const z=cl(lip/1.4)*.40*k;f.position.z-=z;l.position.z-=z}f.position.x+=sd*air*.3*d*k;f.rotation.set(a,sd*(bk?.7:.45),0);f.scale.set(ww,ww,ww)}},
 face(P,f){const F=f.uFace.value,g=f.uGaze.value,wake=P.angry>.3||P.pupil<-.1||P.ear>.4||P.hurt>.5||P.mouth>.35;if(w>.3){F.x=.0;g.z=.6}else if(F.z<.5&&F.w<.5)F.x=Math.max(F.x,wake?0:.36);if(dizzy>0&&w<.5){g.x=.26*cos(dizzy*13);g.y=.26*sin(dizzy*13);g.z=.55;F.x=Math.min(F.x,.12)}}}}

export const OHIO_B={
LUCKNUT(S){const fw='#c98a50',dk='#2e1c14',cr='#f4e2b4';
 quad(S,{y:.36,zf:.10,zb:-.11,neck:NC,head:NC,tail:[[0,.45,-.24]],opt:{iris:'#7a9a1e',step:.17,bouncy:.4,smile:-1,mouthW:.7,noBlink:1,oneEye:1,cross:0,habits:['hush','look','hopspin'],move:lucknut}});
 S.bone('husk','head',NC).bone('browL','husk',[.0001,NC[1],0]).bone('stem','husk',[0,.93,-.01]);
 S.leg('legFL','chest',[.135,.38,.10],[.105,0,.13],[.075,.19,.135]).leg('legBL','hip',[.14,.38,-.11],[.125,0,-.13],[.085,.20,-.185]);
 S.skin({tris:950,cols:.012},[S.E('body',fw,[0,.40,-.01],[.19,.09,.18]),S.E('hip',fw,[0,.42,-.13],[.15,.11,.12],{k:.05}),
  S.C('legFL',fw,[.135,.38,.10],[.075,.19,.135],.052,.034,{k:.03}),S.C('shinFL',fw,[.075,.19,.135],[.102,.05,.13],.034,.03,{k:.01}),S.C('legBL',fw,[.13,.38,-.11],[.085,.20,-.185],.065,.036,{k:.03}),S.C('shinBL',fw,[.085,.20,-.185],[.122,.05,-.13],.035,.03,{k:.01}),S.C('tail1','#fff8ea',[0,.45,-.27],[0,.53,-.37],.04,.052,{k:.02}),S.C('tail1','#fff8ea',[0,.53,-.37],[0,.60,-.38],.045,.012,{k:.02})],
  [S.cut((x,y)=>y-.055,dk)]);
 for(const[b,x,z]of[['shinFL',.105,.138],['shinBL',.125,-.122]])S.add(b,new THREE.CylinderGeometry(.03,.046,.062,8),dk,{p:[x,.031,z]});
 /* the nut: polished, darkest under the husk, with the pale patch every buckeye has. On this one it is a face */
 S.skin({tris:1000,cols:.02,shade:.2},[S.E('head',(x,y,z)=>mix(mix('#c06a2c','#7a3516',cl((y-.36)*3)),'#5a2410',cl((y-.68)*5)),NC,[.305,.29,.295])],
  [S.mark([0,.575,.30],[.235,.243,.18],cr),S.mark([.262,.53,.09],[.03,.075,.07],'#f0a860',{sym:1,soft:.05,a:.8})]);
 const F=a=>1.17+.10*cos(a*3+PI)+.10*(1-cos(a))*.5+.035*sin(a*9),B=a=>1.52+.05*sin(a*7);
 valve(S,'browL',.04,T/3-.02,F);valve(S,'husk',T/3+.03,T*2/3-.03,B);
 for(const[a,v,l]of[[.42,.62,.095],[1.35,.60,.10],[.85,1.0,.105],[1.75,1.08,.10],[.95,.30,.09]])spine(S,'browL',a,v,l);
 for(const[a,v,l]of[[T/2,.55,.10],[T/2-.55,.95,.105],[T/2+.55,.95,.105],[T/2,1.30,.10]])spine(S,'husk',a,v,l);
 S.add('stem',tube([[0,.92,-.01],[.004,.965,-.015],[.022,1.005,-.03]],[.034,.024,.02],7,4),'#8a6a34');
 S.eyes({p:[0,.622,0],one:1,rx:.155,ry:.156,bulge:.20,lid:'#6a2f14'});S.mouth({p:[0,.432,0],w:.06,h:.034});S.sigil({b:'head',p:[0,.6,0],dir:[0,0,1],r:.13})},

CODPIECE(S){const p1='#5f7e8e',p2='#86a4ae',p3='#4b6474',dk='#25313f',cr='#e9dcb8',bl='#fff6dc',pk='#f49a98',pd='#dc7484',ins='#5a2032';
 base(S,.2,{rig:'biped',iris:'#c87a28',step:.17,heavy:.7,smile:0,cross:.26,habits:['tilt','look','shakeoff'],move:codpiece,jaw:0});
 S.bone('head','body',[0,.40,-.12]).bone('lid','head',[0,.44,-.22]).bone('jaw','head',[0,.38,-.20]).bone('armL','body',[.25,.25,-.04]).bone('tail1','body',[0,.26,-.28]).bone('tail2','tail1',[0,.25,-.42]).bone('tail3','tail2',[0,.27,-.54]).leg('legL','body',[.15,.17,0],[.17,0,.02]);
 S.skin({tris:640,cols:.02},[S.E('body',pk,[0,.22,-.06],[.22,.11,.20]),S.E('body',pk,[0,.27,-.27],[.14,.12,.12],{k:.06}),S.C('tail1',pk,[0,.26,-.30],[0,.25,-.42],.095,.062,{k:.05}),S.C('tail2',pk,[0,.25,-.42],[0,.27,-.54],.062,.045,{k:.02}),S.C('tail3',pd,[0,.27,-.54],[0,.29,-.66],.042,.02,{k:.02}),
  S.C('legL',pk,[.15,.16,0],[.165,.06,.01],.072,.068,{k:.03}),S.E('legL',pd,[.175,.034,.075],[.095,.036,.115],{k:.02}),S.E('legL',pd,[.115,.03,.155],[.036,.032,.045],{k:.015}),S.E('legL',pd,[.18,.03,.175],[.036,.032,.045],{k:.015}),S.E('legL',pd,[.24,.03,.15],[.036,.032,.045],{k:.015})]);
 S.add('tail2',cutout([[-.02,.02],[-.16,.13],[-.27,.10],[-.33,.0],[-.27,-.08],[-.14,-.07],[-.02,-.02]],.012,.006),pd,{p:[0,.27,-.40],r:[0,-PI/2,0],chain:['tail2','tail3']});
 S.add('armL',blade(.20,.17,{n:4,curl:.2,tip:.1,cup:.12,th:.16,base:.6}),(x,y)=>mix(pk,pd,cl(y*5)),{p:[.26,.25,.0],r:[.2,.3,-1.95]});
 /* the helmet: a skull, a collar that laps over it from behind, cheek plates, and a brow like a shelf */
 const cut=(b,c,p,q,f,o)=>S._p(b,c,m=>{const X=m?-1:1,E={lo:p.map((v,i)=>(i?v:v*X)-q[i]),hi:p.map((v,i)=>(i?v:v*X)+q[i]),c:p,d(x,y,z){const a=(x*X-p[0])/q[0],b2=(y-p[1])/q[1],c2=(z-p[2])/q[2],k0=Math.hypot(a,b2,c2),k1=Math.hypot(a/q[0],b2/q[1],c2/q[2]);return Math.max(k1<1e-6?-.1:k0*(k0-1)/k1,f(x*X,y,z))}};return E},o);
 const edge=y=>.015+.045*cos((y-.52)*13);
 S.skin({tris:1150,cols:.006,shade:.34},[cut('lid',(x,y)=>mix(p1,p2,cl((y-.60)*2.2)),[0,.60,.0],[.335,.32,.36],(x,y)=>.425-y,{k:.001}),S.E('lid',p2,[0,.55,.29],[.17,.115,.12],{k:.03}),
  cut('lid',p3,[0,.62,-.09],[.375,.335,.33],(x,y,z)=>Math.max(z-edge(y)-.02,.27-y),{k:.004}),cut('lid',p2,[.24,.53,.09],[.145,.155,.20],(x,y,z)=>.40-y,{k:.01,sym:1}),S.C('lid',p1,[.035,.755,.315],[.27,.80,.16],.05,.062,{k:.012,sym:1})],
  [S.cut((x,y,z)=>Math.max(z-edge(y)-.012,.445-y+(z>-.2?0:-1)),(x,y,z)=>mix(p3,'#3d5262',cl((.7-y)*2))),S.cut((x,y,z)=>Math.max(y-.442,Math.hypot(x*1.05,z)-.31),ins),S.mark([.142,.655,.30],[.088,.088,.13],'#1d2030',{sym:1})]);
 S.skin({tris:460,cols:.01},[S.L('jaw',(x,y)=>mix(cr,p2,cl((y-.24)*7)),[0,0,.0],[[.14,.165],[.25,.185],[.32,.265],[.33,.35],[.30,.385]],{k:.001}),S.E('jaw',p2,[0,.32,.28],[.21,.07,.13],{k:.03}),S.E('jaw',cr,[0,.24,.27],[.15,.075,.12],{k:.03})],[S.cut((x,y,z)=>Math.max(.374-y,Math.hypot(x,z)-.30),ins)]);
 S.add('jaw',orb(.15,1),'#ef7684',{p:[0,.375,.06],s:[1,.26,1.2]});
 /* the jaws have an edge instead of teeth: one long bone blade above and one below, each drawn out into two points that never quite pass */
 const blades=(b,rx,rz,y0,dir,tip,len,w)=>{const A=[];for(let i=-6;i<=6;i++)A.push(i/6*1.75);for(const s2 of[-1,1])for(const q of[-1,-.5,-.12,.12,.5,1])A.push(s2*(tip+q*w));A.sort((x,y)=>x-y);const h=a=>{const u=(abs(a)-tip)/w,k=u<0?1+u:1-u*.8;return .024+.014*cos(a*.8)+len*Math.pow(Math.max(0,k),.75)},P=[],pt=(a,v,o)=>{const q=h(a),t=v*q,in_=1-(o?.09:0)-.12*t*(o?0:1);return[sin(a)*rx*in_,y0+dir*(t-.03),cos(a)*rz*in_]},Q=(a,b2,c,d)=>dir<0?P.push(...a,...b2,...c,...a,...c,...d):P.push(...a,...c,...b2,...a,...d,...c);
  for(let i=0;i<A.length-1;i++){const a=A[i],e=A[i+1];Q(pt(a,0,0),pt(a,1,0),pt(e,1,0),pt(e,0,0));Q(pt(e,0,1),pt(e,1,.6),pt(a,1,.6),pt(a,0,1));Q(pt(a,1,0),pt(a,1,.6),pt(e,1,.6),pt(e,1,0));/* and a top, for who looks down on it from behind with the mouth open */if(dir<0)Q(pt(e,0,0),pt(e,0,1),pt(a,0,1),pt(a,0,0))}S.add(b,geo(P),(x,y)=>mix('#d9c294',bl,cl(abs(y-y0)*9)))};
 blades('lid',.330,.418,.445,-1,.20,.165,.155);blades('jaw',.345,.402,.375,1,.60,.15,.15);
 S.stick('lid',new THREE.TorusGeometry(.086,.026,5,13).rotateX(PI/2),(x,y,z)=>abs(sin(Math.atan2(z,x)*2+.8))<.16?'#a8956c':cr,{from:[.142,.655,0],dir:[-.10,0,-1],sink:-.010,sym:1});
 S.ribbon('lid',[[0,.93],[.012,.88],[-.008,.82],[.0,.75]],.012,dk);
 for(const q of[1,-1]){const E=[];for(let y=.90;y>.45;y-=.085)E.push([0,y,edge(y)+.012]);S.ribbon('lid',E,.013,dk,{dir:[q,0,0],even:1});S.ribbon('lid',[[0,.625,edge(.625)+.02],[0,.60,.12],[0,.615,.20]],.011,dk,{dir:[q,0,0]});S.ribbon('lid',[[0,.60,-.06],[0,.63,-.16],[0,.60,-.28]],.012,dk,{dir:[q,0,0]})}
 /* a keel of blunt studs over the crown and down the back */
 for(const[y,z,q]of[[1,-.02,.06],[.95,-.22,.066],[.76,-.45,.06],[.55,-.50,.048]])S.stick('lid',new THREE.ConeGeometry(q,q*1.25,6,1).translate(0,q*.4,0),(x,Y)=>mix(p2,cr,cl(Y/q*1.2)),{from:[0,y-.0,z],dir:[0,-(y-.58),-(z+.05)],sink:.005,s:[.62,1,1.25],face:[0,1,-.4]});
 for(const[x,y,z]of[[.30,.70,.06],[.335,.50,.10],[.30,.47,.22],[.10,.49,.42],[.36,.74,-.10],[.38,.50,-.08]])S.stick('lid',orb(.021,0),cr,{from:[x*.7,y,z*.7],dir:[-x,-(y-.55),-z],sink:.004,s:[1,.7,1],sym:1});
 S.eyes({p:[.142,.655,0],rx:.064,ry:.068,b:'lid',dir:[-.10,0,-1],bulge:.22,lid:p3,out:.006});S.sigil({b:'lid',p:[0,.66,0],dir:[0,0,1],r:.13})},

TOADHOLE(S){const as='#575a66',as2='#454752',gr='#8b7358',hl='#0b0a10',yl='#f6c52c',ch='#8f93a0';
 base(S,.24,{rig:'pad',iris:'#c8961e',step:.55,smile:0,cross:.0,top:.86,habits:['puff','look','tilt'],move:toadhole,jaw:0});
 S.bone('head','body',[0,.22,-.34]).bone('jaw','body',[0,.20,.22]).bone('eyeL','head',[.42,.44,-.70]).bone('tong','body',[0,.31,.30]).bone('puddle','body',[0,.36,0]);for(const[n,p]of[['FL',[.70,.12,.62]],['BL',[.60,.12,-.52]]])S.bone('leg'+n,'body',p).bone('foot'+n,'body',p);
 /* the ring: a broken edge, a rim worn round, and a pit. Cut across in three so the front can fold and the back can lift */
 const pf=[[.60,-.07],[.88,.01],[1.0,.10],[1.02,.22],[.95,.34],[.80,.405],[.66,.39],[.56,.30],[.50,.17],[.40,.09],[0,.075]],n=pf.length,wob=a=>1+.035*sin(a*3+.6)+.028*sin(a*7+1.1)+.018*sin(a*11);
 const ring=(x,y,z)=>{const a=Math.atan2(x,z),u=Math.hypot(x,z)/wob(a),v=y+.018*sin(a*5+1);let best=1e9,s=1;for(let i=0;i<=n;i++){const A=i===0?[0,pf[0][1]]:pf[i-1],B=i===n?[0,pf[n-1][1]]:pf[i],ex=B[0]-A[0],ey=B[1]-A[1],wx=u-A[0],wy=v-A[1],k=cl((wx*ex+wy*ey)/(ex*ex+ey*ey||1e-9)),dx=wx-ex*k,dy=wy-ey*k;best=Math.min(best,dx*dx+dy*dy);const c1=v>=A[1],c2=v<B[1],c3=ex*wy>ey*wx;if((c1&&c2&&c3)||(!c1&&!c2&&!c3))s=-s}return s*Math.sqrt(best)};
 const sect=(b,z0,z1)=>S._p(b,(x,y,z)=>mix(as2,as,cl(y*3)),()=>({lo:[-1.12,-.12,-1.12],hi:[1.12,.46,1.12],c:[0,.2,0],d:(x,y,z)=>Math.max(ring(x,y,z),z0-z,z-z1)}),{k:.001,soft:.09});
 const R=(x,z)=>Math.hypot(x,z)/wob(Math.atan2(x,z)),worn=(x,z)=>.018*sin(z*23+x*7)+.014*sin(z*51),line=(x,z)=>abs(x*.94+z*.34-.02)-.105+worn(x,z);
 S.skin({tris:2000,cols:.02,shade:.3},[sect('body',-.44,.32),sect('head',-2,-.40),sect('jaw',.28,2),S.E('eyeL',as,[.42,.47,-.72],[.215,.225,.19],{k:.05,soft:.05})],
  [S.cut((x,y,z)=>Math.max(R(x,z)-.665,.03-y,y-.415),gr),S.cut((x,y,z)=>Math.max(R(x,z)-.585,.03-y,y-.40),hl),S.cut((x,y,z)=>Math.max(R(x,z)-.70-.06*sin(Math.atan2(x,z)*4),y-.03),(x,y,z)=>mix('#8a6a48','#5e4630',cl(Math.hypot(x,z)*1.3))),S.cut((x,y,z)=>Math.max(line(x,z),.665-R(x,z),.12-y,y-.47),yl)]);
 /* teeth of old concrete, two below and one above */
 for(const[b,x,y,z,w,h,ry]of[['jaw',.24,.43,.69,.17,.17,.3],['jaw',-.17,.42,.72,.13,.12,-.25],['head',.10,.42,-.68,.13,.10,.2]])S.add(b,cutout([[-w/2,-h/2],[w/2,-h/2],[w*.36,h*.42],[w*.08,h/2],[-w*.34,h*.36]],.06,.022),(X,Y)=>mix('#b0a690','#fff6e2',cl(Y/h+.7)),{p:[x,y,z],r:[b==='head'?PI:.05,ry,.05]});
 for(const[a,q,sd]of[[.5,.09,3],[1.9,.075,5],[2.5,.09,8],[-.75,.08,11],[-1.75,.1,14],[-2.45,.07,17],[1.2,.06,20]]){const z=cos(a),b=z>.36?'jaw':z<-.45?'head':'body';S.stick(b,rock(q,sd,0,.25),sd%2?ch:as2,{from:[sin(a)*.9,.20,cos(a)*.9],dir:[-sin(a),-.35,-cos(a)],sink:q*.35,s:[1.1,.8,1]})}
 for(const[b,p,w]of[['jaw',[[.42,0,.60],[.50,0,.72],[.47,0,.82],[.56,0,.93]],.016],['jaw',[[-.36,0,.62],[-.42,0,.74],[-.55,0,.80]],.014],['body',[[-.64,0,-.02],[-.76,0,.04],[-.82,0,-.04],[-.97,0,.02]],.017],['body',[[.66,0,.10],[.79,0,.05],[.86,0,.13]],.014],['head',[[-.12,0,-.68],[-.17,0,-.78],[-.10,0,-.86],[-.16,0,-.96]],.016]])S.ribbon(b,p,w,'#1a1922',{dir:[0,-1,0]});
 /* the hubcap */
 const hub=new THREE.LatheGeometry([[.27,-.03],[.29,0],[.262,.026],[.235,.012],[.215,.030],[.08,.015],[0,.03]].map(q=>new THREE.Vector2(...q)),18),shine=(x,z)=>.5+.5*sin(Math.atan2(z,x)*2+.6);S.add('tong',hub,(x,y,z)=>{const q=Math.hypot(x,z);return q>.225?mix('#7f8a9c','#dfe8f0',shine(x,z)):mix('#8296b0','#d3dfe8',shine(x,z))},{p:[0,.31,.30]});
 S.add('tong',orb(.062,1),'#d8342e',{p:[0,.350,.30],s:[1,.5,1]});
 for(let i=0;i<6;i++){const a=i/6*T;S.add('tong',cutout([[-.022,-.045],[.022,-.045],[.045,.045],[-.045,.045]],.004,.004),'#23242f',{m:new THREE.Matrix4().makeTranslation(sin(a)*.150,.336,.30+cos(a)*.150).multiply(new THREE.Matrix4().makeRotationY(a)).multiply(new THREE.Matrix4().makeRotationX(PI/2))})}
 /* rain water, for when it is only a puddle, and what people leave in puddles */
 S.add('puddle',new THREE.CircleGeometry(.60,24).rotateX(-PI/2),(x,y,z)=>mix('#8fd6ff','#3f8fd0',cl(Math.hypot(x,z+.1)*1.7)),{p:[0,.36,0],glow:.55,wave:(x,y,z)=>-.012*(1-Math.hypot(x,z))});S.add('puddle',new THREE.RingGeometry(.40,.45,14,1,.5,1.5).rotateX(-PI/2),'#ffffff',{p:[0,.37,0],glow:.5});
 S.add('puddle',new THREE.CylinderGeometry(.022,.022,.12,6).rotateZ(PI/2),'#fff4e0',{p:[.20,.385,.14],r:[0,.6,0]});S.add('puddle',new THREE.CylinderGeometry(.024,.024,.06,6).rotateZ(PI/2),'#e8963c',{p:[.274,.385,.09],r:[0,.6,0]});
 /* four stub legs */
 for(const[n,x,z]of[['FL',.70,.62],['BL',.60,-.52]]){S.add('leg'+n,tube([[0,.06,0],[0,-.16,0]],[.12,.095],8,1),'#3c3e4a',{p:[x,.12,z]});S.add('foot'+n,orb(.13,1),'#4c4f5c',{p:[x,.12,z+.02],s:[1,.55,1.1]});for(const t of[-1,0,1])S.add('foot'+n,orb(.052,0),'#8b8f9e',{p:[x+t*.075,.085,z+.125-abs(t)*.03]})}
 S.eyes({p:[.42,.565,-.60],rx:.142,ry:.142,b:'eyeL',bulge:.34,dir:[-.04,-.42,-1]});S.sigil({b:'body',p:[0,.4,-.8],dir:[0,-1,0],r:.14})}};
