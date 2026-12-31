/* Joints, legs that plant their feet, and every human pose. A pose is one flat array, so poses can be mixed freely and nothing is allocated per frame. */
import {THREE,clamp,lerp,damp,angDiff} from '../core/kit.js';import {sst} from './chars-geo.js';
export const BX=0,BY=1,BZ=2,BRX=3,BRY=4,BRZ=5,HX=6,HY=7,HZ=8,SX=9,SY=10,SZ=11,CX=12,CY=13,CZ=14,NX=15,NY=16,NZ=17,AL=18,AR=25,FL=32,FR=37,PL=42,N=43; /* PL: 1 = feet stay on the ground while the body moves */
/* arm: +0 swing (minus = forward and up), +1 twist (minus = elbow bends inward), +2 out to the side, +3 elbow bend, +4 forearm twist, +5 wrist x, +6 wrist z
   foot: +0 x +1 y +2 z (from the resting place, in metres), +3 pitch (plus = toes down), +4 toes out */
const {sin,cos,PI,abs,max,min,exp}=Math,TAU=PI*2;
const arm=(P,A,x,tw,o,el,ft=0,wx=0,wz=0)=>{P[A]=x;P[A+1]=tw;P[A+2]=o;P[A+3]=el;P[A+4]=ft;P[A+5]=wx;P[A+6]=wz};
const foot=(P,F,x,y,z,p=0,o=0)=>{P[F]=x;P[F+1]=y;P[F+2]=z;P[F+3]=p;P[F+4]=o};
const bump=(t,a,b)=>t<=a||t>=b?0:sin((t-a)/(b-a)*PI),ease=(t,a,b)=>sst(a,b,t);
export const PLAYS={nod:.75,throw:.55,wave:1.7,talk:2.2,cheer:1.6,hurt:.5,dodge:.55,pluck:.95,build:1.5,sit:.7,point:1.5,faint:1.4,attack:.7,strong:1.0,windup:1.5,roar:1.3,notice:.7,kneel:.8,off:.9};
const HOLD={sit:1,faint:1,kneel:1,off:1},UPPER={nod:1,throw:1,wave:1,talk:1,point:1,hurt:1,cheer:1};
/* ---------- standing and moving ---------- */
function idle(P,c,t){const s=c.st,b=sin(t*1.9+c.seed),sh=sin(t*.43+c.seed*3),k=c.k;P.fill(0);P[PL]=1;P[HZ]=sh*.03;P[BX]=sh*.012;P[BY]=-.012*k+b*.004;P[SX]=.02+s.stoop;P[CX]=b*.022+s.chest;P[CY]=sh*.05;P[NX]=-b*.015-s.stoop*.8+s.chin;P[NZ]=sh*.03+s.tilt;
 arm(P,AL,.05+b*.02,-.25,s.armOut+b*.02,.32);arm(P,AR,.02+b*.02,-.25,s.armOut+b*.02,.36);foot(P,FL,s.wide,0,.015,0,s.toes);foot(P,FR,s.wide,0,-.015,0,s.toes);if(s.idle)s.idle(P,c,t,b)}
function leg(P,F,ph,c,S,d,lift,kick,wide,toes){const k=c.k;let z,y,p;if(ph<d){const u=ph/d;z=S*(1-2*u);const h=sst(.55,1,u);p=lerp(-.32,0,sst(0,.22,u))*c.hs+h*(.55+.25*c.run);y=sin(max(0,p))*.125*k}
 else{const u=(ph-d)/(1-d),e=u*u*(3-2*u);z=lerp(-S,S,lerp(u,e,.7));p=lerp(.8,-.32,sst(0,.8,u))*c.hs+.5*kick*bump(u,0,.7);y=lerp(sin(.7)*.1,.02,u)*k*(1-u)+lift*sin(PI*Math.pow(u,.8))+kick*.2*k*bump(u,0,.75)}foot(P,F,wide,y,z,p,toes)}
function walk(P,c,t){const s=c.st,v=c.v,r=c.run,k=c.k,d=c.duty,S=c.stride*d/2,f=c.ph,a=sin(f*TAU),b=cos(f*TAU*2),g=c.mv,step=min(1,.35+v/3.4);P.fill(0);P[PL]=1;
 leg(P,FL,f%1,c,S,d,lerp(.09,.13,r)*k*step*s.lift,r,s.wide*(1-r*.6),s.toes*(1-r));leg(P,FR,(f+.5)%1,c,S,d,lerp(.09,.13,r)*k*step*s.lift,r,s.wide*(1-r*.6),s.toes*(1-r));
 const w=cos(f*TAU);P[BY]=(-lerp(.045,.06,r)+s.bounce*(-.02*(1-r)*b+.045*r*cos(TAU*2*(f-.41))))*k;P[BX]=a*.016*(1-r)*s.sway;P[HY]=-w*lerp(.13,.2,r);P[HZ]=a*.05*s.sway;P[HX]=.03+r*.1;P[SX]=lerp(.035,.15,r)+s.stoop;P[CX]=r*.08+s.chest;P[CY]=w*lerp(.16,.34,r);P[SZ]=-a*.03*s.sway;
 P[NX]=-P[HX]-P[SX]*.9-r*.08+s.chin+b*.015;P[NY]=-w*lerp(.04,.12,r);P[NZ]=s.tilt*.6;
 const sw=lerp(.42,.95,r)*s.swing*min(1,v/2),e=lerp(.38,1.5,r),q=w;arm(P,AL,q*sw-r*.15,-.3-r*.25,s.armOut+.02+r*.08,e-q*.22);arm(P,AR,-q*sw-r*.15,-.3-r*.25,s.armOut+.02+r*.08,e+q*.22);if(s.walk)s.walk(P,c,t,a,w)}
function sneak(P,c,t){const k=c.k,m=min(1,c.v/1.2),f=c.ph,a=sin(f*TAU),w=cos(f*TAU),b=sin(t*2.2);P.fill(0);P[PL]=1;const d=.62,S=min(.3*k,c.v/max(.5,c.cad)*d/2);
 if(m>.02){leg(P,FL,f%1,c,S,d,.11*k*m,0,.05,.12);leg(P,FR,(f+.5)%1,c,S,d,.11*k*m,0,.05,.12)}if(m<1){const i=1-m;P[FL]=lerp(P[FL],.05,i);P[FL+1]*=m;P[FL+2]=lerp(P[FL+2],.1*k,i);P[FL+3]*=m;P[FR+1]*=m;P[FR+2]=lerp(P[FR+2],-.13*k,i);P[FR+3]=lerp(P[FR+3],.35,i);P[FR+1]+=i*.045*k}
 P[BY]=(-.2-b*.004)*k;P[BZ]=-.06*k;P[HX]=.32;P[SX]=.34;P[CX]=.16;P[NX]=-.68+b*.015;P[HY]=-w*.1*m;P[CY]=w*.12*m+.12*(1-m)*sin(t*.7);P[NY]=sin(t*.9)*.22*(1-m);
 arm(P,AL,-.62+a*.14*m,-.55,.3,1.25+b*.03,0,.25);arm(P,AR,-.5-a*.14*m,-.55,.34,1.35-b*.03,0,.25)}
function swim(P,c,t){const k=c.k,m=min(1,c.v/1.5),f=t*(2.2+m*2.6)+c.seed,s=sin(f),q=cos(f);P.fill(0);const i=1-m;P[BRX]=1.12*m+.12;P[BY]=-.12*k*i-.02*m+sin(t*2)*.025;P[BZ]=-.62*k*m;P[SX]=.1;P[CX]=-.12*m;P[NX]=-.78*m-.02;P[HY]=s*.12;
 const l=.13*k;foot(P,FL,.02+i*.06,(.1+i*.12)*k+s*l*i*.6,-s*l*1.4-.03,.9);foot(P,FR,.02+i*.06,(.1+i*.12)*k-s*l*i*.6,s*l*1.4-.03,.9);
 const g=f*.5,u=sin(g),w=cos(g);arm(P,AL,lerp(-.7+s*.12,-1.75-u*1.25,m),lerp(-.2,-.1,m),lerp(1.05+q*.28,.28+max(0,w)*.5,m),lerp(.75,.35+max(0,w)*.7,m));arm(P,AR,lerp(-.7+s*.12,-1.75+u*1.25,m),lerp(-.2,-.1,m),lerp(1.05+q*.28,.28+max(0,-w)*.5,m),lerp(.75,.35+max(0,-w)*.7,m))}
function air(P,c,t){const k=c.k,s=sin(t*7),u=clamp(c.vy/5,-1,1),d=max(0,-u),r=max(0,u);P.fill(0);P[SX]=.12+d*.05;P[CX]=-.06;P[NX]=-.08+d*.22;P[CY]=.1;foot(P,FL,.03,(.24+r*.08-d*.14)*k,.16*k,.25-d*.4);foot(P,FR,.03,(.13-d*.06)*k,-.2*k,.75-d*.4);arm(P,AL,-.5-d*.9,-.3,.85+d*.3+s*.05,.55);arm(P,AR,.35-d*1.2,-.3,.8+d*.4-s*.05,.75)}
function glide(P,c,t){const k=c.k,s=sin(t*2.6),q=sin(t*1.7+1);P.fill(0);P[BRX]=.3+s*.02;P[BRZ]=q*.04;P[SX]=-.1;P[CX]=-.12;P[NX]=-.2;foot(P,FL,.0,.1*k,-.1*k+s*.06*k,.8);foot(P,FR,.0,.16*k,-.19*k-s*.06*k,.95);arm(P,AL,-2.92,0,.2+s*.02,.28);arm(P,AR,-2.92,0,.2+s*.02,.28)}
const both=(P,c,b)=>{P[FL]+=.04*b;P[FR]+=.04*b;P[FL+2]+=.13*c.k*b;P[FR+2]-=.13*c.k*b;P[BY]-=.05*c.k*b};
/* ---------- things people do. P arrives as the pose they are already in; only what matters is changed. u = 0..1 ---------- */
const ACT={
 /* the fighting set: Bottie uses these as a boss */
 attack(P,u,c){const w=ease(u,0,.3),f=ease(u,.3,.46),b=ease(u,.68,1),e=1-b;both(P,c,(w-.3*f)*e);P[CY]+=lerp(-.7*w,.75,f)*e;P[HY]+=lerp(-.25*w,.3,f)*e;P[SX]+=(-.1*w+.4*f)*e;P[NY]-=lerp(-.55*w,.6,f)*e;P[BZ]+=(-.06*w+.24*f)*c.k*e;arm(P,AR,lerp(P[AR],lerp(.75,-1.5,f),w*e),-.3,lerp(P[AR+2],lerp(.55,.1,f),w*e),lerp(P[AR+3],lerp(1.9,.12,f),w*e));arm(P,AL,lerp(P[AL],lerp(-1,.4,f),w*e),-.5,.4,1.5)},
 strong(P,u,c){const w=ease(u,0,.34),f=ease(u,.38,.5),b=ease(u,.72,1),e=1-b,q=bump(u,.12,.5);both(P,c,w*e);P[SX]+=(-.25*w+.85*f)*e;P[CX]+=(-.2*w+.4*f)*e;P[NX]+=(.1*w-.7*f)*e;P[BY]+=(.2*q-.2*f*e)*c.k;P[FL+1]+=.2*q*c.k;P[FR+1]+=.2*q*c.k;P[BZ]+=.1*f*e*c.k;for(const A of[AL,AR])arm(P,A,lerp(P[A],lerp(-2.85,-1.15,f),w*e),0,lerp(P[A+2],.12,w*e),lerp(P[A+3],lerp(.7,.08,f),w*e))},
 windup(P,u,c,t){const w=ease(u,0,.25)*(1-ease(u,.9,1)),s=sin(t*42)*.025*w;both(P,c,w);P[SX]-=.22*w;P[CX]-=.12*w;P[NX]+=.32*w;P[CY]-=.35*w;P[NY]+=.35*w;P[BX]+=s;P[BY]-=.07*w*c.k;arm(P,AR,lerp(P[AR],-2.3,w),0,lerp(P[AR+2],.45,w),lerp(P[AR+3],1.3,w));arm(P,AL,lerp(P[AL],-.9,w),-.5,.45,1.3)},
 roar(P,u,c,t){const w=ease(u,0,.2)*(1-ease(u,.85,1)),s=sin(t*38)*.03*w,d=bump(u,0,.22);both(P,c,w);P[SX]+=(.35*d-.2*w);P[CX]-=.22*w;P[NX]-=.3*w-.4*d;P[NZ]+=s;P[NY]+=s*2;for(const A of[AL,AR])arm(P,A,lerp(P[A],.15,w),lerp(P[A+1],-.2,w),lerp(P[A+2],1.05,w),lerp(P[A+3],1.25,w))},
 notice(P,u,c){const j=bump(u,0,.35),e=1-ease(u,.7,1);P[BY]+=.09*j*c.k;P[FL+1]+=.09*j*c.k;P[FR+1]+=.09*j*c.k;P[SX]-=.12*e;P[NX]-=.12*e;P[AL+2]+=.35*e;P[AR+2]+=.35*e;P[AL+3]+=.5*e;P[AR+3]+=.5*e},
 kneel(P,u,c,t){const e=ease(u,0,.8),k=c.k,b=sin(t*1.5)*.02;P[HZ]=P[HY]=P[CY]=P[CZ]=P[NZ]=0;P[BY]=-(c.hip-.4*k)*e;P[BZ]=0;P[HX]=.08*e;P[SX]=(.3+b)*e;P[CX]=.22*e;P[NX]=.42*e+b;P[NY]=.12*e;foot(P,FL,.05,0,.24*k*e,0,.15);foot(P,FR,.02,.09*k*e,-.3*k*e,1.05*e,.05);arm(P,AL,-.75*e,-.4,.2,.75);arm(P,AR,-.45*e,-.1,.3,.2)},
 off(P,u,c,t){const e=ease(u,0,1);P[HZ]=P[HY]=P[CY]=P[CZ]=P[NZ]=0;P[BY]=-.05*c.k*e;P[SX]=.3*e;P[CX]=.25*e;P[NX]=.5*e;arm(P,AL,-.5*e,0,.12,.12);arm(P,AR,-.5*e,0,.12,.12)},
 throw(P,u,c){const w=ease(u,0,.34),f=ease(u,.40,.64),el=ease(u,.35,.47),b=ease(u,.72,1);/* the elbow opens first, so the hand goes up and over */P[CY]+=lerp(-.62*w,.6,f)*(1-b);P[HY]+=lerp(-.2*w,.2,f)*(1-b);P[SX]+=(-.16*w+.40*f)*(1-b);P[NY]-=lerp(-.5*w,.45,f)*(1-b);P[NX]-=.2*f*(1-b);
  const swing=lerp(lerp(P[AR],-2.55,w),-.55,f);arm(P,AR,lerp(swing,P[AR],b),lerp(-.25,0,w),lerp(P[AR+2],lerp(.72,.12,el),w*(1-b)),lerp(lerp(P[AR+3],1.8,w),.18,el)+b*.25,0,(.6*w-1*f)*(1-b)*-1);arm(P,AL,lerp(P[AL],lerp(-1.25,.5,f),w*(1-b)),-.2,.35,.5);P[BY]-=.03*bump(u,.2,.8);
  if(c.v<.6){P[FL+2]+=.2*c.k*w*(1-b);P[FL+1]+=.07*bump(u,.05,.4);P[FR+2]-=.1*c.k*w*(1-b);P[FR+3]+=.5*f*(1-b);P[FR+1]+=.06*f*(1-b);P[BZ]+=.09*f*(1-b);P[BY]-=.05*w*(1-b)}},
 nod(P,u){const a=bump(u,0,.52),b=bump(u,.48,1);P[NX]+=.4*a+.24*b;P[CX]+=.07*a+.03*b},
 wave(P,u,c,t){const w=sin(t*11);arm(P,AR,-.22,1.35,1.72+w*.04,1.12+w*.36,0,0,0);P[SZ]+=.07;P[NZ]-=.1;P[CX]-=.04},
 talk(P,u,c,t){const s=c.st;if(s.talk)return s.talk(P,c,t);const a=sin(t*3.1+c.seed),b=sin(t*2.3+1.3+c.seed),e=max(0,sin(t*1.45+c.seed));P[NX]+=sin(t*4.6)*.045;P[NY]+=b*.08;P[NZ]+=a*.045;P[CY]+=b*.05;arm(P,AR,-.55-e*.38+a*.1,-.12+b*.3,.28+e*.12,1.35+a*.22,.7,-.2+a*.2);arm(P,AL,-.35-(1-e)*.3+b*.1,-.2-a*.25,.26,1.15+b*.25,.7,-.2)},
 cheer(P,u,c,t){const j=abs(sin(t*7.5)),s=sin(t*7.5);arm(P,AL,-2.7+s*.12,0,.42,.35+j*.3);arm(P,AR,-2.7-s*.12,0,.42,.35+j*.3);P[NX]-=.18;P[CX]-=.12;if(c.v<.6){P[BY]+=j*.13*c.k-.03;const h=j*.12*c.k;P[FL+1]+=h;P[FR+1]+=h;P[FL+3]+=.6*j;P[FR+3]+=.6*j;P[FL]+=.03;P[FR]+=.03}},
 hurt(P,u,c){const e=1-u*.4,s=sin(u*26)*(1-u)*.1;P[SX]-=.34*e;P[CX]-=.2*e;P[NX]+=.38*e;P[CY]+=.25*e+s;P[BZ]-=.1*e;P[BRX]-=.1*e;arm(P,AL,-1.15*e,-.5,.5,1.5);arm(P,AR,-.9*e,-.5,.65,1.3)},
 dodge(P,u,c){const e=u<.5?2*u*u*.55+u*.45:u*.45+(1-2*(1-u)*(1-u))*.55,b=bump(u,-.12,1.12),k=c.k;P[PL]=0;const q=.5+.5*cos(e*TAU);P[BRX]=e*TAU;P[BY]=k*b*lerp(.17,-.34,q);P[BZ]=0;P[HX]=.45*b;P[SX]=.6*b;P[CX]=.55*b;P[NX]=.6*b;P[HY]=P[CY]=P[NY]=0;foot(P,FL,.02,.36*k*b,.16*k*b,.4*b);foot(P,FR,.02,.33*k*b,.13*k*b,.4*b);arm(P,AL,-1.15*b,-.5,.2,1.7*b+.2);arm(P,AR,-1.15*b,-.5,.2,1.7*b+.2)},
 pluck(P,u,c){const d=ease(u,0,.32),y=ease(u,.52,.68),b=ease(u,.85,1),k=c.k,g=d*(1-y),w=sin(u*70)*.02*(u>.34&&u<.54?1:0);P[BY]=lerp(0,-.24*k,g)+.03*bump(u,.55,.85);P[BZ]=-.1*k*g+w;P[HX]=.75*g-.1*y*(1-b);P[SX]=.6*g-.12*y*(1-b);P[CX]=.3*g-.1*y;P[NX]=-.5*g-.15*y*(1-b);P[HY]=P[CY]=0;foot(P,FL,.06,0,.07*k,0,.2);foot(P,FR,.06,.03*k*g,-.09*k,.3*g,.2);
  const x=lerp(-1.35*g-.1,-2.75,y*(1-b));arm(P,AR,x,-.15,.14,lerp(.12,.35,y));arm(P,AL,lerp(-1.3*g-.1,.2,y),-.15,.16+.5*y*(1-b),lerp(.15,.6,y))},
 build(P,u,c,t){const f=(u*3)%1,r=1-ease(f,.42,.56),up=r*ease(f,0,.36)+(f>.56?0:0);P[BY]-=.08*c.k;P[HX]+=.12;P[SX]+=.22+.12*(1-up);P[CY]+=-.2*up+.12;P[NX]+=.12;arm(P,AR,lerp(-.75,-2.35,up),-.1,.16,lerp(.55,1.35,up),0,lerp(.35,-.35,up));arm(P,AL,-.85,-.3,.12,.75);if(c.v<.6){foot(P,FL,.05,0,.17*c.k,0,.1);foot(P,FR,.06,.03,-.14*c.k,.3,.2)}},
 sit(P,u,c,t){const e=ease(u,0,1),k=c.k,b=sin(t*1.7+c.seed);P[BY]=-(c.hip-.125*k)*e+.06*bump(u,0,1);P[BZ]=-.12*k*e;P[HX]=-.12*e;P[SX]=.16*e+b*.01;P[CX]=.05;P[NX]=-.06*e+b*.012;P[HY]=P[CY]=P[HZ]=0;foot(P,FL,.09,0,.3*k*e,0,.3);foot(P,FR,.09,0,.36*k*e,-.1*e,.3);P[FL+1]+=.05*bump(u,0,.8);arm(P,AL,-.62*e,-.35,.2,.62);arm(P,AR,-.62*e,-.35,.2,.62)},
 point(P,u,c,t){P[CY]+=.22;P[NY]-=.1;P[SX]+=.05;arm(P,AR,-1.5,0,.04,.06+.04*sin(t*3));arm(P,AL,-.1,-.9,.62,1.75);if(c.v<.6){P[FL+2]+=.09*c.k;P[FR+2]-=.07*c.k}},
 faint(P,u,c,t){const a=ease(u,0,.3),f=ease(u,.28,.72),s=bump(u,.72,.9)*.05,k=c.k;const y=sin(u*24)*.05*(1-f);P.fill(0);P[PL]=1-f;P[BRX]=-1.5*f;P[BRZ]=y;P[BY]=-.1*k*a*(1-f)+(.17*k)*f+s;P[BZ]=.55*k*f*1.0;P[HX]=.1*a*(1-f);P[SX]=.25*a*(1-f);P[CX]=.12*a*(1-f);P[NX]=.35*a*(1-f)+.06*f;P[NZ]=.22*f;foot(P,FL,.09*f,.03*f,.05,.35*f,.35*f);foot(P,FR,.05*f,.16*f*k,.04,.2*f,.35*f);arm(P,AL,-.2-.15*f,-.2,.2+.95*f,.35+.5*f);arm(P,AR,-.1-.05*f,-.2,.2+1.3*f,.3+.25*f)}};
/* ---------- ready to throw: laid over standing, walking and sneaking. k how much, dy and e where the arc leaves (turn, rise), still = feet free to plant ----------
   The sprout sits in the right hand, back over the shoulder; the left arm points along the arc; the chest is wound up. The throw clip begins from here. */
export const WOUND=.38; /* where in the throw clip this pose is */
function aimPose(P,k,dy,e,still,c,t){const m=(i,v)=>{P[i]+=(v-P[i])*k},bob=sin(t*2.4)*.015;m(HX,P[HX]*.6);m(HY,dy*.3-.24);m(SX,P[SX]*.45-.08-e*.12);m(CX,P[CX]*.4-.06-e*.16);m(CY,dy*.5-.6);m(SZ,0);m(CZ,.05);
 const T=P[HY]+P[CY],lean=P[HX]+P[SX]+P[CX];m(NY,clamp(dy-T,-1.15,1.15));m(NX,-lean*.85-e*.55);m(NZ,-.04);
 m(AR,-2.2-lean*.5+bob);m(AR+1,.1);m(AR+2,1.0);m(AR+3,1.5+bob*2);m(AR+4,0);m(AR+5,-.35);m(AR+6,0);
 m(AL,-PI/2-e-lean+bob);m(AL+1,-.1);m(AL+2,clamp(dy-T,-.2,1.3));m(AL+3,.1);m(AL+4,0);m(AL+5,-.1);m(AL+6,0);
 const f=k*still;if(f>.01){const q=(i,v)=>{P[i]+=(v-P[i])*f};q(FL,.02);q(FL+1,0);q(FL+2,.2*c.k);q(FL+3,0);q(FL+4,.05);q(FR,.06);q(FR+1,.03*c.k);q(FR+2,-.21*c.k);q(FR+3,.28);q(FR+4,.55);P[BZ]-=.05*c.k*f;P[BY]-=.05*c.k*f}}
/* ---------- the actor ---------- */
const E=new THREE.Euler(),Q=new THREE.Quaternion(),Q2=new THREE.Quaternion(),A=new THREE.Vector3(),B=new THREE.Vector3(),M4=new THREE.Matrix4();
export const STYLE={stoop:0,chest:0,chin:0,tilt:0,armOut:.13,wide:.012,toes:.14,swing:1,sway:1,bounce:1,lift:1,cad:1};
export function solveLeg(up,lo,ft,x,y,z,l1,l2,sign,pitch,out){let d=Math.sqrt(x*x+y*y+z*z);const m=l1+l2-.002;if(d>m){x*=m/d;y*=m/d;z*=m/d;d=m}d=max(d,abs(l1-l2)+.02);const b=-Math.asin(clamp(z/d,-1,1)),a=Math.atan2(x,-y),h=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1)),k=PI-Math.acos(clamp((l1*l1+l2*l2-d*d)/(2*l1*l2),-1,1));
 up.rotation.set(b-h*sign,out,a,'ZYX');lo.rotation.set(k*sign,0,0);ft.rotation.set(pitch-(b-h*sign)-k*sign,0,-a,'XYZ')}
export function human(R,bones,dim,st){const s=Object.assign({},STYLE,st),n=()=>new Float32Array(N),T=n(),W=n(),F=n(),from=n(),J=bones;
 const c={st:s,k:dim.hip/.74,hip:dim.hip,v:0,ph:0,run:0,duty:.5,stride:1,cad:2,mv:0,hs:1,seed:R()*20,vy:0},w={sneak:0,swim:0,air:0,glide:0,idle:1};
 const A_={name:null,t:0,d:1,env:0,upper:false},l1=dim.hip-dim.knee,l2=dim.knee-dim.ankle;const aim={k:0,yaw:0,pitch:0,dir:0,w:0,back:false,turn:0};let roll=0,fade=1,t=R()*10,yaw0=null,yr=0,lean=0,vs=0;
 const add=k=>{if(k>.004)for(let i=0;i<N;i++)W[i]+=T[i]*k};
 const o={pose:F,c,w,act:A_,aim,time:()=>t,get busy(){return A_.name},
  play(name,at=0){const cutIn=()=>{from.set(F);if(from[BRX]>PI)from[BRX]-=TAU;fade=0};if(!name||name==='idle'||name==='stand'){if(A_.name){cutIn();A_.name=null}return 0}if(!ACT[name])return 0;if(name==='talk'&&A_.name==='talk'){A_.t=min(A_.t,.3);return PLAYS.talk}if(HOLD[name]&&A_.name===name)return 0;cutIn();A_.name=name;A_.d=PLAYS[name]*(s.slow&&!UPPER[name]?s.slow:1);A_.t=at*A_.d;if(name==='throw')aim.w=0;return A_.d-A_.t},
  update(dt,sp,m,yaw,sc){t+=dt;vs=damp(vs,sp/sc,14,dt);const v=vs<.02?0:vs;c.v=v;const nk=damp;
   if(yaw0===null)yaw0=yaw;let dy=angDiff(yaw0,yaw);yaw0=yaw;if(abs(dy)>1.6)dy=0;yr=damp(yr,dt>0?clamp(dy/dt,-9,9):0,9,dt);lean=damp(lean,clamp(-yr*v*.012,-.24,.24),8,dt);
   c.run=sst(3.7,5.8,v/Math.sqrt(c.k));c.duty=lerp(lerp(.62,.5,sst(1,3.4,v)),.32,c.run);c.stride=max(.5,(v<3.4?lerp(.62,1.6,v/3.4):lerp(1.6,2.95,(v-3.4)/3.2)))*Math.pow(c.k,.8)/s.cad;c.hs=min(1,v/1.5);
   const turn=v<.3?min(1.6,abs(yr)*.35):0;c.cad=v/c.stride;if(m.sneak)c.cad=v/max(.45,min(1.05,.5+v*.3)*c.k);
   /* while the body faces the target the legs go where you are really going: sideways, or backwards */
   const sd=aim.k>.5?aim.dir:0;if(abs(sd)>1.9)aim.back=true;else if(abs(sd)<1.25)aim.back=false;aim.turn=damp(aim.turn,aim.back&&sd?sd-PI*Math.sign(sd):sd,10,dt);
   c.ph=(c.ph+(c.cad*(aim.back?-1:1)+turn)*dt+1)%1;c.mv=min(1,v/.9);if(m.vy!=null)c.vy=damp(c.vy,m.vy,12,dt);
   w.glide=nk(w.glide,m.glide?1:0,10,dt);w.swim=nk(w.swim,m.swim?1:0,8,dt);w.air=nk(w.air,m.air&&!m.glide&&!m.swim?1:0,m.air?16:22,dt);w.sneak=nk(w.sneak,m.sneak&&!m.air&&!m.swim?1:0,10,dt);
   let left=1;W.fill(0);const g=w.glide,q=left-g,sw=min(q,w.swim);let r=q-sw;const ai=r*w.air;r-=ai;const sn=r*w.sneak;r-=sn;const mv=max(sst(0,.7,v),min(.9,turn*.8)),wk=r*mv,id=r-wk;w.idle=id;
   if(g>.004){glide(T,c,t);add(g)}if(sw>.004){swim(T,c,t);add(sw)}if(ai>.004){air(T,c,t);add(ai)}if(sn>.004){sneak(T,c,t);add(sn)}if(wk>.004){walk(T,c,t);if(mv<1&&turn>0){T[FL+2]*=.3;T[FR+2]*=.3}add(wk)}if(id>.004){idle(T,c,t);add(id)}
   W[BRZ]+=lean*(1-ai);W[CY]+=clamp(yr*.05,-.25,.25);W[NY]+=clamp(yr*.09,-.4,.4);
   if(abs(aim.turn)>.02&&mv>.02){const a=sin(aim.turn),b=cos(aim.turn);W[FL]+=W[FL+2]*a*.8;W[FR]-=W[FR+2]*a*.8;W[FL+2]*=b;W[FR+2]*=b}
   if(A_.name){A_.t+=dt;const u=min(1,A_.t/A_.d),nm=A_.name;if(A_.t>=A_.d&&!HOLD[nm]){A_.name=null;from.set(F);if(from[BRX]>PI)from[BRX]-=TAU;fade=0}else if(HOLD[nm]&&u>=1&&v>.35){A_.name=null;from.set(F);fade=0}
    else{T.set(W);ACT[nm](T,u,c,t);if(UPPER[nm]&&(v>.6||m.swim||m.air||sn>.3)){for(let i=0;i<9;i++)T[i]=W[i];for(let i=FL;i<N;i++)T[i]=W[i]}for(let i=0;i<N;i++)W[i]=T[i]}}
   {const b=A_.name,to=!b||b==='talk'||b==='nod'||b==='wave'||b==='throw'&&A_.t>A_.d*.7?aim.k:0;aim.w=damp(aim.w,to,to>aim.w?20:14,dt);if(aim.w>.004){aimPose(W,aim.w,clamp(angDiff(yaw,aim.yaw),-.9,.9),clamp(aim.pitch,-.8,1),w.idle,c,t);if(mv>.02)W[HY]+=aim.turn*.4*aim.w*mv}}
   if(fade<1){fade=min(1,fade+dt/(A_.name==='throw'||A_.name==='dodge'||A_.name==='hurt'?.07:.17));const k=sst(0,1,fade);for(let i=0;i<N;i++)F[i]=lerp(from[i],W[i],k)}else F.set(W);roll=A_.name==='dodge'?1:min(roll,1-fade);
   o.apply(dt)},
  apply(){const P=F,pv=.62*c.k*roll,b=J.body;b.rotation.set(P[BRX],P[BRY],P[BRZ],'YXZ');b.position.set(P[BX],P[BY]+pv*(1-cos(P[BRX])),P[BZ]-pv*sin(P[BRX]));
   J.hips.rotation.set(P[HX],P[HY],P[HZ]);J.spine.rotation.set(P[SX],P[SY],P[SZ]);J.chest.rotation.set(P[CX],P[CY],P[CZ]);J.head.rotation.set(P[NX],P[NY],P[NZ],'YXZ');
   for(const[a,f,h,i,g]of[LA,RA]){J[a].rotation.set(P[i],P[i+1]*g,P[i+2]*g,'XZY');J[f].rotation.set(-P[i+3],P[i+4]*-g,0,'XYZ');J[h].rotation.set(P[i+5],0,P[i+6]*g)}
   Q.copy(J.hips.quaternion).invert();for(const[u,l,f,i,g]of[LL,RL]){A.set(g*(dim.hw+P[i])-P[PL]*P[BX],dim.ankle+P[i+1]-dim.hip-P[PL]*P[BY],P[i+2]-P[PL]*P[BZ]).applyQuaternion(Q);A.x-=g*dim.hw;solveLeg(J[u],J[l],J[f],A.x,A.y,A.z,l1,l2,1,P[i+3],P[i+4]*g);}
   /* a roll keeps touching the ground: find the lowest of head, back, seat and feet, and stand on it */
   if(roll>.001&&b.parent&&b.parent.parent){const R=b.parent;R.updateWorldMatrix(true,false);b.updateMatrixWorld(true);B.setFromMatrixPosition(R.matrixWorld);const y0=B.y,sy=A.setFromMatrixScale(R.matrixWorld).y||1;let lo=9;for(const[n,r,h]of LOW){A.set(0,h*dim.hc,0).applyMatrix4(J[n].matrixWorld);lo=min(lo,(A.y-y0)/sy-r*(n==='head'?1:c.k))}b.position.y-=lo*roll}
  }};
 const LOW=[['head',.23,.17],['chest',.17,.05],['hips',.16,0],['footL',.085,0],['footR',.085,0]];
 const LA=['armL','foreL','handL',AL,1],RA=['armR','foreR','handR',AR,-1],LL=['legL','shinL','footL',FL,1],RL=['legR','shinR','footR',FR,-1];
 return o}
