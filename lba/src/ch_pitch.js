/* LBA characters, swarm two: pitch. Ours. Loaded after models.js, before arenas.js and view.js, so it can add to and override the tables and functions in models.js. */
/* =====================================================================
   THE DELIVERY (character swarm, thirty-eighth pass). All of this is ours.
   A pitch is four beats, and every pitcher does each in their own way:
     windup   G.meter 0..1 while it winds (anticipation). windupOf(c,t,p,m,G)
     delivery G.pt/.3 = d 0..1; the ball leaves the hand at d=1 (the snap). deliverOf(c,t,p,d,G)
     flight   G.pt in seconds: follow-through, an overshoot, a recovery into the fielding crouch. followOf(c,t,p,u,G)
     between  their own reset after a strike or a ball, and a tired arm their own way. resetOf / tiredOf
   The pitch they throw changes the throw: the heater is all effort, the floater is a lob, the hook and the screwball turn the wrist over, the sinker comes from lower, the changeup sells the heater and pulls the string, the signature is theirs alone.
   Shape of it: an archetype (the arm path) + parameters + a small flair function per character that puts the joke in.
   The ball leaves from G.S (.22, 1.5*sc, .75 in front of the rubber, a little to the glove side); the release poses reach for it. */
const _pw=zero(),_pr=zero(),_pf=zero(),_pq=zero(),_pt=zero();
const ppc=(a,b)=>{for(const n of PK)a[n]=b[n];return a},pmx=(a,b,k)=>{for(const n of PK)a[n]+=(b[n]-a[n])*k;return a},pzz=a=>{for(const n of PK)a[n]=0;return a};
const psmo=(a,b,x)=>{const u=x<=a?0:x>=b?1:(x-a)/(b-a);return u*u*(3-2*u)},poback=v=>{v=v<0?0:v>1?1:v;const w=v-1;return 1+2.7*w*w*w+1.7*w*w};
/* keyframes: K is a flat constant array [d0,v0,d1,v1,...]; smooth between keys. No allocation. */
function pkf(d,K){if(d<=K[0])return K[1];for(let i=2;i<K.length;i+=2)if(d<=K[i]){const a=K[i-2],u=(d-a)/(K[i]-a);return K[i-1]+(K[i+1]-K[i-1])*u*u*(3-2*u)}return K[K.length-1]}
/* the same, but the last segment accelerates (a whip) */
function pkfw(d,K){const n=K.length;if(d>K[n-4]){const a=K[n-4],u=(d-a)/(K[n-2]-a);return K[n-3]+(K[n-1]-K[n-3])*u*u}return pkf(d,K)}
const pwrap=(a,b)=>a-Math.round((a-b)/6.2832)*6.2832;
/* what is being thrown, and how tired the arm is. One object, filled in place. */
const PCX={k:'heat',sig:0,heat:0,lob:0,chg:0,brk:0,sink:0,tr:0,G:null,c:null};
function pctx(c,G){const k=G&&G.ptype||'heat';PCX.k=k;PCX.sig=k==='sig'?1:0;PCX.heat=k==='heat'?1:0;PCX.lob=k==='float'?1:0;PCX.chg=k==='change'?1:0;PCX.brk=k==='hook'?1:k==='screw'?-1:0;PCX.sink=k==='sink'?1:0;PCX.tr=G&&G.arm?G.arm(c):0;PCX.G=G||null;PCX.c=c;return PCX}
/* ---------- the arm paths ---------- */
const PKO={lL:[0,-1.6,.5,-.78,1,-.72],kL:[0,1.6,.45,.4,1,.32],lR:[0,.05,.5,.45,1,.6],kR:[0,.2,.5,.5,1,.55],bz:[0,0,.55,.26,1,.22],by:[0,-.02,.5,-.14,1,-.1],
 st:[0,-.2,.55,-.8,1,.72],sp:[0,-.25,.55,-.05,1,.28],aR:[0,-1.0,.3,1.0,.62,2.75,1,3.7],eR:[0,-1.5,.3,-.35,.62,-1.95,1,-.12],aL:[0,-1.0,.5,-1.7,1,-.55],eL:[0,-1.4,.5,-.25,1,-1.9],zL:[0,.1,.5,.2,1,.45]};
const PDA={
 /* over the top (and three-quarters with o.sl): down, back, up behind the head, and through */
 over(t,p,d,o,x){const st=(o.st||1)*(1+.18*x.heat-.35*x.lob-.15*x.tr),ef=(o.ef||1)*(1+.2*x.heat-.3*x.lob),sl=Math.min(1.1,(o.sl||0)+.4*x.sink+.2*(x.brk?1:0)+.35*x.tr),dq=o.q?(d<1?Math.floor(d*o.q)/o.q:1):d;
  p.lL=pkf(dq,PKO.lL)*st;p.kL=pkf(dq,PKO.kL);p.lR=pkf(dq,PKO.lR)*st;p.kR=pkf(dq,PKO.kR);p.bz=pkf(dq,PKO.bz)*st;p.by=pkf(dq,PKO.by)*st;p.st=pkfw(dq,PKO.st)*ef;p.sp=pkfw(dq,PKO.sp)*ef-.12*x.lob;
  /* the floater is let go out in front, soft; the changeup with the elbow still bent; the hook and the screwball with the wrist turned over */p.aR=pkfw(dq,PKO.aR)+.75*x.lob*psmo(.6,1,d);p.eR=pkfw(dq,PKO.eR)-(.45*x.chg+.4*x.lob)*psmo(.7,1,dq);p.zR=-.3-.95*sl+(.45+.1*ef)*psmo(.62,1,dq)-.25*(x.brk<0?1:0)*psmo(.7,1,dq);p.yR=x.brk*1.6*psmo(.7,1,dq);p.hd+=.12*x.brk*psmo(.7,1,dq);
  p.aL=pkf(dq,PKO.aL);p.eL=pkf(dq,PKO.eL);p.zL=pkf(dq,PKO.zL);p.hd=.22+.15*dq;p.hy=-p.st*.8;p.bx=-.12*(1-sl)*psmo(.6,1,dq)},
 /* sidearm: the arm goes out flat and sweeps round */
 side(t,p,d,o,x){PDA.over(t,p,d,o,x);const s=pkfw(d,PKSI.y);p.zR=-1.25+.25*x.lob+.5*psmo(.6,1,d);p.aR=pkf(d,PKSI.a);p.yR=s+x.brk*.5*psmo(.7,1,d);p.eR=pkf(d,PKSI.e)-.3*x.chg*psmo(.7,1,d);p.bx=.12*psmo(.4,1,d);p.st=pkfw(d,PKSI.st)*(o.ef||1)},
 /* from below: underhand and submarine (o.sp folds the body) */
 under(t,p,d,o,x){PDA.over(t,p,d,o,x);const f=o.sp||0;p.aR=pkfw(d,PKUN.a);p.eR=pkf(d,PKUN.e);p.zR=-.12+.2*psmo(.6,1,d);p.yR=x.brk*.8*psmo(.7,1,d);p.sp=f*psmo(0,.6,d)*(1-.45*psmo(.7,1,d))+.18*psmo(.6,1,d);p.by-=.12*f*psmo(0,.7,d);p.st*=.6},
 /* the windmill: the arm goes round o.n times forward and lets go coming up */
 wind(t,p,d,o,x){PDA.over(t,p,d,o,x);const n=o.n||1,a=d*d*(3-2*d)*.65+d*.35;p.aR=-a*(6.2832*n+2.1);p.eR=-.12;p.zR=-.18+.12*Math.sin(d*9);p.yR=0;p.st*=.55;p.sp=.15*psmo(.5,1,d)},
 /* straight-armed push from the ear */
 push(t,p,d,o,x){PDA.over(t,p,d,o,x);p.aR=pkfw(d,PKPU.a);p.eR=pkfw(d,PKPU.e);p.zR=pkf(d,PKPU.z);p.st=pkfw(d,PKPU.st)*(o.ef||1);p.yR=x.brk*.7*psmo(.7,1,d)},
 /* the dogs: from by the head, a snap of the whole body, like shaking a toy */
 flick(t,p,d,o,x){PDA.over(t,p,d,o,x);const sn=psmo(.55,1,d);p.aR=-2.55+.1*sn+.3*psmo(0,.5,d);p.eR=-2.3+2.15*sn*sn;p.zR=-.25+.45*sn;p.by=-.18*psmo(0,.5,d)+.12*sn;p.sp=.15+.2*sn;p.hd=.2+.35*sn;p.hy=-.25*sn;p.st=-.35*psmo(0,.55,d)+.6*sn;p.yR=x.brk*.6*sn},
 /* both hands: o.from 'knee' (granny), 'head' (overhead); the left hand mirrors */
 two(t,p,d,o,x){PDA.over(t,p,d,o,x);const g=o.from==='knee',sn=psmo(.45,1,d),a=g?pkf(d,PKTK.a):pkfw(d,PKTH.a),e=g?pkf(d,PKTK.e):pkfw(d,PKTH.e);p.aR=p.aL=a;p.eR=p.eL=e;p.zR=-.1;p.zL=.1;p.yR=x.brk*.6*sn;p.st=0;p.hy=0;
  if(g){p.sp=.85*(1-sn)+.1;p.by=-.18*(1-sn)-.02;p.lL=p.lR=-.75*(1-sn)-.1;p.kL=p.kR=1.1*(1-sn)+.2;p.bz=.18*sn;p.oL=.3*(1-sn);p.oR=-.3*(1-sn)}else{p.sp=-.3*(1-sn)+.32*sn}},
 /* the hammer and the stamp: up over the head with o.two hands, and down through */
 chop(t,p,d,o,x){PDA.over(t,p,d,o,x);const sn=psmo(.5,1,d);p.aR=pkfw(d,PKCH.a);p.eR=pkfw(d,PKCH.e);p.zR=-.12;p.sp=-.4*psmo(0,.5,d)*(1-sn)+.4*sn;if(o.two){p.aL=p.aR;p.eL=p.eR;p.zL=.12}p.st*=.4;p.hy*=.4;p.yR=x.brk*.6*sn},
 /* the big slow ones: rock back on the heels, then the whole body heaves it from low */
 heave(t,p,d,o,x){PDA.over(t,p,d,o,x);const sn=psmo(.6,1,d),bk=psmo(0,.55,d)*(1-sn);p.aR=1.05*bk-2.55*sn+.1;p.eR=-.25-.1*sn;p.zR=-.25+.35*sn;p.sp=-.35*bk+.2*sn;p.by=-.06-.1*bk+.04*sn;p.bz=-.12*bk+.15*sn;p.st=-.55*bk+.5*sn;p.hy=-p.st*.7;
  if(o.two){p.aL=p.aR;p.eL=p.eR;p.zL=.25;p.zR=-.25}},
 /* the ones who float: the arm goes round in a loop it never stops, and lets go on the way up */
 float(t,p,d,o,x){pzz(p);const lp=t*(o.ls||5)+d*6.2832*(o.n||1);p.by=.22+Math.sin(t*2)*.03;p.aR=-2.0+Math.sin(lp)*.9*(1-psmo(.8,1,d));p.eR=-.4-.4*Math.cos(lp)*(1-psmo(.8,1,d));p.zR=-.2+.3*psmo(.6,1,d);p.yR=x.brk*.6*psmo(.7,1,d);
  p.aL=-.4;p.zL=1.1;p.eL=-.3;p.sp=.12+.3*psmo(.7,1,d);p.st=.4*psmo(.6,1,d);p.bz=.18*psmo(.5,1,d);p.lL=p.lR=.15;p.kL=p.kR=.3;p.hd=.2}};
const PKSI={y:[0,-.4,.5,-1.45,1,1.15],a:[0,-.6,.5,-.35,1,-1.55],e:[0,-1.2,.5,-.4,1,-.15],st:[0,-.2,.55,-.95,1,.95]};
const PKUN={a:[0,-.8,.25,.3,.6,1.25,1,-2.1],e:[0,-1.3,.4,-.2,1,-.15]};
const PKPU={a:[0,-1.0,.5,-1.25,1,-2.5],e:[0,-1.5,.5,-2.5,1,-.05],z:[0,.0,.5,-.35,1,.2],st:[0,-.2,.5,-.7,1,.6]};
const PKTK={a:[0,-.3,.4,.5,1,-1.95],e:[0,-.6,.4,-.1,1,-.15]},PKTH={a:[0,-1.4,.45,-3.35,1,-2.05],e:[0,-1.0,.45,-1.6,1,-.1]};
const PKCH={a:[0,-1.5,.5,-3.4,1,-2.45],e:[0,-1.0,.5,-1.5,1,-.12]};
/* ---------- the follow-through: where each path ends up, deep in the finish ---------- */
const PFA={
 over(t,p,o,x){const ef=(o.ef||1)*(1+.25*x.heat-.5*x.lob-.3*x.chg),st=o.st||1;/* heater all the way through; floater held out front like a wave goodbye; changeup pulls the shade straight down; sinker finishes by the shin; screwball out to the arm side */p.aR=6.75-1.95*x.lob-.35*x.chg+.4*x.sink;p.eR=-.35-.5*x.lob;p.zR=.55-.4*(o.sl||0)-.3*x.sink-.9*(x.brk<0?1:0)-.4*x.chg;p.yR=x.brk*1.6;p.sp=.35+.3*ef+.2*x.tr;p.st=.55+.4*ef;p.bz=.32*st+.08*x.heat;p.by=-.17-.05*x.heat-.04*x.sink;
  p.lL=-.62*st;p.kL=.45;p.lR=.45+.45*ef;p.kR=.8+.35*x.heat;p.aL=.25;p.eL=-1.3;p.zL=.35;p.hd=-.25;p.hy=-.4;p.bx=-.1},
 side(t,p,o,x){PFA.over(t,p,o,x);p.zR=-.7;p.yR=2.0+x.brk*.5;p.aR=-.3;p.eR=-.6;p.st=1.1*(o.ef||1);p.sp=.45},
 under(t,p,o,x){PFA.over(t,p,o,x);p.aR=-2.5+.25*x.heat;p.eR=-.25;p.zR=.25;p.sp=.15+.3*(o.sp||0);p.lR=.5;p.st=.5;p.hd=-.1},
 wind(t,p,o,x){PFA.over(t,p,o,x);p.aR=-(6.2832*(o.n||1))-2.55;p.eR=-.2;p.zR=-.1;p.sp=.35;p.st=.5},
 push(t,p,o,x){PFA.over(t,p,o,x);p.aR=-1.75;p.eR=-.05;p.zR=.25;p.sp=.35;p.st=.75;p.lR=.65},
 flick(t,p,o,x){PFA.over(t,p,o,x);p.aR=-1.0;p.eR=-.3;p.zR=.4;p.sp=.75;p.by=-.26;p.bz=.48;p.lR=1.3;p.kR=1.2;p.hd=-.35},
 two(t,p,o,x){PFA.over(t,p,o,x);p.aR=p.aL=o.from==='knee'?-2.6:-1.2;p.eR=p.eL=-.2;p.zR=-.1;p.zL=.1;p.st=0;p.hy=0;p.sp=o.from==='knee'?-.05:.6;p.lR=.4;p.bx=0},
 chop(t,p,o,x){PFA.over(t,p,o,x);p.aR=-.25;p.eR=-.3;p.zR=.15;p.sp=.85;if(o.two){p.aL=p.aR;p.eL=p.eR;p.zL=-.15}p.st=.3},
 heave(t,p,o,x){PFA.over(t,p,o,x);p.aR=-2.3;p.eR=-.3;p.zR=-.1;p.sp=.55;p.by=-.24;p.lR=.35;p.kR=.6;if(o.two){p.aL=p.aR;p.eL=p.eR;p.zL=.15}},
 float(t,p,o,x){PDA.float(t,p,1,o,x);p.aR=-2.6+Math.sin(t*(o.ls||5))*.5;p.sp=.3;p.bz=.12}};
/* ---------- who throws how. a: the path; o: its settings (st stride, ef effort, sl slot 0 over the top to 1 side, n turns, q clicks, sp fold); hold: how long the finish is held ---------- */
const PDEL={
 will:{a:'push',o:{st:.9}},zeke:{a:'over',o:{ef:1.25,st:1.05}},erin:{a:'side',o:{st:.75,ef:.8},hold:.05},june:{a:'side',o:{ef:1.2,st:.9}},
 marcus:{a:'over',o:{ef:1.3,st:1.2}},brick:{a:'wind',o:{n:2,st:1.1}},louie:{a:'flick',o:{st:.8}},beef:{a:'flick',o:{st:.6,ef:.8}},
 bottie:{a:'over',o:{q:6,ef:.9}},cache:{a:'over',o:{q:5,sl:.3}},bibi:{a:'over',o:{ef:.8,st:.8},hold:.08},glenn:{a:'under',o:{st:.7}},
 mama:{a:'under',o:{st:.7,sp:.1}},trish:{a:'side',o:{ef:1.15}},corbin:{a:'over',o:{sl:.25},hold:.05},desmond:{a:'push',o:{st:.8,ef:.8}},
 derek:{a:'side',o:{ef:.7,st:.7}},gary:{a:'under',o:{ef:.5,st:.5}},gasguy:{a:'over',o:{ef:1.2}},vern:{a:'side',o:{ef:.55,st:.5}},
 nexx:{a:'over',o:{sl:.3}},volt:{a:'over',o:{sl:.15,ef:1.1}},ranger:{a:'over',o:{st:1.15}},hank:{a:'chop',o:{st:1}},
 thorn:{a:'heave',o:{two:1,st:.7}},merv:{a:'heave',o:{st:.6}},gvir:{a:'over',o:{ef:1.3,st:1.1}},todd:{a:'push',o:{ef:.6,st:.6}},
 elder:{a:'under',o:{st:.45,ef:.6,sp:.25}},pappy:{a:'two',o:{from:'knee',st:.4}},oracle:{a:'over',o:{q:12,sl:.2,ef:.8}},mort:{a:'over',o:{ef:.8}},
 kael:{a:'over',o:{ef:1.35,st:1.25}},edric:{a:'chop',o:{st:.8}},bobbys:{a:'over',o:{sl:.2}},ratchet:{a:'over',o:{sl:.35}},
 byron:{a:'over',o:{ef:.55,st:.35},hold:.12},kyron:{a:'chop',o:{two:1,st:.8}},ruby:{a:'two',o:{from:'head',st:.5}},saphhy:{a:'two',o:{from:'knee',st:.35}},
 algo:{a:'float',o:{ls:5,n:1}},feed:{a:'float',o:{ls:7,n:1}}};
const pdOf=c=>PDEL[c.id]||PDEL.zeke;
/* ---------- bits the flair is made of ---------- */
const PBT={
 kissR(p,k){p.aR+=(-1.75-p.aR)*k;p.eR+=(-2.5-p.eR)*k;p.zR+=(.3-p.zR)*k;p.yR*=1-k},
 phoneL(p,k){p.aL+=(-1.75-p.aL)*k;p.eL+=(-.95-p.eL)*k;p.zL+=(-.12-p.zL)*k},
 pointL(p,k){p.aL+=(-1.6-p.aL)*k;p.eL+=(-.05-p.eL)*k;p.zL+=(-.05-p.zL)*k},
 palmL(p,k){p.aL+=(-1.95-p.aL)*k;p.eL+=(-.9-p.eL)*k;p.zL+=(.15-p.zL)*k},
 babyL(p,k){p.aL+=(-.45-p.aL)*k;p.eL+=(-1.75-p.eL)*k;p.zL+=(.05-p.zL)*k},
 hipL(p,k){p.aL+=(.3-p.aL)*k;p.eL+=(-1.6-p.eL)*k;p.zL+=(.78-p.zL)*k},
 backL(p,k){p.aL+=(.75-p.aL)*k;p.eL+=(-1.5-p.eL)*k;p.zL+=(-.2-p.zL)*k},
 earL(p,k){p.aL+=(-2.3-p.aL)*k;p.eL+=(-2.4-p.eL)*k;p.zL+=(.55-p.zL)*k;p.hy+=.35*k},
 faceL(p,k){p.aL+=(-1.55-p.aL)*k;p.eL+=(-2.2-p.eL)*k;p.zL+=(-.25-p.zL)*k;p.hd+=(.3-p.hd)*k},
 waveL(p,k,t){p.aL+=(-2.65-p.aL)*k;p.zL+=(.45-p.zL)*k;p.eL+=(-.45+Math.sin(t*9)*.4-p.eL)*k},
 fold(p,k){p.aL+=(-.75-p.aL)*k;p.aR+=(-.75-p.aR)*k;p.eL+=(-1.75-p.eL)*k;p.eR+=(-1.75-p.eR)*k;p.zL+=(-.55-p.zL)*k;p.zR+=(.55-p.zR)*k;p.yR*=1-k},
 knees(p,k){p.sp+=(.7-p.sp)*k;p.aL+=(-.5-p.aL)*k;p.aR+=(-.5-p.aR)*k;p.eL+=(-.2-p.eL)*k;p.eR+=(-.2-p.eR)*k;p.kL+=(.45-p.kL)*k;p.kR+=(.45-p.kR)*k;p.lL+=(-.3-p.lL)*k;p.lR+=(-.3-p.lR)*k;p.by+=(-.1-p.by)*k;p.hd+=(-.2-p.hd)*k},
 dab(p,k){p.aR+=(-1.5-p.aR)*k;p.eR+=(-2.3-p.eR)*k;p.zR+=(.35-p.zR)*k;p.aL+=(-2.2-p.aL)*k;p.zL+=(1.1-p.zL)*k;p.eL+=(-.1-p.eL)*k;p.hd+=(.55-p.hd)*k;p.hy+=(-.6-p.hy)*k;p.yR*=1-k},
 armsUp(p,k){p.aL+=(-2.9-p.aL)*k;p.aR+=(-2.9-p.aR)*k;p.eL+=(-.3-p.eL)*k;p.eR+=(-.3-p.eR)*k;p.zL+=(.3-p.zL)*k;p.zR+=(-.3-p.zR)*k},
 /* hammer down hard on a beat: pose a quantised copy of itself */
 tick(v,n){return Math.floor(v*n)/n}};
/* ---------- their own flair: ph 'w' windup (u = meter), 'd' delivery (u = d), 'f' follow (u = seconds), 'r' between pitches (u = seconds), 'z' tired (u = how tired, 0..1) ---------- */
const PFL={
 /* WILL: types it, looks both ways for bugs, and pushes it to main. The finish is held like a man waiting for the build. MAZEL TOV LASER: points the whole left arm at you and fires along it. */
 will(t,p,ph,u,x){if(ph==='w'){/* hunched over it, typing, then straight up and the arm back by the ear: enter */const k=psmo(0,.35,u)*(1-psmo(.72,.92,u)),c=psmo(.72,.95,u);for(const n of PK)p[n]*=1-k;p.sp+=.5*k;p.hd+=.45*k;p.by-=.05*k;p.kL+=.25*k;p.kR+=.25*k;p.lL-=.2*k;p.lR-=.2*k;p.aR+=(-.8-p.aR)*k;p.aL+=(-.8-p.aL)*k;p.eR+=(-1.5+Math.sin(t*26)*.2-p.eR)*k;p.eL+=(-1.5-Math.sin(t*26)*.2-p.eL)*k;p.zR+=(.28-p.zR)*k;p.zL+=(-.28-p.zL)*k;p.hy+=Math.sin(t*3)*.3*k;p.aR+=(-1.3-p.aR)*c;p.eR+=(-2.4-p.eR)*c;p.zR+=(-.3-p.zR)*c;if(x.sig)PBT.pointL(p,psmo(.6,.9,u))}
  else if(ph==='d'){if(x.sig)PBT.pointL(p,1);else PBT.phoneL(p,.6*psmo(.3,1,u))}
  else if(ph==='f'){if(x.sig){PBT.pointL(p,1-psmo(.4,.6,u));if(u<.3){p.aR=-1.9;p.eR=-.05;p.zR=.2}}else{const k=psmo(.04,.12,u)*(1-psmo(.45,.6,u));PBT.phoneL(p,k);p.hd+=(.45-p.hd)*k*.8}}
  else if(ph==='r'){const k=psmo(.2,.5,u)*(1-psmo(1.3,1.6,u));p.aL+=(-.8-p.aL)*k;p.eL+=(-1.5-p.eL)*k;p.aR+=(-.85-p.aR)*k;p.eR+=(-1.3+Math.sin(t*24)*.2-p.eR)*k;p.hd+=(.35-p.hd)*k}
  else if(ph==='z'){p.aL=-1.6*u;p.eL=-2.3*u;p.zL=-.3*u;p.hd+=.1*u}},
 /* ZEKE: the same, but it ships broken: the arm goes through too hard, he glitches, and he falls off the mound and calls it a feature. SHIP IT: two hands, slammed down like ENTER. */
 zeke(t,p,ph,u,x){if(ph==='w'){if(u>.5)p.bx+=(Math.sin(t*61)>.6?.05:0)*u}
  else if(ph==='d'){if(x.sig){const s=psmo(.45,1,u);p.aL=p.aR=-3.3+1.3*s;p.eL=p.eR=-1.4+1.3*s;p.zL=.1;p.zR=-.1}if(Math.sin(t*53)>.75)p.hy+=.4}
  else if(ph==='f'){const k=psmo(.05,.2,u)*(1-psmo(.4,.6,u));p.bx+=-.32*k;p.lL+=(-1.1-p.lL)*k;p.kL+=(1.4-p.kL)*k;p.by+=.08*Math.abs(Math.sin(u*25))*k;const s=psmo(.35,.45,u)*(1-psmo(.62,.75,u));p.zL+=(.8-p.zL)*s;p.zR+=(-.8-p.zR)*s;p.eL+=(-1.5-p.eL)*s;p.eR+=(-1.5-p.eR)*s;p.aL+=(-.5-p.aL)*s;p.aR+=(-.5-p.aR)*s}
  else if(ph==='r'){const k=psmo(.1,.3,u)*(1-psmo(1.2,1.5,u));p.aR+=(-.9-p.aR)*k;p.eR+=(-1.5-p.eR)*k;p.aL+=(-.9-p.aL)*k;p.eL+=(-1.5+(Math.sin(t*40)>0?.25:0)-p.eL)*k;p.hd+=.3*k}
  else if(ph==='z'){if(Math.sin(t*1.3)>.8){p.aL=p.aR=0;p.eL=p.eR=0;p.zL=.05;p.zR=-.05;p.hd=-.2;p.hy=0}}},
 /* ERIN: nice and steady. Scatters it like seed, holds the finish, tidies the apron. TOWEL WHIP: one more crack of the wrist on the way through. */
 erin(t,p,ph,u,x){if(ph==='w'){p.sp-=.05*u}else if(ph==='d'){if(x.sig){p.yR+=.8*Math.sin(u*Math.PI)*u;p.eR+=-.6*Math.sin(u*Math.PI*2)}}
  else if(ph==='f'){const k=psmo(.25,.4,u)*(1-psmo(.6,.8,u));p.aR+=(-.55-p.aR)*k;p.aL+=(-.55-p.aL)*k;p.eR+=(-.6+Math.sin(t*14)*.25-p.eR)*k;p.eL+=(-.6-Math.sin(t*14)*.25-p.eL)*k;p.zR+=(.35-p.zR)*k;p.zL+=(-.35-p.zL)*k;p.yR*=1-k;p.hd+=(.45-p.hd)*k}
  else if(ph==='r'){const k=psmo(.15,.4,u)*(1-psmo(1.2,1.5,u)),s=Math.sin(t*5);p.lR+=(-.35+.3*s-p.lR)*k;p.oR+=(-.25*Math.max(0,s)-p.oR)*k;p.hd+=(.6-p.hd)*k;p.sp+=.12*k}
  else if(ph==='z'){PBT.backL(p,u);p.sp-=.1*u}},
 /* JUNE: SERVICE! The skillet flip in the windup, a forehand smash, and she wipes her hands on the apron. GO WATER YOURSELF: flipped up out of the pan. */
 june(t,p,ph,u,x){if(ph==='w'){const k=psmo(.1,.5,u)*(1-psmo(.75,.95,u));p.aR+=(-1.2+Math.abs(Math.sin(t*9))*-.6-p.aR)*k;p.eR+=(-1.3-p.eR)*k;p.zR+=(-.1-p.zR)*k}
  else if(ph==='d'){if(x.sig){const s=psmo(.5,1,u);p.zR=-.2;p.yR=0;p.aR=.3-2.4*s;p.eR=-1.6+1.4*s}}
  else if(ph==='f'){const k=psmo(.2,.35,u)*(1-psmo(.6,.8,u)),w=Math.sin(t*16)*.2;p.aR+=(-.4-p.aR)*k;p.aL+=(-.4-p.aL)*k;p.eR+=(-.5+w-p.eR)*k;p.eL+=(-.5-w-p.eL)*k;p.zR+=(.4-p.zR)*k;p.zL+=(-.4-p.zL)*k;p.yR*=1-k}
  else if(ph==='r'){const k=psmo(.2,.4,u)*(1-psmo(1.2,1.5,u));p.aR+=(-1.9-p.aR)*k;p.eR+=(-1.2-p.eR)*k;p.zR+=(.25-p.zR)*k;p.hd+=(.1-p.hd)*k;p.eR+=Math.sin(t*30)*.06*k}
  else if(ph==='z'){PBT.fold(p,u);p.bx+=Math.sin(t*40)*.012*u}},
 /* MARCUS: ALL GAS. The biggest stride on the floor and he lands in a dab. DAB CLOUD: the dab comes first, up in the windup, and the pitch comes out of it. */
 marcus(t,p,ph,u,x){if(ph==='w'){if(x.sig)PBT.dab(p,psmo(.4,.8,u))}else if(ph==='d'){if(x.sig)PBT.dab(p,1-psmo(0,.4,u))}
  else if(ph==='f'){const k=psmo(.12,.28,u)*(1-psmo(.55,.7,u));PBT.dab(p,k*(x.sig?1:.85))}
  else if(ph==='r'){if(x.G&&x.G.lastStrike){const k=Math.sin(psmo(.1,1.2,u)*Math.PI);PBT.dab(p,k)}}
  else if(ph==='z'){PBT.knees(p,u*.8);if(Math.sin(t*.9)>.5){p.aR=-2.6*u;p.eR=-.3;p.zR=-.2}}},
 /* BRICK: ALL GAS, BRO, round and round, softball style, and pumps both fists. RIP A DAB: one more time round, and the dab. */
 brick(t,p,ph,u,x){if(ph==='w'){p.bx+=Math.sin(t*5)*.06*u}else if(ph==='d'){if(x.sig)p.aR-=6.2832*psmo(0,1,u)}
  else if(ph==='f'){if(x.sig){PBT.dab(p,psmo(.1,.25,u)*(1-psmo(.55,.7,u)))}else{const k=psmo(.12,.22,u)*(1-psmo(.5,.65,u)),s=Math.sin(u*40);p.aL+=(-1.9+s*.5-p.aL)*k;p.aR+=(-1.9-s*.5-p.aR)*k;p.eL+=(-2.2-p.eL)*k;p.eR+=(-2.2-p.eR)*k;p.zL+=(.4-p.zL)*k;p.zR+=(-.4-p.zR)*k}}
  else if(ph==='r'){if(x.G&&x.G.lastStrike){const k=Math.sin(psmo(.1,1.2,u)*Math.PI);PBT.dab(p,k)}}
  else if(ph==='z'){PBT.knees(p,u);p.by+=Math.sin(t*3)*.02*u}},
 /* LOUIE: fetch. Crouched, tail going, the head wags, and the whole dog snaps it out and pounces after it, then the play bow. ZOOM ZOOM ZOOM: all the way round first. */
 louie(t,p,ph,u,x){if(ph==='w'){const k=psmo(0,.6,u);p.by-=.1*k;p.sp+=.25*k;p.hd+=Math.sin(t*16)*.12*k;if(x.sig)p.bt=6.2832*psmo(.2,.95,u)}
  else if(ph==='d'){if(x.sig)p.bt=6.2832*(1+psmo(0,.55,u))}
  else if(ph==='f'){const k=psmo(.28,.42,u)*(1-psmo(.62,.8,u));p.sp+=(.9-p.sp)*k;p.aL+=(-1.6-p.aL)*k;p.aR+=(-1.6-p.aR)*k;p.eL+=(-.1-p.eL)*k;p.eR+=(-.1-p.eR)*k;p.by+=(-.28-p.by)*k;p.lL+=(-.9-p.lL)*k;p.kL+=(1.6-p.kL)*k;p.hd+=(-.5-p.hd)*k}
  else if(ph==='r'){const k=psmo(.2,.4,u)*(1-psmo(1.1,1.4,u));p.aR+=(-2.4-p.aR)*k;p.eR+=(-2.4+Math.sin(t*30)*.35-p.eR)*k;p.zR+=(-.5-p.zR)*k;p.hd+=(-.2-p.hd)*k;p.hy+=.4*k}
  else if(ph==='z'){p.by+=Math.abs(Math.sin(t*14))*.025*u;p.sp+=.2*u;p.hd-=.3*u}},
 /* BEEF: the same throw from a dog four times as heavy: lower, slower, and the body check after it, then he sits. ZOOMIES: round he goes too, heavier. */
 beef(t,p,ph,u,x){if(ph==='w'){p.by-=.06*u;p.oL+=.2*u;p.oR-=.2*u;if(x.sig)p.bt=6.2832*psmo(.1,.95,u)}else if(ph==='d'){if(x.sig)p.bt=6.2832*(1+psmo(0,.6,u))}
  else if(ph==='f'){const k=psmo(.25,.4,u)*(1-psmo(.75,.9,u));p.by+=(-.32-p.by)*k;p.lL+=(-1.4-p.lL)*k;p.lR+=(-1.4-p.lR)*k;p.kL+=(1.9-p.kL)*k;p.kR+=(1.9-p.kR)*k;p.sp+=(-.1-p.sp)*k;p.bz*=1-k*.5;p.hd+=(.1-p.hd)*k}
  else if(ph==='r'){const k=psmo(.2,.4,u)*(1-psmo(1.1,1.4,u));p.sp+=(.55-p.sp)*k;p.hd+=(.6+Math.sin(t*20)*.08-p.hd)*k;p.hy+=Math.sin(t*3)*.4*k}
  else if(ph==='z'){p.by-=.12*u;p.kL+=.5*u;p.kR+=.5*u;p.lL-=.4*u;p.lR-=.4*u;p.hd+=Math.abs(Math.sin(t*12))*.06*u}},
 /* LIL BOTTIE: the arm is a machine, it goes in clicks (six of them), and stops dead. CLANKER GUNS: both arms come up level and recoil. */
 bottie(t,p,ph,u,x){if(ph==='w'){p.hy=Math.round(Math.sin(t*5))*.6*u}else if(ph==='d'){if(x.sig){const s=PBT.tick(u,4);p.aL=-1.57;p.eL=0;p.zL=0;p.aR=-1.0-.57*s;p.eR=-.5+.5*s}}
  else if(ph==='f'){const q=PBT.tick(Math.min(1,u/.5),5);p.hy=q<.6?0:Math.round(Math.sin(t*6))*.4;if(x.sig&&u<.3){p.aL=p.aR=-1.57+.25*Math.abs(Math.sin(u*40));p.eL=p.eR=0}}
  else if(ph==='r'){const k=psmo(.1,.3,u)*(1-psmo(1.2,1.4,u));p.hy+=Math.round(Math.sin(t*4))*.7*k;p.aR+=(-1.3-p.aR)*k;p.eR+=(-1.57-p.eR)*k}
  else if(ph==='z'){p.sp+=.25*u;p.hd+=.45*u;p.aL+=.15*u;p.aR+=.15*u;if(Math.sin(t*7.3)>.92){p.hy+=.5;p.bx+=.04}}},
 /* LIL CACHE: on the beat, five clicks, and drops the mic: the arm falls dead to the side and he points. BZZT: freezes, glitches, then goes. */
 cache(t,p,ph,u,x){if(ph==='w'){p.by+=Math.abs(Math.sin(t*8))*.03*u}else if(ph==='d'){if(x.sig&&u<.6){p.bx+=Math.sin(t*90)*.05;p.hy+=Math.sin(t*70)*.5}}
  else if(ph==='f'){const k=psmo(.18,.22,u);p.aR+=(.05-p.aR)*k;p.eR+=(-.05-p.eR)*k;p.zR+=(-.1-p.zR)*k;const s=psmo(.3,.45,u)*(1-psmo(.7,.85,u));PBT.pointL(p,s);p.by+=Math.abs(Math.sin(t*8))*.03*s}
  else if(ph==='r'){const k=psmo(.1,.3,u)*(1-psmo(1.2,1.5,u));p.by+=Math.abs(Math.sin(t*8))*.04*k;p.aR+=(-1.6-p.aR)*k;p.eR+=(-2.2-p.eR)*k;p.hd+=Math.abs(Math.sin(t*8))*.2*k}
  else if(ph==='z'){if(Math.sin(t*5.1)>.9){p.hy+=.6;p.sp+=.2}p.hd+=.3*u}},
 /* KING BIBI: chin all the way up, a throw from a long way above it all, and the wave to the room after. RED LINE: draws one across the floor with the free arm first. */
 bibi(t,p,ph,u,x){if(ph==='w'){p.hd-=.2*u;if(x.sig){const k=psmo(.3,.9,u);PBT.pointL(p,k);p.zL+=Math.sin(u*9)*.9*k}}
  else if(ph==='d'){p.hd=-.15}
  else if(ph==='f'){const k=psmo(.15,.3,u)*(1-psmo(.65,.8,u));PBT.waveL(p,k,t);p.hd+=(-.25-p.hd)*k;p.sp+=(.05-p.sp)*k*.7}
  else if(ph==='r'){const k=psmo(.2,.4,u)*(1-psmo(1.2,1.5,u));p.hd+=(-.35-p.hd)*k;p.aR+=(-.4-p.aR)*k;p.zR+=(.6-p.zR)*k;p.eR+=(-1.6-p.eR)*k}
  else if(ph==='z'){p.hd-=.2*u;p.aR=-2.3*u;p.eR=-2.2*u;p.zR=.2*u}},
 /* MAYOR GLENN: the ribbon cutting, snip snip with both hands, an underhand toss, then the photo op: turned to the room, thumbs up. TEMPORARILY: stops halfway, for a while, then finishes. */
 glenn(t,p,ph,u,x){if(ph==='w'){const k=psmo(.3,.6,u)*(1-psmo(.85,1,u)),s=Math.abs(Math.sin(t*12));p.aL+=(-1.4-p.aL)*k;p.aR+=(-1.4-p.aR)*k;p.eL+=(-.4-p.eL)*k;p.eR+=(-.4-p.eR)*k;p.zL+=(-.2+.35*s-p.zL)*k;p.zR+=(.2-.35*s-p.zR)*k}
  else if(ph==='d'){}
  else if(ph==='f'){const k=psmo(.18,.32,u)*(1-psmo(.62,.8,u));p.hy+=(1.0-p.hy)*k;p.aL+=(-1.4-p.aL)*k;p.eL+=(-1.9-p.eL)*k;p.zL+=(.2-p.zL)*k;p.hd+=(-.1-p.hd)*k;p.sp+=(0-p.sp)*k}
  else if(ph==='r'){const k=psmo(.2,.4,u)*(1-psmo(1.2,1.5,u));PBT.waveL(p,k,t);p.hy+=Math.sin(t*1.5)*.7*k}
  else if(ph==='z'){p.aR=-1.7*u;p.eR=-2.5*u;p.zR=.4*u;p.hy+=Math.sin(t*9)*.08*u}},
 /* MAMA: the baby on the hip the whole time, nods off halfway up, and lobs it like a bottle. After it: bounces the baby. BOTTLE TOSS: over the shoulder, without looking, which is how she does everything now. */
 mama(t,p,ph,u,x){if(ph==='w'){PBT.babyL(p,1);p.hd-=.3*u*Math.max(0,Math.sin(t*1.5))}
  else if(ph==='d'){PBT.babyL(p,1);if(x.sig){p.hy=.9;p.aR=pkfw(u,PKTH.a);p.eR=pkfw(u,PKTH.e)}}
  else if(ph==='f'){PBT.babyL(p,1);const k=psmo(.2,.4,u);p.by+=Math.abs(Math.sin(t*6))*.04*k;p.bx+=Math.sin(t*3)*.05*k;if(x.sig)p.hy+=(.6-p.hy)*(1-k)}
  else if(ph==='r'){PBT.babyL(p,1);p.by+=Math.abs(Math.sin(t*5))*.03;const y=Math.max(0,Math.sin(t*.9));p.aR+=(-1.9*y-p.aR)*.7;p.eR+=(-2.1*y-p.eR)*.7;p.hd+=.3*y}
  else if(ph==='z'){PBT.babyL(p,1);p.hd+=.5*u*Math.max(0,Math.sin(t*.7));p.sp+=.15*u}},
 /* TRISH: the car seat on the hip, and a throw that snaps. FEAR HER. Then the finger: one. SNACKS: chucked into the back without turning round. */
 trish(t,p,ph,u,x){if(ph==='w'){PBT.babyL(p,.85);p.st+=Math.sin(t*18)*.03*u}
  else if(ph==='d'){PBT.babyL(p,.85);if(x.sig)p.hy=1.1}
  else if(ph==='f'){const k=psmo(.12,.25,u)*(1-psmo(.65,.82,u));p.aR+=(-1.65-p.aR)*k;p.eR+=(-.05-p.eR)*k;p.zR+=(.15-p.zR)*k;p.yR*=1-k;p.hd+=(-.1-p.hd)*k;PBT.babyL(p,.85);if(x.sig)p.hy+=(1.1-p.hy)*(1-k)}
  else if(ph==='r'){PBT.babyL(p,.85);const k=psmo(.2,.4,u)*(1-psmo(1.2,1.5,u)),c=Math.floor(t*2)%3;p.aR+=(-1.5-p.aR)*k;p.eR+=(-.2-c*.5-p.eR)*k}
  else if(ph==='z'){PBT.babyL(p,.85);p.hd-=.2*u;p.sp-=.1*u}},
 /* CORBIN: turns his back, looks over the shoulder, kisses the ball at the top, and blows one after it. CAN I GET A KISS: the whole pitch is a blown kiss. */
 corbin(t,p,ph,u,x){if(ph==='w'){const k=psmo(.62,.85,u)*(1-psmo(.95,1,u));PBT.kissR(p,k)}
  else if(ph==='d'){if(x.sig){const s=psmo(.5,1,u);PBT.kissR(p,1-s);p.aR+=(-1.9-p.aR)*s;p.eR+=(-.2-p.eR)*s;p.sp*=.5;p.st*=.6}}
  else if(ph==='f'){const a=psmo(.14,.24,u)*(1-psmo(.3,.42,u)),b=psmo(.3,.42,u)*(1-psmo(.62,.8,u));PBT.kissR(p,a);p.aR+=(-1.95-p.aR)*b;p.eR+=(-.3-p.eR)*b;p.zR+=(.1-p.zR)*b;p.yR*=1-b;p.hd+=(-.1-p.hd)*(a+b);p.sp+=(.1-p.sp)*(a+b)*.8;p.hy+=(-.2-p.hy)*(a+b)}
  else if(ph==='r'){const k=psmo(.2,.4,u)*(1-psmo(1.2,1.5,u));PBT.kissR(p,k*Math.max(0,Math.sin(t*3)));p.hy+=.5*k}
  else if(ph==='z'){p.sp+=.1*u;p.hy+=.3*u;PBT.kissR(p,u*.5*Math.max(0,Math.sin(t*1.1)))}},
 /* DESMOND: eyes the ball like it is food, stabs it out like a fork, then looks at the empty hand. YOU GONNA FINISH THAT: offers it underhand, leaning in. */
 desmond(t,p,ph,u,x){if(ph==='w'){const k=psmo(.2,.6,u);p.aR+=(-1.5-p.aR)*k*.6;p.eR+=(-2.1-p.eR)*k*.6;p.hd+=.3*k;p.hy+=Math.sin(t*3)*.2*k}
  else if(ph==='d'){if(x.sig){const s=psmo(.3,1,u);p.aR=.4-2.0*s;p.eR=-.4;p.zR=-.05;p.sp=.35*s;p.st*=.3}else{p.aR+=.35*psmo(.7,1,u)}}
  else if(ph==='f'){const k=psmo(.2,.35,u)*(1-psmo(.65,.82,u));p.aR+=(-1.4-p.aR)*k;p.eR+=(-1.8-p.eR)*k;p.zR+=(.3-p.zR)*k;p.yR+=(-1.2-p.yR)*k;p.hd+=(.45-p.hd)*k;p.hy+=(-.3-p.hy)*k}
  else if(ph==='r'){const k=psmo(.2,.4,u)*(1-psmo(1.2,1.5,u));p.aL+=(-.4-p.aL)*k;p.eL+=(-1.2+Math.sin(t*6)*.3-p.eL)*k;p.zL+=(-.6-p.zL)*k;p.hd+=(.3-p.hd)*k}
  else if(ph==='z'){p.sp-=.15*u;p.aL=-.3*u;p.eL=-1.4*u;p.zL=-.7*u;p.hd-=.15*u}},
 /* DEREK: does it like tossing the van keys, then one slow nod and a hand to the cap. YEP. TOOLBOX: two hands, from the hip, like loading the van. */
 derek(t,p,ph,u,x){if(ph==='w'){p.hd+=Math.sin(t*2.5)*.12*u}
  else if(ph==='d'){if(x.sig){p.aL=p.aR;p.eL=p.eR;p.zL=-p.zR*.3}}
  else if(ph==='f'){const k=psmo(.2,.35,u)*(1-psmo(.62,.82,u));p.hd+=(.15+Math.sin(psmo(.3,.6,u)*Math.PI)*.35-p.hd)*k;p.aR+=(-2.7-p.aR)*k*.9;p.eR+=(-2.0-p.eR)*k*.9;p.zR+=(.1-p.zR)*k;p.yR*=1-k}
  else if(ph==='r'){const k=psmo(.2,.4,u)*(1-psmo(1.2,1.5,u));p.aR+=(-.9-p.aR)*k;p.eR+=(-.7-p.eR)*k;p.zR+=(-.2+Math.sin(t*12)*.15-p.zR)*k}
  else if(ph==='z'){p.sp-=.12*u;p.bx+=.08*u;p.aL=.1;p.zL=.5*u}},
 /* GARY: drives the van. That is his whole part. Barely winds, tosses it underhand like a cold one out of the cooler, nods. A COLD ONE: gets right down into the cooler for it first. */
 gary(t,p,ph,u,x){if(ph==='w'){for(const n of PK)p[n]*=x.sig?1:.45;if(x.sig){p.by-=.2*u;p.sp+=.6*u;p.kL+=.8*u;p.kR+=.8*u;p.lL-=.5*u;p.lR-=.5*u;p.aR=.3*u}}
  else if(ph==='d'){}
  else if(ph==='f'){const k=psmo(.25,.4,u)*(1-psmo(.55,.7,u));p.hd+=.3*k}
  else if(ph==='r'){}
  else if(ph==='z'){p.by-=.15*u;p.kL+=.6*u;p.kR+=.6*u;p.lL-=.6*u;p.lR-=.6*u;p.sp-=.1*u}},
 /* GAS GUY: shakes his head no the whole way up, squeezes the nozzle twice, PUMP FOUR, and points at you after like you did it. TWO STARS: holds up the two. */
 gasguy(t,p,ph,u,x){if(ph==='w'){p.hy+=Math.sin(t*9)*.18*u}
  else if(ph==='d'){const pm=u<.5?Math.abs(Math.sin(u*Math.PI*4))*(1-u*2):0;p.eR+=-.9*pm;p.aR+=.5*pm}
  else if(ph==='f'){const k=psmo(.14,.28,u)*(1-psmo(.62,.8,u));if(x.sig){p.aL+=(-2.5-p.aL)*k;p.eL+=(-.2-p.eL)*k;p.zL+=(.2-p.zL)*k}else PBT.pointL(p,k);p.by+=-Math.abs(Math.sin(u*18))*.04*k}
  else if(ph==='r'){const k=psmo(.2,.4,u)*(1-psmo(1.2,1.5,u));PBT.fold(p,k);p.hy+=Math.sin(t*9)*.25*k}
  else if(ph==='z'){PBT.fold(p,u*.7);p.lR+=-.4*Math.max(0,Math.sin(t*7))*u}},
 /* VERN: unimpressed since forever. A lazy squeegee wipe across the windshield, and he has already turned away before it gets there. BLUE: wipes twice. */
 vern(t,p,ph,u,x){if(ph==='w'){p.sp+=.1*u}else if(ph==='d'){if(x.sig){p.yR+=Math.sin(u*Math.PI*3)*.7*(1-u)}p.hy+=.5*psmo(.6,1,u)}
  else if(ph==='f'){const k=psmo(.05,.2,u);p.hy+=(1.1-p.hy)*k*(1-psmo(.7,.9,u));p.sp+=(.1-p.sp)*k}
  else if(ph==='r'){const k=psmo(.2,.4,u)*(1-psmo(1.2,1.5,u));p.aR+=(-1.5-p.aR)*k;p.eR+=(-2.3-p.eR)*k;p.zR+=(.3-p.zR)*k;p.hd+=(-.25-p.hd)*k}
  else if(ph==='z'){p.sp+=.2*u;if(Math.sin(t*2.7)>.7){p.sp+=.25;p.hd+=.3;p.by-=.02}}},
 /* NEXX: films the whole thing: the free hand holds the phone up at his own face from the windup to the follow, and he checks how it came out. GOJI WRAP: wraps right round first. */
 nexx(t,p,ph,u,x){if(ph==='w'){PBT.phoneL(p,psmo(0,.4,u));if(x.sig)p.bt=6.2832*psmo(.3,.95,u)}else if(ph==='d'){PBT.phoneL(p,.8);if(x.sig)p.bt=6.2832*(1+psmo(0,.4,u))}
  else if(ph==='f'){const k=psmo(.15,.3,u)*(1-psmo(.65,.82,u));PBT.phoneL(p,.6+.4*k);p.hd+=(.5-p.hd)*k;p.hy+=(.2-p.hy)*k}
  else if(ph==='r'){const k=psmo(.2,.4,u)*(1-psmo(1.2,1.5,u));PBT.phoneL(p,k);p.hd+=(.3-p.hd)*k}
  else if(ph==='z'){PBT.phoneL(p,u);p.aL+=.5*u;p.hd+=.4*u}},
 /* VOLT: the same, louder: the ring light held up high, the throw, and the pose after it. Hand on the hip. Film that. HOODIE DROP: both hands to the hood, then goes. */
 volt(t,p,ph,u,x){if(ph==='w'){p.aL+=(-2.6-p.aL)*psmo(0,.4,u);p.eL+=(-.4-p.eL)*psmo(0,.4,u);p.zL+=(.3-p.zL)*psmo(0,.4,u);if(x.sig){const k=psmo(.5,.85,u);p.aR+=(-2.4-p.aR)*k;p.eR+=(-2.4-p.eR)*k;p.aL+=(-2.4-p.aL)*k;p.eL+=(-2.4-p.eL)*k}}
  else if(ph==='d'){p.aL+=(-2.6-p.aL)*.6;p.zL+=(.3-p.zL)*.6}
  else if(ph==='f'){const k=psmo(.15,.3,u)*(1-psmo(.65,.82,u));PBT.hipL(p,k);p.sp+=(-.05-p.sp)*k;p.hy+=(.5-p.hy)*k;p.hd+=(-.15-p.hd)*k;p.bx+=.1*k}
  else if(ph==='r'){const k=psmo(.2,.4,u)*(1-psmo(1.2,1.5,u));PBT.hipL(p,k);p.aR+=(-2.5-p.aR)*k;p.eR+=(-.5-p.eR)*k;p.hy+=(-.4-p.hy)*k}
  else if(ph==='z'){PBT.hipL(p,u);p.sp+=.15*u}},
 /* RANGER: stands like a heron on the one leg and scans the road; a long, steady throw, planted, and a nod. TRAIL MARKER: points out the road with the free arm before it goes. */
 ranger(t,p,ph,u,x){if(ph==='w'){p.hy+=Math.sin(t*1.2)*.5*u;if(x.sig)PBT.pointL(p,psmo(.5,.85,u))}else if(ph==='d'){if(x.sig)PBT.pointL(p,1-psmo(.3,.7,u))}
  else if(ph==='f'){const k=psmo(.25,.4,u)*(1-psmo(.55,.7,u));p.hd+=.3*k}
  else if(ph==='r'){const k=psmo(.2,.4,u)*(1-psmo(1.2,1.5,u));p.hy+=Math.sin(t*.8)*.9*k;p.aL+=(-1.9-p.aL)*k*.6;p.eL+=(-2.3-p.eL)*k*.6;p.zL+=(-.2-p.zL)*k*.6}
  else if(ph==='z'){p.aL=.2;p.eL=-.3;p.sp+=.15*u}},
 /* HANK: the free hand up flat, STOP, the whole way up; down like a hammer; then waves the next car through. BOULDER: picks one up in both hands and heaves it. */
 hank(t,p,ph,u,x){if(ph==='w'){PBT.palmL(p,psmo(.05,.4,u)*(1-psmo(.85,1,u)));if(x.sig){p.aL=p.aR=-3.0*u;p.eL=p.eR=-1.4*u}}
  else if(ph==='d'){if(x.sig){p.aL=p.aR;p.eL=p.eR;p.zL=-p.zR}}
  else if(ph==='f'){const k=psmo(.18,.32,u)*(1-psmo(.65,.82,u));p.aL+=(-1.6+Math.sin(t*7)*.45-p.aL)*k;p.zL+=(.9-p.zL)*k;p.eL+=(-.4-p.eL)*k;p.hy+=(.5-p.hy)*k}
  else if(ph==='r'){const k=psmo(.2,.4,u)*(1-psmo(1.2,1.5,u));p.hy+=Math.sin(t*1.1)*.7*k;p.hd+=(-.25-p.hd)*k;PBT.hipL(p,k)}
  else if(ph==='z'){p.aR=-2.4*u;p.eR=-2.2*u;p.zR=.3*u;p.sp+=.1*u}},
 /* OLD THORNBACK: a slow lumbering heave with both claws, from low, and a heavy foot; he takes a step after it like he forgot to stop. THORN VOLLEY: the shell goes round first. */
 thorn(t,p,ph,u,x){if(ph==='w'){p.by-=.06*u;p.sp+=.15*u;if(x.sig)p.bt=6.2832*psmo(.2,1,u)}else if(ph==='d'){if(x.sig)p.bt=6.2832*(1+psmo(0,.3,u))}
  else if(ph==='f'){const k=psmo(.2,.45,u)*(1-psmo(.7,.95,u));p.lR+=(-.7-p.lR)*Math.sin(k*Math.PI);p.bz+=.12*k;p.by+=-.04*Math.max(0,Math.sin(u*14))*k;p.hd+=(.25-p.hd)*k}
  else if(ph==='r'){const k=psmo(.3,.6,u)*(1-psmo(1.2,1.6,u));p.hy+=Math.sin(t*.5)*.4*k;p.hd+=(.15+Math.max(0,Math.sin(t*.7))*.3-p.hd)*k}
  else if(ph==='z'){p.by-=.12*u;p.sp+=.2*u;p.kL+=.4*u;p.kR+=.4*u;p.lL-=.3*u;p.lR-=.3*u}},
 /* BIG MERV: one flipper, a slap of a throw, and a pat pat after it. JUST WANTS TO BE WARM: lobs it with his face turned up to wherever the warm is. */
 merv(t,p,ph,u,x){if(ph==='w'){p.by+=Math.sin(t*1.5)*.02*u;if(x.sig)p.hd-=.5*u}else if(ph==='d'){if(x.sig){p.hd=-.4;p.sp*=.4}}
  else if(ph==='f'){const k=psmo(.2,.35,u)*(1-psmo(.65,.82,u)),s=Math.abs(Math.sin(u*22));p.aL+=(-1.2-p.aL)*k;p.eL+=(-.4-p.eL)*k;p.zL+=(-.1+.25*s-p.zL)*k;if(x.sig)p.hd+=(-.45-p.hd)*(1-k)}
  else if(ph==='r'){const k=psmo(.3,.6,u)*(1-psmo(1.2,1.6,u));p.hd+=(-.45-p.hd)*k;p.aL+=(-.3-p.aL)*k;p.zL+=(.9-p.zL)*k;p.aR+=(-.3-p.aR)*k;p.zR+=(-.9-p.zR)*k}
  else if(ph==='z'){p.by-=.15*u;p.sp-=.2*u;p.hd-=.3*u}},
 /* BEN GVIR: double pump, chest out, over the top as hard as it goes, and then the finger at the floor. Here. */
 gvir(t,p,ph,u,x){if(ph==='w'){p.sp-=.12*u;p.hd-=.15*u}else if(ph==='d'){if(x.sig){p.aL=p.aR;p.eL=p.eR;p.zL=-p.zR}}
  else if(ph==='f'){const k=psmo(.18,.3,u)*(1-psmo(.62,.8,u));p.aR+=(-.9-p.aR)*k;p.eR+=(-.05-p.eR)*k;p.zR+=(.1-p.zR)*k;p.yR*=1-k;p.sp+=(.25-p.sp)*k;p.hd+=(.35-p.hd)*k}
  else if(ph==='r'){const k=psmo(.2,.4,u)*(1-psmo(1.2,1.5,u));PBT.fold(p,k);p.sp+=(-.12-p.sp)*k;p.hd+=(-.15-p.hd)*k}
  else if(ph==='z'){PBT.fold(p,u*.8);p.sp-=.1*u;p.by+=Math.sin(t*3)*.012*u}},
 /* OFFICER TODD: not sure about any of it. A half-hearted push, a look at the hand, a shrug. HALT: holds up a hand first. I think. */
 todd(t,p,ph,u,x){if(ph==='w'){p.hy+=Math.sin(t*6)*.35*u;if(x.sig)PBT.palmL(p,psmo(.3,.7,u))}else if(ph==='d'){if(x.sig)PBT.palmL(p,1-psmo(.3,.7,u));p.hy+=Math.sin(t*5)*.2}
  else if(ph==='f'){const k=psmo(.2,.35,u)*(1-psmo(.62,.8,u));p.zL+=(.75-p.zL)*k;p.zR+=(-.75-p.zR)*k;p.eL+=(-1.5-p.eL)*k;p.eR+=(-1.5-p.eR)*k;p.aL+=(-.5-p.aL)*k;p.aR+=(-.5-p.aR)*k;p.yR*=1-k;p.hy+=(.3-p.hy)*k;p.sp+=(.05-p.sp)*k}
  else if(ph==='r'){const k=psmo(.2,.4,u)*(1-psmo(1.2,1.5,u));p.hy+=Math.sin(t*6)*.5*k;p.aR+=(-1.2-p.aR)*k;p.eR+=(-1.5-p.eR)*k;p.hd+=(.4-p.hd)*k}
  else if(ph==='z'){p.hy+=Math.sin(t*2)*.4*u;p.sp+=.1*u}},
 /* THE ELDER: a hand on the small of the back the whole time, trembling, a slow underhand from the hip; the hip after it. OLD STORY: a finger up first. This will take a while. */
 elder(t,p,ph,u,x){if(ph==='w'){PBT.backL(p,1);p.bx+=Math.sin(t*20)*.012*u;if(x.sig){const k=psmo(.2,.5,u)*(1-psmo(.85,1,u));p.aR+=(-2.7-p.aR)*k;p.eR+=(-.3-p.eR)*k;p.zR+=(-.2-p.zR)*k}}
  else if(ph==='d'){PBT.backL(p,1);p.bx+=Math.sin(t*20)*.01}
  else if(ph==='f'){PBT.backL(p,1);const k=psmo(.2,.35,u)*(1-psmo(.62,.8,u));p.bx+=(.12-p.bx)*k;p.sp+=(.35-p.sp)*k;p.hd+=(-.2-p.hd)*k}
  else if(ph==='r'){PBT.backL(p,1)}
  else if(ph==='z'){PBT.backL(p,1);p.sp+=.3*u;p.bx+=Math.sin(t*18)*.015*u}},
 /* PAPPY: between the knees with both hands, like it was three tents and a bucket; after it the hand goes to the ear. EH? SPEAK UP: both hands to the ears. */
 pappy(t,p,ph,u,x){if(ph==='w'){p.bx+=Math.sin(t*22)*.012*u}else if(ph==='d'){}
  else if(ph==='f'){const k=psmo(.2,.35,u)*(1-psmo(.62,.82,u));PBT.earL(p,k);if(x.sig){p.aR+=(-2.3-p.aR)*k;p.eR+=(-2.4-p.eR)*k;p.zR+=(-.55-p.zR)*k}p.sp+=(.15-p.sp)*k}
  else if(ph==='r'){const k=psmo(.2,.4,u)*(1-psmo(1.2,1.5,u));PBT.earL(p,k)}
  else if(ph==='z'){p.sp+=.35*u;PBT.backL(p,u)}},
 /* THE ORACLE: on a clock. The arm goes round in ticks, twelve to the turn, then the second hand sweeps it out; and he looks away. How tedious. FORESIGHT: turns the glass, both hands, before he throws. */
 oracle(t,p,ph,u,x){if(ph==='w'){const k=psmo(.15,.4,u)*(1-psmo(.9,1,u));p.aR+=(-PBT.tick(t*.5,12)*6.2832-p.aR)*k;p.eR+=(-.1-p.eR)*k;p.zR+=(-.1-p.zR)*k;p.hy+=.4*u;if(x.sig){const s=psmo(.45,.9,u),f=Math.sin(s*Math.PI);p.aL=p.aR=-1.3-.4*f;p.eL=p.eR=-1.0;p.zL=-.35+.5*f;p.zR=.35-.5*f}}
  else if(ph==='d'){p.hy=.2}
  else if(ph==='f'){const k=psmo(.15,.3,u);p.hy+=(.9-p.hy)*k;p.hd+=(-.3-p.hd)*k*.6;PBT.backL(p,k*(1-psmo(.7,.9,u)))}
  else if(ph==='r'){const k=psmo(.2,.4,u)*(1-psmo(1.2,1.5,u)),f=Math.floor(t*.8)%2;p.aL+=(-1.2-p.aL)*k;p.aR+=(-1.2-p.aR)*k;p.eL+=(-1.4-p.eL)*k;p.eR+=(-1.4-p.eR)*k;p.zL+=(-.3+.6*f-p.zL)*k;p.zR+=(.3-.6*f-p.zR)*k;p.hy+=.5*k}
  else if(ph==='z'){p.sp+=.15*u;p.hd+=.2*u;p.hy+=.6*u}},
 /* MORT: on a clock too, and early: he is through the throw at three quarters and holds it there till the ball catches up. Then the pocket watch. Told you. I KNEW YOU'D SAY THAT: nods first. */
 mort(t,p,ph,u,x){if(ph==='w'){const k=psmo(.15,.4,u)*(1-psmo(.9,1,u));p.aR+=(-PBT.tick(t*.55+.1,12)*6.2832-p.aR)*k;p.eR+=(-.1-p.eR)*k;PBT.faceL(p,k*.7);if(x.sig)p.hd+=Math.sin(t*9)*.25*u}
  else if(ph==='d'){/* early: the pose is the one the others reach at the end */pzz(_pt);PDA.over(t,_pt,1,pdOf(PCX.c).o,PCX);pmx(p,_pt,psmo(.35,.75,u))}
  else if(ph==='f'){const k=psmo(.15,.3,u)*(1-psmo(.7,.9,u));PBT.faceL(p,k);p.hd+=Math.sin(t*4)*.08*k}
  else if(ph==='r'){const k=psmo(.2,.4,u)*(1-psmo(1.2,1.5,u));PBT.faceL(p,k)}
  else if(ph==='z'){PBT.faceL(p,u*Math.max(0,Math.sin(t*.9)));p.sp+=.1*u}},
 /* KAEL BRENNICK: coils low, drives it through with the elbow like a valve ram, goes down to one knee with it, and rises. They taught him to kneel quietly. He unlearned it. HOOK LINE: the arm swings out wide on its line. */
 kael(t,p,ph,u,x){if(ph==='w'){p.by-=.04*u;p.st-=.15*u}else if(ph==='d'){if(x.sig){p.zR+=(-1.3-p.zR)*Math.sin(u*Math.PI)}}
  else if(ph==='f'){const k=psmo(.06,.2,u)*(1-psmo(.42,.65,u));p.by+=(-.4-p.by)*k;p.lL+=(-1.4-p.lL)*k;p.kL+=(1.5-p.kL)*k;p.lR+=(.3-p.lR)*k;p.kR+=(2.2-p.kR)*k;p.sp+=(.45-p.sp)*k;p.hd+=(-.3-p.hd)*k}
  else if(ph==='r'){const k=psmo(.2,.4,u)*(1-psmo(1.2,1.5,u)),c=Math.floor(t*3)%11;p.aL+=(-1.0-p.aL)*k;p.eL+=(-1.5-(c%2)*.3-p.eL)*k;p.hd+=(.2-p.hd)*k}
  else if(ph==='z'){p.sp+=.2*u;p.hd-=.25*u;p.aL+=(-.1-p.aL)*u;p.zL+=(.4-p.zL)*u}},
 /* EDRIC SORREL: the clerk. Peers over the glasses, up with it, and down like the stamp; then a second smaller stamp. NEXT. I'M EARLY. YOU'RE HIGH.: three stamps in the windup. */
 edric(t,p,ph,u,x){if(ph==='w'){p.hd-=.2*u;if(x.sig){const s=Math.abs(Math.sin(t*10));p.aR+=(-1.6-1.0*s-p.aR)*psmo(.2,.5,u);p.eR+=(-1.4-p.eR)*psmo(.2,.5,u)}}
  else if(ph==='d'){}
  else if(ph==='f'){const s=psmo(.26,.3,u)-psmo(.3,.38,u)+psmo(.38,.42,u)*(1-psmo(.62,.8,u));p.aR+=(-1.1-.4*s-p.aR)*psmo(.2,.28,u)*(1-psmo(.62,.8,u));p.eR+=(-.8-p.eR)*psmo(.2,.28,u)*(1-psmo(.62,.8,u));p.hd+=(.3-p.hd)*psmo(.2,.3,u)*(1-psmo(.62,.8,u))}
  else if(ph==='r'){const k=psmo(.2,.4,u)*(1-psmo(1.2,1.5,u)),s=Math.max(0,Math.sin(t*7));p.aR+=(-1.3+.4*s-p.aR)*k;p.eR+=(-1.6-p.eR)*k;p.aL+=(-1.0-p.aL)*k;p.eL+=(-1.4-p.eL)*k;p.hd+=(.35-p.hd)*k}
  else if(ph==='z'){PBT.faceL(p,u*.8);p.sp+=.1*u}},
 /* BOBBY SCREWDRIVER: winds it in like a screw (the forearm turns and turns), and points after it. NEXT. READ ME YOUR TRANSACTIONS.: reads the phone in the free hand the whole time; does not look. */
 bobbys(t,p,ph,u,x){if(ph==='w'){p.yR+=Math.sin(t*14)*.8*psmo(.2,.6,u)*(1-psmo(.85,1,u));if(x.sig){PBT.phoneL(p,psmo(0,.4,u));p.hd+=.3*u;p.hy+=.5*u}}
  else if(ph==='d'){if(x.sig){PBT.phoneL(p,1);p.hy=.5;p.hd=.4}else p.yR+=Math.sin(u*20)*.5*(1-u)}
  else if(ph==='f'){const k=psmo(.15,.3,u)*(1-psmo(.62,.8,u));if(x.sig){PBT.phoneL(p,1);p.hy+=(.5-p.hy)*.8;p.hd+=(.4-p.hd)*.8}else{PBT.pointL(p,k);p.hd+=(-.1-p.hd)*k}}
  else if(ph==='r'){const k=psmo(.2,.4,u)*(1-psmo(1.2,1.5,u));PBT.phoneL(p,k);p.hd+=(.35-p.hd)*k}
  else if(ph==='z'){p.aL=-2.6*u;p.eL=-2.4*u;p.zL=.5*u;p.aR=-2.6*u;p.eR=-2.4*u;p.zR=-.5*u;p.sp+=.1*u}},
 /* BOBBY RATCHET: the arm goes back in clicks, click click, then forward in one. He adjusts the glasses and reads it back to you. SIT. OTHER CHAIR.: points you to the other chair first. */
 ratchet(t,p,ph,u,x){if(ph==='w'){p.hy+=.35*u;if(x.sig){const k=psmo(.4,.8,u);p.aL+=(-1.6-p.aL)*k;p.zL+=(.8-p.zL)*k;p.eL+=(-.05-p.eL)*k}}
  else if(ph==='d'){if(u<.62){const q=PBT.tick(u,8)+.04*Math.sin(u*160);pzz(_pt);PDA.over(t,_pt,q,pdOf(PCX.c).o,PCX);p.aR=_pt.aR;p.eR=_pt.eR}}
  else if(ph==='f'){const k=psmo(.2,.35,u)*(1-psmo(.62,.8,u));PBT.faceL(p,k);p.hd+=(.35-p.hd)*k}
  else if(ph==='r'){const k=psmo(.2,.4,u)*(1-psmo(1.2,1.5,u));PBT.phoneL(p,k);p.hd+=(.4-p.hd)*k}
  else if(ph==='z'){p.sp+=.25*u;p.hd+=.3*u;p.aL+=(.2-p.aL)*u;p.aR+=(.2-p.aR)*u}},
 /* BYRON PAINS: forty feet tall. Looks down at you, barely moves, flicks it from way up there, and the arms are folded before it lands. IDIOTS.: does not even look. */
 byron(t,p,ph,u,x){if(ph==='w'){p.hd-=.3*u;p.sp-=.1*u;if(x.sig)p.hy+=.9*u}
  else if(ph==='d'){p.aR+=.6*psmo(.6,1,u);p.sp=-.1;p.hd=-.3;if(x.sig)p.hy=.9;p.aL=-.75;p.eL=-1.75;p.zL=-.55}
  else if(ph==='f'){PBT.fold(p,psmo(.06,.2,u));p.lR*=.3;p.kR*=.4;p.bz*=.5;p.sp+=(-.12-p.sp)*psmo(.06,.2,u);p.hd+=(-.3-p.hd)*psmo(.06,.2,u);if(x.sig)p.hy+=(.9-p.hy)*.8}
  else if(ph==='r'){PBT.fold(p,psmo(0,.2,u));p.hd+=(-.3-p.hd)*.7}
  else if(ph==='z'){PBT.fold(p,1);p.by+=Math.sin(t*2.6)*.015*u;p.hd-=.2*u}},
 /* KYRON STRAINS: brings it down two-handed on the table, then leans into the mic to explain why you are an idiot. IDIOT. NEXT.: and the finger. */
 kyron(t,p,ph,u,x){if(ph==='w'){p.hd+=.35*u;p.hy+=Math.sin(t)*.3*u}else if(ph==='d'){}
  else if(ph==='f'){const k=psmo(.25,.4,u)*(1-psmo(.65,.85,u)),g=Math.sin(t*7)*.3;p.sp+=(.35-p.sp)*k;p.aR+=(-1.2+g-p.aR)*k;p.eR+=(-1.2-p.eR)*k;p.zR+=(.1-p.zR)*k;p.hd+=(-.25-p.hd)*k;if(x.sig)PBT.pointL(p,k);else{p.aL+=(-.3-p.aL)*k;p.eL+=(-.3-p.eL)*k}}
  else if(ph==='r'){const k=psmo(.2,.4,u)*(1-psmo(1.2,1.5,u));p.aR+=(-1.3+Math.sin(t*5)*.35-p.aR)*k;p.eR+=(-1.3-p.eR)*k;p.hy+=Math.sin(t*1.2)*.5*k}
  else if(ph==='z'){p.sp+=.35*u;p.hd+=.3*u;p.aL=p.aR=-.6*u;p.eL=p.eR=-.2}},
 /* RUBY: bounces, both hands up over the head, a wild toss that goes wherever, and sits down hard on her bum. Then up again. MINE!: hugs it first, and stamps. */
 ruby(t,p,ph,u,x){if(ph==='w'){p.by+=Math.abs(Math.sin(t*10))*.04*u;if(x.sig){const k=psmo(.1,.5,u)*(1-psmo(.75,.95,u));p.aL+=(-.6-p.aL)*k;p.aR+=(-.6-p.aR)*k;p.eL+=(-2.2-p.eL)*k;p.eR+=(-2.2-p.eR)*k;p.zL+=(-.5-p.zL)*k;p.zR+=(.5-p.zR)*k;p.lL=-Math.max(0,Math.sin(t*14))*.7*k;p.kL=-p.lL*1.2}}
  else if(ph==='d'){p.bx+=Math.sin(t*23)*.06}
  else if(ph==='f'){const k=psmo(.12,.25,u)*(1-psmo(.6,.8,u));p.by+=(-.38-p.by)*k;p.lL+=(-1.45-p.lL)*k;p.lR+=(-1.45-p.lR)*k;p.kL+=(.1-p.kL)*k;p.kR+=(.1-p.kR)*k;p.sp+=(-.15-p.sp)*k;p.bz*=1-k;p.aL+=(.1-p.aL)*k;p.aR+=(.1-p.aR)*k;p.zL+=(.6-p.zL)*k;p.zR+=(-.6-p.zR)*k}
  else if(ph==='r'){if(x.G&&!x.G.lastStrike)pzz(_pt),POSE.stomp(t,_pt),pmx(p,_pt,psmo(.1,.3,u)*(1-psmo(1.1,1.4,u)))}
  else if(ph==='z'){const y=Math.max(0,Math.sin(t*1.1));PBT.faceL(p,y*u);p.aR+=(-1.55-p.aR)*y*u;p.eR+=(-2.2-p.eR)*y*u;p.hd+=.2*u}},
 /* SAPHHY: the other mood. Very still, a stare, a small deadpan toss from the knees, and then she applauds. HI.: waves first. */
 saphhy(t,p,ph,u,x){if(ph==='w'){for(const n of PK)p[n]*=.7;p.hd+=.2*u;if(x.sig){const k=psmo(.2,.5,u)*(1-psmo(.8,.95,u));PBT.waveL(p,k,t)}}
  else if(ph==='d'){}
  else if(ph==='f'){const k=psmo(.2,.35,u)*(1-psmo(.7,.9,u)),s=Math.abs(Math.sin(t*12));p.aL+=(-1.3-p.aL)*k;p.aR+=(-1.3-p.aR)*k;p.eL+=(-.6-p.eL)*k;p.eR+=(-.6-p.eR)*k;p.zL+=(-.25+s*.3-p.zL)*k;p.zR+=(.25-s*.3-p.zR)*k}
  else if(ph==='r'){const k=psmo(.2,.4,u)*(1-psmo(1.2,1.5,u));p.hd+=(.1-p.hd)*k;p.hy*=1-k}
  else if(ph==='z'){p.by-=.12*u;p.lL-=.6*u;p.lR-=.6*u;p.kL+=.2*u;p.kR+=.2*u;p.hd+=.3*u}},
 /* THE ALGORITHM: autoplay. The arm goes round on a loop that never stops, it lets go on the way up, and the loop just keeps going. There is always one more. RINGS OF CONTENT: three times as fast. */
 algo(t,p,ph,u,x){if(ph==='w'){PDA.float(t*(x.sig?3:1),p,0,pdOf(PCX.c).o,PCX);p.hy+=Math.sin(t*2)*.8*u}else if(ph==='d'){}
  else if(ph==='f'){}
  else if(ph==='r'){const lp=t*5;p.aR+=(-2.0+Math.sin(lp)*.9-p.aR)*.8;p.eR+=(-.4-.4*Math.cos(lp)-p.eR)*.8}
  else if(ph==='z'){if(Math.sin(t*4)>.3){p.aR=-2.0;p.eR=-.4;p.hy=0}p.by-=.12*u}},
 /* THE FEED: a thumb swipe: the arm comes up from low and flicks it out, then pulls down to refresh. It is anxious about all of it. RECOMMENDED FOR YOU: swipes twice. */
 feed(t,p,ph,u,x){if(ph==='w'){PDA.float(t,p,0,pdOf(PCX.c).o,PCX);const k=psmo(.1,.5,u);p.aR+=(.6-p.aR)*k;p.eR+=(-.2-p.eR)*k;p.by+=Math.sin(t*9)*.02*u;p.hy+=Math.sin(t*7)*.2*u}
  else if(ph==='d'){const s=x.sig?Math.abs(Math.sin(u*Math.PI*1.5)):psmo(.2,1,u);p.aR=.6-2.7*s;p.eR=-.2-.3*Math.sin(s*Math.PI)}
  else if(ph==='f'){const k=psmo(.2,.3,u)*(1-psmo(.55,.7,u));p.aR+=(-.3-p.aR)*k;p.eR+=(-1.2-p.eR)*k;p.hd+=(.3-p.hd)*k}
  else if(ph==='r'){const k=psmo(.1,.3,u)*(1-psmo(1.2,1.5,u)),s=(t*1.7)%1;p.aR+=(-1.4+s*1.2-p.aR)*k;p.eR+=(-1.2-p.eR)*k;p.hy+=Math.sin(t*7)*.2*k}
  else if(ph==='z'){p.bx+=Math.sin(t*33)*.03*u;p.hy+=Math.sin(t*21)*.3*u}}};
/* ---------- the four beats ---------- */
/* the windup: their form from models.js, the tell, then theirs, and what is coming shows in it */
windupOf=function(c,t,p,m,G){const x=pctx(c,G);POSE.windup(t,p,m,windStyle(c));const f=WTELL[c.id];if(f)f(t,p,m);
 const e=m*m*(3-2*m);if(x.heat){p.lL*=1.12;p.kL*=1.05;p.sp-=.06*e}else if(x.lob){p.lL*=.75;p.kL*=.8;p.sp*=.7}else if(x.brk||x.sink){/* the glove comes over the grip so you cannot see it */p.aL+=(-1.1-p.aL)*.5*e;p.eL+=(-1.7-p.eL)*.5*e;p.zL+=(-.35-p.zL)*.5*e}
 if(x.tr>.3){const k=(x.tr-.3)/.7;p.lL*=1-.35*k;p.kL*=1-.25*k;p.bx+=Math.sin(t*7)*.03*k;p.by-=.03*k}
 const fl=PFL[c.id];if(fl)fl(t,p,'w',m,x)};
/* the delivery: from wherever the windup was when it went, into their path, to the snap */
function deliverOf(c,t,p,d,G){const x=pctx(c,G),D=pdOf(c);d=d<0?0:d>1?1:d;/* the arm gets there a hair early and the ball goes on the beat: never out of a hand still behind the head */const dd=Math.min(1,d/.86);pzz(p);(PDA[D.a]||PDA.over)(t,p,dd,D.o,x);const fl=PFL[c.id];if(fl)fl(t,p,'d',dd,x);
 if(d<.45&&G){/* blend out of the windup pose, angles taken the short way round */pzz(_pw);windupOf(c,t,_pw,G.rel===undefined?.88:G.rel,G);pctx(c,G);_pw.aR=pwrap(_pw.aR,p.aR);_pw.aL=pwrap(_pw.aL,p.aL);_pw.bt=pwrap(_pw.bt,p.bt);pmx(p,_pw,1-psmo(0,.45,d))}}
/* the follow-through: snap through past the release with an overshoot, hold, settle back into the crouch to field it */
function followOf(c,t,p,u,G){const x=pctx(c,G),D=pdOf(c),A=PDA[D.a]||PDA.over,F=PFA[D.a]||PFA.over,fl=PFL[c.id],h=(D.hold||0)+.12*x.tr,sl=1+.6*x.tr;
 pzz(_pr);A(t,_pr,1,D.o,x);if(fl)fl(t,_pr,'d',1,x);pzz(_pf);F(t,_pf,D.o,x);_pf.aR=pwrap(_pf.aR,_pr.aR+(D.a==='wind'||D.a==='two'||D.a==='under'||D.a==='heave'||D.a==='float'?-1:1)*1.2)-((D.a==='wind')?0:0);
 pzz(_pq);if(x.tr>.6){POSE.idle(t,_pq);PBT.knees(_pq,(x.tr-.6)/.4)}else readyOf(c)(t,_pq);_pq.aR=pwrap(_pq.aR,_pf.aR);_pq.bt=pwrap(_pq.bt,_pf.bt);
 /* the robots and the clocks settle in clicks */const uq=D.o.q?Math.floor(u*24)/24:u;
 ppc(p,_pr);pmx(p,_pf,poback(uq/.13));pmx(p,_pq,poback((uq-.16-h)/(.34*sl)));if(fl)fl(t,p,'f',u,x)}
/* between pitches: their own reset, on top of the reaction the view picked (kk), every other pitch */
function resetOf(c,t,p,G,kk){const x=pctx(c,G),fl=PFL[c.id],u=G?G.pt:0,own=fl&&((G?G.pitches:0)+c.ix)%2===0;POSE[kk](t,p);if(own){pzz(_pt);POSE.idle(t,_pt);pmx(p,_pt,psmo(.1,.3,u)*(1-psmo(1.3,1.6,u)));fl(t,p,'r',u,x)}}
/* a tired arm, their own way: the sag the view always did, then theirs */
function tiredOf(c,t,p,tr,G){const k=clamp((tr-.35)/.5,0,1),bz=Math.sin(t*4.2)*.03*k,ph=G?G.phase:'';p.sp+=.2*k+bz;p.by-=.03*k;p.hd+=.14*k;if(k>.6&&ph==='select'&&G.pt<1.4){p.aL+=(-.5-p.aL)*.5;p.aR+=(-.5-p.aR)*.5;p.kL+=.3;p.kR+=.3}
 const fl=PFL[c.id];if(fl&&k>0)fl(t,p,'z',k,pctx(c,G))}
/* catching the new ball: their own hands for it */
const PCATCH={byron(p){p.aL=-.75;p.eL=-1.75;p.zL=-.55;p.aR=-1.9;p.eR=-.2;p.zR=-.15},bobbys(p){PBT.phoneL(p,1)},ratchet(p){PBT.phoneL(p,1)},nexx(p){PBT.phoneL(p,1)},mama(p){PBT.babyL(p,1)},trish(p){PBT.babyL(p,.85)},elder(p){PBT.backL(p,1)},
 louie(p){p.aR=-2.4;p.eR=-.6;p.by+=.05;p.hd=-.2},beef(p){p.aR=-2.0;p.eR=-.6;p.sp=.3},gary(p){p.aR=-1.0;p.eR=-.6;p.aL=.1;p.eL=-.2;p.zL=.15},vern(p){p.aR=-1.1;p.eR=-.5;p.aL=.1;p.eL=-.2;p.zL=.15;p.hy=.4}};
function catchOf(c,t,p){POSE.catching(t,p);const f=PCATCH[c.id];if(f)f(p)}
/* for the sheet and the tests: one pose at a named beat, with a made-up game */
function pitchPoseAt(c,ph,u,k,tr,p){const G0={ptype:k||'heat',rel:.9,arm:()=>tr||0,pt:u,phase:'select',pitches:c.ix%2,lastStrike:k==='ball'?'':'look'};pzz(p);if(ph==='w')windupOf(c,1.3,p,u,G0);else if(ph==='d')deliverOf(c,1.3,p,u,G0);else if(ph==='f')followOf(c,1.3,p,u,G0);else if(ph==='r')resetOf(c,1.3+u,p,G0,'rub');else if(ph==='z'){G0.pt=.5;POSE.idle(1.3,p);tiredOf(c,1.3,p,u,G0)}else if(ph==='c')catchOf(c,1.3,p);return p}
