/* ---------------- v0.59 the gear room: stick work, pucks, steel and sharpening; personalities; ice instincts ----------------
   Gear lives in S.gear. Stick flex and curve, the hollow and how sharp your edges are feed myAttr through gearBuff().
   Personalities (S.pers) come from the three games FIVE HOLE is built out of: GOT NEXT, ON TWO and North Coast Knockout.
   Ice instincts are the cast's: everyone on the ice plays to their own one, and you can learn theirs (S.ins). Both run through
   insStep(), which puts a situational bonus on p.attr each frame and takes the last one back off first. */
function gearS(){if(!S.gear)S.gear={};const g=S.gear;if(!g.own)g.own=['tp0','pk0','sl0'];if(!g.tape)g.tape='tp0';if(!g.puck)g.puck='pk0';if(!g.steel)g.steel='sl0';
 if(g.flex===undefined)g.flex=1;if(g.curve===undefined)g.curve=1;if(g.hol===undefined)g.hol=1;if(g.edge===undefined)g.edge=100;if(!S.ins)S.ins={own:[],eq:[]};if(!S.ins.own)S.ins.own=[];if(!S.ins.eq)S.ins.eq=[];return g}
/* stick tape: the blade wrap and the knob */
const TAPES=[{id:'tp0',n:'BLACK TAPE',c:'#1c1a24',cost:0},{id:'tp1',n:'WHITE TAPE',c:'#f0f0f4',cost:40},{id:'tp2',n:'TEAM TAPE',c:null,cost:40,d:'Whatever colour your side wears.'},
 {id:'tp3',n:'HOCKEY PINK',c:'#f078a8',cost:60},{id:'tp4',n:'HAZARD TAPE',c:'#ffd94d',c2:'#1c1a24',cost:90,d:'Marcus had a roll in the van. Brick says it\'s "for safety, bro."'},
 {id:'tp5',n:'GLOW TAPE',c:'#7de3ff',cost:300,rank:3,glow:1,d:'Lights the blade up. Pocket Lantern swears it\'s the same light.'},
 {id:'tp6',n:'DUCT TAPE',c:'#9a9aa6',cost:25,d:'VERN: "HOLDS THE PUMPS TOGETHER. HOLDS YOUR STICK TOGETHER."'}];
const FLEXES=[['WHIPPY',{hnd:3,sht:-2},'Loads fast, lets go soft. Quick hands, quiet shot.'],['MID',{},'Does what it says.'],['STIFF',{sht:4,hnd:-2},'A slapper\'s stick. Lean on it.']];
const CURVES=[['TOE',{hnd:3,pas:-1},'Toe drags off the end of it.'],['MID',{},'Middle of everything.'],['OPEN HEEL',{pas:3,sht:-1},'Saucers sit down flat.']];
/* pucks: yours, for every game you host */
const PUCKS=[{id:'pk0',n:'GAME PUCK',c:'#16121c',c2:'#2a2434',cost:0},
 {id:'pk1',n:'GAS-N-GO PUCK',c:'#c83030',c2:'#ffd94d',cost:120,d:'VERN: "FREE WITH A FILL-UP. YOU DIDN\'T FILL UP."'},
 {id:'pk2',n:'BETA PUCK',c:'#f0a030',c2:'#ffffff',cost:150,d:'ZEKE: "IT BOUNCES A LITTLE. THAT\'S A FEATURE."'},
 {id:'pk3',n:'GARDEN PUCK',c:'#2a6a3a',c2:'#58d078',cost:150,d:'ERIN: "IT WAS A STEPPING STONE. NOW IT\'S A PUCK. THINGS GROW."'},
 {id:'pk4',n:'CHROME PUCK',c:'#c8ccd8',c2:'#ffffff',cost:260,rank:2,d:'LIL CACHE: "NUMBA ONE PUCK. SHINY. LIKE ME."'},
 {id:'pk5',n:'MORT\'S ICE PUCK',c:'#7de3ff',c2:'#e8f8ff',cost:320,rank:2,d:'MORT: "THE ICE TOLD ME TO FREEZE IT. SO I DID. IT\'S A PUCK NOW."'},
 {id:'pk6',n:'DOME PUCK',c:'#1c2440',c2:'#e8c25a',cost:500,rank:3,d:'Stamped TEMPORARY on both sides. Mayor Glenn signed it anyway.'},
 {id:'pk7',n:'GOLDEN PERCH PUCK',c:'#f8d030',c2:'#fff3b0',cost:600,need:'b29',needT:'CATCH THE GOLDEN PERCH',d:'Pappy carved it off the trophy. Pappy says he didn\'t.'},
 {id:'pk8',n:'LANTERN PUCK',c:'#ffd94d',c2:'#ffffff',cost:1200,rank:5,glow:1,d:'It glows. THE ELDER: "THE FIRST LIGHT WAS ABOUT THIS BIG."'}];
/* blade steel: the colour of the runner under your boot */
const STEELS=[{id:'sl0',n:'STOCK STEEL',c:'#e8ecf4',cost:0},{id:'sl1',n:'MIRROR STEEL',c:'#ffffff',cost:120,d:'You can see yourself in it. Volt filmed a whole video.'},
 {id:'sl2',n:'BLACK STEEL',c:'#2a2632',cost:200,d:'Coated. KAEL: "VALVE CREW THREE RUNS THESE. NO GLARE."'},{id:'sl3',n:'ICE STEEL',c:'#7de3ff',cost:300,rank:2},
 {id:'sl4',n:'GOLD STEEL',c:'#f8d030',cost:600,rank:3,d:'Gary saw these and said one word. You can guess the word.'}];
/* the hollow: deep bites and turns, flat glides */
const HOLLOWS=[['3/8 DEEP',{hnd:2,spd:-2},'Bites the ice. Tight turns, a little drag.'],['1/2 STANDARD',{},'What everybody skates on.'],['3/4 FLAT',{spd:3,hnd:-2},'Glides forever. Turns like a van.']];
const SHARPC=25;
function edgeOf(){return gearS().edge}
function gearBuff(k){if(typeof S==='undefined')return 0;const g=gearS();let v=(FLEXES[g.flex][1][k]||0)+(CURVES[g.curve][1][k]||0)+(HOLLOWS[g.hol][1][k]||0);
 const e=g.edge;if(e<50){if(k==='spd')v-=Math.round((50-e)/10);if(k==='hnd')v-=Math.round((50-e)/12)}else if(e>=90&&k==='spd')v+=2;return v}
/* the stick you see: your tape on the blade and the knob */
function stickKey(stick){const g=gearS(),t=TAPES.find(x=>x.id===g.tape)||TAPES[0];return stick+'~'+t.id}
function buildTaped(stick,tape,col){const s=STICKS.find(x=>x.id===stick)||STICKS[0],t=TAPES.find(x=>x.id===tape)||TAPES[0],tc=t.c||col||'#40c8b0',b=new MB();
 b.box(0,0,6.6,.8,.8,13.2,s.c,shade(s.c,1.2));b.box(0,0,1.2,1.05,1.05,2.4,tc,shade(tc,1.15));b.box(-1.9,0,13.2,4.6,1.2,1.5,s.c2,shade(s.c2,1.1));
 b.box(-1.6,0,13.2,3.4,1.32,1.62,tc,t.c2||shade(tc,1.2));if(t.c2)for(const x of[-2.6,-1.6,-.6])b.box(x,0,13.2,.35,1.36,1.66,t.c2);return b.done()}
function puckMesh(id){const P=PUCKS.find(x=>x.id===id);if(!P||id==='pk0')return RK.puck;const k='pk_'+id;if(!RK[k]){const b=new MB();b.cyl(0,0,0,1.5,1.5,.8,10,P.c,P.c2);RK[k]=b.done()}return RK[k]}
/* your puck shows in your own games: the Pond, drills, and every game you start. Not online, where it's the host's call */
function myPuck(){if(typeof S==='undefined'||!GM||GM.net)return RK.puck;const id=gearS().puck;return puckMesh(id)}
function myPuckGlow(){if(!GM||GM.net)return 0;const P=PUCKS.find(x=>x.id===gearS().puck);return P&&P.glow?1:0}
/* the edges dull a little every game you skate; a rough pond eats them faster */
function edgeWear(){const g=gearS(),r=typeof iceRough==='function'?iceRough():.2;const was=g.edge;g.edge=Math.max(0,Math.round(g.edge-(7+r*14)));return[was,g.edge]}

/* ---------------- personalities ---------------- */
const PERSN=[
 {id:'stay',n:'WINNERS STAY',src:'GOT NEXT',d:'Win and you keep the court. On a two-game win streak or better, +3 to everything.',b:{spd:3,sht:3,hnd:3,pas:3,chk:3,sta:3},c:()=>(S.wst|0)>=2,
  hal:'{n} HAS THE COURT, HAL. WINNERS STAY.',nig:'HE\'S NOT LEAVING. HE\'S NEVER LEAVING.'},
 {id:'call',n:'CALLS FOR IT',src:'GOT NEXT',d:'Your linemates look for you first, and a call for it carries longer. +2 hands.',b:{hnd:2},c:()=>1,
  hal:'{n} IS CALLING FOR IT ALREADY, HAL.',nig:'HE CALLED FOR IT IN THE CAR PARK. NOBODY HAD A PUCK.'},
 {id:'day1',n:'DAY ONE',src:'GOT NEXT',d:'Homies level twice as fast. +2 to everything with a HOMIE or better on your line.',b:{spd:2,sht:2,hnd:2,pas:2,chk:2,sta:2},c:p=>p&&GM&&GM.cfg&&(GM.cfg.mates||[]).some(id=>hmLv(id)>=2),
  hal:'{n} AND THE DAY ONES, HAL.',nig:'YOU CAN\'T BUY THAT, HAL. YOU CAN GRIND IT THOUGH.'},
 {id:'big',n:'BIG GAME',src:'ON TWO',d:'Game point, either way: +6 shot, +4 hands, +4 speed.',b:{sht:6,hnd:4,spd:4},c:()=>gpNow(),
  hal:'{n} WANTS THE BIG ONES, HAL.',nig:'HE\'S BEEN WARMING UP FOR THE LAST SHOT SINCE THE FIRST ONE.'},
 {id:'roll',n:'HIGH ROLLER',src:'ON TWO',d:'Brick pays half a multiple more on every bet. With money on it, +4 shot and +4 checking.',b:{sht:4,chk:4},c:()=>GM&&GM.cfg&&GM.cfg.bet>0,
  hal:'{n} HAS MONEY ON THIS, HAL.',nig:'BRICK\'S TAKEN THE BET. BRICK HAS TAKEN EVERY BET.'},
 {id:'glove',n:'GLOVES OFF',src:'NORTH COAST KNOCKOUT',d:'The SUPER fills a third faster, and you hit like it\'s round three. +4 checking.',b:{chk:4},c:()=>1,
  hal:'{n} HAS THE GLOVES HALF OFF ALREADY, HAL.',nig:'ROUND ONE. FIGHT. I\'M SORRY. HOCKEY. HOCKEY.'}];
const PERSNX={};for(const q of PERSN)PERSNX[q.id]=q;
function gpNow(){const G=GM;if(!G||G.so||G.dr||!G.to||G.cfg.mode==='fs'||G.cfg.mode==='hub')return false;return G.score[0]>=G.to-1||G.score[1]>=G.to-1}

/* ---------------- ice instincts: one for everyone in the cast ----------------
   X is what's going on around the skater this frame (made in insCtx). b is the bonus while c() holds. Flags: sdr turbo drain,
   srec stamina coming back, sfl stamina never drops below this. pop: show its name the moment it kicks in */
const INS=[
 /* Pocket Lantern */
 {id:'patch',who:'will',n:'PATCH NOTES',d:'Missed with the last one? The next shot gets the fix: +8 shot.',b:{sht:8},c:(p,X)=>X.patch,cost:300,rank:0,pop:1},
 {id:'green',who:'erin',n:'GREEN THUMB',d:'Your passes grow: whoever you hit gets +7 shot and +5 hands for 3 seconds.',b:{},c:()=>0,cost:350,rank:1},
 {id:'pipe',who:'marcus',n:'PIPE WORK',d:'Along the boards: +8 checking, +4 hands. It\'s all pipes back there.',b:{chk:8,hnd:4},c:(p,X)=>X.boards,cost:300,rank:0},
 {id:'zoom',who:'louie',n:'ZOOMIES',d:'For 3 seconds after a takeaway: +14 speed.',b:{spd:14},c:(p,X)=>X.sinceStl<3,cost:450,rank:1,pop:1},
 {id:'chain',who:'bottie',n:'CHAIN STUN',d:'Land a hit and go: +8 speed, +6 hands for 2.5 seconds.',b:{spd:8,hnd:6},c:(p,X)=>X.sinceHit<2.5,cost:400,rank:1,pop:1},
 {id:'nosleep',who:'mama',n:'RUNS ON NO SLEEP',d:'You never gas all the way out. Stamina stops at 12.',b:{},f:{sfl:12},c:()=>1,cost:500,rank:2},
 {id:'kiss',who:'corbin',n:'CAN I GET A KISS',d:'Score and you\'re feeling it: +6 to everything for 12 seconds.',b:{spd:6,sht:6,hnd:6,pas:6,chk:6,sta:6},c:(p,X)=>X.sinceG<12,cost:600,rank:2,pop:1},
 {id:'mad',who:'gasguy',n:'STILL MAD',d:'Get knocked down or scored on: +10 checking, +6 speed for 6 seconds.',b:{chk:10,spd:6},c:(p,X)=>X.sinceHurt<6,cost:350,rank:1,pop:1},
 {id:'clip',who:'nexx',n:'FOR THE CLIP',d:'Carrying it in their zone: +6 hands. Somebody\'s filming.',b:{hnd:6},c:(p,X)=>X.has&&X.ozone,cost:300,rank:0},
 {id:'roads',who:'ranger',n:'WATCHES THE ROADS',d:'Carrying it in your own half: +7 passing. You see every lane.',b:{pas:7},c:(p,X)=>X.has&&X.ownHalf,cost:300,rank:0},
 {id:'light',who:'elder',n:'FIRST LIGHT',d:'The first 40 seconds of a game: +6 to everything.',b:{spd:6,sht:6,hnd:6,pas:6,chk:6,sta:6},c:(p,X)=>X.early<40,cost:700,rank:3},
 {id:'seen',who:'oracle',n:'SAW IT COMING',d:'When they have the puck: +8 hands for the poke, +4 checking.',b:{hnd:8,chk:4},c:(p,X)=>X.theyHave,cost:500,rank:2},
 {id:'valve',who:'kael',n:'PRESSURE VALVE',d:'Down a goal or more: +7 shot, +4 speed.',b:{sht:7,spd:4},c:(p,X)=>X.diff<0,cost:450,rank:2},
 {id:'screwed',who:'bobbys',n:'HOW SCREWED ARE YOU',d:'Down two or more: +10 to everything. Not that screwed, it turns out.',b:{spd:10,sht:10,hnd:10,pas:10,chk:10,sta:10},c:(p,X)=>X.diff<=-2,cost:800,rank:3,pop:1},
 {id:'forty',who:'byron',n:'FORTY FEET TALL',d:'Always: +10 checking, -4 speed.',b:{chk:10,spd:-4},c:()=>1,cost:400,rank:1},
 {id:'nonap',who:'ruby',n:'NO NAP',d:'Turbo burns a third less stamina.',b:{},f:{sdr:.67},c:()=>1,cost:550,rank:2},
 {id:'auto',who:'algo',n:'AUTOPLAY',d:'Two seconds after a pass lands on your stick: +6 passing, +6 hands. Keep it moving.',b:{pas:6,hnd:6},c:(p,X)=>X.sinceRcv<2,cost:450,rank:2},
 /* Mistake Bay */
 {id:'ship',who:'zeke',n:'SHIP IT',d:'Always: +7 shot, -3 passing. It\'s a feature.',b:{sht:7,pas:-3},c:()=>1,cost:400,rank:1},
 {id:'cook',who:'june',n:'GROW IT. COOK IT. END IT.',d:'+3 shot for every goal you score this game, up to +9.',b:{},c:()=>0,cost:600,rank:2},
 {id:'gas',who:'brick',n:'ALL GAS',d:'On the turbo: +7 speed. All gas, bro.',b:{spd:7},c:(p,X)=>X.turbo,cost:350,rank:1},
 {id:'yep',who:'gary',n:'YEP',d:'With the puck: +12 checking. Nobody moves the van.',b:{chk:12},c:(p,X)=>X.has,cost:350,rank:1},
 {id:'dog',who:'beef',n:'BULLDOG',d:'Chasing a loose puck: +8 speed, +8 checking. Good boy. Bad news.',b:{spd:8,chk:8},c:(p,X)=>X.loose,cost:400,rank:1},
 {id:'slot',who:'cache',n:'NUMBA ONE SPOT',d:'In the slot: +6 shot.',b:{sht:6},c:(p,X)=>X.slot,cost:400,rank:1},
 {id:'writing',who:'glenn',n:'IT\'S IN WRITING',d:'With the lead: +5 to everything. Temporarily.',b:{spd:5,sht:5,hnd:5,pas:5,chk:5,sta:5},c:(p,X)=>X.diff>0,cost:600,rank:2},
 {id:'four',who:'trish',n:'UP SINCE FOUR',d:'The first minute of a game: +10 speed. She\'s already been up for hours.',b:{spd:10},c:(p,X)=>X.early<60,cost:450,rank:1},
 {id:'holiday',who:'vern',n:'EVERY HOLIDAY',d:'Under half your legs: they come back 40% faster.',b:{},f:{srec:1.4},c:(p,X)=>p.stam<50,cost:400,rank:1},
 {id:'question',who:'desmond',n:'ONE QUESTION',d:'Carrying it with someone on you: +8 hands. Which one is the left skate.',b:{hnd:8},c:(p,X)=>X.has&&X.press,cost:400,rank:1},
 {id:'ring',who:'volt',n:'RING LIGHT',d:'Three seconds after a deke: +6 shot. Good lighting.',b:{sht:6},c:(p,X)=>X.sinceDk<3,cost:400,rank:1,pop:1},
 {id:'boulder',who:'hank',n:'OPINIONS ABOUT BOULDERS',d:'In your own half: +8 checking. Nothing gets past a boulder.',b:{chk:8},c:(p,X)=>X.ownHalf&&!X.has,cost:300,rank:0},
 {id:'winter',who:'merv',n:'STOOD IN NET ALL WINTER',d:'In your own zone: +6 checking, +6 hands for the poke.',b:{chk:6,hnd:6},c:(p,X)=>X.ownZone,cost:350,rank:0},
 {id:'book',who:'todd',n:'BY THE BOOK',d:'Tied: +6 passing, +4 checking. Not sure about any of it.',b:{pas:6,chk:4},c:(p,X)=>X.diff===0&&X.early>20,cost:300,rank:0},
 {id:'tents',who:'pappy',n:'THREE TENTS',d:'From your own half: +8 passing. The long one. Two tents and a tarp.',b:{pas:8},c:(p,X)=>X.has&&X.ownHalf,cost:300,rank:0},
 {id:'told',who:'mort',n:'THE ICE TOLD ME',d:'On rough ice: +8 hands. The ice talks to him.',b:{hnd:8},c:(p,X)=>X.rough>.3,cost:350,rank:1},
 {id:'cardigan',who:'edric',n:'THE CARDIGAN',d:'Down a goal: +4 passing, +4 hands. Kael, quietly.',b:{pas:4,hnd:4},c:(p,X)=>X.diff<0,cost:300,rank:0},
 {id:'stmt',who:'ratchet',n:'READ IT OUT LOUD',d:'Right on the carrier: +6 checking, +6 hands.',b:{chk:6,hnd:6},c:(p,X)=>X.onCarrier,cost:450,rank:2},
 {id:'noedit',who:'kyron',n:'THREE HOURS. NO EDITS.',d:'After three minutes of game: +5 to everything. He\'s just getting going.',b:{spd:5,sht:5,hnd:5,pas:5,chk:5,sta:5},c:(p,X)=>X.early>180,cost:500,rank:2},
 {id:'moods',who:'saphhy',n:'TWO MOODS',d:'Leading: +6 passing. Trailing: +6 shot.',b:{},c:()=>0,cost:400,rank:1},
 {id:'watch',who:'feed',n:'WATCH TIME',d:'Two seconds on the puck and counting: +5 hands, +5 passing.',b:{hnd:5,pas:5},c:(p,X)=>X.has&&X.held>2,cost:450,rank:2}];
const INSX={},INSOF={};for(const q of INS){INSX[q.id]=q;INSOF[q.who]=q.id}
const insSlots=()=>rankOf(S.rep)>=4?3:2;
/* who skates with what: you, what you've put on; the cast, their own; online, nobody */
function insFor(spec,human,lp){if(GM&&GM.net)return[];if(human==='local'&&!lp){gearS();return S.ins.eq.filter(id=>INSX[id])}const ch=spec&&spec.ch;return ch&&INSOF[ch.id]?[INSOF[ch.id]]:[]}
function insInit(p,spec){p.ins=insFor(spec,p.human,p.lp);p.pers=p.human==='local'&&!p.lp&&!(GM&&GM.net)&&S.pers&&PERSNX[S.pers]?S.pers:null;p.insB={};p.insA=p.attr;p.insOn={};p.insT={}}
function insCtx(p){const G=GM,pk=G.puck,d=G.half?1:tdir(p.team),own=G.score?G.score[p.team]:0,opp=G.score?G.score[1-p.team]:0,t=G.t,X={};
 X.has=pk.own===p;X.loose=!pk.own&&!pk.gown;X.theyHave=!!(pk.own&&pk.own.team!==p.team);X.diff=own-opp;X.early=t-(G.t0||0);
 X.ownHalf=p.x*d<0;X.ownZone=p.x*d<-BLX;X.ozone=p.x*d>BLX;X.boards=Math.min(RX-Math.abs(p.x),RZ-Math.abs(p.z))<16;
 X.slot=Math.abs(p.z)<22&&(d*GX-p.x)*d>0&&(d*GX-p.x)*d<62;X.turbo=!!(p.in&&p.in.turbo&&hyp(p.vx,p.vz)>30);X.rough=typeof iceRough==='function'?iceRough():0;
 let nd=1e9;for(const q of G.P)if(q.team!==p.team&&q.box<=0&&!q.goalie)nd=Math.min(nd,dist(p,q));X.press=nd<24;
 X.onCarrier=X.theyHave&&dist(p,pk.own)<20;X.held=X.has?t-(p.hadT0||t):0;
 X.sinceStl=t-(p.stlT||-99);X.sinceHit=t-(p.hitLT||-99);X.sinceG=t-(p.gT||-99);X.sinceHurt=t-(p.hurtT||-99);X.sinceRcv=t-(p.rcvT||-99);X.sinceDk=t-(p.dkT||-99);
 X.patch=p.lastShotG!==undefined&&p.lastShotG===p.stats.g&&t-(p.lastShotT||-99)>1.2;return X}
/* each frame: see what happened, work out the bonus, swap it onto attr */
function insStep(p,dt){const G=GM;if(!p.ins||p.goalie)return;if(p.attr!==p.insA){p.insB={};p.insA=p.attr;p.ins=insFor({ch:p.ch},p.human,p.lp)}
 const st=p.stats,t=G.t,pk=G.puck;if(p.sStl!==st.stl){if(p.sStl!==undefined)p.stlT=t;p.sStl=st.stl}if(p.sHit!==st.h){if(p.sHit!==undefined)p.hitLT=t;p.sHit=st.h}if(p.sG!==st.g){if(p.sG!==undefined)p.gT=t;p.sG=st.g}
 const hurt=p.st==='down'||p.st==='stag';if(hurt&&!p.wasHurt)p.hurtT=t;p.wasHurt=hurt;const ag=G.score?G.score[1-p.team]:0;if(p.sAg!==ag){if(p.sAg!==undefined)p.hurtT=t;p.sAg=ag}
 if((p.st==='deke'||(typeof mvIs==='function'&&mvIs(p)))&&!p.wasDk)p.dkT=t;p.wasDk=p.st==='deke'||(typeof mvIs==='function'&&mvIs(p));
 if(pk.own===p&&!p.hadP)p.hadT0=t;p.hadP=pk.own===p;
 const live=G.phase==='live'||G.phase==='faceoff',X=live?insCtx(p):null,nb={};
 const add=b=>{for(const k in b)nb[k]=(nb[k]||0)+b[k]};
 if(X){for(const id of p.ins){const q=INSX[id];if(!q)continue;let on=!!q.c(p,X);
   if(id==='green'){on=t<(p.grnT||-9);if(on)add({sht:7,hnd:5})}
   else if(id==='cook'){const g=Math.min(3,st.g);on=g>0;if(on)add({sht:3*g})}
   else if(id==='moods'){on=X.diff!==0;if(X.diff>0)add({pas:6});else if(X.diff<0)add({sht:6})}
   else if(on)add(q.b);
   if(on&&!p.insOn[id]&&q.pop&&t-(p.insT[id]||-9)>5&&G.phase==='live'){p.insT[id]=t;pop(q.n,p.x,24,p.z,p.team===0?'#9ff5e8':'#ffc890');insBooth(p,q)}p.insOn[id]=on}
  /* Erin's passes: whoever she just hit gets it */
  if(p.from&&p.from.ins&&p.from.ins.includes('green')&&p.rcvT!==p.grnFrom&&pk.own===p){p.grnFrom=p.rcvT;p.grnT=t+3;if(t-(p.insT.green||-9)>5){p.insT.green=t;pop('GREEN THUMB',p.x,24,p.z,'#58d078')}}
  if(p.pers){const q=PERSNX[p.pers];if(q&&q.c(p))add(q.b)}}
 for(const k of ATTR){const v=nb[k]||0,o=p.insB[k]||0;if(v!==o){p.attr[k]+=v-o;p.insB[k]=v}}}
function insFlag(p,k,def){let v=def;if(!p.ins)return v;for(const id of p.ins){const q=INSX[id];if(q&&q.f&&q.f[k]!==undefined){if(k==='sfl')v=Math.max(v,q.f[k]);else v*=q.f[k]}}return v}
let INSB_T=-99;
function insBooth(p,q){const G=GM;if(G.t-INSB_T<25||Math.random()>.45)return;INSB_T=G.t;const L=pick([["THAT'S {i}, HAL. THAT'S {n}.","IT'S IN THE BLOOD. OR THE SKATES. ONE OF THE TWO."],["{n} AND THE {i}!","YOU KNEW IT WAS COMING AND IT STILL CAME."],["THERE'S THE {i} FROM {n}.","HE'S DONE THAT SINCE HE WAS SIX, HAL. ON A CAR PARK."]]);
 ev({k:'b',a:L[0].replace('{i}',q.n).replace('{n}',p.name),b:L[1]})}
/* SUPER fills faster with your gloves off */
function persJuice(p){if(p.pers!=='glove'){p.juL=p.juice;return}if(p.juL!==undefined&&p.juice>p.juL)p.juice=Math.min(100,p.juice+(p.juice-p.juL)*.34);p.juL=p.juice}
function persOpen(){const G=GM;if(!G||G.net||G.cfg.mode==='hub'||G.cfg.mode==='dr'||G.cfg.mode==='so')return;const y=G.P[G.you];if(!y||!y.pers)return;const q=PERSNX[y.pers];if(q&&Math.random()<.6)ev({k:'b',a:q.hal.replace('{n}',y.name),b:q.nig})}

/* ---------------- the clothes: more for Edric's racks ---------------- */
DRIP.push(
 {id:'dw12',slot:'sweater',n:'NORTH COAST KNOCKOUT',c:'#1c1a24',s:'#e84a5f',s2:'#ffd94d',k:'#ffd94d',cost:380,rank:1,say:'The fighter\'s tour sweater. GAS GUY: "I\'M NOT ON IT. STILL MAD."'},
 {id:'dw13',slot:'sweater',n:'GOT NEXT · THE CORNER',c:'#f0f0f4',s:'#1c1a24',k:'#e84a5f',k2:'#1c1a24',cost:300,rank:1,say:'From the Block. Winners stay. Losers buy the next round of slushies.'},
 {id:'dw14',slot:'sweater',n:'ON TWO · HUDDLE',c:'#2a6a3a',s:'#ffffff',k:'#ffffff',k2:'#ffd94d',cost:300,rank:1,say:'Break on two. Everybody always breaks on one.'},
 {id:'dw15',slot:'sweater',n:'ZOOMIES',c:'#e8a050',s:'#ffffff',k:'#5a3a1a',nc:'#5a3a1a',cost:260,say:'LOUIE did a lap of the pond in it. Then eleven more laps.'},
 {id:'dw16',slot:'sweater',n:'GARDEN CLUB',c:'#58a050',s:'#f8f0c8',k:'#f8f0c8',cost:240,say:'ERIN: "IT\'S A KNIT. I GREW THE WOOL. DON\'T ASK HOW."'},
 {id:'dw17',slot:'sweater',n:'CLANKER',c:'#8a8a96',s:'#30a898',k:'#30a898',k2:'#1c1a24',cost:320,rank:2,say:'LIL BOTTIE and LIL CACHE agree on one thing. It\'s this sweater. Only this sweater.'},
 {id:'dw18',slot:'sweater',n:'STALE & UNFIT',c:'#5a2a3a',s:'#e8c25a',k:'#e8c25a',cost:280,rank:1,say:'KYRON: "THREE HOURS. NO EDITS. THE SWEATER WAS IN THE THUMBNAIL."'},
 {id:'dw19',slot:'sweater',n:'WATCH TIME',c:'#e84a5f',s:'#ffffff',k:'#ffffff',k2:'#1c1a24',cost:340,rank:2,say:'THE FEED: "YOU ARE 4% OF THE WAY THROUGH THIS SWEATER. KEEP WEARING."'},
 {id:'dw20',slot:'sweater',n:'VALVE CREW THREE',c:'#3a4a5a',s:'#ff8a3a',k:'#ff8a3a',cost:360,rank:2,say:'KAEL: "SOOTBORN ISSUE. IT\'S SEEN THINGS. MOSTLY VALVES."'},
 {id:'dw21',slot:'sweater',n:'THE FIRST LIGHT',c:'#fff3b0',s:'#ffd94d',s2:'#ffffff',k:'#7a5a10',nc:'#7a5a10',cost:1500,rank:6,say:'THE ELDER: "I WAS THERE. I WORE THE ORIGINAL. IT WAS A BLANKET."'},
 {id:'dh9',slot:'hat',n:'STILL MAD TOQUE',c:'#c83030',p:'#1c1a24',cost:150,say:'GAS GUY knitted it angry. You can tell.'},
 {id:'dh10',slot:'hat',n:'TOFU TONY TOQUE',c:'#f8f0c8',p:'#c8a060',cost:120,say:'Free with three soy dogs. Nobody has eaten three soy dogs.'},
 {id:'dh11',slot:'hat',n:'SHIBA TOQUE',c:'#e8a050',p:'#ffffff',cost:200,rank:1,say:'LOUIE: "ARF." (He means it\'s a good toque.)'},
 {id:'dh12',slot:'hat',n:'DOME TOQUE',c:'#1c2440',c2:'#e8c25a',p:'#e8c25a',cost:380,rank:3,say:'Temporarily a toque.'},
 {id:'dg8',slot:'glove',n:'KNOCKOUT GLOVES',c:'#e84a5f',cost:220,rank:1,say:'Taped like they mean it.'},
 {id:'dg9',slot:'glove',n:'TEAL GLOVES',c:'#40c8b0',cost:110},{id:'dg10',slot:'glove',n:'ORANGE GLOVES',c:'#f0a030',cost:110},
 {id:'dg11',slot:'glove',n:'VAN GREY GLOVES',c:'#5a4a8a',cost:140,say:'GARY: "YEP."'},
 {id:'ds10',slot:'scarf',n:'ON TWO SCARF',c:'#2a6a3a',c2:'#ffffff',cost:200,say:'Wave it on two. Or one. Whenever.'},
 {id:'ds11',slot:'scarf',n:'KNOCKOUT SCARF',c:'#1c1a24',c2:'#e84a5f',cost:240,rank:1},
 {id:'db5',slot:'boot',n:'TEAL SKATES',c:'#40c8b0',cost:220,rank:1},{id:'db6',slot:'boot',n:'ORANGE SKATES',c:'#f0a030',cost:220,rank:1},
 {id:'db7',slot:'boot',n:'BOULDER GREY SKATES',c:'#7a7a84',cost:180,say:'HANK: "THE BOULDERS ARE THIS COLOUR. THAT MEANS SOMETHING."'},
 {id:'db8',slot:'boot',n:'NIGHT SKATES',c:'#2a2440',cost:200},
 {id:'du7',slot:'guard',n:'HAZARD GUARDS',c:'#ffd94d',cost:90,say:'BRICK: "FOR SAFETY, BRO."'});
for(const d of DRIP)DRIPX[d.id]=d;

/* ---------------- the menus ---------------- */
const tapRow=(own)=>IN.touch&&!own?' Tap again to buy.':'';
function gearRows(){const g=gearS(),rk=rankOf(S.rep),R=[];
 const buyRow=(L,key,lab)=>it=>{const own=g.own.includes(it.id),on=g[key]===it.id,need=it.need&&!S.ach[it.need],lock=need||(it.rank||0)>rk,pr=price(it);
  return{t:it.n,r:on?'ON':own?'OWNED':need?it.needT:lock?RANKS[it.rank][0]:pr+' HC',rc:on?'#58d078':own?'#a8a0c0':lock?'#e84a5f':'#ffd94d',dis:!own&&(lock||S.hc<pr),why:need?it.needT+' FIRST':lock?'RANK UP FIRST':'NOT ENOUGH HC',
   d:(it.d?it.d+' ':'')+(own?(on?'On now.':'Press to use it.'):'Buy it and it goes straight on.'+tapRow(own)),
   on:()=>{if(!own){S.hc-=pr;g.own.push(it.id);sfx('buy');toast('BOUGHT '+it.n,'#58d078')}else sfx('ok');g[key]=it.id;kitClear();save();refreshMe()}}};
 R.push({sep:1,t:'STICK WORK'});
 R.push({t:'FLEX',r:FLEXES[g.flex][0],adj:1,d:FLEXES[g.flex][2]+' '+buffTxt({buff:FLEXES[g.flex][1]})+' Vern bends it for free. He sighs.',on:dd=>{g.flex=(g.flex+(dd||1)+3)%3;save();refreshMe()}});
 R.push({t:'CURVE',r:CURVES[g.curve][0],adj:1,d:CURVES[g.curve][2]+' '+buffTxt({buff:CURVES[g.curve][1]}),on:dd=>{g.curve=(g.curve+(dd||1)+3)%3;save();refreshMe()}});
 for(const t of TAPES)R.push(buyRow(TAPES,'tape')(t));
 R.push({sep:1,t:'PUCKS · YOURS IN EVERY GAME YOU HOST'});for(const p of PUCKS)R.push(buyRow(PUCKS,'puck')(p));
 R.push({sep:1,t:'SKATES · THE STEEL AND THE EDGE'});
 R.push({t:'SHARPEN',r:'EDGES '+g.edge+'%',rc:g.edge<50?'#e84a5f':g.edge<90?'#ffd94d':'#58d078',dis:g.edge>=100||S.hc<SHARPC,why:g.edge>=100?'SHARP AS THEY GET':'NOT ENOUGH HC',
  d:'Every game takes a bit off; a rough pond takes more. Under 50% you lose speed and hands. Fresh off the wheel (90% and up): +2 speed. '+SHARPC+' HC. Mort runs the wheel. He says the ice told him which way.',
  on:()=>{S.hc-=SHARPC;g.edge=100;sfx('buy');save();refreshMe();toast('FRESH EDGES','#7de3ff')}});
 R.push({t:'HOLLOW',r:HOLLOWS[g.hol][0],adj:1,d:HOLLOWS[g.hol][2]+' '+buffTxt({buff:HOLLOWS[g.hol][1]})+' Changing it is free with a sharpen, so it sharpens them too.',on:dd=>{g.hol=(g.hol+(dd||1)+3)%3;save();refreshMe()}});
 for(const s of STEELS)R.push(buyRow(STEELS,'steel')(s));
 return R}
function persMenu(){gearS();openMenu({title:'PERSONALITY',sub:()=>'WHO YOU ARE OUT THERE · '+(S.pers&&PERSNX[S.pers]?PERSNX[S.pers].n:'NOBODY YET'),rows:()=>[{t:'NONE',r:S.pers?'':'ON',rc:'#58d078',d:'Just skate.',on:()=>{S.pers=null;save();sfx('ok')}}].concat(
  ['GOT NEXT','ON TWO','NORTH COAST KNOCKOUT'].flatMap(src=>[{sep:1,t:'FROM '+src}].concat(PERSN.filter(q=>q.src===src).map(q=>({t:q.n,r:S.pers===q.id?'ON':'',rc:'#58d078',d:q.d,on:()=>{S.pers=q.id;save();sfx('buy');toast(q.n,'#ffd94d')}}))))),sel:1})}
function insMenu(){gearS();const I=S.ins,rk=()=>rankOf(S.rep);
 const row=q=>{const ch=CHX[q.who],own=I.own.includes(q.id),eq=I.eq.includes(q.id),lock=(q.rank||0)>rk(),pr=price(q);
  return{t:q.n,r:eq?'ON':own?'LEARNED':lock?RANKS[q.rank][0]:pr+' HC',rc:eq?'#58d078':own?'#a8a0c0':lock?'#e84a5f':'#ffd94d',dis:!own&&(lock||S.hc<pr),why:lock?'RANK UP FIRST':'NOT ENOUGH HC',
   d:(ch?ch.n+'. ':'')+q.d+(own?(eq?' Press to take it off.':' Press to put it on ('+I.eq.length+'/'+insSlots()+').'):' '+(ch?ch.n:'They')+' teaches it. Every game they play, they play to it.'+tapRow(own)),
   on:()=>{if(!own){S.hc-=pr;I.own.push(q.id);sfx('buy');toast('LEARNED '+q.n,'#58d078');if(I.eq.length<insSlots())I.eq.push(q.id);save();return}
    if(eq){I.eq=I.eq.filter(x=>x!==q.id);sfx('ok')}else{if(I.eq.length>=insSlots())I.eq.shift();I.eq.push(q.id);sfx('ok');toast(q.n+' · ON','#58d078')}save()}}};
 openMenu({title:'ICE INSTINCTS',sub:()=>'WHAT THE CAST PLAYS TO · '+I.eq.length+' OF '+insSlots()+' ON'+(insSlots()<3?' · A THIRD AT CERTIFIED':''),
  rows:()=>[{sep:1,t:'POCKET LANTERN'}].concat(INS.filter(q=>CHX[q.who]&&CHX[q.who].side==='PL').map(row),[{sep:1,t:'MISTAKE BAY'}],INS.filter(q=>CHX[q.who]&&CHX[q.who].side==='MB').map(row)),sel:1})}
