/* =====================================================================
   FIVE HOLE — the skill stick, the way EA's NHL does it. The left stick is
   your feet and the right stick is your STICK:
     with the puck   hold it left / right = the puck goes there (stickhandling);
                     swing it fast side to side and you are hard to poke
                     flick up = SNAP SHOT (quick, from wherever the puck is)
                     a side, round to the top (the quarter circle) = WRIST SHOT, harder the longer it sat at the side; down, round a side, up = WRIST too (truer)
                     pull down, then straight up = SLAP SHOT (hold down longer, harder)
                     pull down and let go = FAKE
     no modifier     a quick flick to a side and back = DEKE; held out there (OUT WIDE), letting go = PULL ACROSS, a deke the other way; to a side, then pull back = TOE DRAG; on round the bottom
                     to the other side = SPIN-O-RAMA (NHL: the stick alone)
     DEKE (hold it on a pad or keys; phones have no DEKE button) turns the next motion into a move: side = deke, side
     then back = toe drag, side to side = between the legs, round the bottom
     = spin-o-rama, over the top = lacrosse, hold a side = one-handed reach
     without it      flick at somebody = body check; pull down or hold up while
                     your line has it = ready for the one-timer
     on the draw     pull back as it drops
     gloves off      up = the big one · down = jab · left / right = duck
   ===================================================================== */
const RSG={w:0,armed:true,nz:0,path:[],fired:false,dkArm:-9,had:false,toe:0,p0:0};
/* NHL 14's one-touch dekes: hold DEKE (or tap it on a phone) and FLICK the left stick. Side: a hard 45-degree cut that way,
   the puck pulled across with you. Back: pull it to your heel and brake. Forward from a standstill stick: chip it past him and
   chase. No wait between them, so they chain: CUT, DOUBLE CUT, TRIPLE CUT. A flick is the stick getting there fast: a slow
   steer never fires one. */
const OTD={c:-9,m:-9,d:-9,on:false,hold:0,lat:0,lon:0,f:-9};
function oneTouch(p,I,w){const t=GM.t,f=fwd(p),m=hyp(w[0],w[1]),lat=w[0]*f[1]-w[1]*f[0],lon=w[0]*f[0]+w[1]*f[1];
 if(Math.abs(lat)<.35)OTD.c=t;if(m<.3)OTD.m=t;const dm=dekeMod();if(dm&&!OTD.on)OTD.d=t;OTD.on=dm;
 /* the flick has to start with DEKE already down: pushing forward and then pressing DEKE is not a chip */
 if(lon>.3)OTD.f=t;
 /* a phone has no DEKE: a hard sideways flick at speed is the cut, a snap from forward to back is the pull back */
 if(IN.touch&&!dm){if(p.st==='wind'||p.st==='follow'||t-(p.cutT||-9)<.3||hyp(p.vx,p.vz)<45){OTD.lat=lat;OTD.lon=lon;return}
  if(Math.abs(lat)>.8&&t-OTD.c<.12&&Math.abs(lat)>Math.abs(lon)){I.cut=sgn(lat);I.cutK='cut'}else if(lon<-.7&&m>.7&&t-OTD.f<.14){I.cut=p.dk||1;I.cutK='pull'}
  if(I.cut)OTD.c=t+.2;OTD.lat=lat;OTD.lon=lon;return}
 if(dm&&t-OTD.d<.05){OTD.lat=lat;OTD.lon=lon;if(Math.abs(lat)>.62)OTD.c=-9;if(m>=.3)OTD.m=-9;return}
 if(!dm||p.st==='wind'||p.st==='follow'||t-(p.cutT||-9)<.13){OTD.lat=lat;OTD.lon=lon;return}
 if(Math.abs(lat)>.62&&t-OTD.c<.15&&Math.abs(lat)>Math.abs(lon)*.8){I.cut=sgn(lat);I.cutK='cut'}
 else if(lon<-.6&&OTD.lon>-.3&&m>.6){I.cut=p.dk||1;I.cutK='pull'}
 else if(lon>.75&&t-OTD.m<.15){I.cut=1;I.cutK='chip'}
 if(I.cut){if(IN.touch)RSG.dkArm=t+.8;OTD.c=t+.2}OTD.lat=lat;OTD.lon=lon}
/* v0.37: a phone plays the skill stick again by default (OPTIONS > CONTROLS: SKILL STICK or BIG BUTTONS); a pad or keys
   follow their own CONTROLS setting */
const twoStick=()=>IN.touch?S.set.tctl!==1:S.set.ctl!==1;
const phone=()=>IN.touch&&!twoStick();
/* the phone's buttons, read in context. With the puck: SHOOT tap snap, hold longer for wrist then slap, swipe ◀▶ deke
   (with TURBO at speed: spin-o-rama), swipe ▼ toe drag (a long wind then ▼ is a fake), swipe ▲ lets it go now.
   Without it: SHOOT checks the carrier (holds for the one-timer when a mate has it), SUPER pokes, or drops the gloves after a hit */
function phoneBtns(p,I){const pk=GM.puck,has=pk.own===p,sw=TS.sw;TS.sw=null;const F=GM.fight;if(F||GM.phase!=='live')return;
 /* a tap is a snap, whatever the frame rate: a short wind let go goes off quick and true */
 if(has&&p.st==='wind'&&!IN.cur.b&&!sw&&p.chg<.45&&!I.fake){I.wrist=true;p.chg=Math.max(p.chg,.4)}
 /* v0.56 POKE held without the puck: drop to block */
 if(!has){if(IN.cur.b){p.pkH=(p.pkH||0)+DT;if(p.pkH>.35){I.blkHold=true;dropBlock(p)}}else p.pkH=0}
 if(has){if(!sw)return;I.bHeld=false;
  if(sw.d==='D'&&p.st==='wind'&&p.chg>.5){I.fake=true;p.mvName='FAKE';p.mvShowT=.6;return}
  if(p.st==='wind'){p.st='skate';p.chg=0}
  const f=fwd(p),cr=I.mx*f[1]-I.mz*f[0],side=Math.abs(cr)>.2?sgn(cr):(p.dk||1);
  if(sw.d==='D'){I.mv='toe';I.mvSide=side}
  else if(IN.cur.dash&&hyp(p.vx,p.vz)>20){I.mv='spin';I.mvSide=sw.d==='L'?1:-1}
  else{I.sp=true;I.dkDir=sw.d==='L'?1:-1}
  return}
 I.bDown=false;const mate=pk.own&&pk.own.team===p.team;
 if(IN.pr.b&&!mate&&!p.land){I.sp=true;const c=pk.own&&pk.own.team!==p.team?pk.own:null;if(c&&hyp(c.x-p.x,c.z-p.z)<26){I.ckx=c.x-p.x;I.ckz=c.z-p.z}}
 if(IN.pr.sup&&!canScrap(p)){I.sup=false;I.bDown=true}}
/* phones: you square up on your own when a carrier is coming at you and you're between him and your net; TURBO breaks it to chase */
function autoStrafe(p){const c=GM.puck.own;if(!c||c.team===p.team||GM.phase!=='live')return false;const d=tdir(p.team);
 return dist(p,c)<70&&p.x*d<c.x*d&&c.vx*d<-15}
/* the DEKE modifier: held (pad LB, key L), or tapped on a phone to arm the next motion */
function dekeMod(){return IN.cur.sp||GM.t<RSG.dkArm}
function stickGesture(p,I,dt){const G=GM,R=RSG,rx=IN.rx||0,ry=IN.ry||0,m=hyp(rx,ry),pk=G.puck,has=pk.own===p,F=G.fight,inF=F&&(p.i===F.a||p.i===F.b);
 const up=ry<-.55&&Math.abs(rx)<Math.abs(ry)*1.2,down=ry>.55&&Math.abs(rx)<Math.abs(ry)*1.2;
 if(m<.3){R.nz+=dt;R.armed=true;if(R.dkUsed&&R.nz>.12){R.dkUsed=0;R.dkArm=-9}if(R.w&&R.nz>.17){R.w=0;if(has)I.fake=true}if(R.nz>(R.w?.2:.08)){if(has&&!R.fired&&!R.toe&&!R.w&&R.path.length===1&&(R.path[0]==='L'||R.path[0]==='R')&&(R.pk||0)>.7&&!dekeMod()){const sd=R.path[0]==='L'?1:-1;
   /* v0.46.2 a quick push to a side and back is the deke that way; held out there first, letting go pulls it back across and you cut the other way */
   if((R.hs||0)<.35){I.sp=true;I.dkDir=sd}else if(R.hs<3){I.sp=true;I.dkDir=-sd;I.dkName='PULL ACROSS'}}R.path.length=0;R.fired=false;R.toe=0;R.pk=0;R.hs=0;R.wide=0}}else R.nz=0;
 /* a thumb crossing the middle of a phone stick can sit there a few frames: a wound slap keeps its path until the fake fires. Gaining the puck with the stick already pushed (a check, a poke) never fires: let it come back first */
 if(has&&!R.had&&m>=.3&&R.path[0]!=='D')R.fired=true;R.had=has;
 if(inF){R.w=0;if(R.armed&&m>.6){R.armed=false;if(up)I.a=true;else if(down)I.bDown=true;else I.duck=true}return}
 if(G.phase==='faceoff'||G.foW||G.tie){R.w=0;if(R.armed&&down){R.armed=false;p.drawAt=G.t}return}
 if(!has&&G.cfg.mode==='hub'){moveGestureReset();p.sh=0;R.w=0;return} /* v0.57 on the pond the right stick swings the camera */
 if(!has){moveGestureReset();p.sh=0;R.w=0;
  const ours=pk.own?pk.own.team===p.team:!!(pk.to&&pk.to.team===p.team);
  if(ours){if(up||down)I.bHeld=true}
  else if(R.armed&&m>.7){R.armed=false;const w=camDir(rx,ry),l=hyp(w[0],w[1])||1;I.sp=true;I.ckx=w[0]/l;I.ckz=w[1]/l}
  return}
 /* DEKE held or armed: the move grammar */
 if(dekeMod()&&!R.w&&p.lax<=0&&!RMV.path.length&&(up||down)&&R.armed&&m>.7&&!R.fired){R.armed=false;R.fired=true;I.cut=up?1:p.dk||1;I.cutK=up?'chip':'pull';stickhandle(p,0,dt);return}
 if(dekeMod()&&!R.w){if(moveGesture(p,I,dt,rx,ry)){R.armed=m<.3;if(!IN.cur.sp)R.dkUsed=1}stickhandle(p,0,dt);return}
 moveGestureReset();
 /* the stick itself */
 const z=zoneOf(rx,ry),P=R.path;if(z&&P[P.length-1]!==z){P.push(z);if(P.length===1)R.p0=G.t}if(P.length)R.pk=Math.max(R.pk||0,m);
 if(!R.w&&!R.fired&&P[0]!=='D'){const sd=P[0]==='L'?1:P[0]==='R'?-1:0,el=G.t-R.p0;
  if(sd&&P.length===1&&m>=.3){R.hs=(R.hs||0)+dt;if(R.hs>=.35&&!R.wide&&p.human==='local'){R.wide=1;if(!(p.mvShowT>0)){p.mvName='OUT WIDE';p.mvShowT=.5}}}
  /* the stick alone, NHL style: to a side then back is the toe drag; carry on round to the other side for the spin */
  if(sd&&P[1]==='D'&&!R.toe&&el<.45){R.toe=1;I.mv='toe';I.mvSide=sd}
  else if(sd&&R.toe===1&&P[2]===(sd>0?'R':'L')&&el<.8){R.toe=2;I.mv='spin';I.mvSide=sd}stickhandle(p,z==='U'?p.sh||0:sideOf(p,rx,ry),dt);if(z==='U'){I.wrist=true;R.fired=true;
   /* v0.46.3 NHL 14's wrist shot is the quarter circle: from a side round to the top. The longer the puck sat out at the side first, the harder it goes. Straight up from the middle stays the quick snap */
   if(sd)I.qc=clamp(.42+(R.hs||0)*.75,.42,.85)}return}
 if(P[0]==='D'&&!R.fired){R.w=1;I.bHeld=true;stickhandle(p,0,dt);
  if(z==='U'){R.w=0;I.bHeld=false;R.fired=true;if(P.includes('L')||P.includes('R'))I.roll=true;else I.slap=true}
  return}
 if(R.w)I.bHeld=true}
/* how far to the side the stick is, in the skater's own frame (+ = their left, the carry's +) */
function sideOf(p,rx,ry){const w=camDir(rx,ry),f=fwd(p);return clamp(w[0]*f[1]-w[1]*f[0],-1,1)}
/* the puck follows the stick, a bit slower with worse hands; a fast swing is a dangle */
function stickhandle(p,t,dt){const k=Math.min(1,(9+p.attr.hnd*.09)*dt),o=p.sh||0;p.sh=o+(t-o)*k;const v=(p.sh-o)/Math.max(dt,1e-3);
 /* a dangle: the puck whipped across the middle twice inside 0.6 s */
 if(Math.abs(v)>4.5&&sgn(p.sh)!==sgn(o)&&o!==0){if(GM.t-(p.shX||-9)<.6){if(!(p.dgT>0)){p.mvT=GM.t-.25;if(p.human==='local'&&!(p.mvShowT>0)){p.mvName='DANGLE';p.mvShowT=.55}}p.dgT=.45}p.shX=GM.t}
 p.in.reach=Math.abs(p.sh)>.72?sgn(p.sh):0}
function localInput(p){if(p.st==='bord'){const w=stickWorld();p.in.mx=w[0];p.in.mz=w[1];p.in.turbo=false;bordHands(p);return}const I=p.in,w=stickWorld(),two=twoStick(),has=GM.puck.own===p;I.mx=w[0];I.mz=w[1];I.turbo=IN.cur.dash;I.a=I.a||IN.pr.a;passInput(p,I);
 const sh=IN.cur.sp;if(sh)OTD.hold+=DT;
 if(two&&has){if(IN.pr.sp&&IN.touch)RSG.dkArm=GM.t+1.1}else if(has)I.sp=I.sp||IN.pr.sp;
 /* no puck: DEKE held is the defensive strafe (face the play, shuffle sideways). On the buttons scheme a quick tap is still the body check */
 else if(!two&&!sh&&OTD.hold>0&&OTD.hold<.2)I.sp=true;
 I.strafe=!has&&!p.land&&(sh&&(two||OTD.hold>=.2)||IN.touch&&!IN.cur.dash&&autoStrafe(p));if(!sh)OTD.hold=0;
 const visT=IN.touch&&two&&has&&sh&&OTD.hold>=.25&&hyp(I.mx,I.mz)>.4&&I.mx*tdir(p.team)<-.3*hyp(I.mx,I.mz);
 if(has&&(two||IN.touch)&&GM.phase==='live'&&!visT&&!p.vis&&GM.t-(p.visE||-9)>.4)oneTouch(p,I,w);else OTD.c=GM.t;if(!twoStick())buttonMoves(p,I);I.sup=I.sup||IN.pr.sup;I.bDown=I.bDown||IN.pr.b;I.bHeld=IN.cur.b;p.autoAim=false;
 playInput();if((GM.phase==='faceoff'||GM.foW||GM.tie)&&IN.pr.b)p.drawAt=GM.t;
 const pad=IN.px&&IN.px.on&&twoStick();I.vision=I.protect=false;I.blkHold=false;I.passK=1;
 if(!has&&KEYS.KeyB&&GM.phase==='live'){I.blkHold=true;dropBlock(p)}
 if(twoStick()){if(GM.puck.own!==p&&IN.pr.sup&&!pad)I.bDown=true;stickGesture(p,I,DT)}
 if(pad)nhlPad(p,I);if(phone())phoneBtns(p,I);
 /* phone skill stick: DEKE held with the puck and the move stick pulled back from their net is vision control, the pad's LT:
    face up ice, skate it backwards, let go at speed and you open up. A tap still arms the deke moves */
 if(IN.touch&&two&&has&&sh&&OTD.hold>=.25&&p.st==='skate'&&GM.phase==='live'&&(p.vis||visT)){I.vision=true;I.strafe=true;p.vis=1}else if(!sh||!has){if(p.vis)p.visE=GM.t;p.vis=0}
 /* phone: DEKE held with the puck and no vision is the pad's A held, protect the puck; a move on the right stick still goes */
 if(IN.touch&&two&&has&&sh&&OTD.hold>=.25&&!p.vis&&GM.phase==='live'&&hyp(IN.rx||0,IN.ry||0)<.3)I.protect=true;
 handsInput(p,I);
 if(GM.dr&&GM.dr.hold){I.mx=I.mz=0;I.turbo=false;I.bHeld=I.bDown=I.wrist=I.slap=I.roll=I.sp=I.a=I.sup=false}}
/* NHL 14 on a pad: the buttons the manual gives, on top of the skill stick (which is the same on every scheme) */
function nhlPad(p,I){const X=IN.px,G=GM,pk=G.puck,has=pk.own===p,F=G.fight,R=RSG;
 if(!has){if(X.rbPr)X.rbUsed=true;if(X.ltPr)X.ltUsed=true}    /* pressed without the puck: its release does nothing, even if you win it meanwhile */
 if(F&&(p.i===F.a||p.i===F.b)){if(X.rtRel&&X.rtT<.2)I.duck=true;return}       /* fights: RT tap dodges (RT held is block, LT grab: core.js) */
 if(I.a&&has){if(I.sauce){I.sauce=false;I.passK=1.22}else I.passK=.9}       /* RT: a tap is short and soft, held is long and hard */
 if(G.phase!=='live')return;
 if(X.duPr)playSet(0);else if(X.dlPr)playSet(1);else if(X.drPr)playSet(2);  /* D-pad: quick plays */
 if(has){
  /* RB held + right stick up: dump it in */
  if(X.rb&&(I.wrist||I.slap||I.roll)&&p.st!=='wind'){I.wrist=I.slap=I.roll=false;X.rbUsed=true;padDump(p);return}
  if(X.rb&&(I.wrist||I.slap||I.roll)){X.rbUsed=true}
  /* RB tapped: saucer pass; with the move stick let go, a drop pass */
  if(X.rbRel&&!X.rbUsed&&X.rbT<.35&&p.st!=='wind'){if(hyp(I.mx,I.mz)<.3){if(mates(p).length)dropPass(p)}else{I.a=true;I.sauce=true;I.passK=1}}
  /* RT while winding: the slap pass */
  if(p.st==='wind'&&IN.pr.a){p.st='skate';p.chg=0;R.w=0;R.fired=true;I.bHeld=false;I.a=true;I.passK=1.32;if(p.i===G.you){p.mvName='SLAP PASS';p.mvShowT=.8}}
  /* LT: tapped is the spin-o-rama, held is vision control (face up ice, skate backwards) */
  if(X.ltRel&&X.ltT<.25&&!X.ltUsed){const f=fwd(p),cr=I.mx*f[1]-I.mz*f[0];I.mv='spin';I.mvSide=Math.abs(cr)>.2?sgn(cr):p.dk||1}
  if(X.lt&&X.ltT>=.25){I.vision=true;I.strafe=true}
  /* A held: protect the puck */
  if(X.a)I.protect=true;
  /* click RS: fake shot with a leg kick */
  if(X.r3Pr&&p.st!=='follow'){p.fakeAt=G.t+.16}
  if(p.fakeAt){if(G.t<p.fakeAt)I.bHeld=true;else{p.fakeAt=0;I.bHeld=false;I.fake=true;if(p.i===G.you){p.mvName='FAKE';p.mvShowT=.6}}}
 }else{p.fakeAt=0;
  if(X.rb&&IN.cur.sp){I.blkHold=true;dropBlock(p)}  /* LB + RB: drop to block, held keeps you down */
  else if(X.rbPr||X.aPr)I.bDown=true;                                      /* RB poke check · A stick lift */
  if(X.lt)I.strafe=true;                                                    /* LT held: skate backwards, face the play */
  if(X.r3Pr){const m=hyp(I.mx,I.mz),f=fwd(p);I.sp=true;p.hipNext=1;I.ckx=m>.3?I.mx/m:f[0];I.ckz=m>.3?I.mz/m:f[1]}   /* click RS: hip check */
 }}
/* a dump: high and hard into the far end, nobody's in particular */
function padDump(p){const pk=GM.puck,d=tdir(p.team),a=Math.atan2(d*GX-p.x,(p.z>0?-1:1)*30-p.z),sp=165;loose(Math.sin(a)*sp,Math.cos(a)*sp,p,p);pk.vy=34;pk.y=2;pk.last=p;pk.lastTeam=p.team;pk.rel=GM.t;pk.relK='pass';p.st='pass';p.t=0;p.psT=GM.t;p.psK='hd';fxs('pass');if(p.i===GM.you){p.mvName='DUMP';p.mvShowT=.7}}
/* the draw: pull back just as it drops and it goes to your line */
function faceoffDraw(){if(GM.half)return;const G=GM,pk=G.puck,C=[0,1].map(t=>G.P.find(p=>p.team===t&&p.slot===0&&p.box<=0)),q=[0,0];
 /* v0.55: timed against the landing (G.foD). Within 0.3 s either side is good, dead on is best; earlier than that is TOO EARLY. The AI draws a little better than it did */
 const dts=[null,null];C.forEach((c,t)=>{if(!c)return;if(c.human){const at=c.drawAt;if(at===undefined||G.foD-at>1.4)q[t]=0;else{const d=at-(G.foD||G.t);dts[t]=d;q[t]=d<-.3?-1:1.25-Math.abs(d)*1.6*(1-.12*Math.min(5,bl(c,'draw')))}}else q[t]=rnd(.2,.6+G.ai*.6)*(t===0&&!G.cfg.vs?.8:1);if(c)c.drawAt=undefined});
 let w=-1;if(C[0]&&C[1]){if(q[0]>q[1]&&q[0]>.25)w=0;else if(q[1]>q[0]&&q[1]>.25)w=1}
 for(let t=0;t<2;t++)if(C[t]&&C[1-t]&&C[t].human==='local'){const d=dts[t]; /* v0.58 no centre across from you (free skate): no draw to lose */if(w===t){call(d!==null&&Math.abs(d)<.08?'PERFECT DRAW':'WON THE DRAW','','#58d078');life('draws')}else if(q[t]<0)call('TOO EARLY','WAIT FOR IT TO HIT THE ICE','#e84a5f');else if(d===null)call('LOST THE DRAW','PULL BACK AS IT LANDS','#e84a5f');else call('LOST THE DRAW',d>0?'A HAIR LATE':'A HAIR EARLY','#e84a5f')}
 /* v0.56 nobody won it clean: a tie-up. The centres lock sticks over the puck for about a second; mash pull to win the scrum */
 if(w<0){if(C[0]&&C[1]&&!G.half){G.tie={end:G.t+1.1,n:[0,0],C,at:C.map(c=>[c.x,c.z])};for(const c of C)c.drawAt=undefined;if(C.some(c=>c.human==='local'))call('TIE-UP','MASH PULL!','#ffd94d');fxs('hit');return}
  pk.vx=rnd(-14,14);pk.vz=rnd(-10,10);return}
 /* a human winner aims it: the mate nearest the way the left stick points, else the one furthest back */
 const c=C[w],ms=mates(c).filter(q=>q.box<=0),ax=c.human&&c.in?c.in.mx||0:0,az=c.human&&c.in?c.in.mz||0:0,aim=hyp(ax,az)>.4;
 const m=ms.length?ms.reduce((a,q)=>{const sc=q2=>aim?((q2.x-pk.x)*ax+(q2.z-pk.z)*az)/(hyp(q2.x-pk.x,q2.z-pk.z)||1):-(q2.x-pk.x)*tdir(c.team);return sc(q)>sc(a)?q:a}):null;c.st='draw';c.t=0;pk.last=c;pk.lastTeam=w;pk.noPick=C[1-w];pk.noT=G.t+.6;
 if(m){const dx=m.x-pk.x,dz=m.z-pk.z,l=hyp(dx,dz)||1;pk.vx=dx/l*105;pk.vz=dz/l*105;pk.to=m;pk.toT=G.t+1.3}else{pk.vx=-tdir(w)*70;pk.vz=rnd(-20,20)}fxs('pass')}
/* what the right stick does right now, for the label under your thumb */
function stickHint(){const G=GM,y=G&&G.P[G.you];if(!y||SCR==='hub')return'';const F=G.fight;if(F&&(y.i===F.a||y.i===F.b))return'▲ BIG ONE  ▼ JAB  ◀▶ DUCK';
 if(G.phase==='faceoff')return'▼ AS IT LANDS';const pk=G.puck;if(pk.own===y)return y.lax>0?'▲ THROW IT IN':dekeMod()?(IN.touch?'DEKE ON: ◀▶ LEGS  ◀▲▶ LACROSSE  ▲ CHIP  ▼ PULL':'DEKE: ◀ ▶  ◀▼  ◀▶◀  ◀▼▶  ◀▲▶'):(IN.touch?'FLICK ◀ DEKE  ◀▼ TOE DRAG (x2)  ◀▶◀ DANGLE  ▲ SNAP  ▼▲ SLAP':'◀▶ STICKHANDLE  ▲ SNAP  ▼↻▲ WRIST  ▼▲ SLAP');
 if(pk.own&&pk.own.team===y.team)return'HOLD ▼ OR ▲: ONE-TIMER';return IN.touch?'FLICK AT THEM: CHECK · HOLD STANCE: SQUARE UP':'FLICK AT THEM: CHECK'}

/* the tie-up, each tick: the two centres held on the dot, leaning in; every pull a human makes counts one, the computer pulls at its own rate. When it runs out the puck squirts back toward whoever won it */
function tieStep(dt){const G=GM,T=G.tie,pk=G.puck;if(!T)return;pk.x=pk.z=0;pk.vx=pk.vz=0;pk.own=null;
 T.C.forEach((c,t)=>{if(c.box>0)return;c.x=T.at[t][0];c.z=T.at[t][1];c.vx=c.vz=0;
  if(c.human){if(c.drawAt!==undefined){T.n[t]++;c.drawAt=undefined;c.tieT=G.t}}else T.n[t]+=dt*rnd(2,5+G.ai*6)});
 if(G.t<T.end||G.phase!=='live')return;G.tie=null;const w=T.n[0]===T.n[1]?(Math.random()<.5?0:1):T.n[0]>T.n[1]?0:1,c=T.C[w];
 pk.vx=-tdir(w)*rnd(45,70);pk.vz=rnd(-28,28);pk.last=c;pk.lastTeam=w;pk.noPick=T.C[1-w];pk.noT=G.t+.4;c.st='draw';c.t=0;fxs('pass');
 for(let t=0;t<2;t++)if(T.C[t].human==='local'){if(w===t){call('WON THE SCRUM','','#58d078');life('draws')}else call('LOST THE SCRUM','PULL FASTER','#e84a5f')}}

/* v0.56 drop to block: go down in the lane. Held keeps you down (and costs legs); let go and you're back up */
function dropBlock(p){if(p.st!=='skate'||GM.puck.own===p||p.stam<8)return;const f=fwd(p);p.st='block';p.t=0;p.blkH=1;p.blkBit=0;p.vx+=f[0]*22;p.vz+=f[1]*22;if(p.i===GM.you){p.mvName='DOWN TO BLOCK';p.mvShowT=.6}}
