/* Three more from Northeast Ohio: FLAMINGONE (the lawn flamingo that is definitely not alive), HAGWASH (the storm hag of the lake), SOURPUFF (the
   cat that died and was not told). Data: core/species-ohio-e.js. Design: docs/OHIO.md A4, A5.
   Each has a way of moving of its own: opt.move(rig) gives {pose(P),face(P,uniforms),foot(F,leg)}; creatures-anim.js calls pose after its own
   pose, foot once per leg when it has decided where that foot goes, and face last. Nothing is allocated per frame. */
import {THREE,damp} from '../core/kit.js';
import {mix,col,tube,blade,block,orb} from './creatures-geo.js';
import {T,base,cutout,quad} from './creatures-species.js';
const sin=Math.sin,cos=Math.cos,abs=Math.abs,PI=Math.PI,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},bump=(a,b,x)=>x<=a||x>=b?0:sin((x-a)/(b-a)*PI);
const slab=(x,y,z)=>new THREE.BoxGeometry(x,y,z);

/* ---------- FLAMINGONE: it is a statue. Then it is a statue somewhere else ---------- */
/* poses it can be caught in: five neck joints and the head (forward is +), head turn and tilt, leg it holds up (1 left, -1 right), body tip */
const CAUGHT=[[0,0,0,0,0,0,0,0,1,0],[-.30,-.25,.35,.45,.30,-.15,.9,0,-1,-.08],[.55,.45,.10,-.45,-.50,-.05,-.5,.35,1,.16],[-.45,.30,.35,-.25,-.10,.10,-1.15,-.25,0,-.05],[.05,-.30,-.30,-.10,.0,.55,.35,.5,-1,.0]];
/* face down in the lawn */
const DOWN=[.50,.40,.08,-.22,-.16,-.16];
function flamingone(R){const b=R.b,k=R.k,bd=b('body'),hd=b('head'),bs=b('base'),bl=b('bill'),aL=b('armL'),aR=b('armR'),fL=b('footL'),fR=b('footR'),N=[1,2,3,4,5].map(i=>b('n'+i)),Y0=bd.position.y,X=new Float32Array(6),W=new Float32Array(6);
 let n=0,wait=2+R.c.seed*.3,up=0,hy=0,hz=0,tip=0,bx=0,vx=0,bz=0,vz=0,was=0,dn=0,sit=0,fly=0,last=null,kick=0,run=0,wk=0,ph=0,hop=0;
 return{t:0,dt:0,pose(P){const M=this,dt=M.dt,t=M.t,c=M.clip,ct=M.ct;run=M.run*M.mg;wk=M.mg*(1-M.run);ph=M.ph;hop=c==='happy'?1:0;
  const free=!c||c==='look'||c==='tilt'||c==='hush',still=free&&M.mg<.08&&M.air<.1&&M.swim<.1;
  /* a new pose every few seconds, all at once, and never a hair in between. c.still=true holds it, c.still=false lets it go right away */
  if(still){wait-=dt;if(R.c.still===true)wait=Math.max(wait,.05);else if(R.c.still===false){wait=0;R.c.still=undefined}if(wait<=0||(c==='tilt'&&last!==c)){n=(n+1+((t*7.3)|0)%(CAUGHT.length-1))%CAUGHT.length;wait=2.6+((t*3.77)%1)*4.5;vz+=1.1*(n%2?1:-1);vx+=.8}}
  /* it stops dead, and the wires go on without it */
  if(was>.35&&M.mg<.35){vz+=3.4;wait=1.6}was=M.mg;if(c==='hurt'&&last!=='hurt'){vx+=7;vz-=5}last=c;
  vx+=(-bx*420-vx*4.2)*dt;bx+=vx*dt;vz+=(-bz*420-vz*4.2)*dt;bz+=vz*dt;
  const zz=c==='sleep'?1:0,q=CAUGHT[n],w=still&&!zz?1:0,cu=c==='curl'?1:0;dn=damp(dn,zz?1:c==='eat'?cl(P.hp/.72)*.92:c==='dig'||c==='sniff'?cl(P.hp*1.5)*.8:0,zz?4:14,dt);sit=damp(sit,cu?1:cl(P.crouch*(1-zz)*(c?1:0))*.6,9,dt);fly=damp(fly,M.air,8,dt);
  up=damp(up,w?q[8]:0,26,dt);hy=damp(hy,w?q[6]:0,30,dt);hz=damp(hz,w?q[7]:0,30,dt);tip=damp(tip,w?q[9]:0,30,dt);
  for(let i=0;i<6;i++)W[i]=w?q[i]:0;
  let sway=0,wv=0,flap=0,snap=30;
  if(wk>.05&&!c){/* the walk: a statue being carried by its own legs. Only the neck keeps count */const s=Math.tanh(4*sin(ph*2+.6))*wk;W[0]+=.26*s;W[1]+=.20*s;W[2]-=.05*s;W[3]-=.28*s;W[4]-=.12*s;W[5]+=.02}
  if(run>.02){/* the run: neck out like a spear, everything else after it */W[0]+=.86*run;W[1]+=.42*run;W[2]+=.10*run;W[3]+=-.05*run;W[4]-=.30*run;W[5]-=.92*run;sway=.10*run}
  if(c==='attack'){const a=bump(0,.40,ct/.55),h=bump(.26,.80,ct/.55);W[0]+=-.75*a+.95*h;W[1]+=-.55*a+.65*h;W[2]+=.9*a+.15*h;W[3]+=.7*a-.35*h;W[4]+=.1*a-.35*h;W[5]+=-.2*a-.55*h;snap=60}
  else if(c==='strong'){/* LOOK AWAY: nothing here, officer. Then it has already happened */const u=ct/.95,a=u<.36?1:0,h=u>=.36&&u<.80?1:0;if(a){W[1]=-.2;W[2]=.2;hy=1.35;up=1}if(h){W[0]=.95;W[1]=.55;W[2]=.10;W[3]=-.25;W[4]=-.35;W[5]=-.70;hy=0;up=0}bs.position.z=(h?.42:a?-.02:P.fwd*.4);bd.rotation.x=h?.34:0;snap=90}
  else if(c==='windup'){W[0]=-.75;W[1]=-.55;W[2]=.95;W[3]=.75;W[4]=.15;W[5]=-.25;up=.8}
  else if(c==='roar'){const r=cl(P.mouth);W[0]=-.42*r;W[1]=-.60*r;W[2]=-.05;W[3]=.55*r;W[4]=.25*r;W[5]=-.42*r;flap=r;wv=.05*r*sin(t*46)}
  else if(c==='notice'){W[0]=-.35;W[1]=-.5;W[2]=.1;W[3]=.5;W[4]=.2;W[5]=0}
  else if(c==='happy'||c==='cuddle'){for(let i=0;i<5;i++)W[i]+=.16*sin(t*13-i*.9);flap=.6}
  else if(c==='hopspin'||c==='stretch'){const a=c==='stretch'?cl(P.arm):.6;W[0]-=.3*a;W[1]-=.55*a;W[3]+=.5*a;W[4]+=.2*a;W[5]-=.35*a;flap=.7*a}
  else if(c==='hurt')wv=.24*sin(t*58)*(1-sm(0,.4,ct));
  else if(!free&&!zz&&!cu){const h=P.hp+M.lp*.6;W[0]+=h*.35+P.ht*.55-P.lift*.3;W[1]+=h*.25+P.ht*.35-P.lift*.3;W[3]+=-P.ht*.45+P.lift*.4;W[4]+=-P.ht*.2;W[5]+=h*.4-P.ht*.3}
  if(fly>.02){W[0]+=.5*fly;W[1]+=.3*fly;W[4]-=.2*fly;W[5]-=.6*fly;flap=Math.max(flap,fly*(.5+.5*sin(t*19)))}
  for(let i=0;i<6;i++){let v=W[i];v+=(DOWN[i]-v)*dn;if(sit>.01)v+=([-.55,-.75,-.95,-.55,.35,1.5][i]-v)*sit*(cu?1:0);X[i]=damp(X[i],v,snap,dt)}
  /* it follows you with the eyes. The head comes after, in jerks */
  const ly=M.ly+P.hy,st=Math.round(cl(ly/.62,-2,2))*.45*(1-dn);
  for(let i=0;i<5;i++){N[i].rotation.set(X[i],(hy*.10+st*.10),wv*(i%2?-.6:1)+(c==='happy'||c==='cuddle'?.30*sin(t*13-i*1.1):0)+P.hr*.12+run*.06*sin(ph-i))}
  hd.rotation.order='YXZ';hd.rotation.set(X[5]+(1-dn)*.06*run*sin(ph*2),hy*.5+st*.6,hz*.6+P.hr*.5+(c==='happy'?.3*sin(t*13):0));hd.position.z=hd.position.z;
  /* plastic does not breathe and does not give */
  const g=c?.35:.12;bd.scale.set(1+(bd.scale.x-1)*g,1+(bd.scale.y-1)*g,1+(bd.scale.z-1)*g);
  if(!P.fall){if(!c)bd.rotation.x=run*.30+wk*.02;bd.rotation.x+=tip+bz+dn*(.80+(zz?.02*sin(t*1.6):0))+.30*fly;bd.rotation.z+=bx-up*.05;bd.rotation.z*=c?1:.6;bd.position.z+=bz*.30*k+dn*.06*k;bd.position.x+=(up*.055-bx*.30)*k;bd.position.y=Y0+Math.min(0,M.up)-sit*.30*k-dn*.05*k-abs(bz)*.02*k+run*.02*k*sin(ph*2);hd.position.z+=0}
  else{const f=P.fall;bd.rotation.x=0;bd.position.y=Y0;bs.position.y+=f*.05;for(let i=0;i<5;i++)N[i].rotation.set(.1*f*sin(t*40)*(1-f),0,.05*(1-f)*sin(t*50));hd.rotation.set(0,0,0)}
  const j=.10*sin(t*2)*0+flap*(.95+.35*sin(t*30))+run*(.35+.25*sin(ph*2))+(c==='hurt'?.6:0);aL.rotation.set(-.10*flap,0,j);aR.rotation.set(-.10*flap,0,-j);
  const honk=c==='roar'||c==='hurt'?P.mouth:c==='notice'?bump(.05,.4,ct)*.9:cl(P.mouth)*(c==='attack'||c==='strong'?.7:.9);bl.rotation.x=.55*honk+run*.10*(1+sin(ph*2));kick=up},
 foot(F,L,lift){const s=L.left?1:-1,f=L.left?fL:fR,h=cl(kick*s),g=lift*2.2;let y=F.y,z=F.z,rx=0;
  y+=lift*(1.0*wk+1.1*run);z+=lift*.35*wk-lift*.9*run;rx=lift*(5*wk+6*run)/k;
  if(hop){const a=Math.max(0,sin(this.t*13+(s>0?0:PI)));y+=a*.16*k;z+=a*.20*k;rx-=a*.9}
  if(h>.01){y+=.215*k*h;z-=.055*k*h;F.x-=s*.035*k*h;rx+=.85*h}
  if(fly>.02){y+=(.28*k-y)*fly*.7;z-=.34*k*fly;rx+=1.2*fly}
  if(sit>.01)F.x+=s*.03*sit*k;
  F.y=y;F.z=z;f.position.copy(F);f.rotation.set(rx,s*.12,0)},
 /* painted on, so they never shut */
 face(P,f){const F=f.uFace.value,g=f.uGaze.value,M=this,c=M.clip;F.x=0;F.z=0;F.w=0;F.y=M.dark>.5?P.angry*.85:0;g.x=cl((M.ly+P.hy)*.42,-.30,.30);g.y=cl(-M.lp*.35,-.2,.2);g.z=c==='hurt'||c==='faint'||c==='notice'?.42:c==='happy'?1.15:P.angry>.4?.55:.72;if(c==='hurt'||c==='faint'){g.x=.16*cos(M.ct*22)*(1-sm(.6,1,M.ct));g.y=.16*sin(M.ct*22)*(1-sm(.6,1,M.ct))}if(dn>.5){g.y=-.24;g.x=0}f.uMouth.value.x=0}}}

/* ---------- HAGWASH: the arms do the walking, the weed comes along ---------- */
function hagwash(R){const b=R.b,k=R.k,bs=b('base'),bd=b('body'),tp=b('top'),hd=b('head'),jw=b('jaw'),sk=b('skirt'),bn=b('bun'),bo=b('bob'),fi=b('fish'),H=[b('handL'),b('handR')],W=[b('webL'),b('webR')],Y0=bd.position.y;
 const g=[0,1].map(()=>({x:0,y:0,z:0,r:0,w:0,on:0,X:0,Y:0,Z:0,Rr:0})),to=(i,x,y,z,r=0,w=1)=>{const q=g[i];q.X=(i?-x:x)*k;q.Y=y*k;q.Z=z*k;q.Rr=r;q.on=w};let sl=0,ft=0,run=0,sag=0,va=0,sy=0,vy=0,jaw=0,sing=0,rise=0,cu=0,inh=0;
 return{t:0,dt:0,pose(P){const M=this,dt=M.dt,t=M.t,c=M.clip,ct=M.ct,ph=M.ph,mg=M.mg*(1-M.swim),wk=mg*(1-M.run);run=mg*M.run;const fs=c==='strong'||c==='attack'||c==='hurt'||c==='notice'?30:13;
  g[0].on=g[1].on=0;sl=damp(sl,c==='sleep'?1:0,3.5,dt);cu=damp(cu,c==='curl'?1:0,7,dt);ft=c==='faint'?damp(ft,sm(.12,.5,ct/1.15),14,dt):damp(ft,0,10,dt);
  let J=P.mouth*.55,hx=P.hp*.6+M.lp*.45,hz=P.hr,hy=(P.hy+M.ly)*.7,lean=0,S1=1,ty=0,aria=0;
  if(c==='scratch'){/* combing, top to bottom, with one claw, humming */const u=(t*.75)%1,y=.92-.42*sm(0,.8,u);to(1,.25+.05*sin(u*PI),y,.22,-.9-.5*u,P.scr);hz=-.30*P.scr;hx+=.05;J=.12*P.scr*(.6+.4*sin(t*5));aria=.3*P.scr}
  if(c==='stretch'||c==='howl'){/* the aria. One hand on the heart, one for the balcony */const a=c==='stretch'?bump(0,1,ct/1.9):sm(0,.25,ct/2.3)*(1-sm(.82,1,ct/2.3)),A=cl(a*1.5);to(0,.06,.50,.32,-.9,A);to(1,.52,.98+.03*sin(t*7),.26,-2.0,A);hx=-.42*A;hz=.10*sin(t*1.7)*A;J=A*(.62+.06*sin(t*34));aria=A;ty=.02*A}
  if(run>.05&&!c){/* hitches up the lot and goes */for(let i=0;i<2;i++){const s=sin(ph*2+i*2.2);to(i,.56+.08*s,1.16+.09*cos(ph*2+i*2.2),.16+.10*s,-2.7+.5*s,cl(run*1.6))}J=Math.max(J,(.35+.15*sin(ph*2))*run);lean=.16*run;ty=.085*run}
  if(c==='attack'){const u=ct/.55,a=bump(0,.5,u),h=sm(.30,.46,u)*(1-sm(.74,1,u));to(1,.42-.36*h,.30+.62*a*(1-h),.30+.36*h,-1.5*a*(1-h)-.2*h,cl((a+h)*1.6));lean=.2*h-.12*a}
  if(c==='strong'){/* here comes the high note */const u=ct/.95,a=sm(0,.18,u)*(1-sm(.36,.43,u)),h=sm(.36,.44,u)*(1-sm(.62,.72,u)),pd=sm(.68,.78,u)*(1-sm(.93,1,u));inh=damp(inh,a,16,dt);hx=-.62*a+.24*h;lean=-.20*a+.26*h-.05*pd;J=.30*a+1.25*h+(h>.4?.10*sin(t*75):0);ty=.04*a;to(0,.40+.10*a,.05,.18,0,.0);if(a>.05){to(0,.05,.46,.34,-.9,a);to(1,.50,.90,.24,-2,a)}if(pd>.02){to(1,.035,.67,.47,-1.45,pd);hx=.18*pd;J*=1-pd;S1=1-.05*pd}}else inh=damp(inh,0,10,dt);
  if(c==='roar'||c==='windup'){const r=c==='roar'?cl(P.mouth*1.2):.75;for(let i=0;i<2;i++)to(i,.50,.86+.03*sin(t*21+i),.30,-1.7,r);J=c==='roar'?P.mouth*1.0:.15;lean=-.05}
  if(c==='hurt'){for(let i=0;i<2;i++)to(i,.19,.66,.36,-2.0,1);J=.55}
  if(c==='notice'){for(let i=0;i<2;i++)to(i,.13,.52,.38,-1.6,cl(P.up*9+P.mouth));J=P.mouth*.5}
  if(c==='happy'||c==='cuddle'||c==='hopspin'){const q=c==='cuddle'?0:1;for(let i=0;i<2;i++)to(i,.15+.24*abs(sin(t*9)),q?1.14:.50,q?.30:.40,q?-3.0:-1.2,cl(P.arm*1.5+q*.5));J=.35;hz=.18*sin(t*9)}
  if(c==='eat'){const u=(t*1.6)%1;to(1,.10,.12+.50*sm(.35,.75,u),.52-.12*sm(.35,.75,u),-.2-1.1*sm(.35,.75,u),1);lean=.12;J=.35+.25*sin(u*T)}
  if(c==='raise'||c==='b_glow'||c==='b_glide'||c==='become'||c==='grow'){for(let i=0;i<2;i++)to(i,.42,.55+.50*cl(P.arm*.6+P.lift),.24,-2.2*cl(P.arm*.6+P.lift),cl(P.arm+P.lift))}
  if(c==='b_smash'||c==='b_dash'||c==='b_climb'){for(let i=0;i<2;i++)to(i,.30,.25+.75*cl(P.arm*.6)*(1-cl(P.armF*.7)),.30+.28*cl(P.armF*.6),-1.2,cl(P.arm+P.armF))}
  if(cu>.02){for(let i=0;i<2;i++)to(i,.10,.05,.12,0,cu)}
  if(sl>.02&&c==='sleep'){to(0,.50,.055,.26,0,sl);to(1,.44,.055,.36,0,sl)}
  if(ft>.02){to(0,.62,.055,.10,.0,ft);to(1,.58,.055,.30,0,ft)}
  for(let i=0;i<2;i++){const q=g[i];q.w=damp(q.w,q.on,q.on>q.w?fs:9,dt);if(q.on>.01){const n=q.w<.05?200:fs;q.x=damp(q.x,q.X,n,dt);q.y=damp(q.y,q.Y,n,dt);q.z=damp(q.z,q.Z,n,dt);q.r=damp(q.r,q.Rr,n,dt)}}
  /* the heap: dragged along by the arms, a pull for every hand put down */
  sing=damp(sing,aria,8,dt);rise=damp(rise,ty,9,dt);const pull=abs(sin(ph)),flat=Math.max(sl*.80,ft*1.15,cu*.55),br=sin(t*(sl>.3?1.5:2.1));
  va+=((P.up-sag)*210-va*13)*dt;sag+=va*dt;vy+=((-M.turn*.06-sy)*80-vy*9)*dt;sy+=vy*dt;
  bs.rotation.z*=1-ft;if(P.fall>.01){bs.rotation.z=.12*sin(ct*22)*(1-ft);bs.position.y=0}
  const Q=(1-flat*.52)*(1+cl(M.sq,-.3,.3)*(1-flat))*(1+inh*.10+.012*br)*S1,X=1/Math.sqrt(Math.max(.3,1-flat*.55))*(1+inh*.10)*(1-.010*br);
  bd.scale.set(X,Q,X);const e=flat*.9;hd.scale.set(1+(1/X-1)*e,1+(1/Q-1)*e,1+(1/X-1)*e);if(c==='strong')bs.position.y*=.3;bd.position.y=Y0*(1-flat*.55)+Math.min(0,P.up)+rise*k-P.crouch*(1-flat)*.10*k;bd.position.z+=(.05*wk*pull)*k;
  bd.rotation.x=(P.pitch*.5+lean+.10*wk-.05*wk*pull+.03*br*sing)*(1-flat);bd.rotation.z=M.roll*.5*(1-ft)+wk*.10*sin(ph)+run*.12*sin(ph)+.05*sing*sin(t*1.7);bd.rotation.y=wk*.12*sin(ph)+run*.10*sin(ph);
  tp.rotation.set(.04*br*(1-flat)+wk*.07*sin(ph*2)-run*.12+sag*-.3+flat*.10,-bd.rotation.y*.6,wk*-.06*sin(ph-.8)+sy*.4+.02*sin(t*1.1));
  sk.rotation.set(-wk*.08-run*(.18+.10*sin(ph*2))-cl(va*.10,-.2,.2),sy*1.4,-bd.rotation.z*.9+wk*.05*sin(ph-1));const fl=1+cl(sag*.7+P.arm*.02+(c==='happy'||c==='hopspin'?.16:0),-.1,.3)+(c==='hurt'?.12:0);sk.scale.set(fl,1,fl);
  hd.rotation.order='YXZ';hd.rotation.set(hx+flat*.18-bd.rotation.x*.6,hy,hz*.8+run*.10*sin(ph*2)-sl*.22);hd.position.y-=flat*.06*k;hd.position.z+=(P.ht*.05+flat*.05)*k;
  jaw=damp(jaw,cl(J,0,1.35)+sl*(.10+.10*br),c==='strong'?60:22,dt);jw.rotation.set(jaw*.62,0,(jaw>.05?.05*sin(t*3.1):0));jw.position.y-=jaw*.030*k;
  bn.rotation.set(cl(-va*.12,-.35,.35)+.05*br-run*.2,0,.06*sin(t*1.9)+sy*.8+run*.14*sin(ph*2+1)-sl*.3);
  /* the float still thinks it is on the water */bo.position.y+=(.012*sin(t*2.6)*(.3+M.swim+sl*1.4)+run*.02*abs(sin(ph*2)))*k;bo.rotation.set(.10*sin(t*2.1)*(.4+sl+M.swim),0,.14*sin(t*2.6+1)*(.4+sl+M.swim));
  const tw=((t*.31+R.c.seed)%1)<.10||c==='notice'||c==='hurt'?1:0;fi.rotation.set(0,.5*tw*sin(t*44),.10*sin(t*1.3)+run*.3*sin(ph*2));if(c==='eat')fi.position.x-=.05*k*abs(sin(t*5));
  /* the feet: they only come out for running */
  for(let i=0;i<2;i++){const w=W[i],a=ph+(i?PI:0),z0=w.position.z;w.position.z=z0+(run*.17*cos(a)+wk*.05*cos(a))*k-flat*.16*k;w.position.y+=(run*.13*Math.max(0,sin(a))+wk*.02*Math.max(0,sin(a)))*k+Math.max(0,P.up)*0;w.rotation.x=run*(.9*Math.max(0,sin(a+.8)))}},
 foot(F,L){const i=L.left?0:1,q=g[i],h=H[i],w=q.w*q.w*(3-2*q.w);if(w>.001){F.x+=(q.x-F.x)*w;F.y+=(q.y-F.y)*w;F.z+=(q.z-F.z)*w}h.position.copy(F);const up=F.y-L.F.y;h.rotation.set(q.r*w+cl(up/k*2.2)*.5*(1-w),(i?1:-1)*(.10+.25*w*(q.r<-.5?1:0)),0)},
 face(P,f){f.uGaze.value.z*=.82;f.uFace.value.x=Math.max(f.uFace.value.x,P.hurt>.4||P.up>.03?0:.20);if(sing>.2&&P.lid<.5)f.uFace.value.x=Math.max(f.uFace.value.x,.75*cl(sing*1.4));if(inh>.4)f.uFace.value.x=1;f.uMouth.value.x=0}}}

/* ---------- SOURPUFF: only the parts it can be bothered with ---------- */
/* where the parts are: six puffs from the chest to the tail, face, collar, tail tip. x, y, z, size */
const CAT={stand:[0,.455,.18,1, .015,.50,.01,1, -.015,.445,-.165,1, .005,.505,-.325,1, 0,.640,-.385,1, .01,.755,-.400,1, 0,.715,.300,1, 0,.560,.240,1, 0,.880,-.400,1],
 sit:[0,.470,.075,1, .012,.300,-.015,1.12, -.01,.120,-.090,1.25, .10,.095,-.275,1.05, .235,.070,-.245,1, .305,.060,-.135,1, 0,.750,.135,1, 0,.590,.090,1, .310,.055,-.005,1],
 back:[0,.125,.13,1.05, .015,.135,-.01,1.15, -.015,.130,-.15,1.1, .02,.115,-.28,1, .06,.070,-.385,1, .115,.052,-.455,1, .02,.225,.335,1, .01,.135,.215,1, .185,.050,-.500,1],
 loaf:[0,.125,.09,1.2, .125,.110,-.02,1.15, -.125,.110,-.03,1.15, 0,.115,-.15,1.2, .165,.075,-.175,1, .245,.060,-.060,1, 0,.285,.120,1, 0,.165,.150,1, .235,.055,.070,1],
 arch:[0,.52,.13,1.45, .0,.66,.03,1.65, .0,.68,-.12,1.65, 0,.56,-.24,1.5, 0,.72,-.31,1.6, 0,.86,-.32,1.6, 0,.62,.300,1, 0,.505,.205,1, 0,1.02,-.32,1.25]};
/* paws: front, back: x (left), y, z, turn */
const PAWS={sit:[.058,0,.165,0, .150,0,.045,0],back:[.095,.430,.135,2.95, .110,.415,-.200,3.3],loaf:[.085,.0,.245,0, .185,.0,.070,0],arch:[.075,.0,.13,0, .075,.0,-.13,0]};
function sourpuff(R){const b=R.b,k=R.k,bs=b('base'),hd=b('head'),co=b('collar'),be=b('bell'),tp=b('tip'),el=b('earL'),er=b('earR'),st1=b('strip'),st2=b('strip2'),U=[1,2,3,4,5,6].map(i=>b('puff'+i)).concat(hd,co,tp),W=[b('pawFL'),b('pawFR'),b('pawBL'),b('pawBR')];
 const N=9,C=new Float32Array(CAT.stand),A=new Float32Array(N*4),wt={sit:1,back:0,loaf:0,arch:0},on={sit:0,back:0,loaf:0,arch:0},keys=['sit','back','loaf','arch'],Q=new Float32Array(16),G=new Float32Array(4),seed=R.c.seed;let idle=0,mg=0,run=0,wk=0,ph=0,burst=0,vb=0,out=0,fk=0,hr=0,hx=0,hy=0,bell=0,vbell=0,ft=-1,over=0,flat=0,t=0;
 return{t:0,dt:0,pose(P){const M=this,dt=M.dt,c=M.clip,ct=M.ct;t=M.t;mg=M.mg;run=M.run*mg;wk=mg*(1-M.run);ph=M.ph;const calm=!c||c==='look'||c==='tilt'||c==='paw'||c==='dim'||c==='happy'||c==='cuddle'||c==='lean'||c==='scratch'||c==='raise'||c==='notice'||c==='eat';
  idle=mg<.1&&M.air<.1&&M.swim<.1&&calm?idle+dt:0;
  on.sit=idle>.35&&c!=='eat'&&c!=='notice'?1:0;on.back=c==='sleep'?1:0;on.loaf=c==='curl'?1:0;on.arch=c==='roar'?cl(P.mouth*1.4):0;let rest=1;for(const q of keys){wt[q]=damp(wt[q],on[q],q==='arch'?16:q==='back'?5:8,dt);if(wt[q]<.002)wt[q]=0;rest-=wt[q]}rest=Math.max(0,rest);
  for(let i=0;i<N*4;i++){let v=CAT.stand[i]*rest;for(const q of keys)v+=CAT[q][i]*wt[q];A[i]=v}
  /* knocked apart, and in no hurry to pull itself together */
  if(c==='hurt'&&ct<.1)vb=9;if(c==='notice'&&ct<.05)vb=3.4;vb+=(-burst*95-vb*9)*dt;burst+=vb*dt;const B=Math.max(-.12,burst);
  const cr=P.crouch*(1-wt.loaf-wt.back),wig=c==='windup'||c==='b_dash'?sin(t*21)*.035:0,str=c==='stretch'?bump(0,1,ct/1.9):0,eat=c==='eat'?cl(P.hp/.6):0,dim=c==='dim'?ct/2.2:0,wind=c==='windup'?sm(0,.35,ct):0,fd=P.fall>.001||c==='faint';
  if(fd){if(ft<0)ft=0;ft+=dt;bs.rotation.set(0,bs.rotation.y,0);bs.position.y=0}else ft=-1;
  for(let i=0;i<N;i++){const j=i*4,tail=i<6?i:i===8?6.5:0,lag=i===6||i===7?0:tail;let x=A[j],y=A[j+1],z=A[j+2],q=A[j+3];
   /* slow air */const d=(1-run*.6)*(i<6?1:.35);x+=.010*sin(t*.83+i*1.9)*d;y+=.012*sin(t*1.07+i*1.3)*d;q*=1+.045*sin(t*1.3+i*2.1)*d+(i<6?.05*P.glow:0);
   /* a walk that has been watched before: one paw in front of the other, a wave down the spine. A run is one long smear */
   y+=wk*.020*sin(ph*2-lag*.9)+run*.085*sin(ph-lag*.55+1.2)*(i===6?.6:1);x+=wk*.022*sin(ph-lag*.7)-M.turn*.020*lag*mg;z-=run*(.035*lag-(i===6?.07:i===7?.05:0));if(tail>3){y-=run*.075*(tail-3);z-=run*.05*(tail-3)}
   y*=1-cr*.34;if(wind){y-=wind*(z>0?.17:.05)*(i===6?1.2:1);if(z<0)x+=wig*wind}if(str){if(z>.05){y-=str*(i===6?.20:.24);z+=str*.10}else y+=str*.07}if(eat&&(i===6||i===7)){y-=eat*(i===6?.42:.26);z+=eat*.10}
   z+=P.ht*(i===6?.06:.02);y+=Math.max(0,P.sq)*.12*(y>.3?1:.3);x-=sin(P.roll)*y*(fd?0:.8);if(M.air>.02)y+=M.air*.03*sin(t*5-lag);if(P.lift>.02&&i<6)q*=1+.35*P.lift;
   if(B){const dx=x,dy=y-.45,dz=z,l=Math.hypot(dx,dy,dz)+.05,e=B*(.28+.10*(i%3))/l;x+=(dx+.06*sin(i*2.4))*e;y=Math.max(.05,y+dy*e+B*.05);z+=dz*e}
   /* goes out from the tail end, and comes back when it feels like it */if(dim&&(i<6||i===8)){const o=(8-(i===8?6:i))*.05;q*=1-sm(o,o+.12,dim)*(1-sm(.70+.03*i,.86+.03*i,dim))}
   if(ft>=0){/* the pieces come down one at a time */const w=i===6?.12:i===7?.42:i===8?.62:.05+i*.05,u=Math.max(0,ft-w);if(i<6){q*=1-sm(0,.45,u);y+=.18*sm(0,.5,u)}else{const lo=i===6?.170:i===7?.03:.045,h=y-lo,g0=Math.sqrt(2*h/5.5),v=u<g0?h-2.75*u*u:Math.abs(sin((u-g0)*9))*.10*Math.exp(-(u-g0)*5);y=lo+Math.max(0,v);if(i===6)x+=.16*sm(g0,g0+.6,u);if(i===7){z+=.12*cl(u*2);x-=.10*cl(u*2)}if(i===8)x-=.08*cl(u*2)}}
   const s=ft>=0?60:burst>.02||c==='notice'?40:i===6?13:i===7?15:11-tail*.75;C[j]=damp(C[j],x,s,dt);C[j+1]=damp(C[j+1],y,s,dt);C[j+2]=damp(C[j+2],z,s,dt);C[j+3]=damp(C[j+3],q,14,dt);
   const o=U[i];o.position.set(C[j]*k,C[j+1]*k,C[j+2]*k);const e=Math.max(.001,C[j+3]);if(i<6){o.scale.set(e*(1-run*.10),e*(1-run*.14),e*(1+run*.42));o.rotation.set(run*.2*cos(ph-lag*.5),t*.10+i*1.3,.2*sin(t*.4+i))}else if(i!==6)o.scale.setScalar(e)}
  /* the face. It does not turn to look at you, it turns to let you know */
  hx=damp(hx,P.hp*.55*(1-eat*.2)+M.lp*.7+run*.05-wt.sit*.02-(c==='paw'?.10*P.paw:0),16,dt);hy=damp(hy,(P.hy+M.ly)*(1-P.paw),14,dt);const ro=sm(.15,.75,Math.max(0,ft-.35));hr=P.hr+wk*.05*sin(ph)+B*.7*sin(t*23)+(c==='tilt'?.2:0);over=wt.back;
  hd.rotation.order='YXZ';hd.rotation.set(hx*(1-over)-.35*over+eat*.3,hy*(1-over*.7),hr+(PI-.28)*over+.03*sin(t*1.6)*over-(ft>=0?1.45*ro:0));
  const jg=(mg*(.5+run)+B*2+(c==='happy'?.4:0))*sin(ph*2+t*3)*.3;vbell+=((jg-bell)*220-vbell*7)*dt;bell+=vbell*dt;co.rotation.set(wt.sit*.10+.22*(1-wt.sit)+run*.5+(ft>=0?-.2:0)+over*2.9+wt.loaf*.3,0,.05*sin(t*1.1));be.rotation.set(bell*.6,0,bell);
  /* the end of the tail has its own opinions */
  const u=(t*.23+seed)%1,f=(u<.05?1:u>.45&&u<.49?.8:0)*(c==='sleep'?.4:1)+(P.angry>.4?.6*(.5+.5*sin(t*9)):0);fk=damp(fk,f,26,dt);const ly=Math.max(wt.sit,wt.back,wt.loaf);tp.rotation.set(-run*1.35-ly*.1+(1-ly)*.12*sin(t*1.7)+wk*.15*sin(ph-4),ly*(wt.sit>.5?.35:1.2)+fk*.5,ly*-1.45*(1-fk*.45)+(1-ly)*(.18*sin(t*1.2)+fk*.7)+(ft>=0?1.4*sm(.7,.9,ft):0));
  if(ly>.5)tp.position.y+=fk*.05*k;
  if(st1){st1.rotation.set(run*.9+.08*sin(t*1.4)+wk*.1*sin(ph),0,.10*sin(t*1.1)-hr*.8-(PI-.28)*over)}
  el.rotation.x-=wt.arch*.9+run*.5;er.rotation.x-=wt.arch*.9+run*.5;el.rotation.z-=wt.arch*.5;er.rotation.z+=wt.arch*.5;
  /* paws */
  for(let i=0;i<4;i++){const m=i%2?-1:1,o=i>1?4:0,j=i*4;let x=0,y=0,z=0,r=0,w=0;for(const q of keys){const a=PAWS[q],v=wt[q];x+=a[o]*v;y+=a[o+1]*v;z+=a[o+2]*v;r+=a[o+3]*v;w+=v}if(w>.001){x/=w;y/=w;z/=w;r/=w}x*=m;w=cl(w);
   if(over>.5){z+=.015*sin(t*1.5+i);y+=.018*sin(t*1.5+i*.6);r+=.10*sin(t*1.1+i*1.7)}
   if(ft>=0){const w0=.20+i*.10,v=Math.max(0,ft-w0);r=(i%2?1:-1)*1.2*sm(0,.25,v);x=m*(i>1?.13:.11)*(1+.35*sm(0,.3,v));z=i>1?-.24:.19;y=Math.abs(sin(cl(v,0,.6)*9))*.05*Math.exp(-v*4);w=1}
   if(i===0&&c==='paw'){/* OFF THE SHELF, for practice: push, push, look, push */const v=ct/1.6,a=P.paw,e=.10*sm(.18,.26,v)+.08*sm(.36,.44,v)+.17*sm(.66,.72,v);x=x*(1-a)+(.045-.10*sm(.66,.72,v))*a;y=y*(1-a)+.235*a;z=z*(1-a)+(.250+e)*a;r=-.25*a;w=Math.max(w,a)}
   if(c==='attack'&&i<2){/* slap, slap. The rest of it does not get up */const v=ct/.55-i*.26,a=bump(.10,.44,v);if(a>0){x=m*(.10-.22*sm(.2,.36,v));y=.12+.42*a;z=.20+.62*a;r=-.9*a;w=1}}
   if(c==='strong'&&i===0){/* eye contact, all the way */const v=ct/.95,a=sm(.0,.20,v)*(1-sm(.74,.96,v)),h=sm(.40,.50,v);x=.10*(1-a)+(.34-.72*h)*a;y=.46*a-.10*h*a;z=.19+(.24+.42*sm(.34,.44,v))*a;r=-.8*a;w=1}
   if(c==='happy'||c==='cuddle'){if(i<2){const a=Math.max(0,sin(t*8+i*PI));y+=.085*a;z+=.03*a;r+=.5*a;w=1}}
   if(c==='scratch'&&i===1){x=-.17;y=.60+.07*sin(t*26);z=.20;r=-1.2;w=P.scr}
   if((P.armF>.3||P.arm>.6)&&i<2&&!calm&&c!=='attack'&&c!=='strong'&&c!=='curl'&&c!=='sleep'){const a=cl(P.armF*.5+P.arm*.3);x=m*(.11+.10*cl(P.arm));y=.10+.42*a;z=.22+.24*cl(P.armF*.6);r=-.7*a;w=Math.max(w,a)}
   if(B>.01){x+=m*B*.12;y+=B*.10*(1+i%2);z+=(i>1?-1:1)*B*.10;w=Math.max(w,cl(B*4))}
   if(w>.001&&G[i]<.02){Q[j]=x;Q[j+1]=y;Q[j+2]=z;Q[j+3]=r}G[i]=damp(G[i],w,w>G[i]?22:11,dt);const s=c==='attack'||c==='strong'||ft>=0?60:12;if(w>.001){Q[j]=damp(Q[j],x,s,dt);Q[j+1]=damp(Q[j+1],y,s,dt);Q[j+2]=damp(Q[j+2],z,s,dt);Q[j+3]=damp(Q[j+3],r,s,dt)}}},
 foot(F,L,lift){const i=(L.front?0:2)+(L.left?0:1),w=G[i],j=i*4,o=W[i];F.x*=1-wk*.55;F.y+=lift*(.5+run*.4);const n=F.y-Math.max(0,F.y-lift);let x=F.x+(Q[j]*k-F.x)*w,y=F.y+(Q[j+1]*k-F.y)*w,z=F.z+(Q[j+2]*k-F.z)*w;o.position.set(x,y,z);o.rotation.set((lift/k*4.5*(i>1?1.2:1))*(1-w)+Q[j+3]*w,(L.left?1:-1)*.10*w,0);if(i===1&&st2)st2.rotation.set(-o.rotation.x*.8+.1*sin(t*1.6),0,.1*sin(t*1.2));F.set(x,Math.max(.02*k,y*.3),z)},
 face(P,f){const F=f.uFace.value,c=this.clip,wide=c==='notice'||c==='hurt'||c==='roar'||c==='hush';F.y=c==='roar'?1:F.y*.35;f.uMouth.value.z=c==='roar'?1:0;if(!wide&&c)f.uMouth.value.x*=c==='eat'||c==='happy'||c==='cuddle'||c==='stretch'?.8:0;if(!wide&&F.z<.5&&F.w<.5)F.x=Math.max(F.x,c==='strong'||c==='paw'?.34:.46);if(c==='strong'||c==='paw')f.uGaze.value.x*=.1;f.uGaze.value.z=c==='roar'?.5:c==='notice'||c==='hush'?1.3:.80}}}

/* a round shape cut off flat: lips and jaws */
const chop=(S,b,c,p,q,f,o)=>S._p(b,c,m=>{const X=m?-1:1;return{lo:p.map((v,i)=>(i?v:v*X)-q[i]),hi:p.map((v,i)=>(i?v:v*X)+q[i]),c:p,d(x,y,z){const a=(x*X-p[0])/q[0],e=(y-p[1])/q[1],g=(z-p[2])/q[2],k0=Math.hypot(a,e,g),k1=Math.hypot(a/q[0],e/q[1],g/q[2]);return Math.max(k1<1e-6?-.1:k0*(k0-1)/k1,f(x*X,y,z))}}},o);

export const OHIO_ART_E={
FLAMINGONE(S){const pk='#ff6fa8',lt='#ffb0d0',ln='#e05088',cr='#fff0e0',bk='#2a2028',mt='#8a9098',wh='#ffffff',tl='#2aa8a0',BK=col(bk),CR=col(cr);
 base(S,.47,{rig:'biped',lay:.04,iris:'#7fd0dc',step:.40,noBlink:1,oneEye:1,cross:0,habits:['look','tilt','look','hush'],move:flamingone});
 S.bone('n1','body',[0,.565,.145]).bone('n2','n1',[0,.640,.245]).bone('n3','n2',[0,.745,.250]).bone('n4','n3',[0,.850,.160]).bone('n5','n4',[0,.955,.115]).bone('head','n5',[0,1.045,.160]).bone('bill','head',[0,1.030,.285]).bone('armL','body',[.135,.590,.075]).leg('legL','body',[.070,.43,0],[.085,.045,0],[.075,.235,-.040]);
 S.bone('footL','base',[.085,.045,0]);
 const sk=(x,y,z)=>mix(mix(pk,lt,cl((y-.55)*3.2)*.8),ln,cl((.47-y)*7)*.55);
 /* one drop of a body, blown in a mould */
 S.skin({tris:760,cols:.02,shade:.30},[S.E('body',sk,[0,.525,.020],[.165,.135,.195]),S.C('body',sk,[0,.560,-.08],[0,.655,-.315],.115,.018,{k:.10}),S.C('n1',sk,[0,.560,.130],[0,.630,.235],.098,.064,{k:.06})],[S.mark([0,.50,.17],[.10,.08,.10],lt,{soft:.05,a:.7})]);
 const nk=(x,y,z)=>mix(pk,lt,cl((y-.70)*3)*.35);
 S.skin({tris:1500,cols:.012,soft:.035,shade:.26},[S.C('n1',nk,[0,.600,.195],[0,.645,.247],.068,.056,{k:.001}),S.C('n2',nk,[0,.645,.247],[0,.745,.250],.056,.050,{k:.01}),S.C('n3',nk,[0,.745,.250],[0,.850,.160],.050,.046,{k:.01}),S.C('n4',nk,[0,.850,.160],[0,.955,.115],.046,.044,{k:.01}),S.C('n5',nk,[0,.955,.115],[0,1.05,.150],.044,.050,{k:.01}),
   S.E('head',nk,[0,1.105,.175],[.140,.125,.145],{k:.035}),S.E('head',cr,[0,1.075,.290],[.088,.070,.050],{k:.03}),S.C('head',(x,y,z)=>y+z*.35<1.18&&z>.33?BK:CR,[0,1.085,.300],[0,1.055,.395],.056,.053,{k:.03}),S.C('head',bk,[0,1.055,.395],[0,.965,.425],.053,.018,{k:.02})],[]);
 S.skin({tris:200,cols:.006,shade:.25},[S.C('bill',(x,y,z)=>z>.345?BK:CR,[0,1.018,.275],[0,.985,.365],.040,.030),S.C('bill',bk,[0,.985,.365],[0,.950,.385],.030,.016,{k:.02})]);
 /* eyes put on by somebody who was paid by the hundred */
 S.eyes({p:[.079,1.152,0],rx:.062,ry:.068,one:1,dir:[-.06,0,-1],bulge:.12,out:.004});S.eyes({p:[-.082,1.136,0],rx:.050,ry:.053,one:1,dir:[.06,0,-1],bulge:.12,out:.004});
 for(const[s,x,y,r]of[[1,.079,1.152,.068],[-1,-.082,1.136,.053]])for(const a of[.50,.90,1.30])S.stick('head',blade(r*.60,.014,{n:1,tip:.8,th:.6}),bk,{from:[x+s*sin(a)*r*1.05,y+cos(a)*r*1.10,.2],dir:[-s*.06,0,-1],grow:[s*sin(a)*1.2,cos(a),.45],out:.35,sink:.004});
 /* the seam where the two halves meet */
 S.ribbon('head',[[0,1.115],[.001,1.16],[0,1.205],[0,1.225]],.008,ln,{even:1,n:6});S.ribbon('body',[[0,.415],[.001,.47],[0,.53]],.009,ln,{even:1,n:6});
 S.ribbon('head',[[0,1.215],[0,1.13],[0,1.04]],.008,ln,{even:1,n:6,dir:[0,0,1]});S.ribbon('n4',[[0,1.03],[0,.96],[0,.90],[0,.83]],.007,ln,{even:1,n:7,dir:[0,0,1],chain:['n5','n4']});
 S.ribbon('body',[[0,.6,.0],[0,.6,-.09],[0,.6,-.19],[0,.6,-.31]],.009,ln,{even:1,n:8,dir:[0,-1,0]});
 /* wings that were never meant to come off */
 {const w=[[.075,.030],[.040,.072],[-.030,.080],[-.115,.066],[-.215,.088],[-.196,.034],[-.180,.030],[-.205,-.006],[-.165,-.014],[-.150,-.020],[-.165,-.052],[-.110,-.052],[-.030,-.056],[.045,-.036]];
  S.add('armL',cutout(w,.012,.010),(x,y)=>{const u=cl(-x*4.6),q=abs(y-.016-u*.022)<.007||abs(y+.022-u*.014)<.007;return q&&x<-.01?ln:mix(pk,lt,cl(.15+u*.5))},{m:new THREE.Matrix4().makeTranslation(.163,.555,-.005).multiply(new THREE.Matrix4().makeRotationZ(-.18)).multiply(new THREE.Matrix4().makeRotationY(-PI/2-.10))});
  for(const[a,c]of[[[[.02,.030],[-.10,.034],[-.180,.034]],0],[[[.02,-.012],[-.08,-.016],[-.150,-.018]],0]])S.add('armL',tube(a.map(q=>[q[0],q[1],.017]),[.003,.007,.003],4,4),ln,{m:new THREE.Matrix4().makeTranslation(.163,.555,-.005).multiply(new THREE.Matrix4().makeRotationZ(-.18)).multiply(new THREE.Matrix4().makeRotationY(-PI/2-.10)).multiply(new THREE.Matrix4().makeScale(1,1,-1))})}
 /* wire legs, a bolt for a knee */
 S.add('legL',tube([[.070,.460,0],[.075,.235,-.040]],[.0165,.0165],6,1),mt);S.add('shinL',tube([[.075,.235,-.040],[.085,.045,0]],[.0165,.0165],6,1),mt);S.add('shinL',new THREE.CylinderGeometry(.027,.027,.050,7).rotateZ(PI/2),'#a9b0b8',{p:[.075,.235,-.040]});S.add('legL',new THREE.CylinderGeometry(.034,.030,.024,8),ln,{p:[.070,.405,.004]});
 /* tube socks. One is having a better day than the other */
 const sock=(b,g,c,o)=>S.add('footR',g,c,{...o,chain:[b]}),at=v=>[.075+(.010)*(1-(v-.045)/.19),v,-.040*(v-.045)/.19],rib=y=>y>.185&&y<.198||y>.160&&y<.173;
 const P=[],yy=[.050,.090,.135,.158,.161,.172,.175,.184,.187,.197,.200,.214],rr=[.038,.036,.041,.042,.042,.042,.042,.042,.042,.042,.043,.045];
 {const n=9,Q=[],pt=(i,j)=>{const a=i/n*T,p=at(yy[j]);return[p[0]+sin(a)*rr[j],p[1],p[2]+cos(a)*rr[j]]};for(let j=0;j<yy.length-1;j++)for(let i=0;i<n;i++)Q.push(...pt(i,j),...pt(i+1,j),...pt(i+1,j+1),...pt(i,j),...pt(i+1,j+1),...pt(i,j+1));for(let i=0;i<n;i++)Q.push(...pt(i,11),...pt(i+1,11),...at(.205));const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(Q,3));g.computeVertexNormals();
  sock('shinL',g,(x,y)=>rib(y)?tl:y>.21?'#e4e6ee':wh)}
 for(const[y,r,q,c,x,z]of[[.066,.040,.020,wh,0,0],[.092,.044,.018,wh,.004,.004],[.112,.043,.013,tl,-.003,.0],[.127,.045,.013,wh,.004,-.003],[.141,.043,.011,tl,0,.003],[.153,.040,.012,wh,-.004,0]])S.add('shinR',new THREE.TorusGeometry(r,q,4,9).rotateX(PI/2+x*20),(X,Y)=>c===wh?mix('#d8dcea',wh,cl(Y/q*.6+.6)):c,{p:[-at(y)[0]+x,y,at(y)[2]+z]});
 /* and square feet */
 S.add('footL',block(.092,.066,.175,.024),(x,y,z)=>z<-.05?mix(wh,'#d4d8e6',.6):z>.055&&y<.01?'#c8ccdc':wh,{p:[.088,.034,.036]});
 /* four for five dollars */
 {const g=new THREE.BufferGeometry(),Q=[],R=[[-.048,.002],[-.012,.002],[.018,.010],[.040,.032],[.046,.060],[.034,.080]],A=(x,j,o)=>[x,R[j][1]+o,R[j][0]];for(let j=0;j<5;j++)for(const o of[1,0]){const a=A(-.070,j,o*.004),b=A(.070,j,o*.004),c=A(.070,j+1,o*.004),d=A(-.070,j+1,o*.004);if(o)Q.push(...a,...d,...c,...a,...c,...b);else Q.push(...a,...c,...d,...a,...b,...c)}g.setAttribute('position',new THREE.Float32BufferAttribute(Q,3));g.computeVertexNormals();
  const o={from:[.045,.585,-.150],dir:[-.42,-.80,.42],face:[0,1,-.9],sink:-.004,spin:.22};S.stick('body',g,(x,y,z)=>y>.012?'#fff6dc':'#ffe04a',o);
  for(const u of[-.026,.030])for(const[x,z,w,h]of[[0,-.036,.032,.007],[0,-.012,.032,.007],[0,.010,.032,.007],[.013,-.012,.007,.050],[-.013,-.001,.007,.026]])S.stick('body',slab(w,.006,h).translate(-u-x,.008,z),'#c8283a',o)}
 S.sigil({b:'body',p:[0,.52,0],dir:[0,0,-1],r:.10})},

HAGWASH(S){const w1='#2c5648',w2='#55866a',dk='#142e28',sn='#93b87c',s2='#72985f',ins='#4a1430',rd='#e8503a',wh='#fff6e8',cw='#e8e2b0';
 base(S,.30,{rig:'biped',iris:'#ffd84a',lash:'#142018',step:.44,heavy:1,jaw:0,drip:1,smile:0,cross:.10,habits:['scratch','stretch','look','scratch'],move:hagwash});
 S.bone('skirt','body',[0,.34,-.02]).bone('top','body',[0,.50,-.02]).bone('head','top',[0,.735,.090]).bone('jaw','head',[0,.655,.140]).bone('fish','head',[.150,.660,.270]).bone('bun','head',[.0,.930,.030]).bone('bob','bun',[.030,1.045,.030]);
 S.leg('legL','top',[.175,.640,.090],[.400,.075,.240],[.430,.585,.020]);S.bone('handL','base',[.400,.075,.240]).bone('webL','base',[.100,.02,.150]);
 /* what is under the weed: more weed */
 const cc=(x,y,z)=>mix(dk,w1,cl((y-.2)*.9));
 S.skin({tris:560,cols:.03,shade:.30},[S.E('skirt',cc,[0,.225,-.050],[.285,.185,.290]),S.E('body',cc,[0,.42,-.055],[.240,.22,.235],{k:.08}),S.E('top',cc,[0,.640,-.090],[.215,.210,.200],{k:.08}),S.E('top',cc,[0,.800,-.115],[.160,.125,.140],{k:.08}),S.E('head',cc,[0,.810,.050],[.172,.150,.165],{k:.05})]);
 /* the face, most of which is mouth */
 S.skin({tris:570,cols:.012,shade:.30},[S.E('head',sn,[0,.800,.150],[.150,.115,.110]),chop(S,'head',sn,[0,.700,.205],[.185,.075,.130],(x,y)=>.662+x*x*.9-y,{k:.05}),S.C('head',s2,[0,.780,.250],[0,.735,.355],.034,.026,{k:.03}),S.E('head',s2,[.004,.722,.366],[.034,.028,.026],{k:.015})],[S.cut((x,y,z)=>Math.max(y-.676-x*x*.9,Math.hypot(x*.80,z-.17)-.125),ins)]);
 S.skin({tris:380,cols:.012,shade:.28},[chop(S,'jaw',(x,y)=>mix(s2,sn,cl((y-.56)*10)),[0,.640,.205],[.183,.085,.135],(x,y)=>y-.652-x*x*.9,{k:.001}),S.E('jaw',sn,[0,.592,.300],[.085,.045,.050],{k:.04})],[S.cut((x,y,z)=>Math.max(.634-y+x*x*.9,Math.hypot(x*.80,z-.17)-.125),ins)]);
 S.add('jaw',orb(.10,1),'#c8586a',{p:[-.01,.640,.200],s:[1,.22,1.1]});S.add('head',orb(.013,0),'#5a8a4a',{p:[.030,.738,.374]});
 for(const[b,n,rx,rz,y,d]of[['head',10,.158,.112,.668,-1],['jaw',9,.150,.115,.646,1]])for(let i=0;i<n;i++){const a=((i+.5)/n-.5)*2.7,q=sin(i*5.1+(d>0?1:0)),l=.040+.020*q,x=sin(a)*rx;S.add(b,new THREE.ConeGeometry(.0165+.003*q,l*1.5,4,1),(X,Y)=>mix('#c8b878','#fffbe0',cl(.5-Y*18)),{p:[x,y+x*x*.9+d*l*.55,.205+cos(a)*rz],r:[d>0?.12:PI-.12,a+.5*q,.28*sin(i*3.3)]})}
 /* supper */
 S.add('fish',tube([[.120,.664,.260],[.185,.655,.290],[.235,.625,.305]],[.030,.028,.012],6,4),(x,y)=>mix('#8aa8b8','#d8e8ee',cl((.65-y)*12)));S.add('fish',cutout([[0,.010],[.055,.050],[.092,.055],[.066,.004],[.080,-.052],[.040,-.042],[0,-.010]],.008,.005),'#e89a4a',{p:[.228,.630,.303],r:[0,-.35,-.55]});
 S.eyes({p:[.066,.838,0],rx:.047,ry:.049,bulge:.34,lid:s2,out:.006});
 /* weed, five rows and a fringe */
 const weed=(b,y,n,len,wd,r0,r1,sd,o={})=>{for(let i=0;i<n;i++){const t0=r0+(i+.5*(sd%2)*(r1-r0>6?1:0))/(r1-r0>6?n:n-1)*(r1-r0),u=sin(t0*3.7+sd*2.1),q=sin(t0*7.3+sd*1.7),c1=q>.72?'#4c5228':u>.1?w1:'#23483e',c2=q>.72?'#8a8a48':u>.1?w2:'#3f7460',L=len*(1+.22*u);S.stick(b,blade(L,wd*(1+.2*q),{n:2,curl:o.curl??-.25,tip:.55,cup:.10,th:.20,base:.75}),(X,Y)=>mix(c1,c2,cl(Y/L*1.1)),{from:[0,y+.025*q,o.z||0],dir:[-sin(t0),o.dy||0,-cos(t0)],grow:o.grow||[sin(t0)*.12,-1,cos(t0)*.12],out:.14,sink:.014,wave:(X,Y)=>-Y*.07,...o.at})}};
 weed('skirt',.225,16,.255,.105,0,T,1);weed('skirt',.350,14,.330,.110,0,T,2);weed('body',.500,13,.370,.108,0,T,3);weed('top',.690,10,.400,.112,.75,T-.75,4);weed('top',.835,9,.420,.115,1.25,T-1.25,5,{z:-.10,curl:.25});
 for(const s of[1,-1])for(const[x,y,z,a,l,w]of[[.035,.94,.06,1.05,.36,.085],[.075,.93,.05,1.45,.44,.10],[.060,.93,.0,2.10,.40,.10],[.02,.94,.09,.62,.20,.055]])S.stick('head',blade(l,w,{n:3,curl:1.25,tip:.6,cup:.12,th:.18,base:.7}),(X,Y)=>mix(w1,w2,cl(Y/l*1.1)),{from:[s*x,y,z],dir:[-s*.2,-1,-.1],grow:[s*sin(a),-.15,cos(a)],out:.10,sink:.014,wave:(X,Y)=>-Y*.05});
 /* a bun, and the float that holds it up */
 S.add('bun',orb(.092,1),(x,y,z)=>mix(dk,w1,.5+.5*sin(y*60+x*20)),{p:[0,.985,.020],s:[1.1,.80,1]});S.add('bun',new THREE.TorusGeometry(.078,.034,4,9).rotateX(PI/2-.2),(x,y,z)=>mix(w1,w2,.5+.5*sin(Math.atan2(z,x)*4+y*40)),{p:[0,.965,.020]});S.add('bun',new THREE.TorusGeometry(.055,.030,4,8).rotateX(PI/2+.25),(x,y,z)=>mix(w1,w2,.5+.5*sin(Math.atan2(z,x)*4+2)),{p:[.004,1.018,.022]});
 {const m=new THREE.Matrix4().makeTranslation(.048,1.110,.035).multiply(new THREE.Matrix4().makeRotationZ(-.42)).multiply(new THREE.Matrix4().makeRotationX(.16)),fl=new THREE.LatheGeometry([[0,-.105],[.040,-.088],[.070,-.045],[.076,0],[.066,.040],[.046,.078],[.026,.112],[0,.120]].map(q=>new THREE.Vector2(...q)),10);
  S.add('bob',fl,(x,y)=>y>.030&&y<.052?wh:y>-.012?rd:wh,{m});S.add('bob',new THREE.CylinderGeometry(.009,.012,.150,5).translate(0,.165,0),(x,y)=>y>.17?rd:wh,{m});S.add('bob',new THREE.CylinderGeometry(.007,.007,.12,4).translate(0,-.14,0),'#c8a060',{m})}
 /* the arms: much too long, and nobody has said anything */
 S.skin({tris:470,cols:.02,soft:.03,shade:.24},[S.C('legL',s2,[.165,.640,.080],[.430,.585,.020],.040,.030),S.E('legL',s2,[.432,.588,.018],[.038,.038,.036],{k:.02}),S.C('shinL',sn,[.430,.585,.020],[.402,.090,.236],.031,.025,{k:.012})]);
 S.add('handL',orb(.044,1),sn,{p:[.400,.072,.250],s:[1.05,.72,1.2]});
 for(const[a,l]of[[-.62,.150],[-.16,.185],[.28,.180],[.78,.140],[-1.75,.100]]){const x=(v)=>.400+sin(a)*l*v,z=v=>.250+cos(a)*l*v;S.add('handL',tube([[x(.15),.074,z(.15)],[x(.52),.092,z(.52)],[x(1.0),.006,z(1.0)]],[.0195,.0170,.0035],4,3),(X,Y,Z)=>Math.hypot(X-.4,Z-.25)>l*.72?cw:sn)}
 S.add('webL',cutout([[-.026,-.030],[.026,-.030],[.070,.085],[.034,.074],[.006,.108],[-.026,.076],[-.062,.090]],.022,.008),(x,y)=>y>.07?s2:sn,{p:[.100,.018,.150],r:[PI/2,0,0].map((v,i)=>i?v:PI/2),m:new THREE.Matrix4().makeTranslation(.100,.020,.150).multiply(new THREE.Matrix4().makeRotationY(.25)).multiply(new THREE.Matrix4().makeRotationX(PI/2))});
 S.sigil({b:'top',p:[0,.62,0],dir:[0,0,1],r:.11})},

SOURPUFF(S){const g1='#8f98a8',g2='#c8ccd8',g3='#5f687c',pf='#a8b0c0',bn='#e8dcc0',b2='#c4b48e',nz='#d88a94',p1='#717b92';
 quad(S,{y:.42,zf:.16,zb:-.24,neck:[0,.56,.22],head:[0,.715,.300],tail:[],opt:{iris:'#c8e04a',lash:'#20202c',step:.30,smile:-1,mouthW:.60,fang:1,cross:.02,habits:['paw','look','stretch','dim'],move:sourpuff}});
 S.bones.find(q=>q.n==='head').parent=0;
 const PF=[[0,.47,.17,.098],[.015,.50,.01,.088],[-.015,.455,-.15,.102],[.005,.505,-.285,.076],[0,.625,-.345,.056],[.01,.735,-.365,.044]];
 PF.forEach((q,i)=>S.bone('puff'+(i+1),'base',q.slice(0,3)));S.bone('collar','base',[0,.545,.235]).bone('bell','collar',[0,.520,.330]).bone('tip','base',[0,.855,-.365]).bone('earL','head',[.115,.830,.290]).bone('strip','head',[-.150,.880,.290]);
 S.bone('pawFL','base',[.105,0,.19]).bone('pawBL','base',[.110,0,-.24]).bone('strip2','pawFR',[-.105,.085,.165]);
 S.leg('legFL','chest',[.105,.38,.16],[.105,0,.19]).leg('legBL','hip',[.110,.38,-.24],[.110,0,-.24]);
 /* the face it kept: wide, flat, and not impressed */
 const fc=(x,y,z)=>mix(mix(g1,'#a8b0c0',cl((y-.74)*5)),g3,cl((.62-y)*7)*.6);
 S.skin({tris:1010,cols:.012,shade:.32},[S.E('head',fc,[0,.720,.290],[.190,.148,.135]),S.E('head',fc,[.120,.675,.320],[.092,.075,.085],{k:.05,sym:1}),S.E('head',g2,[.034,.655,.415],[.046,.034,.036],{k:.018,sym:1}),S.E('head',g2,[0,.622,.390],[.036,.030,.036],{k:.02}),
   S.C('earL',fc,[.108,.800,.285],[.174,.975,.262],.072,.017,{k:.035})],
  [S.mark([.140,.880,.345],[.034,.078,.055],nz,{sym:1,rot:[0,0,-.32]}),S.mark([0,.640,.42],[.095,.062,.09],g2,{soft:.03,a:.9})]);
 for(const[x,y,a,l]of[[.196,.700,-1.45,.085],[.196,.662,-1.85,.105],[.165,.622,-2.25,.080]])S.add('head',blade(l,.070,{n:2,tip:.85,curl:.3,cup:.2,th:.35,base:.9}),(X,Y)=>mix(g1,g2,cl(Y/l*1.2)),{p:[x,y,.295],r:[0,.25,a],sym:1});
 S.add('earL',tube([[.158,.930,.268],[.188,1.020,.255]],[.034,.002],6,1),g1);
 S.add('head',cutout([[-.019,.010],[.019,.010],[0,-.014]],.012,.006),nz,{p:[0,.681,.449]});
 for(const[x,y,h,q]of[[0,.850,.055,.011],[.042,.845,.045,.009],[-.042,.845,.045,.009]])S.ribbon('head',[[x,y],[x*1.15,y-h*.5],[x*1.05,y-h]],q,g3,{n:4});
 for(const s of[1,-1])for(const[y,h]of[[.700,.012],[.672,-.018]])S.ribbon('head',[[s*.215,y],[s*.180,y-.004],[s*.150,y+h*.3]],.008,g3,{n:4});
 for(const[y,dy,l]of[[.668,.030,.155],[.655,-.002,.165],[.642,-.036,.145]])S.add('head',tube([[.066,y,.425],[.066+l*.5,y+dy*.9,.430],[.066+l,y+dy-.022,.385]],[.0042,.0036,.0012],3,3),'#f2f4fa',{sym:1});
 S.eyes({p:[.086,.748,0],rx:.061,ry:.056,bulge:.20,tilt:.10,dir:[-.05,0,-1]});S.mouth({p:[0,.628,0],w:.062,h:.046});
 /* six puffs. That is the body */
 const pc=(y,r)=>(X,Y)=>mix('#6a7ab0','#c8d4f0',cl((Y-y)/r*.6+.5));
 PF.forEach(([x,y,z,r],i)=>{const n='puff'+(i+1),L=i<4?5:3;S.skin({tris:i<4?195:100,cols:.05,shade:.16},[S.E(n,pc(y,r),[x,y,z],[r*.66,r*.60,r*.66]),...Array.from({length:L},(_,q)=>{const a=q/L*T+i*1.9,e=r*(.44+.09*sin(q*2.3+i));return S.E(n,pc(y,r),[x+sin(a)*r*.56,y+(sin(q*2.6+i)*.30)*r,z+cos(a)*r*.56],[e,e*.95,e],{k:.007})}),S.E(n,pc(y,r),[x,y+r*.42,z],[r*.42,r*.42,r*.42],{k:.007})]);
  /* and the wisp each of them is slowly losing */if(i<5)S.add(n,tube([[x,y+r*.4,z-r*.5],[x+r*.3,y+r*.95,z-r*1.05],[x-r*.05,y+r*1.35,z-r*.95],[x-r*.10,y+r*1.12,z-r*.62]],[r*.24,r*.17,r*.10,r*.02],4,5),pc(y,r),{wave:(X,Y,Z)=>cl((Y-y)/r-.3)*.012})});
 /* a collar with a bell, still on */
 S.add('collar',new THREE.TorusGeometry(.092,.021,4,13).rotateX(PI/2),(x,y,z)=>mix('#9a3446','#d0566a',cl(y*24+.4)),{p:[0,.545,.235],s:[1.08,1,1]});S.add('bell',orb(.037,1),(x,y)=>abs(y+.004)<.008?'#a8842c':mix('#e8c050','#fff0a0',cl(y*20)),{p:[0,.508,.345]});S.add('bell',slab(.034,.008,.010),'#4a3418',{p:[0,.490,.375]});
 /* four paws. Everything above the ankle was a lot of work */
 const pw=(n,x,z)=>{S.skin({tris:240,cols:.008,shade:.30},[S.C(n,(X,Y)=>mix('#aeb7c8',p1,cl((Y-.030)*18)),[x,.050,z],[x,.135,z-.012],.057,.040),S.E(n,'#aeb7c8',[x,.040,z+.030],[.064,.040,.070],{k:.03})]);
  for(const[d,e,q]of[[.037,.080,.029],[0,.096,.031],[-.037,.080,.029]])S.add(n,orb(q,0),'#e8ecf6',{p:[x+d,.030,z+e],s:[.95,.95,1.1]});
  {const g=new THREE.TorusGeometry(.037,.027,5,10).rotateX(PI/2),v=g.attributes.position;for(let i=0;i<v.count;i++){const a=Math.atan2(v.getZ(i),v.getX(i)),q=1+.17*sin(a*5+x*40);v.setXYZ(i,v.getX(i)*q,v.getY(i)*(1+.35*sin(a*5+x*40)),v.getZ(i)*q)}g.deleteAttribute('normal');g.computeVertexNormals();S.add(n,g,(X,Y)=>mix('#95a4cc','#d2dcf2',cl(Y*22+.5)),{p:[x,.148,z-.012]});S.add(n,orb(.033,0),'#c4d0ec',{p:[x-.006,.168,z-.016],s:[1.1,.8,1.1]})}
  S.add(n,orb(.026,0),nz,{p:[x,.004,z+.030],s:[1.2,.5,1]})};
 pw('pawFL',.105,.190);pw('pawBL',.110,-.240);
 /* the end of the tail */
 S.skin({tris:130,cols:.02,shade:.2},[S.C('tip',g1,[0,.800,-.365],[0,.880,-.365],.030,.040),S.C('tip',g3,[0,.900,-.365],[.012,.975,-.362],.040,.010,{k:.02})]);
 /* the bandage somebody wound round it a hundred years ago */
 for(const[y,q,c]of[[.868,.056,0],[.905,.044,1.5]]){const f=(y-.8)/.2;S.add('earR',new THREE.TorusGeometry(q,.0155,4,11).rotateX(PI/2),(x,Y,z)=>mix(b2,bn,.5+.5*sin(Math.atan2(z,x)*3+c)),{p:[-.108-.070*f,y,.285-.023*f],r:[-.10,0,.34+(c?.16:-.10)],s:[1,1,.92]})}
 const strip=(b,p,l,w,o)=>S.add(b,blade(l,w,{n:5,curl:.35,tip:.05,cup:.06,th:.12,base:1}),(x,y)=>mix(bn,b2,.5+.5*sin(y*70)),{p,r:[PI,0,0],wave:(x,y)=>-y*.10,...o});
 strip('strip',[-.188,.880,.285],.270,.056,{r:[PI-.10,.5,.16]});
 S.add('pawFR',new THREE.TorusGeometry(.044,.013,4,10).rotateX(PI/2+.12),(x,y,z)=>mix(b2,bn,.5+.5*sin(x*110)),{p:[-.105,.096,.186]});S.add('pawFR',new THREE.TorusGeometry(.042,.012,4,10).rotateX(PI/2-.18),(x,y,z)=>mix(b2,bn,.5+.5*sin(x*110+2)),{p:[-.105,.116,.184]});strip('strip2',[-.150,.100,.180],.150,.046,{r:[-PI/2-.25,0,.5]});
 /* the museum would like the tag back */
 S.add('pawBR',tube([[-.110,.050,-.185],[-.160,.060,-.150],[-.195,.030,-.120]],[.004],3,3),'#7a5a34');S.add('pawBR',cutout([[-.030,-.042],[.030,-.042],[.030,.024],[.014,.042],[-.014,.042],[-.030,.024]],.004,.003),(x,y)=>abs(y+.012)<.006&&abs(x)<.020||abs(y+.028)<.006&&abs(x)<.014?'#6a4a34':'#f4e4b8',{p:[-.205,.012,-.092],r:[-1.35,0,.7]});
 S.sigil({b:'head',p:[0,.800,0],dir:[0,0,-1],r:.09})}};
