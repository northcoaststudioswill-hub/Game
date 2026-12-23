/* =====================================================================
   FIVE HOLE — the moves. Modelled on the skill-stick moves in EA's NHL games:
     side                    stickhandle deke (was already here)
     side, then pull back    TOE DRAG: puck dragged back across you, out of the poke
     side, then other side   BETWEEN THE LEGS: through your skates, nobody can reach it
     side, round the bottom  SPIN-O-RAMA: a full turn with the puck shielded
       to the other side
     side, over the top      LACROSSE (the Michigan): puck up on the blade;
       to the other side       flick up to throw it in
     hold a side             ONE-HANDED REACH: puck out wide, away from them
   Passing: hold PASS and let go = SAUCER (over sticks); PASS while pulling the
   left stick back against your skating = DROP pass for whoever is behind you.
   Without the puck: a poke from behind is a STICK LIFT (better odds), and a
   carrier with their back to you is protecting it (worse odds).
   Buttons scheme: DEKE twice fast = between the legs, DEKE pulling back =
   toe drag, DEKE with TURBO held = spin, hold DEKE = lacrosse.
   ===================================================================== */
const MV={
 deke:{n:'DEKE',dur:.44,ev:.55},
 toe:{n:'TOE DRAG',dur:.6,ev:.45,poke:1,cd:.9,st:7},
 btl:{n:'BETWEEN THE LEGS',dur:.52,ev:.7,poke:1,cd:1.1,st:9},
 spin:{n:'SPIN-O-RAMA',dur:.68,ev:.85,poke:1,cd:1.5,st:14},
 lax:{n:'LACROSSE',dur:.3,ev:0,cd:1.6,st:6}};
const MVC=['','toe','btl','spin','lax'];
const LAXT=1.6;
function mvIs(p){return MV[p.st]&&p.st!=='deke'?MV[p.st]:null}
/* start a move; side is +1 / -1 in the carrier's own frame (+1 = to their left, the way p.dk already works) */
function startMove(p,k,side){const M=MV[k],f=fwd(p);if(!M||GM.puck.own!==p)return false;const up=k==='spin'&&p.st==='toe'&&p.t<.4,dbl=k==='toe'&&(p.st==='toe'&&p.t>.18||GM.t-(p.toeE||-9)<.35)&&!p.dbl;if(k!=='lax'&&p.cdM>0&&!up&&!dbl)return false;
 /* a second toe drag straight out of the first: back the other way */
 if(dbl)side=-(p.dk||1);p.dbl=dbl;
 side=side||p.dk||1;if(k==='lax'){if(p.lax>0)return false;p.lax=LAXT;p.st='laxup';p.t=0;p.dk=side;p.cdM=M.cd*(1-.1*bl(p,'silk'))*(1-.34*plG(p,'feather'));p.stam=Math.max(0,p.stam-M.st);mvShow(p,k);fxs2('tick');return true}
 p.st=k;p.t=0;p.dk=side;p.cdM=M.cd*(1-.1*bl(p,'silk'))*(1-.34*plG(p,'feather'));p.cdD=Math.max(p.cdD,.5);p.mvT=GM.t;p.stam=Math.max(0,p.stam-M.st);p.lax=0;
 /* v0.76 no shove at the start: the body goes over with the puck, through the move (moveShift) */
 p.mvFree=0;if(k==='toe'){p.vx*=.86;p.vz*=.86}else if(k==='spin'){p.vx*=.93;p.vz*=.93}
 if(MVGO[k])MVGO[k](p,side);mvShow(p,k);if(dbl&&p.i===GM.you)p.mvName='DOUBLE TOE DRAG';fxs2('stop');if(p.human==='local'&&!p.lp){life('moves');p.stats.mv++}
 /* the defender in front has to read it */
 beatGuess(p,MVEX[k]?-side:side,k==='toe'?(dbl?.1:0):k==='btl'?.06:.1);return true}
function mvShow(p,k){if(p.i===GM.you){p.mvName=MV[k].n;p.mvShowT=.9}}
/* where the puck sits on the stick: [forward, side, height] in the carrier's frame */
/* where the puck rides: CL out on the forehand side, so the camera behind you sees it past your body.
   LAT maps a -1..1 hand position to a lateral spot: the forehand goes 4.6 wider, the backhand crosses all the way
   over to the far side of the body (-4.6), so a dangle swings the puck out of your shadow on both sides. */
const CL=4.4,LAT=u=>u>=0?CL+u*4.6:CL+u*9;
/* v0.76 a move is four beats: sell it, plant, bring it across, drive out. u is how far through, 0 to 1 */
const mvU=p=>clamp(p.t/(MV[p.st]?MV[p.st].dur:1),0,1);
/* how far the whole man has gone over, in feet of ice, by then: + is the side the move was called to */
/* more moves can be hung on these (hands.js): where the puck goes, what happens at the start, which side it stays on and he goes out of it */
const MVP={},MVGO={},MVCS={toe:-.75,btl:-.75,deke:.55,spin:0},MVEX={toe:-1,btl:-1};
const MSH={deke:u=>-1.2*ss(0,.2,u)+11.5*ss(.2,.85,u),toe:u=>2.6*ss(0,.28,u)-13.5*ss(.3,.92,u),btl:u=>7.5*ss(.1,.8,u),spin:u=>10*ss(.05,.8,u)};
function moveShift(p,dt){const F=MSH[p.st];if(!F||p.mvFree)return;const D=MV[p.st].dur,a=clamp((p.t-dt)/D,0,1),b=clamp(p.t/D,0,1),k=(F(b)-F(a))*(p.dk||1)*(.8+p.attr.hnd*.0035),f=fwd(p);p.x+=f[1]*k;p.z-=f[0]*k}
/* the hands are quick, not instant. What the puck is asked to do is walked there, so it never jumps across a body; after a move it stays on the side it finished and drifts back */
function carryAt(p,dt){const pk=GM.puck,H=HND(p),w=carryOff(p);
 /* a pass into the feet: in off the skate first, then up to the blade */
 {const kA=GM.t-(p.kickT||-9);if(kA<.32){const k=1-ss(.14,.32,kA);w[0]=w[0]*(1-k)+1.2*k;w[1]=w[1]*(1-k)-1.6*k}}
 if(MSH[p.st]&&!p.mvFree)p.cs=(MVCS[p.st]||0)*(p.dk||1)*H,p.csT=GM.t;else if(GM.t-(p.csT||-9)>.18)p.cs=(p.cs||0)*(1-Math.min(1,1.7*dt));
 if(!p.co||pk.coO!==p||p.coT===undefined||GM.t-p.coT>.1){pk.coO=p;const sy=p.yaw+spinYaw(p),s=Math.sin(sy),c=Math.cos(sy),dx=pk.x-p.x,dz=pk.z-p.z;let a=dx*s+dz*c,b=(dx*c-dz*s)*H;const l=hyp(a,b);if(l>12){a*=12/l;b*=12/l}p.co=[a,b,Math.min(pk.y||0,4)]}
 p.coT=GM.t;const r=(78+p.attr.hnd*.55)*dt,o=p.co,dx=w[0]-o[0],dy=w[1]-o[1],l=hyp(dx,dy),k=l>r?r/l:1;o[0]+=dx*k;o[1]+=dy*k;o[2]+=clamp(w[2]-o[2],-40*dt,40*dt);return[o[0],o[1]*H,o[2]]}
/* v0.82 which side of him the blade's on: 1 right, -1 left. Everything below here is thought out for a right-hander and turned over at the end */
const HND=p=>p.ch&&p.ch.lh?-1:1;
function carryOff(p){if(HND(p)>0)return carryOff0(p);const d=p.dk,s=p.sh,r=p.reach;p.dk=-(d||1);p.sh=-(s||0);p.reach=-(r||0);const o=carryOff0(p);p.dk=d;p.sh=s;p.reach=r;return o}
function carryOff0(p){const T=p.t,s=p.dk||1;if(MVP[p.st])return MVP[p.st](p);
 switch(p.st){
  case'toe':{const u=mvU(p),a=ss(0,.26,u),e=ss(.3,.7,u),g=ss(.72,1,u);return[8.2+.8*a-6*Math.sin(e*3.14)*(1-g)-1.4*e*(1-g),LAT(s*(1.12*a*(1-e)-.8*e)),0]}            /* offered out wide on the forehand, the toe goes over it and drags it back to the feet and across, then it's pushed ahead */
  case'btl':{const u=mvU(p),k=ss(.08,.92,u);return[7.4-10*Math.sin(k*3.14),LAT(s*(.7*ss(0,.2,u)-1.5*ss(.25,.85,u))),0]}                       /* back through the skates and out the other side */
  case'spin':{const k=mvU(p);return[6.4-2.2*Math.sin(k*3.14),CL*(1-.3*Math.sin(k*3.14)),0]}                                 /* the body turns; the puck stays on the blade */
  case'deke':{const u=mvU(p),q=p.mvFree?0:1;return[7.6-1.8*Math.sin(ss(.2,.7,u)*3.14),LAT(s*(-.4*q*ss(0,.16,u)*(1-ss(.18,.4,u))+1.05*ss(.2-.2*q*0,.55,u)-.45*ss(.7,1,u))),0]}
  case'laxup':{const k=clamp(T/.3,0,1);return[6.8-2.4*k,CL+s*2.2*k-1.6*k,6.4*k]}}
 if(p.lax>0)return[4.4,CL-1.6+(p.dk||1)*2.2,6.4+Math.sin(GM.t*9)*.4];
 if(Math.abs(p.sh||0)>.04&&p.st==='skate'){const a=Math.abs(p.sh);return[7.2-1.2*a*a,LAT(p.sh),0]}   /* the skill stick: the puck where the stick is */
 if(p.reach)return[5.8,LAT(p.reach*1.1),0];
 {const c=p.st==='skate'?p.cs||0:0;return[8.2-.7*Math.abs(c),LAT(c),0]}}
/* the spin turns the whole skater round; drawn, not simulated */
function spinYaw(p){if(p.st!=='spin')return 0;return(p.dk||1)*6.283*ss(.08,.95,mvU(p))}
/* poke and stick-lift odds against a carrier */
function pokeMod(p,c,ch){if(c.st==='bord')return ch*.3;const M=mvIs(c);if(M&&M.poke)return-1;if(c.in&&c.in.protect)ch*=.45;      /* protecting the puck (pad A) */
 if(c.lax>0||c.st==='laxup')return-1;
 if(c.dgT>0)ch*=.6;                                  /* dangling: the puck is never where you poke */
 const f=fwd(c),dx=p.x-c.x,dz=p.z-c.z,l=hyp(dx,dz)||1,fr=(dx*f[0]+dz*f[1])/l,sd=(dx*f[1]-dz*f[0])/l;
 if(c.reach&&sd*c.reach<-.2)ch*=.35;               /* reaching away from you */
 if(fr<-.45){ch+=.12;if(p.human==='local'&&p.sayT<=0)call('STICK LIFT','','#7de3ff')}   /* from behind */
 else if(fr<.2&&!c.reach&&hyp(c.vx,c.vz)<45)ch*=.7;  /* back half turned: protecting */
 return ch}
/* how often a body check misses a skater in a move */
function evadeOf(t){const M=MV[t.st];return Math.min(.95,Math.max(M?M.ev:0,t.dgT>0?.3:0)+(M||t.dgT>0?.2*plG(t,'ghost'):0))}
/* the gesture grammar on the right stick, with the puck. Returns true if it handled the stick. */
const RMV={path:[],t0:0,rs:0,hold:0,done:false};
function zoneOf(rx,ry){const m=hyp(rx,ry);if(m<.5)return'';if(Math.abs(rx)>=Math.abs(ry)*1.05)return rx<0?'L':'R';return ry<0?'U':'D'}
function moveGesture(p,I,dt,rx,ry){const R=RMV,z=zoneOf(rx,ry),P=R.path,now=GM.t;
 if(!z){if(RSG.nz>.1){if(P.length===2&&P[1]==='U'&&P[0]!=='D'&&P[0]!=='U'&&!R.done)I.wrist=true;moveGestureReset()}return P.length>0}
 if(P[P.length-1]!==z){P.push(z);if(P.length===1)R.t0=now;R.hold=0}else R.hold+=dt;
 const a=P[0],side=a==='L'?1:a==='R'?-1:0,el=now-R.t0,opp=s=>s==='L'?'R':s==='R'?'L':'';
 if(R.done)return true;
 /* the lacrosse throw: puck on the blade, any up flick */
 if(p.lax>0&&z==='U'){I.wrist=true;R.done=true;return true}
 if(!side)return false;                                   /* started up or down: shots and wind-ups, handled by the old code */
 if(P.length===1){if(!R.dk){R.dk=1;I.sp=true;I.dkDir=side}if(R.hold>.28&&p.lax<=0){I.reach=side}return true}
 const b=P[1],c=P[2];
 if(P.length===2){if(b===opp(a)&&el<.45){I.mv='btl';I.mvSide=side;R.done=true}
  else if(b==='D'&&el<.4){if(!R.toe){R.toe=1;I.mv='toe';I.mvSide=side}}     /* may still become a spin */
  else if(b==='U'){if(!R.up)R.up=now;else if(now-R.up>.16){I.wrist=true;R.done=true}}   /* may become lacrosse; held here it is a shot off the deke */
  return true}
 if(P.length>=3){if(b==='D'&&c===opp(a)&&el<.7){I.mv='spin';I.mvSide=side;R.done=true}
  else if(b==='U'&&c===opp(a)&&el<.75){I.mv='lax';I.mvSide=side;R.done=true}
  else R.done=true;return true}
 return true}
function moveGestureReset(){const R=RMV;R.path.length=0;R.done=false;R.dk=0;R.hold=0;R.up=0;R.toe=0}
/* buttons scheme */
const BMV={last:-9,hold:0,laxed:false};
function buttonMoves(p,I){const has=GM.puck.own===p;if(!has){BMV.hold=0;return}
 if(IN.cur.sp){BMV.hold+=DT;if(BMV.hold>.45&&!BMV.laxed){BMV.laxed=true;I.mv='lax';I.mvSide=p.dk||1;I.sp=false}}else{BMV.hold=0;BMV.laxed=false}
 if(IN.pr.sp){const f=fwd(p),back=(I.mx*f[0]+I.mz*f[1])<-.5,cr=I.mx*f[1]-I.mz*f[0],side=Math.abs(cr)>.2?sgn(cr):(p.dk||1);
  if(time-BMV.last<.35){I.mv='btl';I.mvSide=-(p.dk||1);I.sp=false}
  else if(IN.cur.dash&&hyp(p.vx,p.vz)>20){I.mv='spin';I.mvSide=side;I.sp=false}
  else if(back){I.mv='toe';I.mvSide=side;I.sp=false}
  BMV.last=time}}
/* passing: saucer (hold PASS) and drop (PASS pulling back) */
const PSS={on:false,t:0};
function passInput(p,I){const has=GM.puck.own===p;
 if(!has){if(PSS.on){PSS.on=false}return}
 if(IN.pr.a){PSS.on=true;PSS.t=0;I.a=false}
 if(PSS.on){if(IN.cur.a){PSS.t+=DT;I.a=false}else{PSS.on=false;I.a=true;I.sauce=PSS.t>.2}}}
function isDrop(p){const sp=hyp(p.vx,p.vz),m=hyp(p.in.mx,p.in.mz);return sp>25&&m>.5&&(p.in.mx*p.vx+p.in.mz*p.vz)/(sp*m)<-.6}
function dropPass(p){const pk=GM.puck,f=fwd(p),ms=mates(p).filter(m=>((m.x-p.x)*f[0]+(m.z-p.z)*f[1])<0).sort((a,b)=>dist(a,p)-dist(b,p));
 loose(p.vx*.12,p.vz*.12,p,p);pk.x=p.x-f[0]*2;pk.z=p.z-f[1]*2;pk.last=p;pk.lastTeam=p.team;if(ms[0]){pk.to=ms[0];pk.toT=GM.t+1.6}p.st='pass';p.t=0;fxs('pass');if(p.i===GM.you){p.mvName='DROP PASS';p.mvShowT=.8}}
function movesMenu(){const two=twoStick();if(two&&(IN.px&&IN.px.on||PAD())){infoMenu('PAD · NHL 14 SKILL STICK',[
 ['SKATE · HUSTLE','LS · click LS (hold)','#ffffff','The left stick skates. Click and hold it to hustle.'],
 ['DEKE · STICKHANDLE','RS ◀ ▶','#7de3ff','Flick it and let it come back to deke; hold it to carry the puck there.'],
 ['WIND UP · SHOOT','RS ▼ · RS ▲','#7de3ff','Flick up to snap it. Down then up is the slapper. Down, round a side, up: wrist shot.'],
 ['FAKE SHOT','click RS','#7de3ff','A wind-up and a leg kick. Keepers bite.'],
 ['PASS','RT (tap soft, hold hard)','#7de3ff','Where the left stick points. RT while winding up is the slap pass.'],
 ['SAUCER · DROP · DUMP','RB · RB with LS let go · RB hold + RS ▲','#7de3ff',''],
 ['ONE-TOUCH DEKES','LB + flick LS','#ffd94d','Side is a cut, back is a pull back.'],
 ['DEKE MOVES','LB + RS','#ffd94d','LB + RS ▲ jumps the defender (chip it past him). LB + RS ▼ drops it to your skates. LB + RS side, back, round: toe drag, between the legs, spin, lacrosse.'],
 ['KICK TO STICK','LB + A','#ffd94d','Back to your skates, up ahead, burst. Learn it at the Pro Shop or on the Road.'],
 ['SLAPPER DRAG','winding up: LB','#ffd94d','He goes down to block. You go round.'],
 ['THE LONG REACH','LB + RB','#ffd94d','One hand, way out wide. In tight it tucks it in.'],
 ['SPIN · VISION','LT tap · LT hold','#ffd94d','Hold LT to face up ice and skate backwards with it. Let go at speed and you open up and drive.'],
 ['PROTECT PUCK','A (hold)','#ffd94d','Slower, but pokes mostly miss.'],
 ['SWITCH','RT (no puck)','#58d078','With LINE CONTROL on. Otherwise it calls for the puck.'],
 ['BODY CHECK · HIP CHECK','RS at him · click RS','#58d078',''],
 ['POKE · STICK LIFT','RB · A','#58d078','From behind, a poke is a stick lift: better odds.'],
 ['BLOCK PASS · BACKWARDS','LB (hold) · LT (hold)','#58d078','Square to the play with your stick in the lane.'],
 ['DIVE / BLOCK','LB + RB','#58d078','Lay out in front of a shot.'],
 ['QUICK PLAYS','D-pad','#58d078','Up: SPREAD. Left: CRASH the net. Right: stay HOME.'],
 ['DROP THE GLOVES','Y','#e84a5f','Fights: LT grab, RS ▲ overhand, RS ▼ uppercut, RT hold block, RT tap dodge.'],
 ['FACEOFF','RS ▼ as it drops','#ffffff','']]);return}
 infoMenu('THE MOVES',phone()?[
 ['THE PHONE: BIG BUTTONS','left thumb skates anywhere, right thumb on the buttons','#ffffff','SHOOT, PASS, TURBO, SUPER. Everything else is a swipe across SHOOT.'],
 ['SNAP SHOT','tap SHOOT','#7de3ff','Quick release. The move stick aims: push it at a corner.'],
 ['WRIST · SLAP SHOT','hold SHOOT, let go','#7de3ff','The longer you hold, the harder it goes: wrist, then a slapper. Swipe ▲ off the button to let it go early.'],
 ['TOP SHELF','skate at the net as you shoot','#ffd94d','Move stick toward their net when it leaves your stick and it goes up under the bar. Away from the net keeps it on the ice.'],
 ['DEKE','swipe ◀ or ▶ across SHOOT','#ffd94d','A quick step round them with the puck, the way you swiped.'],
 ['TOE DRAG','swipe ▼ across SHOOT','#ffd94d','Pull it in to your skates and out of a poke. Tap SHOOT right after: OFF THE DEKE.'],
 ['FAKE SHOT','hold SHOOT, then swipe ▼','#ffd94d','A big wind-up and no shot. Keepers bite.'],
 ['SPIN-O-RAMA','hold TURBO at speed, swipe ◀ or ▶','#ffd94d','A full turn with the puck shielded.'],
 ['CUT · PULL BACK','flick the move stick ◀▶ · ▲ to ▼ at speed','#ffd94d','A hard 45, or the puck to your heel and a brake.'],
 ['PASS','tap PASS · or tap a teammate','#7de3ff','The ▲ shows who PASS goes to. Tap anyone on the picture to pass to them instead.'],
 ['SAUCER PASS','hold PASS, let go','#7de3ff','Over their sticks.'],
 ['ONE-TIMER','a mate has it: hold SHOOT as the pass comes','#7de3ff','A ring closes on you. On it at the end: PERFECT.'],
 ['BODY CHECK','no puck: CHECK (the SHOOT button)','#58d078','It lines up on the carrier when he is close. A carrier mid-move is harder to hit.'],
 ['POKE CHECK','no puck: POKE (the SUPER button)','#58d078','From behind it is a stick lift: better odds.'],
 ['DEFENSIVE STANCE','automatic','#58d078','With a carrier coming at you and you between him and your net, you square up. TURBO breaks it to chase.'],
 ['GLOVES OFF','after a hit: SUPER','#e84a5f','SHOOT jabs, PASS is the big one, BLOCK and GRAB show up as buttons.']
]:two?[
 ['STICKHANDLE','hold ◀ or ▶','#7de3ff','The puck goes where the right stick is. Swing it fast side to side and pokes mostly miss (a dangle). Hold it out wide to keep it off a checker.'],
 ['SNAP SHOT','flick ▲','#7de3ff','Quick, from wherever the puck is. Straight after a dangle it is OFF THE DEKE.'],
 ['WRIST SHOT','▼, round a side, ▲','#7de3ff','Pull back, roll the stick round, push up. Slower to get off, a third tighter on target.'],
 ['SLAP SHOT','▼ then straight ▲','#7de3ff','Hold it back longer for more. Let go without pushing up and it is a fake.'],
 ['TOP SHELF','skate at the net as you shoot','#ffd94d','Move stick toward their net when it leaves your stick and it goes up under the bar. Away from the net keeps it on the ice.'],
 ['DEKE MOVES','hold DEKE (or tap it)','#ffd94d','On a phone tap DEKE and do the move within a second. Pad LB, key L: hold it.'],
 ['  DEKE','DEKE + ◀ or ▶','#ffd94d','A quick step round them with the puck.'],
 ['  TOE DRAG','DEKE + ◀ then ▼','#ffd94d','Pulls the puck back across you and out of a poke, then you push off past him. Do it again straight away: DOUBLE TOE DRAG, back the other way. Shoot right after: OFF THE DEKE beats goalies.'],
 ['  BETWEEN THE LEGS','DEKE + ◀ then ▶','#ffd94d','Through your own skates. Nobody can poke it while it is there.'],
 ['  SPIN-O-RAMA','DEKE + ◀ ▼ ▶','#ffd94d','Round the bottom. A full turn with the puck shielded. Checks mostly miss you. Needs some speed.'],
 ['  LACROSSE','DEKE + ◀ ▲ ▶','#ffd94d','Over the top. Puck up on the blade for a second and a half. Flick ▲ to throw it in. From beside the net it is the Michigan.'],
 ['  ONE-HANDED REACH','DEKE + hold ◀ or ▶','#ffd94d','Puck right out wide, away from a checker on the other side.'],
 ['ONE-TOUCH DEKES','DEKE + flick the LEFT stick','#ffd94d','No waiting between them, so they chain. A slow steer never fires one: it has to be a flick.'],
 ['  CUT','DEKE + flick ◀ or ▶ (move stick)','#ffd94d','A hard 45 that way with the puck dragged across. Twice is a DOUBLE CUT. Shaky hands lose it on the third.'],
 ['  PULL BACK','DEKE + flick ▼ (move stick)','#ffd94d','Puck to your heel, brake. Whoever lunged at you goes by.'],
 ['  CHIP AND CHASE','DEKE + flick ▲ from a still stick','#ffd94d','Chip it past him and go and get it. He can\'t touch it for a moment.'],
 ['ONE-TIMER','PASS to call for it, be on the shot as it lands','#7de3ff','A ring closes on you as the pass comes. On it at the end: PERFECT. Too soon: EARLY. After: LATE.'],
 ['TAP TO PASS','tap a teammate on the picture','#7de3ff','The ▲ shows who PASS goes to. Tap anyone to pass to them instead.'],
 ['SAUCER PASS','hold PASS, let go','#7de3ff','Over their sticks. Only your man can take it in the air.'],
 ['DROP PASS','PASS pulling back','#7de3ff','Leaves it for whoever is behind you.'],
 ['STICK LIFT','POKE from behind','#58d078','Better odds than a poke from the front. A carrier with their back to you is protecting it: worse odds.'],
 ['DEFENSIVE STRAFE','hold DEKE without the puck','#58d078','Square to the play: you face the puck and shuffle any way you push. Quickest the way you face, slower backwards, slowest across. Squared up, you take a hit better. Your stick is in the lane, so passes get picked off more. Press it at speed to pivot, let go to open up and skate.']]:[
 ['DEKE','DEKE','#ffd94d','A quick stickhandle the way you are steering.'],
 ['TOE DRAG','DEKE, pulling back','#ffd94d','Pulls the puck back across you and out of a poke.'],
 ['BETWEEN THE LEGS','DEKE twice fast','#ffd94d','Nobody can poke it while it is there.'],
 ['SPIN-O-RAMA','DEKE with TURBO held','#ffd94d','A full turn with the puck shielded.'],
 ['LACROSSE','hold DEKE','#ffd94d','Puck up on the blade. SHOOT throws it in.'],
 ['ONE-TIMER','hold SHOOT as a pass comes','#7de3ff','A ring closes on you. On it at the end: PERFECT.'],
 ['TAP TO PASS','tap a teammate','#7de3ff','The ▲ shows who PASS goes to.'],
 ['SAUCER PASS','hold PASS, let go','#7de3ff','Over their sticks.'],
 ['DROP PASS','PASS pulling back','#7de3ff','Leaves it for whoever is behind you.'],
 ['STICK LIFT','POKE from behind','#58d078','Better odds than from the front.'],
 ['BODY CHECK','tap DEKE without the puck','#58d078','A quick tap. Hold it instead and you strafe.'],
 ['DEFENSIVE STRAFE','hold DEKE without the puck','#58d078','Face the puck and shuffle any way you push. Passes get picked off more.']])}
/* the computer's carriers use them too */
function aiMove(p,I,no){if(!no||p.cdM>0)return false;const sk=p.attr.hnd/100*(.5+GM.ai*.5);if(Math.random()>sk)return false;
 const f=fwd(p),dx=no.x-p.x,dz=no.z-p.z,side=(dx*f[1]-dz*f[0])>0?-1:1,ahead=dx*f[0]+dz*f[1],r=Math.random();
 I.mvSide=side;if(ahead>4&&handsAI(p,I,no))return true;I.mv=ahead>4?(r<.35?'toe':r<.65?'btl':'spin'):'toe';if(I.mv==='spin'&&hyp(p.vx,p.vz)<25)I.mv='toe';return true}
function aiLax(p,I){const d=tdir(p.team),bx=(p.x-d*GX)*d;
 if(p.lax>0){if(Math.abs(p.z)<GW+12&&bx>-34)I.wrist=true;return}
 if(p.attr.hnd>62&&p.cdM<=0&&bx>-34&&bx<16&&Math.abs(p.z)>8&&Math.abs(p.z)<44&&Math.random()<.14*GM.ai){I.mv='lax';I.mvSide=1}
 handsAlone(p,I,d,bx)}
