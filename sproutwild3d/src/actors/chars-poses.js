/* What people do all day. A pose bends the body with the joint array P (chars-rig.js) and says where the hands go; the rig works out the elbows.
   H(c,i,space,x,y,z, pitch,yaw,roll): hand i (0 left, 1 right) grips this point. Spaces: 0 on the chest, 1 on the head (both in resting coordinates), 2 the ground the person stands on,
   3 on the two-handed thing, 4 on the thing in the main hand. With no angles the hand points ahead with the thumb up, so whatever it holds is level.
   c.m the hand that works (the left one if a cane is stuck in the right), c.o the other, c.s +1 when c.m is the left. c.a seconds in the pose. c.F how far the belly reaches forward. */
import {lerp,clamp} from '../core/kit.js';import {sst} from './chars-geo.js';import {PROPS} from './chars-props.js';import {BX,BY,BZ,BRX,BRZ,HX,HY,HZ,SX,SY,SZ,CX,CY,CZ,NX,NY,NZ,AL,AR,FL,FR,PL} from './chars-rig.js';
const {sin,cos,PI,abs,max,min}=Math,TAU=PI*2,HP=PI/2;
const foot=(P,F,x,y,z,p=0,o=0)=>{P[F]=x;P[F+1]=y;P[F+2]=z;P[F+3]=p;P[F+4]=o},arm=(P,A,x,tw,o,el)=>{P[A]=x;P[A+1]=tw;P[A+2]=o;P[A+3]=el;P[A+4]=P[A+5]=P[A+6]=0},ease=(t,a,b)=>sst(a,b,t),bump=(t,a,b)=>t<=a||t>=b?0:sin((t-a)/(b-a)*PI);
const put=(o,sp,x,y,z,px,py,pz)=>{o.sp=sp;o.x=x;o.y=y;o.z=z;o.px=px;o.py=py;o.pz=pz};
export const H=(c,i,sp,x,y,z,px=0,py=0,pz=0)=>{const T=c.T[i];T.k=1;T.m=0;put(T.A,sp,x,y,z,px,py,pz)};
/* the same hand on its way to a second point, m 0..1 */
export const H2=(c,i,m,sp,x,y,z,px=0,py=0,pz=0)=>{const T=c.T[i];T.m=m;put(T.B,sp,x,y,z,px,py,pz)};
export const elbow=(c,i,x,y,z)=>{const T=c.T[i];T.ex=x;T.ey=y;T.ez=z};
/* where the two-handed thing is; ride 1 = it turns with the chest */
export const thing=(c,sp,x,y,z,px=0,py=0,pz=0,ride=0)=>{c.it.on=1;c.it.ride=ride;put(c.it,sp,x,y,z,px,py,pz)};
const sides=(c,w,y=0,z=0)=>{H(c,0,3,w,y,z);H(c,1,3,-w,y,z)};
const still=P=>{P[HY]=P[HZ]=P[CY]=P[CZ]=P[NY]=P[NZ]=P[SY]=P[SZ]=0};
/* a hand on the hip, wherever this body keeps its hips */
const hip=(P,c,i)=>{const s=i?-1:1;H(c,i,0,s*(c.side+.012),c.hip+.13*c.q,.015,.95,-s*.35,s*.25);elbow(c,i,s*1.2,-.1,-.75)},hang=(P,c,i,b=0)=>arm(P,i?AR:AL,.04+b,-.25,c.st.armOut,.34);
/* down on one knee (the right one) */
const oneKnee=(P,c)=>{const k=c.k;still(P);P[PL]=1;P[BX]=0;P[BZ]=0;P[BY]=-(c.hip-.39*k);foot(P,FL,.05,0,.23*k,0,.15);foot(P,FR,.02,.085*k,-.3*k,1.05,.05)};
const heels=(P,c)=>{const k=c.k;still(P);P[PL]=1;P[BX]=0;P[BZ]=-.06*k;P[BY]=-(c.hip-.27*k);foot(P,FL,.045,.045+.075*k,-.33*k,1.15,.05);foot(P,FR,.045,.045+.075*k,-.33*k,1.15,.05)};
const table=c=>min(.93,c.sy-.23*c.q);
/* one long pull from the mug, rest, again */
export function sipArm(P,c,t,i=c.m,lag=0){const s=i?-1:1,q=(t+c.seed*2+lag)%6.4,u=ease(q,1.5,2.2)*(1-ease(q,3.7,4.4));c.baby?H(c,i,0,s*(c.ax+.07),c.sy-.2*c.q,.2,0,-s*.2):H(c,i,0,s*.115,c.sy-.27*c.q,c.F+.07);H2(c,i,u,1,s*.008,c.my-.03,c.mz+.075,-.55*u);elbow(c,i,s*.7,-1,-.1);P[NX]-=.16*u;P[CX]-=.05*u;if(u>.6&&q<3.7)c.shut=1;return u}
/* ---------- LOOPS: go on until play(null) ---------- */
export const LOOP={
 /* three bites, then a good long chew */
 eat(P,c,t){const s=c.s,q=(t+c.seed*2)%5.6,u=q<3.3?bump((q%1.1)/1.1,.05,.75):0,z=c.baby?.2:c.F+.08;H(c,c.m,0,s*(c.baby?c.ax+.05:.1),c.sy-.2*c.q,z);H2(c,c.m,min(1,u*1.25),1,s*.004,c.my-.035,c.mz+.095,-.12,-s*.35);elbow(c,c.m,s*.8,-1,-.1);P[NX]+=.1*u;P[NY]+=.2*sin(t*.6)*(q>3.3?1:0);c.chew=u<.5?1:0;if(!c.seated)hip(P,c,c.o)},
 sip(P,c,t){sipArm(P,c,t);if(c.held==='mugs')sipArm(P,c,t,c.o,3.2);else if(!c.seated)hip(P,c,c.o)},
 tend(P,c,t){const s=c.s,u=(t/2.7+c.seed)%1,n=Math.floor(t/2.7+c.seed)%3-1,d=1-ease(u,.42,.56)+ease(u,.86,1),w=u<.42?sin(t*26)*.012:0;heels(P,c);P[HX]=.42;P[SX]=.42+.12*d;P[CX]=.22+.06*d;P[NX]=-.12-.25*(1-d);P[CY]=s*.18*(1-d);P[NY]=s*.25*(1-d);
  H(c,c.m,2,s*.1+n*.06+w,.07,.44*c.k,.5,0,s*.5);H2(c,c.m,1-d,2,s*.36,.3,.3*c.k,.2,s*.7,0);H(c,c.o,2,-s*.13-w,.05,.42*c.k,.35,0,-s*1.2);c.down=1},
 water(P,c,t){const s=c.s,u=.5+.5*sin(t*.9+c.seed),p=ease(u,.12,.4),y=sin(t*1.7)*.3;still(P);P[SX]+=.1+.1*p;P[CX]+=.06;P[HY]=y*.3;P[CY]=y*.35;P[NX]+=.24;c.hang=1;H(c,c.m,0,s*.13,c.sy-.33*c.q,c.F+.13,.12+.62*p,y*.25);elbow(c,c.m,s*.9,-.7,-.4);hip(P,c,c.o);foot(P,FL,.03,0,.1*c.k,0,.12);foot(P,FR,.03,0,-.08*c.k,0,.2);c.pour=p>.5?1:0;c.down=1},
 knead(P,c,t){const u=t*1.05+c.seed,n=Math.floor(u),f=u%1,p=ease(f,.05,.38)-ease(f,.55,.9),turn=n%4===3?1:0,y=table(c);still(P);P[SX]+=.2+.16*p;P[CX]+=.1+.06*p;P[NX]+=.05;P[BZ]+=.03*p*c.k;P[BY]-=.02*p*c.k;foot(P,FL,.05,0,.06*c.k,0,.15);foot(P,FR,.05,.02*p,-.14*c.k,.2*p,.2);
  for(const i of[0,1]){const q=i?-1:1;turn?H(c,i,2,q*(.1-.02*p),y+.1*bump(f,.05,.6),c.F+.2+(i?-1:1)*.05*sin(f*TAU),.2,-q*.5,q*.9):H(c,i,2,q*.075,y,c.F+.15+.1*p,.25,-q*.35,q*1.4);elbow(c,i,q*1,-.5,-.3)}P[NY]=.05*sin(t*.6);c.down=1},
 /* leaning on the counter, wiping it, and sliding a plate across now and then */
 serve(P,c,t){const s=c.s,u=(t/6.2+c.seed)%1,g=ease(u,.62,.7)*(1-ease(u,.86,.94)),y=table(c)+.03,a=t*4.4;still(P);P[SX]+=.13;P[CX]+=.05;P[NX]-=.06;P[HZ]=.04;H(c,c.o,2,-s*(c.w+.05),y,c.F+.13,.15,s*.2,-s*1.45);H(c,c.m,2,s*.13+cos(a)*.07,y,c.F+.17+sin(a)*.045,.15,-s*.3,s*1.45);H2(c,c.m,g,2,s*.06,y+.03,c.F+.24,-.1,0,-s*1.3);elbow(c,c.o,-s*1.1,-.5,-.2);P[NY]=.12*sin(t*.7)*(1-g);c.up=g},
 sweep(P,c,t){const s=c.s,u=(t*.72+c.seed)%1,k=ease(u,0,.42)-ease(u,.55,1),y=lerp(-.62,.45,k),l=bump(u,.5,1)*.06,px=-.5,pz=-s*.05;still(P);P[SX]+=.16;P[CX]+=.08;P[HY]=s*y*.22;P[CY]=s*y*.36;P[NX]+=.16;H(c,c.m,2,s*.13+s*y*.05,.99*cos(px)+l,c.F+.07,px,s*y*.8,pz);H(c,c.o,4,0,-.3,0);elbow(c,c.o,-s*.8,-1,.1);foot(P,FL,.05,0,.1*c.k,0,.15);foot(P,FR,.05,0,-.1*c.k,0,.2);c.down=.6},
 fish(P,c,t){const s=c.s,q=(t+c.seed*3)%9.5,g=bump(q,7,7.5)+.7*bump(q,7.6,8.1),b=sin(t*1.4)*.025;P[SX]-=.04*g;P[CX]-=.08*g;H(c,c.m,0,s*.1,c.sy-.33*c.q,c.F+.1,.95+b-.34*g);H(c,c.o,4,0,.21,0,0,0,-s*.25);elbow(c,c.m,s*1,-.8,-.4);P[NX]+=.06;if(!c.seated){foot(P,FL,.05,0,.09*c.k,0,.1);foot(P,FR,.05,0,-.07*c.k,0,.2)}},
 /* standing in the rain on purpose: eyes shut, face up, arms wide open (Mama). For ten seconds, hands turned up (Erin) */
 soak(P,c,t){const b=sin(t*.9+c.seed),z=c.baby?.16:.04;still(P);P[SX]-=.07;P[CX]-=.2+.02*b;P[NX]-=.42+.03*b;P[NZ]+=.05*sin(t*.5);P[BZ]+=.02*c.k;for(const i of[0,1]){const s=i?-1:1;H(c,i,0,s*(c.ax+c.arm*.86),c.sy+.02+.015*b,z,-.15,s*1.35,-s*1.4);elbow(c,i,s*.5,-1,-.4)}foot(P,FL,.05,0,.05*c.k,0,.25);foot(P,FR,.05,0,-.04*c.k,0,.25);c.shut=1},
 faceup(P,c,t){const b=sin(t*1.1+c.seed),k=ease(t,0,.7);still(P);P[SX]-=.05*k;P[CX]-=.14*k;P[NX]-=(.4+.02*b)*k;P[NZ]+=.06*sin(t*.6);for(const i of[0,1]){const s=i?-1:1;H(c,i,0,s*(c.ax+.17),c.sy-.3*c.q+.01*b,.14,-.35,s*.6,-s*1.45);c.T[i].k=k;elbow(c,i,s*.4,-1,-.5)}c.shut=k>.5?1:0},
 /* a sign is also a roof: held flat over the head */
 umbrella(P,c,t){const b=sin(t*2.2)*.012;P[SX]+=.06;P[CX]+=.05;P[NX]+=.12;P[BY]-=.02*c.k;H(c,c.m,1,c.s*.1,c.hc+.26+b,-.2,1.12,0,0);elbow(c,c.m,c.s*1,.1,-.2);H(c,c.o,4,0,-.16,0);elbow(c,c.o,-c.s*1,.1,-.1)},
 /* arms folded, one foot tapping, supervising. On a seat: elbows on the knees, telling somebody something */
 lean(P,c,t){if(c.seated){const b=sin(t*2.3+c.seed);P[SX]+=.3;P[CX]+=.1+.02*b;P[NX]-=.24;P[NZ]+=.05*b;for(const i of[0,1]){const s=i?-1:1;H(c,i,2,s*.045,c.ky+.05+(i?.02*b:0),c.kz+.16,.1,-s*.7,s*.5);elbow(c,i,s*1,-.6,-.1)}return}
  const f=max(0,sin(t*7.5))*(sin(t*.7+c.seed)>-.5?1:0),y=c.sy-.2*c.q;P[HZ]=.055;P[SX]-=.05;P[CX]-=.03;P[NX]+=.02+.05*sin(t*.8);P[NZ]+=.05;foot(P,FL,.06,0,.13*c.k,-.3*f,.3);foot(P,FR,.03,0,-.05*c.k,0,.2);H(c,1,0,.075,y+.03,c.F+.055,.05,1.35,.1);H(c,0,0,-.075,y-.03,c.F+.02,.05,-1.35,-.1);elbow(c,1,-1,-.55,.1);elbow(c,0,1,-.55,.1)},
 /* the top half inside an engine */
 engine(P,c,t){const s=c.s,q=sin(t*5.5),w=sin(t*.8+c.seed)>.1?1:.15,k=c.k;still(P);P[BZ]=-.1*k;P[BY]=-.04*k;P[HX]=.8;P[SX]=.42;P[CX]=.16;P[NX]=.1;P[NZ]=.1*sin(t*.5);P[HZ]=.05*sin(t*.7);foot(P,FL,.05,0,-.02*k,-.8,.15);foot(P,FR,.03,.05+(.13+.05*sin(t*1.6))*k,-.26*k,.35,.1);H(c,c.m,2,s*.13,c.hip+.17+.025*q*w,.6*k,.9,0,s*.3+q*.28*w);H(c,c.o,2,-s*.17,c.hip+.15,.55*k,.6,0,-s*1.3);elbow(c,c.m,s*1.2,-.1,-.2);elbow(c,c.o,-s*1.2,-.1,-.2);c.down=1},
 /* flat on the back; the boots point the way the person faces */
 under(P,c,t){const s=c.s,k=c.k,q=sin(t*5.2),w=sin(t*.7+c.seed)>-.2?1:0;still(P);P[PL]=0;P[BRX]=-HP;P[BY]=.15;P[BZ]=c.hip*.75;P[BX]=0;P[HX]=0;P[SX]=.06;P[CX]=.1;P[NX]=.22;P[NZ]=.08*sin(t*.6);foot(P,FL,.05,.3*k,-.035*k,1.45,.1);foot(P,FR,.05,.01,-.03*k,.22+.18*sin(t*2.6)*w,.35);H(c,c.m,0,s*.08+.02*q*w,c.sy+.02,c.F+.2,-.1,0,.35*q*w);H(c,c.o,0,-s*.11,c.sy-.05,c.F+.17,-.3,0,-s*.7);elbow(c,c.m,s*1,-.7,.1);elbow(c,c.o,-s*1,-.7,.1)},
 chop(P,c,t){const s=c.s,q=(t+c.seed)%2.7,r=ease(q,.1,.85)*(1-ease(q,1.2,1.38)),d=ease(q,1.2,1.38)*(1-ease(q,1.9,2.5));still(P);P[HX]=.46*d;P[SX]+=.1-.22*r+.1*d;P[CX]+=.03-.18*r+.06*d;P[BZ]=-.05*d*c.k;P[NX]+=.12*r-.2*d+.08;P[BY]-=(.03+.07*d)*c.k;foot(P,FL,.09,0,.05*c.k,-.46*d,.2);foot(P,FR,.09,0,-.05*c.k,-.46*d,.25);
  H(c,c.m,0,s*.03,c.sy-.33*c.q,c.F+.2,.5);const T=c.T[c.m];if(r>.001&&q<1.2)H2(c,c.m,r,0,s*.035,c.sy+.34*c.q,c.F+.1,-.8);else if(q>=1.2){const f=ease(q,1.2,1.38);if(f<1){put(T.A,0,s*.035,c.sy+.34*c.q,c.F+.1,-.8,0,0);T.m=f;put(T.B,0,s*.02,c.sy-.3*c.q,c.F+.26,1.6,0,0)}else{put(T.A,0,s*.02,c.sy-.3*c.q,c.F+.26,1.6,0,0);H2(c,c.m,ease(q,1.9,2.5),0,s*.03,c.sy-.33*c.q,c.F+.2,.5)}}H(c,c.o,4,0,-.15,0);elbow(c,c.m,s*1,-.5,-.1);elbow(c,c.o,-s*1,-.5,-.1);c.hit=q>=1.36&&q<1.6?1:0;c.down=.5},
 polish(P,c,t){const s=c.s,a=t*6.4,w=sin(t*.9+c.seed)>-.6?1:0,y=c.sy-.13*c.q;still(P);P[SX]+=.05;P[NX]+=.14;P[NZ]=s*.1;H(c,c.o,0,-s*.07,y,c.F+.15,-.2,s*.25,-s*.3);H(c,c.m,0,s*.06+cos(a)*.03*w,y+.02+sin(a)*.045*w,c.F+.18,-.5,-s*.7,s*.5);elbow(c,c.m,s*1.1,-.5,-.1);c.down=.8},
 knit(P,c,t){const q=t*8.5,g=sin(t*.33+c.seed)>.75?1:0,y=c.sy-.25*c.q,z=c.F+.12;P[SX]+=.05;P[CX]+=.07;P[NX]+=.2*(1-g);thing(c,0,0,y,z,-.12,0,sin(q)*.05);for(const i of[0,1]){const s=i?-1:1;H(c,i,3,s*(.1+.012*sin(q+i*PI)),.012*cos(q+i*PI),-.04,.1,-s*.65,s*(.35+.16*sin(q+i*PI)));elbow(c,i,s*1.1,-.8,-.2)}c.down=1-g},
 write(P,c,t){if(c.st.scout)return c.st.idle(P,c,t,0);const s=c.s,q=(t+c.seed)%7.2,w=ease(q,.3,.7)*(1-ease(q,5.2,5.7)),l=(q*.85)%1,h=sin(t*15)*w;P[SX]+=.04;P[CX]+=.06;P[NX]+=.2*w;thing(c,0,-s*.01,c.sy-.27*c.q,c.F+.1,-.55);H(c,c.o,3,-s*.115,-.035,-.05,.2,s*.3,s*1.35);H(c,c.m,3,s*(.1-l*.1),.055+h*.004,-.03+h*.012,.35,-s*.5,s*.35);H2(c,c.m,1-w,1,s*.1,c.my-.06,c.mz+.05,-.4,-s*.6,s*.2);elbow(c,c.m,s*1,-.8,-.2);c.down=w},
 /* on the belly in the grass, chin up, heels in the air */
 lie(P,c,t){const k=c.k,q=(t+c.seed)%8,w=1-ease(q,5.6,6)+ease(q,7.6,8),a=sin(t*1.35),b=sin(t*1.35+1.2),s=c.s,z=c.sy-c.hip,H0=-c.hip*.72;still(P);P[PL]=0;P[BRX]=HP;P[BX]=0;P[BY]=c.F*.75+.02;P[BZ]=H0-.1*k;P[HX]=-.05;P[SX]=-.36;P[CX]=-.42;P[NX]=-.4+.34*w;P[NY]=(1-w)*.4*sin(t*.9);P[HZ]=.03*a;foot(P,FL,-.05,(.31+.05*a)*k,(-.3+.04*b)*k,1.2,0);foot(P,FR,-.03,(.27+.05*b)*k,(-.31-.04*a)*k,1.2,0);
  const hz=P[BZ]+c.hip+z*.86;if(!c.st.scout)thing(c,2,s*.03,.03,hz+.33*c.q);H(c,c.m,2,s*.075+.02*sin(t*14)*w,.055,hz+.3*c.q,.1,-s*.5,s*.5);H(c,c.o,2,-s*.13,.045,hz+.27*c.q,.05,s*.7,-s*1.4);elbow(c,c.m,s*1,-1,-.3);elbow(c,c.o,-s*1,-1,-.3);c.down=w},
 /* nodding off: the head sinks, sinks, and jerks back up. Marcus does not jerk: he is gone, under the peak of his cap */
 doze(P,c,t){const q=(t+c.seed*4)%8.2,deep=c.st.marcus&&c.seated,d=deep?1:ease(q,.6,5.6)*(1-ease(q,6.2,6.36)),b=sin(t*1.35),j=deep?0:bump(q,6.2,6.75);still(P);P[NX]+=.66*d-.16*j+b*.02;P[NZ]=.12*d+(deep?.06:0);P[CX]+=.12*d-.08*j+b*.025;P[SX]+=(deep?-.24:.05*d);P[HZ]=c.seated?0:.05*sin(t*.55)*d;P[BX]+=c.seated?0:.02*sin(t*.55)*d;c.shut=d>.3?1:0;c.wake=j;
  if(c.seated)for(const i of[0,1]){const s=i?-1:1;H(c,i,0,s*.045,c.hip+.2*c.q+(i?.03:0),c.F+.035,-.1,-s*1.15,s*.5);elbow(c,i,s*1,-.7,-.2)}else if(!c.st.guard&&!c.st.hold)for(const i of[0,1])hang(P,c,i)},
 /* on the side, head towards -x when facing +z, looking the way the person faces. With a seat height: on the bench */
 sleep(P,c,t){const k=c.k,b=sin(t*1.25+c.seed),y=c.seatH!=null?c.sh:0;still(P);P[PL]=0;P[BRZ]=HP;P[BX]=c.hc*.5;P[BY]=y+c.w+.03;P[BZ]=0;P[HX]=.14;P[SX]=.16;P[CX]=.16+b*.022;P[NX]=.14;P[NZ]=-.24;foot(P,FL,-.02,.27*k,-.2*k,.5,0);foot(P,FR,-.03,.2*k,-.1*k,.45,0);const hx=c.hc*.5-c.hc;H(c,1,2,hx+.1,y+.035,.2,.1,1.35,1.4);H(c,0,2,hx+c.hc-c.sy-.02,y+.045,.24,.15,.5,1.4);elbow(c,1,-.4,-1,.7);elbow(c,0,.3,-1,.5);c.shut=1},
 rock(P,c,t){const a=.075*sin(t*1.75+c.seed);P[PL]=2;P[BRX]=a;P[NX]+=-a*.7+.02;if(c.held==='mug')sipArm(P,c,t)},
 carry(P,c,t){const n=c.held;if(!n){c.held='crate';c.style='two';c.wide=PROPS.crate[1]}carry(P,c);if(!n){c.held=c.style=null}P[SX]-=.09;P[CX]-=.03},
 /* leaning back against six dogs */
 leash(P,c,t){const s=c.s,j=sin(t*7.3)*sin(t*2.1),g=max(0,j);P[BRX]-=.13+.04*g;P[PL]=2;P[SX]-=.07;P[NX]+=.16;P[CY]+=s*.18;H(c,c.m,0,s*.09,c.sy-.13*c.q+.02*j,c.F+.2+.05*g,.1,0,0);H(c,c.o,0,-s*.02,c.sy-.19*c.q+.02*j,c.F+.1+.04*g,.1,s*.35,0);if(c.v<.3){foot(P,FL,.07,0,.2*c.k,-.12,.2);foot(P,FR,.07,0,.05*c.k,0,.3);P[BY]-=.05*c.k}},
 guitar(P,c,t){const u=t*2.25,n=Math.floor(u/2)%4,st=sin(u*PI),h=[0,.09,.05,.14][n];P[NX]+=.1;P[NY]+=.16;P[NZ]+=.06*sin(u*PI*.5);P[CZ]+=.02*sin(u*PI*.5);if(!c.seated)P[HZ]+=.03*sin(u*PI*.5);thing(c,0,-.06,c.sy-.33*c.q,c.F+.065,0,0,0,1);H(c,1,3,.045,.06+.055*st,.085,.25,.75,-1.0);H(c,0,3,.46-h,.16-h*.35,.06,-.35,-.5,-1.1);elbow(c,1,-1.2,-.5,-.1);elbow(c,0,1,-1,.1);c.down=.35},
 pushup(P,c,t){const k=c.k,q=t*.62+c.seed,f=q%1,n=Math.floor(q)%5,d=.5-.5*cos(f*TAU)*(n===4?.6:1),L=c.sy-.12,h=lerp(c.arm*.93,c.arm*.42,d),y0=.095+.1*k,a=Math.asin(clamp((h-y0)/L,-.9,.9)),x=HP-a,z0=-.62*c.hip/.74;still(P);P[PL]=0;P[BRX]=x;P[BX]=0;P[BY]=y0-.085*cos(x);P[BZ]=z0-.085*sin(x);P[HX]=.05-(n===4?.14*d:0);P[SX]=-.03;P[CX]=0;P[NX]=-.62;foot(P,FL,.01,0,0,-.38,0);foot(P,FR,.01,0,0,-.38,0);const z=z0+L*cos(a)+.03;for(const i of[0,1]){const s=i?-1:1;H(c,i,2,s*(c.w+.05),.03,z,.02,0,s*1.5);elbow(c,i,s*.8,-.1,-1)}},
 /* the cane, or a finger: this one, that one, the next. Then he loses count */
 count(P,c,t){const q=(t+c.seed)%11.5,i=min(6,Math.floor(q/1.25)),f=q/1.25-i,lost=ease(q,8.6,9)*(1-ease(q,11,11.4)),y=lerp(-.55,.55,(i-1+ease(f,0,.35))/6)*(1-lost),n=bump(f,.42,.8)*(1-lost),A=c.main===0?AL:AR;still(P);const R=c.st.hold?AR:A;P[CY]=y*.55;P[HY]=y*.2;P[NY]=y*.35;P[NX]+=-.1+.26*n;P[NZ]=lost*.24;P[AR]=P[AR];arm(P,R,lerp(-1.6+.12*n,-.4,lost),0,.1,lerp(.12,.8,lost));c.staff=lerp(.95-.25*n,.06,lost);if(!c.st.hold){P[R+3]=.05+.6*lost;hip(P,c,c.o)}if(lost>.02){const o=c.st.hold?0:c.o,s=o?-1:1;H(c,o,1,s*.13,c.hc+.15,.07,-.9+.12*sin(t*13)*lost,-s*.9,s*.6);c.T[o].k=c.st.hold?lost:1;elbow(c,o,s*1,-.4,.3)}},
 tired(P,c,t){const b=sin(t*4.6),k=c.k;still(P);P[HX]=.3;P[SX]=.42+b*.035;P[CX]=.18+b*.05;P[NX]=-.12+.2*(.5+.5*sin(t*.5));P[BY]=-.09*k;P[BZ]=-.12*k;foot(P,FL,.08,0,.03*k,-.3,.2);foot(P,FR,.08,0,0,-.3,.2);for(const i of[0,1]){const s=i?-1:1;H(c,i,2,s*(c.hw+.075),c.hip*.66,.12*k,.75,0,s*1.2);elbow(c,i,s*1.2,-.1,-.4)}c.pant=.5+.5*b},
 chart(P,c,t){const q=(t+c.seed)%4.2,k=bump(q%.7,.1,.5)*(q<2.2?1:0),l=ease(q,2.4,2.8)*(1-ease(q,3.8,4.1));P[NX]+=.1*(1-l);H(c,1,0,.03+.03*sin(q*3),c.sy-.18*c.q,c.F+.13+.05*k,.75,1.0,0);H2(c,1,l,0,-(c.w+.08),c.sy-.02,c.F+.12,-.5,-.35,0);elbow(c,1,-1.2,-.5,0);P[CY]+=.12*(1-l);c.down=.6*(1-l)},
 pee(P,c,t){const s=c.s,q=(t+c.seed)%8.6,sh=q>7.3&&q<8.2?sin(t*24)*.012:0,b=sin(t*.8);still(P);P[BZ]=.045*c.k;P[HX]=-.14;P[SX]=-.05;P[CX]=-.05;P[NX]=-.3+.05*b;P[NZ]=.07*b;P[HZ]=.02*b;P[BY]+=sh*1.6;P[PL]=1;foot(P,FL,.075,0,.02,0,.25);foot(P,FR,.075,0,.02,0,.25);H(c,c.m,0,s*.03,c.hip+.035,c.F+.07+sh,.35,-s*.55,s*.4);elbow(c,c.m,s*1,-.6,-.4);hip(P,c,c.o);c.flow=q<7.1?1:0}};
/* ---------- ONCE. u 0..1, w = in and out ---------- */
const io=(u,a=.18,b=.82)=>sst(0,a,u)*(1-sst(b,1,u));
const raise=(c,i,k)=>{c.T[i].k=k};
export const ONCE={
 dab(P,u,c,t){const s=c.s,g=ease(u,.06,.24)*(1-ease(u,.56,.66)),o=ease(u,.6,.72)*(1-ease(u,.9,1)),i=ease(u,.26,.55);still(P);P[CX]+=-.16*i*(1-o)+.05*o;P[SX]+=-.05*i;P[NX]+=.05*g-.34*o;H(c,c.o,0,-s*.05,c.sy-.24*c.q,c.F+.1);H2(c,c.o,g,1,-s*.05,c.my-.1,c.mz+.04,-.12);H(c,c.m,0,s*.1,c.sy-.2*c.q,c.F+.1,.1,-s*.4);H2(c,c.m,g,1,-s*.0,c.my-.02,c.mz+.16,.75,-s*.35,0);elbow(c,c.o,-s*1,-1,-.1);elbow(c,c.m,s*1.1,-.7,0);c.suck=g;c.cloud=o;if(g>.5)c.shut=1},
 torch(P,u,c,t){const s=c.s,w=io(u,.14,.88),b=sin(t*3)*.01;P[NX]+=.2*w;P[CX]+=.04*w;H(c,c.o,0,-s*.07,c.sy-.21*c.q,c.F+.1,0,s*.1);H(c,c.m,0,s*.13,c.sy-.13*c.q+b,c.F+.12,.15,-s*.95);raise(c,c.o,w>.05?1:0);raise(c,c.m,w>.05?1:0);c.lit=u>.16&&u<.86?1:0;c.hotrig=u>.4?1:0;c.down=w;elbow(c,c.m,s*1.1,-.5,0)},
 hatput(P,u,c){const e=ease(u,0,.2)*(1-ease(u,.85,1)),d=ease(u,.3,.5),y=lerp(.52,.33,d)+.03*bump(u,.55,.72);if(e>.02)oneKneeMix(P,c,e);P[SX]=.34*e+.05;P[CX]=.28*e;P[NX]=.1*e;for(const i of[0,1]){const s=i?-1:1;H(c,i,2,s*.085,y,.44*c.k,.35,0,s*.3);c.T[i].k=e;elbow(c,i,s*1,-.5,-.2)}c.down=e},
 straighten(P,u,c){const e=ease(u,0,.14)*(1-ease(u,.58,.68)),n=(bump(u,.16,.28)-bump(u,.3,.42)+.6*bump(u,.44,.54))*.07,b=ease(u,.6,.76)*(1-ease(u,.94,1));P[SX]+=.1*e-.05*b;P[HZ]+=n*.6;P[CZ]+=n;P[NZ]+=.16*b;P[NX]+=.24*bump(u,.8,.93);P[BZ]-=.05*b*c.k;for(const i of[0,1]){const s=i?-1:1;H(c,i,0,s*.045+n,c.sy+(i?-.2:.02)*c.q,c.F+.24,-.15,-s*.2,0);c.T[i].k=e}},
 /* up goes the long pole, onto the tips of his toes, a little stir up there, and down */
 light(P,u,c,t){const s=c.s,w=io(u,.24,.8),j=bump(u,.36,.72);P[SX]-=.06*w;P[CX]-=.1*w;P[NX]-=.34*w;H(c,c.m,0,s*.07,c.sy+(.1+.05*j)*c.q*w-.2*c.q*(1-w),c.F+.16,lerp(-.5,.2,w)+.05*sin(t*9)*j,0,0);raise(c,c.m,w);H(c,c.o,4,0,-.36,0);raise(c,c.o,w);elbow(c,c.m,s*1,-.3,0);elbow(c,c.o,-s*1,-.6,0);for(const F of[FL,FR]){P[F+3]+=.42*j;P[F+1]+=.05*j*c.k}P[BY]+=.045*j*c.k;c.up=w},
 shrug(P,u,c){const w=io(u,.25,.7);P[NZ]+=.2*w;P[NX]-=.06*w;P[CX]-=.05*w;P[BY]+=.012*w;for(const i of[0,1]){const s=i?-1:1;H(c,i,0,s*(c.ax+.14),c.sy-.2*c.q,c.F*.6+.12,-.25,s*.75,-s*1.35);c.T[i].k=w;elbow(c,i,s*.35,-1,-.5)}},
 salute(P,u,c){const w=io(u,.16,.84),s=c.s;P[CX]-=.1*w;P[SX]-=.04*w;P[NX]-=.05*w;H(c,c.m,1,s*.15,c.hc+.07,.13,-.5,-s*1.0,s*1.1);raise(c,c.m,w);elbow(c,c.m,s*1.4,-.15,0);foot(P,FL,.0,0,.0,0,.3*w);foot(P,FR,.0,0,.0,0,.3*w)},
 stretch(P,u,c,t){const w=io(u,.3,.78),s=sin(t*9)*.012*w*(u>.35&&u<.7?1:0);P[SX]-=.14*w;P[CX]-=.24*w+s;P[NX]-=.26*w;P[SZ]+=.12*sin(u*TAU)*w;for(const F of[FL,FR]){if(c.seated)break;P[F+3]+=.45*w;P[F+1]+=.055*w*c.k}P[BY]+=c.seated?0:.05*w*c.k;for(const i of[0,1]){const q=i?-1:1;H(c,i,0,q*(.24+.05*s),c.sy+.36*c.arm/.46,-.02,-1.5,0,q*.6);c.T[i].k=w;elbow(c,i,q*1,.1,-.3)}c.yawn=w},
 laugh(P,u,c,t){const w=io(u,.1,.86),h=abs(sin(t*11)),s=c.s,d=bump(u,.3,.75);P[SX]+=(-.08+.36*d+.04*h)*w;P[CX]+=(-.1+.2*d+.05*h)*w;P[NX]+=(-.26+.2*d-.06*h)*w;P[NZ]+=.08*sin(t*3)*w;P[BY]-=.025*d*w*c.k;H(c,c.o,0,-s*.05,c.hip+.17*c.q,c.F+.03,-.1,s*1.1,-s*.3);raise(c,c.o,w);H(c,c.m,0,s*.1,c.hip+.1*c.q,c.F+.05,.1,-s*.9,s*.4);raise(c,c.m,w);if(c.held)carry(P,c)},
 kickit(P,u,c){const b=ease(u,.05,.3),f=ease(u,.36,.46),e=1-ease(u,.66,1),k=c.k;P[SX]+=(.08*b-.2*f)*e;P[BZ]+=(-.03*b+.05*f)*k*e;P[CY]-=.25*f*e;foot(P,FR,.0,(lerp(.12*b,.24,f))*k*e,lerp(-.26*b,.42,f)*k*e,lerp(.8*b,-.5,f)*e,0);foot(P,FL,.02,0,-.02,0,.25);P[AL]-=.7*f*e;P[AR]+=.6*f*e;P[AL+2]+=.35*b*e;P[AR+2]+=.35*b*e},
 /* the rose, held out as far as it goes; then not */
 offer(P,u,c){const w=io(u,.16,.93),i=c.st.kiss?0:c.m,s=i?-1:1;P[SX]+=.13*w;P[CX]+=.05*w;P[NX]-=.17*w;P[NZ]+=s*.07*w;P[BZ]+=.03*w*c.k;H(c,i,0,s*.05,c.sy-.09*c.q,c.F+.27,-.12,-s*.15);raise(c,i,w);c.pucker=w},
 droop(P,u,c){const w=io(u,.4,.86),i=c.st.kiss?0:c.m,s=i?-1:1;P[SX]+=.1*w;P[CX]+=.14*w;P[NX]+=.4*w;P[BY]-=.02*w*c.k;H(c,i,0,s*.05,c.sy-.09*c.q,c.F+.27,-.12,-s*.15);H2(c,i,ease(u,.02,.45),0,s*.12,c.hip+.02,c.F+.12,1.5,0,0);raise(c,i,1-ease(u,.86,1));c.sad=w;hang(P,c,1-i)},
 two(P,u,c){const w=io(u,.12,.9),s=c.s;P[NZ]-=s*.05*w;P[NX]-=.04*w;H(c,c.m,0,s*(c.ax+.02),c.sy+.03,c.F+.12,-1.45,-s*.12,s*1.35);raise(c,c.m,w);elbow(c,c.m,s*.7,-1,-.2);c.fingers=w>.35?2:0},
 thumbdown(P,u,c){const w=io(u,.18,.85),s=c.s,b=.03*bump(u,.3,.45);P[NZ]+=s*.09*w;P[NX]-=.05*w;H(c,c.m,0,s*.1,c.sy-.1*c.q-b,c.F+.19,0,-s*.5,PI*.98*s);raise(c,c.m,w);elbow(c,c.m,s*1.4,.1,0);c.thumb=w},
 wipe(P,u,c,t){const w=io(u,.16,.86),s=c.s,a=t*8.5;P[SX]+=.05*w;H(c,c.m,0,s*.07+cos(a)*.085,c.sy+.07+sin(a)*.065,c.F+.22,-1.35,0,s*1.45);raise(c,c.m,w);elbow(c,c.m,s*1.2,-.6,0);P[NX]+=.03*w},
 /* two more the scenes ask for: hand meets hand, and a lung comes up */
 dap(P,u,c){const s=c.s,e=ease(u,0,.2)*(1-ease(u,.8,1)),a=bump(u,.1,.34),f=ease(u,.5,.6);P[CY]+=-s*.28*e;P[SX]+=.06*e;H(c,c.m,0,s*(.02+.14*a),c.sy-(.12-.12*a)*c.q,c.F+.3-.1*bump(u,.42,.58),lerp(-.25,0,f),-s*.2,lerp(0,s*1.3,f));raise(c,c.m,e);elbow(c,c.m,s*.9,-.8,-.2)},
 cough(P,u,c,t){const h=max(0,sin(u*TAU*3.5))*(1-u*.4),d=io(u,.12,.8),s=c.s;P[SX]+=(.34+.2*h)*d;P[CX]+=(.2+.16*h)*d;P[NX]+=(.1+.12*h)*d;P[BY]-=.05*d*c.k;H(c,c.m,1,s*.02,c.my-.03,c.mz+.055,-.25,-s*1.0,s*.4);raise(c,c.m,d);H(c,c.o,2,-s*(c.hw+.06),c.hip*.72,.14*c.k,.7,0,-s*1.2);raise(c,c.o,c.seated?0:d);c.cloud=h>.6&&u<.6?1:0;c.shut=1}};
const K=new Float32Array(43);
function oneKneeMix(P,c,e){K.set(P);oneKnee(K,c);for(let i=0;i<43;i++)P[i]+=(K[i]-P[i])*e}
export const LOOPS=Object.keys(LOOP),ONCES=Object.keys(ONCE);
export const TIMES={dab:3,torch:1.9,hatput:1.8,straighten:2.6,shrug:1.3,salute:1.5,stretch:2.6,laugh:2.4,kickit:.95,offer:3.4,droop:2,two:2.8,thumbdown:1.9,wipe:1.6,dap:1.5,cough:1.8,light:2.7};
/* these need the whole body: a seat does not hold them */
export const FULL={tend:1,lie:1,under:1,sleep:1,pushup:1,hatput:1,engine:1,kickit:1,pee:1,chop:1,sweep:1};
/* these go on while walking */
export const WALKS={sip:1,eat:1,carry:1,leash:1,guitar:1,count:1,knit:1,write:1,shrug:1,salute:1,laugh:1,two:1,thumbdown:1,offer:1,droop:1,wipe:1,dap:1,cough:1,dab:1,torch:1};
/* a gesture with something in the hand: the other hand makes it */
export const GEST={salute:1,two:1,thumbdown:1,wipe:1,dap:1,cough:1,shrug:1,stretch:1,laugh:1,count:1,hatput:1,straighten:1,kickit:1,pee:1,tired:1};
/* nothing in the hands for these */
const EMPTY={sleep:1,under:1,pushup:1,tend:1,hatput:1,straighten:1,tired:1,pee:1,knead:1,faint:1,dodge:1,pluck:1,build:1,throw:1,hurt:1,kneel:1};
/* what is where: [thing for both hands, main hand, other hand] */
export function slots(act,held,scout,o){o[0]=o[1]=o[2]=null;const s=held&&PROPS[held]&&PROPS[held][0];switch(act){
 case'write':case'lie':if(!scout){o[0]='book';o[1]='pencil'}return o;case'knit':o[0]='needles';return o;case'guitar':o[0]='guitar';return o;case'dab':o[1]='dabber';o[2]='rig';return o;case'torch':o[1]='torch';o[2]='rig';return o;
 case'sweep':o[1]='broom';return o;case'fish':o[1]=held==='pipe'?'piperod':'rod';return o;case'chop':o[1]=held==='pipe'?'pipe':'axe';return o;case'leash':o[1]='lead';return o;case'water':o[1]=held==='kettle'?'kettle':'can';return o;
 case'chart':o[1]=held==='marker'?'marker':null;return o;case'carry':if(!held){o[0]='crate';return o}break;case'eat':if(!held||s==='two'){o[1]='sandwich';return o}break;case'sip':if(!held||s==='two'){o[1]='mug';return o}break;case'serve':if(!s)return o;break;case'lean':return o}
 if(!held||!s||EMPTY[act])return o;if(s==='two')o[0]=held;else{o[1]=held==='mugs'?'mug':held;if(held==='mugs')o[2]='mug2'}return o}
/* how a held thing is carried when the hands have nothing else to do */
export function carry(P,c){const s=c.s,b=c.v>.1?sin(c.ph*TAU*2)*.008:0;switch(c.style){
 case'cup':if(c.baby)H(c,c.m,0,s*(c.ax+.07),c.sy-.2*c.q+b,.2,0,-s*.2);else H(c,c.m,0,s*(c.ax-.045+c.low*.05),c.sy-(.27-.17*c.low)*c.q+b,c.F+.09+c.low*.04);if(c.held==='mugs')H(c,c.o,0,-s*(c.ax-.045),c.sy-.28*c.q-b,c.F+.09);break;
 case'hang':c.hang=1;H(c,c.m,0,s*(c.ax+.055),c.sy-c.arm+.0,.05+.05*sin(c.ph*TAU)*min(1,c.v));elbow(c,c.m,s*.3,-.4,-1);break;
 case'shoulder':H(c,c.m,0,s*(c.ax+.01),c.sy-.2*c.q+b,c.F+.09,-.72,0,-s*.05);break;
 case'two':{const g=c.held==='guitar';if(g){thing(c,0,-.06,c.sy-.33*c.q,c.F+.065,0,0,0,1);H(c,1,3,.05,.02,.085,.25,.75,-1);H(c,0,3,.3,.1,.05,-.3,-.5,-1.1);break}const y=c.sy-(c.held==='crate'?.33:.3)*c.q,z=c.F+(c.held==='crate'?.2:c.held==='tray'?.21:c.held==='pie'?.17:.1);thing(c,0,0,y+b,z);const w=c.wide;for(const i of[0,1]){const q=i?-1:1;H(c,i,3,q*(w+.005),c.held==='crate'?-.03:-.015,-.05,.0,-q*.12,c.held==='crate'?0:-q*1.1);elbow(c,i,q*1,-.9,-.4)}}}}
/* sitting on something h up: thighs level, feet flat if they reach, swinging if they do not */
export function sit(P,c,t){const k=c.k,y=c.sh+.095*k,l1=c.l1,l2=c.l2,a=y-c.ank,b=sin(t*1.5+c.seed);P.fill(0);P[PL]=1;P[BY]=y-c.hip;P[BZ]=-.03*k;P[SX]=.03+c.st.stoop*.7+b*.006;P[CX]=.03+c.st.chest+b*.016;P[NX]=-.03+c.st.chin*.4-c.st.stoop*.4+b*.012;P[NZ]=sin(t*.4+c.seed)*.03;P[HX]=-.04;
 if(a>l2+.015){const w=sin(t*2.1+c.seed),v=sin(t*2.1+c.seed+2.2),d=a-l2;foot(P,FL,.02,d+.03*l2*(1-cos(w*.3))+.01,l1*.97+l2*.2*w*.55,-.12*w+.25,.1);foot(P,FR,.02,d+.01,l1*.97+l2*.2*v*.55,-.12*v+.25,.1)}
 else{const out=Math.sqrt(max(0,l2*l2-a*a)),z=min(l1*.95+out*.42,.95*Math.sqrt(max(.01,(l1+l2)*(l1+l2)-a*a)));foot(P,FL,.035,0,z-.03*k,0,.18);foot(P,FR,.035,0,z+.05*k,0,.2)}
 c.kz=max(l1*.62,c.F+.06);c.ky=y+.085*k;arm(P,AL,-.55,-.3,.16,.7);arm(P,AR,-.55,-.3,.16,.7);if(!c.st.hold)for(const i of[0,1]){const s=i?-1:1;H(c,i,2,s*(c.hw+.03),c.ky,c.kz,.05,-s*.15,s*1.5)}else H(c,0,2,c.hw+.03,c.ky,c.kz,.05,-.15,1.5);}
