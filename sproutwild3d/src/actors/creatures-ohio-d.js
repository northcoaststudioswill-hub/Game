/* Three more Northeast Ohio buddies: RIVETROUT (a steel-headed trout in waders who has had it with the river), DANGIT (the beaver kit that
   eats cars and did nothing) and DAMNIT (the same beaver, on battery power). Data: core/species-ohio-d.js. Design: docs/OHIO.md A4.
   Each has its own way of moving: opt.move, called by creatures-anim.js once a frame after the common pose and before the feet are planted.
   X is what the animator hands over, P its channels, X.s what the body remembers between frames. Nothing is allocated per frame. */
import {THREE,damp} from '../core/kit.js';
import {ell,mix,tube,blade,block,orb} from './creatures-geo.js';
import {T,base,cutout} from './creatures-species.js';
const sin=Math.sin,cos=Math.cos,abs=Math.abs,PI=Math.PI,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},bump=(a,b,x)=>x<=a||x>=b?0:sin((x-a)/(b-a)*PI),lp=(a,b,k)=>a+(b-a)*k;
const own=f=>X=>{X.s=null;X.pose=P=>f(X,P);return X};
const slab=(x,y,z)=>new THREE.BoxGeometry(x,y,z);
/* a bent sheet of metal with a thickness: columns xs, rows vs (0 bottom..1 top), edges lo(x) hi(x), front z(x,y). Doors, bumpers, teeth, number plates */
function sheet(xs,vs,lo,hi,z,d){const P=[],N=[],at=(x,v,o)=>{const a=lo(x),y=a+(hi(x)-a)*v;return[x,y,z(x,y)-o]},nr=(x,v,s)=>{const e=.002,a=at(x,v,0),b=at(x+e,v,0),c=at(x,v+e,0),U=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],W=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=[U[1]*W[2]-U[2]*W[1],U[2]*W[0]-U[0]*W[2],U[0]*W[1]-U[1]*W[0]],l=Math.hypot(...n)*s||1;return n.map(q=>q/l)},
  q=(A,B,C,D,n)=>{for(const[p,m]of[[A,n[0]],[B,n[1]],[C,n[2]],[A,n[0]],[C,n[2]],[D,n[3]]]){P.push(...p);N.push(...m)}},n1=xs.length-1,m1=vs.length-1;
 for(let i=0;i<n1;i++){const a=xs[i],b=xs[i+1];for(let j=0;j<m1;j++){const u=vs[j],v=vs[j+1];q(at(a,u,0),at(b,u,0),at(b,v,0),at(a,v,0),[nr(a,u,1),nr(b,u,1),nr(b,v,1),nr(a,v,1)])}
  q(at(b,0,d),at(a,0,d),at(a,1,d),at(b,1,d),[nr(b,.5,-1),nr(a,.5,-1),nr(a,.5,-1),nr(b,.5,-1)]);const up=[0,1,0],dn=[0,-1,0];q(at(a,1,0),at(b,1,0),at(b,1,d),at(a,1,d),[up,up,up,up]);q(at(a,0,d),at(b,0,d),at(b,0,0),at(a,0,0),[dn,dn,dn,dn])}
 const R=[1,0,0],L=[-1,0,0];q(at(xs[n1],0,0),at(xs[n1],0,d),at(xs[n1],1,d),at(xs[n1],1,0),[R,R,R,R]);q(at(xs[0],0,d),at(xs[0],0,0),at(xs[0],1,0),at(xs[0],1,d),[L,L,L,L]);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));return g}
const lin=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);
/* cartoon chrome: sky, a hard dark horizon, ground. v 0..1 from the bottom, and the rows that keep its edges sharp */
const CV=[0,.30,.305,.46,.465,1],chr=v=>v<.302?mix('#7f94a8','#cfdde8',cl(v*3.2)):v<.462?'#3c4a5c':mix('#f8fdff','#9fc4dc',cl((v-.465)*1.9));
/* half a ball: a rivet, 15 triangles */
const stud=r=>new THREE.SphereGeometry(r,5,2,0,T,0,PI/2);
/* a flat strap laid on the body: pts on it seen from dir */
function strap(S,b,pts,dir,w,c,o={}){const h=pts.map(p=>S.on(p,dir)).filter(Boolean),P=[],N=[],d=new THREE.Vector3(...dir),t=new THREE.Vector3();if(h.length<2)return;const E=h.map((q,i)=>{const A=h[Math.max(0,i-1)].p,B=h[Math.min(h.length-1,i+1)].p;t.set(B[0]-A[0],B[1]-A[1],B[2]-A[2]).cross(d).normalize();return[-1,1].map(e=>q.p.map((v,a)=>v+t.getComponent(a)*w*e+q.n[a]*.011))});
 for(let i=0;i<h.length-1;i++)for(const[a,e]of[[i,0],[i,1],[i+1,1],[i,0],[i+1,1],[i+1,0]]){P.push(...E[a][e]);N.push(...h[a].n)}
 const u=[P[3]-P[0],P[4]-P[1],P[5]-P[2]],v=[P[6]-P[0],P[7]-P[1],P[8]-P[2]];if((u[1]*v[2]-u[2]*v[1])*N[0]+(u[2]*v[0]-u[0]*v[2])*N[1]+(u[0]*v[1]-u[1]*v[0])*N[2]<0)for(let i=0;i<P.length;i+=9)for(let j=0;j<3;j++){let q=P[i+3+j];P[i+3+j]=P[i+6+j];P[i+6+j]=q;q=N[i+3+j];N[i+3+j]=N[i+6+j];N[i+6+j]=q}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));S.add(b,g,c,o)}
/* a flat piece of plate, no bevel */
const plank=(q,d)=>{const g=new THREE.ExtrudeGeometry(new THREE.Shape(q.map(p=>new THREE.Vector2(...p))),{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);g.deleteAttribute('uv');return g};
/* an ellipsoid cut by a plane or anything else, melted like the rest */
const cutE=(S,b,c,p,r,f,o)=>S._p(b,c,m=>{const e=ell(m?[-p[0],p[1],p[2]]:p,r);return{lo:e.lo,hi:e.hi,c:e.c,d:(x,y,z)=>Math.max(e.d(x,y,z),f(m?-x:x,y,z))}},o);

/* ---------- RIVETROUT: the river pushes. It pushes back. There is no river ---------- */
function river(X,P){const{b,t,dt,ph,mg,run,air,swim,clip,ct,k,c}=X,s=X.s||(X.s={ba:b('base'),bd:b('body'),ch:b('chest'),hd:b('head'),jw:b('jaw'),L:b('armL'),R:b('armR'),l:b('foreL'),fr:b('foreR'),t1:b('tail1'),t2:b('tail2'),fl:b('fly'),q:0,z:0,r:0,hu:0,fy:0,fv:0,pz:0});
 const zz=clip==='sleep'||clip==='curl'?1:0;s.q=damp(s.q,!clip&&mg<.1&&!air&&!swim?1:0,5,dt);s.z=damp(s.z,zz,3.2,dt);s.r=damp(s.r,Math.max(run*mg,swim*.95),6,dt);s.hu=damp(s.hu,clip==='hurt'?1:0,16,dt);
 const q=s.q,r=s.r,z=s.z,wk=mg*(1-r),u=(t*.13+c.seed)%1;
 /* standing still it wades: leans in further and further, loses ground, digs in again */
 const push=sm(0,.46,u)*(1-sm(.84,.97,u)),slip=sm(.40,.80,u)-sm(.84,1,u),sh=sin(t*23)*.012*sm(.3,.6,u)*(1-sm(.8,.86,u));
 s.bd.rotation.x+=q*(.05+.20*push);s.ba.position.z-=q*slip*.10*k;s.bd.rotation.z+=q*(sh+.03*sin(t*1.1));s.ch.rotation.y+=q*.06*sin(t*1.7);s.hd.rotation.x-=q*(.10+.14*push)+wk*.10;
 /* wading walk: the shoulders do the work, the head stays down */
 s.ch.rotation.z+=wk*.15*sin(ph);s.ch.rotation.y+=wk*.22*sin(ph);s.hd.rotation.y-=wk*.20*sin(ph);s.hd.rotation.z-=wk*.10*sin(ph);s.bd.rotation.x+=wk*.16;s.bd.position.y+=wk*.012*k*sin(ph*2);
 /* and when it has somewhere to be, it swims. The river is wherever it says it is */
 const w=ph*1+t*3*swim;s.bd.rotation.x+=r*1.14-r*X.pitch*.4;s.bd.position.y+=r*.12*k+r*.02*k*sin(w*2);s.bd.position.z-=r*.16*k;s.bd.rotation.y+=r*.15*sin(w);s.ch.rotation.y+=r*.12*sin(w-.7);s.hd.rotation.x-=r*1.0;s.hd.rotation.y-=r*.20*sin(w-.3);
 /* arms */
 const pf=q*(.30+.45*push),hp=clip==='happy'?ct/1.35:-1,fx=hp>0?sm(.56,.68,hp)*(1-sm(.94,1,hp)):0,lf=hp>0?bump(.05,.60,hp):0,hit=clip==='attack'?sm(.26,.40,ct/.55)*(1-sm(.70,1,ct/.55)):clip==='strong'?sm(.40,.49,ct/.95)*(1-sm(.74,1,ct/.95)):clip==='b_dash'?sm(.1,.3,ct/.5):0,wd=clip==='strong'||clip==='windup'||clip==='roar'?cl(P.arm*.6):0;
 for(const[A,F,e]of[[s.L,s.l,1],[s.R,s.fr,-1]]){A.rotation.x+=-pf*.75+r*.50-hit*-1.15-z*1.18+wk*e*.18*sin(ph);A.rotation.z+=e*(.10*q+.16*wk+.05*sin(t*2.2)*q-r*(.42+.08*sin(w*2))+wd*.3);F.rotation.x+=-pf*1.0+r*.34+hit*.6-.10-wk*.35+z*.1;
  /* the flex. Every time */
  if(fx>.01||lf>.01){A.rotation.x*=1-fx;A.rotation.y*=1-fx;A.rotation.z=lp(A.rotation.z,e*1.95,fx);F.rotation.x*=1-fx;F.rotation.z+=e*(1.75+.14*sin(t*21))*fx;A.rotation.x+=lf*1.1}}
 if(P.thump>.01){/* two knocks on its own forehead: still there */const a=P.thump,n=abs(sin(t*9.5));s.R.rotation.x-=2.1*a;s.R.rotation.z+=.45*a;s.fr.rotation.x-=(1.05+.45*n)*a;s.hd.rotation.z+=.07*a*sin(t*70)*(1-n)}
 if(clip==='notice'){const a=sm(.12,.32,ct/.85)*(1-sm(.86,1,ct/.85));s.R.rotation.x-=1.35*a;s.fr.rotation.x+=.30*a;s.R.rotation.z=-.10*a}
 if(clip==='raise'||P.armRc>.01)s.R.rotation.x-=.3*P.armRc;
 /* it hits things with the part of it that is an anvil */
 s.bd.rotation.x+=hit*.26-.16*wd;s.hd.rotation.x+=hit*.05-.24*wd*(1-hit);s.ba.position.z+=hit*.08*k;s.bd.position.y+=hit*.06*k;s.ch.rotation.x+=hit*.15;
 if(hp>=0){s.ba.rotation.y=0;s.ba.position.y=.62*lf*k;s.bd.rotation.x=lp(-.75,1.05,sm(.05,.55,hp))*sm(0,.1,hp)*(1-sm(.52,.62,hp))-.12*fx;s.bd.rotation.z=0;s.t1.rotation.x+=.9*lf;s.hd.rotation.x-=.15*fx;s.hd.rotation.z+=.10*fx*sin(t*10)}
 /* hit it, and it rings */
 s.hd.rotation.z+=s.hu*.13*sin(t*97);s.hd.rotation.y+=s.hu*.08*sin(t*83);s.bd.rotation.x+=s.hu*.12;
 /* sleeps standing, head stuck in the ground, so that nothing can carry it off */
 if(z>.005){s.bd.rotation.x=lp(s.bd.rotation.x,1.22+.018*sin(t*1.7),z);s.bd.position.y=lp(s.bd.position.y,(.315+.006*sin(t*1.7))*k,z);s.bd.position.z-=.14*k*z;s.bd.rotation.z*=1-z;s.hd.rotation.x=lp(s.hd.rotation.x,-.10,z);s.hd.rotation.z*=1-z;s.hd.rotation.y*=1-z;s.ch.rotation.x*=1-z}
 /* landed: two slaps on the deck */
 const fa=P.fall,fp=clip==='faint'?bump(.72,.98,ct)+.7*bump(1.05,1.28,ct)+.3*bump(1.7,1.85,ct):0;if(fa>.01){s.ba.position.y+=(.08*fa+.05*fp)*k;s.L.rotation.z+=.5*fa*fp}
 /* tail: dragged, swished, or doing all the work */
 s.t1.rotation.set(-.10*sin(t*1.3)*q-.35*z+r*.15+fa*.5,(q*.20*sin(t*1.9)+wk*.42*sin(ph+.6)+r*.55*sin(w-1.3))+X.turn*-.05,0);s.t1.rotation.x+=hp>0?.9*lf:0;s.t2.rotation.set(-.12*q+.1*r+.25*z,q*.28*sin(t*1.9-.8)+wk*.5*sin(ph-.3)+r*.75*sin(w-2.2)+z*.35*sin(t*.9)+fp*.9,0);
 s.jw.rotation.x=.55*cl(P.mouth)*(1-.85*hit)+q*.05*(.5+.5*sin(t*1.9))+.10*r+.13*z*(.5+.5*sin(t*1.7));
 /* the fly in its gill */
 const pz=s.bd.rotation.x+s.hd.rotation.x;s.fv+=((-pz-s.fy)*90-s.fv*5+(s.hu*sin(t*60)-sin(ph*2)*mg*.4)*12)*dt;s.fy+=s.fv*dt;s.fy=cl(s.fy,-1.6,1.2);s.fl.rotation.set(s.fy,.3*sin(t*2.1),0);
 P.lid=Math.max(P.lid,.10*q*push)}

/* ---------- DANGIT: did not do it ---------- */
function dangit(X,P){const{b,t,dt,ph,mg,run,air,swim,clip,ct,k,c}=X,s=X.s||(X.s={ba:b('base'),bd:b('body'),hd:b('head'),te:b('teeth'),jw:b('jaw'),L:b('armL'),R:b('armR'),l:b('foreL'),fr:b('foreR'),t1:b('tail1'),di:b('dish'),sn:b('snack'),wi:b('wire'),a:1,ov:0,z:0,q:0,r:0,hu:0,sp:0,ey:0,n:0,cy:.5});
 const zz=clip==='sleep'||clip==='curl'?1:0,eat=clip==='eat'||clip==='scratch'?1:0;s.z=damp(s.z,zz,3.5,dt);s.q=damp(s.q,mg<.1&&!air&&!swim&&(!clip||clip==='look')?1:0,6,dt);s.r=damp(s.r,run*mg,7,dt);s.hu=damp(s.hu,clip==='hurt'?1:0,14,dt);
 const q=s.q,r=s.r,z=s.z,wk=mg*(1-r),seen=abs(X.ly)>.02||abs(X.lp)>.03;
 /* where the bumper is. 0: in front of the teeth. 1: nowhere, officer. Alone, it takes it out for a bite now and then */
 const u=(t*.09+c.seed)%1,sneak=q>.5&&!seen&&u<.42?1:0,hide=eat||sneak||zz?0:1;s.a=damp(s.a,hide,hide?13:6,dt);s.n=damp(s.n,(eat||sneak)&&s.a<.12?1:0,9,dt);s.ov=damp(s.ov,run*mg>.35||clip==='happy'||clip==='faint'?1:0,9,dt);
 /* innocent: up and down on its heels, eyes on the sky */
 const wh=q*(1-s.n)*hide,ro=sin(t*2.6);s.bd.rotation.x+=wh*(.07*ro-.05);s.ba.position.y+=wh*.012*k*(ro+1);s.bd.rotation.z+=wh*.05*sin(t*1.3);s.hd.rotation.x-=wh*(.16+.05*sin(t*1.3));s.hd.rotation.z+=wh*.10*sin(t*1.3+.4);s.hd.rotation.y*=1-.7*wh;s.ey=damp(s.ey,wh,7,dt);
 /* corn on the cob: along, ping, back to the start */
 s.cy+=dt*.62*s.n;if(s.cy>1)s.cy-=1;const cx=s.cy<.86?lp(-.13,.13,s.cy/.86):lp(.13,-.13,(s.cy-.86)/.14),ch=s.n*abs(sin(t*21));s.te.position.y+=.022*k*ch;s.hd.rotation.x+=s.n*(.10+.05*ch);s.hd.rotation.y+=s.n*-cx*1.3;
 /* the bumper goes round the outside, over the head on the run, and to bed with it */
 const a=s.a*PI,o=s.ov*(1-z),B=s.sn,ax=sin(a)*.34*k,az=cos(a)*(s.a>.5?.215:.300)*k;B.position.set(lp(ax-cx*s.n*.9*k,0,o)+o*.01*k*sin(ph*2),lp(lp(.275,.250,s.a)*k,(.755+.015*abs(sin(ph)))*k,o),lp(az,.05*k,o));B.rotation.set(-.25*(1-s.a)*(1-o),a*(1-o)+o*.10*sin(t*9),(o*.10*sin(ph)+s.n*.04*sin(t*21))*(1-z));
 if(z>.01){B.position.lerp(_v.set(0,.185*k,.235*k),z);B.rotation.set(0,0,.5*z)}
 /* paws follow the goods */
 const f=(1-s.a)*(1-o)*(1-z);for(const[A,F,e]of[[s.L,s.l,1],[s.R,s.fr,-1]]){A.rotation.x+=-1.35*f+.95*s.a*(1-o)*(1-mg*.5)-.95*z;A.rotation.x=lp(A.rotation.x,-2.80,o);A.rotation.y+=e*(-.25*f+.35*z*-1);A.rotation.z+=e*(.30*f+.10*s.a+.25*o);F.rotation.x+=-.75*f+.45*s.a*(1-o)+.10-.5*z-.1*o;F.rotation.y+=e*-.5*s.a*(1-o);A.scale.set(1,1+.62*o,1)}
 /* waddle, then a getaway */
 s.bd.rotation.z+=wk*.13*sin(ph);s.bd.rotation.y+=wk*.16*sin(ph);s.hd.rotation.z-=wk*.16*sin(ph);s.bd.rotation.x+=r*.10;s.bd.position.y+=r*.035*k*abs(sin(ph));s.hd.rotation.x-=r*.12;s.hd.rotation.y+=r*.34*sin(ph*.5);
 /* the hubcap: a dish, a sail, a bed, a bat */
 const A2=clip==='attack'||clip==='strong'||clip==='b_smash'?1:0,V=clip==='strong'?ct/.95:clip==='b_smash'?ct/.85:-1,sw=V>0?sm(.36,.74,V):0,bt=V>0?sm(.10,.32,V)*(1-sm(.80,1,V)):0;
 if(V>0){s.ba.rotation.y+=sw*T;s.bd.rotation.x-=P.pitch*.7}
 s.sp+=dt*(1.0+17*r+14*(clip==='happy'?1:0)+6*z*0+22*s.hu+.9*z);if(s.sp>T*50)s.sp-=T*50;
 const tw=.05*sin(t*2.1)+.10*wk*sin(ph)-X.turn*.06;s.t1.rotation.set(.06*sin(t*1.7)-.12*cl(P.ear,-1,1)-1.05*bt+.18*r*sin(ph*2)+wk*.10*sin(ph*2),tw,.10*sin(t*1.2)*(1-z)+(clip==='happy'?.35*sin(t*19):0)+.9*s.hu*0);s.di.rotation.set(.22*sin(t*1.1)*q*.5+1.0*bt,0,0);s.di.rotateZ(s.sp);
 /* asleep in its own hubcap, feet up, arms round the bumper, going slowly round */
 if(z>.005){s.ba.rotation.y+=z*.0+.35*z*sin(t*.35);s.bd.rotation.x=lp(s.bd.rotation.x,-1.02+.05*sin(t*1.2),z);s.bd.rotation.z=lp(s.bd.rotation.z,.09*sin(t*.8),z);s.bd.position.y=lp(s.bd.position.y,.200*k,z);s.bd.position.z=lp(s.bd.position.z,-.02*k,z);s.hd.rotation.x=lp(s.hd.rotation.x,.42,z);s.t1.rotation.x=lp(s.t1.rotation.x,.35,z);s.t1.rotation.z*=1-z;s.t1.rotation.y*=1-z;_q.copy(s.bd.quaternion).multiply(s.t1.quaternion).invert();_p.setFromEuler(_e.set(-PI/2,0,s.sp*.35)).premultiply(_q);s.di.quaternion.slerp(_p,z);s.bd.updateMatrix();s.t1.updateMatrix();_v.set(0,.060*k,-.10*k).applyMatrix4(_n.copy(s.bd.matrix).multiply(s.t1.matrix).invert());s.di.position.lerp(_v,z)}
 /* a tuning fork */
 s.te.rotation.set(-.45*cl(P.mouth)*(1-s.n),s.hu*.16*sin(t*88),s.hu*.20*sin(t*101));s.jw.rotation.x=.40*cl(P.mouth)+.35*s.n*(1-ch);s.te.position.z+=.02*k*s.n;
 if(clip==='attack'){const v=ct/.55;s.hd.rotation.x+=-.35*bump(0,.4,v)+.45*bump(.32,.85,v);s.te.rotation.x=-.7*bump(.05,.5,v)}
 s.wi.rotation.set(.2*sin(t*2.7)+r*-.8,0,.18*sin(t*2.1)+.4*wk*sin(ph));
 }
const _v=new THREE.Vector3(),_w=new THREE.Vector3(),_n=new THREE.Matrix4(),_q=new THREE.Quaternion(),_p=new THREE.Quaternion(),_e=new THREE.Euler();
const dangitFace=(X,P,f)=>{const s=X.s;if(!s)return;const F=f.uFace.value,g=f.uGaze.value;if(s.ey>.3){g.x=.24*(sin(X.t*.7)>0?1:-1);g.y=.26;F.y=0}if(s.n>.5){g.z*=1.15;F.x=Math.min(F.x,.0)}};

/* ---------- DAMNIT: half mechanic, half what was wrong with the car ---------- */
function damnit(X,P){const{b,t,dt,ph,mg,run,air,swim,clip,ct,k,c}=X,s=X.s||(X.s={ba:b('base'),bd:b('body'),ch:b('chest'),hd:b('head'),te:b('teeth'),jw:b('jaw'),go:b('gog'),L:b('armL'),R:b('armR'),l:b('foreL'),fr:b('foreR'),HA:b('handA'),HB:b('handB'),arc:b('arc'),do:b('door'),t1:b('tail1'),wh:b('wheel'),q:0,z:0,r:0,hu:0,sp:0,g:0,d:0,dv:0,cl:0,hm:0,st:0,on:0});
 const zz=clip==='sleep'||clip==='curl'?1:0;s.z=damp(s.z,zz,3,dt);s.q=damp(s.q,!clip&&mg<.1&&!air&&!swim?1:0,6,dt);s.r=damp(s.r,run*mg*(1-air),5.5,dt);s.hu=damp(s.hu,clip==='hurt'?1:0,14,dt);s.hm=damp(s.hm,clip==='hum'?1:0,9,dt);
 const q=s.q,r=s.r,z=s.z,wk=mg*(1-r);
 /* it turns over, and over, and does not start. Slumps. Taps the clamps together instead */
 const u=(t*.12+c.seed)%1,cr=q*(u>.10&&u<.30&&(u*31)%1<.72?1:0),sl=q*sm(.30,.34,u)*(1-sm(.42,.52,u)),tap=q*Math.max(bump(.56,.62,u),bump(.64,.70,u));
 s.bd.position.y+=cr*.012*k*sin(t*74)-sl*.03*k;s.bd.rotation.z+=cr*.018*sin(t*61);s.hd.rotation.x+=.05*q+.26*sl;s.ch.rotation.x+=.12*sl+.03*q*sin(t*1.7);s.wh.rotation.set(0,0,0);
 /* a walk with a wallet in the back pocket */
 s.ch.rotation.z+=wk*.13*sin(ph);s.ch.rotation.y+=wk*.24*sin(ph);s.hd.rotation.y-=wk*.22*sin(ph);s.hd.rotation.z-=wk*.10*sin(ph);s.bd.rotation.x+=wk*.10;
 /* clamps: at its sides, together, on its own ears */
 const V=clip==='strong'?ct/.95:clip==='b_smash'?ct/.85:-1,zap=clip==='attack'?sm(.28,.42,ct/.55)*(1-sm(.74,1,ct/.55)):0,up=V>0?sm(.02,.24,V)*(1-sm(.38,.48,V)):0,dn=V>0?sm(.38,.48,V)*(1-sm(.76,1,V)):0,hp=clip==='happy'?1:0,wd=clip==='windup'||clip==='roar'?cl(P.arm*.9):0,to=Math.max(tap,zap,dn,up*.8,wd,.55*r,.9*z*0);
 for(const[A,F,e]of[[s.L,s.l,1],[s.R,s.fr,-1]]){if(clip==='attack'||V>0||clip==='windup'){A.rotation.set(0,0,0);F.rotation.set(0,0,0)}
  const hm=s.hm;A.rotation.x+=-.16-.60*tap-1.05*zap-2.55*up-1.10*dn-.80*wd-.85*r-1.25*hm-.55*z+wk*e*.10*sin(ph);A.rotation.y+=e*(-.62*tap-.62*zap-.30*up-.60*dn-.62*wd-.30*r-.35*z);A.rotation.z+=e*(.05+.05*q*sin(t*1.7)+.12*wk+.75*hm+.10*r-.05*to)+e*hp*.35;F.rotation.x+=-.30-.80*tap-.30*zap-.35*up-.25*dn-.55*wd-.55*r-1.35*hm-.50*z-hp*.5;F.rotation.y+=e*(-.20*to-.9*hm);const H=e>0?s.HA:s.HB;H.rotation.set(-(A.rotation.x+F.rotation.x)*.92*(1-hm)*(1-.8*up),-e*.32*to,0)}
 if(V>0||clip==='attack'){s.bd.rotation.x+=-.10*up-P.pitch*.35;s.ch.rotation.x+=.15*dn-.15*up}
 /* jump start: every hair, both lamps */
 if(s.hm>.02){const z2=s.hm*(ct>.45&&ct<1.35?1:0);s.hd.rotation.z+=z2*.10*sin(t*77);s.bd.position.y+=z2*.02*k*abs(sin(t*50));s.ch.scale.multiplyScalar(1+.035*z2*abs(sin(t*63)))}
 /* flat out it drives: weight back on the spare wheel, heels out in front, steering with its shoulders */
 const vx=X.turn;s.bd.rotation.x+=-r*(.62+X.pitch*.9)+r*.02*sin(t*55);s.bd.position.y+=r*(-.02+.008*sin(t*49))*k;s.bd.position.z-=r*.02*k;s.bd.rotation.z-=r*vx*.10;s.ch.rotation.x+=r*.34;s.hd.rotation.x+=r*.28;s.hd.rotation.y+=r*vx*.1;
 s.sp-=dt*(X.sp/X.h/(.235*k)*r+q*.3+(cr?9:0)+22*hp+(V>0?20*up:0));if(s.sp<-T*50)s.sp+=T*50;
 /* the wheel: up behind it like a flag, or down on the road and turned to roll */
 const dn2=r,sit=z;s.t1.rotation.set(-.10*sin(t*1.6)*(1-dn2)+.10*wk*sin(ph*2)-.86*dn2-1.10*sit-.10*cl(P.tail,-1,1),(.10*sin(t*1.1)+.12*wk*sin(ph))*(1-dn2)*(1-sit)-vx*.05,0);
 s.wh.rotation.y=(PI/2)*dn2;if(dn2>.02)s.wh.rotation.x=(1-0)*(-s.t1.rotation.x-s.bd.rotation.x)*dn2*0;s.wh.rotateZ(s.sp);if(sit>.01)s.wh.rotation.x-=.0;
 if(dn2>.01||sit>.01){/* find the ground: the tyre sits on it, whatever the back is doing */s.ba.updateMatrix();s.bd.updateMatrix();s.t1.updateMatrix();_v.copy(s.wh.position).applyMatrix4(s.t1.matrix).applyMatrix4(s.bd.matrix);const want=lp(.235,.07,sit)*k,D=(want-_v.y)*Math.max(dn2,sit);_n.copy(s.bd.matrix).multiply(s.t1.matrix).setPosition(0,0,0).invert();_w.set(0,D,0).applyMatrix4(_n);s.wh.position.add(_w)}
 /* asleep on the spare, parked, battery on charge */
 if(z>.005){s.bd.position.y=lp(s.bd.position.y,(.215+.006*sin(t*1.6))*k,z);s.bd.position.z-=.12*k*z;s.bd.rotation.x=lp(s.bd.rotation.x,-.20,z);s.ch.rotation.x+=.22*z;s.hd.rotation.x+=(.20+.05*sin(t*1.6))*z;s.bd.rotation.z*=1-z;P.glow=lp(P.glow,-.62+.38*sin(t*2.2),z)}
 if(hp){s.hd.rotation.x-=.1}
 if(P.fall>.01)s.ba.position.y+=.07*k*P.fall;
 /* goggles down when it means it, but never in the dark: there the eyes must show */
 s.g=damp(s.g,X.dark<.5&&(clip==='strong'||clip==='roar'||clip==='b_smash')?1:0,20,dt);s.go.position.z+=.080*k*s.g;s.go.rotation.x=.66*s.g+.05*r*sin(t*57)+s.hu*.12*sin(t*70);
 /* the door was never shut properly */
 s.dv+=((clip==='hurt'?1.5:clip==='faint'?1.1*P.fall:.05*wk*(1+sin(ph*2))+.10*r*(1+sin(t*31))*.5)-s.d)*(clip==='hurt'?420:240)*dt-s.dv*(clip==='hurt'?14:18)*dt;s.d+=s.dv*dt;if(s.d<0){s.d=0;s.dv*=-.35}s.do.rotation.y=-s.d+cr*.02*sin(t*90);
 s.te.rotation.set(-.10*cl(P.mouth),0,s.hu*.10*sin(t*93)+cr*.03*sin(t*80));s.jw.rotation.x=.55*cl(P.mouth)+.12*sl;
 /* the spark, from clamp to clamp, only when they are near enough */
 s.st-=dt;s.ba.updateMatrix();s.bd.updateMatrix();s.ch.updateMatrix();for(const[A,F,H,o]of[[s.L,s.l,s.HA,_v],[s.R,s.fr,s.HB,_w]]){A.updateMatrix();F.updateMatrix();H.updateMatrix();o.set(0,-.005*k,.22*k).applyMatrix4(H.matrix).applyMatrix4(F.matrix).applyMatrix4(A.matrix)}
 const ar=s.arc,D=_v.distanceTo(_w)/k,ok=X.dark<.8&&D<.52&&!z&&(to>.4||s.hm>.5)&&P.fall<.1;if(s.st<0){s.st=.03+Math.random()*.05;s.on=ok&&Math.random()<(to>.4?.85:.0)?1:0}
 if(s.on&&ok){ar.position.copy(_v).add(_w).multiplyScalar(.5);_v.sub(_w).normalize();ar.quaternion.setFromUnitVectors(_X,_v);ar.rotateX(Math.random()*T);ar.scale.set(D/.4,1.1,1.1)}else ar.scale.setScalar(.001);
 P.lid=Math.max(P.lid,.34*q+.35*sl-.2*cr-.5*cl(P.angry))}
const _X=new THREE.Vector3(1,0,0);

export const OHIO_ART_D={
/* the trout that took it personally */
RIVETROUT(S){const st='#8fa5b8',s2='#64798d',s3='#b9cbd8',rv='#f2f7fa',ru='#c0582a',be='#e6efee',bk='#2f6480',md='#86b2c6',pk='#f2688a',wd='#5f7f3a',wl='#86a84e',gv='#d8923c',g2='#b06c26';
 base(S,.26,{rig:'biped',iris:'#e0a020',step:.20,heavy:.8,smile:0,cross:.12,angry:.26,habits:['thump','stretch','look'],move:own(river)});
 S.bone('chest','body',[0,.45,-.01]).bone('head','chest',[0,.70,.03]).bone('jaw','head',[0,.645,.10]).bone('armL','chest',[.255,.675,-.01]).bone('foreL','armL',[.365,.475,.01]).bone('tail1','body',[0,.255,-.15]).bone('tail2','tail1',[0,.120,-.345]).bone('fly','head',[.158,.665,.045]).leg('legL','body',[.105,.235,0],[.135,0,.02],[.135,.135,.045]);
 const w=(x,y,z)=>.5+.5*sin(x*31+y*17+z*23),sk=(x,y,z)=>{const u=cl((y-.56)*2.6-z*3.2+abs(x)*.9);return mix(mix(be,md,cl(u*2.6)),bk,cl(u*1.7-.50))};
 /* shoulders first. The rest is there to carry them */
 S.skin({tris:640,cols:.012,shade:.36},[S.E('chest',sk,[0,.575,-.015],[.215,.165,.180]),S.E('chest',sk,[0,.675,-.075],[.205,.165,.165],{k:.06}),S.E('chest',sk,[.205,.665,-.01],[.130,.120,.125],{k:.05,sym:1}),S.E('body',be,[0,.42,.015],[.172,.110,.142],{k:.05})],
  [S.mark([.150,.655,.105],[.035,.075,.09],'#c84a62',{sym:1})]);
 /* freckles */
 const ds=new THREE.CircleGeometry(1,6).rotateX(-PI/2);for(const[x,y,z,r]of[[.10,.80,-.16,.021],[-.08,.83,-.10,.017],[-.13,.76,-.19,.022],[.05,.74,-.23,.018],[.16,.72,-.15,.017],[-.05,.68,-.24,.020],[-.18,.70,-.12,.016],[.12,.66,-.21,.016],[.22,.775,.0,.019],[-.24,.775,-.02,.017],[.27,.76,-.04,.014],[-.20,.785,.04,.014]])S.stick('chest',ds,'#24384a',{from:[0,y-.10,z*.3],dir:[-x*1.3,-(.12),-z*1.3],s:[r,r,r*1.2],sink:-.004});
 /* waders, tight where the lunch is, with a rolled top */
 S.skin({tris:430,cols:.02,shade:.36},[cutE(S,'body',(x,y,z)=>mix(wd,'#48632c',cl((.30-y)*4)),[0,.375,.010],[.212,.205,.192],(x,y,z)=>y-.452-z*.12,{k:.001}),S.E('body',wd,[0,.255,-.02],[.165,.10,.145],{k:.05}),S.C('legL',wd,[.105,.235,0],[.135,.135,.045],.092,.080,{k:.03}),S.C('shinL','#54722f',[.135,.135,.045],[.135,.085,.02],.082,.074,{k:.012})]);
 S.add('body',new THREE.TorusGeometry(1,.105,4,16).rotateX(PI/2),wl,{p:[0,.452,.010],s:[.193,.20,.176],r:[.12,0,0]});
 for(const[x,y,z]of[[.105,.392,.6]])S.stick('body',block(.085,.075,.012,.005),(X,Y)=>abs(Y)>.024||abs(X)>.030?'#e8c860':'#c8503a',{from:[-.085,.330,0],dir:[0,0,-1],grow:[.12,1,0],out:0,sink:-.002});
 /* braces that have seen two better pairs of waders */
 for(const e of[1,-1]){strap(S,'chest',[.455,.52,.58,.64,.70].map((y,i)=>[e*(.095+.010*i),y,0]),[0,0,-1],.021,'#d8442c');strap(S,'chest',[.45,.53,.61,.69,.77,.82].map((y,i)=>[e*(.10-.05*sin(i/5*PI)+.004*i),y,0]),[0,0,1],.021,'#d8442c');S.stick('body',slab(.050,.042,.018),'#f0c84a',{from:[e*.095,.470,0],dir:[0,0,-1],grow:[0,1,0],out:0,sink:-.008})}
 S.sigil({b:'chest',p:[0,.62,0],dir:[0,0,1],r:.11});
 /* boots you could moor a barge to */
 S.skin({tris:240,cols:.01},[S.E('shinL','#3f5228',[.137,.064,.060],[.080,.058,.128]),S.E('shinL','#4b6230',[.140,.066,.125],[.072,.056,.070],{k:.02}),S.C('shinL','#4b6230',[.135,.11,.02],[.136,.06,.02],.072,.074,{k:.02})]);S.add('shinL',new THREE.CylinderGeometry(1,1.06,.030,12),'#e0d2a4',{p:[.138,.015,.066],s:[.084,1,.142]});
 /* long arms, a stripe down the outside like a tracksuit, a fin at the elbow */
 S.skin({tris:330,cols:.012,shade:.3},[S.C('armL',(x,y,z)=>mix(md,bk,cl((y-.56)*4-z*3)),[.255,.670,-.01],[.362,.475,.01],.092,.074),S.C('foreL',(x,y,z)=>mix('#bcd4de',md,cl((x-.35)*14)),[.362,.475,.01],[.385,.335,.065],.075,.066,{k:.02})]);strap(S,'armL',[.71,.66,.60,.54,.49].map((y,i)=>[0,y,-.01+.004*i]),[-1,0,0],.024,pk);strap(S,'foreL',[.47,.42,.375].map((y,i)=>[0,y,.012+.018*i]),[-1,0,0],.020,pk);
 const sail=(q,d=.012)=>cutout(q,d,.005);
 S.add('foreL',sail([[0,-.03],[.085,.0],[.150,.075],[.075,.060],[.080,.115],[.010,.055]]),(x,y)=>mix('#d0e0e6',bk,cl((x+y)*5)),{p:[.385,.455,-.035],r:[0,PI/2+.25,0]});
 /* gloves */
 S.add('foreL',new THREE.CylinderGeometry(.080,.102,.070,10),(x,y)=>y>0?'#f2b860':g2,{p:[.385,.345,.060],r:[-.40+PI,0,0]});
 S.skin({tris:440,cols:.008,shade:.42},[S.E('foreL',gv,[.388,.255,.092],[.076,.080,.088]),...[[.415,.205,.135],[.385,.195,.150],[.355,.205,.140]].map(p=>S.C('foreL',gv,[p[0],.255,.150],[p[0]-.008,p[1]-.008,p[2]-.028],.036,.032,{k:.010})),S.C('foreL',g2,[.335,.285,.105],[.322,.225,.158],.033,.030,{k:.012})]);
 /* tail out of the back of the waders. Whoever sold it those did not ask */
 S.skin({tris:200,cols:.012},[S.C('tail1',(x,y,z)=>mix(md,bk,cl((y-.20)*6)),[0,.265,-.13],[0,.130,-.345],.100,.050),S.E('tail2','#9ab4c2',[0,.125,-.350],[.034,.070,.05],{k:.03})]);
 S.add('tail1',new THREE.TorusGeometry(.098,.022,4,10),wl,{p:[0,.250,-.165],r:[-.56,0,0]});
 S.add('tail2',sail([[0,.045],[.085,.120],[.200,.285],[.232,.250],[.196,.110],[.206,.030],[.180,-.100],[.080,-.098],[0,-.035]],.016),(x,y)=>mix(md,bk,cl(x*4.5)),{p:[0,.120,-.350],r:[0,PI/2,0]});
 for(const[u,v]of[[.10,.07],[.145,.16],[.15,.03],[.12,-.05],[.175,.21]])S.add('tail2',slab(.030,.012,.012),'#24384a',{p:[0,.120+v,-.350-u],r:[u*3,0,0]});
 /* sail */
 S.add('chest',sail([[0,0],[.02,.135],[.055,.120],[.075,.165],[.110,.125],[.135,.145],[.160,.075],[.200,.070],[.215,0]],.014),(x,y)=>mix('#4f8aa6','#d85a72',cl(y*7-.35)),{p:[0,.790,-.045],r:[-.42,PI/2,0]});
 for(const[u,v]of[[.05,.05],[.09,.08],[.13,.05],[.17,.03]])S.add('chest',slab(.034,.016,.016),'#22364a',{p:[0,.790+v-u*.40,-.045-u-v*.2]});
 /* the head: a splitting wedge somebody riveted eyes to */
 const F=S;S.skin({tris:860,cols:.006,shade:.40},[F.B('head',st,[0,.785,.080],[.164,.122,.145],.050,{k:.001,rot:[.12,0,0]}),F.B('head',st,[0,.750,.285],[.134,.082,.200],.036,{k:.04,rot:[.36,0,0]}),F.B('head',s3,[0,.684,.462],[.112,.040,.044],.018,{k:.02,rot:[.36,0,0]}),F.B('head',s2,[.100,.908,.185],[.082,.026,.075],.012,{k:.010,sym:1,rot:[.30,0,-.24]}),F.B('head',pk,[.150,.700,.115],[.030,.092,.120],.022,{k:.012,sym:1})],
  [S.cut((x,y,z)=>Math.max(abs(x)-.040-.03*cl((z-.2)*4),.72-y+(z>.3?-.2:0)),(x,y,z)=>mix('#d6e3ec','#aebfcd',cl((z-.1)*3))),S.cut((x,y,z)=>Math.max(abs(z-.265+(y-.75)*.4)-.012,abs(x)*0-1),'#4c5f72'),S.cut((x,y,z)=>Math.max(y-(.700-(z-.10)*.10),z-.47,-z-.02,abs(x)-.118),'#5a2438')]);
 for(const[x,y,z,dx,dy,dz]of[[.062,1,.05,0,-1,0],[.066,1,.135,0,-1,0],[.076,1,.335,0,-1,0],[.082,1,.425,0,-1,0],[.045,.690,1,0,0,-1],[.120,.880,1,0,0,-1],[1,.765,.205,-1,0,0],[1,.645,.205,-1,0,0],[1,.735,.330,-1,0,0],[1,.700,.430,-1,0,0]])S.stick('head',stud(.021),rv,{from:[x===1?.0:x,y===1?.70:y,z===1?0:z],dir:[dx,dy,dz],sink:.003,sym:1});
 S.eyes({p:[.104,.828,0],rx:.060,ry:.062,dir:[-.10,0,-1],bulge:.20,lid:s2,lean:[0,-.25,.8],out:.012});
 for(const e of[1,-1])strap(S,'head',[[e*.112,.772,0],[e*.118,.738,0],[e*.120,.705,0],[e*.114,.665,0]],[0,0,-1],.012,(x,y)=>mix('#d87a40',ru,cl((.72-y)*14)));
 /* the jaw of an old male in spring: too much of it, and it turns up at the end */
 const jc=(x,y,z)=>mix('#6f8c9c','#e2ebea',cl((y-.555)*14));S.skin({tris:330,cols:.012,shade:.3},[S.E('jaw',jc,[0,.612,.275],[.150,.058,.235]),S.C('jaw',jc,[0,.622,.45],[0,.655,.530],.070,.044,{k:.03}),S.C('jaw',(x,y)=>mix('#e2ebea','#f2cf86',cl((y-.68)*16)),[0,.655,.530],[0,.790,.528],.042,.010,{k:.012})],[S.cut((x,y,z)=>Math.max(.640-y,Math.hypot(x/.112,(z-.27)/.200)-1),'#5a2438')]);
 for(const[x,z,h]of[[.136,.330,.075],[.135,.240,.058],[.074,.497,.080],[.118,.425,.062]])S.add('jaw',new THREE.ConeGeometry(.021,h,4,1,true),'#fff6dc',{p:[x,.632+h*.42,z],sym:1});
 /* the one that got away, or rather the one that did not */
 S.add('fly',new THREE.TorusGeometry(.030,.0065,4,9,5.0),'#f0c84a',{p:[.166,.640,.045],r:[0,PI/2,.5]});S.add('fly',orb(.018,0),'#22222a',{p:[.168,.606,.045]});
 for(const[c,rx,rz,l]of[['#ff4a3a',PI-.25,.15,.100],['#ffd23a',PI+.12,-.10,.085],['#3ad0c0',PI+.40,.20,.075]])S.add('fly',blade(l,.034,{n:2,curl:.2,tip:.7,th:.2}),c,{p:[.169,.600,.045],r:[rx,0,rz],wave:(x,y)=>-y*.05})},

/* the kit that eats cars */
DANGIT(S){const fu='#a5653a',fd='#7c4526',fl='#e0a86a',wb='#54342a';
 base(S,.20,{rig:'biped',iris:'#5a3418',step:.15,bouncy:.9,smile:.3,sparks:1,habits:['scratch','look','hopspin'],move:X=>{own(dangit)(X);X.face=(P,f)=>dangitFace(X,P,f);return X}});
 S.bone('head','body',[0,.50,.0]).bone('teeth','head',[0,.605,.17]).bone('jaw','head',[0,.565,.08]).bone('wire','head',[.105,.585,.20]).bone('earL','head',[.165,.835,-.03]).bone('armL','body',[.165,.435,.05]).bone('foreL','armL',[.240,.345,.075]).bone('tail1','body',[0,.17,-.16]).bone('dish','tail1',[0,.715,-.315]).bone('snack','body',[0,.36,.0]).leg('legL','body',[.115,.17,.0],[.130,0,.02]);
 const fg=(x,y,z)=>mix(mix(fu,fd,cl(-z*3.2+.05)*.75),'#c07c48',cl((y-.74)*4)*.7);
 S.skin({tris:1150,cols:.012,shade:.36},[S.E('body',fg,[0,.255,-.005],[.225,.215,.200]),S.E('body',fg,[0,.415,.005],[.165,.130,.150],{k:.07}),S.E('head',fg,[0,.690,.010],[.232,.195,.195],{k:.035}),S.E('head',fg,[.120,.615,.085],[.115,.092,.100],{k:.05,sym:1}),S.E('head',fl,[0,.640,.165],[.105,.070,.070],{k:.03}),
   S.E('earL',fd,[.188,.870,-.03],[.074,.076,.034],{k:.02}),S.C('head',fg,[0,.86,.01],[.03,.945,.03],.050,.008,{k:.03}),S.C('head',fg,[-.03,.86,.0],[-.055,.930,.01],.040,.006,{k:.02}),S.C('legL',fg,[.120,.17,.0],[.130,.06,.01],.095,.062,{k:.03})],
  [S.mark([0,.235,.18],[.165,.175,.13],fl),S.mark([.190,.876,.01],[.042,.044,.05],'#f0b890',{sym:1,soft:.02,a:.9})]);
 S.skin({tris:330,cols:.02},[S.C('armL',fg,[.165,.430,.05],[.240,.345,.075],.055,.046),S.C('foreL',fg,[.240,.345,.075],[.225,.270,.145],.047,.042,{k:.02}),S.E('foreL',wb,[.218,.250,.168],[.046,.042,.046],{k:.012})]);
 /* swimming feet, for a car dump */
 S.skin({tris:240,cols:.01},[S.E('legL',wb,[.140,.030,.075],[.080,.032,.120]),...[[-.055,.17],[.0,.195],[.055,.17]].map(([x,z])=>S.C('legL',wb,[.140+x*.5,.030,.10],[.142+x*1.25,.024,z],.030,.024,{k:.012}))]);
 S.add('teeth',slab(.026,.150,.012),'#3a1420',{p:[0,.525,.236]});S.add('head',orb(.052,1),'#2a1a1e',{p:[0,.700,.232],s:[1.25,.82,.8]});S.add('head',orb(.014,0),'#ffffff',{p:[.022,.722,.262]});
 S.eyes({p:[.098,.760,0],rx:.054,ry:.068,dir:[-.10,0,-1]});
 S.skin({tris:110,shade:.2},[S.E('jaw','#c88a52',[0,.560,.130],[.095,.042,.085])],[S.cut((x,y,z)=>.578-y,'#5a2030')]);
 /* two teeth cut from a bumper, and as wide as the face */
 for(const e of[1,-1])S.add('teeth',sheet(e>0?[.007,.045,.095,.140]:[-.140,-.095,-.045,-.007],CV,x=>.420+.030*Math.pow(abs(x)/.14,3),x=>.612-.02*abs(x)/.14,(x,y)=>.262-x*x*2.6,.030),(x,y)=>chr(cl((y-.425)/.185)));
 for(const e of[1,-1])S.add('teeth',new THREE.CircleGeometry(.011,6),'#22303e',{p:[e*.108,.575,.2345],r:[0,e*.52,0]});
 /* somebody's wiring */
 S.add('wire',tube([[.095,.585,.215],[.135,.560,.225],[.150,.505,.215],[.185,.480,.225],[.195,.515,.240]],[.0135,.0135,.0135,.0135],5,8),'#e02a24');S.add('wire',tube([[.195,.512,.239],[.200,.545,.248]],[.008,.007],4,1),'#f0a040');
 /* registered to nobody */
 S.add('body',sheet([-.115,-.04,.04,.115],[0,.13,.135,.865,.87,1],()=>.305,()=>.425,(x,y)=>.232-x*x*2.0-(y-.36)*.35,.014),(x,y)=>y<.321||y>.409?'#3a78c0':'#f6eed0');
 for(const[x,h]of[[-.078,.050],[-.048,.040],[-.018,.052],[.018,.034],[.046,.050],[.076,.044]])S.add('body',slab(.013,h,.006),'#3a3e58',{p:[x,.365,.2345-x*x*2.0],r:[.34,0,x*4+.25*(h>.045?1:-1)]});
 S.add('body',tube([[.110,.418,.185],[.165,.475,.10],[.150,.505,-.02],[0,.515,-.12],[-.150,.505,-.02],[-.165,.475,.10],[-.110,.418,.185]],[.009],4,16),'#e8d8b0');
 /* the bumper. It has never seen this bumper before */
 S.add('snack',sheet(lin(-.335,.335,12),CV,x=>.316,x=>.404-.040*cl(sin(cl((x-.10)/.17)*PI)*(1.05+.35*sin(x*120))),(x,y)=>.030-x*x*.85+.004-(y-.36)*(y-.36)*3,.038),(x,y)=>chr(cl((y-.316)/.088)));
 for(const e of[1,-1])S.add('snack',block(.036,.078,.040,.010),'#2a2c36',{p:[e*.250,.360,-.018]});S.add('snack',orb(.024,0),'#ff8a2a',{p:[-.300,.360,-.030],s:[1,.8,.6]});
 /* and that is not a hubcap */
 S.skin({tris:130,cols:.02},[S.C('tail1',fd,[0,.18,-.13],[0,.32,-.280],.070,.050),S.C('tail1',fd,[0,.32,-.280],[0,.62,-.330],.050,.044,{k:.03})]);
 hub(S,'dish',[0,.715,-.345],.310,'#e8463a')},

/* and what it grew into */
DAMNIT(S){const fu='#a5653a',fd='#6e3c22',fl='#dca064',wb='#4a2e26',te='#3f93b0',t2='#2a6a86',ru='#b8582e',ch='#dfe8f0';
 base(S,.25,{rig:'biped',iris:'#c8761c',step:.20,heavy:1,smile:-.2,angry:.40,arms:'long',sparks:1,smoke:'pipe',habits:['hum','scratch','look'],move:X=>{own(damnit)(X);X.foot=(F,L)=>{const r=X.s?X.s.r*(1-X.s.z):0;if(r>.01){F.z=lp(F.z,(.30+.012*sin(X.t*47+(L.left?0:2)))*X.k,r*.9);F.y=lp(F.y,(.030+.018*abs(sin(X.t*39+(L.left?0:2))))*X.k,r*.9)}};return X}});
 S.bone('chest','body',[0,.42,-.01]).bone('head','chest',[0,.675,.06]).bone('teeth','head',[0,.690,.24]).bone('jaw','head',[0,.655,.12]).bone('gog','head',[0,.850,.045]).bone('earL','head',[.150,.880,.02]).bone('door','chest',[.215,.50,.205]).bone('armL','chest',[.270,.650,-.02]).bone('foreL','armL',[.385,.470,-.01]).bone('handA','foreL',[.405,.290,.055]).bone('handB','foreR',[-.405,.290,.055]).bone('pipe','foreR',[-.485,.29,-.10]).bone('arc','chest',[0,.45,.3]).bone('post','chest',[0,.88,-.262]).bone('tail1','body',[0,.22,-.17]).bone('wheel','tail1',[0,.600,-.470]).leg('legL','body',[.120,.235,0],[.145,0,.02],[.145,.130,.045]);
 const fg=(x,y,z)=>mix(mix(fu,fd,cl(-z*3+.0)*.8),'#c07c48',cl((y-.80)*5)*.6);
 S.skin({tris:620,cols:.012,shade:.36},[S.E('body',fg,[0,.335,-.005],[.205,.165,.180]),S.E('chest',fg,[0,.555,-.025],[.245,.180,.185],{k:.08}),S.E('chest',fg,[0,.690,-.080],[.205,.140,.150],{k:.07}),S.E('chest',fg,[.215,.655,-.025],[.125,.115,.120],{k:.05,sym:1}),S.C('legL',fg,[.120,.235,0],[.145,.130,.045],.098,.068,{k:.03}),S.C('shinL',fg,[.145,.130,.045],[.145,.060,.02],.068,.054,{k:.012})],[S.mark([0,.44,.18],[.150,.20,.12],fl)]);
 S.skin({tris:170,cols:.01},[S.E('shinL',wb,[.155,.032,.085],[.090,.036,.130]),...[[-.060,.19],[.0,.215],[.060,.19]].map(([x,z])=>S.C('shinL',wb,[.155+x*.5,.032,.11],[.157+x*1.25,.026,z],.034,.027,{k:.012}))]);
 /* no neck. It was in the way */
 S.skin({tris:560,cols:.012,shade:.36},[S.E('head',fg,[0,.790,.085],[.180,.140,.155]),S.E('head',fg,[.115,.715,.135],[.115,.090,.100],{k:.05,sym:1}),S.E('head',fl,[0,.735,.225],[.100,.062,.062],{k:.03}),S.C('head',fd,[.022,.838,.232],[.140,.872,.165],.034,.026,{k:.014,sym:1}),S.C('head',fg,[.185,.700,.10],[.265,.655,.07],.050,.008,{k:.03,sym:1}),S.C('head',fg,[.190,.750,.08],[.265,.745,.03],.040,.006,{k:.02,sym:1}),S.E('earL',fd,[.158,.905,.02],[.050,.054,.028],{k:.02})],
  [S.mark([.158,.908,.055],[.027,.030,.04],'#f0b890',{sym:1,soft:.02,a:.9})]);
 S.add('teeth',slab(.030,.125,.012),'#3a1420',{p:[0,.635,.292]});S.add('head',orb(.052,1),'#2a1a1e',{p:[0,.785,.282],s:[1.3,.80,.8]});S.add('head',orb(.014,0),'#ffffff',{p:[.022,.808,.312]});
 S.eyes({p:[.082,.812,0],rx:.040,ry:.044,dir:[-.10,0,-1]});
 S.skin({tris:130,shade:.2},[S.E('jaw','#c08048',[0,.640,.180],[.120,.045,.100])],[S.cut((x,y,z)=>.662-y,'#5a2030')]);
 for(const e of[1,-1])S.add('teeth',sheet(e>0?[.008,.055,.105,.155]:[-.155,-.105,-.055,-.008],CV,x=>.556+.026*Math.pow(abs(x)/.155,3),x=>.708-.012*abs(x)/.15,(x,y)=>.318-x*x*2.4,.034),(x,y)=>chr(cl((y-.558)/.150)));
 for(const e of[1,-1])S.add('teeth',stud(.0135),'#5c6a7a',{p:[e*.125,.675,.281],r:[PI/2,0,0]});
 S.add('teeth',tube([[.100,.690,.290],[.165,.680,.290],[.215,.655,.275],[.240,.690,.275]],[.012,.012,.012],5,6),'#e02a24');
 /* two headlights. They were on a car this morning */
 S.add('gog',new THREE.TorusGeometry(1,.09,4,16).rotateX(PI/2),'#3a2c2a',{p:[0,.878,.080],s:[.170,.22,.150],r:[.16,0,0]});
 {const lens=new THREE.SphereGeometry(.058,9,2,0,T,0,PI/2).rotateX(PI/2);S.add('gog',lens,(x,y,z)=>mix('#ff9a1c','#ffe488',cl(z/.058*1.1)),{p:[.076,.918,.200],s:[1,1,.55],r:[-.18,.12,0],glow:.55,sym:1});S.add('gog',new THREE.LatheGeometry([[.030,-.070],[.062,-.030],[.073,.0],[.070,.018],[.056,.016]].map(q=>new THREE.Vector2(...q)),10).rotateX(PI/2),(x,y,z)=>z>.0?'#f2f8fc':z>-.02?'#5c6c7e':'#a8bccb',{p:[.076,.918,.192],r:[-.18,.12,0],sym:1});S.add('gog',slab(.030,.020,.022),'#5c6c7e',{p:[0,.915,.205]})}
 /* chest plate: driver's side */
 const dz=(x,y)=>.246-x*x*1.5-Math.pow(y-.47,2)*.9+(y>.455&&y<.485?.010:0);
 S.add('door',sheet(lin(-.215,.215,8),[0,.09,.10,.48,.49,.57,.58,.90,.905,1],x=>.268+.050*Math.pow(cl(abs(x)/.215),5),x=>.640-.030*Math.pow(cl(abs(x)/.215),6)-.02*x/.21,dz,.030),(x,y)=>y>.608?'#23262e':y<.303?'#c4d2de':y>.446&&y<.482?'#8ad4e4':mix(t2,te,cl((y-.34)*6)));
 /* rust, which has its own plans */
 for(const[x,y,r,sd]of[[-.150,.345,.042,1],[-.100,.322,.027,2],[-.178,.395,.022,5],[.165,.335,.030,3],[.140,.415,.016,4]]){const sh=[];for(let i=0;i<7;i++){const a=i/7*T,q=r*(.75+.35*sin(i*2.7+sd));sh.push([x+cos(a)*q*1.2,y+sin(a)*q])}for(const[k,c,o]of[[1,'#8e3c1c',.003],[.62,'#d87a34',.006]]){const P=[];for(let i=0;i<7;i++)for(const p of[[x,y],sh[i],sh[(i+1)%7]]){const X2=x+(p[0]-x)*k,Y2=y+(p[1]-y)*k;P.push(X2,Y2,dz(X2,Y2)+o)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();S.add('door',g,c)}}
 S.add('door',block(.090,.026,.022,.007),(x,y)=>y>0?'#ffffff':'#8fa4b4',{p:[-.115,.505,.238],r:[0,-.32,0]});S.add('door',new THREE.CircleGeometry(.012,6),'#22303e',{p:[-.045,.503,.247]});
 S.add('door',tube([[-.170,.610,.200],[-.235,.640,.205]],[.012,.012],4,1),'#23262e');S.add('door',block(.110,.076,.034,.012),(x,y,z)=>z>.010?'#c8f0ff':t2,{p:[-.270,.655,.205],r:[-.1,.35,.10]});
 for(const e of[1,-1])S.add('chest',tube([[e*.150,.590,.200],[e*.185,.720,.10],[e*.150,.800,-.07],[e*.125,.700,-.215]],[.018],4,8),'#5a3a2a');
 /* belt, pouch, and three spanners, all the wrong size */
 S.add('body',new THREE.TorusGeometry(1,.10,4,14).rotateX(PI/2).scale(1,1.5,1),'#5a3a2a',{p:[0,.302,-.003],s:[.200,.20,.180]});S.add('body',block(.062,.052,.018,.006),'#f0c84a',{p:[0,.300,.192]});S.add('body',block(.078,.085,.050,.012),'#7a5036',{p:[-.165,.270,.115],r:[0,-.85,0]});
 {const sp=[[-.011,-.11],[.011,-.11],[.013,.035],[.034,.060],[.030,.095],[.011,.088],[.011,.066],[-.011,.066],[-.011,.088],[-.030,.095],[-.034,.060],[-.013,.035]];for(const[a,l,c]of[[1.05,1,ch],[1.45,.80,'#aebccb'],[1.85,.92,ch]]){const g=new THREE.ExtrudeGeometry(new THREE.Shape(sp.map(p=>new THREE.Vector2(...p))),{depth:.012,bevelEnabled:false});g.deleteAttribute('uv');S.add('body',g,(x,y)=>y<-.05?'#e0503a':c,{p:[sin(a)*.222,.250,cos(a)*.195],r:[0,a,PI-.08],s:l})}}
 /* arms like a man who has never once used the jack */
 S.skin({tris:360,cols:.012,shade:.32},[S.C('armL',fg,[.270,.645,-.02],[.385,.470,-.01],.092,.072),S.C('foreL',fg,[.385,.470,-.01],[.402,.345,.035],.078,.088,{k:.02}),S.E('foreL',wb,[.405,.285,.060],[.066,.062,.070],{k:.02}),...[.032,.0,-.032].map(o=>S.C('foreL',wb,[.448,.285+o,.085],[.395,.270+o,.130],.021,.020,{k:.008}))]);
 /* one of those arms is mostly exhaust */
 S.add('foreR',new THREE.CylinderGeometry(.098,.106,.125,11),(x,y)=>abs(y)>.05?'#8fa2b2':mix('#d4dee6','#7c8c9c',.5+.5*sin(Math.atan2(x,y+.001)*3)),{p:[-.396,.408,.012],r:[.34,0,.13]});S.add('foreR',tube([[-.470,.400,.02],[-.505,.420,-.02],[-.505,.500,-.075],[-.490,.610,-.10]],[.026,.026,.026,.030],7,6),(x,y)=>y>.585?'#3a3a44':'#a8b6c2');S.add('foreR',new THREE.CircleGeometry(.024,7).rotateX(-PI/2),'#14121a',{p:[-.489,.626,-.103],r:[-.1,0,0]});
 /* the battery */
 S.add('chest',block(.235,.150,.125,.014),(x,y)=>y>.045?'#f0c030':y>.032?'#1c1e26':'#34384a',{p:[0,.735,-.255],r:[-.12,0,0]});S.add('chest',cutout([[-.018,.05],[.022,.05],[.004,.012],[.026,.012],[-.014,-.055],[-.002,-.008],[-.026,-.008]],.004,.003),'#ffe23c',{p:[0,.715,-.326],r:[-.12,PI,0]});
 for(const[e,c]of[[1,'#e02a24'],[-1,'#22222a']]){S.add('chest',new THREE.CylinderGeometry(.020,.024,.040,8),e>0?'#ff5a4a':'#5a6070',{p:[e*.072,.828,-.262]});
  const H=e>0?'handA':'handB';
  S.add('chest',tube([[e*.072,.845,-.262],[e*.135,.955,-.265],[e*.270,.985,-.210],[e*.420,.880,-.145],[e*.520,.680,-.090],[e*.535,.470,-.040],[e*.480,.320,.000],[e*.415,.285,.020]],[.0240],5,15),c,{chain:['post',H]});
  /* a crocodile clamp the size of a loaf */
  const hc=e>0?'#ff3a2c':'#3a3c4a',x0=e*.405,z0=.075;for(const q of[1,-1]){S.add(H,slab(.066,.034,.185),hc,{p:[x0,.285+q*.036,z0+.050],r:[q*.17,0,0]});S.add(H,plank([[0,0],[.060,.038],[.115,.030],[.172,-.018],[.152,-.030],[.134,-.008],[.114,-.024],[.094,-.006],[.074,-.020],[.054,-.004],[0,-.014]],.046),'#f0a04a',{p:[x0,.285+q*.040,z0+.130],r:[0,-PI/2,0],s:[1,q,1]})}
  S.add(H,new THREE.CylinderGeometry(.022,.022,.084,6).rotateZ(PI/2),'#aebccb',{p:[x0,.285,z0+.130]})}
 S.add('arc',tube([[-.20,.45,.3],[-.12,.485,.3],[-.06,.425,.3],[.02,.480,.3],[.08,.420,.3],[.14,.465,.3],[.20,.45,.3]],[.004,.012,.013,.013,.013,.012,.004],4,12),'#fff8b0',{glow:3});
 S.sigil({b:'chest',p:[0,.62,0],dir:[0,0,1],r:.10});
 /* the spare */
 S.skin({tris:130,cols:.02},[S.C('tail1',fd,[0,.23,-.14],[0,.345,-.330],.082,.058),S.C('tail1',fd,[0,.345,-.330],[0,.600,-.410],.056,.046,{k:.03})]);
 const ty=new THREE.LatheGeometry([[.160,-.052],[.215,-.052],[.235,-.028],[.235,.028],[.215,.052],[.160,.052],[.160,-.052]].map(q=>new THREE.Vector2(...q)),16).rotateX(PI/2);S.add('wheel',ty,(x,y,z)=>{const r=Math.hypot(x,y);return r>.226?(sin(Math.atan2(y,x)*18)>0?'#1e1e26':'#3a3a46'):r>.18?'#34343e':'#f4ecd8'},{p:[0,.600,-.470]});hub(S,'wheel',[0,.600,-.490],.168,'#e8463a',-1);S.add('wheel',new THREE.CircleGeometry(.165,10),(x,y)=>Math.hypot(x,y)<.02?'#5a6878':'#b4c4d2',{p:[0,.600,-.435]})}};
/* a hubcap. face -1: the good side looks backwards, 1: forwards. The dish keeps both */
function hub(S,b,p,r,mid,side=0){const pr=[[r*.86,.030],[r,.012],[r*.80,-.022],[r*.42,-.030],[r*.20,-.058],[0,-.064]],shine=(x,y)=>{const a=Math.atan2(y,x),v=.5+.5*sin(a*2+.6);return v},back=(x,y,z)=>{const q=Math.hypot(x,y)/r;return q>.84?mix('#8a9cae','#ffffff',shine(x,y)):q>.40?mix('#a9bccc','#e4eef4',shine(x,y)):mix('#cfdce6','#ffffff',.5)};
 const put=(e)=>{const g=new THREE.LatheGeometry(pr.map(q=>new THREE.Vector2(...q)),16).rotateX(-PI/2);if(e>0)g.rotateY(PI);const m=[p[0],p[1],p[2]];S.add(b,g,back,{p:m});for(let i=0;i<7;i++){const a=i/7*T,k=new THREE.PlaneGeometry(r*.17,r*.30);if(e<0)k.rotateY(PI);k.translate(0,r*.62,e*.0315);k.rotateZ(a);S.add(b,k,'#2a3040',{p:m})}S.add(b,orb(r*.15,0),mid,{p:[p[0],p[1],p[2]+e*.060],s:[1,1,.6]})};
 if(side)put(side);else{put(-1);/* the inside, which is what you see from in front: a dish */const q=[[0,-.040],[r*.42,-.020],[r*.80,-.010],[r*.86,.030]].reverse();const g=new THREE.LatheGeometry(q.map(v=>new THREE.Vector2(...v)),16).rotateX(-PI/2);const ix=g.index.array;for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}g.computeVertexNormals();S.add(b,g,(x,y,z)=>{const u=Math.hypot(x,y)/r;return u>.83?'#ffffff':mix('#8fa6b8','#d8e6ee',shine(x,y))},{p});S.add(b,orb(r*.10,0),mid,{p:[p[0],p[1],p[2]-.010]})}}
