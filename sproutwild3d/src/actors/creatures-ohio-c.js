/* Three grown buddies from Northeast Ohio, all of them on their hind legs: PECKERHEAD (PECKLET after ten years of windows), NUTSACKER
   (LUCKNUT in its own armour) and DUNKLUMP (the rest of CODPIECE has caught up with the helmet). Data: core/species-ohio-c.js.
   Each has a way of moving of its own: opt.move, called by creatures-anim.js after the common pose and before the feet are planted.
   Hands go to places, not angles (reach below), so a fist really lands on a hip or a chin. Nothing is allocated per frame. */
import {THREE,damp,angDiff} from '../core/kit.js';
import {mix,tube,blade,block,orb} from './creatures-geo.js';
import {T,base,cutout} from './creatures-species.js';
const sin=Math.sin,cos=Math.cos,abs=Math.abs,PI=Math.PI,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},bump=(a,b,x)=>x<=a||x>=b?0:sin((x-a)/(b-a)*PI);
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),own=(f,g)=>X=>{X.s=null;X.pose=P=>f(X,P);if(g)X.face=(P,F)=>g(P,F,X);return X};
/* stand a piece on a point, its y along dir, its face (z) towards face */
const aim=(p,dir,face=[0,0,1],s=1)=>{const y=V(...dir).normalize(),z=V(...face);z.addScaledVector(y,-z.dot(y)).normalize();const m=new THREE.Matrix4().makeBasis(V().crossVectors(y,z),y,z);m.scale(Array.isArray(s)?V(...s):V(s,s,s));return m.setPosition(...p)};
const geo=(P,N)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(N)g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));else g.computeVertexNormals();return g};

/* ---- arms ---- S shoulder, E elbow, H hand of the left arm as drawn, in the drawing's own units; the right one mirrors them */
const _d=V(),_n=V(),_p=V(),_e=V(),_N=V(),_x=V(),_m=new THREE.Matrix4(),_qa=new THREE.Quaternion();
function limb(X,left,S,E,H){const{b,k}=X,q=left?1:-1,v=p=>V(p[0]*q,p[1],p[2]),s=v(S),e=v(E),h=v(H),u=e.clone().sub(s),l=h.clone().sub(e),A=u.length(),B=l.length();u.normalize();l.normalize();
 const N=V().crossVectors(u,l).normalize(),inv=(d,o)=>{const m=new THREE.Matrix4().makeBasis(d,V().crossVectors(N,d),N);return o.setFromRotationMatrix(m).invert()},iu=inv(u,new THREE.Quaternion()),il=inv(l,new THREE.Quaternion());
 const a=b(left?'armL':'armR'),f=b(left?'foreL':'foreR'),t=h.clone(),sh=V(),o={t,sh,q:new THREE.Quaternion(),
  /* where the hand wants to be; r is how fast it gets there */
  to(x,y,z,r,dt){t.x=damp(t.x,x*q,r,dt);t.y=damp(t.y,y,r,dt);t.z=damp(t.z,z,r,dt)},add(x,y,z){t.x+=x*q;t.y+=y;t.z+=z},
  /* px,py,pz: which way the elbow points */
  solve(px,py,pz){_d.copy(t).sub(s).sub(sh);let L=_d.length()||.001;_n.copy(_d).divideScalar(L);L=cl(L,abs(A-B)*1.05+.002,(A+B)*.995);_p.set(px*q,py,pz);_p.addScaledVector(_n,-_p.dot(_n)).normalize();const x=(A*A-B*B+L*L)/(2*L),y=Math.sqrt(Math.max(0,A*A-x*x));
   _p.multiplyScalar(y).addScaledVector(_n,x);_e.copy(_n).multiplyScalar(L).sub(_p).normalize();_p.normalize();_N.crossVectors(_p,_e).normalize();
   _m.makeBasis(_p,_x.crossVectors(_N,_p),_N);a.quaternion.setFromRotationMatrix(_m).multiply(iu);_m.makeBasis(_e,_x.crossVectors(_N,_e),_N);o.q.setFromRotationMatrix(_m).multiply(il);f.quaternion.copy(_qa.copy(a.quaternion).invert()).multiply(o.q);a.position.x+=sh.x*k;a.position.y+=sh.y*k;a.position.z+=sh.z*k}};
 return o}

/* ---- PECKERHEAD ---- */
const PS=[.205,.865,.0],PE=[.335,.690,.0],PH=[.200,.865,.225];
function champ(X,P){const{b,t,dt,ph,mg,run,air,clip,ct}=X,s=X.s||(X.s={L:limb(X,1,PS,PE,PH),R:limb(X,0,PS,PE,PH),bd:b('body'),bs:b('base'),ch:b('chest'),hd:b('head'),bl:b('bill'),cr:b('crest'),t1:b('tail1'),bt:b('belt'),q:0,z:0,rn:0,bi:0}),{L,R}=s,k=X.k;
 const zz=clip==='sleep'||clip==='curl'?1:0,idle=!clip&&mg<.1&&!air?1:0;s.q=damp(s.q,idle,6,dt);s.z=damp(s.z,zz,5,dt);s.rn=damp(s.rn,mg*cl(run*1.7),8,dt);const q=s.q,wk=mg*(1-run),rn=s.rn;
 /* the round goes: bounce, bounce, jab, jab and the right hand, a duck under one that was never thrown */
 const u=(t*.20+X.c.seed)%1,j1=q*bump(.06,.10,u),j2=q*bump(.12,.16,u),c1=q*bump(.17,.225,u),dk=q*bump(.55,.68,u),wv=q*sin(sm(.55,.68,u)*T),bb=abs(sin(t*4.4)),up=q*bb*(1-dk);
 s.bd.position.y+=(.018*up-.075*dk)*k+(-.02*q);s.bd.position.x+=q*(.022*sin(t*2.2)-.055*wv)*k;s.bd.rotation.z+=.16*wv;
 /* side on, left shoulder first; the face stays on you */
 let yw=(.42*q+.18*wk*(1+0))+.30*(c1*-2.2+j1*.5+j2*.5)+wk*.24*sin(ph)+rn*.26*sin(ph),px=.06*q+.10*dk,hx=.05*q-.10*wk+.10*rn;
 let lx=.165,ly=.905,lz=.265,rx=.150,ry=.870,rz=.200,rl=13,rr=13,ex=.55,ey=-1,ez=-.15;
 lx+=q*.012*sin(t*8.8);ly+=q*(.020*sin(t*8.8+.6)-.03*dk);ry+=q*.018*sin(t*8.8);
 if(q>.3){if(j1+j2>.05){lx=.0;ly=.975;lz=.50;rl=46}if(c1>.05){rx=-.06;ry=.985;rz=.50;rr=46}}
 /* a walk is shoulders. Everybody else can go round */
 if(wk>.01){const a=.13*sin(ph);lx+=(.330-lx)*wk;ly+=(.600-ly)*wk;lz+=(.10-a-lz)*wk;rx+=(.330-rx)*wk;ry+=(.600-ry)*wk;rz+=(.10+a-rz)*wk;s.ch.rotation.z+=wk*.13*sin(ph);ex=1;ey=-.25;ez=-.55}
 /* a run is roadwork: fists going, chin down, and now and then two at the sky */
 if(rn>.01){const a=sin(ph);lx+=(.170-lx)*rn;ly+=(.80-.13*a-ly)*rn;lz+=(.20-.17*a-lz)*rn;rx+=(.170-rx)*rn;ry+=(.80+.13*a-ry)*rn;rz+=(.20+.17*a-rz)*rn;px+=.16*rn;rl=rr=26;ey=-.8;ez=-.9;
  const sk=rn*(bump(.30,.36,u)+bump(.42,.48,u)),sj=rn*(bump(.36,.42,u)+bump(.48,.54,u));if(sk>.2){lx=.16;ly=1.32;lz=.22}if(sj>.2){rx=.16;ry=1.32;rz=.22}}
 if(clip==='attack'){const v=ct/.55,a=bump(.10,.40,v),e=bump(.40,.86,v);yw=.35-.95*sm(.32,.50,v)*(1-sm(.75,1,v));rl=rr=52;if(a>.1){lx=-.02;ly=.97;lz=.52}if(e>.1){rx=-.05;ry=1.0;rz=.53}px=-.14*bump(0,.2,v)+.05;L.sh.z=.05*a;R.sh.z=.09*e}
 else if(clip==='strong'||clip==='b_smash'){/* the one from the cellar */const v=ct/(clip==='strong'?.95:.85),w=sm(0,.20,v)*(1-sm(.40,.46,v)),h=sm(.42,.50,v)*(1-sm(.80,1,v));rl=16;rr=h>.3?60:18;yw=-.75*w+.70*h;px=.34*w-.30*h;lx=.10;ly=.92;lz=.22;rx=w>.3?.22:-.02;ry=w>.3?.50:1.36;rz=w>.3?.06:.27;if(h>.1&&v>.42){rx=-.02;ry=1.36;rz=.27}hx=.25*w-.35*h;s.bd.position.y-=.09*w*k;R.sh.y=.07*h;ex=.8;ez=-.6}
 else if(clip==='windup'){lx=.02;ly=.95;lz=.40;rx=.34;ry=.80;rz=-.16;yw=-.55;px=.02;ez=-1}
 else if(clip==='b_dash'){lx=.12;ly=.95;lz=.34;rx=.10;ry=.92;rz=.30;px=.2}
 else if(clip==='roar'){/* both arms wide: well, come on then */const w=1.05*cl(P.arm);lx=rx=.20+.27*w;ly=ry=.72+.26*w;lz=rz=.16-.05*w;ex=.3;ey=-1;ez=-.5;rl=rr=22;yw=0}
 else if(clip==='happy'||clip==='b_glide'||clip==='become'){/* the winner */const p=.05*sin(t*22);lx=.27;rx=.27;ly=1.30+p;ry=1.30-p;lz=rz=.04;ex=1;ey=-.1;ez=-.2;rl=rr=20;yw=0;hx=-.25}
 else if(clip==='hurt'){lx=.34;ly=.78;lz=-.06;rx=.36;ry=.70;rz=.02;rl=rr=30;yw=-.3}
 else if(clip==='faint'){lx=.42;rx=.40;ly=.86;ry=.92;lz=rz=.06;rl=rr=10;yw=0}
 else if(clip==='notice'){lx=.17;ly=.91;lz=.26;rx=.15;ry=.88;rz=.20;rl=rr=30;yw=.3}
 else if(clip==='eat'){lx=.06;ly=.62;lz=.36;rx=.06;ry=.62;rz=.36;yw=0}
 else if(clip==='lean'||clip==='cuddle'){lx=.28;ly=.66;lz=.18;rx=.28;ry=.66;rz=.18;yw=0}
 else if(clip==='stretch'){const a=bump(0,1,ct/1.9);lx=.20+.28*a;rx=.20+.28*a;ly=ry=.86+.20*a;lz=rz=.18-.26*a;yw=0;ex=.6;ez=-1}
 else if(clip==='crownfix'){/* flattens the crest in the belt mirror. Sees somebody in there. Goes for him */
  const v=ct/1.9,a=sm(0,.12,v)*(1-sm(.86,1,v)),f=sm(.52,.56,v);yw=0;px=.16*a;hx=.62*a-.30*bump(.50,.60,v);lx=.27;ly=.62;lz=.10;rx=.09;ry=1.20+.03*sin(t*13);rz=.13;rl=rr=16;ex=1;ey=-.2;P.lid=0;P.happy=v<.5?1:0;P.angry=f*a;P.pupil=-.4*bump(.50,.70,v);
  if(f>.5&&a>.3){const n=Math.floor(ct*11)%2;rl=rr=55;lx=n?.01:.10;ly=n?.615:.86;lz=n?.215:.30;rx=n?.10:.01;ry=n?.86:.615;rz=n?.30:.215;s.hd.rotation.z+=.10*sin(ct*34)*a}}
 if(clip!=='attack'){L.sh.z=damp(L.sh.z,.05*(j1+j2),30,dt);R.sh.z=damp(R.sh.z,.07*c1,30,dt)}if(clip!=='strong'&&clip!=='b_smash')R.sh.y=0;
 /* asleep in the corner, still counting */
 if(s.z>.01){const z=s.z,tw=z*bump(.40,.46,u);lx+=(.150-lx)*z;ly+=(.560+.30*tw-ly)*z;lz+=(.235+.12*tw-lz)*z;rx+=(.175-rx)*z;ry+=(.545-ry)*z;rz+=(.225-rz)*z;px+=.20*z;hx+=.16*z;yw*=1-z;ex=1;ey=-.4;s.bd.position.y-=.055*z*k}
 /* in the air the arms are wings again */
 if(air>.02){const f=sin(t*15);lx+=(.47-lx)*air;ly+=(.92+.26*f-ly)*air;lz+=(.02-lz)*air;rx+=(.47-rx)*air;ry+=(.92+.26*f-ry)*air;rz+=(.02-rz)*air;rl=rr=40;ex=.2;ey=-1;ez=-1;yw*=1-air;s.bd.rotation.x+=.45*air;hx-=.5*air}
 s.ch.rotation.y+=yw;s.ch.rotation.x+=px;s.hd.rotation.y-=yw*.86;s.hd.rotation.x+=hx-px*.8;s.hd.position.z+=.02*wk*sin(ph*2)*k;s.hd.rotation.z+=-.05*wv;
 L.to(lx,ly,lz,rl,dt);R.to(rx,ry,rz,rr,dt);L.solve(ex,ey,ez);R.solve(ex,ey,ez);
 s.t1.rotation.x+=-.28*rn-.35*air+.10*up;s.bt.rotation.y=.05*sin(t*8.8)*q;
 s.bl.rotation.x=.50*cl(P.mouth)+.07*rn*(1+sin(ph*2))+.05*(j1+j2+c1);s.cr.rotation.x+=-.20*rn-.10*wk+(clip==='crownfix'&&ct<1?.16*sin(t*13):0);s.cr.scale.y=1+.06*cl(P.angry)}

/* ---- NUTSACKER ---- the flail is a real one: two weights on a vine, hung from the end of the stick, in the world's own space */
const NS=[.285,.735,.0],NE=[.395,.590,-.045],NH=[.400,.450,.120],LINK=.125,BR=.088;
const _w=new THREE.Matrix4(),_iw=new THREE.Matrix4(),_a=V(),_c=V(),_y=V(0,1,0),_dn=V(0,-1,0),_q1=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_eu=new THREE.Euler(0,0,0,'YXZ');
function knight(X,P){const{b,t,dt,ph,mg,run,air,clip,ct,h,c}=X,k=X.k,s=X.s||(X.s={L:limb(X,1,NS,NE,NH),R:limb(X,0,NS,NE,NH),bs:b('base'),bd:b('body'),ch:b('chest'),hd:b('head'),vs:b('visor'),st:b('stick'),f1:b('flail1'),f2:b('flail2'),sd:b('shield'),cp:b('cape'),c2:b('cape2'),aL:b('armL'),fL:b('foreL'),
  m:V(),B:V(),vm:V(),vB:V(),on:0,wh:0,z:0,v:0,vv:0,rn:0,sx:0,sy:0,sz:0,slip:4,q:0}),{L,R}=s;
 const zz=clip==='sleep'||clip==='curl'?1:0,idle=!clip&&mg<.1&&!air?1:0;s.z=damp(s.z,zz,4,dt);s.rn=damp(s.rn,mg*cl(run*1.7),7,dt);s.q=damp(s.q,idle,6,dt);const wk=mg*(1-run),rn=s.rn,z=s.z,q=s.q,br=sin(t*1.5);
 /* the flail hand, the shield hand (always low, always in front of the same place), the stick, and where the ball is told to go */
 let lx=.420,ly=.500+.008*br,lz=.150,rx=-.050,ry=.352+.010*br,rz=.335,rl=11,rr=11,yw=.10*q,px=-.05*q,hx=0,sx=.62,sy=0,sz=.30,wh=0,K=0,ax=0,ay=0,az=0,V0=-.03,fast=0,shy=0;
 if(wk>.01){lz+=-.10*sin(ph)*wk;ly+=.03*wk;s.ch.rotation.z+=wk*.05*sin(ph);yw+=wk*.10*sin(ph);px-=.06*wk}
 if(rn>.01){/* charge: the shield stays where it is, the nut goes round and round overhead */lx+=(.33-lx)*rn;ly+=(.93-ly)*rn;lz+=(.10-lz)*rn;ry+=(.47-ry)*rn;rz+=(.36-rz)*rn;px+=.10*rn;sx*=1-rn;sz*=1-rn;wh=rn;V0+=.10*rn}
 if(clip==='attack'){const v=ct/.55,a=sm(0,.22,v)*(1-sm(.30,.42,v)),e=sm(.30,.46,v)*(1-sm(.72,1,v));lx=.30-.16*e;ly=.98*a+.62*(1-a)-.10*e;lz=-.06*a+.42*e+.10;rl=36;yw=.45*a-.55*e;px=-.14*a+.18*e;sx=0;sz=-.9*a+1.5*e;K=1;ax=.34*a+.02*e;ay=a>e?.98:.42;az=a>e?-.34:.86;fast=40}
 else if(clip==='strong'||clip==='b_smash'){const v=ct/(clip==='strong'?.95:.85),a=sm(0,.12,v)*(1-sm(.40,.46,v)),e=sm(.42,.50,v)*(1-sm(.82,1,v));if(a>e){lx=.24;ly=1.02;lz=.02;wh=1.6;px=-.16*a;yw=.3*a;sx=sz=0}else{lx=.10;ly=.62;lz=.46;px=.30*e;yw=-.35*e;sx=0;sz=1.75*e;K=1;ax=.05;ay=.11;az=.90;fast=45;s.bd.position.y-=.05*e*k}rl=34}
 else if(clip==='windup'){lx=.36;ly=.96;lz=-.02;wh=1.3;px=-.05;sx=sz=0}
 else if(clip==='roar'||clip==='happy'||clip==='become'){lx=.34;ly=1.02;lz=.06;wh=clip==='happy'?1.2:.0;sx=.1;sz=.1;rl=18;px=-.08;V0=clip==='roar'?.02:-.34;if(clip==='happy')ry+=.06*abs(sin(t*9))}
 else if(clip==='hurt'){lx=.44;ly=.62;lz=-.05;rl=26;ry=.42;V0=.52;fast=1}
 else if(clip==='notice'){V0=-.42;fast=1;ry=.44;rz=.38;rr=30;shy=1}
 else if(clip==='hush'){V0=.10}
 else if(clip==='faint'){lx=.52;ly=.62;lz=.05;rx=.12;ry=.42;rz=.32;V0=-.75*P.fall}
 else if(clip==='eat'){V0=-.55;lx=.12;ly=.62;lz=.42;sx=.9;sz=0}
 else if(clip==='bow'){/* salutes. With the wrong hand, the one with the stick in it. CLONK */
  const v=ct,a=sm(.05,.30,v)*(1-sm(1.55,1.85,v)),e=bump(.28,.50,v),p=sm(1.05,1.25,v)*(1-sm(1.35,1.6,v));P.lid=0;P.pitch=0;P.hp=0;hx=-.10*a-.22*e;px=-.05*a;lx=.42-.255*a;ly=.500+.450*a+.05*p;lz=.13+.085*a;rl=v<.45?30:14;sx=1.05*a;sz=-.1;V0=v>.30&&v<1.10?.62:-.03-.30*p;fast=1}
 else if(clip==='scratch'){/* polishes itself */const a=sm(0,.25,ct)*(1-sm(1.35,1.6,ct));P.hr=0;P.roll*=.3;rx+=(-.03+.10*cos(t*13)-rx)*a;ry+=(.62+.07*sin(t*13)-ry)*a;rz+=(.335-rz)*a;rr=30;hx=.32*a;V0=-.12}
 else if(clip==='b_glow'){V0=-.6*cl(P.cap);lx=.46;ly=.9;ry=.5;rx=.2}
 if(air>.02){lx+=(.46-lx)*air;ly+=(.88-ly)*air;wh=Math.max(wh,air)}
 if(z>.01){/* sits down, shuts the front door */lx+=(.37-lx)*z;ly+=(.40-ly)*z;lz+=(.24-lz)*z;ry+=(.44-ry)*z;rz+=(.35-rz)*z;s.bd.position.y-=.080*z*k;s.bd.position.z-=.06*z*k;s.bd.rotation.x-=.10*z;hx+=(.10+.03*sin(t*1.7))*z;V0=.62;sx=.5;sz=.2}
 s.ch.rotation.y+=yw;s.ch.rotation.x+=px;s.hd.rotation.y-=yw*.8;s.hd.rotation.x+=hx-px*.7;s.bd.scale.set(1+(s.bd.scale.x-1)*.6,1+(s.bd.scale.y-1)*.6,1+(s.bd.scale.z-1)*.6);
 L.to(lx,ly,lz,rl,dt);R.to(rx,ry,rz,rr,dt);L.solve(1,-.35,-.8);R.solve(1,-.5,-.35);
 /* the visor: a brow, an eyelid, and every so often it just comes down on its own and has to be tossed back up */
 s.slip-=dt;if(s.slip<0)s.slip=5+7*Math.random();const sl=q*(s.slip<1.1&&s.slip>.42?1:0),fl=q*bump(.12,.45,s.slip);if(sl)V0=.60;if(fl>.05){V0=-.20;s.hd.rotation.x-=.30*fl}V0+=.20*cl(P.angry)*(clip==='hurt'?0:1)+rn*.05*sin(ph*2);
 s.vv+=((V0-s.v)*(fast||sl?520:220)-s.vv*(fast||sl?26:18))*dt;s.v+=s.vv*dt;s.v=cl(s.v,-.8,1.10);s.vs.rotation.x=s.v+(sl?.02*sin(t*9):0);
 /* the stick keeps to its own angle, whatever the arm does */
 s.sx=damp(s.sx,sx,22,dt);s.sz=damp(s.sz,sz,fast>5?45:18,dt);_q1.copy(L.q).invert();_eu.set(s.sz,0,-s.sx);_q2.setFromEuler(_eu);s.st.quaternion.copy(_q1).multiply(_q2);
 /* the shield faces you */
 _q1.copy(R.q).invert();_eu.set(-.10-.5*cl(z*.3)+px*-.5,-yw*.7,.05*br);_q2.setFromEuler(_eu);s.sd.quaternion.copy(_q1).multiply(_q2);
 /* the cape: the animator swings it, the ends come later */
 const cx=s.cp.rotation.x;s.cp.rotation.x=cx*.9+.10*rn+.75*z*.35;s.c2.rotation.x=cx*.8+.05*sin(t*1.8-1)+rn*(.25+.18*sin(t*14))+z*.75;s.c2.rotation.z=.05*sin(t*1.3-1);
 /* the flail */
 s.bs.updateMatrix();s.bd.updateMatrix();s.ch.updateMatrix();s.aL.updateMatrix();s.fL.updateMatrix();s.st.updateMatrix();_w.multiplyMatrices(s.bs.matrix,s.bd.matrix).multiply(s.ch.matrix).multiply(s.aL.matrix).multiply(s.fL.matrix).multiply(s.st.matrix);
 const r=c.root,y0=r.rotation.y,C=cos(y0),N=sin(y0),ox=r.position.x/h,oy=r.position.y/h,oz=r.position.z/h,wx=(o,x,y,z)=>o.set(ox+x*C+z*N,oy+y,oz-x*N+z*C),ln=LINK*k,gl=BR*k;
 _a.copy(s.f1.position).applyMatrix4(_w);wx(_a,_a.x,_a.y,_a.z);
 if(!s.on||_a.distanceToSquared(s.m)>1){s.on=1;s.m.copy(_a);s.m.y-=ln;s.B.copy(s.m);s.B.y-=ln;s.vm.set(0,0,0);s.vB.set(0,0,0)}
 s.wh=damp(s.wh,wh,8,dt);if(s.wh>.05){const o=t*13;K=Math.max(K,cl(s.wh));if(fast<5){_c.copy(s.f1.position).applyMatrix4(_w);ax=_c.x/k+.23*cos(o);ay=_c.y/k+.10+.03*sin(o);az=_c.z/k+.23*sin(o);fast=30}}
 const n=dt>.02?2:1,D=dt/n;if(D>0)for(let i=0;i<n;i++){const G=9,fr=Math.exp(-1.6*D);
  for(let j=0;j<2;j++){const p=j?s.B:s.m,v=j?s.vB:s.vm,f=j?_a2.copy(s.B):_a1.copy(s.m);v.y-=G*D;v.multiplyScalar(fr);p.addScaledVector(v,D);if(j&&K>0){wx(_c,ax*k,ay*k,az*k);p.lerp(_c,K*(1-Math.exp(-fast*D)))}}
  for(let j=0;j<3;j++){tie(_a,s.m,ln,1);tie(s.m,s.B,ln,.18);const fy=oy+gl*.92;if(s.B.y<fy)s.B.y=fy;/* and it goes round him, not through him */const dx=s.B.x-ox,dz=s.B.z-oz,rr2=Math.hypot(dx,dz),mn=.34*k;if(rr2<mn&&s.B.y<oy+.95*k&&!fast){const f=mn/(rr2||.01);s.B.x=ox+dx*f;s.B.z=oz+dz*f}}tie(_a,s.m,ln,1);tie(s.m,s.B,ln,1);
  s.vm.copy(s.m).sub(_a1).divideScalar(D);s.vB.copy(s.B).sub(_a2).divideScalar(D);if(s.vB.lengthSq()>60)s.vB.setLength(7.7);if(s.vm.lengthSq()>60)s.vm.setLength(7.7)}
 /* back into the stick's own frame */
 _iw.copy(_w).invert();const back=(o,p)=>{const x=p.x-ox,zz2=p.z-oz;return o.set(x*C-zz2*N,p.y-oy,x*N+zz2*C).applyMatrix4(_iw)};
 back(_a1,s.m).sub(s.f1.position).normalize();back(_a2,s.B);back(_c,s.m);_a2.sub(_c).normalize();s.f1.quaternion.setFromUnitVectors(_dn,_a1);_q1.setFromUnitVectors(_dn,_a2);s.f2.quaternion.copy(_q2.copy(s.f1.quaternion).invert()).multiply(_q1)}
/* a scowl that belongs to the face. In the dark it is left out: there, only an angry one may burn */
const scowl=(k,l)=>(P,f,X)=>{const F=f.uFace.value;if(X.dark<.5&&F.z<.5&&F.w<.5&&P.pupil>-.12){F.y=Math.max(F.y,k);F.x=Math.max(F.x,l)}};
/* a pupil far too small for the job, except when there is something nice in front of it */
const small=(P,f,X)=>{const F=f.uFace.value,g=f.uGaze.value;F.z=0;F.w=0;if(X.dark<.5)F.y*=.4;g.z=P.happy>.5?.95:P.hurt>.5?.34:.38-.06*cl(P.angry)};
const _a1=V(),_a2=V(),_t=V();
/* keep two points one link apart; w: how much of the giving way b does */
function tie(a,b,l,w){_t.copy(b).sub(a);const d=_t.length()||1e-4;if(d<l&&w<1&&d>l*.8)return;const e=(l-d)/d;b.addScaledVector(_t,e*(w===1?1:1-w));if(w!==1)a.addScaledVector(_t,-e*w)}

/* ---- DUNKLUMP ---- fists on hips and a stomach that arrives a moment after he does */
const DS=[.245,.500,-.03],DE=[.435,.420,-.085],DH=[.285,.315,.065];
function lump(X,P){const{b,t,dt,ph,mg,run,air,swim,clip,ct}=X,k=X.k,s=X.s||(X.s={L:limb(X,1,DS,DE,DH),R:limb(X,0,DS,DE,DH),bs:b('base'),bd:b('body'),bel:b('bel'),hd:b('head'),lid:b('lid'),jw:b('jaw'),t1:b('tail1'),t2:b('tail2'),tp:b('tape'),g:.08,vg:0,hit:0,w:0,vw:0,z:0,rn:0,pu:0,q:0,su:0}),{L,R}=s;
 const zz=clip==='sleep'||clip==='curl'?1:0;s.z=damp(s.z,zz,3.5,dt);s.rn=damp(s.rn,mg*cl(run*1.7),7,dt);const z=s.z,rn=s.rn,wk=mg*(1-run),sn=sin(ph),br=sin(t*1.45);
 let lx=DH[0],ly=DH[1],lz=DH[2],rx=lx,ry=ly,rz=lz,rl=10,rr=10,ex=1,ey=.25,ez=-.45,px=-.05,hx=.02*br,suck=0,G,fast=0;
 /* the mouth hangs, thinks about it, and drops shut: CLACK */
 const u=(t*.17+X.c.seed)%1;G=u<.80?.05+.30*sm(.45,.78,u):0;if(u>.80&&u<.86)fast=1;
 if(wk>.01){lx+=(.36-lx)*wk;rx+=(.36-rx)*wk;ly+=(.33-ly)*wk;ry+=(.33-ry)*wk;lz+=(.06-.13*sn-lz)*wk;rz+=(.06+.13*sn-rz)*wk;s.bd.rotation.z+=wk*.07*sn;s.hd.rotation.z-=wk*.13*sn;s.bd.rotation.y+=wk*.10*sn;G=.10+.05*abs(sn)}
 if(rn>.01){/* running is mostly a matter of not getting in the way of it */lx+=(.43-lx)*rn;rx+=(.43-rx)*rn;ly+=(.47-ly)*rn;ry+=(.47-ry)*rn;lz+=(.02-.16*sn-lz)*rn;rz+=(.02+.16*sn-rz)*rn;px-=.20*rn;s.bd.rotation.z+=rn*.10*sn;hx+=.10*rn;G=.30+.28*abs(cos(ph));fast=1;rl=rr=22}
 if(clip==='attack'){const v=ct/.55,a=sm(0,.24,v)*(1-sm(.32,.42,v)),e=sm(.30,.44,v)*(1-sm(.66,.95,v));G=1.05*a+(v>.44?0:.25);fast=1;px=-.24*a+.30*e;s.hd.position.z+=.16*e*k;hx=-.25*a+.12*e;lx=rx=.40;ly=ry=.52-.1*e;lz=rz=-.16*a+.10;rl=rr=26}
 else if(clip==='strong'||clip==='b_smash'){/* up, over, and onto you with all of it */const T0=clip==='strong'?.95:.85,v=ct/T0,a=sm(0,.18,v)*(1-sm(.34,.42,v)),e=sm(.36,.54,v)*(1-sm(.80,1,v)),w=bump(.56,.86,v);G=e>.1?.75:.3+.5*a;fast=1;px=-.22*a;s.bd.rotation.x+=.72*e;s.bs.position.y+=(.34*bump(.30,.60,v)-.02*w)*1;s.bs.position.z+=.10*e;s.bd.position.y-=.13*e*k*(v>.5?1:.3);lx=rx=.45;ly=ry=.52+.14*e;lz=rz=.04+.20*e;hx=-.45*e;rl=rr=26;if(v>.54&&!s.sl){s.sl=1;s.vw-=5.5}}
 else if(clip==='windup'){G=.5;px=-.20;lx=rx=.42;ly=ry=.56;lz=rz=-.06}
 else if(clip==='roar'){const a=cl(P.mouth);G=1.0*a+.05*a*sin(t*46);fast=1;px=.22*(1-a)-.16*a;hx=.20*a;lx=rx=.44;ly=ry=.50+.13*a;lz=rz=.10;rl=rr=22}
 else if(clip==='happy'||clip==='become'){G=.55+.35*sin(t*24);fast=1;lx=rx=.42;ly=ry=.66+.05*sin(t*20);lz=rz=.02;rl=rr=22;ey=-.6}
 else if(clip==='hurt'){G=.9;fast=1;lx=rx=.44;ly=ry=.44;lz=rz=.14;s.vw+=dt*30*sin(t*40)}
 else if(clip==='notice'){G=ct<.2?.7:0;fast=1;suck=.7;px=-.10}
 else if(clip==='eat'){const o=ct>1.38;G=o?.75*bump(1.38,1.68,ct):P.mouth*.8;fast=1;if(!o){rx=-.02;ry=.62;rz=.40}else{rx=.0;ry=.44;rz=.31;s.vw+=dt*60*sin(ct*60)}rr=16;px=.05}
 else if(clip==='stretch'){/* in. And hold it. And hold it. And */const v=ct/1.9;suck=sm(0,.18,v)*(v<.80?1:0);P.lid=v>.55&&v<.8?.55:0;P.mouth=0;P.hp=0;G=v>.80?.45*bump(.80,1,v):0;fast=v>.8?1:0;px=-.12*suck;ly=ry=DH[1]+.03*suck;s.hd.position.y+=.03*suck*k;s.bd.position.x+=.004*k*sin(t*50)*sm(.4,.8,v)*suck;if(v>.80&&!s.sl){s.sl=1;s.vw+=4.2}}
 else if(clip==='scratch'){/* round the back, where he thinks nobody can see */const a=sm(0,.2,ct)*(1-sm(1.35,1.6,ct));rx+=(.16-rx)*a;ry+=(.285+.03*sin(t*25)-ry)*a;rz+=(-.285-rz)*a;rr=24;P.hr=.10*a;s.bd.rotation.y+=.14*a;s.bd.rotation.z+=.05*a*sin(t*25)*.3;G=.10}
 else if(clip==='faint'){G=.5*P.fall;lx=rx=.46;ly=ry=.55;lz=rz=.05}
 else if(clip&&!zz)G=Math.max(P.mouth*.8,.05);
 if(clip!=='strong'&&clip!=='b_smash'&&clip!=='stretch')s.sl=0;
 if(swim>.02||air>.02){const f=Math.max(swim,air);lx+=(.42-lx)*f;rx+=(.42-rx)*f;ly+=(.44+.10*sin(t*4)-ly)*f;ry+=(.44+.10*sin(t*4)-ry)*f;lz+=(.10+.10*cos(t*4)-lz)*f;rz+=(.10+.10*cos(t*4)-rz)*f}
 /* asleep: down on his backside, stomach to the sky, hands on top of it */
 if(z>.01){s.bd.position.y-=.015*z*k;s.bd.position.z-=.08*z*k;px-=.50*z;hx+=(-.10+.05*sin(t*1.7))*z;lx+=(.12-lx)*z;rx+=(.12-rx)*z;ly+=(.385-ly)*z;ry+=(.365-ry)*z;lz+=(.300-lz)*z;rz+=(.300-rz)*z;G=G*(1-z)+(.10+.42*sm(-.2,1,sin(t*1.7)))*z;fast=0}
 s.bd.rotation.x+=px;s.hd.rotation.x+=hx-px*.75;
 const w0=s.g;s.vg+=((G-s.g)*(fast?760:110)-s.vg*(fast?42:19))*dt;s.g+=s.vg*dt;if(s.g<0){s.g=0;if(s.vg<-3)s.hit=1;s.vg*=-.2}s.hit=damp(s.hit,0,12,dt);s.lid.rotation.x=-s.g*.42+s.hit*.04*sin(t*90);s.jw.rotation.x=s.g*.46;s.hd.position.y+=(s.g*.02-s.hit*.012)*k;s.hd.rotation.x+=s.g*.06;
 /* the stomach: a weight on a spring, driven by how the rest of him goes up and down */
 const y=X.up,vy=(y-s.pu)/Math.max(dt,.004);s.pu=y;s.vw+=((-s.w)*230-s.vw*7.5)*dt-cl(vy,-3,3)*dt*9+(rn+wk)*dt*7*sin(ph*2);s.w+=s.vw*dt;s.w=cl(s.w,-.30,.30);s.su=damp(s.su,suck,suck?9:26,dt);
 const W=s.w,B=s.bel;B.scale.set(1-W*.55-.10*s.su+.012*br,1+W*.8+.10*s.su,1-W*.60-.17*s.su+.016*br);B.position.y+=(W*.05+.045*s.su)*k;if(B.scale.x>1.18)B.scale.x=1.18;if(B.scale.z>1.20)B.scale.z=1.20;
 const tw=t*(clip==='happy'?12:1.6);s.t1.rotation.set(-.10*rn+.55*z*0+(clip==='happy'?-.35:0)-px*.8,sin(tw)*.14+wk*.16*sn+rn*.30*sn+swim*.4*sin(t*5),0);s.t2.rotation.set(-px*.4,sin(tw-.9)*.22+wk*.2*sin(ph-.8)+rn*.4*sin(ph-.8)+swim*.5*sin(t*5-.9),0);
 s.tp.rotation.set(-.10+cl(-W,-.2,.3)*1.2+rn*.35*abs(sn),0,.10*sin(t*2.1)+rn*.3*sn);
 L.to(lx,ly,lz,rl,dt);R.to(rx,ry,rz,rr,dt);L.solve(ex,ey,ez);R.solve(ex,ey,ez)}

/* ---------------------------------------------------------------- the drawings ---------------------------------------------------------------- */
/* a flat outline [z,y] with some body to it: th(y) half its thickness, bites: round holes [z,y,r] */
const fin=(S,b,c,pts,th,bites=[],o={})=>{const n=pts.length;let lo=[-.06,9,9],hi=[.06,-9,-9];for(const[z,y]of pts){lo[1]=Math.min(lo[1],y);hi[1]=Math.max(hi[1],y);lo[2]=Math.min(lo[2],z);hi[2]=Math.max(hi[2],z)}
 return S._p(b,c,()=>({lo,hi,c:[0,(lo[1]+hi[1])/2,(lo[2]+hi[2])/2],d(x,y,z){let q=1e9,s=1;for(let i=0,j=n-1;i<n;j=i++){const A=pts[i],B=pts[j],ex=B[0]-A[0],ey=B[1]-A[1],wx=z-A[0],wy=y-A[1],k=cl((wx*ex+wy*ey)/(ex*ex+ey*ey)),dx=wx-ex*k,dy=wy-ey*k;q=Math.min(q,dx*dx+dy*dy);const c1=y>=A[1],c2=y<B[1],c3=ex*wy>ey*wx;if((c1&&c2&&c3)||(!c1&&!c2&&!c3))s=-s}
  let e=s*Math.sqrt(q);for(const[bz,by,r]of bites)e=Math.max(e,r-Math.hypot(z-bz,y-by));const w=th(y),g=abs(x)-w*cl(.35-e/w*.9,.05,1);return Math.max(e,g)}}),o)};
/* a piece of a hollow ball: angles a0..a1 round the y axis (0 = front), from top(a) down to bot(a) */
function shell(R,a0,a1,top,bot,{na=8,nv=4,th=.10,jag=0}={}){const O=[],ON=[],I=[],IN=[],E=[],at=(i,j)=>{const w=j/nv,A=a0+(a1-a0)*i/na,v=top(A)+(bot(A)-top(A))*w;let a=A;const q=jag*sin(j*2.7+a0*3)*w;if(i===0)a+=q;if(i===na)a-=q;return[a,v]},on=([a,v],k=1)=>[sin(a)*sin(v)*R[0]*k,cos(v)*R[1]*k,cos(a)*sin(v)*R[2]*k];
 const q=(P,N,A,k,f)=>{for(const t of f?[0,2,1,0,3,2]:[0,1,2,0,2,3]){const p=on(A[t],k),n=V(p[0]/R[0]**2,p[1]/R[1]**2,p[2]/R[2]**2).normalize();if(f)n.negate();P.push(...p);N.push(n.x,n.y,n.z)}},lip=(A,B)=>{const a=on(A),b=on(B),c=on(A,1-th),d=on(B,1-th);E.push(...a,...c,...b,...b,...c,...d)};
 for(let i=0;i<na;i++)for(let j=0;j<nv;j++){const A=[at(i,j),at(i,j+1),at(i+1,j+1),at(i+1,j)];q(O,ON,A,1,false);q(I,IN,A,1-th,true)}
 for(let i=0;i<na;i++){lip(at(i,nv),at(i+1,nv));if(top(a0)>.05)lip(at(i+1,0),at(i,0))}if(a1-a0<6)for(let j=0;j<nv;j++){lip(at(0,j),at(0,j+1));lip(at(na,j+1),at(na,j))}
 return[geo(O,ON),geo(I,IN),geo(E),(a,v,k)=>on([a,v],k)]}
const thorn=(l,w=.30)=>{const g=new THREE.ConeGeometry(l*w,l,5,2,true).translate(0,l/2,0),p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)>l*.9)p.setZ(i,l*.12);g.deleteAttribute('uv');return g};
/* drawn lines, no finer than they need to be */
const draw=(S,b,pts,w,c,o={})=>S.ribbon(b,pts,w,c,{n:pts.length*2-(pts.length>2?1:2),...o});

export const OHIO_C_ART={
/* the same bird, after ten years of windows */
PECKERHEAD(S){const rd='#c63644',dk='#8a1c2e',og='#ffa648',be='#f4785c',mk='#241820',bk='#f67e4a',lg='#a85a38',tp='#f2ead8',t2='#c4b394',bl='#2c2436',b2='#54466a',gd='#f6c648';
 base(S,.50,{rig:'biped',iris:'#7a2c1c',step:.22,bouncy:.7,smile:.5,angry:.4,habits:['crownfix','shakeoff','stretch','look'],move:own(champ,scowl(.78,.27))});
 S.bone('belt','body',[0,.605,0]).bone('chest','body',[0,.66,0]).bone('head','chest',[0,.985,.03]).bone('crest','head',[0,1.13,.0]).bone('bill','head',[0,1.015,.14]).bone('armL','chest',PS).bone('foreL','armL',PE).bone('tail1','body',[0,.56,-.09]).leg('legL','body',[.095,.50,0],[.150,0,.02],[.128,.235,-.075]);
 const fe=(x,y,z)=>mix(mix(rd,dk,cl((.74-y)*3)*.75),'#f07060',cl((y-1.02)*5)*.55),cr=(x,y,z)=>mix(mix('#e85a50',rd,cl((1.2-y)*8)*.4),og,cl((y-1.21)*5));
 /* a deep chest on a waist you could close a hand round */
 S.skin({tris:1020,cols:.012,shade:.36},[S.E('chest',fe,[0,.815,.005],[.185,.145,.135]),S.E('chest',fe,[.088,.825,.075],[.100,.082,.078],{k:.025,sym:1}),S.C('body',fe,[0,.75,.0],[0,.58,-.005],.135,.092,{k:.06}),S.C('chest',fe,[.10,.905,-.02],[.0,.965,.005],.066,.070,{k:.05,sym:1}),
   S.E('head',fe,[0,1.065,.035],[.140,.125,.132],{k:.035}),S.E('head',fe,[.070,1.020,.075],[.066,.052,.064],{k:.035,sym:1}),S.C('head',dk,[.040,1.092,.140],[.118,1.128,.088],.020,.024,{k:.018,sym:1})],
  [S.cut((x,y,z)=>{const e=Math.hypot(x/.105,(y-1.030)/.060),j=Math.hypot(x/.062,(y-.985)/.052);return z<.06?.1:Math.min(e,j)*.06-.06},mk),S.cut((x,y,z)=>z<.0?.1:Math.max(Math.hypot(x/.150,(y-.815)/.105)*.1-.1,-1),be),S.cut((x,y,z)=>z<.0?.1:Math.max(abs(x)-.062-.02*(y-.66)*4,y-.79,.62-y),be)]);
 draw(S,'chest',[[0,.880],[.003,.80],[0,.735]],.009,dk);draw(S,'body',[[0,.745],[0,.69],[0,.640]],.008,dk);for(const y of[.742,.700,.660])draw(S,'body',[[-.060,y+.006],[0,y-.002],[.060,y+.006]],.007,dk);
 /* the crest: a mohawk somebody has had a bite of */
 S.skin({tris:480,cols:.02,shade:.25},[fin(S,'crest',cr,[[.126,1.095],[.140,1.275],[.074,1.190],[.052,1.400],[-.012,1.225],[-.085,1.500],[-.120,1.250],[-.235,1.430],[-.196,1.195],[-.325,1.255],[-.195,1.060],[-.120,.985],[0,1.06]],y=>.052-.072*cl(y-1.12),[[-.012,1.385,.052]],{k:.001})]);
 /* shoulders, elbows, and hands nobody would call wings */
 S.skin({tris:400,cols:.02,shade:.3},[S.E('armL',fe,[.225,.868,0],[.072,.066,.072]),S.C('armL',rd,[.232,.850,0],[.335,.695,.0],.058,.050,{k:.03}),S.C('foreL',(x,y,z)=>mix(rd,dk,cl((z-.02)*9)),[.335,.690,0],[.262,.788,.112],.054,.036,{k:.02})]);
 S.skin({tris:340,cols:.02,shade:.32},[S.E('foreL',tp,[.192,.876,.238],[.078,.070,.074],{rot:[-.5,0,.3]}),S.C('foreL',tp,[.276,.768,.098],[.222,.840,.185],.058,.050,{k:.02}),S.C('foreL',tp,[.138,.872,.238],[.128,.925,.215],.030,.022,{k:.010}),S.E('foreL',tp,[.180,.905,.282],[.058,.030,.030],{k:.012})]);
 for(const[p,w]of[[[[.130,.850],[.190,.838],[.262,.862]],.0075],[[[.132,.885],[.190,.878],[.262,.898]],.0075],[[[.200,.800],[.245,.812],[.290,.838]],.007]])draw(S,'foreL',p,w,t2);
 S.add('foreL',blade(.13,.044,{n:3,curl:.9,tip:.1,cup:.05,th:.3,base:.8}),tp,{m:aim([.292,.795,.115],[.35,-.9,-.1],[1,.3,0]),wave:(x,y)=>-y*.12});
 for(const[l,w,d,q,o]of[[.40,.110,[.62,.42,-.95],0,0],[.33,.100,[.72,.02,-.95],.02,-.02],[.25,.090,[.80,-.42,-.85],.03,-.035]])S.add('foreL',blade(l,w,{n:3,curl:-.22,tip:.15,cup:.14,th:.24,base:.6}),(x,y)=>y>l*.72?mix(dk,'#4a1020',.6):mix(rd,dk,cl(y/l*1.3)),{m:aim([.345+q*.4,.700+o,-.010+q],d,[.8,-.3,.5])});
 /* the beak, hinged, cracked across, with a gum shield in it */
 S.skin({tris:190,shade:.2},[S.E('head',bk,[0,1.040,.172],[.056,.040,.066]),S.C('head',bk,[0,1.045,.195],[0,1.003,.268],.034,.011,{k:.04})]);
 S.skin({tris:110,shade:.2},[S.E('bill','#e05a34',[0,.997,.160],[.046,.026,.062]),S.C('bill','#e05a34',[0,.997,.190],[0,.992,.225],.026,.016,{k:.02})]);
 S.add('bill',tube([[-.034,1.018,.168],[-.022,1.020,.212],[0,1.021,.226],[.022,1.020,.212],[.034,1.018,.168]],[.011,.013,.013,.013,.011],5,6),'#d8f4ff');
 draw(S,'head',[[-.030,1.092],[-.006,1.055],[.014,1.045],[.030,1.012]],.010,'#ffe6cc');draw(S,'head',[[-.022,1.050],[.010,1.074]],.006,'#ffe6cc');
 /* a scar where the eyebrow used to be */
 draw(S,'head',[[-.128,1.165],[-.100,1.120],[-.088,1.080]],.009,'#ffb09a');
 S.eyes({p:[.076,1.080,0],rx:.050,ry:.056,dir:[-.16,0,-1],out:.004});
 /* the shorts are his own feathers. The belt he took off the window */
 const sh=(x,y,z)=>mix(bl,b2,cl(.5+z*4+(y-.45)*1.5)*.55);
 S.skin({tris:380,cols:.02,shade:.3},[S.E('body',sh,[0,.520,-.005],[.128,.085,.112]),S.C('legL',sh,[.090,.500,0],[.116,.375,-.025],.088,.096,{k:.03})],[S.cut((x,y,z)=>Math.max(abs(z+.018)-.020,.10-abs(x),y-.56),gd)]);
 for(let i=0;i<7;i++){const a=i/7*T+.2;S.add('legL',blade(.095,.085,{n:2,curl:.3,tip:.5,cup:.25,th:.3,base:.8}),i%2?bl:'#3e3350',{m:aim([.121+sin(a)*.074,.368,-.027+cos(a)*.074],[sin(a)*.42,-1,cos(a)*.42],[sin(a),.4,cos(a)])})}
 {const r=[.126,.112],w=(y0,y1,o)=>new THREE.LatheGeometry([[1+o,y0],[1.05+o,(y0+y1)/2],[1+o,y1]].map(q=>new THREE.Vector2(...q)),14).scale(r[0],1,r[1]);
  S.add('belt',w(-.044,.044,0),'#5a3424',{p:[0,.603,-.003]});S.add('belt',w(-.054,-.040,.03),gd,{p:[0,.603,-.003]});S.add('belt',w(.040,.054,.03),gd,{p:[0,.603,-.003]});
  for(const q of[1,-1])S.add('belt',cutout([[-.036,-.038],[.030,-.046],[.044,0],[.030,.046],[-.036,.038]],.012,.006),gd,{m:aim([q*.106,.603,.080],[0,1,0],[q*.85,0,1],[q,1,1])});
  S.add('belt',new THREE.TorusGeometry(.088,.017,5,13),(x,y)=>mix('#d8952a','#ffe28a',cl(.5+y*6)),{p:[0,.606,.128],r:[-.05,0,0]});S.add('belt',new THREE.CylinderGeometry(.084,.084,.016,16).rotateX(PI/2),(x,y)=>mix('#8fc4e8','#e8fbff',cl(.45+(x+y)*4.5)),{p:[0,.606,.128],r:[-.05,0,0],glow:.22});
  for(const P of[[[.018,.012],[.060,.050]],[[.018,.012],[-.030,.070]],[[.018,.012],[-.070,-.018]],[[.018,.012],[.008,-.076]],[[.018,.012],[.072,-.024]],[[-.028,-.003],[-.040,-.060]]]){const[a,c]=P,l=Math.hypot(c[0]-a[0],c[1]-a[1]);S.add('belt',new THREE.BoxGeometry(.0062,l,.004),'#2a3a50',{p:[(a[0]+c[0])/2,.606+(a[1]+c[1])/2,.139],r:[0,0,-Math.atan2(c[0]-a[0],c[1]-a[1])]})}}
 /* tail feathers, worn low like a coat */
 for(const[q,l]of[[0,.46],[1,.40],[-1,.40]])S.add('tail1',blade(l,.125,{n:4,curl:.35,tip:.12,cup:.18,th:.22,base:.6}),(x,y)=>y>l*.80?'#5a1428':mix(rd,dk,cl(.1+y*2.4)),{m:aim([q*.040,.575,-.095],[q*.30,-.62,-.80],[0,.8,-.6])});
 /* shins, taped ankles, feet that hold on */
 S.add('legL',tube([[.112,.36,-.02],[.128,.235,-.075]],[.040,.027],6,1),lg);S.add('legL',orb(.032,0),lg,{p:[.128,.235,-.075]});S.add('shinL',tube([[.128,.235,-.075],[.150,.035,.015]],[.028,.023],6,1),lg);
 S.add('shinL',tube([[.1335,.185,-.054],[.1455,.075,-.004]],[.036,.033],7,1),tp);for(const v of[.45])S.add('shinL',new THREE.TorusGeometry(.0345,.0055,3,7).rotateX(PI/2),t2,{m:aim([.1335+.012*v,.185-.110*v,-.054+.050*v],[.012,-.110,.050+.03*(v-.4)])});
 for(const[a,l]of[[-.42,.120],[.14,.145],[.70,.120],[3.25,.080]]){const p=(q,y)=>[.150+sin(a)*l*q,y,.015+cos(a)*l*q];S.add('shinL',tube([p(0,.034),p(.45,.034),p(.82,.022)],[.027,.025,.017],5,2),lg);S.add('shinL',tube([p(.76,.024),p(1.0,.022),p(1.18,.004)],[.017,.012,.002],4,2),mk)}
 S.sigil({b:'chest',p:[0,.82,0],dir:[0,0,-1],r:.10})},

/* the buckeye, ripe, in what it fell out of */
NUTSACKER(S){const fw='#c98a50',fd='#a86c3a',dk='#2e1c14',cr='#f4e2b4',wd='#7a5638',w2='#4e3524',vn='#5a7a30',HC=[0,.885,.01],NC=[0,.580,0];
 base(S,.36,{rig:'biped',iris:'#7a9a1e',step:.17,heavy:.6,smile:0,noBlink:1,oneEye:1,cross:0,habits:['bow','look','scratch'],move:own(knight,small)});
 S.bone('chest','body',[0,.46,0]).bone('head','chest',[0,.800,0]).bone('visor','head',HC).bone('armL','chest',NS).bone('foreL','armL',NE).bone('stick','foreL',NH).bone('flail1','stick',[NH[0],NH[1]+.200,NH[2]]).bone('flail2','flail1',[NH[0],NH[1]+.200-LINK,NH[2]]).bone('shield','foreR',[-NH[0],NH[1],NH[2]]).bone('cape','chest',[0,.800,-.185]).bone('cape2','cape',[0,.50,-.33]).leg('legL','body',[.135,.36,0],[.165,0,.03],[.150,.185,-.045]);
 /* the nut: polished like a boot, with the pale patch every buckeye has */
 S.skin({tris:860,cols:.02,shade:.22},[S.E('chest',(x,y,z)=>mix(mix('#c8702e','#84391a',cl((y-.40)*2.6)),'#5a2410',cl((y-.70)*6)),NC,[.275,.235,.250])],
  [S.cut((x,y,z)=>z<0?.1:(Math.hypot(x/.150,(y-.565)/.128)+.06*sin(Math.atan2(y-.565,x)*3+.6)-1)*.12,cr),S.mark([.150,.715,.165],[.070,.040,.06],'#ffd2a0',{soft:.05,a:.85}),S.mark([-.185,.60,.16],[.030,.075,.06],'#e89050',{soft:.05,a:.7})]);
 /* deer legs, a deer's behind, and arms to match */
 S.skin({tris:640,cols:.012},[S.E('body',fw,[0,.375,-.01],[.190,.100,.165]),S.C('legL',fw,[.130,.36,0],[.150,.185,-.045],.082,.046,{k:.03}),S.C('shinL',fw,[.150,.185,-.045],[.163,.055,.022],.044,.034,{k:.01})]);
 S.skin({tris:360,cols:.012},[S.C('armL',fw,[.285,.730,0],[.395,.590,-.045],.062,.050),S.C('foreL',fw,[.395,.590,-.045],[.400,.470,.100],.050,.044,{k:.02}),S.E('foreL',fd,[.400,.452,.120],[.060,.056,.062],{k:.02}),S.C('foreL',fd,[.360,.462,.140],[.365,.490,.165],.024,.020,{k:.01})]);
 for(const[y,r]of[[.0,.066],[.055,.060]])S.add('foreL',new THREE.CylinderGeometry(r,r*1.12,.060,7,1,true),(x,Y,z)=>mix(wd,w2,.5+.5*sin(Math.atan2(z,x)*5+y*40)),{m:aim([.398,.545-y*.75,.010+y*1.0],[0,.62,-.78])});
 /* greaves of bark, and hooves */
 S.add('shinL',new THREE.CylinderGeometry(.056,.074,.125,8,1),(x,y,z)=>mix(wd,w2,.5+.5*sin(Math.atan2(z,x)*4+1)),{m:aim([.156,.115,-.008],[-.05,.9,-.42])});S.add('legL',cutout([[-.050,-.030],[.050,-.030],[.060,.030],[0,.072],[-.060,.030]],.020,.010),wd,{m:aim([.153,.200,.018],[0,1,-.1],[.12,0,1])});
 S.add('shinL',new THREE.CylinderGeometry(.046,.070,.066,8),dk,{p:[.165,.033,.034]});
 /* a belt of vine, a leaf in front, for decency */
 S.add('body',new THREE.TorusGeometry(.205,.022,5,16).rotateX(PI/2).scale(1,1,.90),(x,y,z)=>mix(vn,'#86a848',.5+.5*sin(Math.atan2(z,x)*9)),{p:[0,.408,0]});
 /* the husk. Skull piece, chin piece, and the bit that moves */
 const out=(x,y)=>mix('#548c28','#a6d04c',cl(.30+y*3.2)),put=(b,[o,i,e],m)=>{S.add(b,o,out,m);S.add(b,i,'#d8d49c',m);S.add(b,e,'#f6f1cf',m)},at={p:HC};
 S.skin({tris:180,shade:.1},[S.E('head','#3a1c10',HC,[.158,.160,.160])]);
 const wob=a=>.035*sin(a*7+1);const skull=shell([.200,.200,.205],.92,T-.92,()=>.02,a=>2.30+.10*cos(a)+wob(a),{na:11,nv:4});put('head',skull,at);S.add('head',shell([.200,.200,.208],-.94,.94,()=>.02,a=>1.02+.03*sin(a*9),{na:5,nv:3})[0],out,at);/* what shows when the visor is down */
 const chin=shell([.206,.200,.216],-.98,.98,a=>1.86+.05*a*a+.03*sin(a*9),a=>2.55+wob(a),{na:8,nv:2});put('head',chin,at);
 const vis=shell([.214,.214,.226],-1.10,1.10,()=>.03,a=>1.22+.19*cos(a*2.2)+.018*sin(a*11),{na:9,nv:5,th:.11,jag:.05});put('visor',vis,at);
 const sp=(b,f,a,v,l,C=HC,m)=>{const p=f(a,v,.985),d=[p[0],p[1]*1.05+.02,p[2]],M=aim([p[0]+(m?0:C[0]),p[1]+(m?0:C[1]),p[2]+(m?0:C[2])],d,abs(d[2])>abs(d[1])*2?[0,1,0]:[0,0,1]);S.add(b,thorn(l),(x,y)=>mix('#86b83a','#eef8b0',cl(y/l*1.2)),{m:m?m.clone().multiply(M):M})};
 for(const[a,v,l]of[[.0,.62,.10],[.62,.95,.095],[-.62,.95,.095],[.48,.32,.085],[-.48,.32,.085]])sp('visor',vis[3],a,v,l);
 for(const[a,v,l]of[[1.45,.95,.105],[-1.45,.95,.105],[2.4,.75,.10],[-2.4,.75,.10],[PI,1.35,.105],[1.9,1.65,.095],[-1.9,1.65,.095]])sp('head',skull[3],a,v,l);
 S.add('head',tube([[0,1.075,-.01],[.006,1.125,-.022],[.030,1.170,-.05]],[.036,.026,.024],7,3),'#8a6a34');
 for(const x of[-.075,-.025,.025,.075])S.add('head',new THREE.BoxGeometry(.012,.055,.008),'#2a3a14',{p:[x,.808,.198-abs(x)*.30],r:[.45,x*2.2,0]});
 for(const q of[1,-1])S.add('head',orb(.026,0),'#c8a050',{p:[q*.212,.892,.030],s:[.6,1,1]});
 /* the other two thirds of it, one on each shoulder */
 {const m=aim([.300,.775,-.005],[.62,.80,.02],[0,0,1]),pl=shell([.150,.122,.150],0,T,()=>.02,a=>1.62+.09*sin(a*3+1)+.05*sin(a*7),{na:10,nv:3,th:.12});put('armL',pl,{m});
  for(const[a,v,l]of[[.4,.08,.115],[.9,.80,.10],[2.2,.75,.10],[3.5,.80,.10],[5.0,.75,.10],[1.6,1.25,.085],[5.6,1.25,.085]])sp('armL',pl[3],a,v,l,HC,m)}
 /* the stick, the vine, the nut on the end of it. The nut has not hatched */
 const[hx,hy,hz]=NH;S.add('stick',tube([[hx,hy-.120,hz],[hx,hy+.05,hz],[hx,hy+.200,hz]],[.021,.018,.022],7,3),(x,y)=>mix(w2,'#a07848',.5+.5*sin(y*70)));S.add('stick',orb(.031,0),w2,{p:[hx,hy-.125,hz]});S.add('stick',new THREE.CylinderGeometry(.030,.026,.030,7),'#c8a050',{p:[hx,hy+.190,hz]});
 for(let i=0;i<2;i++){const y=hy+.200-LINK*i,b='flail'+(i+1);S.add(b,tube([[hx,y,hz],[hx+.012,y-LINK*.5,hz],[hx,y-LINK*(i?.45:1),hz]],[.013,.017,.013],5,3),vn);if(!i)S.add(b,orb(.022,0),'#86a848',{p:[hx,y-LINK,hz]})}
 {const c=[hx,hy+.200-LINK*2,hz];S.add('flail2',new THREE.SphereGeometry(BR,10,7),(x,y)=>mix('#548c28','#a6d04c',cl(.5+y*5)),{p:c});for(let i=0;i<15;i++){const y=1-(i+.5)/15*2,a=i*2.4,r=Math.sqrt(1-y*y),d=[cos(a)*r,y,sin(a)*r];if(y>.85)continue;S.add('flail2',thorn(.080,.32),(x,Y)=>mix('#86b83a','#eef8b0',cl(Y*14)),{m:aim([c[0]+d[0]*BR*.94,c[1]+d[1]*BR*.94,c[2]+d[2]*BR*.94],d,abs(d[1])>.7?[0,0,1]:[0,1,0])})}
  S.add('flail2',new THREE.TorusGeometry(BR*1.005,.007,3,12),'#f6f1cf',{p:c,r:[0,.5,0]})}
 /* the shield is the other nut */
 {const c=[-hx,hy,hz+.045];S.add('shield',new THREE.SphereGeometry(.128,11,5,0,T,0,1.35).rotateX(PI/2).scale(1,1.08,.62),(x,y,z)=>{const e=Math.hypot(x*1.05,y+.008)+.006*sin(Math.atan2(y,x)*3);return e<.060?cr:mix(mix('#c8702e','#7a3516',cl(.35-y*3)),'#ffd8a8',.6*cl(1-Math.hypot(x+.058,y-.082)*26))},{p:c});
  S.add('shield',new THREE.TorusGeometry(.126,.019,5,14).scale(1,1.08,1),out,{p:[c[0],c[1],c[2]+.018]});S.add('shield',new THREE.CircleGeometry(.126,14).rotateY(PI).scale(1,1.08,1),wd,{p:[c[0],c[1],c[2]+.008]});for(let i=0;i<9;i++){const a=i/9*T+.2;S.add('shield',thorn(.060,.30),(x,y)=>mix('#86b83a','#eef8b0',cl(y*18)),{m:aim([c[0]+sin(a)*.136,c[1]+cos(a)*.148,c[2]+.018],[sin(a),cos(a),.15])})}}
 /* a buckeye leaf has five fingers */
 for(const[a,l,w]of[[0,.62,.235],[.62,.60,.215],[-.62,.60,.215],[1.28,.44,.170],[-1.28,.44,.170]])S.add('cape',blade(l,w,{n:6,curl:.55,tip:.55,cup:.10,th:.10,base:.12}),(x,y)=>mix(abs(x)<1e-4?'#8cc860':'#4f9a3a','#e8a030',sm(.55,1.02,y/l)),{chain:['cape','cape2'],m:aim([sin(a)*.03,.815,-.205-.01*abs(a)],[sin(a),-cos(a),-.30],[0,.3,-1])});
 S.add('cape',orb(.036,0),'#c8a050',{p:[0,.815,-.215],s:[1,1,.7]});
 S.eyes({p:[0,.876,0],one:1,rx:.122,ry:.122,bulge:.16,lid:'#5a2c16'});S.sigil({b:'chest',p:[0,.57,0],dir:[0,0,-1],r:.13})},

/* the terror of the sea. Shorter than they said */
DUNKLUMP(S){const p1='#5f7e8e',p2='#86a4ae',p3='#4b6474',dk='#25313f',cr='#e9dcb8',ins='#5a2032',be='#f2b4a6',bd='#d98c86',sk='#66708a',s2='#4c5570',cw='#f0e8d4',tp='#f2d23a',pd='#dc7484';
 base(S,.20,{rig:'biped',iris:'#c87a28',step:.15,heavy:1,smile:0,cross:.26,angry:.4,habits:['stretch','look','scratch'],move:own(lump,scowl(.52,.24)),jaw:0});
 S.bone('bel','body',[0,.34,-.02]).bone('head','body',[0,.530,-.06]).bone('lid','head',[0,.665,-.22]).bone('jaw','head',[0,.640,-.20]).bone('armL','body',DS).bone('foreL','armL',DE).bone('tape','bel',[-.075,.335,.27]).bone('tail1','body',[0,.22,-.20]).bone('tail2','tail1',[0,.105,-.40]).leg('legL','body',[.150,.20,0],[.180,0,.03]);
 const back=(x,y,z)=>z-(.045+.05*sin(y*15+1)-.35*cl(abs(y-.36)-.16));
 S.skin({tris:1120,cols:.02,shade:.34},[S.E('bel',be,[0,.325,.035],[.268,.205,.238],{soft:.09}),S.E('body',be,[0,.420,-.05],[.245,.165,.185],{k:.08}),S.E('body',be,[.105,.470,.110],[.110,.068,.090],{k:.02,sym:1}),S.C('tail1',sk,[0,.22,-.16],[0,.105,-.38],.140,.085,{k:.08}),S.C('tail2',sk,[0,.105,-.38],[0,.062,-.56],.085,.040,{k:.03}),
   S.C('legL',sk,[.150,.20,0],[.178,.104,.01],.108,.098,{k:.045}),S.E('legL',sk,[.190,.050,.075],[.112,.046,.125],{k:.03})],
  [S.cut(back,(x,y,z)=>mix(sk,s2,cl((y-.25)*3+.2))),S.mark([0,.272,.262],[.030,.034,.06],'#a8545c',{soft:.028}),S.mark([.13,.455,.20],[.022,.018,.05],bd,{sym:1}),S.mark([0,.18,.16],[.16,.05,.12],bd,{soft:.10,a:.45})]);
 /* the study. It does not meet */
 {const n=22,g0=.30,P=[],C=[],O=[],F=(a,y)=>S.on([sin(a)*.05,y,cos(a)*.05-.01],[-sin(a),0,-cos(a)]),yy=a=>.338+.012*cos(a*2);for(let i=0;i<=n;i++){const a=g0+(T-2*g0)*i/n,r=[];for(const d of[.024,-.024]){const q=F(a,yy(a)+d);r.push(q?[q.p[0]+q.n[0]*.010,q.p[1],q.p[2]+q.n[2]*.010]:O[i-1][r.length])}O.push(r)}
  const q4=(a,b2,c,d)=>P.push(...a,...b2,...c,...a,...c,...d);for(let i=0;i<n;i++)q4(O[i][0],O[i][1],O[i+1][1],O[i+1][0]);const g=geo(P);S.add('bel',g,tp,{});
  const M=[];for(let i=0;i<n*3;i++){const a=g0+(T-2*g0)*(i+.5)/(n*3),q=F(a,yy(a)+.016-(i%3?0:.010)),h=i%3?.008:.016;if(!q)continue;const t=[cos(a)*.0042,0,-sin(a)*.0042],p=[q.p[0]+q.n[0]*.0135,yy(a)+.022,q.p[2]+q.n[2]*.0135];M.push(p[0]-t[0],p[1],p[2]-t[2],p[0]-t[0],p[1]-h*1.5,p[2]-t[2],p[0]+t[0],p[1]-h*1.5,p[2]+t[2],p[0]-t[0],p[1],p[2]-t[2],p[0]+t[0],p[1]-h*1.5,p[2]+t[2],p[0]+t[0],p[1],p[2]+t[2])}S.add('bel',geo(M),'#3a2c20');
  /* the loose end */const E=O[n],mid=[(E[0][0]+E[1][0])/2,(E[0][1]+E[1][1])/2,(E[0][2]+E[1][2])/2+.004];S.add('tape',new THREE.BoxGeometry(.046,.150,.006).translate(0,-.062,0),(x,y)=>tp,{p:mid});for(let i=0;i<5;i++)S.add('tape',new THREE.BoxGeometry(i%2?.016:.026,.0055,.002),'#3a2c20',{p:[mid[0]-(i%2?.013:.008),mid[1]-.018-i*.024,mid[2]+.0045]});S.add('tape',new THREE.BoxGeometry(.052,.020,.012),'#c8ccd8',{p:[mid[0],mid[1]-.138,mid[2]]})}
 /* arms like bollards. Three claws on each, webbed */
 S.skin({tris:360,cols:.02},[S.C('armL',sk,[.240,.500,-.03],[.430,.420,-.085],.082,.066),S.C('foreL',sk,[.435,.420,-.085],[.325,.330,.035],.066,.054,{k:.02}),S.E('foreL',sk,[.292,.318,.062],[.060,.056,.068],{k:.02}),S.E('foreL',pd,[.262,.306,.112],[.036,.052,.056],{k:.02})]);
 for(const[y,z]of[[.350,.150],[.306,.172],[.264,.150]])S.add('foreL',tube([[.285,y*.5+.155,z-.055],[.262,y,z],[.238,y-.006,z+.026]],[.026,.020,.003],6,3),cw);
 for(const[x,z]of[[.115,.170],[.190,.198],[.265,.165]])S.add('legL',tube([[x,.040,z-.03],[x+(x-.19)*.25,.036,z+.030],[x+(x-.19)*.4,.012,z+.062]],[.034,.024,.003],5,2),cw);
 S.add('body',cutout([[-.02,-.02],[.02,.17],[-.10,.215],[-.13,.10],[-.215,.10],[-.19,-.06]],.020,.012),pd,{p:[0,.36,-.175],r:[0,-PI/2,0]});S.add('tail2',cutout([[.06,.0],[-.03,.115],[-.10,.205],[-.115,.08],[-.20,.05],[-.13,-.01],[-.05,-.035]],.016,.010),pd,{p:[0,.085,-.46],r:[0,-PI/2,0]});
 /* the armour */
 const cut=(b,c,p,q,f,o)=>S._p(b,c,m=>{const X=m?-1:1;return{lo:p.map((v,i)=>(i?v:v*X)-q[i]),hi:p.map((v,i)=>(i?v:v*X)+q[i]),c:p,d(x,y,z){const a=(x*X-p[0])/q[0],b2=(y-p[1])/q[1],c2=(z-p[2])/q[2],k0=Math.hypot(a,b2,c2),k1=Math.hypot(a/q[0],b2/q[1],c2/q[2]);return Math.max(k1<1e-6?-.1:k0*(k0-1)/k1,f(x*X,y,z))}}},o),edge=y=>-.030+.050*cos((y-.72)*13);
 S.skin({tris:880,cols:.006,shade:.34},[cut('lid',(x,y)=>mix(p1,p2,cl((y-.76)*3)),[0,.770,.020],[.325,.215,.340],(x,y)=>.655-y,{k:.001}),S.E('lid',p2,[0,.735,.290],[.185,.090,.115],{k:.04}),
  cut('lid',p3,[0,.785,-.085],[.365,.235,.300],(x,y,z)=>Math.max(z-edge(y)-.02,.560-y),{k:.004}),cut('lid',p2,[.245,.730,.085],[.130,.120,.195],(x,y,z)=>.640-y,{k:.01,sym:1}),S.C('lid',p1,[.040,.888,.275],[.265,.918,.130],.050,.062,{k:.014,sym:1})],
  [S.cut((x,y,z)=>Math.max(z-edge(y)-.012,.668-y+(z>-.2?0:-1)),(x,y,z)=>mix(p3,'#3d5262',cl((.9-y)*2))),S.cut((x,y,z)=>Math.max(y-.668,Math.hypot(x*1.05,z-.02)-.31),ins),S.mark([.158,.818,.28],[.062,.060,.13],'#1d2030',{sym:1})]);
 S.skin({tris:440,cols:.01},[cut('jaw',(x,y)=>mix(cr,p1,cl((y-.50)*8)),[0,.655,.030],[.348,.185,.340],(x,y)=>y-.655,{k:.001}),S.E('jaw',p1,[0,.570,.290],[.200,.070,.100],{k:.05})],[S.cut((x,y,z)=>Math.max(.636-y,Math.hypot(x,z-.045)-.300),ins)]);
 S.add('jaw',orb(.17,1),'#ef7684',{p:[0,.640,.10],s:[1,.26,1.2]});
 /* two spades down, two spades up, one long edge of bone between them */
 const blades=(b,rx,rz,z0,y0,dir,tip,len,w)=>{const A=[];for(let i=-6;i<=6;i++)A.push(i/6*1.75);for(const s2 of[-1,1])for(const q of[-1,-.62,-.55,.55,.62,1])A.push(s2*(tip+q*w));A.sort((x,y)=>x-y);const h=a=>{const u=abs((abs(a)-tip)/w),v=u<.6?1-.10*u:u<1?.94*(1-(u-.6)/.4*.92):0;return .030+.014*cos(a*.8)+len*v},P=[],pt=(a,v,o)=>{const q=h(a),t=v*q,i=1-(o?.09:0)-.10*t*(o?0:1);return[sin(a)*rx*i,y0+dir*(t-.03),z0+cos(a)*rz*i]},Q=(a,b2,c,d)=>dir<0?P.push(...a,...b2,...c,...a,...c,...d):P.push(...a,...c,...b2,...a,...d,...c);
  for(let i=0;i<A.length-1;i++){const a=A[i],e=A[i+1];if(e-a<1e-5)continue;Q(pt(a,0,0),pt(a,1,0),pt(e,1,0),pt(e,0,0));Q(pt(e,0,1),pt(e,1,.6),pt(a,1,.6),pt(a,0,1));Q(pt(a,1,0),pt(a,1,.6),pt(e,1,.6),pt(e,1,0));/* and a top, for who looks down on it from behind with the mouth open */if(dir<0)Q(pt(e,0,0),pt(e,0,1),pt(a,0,1),pt(a,0,0))}S.add(b,geo(P),(x,y)=>mix('#d9c294','#fff6dc',cl(abs(y-y0)*9)))};
 blades('lid',.345,.445,.0,.690,-1,.230,.150,.165);blades('jaw',.362,.355,.030,.632,1,.70,.092,.150);
 S.stick('lid',new THREE.TorusGeometry(.074,.023,4,12).rotateX(PI/2),(x,y,z)=>abs(sin(Math.atan2(z,x)*2+.8))<.16?'#a8956c':cr,{from:[.158,.818,0],dir:[-.12,0,-1],sink:-.008,sym:1});
 for(const q of[1,-1]){const E=[];for(let y=.985;y>.64;y-=.07)E.push([0,y,edge(y)+.012]);draw(S,'lid',E,.012,dk,{dir:[-q,0,0],even:1});draw(S,'lid',[[0,.800,edge(.8)+.02],[0,.775,.10],[0,.790,.17]],.010,dk,{dir:[-q,0,0]});draw(S,'lid',[[0,.775,-.10],[0,.805,-.19],[0,.775,-.29]],.012,dk,{dir:[-q,0,0]})}
 draw(S,'lid',[[0,.972],[.014,.935],[-.010,.880],[.0,.800]],.011,dk);
 /* something once left a mark on it. It was not asked back */
 draw(S,'lid',[[-.275,.905],[-.200,.845],[-.150,.750],[-.085,.690]],.015,'#e8c4bc');for(const[x,y]of[[-.238,.876],[-.186,.822],[-.146,.748],[-.112,.712]])draw(S,'lid',[[x-.030,y-.020],[x+.030,y+.020]],.007,'#e8c4bc');
 for(const[y,z,q]of[[.985,-.02,.058],[.960,-.20,.064],[.850,-.37,.060],[.700,-.40,.046]])S.stick('lid',new THREE.ConeGeometry(q,q*1.25,6,1).translate(0,q*.4,0),(x,Y)=>mix(p2,cr,cl(Y/q*1.2)),{from:[0,y,z],dir:[0,-(y-.72),-(z+.05)],sink:.005,s:[.62,1,1.25],face:[0,1,-.4]});
 for(const[x,y,z]of[[.32,.86,.02],[.355,.70,.12],[.31,.690,.24],[.38,.72,-.08]])S.stick('lid',orb(.020,0),cr,{from:[x*.7,y,z*.7],dir:[-x,-(y-.76),-z],sink:.004,s:[1,.7,1],sym:1});
 /* barnacles. They came with the brow */
 {const bn=new THREE.CylinderGeometry(.015,.032,.036,6,1,true).translate(0,.014,0),hole=new THREE.CircleGeometry(.010,6).rotateX(-PI/2).translate(0,.0335,0);for(const[x,y,z,s]of[[.20,.96,.17,1.25],[.262,.935,.115,1],[.150,.965,.215,.9],[.235,.90,.20,.85],[.10,.99,.12,1.1],[-.29,.90,.05,1.1],[-.315,.86,.10,.8],[-.24,.96,-.05,.9]]){const o={from:[x*.6,y-.03,z*.6],dir:[-x,-(y-.75),-z],sink:.004,s};S.stick('lid',bn,(X,Y)=>mix('#a89a86','#fff4e0',cl(Y*26)),o);S.stick('lid',hole,'#e2d0b4',o)}}
 S.eyes({p:[.158,.818,0],rx:.055,ry:.056,b:'lid',dir:[-.12,0,-1],bulge:.22,lid:p3,out:.006});S.sigil({b:'lid',p:[0,.82,0],dir:[0,0,1],r:.13})}};
