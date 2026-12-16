/* LBA characters, swarm two: soul. Ours. Loaded after models.js, before arenas.js and view.js, so it can add to and override the tables and functions in models.js. */
/* PERSONALITY IN MOTION (thirty-eighth pass, all ours). When somebody is not the one hitting or pitching they are still themselves:
   - IDLES: everybody standing about (the bench, the wall, the break) has their own habit (SIG) plus two or three BEATS of their own, picked at random slot by slot, so the loop does not show.
     Some beats put a small thing in a hand (a phone, a wad of cash, a pocket watch, an hourglass, a can) or under them (Gary's cooler). Nothing is drawn until somebody needs it.
   - REACTIONS: a good or a bad moment starts with a wind-up (a squat before the jump, a flinch before the slump), then the pose comes in too far and settles back. Not all at once: down the line.
     Opposites see each other: when your opposite strikes you out, or you hit one off your opposite, you look straight at them.
   - THE BREAK: the two out front talk with their hands; what the hands do is read off what they are saying. The one not talking listens the way they would.
   - THE END: the winners jump together on the mound, three times a cycle; the losers stand along the wall and each has a way of losing (head on the wall, sat on the floor, kicks the wall, stares, or declares victory anyway).
   - FACES: a surprised face for the first instant of a big moment, their own face for the habit they are doing, and a mouth that talks in syllables, not a metronome. */
const SOUL=(()=>{
 const S=Math.sin,C=Math.cos,A=Math.abs,M=Math.max,N=Math.min,PI=Math.PI;
 const hh=n=>{n=(n|0)^61^(n>>>16);n=n+(n<<3);n^=n>>>4;n=Math.imul(n,0x27d4eb2d);n^=n>>>15;return n>>>0};
 const ramp=(u,a,b)=>N(1,M(0,(u-a)/(b-a))),sm=x=>x*x*(3-2*x),env=(u,i,o)=>sm(N(1,M(0,N(u/(i||.15),(1-u)/(o||.15)))));
 const kindOf=c=>c.look&&c.look.k?c.look.k:c.look&&c.look.eye?'eye':'human';
 /* a face that kind of face can make: the robots, dogs, eyes and shells have no FXP, so the surprised face is borrowed from what they have */
 const fx=(m,k)=>k==='w'&&m.kind!=='human'?(m.kind==='robot'?'g':m.kind==='shell'?'t':'h'):k;
 /* ---- FACES: a surprised face for every human, theirs where the everybody-face is wrong for them ---- */
 const WOW={gary:{brow:'up',mouth:'flat',lid:.35},byron:{brow:'skew',mouth:'smirk',lid:.2},kyron:{brow:'skew',mouth:'smirk',lid:.2},trish:{brow:'mad',mouth:'o'},bibi:{brow:'mad',mouth:'o'},glenn:{brow:'up',mouth:'grin'},
  vern:{brow:'up',mouth:'o',lid:.45},will:{brow:'up',mouth:'open'},zeke:{brow:'up',mouth:'grit'},ruby:{brow:'up',mouth:'open'},saphhy:{brow:'mad',mouth:'o'},mama:{brow:'up',mouth:'o',lid:.3},corbin:{brow:'up',mouth:'kiss'},desmond:{brow:'up',mouth:'open'},
  gasguy:{brow:'mad',mouth:'o'},edric:{brow:'skew',mouth:'o'},oracle:{brow:'skew',mouth:'flat',lid:.3},mort:{brow:'skew',mouth:'smirk',lid:.3},gvir:{brow:'mad',mouth:'open'},derek:{brow:'up',mouth:'smirk',lid:.3},elder:{brow:'up',mouth:'o',lid:.2},pappy:{brow:'up',mouth:'o',lid:.2}};
 ROSTER.forEach(c=>{if(kindOf(c)!=='human')return;const F=FXP[c.id]||(FXP[c.id]={});if(!F.w)F.w=WOW[c.id]||{brow:'up',mouth:'o'}});
 /* ---- PROPS: small things in a hand, made the first time somebody needs one, shown only on the frames that ask for them ---- */
 const PROPK={
  phone(g){mk(gBox(),'#1a1a22',g,0,0,0,.075,.14,.014);mk(gBox(),mat('#7ad8ff',{e:'#3aa8e8',ei:.6}),g,0,.004,.009,.062,.12,.004)},
  cash(g){mk(gBox(),'#5aa04a',g,0,0,0,.11,.055,.03);mk(gBox(),'#f4e8c8',g,0,0,0,.025,.058,.034)},
  watch(g){mk(gCyl(1,1,16),mat('#f0c030',{sh:80}),g,0,0,0,.045,.012,.045,PI/2);mk(gCyl(1,1,16),'#fbfbf4',g,0,0,.007,.036,.004,.036,PI/2)},
  glass(g){const go=mat('#d8b040',{sh:70});mk(gCyl(1,1,10),go,g,0,.09,0,.05,.014,.05);mk(gCyl(1,1,10),go,g,0,-.09,0,.05,.014,.05);mk(gCone(10),mat('#9ffcff',{op:.55}),g,0,.042,0,.042,.08,.042,PI);mk(gCone(10),'#e8c070',g,0,-.045,0,.04,.075,.04)},
  paper(g){mk(gBox(),'#fbfbf4',g,0,0,0,.13,.17,.006);mk(gBox(),'#9aa0b0',g,0,.03,.004,.09,.008,.002);mk(gBox(),'#9aa0b0',g,0,0,.004,.09,.008,.002);mk(gBox(),'#d84040',g,0,-.04,.004,.05,.012,.002)},
  can(g){mk(gCyl(1,1,12),'#c83030',g,0,0,0,.032,.1,.032);mk(gCyl(1,1,12),'#d8d8dc',g,0,.052,0,.03,.006,.03)},
  wrap(g){mk(gCyl(1,1,10),'#f0e0b0',g,0,0,0,.035,.12,.035,0,0,.3);mk(gCyl(1,1,10),'#c83a6a',g,.012,.05,0,.03,.02,.03,0,0,.3)},
  cooler(g){mk(gBox(),'#2a6ad8',g,0,.15,0,.46,.3,.3);mk(gBox(),'#f4f4f4',g,0,.315,0,.48,.04,.32);mk(gBox(),'#f4f4f4',g,0,.22,.155,.2,.04,.02)}};
 /* where each one sits: on the right hand, or (the cooler) on the floor behind them */
 const PROPAT={phone:[0,-.07,.03,0,0,0],cash:[0,-.06,.03,0,0,0],watch:[0,-.06,.04,0,0,0],glass:[0,-.05,.04,0,0,0],paper:[0,-.08,.03,-.3,0,0],can:[0,-.06,.03,0,0,0],wrap:[0,-.07,.04,0,0,0],cooler:[0,0,-.1,0,0,0]};
 function prop(m,k){const P=m._props||(m._props={});if(P[k]!==undefined)return P[k];const J=m.J,par=k==='cooler'?m.root:J.hR;if(!par||!PROPK[k])return P[k]=null;
  const g=new T3.Group();PROPK[k](g);const a=PROPAT[k];g.position.set(a[0],a[1],a[2]);g.rotation.set(a[3],a[4],a[5]);g.visible=false;g.traverse(o=>{if(o.isMesh)o.castShadow=false});par.add(g);return P[k]=g}
 /* ---- hooks into applyPose and animExtras: a pose can ask for a prop (p._prop) and a face (p._fx); a prop nobody asked for this frame goes away ---- */
 const _ap=applyPose;applyPose=function(ch,p,k){_ap(ch,p,k);ch._pp=p._prop||null;if(p._fx){if(!ch.expr||ch.expr==='n')ch.expr=p._fx;p._fx=null}p._prop=null};
 const _ae=animExtras;animExtras=function(ch,t,dt,speed,excite){
  const P=ch._props;if(P||ch._pp){if(ch._pp)prop(ch,ch._pp);for(const k in ch._props){const g=ch._props[k];if(g)g.visible=k===ch._pp}}ch._pp=null;
  /* THE TALKING MOUTH: syllables, a few quick ones then a held one, and between them the face they had (pleased, sore, flat), not always the flat one */
  const V=typeof LBA!=='undefined'&&LBA.V;if(V&&V.talkId===ch.c.id&&t<V.talkT&&ch.expr!=='g'){const mood=ch._moodT===undefined||t-ch._moodT>.2?(ch.expr==='t'?'n':ch.expr||'n'):ch._mood,sy=Math.floor(t*11.5+ch.c.ix*.37),r=hh(sy*13+ch.c.ix)%9;ch.expr=r<5?(ch.kind==='dog'?'h':'t'):(mood==='t'?'n':mood)}
  _ae(ch,t,dt,speed,excite)};
 /* ======================================================================
    IDLE BEATS. [t, u (0..1 through the beat), p]. Their habit (SIG) is still the most of it; these come up between. Read off the roster bible.
    ====================================================================== */
 const phoneUp=(p,d)=>{p.aR=-1.25;p.eR=-1.55;p.zR=.3;p.hd=-.35-(d||0);p.sp=.08;p._prop='phone'},
  thumbs=(t,p)=>{p.eR+=S(t*17)*.05;p.aL=-1.15;p.eL=-1.6;p.zL=-.35+S(t*15)*.04},
  nod=(t,p,k)=>{p.hd=(p.hd||0)-M(0,S(t*(k||4)))*.25},
  point=(p,y)=>{p.aR=-1.55-(y||0);p.eR=-.05;p.zR=-.1;p.sp=.1},
  fist=(t,p,f)=>{const k=M(0,S(t*(f||6)));p.aR=-2.5-k*.3;p.eR=-.6-k*.6;p.zR=-.2},
  palms=(p,k)=>{k=k===undefined?1:k;p.aL=p.aR=-.6*k;p.eL=p.eR=-1.2*k;p.zL=.5*k;p.zR=-.5*k;p.hd=.15*k},
  fold=p=>_fold(p),
  ear=p=>{p.aR=-2.2;p.eR=-2.4;p.zR=-.45;p.hy=-.35;p.hd=.05;p.sp=.15},
  shade=p=>{p.aR=-1.9;p.eR=-2.2;p.zR=.45;p.hd=.2},
  wristL=p=>{p.aL=-1.3;p.eL=-1.7;p.zL=-.5;p.hd=-.4;p.hy=.25};
 const BEAT={
  will:[/* ships something from his phone, looks up, a small fist: shipped */(t,u,p)=>{phoneUp(p);thumbs(t,p);if(u>.72){fist(t,p,9);p.hd=.25;p._fx='h';p._prop=null}else p._prop='phone'},
   /* works on my machine: phone held out to the side, shrug */(t,u,p)=>{p.aR=-1.6;p.eR=-.4;p.zR=-.5;p._prop='phone';p.aL=-.4;p.eL=-1.2;p.zL=.5;p.hd=.2+S(t*3)*.05;p.bx=-.05;p._fx='h'},
   /* reads a review, scrolls, frowns */(t,u,p)=>{phoneUp(p,.05);p.eR+=M(0,S(t*5))*.08;p.aL=.2;p.zL=.3;p.eL=-.4;p.hd-=u*.1;p._fx=u>.5?'s':'n'}],
  zeke:[/* production is down: both hands on the head */(t,u,p)=>{p.aL=p.aR=-2.6;p.eL=p.eR=-2.3;p.zL=.55;p.zR=-.55;p.hd=.25;p.sp=-.08;p.bx=S(t*2)*.04;p._fx='g'},
   /* this is fine: a thumb up and a grimace, shaking */(t,u,p)=>{p.aR=-1.5;p.eR=-1.4;p.zR=-.2;p.bx=S(t*30)*.012;p.aL=.1;p.eL=-.3;p.hd=.05;p._fx='g'},
   /* pushes to main from wherever he is: types on the air at speed */(t,u,p)=>{const w=S(t*22)*.08;p.aL=-.8+w;p.aR=-.8-w;p.eL=p.eR=-1.2;p.zL=-.25;p.zR=.25;p.hd=-.45;p.sp=.2;p.bx=S(t*3)*.03}],
  erin:[/* weeds: down on a knee, a hand in the dirt */(t,u,p)=>{_kneel(p);p.sp=.5;p.aR=-.6+S(t*5)*.25;p.eR=-.3;p.zR=-.1;p.aL=-.2;p.eL=-.4;p.hd=-.4},
   /* sniffs a flower and is fine with everything */(t,u,p)=>{p.aR=-1.7;p.eR=-2.0;p.zR=.25;p.hd=.3;p.sp=-.05;p.aL=.1;p.eL=-.3;p.by=S(t*2)*.006;p._fx='h'},
   /* waters the floor from a can nobody else can see */(t,u,p)=>{p.aR=-.9;p.eR=-.6;p.zR=-.25;p.aL=-1.1;p.eL=-1.0;p.zL=-.25;p.sp=.2+S(t*1.5)*.05;p.hd=-.3;p.bt=S(t*1.2)*.25}],
  june:[/* nobody touch my seeds: arms round something, looking both ways */(t,u,p)=>{p.aL=p.aR=-.9;p.eL=p.eR=-1.9;p.zL=-.45;p.zR=.45;p.sp=.15;p.hy=S(t*1.4)*.7;p.hd=-.05;p._fx='g'},
   /* wipes the skillet on the apron, round and round */(t,u,p)=>{p.aR=-.6+S(t*7)*.18;p.eR=-1.5;p.zR=.35+C(t*7)*.15;p.aL=-.7;p.eL=-1.7;p.zL=-.2;p.hd=-.3;p.sp=.1},
   /* stares at Erin's side of the room, unchanged since birth */(t,u,p)=>{_hipL(p);_hipR(p);p.hy=-.6;p.hd=-.08;p.sp=-.06;p._fx='g'}],
  marcus:[/* counts the money he does not have: licks a thumb, flicks the bills */(t,u,p)=>{const k=(t*2.2)%1;p.aR=-1.25;p.eR=-1.75;p.zR=.35;p._prop='cash';p.aL=k<.25?-1.9:-1.15;p.eL=k<.25?-2.5:-1.6-M(0,S(k*12))*.2;p.zL=k<.25?.1:-.35;p.hd=k<.25?.05:-.35;p._fx='h'},
   /* I've got a guy. The guy is me: on the phone */(t,u,p)=>{p.aR=-2.0;p.eR=-2.5;p.zR=-.35;p._prop='phone';p.hy=-.3;p.aL=-.6+M(0,S(t*4))*.3;p.eL=-1.0;p.zL=.5;p.bx=S(t*2)*.05;p.hd=.1;p._fx='h'},
   (t,u,p)=>{POSE.dab(t,p)}],
  brick:[/* flips a coin, watches it, catches it, does not look */(t,u,p)=>{const k=(t*.9)%1;p.aR=-1.1-(k<.15?k*6:0);p.eR=-1.5;p.zR=.2;p.hd=k<.15?.1:k<.55?.2+S((k-.15)*7.8)*.45:-.3;p.aL=k>.55?-1.2:.1;p.eL=k>.55?-1.6:-.2;p.zL=k>.55?-.4:.1;p._fx=k>.6?'h':'n'},
   (t,u,p)=>{POSE.dab(t,p)},
   /* finger guns at whoever, bro */(t,u,p)=>{const k=M(0,S(t*5));p.aL=p.aR=-1.35-k*.12;p.eL=p.eR=-.25;p.zL=-.2;p.zR=.2;p.bt=S(t*.8)*.4;p.sp=-.08;p.hd=.1;p._fx='h'}],
  louie:[/* sniffs the floor, all the way along */(t,u,p)=>{p.br=.9;p.by=-.3;p.lL=p.lR=-1.0;p.kL=p.kR=.9;p.aL=p.aR=-.9;p.eL=p.eR=-.2;p.hd=-.4+S(t*9)*.05;p.hy=S(t*1.3)*.5;p.bx=S(t*1.3)*.05},
   /* is it pate time: sat up, head on one side */(t,u,p)=>{_sit(p);p.aL=p.aR=-1.2;p.eL=p.eR=-1.4;p.zL=-.2;p.zR=.2;p.hd=.35;p.bx=.12;p.hy=S(t*.8)*.2;p._fx='h'},
   /* a small spin on the spot (the zoomies are coming) */(t,u,p)=>{runPose({id:'louie'},t*14,p);p.bt=u*PI*4;p.by+=A(S(t*7))*.06;p._fx='h'}],
  beef:[/* flops over */(t,u,p)=>{p.br=1.35;p.by=-.6;p.aL=p.aR=-1.6;p.eL=p.eR=-.1;p.lL=p.lR=-1.4;p.kL=p.kR=.2;p.hd=.5;p.bx=.5;p.hy=S(t*.6)*.2},
   /* shakes the sock to death */(t,u,p)=>{p.br=1.1;p.by=-.14;p.aL=p.aR=-1.3;p.eL=p.eR=-.1;p.lL=p.lR=-1.25;p.kL=p.kR=.4;p.hd=.9;p.hy=S(t*18)*.45;p.bx=S(t*18)*.08;p._fx='g'},
   /* looks at you. He has a route. */(t,u,p)=>{_sit(p);p.aL=p.aR=-.6;p.eL=p.eR=-.2;p.hd=.45;p.hy=.5;p._fx='g'}],
  bottie:[/* scans the room, one arm up like a scanner */(t,u,p)=>{p.hy=S(t*1.6)*1.1;p.aR=-1.57;p.eR=0;p.zR=-.1;p.bt=S(t*1.6)*.3;p.aL=0;p.eL=-1.57;p._fx=S(t*1.6)>.95?'g':'n'},
   /* please rate this response: a thumb up at the chest, the head on one side */(t,u,p)=>{p.aR=-1.4;p.eR=-1.5;p.zR=.15;p.hd=.2;p.bx=-.12;p.aL=0;p.eL=-1.57;p._fx='h'},
   /* stuck: a glitch, frozen with one arm out */(t,u,p)=>{const g=hh(Math.floor(t*9))%3;p.aR=-2.2;p.eR=-.3;p.aL=g?-.4:-1.2;p.eL=-1.57;p.hy=g===1?.4:0;p.bx=g===2?.06:0;p._fx=g?'b':'g'}],
  cache:[/* scans, the other way round */(t,u,p)=>{p.hy=-S(t*1.4)*1.1;p.aL=-1.57;p.eL=0;p.zL=.1;p.bt=-S(t*1.4)*.3;p.aR=-1.0;p.eR=-1.57},
   /* drops the mic: an arm up, then it falls */(t,u,p)=>{const k=(t*.8)%1;p.aR=k<.6?-2.7:-1.0;p.eR=k<.6?-.3:-.2;p.zR=-.2;p.hd=k<.6?.2:-.2;p.sp=k<.6?-.1:.1;p.aL=-.5;p.eL=-1.4;p._fx=k<.6?'h':'g'},
   /* nods to a beat nobody else hears */(t,u,p)=>{const k=A(S(t*5));p.hd=-.2+k*.3;p.by=k*.02;p.aL=-1.2;p.eL=-1.6;p.zL=-.2;p.aR=-1.5+k*.2;p.eR=-1.1;p.zR=.2;p.st=S(t*2.5)*.15}],
  bibi:[/* adjusts the crown with both hands */(t,u,p)=>{p.aL=p.aR=-2.6;p.eL=p.eR=-2.1+S(t*3)*.1;p.zL=.45;p.zR=-.45;p.hd=.1;p.sp=-.08},
   /* next question: a palm out, flat */(t,u,p)=>{p.aR=-1.6;p.eR=-.25;p.zR=-.2;p.yR=-1.4;p.aL=.3;p.zL=.78;p.eL=-1.6;p.hd=.25;p.hy=-.2;p._fx='h'},
   /* the royal wave, slow, to nobody */(t,u,p)=>{p.aR=-2.3;p.eR=-1.0+S(t*3)*.25;p.zR=-.4;p.yR=S(t*3)*.6;p.hd=.3;p.aL=.1;p.eL=-.4;p.sp=-.06}],
  glenn:[/* cuts a ribbon: the scissors hand snips */(t,u,p)=>{p.aR=-1.6;p.eR=-.3-M(0,S(t*9))*.3;p.zR=-.1;p.aL=-1.4;p.eL=-1.0;p.zL=.2;p.sp=.1;p.hd=-.1;p._fx='h'},
   /* shakes a hand that is not there, a long time */(t,u,p)=>{p.aR=-1.2+S(t*8)*.12;p.eR=-.6;p.zR=.1;p.aL=-1.1;p.eL=-1.4;p.zL=-.3;p.sp=.12;p.hd=.1;p.hy=.5;p._fx='h'},
   /* waves at the crowd, both sides */(t,u,p)=>{p.aR=-2.6;p.eR=-.4+S(t*7)*.3;p.zR=-.3;p.hy=S(t*.9)*.7;p.bt=S(t*.9)*.3;p.hd=.2;p._fx='h'}],
  mama:[/* rocks the baby, side to side */(t,u,p)=>{p.aL=p.aR=-.85;p.eL=p.eR=-1.7;p.zL=-.45;p.zR=.45;p.bx=S(t*2.2)*.14;p.st=S(t*2.2)*.2;p.hd=-.4;p.sp=.1},
   /* shhh: a finger to the lips, at everybody */(t,u,p)=>{p.aR=-1.8;p.eR=-2.4;p.zR=.4;p.hd=-.05;p.hy=S(t*.8)*.6;p.aL=-.8;p.eL=-1.6;p.zL=-.4;p._fx='g'},
   /* the yawn that is not allowed */(t,u,p)=>{POSE.yawn(t*1.6,p);p._fx=S(t*1.44)>.5?'t':'n'}],
  trish:[/* checks the watch: pickup at three */(t,u,p)=>{wristL(p);p.aR=.1;p.eR=-.3;p._fx='g'},
   /* taps a foot, arms folded, fear her */(t,u,p)=>{fold(p);p.lR=-M(0,S(t*9))*.18;p.kR=.15;p.hd=-.1;p.hy=.3;p._fx='g'},
   /* car keys round a finger */(t,u,p)=>{p.aR=-1.3;p.eR=-.8;p.zR=-.1;p.yR=S(t*14)*.3;_hipL(p);p.hd=-.1}],
  corbin:[/* blows a kiss to whoever is nearest */(t,u,p)=>{const k=(t*1.1)%1;p.aR=k<.4?-1.9:-1.6;p.eR=k<.4?-2.5:-.2;p.zR=k<.4?.35:-.2;p.hd=.15;p.sp=k<.4?.1:-.05;p.hy=.4;p._fx='h'},
   /* leans right in with the pucker, eyes shut */(t,u,p)=>{p.sp=.35;p.hd=.3;p.hy=.5;p.bt=.3;p.aL=p.aR=.2;p.eL=p.eR=-.3;p.lR=.2;p.kL=.2;p._fx=u>.3?'b':'h'}],
  desmond:[/* you gonna finish that: leans, stares at somebody's food */(t,u,p)=>{p.sp=.3;p.hy=.6+S(t*.7)*.1;p.hd=-.15;p.aR=-1.0;p.eR=-.5;p.zR=-.1;p.aL=-.6;p.eL=-1.6;p.zL=-.4;p._fx='w'},
   /* eats with the fork from nothing */(t,u,p)=>{const k=M(0,S(t*4));p.aR=-1.3-k*.6;p.eR=-1.5-k*.9;p.zR=.2+k*.2;p.hd=-.1+k*.15;p.aL=-.9;p.eL=-1.4;p.zL=-.3;p._fx=k>.6?'t':'h'},
   /* rubs the belly, content */(t,u,p)=>{p.aL=-.7;p.eL=-1.5;p.zL=-.35+S(t*4)*.12;p.aR=-.6;p.eR=-1.4;p.zR=.4-S(t*4)*.12;p.sp=-.12;p.by=S(t*2)*.006;p._fx='h'}],
  derek:[/* jingles the van keys */(t,u,p)=>{p.aR=-1.1;p.eR=-1.0+S(t*14)*.1;p.zR=-.15;p.yR=S(t*14)*.4;p.aL=.25;p.eL=-.5;p.zL=.25;p.hd=-.15},
   /* YEP: one slow nod */(t,u,p)=>{fold(p);nod(t,p,2.2);p.sp=-.04},
   /* stretches the back after the drive */(t,u,p)=>{p.aL=p.aR=.3;p.eL=p.eR=-1.7;p.zL=.6;p.zR=-.6;p.sp=-.35;p.hd=.4;p.by=-.02;p._fx='b'}],
  gary:[/* sits on the cooler */(t,u,p)=>{_sit(p,-.04);p._prop='cooler';p.aL=p.aR=-.4;p.eL=p.eR=-.9;p.zL=-.1;p.zR=.1;p.hd=S(t*.5)*.05;p.sp=.2},
   /* a can out of the cooler, a sip */(t,u,p)=>{_sit(p,-.04);p._prop='cooler';const k=M(0,S(t*1.3)-.3);p.aR=-1.1-k*.9;p.eR=-1.6-k*.6;p.zR=.15;p.hd=k*.3;p.aL=-.3;p.eL=-.8;p.sp=.15},
   /* YEP */(t,u,p)=>{p.aL=p.aR=.15;p.zL=.25;p.zR=-.25;p.eL=p.eR=-.3;nod(t,p,1.8)}],
  gasguy:[/* shakes a fist at nobody */(t,u,p)=>{const k=S(t*10);p.aR=-2.1;p.eR=-1.6+k*.25;p.zR=-.25;_hipL(p);p.hd=.15;p.sp=-.04;p._fx='g'},
   /* TWO STARS: two fingers held up, for as long as it takes */(t,u,p)=>{p.aR=-2.3;p.eR=-.9;p.zR=-.3;p.aL=-.75;p.eL=-1.75;p.zL=-.55;p.hd=.05;p._fx='g'},
   /* kicks a pump that is not there */(t,u,p)=>{fold(p);const k=M(0,S(t*5));p.lR=-k*.55;p.kR=.15;p.hd=-.3;p._fx='g'}],
  vern:[/* the squeegee: a window wiped in the air, top to bottom */(t,u,p)=>{p.aR=-1.8+S(t*2.5)*.5;p.eR=-.5;p.zR=-.2+C(t*2.5)*.3;p.aL=.15;p.eL=-.3;p.sp=.1;p.hd=-.05},
   /* my break's over, I'm taking another: a long stretch and a yawn */(t,u,p)=>{p.aL=p.aR=-2.9*env(u,.3,.3);p.eL=p.eR=-.4;p.zL=.25;p.zR=-.25;p.sp=-.12;p.hd=.4;p._fx=u>.2&&u<.8?'t':'n'},
   /* rings himself up: taps a till */(t,u,p)=>{p.aR=-1.3;p.eR=-.9-M(0,S(t*6))*.3;p.zR=-.1;p.aL=.1;p.eL=-.3;p.hd=-.35;p.sp=.15}],
  nexx:[/* the selfie, the good side, and again */(t,u,p)=>{p.aR=-2.2;p.eR=-.3;p.zR=-.25;p._prop='phone';p.hd=.2;p.hy=-.3+S(t*1.1)*.1;p.aL=.3;p.zL=.6;p.eL=-.4;p.bx=.05;p._fx='h'},
   /* films the field, phone sideways */(t,u,p)=>{p.aR=-1.6;p.eR=-.5;p.zR=.2;p._prop='phone';p.aL=-1.4;p.eL=-.8;p.zL=-.3;p.hd=.0;p.sp=.08},
   /* a goji wrap, a bite */(t,u,p)=>{const k=M(0,S(t*2.4)-.2);p.aR=-1.3-k*.7;p.eR=-1.7-k*.6;p.zR=.25;p._prop='wrap';p.hd=k*.15;p.aL=.1;p.eL=-.3;p._fx=k>.4?'t':'n'}],
  volt:[/* films himself, peace sign */(t,u,p)=>{p.aL=-2.3;p.eL=-.3;p.zL=.3;p.aR=-2.5;p.eR=-1.9;p.zR=-.1;p._prop='phone';p.hd=.2;p.hy=.3;p._fx='h'},
   /* do something crazy: phone out at the field, the other hand egging it on */(t,u,p)=>{p.aR=-1.6;p.eR=-.5;p.zR=.15;p._prop='phone';p.aL=-1.0;p.eL=-1.3+S(t*8)*.25;p.zL=.3;p.sp=.15;p._fx='h'},
   /* the hood up, the hood down */(t,u,p)=>{p.aL=p.aR=-2.5;p.eL=p.eR=-2.3;p.zL=.4;p.zR=-.4;p.hd=-.1}],
  ranger:[/* reads a trail map */(t,u,p)=>{p.aL=p.aR=-1.0;p.eL=p.eR=-1.1;p.zL=-.15;p.zR=.15;p._prop='paper';p.hd=-.4;p.hy=S(t*.6)*.2},
   /* listens to the old stones: a hand to the ear, very still */(t,u,p)=>{ear(p);p.sp=.05},
   /* points the way: stay on the path */(t,u,p)=>{point(p,.1);p.hy=-.15;p.aL=.1;p.eL=-.3;p._fx='h'}],
  hank:[/* directs traffic: a flat palm, the other hand waving it through */(t,u,p)=>{p.aR=-1.6;p.eR=0;p.zR=-.2;p.yR=-1.5;p.aL=-1.3+S(t*5)*.4;p.eL=-1.3;p.zL=.4;p.hy=.3;p._fx='g'},
   /* has an opinion about a boulder: points, shakes the head */(t,u,p)=>{point(p,-.3);p.hy=S(t*6)*.25;p.hd=-.1;_hipL(p);p._fx='s'},
   /* watches the road */(t,u,p)=>{shade(p);p.hy=S(t*.7)*.6;p.aL=.1;p.eL=-.3}],
  thorn:[/* barely moving: a very slow blink */(t,u,p)=>{p.hd=-.08;p.sp=.08;p.by=S(t*.6)*.01;p._fx=u>.4&&u<.7?'b':'n'},
   /* one nod, a season long */(t,u,p)=>{p.hd=-.4*env(u,.4,.4);p.sp=.12},
   /* ...oh. hello, small one: one claw up, slowly */(t,u,p)=>{p.aR=-1.6*env(u,.35,.35);p.eR=-.6;p.zR=-.2;p.hy=.3;p.hd=.05}],
  merv:[/* dozes off, the head drops, wakes, is awake, you know */(t,u,p)=>{const k=(u*2)%1;p.hd=-.7*sm(N(1,k/.8))+(k>.8?.3:0);p.sp=.2;p.aL=p.aR=.1;p.eL=p.eR=-.15;p.zL=.25;p.zR=-.25;p._fx=k<.8?'b':'n'},
   /* to the warm: both flippers out to the light */(t,u,p)=>{CEL.merv(t,p);p.hd=.8;p._fx='b'}],
  gvir:[/* checks both shoulders */(t,u,p)=>{_hipL(p);_hipR(p);p.hy=S(t*2.2)>0?1.0:-1.0;p.hd=-.05;p.sp=-.08},
   /* points at the floor */(t,u,p)=>{const k=M(0,S(t*6));p.aR=-.9-k*.2;p.eR=-.05;p.zR=-.1;_hipL(p);p.hd=-.2;p.sp=.05},
   /* arms folded, the chin up */(t,u,p)=>{fold(p);p.hd=.25;p.sp=-.1;p.hy=S(t*.5)*.3}],
  todd:[/* the flashlight: sweeps the floor */(t,u,p)=>{p.aR=-1.0;p.eR=-.4;p.zR=-.1;p.bt=S(t*1.1)*.5;p.hy=S(t*1.1)*.4;p.hd=-.4;p.sp=.15;p.aL=.1;p.eL=-.3},
   /* halt? A hand up, not sure, down again */(t,u,p)=>{const k=env(u,.3,.5);p.aR=-1.5*k;p.eR=-.2;p.zR=-.1;p.yR=-1.4*k;p.hd=.05;p.hy=S(t*1.6)*.3*k;p._fx='s'},
   /* looks both ways. Then both ways again. */(t,u,p)=>{p.hy=S(t*2.6)>0?.9:-.9;p.hd=.05;p.aL=p.aR=.1;p.eL=p.eR=-.25}],
  elder:[/* both hands on the cane that is not there */(t,u,p)=>{p.aL=p.aR=-.7;p.eL=p.eR=-.4;p.zL=-.3;p.zR=.3;p.sp=.3;p.hd=.3+S(t*.8)*.1;p.by=-.02},
   /* speak up: a hand cupped to the ear */(t,u,p)=>{ear(p);p.sp=.35;p._fx='g'},
   /* tells the story: when I was your size this was all dark */(t,u,p)=>{palms(p,.8+S(t*2)*.2);p.sp=.3;p.hd=.4;p.aR-=M(0,S(t*2.6))*.5;p._fx='h'}],
  pappy:[/* shakes a fist at the ceiling */(t,u,p)=>{fist(t,p,8);p.sp=.4;p.hd=.6;p.aL=-.75;p.eL=-.6;p._fx='g'},
   /* nods off on the walker, wakes with a start */(t,u,p)=>{const k=(u*1.6)%1;p.aL=p.aR=-.9;p.eL=p.eR=-.5;p.sp=.45;p.hd=k<.85?-.3*sm(k/.85):.5;p._fx=k<.85?'b':'w'},
   /* what? a hand to the ear */(t,u,p)=>{ear(p);p.sp=.45}],
  oracle:[/* turns the hourglass over, and over */(t,u,p)=>{const k=(t*.6)%1;p.aR=-1.4;p.eR=-1.5;p.zR=.25;p.eR+=k<.2?S(k*15.7)*.4:0;p._prop='glass';p.hd=-.3;p.aL=.1;p.eL=-.2;p._fx='n'},
   /* strokes the beard, very bored */(t,u,p)=>{p.aL=-1.3;p.eL=-2.0+S(t*3)*.12;p.zL=-.4;p.hd=-.2;p.hy=.2;p.aR=.1;p.eR=-.2},
   /* looks down at you. How tedious. */(t,u,p)=>{fold(p);p.hd=.3;p.sp=-.15;p.hy=S(t*.4)*.3;p._fx='g'}],
  mort:[/* the pocket watch: out, open, on time */(t,u,p)=>{p.aR=-1.25;p.eR=-1.6;p.zR=.35;p._prop='watch';p.hd=-.35;p.aL=-.9;p.eL=-1.4;p.zL=-.3;p._fx='h'},
   /* I am a saint. Say it: a hand on the chest, chin up */(t,u,p)=>{p.aR=-.9;p.eR=-1.9;p.zR=.5;p.hd=.35;p.sp=-.12;p.aL=.2;p.zL=.5;p.eL=-.4;p._fx='h'},
   /* taps a foot: everyone else is late */(t,u,p)=>{_hipL(p);_hipR(p);p.lR=-M(0,S(t*8))*.15;p.kR=.1;p.hd=-.1;p._fx='g'}],
  kael:[/* counts to eleven, out loud, on the fingers */(t,u,p)=>{p.aL=-1.2;p.eL=-1.5;p.zL=-.25;p.aR=-1.0;p.eR=-1.6;p.zR=.25;p.eR+=(Math.floor(t*2)%2)*.15;p.hd=-.3;p.sp=.06},
   /* wipes the soot off */(t,u,p)=>{p.aR=-1.9;p.eR=-2.3+S(t*7)*.12;p.zR=.3;p.hd=-.05;p.aL=.1;p.eL=-.3},
   /* tightens a valve: two hands, a twist */(t,u,p)=>{const k=S(t*3);p.aL=p.aR=-1.2;p.eL=p.eR=-1.2;p.zL=-.3;p.zR=.3;p.st=k*.25;p.sp=.15;p.hd=-.3;p._fx='g'}],
  edric:[/* stamps a form on the palm, nine, ten, eleven */(t,u,p)=>{const k=M(0,S(t*5));p.aL=-1.1;p.eL=-1.3;p.zL=-.3;p.aR=-1.6+k*.5;p.eR=-1.2;p.zR=.25;p.hd=-.35;p.sp=.1;p._prop=null},
   /* straightens the cardigan */(t,u,p)=>{p.aL=p.aR=-.7;p.eL=p.eR=-2.0;p.zL=-.25;p.zR=.25;p.hd=.15;p.sp=-.08;p.by=-M(0,S(t*3))*.01},
   /* I'm early: checks the watch, pleased */(t,u,p)=>{wristL(p);p._fx='h'}],
  bobbys:[/* reads your transactions off the phone, and shakes his head */(t,u,p)=>{phoneUp(p,-.05);p.hy=S(t*4)*.2;p.aL=-.75;p.eL=-1.75;p.zL=-.55;p._fx='s'},
   /* BROTHER: arms out */(t,u,p)=>{palms(p,1.1);p.hd=.25;p.sp=-.08;p._fx='h'},
   /* the headphones: both hands on them, listening to you */(t,u,p)=>{p.aL=p.aR=-2.3;p.eL=p.eR=-2.4;p.zL=.5;p.zR=-.5;p.hd=-.15;p.sp=.08}],
  ratchet:[/* reads your bank statement out loud */(t,u,p)=>{p.aL=p.aR=-1.0;p.eL=p.eR=-1.1;p.zL=-.15;p.zR=.15;p._prop='paper';p.hd=-.35;p.hy=S(t*1.2)*.15;p._fx=S(t*.9)>.3?'t':'g'},
   /* points: that is a subscription */(t,u,p)=>{point(p);p.eR-=M(0,S(t*7))*.25;_hipL(p);p._fx='g'},
   (t,u,p)=>{SIG.ratchet(t,p)}],
  byron:[/* stands up taller than he is, on his toes, looking down */(t,u,p)=>{fold(p);p.by=.04*env(u,.3,.3);p.lL=p.lR=.05;p.hd=.35;p.sp=-.18;p._fx='g'},
   /* idiots: a hand over the face, a slow shake */(t,u,p)=>{p.aR=-1.9;p.eR=-2.3;p.zR=.4;p.hy=S(t*2)*.3;p.hd=-.2;p.aL=-.75;p.eL=-1.75;p.zL=-.55},
   /* explains it to you slowly */(t,u,p)=>{const k=M(0,S(t*3));p.aR=-1.4-k*.2;p.eR=-1.2;p.zR=.15;p.aL=.3;p.zL=.78;p.eL=-1.6;p.hd=.2;p._fx='t'}],
  kyron:[/* three hours, no edits: talking into the mic, the other hand going */(t,u,p)=>{p.aR=-1.6;p.eR=-2.3;p.zR=.35;p.aL=-1.1+S(t*3)*.3;p.eL=-1.2;p.zL=.4;p.hd=.05;p.sp=.08;p._fx=hh(Math.floor(t*9))%3?'t':'n'},
   /* drums on the table he brought */(t,u,p)=>{p.aL=-1.0+M(0,S(t*9))*.2;p.aR=-1.0+M(0,S(t*9+1.6))*.2;p.eL=p.eR=-1.0;p.zL=-.2;p.zR=.2;p.sp=.2;p.hd=-.2},
   /* a high value man does not answer questions */(t,u,p)=>{fold(p);p.hd=.3;p.hy=-.5;p.sp=-.12;p._fx='g'}],
  ruby:[/* NO NAP: the eyes go, the head drops, she stamps herself awake */(t,u,p)=>{const k=(u*2)%1;if(k<.7){p.hd=-.5*sm(k/.7);p.sp=.15;p.aL=p.aR=.15;p.eL=p.eR=-.2;p._fx='b'}else{p.by=A(S(k*40))*.05;p.lL=-M(0,S(k*40))*.5;p.lR=-M(0,-S(k*40))*.5;p.aL=p.aR=.5;p.zL=.6;p.zR=-.6;p.hd=.3;p._fx='g'}},
   /* MINE: grabs the air, hugs it */(t,u,p)=>{p.aL=p.aR=-1.0;p.eL=p.eR=-2.0;p.zL=-.5;p.zR=.5;p.bt=S(t*3)*.4;p.hd=-.1;p._fx='g'},
   /* claps, out of time */(t,u,p)=>{WATCH.clap(t*1.4,p);p.by=A(S(t*6))*.04;p._fx='h'}],
  saphhy:[/* the quiet one: very still, staring at you */(t,u,p)=>{p.aL=p.aR=.15;p.eL=p.eR=-.2;p.hd=.1;p.hy=.3;p._fx='g'},
   /* HI: one wave, then never again */(t,u,p)=>{const k=env(u,.2,.6);p.aR=-2.5*k;p.eR=-.4;p.zR=-.3;p.yR=S(t*9)*.5*k;p.hd=.15;p._fx=k>.5?'h':'n'},
   /* sits down where she is and that is that */(t,u,p)=>{_sit(p,-.06);p.aL=p.aR=.2;p.eL=p.eR=-.3;p.hd=-.2;p._fx=u>.5?'b':'n'}],
  algo:[/* turns the eye on somebody: recommended for you */(t,u,p)=>{p.aR=-1.5;p.eR=-.1;p.zR=-.1;p.hy=.5;p.by=.1+S(t*2)*.03;p.hd=.1;p._fx='g'},
   /* spins slowly, watching the whole room */(t,u,p)=>{p.bt=u*PI*2;p.by=.12+S(t*1.5)*.05;p.aL=p.aR=-.3;p.zL=.9;p.zR=-.9;p.eL=p.eR=-.3},
   /* rings the bell that is not there: a notification */(t,u,p)=>{const k=M(0,S(t*7));p.aR=-2.3+k*.2;p.eR=-.6;p.zR=-.2;p.by=.1+k*.02;p.bx=S(t*30)*.01*k;p._fx='h'}],
  feed:[/* scrolls with the thumb, faster and faster */(t,u,p)=>{const k=(t*(1+u*2.2))%1;p.aR=-2.0+k*1.0;p.eR=-.3;p.zR=-.1;p.aL=-.3;p.zL=.7;p.eL=-.3;p.by=.08;p.hd=-.1},
   /* the anxiety: a jitter */(t,u,p)=>{p.bx=S(t*41)*.025;p.by=.08+S(t*29)*.01;p.hy=Math.round(S(t*3))*.4;p.aL=p.aR=-.4;p.zL=.6;p.zR=-.6;p._fx='g'},
   /* leans in close: it noticed you looked away */(t,u,p)=>{p.sp=.4;p.hd=-.1;p.by=.06;p.aL=p.aR=.2;p.zL=.6;p.zR=-.6;p.eL=p.eR=-.3}]};
 /* ======================================================================
    castIdle, again: their habit most of the time; their own beats; now and then something from the general pile. The slot length is theirs, and which one comes next is a coin toss, so the line never moves together and never repeats in step.
    ====================================================================== */
 const _ci=castIdle;
 castIdle=function(c,t,i,p){const B=BEAT[c.id];if(!B)return _ci(c,t,i,p);
  const L=3.0+(c.ix%5)*.27,tt=t+c.ix*1.73+i*.9,s=Math.floor(tt/L),u=tt/L-s,h=hh(s*7919+c.ix*131+i*17)%20;
  const kd=kindOf(c);if(h<9||(h>=17&&(kd==='dog'||kd==='shell'))){(SIG[c.id]||POSE.idle)(t+i*2.1,p);return ''}
  if(h<17){let b=hh(s*31+c.ix*7+i)%B.length;if(b===(hh((s-1)*31+c.ix*7+i)%B.length)&&hh((s-1)*7919+c.ix*131+i*17)%20>=9)b=(b+1)%B.length;B[b](t,u,p);return ''}
  const Lf=loafOf(c),n=Lf[hh(s*3+c.ix)%Lf.length];POSE[n](t,p);return ''};
 /* the dogs do not clap and the shells do not jump: watching, they do what they would (ours) */
 const _wp=watchPose;
 watchPose=function(c,i,w,t,p){const k=kindOf(c);if(k==='dog'){if(w.live){runPose({id:'louie'},t*(w.run?13:6),p);p.by+=A(S(t*(w.run?7:3)))*.05;p.hd=1.2;return w.run?'jump':'lean'}castIdle(c,t,i,p);return ''}
  if(k==='shell'){if(w.live){p.sp=.2;p.hd=.2;p.aL=p.aR=-.4;p.zL=.3;p.zR=-.3;return 'lean'}castIdle(c,t,i,p);return ''}return _wp(c,i,w,t,p)};
 /* ======================================================================
    REACTIONS. kind: cel (good for us), mop (bad for us), gloat (my opposite just lost to us), seethe (my opposite just beat us), peek (a close one at a bag), ring (ringing him up).
    ====================================================================== */
 /* anticipation and overshoot round any pose: scale it about standing still */
 const SK=['by','bz','bt','bx','sp','st','hd','hy','aL','aR','zL','zR','yL','yR','eL','eR','lL','lR','kL','kR','oL','oR'];
 const amp=(p,a)=>{for(let j=0;j<SK.length;j++)p[SK[j]]*=a};
 const HOP={robot:.06,shell:.03,dog:.12,eye:.1},TOD={ruby:1.4,saphhy:1.4,louie:1.2,brick:1.1,marcus:1.1,trish:.7,gary:.25,vern:.35,thorn:.2,merv:.15,elder:.4,pappy:.5,oracle:.4,mort:.5,byron:.5,kyron:.5,edric:.6};
 function onset(m,k,t){if(m._sk!==k||t-(m._sl===undefined?-9:m._sl)>.3){m._sk=k;m._s0=t}m._sl=t;return t-m._s0}
 const GL={/* gloating at the opposite: theirs, where theirs is better than pointing and laughing */
  will(t,p){phoneUp(p);thumbs(t,p);p.hd=.1;p.hy=-.2;p._fx='h'},/* patch notes: you lost. typed, at you */
  zeke(t,p){p.aL=p.aR=-2.7;p.eL=p.eR=-.3;p.zL=.3;p.zR=-.3;p.by=A(S(t*8))*.06;p.hd=.4},
  marcus(t,p){const k=M(0,S(t*6));p.aL=p.aR=-1.4;p.eL=p.eR=-.2;p.zL=-.15;p.zR=.15;p.sp=-.15-k*.1;p.hd=.3+k*.2;p.by=k*.03},/* finger guns: still a J */
  brick(t,p){GL.marcus(t+.4,p)},
  corbin(t,p){CEL.corbin(t,p)},desmond(t,p){BEAT.desmond[1](t,0,p)},
  ruby(t,p){p.aR=-1.5;p.eR=-.05;p.zR=-.15;p.lL=-M(0,S(t*10))*.5;p.kL=M(0,S(t*10))*.6;p.by=A(S(t*10))*.04;p.hd=.2;p._fx='g'},/* MINE */
  saphhy(t,p){WATCH.clap(t,p);p._fx='g'},/* (SAPHHY APPLAUDS.) */
  gasguy(t,p){BEAT.gasguy[1](t,0,p)},vern(t,p){p.aL=-.2;p.aR=-1.2;p.eR=-1.6;p.zR=.4;p.eR+=M(0,S(t*3))*.2;p.hd=.2;p._fx='h'},/* two stars, one slow clap */
  byron(t,p){fold(p);p.hd=.4;p.sp=-.2;p.by=.03},kyron(t,p){GL.byron(t,p)},
  bibi(t,p){CEL.bibi(t,p)},glenn(t,p){CEL.glenn(t,p)},thorn(t,p){BEAT.thorn[2](t,.5,p)},merv(t,p){BEAT.merv[1](t,0,p)}};
 const SE={/* seething at the opposite */
  will(t,p){palms(p);p.hd=.1;p._fx='s'},/* who approved that PR? */
  zeke(t,p){BEAT.zeke[0](t,0,p)},/* roll it back */
  corbin(t,p){p.aR=-1.5;p.eR=-.15;p.zR=.05;p.sp=.15;p.hd=-.05;p._fx='s'},/* the hand still out */
  desmond(t,p){MOP.desmond(t,p)},gary(t,p){p.aL=p.aR=.15;p.eL=p.eR=-.3;p.hd=-.05;p._fx='n'},/* huh */
  thorn(t,p){p.hd=-.2;p._fx='b'},merv(t,p){p.hd=-.3;p._fx='b'},saphhy(t,p){BEAT.saphhy[2](t,.9,p)},ruby(t,p){MOP.ruby(t,p)}};
 function gloat(c,t,p){if(GL[c.id]){GL[c.id](t,p);return}const k=M(0,S(t*7));point(p);p.aL=-.9;p.eL=-1.9;p.zL=-.4;p.sp=-.15-k*.12;p.hd=.35+k*.15;p.by=k*.03;p.bx=S(t*3.5)*.05}
 function seethe(c,t,p){if(SE[c.id]){SE[c.id](t,p);return}fold(p);p.lR=-M(0,S(t*7))*.3;p.kR=.2;p.sp=.08;p.hd=-.12;p.by=-M(0,S(t*7))*.01}
 function peek(c,i,t,p){p.aL=p.aR=-1.75;p.eL=p.eR=-2.35;p.zL=-.12;p.zR=.12;p.hd=-.1+M(0,S(t*2+i))*.25;p.sp=.15+S(t*13+i)*.02;p.by=-.03;p.kL=p.kR=.25;p.lL=p.lR=-.12}
 /* the reaction itself: a wind-up, the pose coming in too far, then their own pose. d staggers the line so it ripples instead of jumping as one. */
 function play(m,c,i,kind,t,p,body,big){const d=((c.ix*7+i*3)%5)*.05,u=onset(m,kind,t)-d,k=kindOf(c),tod=TOD[c.id]===undefined?1:TOD[c.id];
  if(u<0){WATCH.tense(t+i,p);return 'g'}
  if(kind==='cel'||kind==='gloat'){if(u<.17){const a=sm(u/.17)*(big?1:.7);p.by=-.09*a;p.kL=p.kR=.75*a;p.lL=p.lR=-.38*a;p.sp=.3*a;p.aL=p.aR=.45*a;p.eL=p.eR=-.4*a;p.zL=.15*a;p.zR=-.15*a;p.hd=-.25*a;return 'w'}
   const v=u-.17;body(t,p);amp(p,1+(big?.42:.28)*Math.exp(-4.2*v)*S(v*12));if(v<.42){const j=S(v/.42*PI);p.by+=j*(HOP[k]||.15)*(big?1:.55)*tod;p.kL+=j*.35;p.kR+=j*.35;p.lL-=j*.15;p.lR-=j*.15}return v<.22&&big?'w':kind==='gloat'?'h':'h'}
  /* bad: a flinch (the head goes back, the hands come up), then the air goes out, a bit too far, and back */
  if(u<.2){const a=S(u/.2*PI*.5)*(big?1:.6);p.sp=-.22*a;p.hd=.35*a;p.aL=p.aR=-.75*a;p.eL=p.eR=-1.3*a;p.zL=.25*a;p.zR=-.25*a;p.by=.025*a;p.bx=0;return big?'w':'s'}
  const v=u-.2;body(t,p);amp(p,1+.2*Math.exp(-3*v)*S(v*9));const sg=Math.exp(-2.4*v)*(big?1:.6);p.sp+=.14*sg;p.hd-=.2*sg;p.by-=.05*sg*tod;p.kL+=.2*sg;p.kR+=.2*sg;return kind==='seethe'?'g':'s'}
 /* who did it: the batter if it was theirs to win or lose, else the pitcher. Returns the opposite's model if they did it to me. */
 function oppModel(V,c,G,good,side,res){const bat=G.batter,pit=G.pitcher&&G.pitcher();let actor=null;
  if(side===0){/* the hitting side: the pitcher is the one across */if(pit&&pit.id===c.opp)actor=pit}else{if(bat&&bat.id===c.opp)actor=bat}
  if(!actor)return null;const ti=G.tix?G.tix[actor.id]:(side===0?1-G.half:G.half),m=V.models[ti+':'+actor.id];return m&&m.root.visible?m:null}
 const R={f:NaN};
 /* the hook for the bench (side 0) and the wall (side 1): true if it is a moment and the pose is done; R.f is a way to face, or NaN */
 R.rx=function(V,m,c,i,t,p,G,side,res,happy,sad,live){R.f=NaN;let kind='',big=false,body=null;
  /* a close one at a bag: everybody watches it through their fingers until it is called */
  if(live&&V.bag&&!V.bag.end){peek(c,i,t,p);m.expr='g';const bp=typeof bpos==='function'?bpos(V.bag.b):null;if(bp)R.f=Math.atan2(bp.x-m.root.position.x,bp.z-m.root.position.z);return true}
  if(happy){big=res==='hr'||res==='k'||res==='grd';const om=res?oppModel(V,c,G,true,side,res):null;
   if(om){kind='gloat';body=(tt,pp)=>gloat(c,tt,pp);R.f=Math.atan2(om.root.position.x-m.root.position.x,om.root.position.z-m.root.position.z)}
   else if(side===1&&res==='k'&&i%2){kind='ring';body=(tt,pp)=>WATCH.out(tt+i,pp)}
   else{kind='cel';body=(tt,pp)=>poseBy(CELEB,c,'cheer')(tt+i*1.7,pp)}
   if(kind==='ring')kind='cel';const f=play(m,c,i,kind,t,p,body,big);m.expr=fx(m,f==='w'?'w':f==='g'?'g':'h');m.exc=f!=='g';m._mood=m.expr;m._moodT=t;return true}
  if(sad){const lim=res==='k'||res==='hr'?2.2:side?1.4:1.2;if(G.pt>=lim)return false;big=res==='hr'||res==='k';const om=res?oppModel(V,c,G,false,side,res):null;
   if(om){kind='seethe';body=(tt,pp)=>seethe(c,tt,pp);R.f=Math.atan2(om.root.position.x-m.root.position.x,om.root.position.z-m.root.position.z)}else{kind='mop';body=(tt,pp)=>poseBy(MOPE,c,'sad')(tt+i,pp)}
   const f=play(m,c,i,kind,t,p,body,big);m.expr=fx(m,f);m.exc=false;m._mood=m.expr;m._moodT=t;return true}
  m._sk='';return false};
 /* ======================================================================
    THE BREAK. Two of them out front having words. The one talking talks with the hands, the way the line goes; the other listens their own way. Returns where they face.
    ====================================================================== */
 const GEST={
  point(t,p,e){const k=M(0,S(t*5.5))*e;p.aR=-1.45-k*.15;p.eR=-.1-k*.2;p.zR=-.05;p.sp=.12+k*.1;p.hd=.05;_hipL(p)},
  ask(t,p,e){palms(p,.8+M(0,S(t*3))*.3*e);p.hd=.2;p.bx=S(t*1.5)*.04},
  chest(t,p,e){const k=M(0,S(t*4))*e;p.aR=-.8;p.eR=-1.9-k*.2;p.zR=.55;p.sp=-.1-k*.05;p.hd=.25;p.aL=.1;p.eL=-.3},
  wag(t,p,e){p.aR=-1.9;p.eR=-1.6;p.zR=-.2;p.yR=S(t*9)*.6*e;_hipL(p);p.hd=.15;p.sp=-.05},
  bro(t,p,e){const k=M(0,S(t*6))*e;p.aL=p.aR=-1.2-k*.2;p.eL=p.eR=-.6;p.zL=.4;p.zR=-.4;p.sp=.08;p.hd=.1+k*.1;p.bx=S(t*3)*.05},
  shout(t,p,e){const k=M(0,S(t*7))*e;p.aL=p.aR=.25;p.eL=p.eR=-1.6;p.zL=.25;p.zR=-.25;p.sp=.28+k*.08;p.hd=.2+k*.1;p.by=-.02},
  count(t,p,e){p.aL=-1.2;p.eL=-1.5;p.zL=-.25;p.aR=-1.1;p.eR=-1.5;p.zR=.25;p.eR+=(Math.floor(t*2.4)%2)*.18*e;p.hd=-.05},
  kiss(t,p,e){CEL.corbin(t,p)},
  bark(t,p,e){const k=A(S(t*8))*e;p.br=1.2;p.by=-.12+k*.05;p.lL=p.lR=-1.25;p.kL=p.kR=.4;p.aL=p.aR=-1.3-k*.2;p.eL=p.eR=-.1;p.hd=1.0+k*.2;p.hy=S(t*3)*.15},
  open(t,p,e){const k=S(t*2.6)*e;p.aR=-1.1+k*.25;p.eR=-1.1;p.zR=-.1;p.aL=-.9-k*.2;p.eL=-1.2;p.zL=.15;p.hd=.1;p.sp=.05},
  slow(t,p,e){p.aR=-1.0*(.6+.4*S(t*.9));p.eR=-.6;p.zR=-.2;p.hd=.05+S(t*.7)*.05}};
 /* what they do with their hands when they talk, whatever they are saying */
 const TALKG={will:'open',zeke:'open',erin:'open',june:'point',marcus:'bro',brick:'bro',louie:'bark',beef:'bark',bottie:'count',cache:'bro',bibi:'wag',glenn:'chest',mama:'point',trish:'point',corbin:'kiss',desmond:'ask',
  derek:'slow',gary:'slow',gasguy:'shout',vern:'slow',nexx:'open',volt:'open',ranger:'slow',hank:'point',thorn:'slow',merv:'slow',gvir:'point',todd:'ask',elder:'open',pappy:'wag',oracle:'wag',mort:'chest',kael:'count',edric:'count',
  bobbys:'point',ratchet:'point',byron:'wag',kyron:'chest',ruby:'shout',saphhy:'slow',algo:'point',feed:'open'};
 /* how they stand while the other one talks */
 const LISTEN={
  _(c,t,p){fold(p);p.hd=-.05+S(t*.7)*.03;p.sp=-.04},
  will(c,t,p){phoneUp(p);thumbs(t,p);p.hd=-.3},/* not really listening */
  zeke(c,t,p){BEAT.zeke[2](t,0,p)},nexx(c,t,p){BEAT.nexx[1](t,0,p)},volt(c,t,p){BEAT.volt[1](t,0,p)},/* filming it */
  marcus(c,t,p){p.aL=p.aR=-.9;p.eL=p.eR=-1.5;p.zL=-.3;p.zR=.3;nod(t,p,5);p.bx=S(t*2.5)*.04},brick(c,t,p){LISTEN.marcus(c,t+.5,p)},
  gary(c,t,p){p.aL=p.aR=.15;p.zL=.25;p.zR=-.25;p.eL=p.eR=-.3},derek(c,t,p){LISTEN.gary(c,t,p)},thorn(c,t,p){p.hd=-.1;p.sp=.08},merv(c,t,p){p.hd=-.2;p.sp=.15},
  byron(c,t,p){fold(p);p.hd=.35;p.sp=-.15;p.hy=S(t*1.6)*.15},kyron(c,t,p){LISTEN.byron(c,t,p)},
  oracle(c,t,p){BEAT.oracle[1](t,0,p)},mort(c,t,p){BEAT.mort[0](t,0,p)},trish(c,t,p){wristL(p)},mama(c,t,p){BEAT.mama[0](t,0,p)},
  ruby(c,t,p){SIG.ruby(t,p)},saphhy(c,t,p){BEAT.saphhy[0](t,0,p)},louie(c,t,p){SIG.louie(t,p)},beef(c,t,p){SIG.beef(t,p)},
  corbin(c,t,p){SIG.corbin(t,p)},desmond(c,t,p){BEAT.desmond[0](t,0,p)},elder(c,t,p){ear(p);p.sp=.35},pappy(c,t,p){ear(p);p.sp=.45},
  gasguy(c,t,p){fold(p);p.lR=-M(0,S(t*6))*.15;p.kR=.1},bibi(c,t,p){_hipL(p);_hipR(p);p.hd=.2},gvir(c,t,p){_hipL(p);_hipR(p);p.hd=.15},glenn(c,t,p){p.aL=p.aR=-.7;p.eL=p.eR=-1.6;p.zL=-.4;p.zR=.4;p.hd=.1},
  edric(c,t,p){BEAT.edric[1](t,0,p)},kael(c,t,p){fold(p);p.hd=-.2},bobbys(c,t,p){p.aL=p.aR=-2.3;p.eL=p.eR=-2.4;p.zL=.5;p.zR=-.5;p.hd=-.1},ratchet(c,t,p){BEAT.ratchet[0](t,0,p)}};
 function gestFor(c,line){const L=(line||'').toUpperCase(),k=kindOf(c),own=TALKG[c.id]||'open';if(k==='dog')return['bark','bark'];if(k==='shell')return['slow','slow'];
  const g=/KISS/.test(L)?'kiss':/\bBRO\b|\bJ\b/.test(L)?'bro':/IDIOT|SCREWED|NEXT\b|NOPE|\bNO\b/.test(L)?'wag':/\?/.test(L)?'ask':/\b(ONE|TWO|THREE|FOUR|FIVE|SIX|NINE|ELEVEN|FORTY|\d+)\b/.test(L)?'count':/!/.test(L)?'shout':/^(I|I'M|I'VE|MY|WE|WE'RE)\b|\bME\b/.test(L)?'chest':/\bYOU\b|\bYOUR\b/.test(L)?'point':own;
  return[g,own]}
 R.brk=function(V,m,c,f,K,t,p,G){const isA=f[3]===1,o=isA?K.b:K.a,sd=isA?1:-1;
  if(!K._sl){K._sl=['',''];try{const q=document.querySelectorAll('#brk .bq span');if(q.length>1)K._sl=[q[0].textContent,q[1].textContent]}catch(e){}}
  const me=V.talkId===c.id&&V.t<V.talkT,them=o&&V.talkId===o.id&&V.t<V.talkT,said=m._bs===K;let face=sd*.3;
  if(me){m._bs=K;const g=gestFor(c,K._sl[isA?0:1]),e=N(1,(V.talkT-V.t)*2),w=Math.floor(t*.9+c.ix)%2;GEST[g[w]](t*(TOD[c.id]===undefined?1:N(1.2,.5+TOD[c.id]*.5)),p,e);m.expr=isA?fx(m,'h'):K.sad?'s':'n';face=sd*.85;p.hy=(p.hy||0)+sd*.15}
  else if(them){(LISTEN[c.id]||LISTEN._)(c,t,p);m.expr=isA?'h':K.sad?'s':fx(m,'g');face=sd*.55;p.hy=sd*.35+(p.hy||0)*.3}
  else if(isA){const u=G.pt%5;if(u<2.6){onset(m,'cel',t);const v=t-m._s0;poseBy(CELEB,c,'pump')(t,p);if(v<.5)amp(p,1+.35*S(v*12)*Math.exp(-4*v));m.expr=fx(m,v<.2?'w':'h');m.exc=true}else{castIdle(c,t,3,p);m.expr='h';m.exc=false;m._sk=''}}
  else{if(K.sad)poseBy(MOPE,c,'sad')(t+2,p);else castIdle(c,t+2,4,p);m.expr=K.sad?'s':'n';m.exc=false;if(said)p.hy=sd*.4}
  m._mood=m.expr;m._moodT=t;return face};
 /* ======================================================================
    THE END. The winners pile on the mound and jump on three together; the losers stand along their wall, each losing their own way.
    ====================================================================== */
 const WALLM={forehead:['will','zeke','kael','edric','todd','trish','mama','erin','june','ranger'],sit:['thorn','merv','elder','pappy','saphhy','ruby','louie','beef','gary','vern','derek'],kick:['gasguy','brick','marcus','hank','gvir','desmond'],
  claim:['byron','kyron','bibi','glenn','mort','oracle','algo'],film:['nexx','volt'],stare:['corbin','bobbys','ratchet','feed','bottie','cache']},WM={};
 for(const k in WALLM)WALLM[k].forEach(id=>WM[id]=k);
 R.end=function(V,m,c,k,win,t,p,G,tf){const ek=win?'win':'lose';if(m._ek!==ek||t-(m._el===undefined?-9:m._el)>.3){m._ek=ek;m._e0=t}m._el=t;const a0=t-m._e0;
  if(win){/* everybody on three: a crouch, a big jump together, arms up; then their own, bouncing */const cy=(t+.0)%5.2;
   if(cy<.32){const a=sm(cy/.32);p.by=-.1*a;p.kL=p.kR=.8*a;p.lL=p.lR=-.4*a;p.sp=.3*a;p.aL=p.aR=.4*a;p.hd=-.2*a;m.expr=fx(m,'w');m.exc=true;m.root.position.y=0}
   else if(cy<1.05){const v=(cy-.32)/.73,j=S(v*PI);p.aL=p.aR=-2.8;p.eL=p.eR=-.2;p.zL=.35;p.zR=-.35;p.hd=.45;p.kL=p.kR=.5*j;p.lL=p.lR=-.25*j;p.sp=-.12;m.root.position.y=j*(HOP[m.kind]?HOP[m.kind]*3:.42)*m.s;m.expr=fx(m,v<.3?'w':'h');m.exc=true}
   else{const v=cy-1.05;poseBy(CELEB,c,k%2?'pump':'cheer')(t+k*1.3,p);if(v<.6)amp(p,1+.3*S(v*11)*Math.exp(-4*v));m.expr='h';m.exc=true;m.root.position.y=A(S(t*6.5+k*1.9))*.1*m.s}
   m._mood=m.expr;m._moodT=t;return tf}
  /* the losers: a slump first, then their way of losing, and back */
  const wk=WM[c.id]||'stare',ph=(a0+k*1.7)%11,mine=a0>2.4&&ph>3.2;const sd=tf>0?-1:1;let face=tf;
  if(!mine){if(a0<2.4){play(m,c,k,'mop',t,p,(tt,pp)=>poseBy(MOPE,c,'sad')(tt+k,pp),true);m.expr=fx(m,a0<.2?'w':'s')}else{poseBy(MOPE,c,'sad')(t+k,p);m.expr='s'}m._mood=m.expr;m._moodT=t;return face}
  const v=ph-3.2;
  if(wk==='forehead'){/* turns to the wall and puts the head on it, one hand flat beside it */face=sd*PI/2;p.sp=.45;p.hd=-.35;p.aR=-2.3;p.eR=-.7;p.zR=-.25;p.aL=.1;p.eL=-.3;p.by=-.02+S(t*1.2)*.006;p.kL=p.kR=.15;m.expr='b'}
  else if(wk==='sit'&&m.kind==='dog'){/* the dogs lie down with the chin on the paws */p.br=1.35;p.by=-.6;p.aL=p.aR=-1.6;p.eL=p.eR=-.1;p.lL=p.lR=-1.4;p.kL=p.kR=.2;p.hd=.2+S(t*.5)*.05;m.expr=c.id==='louie'?'b':'s'}
  else if(wk==='sit'){/* sits down against the wall where they are */const s2=sm(N(1,v/.8));p.by=-(m.hipY||.8)*.88*s2;p.lL=p.lR=-1.45*s2;p.kL=p.kR=.35*s2;p.sp=-.1*s2;p.aL=p.aR=.2;p.eL=p.eR=-.4;p.zL=.35;p.zR=-.35;p.hd=-.35*s2+S(t*.7)*.04;m.expr=c.id==='ruby'||c.id==='saphhy'||c.id==='merv'||c.id==='thorn'?'b':'s'}
  else if(wk==='kick'){/* kicks the wall, then hops about holding the foot */face=sd*PI/2;const u=v%2.6;if(u<.5){const k2=S(u/.5*PI);p.lR=-1.1*k2;p.kR=.3*(1-k2);p.sp=-.15*k2;p.aL=p.aR=-.4;p.zL=.5;p.zR=-.5;m.expr='g'}else{const h2=A(S(u*9));p.by=h2*.05;p.lR=-.6;p.kR=1.6;p.aR=.2;p.eR=-.6;p.zR=-.1;p.aL=-.9;p.zL=.9;p.eL=-.3;p.sp=.3;p.hd=.3;p.bx=S(u*4.5)*.1;m.expr='g'}}
  else if(wk==='claim'){/* declares victory anyway. Nobody agreed. That is how you know. */face=Math.atan2(0-m.root.position.x,(MOUND.z+1)-m.root.position.z);poseBy(CELEB,c,'pump')(t+k,p);m.expr=fx(m,'h');m.exc=true}
  else if(wk==='film'){/* films the winners, for the content */face=Math.atan2(0-m.root.position.x,(MOUND.z+1)-m.root.position.z);p.aR=-1.6;p.eR=-.5;p.zR=.15;p._prop='phone';p.aL=-1.4;p.eL=-.8;p.zL=-.3;p.sp=.1;m.expr='n'}
  else{/* stares at the winners, arms folded */face=Math.atan2(0-m.root.position.x,(MOUND.z+1)-m.root.position.z);fold(p);p.hd=-.1;p.sp=.05;if(m.kind==='robot'||m.kind==='eye')(SIG[c.id]||POSE.idle)(t,p);m.expr=fx(m,'g')}
  m._mood=m.expr;m._moodT=t;return face};
 /* their celebrations, with the thing in the hand they would have (the poses are models.js's CEL) */
 const cw=(id,k,w)=>{const f=CEL[id];if(f)CEL[id]=(t,p)=>{f(t,p);if(!w||w(t))p._prop=k}};
 cw('will','phone',t=>S(t*1.4)>0);cw('marcus','cash');cw('nexx','phone');cw('volt','phone');cw('oracle','glass',t=>S(t*1.2)>0);cw('mort','watch',t=>S(t*1.2)>0);cw('gary','can');
 R.BEAT=BEAT;R.GEST=GEST;R.GL=GL;R.SE=SE;R.play=play;R.WM=WM;R.prop=prop;
 return R})();
