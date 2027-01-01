/* Three more from Northeast Ohio: RETCHLING (a buzzard chick with an old man's manners and a weak stomach), RETCHARD (the same bird, in business)
   and ABYSMAL (the pothole, the spring after). Data: core/species-ohio-i.js. Design: docs/OHIO.md A6.
   Each has a way of moving of its own: opt.move(rig) gives {pose(P),face(P,uniforms),foot(F,leg)}, called by creatures-anim.js after its own pose,
   once per planted foot, and last of all for the face. Nothing is allocated per frame. */
import {THREE,damp} from '../core/kit.js';
import {mix,tube,blade,rock,block,orb} from './creatures-geo.js';
import {T,base,cutout} from './creatures-species.js';
const sin=Math.sin,cos=Math.cos,abs=Math.abs,PI=Math.PI,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},bump=(a,b,x)=>x<=a||x>=b?0:sin((x-a)/(b-a)*PI);
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion();
/* put a piece on p, growing along y, its flat side across x */
const grow=(p,y,x=[1,0,0])=>{const Y=V(...y).normalize(),X=V(...x);X.addScaledVector(Y,-X.dot(Y)).normalize();return new THREE.Matrix4().makeBasis(X,Y,V().crossVectors(X,Y)).setPosition(...p)};
const fea=(S,b,p,y,x,l,w,a,c,o={})=>S.add(b,blade(l,w,{n:3,curl:0,tip:.25,cup:.12,th:.22,base:.75,...o}),(X,Y)=>mix(a,c,cl(Y/l*1.1)),{m:grow(p,y,x),wave:o.wave?(X,Y)=>-Y*o.wave:0,sym:o.sym});

/* ---- an arm that reaches for a point: two bones, and feathers that always hang the same way ---- */
const _d=V(),_n=V(),_p=V(),_K=V(),_e=V(),_X=V(),_Y=V(),_Z=V(),_m=new THREE.Matrix4(),_q1=Q(),_q2=Q();
const frame=(d,r,q)=>{_X.copy(d).normalize();_Y.copy(r).addScaledVector(_X,-r.dot(_X));if(_Y.lengthSq()<1e-6)_Y.set(0,0,1).addScaledVector(_X,-_X.z);_Y.normalize();_Z.crossVectors(_X,_Y);return q.setFromRotationMatrix(_m.makeBasis(_X,_Y,_Z))};
/* S shoulder, E elbow, H hand, as modelled; rest pole: which way the elbow points; hang: which way the feathers point */
function arm(k,up,fo,S,E,H){const s=V(...S).multiplyScalar(k),e=V(...E).multiplyScalar(k),h=V(...H).multiplyScalar(k),a=e.distanceTo(s),b=h.distanceTo(e),dn=V(0,-1,0),iu=frame(V().subVectors(e,s),dn,Q()).invert(),fi=frame(V().subVectors(h,e),dn,Q()).invert(),t=h.clone(),pl=V(s.x>0?1:-1,-.3,-.3),hg=dn.clone(),T1=V(),P1=V(),G1=V();
 return{k:1,to(x,y,z,px,py,pz,gx=0,gy=-1,gz=0){T1.set(x,y,z).multiplyScalar(k);P1.set(px,py,pz);G1.set(gx,gy,gz)},
  run(dt,r){const f=1-Math.exp(-r*dt);t.lerp(T1,f);pl.lerp(P1,f);hg.lerp(G1,f);_d.copy(t).sub(s);const L=cl(_d.length(),abs(a-b)*1.02+1e-4,(a+b)*.998);_n.copy(_d).normalize();_p.copy(pl).addScaledVector(_n,-pl.dot(_n)).normalize();const x=(a*a-b*b+L*L)/(2*L);_K.copy(_n).multiplyScalar(x).addScaledVector(_p,Math.sqrt(Math.max(0,a*a-x*x)));_e.copy(_n).multiplyScalar(L).sub(_K);
   up.quaternion.copy(frame(_K,hg,_q1)).multiply(iu);frame(_e,hg,_q2).multiply(fi);fo.quaternion.copy(up.quaternion).invert().multiply(_q2)}}}
/* what comes up. len long, along +z and then down, from the back of the beak. Modelled at a quarter of its size: the bone is scaled up */
function spew(S,b,p,len,r){len/=4;r/=4;const g='#a8c838',g2='#7a9a28',at=u=>[p[0]+.02*sin(u*9),p[1]+.10*len*sin(u*2.6)-u*u*len*.62,p[2]+u*len];
 S.add(b,tube([0,.2,.42,.65,.85,1].map(at),[r*.7,r*1.05,r*.9,r*1.25,r*1.05,r*1.3],6,6),(x,y,z)=>mix(g2,'#cfe85a',.5+.5*sin(z*31/len+x*160)),{wave:.003,glow:.18});
 for(const[u,x,y,q,c]of[[.35,.6,.9,.5,'#e8782a'],[.55,-.9,.7,.42,'#cfe85a'],[.74,.9,.6,.55,g],[.92,-.6,1.0,.45,'#e8782a'],[1.04,.5,.2,.62,g],[1.10,-.8,-.2,.40,'#fff0c8']]){const a=at(u);S.add(b,rock(r*q,9+u*20|0,0,.25),c,{p:[a[0]+x*r,a[1]+y*r,a[2]],wave:.003,glow:.2})}}

/* ---------- RETCHLING ---------- the head is too heavy, so everything it does, the head does again a moment later */
function retchling(R){const b=R.b,k=R.k,bd=b('body'),hd=b('head'),rf=b('ruff'),bl=b('bill'),dr=b('drop'),cL=b('cheekL'),cR=b('cheekR'),sp=b('spew'),pd=b('pud'),tf=b('tuft'),Y0=.21*k,A=[arm(k,b('wingL'),b('foreL'),[.225,.44,-.02],[.275,.27,-.11],[.03,.27,-.285]),arm(k,b('wingR'),b('foreR'),[-.225,.44,-.02],[-.275,.27,-.11],[-.03,.27,-.285])];
 let bx=0,vx=0,bz=0,vz=0,z=0,ck=0,out=0,pu=0,px=0,rn=0,look=0,wake=0,last=null,side=1,nod=0,ph=0,foot=0,sit=0;
 return{t:0,dt:0,pose(P){const M=this,dt=M.dt,t=M.t,c=M.clip,ct=M.ct,mg=M.mg,wk=mg*(1-M.run);rn=M.run*mg;ph=M.ph;const u=c?ct:0,idle=!c&&mg<.1&&!M.air;
  z=damp(z,c==='sleep'||c==='curl'?1:0,4,dt);sit=z;
  /* a full stomach */
  let C=0,O=0,turn=0,hx=0,hy=0,hr=0,lean=.10,fw=0,rate=11;wake=0;look=0;
  if(c==='strong'){C=sm(.02,.30,u)*(1-sm(.38,.44,u));O=sm(.37,.42,u)*(1-sm(.70,.80,u));hx=-.35*C+.10*O;lean=-.12*C+.42*O;wake=C>.2?1:0;rate=24;px=0}
  else if(c==='puff'){/* politely, to one side */const a=sm(.0,.25,u)*(1-sm(.98,1.25,u));if(last!==c)side=-side;turn=.95*side*a;C=sm(.12,.42,u)*(1-sm(.46,.52,u));O=.62*sm(.46,.52,u)*(1-sm(.66,.74,u));lean=.10+.42*a;hx=.18*a;wake=C>.3?1:0;px=side;rate=16}
  else if(c==='notice'){C=.85*sm(.38,.62,u);wake=1;lean=-.04;rate=22}
  else if(c==='hurt'){C=1-sm(.12,.2,u);O=.34*bump(.12,.40,u);rate=30}
  else if(c==='attack'){const a=sm(0,.13,u)*(1-sm(.16,.22,u)),h=sm(.16,.22,u)*(1-sm(.32,.5,u));lean=-.30*a+.62*h;hx=-.55*a+.70*h;fw=.10*h;rate=26}
  else if(c==='roar'){lean=.30;O=0;hx=-.05;rate=18}
  else if(c==='windup'){C=.75+.25*sin(t*9);wake=1;hx=-.15}
  else if(c==='bow'){const a=sm(.1,.65,u)*(1-sm(1.35,1.8,u));lean=.10+.62*a;hx=.45*a}
  else if(c==='look'){/* the sun. Then the time */const a=sm(.05,.3,u)*(1-sm(1.0,1.2,u)),e=sm(1.05,1.3,u)*(1-sm(1.9,2.15,u));hx=-.50*a+.42*e;hy=-.25*a+.25*e;look=a>.4?1:e>.4?2:0;hx+=.10*bump(1.45,1.62,u)+.10*bump(1.66,1.83,u)}
  else if(c==='happy'){hx=.22*sin(u*18);rate=20}
  ck=damp(ck,C,22,dt);out=damp(out,O,34,dt);nod=damp(nod,idle?sm(.55,.93,(t*.13+R.c.seed)%1)*(1-sm(.93,.96,(t*.13+R.c.seed)%1)):0,8,dt);
  if(last!==c){if(c==='hurt'){vx-=9;vz+=6}else if(c==='notice')vx-=5;else if(!c&&last==='attack')vx-=4;else if(last==='sleep')vz+=4;last=c}
  /* the bobble */
  const q=wk*.10*sin(ph*2)+rn*.10*sin(ph*2),qz=-mg*.16*sin(ph)-M.turn*.05;vx+=((q-bx)*150-vx*5.5)*dt;bx+=vx*dt;vz+=((qz-bz)*120-vz*4.6)*dt;bz+=vz*dt;
  /* bent like an old man with nowhere to be. In a hurry the head leaves first and the legs do what they can */
  lean+=.12*wk+.52*rn+.10*nod;if(z>.01)lean=lean*(1-z)+.02*z;bd.rotation.x+=lean;bd.rotation.z+=wk*.05*sin(ph);if(turn)bd.rotation.y=turn*.55;
  bd.position.y+=(-.10*z-.02*lean)*k;
  hd.rotation.x+=hx-lean*.55-.20*rn+bx+.38*nod+.10*z;hd.rotation.z+=bz+hr+.05*sin(t*1.1)*(idle?1:0);hd.rotation.y+=hy+turn*.55;hd.position.z+=(fw+.09*rn+.03*wk+.035*wk*sin(ph*2+.6))*k;hd.position.y+=(-.03*rn-.03*nod-.150*z+.008*z*sin(t*1.7))*k;
  /* the ruff stands up when it is shocked, and is a good thing to sleep in */
  const rq=1+.10*cl(P.ear)+.24*z+.05*ck+.02*sin(t*2.3);rf.scale.set(rq,1+.25*cl(P.ear)+.25*z,rq);rf.rotation.set(-lean*.35+bx*.4,0,bz*.4);
  tf.rotation.set(-.5*cl(P.ear)+bx*1.6+.05*sin(t*2)-.35*rn,0,bz*1.5+.06*sin(t*1.3));
  bl.rotation.x=cl(P.mouth*.55*(c==='strong'||c==='puff'?0:1)+out*.95+(c==='roar'?.35*P.mouth:0)+.05*sin(t*1.7)*z)*.80;
  const cs=.22+1.38*ck+(ck>.1?.10*sin(t*31)*ck:0);cL.scale.set(cs,cs,cs);cR.scale.set(cs,cs,cs);
  /* the drop never falls. Asleep it is a bubble */
  const sn=.5+.5*sin(t*1.7),ds=1+z*(.4+2.0*sn);dr.scale.set(ds,ds*(1-.48*z*sn+.20*sin(t*2.6)*(1-z)+.4*rn),ds);dr.rotation.set(-hd.rotation.x-bd.rotation.x+.9*rn+bx,0,-hd.rotation.z+bz);
  const o=Math.max(.001,out*4);sp.scale.set(o,o,o>.08?1.4+2.6*sm(.1,.8,out):.001);
  /* and the result */
  pu=damp(pu,out>.35?(c==='puff'?.75:1):mg>.15?0:c==='puff'||c==='strong'?pu:0,out>.35?10:mg>.15?9:1.1,dt);const p=Math.max(.001,pu);pd.scale.set(p,p,p);if(c)px=c==='puff'?side:0;pd.position.set(.62*px*k,.012*k,(px?.56:.95)*k);
  /* wings: behind the back, always, unless there is something to be done */
  for(const i of[0,1]){const s=i?-1:1,a=A[i],w=t*2.1+i;let x=s*.03,y=.275,Z=-.285,qx=s,qy=-.2,qz=-.4,gx=0,gy=-1,gz=0;
   if(rn>.15||M.air>.3){const f=M.air>.3?t*13:t*21+i*1.7;x=s*.52;y=.46+.17*sin(f);Z=-.10;qx=0;qy=1;qz=-.2;gz=-.5;gy=-.8;rate=18}
   else if(c==='happy'||c==='roar'||c==='b_glide'||c==='become'||c==='howl'||c==='hopspin'){x=s*.48;y=.62+(c==='happy'?.12*sin(u*21):0);Z=.06;qy=-.6;gy=-1;rate=16}
   else if(c==='bow'&&i||c==='strong'&&u<.42||c==='windup'||c==='notice'&&u>.4){/* a hand on the stomach */x=s*.07;y=.33+.012*sin(t*12);Z=.255;qx=s;qy=-.1;qz=-.2;rate=16}
   else if((c==='puff'||c==='strong')&&u>.74&&(i?1:-1)===(c==='puff'?-side:1)){/* wipes its beak */x=s*.10+.05*sin(u*26);y=.60;Z=.33;qx=s;qy=-.5;rate=20}
   else if(c==='attack'){x=s*.36;y=.44;Z=-.28;rate=22}
   else if(c==='hurt'){x=s*.42;y=.55;Z=.10;rate=26}
   else if(c==='eat'||c==='cuddle'||c==='lean'){x=s*.12;y=.36;Z=.27;qy=-.3}
   else if(look===1&&i){x=-.08;y=.93;Z=.30;qx=-1;qy=.3;gz=.8;gy=.1;rate=14}
   else if(look===2&&!i){x=.05;y=.52;Z=.32;qx=1;qy=-.4;rate=14}
   else if(c==='scratch'&&i){x=-.17;y=.80+.03*sin(t*26);Z=.10;qx=-1;qy=.1;rate=16}
   else y+=.008*sin(w)+wk*.012*sin(ph);
   a.to(x,y,Z,qx,qy,qz,gx,gy,gz);a.run(dt,rate)}
  foot=wk},
 face(P,f){const F=f.uFace.value,g=f.uGaze.value;if(out>.25){F.x=.0;F.w=1;return}if(F.z>.5||F.w>.5)return;if(wake){F.x=0;g.z=.62;g.x*=.3;g.y=.02}else if(z<.3)F.x=Math.max(F.x,.60-.50*cl(P.ear)+.35*nod)},
 foot(F,L){if(sit>.01){F.z+=.10*sit*k;F.x+=(L.left?1:-1)*.05*sit*k}}}}

/* ---------- RETCHARD ---------- */
function retchard(R){const b=R.b,k=R.k,bs=b('base'),bd=b('body'),ch=b('chest'),hd=b('head'),N=[1,2,3,4].map(i=>b('n'+i)),LP=[1,2,3].map(i=>b('lump'+i)),hat=b('hat'),bl=b('bill'),dr=b('drop'),sp=b('spew'),wa=b('watch'),ld=b('cover'),tL=b('tailL'),tR=b('tailR'),rf=b('ruff'),S0=[.135,.548,-.02],E0=[.205,.392,.03],H0=[.02,.345,.165],mir=p=>[-p[0],p[1],p[2]];
 const A=[arm(k,b('wingL'),b('foreL'),S0,E0,H0),arm(k,b('wingR'),b('foreR'),mir(S0),mir(E0),mir(H0))],W=new Float32Array(5),G=new Float32Array(5);let z=0,out=0,gu=-1,hy=0,hv=0,hs=0,wt=0,last=null,sw=0,sv=0,rn=0,wake=0,cgh=0,op=0,sway=0;
 return{t:0,dt:0,pose(P){const M=this,dt=M.dt,t=M.t,c=M.clip,ct=M.ct,mg=M.mg,wk=mg*(1-M.run),u=c?ct:0,ph=M.ph,air=M.air;rn=M.run*mg;const idle=!c&&mg<.1&&air<.1;
  z=damp(z,c==='sleep'?1:0,3.2,dt);wake=0;for(let i=0;i<5;i++)G[i]=0;
  let O=0,lean=.05,rate=12,nr=10,wide=0,hatY=0,hatS=0,wT=0,yaw=0,g=-1,cg=0;
  const n=(a,b2,c2,d,e)=>{G[0]+=a;G[1]+=b2;G[2]+=c2;G[3]+=d;G[4]+=e},up=q=>n(.12*q,.30*q,-.50*q,-.55*q,.62*q),coil=q=>n(-.55*q,-.35*q,.55*q,.40*q,-.10*q),reach=q=>n(.85*q,.50*q,-.30*q,-.55*q,-.38*q);
  if(c==='attack'){const a=sm(0,.12,u)*(1-sm(.15,.20,u)),h=sm(.15,.20,u)*(1-sm(.30,.5,u));coil(a);reach(h);lean=-.10*a+.34*h;nr=45;rate=20}
  else if(c==='strong'){const a=sm(0,.12,u)*(1-sm(.37,.42,u));O=sm(.37,.42,u)*(1-sm(.72,.82,u));coil(.75*a);reach(.62*O);n(0,0,0,0,.05*O);lean=-.12*a+.30*O;g=u<.42?sm(.05,.40,u):-1;wake=a>.3?1:0;wide=O>.1?.75:0;nr=30;rate=18}
  else if(c==='windup'){coil(.8);g=(ct*1.6)%1;wake=1}
  else if(c==='notice'){const a=sm(0,.12,u);up(a);hatY=.075*bump(.02,.5,u);wake=1;nr=26;rate=16}
  else if(c==='hurt'){const a=1-sm(.15,.45,u);coil(a*1.1);hatY=.11*bump(0,.36,u);hatS=.5*a;nr=40;wide=.35*a;rate=24}
  else if(c==='roar'){reach(.42);wide=1;lean=.16;nr=16;rate=13}
  else if(c==='happy'){up(.85);const v=sm(.18,.95,u/1.35);hatY=.26*sin(v*PI);hatS=T*v;wide=.55+.12*sin(u*16);rate=15}
  else if(c==='bow'){const a=sm(.12,.65,u)*(1-sm(1.4,1.85,u));n(.30*a,.30*a,.1*a,0,-.10*a);lean=.05+.55*a;hatY=.055*sm(.45,.75,u)*(1-sm(1.35,1.65,u))}
  else if(c==='look'){/* is it time? It is time */wT=sm(.1,.4,u)*(1-sm(1.75,2.05,u));n(.05*wT,.05*wT,.10*wT,.20*wT,.28*wT);const nd=bump(.95,1.15,u)+bump(1.2,1.4,u);G[4]+=.30*nd}
  else if(c==='dim'){/* one into the wing. Regrets it */const a=sm(.1,.4,u)*(1-sm(1.9,2.15,u));cg=a;g=u<.65?sm(.1,.65,u):-1;const h=bump(.66,.82,u)+bump(.92,1.06,u);n(.10*a,.12*a+.10*h,.12*a+.16*h,.10*a,.16*a);yaw=.35*a;nr=24;wake=h>.3?1:0}
  else if(c==='eat'){const a=cl(P.hp/.72);reach(1.05*a);n(.15*a,.1*a,0,0,.55*a);lean=.05+.40*a;nr=18}
  else if(c==='curl'||c==='duck'){coil(.6);n(0,0,.2,.3,.2);lean=.12}
  else if(c==='hush')up(.7);
  else if(c==='b_smash'){const a=sm(0,.16,u)*(1-sm(.3,.38,u)),h=sm(.3,.38,u)*(1-sm(.65,.85,u));coil(a);reach(h);lean=-.2*a+.4*h;wide=a+.5*h;nr=34;rate=22}
  else if(c==='tilt'||c==='scratch')n(0,0,.05,.1,.1);
  if(c==='faint'){n(.10*P.fall,-.20*P.fall,-.35*P.fall,-.5*P.fall,.5*P.fall);hatY=.30*bump(.25,.95,u)}
  /* the walk of a man behind a hearse: step, and wait, and the head arrives a little before he does */
  const st=Math.tanh(3.2*sin(ph));if(wk>.02){const f=sin(ph*2+.5);n(.10*wk*f,.16*wk*f,-.16*wk*f,-.10*wk*f,0);lean+=.05*wk}
  /* in a hurry there is no dignity: neck out flat, coat out behind, one wing on the hat */
  if(rn>.02||air>.02){const r=Math.max(rn,air*.9);reach(1.0*r);n(.10*r,.05*r*sin(ph*2),.05*r,0,-.10*r);lean+=.36*r}
  if(idle)n(.03*sin(t*.9),.04*sin(t*.9-.7),.04*sin(t*.9-1.4),.03*sin(t*.9-2),-.04*sin(t*.9-1));
  /* flat on his back, hands folded, hat over the eyes. It is a professional habit */
  if(z>.01){for(let i=0;i<5;i++)G[i]*=1-z;n(.46*z,.10*z,-.25*z,-.55*z,.24*z)}
  if(last!==c){if(c==='hurt')sv+=9;last=c}sv+=((-M.turn*.06+wk*.05*st-sw)*70-sv*7)*dt;sw+=sv*dt;
  let sum=0;for(let i=0;i<5;i++){W[i]=damp(W[i],G[i],nr,dt);sum+=i<4?W[i]:0}
  ch.rotation.set(0,ch.rotation.y*.4,0);bd.rotation.x=(M.pitch-P.pitch)*.4+P.pitch*.45+lean;bd.rotation.z=M.fall>.01?0:M.roll*(1-M.mg*.35)+wk*.035*st;const bx=bd.rotation.x;
  const ly=cl(P.hy*.8+M.ly,-1.3,1.3)+yaw,lp=P.hp*.5+M.lp*.7;for(let i=0;i<4;i++)N[i].rotation.set(W[i]-bx*(i<2?.22:.05)*(1-z),ly*.16,sw*(.25+.1*i)+P.hr*.12);
  hd.rotation.set(W[4]-sum*.92-bx*.46*(1-z)+lp+.10*z,ly*.40,P.hr*.6+sw*.3);
  if(z>.01){const e=PI/2*z;bd.rotation.x=bx*(1-z)-e;bd.position.y+=((.150+.010*sin(t*1.5)-.27)*z)*k;bd.position.z+=.20*z*k;hd.rotation.x+=sum*.92*z}
  rf.rotation.set(W[0]*.5+.02*sin(t*2),0,sw*.4);const rq=1+.06*sin(t*1.5)*.4+.14*cl(P.ear);rf.scale.set(rq,rq,rq);
  /* the gulp, going up */
  gu=g;for(let i=0;i<3;i++){const s=.80+1.15*(g<0?0:Math.max(0,1-abs(g*3.4-.4-i)*1.1));LP[i].scale.set(s,s,s)}
  out=damp(out,Math.max(O,cg>0?.16*bump(.66,.82,u):0),34,dt);const o=Math.max(.001,out*4);sp.scale.set(o,o,o>.08?1.4+2.6*sm(.1,.8,out):.001);bl.rotation.x=.75*cl(out*1.1+P.mouth*(c==='strong'||c==='dim'?.1:.6)+(cg?.5*(bump(.66,.82,u)+bump(.92,1.06,u)):0)+.05*z*(1+sin(t*1.5)));
  const wd=bd.rotation.x+sum+hd.rotation.x;dr.rotation.set(-wd*(1-z)+.8*rn,0,0);const ds=1+.10*sin(t*2.6);dr.scale.set(1,ds+.3*rn,1);
  /* the hat */
  hv+=((hatY-hy)*(hatY>hy?900:260)-hv*(hatY>hy?50:20))*dt;hy=Math.max(0,hy+hv*dt);hs=damp(hs,hatS,hatS>hs?40:18,dt);if(c==='happy')hs=hatS;else if(last!=='happy'&&hs>PI)hs-=T;hat.position.y+=(hy+rn*.022*abs(sin(ph*2+.8)))*k;hat.rotation.set(-.05*sin(t*1.3)*.4-.10*rn+(c==='happy'?-hs:0),0,c==='hurt'?hs:.03*sin(t*1.1)-sw*.4);
  if(z>.01){hat.rotation.x+=.98*z;hat.position.z+=.075*z*k;hat.position.y-=.012*z*k}
  /* coat tails */
  const fl=Math.max(rn,air),q=cl(M.up*6);tL.rotation.set(.12*wk+fl*(1.02+.10*sin(ph*2))+.03*sin(t*1.3)-bx*.6*(1-z)+.10*q-.34*z,0,.10*fl*sin(ph*2+1)+.05*wk*st+.06*op);tR.rotation.set(.12*wk+fl*(1.02+.10*sin(ph*2+.8))+.03*sin(t*1.3+1)-bx*.6*(1-z)+.10*q-.34*z,0,.10*fl*sin(ph*2)+.05*wk*st-.06*op);
  /* the watch */
  wt=damp(wt,wT,9,dt);op=damp(op,wide,rate,dt);wa.position.x+=(-.080*wt)*k;wa.position.y+=.110*wt*k;wa.position.z+=(.140*wt+.004*sin(t*2))*k;wa.rotation.set(-.75*wt+.25*rn,.0,(1-wt)*(.10*sin(t*1.9)+wk*.35*sin(ph-.6)+rn*.6*sin(ph*2))+0);ld.rotation.x=-1.9*sm(.45,.95,wt);
  for(const i of[0,1]){const s=i?-1:1,a=A[i];let x=-s*.028,y=.345+(i?.028:0),Z=.170+(i?.030:0),px=s,py=-.35,pz=-.1,gx=0,gy=-1,gz=.1,r=rate;
   if(op>.12||wide>.1){const w=Math.max(op,wide);x=s*(.10+.34*w);y=.40+.22*w+(c==='roar'?.02*sin(t*30):0);Z=.17-.10*w;py=.4*w;pz=-.4;gx=s*.25}
   if(fl>.15&&!c){/* holds his coat up out of the wet */x=s*.215;y=.375+.03*sin(ph*2);Z=-.165;px=s;py=-.1;pz=.5;gz=-.8;gy=-.6;r=14}
   if(air>.4){x=s*.46;y=.60+.12*sin(t*6.5);Z=-.02;py=.6;pz=-.3;gz=-.5;gy=-.8;r=14}
   if(c==='look'&&i&&wt>.05){x=-.035;y=.44;Z=.255;py=-.7}
   if(c==='dim'&&i){x=.028+.055*cg;y=.373+.315*cg;Z=.20+.055*cg;px=-1;py=-.35+.75*cg;pz=.3*cg}
   if(c==='bow'){const e=sm(.12,.6,u)*(1-sm(1.5,1.9,u));if(i){x=-.028-.087*e;y=.373+.425*e;Z=.20+.07*e;px=-1;py=-.35+.6*e;gx=-.5*e}}
   if(c==='attack'){x=s*.22;y=.42;Z=-.10;pz=-.8}
   if(c==='hurt'&&!wide){x=s*.25;y=.5}
   if(c==='eat'||c==='curl')Z=.15;
   if(z>.3){x=-s*.030;y=.415+(i?.02:0);Z=.150+(i?.026:0);py=-.4}
   a.to(x,y,Z,px,py,pz,gx,gy,gz);a.run(dt,r)}},
 face(P,f){const F=f.uFace.value,g=f.uGaze.value;if(out>.25){F.w=1;return}if(F.z>.5||F.w>.5)return;if(wake){F.x=.0;g.z=.66}else if(z<.3){F.x=Math.max(F.x,.60-.25*cl(P.angry)-.2*rn);g.y=Math.min(g.y,.02)-.06}},
 foot(F,L){if(z>.01){const w=z;F.y+=((.10)-F.y)*w;F.z+=((.47*k)-F.z)*w;F.x*=1-.25*w}}}}

/* ---------- ABYSMAL ---------- it lies in the road. When it wants to be somewhere else it takes the road along */
const SLABS=[[180,.90,.62,.22,1],[139,.76,.52,.32],[221,.80,.52,.28],[105,.54,.46,.44],[257,.60,.48,.44],[60,.32,.40,.70],[298,.34,.44,.66]],HINGE=.98,HY=.16;
function abysmal(R){const b=R.b,k=R.k,bs=b('base'),bd=b('body'),hd=b('head'),br=b('barrow'),mn=b('man'),co=b('cone'),n=SLABS.length,B=SLABS.map((s,i)=>b('slab'+i)),AX=SLABS.map(s=>{const a=s[0]/180*PI;return V(cos(a),0,-sin(a))}),an=new Float32Array(n),av=new Float32Array(n),HN=['A','B'].map(q=>({u:b('up'+q),f:b('fo'+q),h:b('hand'+q),g:b('fing'+q),t:b('tip'+q),p:V(),r:V(),c:0,y:0})),ARM=.52*k,_s=V(),_h=V(),_c=V(),_v=V(),UP=V(0,1,0),_qc=Q(),_qi=Q(),_E=new THREE.Euler();
 HN.forEach((h,i)=>h.p.set((i?-1:1)*.58*k,.30*k,.86*k));let z=0,hop=0,hv=0,bt=0,ey=0,eyv=0,last=null,cz=0,cv=0,cx=0,cw=0,drum=0,man=0,rn=0,wake=0,sink=0;
 return{t:0,dt:0,pose(P){const M=this,dt=M.dt,t=M.t,c=M.clip,ct=M.ct,u=c?ct:0,mg=M.mg,wk=mg*(1-M.run),q0=(M.ph/T)%1,air=M.air,swim=M.swim,fall=c==='faint'?sm(.1,.8,u):0;rn=M.run*mg*(1-swim);const idle=!c&&mg<.1;
  z=damp(z,c==='sleep'||c==='curl'?1:0,3.6,dt);wake=c==='notice'||c==='hush'||c==='strong'&&u<.42||c==='roar'||c==='hurt'?1:0;
  let sit=0,lift=0,tip=0,E=.0,bite=0,flare=0,rate=14,chew=0,hy=0;
  if(c==='attack'){const a=sm(0,.12,u)*(1-sm(.16,.22,u)),h=sm(.16,.22,u)*(1-sm(.34,.52,u));tip=-.10*a+.14*h;E=.05*a+.06*h}
  else if(c==='strong'){/* the whole crown shuts */const a=sm(0,.2,u)*(1-sm(.36,.42,u));flare=.55*a;bite=sm(.38,.44,u)*(1-sm(.62,.82,u));lift=.05*a+.16*bump(.30,.46,u);E=.16*a-.22*bite;tip=-.08*a}
  else if(c==='windup'){flare=.45;E=.12;lift=.012*(1+sin(t*40))}
  else if(c==='notice'){flare=.35*sm(0,.1,u);E=.24*sm(0,.12,u);lift=.05*bump(0,.25,u)}
  else if(c==='hurt'){E=-.22*(1-sm(.2,.45,u));tip=-.16*(1-sm(.1,.45,u));lift=.04*bump(0,.2,u)}
  else if(c==='roar'){flare=.55*sm(.1,.4,u)*(1-sm(1.1,1.4,u));E=.16;lift=.01+.01*sin(t*44)}
  else if(c==='happy'){lift=.10*abs(sin(u/1.35*PI*3));E=.12}
  else if(c==='eat'){chew=sm(.25,.4,u)*(1-sm(1.4,1.65,u));E=-.05}
  else if(c==='puff'){const a=sm(0,.35,u)*(1-sm(.52,.60,u)),h=bump(.54,.95,u);bite=.42*a;E=-.16*a+.14*h;flare=.4*h;lift=.05*bump(.54,.75,u)}
  else if(c==='b_smash'){const a=sm(0,.2,u)*(1-sm(.32,.38,u));lift=.16*a;flare=.4;tip=-.12*a}
  else if(c==='b_dig')sink=damp(sink,1,14,dt);
  else if(c==='look'||c==='tilt'||c==='hush'||c==='peek')E=.12;
  if(c!=='b_dig')sink=damp(sink,0,9,dt);
  if(last!==c){if(c==='hurt')for(let i=0;i<n;i++)av[i]+=(i%2?7:-6);if(c==='notice')cv+=3;last=c}
  if(bite>.9&&bt<=.9){cv+=2.2;for(let i=0;i<n;i++)av[i]-=3}bt=bite;
  /* how the ring sits: flat on the ground, dragged on a walk, thrown on a run */
  const g=rn*(.5+.5*sin(M.ph-.9)),dx=wk*.030*max0(sin(M.ph*2));bs.rotation.set(0,(c==='happy'?0:M.yaw),0);bs.position.set(0,0,0);
  bd.position.set(0,(lift+.34*g*rn+dx-.62*sink+swim*(.03+.02*sin(t*2)))*k,(-.03*wk*cos(M.ph*2))*k);bd.rotation.set(tip-Math.atan(M.gz)*(1-air)+rn*.24*sin(M.ph+.5)-air*.10,0,Math.atan(M.gx)*(1-air)+wk*.035*sin(M.ph)+M.roll*(c==='shakeoff'?1:0)+swim*.04*sin(t*1.7));bd.scale.set(1,1,1);
  if(P.shake>.02)bd.position.x+=sin(t*61)*.012*P.shake*k;
  /* two eyes on a dark thing. They go all the way under */
  eyv+=((E+.05*cl(P.ear)-ey)*190-eyv*15)*dt;ey+=eyv*dt;hd.position.y+=(ey+.018*sin(t*1.5)-.25*z-.30*fall-.05*rn)*k;hd.rotation.set(-.10*ey+M.lp*.4+P.hp*.25,cl(P.hy+M.ly,-1.3,1.3)*.85,P.hr*.6+.03*sin(t*.9));hd.position.x+=.05*sin(cl(P.hy+M.ly,-1,1))*k;const es=1-.16*z;hd.scale.set(es,es,es);
  /* the slabs: each on its own hinge, all of them loose */
  for(let i=0;i<n;i++){const s=SLABS[i],shut=-(PI/2-.16-.05*(i%3)-(i===0?.02:0)),f=s[1]<.4?.6:1;let a=s[3]+.02*sin(t*1.3+i*1.9)+flare*(1.0-s[3]*.5)*.7;
   if(c==='happy')a+=.30*sin(u*13-i*.9);if(chew)a+=chew*(-.95*(.5+.5*sin(t*19+(i%2)*.6))-.1)*f;a+=wk*.10*sin(M.ph*2+i*2.1)+rn*(.35*g-.10)+air*.35;a+=(shut-a)*z+(1.35-a)*fall;a+=(-(.88+.10*(i%2))*(s[1]>.6?1:.9)-a)*bite;a+=z*.055*(1+sin(t*1.7))*(s[1]>.5?1:0);
   const K=bite>.05||c==='strong'?1500:260,D=bite>.05?46:11;av[i]+=((a-an[i])*K-av[i]*D)*Math.min(dt,.03);an[i]+=av[i]*Math.min(dt,.03);an[i]=cl(an[i],-1.62,1.62);B[i].quaternion.setFromAxisAngle(AX[i],an[i])}
  /* the cone wears its slab, or the slab wears it. When the lid is shut somebody has put it in the middle */
  cv+=((0-cz)*300-cv*7)*dt;cz=cz+cv*dt;if(cz<0){cz=0;cv=abs(cv)*.35}cw+=((-M.turn*.12+wk*.10*sin(M.ph)-cx)*90-cw*5)*dt;cx+=cw*dt;co.position.y+=(cz*.16+(c==='happy'?.10*abs(sin(u*9)):0))*k;_E.set(.06*sin(t*1.1),.4,cx-.24*(1-z)+.05*sin(t*.9));_qc.setFromEuler(_E);_qi.copy(B[2].quaternion).invert();const w=cl(z+bite*.7);_qi.slerp(co.quaternion,1-Math.max(.55,w));co.quaternion.copy(_qi).multiply(_qc);
  br.rotation.set(.04*sin(t*1.2)+rn*.12*sin(M.ph*2)+wk*.05*sin(M.ph*2),0,-.10*lift*5+.05*wk*sin(M.ph)+.05*sin(t*37)*(chew+bite*.6)+.55*z+.35*fall);
  /* so is the man */
  const mt=(t*.071+R.c.seed)%1,mu=c==='happy'?1:idle?sm(.80,.83,mt)*(1-sm(.95,.98,mt)):0;man=damp(man,mu,mu?9:6,dt);const m=Math.max(.001,cl(man*1.4));mn.scale.set(m,m,m);mn.position.y+=(-.36+.36*man)*k;mn.rotation.set(0,.0,(idle?.32*sin(t*8):.12*sin(t*15))*man);
  /* hands */
  const dut=.62-.20*M.run,St=(.72*(.75+.95*M.run))*k;drum=damp(drum,idle&&sin(t*.43+R.c.seed)>.35?1:0,5,dt);
  for(let i=0;i<2;i++){const s=i?-1:1,h=HN[i];let x=s*.58,y=.30,Z=.86,yw=s*.42,gr=1,pt=0,r=16,ro=0;
   if(mg>.05&&swim<.5){/* hand over hand; at a run both at once, like something big with a bad temper */const q=(q0+(i?.5:0)*(1-M.run)+(i?.06:0)*M.run)%1,f=q<dut?.5-q/dut:-.5+sm(0,1,(q-dut)/(1-dut)),up=q<dut?0:sin((q-dut)/(1-dut)*PI);x=s*(.62+.10*up);Z=1.52+.10*M.run+f*St/k;y=.07+up*(.34+.16*M.run)+(Z<1.34?.26*sm(1.34,1.16,Z):0);yw=s*.12;gr=.15+.35*(1-up);pt=-.55*up+.0;r=60}
   if(swim>.5){const w=t*3.2+i*PI;x=s*(1.1+.15*sin(w));Z=.5+.35*cos(w);y=.18+.10*max0(sin(w));yw=s*.8;gr=.1}
   if(air>.4){x=s*.8;y=.62+.08*sin(t*7+i);Z=.75;gr=.2;pt=-.4}
   if(c==='attack'&&i===(R.c.seed>4.5?1:0)){const a=sm(0,.13,u)*(1-sm(.16,.22,u)),e=sm(.16,.22,u)*(1-sm(.36,.52,u));x=s*(.58-.28*e);y=.30+.72*a-.18*e;Z=.86-.15*a+1.05*e;gr=1-a-.8*e;pt=-.9*a+.1*e;yw=s*.42*(1-e);r=60}
   if(c==='strong'){const a=sm(0,.22,u)*(1-sm(.36,.42,u)),e=sm(.36,.42,u)*(1-sm(.70,.9,u));y=.30+.80*a+.10*e;Z=.86+.12*a+.42*e;x=s*(.58+.16*a+.10*e);gr=1-a*.9;pt=-.8*a+.25*e;r=60}
   if(c==='b_smash'){const a=sm(0,.18,u)*(1-sm(.32,.38,u)),e=sm(.32,.38,u)*(1-sm(.65,.85,u));y=.30+.95*a-.20*e;Z=.86+.1*a+.70*e;x=s*(.58-.05*e);gr=1-a;pt=-.8*a;r=60}
   if(c==='roar'||c==='windup'){const a=sm(.1,.35,u)*(c==='roar'?1-sm(1.15,1.4,u):.45);x=s*(.58+.42*a);y=.30+.62*a+.02*sin(t*30);Z=.86-.10*a;gr=1-a*.85;pt=-.75*a;yw=s*(.42+.3*a);ro=-s*.3*a;r=20}
   if(c==='notice'){const a=bump(0,.7,u);y+=.16*a;gr=1-.9*a;x=s*(.58+.10*a);r=24}
   if(c==='happy'){/* applause */const e=.5+.5*cos(u*18);x=s*(.17+.20*e);y=.74;Z=.95;yw=0;ro=s*1.35;gr=.1;pt=-.5;r=40}
   if(c==='eat'&&i){const a=sm(0,.15,u)*(1-sm(.25,.4,u));y+=.35*a;Z-=.45*a;gr=1-a*.5}
   if(c==='hurt'){const a=1-sm(.15,.45,u);y+=.22*a;gr=1-a;x+=s*.12*a;r=30}
   if(c==='scratch'&&i){x=-.34;y=.62+.04*sin(t*24);Z=.30;gr=.5;yw=.6}
   if(c==='bow'||c==='paw'){const a=bump(0,1.6,u);if(!i){y+=.40*a;gr=1-a;ro=-.5*a+.35*sin(t*9)*a}}
   if(fall>0){const e=i?sm(.55,1,fall):sm(.1,.5,fall);y+=(.12-.55*e);Z-=.35*e;gr=1-e*.5}
   if(z>.02){y-=.40*z;Z-=.40*z;x*=1-.25*z}
   if(sink>.02)y+=.45*bump(0,.6,sink)-.9*sm(.5,1,sink);
   _v.set(x*k,y*k,Z*k);const f=1-Math.exp(-r*dt);h.p.lerp(_v,f);h.c=damp(h.c,gr,r,dt);h.r.x=damp(h.r.x,pt,r,dt);h.r.y=damp(h.r.y,yw,r,dt);h.r.z=damp(h.r.z,ro,r,dt);
   const gs=M.gz*h.p.z+M.gx*h.p.x;h.h.position.copy(h.p);h.h.position.y+=gs*(1-air);h.h.rotation.set(h.r.x,h.r.y,h.r.z,'YXZ');h.g.rotation.x=.55*h.c+(drum*max0(sin(t*8+i*1.2))*-.35*(i?1:0))*(idle?1:0);h.t.rotation.x=.55*h.c;const hs=cl(1.02-.98*sm(.55,1,z));h.h.scale.set(hs,hs,hs);
   /* the arm is whatever length it has to be */
   _s.set(s*.20*k,(.10+ey*.3)*k,.12*k).applyQuaternion(bd.quaternion).add(bd.position);_h.copy(h.h.position);_h.y+=.01*k;_c.copy(_s).add(_h).multiplyScalar(.5);_c.y+=(.16+.10*mg)*k*(1-z);_c.x+=s*.10*k;
   const seg=(q,a,e)=>{_v.copy(e).sub(a);const l=_v.length()||1e-4;q.position.copy(a);q.quaternion.setFromUnitVectors(UP,_v.multiplyScalar(1/l));q.scale.set(hs,l/ARM,hs)};seg(h.u,_s,_c);seg(h.f,_c,_h)}
 },
 face(P,f){const F=f.uFace.value,g=f.uGaze.value;if(F.z>.5||F.w>.5)return;if(wake)g.z=.7;else if(z<.3)F.x=Math.max(F.x,.34-.25*rn-.3*cl(P.angry))}}}
const max0=x=>x>0?x:0;

export const OHIO_ART_I={
RETCHLING(S){const fl='#594652',f2='#877080',hd='#dc7a6c',h2='#f0a898',wh='#f6f0e2',bk='#ecc25c',wg='#4a3a46',lg='#c8925a',gn='#a8c838';
 base(S,.21,{rig:'biped',iris:'#8a5a1e',step:.16,heavy:.6,smile:0,cross:.10,lash:'#3a1a20',top:1,habits:['bow','look','puff'],move:retchling});
 S.bone('ruff','body',[0,.545,.0]).bone('head','body',[0,.585,.015]).bone('tuft','head',[0,.94,.03]).bone('bill','head',[0,.728,.185]).bone('drop','head',[0,.668,.392]).bone('cheekL','head',[.112,.742,.150]).bone('spew','head',[0,.742,.260]).bone('pud','base',[0,.012,0]);
 S.bone('wingL','body',[.225,.44,-.02]).bone('foreL','wingL',[.275,.27,-.11]).leg('legL','body',[.085,.20,0],[.105,0,.015]);
 /* a ball of dust */
 S.skin({tris:460,cols:.03,shade:.34},[S.E('body',(x,y,z)=>mix(fl,f2,cl((z+.05)*3+(.40-y)*1.2)),[0,.335,-.015],[.245,.215,.235]),S.E('body',fl,[0,.47,-.02],[.185,.11,.175],{k:.08}),S.E('body',fl,[0,.30,-.22],[.10,.08,.09],{k:.06}),
  S.C('legL',f2,[.088,.20,0],[.098,.125,.008],.062,.036,{k:.03})]);
 for(const[y,n,l,w,r]of[[.20,8,.120,.115,1],[.30,9,.125,.125,2],[.41,8,.110,.120,3]])for(let i=0;i<n;i++){const a=(i+(r%2)*.5)/n*T,q=sin(i*4.1+r);S.stick('body',blade(l*(1+.2*q),w,{n:2,curl:-.6,tip:.35,cup:.10,th:.22,base:.8}),(X,Y)=>mix(cos(a)>.35?f2:fl,cos(a)>.35?'#a48c9a':f2,cl(Y/l)),{from:[0,y+.015*q,0],dir:[-sin(a),0,-cos(a)],grow:[sin(a)*.4,-1,cos(a)*.4],out:.34,sink:.018})}
 for(const x of[-.07,0,.07])fea(S,'body',[x*.6,.27,-.24],[x*2.4,-.25,-1],[1,0,0],.16,.10,fl,wg,{n:2});
 /* the ruff: starched */
 S.add('ruff',new THREE.TorusGeometry(.150,.050,5,14).rotateX(PI/2),(x,y)=>mix('#d8cdb8',wh,cl(.5+y*12)),{p:[0,.545,.0],s:[1.05,.9,1]});
 for(let i=0;i<13;i++){const a=(i+.5)/13*T,q=sin(i*2.7);fea(S,'ruff',[sin(a)*.130,.545,cos(a)*.125],[sin(a),.46+.10*q,cos(a)],[cos(a),0,-sin(a)],.165+.02*q,.105,'#e2d8c4',wh,{n:2,curl:.35,tip:.1,base:.9})}
 /* a head like a boiled egg with an opinion */
 const hc=(x,y,z)=>mix(mix('#b8505a',hd,cl((y-.62)*9)),h2,cl((y-.84)*6)*.7);
 S.skin({tris:600,cols:.02,shade:.30},[S.E('head',hc,[0,.815,.045],[.188,.160,.182]),S.C('head',hc,[0,.56,.0],[0,.72,.03],.082,.105,{k:.05}),S.E('head',hc,[.088,.888,.140],[.075,.030,.055],{k:.03,sym:1,rot:[.2,0,-.22]}),S.E('head','#c86058',[0,.768,.200],[.072,.062,.060],{k:.03}),S.E('head',hc,[.085,.752,.150],[.07,.045,.055],{k:.03,sym:1})],
  [S.mark([.095,.955,-.02],[.032,.03,.026],'#b85a50'),S.mark([.045,.965,-.08],[.020,.03,.018],'#b85a50'),S.mark([-.11,.93,-.06],[.028,.03,.034],'#b85a50'),S.mark([-.150,.90,.02],[.016,.03,.016],'#b85a50'),S.mark([.095,.772,.21],[.052,.020,.06],'#a8425a',{sym:1,soft:.03,a:.85})]);
 S.ribbon('head',[[-.075,.925],[0,.934],[.075,.925]],.0065,'#b8564e',{n:5});S.ribbon('head',[[-.055,.948],[0,.956],[.055,.948]],.0055,'#b8564e',{n:5});
 for(const y of[.612,.650])S.ribbon('head',[[-.07,y+.004],[0,y-.006],[.07,y+.004]],.006,'#a8424c',{n:4});
 /* the comb-over */
 for(const[z,h,e]of[[.05,.030,.0],[.02,.042,.01],[-.012,.034,-.008]])S.add('tuft',tube([[-.128,.905,z],[-.070,.962+h*.4,z+e],[.020,.974+h*.4,z],[.105,.950+h*.3,z-e],[.150,.945+h*1.5,z+.01]],[.0100,.0090,.0085,.0070,.0015],3,7),'#4a3440');
 /* the beak, and what is always on the end of it */
 S.skin({tris:220,cols:.02,shade:.22},[S.C('head',bk,[0,.786,.215],[0,.778,.320],.060,.050),S.C('head',(x,y)=>mix('#b87a30',bk,cl((y-.68)*13)),[0,.778,.320],[0,.692,.385],.050,.012,{k:.03})],[S.mark([.044,.800,.262],[.020,.011,.014],'#7a4a24',{sym:1})]);
 S.skin({tris:120,cols:.02,shade:.2},[S.E('bill',(x,y)=>y>.733?mix('#ff8a3a','#ff8a3a',0):mix('#c08a3a',bk,.6),[0,.722,.262],[.044,.023,.085])]);S.add('head',orb(.050,0),'#c83a2a',{p:[0,.746,.215],s:[1,.75,1.1],glow:.8});
 S.add('drop',new THREE.LatheGeometry([[0,.012],[.007,.0],[.017,-.026],[.019,-.040],[.012,-.054],[0,-.060]].map(q=>new THREE.Vector2(...q).multiplyScalar(1.15)),7).rotateX(0),(x,y)=>mix(gn,'#e4f88a',cl(.6+y*14)),{p:[0,.690,.390],glow:.35});
 S.add('cheekL',orb(.085,1),(x,y,z)=>mix('#93b848',hd,cl(.40-z*5)),{p:[.112,.742,.150],s:[1,.95,.9]});
 spew(S,'spew',[0,.742,.255],.86,.052);
 {const g=new THREE.CircleGeometry(.30,15).rotateX(-PI/2),v=g.attributes.position;for(let i=0;i<v.count;i++){const a=Math.atan2(v.getZ(i),v.getX(i)),q=1+.16*sin(a*3+1)+.10*sin(a*5);v.setXYZ(i,v.getX(i)*q,Math.hypot(v.getX(i),v.getZ(i))<.1?.022:0,v.getZ(i)*q)}g.computeVertexNormals();S.add('pud',g,(x,y,z)=>mix('#cfe85a','#8aa830',cl(Math.hypot(x,z)*3.6)),{p:[0,.012,0],glow:.12});for(const[x,z,c]of[[.08,.05,'#e8782a'],[-.11,.03,'#fff0c8'],[.0,-.12,'#e8782a'],[.15,-.07,gn]])S.add('pud',rock(.030,x*90+7|0,0,.2),c,{p:[x,.030,z],s:[1,.6,1]})}
 /* wings, folded behind the back */
 S.skin({tris:270,cols:.03,soft:.03,shade:.26},[S.C('wingL',wg,[.215,.435,-.02],[.270,.275,-.110],.062,.050),S.C('foreL',wg,[.270,.275,-.110],[.060,.272,-.275],.050,.034,{k:.012})]);
 for(const[u,l]of[[.10,.170],[.42,.165],[.74,.140]])fea(S,'foreL',[.275-.245*u,.262,-.11-.175*u],[-.12,-1,-.22],[-.81,0,-.58],l,.115,wg,'#6e5866',{n:2});
 for(const[a,l]of[[-.45,.130],[0,.150],[.45,.125]])fea(S,'foreL',[.075,.272,-.262],[-.85,a,-.45],[0,1,0],l,.062,wg,'#8a7080',{n:2});
 /* feet it has not grown into */
 S.add('legL',tube([[.098,.150,.008],[.105,.028,.012]],[.021,.018],6,1),lg);for(const[a,l]of[[-.55,.125],[.02,.145],[.60,.120],[3.1,.075]])S.add('legL',tube([[.105,.026,.012],[.105+sin(a)*l*.6,.030,.012+cos(a)*l*.6],[.105+sin(a)*l,.007,.012+cos(a)*l]],[.019,.020,.005],4,2),(x,y,z)=>Math.hypot(x-.105,z-.012)>l*.8?'#6a4a34':lg);
 S.eyes({p:[.088,.836,0],rx:.064,ry:.067,bulge:.24,lid:'#c0605a',dir:[-.12,0,-1]});S.sigil({b:'body',p:[0,.34,0],dir:[0,0,-1],r:.13})},

RETCHARD(S){const ct='#3b303e',c2='#5e4c62',c3='#7a6680',rd='#c8504a',hd='#de7a6a',wh='#f6f0e2',bk='#ecc25c',gd='#e8c050',lg='#c8925a',gn='#a8c838',vs='#6a3a52',ht='#2e2633';
 base(S,.27,{rig:'biped',lay:.15,iris:'#8a5a1e',step:.30,heavy:1,smile:0,cross:.08,lash:'#3a1a20',habits:['look','bow','dim'],move:retchard});
 S.bone('chest','body',[0,.44,-.02]).bone('ruff','chest',[0,.605,-.015]).bone('n1','chest',[0,.600,-.025]).bone('n2','n1',[0,.690,-.060]).bone('n3','n2',[0,.785,-.050]).bone('n4','n3',[0,.855,.010]).bone('head','n4',[0,.870,.085]);
 S.bone('lump1','n1',[0,.655,-.044]).bone('lump2','n2',[0,.745,-.056]).bone('lump3','n3',[0,.828,-.016]);
 S.bone('hat','head',[0,.925,.105]).bone('bill','head',[0,.815,.195]).bone('drop','head',[0,.735,.355]).bone('spew','head',[0,.825,.24]).bone('watch','chest',[.062,.405,.128]).bone('cover','watch',[.062,.433,.142]).bone('tailL','body',[.05,.40,-.105]);
 S.bone('wingL','chest',[.135,.548,-.02]).bone('foreL','wingL',[.205,.392,.03]).leg('legL','body',[.060,.255,-.01],[.075,0,.03],[.068,.135,-.030]);
 /* the coat, and a good waistcoat under it */
 const cc=(x,y,z)=>mix(c2,ct,cl((y-.2)*2.4+.1));
 S.skin({tris:560,cols:.02,shade:.30},[S.E('chest',cc,[0,.505,-.030],[.125,.115,.110]),S.E('body',cc,[0,.36,-.020],[.120,.155,.115],{k:.05}),S.E('chest',ct,[.100,.560,-.030],[.070,.052,.070],{k:.04,sym:1}),S.E('chest',ct,[0,.560,-.085],[.090,.075,.065],{k:.05}),S.C('legL','#6a5a68',[.060,.255,-.01],[.066,.175,-.024],.048,.030,{k:.03})],
  [S.cut((x,y,z)=>Math.max(abs(x)-(.030+(.585-y)*.16),-z,y-.585,.225-y),vs),S.cut((x,y,z)=>Math.max(abs(x)-(.62-y)*.30,-z,y-.60,.545-y),wh)]);
 for(const y of[.505,.455,.355,.310])S.stick('chest',orb(.0115,0),gd,{from:[0,y,0],dir:[0,0,-1],sink:.002});
 /* tails to the ground */
 S.skin({tris:280,cols:.03,shade:.24},[S.C('tailL',cc,[.050,.390,-.095],[.066,.180,-.150],.070,.062),S.C('tailL',cc,[.066,.180,-.150],[.076,.075,-.205],.062,.030,{k:.03})]);
 for(const[x,y,z,l,w,q]of[[.020,.20,-.185,.200,.080,-.1],[.066,.20,-.195,.215,.085,.05],[.112,.21,-.165,.190,.080,.22],[.045,.31,-.170,.170,.090,0],[.100,.32,-.140,.170,.085,.1]])fea(S,'tailL',[x,y,z],[q,-1,-.30],[1,0,.2*x*5],l,w,ct,y<.25?c3:c2,{n:2,sym:0});
 /* sleeves: long feathers hung from a long arm, and three for a hand */
 S.skin({tris:300,cols:.03,soft:.03,shade:.24},[S.C('wingL',ct,[.128,.555,-.02],[.205,.392,.03],.052,.046),S.C('foreL',ct,[.205,.392,.03],[.045,.350,.150],.045,.032,{k:.012})]);
 {const D=[-.80,-.20,.57];for(const[u,l,w]of[[.02,.270,.095],[.28,.285,.095],[.54,.255,.090],[.78,.200,.080]])fea(S,'foreL',[.208-.185*u,.385-.045*u,.028+.135*u],[.06-.10*u,-1,.05],D,l,w,ct,c3,{n:2});for(const[a,l]of[[-.42,.105],[-.05,.125],[.32,.100]])fea(S,'foreL',[.060,.352,.142],[-.80,-.32+a,.42],[0,1,0],l,.052,c2,'#a890a8',{n:2})}
 for(const[u,l]of[[.35,.150],[.8,.170]])fea(S,'wingL',[.135+.075*u,.535-.150*u,-.03+.04*u],[.25,-1,-.35],[.3,0,1],l,.110,ct,c2,{n:2});
 /* the ruff */
 S.add('ruff',new THREE.TorusGeometry(.078,.036,5,12).rotateX(PI/2+.16),(x,y)=>mix('#d8cdb8',wh,cl(.5+y*14)),{p:[0,.604,-.010]});
 for(let i=0;i<13;i++){const a=(i+.5)/13*T,q=sin(i*2.7);fea(S,'ruff',[sin(a)*.068,.604-.012*cos(a),-.010+cos(a)*.066],[sin(a),.50+.12*q-.16*cos(a),cos(a)],[cos(a),0,-sin(a)],.108+.012*q,.066,'#e2d8c4',wh,{n:2,curl:.4,tip:.1,base:.9})}
 /* the neck: a question */
 const nc=(x,y,z)=>mix(mix('#a83238',rd,cl((z+.09)*9+.2)),hd,cl((y-.80)*8)*.7);
 S.skin({tris:380,cols:.02,soft:.045,shade:.26},[S.C('n1',nc,[0,.590,-.025],[0,.690,-.060],.047,.038),S.C('n2',nc,[0,.690,-.060],[0,.785,-.050],.038,.036,{k:.015}),S.C('n3',nc,[0,.785,-.050],[0,.855,.010],.036,.038,{k:.015}),S.C('n4',nc,[0,.855,.010],[0,.872,.085],.038,.050,{k:.02})]);
 for(const[b,p]of[['lump1',[0,.650,-.040]],['lump2',[0,.742,-.054]],['lump3',[0,.826,-.014]]])S.add(b,orb(.036,1),b==='lump3'?'#c8b050':'#d05a48',{p,s:[1,1.05,1]});
 S.add('n4',tube([[0,.835,.050],[.004,.790,.062],[0,.760,.058]],[.018,.020,.004],5,3),'#b83a3c',{wave:(x,y)=>-(0-y+.0)*.0});
 /* the head */
 const hc=(x,y,z)=>mix('#c05a54',hd,cl((y-.80)*16));
 S.skin({tris:560,cols:.02,shade:.30},[S.E('head',hc,[0,.872,.110],[.088,.074,.092]),S.E('head',hc,[.044,.908,.165],[.042,.016,.032],{k:.02,sym:1,rot:[.2,0,-.28]}),S.E('head','#c86058',[0,.848,.188],[.040,.034,.034],{k:.02}),S.E('head',hc,[.044,.835,.155],[.036,.026,.034],{k:.02,sym:1})],
  [S.mark([.046,.848,.19],[.028,.010,.04],'#a03a54',{sym:1,soft:.02,a:.9}),S.mark([.086,.895,.06],[.014,.016,.014],'#b85a50',{sym:1})]);
 S.skin({tris:200,cols:.02,shade:.2},[S.C('head',bk,[0,.858,.200],[0,.852,.282],.034,.029),S.C('head',(x,y)=>mix('#b87a30',bk,cl((y-.76)*18)),[0,.852,.282],[0,.770,.345],.029,.007,{k:.03})],[S.mark([.026,.866,.226],[.012,.007,.010],'#7a4a24',{sym:1})]);
 S.skin({tris:100,cols:.02,shade:.2},[S.E('bill',(x,y)=>y>.822?mix('#ff8a3a','#ff8a3a',0):mix('#c08a3a',bk,.6),[0,.815,.236],[.025,.013,.056])]);S.add('head',orb(.030,0),'#c83a2a',{p:[0,.832,.205],s:[1,.8,1.1],glow:.8});
 S.add('drop',new THREE.LatheGeometry([[0,.010],[.004,0],[.010,-.016],[.011,-.025],[.007,-.033],[0,-.037]].map(q=>new THREE.Vector2(...q)),6),(x,y)=>mix(gn,'#e4f88a',cl(.6+y*20)),{p:[0,.768,.348],glow:.35});
 spew(S,'spew',[0,.832,.235],.78,.037);
 /* the hat, and what is tied round it */
 S.add('hat',new THREE.LatheGeometry([[.052,.004],[.110,.010],[.116,.018],[.108,.024],[.062,.022],[.060,.080],[.063,.140],[.069,.205],[.062,.214],[0,.208]].map(q=>new THREE.Vector2(...q)),12),(x,y)=>y>.019&&y<.05?ht:mix(ht,'#55485e',cl(y*3)),{p:[0,.925,.095],r:[-.10,0,.03]});
 S.add('hat',new THREE.CylinderGeometry(.0655,.0645,.040,12,1,true),'#8a6a9c',{p:[0,.967,.091],r:[-.10,0,.03]});for(const[q,l]of[[.35,.215],[-.25,.180]])fea(S,'hat',[q*.05,.970,.030],[q*.5,-1,-.55],[1,0,q],l,.040,'#8a6a9c','#5a4468',{n:3,curl:-.6,tip:0,base:1,cup:.04,wave:.10});
 /* he is on time */
 S.add('watch',new THREE.CylinderGeometry(.031,.031,.013,10).rotateX(PI/2),(x,y,z)=>Math.hypot(x,y)<.024&&z<0?'#fffaf0':gd,{p:[.062,.400,.132]});S.add('watch',new THREE.TorusGeometry(.010,.0035,4,8),gd,{p:[.062,.440,.132]});S.add('cover',new THREE.CylinderGeometry(.030,.031,.005,10).rotateX(PI/2),(x,y)=>Math.hypot(x,y)<.012?'#fff0a0':gd,{p:[.062,.400,.143]});
 {const L=[];for(let i=0;i<=6;i++){const u=i/6;L.push([-.052+.112*u,.462-.022*u-.045*sin(u*PI)*(1-.2*u),.105+.028*u+.012*sin(u*PI)])}S.add('chest',tube(L,[.0062],4,8),(x)=>sin(x*320)>0?gd:'#b8902c',{weights:x=>{const w=cl((x+.052)/.112);return[['chest',1-w],['watch',w]]}})}
 /* two legs nobody was meant to see */
 S.add('legL',tube([[.062,.215,-.016],[.068,.135,-.030]],[.018,.013],6,1),lg);S.add('shinL',orb(.0165,0),lg,{p:[.068,.135,-.030]});S.add('shinL',tube([[.068,.135,-.030],[.075,.018,.028]],[.013,.012],6,1),lg);for(const[a,l]of[[-.45,.085],[.04,.100],[.55,.082],[3.1,.055]])S.add('shinL',tube([[.075,.020,.030],[.075+sin(a)*l*.6,.022,.030+cos(a)*l*.6],[.075+sin(a)*l,.005,.030+cos(a)*l]],[.013,.013,.004],5,2),(x,y,z)=>Math.hypot(x-.075,z-.03)>l*.8?'#6a4a34':lg);
 S.eyes({p:[.043,.878,0],rx:.036,ry:.036,bulge:.26,lid:'#bc5a56',dir:[-.12,0,-1]});S.sigil({b:'chest',p:[0,.50,0],dir:[0,0,-1],r:.09})},

ABYSMAL(S){const as='#575a66',as2='#434550',gr='#8b7358',hl='#0b0a10',yl='#f6c52c',kb='#b4b0a4',kd='#8e8a80',og='#f07830',wd='#b8864a',dk='#15131c';
 base(S,0,{rig:'pad',iris:'#d89a20',lash:'#0b0a10',step:.72,smile:0,cross:0,top:1.15,heavy:1,habits:['puff','look'],move:abysmal});
 S.bone('head','body',[0,.10,-.02]).bone('barrow','body',[.72,.20,.05]).bone('man','body',[.62,.16,.34]);
 SLABS.forEach((s,i)=>{const a=s[0]/180*PI;S.bone('slab'+i,'body',[sin(a)*HINGE,HY,cos(a)*HINGE])});{const a=221/180*PI;S.bone('cone','slab2',[sin(a)*HINGE,HY+.72,cos(a)*HINGE])}
 for(const[q,s]of[['A',1],['B',-1]])S.bone('up'+q,'base',[s*.20,.05,.12]).bone('fo'+q,'base',[s*.40,.05,.40]).bone('hand'+q,'base',[s*.58,.30,.86]).bone('fing'+q,'hand'+q,[s*.58,.325,.965]).bone('tip'+q,'fing'+q,[s*.58,.325,1.125]);
 /* the ring */
 const pf=[[.78,-.05],[1.10,-.05],[1.30,.0],[1.27,.07],[1.12,.165],[.99,.215],[.89,.205],[.84,.12],[.79,.045]],n=pf.length,wob=a=>1+.030*sin(a*3+.6)+.030*sin(a*5+2)+.022*sin(a*9+1.1)+.014*sin(a*17);
 const ring=(x,y,z)=>{const a=Math.atan2(x,z),u=Math.hypot(x,z)/wob(a),v=y+.014*sin(a*6+1);let best=1e9,s=1;for(let i=0;i<n;i++){const A=pf[(i+n-1)%n],B=pf[i],ex=B[0]-A[0],ey=B[1]-A[1],wx=u-A[0],wy=v-A[1],k=cl((wx*ex+wy*ey)/(ex*ex+ey*ey||1e-9)),dx=wx-ex*k,dy=wy-ey*k;best=Math.min(best,dx*dx+dy*dy);const c1=v>=A[1],c2=v<B[1],c3=ex*wy>ey*wx;if((c1&&c2&&c3)||(!c1&&!c2&&!c3))s=-s}return s*Math.sqrt(best)};
 const Rr=(x,z)=>Math.hypot(x,z)/wob(Math.atan2(x,z));
 S.skin({tris:1250,cols:.03,shade:.28},[S._p('body',(x,y,z)=>mix(as2,as,cl(y*5)),()=>({lo:[-1.42,-.08,-1.42],hi:[1.42,.27,1.42],c:[0,.1,0],d:ring}),{k:.001})],
  [S.cut((x,y,z)=>Math.max(Rr(x,z)-.93,.01-y,y-.23),gr),S.cut((x,y,z)=>Math.max(Rr(x,z)-.845,.0-y,y-.20),hl),S.cut((x,y,z)=>Math.max(Rr(x,z)-1.17-.05*sin(Math.atan2(x,z)*5),y+.02),'#6e5338'),S.cut((x,y,z)=>Math.max(abs(x+.02*sin(z*21))-.115,.93-Rr(x,z),.0-y),yl)]);
 for(const[p,w]of[[[[.42,0,.93],[.50,0,1.02],[.46,0,1.12],[.56,0,1.24]],.017],[[[-.36,0,.98],[-.44,0,1.08],[-.40,0,1.20]],.015],[[[1.0,0,.16],[1.10,0,.10],[1.24,0,.18]],.017],[[[-1.0,0,.20],[-1.12,0,.26],[-1.24,0,.18]],.016],[[[.30,0,-1.0],[.36,0,-1.12],[.30,0,-1.24]],.016]])S.ribbon('body',p,w,'#1a1922',{dir:[0,-1,0]});
 [[.75,.085],[2.0,.10],[-.9,.09],[-2.0,.095],[2.95,.075],[-.25,.06]].forEach(([a,q],i)=>S.add('body',rock(q,i*3+2,0,.28),i%2?'#8f93a0':as2,{p:[sin(a)*1.22,.075,cos(a)*1.22],s:[1.1,.75,1]}));
 S.add('body',new THREE.CylinderGeometry(.90,.90,.05,18),(x,y)=>y>0?hl:'#6e5338',{p:[0,.02,0]});
 /* slabs of road, stood on end */
 SLABS.forEach(([deg,L,w,t,line],i)=>{const a=deg/180*PI,q=sin(i*3.7),pt=[[-w*.46,-.05],[w*.46,-.05],[w*.50,L*.52],[w*(.36+.05*q),L*.86],[w*.08,L*(.90-.04*q)],[-w*.14,L],[-w*.40,L*(.78+.08*q)],[-w*.53,L*.42]],m=(z=0,x=0,y=0)=>new THREE.Matrix4().makeTranslation(sin(a)*HINGE,HY,cos(a)*HINGE).multiply(new THREE.Matrix4().makeRotationY(a)).multiply(new THREE.Matrix4().makeTranslation(x,y,z));
  S.add('slab'+i,cutout(pt,.085,.016),(x,y,z)=>z>.03?mix(as2,'#6a6d7a',cl(y/L)):z<-.03?mix('#82715e','#585a66',cl(y/L*1.35-.12)):mix('#6a5a50',as2,cl(y/L*2)),{m:m()});
  if(line)S.add('slab'+i,cutout([[-.105,-.03],[.105,-.03],[.105,L*.80],[.02,L*.86],[-.06,L*.80],[-.105,L*.88]],.012,.003),yl,{m:m(.062)});
  if(L>.4)S.add('slab'+i,tube([[w*.12*q,L*.72,0],[w*.12*q+.03,L+.12,.01],[w*.12*q+.11,L+.21,.03]],[.012,.011,.009],4,3),'#a85a34',{m:m()})});
 /* the hat */
 {const a=221/180*PI,p=[sin(a)*HINGE,HY+.72,cos(a)*HINGE];S.add('cone',block(.30,.035,.30,.010),'#3a3440',{p:[p[0],p[1]+.018,p[2]]});S.add('cone',new THREE.LatheGeometry([[.118,.03],[.094,.12],[.070,.205],[.047,.285],[.026,.36],[.012,.366],[0,.366]].map(v=>new THREE.Vector2(...v)),12),og,{p});for(const[y,h,r]of[[.125,.055,.0945],[.235,.045,.0640]])S.add('cone',new THREE.CylinderGeometry(r-h*.27,r,h,12,1,true),'#fff6ea',{p:[p[0],p[1]+y+h/2,p[2]]})}
 /* it, as far as anybody has seen */
 const flat=(x,y)=>.0-y,hc='#201c2a';S.skin({tris:330,cols:.02,shade:.2},[S._p('head',hc,()=>{const E={lo:[-.5,-.01,-.45],hi:[.5,.46,.42],c:[0,.12,0],d:(x,y,z)=>{const a=x/.47,b2=(y-.08)/.33,c=(z+.03)/.40,k0=Math.hypot(a,b2,c),k1=Math.hypot(a/.47,b2/.33,c/.40);return Math.max(k1<1e-6?-.3:k0*(k0-1)/k1,flat(x,y))}};return E},{k:.001}),S.E('head',hc,[.190,.375,.12],[.165,.160,.150],{k:.05,sym:1})]);
 S.eyes({p:[.195,.375,0],rx:.130,ry:.130,bulge:.30,lid:'#3a3346',dir:[-.06,-.10,-1]});
 /* hands made of kerb */
 const kc=(x,y,z)=>mix(kd,'#cfcabc',cl(.5+y*5+.25*sin(x*40+z*31)));
 for(const[q,s]of[['A',1],['B',-1]]){const X=s*.58,c=(x,y,z)=>q==='B'&&z>.02?mix('#d8a838',yl,cl(.5+.5*sin(x*70+y*50))):kc(x,y,z);
  S.add('up'+q,tube([[s*.20,.05,.12],[s*.20,.57,.12]],[.125,.095],7,1),dk);S.add('fo'+q,tube([[s*.40,.05,.40],[s*.40,.57,.40]],[.095,.080],7,1),dk);S.add('fo'+q,orb(.095,0),dk,{p:[s*.40,.05,.40]});
  S.add('hand'+q,block(.30,.135,.25,.028),kc,{p:[X,.33,.845]});S.add('hand'+q,block(.105,.105,.19,.022),kc,{p:[X-s*.185,.318,.90],r:[.25,-s*.55,0]});
  for(const i of[-1,0,1]){S.add('fing'+q,block(.092,.115,.170,.020),kc,{p:[X+i*.103,.325+.006*(1-abs(i)),1.040],r:[0,i*.05,0]});S.add('tip'+q,block(.088,.105,.145,.022),c,{p:[X+i*.108,.322,1.185]})}}
 /* somebody was going to fix it */
 const H0=[.30,.05,-.02],tu=(p,r,c,m=6)=>S.add('barrow',tube(p,r,m,p.length>2?5:1),c);for(const d of[-.135,.135]){tu([[.42,.06,.02+d],[.86,.36,.05+d],[1.22,.50,.06+d]],[.026,.025,.024],wd);tu([[1.12,.47,.058+d],[1.36,.545,.065+d]],[.036,.034],'#c8382e',5);tu([[.86,.36,.05+d],[.95,.66,.05+d*1.1]],[.018,.016],'#7a8494',5)}
 tu([[.95,.665,-.10],[.95,.665,.20]],[.017,.017],'#7a8494',5);S.add('barrow',cutout([[-.24,-.02],[.24,-.02],[.19,.22],[-.19,.22]],.10,.02),(x,y)=>mix('#2f6a5a','#58a088',cl(y*4)),{p:[.62,.10,.035],r:[0,PI/2,-.35]});
 /* so is the man */
 S.add('man',tube([[.62,-.12,.34],[.62,.20,.34]],[.052,.050],6,1),(x,y)=>y>.09&&y<.16?'#f4f0a0':'#ff7a2a');S.add('man',tube([[.62,.06,.34],[.62,.10,.34]],[.056,.056],6,1),'#f4f0a0');S.add('man',block(.115,.125,.062,.018),'#e8d8a0',{p:[.62,.262,.34]});for(const[x,l,r]of[[-.036,.10,.12],[0,.115,0],[.036,.10,-.12]])S.add('man',new THREE.BoxGeometry(.034,l,.040),'#e8d8a0',{p:[.62+x,.322+l/2-.01,.34],r:[0,0,r]});S.add('man',new THREE.BoxGeometry(.036,.095,.040),'#e8d8a0',{p:[.62-.078,.290,.34],r:[0,0,.75]});
 S.sigil({b:'body',p:[0,.2,-1.1],dir:[0,-1,0],r:.14})}};
