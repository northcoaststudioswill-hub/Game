/* LBA characters, swarm two: bat. Ours. Loaded after models.js, before arenas.js and view.js, so it can add to and override the tables and functions in models.js. */
/* =====================================================================
   AT THE PLATE (ours, thirty-eighth pass). Everything in this file is ours: none of it is canon text.
   Thirty-three of the 42 shared a stance with somebody (five of them stood in the same shot-put pose). Now each has their own, off their tag and their weapon.
   Same terms as STANCE in models.js: p(t,p) the body, d(t) where the item points (x toward the pitcher, y up, z toward the plate), one: one hand until they square.
   ===================================================================== */
const PST={
 /* the rake down on the plate like it is a bed that wants weeding. Nice and steady. */
 erin:{fx:'h',p(t,p){POSE.stance(t,p);const r=_S(t*1.6);p.sp=.34;p.by=-.08+_A(r)*.01;p.st=.05+r*.1;p.hy=.85;p.hd=.02;p.aR=-.75;p.eR=-.95;p.zR=-.05;p.bx=r*.03},d:t=>{const r=_S(t*1.6);return[-.2+r*.22,-.5,.84]}},
 /* the wrench on the shoulder, the hips going. All gas. */
 marcus:{fx:'h',p(t,p){POSE.stance(t,p);const s=_S(t*5.5);p.bx=s*.09;p.st=.25+s*.12;p.by=-.1+_A(s)*.03;p.aR=-.55;p.eR=-2.2;p.zR=-.25;p.hd=.25;p.hy=.9},d:t=>[-.15,.6+_S(t*5.5)*.05,-.8]},
 /* the gold mic up at the grille, the other arm at a right angle, the head in steps. MIC CHECK. */
 bottie:{one:1,p(t,p){POSE.stance(t,p);const q=Math.round(_S(t*1.4)*1.4)/1.4;p.by=-.02+Math.round(_S(t*2)*2)*.004;p.kL=p.kR=.2;p.lL=p.lR=-.1;p.oL=.12;p.oR=-.12;p.sp=0;p.st=0;p.aR=-2.25;p.eR=-1.95;p.zR=.3;p.aL=-1.57;p.eL=-1.57;p.zL=0;p.hy=.9+q*.35;p.hd=0},d:t=>[.05,.95,.3]},
 /* the scepter stood up in front of him, a hand on the hip, chin up. Holding court. */
 bibi:{one:1,p(t,p){POSE.stance(t,p);p.sp=-.1;p.by=-.03;p.kL=p.kR=.32;p.lL=p.lR=-.16;p.aR=-1.0;p.eR=-1.2;p.zR=-.12;_hipL(p);p.hd=.38;p.hy=.95+_S(t*.5)*.08;p.st=.08},d:t=>[.12,1,.18]},
 /* the bag hangs off one hand, the baby on the other arm, and she nods off. And jolts awake. And nods off. */
 mama:{one:1,p(t,p){POSE.stance(t,p);const u=(t*.21)%1,n=u<.72?Math.pow(u/.72,2):0,j=u>=.72&&u<.8?1:0;p.hd=.1-n*.8+j*.3;p.sp=.14+n*.2;p.by=-.06-n*.03+j*.03;p.bx=_S(t*1.3)*.05;p.kL=.45;p.kR=.62;p.aR=-.3;p.eR=-.4;p.zR=-.12;p.aL=-.95;p.eL=-1.95;p.zL=.35;p.hy=.8-n*.25},d:t=>[-.08,-1,.12]},
 /* the tire iron on the shoulder, his weight on one leg, and every few seconds he checks the mirror */
 derek:{one:1,p(t,p){POSE.stance(t,p);const u=(t*.25)%1,m=u>.6&&u<.85?_S((u-.6)/.25*Math.PI):0;p.kL=.3;p.kR=.62;p.lL=-.15;p.lR=-.3;p.bx=-.06;p.sp=.05;p.st=.1-m*.35;p.hy=.85-m*2.0;p.aR=-.55;p.eR=-2.2;p.zR=-.2;_hipL(p);p.hd=.05},d:t=>[-.1,.55,-.82]},
 /* the nozzle down in an invisible tank, squeezing it, a foot going. Pump four. */
 gasguy:{one:1,fx:'g',p(t,p){POSE.stance(t,p);const u=(t*.8)%1,k=u<.2?_S(u/.2*Math.PI):0,f=_M(0,_S(t*7));p.sp=.18;p.by=-.06;p.kL=.6;p.kR=.5;p.lL=-.32-f*.12;p.aR=-.85-k*.1;p.eR=-.55+k*.2;p.zR=.05;_hipL(p);p.hy=1.0;p.hd=-.1;p.bx=k*.03},d:t=>{const u=(t*.8)%1,k=u<.2?_S(u/.2*Math.PI):0;return[.15,-.45-k*.1,.88]}},
 /* the tripod stood up beside him, his phone up in the other hand, filming himself waiting */
 nexx:{one:1,fx:'h',p(t,p){POSE.stance(t,p);p.by=-.04+_A(_S(t*3))*.012;p.kL=p.kR=.4;p.sp=.02;p.aR=-.85;p.eR=-1.0;p.zR=-.1;p.aL=-2.2;p.eL=-.7;p.zL=.55;p.hy=.25;p.hd=.32;p.st=.05;p.bx=_S(t*1.5)*.04},d:t=>[.04,1,.06]},
 /* the axe on the shoulder, a hand up to shade the eyes, the head going slowly along the road */
 ranger:{one:1,p(t,p){POSE.stance(t,p);const sh=_M(0,_S(t*.55)-.3)/.7;p.kL=p.kR=.35;p.lL=p.lR=-.2;p.sp=.04;p.by=-.035;p.aR=-.5;p.eR=-2.25;p.zR=-.2;p.aL=.1-sh*2.3;p.eL=-.2-sh*1.9;p.zL=.15+sh*.2;p.hy=.95+_S(t*.4)*.35;p.hd=.08},d:t=>[-.1,.55,-.82]},
 /* hunkered right down, claws up, snapping slowly. The spikes do the rest. */
 thorn:{p(t,p){POSE.stance(t,p);const s=_S(t*.9),c=_M(0,_S(t*2.4));p.by=-.12+s*.01;p.kL=p.kR=1.0;p.lL=p.lR=-.55;p.oL=.35;p.oR=-.35;p.sp=.45;p.hd=.55;p.hy=.75;p.aL=p.aR=-1.6;p.zL=.5-c*.25;p.zR=-.5+c*.25;p.eL=p.eR=-1.3+c*.4;p.bx=s*.06},d:null},
 /* the baton slapped into the other palm, feet wide, chest out */
 gvir:{one:1,fx:'g',p(t,p){POSE.stance(t,p);const k=Math.pow(_M(0,_S(t*3.2)),3);p.by=-.06;p.kL=p.kR=.5;p.lL=p.lR=-.28;p.oL=.32;p.oR=-.32;p.sp=-.05;p.aR=-1.05-k*.35;p.eR=-1.2+k*.3;p.zR=.15;p.aL=-.85;p.eL=-1.35;p.zL=-.35;p.hy=1.05;p.hd=-.05;p.st=.15},d:t=>{const k=Math.pow(_M(0,_S(t*3.2)),3);return[.55,.15+k*.35,.82]}},
 /* leaning on the cane with a tremble, a hand going to the hip, now and then a look up for the light */
 elder:{one:1,p(t,p){POSE.stance(t,p);const w=_S(t*11)*.012,h=_M(0,_S(t*.45)-.4)/.6,l=_M(0,_S(t*.3+2)-.6)/.4;p.sp=.42-l*.2;p.by=-.05;p.kL=p.kR=.45;p.lL=p.lR=-.25;p.aR=-.62+w;p.eR=-.55;p.zR=-.1;p.aL=.5-h*.2;p.eL=-.95-h*.65;p.zL=-.3+h*1.05;p.hy=.9-l*.4;p.hd=.4+l*.7;p.bx=w*2},d:t=>[.05,-1,.12]},
 /* the staff planted, his weight off it, and he looks at his nails. How tedious. */
 oracle:{one:1,p(t,p){POSE.stance(t,p);const b=_M(0,_S(t*.5)-.2)/.8;p.sp=-.05;p.by=-.02;p.kL=.15;p.kR=.45;p.lL=-.08;p.lR=-.22;p.bx=.06;p.aR=-.95;p.eR=-.8;p.zR=.05;p.aL=-1.45-b*.3;p.eL=-2.25;p.zL=-.3;p.hy=.95-b*.9;p.hd=.15-b*.4},d:t=>[.05,1,.05]},
 /* the screwdriver up at his mouth like the podcast mic, a hand on the headphones. On air. */
 bobbys:{one:1,fx:'h',p(t,p){POSE.stance(t,p);const s=_S(t*4.5);p.sp=.28;p.by=-.08;p.aR=-1.35;p.eR=-1.9;p.zR=.2;p.aL=-2.6;p.eL=-2.2;p.zL=.5;p.hy=.95;p.hd=.15+_M(0,s)*.08;p.st=.2},d:t=>[.15,.75,.65]},
 /* stood up tall and back, the boom held up over the plate, looking down at you */
 byron:{one:1,p(t,p){POSE.stance(t,p);const s=_S(t*.8);p.sp=-.18;p.by=-.01;p.kL=p.kR=.2;p.lL=p.lR=-.1;p.aR=-2.5;p.eR=-.5;p.zR=-.15;_hipL(p);p.hy=1.0+s*.15;p.hd=-.35;p.st=-.05},d:t=>[-.15,.5,.85]},
 /* the toy car going round and round in front of her, up on her toes. Vroom. */
 ruby:{one:1,fx:'h',p(t,p){POSE.stance(t,p);const j=_A(_S(t*5)),a=t*3.2;p.by=j*.07-.02;p.kL=p.kR=.3+.3*(1-j);p.lL=p.lR=-.15*(1-j);p.sp=.1;p.aR=-1.35+_S(a)*.35;p.eR=-.6+_C(a*2)*.25;p.zR=.15+_C(a)*.25;p.aL=-.5;p.zL=.9;p.eL=-.4;p.hd=.2;p.hy=.9},d:t=>{const a=t*3.2;return[.4+_C(a)*.5,_S(a)*.3,.85]}},
 /* hovering, the bell held up, and every so often it rings for you */
 algo:{one:1,p(t,p){STANCE.scan.p(t,p);const r=_M(0,_S(t*1.7)-.85)*6.6;p.eR=-.1-r*.5;p.hd=.1+r*.15},d:t=>{const r=_M(0,_S(t*1.7)-.85)*6.6;return[_S(t*40)*.25*r,1,.15]}},
 /* bouncing like a boxer, the plunger stood up, the other hand a finger gun at the mound */
 brick:{one:1,fx:'h',p(t,p){POSE.stance(t,p);const b=_A(_S(t*6.5)),f=_M(0,_S(t*.9)-.5)*2;p.by=-.07+b*.05;p.kL=p.kR=.75-b*.25;p.bx=_S(t*3.25)*.05;p.aR=-.95;p.eR=-1.5;p.zR=.05;p.aL=-1.45-f*.1;p.eL=-.15;p.zL=.25-f*.2;p.hy=.95;p.hd=.15;p.st=.2},d:t=>[.05,1,.15]},
 /* the cooler held at the belly, dead still. Got a cooler. */
 gary:{p(t,p){POSE.stance(t,p);p.by=-.03;p.kL=p.kR=.25;p.lL=p.lR=-.12;p.oL=.18;p.oR=-.18;p.sp=-.12;p.st=.05;p.hy=.7;p.hd=-.05;p.aR=p.aL=-.6;p.eR=p.eL=-1.2},d:t=>[-1,0,0]},
 /* the mic stand tipped like a rapper's, the free hand going with the beat */
 cache:{one:1,fx:'h',p(t,p){POSE.stance(t,p);const q=Math.round(_S(t*4.2));p.by=-.06+q*.012;p.bx=q*.07;p.kL=p.kR=.55;p.aR=-1.25;p.eR=-1.75;p.zR=.15;p.aL=-1.9+q*.5;p.eL=-.3;p.zL=.35;p.hy=.95;p.hd=.1+q*.12;p.st=.1},d:t=>[-.35,.9,.25]},
 /* the big scissors open in front of him for a ribbon nobody put up, his face to the room */
 glenn:{fx:'h',p(t,p){POSE.stance(t,p);const c=Math.pow(_M(0,_S(t*2.2)),4);p.sp=.05;p.by=-.05;p.kL=p.kR=.5;p.aR=-1.25;p.eR=-.9;p.zR=-.05;p.hy=.95-_M(0,_S(t*.6))*1.6;p.hd=.15;p.st=.15+c*.1},d:t=>{const c=Math.pow(_M(0,_S(t*2.2)),4);return[.3,.25-c*.15,.9]}},
 /* the car seat rocked on the hip, the way you do at four in the morning */
 trish:{fx:'g',p(t,p){POSE.stance(t,p);const r=_S(t*3.4);p.by=-.07+_A(r)*.02;p.bx=-.08+r*.05;p.kL=.6;p.kR=.4;p.sp=.08;p.st=.25;p.aR=p.aL=-.7;p.eR=p.eL=-1.1;p.hy=.95;p.hd=-.05},d:t=>[-.95,.3*_S(t*3.4),.15]},
 /* slouched, wiping the air with the squeegee. On break. */
 vern:{one:1,p(t,p){POSE.stance(t,p);p.sp=.22;p.by=-.04;p.kL=.3;p.kR=.6;p.lL=-.15;p.lR=-.3;p.bx=-.07;p.aR=-1.25;p.eR=-.9;p.zR=.05;p.aL=.2;p.eL=-.3;p.zL=.15;p.hy=.75;p.hd=-.3},d:t=>[_S(t*1.1)*.55,.85,.4]},
 /* the fork up and ready, a hand on the belly, leaning in to see what the pitcher has got */
 desmond:{one:1,fx:'h',p(t,p){POSE.stance(t,p);const s=_S(t*1.3),r=t*5;p.sp=.25+s*.08;p.st=.3;p.by=-.07;p.aR=-1.45;p.eR=-1.3;p.zR=.1;p.aL=-.35;p.eL=-1.5+_S(r)*.15;p.zL=-.35+_C(r)*.12;p.hy=1.1;p.hd=.25+_M(0,s)*.15},d:t=>[.25+_S(t*6)*.08,.9,.3]},
 /* the ring light out at arm's length, and a new pose every second and a half */
 volt:{one:1,fx:'h',p(t,p){POSE.stance(t,p);const q=Math.floor(t*.7)%3;p.by=-.05+_A(_S(t*4))*.015;p.aR=-1.9;p.eR=-.3;p.zR=-.05;p.aL=q===1?-2.6:.2;p.eL=q===1?-.4:-1.7;p.zL=q===1?.4:.55;p.hy=.4+[0,.25,-.2][q];p.hd=.2+q*.08;p.bx=[0,.08,-.06][q]},d:t=>[.55,.35,.75]},
 /* the stop sign planted, the other hand up flat at the mound. Road closed. */
 hank:{one:1,fx:'g',p(t,p){POSE.stance(t,p);p.by=-.05;p.kL=p.kR=.45;p.oL=.3;p.oR=-.3;p.sp=.05;p.aR=-.85;p.eR=-1.2;p.zR=-.05;p.aL=-1.5;p.eL=-.1;p.zL=.35+_S(t*.9)*.05;p.hy=1.0;p.hd=-.1},d:t=>[.05,1,.1]},
 /* slumped, flippers fanning, mostly asleep, and a yawn the size of a car */
 merv:{p(t,p){POSE.stance(t,p);const s=_S(t*.7),y=_M(0,_S(t*.31)-.75)*4;p.by=-.05+s*.02;p.kL=p.kR=.3;p.lL=p.lR=-.15;p.oL=.2;p.oR=-.2;p.sp=.15+s*.04-y*.12;p.hd=-.35+y*.8;p.hy=.6;p.aL=p.aR=.05;p.zL=.55+_S(t*1.4)*.12;p.zR=-.55-_S(t*1.4)*.12;p.eL=p.eR=-.15;p.bx=s*.05},d:null},
 /* the flashlight going over the floor, the head going both ways. Is this allowed? */
 todd:{one:1,p(t,p){POSE.stance(t,p);const s=_S(t*1.7);p.by=-.05+_A(_S(t*9))*.004;p.kL=p.kR=.55;p.sp=.15;p.aR=-1.25+s*.1;p.eR=-.4;p.zR=-.1;p.aL=-.5;p.eL=-1.6;p.zL=-.25;p.hy=.9+s*.7;p.hd=.05},d:t=>{const s=_S(t*1.7);return[.4+s*.5,-.25,.85]}},
 /* the stamp held over a form that is not there, and down it comes. Forty a minute. */
 edric:{one:1,p(t,p){POSE.stance(t,p);const u=(t*.9)%1,k=u<.15?_S(u/.15*Math.PI):0;p.sp=.12;p.by=-.04-k*.02;p.kL=p.kR=.35;p.lL=p.lR=-.18;p.oL=.1;p.oR=-.1;p.aR=-1.25+k*.45;p.eR=-1.5+k*.3;p.zR=.15;p.aL=-.95;p.eL=-1.6;p.zL=-.35;p.hy=.95;p.hd=-.15},d:t=>[0,-1,.15]},
 /* a statement up in one hand, reading it, the ratchet going click click click in the other */
 ratchet:{one:1,p(t,p){POSE.stance(t,p);const r=_S(t*9);p.sp=.12;p.by=-.05;p.kL=p.kR=.45;p.aR=-.95;p.eR=-1.35+r*.12;p.zR=.15;p.aL=-1.55;p.eL=-1.8;p.zL=.15;p.hy=.55;p.hd=-.25},d:t=>[.3*_S(t*9)+.3,.3,.9]},
 /* the table in front of him like the studio desk, leaning on it, talking to the chat */
 kyron:{p(t,p){POSE.stance(t,p);const s=_S(t*.8);p.sp=.35;p.by=-.08;p.kL=p.kR=.55;p.aR=p.aL=-.75;p.eR=p.eL=-.4;p.hy=.95-_M(0,s)*1.4;p.hd=.2;p.st=.1},d:t=>[-1,-.05,0]},
 /* two moods: up and waving the visor, or down and dragging it */
 saphhy:{one:1,p(t,p){POSE.stance(t,p);if(_S(t*.6)>0){const j=_A(_S(t*6));p.by=j*.06;p.kL=p.kR=.3+.3*(1-j);p.aR=-2.5;p.eR=-.4+_S(t*9)*.3;p.zR=-.2;p.aL=.4;p.zL=.8;p.eL=-.3;p.hd=.3;p.bx=.1}else{p.by=-.04;p.kL=p.kR=.35;p.sp=.25;p.hd=-.45;p.hy=.6;p.aR=-.25;p.eR=-.3;p.aL=-.9;p.eL=-2.1;p.zL=-.6;p.bx=-.04}},d:t=>_S(t*.6)>0?[_S(t*9)*.4,.9,.3]:[.05,-1,.1]},
 /* the thumb flicking up, and up, and up. Scrolling. */
 feed:{one:1,p(t,p){STANCE.scan.p(t,p);const u=(t*1.6)%1,f=u<.25?_S(u/.25*Math.PI):0;p.aR=-1.4-f*.5;p.eR=-.9+f*.6;p.zR=-.1;p.hy=.9+_S(t*7)*.08;p.bx=_S(t*31)*.015},d:t=>{const u=(t*1.6)%1,f=u<.25?_S(u/.25*Math.PI):0;return[0,.55+f*.45,.85-f*.5]}}};
for(const id in PST){STANCE['_'+id]=PST[id];STN[id]='_'+id}
/* what the card calls it (ours) */
Object.assign(SNAME,{_erin:'TENDS THE PLATE',_marcus:'ON THE SHOULDER, ALL GAS',_bottie:'MIC CHECK',_bibi:'HOLDS COURT',_mama:'NODS OFF',_derek:'CHECKS THE MIRROR',_gasguy:'PUMP FOUR',_nexx:'FILMS THE WAIT',_ranger:'WATCHES THE ROAD',_thorn:'HUNKERS DOWN',
 _gvir:'SLAPS THE BATON',_elder:'LEANS ON IT. MY HIP.',_oracle:'LOOKS AT HIS NAILS',_bobbys:'ON AIR',_byron:'LOOKS DOWN ON YOU',_ruby:'VROOM',_algo:'RINGS FOR YOU',_brick:'FINGER GUNS',_gary:'GOT A COOLER',_cache:'SPITS BARS',_glenn:'CUTS THE RIBBON',
 _trish:'ROCKS THE SEAT',_vern:'WIPES THE AIR',_desmond:'EYES YOUR PLATE',_volt:'GOOD SIDE OUT',_hank:'ROAD CLOSED',_merv:'MOSTLY ASLEEP',_todd:'NOT SURE ABOUT ANY OF IT',_edric:'STAMPS IT',_ratchet:'READS YOU YOUR STATEMENT',_kyron:'HOSTS THE SHOW',_saphhy:'TWO MOODS',_feed:'SCROLLS'});
/* the calm ones keep the calm list of bits (no fidgeting with the item) */
Object.assign(CALMST,{_elder:1,_oracle:1,_algo:1,_feed:1,_bottie:1,_gary:1,_merv:1,_kyron:1});
/* =====================================================================
   THE BUNT, WOUND AND SNAPPED (ours, thirty-eighth pass). The bunt used to be one shape for everybody, and the push started on the frame of contact.
   Now: a hitter the computer is running squares a little earlier and cocks it (the hands come back to the chest, the shoulders coil), then snaps it at the ball;
   a person's bunt snaps from the moment the button goes. Each kind of thing is bunted its own way: a long one square across, a short one held out like a paddle,
   a tall one stood up like a wall, a big one shoved off the chest. SOFT gives at contact like catching an egg, DRAG angles it down the line and goes, POWER punches through and steps in.
   And the business end goes to the ball: near contact the item is turned toward where the ball is (or will be).
   The view sets BUNTM (batHook) right before it asks for the hitter's pose; batterGrip uses it up.
   ===================================================================== */
const BUNTM={live:0,s:-9,ty:'',x:0,y:0,z:0,tg:0,lead:.3};
const BCLS={};{const UP=['stopsign','micstand','tripod','hourglass'];for(const c of ROSTER){const k=c.wk==='pate'||WIDE.indexOf(c.wk)>=0?'wide':UP.indexOf(c.wk)>=0?'up':ONE.indexOf(c.wk)>=0?'short':c.wk==='claws'||c.wk==='fins'||c.wk==='fangs'?'none':'long';BCLS[c.id]=k}BCLS.louie='wide'}
const _smo=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
/* s: seconds from contact (negative before). P: how far it is cocked back. F: how far it is pushed out (negative: given back). */
function snapOf(ty,s){let P=0,F=0;
 if(s<0){const c=_smo((s+.3)/.2)*(s>-.07?_smo(-s/.07):1);P=ty==='soft'?.35*c:ty==='power'?c:.6*c;if(ty==='soft')F=.45*_smo((s+.25)/.2)}
 else{const a=_smo(s/.05);if(ty==='power')F=a*(1.2-.3*_smo((s-.06)/.14));else if(ty==='soft')F=.45-a*1.05+.35*_smo((s-.07)/.15);else F=a*(.85-.2*_smo((s-.06)/.14))}
 return[P,F]}
/* the view calls this right before the hitter's pose. G: the game, ty: the bunt (or ''), bu: 0..1 after contact (or -1), bc: where it was hit */
const _pp={x:0,y:0,z:0};
function batHook(G,ty,bu,bc){const B=BUNTM;B.live=0;B.tg=0;
 if(bu>=0){B.live=1;B.ty=ty;B.s=bu*.24;if(bc&&bu<.5){B.x=bc.x;B.y=bc.y;B.z=bc.z;B.tg=1-_smo((bu-.25)/.25)}return}
 if(G&&G.phase==='flight'&&G.plan&&!G.bunted){const pre=(G.plan.u-G.u)*G.T;if(pre<B.lead&&pre>-.05){B.live=1;B.ty=G.plan.type;B.s=-Math.max(0,pre);G.pitchPos(G.plan.u,_pp);B.x=_pp.x;B.y=_pp.y;B.z=_pp.z;B.tg=_smo((B.lead-pre)/.2)}}
 else if(G&&G.bat&&G.time-G.bat.t<.4&&G.phase!=='live'){B.live=1;B.ty=G.bat.type;B.s=G.time-G.bat.t}}
/* how some of them do it, on top of the rest (e: how far into it). Ours. */
const BUNTP={
 bottie(p,e){p.st=Math.round(p.st*3)/3;p.hy=0},cache(p,e){p.st=Math.round(p.st*3)/3;p.bx+=.06*e},
 thorn(p,e){p.sp+=.35*e;p.hd-=.3*e;p.by-=.06*e},merv(p,e){p.sp-=.25*e;p.by+=.03*e;p.bx+=.08*e},/* the shell goes at it, the belly goes at it */
 louie(p,e){p.sp+=.3*e;p.hd-=.35*e},beef(p,e){p.sp+=.25*e;p.st+=.25*e},
 ruby(p,e){p.by+=.05*e;p.hd+=.2*e},saphhy(p,e){p.by+=.05*e;p.hd+=.2*e},
 elder(p,e){p.bx+=_S(performance.now()*.05)*.02;p.sp+=.15*e},pappy(p,e){p.sp+=.2*e},mort(p,e){p.hd-=.25*e},
 gary(p,e){p.hd-=.1;p.sp-=.05},kyron(p,e){p.sp+=.25*e;p.hd+=.25*e},byron(p,e){p.sp-=.15;p.hd-=.3},bibi(p,e){p.hd+=.3},
 algo(p,e){p.by+=.06},feed(p,e){p.by+=.06;p.bx+=_S(performance.now()*.04)*.03},june(p,e){p.st+=.2*e},kael(p,e){p.by-=.05*e;p.sp+=.15*e},
 corbin(p,e){p.hd+=.2;p.hy+=.3},desmond(p,e){p.sp+=.2*e},trish(p,e){p.st+=.15*e},mama(p,e){p.st+=.15*e},brick(p,e){p.bx+=.06*e},marcus(p,e){p.bx-=.06*e}};
/* the body for the cock and the snap; sq: how squared they are */
function buntBody(c,p,sq){const B=BUNTM;if(!B.live||sq<.4)return;const[P,F]=snapOf(B.ty,B.s),k=BCLS[c.id],e=clamp(Math.max(P,Math.abs(F)),0,1)*sq;
 p.eR-=P*.55*sq;p.eL-=P*.45*sq;p.sp-=P*.08*sq;p.st-=P*.22*sq;
 if(k==='wide'){p.aR-=F*.3*sq;p.aL-=F*.3*sq;p.eR+=F*.6*sq;p.eL+=F*.6*sq;p.sp+=F*.1*sq}
 else if(k==='short'){p.aR-=F*.35*sq;p.eR+=F*.7*sq;p.st+=F*.15*sq}
 else if(k==='up'){p.aR-=F*.2*sq;p.eR+=F*.45*sq;p.sp+=F*.08*sq}
 else if(k==='none'){p.sp+=F*.25*sq;p.aL-=F*.3*sq;p.aR-=F*.3*sq;p.eL+=F*.4*sq;p.eR+=F*.4*sq}
 else{p.aR-=F*.22*sq;p.eR+=F*.5*sq;p.eL+=F*.3*sq;p.st+=F*.12*sq}
 if(B.ty==='power'){p.sp+=_M(0,F)*.08*sq}else if(B.ty==='soft'){p.kL+=_M(0,-F)*.15*sq;p.kR+=_M(0,-F)*.15*sq}
 const f=BUNTP[c.id];if(f)f(p,e)}
/* where the item points when squared, in the squared hitter's terms (x their left, y up, z toward the pitcher) */
function buntDir(c,aim){const k=BCLS[c.id],B=BUNTM,[P,F]=B.live?snapOf(B.ty,B.s):[0,0];let d;
 if(k==='short')d=[-.45,.5-P*.25,.75];else if(k==='up')d=[-.2,1,.25+F*.15];else if(k==='wide')d=[-1,0,0];else d=[-1,.06-P*.12,-aim*.28];
 if(B.live&&k!=='wide'){if(B.ty==='soft')d[1]-=_M(0,-F)*.35;else if(B.ty==='aim'){d[2]-=.4*_smo(B.s/.06+1);d[1]-=.1}else if(B.ty==='power')d[2]+=_M(0,F)*.12}
 return d}
/* the hitter's body, as in models.js, with three changes (ours): everybody has their own list of bits now (the calm ones too, from body-only bits),
   their own breathing on top of the stance, and the cock and the snap of the bunt */
batterPose=function(c,t,p,sq,aim,push,hold,quiet){const S=stanceOf(c);S.p(t,p);BIT.k='';BIT.e=0;BIT.sq=sq;
 /* breathing: a slow rise of the chest and a settle of the weight from one foot to the other, each at their own pace */{const r=BREATH[c.id]||1,b=_S(t*1.9*r+c.ix),w=_S(t*.55*r+c.ix*2.1)*(1-sq);p.sp-=b*.025;p.hd+=b*.02;p.by+=b*.006;p.bx+=w*.025;p.kL+=_M(0,w)*.08;p.kR+=_M(0,-w)*.08}
 if(BTW.k&&sq<.05&&BITS[BTW.k]){const b=BITS[BTW.k],u=clamp(BTW.u,0,1),e=Math.min(1,Math.sin(u*Math.PI)*2.4)*BTW.e;BIT.k=BTW.k;BIT.e=e;BIT.u=u;b.p(p,e,u);if(b.sqf)BIT.sq=b.sqf(u)*e}
 else if(!quiet&&sq<.05){const per=4.3,dur=1.35,tt=t+c.ix*1.37,cy=Math.floor(tt/per),u=(tt-cy*per)/dur;
  if(u<1){const my=MYBITS[c.id];let L=my?my.filter(x=>BITS[x]&&(hold==='one'||x!=='twirl')&&(hold!=='none'||!BITS[x].d)):null;if(!L||!L.length)L=CALMST[STN[c.id]]?BITL.calm:BITL[hold||'none'];
   const k=L[(cy*5+c.ix*3)%L.length],e=Math.sin(u*Math.PI);BIT.k=k;BIT.e=e*e*(3-2*e);BIT.u=u;const b=BITS[k];b.p(p,BIT.e,u);if(b.sq)BIT.sq=b.sq*BIT.e}}
 const q=BIT.sq;if(q>.01){for(const k of PK)_bq[k]=0;POSE.bunt(t,_bq,aim,push);for(const k of PK)p[k]+=(_bq[k]-p[k])*q}buntBody(c,p,q);if(BCLS[c.id]==='none')BUNTM.live=0;return S};
const BREATH={merv:.45,thorn:.5,gary:.6,elder:.7,pappy:.7,mort:.8,oracle:.6,kyron:.8,ruby:1.8,saphhy:1.7,louie:1.6,beef:1.5,brick:1.4,marcus:1.3,trish:1.4,mama:.75,vern:.6,derek:.7,bottie:0,cache:0,algo:.5,feed:2.2};
/* the grip, as in models.js until they are squared; squared, it is the bunt's own: the shape of the thing, the snap, and the turn toward the ball */
const _bg0=batterGrip,_bD=new T3.Vector3(),_bH=new T3.Vector3();
batterGrip=function(ch,w,S,t,sq0,aim,carry,tap){const B=BUNTM;if(!w)return;const sq=carry?0:Math.max(sq0,BIT.sq||0);
 if(carry||sq<.9||!B.live&&sq0<.99||BIT.e>.05&&!B.live){B.live=0;return _bg0(ch,w,S,t,sq0,aim,carry,tap)}
 const h=w.userData.hold,th=ch.root.rotation.y,c=Math.cos(th),sn=Math.sin(th);ch.root.updateMatrixWorld(true);
 const d=buntDir(ch.c,aim);_bD.set(d[0]*c+d[2]*sn,d[1],-d[0]*sn+d[2]*c).normalize();
 /* the business end to the ball: point it at where the ball is, as much as the moment asks */
 if(B.live&&B.tg>0&&h.type!=='wide'&&BCLS[ch.c.id]!=='up'){ch.J.hR.getWorldPosition(_bH);_bH.set(B.x-_bH.x,B.y-_bH.y,B.z-_bH.z);const L=_bH.length();if(L>.05){_bH.multiplyScalar(1/L);_bD.lerp(_bH,.55*B.tg).normalize()}}
 const two=h.type==='wide'||h.type==='two';holdItem(ch,w,_bD,h.rB,two?h.l:null,0,0);B.live=0};
/* =====================================================================
   THEIR OWN BUSINESS IN THE BOX (ours, thirty-eighth pass). New bits, so what they do between pitches and after a call comes from who they are.
   Same terms as BITS in models.js: p(p,e,u) on top of the stance, e how much, u how far through; d where the item goes; one: it takes the free hand.
   ===================================================================== */
Object.assign(BITS,{
 facepalm:{one:1,p(p,e,u){p.aL+=(-2.3-p.aL)*e;p.eL+=(-2.4-p.eL)*e;p.zL+=(-.1-p.zL)*e;p.hd+=(-.45-p.hd)*e;p.sp+=.1*e}},
 shrug:{p(p,e,u){const k=_S(u*Math.PI);p.aL+=(-.3-p.aL)*e;p.eL+=(-1.4-p.eL)*e;p.zL+=(.6*k-p.zL)*e;p.hd+=.2*e*k;p.bx+=_S(u*12)*.02*e;p.hy+=(.4-p.hy)*e*.5}},
 typeit:{one:1,p(p,e,u){const k=_S(u*60);p.aL+=(-1.1-p.aL)*e;p.eL+=(-1.5+k*.12-p.eL)*e;p.zL+=(-.25-p.zL)*e;p.hd+=(-.4-p.hd)*e;p.hy+=(.3-p.hy)*e}},/* fixes it on the air keyboard */
 phonecheck:{one:1,p(p,e,u){p.aL+=(-1.5-p.aL)*e;p.eL+=(-2.1-p.eL)*e;p.zL+=(-.15-p.zL)*e;p.hd+=(-.5-p.hd)*e;p.hy+=(.2-p.hy)*e}},/* checks the take */
 wag:{one:1,p(p,e,u){p.aL+=(-1.75-p.aL)*e;p.eL+=(-1.6-p.eL)*e;p.zL+=(.1+_S(u*30)*.22-p.zL)*e;p.hy+=(1.1-p.hy)*e;p.hd+=(-.1-p.hd)*e}},/* the finger, at whoever did that */
 salute:{one:1,p(p,e,u){p.aL+=(-2.2-p.aL)*e;p.eL+=(-2.3-p.eL)*e;p.zL+=(.35-p.zL)*e;p.hy+=(1.0-p.hy)*e;p.sp-=.1*e}},
 yawn:{p(p,e,u){const k=_S(u*Math.PI);p.hd+=(.7*k-p.hd)*e;p.sp-=.15*e*k;p.aL+=(-.5*k-p.aL)*e*.5}},
 shellup:{p(p,e,u){p.sp+=.5*e;p.hd+=(-.6-p.hd)*e;p.by-=.08*e;p.kL+=.3*e;p.kR+=.3*e;p.aL+=(-.6-p.aL)*e;p.aR+=(-.6-p.aR)*e}},/* in he goes, all but the eyes */
 scribble:{one:1,p(p,e,u){p.aL+=(-1.2-p.aL)*e;p.eL+=(-1.7+_S(u*40)*.12-p.eL)*e;p.zL+=(-.35+_S(u*23)*.08-p.zL)*e;p.hd+=(-.45-p.hd)*e}},/* puts it on the record */
 count:{one:1,p(p,e,u){p.aL+=(-1.4-p.aL)*e;p.eL+=(-1.9-p.eL)*e;p.zL+=(-.2-p.zL)*e;p.hd+=(-.3-p.hd)*e;p.hy+=(.6+Math.floor(u*11)*.03-p.hy)*e}},/* to eleven */
 kiss:{one:1,p(p,e,u){const k=u>.5?_smo((u-.5)/.2):0;p.aL+=(-2.0-k*.2-p.aL)*e;p.eL+=(-2.4+k*2.2-p.eL)*e;p.zL+=(-.25+k*.5-p.zL)*e;p.hy+=(1.1-p.hy)*e;p.hd+=.1*e}},/* blows one at the mound */
 sniff:{p(p,e,u){p.sp+=.3*e;p.hd+=(.35+_S(u*40)*.05-p.hd)*e;p.hy+=(1.15-p.hy)*e;p.by-=.02*e}},
 headspin:{p(p,e,u){p.hy+=u*6.283*e}},/* all the way round */
 glitch:{p(p,e,u){const g=_S(u*90)>.3?1:0;p.hy+=g*.35*e;p.bx+=(g-.5)*.08*e;p.hd+=g*.15*e}},
 tantrum:{one:1,p(p,e,u){const k=_S(u*28);p.aL+=(-2.4+k*.6-p.aL)*e;p.eL+=(-.4-p.eL)*e;p.lL-=_M(0,k)*.5*e;p.kL+=_M(0,k)*.6*e;p.lR-=_M(0,-k)*.5*e;p.kR+=_M(0,-k)*.6*e;p.hd+=.4*e}},
 dustoff:{one:1,p(p,e,u){const k=_S(u*26);p.aL+=(-1.3-p.aL)*e;p.eL+=(-2.2-p.eL)*e;p.zL+=(-.7+k*.15-p.zL)*e;p.hy+=(-.4-p.hy)*e;p.hd+=(-.2-p.hd)*e}},/* brushes the shoulder off */
 watch:{one:1,p(p,e,u){p.aL+=(-1.2-p.aL)*e;p.eL+=(-1.9-p.eL)*e;p.zL+=(-.4-p.zL)*e;p.hd+=(-.5-p.hd)*e;p.hy+=(.3-p.hy)*e}},/* checks the time. On time. */
 sigh:{p(p,e,u){const k=_S(u*Math.PI);p.sp+=(.25*k)*e;p.hd+=(-.3*k)*e;p.by-=.03*k*e}},
 hipshake:{p(p,e,u){p.bx+=_S(u*30)*.1*e;p.st+=_S(u*30)*.15*e}},
 nodoff:{p(p,e,u){const k=u<.75?u/.75:0;p.hd+=(-.7*k*k+(u>.75&&u<.85?.3:0))*e;p.sp+=.15*k*e}},/* and awake. And asleep. */
 bow:{p(p,e,u){p.sp+=.55*_S(u*Math.PI)*e;p.hd-=.3*_S(u*Math.PI)*e}},
 chin:{p(p,e){p.hd+=(.6-p.hd)*e;p.sp-=.12*e;p.hy+=(1.2-p.hy)*e}},/* up it goes */
 tremble:{p(p,e,u){p.bx+=_S(u*80)*.025*e;p.hd+=_S(u*70)*.05*e}},
 bounce:{p(p,e,u){const j=_A(_S(u*18));p.by+=j*.08*e;p.kL+=(1-j)*.25*e;p.kR+=(1-j)*.25*e}},
 lookback:{p(p,e,u){p.hy+=(-1.3-p.hy)*e;p.st-=.3*e}}});/* checks the mirror */
/* three each for while they wait (MYBITS), and the bits they reach for after a whiff, a called strike, a foul and a ball: [strike, foul, ball]. Off their tags and lines. Ours. */
Object.assign(MYBITS,{will:['inspect','typeit','nod'],erin:['dig','breathe','tapplate'],marcus:['hipshake','point','dustoff'],louie:['shake','hop','sniff'],bottie:['headspin','glitch','nod'],bibi:['chin','point','stretch'],mama:['nodoff','wag','breathe'],
 corbin:['kiss','nod','twirl'],derek:['lookback','dig','regrip'],gasguy:['glare','knock','noway'],nexx:['phonecheck','nod','point'],ranger:['look','dig','salute'],thorn:['shellup','breathe','look'],gvir:['point','glare','chin'],elder:['tremble','look','breathe'],
 oracle:['yawn','look','sigh'],kael:['count','dig','stretch'],bobbys:['point','inspect','spinit'],byron:['chin','noway','glare'],ruby:['hop','tantrum','bounce'],algo:['headspin','glitch','look'],zeke:['typeit','inspect','facepalm'],june:['knock','glare','wring'],
 brick:['bounce','dustoff','point'],gary:['yawn','look','sigh'],beef:['shake','hop','sniff'],cache:['bounce','nod','headspin'],glenn:['bow','nod','point'],trish:['wag','glare','breathe'],vern:['sigh','look','yawn'],desmond:['sniff','look','twirl'],volt:['phonecheck','nod','twirl'],
 hank:['salute','dig','glare'],merv:['yawn','nodoff','breathe'],todd:['look','lookback','salute'],pappy:['tremble','look','sigh'],mort:['watch','look','chin'],edric:['scribble','count','tapplate'],ratchet:['scribble','spinit','glare'],kyron:['chin','noway','look'],
 saphhy:['tantrum','hop','look'],feed:['glitch','look','bounce']});
const MYREACT={will:['facepalm','typeit','nod'],erin:['breathe','skyward','nod'],marcus:['noway','dustoff','hipshake'],louie:['shake','sniff','hop'],bottie:['glitch','headspin','nod'],bibi:['noway','chin','chin'],mama:['wag','sigh','nodoff'],
 corbin:['kiss','kiss','kiss'],derek:['shrug','lookback','nod'],gasguy:['noway','knock','glare'],nexx:['phonecheck','phonecheck','point'],ranger:['look','salute','nod'],thorn:['shellup','shellup','breathe'],gvir:['glare','point','chin'],elder:['tremble','skyward','breathe'],
 oracle:['sigh','yawn','yawn'],kael:['count','stepout','breathe'],bobbys:['facepalm','point','inspect'],byron:['noway','chin','chin'],ruby:['tantrum','tantrum','bounce'],algo:['glitch','headspin','headspin'],zeke:['facepalm','typeit','typeit'],june:['glare','knock','wag'],
 brick:['noway','dustoff','bounce'],gary:['shrug','sigh','nod'],beef:['shake','sniff','hop'],cache:['glitch','headspin','bounce'],glenn:['bow','noway','bow'],trish:['wag','glare','sigh'],vern:['sigh','shrug','yawn'],desmond:['sniff','look','sniff'],volt:['phonecheck','facepalm','point'],
 hank:['glare','salute','nod'],merv:['yawn','yawn','nodoff'],todd:['shrug','lookback','salute'],pappy:['noway','tremble','nod'],mort:['watch','watch','chin'],edric:['scribble','scribble','count'],ratchet:['scribble','facepalm','glare'],kyron:['noway','chin','chin'],
 saphhy:['tantrum','stepout','hop'],feed:['glitch','glitch','bounce']};
/* every other call it is their own reaction; between, the old general ones (so it does not get samey). A bit that wants the item somewhere it cannot go is skipped. */
const _btw0=btwPick;
btwPick=function(c,how,n,hold){const R=MYREACT[c.id];if(R&&(n+c.ix)%3!==2){const k=R[how==='foul'?1:how==='ball'?2:0],b=BITS[k];if(b&&!(b.d&&(hold==='none'||hold==='wide')))return k}return _btw0(c,how,n,hold)};
Object.assign(BTWN,{facepalm:'FACEPALMS',shrug:'SHRUGS',typeit:'FIXES IT LIVE',phonecheck:'CHECKS THE TAKE',wag:'WAGS THE FINGER',salute:'SALUTES',yawn:'YAWNS',shellup:'GOES IN THE SHELL',scribble:'WRITES IT UP',count:'COUNTS TO ELEVEN',kiss:'BLOWS A KISS',sniff:'SNIFFS THE AIR',
 headspin:'HEAD GOES ALL THE WAY ROUND',glitch:'GLITCHES',tantrum:'STOMPS',dustoff:'BRUSHES IT OFF',watch:'CHECKS THE WATCH',sigh:'SIGHS',hipshake:'SHAKES IT OFF',nodoff:'NODS OFF',bow:'TAKES A BOW',chin:'CHIN UP',tremble:'TREMBLES',bounce:'BOUNCES',lookback:'CHECKS THE MIRROR'});
/* HIT BY THE PITCH (ours). It used to be the strikeout mope. Now it hurts, and they each take it their way: the tin ones spark and do not care, the big ones barely notice, the dogs yelp and hop, the rest hop on one foot holding it. */
const HURTK={bottie:'tin',cache:'tin',thorn:'big',merv:'big',gary:'big',kyron:'big',louie:'dog',beef:'dog',ruby:'cry',saphhy:'cry',algo:'eye',feed:'eye',elder:'old',pappy:'old',mort:'old',oracle:'old'};
function plateHurt(c,t,p){const k=HURTK[c.id],s=_S(t*9);
 if(k==='tin'){p.hy=Math.round(_S(t*20))*.4;p.aL=p.aR=-.3;p.eL=p.eR=-1.57;p.bx=Math.round(_S(t*31))*.05;return 'n'}
 if(k==='big'){p.hy=-.6;p.hd=-.45;p.aL=.3;p.eL=-.6;p.zL=.5;p.sp=.1;return 'n'}
 if(k==='dog'){p.by=_A(s)*.12;p.aL=p.aR=-1.4;p.eL=p.eR=-.6;p.hd=.6;p.lL=-.5;p.kL=1.1;p.bx=s*.1;return 's'}
 if(k==='cry'){p.aL=p.aR=-2.0;p.eL=p.eR=-2.4;p.zL=-.2;p.zR=.2;p.hd=.7;p.by=_A(s)*.04;p.lL=-_M(0,s)*.5;p.kL=_M(0,s)*.6;p.lR=-_M(0,-s)*.5;p.kR=_M(0,-s)*.6;return 's'}
 if(k==='eye'){p.by=.05+_S(t*30)*.02;p.hy=_S(t*25)*.5;p.bx=_S(t*40)*.06;p.aL=p.aR=-.4;p.zL=1.0;p.zR=-1.0;return 's'}
 if(k==='old'){p.sp=.5;p.hd=-.4;p.aL=.35;p.eL=-1.6;p.zL=.75;p.aR=.2;p.eR=-.4;p.bx=_S(t*20)*.03;return 's'}
 /* hopping on one foot, a hand on where it hit */p.by=.02+_A(s)*.09;p.lR=-1.0;p.kR=1.6;p.lL=-.1;p.kL=.15+_A(s)*.2;p.aL=.1;p.eL=-1.8;p.zL=.8;p.aR=-.4;p.eR=-.6;p.zR=-.4;p.sp=.25;p.hd=.3+s*.1;p.bx=s*.08;return 's'}
/* PATCH (thirty-ninth pass): squared up behind the walker, Pappy's hands went 4.6 cm into his chest (test/audit.js, the only case over the line). Squared, his arms sit a little lower so the hands stay in front of him. Ours. */
{const _bp=batterPose;batterPose=function(c,t,p,sq,aim,push,hold,quiet){const S=_bp(c,t,p,sq,aim,push,hold,quiet);if(c.id==='pappy'&&sq>0){p.aL+=.25*sq;p.aR+=.25*sq}return S}}
