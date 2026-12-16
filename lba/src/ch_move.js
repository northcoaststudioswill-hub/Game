/* LBA characters, swarm two: move. Ours. Loaded after models.js, before arenas.js and view.js, so it can add to and override the tables and functions in models.js. */
/* ==== HOW EACH OF THE 42 RUNS, FIELDS, THROWS AND SLIDES (ours, thirty-eighth pass) ====
   Everybody ran the same run with legs swinging a radian each way while the floor went by at a third of that, so feet skated. Now a run is a stride cycle:
   a foot goes down in front, stays put on the floor while the body goes over it (the sweep is worked out from the leg's real length and how far the rules move them per step),
   comes up and swings through. The body sits at the height that keeps the planted foot on the floor, plus a little air between steps. On top of that each of them has a cadence,
   a lean, an arm action and a bit of business from their lore. Nothing here changes how fast anybody goes: that is the rules'. */
const MVLEG={},MVL0={th:.4,sh:.38,hy:.86,s:1};
/* the leg of each model as built, so the stride can be matched to it */
{const _bc=buildChar;buildChar=function(c,o){const ch=_bc(c,o);if(c&&ch&&ch.leg)MVLEG[c.id]={th:ch.leg.th,sh:ch.leg.sh,hy:ch.hipY,s:ch.s||1};return ch}}
const MVPI=Math.PI,MV2P=6.2832,mvsm=x=>{x=x<0?0:x>1?1:x;return x*x*(3-2*x)};
/* the style presets: k cadence (more = shorter quicker steps), D the share of a step a foot is down (over .5: always a foot down, a walk), kn swing knee, kl knee lift, sk knee give on landing,
   arm swing, ao where the arms swing about, el elbow bend, ep elbow pump, zA arms out, sp lean, hd head, bx side rock, st shoulder twist, fl air between steps, br body pitch, wide legs apart */
const MVDEF={k:1.25,D:.31,kn:2.0,kl:.8,ob:.35,sk:.3,arm:1.0,ao:-.15,el:-1.5,ep:.3,zA:.12,sp:.38,hd:.25,bx:.04,st:.2,fl:.08,br:0,wide:0,R:3.3};
const MVSTY={sprint:{},
 jog:{k:1.15,D:.35,kn:1.6,kl:.55,ob:.25,arm:.7,el:-1.3,sp:.26,hd:.15,fl:.06,st:.14},
 bro:{k:1.1,kn:1.7,kl:.6,arm:.8,ao:-.05,zA:.5,el:-1.1,sp:.16,hd:.05,bx:.09,st:.32,fl:.08,wide:.06},
 pump:{k:1.08,arm:1.15,el:-1.75,ep:.3,sp:.48,hd:.5,fl:.06,kn:2.0,kl:.7,st:.24},
 lumber:{k:.8,D:.42,kn:1.2,kl:.4,ob:.15,sk:.35,arm:.45,zA:.45,el:-.7,sp:.28,hd:.2,bx:.16,st:.1,fl:0,wide:.14},
 toddle:{k:2.0,D:.42,ob:.1,kn:1.1,kl:.3,sk:.15,arm:.3,ao:-.6,zA:1.0,el:-.25,sp:.22,hd:.35,bx:.14,st:.05,fl:.02,wide:.1},
 hobble:{k:1.5,D:.55,kn:.8,kl:.25,ob:0,sk:.25,arm:.35,el:-.9,sp:.45,hd:.5,bx:.07,fl:0},
 prim:{k:1.7,D:.5,kn:.9,kl:.2,ob:0,sk:.1,arm:.25,ao:.05,zA:.05,el:-1.6,sp:.05,hd:-.05,bx:.02,st:.05,fl:0},
 lope:{k:.85,D:.3,kn:1.8,kl:.6,arm:.4,el:-.6,sp:.08,hd:-.15,fl:.07,st:.1},
 walk:{k:1,D:.62,kn:.65,kl:.15,ob:0,sk:.12,arm:.42,ao:0,el:-.3,ep:.1,zA:.1,sp:.06,hd:0,bx:.03,st:.1,fl:0,R:3.0}};
/* who runs how: a style, changes to it, and their business (f: p, u = where in the stride 0..1, ph). Ours, from the bible. */
const MVRUN={
 will:['sprint',{},(p,u)=>{/* ARM OUT, LIKE A SELFIE: filming his own run */p.aR=-1.75;p.eR=-.2;p.zR=-.15;p.hy=-.35;p.hd=-.05;p.st*=.4}],
 erin:['jog',{kn:1.6,arm:.5,el:-.85,zA:.3,fl:.07,bx:.05},(p,u)=>{/* light on her feet, hands loose the way you flick water off them */p.eL-=.25*Math.sin(u*12.6);p.eR-=.25*Math.cos(u*12.6)}],
 marcus:['bro',{fl:.06},(p,u)=>{/* ALL GAS: the head nods with every step */p.hd+=Math.sin(u*12.6)*.12}],
 louie:['gallop',{k:1.25}],beef:['gallop',{k:.95,heavy:1}],
 bottie:['robo',{}],cache:['robo',{rap:1}],
 bibi:['jog',{sp:-.08,hd:-.25,arm:.3,el:-.2,st:.05,kn:1.0,fl:.02,zA:.08},(p,u)=>{p.bx*=.3}],
 mama:['jog',{sp:.35,hd:.45,bx:.08,fl:.02},(p,u)=>{/* the baby: one arm keeps it to her chest the whole way */p.aL=-.65;p.eL=-1.95;p.zL=-.15;p.hy=-.15}],
 corbin:['skip',{k:.8,D:.3,fl:.15,arm:1.2,ao:-.6,el:-.55,zA:.35,sp:.05,hd:-.1}],
 derek:['jog',{arm:.2,el:-.35,sp:.2,fl:.04},(p,u)=>{/* one hand keeps the cap on */p.aR=-2.5;p.eR=-2.25;p.zR=-.25}],
 gasguy:['pump',{st:.32},(p,u)=>{p.hd+=.12}],
 nexx:['sprint',{},(p,u)=>{/* phone up over the head, filming himself from above */p.aR=-2.85;p.eR=-.35;p.zR=-.1;p.hd=-.3;p.hy=-.2}],
 ranger:['jog',{kn:1.5,sp:.24},(p,u,ph)=>{/* the trail axe goes on the shoulder; he still watches the road */p.aR=-1.0;p.eR=-2.35;p.zR=-.35;p.hy=Math.sin(ph*.23)*.45}],
 thorn:['lumber',{k:.62,hd:.45},null],
 gvir:['jog',{sp:.04,arm:.7,el:-.5,zA:.3,hd:-.1,st:.2,wide:.05},null],
 elder:['hobble',{},(p,u)=>{/* a hand on the small of the back, and the left knee does not bend any more */p.aL=.65;p.eL=-1.9;p.zL=.35;p.kL*=.35}],
 oracle:['prim',{k:1.65,sp:.18,hd:-.12},(p,u)=>{/* hands behind his back: he has seen this run already. How tedious. */p.aL=p.aR=.6;p.eL=p.eR=-1.35;p.zL=-.05;p.zR=.05}],
 kael:['sprint',{kn:2.1,kl:.7,sp:.4,arm:.95,el:-1.6},null],
 bobbys:['jog',{},(p,u)=>{/* holding the headphones on */p.aR=-.55;p.zR=-1.25;p.eR=-2.45}],
 byron:['lope',{},(p,u)=>{p.zL=.08;p.zR=-.08}],
 ruby:['toddle',{fall:1},(p,u,ph)=>{/* arms up and flapping */const f=Math.sin(ph*2.3);p.aL=-1.6+f*.5;p.aR=-1.6-f*.5;p.eL=p.eR=-.2}],
 algo:['glide',{naruto:1}],feed:['glide',{buffer:1}],
 zeke:['jog',{bx:.08},(p,u,ph)=>{/* the laptop goes under the arm; every so often the run itself ships broken for a frame or two */p.aL=-.9;p.eL=-2.05;p.zL=-.45;if(Math.sin(ph*.37)>.96){p.hd+=.3;p.hy+=.4;p.kR=p.kL}}],
 june:['pump',{arm:.8,zA:.4,el:-1.6,sp:.35,hd:.3,st:.25,kn:1.6},null],
 brick:['bro',{k:.92,zA:.62},(p,u)=>{p.hd-=Math.sin(u*12.6)*.12}],
 gary:['jog',{arm:0,el:-.08,sp:.1,hd:0,bx:.1,kn:.9,kl:.15,fl:0,zA:.04},null],
 glenn:['jog',{},(p,u,ph)=>{/* waves to the crowd as he goes, whether or not there is one */const w=Math.sin(ph*.21);if(w>0){const e=Math.min(1,w*3);p.aR+=(-2.75-p.aR)*e;p.eR+=(-.4-p.eR)*e;p.zR=-.35+Math.sin(ph*1.7)*.35*e;p.hy=-.4*e}}],
 trish:['pump',{sp:.45,hd:.3},(p,u,ph)=>{/* the finger. Don't make her turn this around. */if(Math.sin(ph*.25)>.2){p.aR=-1.5;p.eR=-.08;p.zR=-.05}}],
 vern:['jog',{k:1.1,D:.48,kn:.8,kl:.1,arm:.12,el:-.2,sp:.3,hd:.35,fl:0},null],
 desmond:['jog',{k:1.3,D:.48,bx:.15,wide:.1,arm:.3,zA:.5,fl:.02},(p,u)=>{/* a hand on the belly; he has had seconds */p.aL=-.45;p.eL=-1.55;p.zL=-.1}],
 volt:['sprint',{},(p,u,ph)=>{/* film it. Then don't. Then film it. */if(Math.sin(ph*.3)>-.3){p.aR=-1.25;p.eR=-1.05;p.zR=.1;p.hy=-.28;p.hd=.15}}],
 hank:['lumber',{k:.8,wide:.1,arm:.7,zA:.35,el:-.9,sp:.3,hd:.25,bx:.12,fl:.03},null],
 merv:['lumber',{k:.58,hd:.5,sp:.35},(p,u)=>{/* he is cold. He just wants to be warm. Arms round himself the whole way. */p.aL=p.aR=-.95;p.eL=p.eR=-2.1;p.zL=-.45;p.zR=.45}],
 todd:['jog',{ao:-.4,el:-.9},(p,u,ph)=>{/* not sure about any of it: looks round, and every so often all but stops to check */p.hy=Math.sin(ph*.4)*.55;const w=Math.sin(ph*.17);if(w>.85){p.sp-=.2;p.hd-=.2;p.aL=p.aR=-.9;p.eL=p.eR=-1.3}}],
 pappy:['hobble',{sp:.5},(p,u)=>{/* hands out in front where the walker would be */p.aL=p.aR=-1.1;p.eL=p.eR=-.55;p.zL=.05;p.zR=-.05}],
 mort:['walk',{k:1.25,D:.55,kn:.9,kl:.2,arm:.95,el:-1.75,ep:.2,sp:.12,bx:.12,st:.2,R:3.3},(p,u,ph)=>{/* NEVER ONCE LATE: he does not run. He power-walks, and gets there on time. */p.hy=Math.sin(ph*.5)>.9?.5:0}],
 edric:['prim',{},(p,u)=>{p.zL=p.zR=0}],
 ratchet:['jog',{arm:.15},(p,u)=>{/* reading the statement as he goes */p.aL=p.aR=-1.0;p.eL=p.eR=-1.05;p.zL=-.22;p.zR=.22;p.hd=.42}],
 kyron:['pump',{zA:.55,sp:.05,hd:-.1,st:.35,arm:1.3},null],
 saphhy:['toddle',{fall:1,arm:.15,ao:.1,zA:.25,el:0,hd:.55,sp:.3},(p,u)=>{/* the other mood: fists down, head down, coming */p.zL=.2;p.zR=-.2}],
 feed0:null};
/* the resolved presets, built once (no work per frame) */
const MVP={};for(const id in MVRUN){const e=MVRUN[id];if(!e)continue;MVP[id]=Object.assign({},MVDEF,MVSTY[e[0]]||{},e[1]||{},{kind:e[0],fx:e[2]||null})}
const MVP0=Object.assign({},MVDEF,{kind:'sprint',fx:null});
let _lt=0,_lk=0;
function mvLeg(u,D,a,sa,P){if(u<D){const w=u/D;_lt=-Math.asin(sa*(1-2*w));_lk=P.sk*Math.sin(MVPI*w);return}
 const w=(u-D)/(1-D),e=w*w*(3-2*w);_lt=a-2*a*e-P.kl*Math.sin(MVPI*w)+(w<.3?P.ob*Math.sin(MVPI*w/.3):0);_lk=P.kn*Math.sin(MVPI*Math.min(1,w*1.15))}
/* the planted-foot stride. Returns u, where in the stride (0: left foot coming down) */
function mvStride(c,ph,p,P){const L=MVLEG[c.id]||MVL0,Le=L.th+L.sh,k=P.k,D=P.D;let u=ph*k/MV2P;u-=Math.floor(u);
 const sa=Math.min(.9,D*MVPI/(P.R*k*Le*L.s)),a=Math.asin(sa);
 mvLeg(u,D,a,sa,P);const tL=_lt,kL=_lk;mvLeg(u<.5?u+.5:u-.5,D,a,sa,P);const tR=_lt,kR=_lk;
 p.br=P.br;p.lL=tL-P.br;p.lR=tR-P.br;p.kL=kL;p.kR=kR;p.oL=P.wide;p.oR=-P.wide;
 const dL=L.th*Math.cos(tL)+(L.sh+.03)*Math.cos(tL+kL),dR=L.th*Math.cos(tR)+(L.sh+.03)*Math.cos(tR+kR);
 let f=0;if(D<.5){const v=u<.5?u:u-.5;if(v>D)f=P.fl*Math.sin(MVPI*(v-D)/(.5-D))}
 p.by=Math.max(dL,dR)+.05-L.hy+f;
 const ca=Math.cos(MV2P*(u-D));p.aL=P.ao-P.arm*ca;p.aR=P.ao+P.arm*ca;p.eL=P.el-P.ep*Math.max(0,ca);p.eR=P.el-P.ep*Math.max(0,-ca);p.zL=P.zA;p.zR=-P.zA;
 p.sp=P.sp+f*.6;p.hd=P.hd-f*.8;p.bx=P.bx*Math.sin(MV2P*(u-D/2));p.st=P.st*ca;return u}
/* a skip: step-hop, step-hop. The left lands, hops on itself and the right comes through high */
function mvSkip(c,ph,p,P){const u=mvStride(c,ph,p,P),h=u<.5?Math.sin(u*2*MVPI):0;if(h>0){p.by+=h*.07;p.kR+=h*.7;p.lR-=h*.45}else{p.kL+=-h*.35}p.aL-=.2;p.aR-=.2;return u}
/* toddlers: short quick steps, and every couple of seconds the top half gets ahead of the legs and they nearly go over, and scramble to catch it */
function mvToddle(c,ph,p,P){const fall=Math.max(0,Math.sin(ph*.33+c.id.length))**6;const Q=fall>.05?Object.assign(_tq,P,{k:P.k*(1+fall*.5)}):P;const u=mvStride(c,ph,p,Q);if(fall>.05){p.sp+=fall*.5;p.br+=fall*.28;p.lL-=fall*.28;p.lR-=fall*.28;p.hd-=fall*.4;p.aL-=fall*1.2;p.aR-=fall*1.2;p.zL+=fall*.3;p.zR-=fall*.3}return u}
const _tq={};
/* dogs: a proper bound on all fours. Back legs push together-ish, the front pair reach, the back flexes. Louie has the zoomies; Beef is a bulldog and rolls with it. */
function mvGallop(c,ph,p,P){const g=ph*1.4*P.k,s=Math.sin(g),h=Math.sin(g-1.1),hv=P.heavy?1:0;
 p.br=1.4-s*.08;p.by=-.5+Math.max(0,Math.sin(g+.6))*(hv?.05:.09);p.sp=-.1+s*.16;p.hd=1.25-s*.15;
 p.aL=-1.5-s*.75;p.aR=-1.5-Math.sin(g-.35)*.75;p.eL=-.08-Math.max(0,s)*.55;p.eR=-.08-Math.max(0,Math.sin(g-.35))*.55;
 p.lL=-2.25+h*.6;p.lR=-2.25+Math.sin(g-1.45)*.6;p.kL=1.8-h*.65;p.kR=1.8-Math.sin(g-1.45)*.65;p.zL=.14;p.zR=-.14;
 if(hv){p.bx=Math.sin(g*.5)*.12;p.oL=.12;p.oR=-.12}else{/* zoomies: the whole dog leans into a turn nobody asked for */p.bx=Math.sin(ph*.21)*.14;p.hy=Math.sin(ph*.21)*.3}return 0}
/* robots: a piston march. The knee comes straight up, the foot comes straight down, in counts of eight. Cache keeps one hand on the beat. */
function mvRobo(c,ph,p,P){let u=ph*1.05/MV2P;u-=Math.floor(u);const q=Math.floor(u*8)/8,s=Math.sin(q*MV2P),up=Math.max(0,s),dn=Math.max(0,-s);
 p.lL=-up*1.15;p.kL=up*1.5;p.lR=-dn*1.15;p.kR=dn*1.5;p.aL=-1.2*dn+.35*up;p.aR=-1.2*up+.35*dn;p.eL=p.eR=-1.57;p.zL=.08;p.zR=-.08;p.sp=.06;p.hd=.05;p.by=-.03;p.st=(up-dn)*.12;
 if(P.rap){p.aL=-.35;p.eL=-2.2;p.zL=-.5;p.hd=.1+((q*8)%2?.12:0)}return u}
/* the eyes have no legs. The Algorithm leans into it with both arms swept back flat; the Feed glides and every second or so buffers */
function mvGlide(c,ph,p,P){p.by=.06+Math.sin(ph*.5)*.04;
 if(P.naruto){p.sp=.55;p.aL=p.aR=1.15;p.eL=p.eR=-.05;p.zL=.25;p.zR=-.25;p.hd=.1;p.br=.15;p.bx=Math.sin(ph*.35)*.08}
 else{const b=(ph*.31)%1;p.sp=.3;p.aL=p.aR=.35;p.zL=.4;p.zR=-.4;p.eL=p.eR=-.3;p.hd=.25;if(b>.82){p.sp=.05;p.hd=-.1;p.by=.02;p.bx=Math.sin(ph*40)*.04;p.aL=p.aR=0}}return 0}
function mvPar(c){return MVP[c.id]||MVP0}
runPose=function(c,ph,p){const P=mvPar(c),k=P.kind;let u;
 if(k==='gallop')u=mvGallop(c,ph,p,P);else if(k==='robo')u=mvRobo(c,ph,p,P);else if(k==='glide')u=mvGlide(c,ph,p,P);else if(k==='skip')u=mvSkip(c,ph,p,P);else if(k==='toddle')u=mvToddle(c,ph,p,P);else u=mvStride(c,ph,p,P);
 if(P.fx)P.fx(p,u,ph);return RUNK[c.id]==='gallop'?'gallop':k};
/* for the view: something whose sign flips each time a foot comes down, so the dust comes off the foot that lands */
function mvStep(c,ph){const P=c?mvPar(c):MVP0;return P.kind==='gallop'||P.kind==='robo'||P.kind==='glide'?Math.sin(ph):Math.sin(2*ph*P.k)}
/* chasing a fly: head back, glove hand going up as it comes down. Ours */
function mvChase(c,p,by,near){if(by<1.2)return;const e=Math.min(1,near);p.hd-=.55;p.sp-=.2;p.hy*=.5;if(e>0){p.aL+=(-2.6-p.aL)*e;p.eL+=(-.3-p.eL)*e;p.zL+=(.2-p.zL)*e}}

/* ---- WALKING. The same planted foot, at walking pace, and each walk's business laid over it (the old gait kinds, kept). Ours. ---- */
const MVWK={strut:{k:.85,sp:-.14,arm:.5,hd:-.15,bx:.1},shuffle:{k:1.7,kn:.35,kl:.05,sp:.4,hd:.5,arm:.15},skip:{k:.9},stomp:{k:.8,wide:.08,bx:.14,sp:.18,kn:.8},
 toddle:{k:1.8,wide:.08,bx:.18,arm:.2},tired:{k:1.1,sp:.3,hd:.5,kn:.45,arm:.12},typew:{sp:.12,hd:.35},plain:{}};
const MVWP={};for(const k in MVWK)MVWP[k]=Object.assign({},MVDEF,MVSTY.walk,MVWK[k]);
gait=function(c,ph,p){const k=GAITN[c.id];if(k==='zoom'){runPose(c,ph*1.5,p);return k}
 if(k==='robo'){mvRobo(c,ph*.7,p,{});return k}
 if(k==='glide'){p.lL=p.lR=0;p.kL=p.kR=0;p.by=.04+Math.sin(ph*.5)*.04;p.aL=-.3;p.zL=.6;p.eL=-.2;p.sp=0;p.st=0;return k}
 const P=MVWP[k]||MVWP.plain,u=mvStride(c,ph,p,P),s=Math.sin(MV2P*u);
 if(k==='strut'){p.aL*=1.6;p.zL=.35;p.st=s*.25}
 else if(k==='shuffle'){p.aL=.1;p.eL=-.5}
 else if(k==='skip'){const h=Math.max(0,Math.sin(MV2P*u*2));p.by+=h*.06;p.aL=s*.9}
 else if(k==='stomp'){p.aL=s*.25+.1;p.zL=.5}
 else if(k==='toddle'){p.aL=-.6;p.zL=1.0;p.eL=-.2}
 else if(k==='tired'){p.aL=.05;p.eL=-.1;p.hd=-.5}
 else if(k==='typew'){p.aL=-.75+Math.sin(ph*4)*.05;p.eL=-1.3;p.zL=-.25;p.hd=-.35}
 return k};

/* ---- THE THROW. Every kind now has a wind (the arm going back, the front foot going out), the let-go (at e=.85, which is when the rules let the ball go: a fielder's throw is .17 s
   and e is that over .2) and a follow-through after it (e up to 1.7). Each is four keyframes; e blends between them. ---- */
const MVTH={
 over:{S:{aR:-1.2,eR:-1.3,aL:-1.0,eL:-1.2,sp:.1},C:{sp:-.25,st:-.85,aR:-3.1,eR:-1.5,zR:-.25,aL:-1.55,eL:-.2,zL:.1,lL:-.75,kL:.6,lR:.2,kR:.3,by:-.03,hd:-.1},R:{sp:.35,st:.4,aR:-2.0,eR:-.2,zR:-.1,aL:-.6,eL:-1.4,lL:-.5,kL:.3,lR:.3,kR:.4,by:-.08},F:{sp:.8,st:.9,aR:.45,eR:-.4,zR:.15,aL:.3,eL:-1.3,zL:.3,lL:-.45,kL:.4,lR:-.35,kR:1.25,by:-.12,hd:.2}},
 side:{S:{aR:-1.0,eR:-1.2,aL:-1.0,eL:-1.0,sp:.15},C:{sp:.15,st:-1.1,aR:-.3,zR:-1.45,yR:-.6,eR:-1.0,aL:-1.3,eL:-.6,lL:-.55,kL:.55,lR:.25,kR:.35,by:-.1,bx:-.12},R:{sp:.2,st:.3,aR:-.3,zR:-1.4,yR:.4,eR:-.15,aL:-.4,eL:-1.4,lL:-.45,kL:.4,lR:.3,kR:.4,by:-.12,bx:.05},F:{sp:.45,st:1.05,aR:-.5,zR:-1.0,yR:1.3,eR:-.5,aL:.2,eL:-1.2,lL:-.4,kL:.45,lR:-.25,kR:1.0,by:-.13,bx:.15}},
 sub:{S:{aR:-.6,eR:-.8,sp:.3,kL:.4,kR:.4},C:{sp:.75,st:-.5,aR:1.0,eR:-.25,zR:-.2,aL:-.6,eL:-1.0,lL:-.75,kL:.95,lR:.2,kR:.55,by:-.22},R:{sp:.6,st:.2,aR:-.9,eR:-.2,aL:-.4,eL:-1.1,lL:-.7,kL:.9,lR:.2,kR:.5,by:-.18},F:{sp:.35,st:.6,aR:-2.1,eR:-.3,zR:-.1,aL:.1,eL:-.8,lL:-.5,kL:.6,lR:-.2,kR:.8,by:-.1,hd:-.1}},
 put:{S:{aR:-1.4,eR:-2.0,aL:-.9,eL:-.8,sp:.05},C:{sp:-.2,st:-.75,aR:-1.6,eR:-2.45,zR:-.35,aL:-1.3,eL:-.4,zL:.45,lL:-.35,kL:.55,lR:.2,kR:.55,by:-.14,bx:-.1},R:{sp:.3,st:.5,aR:-1.75,eR:-.3,zR:-.2,aL:-.5,eL:-.8,zL:.35,lL:-.3,kL:.4,lR:.2,kR:.4,by:-.06},F:{sp:.5,st:.85,aR:-1.4,eR:-.1,zR:.1,aL:.1,eL:-.7,zL:.5,lL:-.3,kL:.4,lR:-.2,kR:.9,by:-.1,hd:.2}},
 lob:{S:{aL:-.5,aR:-.5,eL:-.6,eR:-.6,zL:-.15,zR:.15,sp:.2},C:{sp:.55,aL:.55,aR:.55,eL:-.2,eR:-.2,zL:-.12,zR:.12,lL:-.4,lR:-.4,kL:.85,kR:.85,by:-.18,hd:.25},R:{sp:.1,aL:-1.0,aR:-1.0,eL:-.15,eR:-.15,zL:-.1,zR:.1,lL:-.2,lR:-.2,kL:.4,kR:.4,by:-.06},F:{sp:-.12,aL:-2.2,aR:-2.2,eL:-.2,eR:-.2,zL:.05,zR:-.05,lL:0,lR:0,kL:.1,kR:.1,by:.04,hd:-.3}},
 robo:{S:{aR:-1.57,eR:-1.57},C:{aR:-3.14,eR:0,aL:0,eL:0},R:{aR:-3.14,eR:0},F:{aR:-1.57,eR:0,sp:.05}},
 flick:{S:{aR:-1.2,eR:-1.4,aL:.1,eL:-.3,sp:.05},C:{sp:.02,st:-.25,aR:-1.4,eR:-2.1,zR:-.15,aL:.15,eL:-.3,zL:.15,hd:.1},R:{sp:.08,st:.15,aR:-1.4,eR:-.6,zR:-.12,aL:.15,eL:-.3,zL:.15,hd:.05},F:{sp:.06,st:.15,aR:-1.3,eR:-.15,zR:-.1,aL:.15,eL:-.3,zL:.15,hd:-.05}},
 sling:{S:{aR:-1.0,eR:-1.1,aL:-.9,eL:-.9,sp:.1},C:{sp:-.4,st:-.95,aR:-3.5,eR:-.35,zR:-.2,aL:-1.3,eL:-.8,lL:-.95,kL:.95,lR:.3,kR:.3,by:-.04,hd:-.2},R:{sp:.4,st:.6,aR:-1.6,eR:-.1,zR:-.2,aL:-.4,eL:-1.0,lL:-.6,kL:.4,lR:.3,kR:.3,by:-.1},F:{sp:1.0,st:1.15,aR:.9,eR:-.3,zR:.25,aL:.45,eL:-.8,lL:-.5,kL:.5,lR:-.6,kR:1.5,by:-.16,hd:.35}},
 /* the dogs carry it in the mouth, so they throw it with the head: a duck and a whip of the neck (ours) */
 fling:{S:{hd:.6,sp:.1},C:{hd:1.1,sp:.4,by:-.12,kL:.6,kR:.6,lL:-.3,lR:-.3,st:-.3},R:{hd:-.5,sp:-.25,by:-.02,st:.3,kL:.3,kR:.3},F:{hd:-.6,sp:-.3,by:.02,st:.45,aL:-1.0,aR:-1.0,eL:-.3,eR:-.3}}};
for(const k in MVTH){const T=MVTH[k],ks={};for(const f of['S','C','R','F'])for(const n in T[f])ks[n]=1;T.keys=Object.keys(ks)}
function mvThrow(T,p,e){const K=T.keys;let A,B,w;if(e<.55){A=T.S;B=T.C;w=mvsm(e/.55)}else if(e<.85){A=T.C;B=T.R;w=(e-.55)/.3;w=w*w}else if(e<1.3){A=T.R;B=T.F;w=mvsm((e-.85)/.45)}else{A=T.F;B=T.S;w=mvsm((e-1.3)/.6)*.4}
 for(let i=0;i<K.length;i++){const n=K[i],a=A[n]||0,b=B[n]||0;p[n]=a+(b-a)*w}
 if(T===MVTH.robo){/* the robot one goes up in a hinge, and down in a hinge */const q=e<.4?0:e<.85?1:2;p.aR=q===0?-1.57:-3.14;p.eR=q===0?-1.57:0;if(e>.85){p.aR=-3.14+Math.min(1,(e-.85)*3)*1.6;p.eR=0}}}
for(const k in MVTH){const T=MVTH[k];THROWS[k]=function(t,p,e){mvThrow(T,p,e)}}
Object.assign(THROWK,{louie:'fling',beef:'fling',will:'over',erin:'over',ranger:'over',zeke:'flick',june:'side',todd:'over',vern:'flick',ratchet:'side',bobbys:'over',hank:'put',kael:'sling'});
Object.assign(THROWN,{fling:'FLINGS IT WITH THE HEAD'});

/* ---- WAITING FOR IT: a ready stance of their own each, built on the six old ones (ours) ---- */
const MVRDY={
 will:['set',(t,p)=>{/* checks the phone between pitches */p.aR=-1.15;p.eR=-1.7;p.zR=.1;p.hd=.7}],
 erin:['low',(t,p)=>{p.aL=p.aR=-.75;p.eL=p.eR=-.9;p.zL=-.1;p.zR=.1}],
 marcus:['knees',(t,p)=>{p.hd+=Math.sin(t*4)*.08}],
 louie:['dogbow',(t,p)=>{/* the play bow: front down, tail end up, ready to go */p.by+=Math.abs(Math.sin(t*4))*.03;p.hy=Math.sin(t*1.3)*.3}],
 beef:['dogsit',(t,p)=>{/* THE LONG LOOK */p.hy=Math.sin(t*.3)*.08}],
 bottie:['still',(t,p)=>{p.hy=Math.round(Math.sin(t*.9)*2)*.3}],
 cache:['still',(t,p)=>{p.hd=.05+(Math.floor(t*4)%2)*.1;p.aL=-.35;p.eL=-2.2;p.zL=-.5}],
 bibi:['tall',(t,p)=>{p.aL=p.aR=.45;p.eL=p.eR=-1.2;p.zL=-.05;p.zR=.05;p.hd=-.15}],
 mama:['set',(t,p)=>{p.aL=-.65;p.eL=-1.95;p.zL=-.15;p.bx=Math.sin(t*2.2)*.06}],
 corbin:['bounce',(t,p)=>{if(Math.sin(t*.8)>.75){p.aR=-1.9;p.eR=-2.3;p.zR=.1}}],
 derek:['knees',(t,p)=>{p.hy=-.3}],
 gasguy:['tall',(t,p)=>{p.aL=p.aR=-.9;p.eL=p.eR=-2.0;p.zL=-.4;p.zR=.4;p.hd=-.1;p.kR=Math.max(0,Math.sin(t*9))*.12}],
 nexx:['bounce',(t,p)=>{p.aR=-2.6;p.eR=-.4;p.hd=-.2}],
 ranger:['low',(t,p)=>{p.hy=Math.sin(t*.5)*.4}],
 thorn:['knees',(t,p)=>{p.hd+=.15}],
 gvir:['tall',(t,p)=>{p.aL=.15;p.aR=.15;p.eL=p.eR=-1.6;p.zL=.6;p.zR=-.6}],
 elder:['knees',(t,p)=>{p.aL=p.aR=-.55;p.eL=p.eR=-.35;p.zL=-.25;p.zR=.25;p.sp=.38;p.kL=p.kR=.35;p.lL=p.lR=-.15;p.by=-.02}],
 oracle:['tall',(t,p)=>{p.aL=p.aR=-.55;p.eL=p.eR=-1.3;p.zL=-.3;p.zR=.3;p.hd=-.05}],
 kael:['low',(t,p)=>{p.eR=-.6+Math.sin(t*3)*.2}],
 bobbys:['set',(t,p)=>{p.aR=-.55;p.zR=-1.25;p.eR=-2.45}],
 byron:['tall',(t,p)=>{p.aL=p.aR=-.9;p.eL=p.eR=-2.0;p.zL=-.4;p.zR=.4;p.hd=.3}],
 ruby:['bounce',(t,p)=>{/* MINE: both hands out for it, grabbing */const g=Math.sin(t*9);p.aL=p.aR=-1.6;p.eL=p.eR=-.3+g*.2}],
 algo:['still',(t,p)=>{p.by=.04+Math.sin(t*1.5)*.03;p.hy=Math.sin(t*.6)*.5}],
 zeke:['set',(t,p)=>{p.aL=p.aR=-1.05;p.eL=p.eR=-1.1+Math.sin(t*14)*.08;p.zL=-.2;p.zR=.2;p.hd=.55}],
 june:['low',(t,p)=>{p.zL=.55;p.zR=-.55;p.eL=p.eR=-1.5}],
 brick:['knees',(t,p)=>{p.hd-=Math.sin(t*4)*.08}],
 gary:['still',(t,p)=>{p.aL=p.aR=0;p.eL=p.eR=-.1;p.zL=.05;p.zR=-.05;/* a cold one, now and then */if(t%7<1.2){p.aR=-1.2;p.eR=-2.4;p.zR=.25;p.hd=-.35}}],
 glenn:['tall',(t,p)=>{if(Math.sin(t*.7)>.6){p.aR=-2.75;p.eR=-.4;p.zR=-.35+Math.sin(t*9)*.3}}],
 trish:['low',(t,p)=>{p.aR=-1.4;p.eR=-.1;p.zR=-.05}],
 vern:['tall',(t,p)=>{p.aL=p.aR=.12;p.eL=p.eR=-.5;p.zL=-.05;p.zR=.05;p.sp=.2;p.hd=.3}],
 desmond:['set',(t,p)=>{p.aL=-.45;p.eL=-1.55;p.zL=-.1+Math.sin(t*3)*.05}],
 volt:['bounce',(t,p)=>{p.aR=-1.25;p.eR=-1.05;p.hy=-.25}],
 hank:['knees',(t,p)=>{p.oL=.32;p.oR=-.32;p.hd+=Math.sin(t*.4)*.1}],
 merv:['knees',(t,p)=>{p.aL=p.aR=-.95;p.eL=p.eR=-2.1;p.zL=-.45;p.zR=.45}],
 todd:['tall',(t,p)=>{p.aL=p.aR=-.5;p.eL=p.eR=-1.3;p.hy=Math.sin(t*.9)*.6}],
 pappy:['knees',(t,p)=>{/* SPEAK UP */p.aR=-.5;p.zR=-1.1;p.eR=-2.5;p.hy=-.3}],
 mort:['tall',(t,p)=>{/* checks the watch: he is never once late */p.aL=-1.3;p.eL=-1.9;p.zL=-.2;p.hd=.45}],
 edric:['tall',(t,p)=>{p.aL=p.aR=-.6;p.eL=p.eR=-1.2;p.zL=-.28;p.zR=.28}],
 ratchet:['set',(t,p)=>{p.aL=p.aR=-1.0;p.eL=p.eR=-1.05;p.zL=-.22;p.zR=.22;p.hd=.6}],
 kyron:['bounce',(t,p)=>{/* a flex between pitches */if(Math.sin(t*.9)>.7){p.aL=-1.4;p.zL=1.1;p.eL=-2.2;p.aR=-1.4;p.zR=-1.1;p.eR=-2.2}}],
 saphhy:['still',(t,p)=>{p.aL=p.aR=-.9;p.eL=p.eR=-2.0;p.zL=-.4;p.zR=.4;p.hd=.3}],
 feed:['still',(t,p)=>{p.hy=Math.sin(t*12)*.12;p.by=.04}]};
READYS.dogbow=(t,p)=>{p.br=.55;p.by=-.3;p.sp=-.2;p.hd=-.1;p.aL=p.aR=-1.15;p.eL=p.eR=-.15;p.zL=.15;p.zR=-.15;p.lL=p.lR=-.75;p.kL=p.kR=1.2};
READYS.dogsit=(t,p)=>{p.by=-.32;p.lL=p.lR=-1.45;p.kL=p.kR=2.1;p.sp=-.25;p.aL=p.aR=-.25;p.eL=p.eR=-.1;p.zL=.12;p.zR=-.12;p.hd=-.1;p.oL=.2;p.oR=-.2};
for(const id in MVRDY){const b=MVRDY[id][0],f=MVRDY[id][1];READYS['mv_'+id]=(t,p)=>{READYS[b](t,p);f(t,p)};READYK[id]='mv_'+id}

/* ---- DIVE, SCOOP, CATCH, TAG, STOMP, LEAP: each has a shape over time now (u is seconds into it), and each group does it its own way (ours) ---- */
const MVG={louie:'dog',beef:'dog',bottie:'robo',cache:'robo',ruby:'baby',saphhy:'baby',elder:'old',pappy:'old',oracle:'old',mort:'old',thorn:'shell',merv:'shell',algo:'eye',feed:'eye'};
const mvg=c=>MVG[c.id]||'';
const mvl=(a,b,w)=>a+(b-a)*w;
const MVF={
 dive(c,u,t,p){const g=mvg(c);
  if(g==='old'){/* nobody at that age dives: down on one knee, glove out, and a hand on the knee coming up */const e=mvsm(u/.12),r=mvsm((u-.42)/.18);p.by=mvl(-.35*e,0,r);p.lL=-1.2*e*(1-r);p.kL=1.4*e*(1-r);p.lR=.3*e*(1-r);p.kR=1.9*e*(1-r);p.sp=.7*e*(1-r)+.2;p.aL=-1.2*e;p.eL=-.2;p.aR=-.4;p.eR=-.6;p.hd=.4;return}
  if(g==='shell'){/* goes over on the shell like a turtle, legs going */const e=mvsm(u/.15),r=mvsm((u-.4)/.2);p.br=-1.3*e*(1-r);p.by=-.55*e*(1-r);p.lL=-1.2+Math.sin(t*22)*.4;p.lR=-1.2-Math.sin(t*22)*.4;p.kL=p.kR=1.0;p.aL=-2.4*e;p.aR=-.6+Math.sin(t*20)*.4;p.zL=.5;p.zR=-.8;p.hd=-.3*e;if(r>0){p.lL*=1-r;p.lR*=1-r}return}
  if(g==='eye'){const e=Math.sin(Math.min(1,u/.5)*MVPI);p.br=.9*e;p.by=-.2*e;p.aL=p.aR=-2.8*e;p.eL=p.eR=-.1;p.sp=.2;return}
  /* everybody else lays out: a load, the flight at full stretch, the landing (a squash), on the belly with it, and up */
  const ld=mvsm(u/.06),fl=mvsm((u-.05)/.1),ln=Math.max(0,1-Math.abs(u-.21)/.06),up=mvsm((u-.42)/.17),rob=g==='robo';
  p.br=mvl(0,rob?1.5:1.3,fl)*(1-up)+.25*up;p.by=-.15*ld*(1-fl)+mvl(0,-.48,fl)*(1-up)-ln*.07-.1*up;p.sp=(rob?0:.6*ld*(1-fl)+.25*fl)*(1-up)+.3*up;
  p.aL=p.aR=mvl(.4*ld,rob?-3.1:-2.85,fl)*(1-up)-.4*up;p.eL=p.eR=rob?0:-.1;p.zL=.15;p.zR=-.15;
  p.lL=rob?0:mvl(-.5*ld,.25,fl)*(1-up)-.9*up;p.lR=rob?0:mvl(-.3*ld,.5,fl)*(1-up)+.2*up;p.kL=rob?0:mvl(.8*ld,.3+ln*.4,fl)*(1-up)+1.3*up;p.kR=rob?0:mvl(.6*ld,.7+ln*.6,fl)*(1-up)+1.6*up;
  p.hd=.65*(1-up)-ln*.2;if(g==='baby'&&u>.2&&u<.45){/* a belly flop, feet going */p.kL+=Math.max(0,Math.sin(t*26))*.9;p.kR+=Math.max(0,-Math.sin(t*26))*.9}
  if(g==='dog'){p.hd=1.0;p.aL=p.aR=mvl(-1.5,-2.4,fl)*(1-up)-1.4*up}},
 scoop(c,u,t,p){const g=mvg(c),d=mvsm(u/.13),r=mvsm((u-.22)/.2),e=d*(1-r);
  if(g==='dog'){/* nose down to it */p.br=1.0*e+.2;p.by=-.35*e;p.hd=1.4*e;p.aL=p.aR=-1.4*e;p.lL=p.lR=-1.0*e;p.kL=p.kR=1.5*e;return}
  if(g==='robo'){/* folds at one hinge and unfolds */const q=u<.3?1:0;p.sp=1.4*q;p.aL=p.aR=-1.0*q;p.eL=p.eR=0;p.hd=-.2*q;return}
  if(g==='baby'){/* squats flat and picks it up in both hands */p.by=-.3*e;p.lL=p.lR=-1.5*e;p.kL=p.kR=2.2*e;p.oL=.3;p.oR=-.3;p.aL=p.aR=-.9*e-.3;p.eL=p.eR=-.4;p.zL=-.1;p.zR=.1;p.sp=.3*e;p.hd=.6;return}
  if(g==='old'||g==='shell'||c.id==='gary'||c.id==='vern'){/* bends at the waist, legs straight, one hand on the knee */p.sp=1.25*e;p.by=-.04*e;p.lL=p.lR=-.15*e;p.kL=p.kR=.15*e;p.aL=-.4*e;p.eL=-.3;p.aR=-.25;p.eR=-.9;p.zR=-.2;p.hd=.4*e;return}
  /* down with the knees, glove to the floor, and the body comes up through it */p.by=-.3*e;p.lL=-1.25*e;p.lR=-.9*e;p.kL=1.7*e;p.kR=1.5*e;p.sp=1.15*e;p.hd=-.4*e;p.aL=p.aR=-.25*e-.4*r;p.eL=p.eR=-.25-r*.8;p.zL=-.1;p.zR=.1},
 catching(c,u,t,p){const g=mvg(c),sq=Math.max(0,1-Math.abs(u-.06)/.08),pull=mvsm((u-.12)/.2);
  /* hands out for it, a squash as it hits, and it comes in to the chest */
  p.aL=mvl(-1.6,-1.0,pull);p.aR=mvl(-1.35,-.9,pull);p.eL=mvl(-.5,-1.9,pull);p.eR=mvl(-.7,-1.9,pull);p.zL=mvl(-.15,-.4,pull);p.zR=mvl(.15,.4,pull);
  p.sp=.15+sq*.25;p.by=-.04-sq*.1;p.kL=p.kR=.5+sq*.35;p.lL=p.lR=-.3-sq*.15;p.hd=-.1+pull*.4;
  if(g==='dog'){p.aL=p.aR=-.2;p.eL=p.eR=-.1;p.hd=-.4+sq*.6;p.sp=-.1}
  else if(g==='robo'){p.aL=p.aR=-1.57;p.eL=p.eR=u<.12?0:-1.57;p.zL=p.zR=0}
  else if(c.id==='corbin'&&u>.3){/* a kiss for the ball */p.aR=-1.9;p.eR=-2.4;p.zR=.15}
  else if(c.id==='will'&&u>.25){/* he checks it, like a build */p.hd=.75;p.aR=-1.3;p.eR=-1.6}},
 tagp(c,u,t,p){const g=mvg(c),e=mvsm(u/.07),r=mvsm((u-.3)/.2),k=e*(1-r)+.35*r;
  /* he commits: a big step in, down low, the glove slapped on and held */
  p.sp=.85*k;p.st=.55*k;p.aR=-1.25*k;p.eR=-.12;p.zR=.2*k;p.aL=-.4*k+.4*(1-k);p.eL=-1.0*k;p.zL=.3*k;p.lL=-.95*k;p.kL=1.2*k;p.lR=.35*k;p.kR=.5*k;p.by=-.22*k;p.hd=.25*k;
  if(u>.06&&u<.12){p.by-=.05;p.aR-=.15}
  if(g==='dog'){p.br=.7*k;p.hd=1.1*k;p.aL=p.aR=-1.3*k}else if(g==='robo'){p.aR=-1.57;p.eR=0;p.st=0;p.sp=.3*k}else if(g==='baby'){/* not a tag, a hug */p.aL=p.aR=-1.4*k;p.zL=-.4*k;p.zR=.4*k;p.eL=p.eR=-.6}},
 stomp(c,u,t,p){const g=mvg(c),lift=mvsm(u/.12)*(1-mvsm((u-.12)/.05)),hit=Math.max(0,1-Math.abs(u-.18)/.07),e=1-mvsm((u-.55)/.3);
  if(g==='dog'&&c.id==='beef'){/* sits on the bag to make the point */const s=mvsm(u/.15);READYS.dogsit(t,p);for(const k of PK)p[k]*=s;p.by-=hit*.05;return}
  if(g==='dog'){/* round and round on it */p.br=.5;p.by=-.2;p.hy=Math.sin(t*14)*.6;p.aL=p.aR=-1.2;p.lL=p.lR=-.7;p.kL=p.kR=1.2;return}
  if(g==='baby'){/* both feet, jump on it */const j=Math.abs(Math.sin(u*14));p.by=j*.1*e;p.kL=p.kR=(1-j)*.6;p.lL=p.lR=-(1-j)*.3;p.aL=p.aR=-2.4*e;p.eL=p.eR=-.3;p.zL=.4;p.zR=-.4;return}
  const big=g==='shell'||c.id==='hank'||c.id==='gary'||c.id==='brick'||c.id==='marcus'?1.4:1;
  /* the foot comes up and goes down on the bag; the glove hand goes up with it in */
  p.lR=(-1.3*lift*big-.55*hit)*e;p.kR=(1.5*lift*big+.15)*e;p.lL=.2*e;p.kL=(.35+hit*.4)*e;p.by=(-.04-hit*.1*big)*e;p.sp=(.15+hit*.2)*e;
  p.aR=-2.55*e;p.eR=-.35;p.zR=-.15;p.aL=-.3;p.eL=-.6;p.zL=.25;p.hd=(-.15+hit*.3)*e;
  if(g==='robo'){p.kR=lift>0?1.57:0;p.lR=lift>0?-1.57:0;p.aR=-3.14*e;p.eR=0}},
 leap(c,u,t,p){const g=mvg(c),e=Math.sin(Math.min(1,u/.5)*MVPI);POSE.leap(t,p);p.kL=.3+.9*e;p.kR=.5+.7*e;p.aL-=.2*e;if(g==='dog'){p.br=-.4*e;p.aL=p.aR=-2.6}else if(g==='baby'){p.aL=p.aR=-2.8;p.kL=p.kR=1.2*e}}};

/* ---- THE SLIDE, AND WHAT THEY DO WHEN THEY GET THERE (ours) ----
   Feet first, head first, a belly flop, a plank, a turtle spin on the shell, and the ones who do not slide at all. At the end they pop up. */
const MVSL={louie:'belly',beef:'belly',ruby:'belly',saphhy:'feet',bottie:'plank',cache:'plank',thorn:'shell',merv:'shell',algo:'hover',feed:'hover',elder:'none',pappy:'none',oracle:'none',mort:'none',
 marcus:'head',brick:'head',kael:'head',gasguy:'head',june:'head',trish:'head',nexx:'head',volt:'head',kyron:'head'};
function mvSlide(m,c,t,p){const k=MVSL[c.id]||'feet';if(m.mvSL===undefined||t-m.mvSLt>.5)m.mvS0=t;m.mvSLt=t;m.mvSL=1;
 const a=t-m.mvS0,post=t-m.slT,up=mvsm((post-.18)/.24),dn=1-up;
 if(k==='none'){/* no slide at that age: pulls up, both hands on the knees, made it */POSE.idle(t,p);const e=mvsm(a/.15)*dn;p.sp+=.7*e;p.aL=p.aR=-.55*e;p.eL=p.eR=-.3;p.kL=p.kR=.4*e;p.lL=p.lR=-.25*e;p.by-=.06*e;if(c.id==='mort'){p.sp=.05;p.aL=-1.3;p.eL=-1.9;p.zL=-.2;p.hd=.4}return}
 if(k==='hover'){const e=mvsm(a/.1)*dn;p.br=.6*e;p.by=-.12*e;p.aL=p.aR=-2.6*e;p.sp=.3*e;return}
 if(k==='shell'){/* over on the shell and spinning on it into the bag */const e=mvsm(a/.12)*dn;p.br=-1.35*e;p.by=-.55*e;p.bt=a*14*e;p.lL=p.lR=-1.1*e;p.kL=p.kR=1.0*e;p.aL=p.aR=-2.2*e;p.zL=.6;p.zR=-.6;return}
 if(k==='head'||k==='belly'||k==='plank'){const e=mvsm(a/.08)*dn;POSE.dive(t,p);for(const n of PK)p[n]*=e;if(k==='plank'){p.eL=p.eR=0;p.lL=p.lR=0;p.kL=p.kR=0;p.br=1.45*e}
  if(k==='belly'){p.kL=(.6+Math.max(0,Math.sin(t*28))*.9)*e;p.kR=(.6+Math.max(0,-Math.sin(t*28))*.9)*e;p.hd=.9*e}
  /* up onto the knees, then the feet */if(up>0){p.by-=.15*Math.sin(up*MVPI);p.kL+=1.2*Math.sin(up*MVPI);p.kR+=1.2*Math.sin(up*MVPI)}return}
 /* feet first: down on the hip, the lead leg out straight, the other tucked, one arm up to keep the hands out of it */
 const e=mvsm(a/.07);POSE.slide(t,p);for(const n of PK)p[n]*=e*dn;
 if(up>0){/* the pop-up: the tucked leg plants and he comes up over it */const s=Math.sin(up*MVPI);p.by-=.1*s;p.kR+=1.0*s;p.lR-=.6*s;p.sp+=.3*s}}
/* the safe sign: they give it themselves (ours) */
function mvSafe(c,a,t,p){const g=mvg(c),e=mvsm(a/.12);WATCH.safe(t*1.5,p);
 if(g==='robo'){p.aL=p.aR=0;p.zL=1.57*e;p.zR=-1.57*e;p.eL=p.eR=0;p.sp=0}
 else if(g==='dog'){READYS.dogsit(t,p);p.hd=-.3;p.hy=Math.sin(t*3)*.2}
 else if(g==='baby'){POSE.clap(t,p);p.by+=Math.abs(Math.sin(t*10))*.04}
 else if(c.id==='corbin'&&a>.5){p.aR=-1.9;p.eR=-2.3;p.zR=.1}
 else if(c.id==='mort'){POSE.idle(t,p);p.aL=-1.3;p.eL=-1.9;p.zL=-.2;p.hd=.45}}
/* out: the air goes out of them. A beat of not believing it, then everything sags, then the mope (ours) */
function mvOut(c,a,t,p){const g=mvg(c);if(a>.5){poseBy(MOPE,c,'sad')(t,p);return}
 POSE.idle(t,p);const sh=a<.12?1:0,d=mvsm((a-.1)/.3);
 if(sh){p.sp=-.12;p.hd=-.25;p.aL=p.aR=-.5;p.eL=p.eR=-1.2;p.zL=.3;p.zR=-.3;p.by=.02}
 else{p.sp=.15+.5*d;p.hd=.5*d;p.aL=p.aR=.05;p.eL=p.eR=-.05;p.zL=.08;p.zR=-.08;p.kL=p.kR=.35*d;p.lL=p.lR=-.2*d;p.by=-.08*d;
  if(g==='robo'){/* powers down */p.sp=.9*d;p.hd=.6*d;p.kL=p.kR=0;p.lL=p.lR=0;p.by=0}else if(g==='dog'){READYS.dogsit(t,p);p.hd=.6*d}else if(g==='baby'){p.by=-.3*d;p.lL=p.lR=-1.4*d;p.kL=p.kR=2.0*d;p.sp=.1}}}
