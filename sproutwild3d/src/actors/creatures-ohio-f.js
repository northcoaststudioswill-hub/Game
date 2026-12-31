/* Two buddies from Northeast Ohio: NICKELKID, a goat kid with a keg for a belly who has had one, and HICCENTAUR, who has had ten: a goat man
   growing out of a barrel on four goat legs. Data: core/species-ohio-f.js. Design: docs/OHIO.md A5.
   Each moves its own way: opt.move, called by creatures-anim.js after its own pose and before the feet are planted. Nothing is allocated per frame. */
import {THREE,damp} from '../core/kit.js';
import {mix,tube,blade,block,orb} from './creatures-geo.js';
import {T,quad,decal} from './creatures-species.js';
const sin=Math.sin,cos=Math.cos,abs=Math.abs,PI=Math.PI,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},bump=(a,b,x)=>x<=a||x>=b?0:sin((x-a)/(b-a)*PI);
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const HAIR='#e8e0cc',COAT='#dccaa2',TAN='#b3895a',DARK='#7d5a3e',WOOD='#b07a44',HOOP='#8a93a0',FOAM='#fffaf0',COIN='#aab0b8',NOSE='#d88a7a',HOOF='#4a3830',INS='#5a2030';

/* ---------- the keg: staves with dark gaps, iron hoops, a lid of planks. It lies along z ---------- */
function mesh(){const P=[],N=[];return{q(a,b,c,d,na,nb=na,nc=nb,nd=na){const u=V(...b).sub(V(...a)),w=V(...c).sub(V(...a)),f=u.cross(w).dot(V(...na))<0;const t=f?[a,c,b,a,d,c]:[a,b,c,a,c,d],n=f?[na,nc,nb,na,nd,nc]:[na,nb,nc,na,nc,nd];for(const v of t)P.push(...v);for(const v of n)N.push(...v)},
 g(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));return g}}}
function keg(S,b,{p,L,r0,r1,n=14,rows=4,hoops,lid=1,tone=WOOD}){const R=v=>r1-(r1-r0)*v*v,dR=v=>2*(r1-r0)*v/L,a1=mesh(),a2=mesh(),at=(a,v,k=1)=>[p[0]+sin(a)*R(v)*k,p[1]+cos(a)*R(v)*k,p[2]+v*L],nm=(a,v)=>{const s=dR(v),l=Math.hypot(1,s);return[sin(a)/l,cos(a)/l,s/l]};
 for(let i=0;i<n;i++)for(let j=0;j<rows;j++){const v0=-1+2*j/rows,v1=-1+2*(j+1)/rows,c=i/n*T,h=PI/n*.88,g0=c+h,g1=c+T/n-h;a1.q(at(c-h,v0),at(c+h,v0),at(c+h,v1),at(c-h,v1),nm(c-h*.6,v0),nm(c+h*.6,v0),nm(c+h*.6,v1),nm(c-h*.6,v1));a2.q(at(g0,v0),at(g1,v0),at(g1,v1),at(g0,v1),nm(c+PI/n,v0))}
 S.add(b,a1.g(),(x,y,z)=>{const i=Math.round(Math.atan2(x-p[0],y-p[1])/(T/n)),v=(z-p[2])/L,k=.5+.5*sin(i*4.1+1);return mix(mix(mix(tone,'#d8a05c',k*.55),'#8a5228',cl(abs(v)-.45)*.9+.10*sin(v*9+i)),'#5e3620',cl(.05+(p[1]-y)/r1*.5))});S.add(b,a2.g(),'#55301a');
 for(const[v,w]of hoops){const g=mesh(),m=n,w2=w/L/2,rr=[[-w2,.007],[0,.016],[w2,.007]];for(let i=0;i<m;i++)for(let j=0;j<2;j++){const A=i/m*T,B=(i+1)/m*T,o=(a,q)=>{const r=R(v)+rr[q][1];return[p[0]+sin(a)*r,p[1]+cos(a)*r,p[2]+(v+rr[q][0])*L]},e=j?.5:-.5;g.q(o(A,j),o(B,j),o(B,j+1),o(A,j+1),[sin(A),cos(A),e],[sin(B),cos(B),e])}
  S.add(b,g.g(),(x,y)=>{const a=Math.atan2(x-p[0],y-p[1]);return mix(mix('#5e6672',HOOP,cl(.7+(y-p[1])/r1*.7)),'#dfe6ee',Math.pow(cl(cos((abs(a)-.75)*2)),8)*.8)})}
 if(!lid){const g=mesh(),m=n;for(let i=0;i<m;i++)g.q([p[0],p[1],p[2]+L*.96],at(i/m*T,1),at((i+1)/m*T,1),at((i+1)/m*T,1),[0,0,1]);for(let i=0;i<m;i++)g.q([p[0],p[1],p[2]-L*.96],at(i/m*T,-1),at((i+1)/m*T,-1),at((i+1)/m*T,-1),[0,0,-1]);S.add(b,g.g(),'#7a4a28')}
 if(lid){const g=mesh(),z=p[2]-L,m=n,q=(a,k,d)=>[p[0]+sin(a)*r0*k,p[1]+cos(a)*r0*k,z+d];for(let i=0;i<m;i++){const A=i/m*T,B=(i+1)/m*T;g.q(q(A,1,0),q(B,1,0),q(B,.86,0),q(A,.86,0),[0,0,-1]);g.q(q(A,.86,0),q(B,.86,0),q(B,.86,.02),q(A,.86,.02),[-sin(A),-cos(A),0])}S.add(b,g.g(),'#8a5630');
  const f=mesh(),k=5,rr=r0*.87;for(let i=0;i<k;i++){const x0=-rr+2*rr*i/k+.002,x1=-rr+2*rr*(i+1)/k-.002,c=x=>Math.sqrt(Math.max(0,rr*rr-x*x)),D=(x,y)=>[p[0]+x,p[1]+y,z+.018];f.q(D(x0,-c(x0)),D(x1,-c(x1)),D(x1,c(x1)),D(x0,c(x0)),[0,0,-1])}S.add(b,f.g(),(x,y)=>mix('#c08a50','#7a4a26',.25+.5*(.5+.5*sin(Math.floor((x-p[0]+rr)/(2*rr/k)+.01)*2.7))+(p[1]-y)*1.2))}
 return R}
/* a coin with a number standing up on it, face to +z */
const DIG={5:[[.30,.42],[-.24,.42],[-.28,.04],[.06,.10],[.30,-.10],[.16,-.40],[-.28,-.38]],1:[[-.16,.26],[.04,.42],[.04,-.42]],0:[[.0,.42],[.22,.22],[.22,-.22],[0,-.42],[-.22,-.22],[-.22,.22],[0,.42]],c:[[.24,.18],[0,.28],[-.22,.10],[-.22,-.12],[0,-.30],[.24,-.20]],l:[[0,.46],[0,-.48]]};
/* a painted line with corners: pts in (u,v), f(u,v)->[x,y,z] */
function stroke(S,b,pts,w,f,c,o={}){for(let i=1;i<pts.length;i++){const[A,B]=[pts[i-1],pts[i]],l=Math.hypot(B[0]-A[0],B[1]-A[1]),dx=(B[0]-A[0])/l*w,dy=(B[1]-A[1])/l*w;S.add(b,decal([[A[0]-dx*.7+dy,A[1]-dy*.7-dx],[B[0]+dx*.7+dy,B[1]+dy*.7-dx],[B[0]+dx*.7-dy,B[1]+dy*.7+dx],[A[0]-dx*.7-dy,A[1]-dy*.7+dx]],f,0,o.flip),c,o)}}
function coin(S,b,p,r,num,{c=COIN,rx=0,rz=0,n=14}={}){const m=new THREE.Matrix4().compose(V(...p),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,0,rz)),V(1,1,1));S.add(b,new THREE.CylinderGeometry(r,r,r*.24,n).rotateX(PI/2),(x,y,z)=>abs(z)<r*.1?'#6e747e':mix('#7e858f','#c8ced6',cl(.5+(y+x*.4)/r*.45)),{m});S.add(b,new THREE.TorusGeometry(r*.90,r*.12,3,n),(x,y)=>mix('#8e959f','#eef2f6',cl(.5+y/r*.7)),{m:m.clone().multiply(new THREE.Matrix4().makeTranslation(0,0,r*.10))});
 if(num)[...num].forEach((d,i)=>stroke(S,b,DIG[d].map(([x,y])=>[(x+(i-(num.length-1)/2)*.62)*r*1.05,y*r*1.05]),r*.095,(u,v)=>[u,v,r*.15],'#5a606a',{m}))}
/* a curled horn with ribs: every second ring stands out */
const horn=(pts,r0,r1,segs,sides=6)=>{const rad=[];for(let i=0;i<=segs;i++){const u=i/segs;rad.push((r0+(r1-r0)*u)*(i%2&&i<segs-1?1.12:.92)*(u===1?.4:1))}return tube(pts,rad,sides,segs)};
/* a string laid round a neck: c the middle, up its tilt */
function string(S,b,c,tilt,r,n=14){const P=[],q=new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt,0,0));for(let i=0;i<=n;i++){const a=i/n*T,d=V(sin(a),0,cos(a)).applyQuaternion(q),h=S.on([c[0]+d.x*.16,c[1]+d.y*.16,c[2]+d.z*.16],[-d.x,-d.y,-d.z]);if(h)P.push([h.p[0]+d.x*(r*.4+.006),h.p[1]+d.y*(r*.4+.006),h.p[2]+d.z*(r*.4+.006)])}S.add(b,tube(P,[r],3,n),'#a83a3a');return P}
const hornC=(a,b,y0,y1)=>(x,y,z)=>mix(a,b,cl((y-y0)/(y1-y0)));

/* ---------- NICKELKID ---------- */
const nickel=X=>{const{b,k,c}=X,body=b('body'),ba=b('base'),nk=b('neck'),hd=b('head'),jw=b('jaw'),fo=b('foam'),co=b('coin'),bu=b('bub'),eL=b('earL'),eR=b('earR'),hip=b('hip'),CY=.385*k,CR=.215*k;let z=0,st=1,ck=0,ckV=0,px=0,dz=0,hk=0,up0=0,was='';
 return Object.assign(X,{pose(P){const{t,dt,mg,run,clip,ct,air,swim}=X,zz=clip==='sleep'?1:0;z=damp(z,zz,zz?2.6:7,dt);st=damp(st,!clip&&mg<.1&&!air&&!swim?1:0,5,dt);const wk=mg*(1-run),rn=mg*run,o=sm(0,1,z);up0=P.pitch;
  if(clip!==was){if(was==='attack'||was==='strong'||was==='hurt'||was==='b_climb')dz=1.6;was=clip}dz=Math.max(0,dz-dt);
  /* one beer: it goes round in small circles standing still, and every few seconds a hiccup lifts it off the ground */
  const u=(t*.21+c.seed)%1,h=(1-o)*(st+wk*.7)*bump(0,.055,u),h2=(1-o)*(st+wk*.7)*bump(.05,.13,u);hk=h;const sw=st*(.085*sin(t*1.25)+.05*sin(t*.53+1))+cl(dz)*.12*sin(t*9);
  body.position.x+=sw*.42*k;body.position.y+=(.10*h-.02*h2)*k;body.rotation.z-=sw*1.1;body.rotation.x+=st*.05*sin(t*.97)-.16*h;nk.rotation.z+=sw*.7;hd.rotation.z+=1.3*(st*.10*sin(t*1.25-1)+.05*st*sin(t*.53))+wk*.22*sin(t*4.2);hd.rotation.x+=-.42*h+.10*h2+.05*st*sin(t*.8);body.scale.y*=1-.07*h2+.05*h;
  /* on the way somewhere, by way of everywhere else. At a run the head is down and the whole goat goes round a bend that is not there */
  const w=sin(t*2.3),w2=cos(t*2.3),r=sin(t*3.1),r2=cos(t*3.1);ba.position.x+=(wk*.13*w+rn*.20*r)*k;ba.rotation.y+=wk*.34*w2+rn*.42*r2;body.rotation.z+=wk*.13*w2*1.1-rn*.24*r;hd.rotation.y-=wk*.30*w2;nk.rotation.x+=.62*rn;hd.rotation.x+=.10*rn;nk.rotation.z+=wk*.10*sin(t*2.3-1.2);
  /* the butt: starts at you, arrives next to you */
  if(clip==='attack'||clip==='strong'){const T0=clip==='attack'?.55:.95,v=ct/T0,g=cl(P.fwd*2.6);ba.position.x+=.22*k*g;ba.rotation.y+=-.35*bump(.1,.45,v)+.55*g;body.rotation.z+=.25*g;nk.rotation.x+=.75*g;hd.rotation.x+=.35*g-.25*cl(P.ht)}
  if(clip==='happy'||clip==='roar'){const a=cl(P.mouth*1.4);body.rotation.x-=.45*a;P.pitch=-.80*a;hd.rotation.x+=.35*a;hd.rotation.z+=.25*a*sin(t*7)}
  /* hit, it goes stiff as a table */
  if(clip==='hurt'){body.rotation.x*=.3;P.tuck=0}
  /* asleep on its back like something that fell off a cart: the keg rolls over, the feet stay where they were, which is now up */
  if(z>.004){const a=2.86*o+.07*sin(t*1.7)*o,ty=CR+(1-o)*(CY-CR);body.position.y+=(CY/.385*.37-body.position.y)*o;ba.rotation.z=a;ba.position.y=(1-o)*ba.position.y+o*(ty-cos(a)*CY);ba.position.x+=sin(a)*CY*.6;P.crouch=0;P.tuck=.34*o+.05*sin(t*1.7);body.rotation.x*=1-o;nk.rotation.x+=(1.02-nk.rotation.x)*o;nk.rotation.y*=1-o;hd.rotation.x+=(.50+.04*sin(t*1.7)-hd.rotation.x)*o;hd.rotation.y=.45*o;hd.rotation.z=.16*o}
  const br=.5-.5*cos(t*1.7),q=z>.8&&br>.05?br:.001;bu.scale.set(q,q,q);
  /* jaw, foam, coin, ears: everything hangs a moment behind */
  jw.rotation.x=.55*cl(P.mouth)+.42*h+.10*o*br+.05*st*(.5+.5*sin(t*1.9));const f=1+.05*sin(t*3.1)+.18*h2+.10*cl(P.glow*.4);fo.scale.set(f,1/f*(1+.1*h2)+.25*h,f);fo.rotation.x=-.25*rn+.10*sin(t*2.4);
  const vx=(ba.position.x+body.position.x-px)/Math.max(dt,.004);px=ba.position.x+body.position.x;ckV+=((cl(-vx*1.5-X.turn*.12,-1,1)-ck)*60-ckV*3.5)*dt;ck+=ckV*dt;co.rotation.set(-body.rotation.x-.55*rn*(1+.4*sin(t*14))-.9*h+.06*sin(t*2)+.6*o,0,(ck*.8-body.rotation.z*.8)*(1-o)+.3*o);
  eL.rotation.z-=.22;eR.rotation.x+=.05;eL.rotation.x-=.5*rn;eR.rotation.x-=.5*rn;eL.rotation.z+=.5*h;eR.rotation.z-=.5*h;hip.rotation.z+=st*.05*sin(t*1.25+2)},
 face(P,f){const F=f.uFace.value,g=f.uGaze.value,wake=cl(P.up*6-P.pupil*3+P.ear*.4+hk*2+abs(P.arm)*.4+P.angry);f.uTip.value.set(1.15,.13+.03*sin(X.t*.7),.26*(1-wake*.7));if(F.z<.5&&F.w<.5&&P.lid<.5)F.x=Math.max(F.x,.40*(1-wake));g.x+=.10*sin(X.t*.9);if(dz>0){g.x=.24*cos(dz*12);g.y=.2*sin(dz*12)}P.pitch=up0}})};

/* ---------- arms that reach for a place: two bones, a point in the chest's own space, an elbow that knows where to go ---------- */
const _d=V(),_n=V(),_k=V(),_e=V(),_q=new THREE.Quaternion(),_eu=new THREE.Euler();
function limb(up,lo,S,E,W,k){const s=V(...S).multiplyScalar(k),e=V(...E).multiplyScalar(k),w=V(...W).multiplyScalar(k),a=s.distanceTo(e),b=e.distanceTo(w),un=e.clone().sub(s).normalize(),ln=w.clone().sub(e).normalize();
 /* to: where the hand goes; px,py,pz: which way the elbow points. to comes back as where the hand really is */
 return(to,px,py,pz)=>{_d.copy(to).sub(s);let l=_d.length()||.001;_n.copy(_d).divideScalar(l);l=cl(l,abs(a-b)*1.05,(a+b)*.995);to.copy(s).addScaledVector(_n,l);_k.set(px,py,pz);_k.addScaledVector(_n,-_k.dot(_n)).normalize();const x=(a*a-b*b+l*l)/(2*l),y=Math.sqrt(Math.max(0,a*a-x*x));_k.multiplyScalar(y).addScaledVector(_n,x);_e.copy(_n).multiplyScalar(l).sub(_k).normalize();_k.normalize();up.quaternion.setFromUnitVectors(un,_k);lo.quaternion.setFromUnitVectors(ln,_e).premultiply(_q.copy(up.quaternion).invert())}}
const SH=[.158,.715,.055],EL=[.262,.600,.030],WR=[.292,.478,.120];
/* ---------- HICCENTAUR: the back half knows where it is going, and the front half is told ---------- */
const hicc=X=>{const{b,k,c}=X,body=b('body'),ba=b('base'),nk=b('neck'),hd=b('head'),jw=b('jaw'),fo=b('foam'),st0=b('stool'),co=b('coin'),drop=b('drop'),hip=b('hip'),eL=b('earL'),eR=b('earR'),F=p=>[-p[0],p[1],p[2]],aL=limb(b('armL'),b('foreL'),SH,EL,WR,k),aR=limb(b('armR'),b('foreR'),F(SH),F(EL),F(WR),k),l=V(),r=V(),base0=V(0,.46*k,.07*k),sq=new THREE.Quaternion(),q2=new THREE.Quaternion();let z=0,st=1,dz=0,was='',sl=0,slV=0,pv=0,wake=0,hk=0,fl=0;
 const set=(v,x,y,zz,a)=>{v.x+=(x*k-v.x)*a;v.y+=(y*k-v.y)*a;v.z+=(zz*k-v.z)*a};
 /* blend by w: left hand, right hand, how the stool is held */
 const to=(w,x,y,zz,A,B,C,D,E,G)=>{if(w<.004)return;set(l,x,y,zz,w);set(r,A,B,C,w);_eu.set(D,E,G,'YXZ');sq.slerp(q2.setFromEuler(_eu),w)};
 return Object.assign(X,{pose(P){const{t,dt,ph,mg,run,clip,ct,air,swim}=X,zz=clip==='sleep'||clip==='curl'?1:0;z=damp(z,zz,zz?2.4:6,dt);st=damp(st,!clip&&mg<.1&&!air&&!swim?1:0,5,dt);fl=damp(fl,clip==='faint'?1:0,6,dt);const wk=mg*(1-run),rn=Math.max(mg*run,air*.7),o=sm(0,1,z),aw=1-o;
  if(clip!==was){if(was==='attack'||was==='strong'||was==='hurt')dz=1.3;was=clip}dz=Math.max(0,dz-dt);
  /* what is in the barrel arrives late */
  slV+=((cl((mg-pv)*6,-1,1)-X.turn*.1-sl)*22-slV*1.6)*dt;sl+=slV*dt;pv=mg;
  const u=(t*.083+c.seed*.37)%1,ln=st*aw*sm(.10,.26,u)*(1-sm(.52,.545,u)),sp=st*aw*bump(.52,.66,u),lk=st*aw*sm(.66,.72,u)*(1-sm(.84,.92,u)),hc=aw*(st+wk)*(bump(.93,.955,u)+bump(.40,.42,u)*.6);hk=Math.max(hc,sp);
  const sw=st*(.05*sin(t*1.1)+.03*sin(t*.47));
  /* hips one way, shoulders the other */
  body.rotation.z+=wk*.07*sin(ph)-ln*.05+sp*.13;body.position.x+=(sw*.25+ln*.045-sp*.05)*k;body.position.y+=.035*hc*k;hip.rotation.y+=wk*.05*sin(ph);ba.position.x+=(wk*.07*sin(t*1.7)+rn*.06*sin(t*2.6))*k;ba.rotation.y+=wk*.16*cos(t*1.7)+rn*.14*cos(t*2.6);body.rotation.x+=.03*sl;
  nk.rotation.x+=.06*st*sin(t*.9)-.10*wk+wk*.07*sin(ph*2)-.62*rn-.16*hc-.05*sl+.10*ln;nk.rotation.z+=-wk*.20*sin(ph)-sw*1.3-.34*ln+.62*sp*sin(sm(.52,.66,u)*PI*1.5)+cl(dz)*.12*sin(t*8)+rn*.16*sin(ph);nk.rotation.y+=wk*.16*sin(ph)+rn*.10*sin(ph)+.25*ln;
  hd.rotation.x+=-.30*hc+.34*rn+.06*wk-.20*sp;hd.rotation.z+=sw*1.6+.26*ln-.35*sp+wk*.12*sin(ph-.8);hd.rotation.y+=lk*.85*sin(sm(.66,.90,u)*T)-.10*ln;
  /* where the hands go. Left: belly. Right: holding a stool it did not pay for, over the shoulder */
  l.set(.245,.520,.225).multiplyScalar(k);l.x+=.02*sin(t*1.1)*k;r.set(-.255,.750,.165).multiplyScalar(k);let ex=1,ey=-.4,ez=-.7,rx=-1,ry=-.8,rz=-.1;sq.setFromEuler(_eu.set(.95-.05*sin(t*1.1)-wk*.08*sin(ph*2),PI+.50,.10,'YXZ'));
  if(ln>.001)set(l,.46,.700,.13,ln);if(sp>.001){set(l,.40,.86,.05,sp);ex=.4}
  if(wk>.01){l.z+=.09*k*sin(ph)*wk;l.x+=.03*k*wk;l.y-=.02*k*wk}
  /* carried off by his own legs */
  to(rn,.36+.05*sin(t*13),.93+.06*cos(t*13),.02,-.33,.86+.03*sin(ph),-.05,-.5+.35*sin(ph+1),.4,.75+.2*sin(ph));
  if(clip==='attack'){const v=ct/.55,A=sm(0,.25,v)*(1-sm(.28,.42,v)),H=sm(.28,.42,v)*(1-sm(.70,1,v));to(A,.30,.62,.02,-.30,.96,-.06,-.9,.3,.3);to(H,.22,.54,.16,-.05,.62,.42,1.75,.1,.35);nk.rotation.y+=.45*A-.40*H;nk.rotation.x+=.25*H;ba.position.x+=.05*H*k}
  if(clip==='strong'||clip==='b_smash'||clip==='windup'){const T0=clip==='strong'?.95:.85,v=clip==='windup'?.3:ct/T0,A=(clip==='windup'?sm(0,.35,ct):sm(0,.2,v))*(1-sm(.36,.46,v)),H=sm(.38,.48,v)*(1-sm(.78,1,v));to(A,.09,.98,-.08,-.09,1.0,-.10,-1.15,0,0);to(H,.06,.56,.40,-.07,.54,.42,1.95,0,0);nk.rotation.x+=-.30*A+.35*H;body.rotation.x-=.10*A}
  if(clip==='happy'||clip==='become'||clip==='b_climb'||clip==='roar'){const A=cl(P.arm*.8);to(A,.30,.99,.05,-.24,1.0,.03,-.15+.25*sin(t*9),0,.1+.2*sin(t*7));nk.rotation.z+=.10*sin(t*7)*A}
  if(clip==='hurt'){const A=cl(P.hurt*1.2);to(A,.42,.80,-.05,-.36,.86,-.02,-.4,.2,.9)}
  if(clip==='notice'){to(cl(P.up*8)*.7,.33,.72,.20,-.20,.76,.20,-.55,.25,.2)}
  if(clip==='eat'){to(sm(0,.2,ct/1.7)*(1-sm(.85,1,ct/1.7)),.10,.74+.02*sin(t*14),.32,-.255,.75,.165,.95,PI+.50,.10)}
  if(clip==='scratch'){const A=cl(P.scr);set(l,.20,.50+.035*sin(t*17),.27,A)}
  if(clip==='stretch'){const A=bump(0,1,ct/1.9);to(A,.34,.98,-.08,-.28,.98,-.10,-.5,0,.5);nk.rotation.x-=.25*A}
  /* asleep: flat on its back along its own barrel, belly up, the stool in its arms. It has never sat on it */
  if(z>.003){P.crouch=.80*o;P.tuck=0;P.duck=0;body.rotation.x*=aw;body.rotation.z=(body.rotation.z)*aw+.03*sin(t*1.4)*o;nk.rotation.x+=(-1.78+.03*sin(t*1.4)-nk.rotation.x)*o;nk.rotation.y*=aw;nk.rotation.z*=aw;nk.position.y+=(.11+.006*sin(t*1.4))*k*o;nk.position.z+=.0*k*o;hd.rotation.x+=(-.25-hd.rotation.x)*o;hd.rotation.y=.25*o+hd.rotation.y*aw;hd.rotation.z=.30*o+hd.rotation.z*aw;to(o,.13,.60,.31,-.12,.72,.27,3.02,.0,.14)}
  if(fl>.003){to(fl,.40,.88,.12,-.30,.90,.18,-.3,.3,.6)}
  aL(l,ex,ey,ez);aR(r,rx,ry,rz);st0.position.copy(r).sub(base0);st0.quaternion.copy(sq);
  /* the tap has never been shut properly */
  const g=(t*(.45+1.1*rn+.5*P.glow)+c.seed)%1,gq=o>.5&&g>.5?.001:1;drop.position.y-=(g<.35?0:(g-.35)*(g-.35)*.62)*k;const ds=(g<.35?g/.35:1)*(1-sm(.93,1,g))*gq+.001;drop.scale.set(ds,ds*(g<.35?1:1.3),ds);
  jw.rotation.x=.50*cl(P.mouth)+.35*hc+.30*sp+.16*o*(.5+.5*sin(t*1.4));const f=1+.03*sin(t*2.6);fo.rotation.set(-nk.rotation.x*.45*aw-hd.rotation.x*.5+.25*rn*sin(t*11)+.05*sin(t*1.6)-.5*rn,0,-(nk.rotation.z+hd.rotation.z)*.5);fo.scale.set(f,1/f+.12*hc,f);
  co.rotation.set(-nk.rotation.x*aw-.4*rn*sin(t*12)+.5*o,0,-nk.rotation.z*.9+.2*sl);eL.rotation.z-=.10;eL.rotation.x-=.4*rn;eR.rotation.x-=.4*rn;
  wake=cl(P.up*6-P.pupil*3+P.angry+P.arm*.4+rn+hk)},
 face(P,f){const F=f.uFace.value,g=f.uGaze.value;f.uTip.value.set(1.15,.06+.02*sin(X.t*.6),.20*(1-wake*.6));if(F.z<.5&&F.w<.5&&P.lid<.5)F.x=Math.max(F.x,.50*(1-wake));g.y+=.03;if(dz>0){g.x=.24*cos(dz*12);g.y=.2*sin(dz*12)}}})};

const fur=(x,y,z)=>mix(mix(COAT,TAN,cl((.27-y)*5)*.9),DARK,cl((.15-y)*9));
/* a tuft of hair: a few thick blades side by side */
const tuft=(S,b,list,a=HAIR,c='#fff6e2')=>{for(const[x,y,z,l,w,rx,rz,ry=0]of list)S.add(b,blade(l,w,{n:2,curl:.5,cup:.3,tip:.8,th:.35,base:.7}),(X,Y)=>mix(a,c,cl(Y/l)),{p:[x,y,z],r:[rx,ry,rz]})};
/* goat below, brown; man above, cream in front and tan over the back */
const fg=(x,y,z)=>mix(mix(TAN,'#c8a470',cl((y-.30)*7)),DARK,cl((.19-y)*8)),mf=(x,y,z)=>mix(mix('#c8a470',COAT,cl((z-.03)*11)),'#f0e4c6',cl((z-.16)*10)*.7);
const foamC=(x,y,z)=>mix('#f3e2b4',FOAM,cl(.55+.45*sin(x*40+y*31+z*23)));
const hoof=(S,b,x,z,r=.040)=>{S.add(b,new THREE.CylinderGeometry(r*.80,r*1.22,.062,8),(X,Y,Z)=>Z>r*.7&&abs(X)<r*.3?'#241a18':mix('#2c211e','#6a5244',cl(.5+Y*12)),{p:[x,.031,z]})};
export const OHIO_ART_F={
NICKELKID(S){
 quad(S,{y:.37,zf:.13,zb:-.16,neck:[0,.47,.18],head:[0,.62,.235],tail:[[0,.505,-.235],[0,.575,-.30]],opt:{iris:'#d8962a',step:.2,bouncy:.8,smile:.6,mouthW:.8,cross:.10,drip:1,habits:['scratch','tilt','shakeoff'],move:nickel}});
 S.bone('jaw','head',[0,.640,.330]).bone('foam','jaw',[0,.590,.375]).bone('bub','head',[.045,.700,.480]).bone('coin','chest',[0,.490,.295]).bone('earL','head',[.140,.770,.195]);
 S.leg('legFL','chest',[.095,.30,.14],[.128,0,.165],[.042,.165,.170]).leg('legBL','hip',[.105,.31,-.165],[.132,0,-.175],[.066,.175,-.215]);
 keg(S,'body',{p:[0,.385,-.015],L:.170,r0:.170,r1:.222,n:13,rows:4,hoops:[[-.70,.036],[.68,.036]],lid:0});
 
 S.skin({tris:470,cols:.02,shade:.34},[S.E('chest',(x,y,z)=>mix(fur(x,y,z),'#f0e6cc',cl((z-.17)*9)*.7),[0,.400,.140],[.165,.170,.105]),S.C('chest',fur,[0,.46,.17],[0,.55,.20],.105,.095,{k:.05}),S.C('neck',fur,[0,.52,.20],[0,.64,.235],.092,.095,{k:.04}),S.C('legFL',fur,[.095,.29,.14],[.046,.17,.165],.060,.042,{k:.03}),S.E('legFL',fur,[.044,.165,.172],[.046,.043,.046],{k:.012}),S.C('shinFL',fur,[.044,.165,.170],[.122,.050,.165],.036,.037,{k:.008})]);
 S.skin({tris:350,cols:.02,shade:.34},[S.E('hip',(x,y,z)=>mix(fur(x,y,z),TAN,cl((y-.44)*9)*.85),[0,.400,-.165],[.165,.165,.100]),S.C('legBL',fur,[.105,.30,-.165],[.068,.175,-.210],.074,.042,{k:.035}),S.E('legBL',fur,[.066,.172,-.215],[.044,.042,.045],{k:.012}),S.C('shinBL',fur,[.066,.170,-.213],[.127,.050,-.178],.036,.037,{k:.008}),S.C('tail1',TAN,[0,.50,-.225],[0,.545,-.285],.042,.026,{k:.03})]);
 tuft(S,'tail2',[[0,.535,-.275,.150,.085,-.35,0],[.018,.535,-.275,.120,.065,-.55,-.45],[-.018,.535,-.275,.120,.065,-.55,.45]],TAN,'#f2e2bc');
 string(S,'chest',[0,.530,.185],.42,.014,12);hoof(S,'shinFL',.128,.168);hoof(S,'shinBL',.132,-.174);
 /* the head: too big, as a kid's should be, with a wide flat goat's nose */
 const hf=(x,y,z)=>mix(COAT,'#f2e8cf',cl((z-.29)*8)*.8);
 S.skin({tris:800,cols:.012,shade:.34},[S.E('head',hf,[0,.760,.215],[.172,.148,.155]),S.E('head',hf,[0,.700,.330],[.118,.080,.105],{k:.06}),S.E('head','#f8f0de',[0,.694,.405],[.098,.060,.058],{k:.03}),S.E('head',hf,[.095,.690,.265],[.062,.060,.070],{k:.04,sym:1}),S.E('head',hf,[0,.875,.200],[.062,.040,.060],{k:.05})],
  [S.mark([-.105,.80,.27],[.105,.105,.14],TAN),S.mark([0,.728,.462],[.062,.034,.05],NOSE),S.mark([.135,.690,.315],[.050,.034,.07],'#f0a088',{sym:1,soft:.05,a:.95}),S.cut((x,y,z)=>Math.max(y-.655,abs(x)-.078,.30-z),INS)]);
 for(const s of[1,-1])S.add('head',orb(.0125,0),'#7a3a38',{p:[s*.030,.722,.462],s:[1.2,.75,.5],r:[0,0,s*.5]});
 /* lower jaw: a pink lip, two teeth that go where they like, a tongue, and the beard, which is foam */
 S.skin({tris:170,cols:.01,shade:.2},[S.E('jaw','#e8cfa6',[0,.632,.375],[.080,.030,.075]),S.E('jaw','#e8a090',[0,.638,.432],[.050,.020,.022],{k:.02})],[S.cut((x,y,z)=>Math.max(.641-y,Math.hypot(x*1.05,(z-.375)*1.05)-.064),INS)]);
 for(const[x,h,r]of[[-.026,.050,.12],[.022,.036,-.20]])S.add('jaw',new THREE.BoxGeometry(.030,h,.014),(X,Y)=>Y<0?'#e8d49a':'#fffbe8',{p:[x,.652+h*.25,.436],r:[.08,0,r]});
 S.add('jaw',tube([[.030,.648,.400],[.062,.652,.440],[.088,.622,.455],[.092,.578,.446]],[.026,.030,.030,.018],5,4,{sq:.45}),(x,y)=>mix('#f0808c','#d85a6c',cl((y-.60)*12)));
 S.skin({tris:350,cols:.006,shade:.6},[S.E('foam',foamC,[0,.592,.372],[.084,.040,.060]),S.E('foam',foamC,[.066,.590,.350],[.054,.050,.052],{k:.008,sym:1}),S.E('foam',foamC,[.036,.540,.392],[.056,.050,.050],{k:.008}),S.E('foam',foamC,[-.044,.545,.380],[.048,.046,.046],{k:.008}),S.E('foam',foamC,[-.010,.490,.402],[.044,.043,.040],{k:.008}),S.E('foam',foamC,[.014,.447,.416],[.026,.028,.024],{k:.008})]);
 /* it has been in the glass up to the nose */
 S.add('head',orb(.040,1),FOAM,{p:[-.030,.768,.428],s:[1.15,.72,.95],r:[.5,0,.3]});
 /* horns: one sits where it should */
 const hc=hornC('#6e5644','#c8a878',.86,.98);
 S.add('head',horn([[.066,.862,.195],[.088,.950,.165],[.150,.985,.160],[.196,.945,.185],[.186,.895,.215]],.044,.016,9),hc);
 S.add('head',horn([[-.100,.840,.180],[-.158,.892,.150],[-.225,.880,.150],[-.252,.838,.190],[-.215,.822,.228]],.044,.016,9),hornC('#6e5644','#c8a878',.78,.90));
 S.add('earL',blade(.200,.115,{n:4,curl:-.55,cup:.45,tip:.5,th:.20,base:.45}),(x,y)=>mix('#e8a898',TAN,cl(abs(x)*30-.15)),{p:[.140,.770,.195],r:[.35,.25,-1.75]});
 tuft(S,'head',[[0,.900,.225,.105,.060,1.25,.05],[.036,.898,.215,.085,.050,1.2,-.55],[-.036,.898,.215,.085,.050,1.2,.55]],TAN,'#d8b888');
 tuft(S,'chest',[[.060,.300,.215,.085,.070,PI-.35,-.15],[-.060,.300,.215,.085,.070,PI-.35,.15],[0,.285,.225,.095,.075,PI-.40,0]],'#efe4c8','#f6ecd4');
 /* its whole fortune */
 S.add('coin',tube([[-.03,.495,.300],[0,.440,.325],[.03,.495,.300]],[.009],4,2),'#a83a3a');coin(S,'coin',[0,.375,.330],.092,'5',{rx:-.10,n:14});
 S.add('bub',orb(.075,1),(x,y)=>mix('#8ec4dc','#e8faff',cl(.4+y*9)),{p:[.045,.755,.500]});
 S.eyes({p:[.086,.785,0],rx:.066,ry:.074,dir:[-.10,0,-1],bulge:.24,lid:'#c98d6a'});S.sigil({b:'chest',p:[0,.40,0],dir:[0,0,-1],r:.10})},

HICCENTAUR(S){
 quad(S,{y:.36,zf:.02,zb:-.30,neck:[0,.46,.07],head:[0,.775,.105],tail:[[0,.515,-.440],[0,.575,-.500]],opt:{iris:'#d8962a',step:.24,heavy:1,smile:.1,cross:.06,angry:.15,drip:1,habits:['stretch','scratch','look'],move:hicc}});
 S.bone('jaw','head',[0,.812,.165]).bone('foam','jaw',[0,.775,.225]).bone('coin','neck',[0,.715,.175]).bone('stool','neck',[0,.46,.07]).bone('drop','hip',[0,.262,-.525]).bone('earL','head',[.100,.885,.085]).bone('armL','neck',SH).bone('foreL','armL',EL);
 S.leg('legFL','chest',[.115,.31,.01],[.135,0,.035],[.090,.160,.065]).leg('legBL','hip',[.120,.31,-.335],[.140,0,-.350],[.108,.170,-.405]);
 const by=.360,bz=-.190,R=keg(S,'body',{p:[0,by,bz],L:.245,r0:.150,r1:.198,n:14,rows:5,hoops:[[-.82,.034],[-.44,.030],[.44,.030],[.80,.034]]});
 /* branded: what it cost */
 for(const s of[1,-1]){const f=(u,v)=>{const a=s*(PI/2-.06-v/.198),q=R((u)/.245)+.0055;return[sin(a)*q,by+cos(a)*q,bz-s*u]};let x=-.058;for(const[d,w]of[['1',.046],['0',.060],['c',.05]]){for(const e of d==='c'?['c','l']:[d])stroke(S,'body',DIG[e].map(([X,Y])=>[x+X*.080,Y*.110]),.0080,f,'#4a2816');x+=w}}
 /* the tap, and why the grass grows so well behind it */
 S.add('hip',new THREE.CylinderGeometry(.020,.026,.050,8).rotateX(PI/2),'#c89a3a',{p:[0,.300,-.455]});S.add('hip',tube([[0,.300,-.47],[0,.300,-.520],[0,.268,-.525]],[.016,.018,.017],7,4),(x,y)=>mix('#a87a28','#f0cc6a',cl((y-.275)*28)));S.add('hip',tube([[0,.305,-.500],[0,.345,-.500]],[.008,.009],5,1),'#c89a3a');S.add('hip',block(.080,.020,.022,.008),'#e8c05a',{p:[0,.352,-.500]});S.add('drop',orb(.014,0),'#f0a830',{p:[0,.250,-.525],glow:.3});
 
 /* haunches, one pair in front and one behind, holding the barrel up */
 S.skin({tris:400,cols:.02,shade:.34},[S.E('chest',fg,[0,.395,.040],[.168,.150,.095]),S.C('legFL',fg,[.112,.31,.01],[.092,.170,.060],.074,.044,{k:.04}),S.C('shinFL',fg,[.090,.165,.065],[.132,.055,.038],.036,.032,{k:.008})]);
 S.skin({tris:350,cols:.02,shade:.34},[S.E('hip',fg,[.118,.335,-.330],[.080,.115,.090],{sym:1}),S.C('legBL',fg,[.125,.29,-.335],[.110,.180,-.400],.074,.044,{k:.04}),S.C('shinBL',fg,[.108,.175,-.405],[.137,.055,-.353],.036,.032,{k:.008})]);
 tuft(S,'tail1',[[0,.490,-.425,.190,.085,-.55,0],[.016,.490,-.425,.150,.070,-.75,-.4],[-.016,.490,-.425,.150,.070,-.75,.4]],DARK,TAN);
 hoof(S,'shinFL',.135,.037,.046);hoof(S,'shinBL',.140,-.350,.046);
 for(const[b,x,z,y]of[['shinFL',.112,.052,.120],['shinBL',.122,-.380,.120]])tuft(S,b,[[x,y+.02,z-.026,.095,.090,PI+.45,-.1]],TAN,'#d8b47e');
 /* the man: a pot belly over the first hoop, shoulders that have moved pianos */
 S.skin({tris:690,cols:.02,shade:.38},[S.E('neck',mf,[0,.545,.125],[.160,.122,.142]),S.E('neck',mf,[0,.680,.060],[.166,.105,.108],{k:.07}),S.C('neck',mf,[.075,.750,.045],[.158,.722,.052],.062,.068,{k:.05,sym:1}),S.E('neck',mf,[.075,.665,.140],[.064,.050,.042],{k:.025,sym:1}),S.C('neck',mf,[0,.74,.06],[0,.80,.095],.085,.078,{k:.04}),
   S.C('armL',mf,[.162,.712,.055],[.262,.600,.030],.064,.048,{k:.03}),S.C('foreL',TAN,[.262,.600,.030],[.286,.510,.098],.062,.060,{k:.015}),S.E('foreL','#d49a76',[.294,.462,.132],[.064,.060,.066],{k:.012}),S.C('foreL','#d49a76',[.262,.458,.165],[.236,.498,.185],.025,.022,{k:.012})],
  [S.mark([0,.515,.27],[.012,.016,.03],'#9a6a4c')]);
 const sp=string(S,'neck',[0,.745,.085],.40,.011,12),cp=[[.115,.12],[-.115,-.10]].map(([x,z])=>[x,.632+z*.05,S.on([x,.635,0],[0,0,-1]).p[2]+.014,z]);
 /* the head, low between the shoulders */
 const hf=(x,y,z)=>mix(COAT,'#f2e8cf',cl((z-.15)*8)*.8);
 S.skin({tris:760,cols:.012,shade:.38},[S.E('head',hf,[0,.900,.105],[.124,.106,.112]),S.E('head',hf,[0,.862,.200],[.086,.062,.088],{k:.05}),S.E('head','#f4e6c8',[0,.854,.262],[.077,.048,.046],{k:.025}),S.C('head',TAN,[.022,.956,.200],[.100,.950,.158],.027,.020,{k:.012,sym:1}),S.E('head',hf,[.080,.858,.145],[.046,.050,.060],{k:.03,sym:1}),
   ...[[.030,.848,.312,.026],[.066,.836,.290,.023],[.094,.822,.254,.018]].map(([x,y,z,q])=>S.E('head',FOAM,[x,y,z],[q*1.2,q,q],{k:.005,sym:1}))],
  [S.mark([0,.884,.310],[.050,.027,.035],NOSE),S.mark([.092,.862,.190],[.040,.028,.05],'#ee9074',{sym:1,soft:.04,a:.95}),S.cut((x,y,z)=>Math.max(y-.824,abs(x)-.062,.18-z),INS)]);
 for(const s of[1,-1])S.add('head',orb(.0115,0),'#7a3a38',{p:[s*.024,.880,.312],s:[1.2,.75,.5],r:[0,0,s*.5]});
 S.skin({tris:440,cols:.006,shade:.6},[S.E('jaw',foamC,[0,.792,.225],[.072,.036,.060]),S.E('foam',foamC,[.078,.788,.170],[.050,.054,.054],{k:.008,sym:1}),S.E('foam',foamC,[.040,.742,.240],[.062,.056,.052],{k:.008}),S.E('foam',foamC,[-.046,.738,.236],[.058,.054,.050],{k:.008}),S.E('foam',foamC,[-.022,.682,.262],[.060,.056,.050],{k:.008}),S.E('foam',foamC,[.040,.676,.258],[.046,.046,.042],{k:.008}),S.E('foam',foamC,[.006,.620,.284],[.045,.046,.040],{k:.008}),S.E('foam',foamC,[-.010,.570,.300],[.026,.030,.024],{k:.008})],
  [S.cut((x,y,z)=>Math.max(.802-y,Math.hypot(x,(z-.225))-.054),INS)]);
 for(const[x,h,q]of[[-.021,.040,.12],[.018,.030,-.2]])S.add('jaw',new THREE.BoxGeometry(.024,h,.012),(X,Y)=>Y<0?'#e8d49a':'#fffbe8',{p:[x,.812+h*.25,.276],r:[.08,0,q]});
 /* horns you could hang a coat on, and somebody has */
 S.add('head',horn([[.060,.975,.095],[.120,1.040,.040],[.208,1.015,-.005],[.252,.925,.010],[.232,.838,.065],[.184,.832,.115],[.178,.884,.140],[.212,.908,.135]],.052,.012,11,6),hornC('#5e4838','#c8a878',.82,1.03),{sym:1});
 S.add('earL',blade(.130,.075,{n:3,curl:-.5,cup:.45,tip:.5,th:.20,base:.45}),(x,y)=>mix('#e8a898',TAN,cl(abs(x)*34-.15)),{p:[.100,.885,.085],r:[.5,.3,-2.05]});
 tuft(S,'head',[[0,.992,.120,.095,.058,1.05,.05],[.034,.988,.110,.080,.050,.95,-.6],[-.034,.988,.110,.080,.050,.95,.6]],DARK,TAN);
 tuft(S,'foreL',[[.285,.585,.000,.085,.060,PI+.7,-.25],[.300,.560,.020,.080,.055,PI+.6,-.7]],DARK,TAN);
 tuft(S,'chest',[[.075,.305,.112,.100,.105,PI-.12,-.15],[-.075,.305,.112,.100,.105,PI-.12,.15],[0,.292,.130,.110,.105,PI-.2,0]],TAN,'#e2c896');
 cp.forEach(([x,y,z,q],i)=>{coin(S,'coin',[x,y,z],.040,'10',{rx:-.1,rz:-q,n:10});S.add('coin',tube([sp[i?11:1],[x,y+.036,z]],[.007],3,1),'#a83a3a')});
 /* the stool. Drawn standing on its bar, at the hip bone's own zero, then handed over */
 {const O=[0,.46,.07],B=(x0,y0,z0,x1,y1,z1,r=.0125,c='#c0c8d0')=>S.add('stool',tube([[x0+O[0],y0+O[1],z0+O[2]],[x1+O[0],y1+O[1],z1+O[2]]],[r,r],5,1),(x,y,z)=>mix('#8a929c',c,cl(.4+x*9)));
  for(const s of[1,-1]){B(s*.095,-.02,0,s*.095,.36,.20);B(s*.080,-.02,.20,s*.080,.36,0)}B(-.095,.0,.01,.095,.0,.01,.014);B(-.080,.0,.19,.080,.0,.19);
  S.add('stool',block(.250,.040,.270,.014),(x,y,z)=>mix(mix('#8a5a34','#b88250',.5+.5*sin(Math.round(x*16)*2.4)),'#5a3820',y<0?.5:0),{p:[O[0],O[1]+.375,O[2]+.10]});S.add('stool',block(.222,.022,.240,.010),'#a83a3a',{p:[O[0],O[1]+.402,O[2]+.10]})}
 S.eyes({p:[.060,.908,0],rx:.043,ry:.044,dir:[-.10,0,-1],bulge:.24,lid:'#c98d6a'});S.sigil({b:'neck',p:[0,.56,0],dir:[0,0,-1],r:.10});
 /* a rider sits on the barrel, which is not part of the skin */
 const on=S.on;S.on=(p,d)=>d[1]===-1&&!d[0]&&!d[2]?{p:[0,.555,-.20],n:[0,1,0]}:on(p,d)}};
