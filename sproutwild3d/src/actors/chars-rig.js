/* Joints, legs that plant their feet, and every human pose. A pose is one flat array, so poses can be mixed freely and nothing is allocated per frame. */
import {THREE,clamp,lerp,damp,angDiff} from '../core/kit.js';import {sst} from './chars-geo.js';import {LOOP,ONCE,TIMES,FULL,WALKS,GEST,carry,sit as seatPose} from './chars-poses.js';import {PROPS} from './chars-props.js';
export const BX=0,BY=1,BZ=2,BRX=3,BRY=4,BRZ=5,HX=6,HY=7,HZ=8,SX=9,SY=10,SZ=11,CX=12,CY=13,CZ=14,NX=15,NY=16,NZ=17,AL=18,AR=25,FL=32,FR=37,PL=42,N=43; /* PL: 1 = feet stay on the ground while the body moves, 2 = and while it tips */
/* arm: +0 swing (minus = forward and up), +1 twist (minus = elbow bends inward), +2 out to the side, +3 elbow bend, +4 forearm twist, +5 wrist x, +6 wrist z
   foot: +0 x +1 y +2 z (from the resting place, in metres), +3 pitch (plus = toes down), +4 toes out */
const {sin,cos,PI,abs,max,min,exp}=Math,TAU=PI*2;
const arm=(P,A,x,tw,o,el,ft=0,wx=0,wz=0)=>{P[A]=x;P[A+1]=tw;P[A+2]=o;P[A+3]=el;P[A+4]=ft;P[A+5]=wx;P[A+6]=wz};
const foot=(P,F,x,y,z,p=0,o=0)=>{P[F]=x;P[F+1]=y;P[F+2]=z;P[F+3]=p;P[F+4]=o};
const bump=(t,a,b)=>t<=a||t>=b?0:sin((t-a)/(b-a)*PI),ease=(t,a,b)=>sst(a,b,t);
export const PLAYS={nod:.75,throw:.55,wave:1.7,talk:2.2,cheer:1.6,hurt:.5,dodge:.55,pluck:.95,build:1.5,sit:.7,point:1.5,faint:1.4,attack:.7,strong:1.0,windup:1.5,roar:1.3,notice:.7,kneel:.8,off:.9};
for(const k in LOOP)PLAYS[k]=.5;for(const k in ONCE){PLAYS[k]=TIMES[k]}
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
const QB=new THREE.Quaternion(),QC=new THREE.Quaternion(),QH=new THREE.Quaternion(),QI=new THREE.Quaternion(),QU=new THREE.Quaternion(),VA=new THREE.Vector3(),VB=new THREE.Vector3(),VC=new THREE.Vector3(),VD=new THREE.Vector3(),VE=new THREE.Vector3(),MC=new THREE.Matrix4(),MI=new THREE.Matrix4(),MH=new THREE.Matrix4(),MG=new THREE.Matrix4(),FWD=new THREE.Quaternion().setFromEuler(new THREE.Euler(-PI/2,0,0)),ONE=new THREE.Vector3(1,1,1);
/* where the thing sits in a hand: middle of the palm */
export const GRIP=[0,-.06,.012];
const E=new THREE.Euler(),Q=new THREE.Quaternion(),Q2=new THREE.Quaternion(),A=new THREE.Vector3(),B=new THREE.Vector3(),M4=new THREE.Matrix4();
export const STYLE={stoop:0,chest:0,chin:0,tilt:0,armOut:.13,wide:.012,toes:.14,swing:1,sway:1,bounce:1,lift:1,cad:1};
export function solveLeg(up,lo,ft,x,y,z,l1,l2,sign,pitch,out){let d=Math.sqrt(x*x+y*y+z*z);const m=l1+l2-.002;if(d>m){x*=m/d;y*=m/d;z*=m/d;d=m}d=max(d,abs(l1-l2)+.02);const b=-Math.asin(clamp(z/d,-1,1)),a=Math.atan2(x,-y),h=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1)),k=PI-Math.acos(clamp((l1*l1+l2*l2-d*d)/(2*l1*l2),-1,1));
 up.rotation.set(b-h*sign,out,a,'ZYX');lo.rotation.set(k*sign,0,0);ft.rotation.set(pitch-(b-h*sign)-k*sign,0,-a,'XYZ')}
export function human(R,bones,dim,st){const s=Object.assign({},STYLE,st),n=()=>new Float32Array(N),T=n(),W=n(),F=n(),from=n(),J=bones;
 const mr=J.mline?J.mline.position:{y:.1,z:.18},main=s.hold||s.net?0:1;
 const target=()=>({sp:0,x:0,y:0,z:0,px:0,py:0,pz:0}),hold=()=>({k:0,w:0,m:0,A:target(),B:target(),ex:0,ey:-1,ez:0,b:1,p:new THREE.Vector3(),q:new THREE.Quaternion(),gp:new THREE.Vector3(),gq:new THREE.Quaternion(),p0:new THREE.Vector3(),q0:new THREE.Quaternion()});
 const c={main,m:main,o:1-main,s:main?-1:1,T:[hold(),hold()],it:{on:0,ride:0,sp:0,x:0,y:0,z:0,px:0,py:0,pz:0,m:new THREE.Matrix4()},held:null,style:null,wide:.2,seatH:null,sh:0,seated:false,a:0,F:dim.front||.17,side:dim.side||.16,sy:dim.sy,ax:dim.ax||dim.sw,w:dim.sw,hw:dim.hw,arm:dim.arm,q:dim.torso/.5,hc:dim.hc,my:dim.neck+mr.y,mz:mr.z,l1:dim.hip-dim.knee,l2:dim.knee-dim.ankle,ank:dim.ankle,
  st:s,k:dim.hip/.74,hip:dim.hip,v:0,ph:0,run:0,duty:.5,stride:1,cad:2,mv:0,hs:1,seed:R()*20,vy:0},w={sneak:0,swim:0,air:0,glide:0,idle:1,seat:0};let own='',snap=false;
 const A_={name:null,t:0,d:1,env:0,upper:false},l1=dim.hip-dim.knee,l2=dim.knee-dim.ankle;const aim={k:0,yaw:0,pitch:0,dir:0,w:0,back:false,turn:0};let roll=0,fade=1,t=R()*10,yaw0=null,yr=0,lean=0,vs=0;
 const add=k=>{if(k>.004)for(let i=0;i<N;i++)W[i]+=T[i]*k};
 const o={pose:F,c,w,act:A_,aim,time:()=>t,get busy(){return A_.name},
  play(name,at=0){const cutIn=()=>{from.set(F);if(from[BRX]>PI)from[BRX]-=TAU;fade=0};if(!name||name==='idle'||name==='stand'){if(A_.name){cutIn();A_.name=null}return 0}if(!ACT[name]&&!LOOP[name]&&!ONCE[name])return 0;if(name==='sit'&&c.seatH!=null)return 0;if(name==='talk'&&A_.name==='talk'){A_.t=min(A_.t,.3);return PLAYS.talk}if(HOLD[name]&&A_.name===name)return 0;if(LOOP[name]&&A_.name===name)return PLAYS[name];cutIn();c.a=0;A_.name=name;A_.d=PLAYS[name]*(s.slow&&!UPPER[name]?s.slow:1);A_.t=at*A_.d;if(name==='throw')aim.w=0;return A_.d-A_.t},
  update(dt,sp,m,yaw,sc){t+=dt;vs=damp(vs,sp/sc,14,dt);const v=vs<.02?0:vs;c.v=v;const nk=damp;
   if(yaw0===null)yaw0=yaw;let dy=angDiff(yaw0,yaw);yaw0=yaw;if(abs(dy)>1.6)dy=0;yr=damp(yr,dt>0?clamp(dy/dt,-9,9):0,9,dt);lean=damp(lean,clamp(-yr*v*.012,-.24,.24),8,dt);
   c.run=sst(3.7,5.8,v/Math.sqrt(c.k));c.duty=lerp(lerp(.62,.5,sst(1,3.4,v)),.32,c.run);c.stride=max(.5,(v<3.4?lerp(.62,1.6,v/3.4):lerp(1.6,2.95,(v-3.4)/3.2)))*Math.pow(c.k,.8)/s.cad;c.hs=min(1,v/1.5);
   const turn=v<.3?min(1.6,abs(yr)*.35):0;c.cad=v/c.stride;if(m.sneak)c.cad=v/max(.45,min(1.05,.5+v*.3)*c.k);
   /* while the body faces the target the legs go where you are really going: sideways, or backwards */
   const sd=aim.k>.5?aim.dir:0;if(abs(sd)>1.9)aim.back=true;else if(abs(sd)<1.25)aim.back=false;aim.turn=damp(aim.turn,aim.back&&sd?sd-PI*Math.sign(sd):sd,10,dt);
   c.ph=(c.ph+(c.cad*(aim.back?-1:1)+turn)*dt+1)%1;c.mv=min(1,v/.9);if(m.vy!=null)c.vy=damp(c.vy,m.vy,12,dt);
   w.glide=nk(w.glide,m.glide?1:0,10,dt);w.swim=nk(w.swim,m.swim?1:0,8,dt);w.air=nk(w.air,m.air&&!m.glide&&!m.swim?1:0,m.air?16:22,dt);w.sneak=nk(w.sneak,m.sneak&&!m.air&&!m.swim?1:0,10,dt);
   const sitting=c.seatH!=null&&v<.8&&!m.swim&&!m.air;w.seat=snap?(sitting?1:0):nk(w.seat,sitting?1:0,7,dt);if(w.seat<.003)w.seat=0;if(c.seatH!=null)c.sh=snap||w.seat<.05?c.seatH/sc:nk(c.sh,c.seatH/sc,8,dt);c.seated=w.seat>.5;
   c.T[0].k=c.T[1].k=0;c.it.on=0;c.staff=.06;c.shut=c.wake=c.down=c.flow=c.pour=c.hit=c.lit=c.hotrig=c.cloud=c.suck=c.yawn=c.pucker=c.sad=c.fingers=c.thumb=c.pant=c.low=c.chew=c.up=c.hang=0;for(const T_ of c.T){const g_=T_===c.T[1]?-1:1;T_.ex=g_*.6;T_.ey=-1;T_.ez=-.2}
   W.fill(0);if(w.seat>.004){seatPose(T,c,t);add(w.seat);if(!c.seated)c.T[0].k=c.T[1].k=0}
   let left=1-w.seat;const g=w.glide*left,q=left-g,sw=min(q,w.swim);let r=q-sw;const ai=r*w.air;r-=ai;const sn=r*w.sneak;r-=sn;const mv=max(sst(0,.7,v),min(.9,turn*.8)),wk=r*mv,id=r-wk;w.idle=id;
   if(g>.004){glide(T,c,t);add(g)}if(sw>.004){swim(T,c,t);add(sw)}if(ai>.004){air(T,c,t);add(ai)}if(sn>.004){sneak(T,c,t);add(sn)}if(wk>.004){walk(T,c,t);if(mv<1&&turn>0){T[FL+2]*=.3;T[FR+2]*=.3}add(wk)}if(id>.004){idle(T,c,t);add(id)}
   W[BRZ]+=lean*(1-ai);W[CY]+=clamp(yr*.05,-.25,.25);W[NY]+=clamp(yr*.09,-.4,.4);
   if(abs(aim.turn)>.02&&mv>.02){const a=sin(aim.turn),b=cos(aim.turn);W[FL]+=W[FL+2]*a*.8;W[FR]-=W[FR+2]*a*.8;W[FL+2]*=b;W[FR+2]*=b}
   if(A_.name){A_.t+=dt;c.a+=dt;const nm=A_.name,lp=LOOP[nm],on=ONCE[nm],u=min(1,A_.t/A_.d),stop=()=>{A_.name=null;from.set(F);if(from[BRX]>PI)from[BRX]-=TAU;fade=0};
    if(lp?v>.35&&!WALKS[nm]||m.swim||m.glide:A_.t>=A_.d&&!HOLD[nm]||HOLD[nm]&&u>=1&&v>.35)stop();
    else{T.set(W);const swap=GEST[nm]&&c.held;if(swap)swapHands();if(lp)lp(T,c,t);else if(on)on(T,u,c,t);else ACT[nm](T,u,c,t);if(swap)swapHands();
     const own=lp||on,legs=own?!WALKS[nm]?0:v>.3||c.seated:UPPER[nm]&&(v>.6||m.swim||m.air||sn>.3||c.seated);
     if(legs||own&&c.seated&&!FULL[nm]){for(let i=0;i<9;i++)if(i!==BRX||nm!=='rock'&&nm!=='leash')T[i]=W[i];for(let i=FL;i<N-1;i++)T[i]=W[i];if(nm!=='rock'&&nm!=='leash')T[PL]=W[PL]}
     W.set(T);c.low=nm==='sit'?1:0;if(c.held&&(GEST[nm]||UPPER[nm]&&nm!=='throw'&&nm!=='hurt'||(nm==='doze'&&!c.seated||nm==='sit')))carry(W,c)}}
   else if(c.held&&!m.swim&&!m.glide){c.low=0;carry(W,c)}
   {const b=A_.name,to=!b||b==='talk'||b==='nod'||b==='wave'||b==='throw'&&A_.t>A_.d*.7?aim.k:0;aim.w=damp(aim.w,to,to>aim.w?20:14,dt);if(aim.w>.004){aimPose(W,aim.w,clamp(angDiff(yaw,aim.yaw),-.9,.9),clamp(aim.pitch,-.8,1),w.idle,c,t);if(mv>.02)W[HY]+=aim.turn*.4*aim.w*mv}}
   if(fade<1){fade=snap?1:min(1,fade+dt/(A_.name==='throw'||A_.name==='dodge'||A_.name==='hurt'?.07:FULL[A_.name]?.45:LOOP[A_.name]||ONCE[A_.name]?.26:.17));const k=sst(0,1,fade);for(let i=0;i<N;i++)F[i]=lerp(from[i],W[i],k)}else F.set(W);roll=A_.name==='dodge'?1:min(roll,1-fade);
   {const k=(A_.name&&(LOOP[A_.name]||ONCE[A_.name])?A_.name:'')+(c.held||'');for(const T_ of c.T){if(k!==own){T_.p0.copy(T_.p);T_.q0.copy(T_.q);T_.b=T_.w>.05&&!snap?0:1}T_.b=min(1,T_.b+dt/.24);T_.w=snap?T_.k:damp(T_.w,T_.k,T_.k>T_.w?13:10,dt);if(T_.w<.004)T_.w=0}own=k;snap=false}
   o.apply(dt)},
  settle(){snap=true;fade=1},
  apply(){const P=F,pv=.62*c.k*roll,b=J.body;b.rotation.set(P[BRX],P[BRY],P[BRZ],'YXZ');b.position.set(P[BX],P[BY]+pv*(1-cos(P[BRX])),P[BZ]-pv*sin(P[BRX]));
   J.hips.rotation.set(P[HX],P[HY],P[HZ]);J.spine.rotation.set(P[SX],P[SY],P[SZ]);J.chest.rotation.set(P[CX],P[CY],P[CZ]);J.head.rotation.set(P[NX],P[NY],P[NZ],'YXZ');
   for(const[a,f,h,i,g]of[LA,RA]){J[a].rotation.set(P[i],P[i+1]*g,P[i+2]*g,'XZY');J[f].rotation.set(-P[i+3],P[i+4]*-g,0,'XYZ');J[h].rotation.set(P[i+5],0,P[i+6]*g)}
   Q.copy(J.hips.quaternion).invert();const tip=P[PL]-1;if(tip>.01)Q.multiply(Q2.identity().slerp(QB.copy(b.quaternion).invert(),tip));for(const[u,l,f,i,g]of[LL,RL]){A.set(g*(dim.hw+P[i])-min(1,P[PL])*P[BX],dim.ankle+P[i+1]-dim.hip*(tip>0?1-tip:1)-min(1,P[PL])*P[BY],P[i+2]-min(1,P[PL])*P[BZ]).applyQuaternion(Q);if(tip>.01)A.addScaledVector(B.set(0,-dim.hip*tip,0).applyQuaternion(Q2.copy(J.hips.quaternion).invert()),1);A.x-=g*dim.hw;solveLeg(J[u],J[l],J[f],A.x,A.y,A.z,l1,l2,1,P[i+3],P[i+4]*g);}
   if(c.T[0].w||c.T[1].w||c.it.on)reach();
   /* a roll keeps touching the ground: find the lowest of head, back, seat and feet, and stand on it */
   if(roll>.001&&b.parent&&b.parent.parent){const R=b.parent;R.updateWorldMatrix(true,false);b.updateMatrixWorld(true);B.setFromMatrixPosition(R.matrixWorld);const y0=B.y,sy=A.setFromMatrixScale(R.matrixWorld).y||1;let lo=9;for(const[n,r,h]of LOW){A.set(0,h*dim.hc,0).applyMatrix4(J[n].matrixWorld);lo=min(lo,(A.y-y0)/sy-r*(n==='head'?1:c.k))}b.position.y-=lo*roll}
  }};

 /* the hands go where the pose says. Everything is worked out in the space of the chest, so a hand keeps its place while the body sways */
 const chestY=dim.hip+dim.torso*.52;
 const swapHands=()=>{const q=c.m;c.m=c.o;c.o=q;c.s=-c.s};
 const spot=(T,out,oq,grip)=>{const h=c.hang&&grip===c.m;out.set(T.x,T.y,T.z);oq.setFromEuler(E.set(T.px,T.py,T.pz,'YXZ'));
  if(T.sp===3){out.applyMatrix4(c.it.m).applyMatrix4(MI);oq.premultiply(QU.setFromRotationMatrix(c.it.m)).premultiply(QC)}
  else if(T.sp===4){const M=c.T[c.m];out.applyQuaternion(M.gq).add(M.gp);oq.premultiply(M.gq);oq.multiply(FWD);return}
  else{if(T.sp===0)out.y-=chestY;else if(T.sp===1){out.y-=dim.neck;out.applyQuaternion(J.head.quaternion).add(J.head.position)}else out.applyMatrix4(MI);oq.premultiply(QC)}
  if(!h)oq.multiply(FWD)};
 function reach(){const b=J.body;b.updateMatrix();J.hips.updateMatrix();J.spine.updateMatrix();J.chest.updateMatrix();MC.multiplyMatrices(b.matrix,J.hips.matrix).multiply(J.spine.matrix).multiply(J.chest.matrix);MI.copy(MC).invert();QC.setFromRotationMatrix(MI);
  const it=c.it;if(it.on){VA.set(it.x,it.y,it.z);if(it.sp===0){VA.y-=chestY;VA.applyMatrix4(MC)}QI.setFromEuler(E.set(it.px,it.py,it.pz,'YXZ'));if(it.ride)QI.premultiply(QU.setFromRotationMatrix(MC));it.m.compose(VA,QI,ONE)}
  for(let n=0;n<2;n++){const i=n?c.o:c.m,T=c.T[i],s=i?-1:1;if(T.w<=0&&T.k<=0)continue;
   if(T.k>0){spot(T.A,VA,QH,i);if(T.m>0){spot(T.B,VB,QI,i);VA.lerp(VB,T.m);QH.slerp(QI,T.m)}T.p.copy(VA);T.q.copy(QH)}else{VA.copy(T.p);QH.copy(T.q)}
   if(T.b<1){const k=sst(0,1,T.b);VA.lerpVectors(T.p0,T.p,k);QH.copy(T.q0).slerp(T.q,k);T.p.copy(VA);T.q.copy(QH);if(T.b>=1)T.b=1}
   /* for the second hand on a pole: where the thing in this one is, and how it stands */
   T.gp.copy(VA);T.gq.copy(QH).multiply(c.hang&&i===c.m?QU.identity():QU.copy(FWD).invert());
   const up=J[i?'armR':'armL'],lo=J[i?'foreR':'foreL'],ha=J[i?'handR':'handL'],a=-lo.position.y,f=-ha.position.y;VB.set(GRIP[0],GRIP[1],GRIP[2]).applyQuaternion(QH);VA.sub(VB).sub(up.position);let d=VA.length();const far=a+f-.004;if(d>far){VA.multiplyScalar(far/d);d=far}else if(d<.06){VA.set(s*.02,-.03,.06);d=VA.length()}
   VA.divideScalar(d);const h=(a*a+d*d-f*f)/(2*d),r=Math.sqrt(max(0,a*a-h*h));VC.set(T.ex,T.ey,T.ez);VC.addScaledVector(VA,-VC.dot(VA));if(VC.lengthSq()<1e-5)VC.set(s,-.3,-.2).addScaledVector(VA,-VC.dot(VA));VC.normalize();
   VD.copy(VA).multiplyScalar(h).addScaledVector(VC,r).divideScalar(a);/* upper arm */VE.copy(VA).multiplyScalar(d).addScaledVector(VD,-a).divideScalar(f);/* forearm */
   const e=Math.acos(clamp(VD.dot(VE),-1,1));VB.copy(VE).addScaledVector(VD,-VD.dot(VE));if(VB.lengthSq()<1e-5)VB.copy(VC).negate();VB.normalize();VD.negate();VC.crossVectors(VD,VB);MG.makeBasis(VC,VD,VB);QU.setFromRotationMatrix(MG);
   up.quaternion.slerp(QU,T.w);QI.setFromEuler(E.set(-e,0,0,'XYZ'));lo.quaternion.slerp(QI,T.w);QB.copy(up.quaternion).multiply(lo.quaternion).invert().multiply(QH);ha.quaternion.slerp(QB,T.w)}}
 const LOW=[['head',.23,.17],['chest',.17,.05],['hips',.16,0],['footL',.085,0],['footR',.085,0]];
 const LA=['armL','foreL','handL',AL,1],RA=['armR','foreR','handR',AR,-1],LL=['legL','shinL','footL',FL,1],RL=['legR','shinR','footR',FR,-1];
 return o}
