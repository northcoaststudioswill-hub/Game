/* BLIMPLE, a balloon pup that is tied to a sandbag and very fond of it, and ZEPPELOAF, the old hound it grows into: an airship the shape of a
   loaf, with weather of its own. Data: core/species-ohio-h.js. Design: docs/OHIO.md A6.
   Neither has legs. How they move is all air: how full they are (A) decides how high they hang, how stiff the ears stand and how awake they look.
   opt.move is called by creatures-anim.js after its own pose. Bones without a parent (rope, sandbag, cloud, feet) are placed in the space of the
   whole mesh, 1 = its height. Nothing is allocated per frame. */
import {THREE,damp,angDiff} from '../core/kit.js';
import {mix,tube,orb,ell} from './creatures-geo.js';
import {T,base,cutout} from './creatures-species.js';
const sin=Math.sin,cos=Math.cos,abs=Math.abs,PI=Math.PI,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},bump=(a,b,x)=>x<=a||x>=b?0:sin((x-a)/(b-a)*PI);
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),slab=(x,y,z)=>new THREE.BoxGeometry(x,y,z);
/* ---------- sculpting helpers ---------- */
/* a band laid over the skin along a row of rays (from, dir), a little proud in the middle */
function band(S,b,rays,w,lift,c,o={}){const H=rays.map(([p,d])=>S.on(p,d)).filter(Boolean),n=H.length,P=[],N=[],R=[],t=V(),m=V(),s=V();for(let i=0;i<n;i++){const a=H[o.loop?(i+n-1)%n:Math.max(0,i-1)].p,e=H[o.loop?(i+1)%n:Math.min(n-1,i+1)].p;t.set(e[0]-a[0],e[1]-a[1],e[2]-a[2]).normalize();m.set(...H[i].n);s.crossVectors(m,t).normalize();const W=w*(o.loop||o.even?1:Math.pow(sin(PI*(.06+.88*i/(n-1))),.7));R.push([-1,0,1].map(k=>[0,1,2].map(j=>H[i].p[j]+s.getComponent(j)*W*k+H[i].n[j]*(k?(o.edge??-.003):lift))).concat([H[i].n]))}
 for(let i=0;i<(o.loop?n:n-1);i++){const A=R[i],B=R[(i+1)%n];for(let j=0;j<2;j++)for(const[Q,k]of[[A,j],[A,j+1],[B,j+1],[A,j],[B,j+1],[B,j]]){P.push(...Q[k]);N.push(...Q[3])}}
 const x=[0,1,2].map(j=>P[3+j]-P[j]),y=[0,1,2].map(j=>P[6+j]-P[j]);if((x[1]*y[2]-x[2]*y[1])*N[0]+(x[2]*y[0]-x[0]*y[2])*N[1]+(x[0]*y[1]-x[1]*y[0])*N[2]<0)for(let i=0;i<P.length;i+=9)for(const Q of[P,N])for(let j=0;j<3;j++){const u=Q[i+3+j];Q[i+3+j]=Q[i+6+j];Q[i+6+j]=u}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));return S.add(b,g,c,o)}
/* a rope from a to c hung on n bones of its own, name0 .. */
function cord(S,name,n,a,c,r,k){const A=V(...a),D=V(...c).sub(A),l=D.lengthSq();for(let i=0;i<n;i++)S.bone(name+i,null,[a[0]+D.x*i/(n-1),a[1]+D.y*i/(n-1),a[2]+D.z*i/(n-1)]);
 S.add(name+0,tube([a,c],[r,r],5,(n-1)*2),k,{weights:(x,y,z)=>{const u=cl(((x-a[0])*D.x+(y-a[1])*D.y+(z-a[2])*D.z)/l)*(n-1),i=Math.min(n-2,Math.floor(u)),f=u-i;return[[name+i,1-f],[name+(i+1),f]]}})}
/* a square patch sewn on round an eye: ten stitches that did their best */
const stitches=(S,b,x,y,rx,ry,c,s)=>{for(let i=0;i<10;i++){const a=i/10*T+.2,q=S.on([x+cos(a)*rx,y+sin(a)*ry,0],[0,0,-1]);if(q){const n=q.n,e=a+.25*sin(i*3),d=cos(e)*n[0]+sin(e)*n[1];S.stick(b,slab(s*.44,s*2.0,s*.30),c,{from:[x+cos(a)*rx,y+sin(a)*ry,0],dir:[0,0,-1],grow:[cos(e)-n[0]*d,sin(e)-n[1]*d,-n[2]*d],out:0,sink:0})}}};
/* the sandbag. Somebody gave it a face once, and that was that */
function sack(S,b,x,y,z,s,o={}){const k=(x2,y2,z2)=>mix('#8a6a40','#c8a468',cl((y2-y)/s*1.1+.2+.10*sin(x2/s*22)*sin(y2/s*26)));
 S.skin({tris:o.tris||190,shade:.35},[S.E(b,k,[x,y+.40*s,z],[.50*s,.42*s,.42*s]),S.E(b,k,[x+.20*s,y+.20*s,z+.03*s],[.36*s,.22*s,.36*s],{k:.2*s}),S.E(b,k,[x-.22*s,y+.19*s,z],[.34*s,.21*s,.34*s],{k:.2*s}),S.C(b,k,[x,y+.74*s,z],[x,y+1.02*s,z],.13*s,.20*s,{k:.10*s})]);
 S.add(b,new THREE.TorusGeometry(.17*s,.055*s,4,8).rotateX(PI/2),'#a8553a',{p:[x,y+.86*s,z]});
 for(const[e,r]of[[-1,.095],[1,.075]]){const q=S.on([x+e*.17*s,y+.50*s,0],[0,0,-1]);if(q&&q.p[2]<z+.6*s)S.add(b,new THREE.CylinderGeometry(r*s,r*s,.05*s,7).rotateX(PI/2),e<0?'#2a2028':'#5a3a78',{p:[x+e*.17*s,y+.50*s,z+.40*s]})}
 S.add(b,tube([[x-.15*s,y+.28*s,z+.375*s],[x,y+.235*s,z+.425*s],[x+.17*s,y+.31*s,z+.375*s]],[.022*s,.028*s,.022*s],3,5),'#5a3a28')}
/* ---------- moving helpers ---------- */
const _a=V(),_b=V(),_c=V(),_t=V(),_q=new THREE.Quaternion(),_e=new THREE.Euler();
/* where a spot on the body is now, in the space of the mesh */
const spot=(bs,bd,x,y,z,v)=>v.set(x,y,z).applyMatrix4(bd.matrix).applyMatrix4(bs.matrix);
/* lay the rope's bones between two ends: what is left over hangs down and curls */
function lay(B,down){const n=B.length,P=B.map(()=>V());return(a,c,len,tw,low=.012,lie=.45)=>{const d=a.distanceTo(c),s=Math.sqrt(Math.max(0,len*len-d*d))*.5,w=sin(tw)*.5,x=cos(tw)*.5;for(let i=0;i<n;i++){const u=i/(n-1),q=sin(u*T)*s;P[i].lerpVectors(a,c,u);P[i].x+=x*q;P[i].z+=w*q;P[i].y=Math.max(Math.min(low,c.y),P[i].y-4*u*(1-u)*s*lie)}
 for(let i=0;i<n;i++){_t.copy(P[Math.min(n-1,i+1)]).sub(P[Math.max(0,i-1)]).normalize();B[i].position.copy(P[i]);B[i].quaternion.setFromUnitVectors(down,_t)}}}
const nodes=(b,name,n)=>Array.from({length:n},(_,i)=>b(name+i));

/* ---------- BLIMPLE ---------- */
const BY=.565,NECK=.160,ROPE=.40;
function blimple(X){const{b,c}=X,bs=b('base'),bd=b('body'),hd=b('head'),kn=b('knot'),bag=b('bag'),cL=b('cheekL'),cR=b('cheekR'),eL=b('earL'),eR=b('earR'),tL=b('tipL'),tR=b('tipR'),W=[b('pawFL'),b('pawFR'),b('pawBL'),b('pawBR')],t1=b('toot1'),t2=b('toot2'),rope=lay(nodes(b,'cord',5),V(0,-1,0));
 let A=1,vA=0,u=.8,idle=1,z=0,hold=0,jet=0,fl=0,on=0,by=0,hop=0,limp=0,Y=0,rn=0,wk=0,squ=0;const p=V(),v=V(),an=V(),q=V();
 return Object.assign(X,{pose(P){const{t,dt,mg,run,clip,ct,air,swim,ph,h}=X,R=c.root,dark=X.dark,sl=clip==='sleep'||clip==='curl'?1:0,dead=clip==='faint'?1:0;
  z=damp(z,sl,sl?3:8,dt);idle=damp(idle,!clip&&mg<.1&&!air&&!swim?1:0,6,dt);rn=mg*run;wk=mg*(1-run);
  let F=1,x=0,y=0,f=0,rx=0,ry=X.ly*.35,rz=0,st=1,J=0,K=95,D=8,H=0;
  const calm=!clip||clip==='look'||clip==='tilt'||clip==='cuddle';if(calm&&mg<.1&&!air){/* it leaks. It sinks. It holds its breath. Up it goes */u=(u+dt/6.8)%1;F=1-.36*sm(.02,.46,u)*(1-sm(.60,.63,u))+.22*sm(.60,.63,u)*(1-sm(.68,.86,u));H=sm(.44,.48,u)*(1-sm(.615,.63,u));J=u<.40?.16*(sin(t*2.6)>.2?1:0):0;x+=H*.006*sin(t*60)}else u=.92;
  if(clip==='attack'){const g=ct<.15;F=g?1.38:.80;K=300;D=18;const a=bump(-.02,.17,ct),e=sm(.15,.24,ct)*(1-sm(.33,.55,ct));f=-.16*a+.60*e;y=.08*e;st=1+.32*sm(.15,.19,ct)*(1-sm(.24,.28,ct))-.42*bump(.25,.40,ct);rz=sin(ct*30)*.25*e;J=ct>.15&&ct<.40?1:0;H=g?1:0}
  else if(clip==='strong'){const g=ct<.40;F=g?1+.85*sm(0,.36,ct):.62;K=g?260:120;D=g?20:12;const e=sm(.40,.50,ct)*(1-sm(.66,.95,ct));f=-.14*bump(0,.42,ct)+.80*e;y=.16*sm(0,.36,ct)*(1-e)+.10*bump(.4,.6,ct);rx=-.30*sm(0,.3,ct)*(1-sm(.38,.44,ct));rz=T*2*sm(.40,.62,ct);st=1+.38*sm(.40,.44,ct)*(1-sm(.50,.54,ct))-.45*bump(.52,.72,ct);J=ct>.40&&ct<.82?1:0;H=g?1:0;x+=g?.012*sin(t*70)*sm(.1,.4,ct):0}
  else if(clip==='windup'){F=1.42;H=1;x=.010*sin(t*66);f=-.10;rx=-.12}
  else if(clip==='hurt'){const a=bump(-.12,.45,ct);F=ct<.10?.66:1.12;K=420;D=14;f=-.34*a;y=.20*bump(0,.4,ct);rx=-.5*a;rz=.5*sin(ct*24)*a;st=1-.38*bump(-.06,.2,ct);J=ct<.3?.8:0}
  else if(clip==='notice'){F=ct<.45?1.34:1.05;K=260;D=9;y=.20*bump(0,.5,ct);rx=-.22*bump(0,.8,ct)}
  else if(clip==='roar'){const a=sm(0,.28,ct);F=1+.55*a*(1-sm(1.05,1.3,ct));K=200;D=12;rx=-.10*a;x=.012*sin(t*58)*a;y=.10*a;J=ct>.34&&ct<1.2?.9:0}
  else if(clip==='happy'){/* a loop, because it can */const a=sm(.10,.95,ct);bs.rotation.y=0;rx=-T*a;y=.36*bump(.05,1.0,ct);f=.22*sin(a*T);F=1.08+.14*sin(ct*15);J=ct>.12&&ct<.85?.7:0}
  else if(clip==='puff'){/* let go of the end: twice round the sandbag, and THAT noise */const a=T*2*sm(.14,1.02,ct),r=.52*bump(.10,1.10,ct);x=r*(1-cos(a));f=r*sin(a);y=.30*bump(.12,1.05,ct)+.10*sin(a*1.5)*bump(.2,1,ct);ry=a;rx=.30*sin(ct*34)*bump(.14,1,ct);rz=-.7*bump(.12,1.0,ct)+.5*sin(ct*23)*bump(.14,1,ct);F=ct<.14?1.4:ct<1.0?.55:1.1;K=ct<.14?500:ct<1?16:240;D=ct<.14?20:ct<1?7:12;J=ct>.14&&ct<1.02?1:0;st=1+.16*bump(.14,1.0,ct)}
  else if(sl){F=.70+.075*sin(ct*1.55);K=40;D=10;J=cos(ct*1.55)<-.55?.34:0}
  else if(dead){/* everything it had, all at once, and then there is only the skin of it */const e=1-sm(.55,.95,ct),a=ct*15;x=.42*sin(a)*e*sm(0,.2,ct);f=.42*(cos(a)-1)*e*sm(0,.2,ct);y=.34*bump(0,.95,ct);ry=a*e;rz=ct*21*e;F=1.1*(1-sm(.0,.85,ct))+.10;K=400;D=30;J=ct<.85?1:ct<1.5?.35:0}
  else if(!calm){F=1+.16*cl(P.arm*.5+P.glow*.35,0,1.2)+.5*P.sq;rx=P.pitch*.8;f=0;y=0}
  vA+=((F-A)*K-vA*D)*dt;A=cl(A+vA*dt,.10,2);jet=damp(jet,J,J>jet?40:14,dt);fl=damp(fl,dead?sm(.6,.95,ct):0,20,dt);hold=damp(hold,H,16,dt);
  /* walking: a tug, a step, a tug. Running: it lets a little go and steers with its face */
  const tug=.5+.5*sin(ph*2);f+=wk*(.10+.09*tug)+rn*.20;rx+=wk*(.16-.18*tug)+rn*(.10+.10*sin(t*13));rz+=rn*.38*sin(t*8.3)+wk*.12*sin(ph);x+=rn*.09*sin(t*6.7);y+=wk*.05*tug+rn*(.02+.05*sin(t*9.1));st*=1+.18*rn;jet=Math.max(jet,rn*.75);
  rx+=air*(-.10+.10*sin(t*3));y+=air*.10;if(swim>.01)y-=swim*.10;
  const lo=Math.min(1,A),hi=Math.max(0,A-1);squ=lo;/* less air: flatter, not narrower. More: rounder, all over */
  let sx=.90+.10*lo+hi*.98,sy=Math.pow(lo,.92)+hi*.96,sz=(.96+.04*lo+hi*.62)*st;sx*=1/Math.sqrt(st);sy*=1/Math.sqrt(st);sx*=1+.10*fl;sz*=1+.06*fl;
  Y=(A-1)*(A<1?.52:.26);const r0=.235*sy,yb=NECK+.012+r0-BY;/* asleep: on top of the sandbag, all of it */
  let yy=Y*(1-z)+yb*z+y;yy=yy*(1-fl)+(.030+r0-BY)*fl;x+=.40*fl;f+=.06*fl;rz=rz*(1-fl)+.10*fl;ry=ry*(1-fl)+.9*fl;
  /* the common pose tips a fainted body over and spins a happy one: not this one */bs.rotation.z=0;bs.rotation.x=0;if(P.fall>.01)bs.position.set(0,0,0);
  bs.position.x+=x;bs.position.y=Math.max(0,bs.position.y);bs.position.z=(bs.position.z-P.fwd)+f;bd.position.set(0,BY+yy+(dead?0:Math.min(0,X.up)),0);bd.rotation.order='YXZ';const lp=1-A;bd.rotation.set(rx+.30*cl(lp)*(1-z)*(1-fl)+(P.pitch*.35)*(dead||clip==='attack'||clip==='strong'?0:1)+.10*z,ry,rz+(X.roll-P.roll)*.6*(1-z)*(1-fl)+(clip==='shakeoff'||clip==='cuddle'||clip==='lean'?P.roll:0));bd.scale.set(sx,sy,sz);
  limp=damp(limp,cl((.97-A)*2.5)+fl,9,dt);const pop=1-fl*.75;
  hd.rotation.x=hd.rotation.x*.7+.10*z;hd.rotation.y*=.75;hd.rotation.z=P.hr*.8+.16*z;
  /* ears: full is full mast */
  const er=-.75*rn-.35*jet*(clip==='puff'?1:.3)+.10*sin(t*2.3),wb=vA*.05;for(let i=0;i<2;i++){const s=i?-1:1,E=i?eR:eL,Q=i?tR:tL;E.rotation.set(er+.25*limp,0,-s*(.80*limp-.40*hi*2+cl(P.ear,-1.5,1.5)*-.12+cl(wb,-.4,.4)+.05*sin(t*3.1+i)));Q.rotation.set(er*.6+.12*jet*sin(t*40+i),0,-s*(.80*limp+cl(wb*1.6,-.6,.6)));const k=1+.25*hi;E.scale.set(k,k,k);E.position.x+=s*.050*limp}
  /* four paws that have never touched anything */
  for(let i=0;i<4;i++){const s=i%2?-1:1,g=W[i],o=(i===0||i===3)?0:PI;g.rotation.set(wk*.85*sin(ph*2+o)+rn*(.9+.25*sin(t*21+o))+swim*.8*sin(t*7+o)+idle*.10*sin(t*1.9+i)-.5*P.armF*(i<2?.6:0),0,s*(.30*hi*2+.35*cl(P.arm)-.40*limp*(1-z)))}
  const ck=1+.42*hold+.30*cl(P.mouth*.3)-.10*limp;cL.scale.setScalar(ck);cR.scale.setScalar(ck);
  kn.rotation.set(.42*jet*sin(t*63)-.5*limp,(.10+.45*cl(P.wag))*sin(t*(7+5*cl(P.wag)))+.40*jet*sin(t*49),0);{const k=1+.30*jet-.12*hold;kn.scale.set(k*(1+.25*jet*sin(t*71)),k*(1-.25*jet*sin(t*71)),1+.35*jet)}
  for(let i=0;i<2;i++){const w=(t*(jet>.5?6:1.6)+i*.5)%1,g=i?t2:t1,k=jet<.05?.001:Math.max(.001,Math.sqrt(jet)*(.45+1.0*w)*(1-w*w*w)/Math.max(.35,Math.min(sx,sy)));g.scale.setScalar(k);g.position.z-=.05+w*(.20+.35*jet);g.position.y+=w*.06;g.rotation.z=i*2+w}
  /* ---- the sandbag: a thing with weight on the end of a rope, in the real world ---- */
  bs.updateMatrix();bd.updateMatrix();spot(bs,bd,0,-.225,.01,an);const yw=R.rotation.y,sn=sin(yw),cs=cos(yw),X0=R.position.x/h,Y0=R.position.y/h,Z0=R.position.z/h,ax=X0+an.x*cs+an.z*sn,ay=Y0+an.y,az=Z0-an.x*sn+an.z*cs;
  let lx=(p.x-X0)*cs-(p.z-Z0)*sn,lz=(p.x-X0)*sn+(p.z-Z0)*cs;const fy=Y0+NECK+X.gz*cl(lz,-1,1)+X.gx*cl(lx,-1,1)-air*3;
  if(!on||Math.hypot(p.x-ax,p.y-ay,p.z-az)>2.5){on=1;p.set(X0+.02*cs,fy,Z0-.02*sn);v.set(0,0,0);by=yw}
  if(dt>0){v.y-=13*dt;const dn=p.y<=fy+.004;if(dn){const k=Math.exp(-(rn>.3?2:9)*dt);v.x*=k;v.z*=k;hop-=dt;
    /* left behind? It comes along, one hop at a time */
    const gx=X0+.40*0-p.x,gz=Z0-p.z,gd=Math.hypot(gx,gz);if(hop<0&&!sl&&(rn>.3||wk>.3||gd>.10)){hop=rn>.3?.05:.30;v.y=rn>.3?1.9+.8*sin(t*7):1.25;if(mg<.1){v.x+=gx*4;v.z+=gz*4}}
    if(sl){p.x+=(gx+.15*sn)*Math.min(1,5*dt);p.z+=(gz+.15*cs)*Math.min(1,5*dt)}}
   p.x+=v.x*dt;p.y+=v.y*dt;p.z+=v.z*dt;if(p.y<fy){p.y=fy;v.y=v.y<-1?-v.y*.28:0}
   const dx=p.x-ax,dy=p.y-ay,dz=p.z-az,l=Math.hypot(dx,dy,dz)||1,L=ROPE*(clip==='puff'||clip==='happy'||dead||clip==='strong'?3:1);if(l>L){const k=(L-l)/l,g=.55/Math.max(dt,.012);p.x+=dx*k;p.y+=dy*k;p.z+=dz*k;v.x+=dx*k*g;v.y+=dy*k*g;v.z+=dz*k*g;const m=v.length();if(m>7)v.multiplyScalar(7/m)}
   if(p.y<fy)p.y=fy;by+=angDiff(by,yw)*(1-Math.exp(-3.5*dt))}
  lx=(p.x-X0)*cs-(p.z-Z0)*sn;lz=(p.x-X0)*sn+(p.z-Z0)*cs;q.set(lx,p.y-Y0,lz);const off=sm(0,.12,p.y-fy),k2=.30+.6*off;bag.position.copy(q);bag.rotation.order='YXZ';bag.rotation.set(cl(Math.atan2(an.z-q.z,Math.max(.1,an.y-q.y))*k2,-1,1),angDiff(yw,by)+(sl?.25:0),cl(-Math.atan2(an.x-q.x,Math.max(.1,an.y-q.y))*k2,-1,1));
  if(z>.01)bag.scale.set(1+.10*z,1-.06*z+.02*sin(ct*1.55)*z,1+.10*z);
  rope(an,q,ROPE,.6+.25*sin(t*.7),.010,.30)},
 face(P,f){const F=f.uFace.value,g=f.uGaze.value;if(hold>.5&&F.y<.4&&F.z<.5)F.w=1;if(fl>.5)F.x=Math.max(F.x,.55);if(X.clip!=='sleep'){F.x=Math.max(F.x,.42*cl(limp));if(A>1.12&&F.w<.5){F.x=0;g.z*=.80}}if(hold>.4||X.clip==='windup'){f.uMouth.value.x=0;f.uMouth.value.y=-.35}}})}

/* ---------- ZEPPELOAF ---------- */
const ZY=.575,FEET=[[.235,.29],[-.235,.29],[.235,-.27],[-.235,-.27]],FOFF=[0,.5,.75,.25],ROPE2=.42;
function zeppeloaf(X){const{b,c}=X,bs=b('base'),bd=b('body'),hd=b('head'),kn=b('knot'),bask=b('bask'),bag=b('bag'),jL=b('jowlL'),jR=b('jowlR'),eL=b('earL'),eR=b('earR'),tL=b('tipL'),tR=b('tipR'),stn=b('stern'),cloud=b('cloud'),rain=[b('rain1'),b('rain2'),b('rain3')],zap=b('zap'),bow=b('bow'),ft=[0,1,2,3].map(i=>b('foot'+i)),ropes=[0,1,2,3].map(i=>lay(nodes(b,'leg'+i+'_',4),V(0,-1,0)));
 let A=1,vA=0,z=0,on=0,tr=0,fl=0,wake=0,jw=0,jv=0,pu=0,ra=1,bw=0,big=1,bx=0,bv=0,sp0=0,pk=0,lit=0;const cp=V(),an=V(),q=V(),g=V();
 return Object.assign(X,{pose(P){const{t,dt,mg,run,clip,ct,air,swim,ph,h}=X,R=c.root,sl=clip==='sleep'||clip==='curl'?1:0,dead=clip==='faint'?1:0;
  z=damp(z,sl,sl?2.2:6,dt);fl=damp(fl,dead?sm(.35,1.0,ct):0,14,dt);const rn=mg*sm(.15,.8,run),wk=mg*(1-sm(.15,.8,run));tr=damp(tr,Math.max(rn,air,swim*.7,clip==='strong'?bump(.05,.9,ct):0)*(1-fl),6,dt);
  let F=1,x=0,y=0,f=0,rx=0,ry=0,rz=0,st=1,K=42,D=5.5,cx=0,cy=0,cz=0,CK=3.2,rr=1,big1=1,fallTo=.13,W=0,bo=0,li=0,ear=0;
  /* it breathes the way a hall breathes */
  F+=.018*sin(t*.95);
  if(clip==='attack'){const a=bump(-.02,.2,ct),e=sm(.13,.22,ct)*(1-sm(.40,.55,ct));f=-.10*a+.24*e;F=ct<.16?1.10:.96;K=200;D=16;rx=-.10*a+.12*e;cz=1.02*e;cy=.02*e;CK=26;big1=1+.45*e;rr=1+2*e;fallTo=.13+.62*e;li=ct>.20&&ct<.46?1:0;W=1;ear=.6*e}
  else if(clip==='strong'){/* up, all of it, and then down, all of it */const a=sm(0,.36,ct)*(1-sm(.40,.52,ct)),e=sm(.42,.54,ct)*(1-sm(.72,.95,ct));y=.42*a-.20*e;f=-.06*a+.46*e;rx=-.30*a+.16*e;F=ct<.4?1.26:.86;K=ct<.4?90:260;D=13;cz=.95*e;cy=.10*e;CK=22;big1=1+.9*a+.8*e;rr=1+2*e;fallTo=.13+.55*e;li=ct>.3&&ct<.8?1:0;W=1;ear=1.1*a+.6*e}
  else if(clip==='windup'){F=1.14;rx=-.10;big1=1.5;li=sin(t*9)>.3?1:0;W=1;x=.005*sin(t*50)}
  else if(clip==='hurt'){const a=bump(-.12,.45,ct);F=ct<.12?.80:1.06;K=260;D=9;f=-.18*a;rx=-.16*a;rz=.16*sin(ct*20)*a;st=1-.18*bump(-.06,.25,ct);cy=.14*a;ear=1.3*a;rr=0}
  else if(clip==='notice'){W=1;F=1.07;K=120;y=.05*bump(0,.6,ct);rx=-.08*bump(0,.8,ct);rr=0;cy=.05*bump(.05,.6,ct);ear=.9*bump(0,.8,ct)}
  else if(clip==='roar'){const a=sm(0,.30,ct)*(1-sm(1.1,1.4,ct));F=1+.22*a;K=120;D=11;rx=-.20*a;y=.10*a;x=.007*sin(t*44)*a;big1=1+1.0*a;li=a>.6&&sin(t*17)>-.2?1:0;rr=1+1.5*a;W=1;ear=1.2*a;cy=.05*a}
  else if(clip==='happy'){const a=sm(0,.2,ct)*(1-sm(1.15,1.35,ct));bs.rotation.y=0;rz=.13*sin(ct*9.3)*a;y=.10*abs(sin(ct*4.65))*a;F=1.05+.05*sin(ct*9.3+1);ry=.12*sin(ct*9.3+.8)*a;rr=0;bo=1;ear=.7*abs(sin(ct*4.65))*a;big1=.95}
  else if(clip==='stretch'){/* a yawn with a wingspan */const a=bump(0,1.9,ct);F=1+.12*a;rx=-.14*a;st=1+.06*a;ear=.5*a;rr=1-a}
  else if(sl){F=.90+.045*sin(ct*1.15);K=30;D=9;rr=0;ear=0;big1=.80;cx=-.04;cy=-.045;cz=.45}
  else if(dead){F=1-.62*sm(.05,1.0,ct);K=60;D=14;rz=.10*sm(.2,1,ct);cy=-.02;rr=2.2;big1=1.1;W=ct<.3?1:0}
  else if(clip){F=1+.10*cl(P.arm*.5+P.glow*.35,0,1.2)+.4*P.sq;rx=P.pitch*.5;y=P.up*.4;li=P.glow>1?1:0;ear=.4*cl(P.ear)}
  vA+=((F-A)*K-vA*D)*dt;A=cl(A+vA*dt,.3,1.6);wake=damp(wake,W||rn>.4?1:0,W?16:2,dt);bw=damp(bw,bo,bo?9:5,dt);big=damp(big,big1,10,dt);ra=damp(ra,X.dark>.5?rr*.8:rr,8,dt);
  /* on foot it goes on tiptoe, so as not to wake the ground. In a hurry it forgets it has any feet */
  f+=wk*.03*sin(ph*2)+rn*.10;y+=wk*.018*sin(ph*2+1)+rn*(.03+.02*sin(t*3.4))+tr*.02;rz+=wk*.045*sin(ph)+rn*.05*sin(t*2.6);rx+=wk*.03*sin(ph*2)+rn*.16-air*.04;ry+=X.ly*.22;st*=1+.05*rn;
  const lo=Math.min(1,A),hi=Math.max(0,A-1),sx=(1+(1-lo)*.16+hi*.9)/Math.sqrt(st),sy=(Math.pow(lo,1.25)+hi*.95)/Math.sqrt(st),sz=(1+(1-lo)*.05+hi*.55)*st,r0=.225*sy;
  let yy=(A-1)*.25*(1-z)+y;yy+=(r0+.012-ZY-(A-1)*0)*z;yy=yy*(1-fl)+(r0+.006-ZY)*fl;
  bs.rotation.z=0;bs.rotation.x=0;if(P.fall>.01)bs.position.set(0,0,0);const bob=.018*sin(t*.9+c.seed)*(1-z)*(1-fl);bs.position.set(x,bob,f);bd.position.set(0,ZY+yy,0);bd.rotation.order='YXZ';bd.rotation.set(rx+.02*sin(t*.7)*(1-z)*(1-fl)+.05*z,ry,(rz+.022*sin(t*.63)-cl(X.turn*.04,-.16,.16))*(1-z)+.03*z+(clip==='shakeoff'||clip==='cuddle'||clip==='lean'?P.roll*.7:0));bd.scale.set(sx,sy,sz);
  hd.rotation.x=hd.rotation.x*.6-.06*z+.10*fl;hd.rotation.y*=.62;hd.rotation.z=P.hr*.55+(clip==='shakeoff'?0:0);
  /* everything soft on the front of it arrives later */
  const vy=(yy+bob-pu)/Math.max(dt,.004);pu=yy+bob;jv+=((-cl(vy*.5,-1,1)-jw)*120-jv*8)*dt;jw=cl(jw+jv*dt,-1.2,1.2);const sh=clip==='shakeoff'?sin(t*30):clip==='roar'?.30*sin(t*46):0;
  for(let i=0;i<2;i++){const s=i?-1:1,E=i?eR:eL,Q=i?tR:tL,G=i?jR:jL,ox=ear+.16*jw+.25*rn+.35*air;E.rotation.set(-.55*rn-.25*air+.06*sin(t*1.1+i*.7),0,s*(.95*ox+.05*sin(t*1.3+i))+.5*sh+s*.12*fl-s*0);Q.rotation.set(-.55*rn-.25*air+.09*sin(t*1.1-.8+i*.7),0,s*(.55*ox+.30*jw+.75*fl+.55*z)+.5*sh);G.rotation.set(.10*jw-.20*rn,0,.18*sh+s*.10*jw);G.scale.set(1,1+.18*jw+.10*z-.05*P.mouth,1)}
  stn.rotation.set(0,(.05+.55*cl(P.wag+bo))*sin(t*(1.4+7*cl(P.wag+bo)))-cl(X.turn*.12,-.4,.4)+wk*.07*sin(ph),0);kn.rotation.set(.12*sin(t*2)*(1-fl)+(dead&&ct<1.1?.5*sin(t*55):0),0,0);
  bs.updateMatrix();bd.updateMatrix();
  /* ---- the basket, and who is in it ---- */
  const ac=(X.sp-sp0)/Math.max(dt,.004);sp0=X.sp;bv+=((-cl(ac*.03,-.5,.5)-.10*wk-.34*rn-bx)*46-bv*4.5)*dt;bx=cl(bx+bv*dt,-.8,.8);spot(bs,bd,0,-.215,.03,an);
  g.set(.50,.272+X.gx*.5+X.gz*.34,.34).lerp(q.set(-.60,.272-X.gx*.6+X.gz*.22,.22),fl);const off=Math.max(z,fl);bask.position.copy(an).lerp(g,off);bask.position.y=Math.max(bask.position.y,.271);bask.rotation.set((bx+bd.rotation.x*.4)*(1-off)+.05*sin(t*1.3)*(1-off),.35*fl,(.05*sin(t*1.05+1)-bd.rotation.z*.5)*(1-off));
  pk=damp(pk,sl?-.012:W?.040:.012+.020*sm(.2,.8,sin(t*.5+c.seed))-.030*sm(.7,.95,sin(t*.37+2)),6,dt);bag.position.y+=pk;bag.rotation.set(-.10*rn,.5*sin(t*.41)*(1-off)+X.ly*.5,.10*sin(t*.8)+.5*bx*0+(clip==='happy'?.25*sin(ct*9.3):0));
  /* ---- four mooring ropes that think they are legs ---- */
  const stp=.20*(.75+.95*run),du=.62+(.42-.62)*run,ps=ph/T;for(let i=0;i<4;i++){const s=i%2?-1:1,F0=FEET[i],fr=i<2;spot(bs,bd,s*.205,-.190,fr?.25:-.25,an);let qx=F0[0],qz=F0[1],qy=.030;const w=(ps+FOFF[i])%1;
   if(w<du)qz+=(.5-w/du)*stp*wk;else{const e=(w-du)/(1-du);qz+=(e*e*(3-2*e)-.5)*stp*wk;qy+=sin(e*PI)*.085*wk}
   if(clip==='paw'&&i===0){qz+=.10*P.paw;qy+=.10*P.paw*abs(sin(t*6))}if(clip==='scratch'&&i===1){qx-=.10*P.scr;qz+=.16*P.scr;qy+=P.scr*(.42+.05*sin(t*26))}if(clip==='happy'){qy+=.07*Math.max(0,sin(ct*18.6+(i===0||i===3?0:PI)))}
   if(z>.01||fl>.01){const e=Math.max(z,fl);qx+=s*(.17+.07*(i%3===0?1:0))*e;qz+=(fr?.10:-.13)*e}
   qy+=(X.gz*qz+X.gx*qx)*(1-tr);
   if(tr>.01){const wv=t*(2.6+3*run)+i*1.6;qx+=(an.x+.05*sin(wv)-qx)*tr;qy+=(an.y-.30+.10*rn+.05*cos(wv)-qy)*tr;qz+=(an.z-.30*rn-.10*air+.04*sin(wv*.8)-qz)*tr}
   q.set(qx,qy,qz);ft[i].position.copy(q);const e=ropes[i];e(an,q,ROPE2,s>0?.5:2.6,.016,.5*(1-tr)+.3);ft[i].rotation.set(tr*(.5*rn+.3*sin(t*3+i)),0,tr*.3*sin(t*2.6+i))}
  /* ---- its own weather, a little behind ---- */
  spot(bs,bd,0,0,-.06,an);const yw=R.rotation.y,sn=sin(yw),cs=cos(yw),X0=R.position.x/h,Y0=R.position.y/h,Z0=R.position.z/h,ly=an.x+cx+.025*sin(t*.8),lz=an.z+cz+.02*sin(t*.6+1),wy=Y0+an.y+.215*sy+.175+.04*(big-1)+cy+.012*sin(t*1.4),wx=X0+ly*cs+lz*sn,wz=Z0-ly*sn+lz*cs;
  if(!on||Math.hypot(cp.x-wx,cp.z-wz)>2.4||abs(cp.y-wy)>2.4){on=1;cp.set(wx,wy,wz)}cp.x=damp(cp.x,wx,CK,dt);cp.z=damp(cp.z,wz,CK,dt);cp.y=damp(cp.y,wy,Math.max(7,CK),dt);{const dx=cp.x-wx,dz=cp.z-wz,d=Math.hypot(dx,dz),m=CK>10?2:.36;if(d>m){cp.x=wx+dx*m/d;cp.z=wz+dz*m/d}}
  const kx=(cp.x-X0)*cs-(cp.z-Z0)*sn,kz=(cp.x-X0)*sn+(cp.z-Z0)*cs;cloud.position.set(kx,cp.y-Y0,kz);const cb=big*(1+.03*sin(t*2.1));cloud.scale.set(cb*(1+.14*z),cb*(1-.10*z)*(1+.04*sin(t*3.3)),cb);cloud.rotation.set(.12*rn,.10*sin(t*.5),.06*sin(t*1.1));
  for(let i=0;i<3;i++){const u=(t*1.75+i/3)%1,r=rain[i],k=ra<.05?.001:Math.min(1.5,.55+.5*ra)*bump(-.12,1.10,u)/cb;r.position.y-=(.02+u*fallTo)/cb;r.scale.set(k,k*(1+.6*cl(ra-1)),k)}
  lit-=dt;if(lit<-.35-3.5*abs(sin(t*3.7+c.seed)))lit=.10;const zz=li&&sin(t*47)>-.45||lit>0&&!sl&&rr>0&&li>0;zap.scale.setScalar(zz?1:.001);zap.rotation.y=zz?.5*sin(t*90):0;bow.scale.setScalar(Math.max(.001,bw));bow.position.y+=.175},
 face(P,f){const F=f.uFace.value;if(F.z<.5&&F.w<.5&&X.clip!=='sleep'){F.x=Math.max(F.x,.54*(1-wake)+.04*wake);if(X.dark<.5&&P.angry<.3)F.y=-.42*(1-wake*.7);if(fl>.4)F.x=1}}})}

/* ================================================================================================================== */
const YE='#f6cc36',YD='#dc9c1e',YL='#ffe884',OG='#ee6c3a',BL='#86cdea',NO='#4a2c28',RP='#b89468';
export const OHIO_ART_H={
BLIMPLE(S){base(S,BY,{rig:'floater',top:1,iris:'#5a3a24',lash:'#3a2018',smile:.75,mouthW:.60,cross:.12,habits:['puff','look','cuddle','tilt'],move:blimple});
 S.bone('head','body',[0,.570,.055]).bone('cheekL','head',[.080,.500,.270]).bone('earL','head',[.165,.735,.060]).bone('tipL','earL',[.300,.785,.045]).bone('pawFL','body',[.135,.395,.125]).bone('pawBL','body',[.120,.400,-.150]).bone('knot','body',[0,.560,-.375]).bone('toot1','knot',[0,.560,-.440]).bone('toot2','knot',[0,.560,-.440]).bone('bag',null,[0,NECK,0]);
 const sk=(x,y,z)=>mix(mix(YE,YL,cl((y-.60)*3.2)*.75),YD,cl((.50-y)*4)*.70+cl((-.26-z)*6)*.5),R=.262;
 S.skin({tris:1440,shade:.30,cols:.02,soft:.06},[S.E('body',sk,[0,.562,-.075],[.232,.224,.270]),S.E('head',sk,[0,.572,.055],[R,.248,.250],{k:.09}),S.C('body',sk,[0,.560,-.24],[0,.560,-.36],.125,.040,{k:.07}),S.E('head',(x,y,z)=>mix(sk(x,y,z),'#fff2b8',.55),[0,.500,.270],[.095,.072,.090],{k:.05}),S.E('cheekL',(x,y,z)=>mix(sk(x,y,z),'#fff2b8',.45),[.085,.490,.250],[.078,.070,.076],{k:.035}),
   S.C('pawFL',sk,[.130,.400,.125],[.195,.318,.160],.046,.044,{k:.03}),S.C('pawBL',sk,[.115,.405,-.150],[.178,.322,-.185],.046,.044,{k:.03})],
  [S.mark([.112,.650,.25],[.118,.108,.16],BL),S.mark([0,.470,.33],[.060,.026,.06],'#fff8dc',{soft:.03,a:.8})]);
 /* ears like the ends of a long balloon, pinched where they join, with the hard little bit at the tip */
 S.add('earL',tube([[.150,.722,.060],[.182,.745,.060],[.240,.776,.054],[.300,.785,.046],[.360,.768,.038],[.402,.735,.032]],[.032,.025,.050,.062,.066,.060,.042,.012],8,11),(x,y)=>x<.182?YD:x>.398?'#a83c1c':mix(mix('#d8552a',OG,cl((x-.18)*14)),'#ffa06a',cl((y-.765)*18)*.7),{weights:(x,y)=>{const k=sm(.25,.34,abs(x)),e=x<0?'R':'L';return[['ear'+e,1-k],['tip'+e,k]]}});S.add('tipL',orb(.019,0),'#a83c1c',{p:[.411,.727,.031]});
 S.add('tipL',tube([[.258,.812,.092],[.300,.822,.086],[.336,.812,.080]],[.004,.011,.004],4,3),'#fffbe6');
 stitches(S,'head',.112,.650,.126,.116,'#fff4dc',.020);
 /* seams */
 const wt=(x,y,z)=>{const k=sm(-.16,.10,z);return[['head',k],['body',1-k]]};for(const a of[PI/2,PI/2-.95,PI/2+.95,.02,PI-.02,-.95,PI+.95])band(S,'body',[-.355,-.30,-.22,-.12,-.02,.08,.17].map(z=>[[0,.562,z],[-cos(a),-sin(a),0]]),.0085,.005,'#d39a1c',{weights:wt});
 /* shine */
 const gl=(z0,z1,a0,a1,w,n)=>band(S,'head',Array.from({length:n},(_,i)=>{const u=i/(n-1),a=a0+(a1-a0)*u;return[[0,.572,z0+(z1-z0)*u],[-cos(a),-sin(a),0]]}),w,.009,'#fffbe6',{edge:.003,weights:wt});gl(.150,.105,1.72,2.02,.024,6);gl(.085,.070,2.10,2.17,.017,3);
 S.add('head',orb(.040,1),(x,y)=>mix(NO,'#a8705c',cl((y-.018)*60)),{p:[0,.545,.355],s:[1.25,.86,.80]});
 /* three fins it steers with, it says */
 const fin=cutout([[-.075,-.02],[.085,-.02],[.060,.110],[.020,.165],[-.050,.172],[-.088,.135],[-.095,.06]],.022,.012),fc=(x,y)=>mix('#d04e26','#ff9a5a',cl(y*6));
 S.add('body',fin,fc,{p:[0,.700,-.262],r:[-.30,PI/2,0]});S.add('body',fin,fc,{p:[.142,.500,-.262],r:[0,PI/2,-1.95],sym:1});
 /* the end. Everything comes out there */
 S.add('knot',new THREE.TorusGeometry(.036,.018,5,9),YD,{p:[0,.560,-.392]});S.add('knot',new THREE.CylinderGeometry(.072,.022,.070,9,1,true).rotateX(-PI/2),(x,y,z)=>mix('#a8641a',YE,cl(-z*18)),{p:[0,.560,-.432]});S.add('knot',new THREE.CylinderGeometry(.060,.020,.064,9,1,true).rotateX(-PI/2).scale(-1,1,1),'#8a4a1c',{p:[0,.560,-.431]});S.add('knot',new THREE.TorusGeometry(.070,.011,4,9),YE,{p:[0,.560,-.467]});
 for(const n of['toot1','toot2'])for(const[x,y,z,r]of[[0,0,0,.062],[.050,.022,-.02,.044],[-.046,-.018,-.03,.046]])S.add(n,orb(r,r>.05?1:0),'#f4f0e4',{p:[x,.560+y,-.440+z]});
 /* what it is tied to. It is not tied to it. It is WITH it */
 S.add('body',new THREE.TorusGeometry(.024,.010,4,8).rotateY(PI/2),RP,{p:[0,.332,.010]});cord(S,'cord',5,[0,.340,.010],[0,NECK,.0],.0135,(x,y)=>mix(RP,'#8a6640',.5+.5*sin(y*230)));sack(S,'bag',0,0,0,.172);
 S.eyes({p:[.092,.648,0],rx:.070,ry:.082});S.mouth({p:[0,.492,0],w:.050,h:.036});S.sigil({b:'body',p:[0,.55,-.05],dir:[-1,0,0],r:.12})},

ZEPPELOAF(S){const ct='#efe4c8',cr='#dfa050',rb='#b89a68';base(S,ZY,{rig:'floater',top:1,iris:'#6a4a2a',lash:'#3a2820',smile:-.05,mouthW:.62,step:.20,heavy:1,habits:['stretch','look','dim','scratch'],move:zeppeloaf});
 S.bone('head','body',[0,.570,.200]).bone('jowlL','head',[.085,.480,.480]).bone('earL','head',[.270,.720,.280]).bone('tipL','earL',[.355,.585,.275]).bone('stern','body',[0,.590,-.350]).bone('knot','stern',[0,.590,-.545]).bone('bask',null,[0,.360,.030]).bone('bag','bask',[0,.180,.080]).bone('cloud',null,[0,.965,-.060]).bone('rain1','cloud',[0,.900,-.060]).bone('rain2','cloud',[0,.900,-.060]).bone('rain3','cloud',[0,.900,-.060]).bone('zap','cloud',[0,.900,-.040]).bone('bow','cloud',[0,.740,-.060]);
 const cg=(x,y,z)=>mix(mix(ct,cr,cl((y-.630)*9)*.80),'#b08a58',cl((.47-y)*6)*.55);
 const dent=ell([0,.855,-.060],[.185,.090,.190]),hollow=(p,r)=>{const e=ell(p,r);return{...e,d(x,y,z){const a=e.d(x,y,z),q=-dent.d(x,y,z),k=.05,h2=k-abs(a-q);return Math.max(a,q)+(h2>0?h2*h2/(4*k):0)}}};
 S.skin({tris:1430,shade:.40,cols:.02,soft:.05},[S.B('body',cg,[0,.520,-.045],[.272,.170,.345],.115),S._p('body',cg,()=>hollow([0,.660,-.045],[.355,.165,.400]),{k:.09}),S.E('stern',cg,[0,.590,-.390],[.205,.155,.150],{k:.09}),S.B('head',cg,[0,.520,.290],[.238,.155,.150],.115,{k:.06}),S.E('head',cg,[0,.660,.290],[.318,.156,.200],{k:.08}),
   S.E('head',YE,[0,.520,.455],[.155,.098,.115],{k:.035}),S.E('jowlL',(x,y)=>mix(YD,YE,cl((y-.37)*11)),[.092,.445,.465],[.090,.105,.088],{k:.028})],
  [S.mark([.122,.672,.44],[.112,.098,.15],BL),S.mark([0,.800,-.060],[.190,.10,.200],'#8b96a6',{soft:.06,a:.8}),S.mark([.122,.608,.46],[.056,.017,.07],'#b07a58',{sym:1,soft:.03,a:.7})]);
 stitches(S,'head',.122,.672,.122,.106,'#fff8e8',.017);
 /* the ribs under the cloth */
 for(const z of[-.315,-.195,.065,.185]){const n=22;band(S,'body',Array.from({length:n},(_,i)=>{const a=(i+.5)/n*T;return[[0,.590,z],[-cos(a),-sin(a),0]]}),.017,.016,(x,y)=>mix('#c8ae80','#c07c34',cl((y-.60)*8)*.8),{loop:1,edge:.0015,weights:(x,y,q)=>{const k=sm(.08,.34,q)*.6;return[['head',k],['body',1-k]]}})}
 /* long ears, once stiff */
 S.skin({tris:300,shade:.25},[S.E('earL',(x,y)=>mix(OG,'#f8935a',cl((y-.62)*8)),[.312,.665,.280],[.054,.082,.070]),S.C('earL',OG,[.275,.718,.280],[.355,.590,.276],.036,.042,{k:.03}),S.E('tipL',(x,y)=>mix('#c4481e',OG,cl((y-.36)*6)),[.372,.475,.272],[.038,.140,.096],{k:.06})]);
 S.add('head',orb(.046,1),(x,y)=>mix(NO,'#a8705c',cl((y-.020)*50)),{p:[0,.575,.565],s:[1.38,.90,.86]});
 /* four fins and what is left of the knot */
 const fin=cutout([[-.090,-.03],[.105,-.03],[.075,.105],[.028,.150],[-.055,.155],[-.105,.115],[-.112,.04]],.026,.012),fc=(x,y)=>mix('#c84a26','#ff965a',cl(y*6));
 for(let i=0;i<4;i++){const a=PI/4+i*PI/2,q=S.on([0,.590,-.430],[-cos(a),-sin(a),0]);S.add('stern',fin,fc,{m:new THREE.Matrix4().compose(V(q.p[0]-cos(a)*.01,q.p[1]-sin(a)*.01,-.430),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0,a-PI/2)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-.25,PI/2,0,'XYZ'))),V(1,1,1))})}
 S.add('knot',new THREE.TorusGeometry(.036,.020,5,9),YD,{p:[0,.590,-.545]});S.add('knot',new THREE.CylinderGeometry(.066,.024,.056,9).rotateX(-PI/2),(x,y,z)=>z<-.02&&Math.hypot(x,y)<.02?'#8a4a1c':YE,{p:[0,.590,-.580]});
 /* mooring ropes, a knot for a foot, and the frayed bit */
 FEET.forEach(([x,z],i)=>{S.bone('foot'+i,null,[x,.030,z]);cord(S,'leg'+i+'_',4,[Math.sign(x)*.205,.385,z>0?.25:-.25],[x,.030,z],.0155,(X,y)=>mix(RP,'#86623c',.5+.5*sin(y*150)));S.add('foot'+i,orb(.040,0),(X,y)=>mix('#8a6640','#d0ac7c',cl(y*14+.5)),{p:[x,.034,z],s:[1,.86,1.08]});for(const[a,r]of[[-.7,.5],[.0,.35],[.7,.5]])S.add('foot'+i,new THREE.ConeGeometry(.013,.050,3),'#d8b888',{p:[x+sin(a)*.040,.016,z+cos(a)*.040],r:[PI/2-.1,0,-a]});S.stick('body',new THREE.TorusGeometry(.026,.010,4,7),'#8a5a34',{from:[Math.sign(x)*.205,.50,z>0?.25:-.25],dir:[0,1,0],sink:.0,spin:0})});
 /* the basket: woven, one square light, one square dark */
 {let i=0;const n=14,m=4;S.add('bask',new THREE.CylinderGeometry(.132,.104,.130,n,m,true),()=>{const f=i++/6|0;return((f%n)+(f/n|0))%2?'#8a5c34':'#c0905a'},{p:[0,.155,.030],s:[1,1,.86]})}
 S.add('bask',new THREE.CylinderGeometry(.128,.100,.126,10,1,true).scale(-1,1,1),'#4a2e1c',{p:[0,.156,.030],s:[1,1,.86]});S.add('bask',new THREE.CircleGeometry(.104,10).rotateX(PI/2),'#6a4426',{p:[0,.091,.030],s:[1,1,.86]});S.add('bask',new THREE.CircleGeometry(.112,8).rotateX(-PI/2),'#3a2416',{p:[0,.145,.030],s:[1,1,.86]});S.add('bask',new THREE.TorusGeometry(.133,.013,4,14).rotateX(PI/2),'#d8aa70',{p:[0,.220,.030],s:[1,1,.86]});
 for(const[x,z]of[[.095,.105],[-.095,.105],[.095,-.045],[-.095,-.045]])S.add('bask',tube([[x,.215,z],[x*1.15,.375,z*1.15]],[.007,.007],3,1),RP);
 sack(S,'bag',0,.158,.085,.135,{tris:150});
 /* the weather */
 for(const[x,y,z,r]of[[.0,.022,0,.098],[.112,-.006,.014,.070],[-.112,-.004,.004,.074],[.036,.004,.078,.066],[-.034,.008,-.074,.070]])S.add('cloud',orb(r,r>.07?1:1),(X,Y)=>mix('#46526e','#a2b2ca',cl((Y+y)*6.5+.40)),{p:[x,.965+y,-.060+z],s:[1,.84,1]});
 [[.085,.0],[.0,.075],[-.080,.02],[.040,-.060],[-.045,-.055],[.105,.05],[-.110,-.03],[.0,.0],[.055,.045]].forEach(([x,z],i)=>S.add('rain'+(i%3+1),new THREE.ConeGeometry(.0085,.044,4),(X,Y)=>mix('#5ab0ec','#c8ecff',cl(.5-Y*20)),{p:[x*1.2,.900+.018*(i%2),-.060+z*1.2],glow:.35}));
 S.add('zap',cutout([[.020,.0],[-.045,-.115],[-.004,-.105],[-.040,-.230],[.052,-.075],[.012,-.085],[.050,.0]],.012,.004),'#fff27a',{p:[0,.900,.02],glow:1.4});
 for(const[r,c]of[[.292,'#f0584a'],[.266,'#ffd048'],[.240,'#58b8f0']])S.add('bow',new THREE.TorusGeometry(r,.0135,4,8,PI),c,{p:[0,.740,-.060],glow:.25});
 S.eyes({p:[.120,.672,0],rx:.060,ry:.064});S.mouth({p:[0,.462,0],w:.056,h:.038});S.sigil({b:'body',p:[0,.60,-.06],dir:[-1,0,0],r:.12})}};
