'use strict';
/* =====================================================================
   LBA: LANTERN BUNTING ASSOCIATION — core
   The house rules, the ball, the fielders, the runners and the CPU.
   No drawing in here, so the whole league can be played headless
   (test/soak.js does exactly that).

   The rules, as Will laid them out:
   - Four bases in a small place. The pitcher winds up big, then pitches.
     The hitter may only bunt: SOFT, DRAG or POWER.
   - 3 balls is a walk, 2 strikes is an out. A foul is always a strike.
   - 3 outs a side, 7 innings. A team is a pitcher and 4 hitters.
   - Runners go with the hitter. Tag a base to stop the man coming to it:
     the hitter is out; a runner who has to go (somebody is taking his
     base) is out; a runner who does not have to go is HELD and goes back.
     Tag the man himself and he is out.
   - If the hitter stretches it to a double, every runner gets two, and
     the base you now have to tag is the one further on.
   - A ball on the fly off the home run wall is a HOME RUN.
     A ball that rolls or bounces into a wall is a GROUND RULE DOUBLE.
   ===================================================================== */
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
let RND=Math.random;
/* franchise mode: how far each player has come on or fallen off since the draft, added to their numbers */
let DEVMOD={};
const rnd=(a,b)=>a===undefined?RND():b===undefined?RND()*a:a+RND()*(b-a);
const gauss=()=>{let u=0;while(!u)u=RND();return Math.sqrt(-2*Math.log(u))*Math.cos(6.2832*RND())};
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,pick=a=>a[Math.floor(RND()*a.length)],hyp=(x,z)=>Math.sqrt(x*x+z*z);
const DEG=Math.PI/180;

/* ---- the roster gets its LBA numbers ----
   These five are ours, worked out from each fighter's own numbers in the fighter
   (power, speed, health, weapon class), so nobody's balance was invented from nothing. */
const WCL={sword:{d:1,s:1},heavy:{d:1.22,s:1.17},long:{d:.95,s:1.1},short:{d:.9,s:.86},fist:{d:.92,s:.8}};
/* Ruby and Saphhy are toddlers: smaller than everybody (Will, Dec 11). The fighter's own sizes times this. */
const KIDS={ruby:.72,saphhy:.74,/* Will, twenty-eighth pass: "make Thornback and their counterpart just a little smaller, so they're not so massive." Both stand about 1.15 now (were 1.26 and 1.30). Ours: looks only. */thorn:.91,merv:.885};
/* what they bunt with, where Will has said so himself (11 Dec: Louie holds a big bag of pate) */
const BATS={louie:['pate','BIG BAG OF PATE']};
const CHX={};
(function(){
 const raw=ROSTER.map(c=>{const w=WCL[c.wcls];return{pop:c.pow*w.d,touch:1/w.s+(1.06-c.pow)*.5,wheels:c.spd,arm:c.pow*.65+c.hp/100*.45,glove:c.hp/100*.55+c.spd*.45}});
 ['pop','touch','wheels','arm','glove'].forEach(k=>{const v=raw.map(r=>r[k]),lo=Math.min(...v),hi=Math.max(...v);raw.forEach(r=>r[k]=(r[k]-lo)/(hi-lo))});
 /* THE RESTAT (Will, Dec 11: "make the big guys worse and restat the players. Louie is good don't change him. But reconsider the rest.").
    The numbers worked out from the fighter came out lopsided: ten of them hit as hard as anybody alive and could not bunt at all, and the two biggest bodies in the game had the best arm and the best hands.
    These are set by hand instead, 1 to 10, from who each of them is: POP, TOUCH, WHEELS, ARM, GLOVE. The big ones hit it hard and do little else well. Louie is not in the table: his are the worked-out ones, untouched. Ours. */
 const RESTAT={
  will:[4,7,5,6,5],erin:[3,8,6,4,8],marcus:[8,3,5,6,5],bottie:[4,7,4,8,4],bibi:[6,5,3,6,4],mama:[6,5,5,5,6],corbin:[2,9,7,3,5],derek:[5,5,4,5,5],gasguy:[6,3,5,7,4],nexx:[3,6,7,4,5],
  ranger:[7,4,5,6,6],thorn:[8,2,1,5,2],gvir:[6,3,4,7,4],elder:[2,8,2,3,6],oracle:[4,8,3,6,5],kael:[9,2,5,6,4],bobbys:[5,5,6,5,4],byron:[7,2,3,5,3],ruby:[2,7,8,3,5],algo:[6,4,3,6,3],
  zeke:[4,6,5,7,4],june:[6,6,5,5,7],brick:[7,4,6,5,5],beef:[5,6,7,5,7],cache:[5,6,5,7,4],glenn:[5,6,3,5,4],trish:[7,4,6,6,5],vern:[5,4,4,7,4],desmond:[2,9,7,2,5],volt:[4,6,7,4,5],
  hank:[7,3,3,6,5],merv:[8,3,1,6,2],todd:[5,4,6,7,6],pappy:[3,7,2,3,5],mort:[4,8,3,5,6],edric:[8,3,5,5,5],ratchet:[5,5,6,6,4],kyron:[7,2,3,5,3],saphhy:[2,7,8,3,4],feed:[5,5,3,6,3],gary:[7,5,3,6,4]};
 ROSTER.forEach((c,i)=>{const s=RESTAT[c.id];if(s)['pop','touch','wheels','arm','glove'].forEach((k,j)=>raw[i][k]=(s[j]-1)/9)});
 ROSTER.forEach((c,i)=>{c.ix=i;c.st=raw[i];CHX[c.id]=c;c.sc=(c.look.s||1)*(KIDS[c.id]||1);if(BATS[c.id]){c.wk=BATS[c.id][0];c.wpn=BATS[c.id][1]}if(typeof MOVES!=='undefined'&&MOVES[c.id]){const m=MOVES[c.id];c.mv={soft:m[6]||m[0],aim:m[0],power:m[5]||m[1]}}});
})();
/* HOT AND COLD ZONES, after MVP Baseball 2005: every hitter has ninths of the zone they handle well and ninths they do not.
   Which ones is ours, worked out from who they are (big hitters like it up, soft hands like it down) and fixed for good per person.
   +1 hot, -1 cold, 0 neither; nine cells, top row first, the hitter's side first. */
function hotCold(c){if(c.hz)return c.hz;let h=7;for(let i=0;i<c.id.length;i++)h=(h*31+c.id.charCodeAt(i))>>>0;const r=()=>{h=(Math.imul(h,1103515245)+12345)>>>0;return(h>>>8)/16777216},z=[0,0,0,0,0,0,0,0,0],up=c.st.pop>c.st.touch,
  put=(v,row)=>{for(let k=0;k<20;k++){const i=(row===undefined?Math.floor(r()*3):row)*3+Math.floor(r()*3);if(!z[i]){z[i]=v;return}}};
 put(1,up?0:2);put(1,1);put(-1,up?2:0);put(-1);return c.hz=z}
/* the middle of a ninth of somebody's zone */
function cellXY(Z,i){const hh=(Z.y1-Z.y0)/3;return{x:(i%3-1)*Z.x*2/3,y:Z.y1-(Math.floor(i/3)+.5)*hh}}
const STATS=[['pop','POP'],['touch','TOUCH'],['wheels','WHEELS'],['arm','ARM'],['glove','GLOVE']];
const statN=v=>1+Math.round(v*9);

/* ---- QUIRKS: one each, like the kids in Backyard Baseball. The name is something they say or are; what it does in this game is ours. ----
   id: [what it does, its name, the one-line card text]. Opposites share the mechanic and keep their own words. */
const QUIRK={
 will:['ship','WORKS ON MY MACHINE','Signature pitch costs 20 HYPE, not 30.'],zeke:['ship','SHIPS IT BROKEN','Signature pitch costs 20 HYPE, not 30.'],
 erin:['steady','NICE AND STEADY','Never bobbles the ball.'],june:['steady','JUNE IS NOT HAVING IT','Never bobbles the ball.'],
 marcus:['house','I HAD MONEY ON THAT','Wins the close ones at the bag.'],brick:['house','TIE GOES TO THE HOUSE','Wins the close ones at the bag.'],
 louie:['zoom','ZOOM ZOOM ZOOM','Even faster once on base.'],beef:['zoom','ZOOMIES','Even faster once on base.'],
 bottie:['squeeze','CHAIN STUN','After a strike, the hitter gets a smaller sweet spot.'],cache:['squeeze','BZZT','After a strike, the hitter gets a smaller sweet spot.'],
 bibi:['back','I ALWAYS COME BACK','Better at everything when his side is losing.'],glenn:['recount','AGAIN. AND AGAIN.','His first strikeout of the game does not count.'],
 mama:['late','RUNS ON NO SLEEP','Gets better from the fifth inning on.'],trish:['late','UP SINCE FOUR','Gets better from the fifth inning on.'],
 corbin:['flirt','CAN I GET A KISS','Pitchers lose their aim when he is up.'],desmond:['flirt','YOU GONNA FINISH THAT?','Pitchers lose their aim when he is up.'],
 derek:['yep','PARKED IT IN ONE TRY','Never has a cold day. Drag bunts go exactly where pointed.'],gary:['yep','YEP','Never has a cold day. Drag bunts go exactly where pointed.'],
 gasguy:['two','TWO STARS','Better with two outs.'],vern:['two','WOULD NOT RECOMMEND','Better with two outs.'],
 nexx:['content','THIS IS CONTENT','Anything good they do earns double HYPE.'],volt:['content','FILMING IT','Anything good they do earns double HYPE.'],
 ranger:['roads','WATCHES THE ROADS','Quicker to the ball in the field.'],hank:['roads','ROAD CLOSED','Quicker to the ball in the field.'],
 thorn:['big','SHELL UP','A big strike zone and a big bat.'],merv:['big','ANCIENT. ENORMOUS.','A big strike zone and a big bat.'],
 gvir:['charge','WE ARE IN CHARGE HERE','Runners get a slower start when he pitches.'],todd:['unsure','NOT SURE ABOUT ANY OF IT','Hot or cold: a new coin flip every time up.'],
 elder:['deaf','BACK IN MY DAY','Trick pitches do not fool him.'],pappy:['deaf','SPEAK UP','Trick pitches do not fool him.'],
 oracle:['fore','FORESIGHT','Always sees which pitch is coming.'],mort:['fore',"I KNEW YOU'D SAY THAT",'Always sees which pitch is coming.'],
 kael:['debt','BALANCED','More pop with runners on.'],edric:['debt','THE STAMP COMES DOWN','More pop with runners on.'],
 bobbys:['squeeze','HOW SCREWED ARE YOU?','After a strike, the hitter gets a smaller sweet spot.'],ratchet:['squeeze','THE RATCHET REPORT','After a strike, the hitter gets a smaller sweet spot.'],
 byron:['idiot',"I'M FORTY FEET TALL.",'More pop, less touch, and a strike zone to match.'],kyron:['idiot','STALE & UNFIT','More pop, less touch, and a strike zone to match.'],
 ruby:['tiny','NO NAP!','A tiny strike zone.'],saphhy:['tiny','TWO MOODS','A tiny strike zone.'],
 algo:['more','THERE IS ALWAYS ONE MORE','The first foul of each trip is not a strike.'],feed:['more','A TWIST AND AN AD','The first foul of each trip is not a strike.']};
const QK=c=>QUIRK[c.id]?QUIRK[c.id][0]:'';
/* ---- THINGS THAT HAPPEN: now and then a half inning has something going on in the room. Ours. fr: how fast a rolling ball dies, times this. ---- */
const CONDS={basement:[{k:'wet',n:'THE PIPES ARE NOT FINE',d:'There is a puddle. The ball dies quicker this half.',fr:1.7},{k:'dark',n:'A BULB BLEW',d:'It is dim down here. Nobody sees which pitch is coming.',dark:1}],
 sidelot:[{k:'wet',n:'THE SPRINKLERS CAME ON',d:'Wet grass. The ball dies where it lands.',fr:1.6},{k:'dry',n:'SOMEBODY MOWED',d:'Short grass. The ball runs.',fr:.6}],
 living:[{k:'wax',n:'SOMEBODY WAXED THE FLOOR',d:'The ball slides forever.',fr:.5},{k:'fan',n:'THE FAN IS ON HIGH',d:'Anything hit high gets knocked down.',fan:1}]};
/* ---- the diamond ---- */
const BD=3.6,SEG=BD*Math.SQRT2;
const BASE=[{x:0,z:0},{x:BD,z:-BD},{x:0,z:-2*BD},{x:-BD,z:-BD}];
const bpos=i=>BASE[i&3];
const BASEN=['HOME','FIRST','SECOND','THIRD','HOME'];
const ZONE={x:.30,y0:.50,y1:1.10};
const MOUND={x:0,z:-3.9};
/* FEET AND BAGS (twenty-ninth pass). Will: "hit detection on bases with fielders and the foot's actual hit box."
   A bag is a square, BAG is half its side. A runner is on it when his front foot can reach it; a fielder has the bag when his foot does; a tag is as long as the arm it is on.
   So it is by size: the big ones get there a step sooner at both ends, the small ones have to actually get there. (It used to be one number for everybody, measured from the middle of the body.) */
const BAG=.19,reachRun=c=>BAG+.16*(c.sc||1),reachFld=c=>BAG+.3*(c.sc||1),reachTag=c=>.3+.22*(c.sc||1);
/* where a fielder stands to take a throw at a bag: beside it, on the infield side, with a foot on it. Not on top of it, where the runner is going. */
const cvpos=b=>{const p=bpos(b),dx=-p.x,dz=-BD-p.z,d=Math.hypot(dx,dz)||1;return{x:p.x+dx/d*.36,z:p.z+dz/d*.36}};

/* ---- the three arenas (the part the rules need; the look is in arenas.js) ----
   hw half width, depth to the back wall, back = room behind the plate, ceil = ceiling,
   fric = how fast a rolling ball dies, bnc = bounce, hr = which wall is the home run wall. */
const ARENAS=[
 {id:'basement',name:'THE BASEMENT',sub:"UNDER THE HEARTH. MARCUS SAYS THE PIPES ARE FINE.",hw:5.4,depth:11.2,back:2.4,ceil:2.55,fric:1.5,bnc:.5,hr:'back',
  hrText:'OFF THE BASEMENT WALL',rules:['HOME RUN: the far wall, on the fly.','Off the joists is a live ball.','Concrete is fast. A ball that rolls to any wall is a ground rule double.'],
  obs:[{x0:-5.4,x1:-4.3,z0:-11.2,z1:-9.6,h:1.5,n:'the water heater'},{x0:3.9,x1:5.4,z0:-9.2,z1:-7.2,h:.95,n:'the washer'},{x0:-2.42,x1:-2.22,z0:-8.3,z1:-8.1,h:9,n:'the lally column'},{x0:4.55,x1:5.4,z0:-5.65,z1:-4.55,h:.62,n:'the paint cans'}]},
 {id:'sidelot',name:'THE SIDE LOT',sub:"BETWEEN THE HOUSE AND THE NEIGHBOUR'S. MIND THE VAN.",hw:5.0,depth:12.6,back:2.6,ceil:1e9,fric:3.3,bnc:.34,hr:'fence',fenceH:1.9,
  sideLive:true,hrText:'OVER THE FENCE',rules:['HOME RUN: the back fence, off it or over it, on the fly.','THE HOUSE IS IN PLAY. Off the siding, either house, it is a live ball.','Grass is slow. Soft bunts die where they land.','A ball that rolls to the back fence is a ground rule double.'],
  obs:[{x0:-5.0,x1:-4.2,z0:-9.4,z1:-8.3,h:.8,n:'the AC unit'},{x0:3.9,x1:5.0,z0:-11.9,z1:-10.6,h:1.05,n:'the bins'},{x0:-4.95,x1:-3.65,z0:-6.65,z1:-5.35,h:.3,n:'the paddling pool'}]},
 {id:'living',name:'THE LIVING ROOM',sub:"SHOES OFF. LOUIE'S BED IS NOT A BASE.",hw:5.2,depth:10.4,back:2.3,ceil:2.7,fric:2.3,bnc:.42,hr:'walls',
  hrText:'OFF THE WALL',rules:['HOME RUN: any fair wall of the house, on the fly.','The couch is in play. So is the lamp.','A ball that rolls to a wall is a ground rule double.'],
  obs:[{x0:3.5,x1:5.2,z0:-9.3,z1:-6.2,h:.85,n:'the couch'},{x0:-5.2,x1:-4.5,z0:-9.0,z1:-6.6,h:.75,n:'the TV stand'},{x0:-1.0,x1:1.0,z0:-10.4,z1:-9.75,h:1.1,n:'the bookshelf'},{x0:-4.98,x1:-4.02,z0:-5.02,z1:-3.38,h:.46,n:'the coffee table'}]}];
/* BIGGER ROOMS (twenty-eighth pass). Will: "the fields need to be wider and deeper, but we need to keep the gameplay speed the same."
   The bases, the mound and every speed stay as they were; the walls move out. The numbers above are the rooms as first built (kept as hw0, d0 so the
   furniture, which was placed by hand against the old walls, can be carried out with them: RMX and RMZ say where an old spot is now). */
const GROW={basement:{w:1.6,d:2.8,xt:3.3,zt:-9.8},sidelot:{w:1.6,d:3.0,xt:3.3,zt:-10.0},living:{w:1.6,d:2.8,xt:3.3,zt:-9.5}};
const RMX=(A,x)=>Math.abs(x)>=A.xt&&Math.abs(x)<=A.hw0+.06?x+Math.sign(x)*A.gw:x,RMZ=(A,z)=>z<=A.zt&&z>=-A.d0-.06?z-A.gd:z;
ARENAS.forEach(A=>{const G=GROW[A.id];A.hw0=A.hw;A.d0=A.depth;A.gw=G.w;A.gd=G.d;A.xt=G.xt;A.zt=G.zt;A.hw+=G.w;A.depth+=G.d;
 A.obs.forEach(o=>{const cx=(o.x0+o.x1)/2,cz=(o.z0+o.z1)/2,dx=RMX(A,cx)-cx,dz=RMZ(A,cz)-cz;o.x0+=dx;o.x1+=dx;o.z0+=dz;o.z1+=dz})});
const ARX={};ARENAS.forEach(a=>ARX[a.id]=a);

/* ---- pitches ---- T is seconds to the plate at full windup, arc is loft, brk is late sideways break */
const PITCH={heat:{n:'HEATER',T:.50,arc:.04,brk:0},float:{n:'FLOATER',T:.98,arc:.55,brk:0},hook:{n:'HOOK',T:.74,arc:.16,brk:-.42},
 /* ours, eighteenth pass: one that falls off the table, one that breaks the other way, and one that looks like the heater and is not */
 sink:{n:'SINKER',T:.60,arc:.03,brk:0,mv:'drop'},screw:{n:'SCREWBALL',T:.77,arc:.14,brk:.42},change:{n:'CHANGEUP',T:.86,arc:.07,brk:0}},PKEYS=['heat','float','hook','sink','screw','change'],PALL=PKEYS.concat('sig');
/* a pitcher's signature pitch is named after their first special; how it flies follows how that special works in the fighter */
const SIGK={shot:{k:'laser',T:.37,arc:.02},shot3:{k:'wobble',T:.72,arc:.2},burst:{k:'flash',T:.62,arc:.1},pull:{k:'yank',T:.74,arc:.12},blink:{k:'vanish',T:.66,arc:.1},
 cloud:{k:'smoke',T:.8,arc:.3},rush:{k:'zoom',T:.8,arc:.08},low:{k:'sinker',T:.66,arc:.5},dome:{k:'eephus',T:1.25,arc:1.5}};
/* what the bat did to it: the word, its colour, and two lines for the booth (ours) */
const KINDN={pop:['POP UP!','#ff8a7a','Got under it.','Somebody call it.'],chop:['CHOPPER!','#ffd23a','Beat it into the floor.','It is still up there.'],bloop:['BLOOPER!','#7ae86a','Over the infield.','Nobody is out there. Nobody is ever out there.'],line:['LINE DRIVE!','#7ae86a'],nub:['NUBBER','#fff3d6'],fish:['DEAD FISH!','#7ae86a'],spin:['SPINNER','#9fd0ff'],back:['TIPPED BACK','#ff8a7a']};
/* THE HITTER'S EYE, the way MVP Baseball 2005 did it (Will: "it shows a color so you can learn the different pitches"). The ball flashes its colour out of the hand.
   White the heater, red the hook, as there; the rest are ours so that all six and the signature can be told apart, and learned. How long it shows depends on the difficulty. */
const EYECOL={heat:'#ffffff',float:'#3ad8ff',hook:'#ff4a3a',sink:'#ff8ad0',screw:'#ff9a2a',change:'#7ae86a',sig:'#c070ff'},EYEWIN=[.62,.44,.24];
const SIGTXT={laser:'Straight and stupid fast.',wobble:'Knuckles all the way in.',flash:'Goes off like a camera halfway there.',yank:'Breaks one way, then the other.',vanish:'Disappears. Comes back late.',
 smoke:'Hides in its own cloud.',crash:'Hangs halfway there. Then it is on you.',kiss:'Blown in soft. Sweeps wide and comes home.',zoom:'Starts slow. Does not stay slow.',sinker:'Falls off the table at the plate.',eephus:'Up near the ceiling, then straight down.'};
/* THREE AND THEIR OWN (twenty-ninth pass). Will: "Go back to 3 pitches and their unique pitch. That will help batting. But the 3 can be a mix of all the ones we've made."
   Everybody throws three of the six, and their signature. Which three is ours, picked for who they are; the first is the one they lean on. A hitter now has three colours to know per pitcher, not six. */
const REP={will:['heat','change','screw'],zeke:['heat','sink','float'],erin:['sink','change','hook'],june:['heat','hook','sink'],marcus:['heat','float','screw'],brick:['heat','sink','hook'],
 louie:['heat','change','float'],beef:['heat','sink','change'],bottie:['heat','sink','screw'],cache:['heat','hook','change'],bibi:['hook','screw','change'],glenn:['float','screw','change'],
 mama:['change','hook','float'],trish:['change','screw','sink'],corbin:['float','hook','change'],desmond:['float','screw','sink'],derek:['heat','hook','float'],gary:['sink','float','heat'],
 gasguy:['heat','screw','sink'],vern:['change','sink','screw'],nexx:['screw','heat','change'],volt:['hook','heat','float'],ranger:['heat','sink','hook'],hank:['heat','change','screw'],
 thorn:['heat','float','sink'],merv:['float','sink','change'],gvir:['heat','hook','screw'],todd:['change','float','hook'],elder:['float','change','hook'],pappy:['float','sink','screw'],
 oracle:['change','screw','float'],mort:['change','hook','sink'],kael:['hook','sink','heat'],edric:['sink','screw','heat'],bobbys:['screw','heat','sink'],ratchet:['screw','hook','change'],
 byron:['heat','hook','change'],kyron:['heat','float','sink'],ruby:['float','change','screw'],saphhy:['heat','float','hook'],algo:['screw','sink','change'],feed:['hook','float','screw']};
const repOf=c=>REP[c.id]||['heat','float','hook'];
/* THE FOUR ON THE HILL (twenty-ninth pass). Will: "dig thru lore and use context to evolve a couple pitchers. Will, Zeke, Brick, Corbin."
   Every name here is theirs: a move from the fighter, or something they say. What each does in this game is ours.
   names: what they call their three. perk: [key, name, card text], something that is only true when they pitch. sig: their signature's own flight where the borrowed one did not fit. */
const ACE={
 will:{names:{heat:'FORCE PUSH',change:'ROLLBACK',screw:'MERGE CONFLICT'},perk:['copy','CTRL C, CTRL V','Throw the same pitch twice running and the second goes right where he puts it.']},
 zeke:{names:{heat:'PUSH TO PROD',sink:'ALT F4',float:'BETA'},perk:['broken','SHIPS IT BROKEN','Everything he throws is quicker than it should be, and wilder.'],sig:{k:'crash',T:.78,arc:.06}},
 brick:{names:{heat:'ALL GAS, BRO',sink:'FULL FLUSH',hook:'BACKFLOW'},perk:['gas','I AM THE HOUSE','The quickest heater in the league, and it costs his arm half again. A tie at the bag goes to the house.']},
 corbin:{names:{float:'FOR YOU',hook:'LEAN IN',change:'WINK'},perk:['ask','...CAN I GET A KISS?','Every pitch the hitter lets go by, the next one is closer to where he wants it. He keeps asking.'],sig:{k:'kiss',T:.92,arc:.24}}};
const AK=c=>ACE[c.id]?ACE[c.id].perk[0]:'';
/* EVERYBODY NAMES THEIR OWN (thirty-sixth pass). The four on the hill had their pitches named from their move lists by hand. The rest now take theirs from their own lists too:
   three of the sixteen move names the fighter gives each of them, never the ones already on their bunts. The names are theirs; which name goes on which pitch is ours. PNI is where the usual three did not read as names. */
const PNI={gvir:[3,2,14],edric:[3,7,10]};
const pitchName=(c,k)=>{if(k==='sig')return sigOf(c).n;if(ACE[c.id]&&ACE[c.id].names[k])return ACE[c.id].names[k];const m=typeof MOVES!=='undefined'&&MOVES[c.id],i=repOf(c).indexOf(k);return m&&i>=0&&m[(PNI[c.id]||[3,9,13])[i]]||PITCH[k].n};
function sigOf(c){const a=ACE[c.id]&&ACE[c.id].sig,s=a||SIGK[c.spk[0]]||SIGK.shot3;return{n:c.sp[0],k:s.k,T:s.T,arc:s.arc,brk:0}}
/* THE DRAG (twenty-ninth pass). Will: "the aim bunt could be a different type of bunt action because the two other work with aim." The middle one is a drag bunt now: bunted on the run, so the hitter is already going. Inside it is still called 'aim' so the books, the moves and the saves keep working. */
const BUNTS={soft:{n:'SOFT',d:'Kill it in front of the plate.'},aim:{n:'DRAG',d:'Bunt it on the run. A head start to first.'},power:{n:'POWER',d:'Punch it. The wall is right there.'}};
const AIMDEG=20; /* aim goes -2..2, each step this many degrees off the pitcher. minus is the third base side */

/* tunables */
const TUNE={tie:.28,kind:{pop:1,chop:1,nub:1,bloop:1,line:1,spin:1,muff:1,snag:1},run:3.25,fld:3.55,thr:10.2,react:.21,pick:.22,startDelay:{soft:.34,aim:.2,power:.28},drag:0,pfollow:.34,cpounce:.14,sfollow:.1,sspd:1.3,srun:.83,sball:.74,sfric:1.8,spow:1.12,spw:.45,win:{w:1.12,hum:[1.55,1.25,1.08],pf:.036,curve:1.5},
 diff:[{st:.105,sr:.095,fr:.12,nm:'ROOKIE'},{st:.08,sr:.07,fr:.05,nm:'VETERAN'},{st:.06,sr:.05,fr:0,nm:'LEGEND'}]};

/* =====================================================================
   THE BOOK. Every pitch and every bunt can be written down per side: what was thrown, where, on what count, in what order;
   what was bunted at, how, how well timed, where it was pointed, and what came of it. The same book is kept on you
   (your V.I.P., after the 2K5 games), on every side in a franchise, and on every player's bunts. Ours.
   ===================================================================== */
const TRK={
 blank(){const p=()=>({heat:0,float:0,hook:0,sink:0,screw:0,change:0,sig:0}),b=()=>({soft:0,aim:0,power:0});return{p:0,pt:p(),pz:[0,0,0,0,0,0,0,0,0,0],ps:[p(),p()],seq:{},pk:0,pstr:0,pball:0,pin:0,grn:0,
  seen:0,vs:{heat:{n:0,w:0},float:{n:0,w:0},hook:{n:0,w:0},sink:{n:0,w:0},screw:{n:0,w:0},change:{n:0,w:0},sig:{n:0,w:0}},bi:0,bo:0,ti:0,to:0,bt:b(),bh:b(),bip:b(),bw:b(),bs:[b(),b()],early:0,late:0,perf:0,aim:[0,0,0,0,0],fp:0,fpb:0,go:0,pa:0,sup:0,hr:0}},
 /* which ninth of the zone (0 to 8, top row first, the hitter's side first), or 9 for off the plate */
 cell(G,x,y){const Z=G.zone;if(Math.abs(x)>Z.x||y<Z.y0||y>Z.y1)return 9;const h=(Z.y1-Z.y0)/3;return(y>Z.y1-h?0:y<Z.y0+h?2:1)*3+(x<-Z.x/3?0:x>Z.x/3?2:1)},
 /* get(k) gives the book for game side k (0 bats first) or null; pl(id) gives a player's bunt line or null */
 feed(G,e,get,pl){const k=e.e,di=G.t.indexOf(G.def),D=get(di),O=get(1-di),T=G._tk||(G._tk={});
  if(k==='newpa'){G._tk={};if(O)O.pa++}
  else if(k==='resume'){}
  else if(k==='release'){const c=TRK.cell(G,e.ax,e.ay),s1=Math.min(1,e.cnt[1]);if(D){D.p++;D.pt[e.type]=(D.pt[e.type]||0)+1;D.ps[s1][e.type]=(D.ps[s1][e.type]||0)+1;D.pz[c]++;if(e.rel>=.82&&e.rel<=.94)D.grn++;if(T.prev){const q=T.prev+'>'+e.type;D.seq[q]=(D.seq[q]||0)+1}}
   if(O){O.seen++;(O.vs[e.type]||(O.vs[e.type]={n:0,w:0})).n++;if(e.cnt[0]===0&&e.cnt[1]===0)O.fp++}T.prev=e.type;T.type=e.type}
  else if(k==='bunt'){if(O){O.bt[e.type]++;O.bs[Math.min(1,e.cnt[1])][e.type]++;O.aim[clamp(Math.round(e.aim)+2,0,4)]++;if(e.inz)O.bi++;else O.bo++;if(e.first)O.fpb++;if(e.sup)O.sup++;if(e.perfect)O.perf++;else if(e.dt<0)O.early++;else O.late++;
    if(e.whiff){O.bw[e.type]++;if(T.type&&O.vs[T.type])O.vs[T.type].w++}else O.bip[e.type]++}if(D&&!e.whiff)D.pin++;T.bt=e.type;T.ch=e.ch;if(pl){const q=pl(e.ch);if(q)q[e.type]=(q[e.type]||0)+1}}
  else if(k==='strike'){if(D)D.pstr++;if(O&&e.how!=='whiff'){if(e.how==='look')O.ti++;if(T.type&&O.vs[T.type])O.vs[T.type].w++}}
  else if(k==='ball'){if(D)D.pball++;if(O)O.to++}
  else if(k==='k'){if(D)D.pk++}
  else if(k==='hr'){if(O)O.hr++}
  else if(k==='stretch'){if(O)O.go++}
  else if(k==='playend'){if(e.safe&&e.clean&&T.bt){if(O)O.bh[T.bt]++;if(pl&&T.ch){const q=pl(T.ch);if(q)q['h'+T.bt]=(q['h'+T.bt]||0)+1}}}},
 /* a book turned into the style a CPU side plays with */
 style(b){if(!b)return null;const st={},n=b.bt.soft+b.bt.aim+b.bt.power,t=PKEYS.reduce((x,k)=>x+(b.pt[k]||0),0);if(b.p<30&&n<30)return null;
  if(b.p>=30&&t){/* against what an ordinary CPU arm throws */const base={heat:.3,float:.16,hook:.2,sink:.12,screw:.12,change:.1};st.pm={};for(const k of PKEYS)st.pm[k]=clamp((b.pt[k]||0)/t/base[k],.25,3);const hi=b.pz[0]+b.pz[1]+b.pz[2],lo=b.pz[6]+b.pz[7]+b.pz[8];st.hi=clamp((hi-lo)/Math.max(1,hi+lo),-.3,.3);st.inz=clamp(1-b.pz[9]/b.p-.66,-.06,.06)}
  if(n>=30)st.bm={soft:b.bt.soft/n/.35,aim:b.bt.aim/n/.3,power:b.bt.power/n/.35};return st}
};
class Game{
 constructor(o){
  this.arena=typeof o.arena==='string'?ARX[o.arena]:o.arena;this.innings=o.innings||7;this.diff=o.diff===undefined?1:o.diff;
  this.t=o.teams.map(t=>({name:t.name,short:t.short||t.name,col:t.col||'#fff',human:!!t.human,style:t.style||null,roster:t.roster.map(c=>typeof c==='string'?CHX[c]:c),runs:0,hits:0,bat:0,hype:0,line:[],box:{}}));
  this.t.forEach(t=>{t.roster.forEach(c=>t.box[c.id]={ab:0,h:0,r:0,hr:0,k:0,bb:0});/* a line for everyone who pitches; t.pit is whoever is on the hill now */t.start=t.roster[0];/* PITCHERS BAT (ours, forty-first pass; Will: "pitchers need to bat too"). The order is set once, the four hitters and then whoever started on the hill, and a change of pitcher does not move anybody in it. */t.order=t.roster.slice(1).concat(t.roster[0]);t.pits={};t.pit=t.pits[t.start.id]={k:0,p:0,h:0,r:0,bb:0};t.relief=0});
  /* arms (ours, twentieth pass): how many each has thrown today, and what they carried in from the last few days */
  this.pc={};this.tired0=Object.assign({},o.tired||{});this.tiredSaid={};
  this.inning=1;this.half=0;this.outs=0;this.balls=0;this.strikes=0;this.onBase=[null,null,null,null];
  this.ev=[];this.time=0;this.pt=0;this.phase='';this.ball={x:0,y:1,z:0,vx:0,vy:0,vz:0,st:'held',vis:true};
  this.aim={x:0,y:.8};this.ptype='heat';this.lastPt={};this.asks=0;this.xs=0;this.batAim=0;this.superOn=false;this.lastT=.7;this.over=false;this.pitches=0;
  this.noTie=!!o.noTie;this.vip=o.vip||null;this.assist=o.assist===undefined?true:o.assist;this.solo=o.fielders==='solo';this.days=Object.assign({},o.days||{});this.fire={};this.streak={};this.ks={};this._st={};this.tix={};this.t.forEach((t,i)=>t.roster.forEach(c=>this.tix[c.id]=i));this.recounted={};this.cond=null;this.zone=ZONE;
  this.startHalf(true);
 }
 /* today's numbers: a good or bad day moves them, and so does being on fire */
 st(c){const d0=this.days[c.id]||0,qk=QK(c),d=qk==='yep'&&d0<0?0:d0,f=this.fire[c.id]?1:0,ti=this.tix[c.id]||0,
   sit=(qk==='back'&&this.t[ti].runs<this.t[1-ti].runs?1:0)+(qk==='late'&&this.inning>=5?2:0)+(qk==='two'&&this.outs===2?4:0)+(qk==='debt'&&(this.onBase[1]||this.onBase[2]||this.onBase[3])?8:0),k=d*2+f+sit*8;
  let e=this._st[c.id];if(!e||e.k!==k){e=this._st[c.id]={k};const all=(sit&1?.12:0)+(sit&2?.12:0)+(sit&4?.14:0);const dv=DEVMOD[c.id];for(const n in c.st)e[n]=clamp(c.st[n]+(dv?dv[n]||0:0)+d*.13+f*.2+all,0,1.25);
   if(sit&8)e.pop=Math.min(1.3,e.pop+.18);if(qk==='big'||qk==='idiot')e.pop=Math.min(1.3,e.pop+.15);if(qk==='idiot')e.touch=Math.max(0,e.touch-.15)}return e}
 zoneFor(c){const k=QK(c);return k==='tiny'?{x:.2,y0:.3,y1:.68}:k==='big'?{x:.36,y0:.45,y1:1.25}:k==='idiot'?{x:.33,y0:.5,y1:1.2}:ZONE}
 sigCost(){return QK(this.pitcher())==='ship'?20:30}
 /* SLUGFEST RULE: reach safely twice running and you catch fire; get put out and it is gone. Pitchers: two strikeouts running, gone when a run scores. */
 reach(c){const n=this.streak[c.id]=(this.streak[c.id]||0)+1;this.ks[this.pitcher().id]=0;if(n>=2&&!this.fire[c.id]){this.fire[c.id]=true;this.emit('fire',{ch:c})}}
 fail(c){this.streak[c.id]=0;if(this.fire[c.id]){delete this.fire[c.id];this.emit('fireout',{ch:c})}}
 get off(){return this.t[this.half]} get def(){return this.t[1-this.half]}
 emit(e,d){const o=d||{};o.e=e;this.ev.push(o);return o}
 go(p){this.phase=p;this.pt=0}
 /* when a hitter faces their own opposite, everything either side earns counts half again */
 rivals(){const b=this.batter,p=this.fld&&this.pitcher&&this.pitcher();return !!(b&&p&&b.opp===p.id)}
 addHype(t,n){if(n>0&&this.rivals())n=Math.round(n*1.5);t.hype=clamp(t.hype+n,0,100)}

 /* ---------- setting the field ---------- */
 startHalf(first){
  this.outs=0;this.onBase=[null,null,null,null];this.off.line[this.inning-1]=0;this.hs={r:0,h:0,k:0,c:{}};this.rally=0;this.cond=first?null:(this.nextCond||null);
  if(!first&&!this.def.human)this.cpuRelief();this.setDefense();
  this.runners=[];this.newPA(first);
  if(!first)this.emit('side',{inning:this.inning,half:this.half});
 }
 /* 0 a fresh arm, 1 a spent one. A big arm lasts longer. */
 arm(c){const n=(this.pc[c.id]||0)+(this.tired0[c.id]||0),cap=46+this.st(c).arm*22;return clamp((n-cap*.6)/(cap*.8),0,1)}
 /* bring a hitter in to pitch; the pitcher takes that place in the order. Only by the side in the field, between pitches. */
 changePitcher(ti,id){const T=this.t[ti],i=T.roster.findIndex(c=>c.id===id);if(T!==this.def||i<1||(this.phase!=='select'&&this.phase!=='intro'&&this.phase!=='switch'))return false;
  const old=T.roster[0];T.roster[0]=T.roster[i];T.roster[i]=old;T.pit=T.pits[id]||(T.pits[id]={k:0,p:0,h:0,r:0,bb:0});T.relief++;
  if(this.phase!=='switch'){this.setDefense();this.ball.st='held';this.holder=0;this.placeBallOnPitcher();if(this.def.human){this.ptype=repOf(this.pitcher())[0]}}
  this.emit('pchange',{ch:T.roster[0],old});return true}
 cpuRelief(){const T=this.def,P=T.roster[0];if(T.relief||this.arm(P)<.7)return;const sc=c=>this.st(c).arm*1.2+this.st(c).touch-this.arm(c)*2,best=T.roster.slice(1).sort((a,b)=>sc(b)-sc(a))[0];if(best&&sc(best)>sc(P)-.15){const ph=this.phase;this.phase='switch';this.changePitcher(this.t.indexOf(T),best.id);this.phase=ph}}
 setDefense(){
  const d=this.def.roster,hit=d.slice(1).slice();
  /* who stands where: the quickest takes second, the sturdiest catches */
  const take=fn=>{let b=0;hit.forEach((c,i)=>{if(fn(c)>fn(hit[b]))b=i});return hit.splice(b,1)[0]};
  const s2=take(c=>c.st.wheels),ca=take(c=>c.hp),f1=take(c=>c.sc),f3=hit[0];
  const mk=(ch,role,x,z,cov)=>({ch,role,x,z,hx:x,hz:z,tx:x,tz:z,spd:TUNE.fld*(.86+.3*this.st(ch).wheels)*(QK(ch)==='roads'?1.1:1),react:0,has:false,cov,act:null,anim:'ready',at:0,face:0});
  /* JUST THE PITCHER: how it was played by two kids. The pitcher is the whole defense. No throws: field it and run it to the base or the runner. */
  if(this.solo){this.fld=[mk(d[0],'P',MOUND.x,MOUND.z,-1)];this.wall=[ca,f1,s2,f3]}else
  this.fld=[mk(d[0],'P',MOUND.x,MOUND.z,-1),mk(ca,'C',.56,1.1,0),mk(f1,'1B',BD-.75,-BD-.2,1),mk(s2,'2B',.8,-2*BD-1.5,2),mk(f3,'3B',-BD+.75,-BD-.2,3)];
 }
 newPA(){
  this.balls=0;this.strikes=0;this.batter=this.off.order[this.off.bat%this.off.order.length];this.superOn=false;this.batAim=0;this.zone=this.zoneFor(this.batter);this.fouled=false;this.pcount=0;this.xs=0;this.asks=0;
  if(QK(this.batter)==='unsure')this.days[this.batter.id]=RND()<.5?1:-1;
  /* four hitters, three bases: if the man due up is still standing on one, his lantern ghost holds the base for him */
  for(let i=1;i<=3;i++){const c=this.onBase[i];if(c&&c.id===this.batter.id){this.onBase[i]=Object.assign(Object.create(c),{ghost:true});this.emit('ghost',{ch:c,b:i})}}
  this.fld.forEach(f=>{f.x=f.hx;f.z=f.hz;f.tx=f.hx;f.tz=f.hz;f.has=false;f.act=null;f.anim='ready';f.react=0});
  this.runners=[];for(let b=3;b>=1;b--)if(this.onBase[b])this.runners.push({ch:this.onBase[b],origin:b,from:b,f:0,target:b,st:'on',delay:0});
  this.runners.push({ch:this.batter,origin:0,from:0,f:0,target:0,st:'box',isBatter:true,delay:0});
  this.ball.st='held';this.holder=0;this.ball.vis=true;this.placeBallOnPitcher();
  if(this.def.human){this.aim.x=0;this.aim.y=(this.zone.y0+this.zone.y1)/2;this.ptype=repOf(this.pitcher())[0]}
  this.emit('newpa',{ch:this.batter});this.go('intro');this.cpuWait=rnd(.5,1.1);
 }
 placeBallOnPitcher(){const p=this.fld[0];this.ball.x=p.x+.2;this.ball.y=1.05*p.ch.sc;this.ball.z=p.z+.15}
 pitcher(){return this.fld[0].ch}

 /* ---------- the pitcher's side ---------- */
 sigOK(){return this.def.hype>=this.sigCost()||!!this.fire[this.pitcher().id]}
 setPitch(k){if(this.phase!=='select'&&this.phase!=='intro')return;if(k==='sig'?!this.sigOK():!(PITCH[k]&&repOf(this.pitcher()).indexOf(k)>=0))return;this.ptype=k}
 setAim(x,y){this.aim.x=clamp(x,-.62,.62);this.aim.y=clamp(y,.2,1.42)}
 startWindup(){if(this.phase!=='select')return;const p=this.fld[0];p.anim='windup';p.at=0;this.meter=0;this.go('windup');
  this.pdef=this.ptype==='sig'?sigOf(p.ch):PITCH[this.ptype];if(this.ptype==='sig'&&!this.fire[p.ch.id])this.addHype(this.def,-this.sigCost());
  this.emit('windup',{ch:p.ch,type:this.ptype,name:this.pdef.n})}
 release(){if(this.phase!=='windup'||this.pt<.18)return;this.rel=this.meter;const p=this.fld[0];p.anim='deliver';p.at=0;this.go('delivery')}
 /* The CPU on the hill. A side can have a style (its GM's, or yours when your games are simmed), and on VETERAN and LEGEND it has read the book on you:
    it throws more of whatever gets you out, goes off the plate if you chase, and comes in if you take strikes. */
 cpuPitch(){
  const s=this.strikes,b=this.balls,sty=this.def.style,V=this.off.human&&this.diff>0&&this.vip&&this.vip.seen>=40?this.vip:null,w={};repOf(this.pitcher()).forEach((q,i)=>w[q]=[.44,.3,.26][i]);
  if(sty&&sty.pm)for(const k in w)w[k]*=sty.pm[k]||1;let zadj=sty?sty.inz||0:0;
  if(V){let tn=0,tw=0;for(const k in w)if(V.vs[k]){tn+=V.vs[k].n;tw+=V.vs[k].w}const av=tw/Math.max(1,tn);for(const k in w)if(V.vs[k]&&V.vs[k].n>=10)w[k]*=clamp(1+(V.vs[k].w/V.vs[k].n-av)*1.6,.6,1.6);
   const ch=V.bo/Math.max(1,V.bo+V.to),tk=V.ti/Math.max(1,V.ti+V.bi);zadj+=clamp(-(ch-.25)*.5,-.15,.1)+(tk>.35?.1:0)}
  let r=0;for(const q in w)r+=w[q];r*=RND();let k='heat';for(const q in w){k=q;r-=w[q];if(r<=0)break}
  if(this.sigOK()&&RND()<(s===1?.5:.16))k='sig';
  this.ptype=k;
  const inz=RND()<clamp((b>=2?.86:s===1?.5:.66)+zadj,.2,.95),sx=RND()<.5?-1:1,sy=RND()<.5+(sty?(sty.hi||0)*.3:0)?1:-1;
  const Z=this.zone,cy=(Z.y0+Z.y1)/2,hy=(Z.y1-Z.y0)/2;
  /* a pitcher who knows the hitter goes where they are cold */
  const cold=inz&&RND()<[.15,.45,.7][this.def.human?1:this.diff]?hotCold(this.batter).map((v,i)=>v<0?i:-1).filter(i=>i>=0):[];
  if(cold.length){const q=cellXY(Z,pick(cold));this.setAim(q.x+rnd(-.03,.03),q.y+rnd(-.03,.03))}
  else if(inz)this.setAim(sx*rnd(.05,Z.x-.05),cy+sy*rnd(.02,hy-.05));
  else if(RND()<.5)this.setAim(sx*(Z.x+rnd(.06,.2)),cy+sy*rnd(0,hy-.05));else this.setAim(sx*rnd(0,Z.x-.05),sy>0?Z.y1+rnd(.07,.2):Z.y0-rnd(.07,.2));
  this.cpuRel=clamp(.88+gauss()*(.09-.02*this.diff),.5,1.05);
 }
 launch(){
  const p=this.fld[0],pd=this.pdef,m=this.rel,fat=this.arm(p.ch),/* a tired arm: a smaller green, less on it, and it goes where it likes */e=clamp(Math.abs(m-.88)/(.5*(1-.4*fat)),0,1),over=m>.97;
  const ctl=(this.st(p.ch).touch+this.st(p.ch).arm)/2,er=(.035+e*.3+(over?.12:0))*(1.3-.55*ctl)*(QK(this.batter)==='flirt'?1.35:1)*(1+.7*fat);this.pcount++;this.pc[p.ch.id]=(this.pc[p.ch.id]||0)+1;const ak=AK(p.ch);let erk=1,tk=1;
  if(ak==='copy'){if(this.lastPt[p.ch.id]===this.ptype){erk=.5;this.emit('perk',{k:'copy',ch:p.ch})}}else if(ak==='broken'){erk=1.3;tk=.94}else if(ak==='gas'){if(this.ptype==='heat'){tk=.93;this.pc[p.ch.id]+=.5}}else if(ak==='ask')erk=Math.pow(.8,Math.min(3,this.asks||0));
  this.lastPt[p.ch.id]=this.ptype;
  if(fat>=.5&&!this.tiredSaid[p.ch.id]){this.tiredSaid[p.ch.id]=1;this.emit('tired',{ch:p.ch,n:this.pc[p.ch.id]})}
  this.F={x:this.aim.x+gauss()*er*erk,y:clamp(this.aim.y+gauss()*er*erk,.08,1.75)};
  this.T=pd.T/(.80+.24*Math.min(m,1))/(.92+.16*this.st(p.ch).arm)*(1+.1*fat)*tk;
  this.S={x:.22,y:1.5*p.ch.sc,z:p.z+.75};this.u=0;this.sigk=pd.k||'';this.ph=rnd(6.28);this.bunted=false;this.pitches++;this.def.pit.p++;
  this.painted=e<.08&&!over;this.lastStrike='';
  this.ball.st='pitch';this.holder=-1;this.plan=null;
  this.emit('release',{ax:this.aim.x,ay:this.aim.y,cnt:[this.balls,this.strikes],rel:this.rel,name:pd.n,type:this.ptype,sig:this.sigk,painted:this.painted,over,T:this.T});
  if(!this.off.human)this.cpuBatPlan();
  this.go('flight');
 }
 pitchPos(u,o){
  const S=this.S,F=this.F,pd=this.pdef,k=this.sigk,uu=Math.min(u,1);let x,y,z=lerp(S.z,0,u),w=u;
  if(k==='zoom'){w=u<.5?u*.5:.25+(u-.5)*1.5;z=lerp(S.z,0,w)}
  /* Zeke's SHIP IT crashes on the way: it gets most of the way, hangs there while it thinks about it, and then arrives all at once */
  if(k==='crash'){w=u<.4?u*1.3:u<.62?.52+Math.sin((u-.4)*60)*.004:.52+(u-.62)/.38*.48;if(u>1)w=u;z=lerp(S.z,0,w)}
  x=lerp(S.x,F.x-pd.brk,w)+pd.brk*Math.pow(Math.min(w,1),3);
  y=lerp(S.y,F.y,w)+pd.arc*4*uu*(1-uu);
  if(k==='yank')x+=.34*Math.sin(6.2832*uu)*(1-uu*.3);
  /* Corbin's is blown in: one long sweep out wide and back */
  if(k==='kiss')x+=.36*Math.sin(Math.PI*uu)*(Math.cos(this.ph)<0?-1:1);
  if(k==='wobble'||k==='smoke')x+=.11*Math.sin(uu*19+this.ph)*(1-uu),y+=.06*Math.sin(uu*13+this.ph*2)*(1-uu);
  if(k==='sinker')y+=.42*(1-Math.pow(uu,5))-.42*(1-uu);else if(pd.mv==='drop')y+=.3*(uu-Math.pow(uu,5));
  if(u>1)y=F.y-(u-1)*.5;
  o.x=x;o.y=Math.max(.06,y);o.z=z;return o}

 /* ---------- the hitter's side ---------- */
 inZone(x,y,m){m=m||0;const Z=this.zone;return Math.abs(x)<=Z.x+m&&y>=Z.y0-m&&y<=Z.y1+m}
 cpuBatPlan(){
  const D=TUNE.diff[this.def.human?this.diff:1],b=this.batter,F=this.F,sig=this.ptype==='sig'&&QK(b)!=='deaf';const st=this.st(b);
  /* the book on you, again: if this is the pitch you nearly always throw on this count they are sitting on it, and if it is where you live they see it better */
  const V=this.def.human&&this.diff>0&&this.vip&&this.vip.p>=40?this.vip:null;let sit=1,see=1;
  if(V){const ps=V.ps[Math.min(1,this.strikes)];let tot=0;for(const q of PALL)tot+=ps[q]||0;if(tot>=12&&(ps[this.ptype]||0)/tot>.5)sit=.86;if(V.pz[TRK.cell(this,this.aim.x,this.aim.y)]/V.p>.22)see=.8}
  const rx=F.x+gauss()*D.sr*see*(sig?1.5:1),ry=F.y+gauss()*D.sr*see*(sig?1.5:1);
  if(!this.inZone(rx,ry,this.strikes?.07:.02)){this.plan=null;return}
  const on3=this.onBase[3],on=this.onBase[1]||this.onBase[2]||on3;
  let ws=.34+.3*st.touch,wa=.34+.2*st.touch,wp=.16+.5*st.pop;if(on3&&this.outs<2)ws+=.5;if(!on&&this.outs===2)wp+=.3;if(this.off.runs<this.def.runs-2)wp+=.2;{const sb=this.off.style;if(sb&&sb.bm){ws*=sb.bm.soft||1;wa*=sb.bm.aim||1;wp*=sb.bm.power||1}}
  let r=RND()*(ws+wa+wp),type=r<ws?'soft':r<ws+wa?'aim':'power';
  let aim=type==='soft'?pick([-2,-2,-1,1,2,2,0]):type==='aim'?pick([-2,-1,-1,1,1,2]):pick([-1,0,0,1,-2,2]);
  if(this.solo&&type!=='power')aim=pick(type==='soft'?[-2,-2,-1,-1,1]:[-2,-2,-1,2]);
  if(this.onBase[3]&&type!=='power')aim=pick([1,2,2]);
  this.batAim=aim;
  if(this.off.hype>=100&&RND()<.7&&!this.superOn){this.superOn=true;this.xs=1;this.emit('super',{ch:this.batter})}
  const sd=D.st*sit*(1+1.1*Math.abs(this.T-this.lastT)+(sig?.55:0))*(1.12-.3*st.touch);
  this.plan={type,u:1+gauss()*sd/this.T};
 }
 /* the bunt. type: soft | aim | power. Works out what the bat did to the ball. */
 bunt(type){
  if(this.phase!=='flight'||this.bunted||this.u>1.16)return null;this.bunted=true;
  const b=this.batter,F=this.F,st=this.st(b),sup=this.superOn,dt=(this.u-1)*this.T;
  /* THE TIMING WINDOW, LOOSENED (twenty-eighth pass). Will: "it just felt like a lot of duds, not a lot of connections ... loosen the timing window a little bit for bunts." A first increment, all in TUNE.win:
     w: every window a little wider. hum: wider again for a person, by level. pf: the perfect window. curve: how fast a bunt goes bad as it gets off time (1 was a straight line; higher forgives the small misses). */
  const W=TUNE.win,easy=this.off.human?W.hum[this.diff]:1,k=W.w*(sup?2:1)*easy*(this.fire[b.id]?1.25:1)*(this.strikes>0&&QK(this.pitcher())==='squeeze'?.85:1)*(this.pcount===1&&QK(b)==='fore'?1.2:1),pw=W.pf*k*(this.solo&&type==='power'?TUNE.spw:1),ww=(type==='power'?(this.solo?.1:.125):type==='aim'?.135:.165)*k;
  const dx=Math.max(0,Math.abs(F.x)-this.zone.x),dy=Math.max(0,this.zone.y0-F.y,F.y-this.zone.y1),loc=hyp(dx,dy),ad=Math.abs(dt);
  const res={type,dt,ww,pw,loc,perfect:false,q:0,whiff:false,sup,ch:b.id,cnt:[this.balls,this.strikes],aim:this.batAim,inz:loc<.001,first:this.pcount===1};
  this.bat={type,t:this.time};
  if(sup){this.superOn=false;this.off.hype=0}
  if(ad>ww||loc>.3){res.whiff=true;this.emit('bunt',res);return res}
  const tq=1-Math.pow(ad/ww,W.curve);res.perfect=ad<=pw&&loc<.04;
  const hz=loc<.001?hotCold(b)[TRK.cell(this,F.x,F.y)]||0:0;res.hz=hz;
  const q=res.q=clamp((res.perfect?1:tq*.9)*(1-loc*2.4)*(.72+.28*st.touch)*(hz>0?1.14:hz<0?.84:1),0,1);
  /* Will: "way too many hits are just line drives back to the pitcher." Nobody bunts it straight back on purpose. With the aim in the middle the ball goes with the pitch:
     an inside one is pulled, an outside one pushed, and one down the pipe goes a little to one side or the other. With the aim set, the pitch still nudges it. */
  const lx=clamp(F.x/this.zone.x,-1.3,1.3),side=type==='aim'?1:Math.abs(lx)>.08?Math.sign(lx):(RND()<.5?-1:1),spray=this.batAim===0?side*(8+Math.abs(lx)*11):lx*5;
  let dir=this.batAim*AIMDEG+dt*230+spray,sp,la,kind=type==='soft'?'roll':type==='aim'?'place':'drive',chop=0,spin=0;
  if(tq<.22&&RND()<.55){/* fouled back: mostly a tip into the dirt behind the plate, now and then a pop the catcher can get under */const up=RND()<.28;dir=180+rnd(-50,50);sp=up?rnd(3,5):rnd(4,7);la=up?rnd(40,62):rnd(-12,6);kind='back'}
  else if(type==='soft'){dir+=gauss()*8*(1.3-q);sp=1.7+rnd(1.2)+(1-q)*1.8;la=rnd(4,16)}
  else if(type==='aim'){/* dragged along with him: quicker than the soft one, nothing like the power one, and toward first unless he points it elsewhere */dir+=gauss()*5*(1.35-q)*(QK(b)==='yep'?.4:1);sp=4.4+.8*st.pop+rnd(.8)+(1-q)*1.0;la=rnd(2,9)}
  else{dir+=gauss()*(this.solo?13:8.5)*(1.4-q);sp=6.0+3.0*st.pop+1.8*q+(res.perfect?.8:0);
   /* a power bunt that is not perfect is mostly on the floor now, not on a line at somebody's chest */la=res.perfect?rnd(19,29):(F.y-.8)*30+rnd(-15,13);if(this.arena.ceil>50&&res.perfect)la+=9}
  if(sup){sp*=type==='power'?1.2:1.08;if(type==='power')la=clamp(la,18,this.arena.ceil>50?40:27)}
  if(this.solo)sp*=type==='power'&&res.perfect?TUNE.spow:TUNE.sball;
  la=clamp(la,-6,58);
  /* What the bat did to it (ours, eighteenth pass). Where the pitch was and how well it was timed decide whether it is the bunt that was meant or one of these:
     POP UP (got under it), CHOPPER (beat into the floor, comes up high), LINER, BLOOPER (over the infield), NUBBER (off the end), DEAD FISH (stops where it lands), SPINNER (rolls in a curve). */
  if(kind!=='back'&&!sup){const Z=this.zone,hi=clamp((F.y-(Z.y0+Z.y1)/2)/((Z.y1-Z.y0)/2),-1.7,1.7),K=TUNE.kind,r=RND(),off=Math.abs(F.x)>Z.x;
   const pPop=res.perfect?0:clamp(((type==='soft'?.03:type==='aim'?.08:.08)+Math.max(0,hi)*.13+(1-q)*.08)*K.pop,0,.45),
    pChop=res.perfect?0:clamp(((type==='soft'?.01:.035)+Math.max(0,-hi)*.16)*K.chop,0,.4),
    pNub=clamp(((off?.3:0)+(tq<.4?.16:.02))*K.nub,0,.5),
    pBloop=type==='power'&&!res.perfect?clamp((.06+(tq<.7?.12:0))*K.bloop,0,.4):0,
    pLine=type==='aim'?clamp((res.perfect?.12:0)*K.line,0,.6):type==='power'&&q>.8?.1*K.line:0,
    pSpin=type!=='power'&&!res.perfect?clamp((.05+Math.min(1,ad/ww)*.16)*K.spin,0,.3):0;
   let a=pPop;if(r<a){kind='pop';la=rnd(60,76);sp=rnd(4.6,6.3)*(.9+.2*st.pop);dir+=gauss()*24}
   else if(r<(a+=pChop)){kind='chop';la=-rnd(26,40);sp=Math.max(sp,rnd(5.6,7.2));chop=1}
   else if(r<(a+=pNub)){kind='nub';sp=rnd(1.1,1.9);la=rnd(2,9);dir+=(dt>0?1:-1)*rnd(14,34)}
   else if(r<(a+=pBloop)){kind='bloop';la=rnd(23,30);sp=rnd(7.0,8.0)*(.92+.16*st.pop);dir+=gauss()*12}
   else if(r<(a+=pLine)){kind='line';la=rnd(9,15);sp+=1.1}
   else if(r<(a+=pSpin)){kind='spin';spin=(dt>0?1:-1)*rnd(1.1,2.1)}
   else if(type==='soft'&&res.perfect){kind='fish';chop=-1}}
  res.kind=kind;res.dir=dir;res.sp=sp;res.la=la;
  const B=this.ball,c=Math.cos(la*DEG);B.x=clamp(F.x*.6,-.3,.3);B.y=clamp(F.y,.4,1.2);B.z=-.3;
  B.vx=Math.sin(dir*DEG)*sp*c;B.vz=-Math.cos(dir*DEG)*sp*c;B.vy=sp*Math.sin(la*DEG)+(la<0?0:.3);B.vis=true;B.chop=chop>0?1:0;B.fish=chop<0?1:0;B.spin=spin;
  this.emit('bunt',res);this.startLive(res);return res;
 }
 /* Will: "A player who gets a super should get an extra strike. (So three then out.)" It lasts the rest of that trip to the plate. */
 smax(){return 2+(this.xs||0)}
 useSuper(){if((this.phase==='select'||this.phase==='intro'||this.phase==='windup')&&this.off.hype>=100&&!this.superOn){this.superOn=true;this.xs=1;this.emit('super',{ch:this.batter});return true}return false}

 /* ---------- between pitches ---------- */
 callPitch(){
  const F=this.F;
  if(!this.bunted){this.asks=(this.asks||0)+1;if(AK(this.pitcher())==='ask'&&this.asks<=3)this.emit('perk',{k:'ask',ch:this.pitcher(),n:this.asks})}
  if(this.bunted){this.strike('whiff')}
  else if(this.inZone(F.x,F.y,.035))this.strike('look');
  else if(F.x<-.63&&F.y>.25&&F.y<1.75*this.batter.sc+.1){this.walk(true);return}
  else{if((Math.abs(F.x)>.68||F.y<.1||F.y>1.72)&&(this.onBase[1]||this.onBase[2]||this.onBase[3])&&this.wild())return;this.balls++;this.addHype(this.off,6);this.emit('ball',{balls:this.balls});
   if(this.balls>=3){this.walk();return}}
  this.lastT=this.T;
  if(this.phase==='flight')this.go('call');
 }
 strike(how){this.lastStrike=how;
  if(this.strikes>=1&&QK(this.batter)==='recount'&&!this.recounted[this.batter.id]){this.recounted[this.batter.id]=true;this.strikes=0;this.balls=0;this.emit('recount',{ch:this.batter});return false}
  this.strikes++;this.addHype(this.def,how==='look'?10:8);this.emit('strike',{how,strikes:this.strikes});
  if(this.strikes>=this.smax()){this.box(this.batter).ab++;this.box(this.batter).k++;this.addHype(this.def,14*(QK(this.pitcher())==='content'?2:1));this.emit('k',{ch:this.batter,how,p:this.pitcher()});this.def.pit.k++;this.hs.k++;this.fail(this.batter);{const P=this.pitcher(),n=this.ks[P.id]=(this.ks[P.id]||0)+1;if(n>=2&&!this.fire[P.id]){this.fire[P.id]=true;this.emit('fire',{ch:P,pitcher:true})}}this.out(null,'k');this.result={k:'k'};this.off.bat++;this.dead(2.1);return true}
  return false}
 box(c){return this.off.box[c.id]}
 /* a pitch that gets away with runners on: everybody moves up one. Returns true if that ended the game. */
 wild(){const nb=[null,null,null,null];for(const r of this.runners.slice()){if(r.isBatter)continue;if(r.from>=3){this.score(r.ch);this.runners.splice(this.runners.indexOf(r),1)}else{r.from++;r.origin=r.from;r.target=r.from;nb[r.from]=r.ch}}
  this.onBase=nb;this.emit('wild');this.bank();if(this.half===1&&this.inning>=this.innings&&this.t[1].runs>this.t[0].runs){this.walkoff=true;this.finish();return true}return false}
 walk(hb){
  if(hb){this.emit('hbp',{ch:this.batter});this.addHype(this.off,20)}else{this.box(this.batter).bb++;this.def.pit.bb++;this.emit('walk',{ch:this.batter})}this.reach(this.batter);
  /* forced runners move up */
  let b=1,carry=this.batter;while(carry&&b<=3){const n=this.onBase[b];this.onBase[b]=carry;carry=n;b++}
  if(carry){this.score(carry)}
  this.runners=[];this.result={k:'walk',hb:!!hb};this.off.bat++;this.dead(1.8,true)}
 credit(c,n){this.hs.c[c.id]=(this.hs.c[c.id]||0)+n}
 score(ch){this.pending=(this.pending||0)+1;this.box(ch).r++;this.credit(ch,1.5);this.emit('score',{ch});const P=this.pitcher();this.ks[P.id]=0;if(this.fire[P.id]){delete this.fire[P.id];this.emit('fireout',{ch:P,pitcher:true})}}
 out(r,how,b){this.outs++;this.rally=0;if(r)r.st='out';this.emit('out',{ch:r?r.ch:this.batter,how,b,outs:this.outs});
  if(this.outs>=3&&(how==='force'||(how==='base'&&b===1)||how==='fly'||how==='k'))this.nullify=true}
 dead(t,keepBat){this.deadT=t;this.go('dead');this.ball.st='dead'}
 bank(){const o=this.off;let n=this.nullify?0:(this.pending||0);this.pending=0;this.nullify=false;if(n){o.runs+=n;o.line[this.inning-1]+=n;this.addHype(o,22*n);this.def.pit.r+=n;this.hs.r+=n}return n}
 afterDead(){
  const n=this.bank();
  /* walk-off */
  if(this.half===1&&this.inning>=this.innings&&this.t[1].runs>this.t[0].runs){this.walkoff=this.outs<3&&n>0;return this.finish()}
  if(this.outs>=3){
   /* what just happened, for the break: who starred at the plate, who the pitcher was, who is left standing on base */
   const hs=this.hs,ids=Object.keys(hs.c).sort((a,b)=>hs.c[b]-hs.c[a]),sum={bat:this.half,inn:this.inning,r:hs.r,h:hs.h,k:hs.k,lob:this.onBase.filter(Boolean).length,hero:ids.length?CHX[ids[0]]:null,pitcher:this.pitcher(),last:this.batter};this.brk=sum;this.nextCond=RND()<.3?pick(CONDS[this.arena.id]):null;sum.cond=this.nextCond;
   if(this.half===0){if(this.inning>=this.innings&&this.t[1].runs>this.t[0].runs)return this.finish();this.half=1}
   else{if(this.inning>=this.innings&&this.t[0].runs!==this.t[1].runs)return this.finish();if(this.inning>=this.innings+(this.noTie?40:5))return this.finish();this.half=0;this.inning++}
   this.go('switch');this.emit('switch',{inning:this.inning,half:this.half,sum:sum});return}
  /* a foul that was not the last strike: same hitter, same count, back in the box */
  if(this.result&&this.result.k==='foul')return this.resumePA();
  this.newPA();
 }
 resumePA(){
  this.result=null;this.superOn=false;this.batAim=0;
  this.fld.forEach(f=>{f.x=f.hx;f.z=f.hz;f.tx=f.hx;f.tz=f.hz;f.has=false;f.act=null;f.anim='ready';f.react=0});
  this.runners=[];for(let b=3;b>=1;b--)if(this.onBase[b])this.runners.push({ch:this.onBase[b],origin:b,from:b,f:0,target:b,st:'on',delay:0});
  this.runners.push({ch:this.batter,origin:0,from:0,f:0,target:0,st:'box',isBatter:true,delay:0});
  this.ball.st='held';this.holder=0;this.ball.vis=true;this.placeBallOnPitcher();
  this.emit('resume',{ch:this.batter,balls:this.balls,strikes:this.strikes});this.go('select');this.cpuWait=rnd(.9,1.4);
 }
 finish(){this.over=true;this.go('final');const a=this.t[0].runs,b=this.t[1].runs;this.winner=a===b?-1:a>b?0:1;this.emit('final',{winner:this.winner,walkoff:!!this.walkoff})}

 /* ---------- the ball in play ---------- */
 startLive(res){
  const B=this.ball;B.st='loose';B.grounded=false;B.touched=false;B.fair=null;B.rollT=0;this.live={t:0,res,idle:0,cmd:null,cmdT:0,stretchAsk:false,assign:0,stretchChk:-1,held:0};
  this.pending=0;this.nullify=false;this.result=null;this.outs0=this.outs;
  for(const r of this.runners){r.st='run';if(r.isBatter){r.target=1;r.delay=TUNE.startDelay[res.type];if(res.type==='aim')r.f=TUNE.drag}else{r.target=r.origin+1;r.delay=.12+rnd(.1)}r.held=false;if(QK(this.pitcher())==='charge')r.delay+=.09;r.d0=r.delay}
  const stun=res.sup?.3:0,D=TUNE.diff[this.off.human?this.diff:1];
  for(const f of this.fld){f.react=TUNE.react+(1-this.st(f.ch).glove)*.13+rnd(.06)+stun+(this.def.human?0:D.fr)+(f.role==='P'?(this.solo?TUNE.sfollow:TUNE.pfollow):f.role==='C'?-TUNE.cpounce:0);if(this.solo)f.spd=TUNE.fld*TUNE.sspd*(.86+.3*this.st(f.ch).wheels)*(QK(f.ch)==='roads'?1.1:1);f.act=null;f.has=false;f.anim='ready';f.r0=f.react}
  this.traj=this.predict();this.assign();
  this.go('live');
 }
 /* one step of ball physics. ev=true lets it make calls (foul, home run, double) */
 stepBall(B,dt,ev){
  const A=this.arena,r=.06;B.vy-=9.8*dt;if(this.cond&&this.cond.fan&&B.y>1.7&&B.vy>0)B.vy-=18*dt;B.x+=B.vx*dt;B.y+=B.vy*dt;B.z+=B.vz*dt;
  const fair=(x,z)=>z<.25&&Math.abs(x)<=-z+.35;
  if(B.y>A.ceil-r&&B.vy>0){B.y=A.ceil-r;B.vy*=-.4;B.vx*=.7;B.vz*=.7;if(ev&&!B.grounded){B.grounded=true;if(B.fair===null)B.fair=fair(B.x,B.z);this.emit('ceiling')}}
  /* walls */
  let wall=null;
  if(B.x<-A.hw+r){B.x=-A.hw+r;B.vx=Math.abs(B.vx)*.45;wall='left'}else if(B.x>A.hw-r){B.x=A.hw-r;B.vx=-Math.abs(B.vx)*.45;wall='right'}
  if(B.z<-A.depth+r){if(A.hr==='fence'&&B.y>A.fenceH){if(ev&&!B.grounded&&!B.touched){this.homer('over');return}}else{B.z=-A.depth+r;B.vz=Math.abs(B.vz)*.45;wall='back'}}
  else if(B.z>A.back-r){B.z=A.back-r;B.vz=-Math.abs(B.vz)*.45;wall='behind'}
  if(wall&&ev&&!B.touched){
   const wf=wall==='back'||((wall==='left'||wall==='right')&&B.z<-A.hw+.3);
   /* Will: "The house is in play in the alley level." Off either house, fair, it is just a ball that hit a house: live, and no longer catchable for an out. */
   if(A.sideLive&&wf&&wall!=='back'){if(!B.grounded){B.grounded=true;if(B.fair===null)B.fair=true;this.emit('clank',{n:wall==='left'?'the house':"the neighbour's house",house:1})}}
   else if(!B.grounded){
    if(!wf){this.foul();return}
    if(A.hr==='walls'||wall==='back'){this.homer(wall);return}
    this.grd(wall);return}
   else if(wf&&B.fair){this.grd(wall);return}
  }
  /* furniture */
  for(const o of A.obs){if(B.x>o.x0-r&&B.x<o.x1+r&&B.z>o.z0-r&&B.z<o.z1+r&&B.y<o.h+r){
   const px=B.x-B.vx*dt,pz=B.z-B.vz*dt,py=B.y-B.vy*dt;
   if(py>=o.h+r-.02){B.y=o.h+r;B.vy=Math.abs(B.vy)*.3;B.vx*=.6;B.vz*=.6}
   else if(px<=o.x0-r||px>=o.x1+r){B.x=px;B.vx*=-.4}else{B.z=pz;B.vz*=-.4}
   if(ev&&!B.grounded){B.grounded=true;if(B.fair===null)B.fair=fair(B.x,B.z);if(!B.fair){this.foul();return}this.emit('clank',{n:o.n})}}}
  /* floor */
  if(B.y<r){B.y=r;
   if(ev&&!B.grounded){B.grounded=true;if(B.fair===null)B.fair=fair(B.x,B.z);if(!B.fair){this.foul();return}this.emit('land')}
   if(B.vy<-1.3){if(B.chop){/* a chopper comes up off the floor nearly as hard as it went down */B.chop=0;B.vy=-B.vy*.86;B.vx*=.6;B.vz*=.6}else{B.vy=-B.vy*A.bnc;B.vx*=.78;B.vz*=.78}}else{B.vy=0;const s=hyp(B.vx,B.vz),d=A.fric*(this.solo?TUNE.sfric:1)*(this.cond&&this.cond.fr||1)*(B.fish?1.3:1)*dt;if(s<=d){B.vx=0;B.vz=0}else{B.vx*=(s-d)/s;B.vz*=(s-d)/s}
    if(B.spin){/* english: it rolls in a curve, less as it slows */const a=B.spin*dt,c2=Math.cos(a),s2=Math.sin(a),vx=B.vx;B.vx=vx*c2-B.vz*s2;B.vz=vx*s2+B.vz*c2;B.spin*=Math.max(0,1-1.1*dt)}}}
 }
 predict(){const B=Object.assign({},this.ball),out=[];B.touched=true;for(let i=0;i<270;i++){this.stepBall(B,1/60,false);if(i%3===2)out.push({t:(i+1)/60,x:B.x,y:B.y,z:B.z})}return out}
 foul(){this.emit('foul');this.resetRunners();this.ball.st='dead';{const bt=this.runners.find(r=>r.isBatter);if(bt&&bt.st==='run')bt.st='back'}if(QK(this.batter)==='more'&&!this.fouled){this.fouled=true;this.emit('foulfree',{ch:this.batter});this.result={k:'foul'};this.dead(1.3);return}const o=this.strike('foul');if(!o){this.result={k:'foul'};this.dead(1.3)}}
 resetRunners(){for(const r of this.runners)if(!r.isBatter&&r.st!=='out'){r.from=r.origin;r.f=0;r.st='on';r.target=r.origin}}
 homer(wall){
  const b=this.batter;this.box(b).ab++;this.box(b).h++;this.box(b).hr++;this.off.hits++;
  this.emit('hr',{ch:b,wall,d:hyp(this.ball.x,this.ball.z)});this.def.pit.h++;this.hs.h++;this.credit(b,3);this.reach(b);for(const r of this.runners){if(r.st!=='out'){this.score(r.ch);r.st='scored'}}
  this.onBase=[null,null,null,null];this.addHype(this.off,30);this.off.bat++;this.result={k:'hr'};this.ball.st='gone';this.dead(5.8)}
 grd(wall){
  const b=this.batter;this.box(b).ab++;this.box(b).h++;this.off.hits++;this.emit('grd',{ch:b,wall});this.def.pit.h++;this.hs.h++;this.credit(b,2);this.reach(b);
  const nb=[null,null,null,null];
  for(const r of this.runners){if(r.st==='out')continue;const t=r.origin+2;if(t>=4){this.score(r.ch);r.st='scored'}else{nb[t]=r.ch;r.from=t;r.f=0;r.st='on';r.target=t}}
  this.onBase=nb;this.addHype(this.off,16);this.off.bat++;this.result={k:'grd'};this.dead(2.6)}

 /* who goes for the ball, who covers what */
 assign(){
  const L=this.live,B=this.ball,tr=this.traj,now=L.t;let best=-1,bt=1e9,bx=0,bz=0;
  if(B.st!=='loose'){return}
  this.fld.forEach((f,i)=>{let eta=-1,px,pz;
   for(const s of tr){if(s.t<now)continue;if(s.y>2.0)continue;const d=hyp(s.x-f.x,s.z-f.z)-.4,need=Math.max(0,f.react)+Math.max(0,d)/f.spd;if(need<=s.t-now){eta=s.t-now;px=s.x;pz=s.z;break}}
   if(eta<0){const s=tr[tr.length-1];px=s.x;pz=s.z;eta=Math.max(0,f.react)+hyp(px-f.x,pz-f.z)/f.spd+ (tr[tr.length-1].t>now?0:0)}
   if(eta<bt){bt=eta;best=i;bx=px;bz=pz}});
  L.chaser=best;L.eta=bt;
  const ch=this.fld[best];ch.tx=bx;ch.tz=bz;
  this.fld.forEach((f,i)=>{if(i===best)return;let b=f.cov;if(f.role==='P'){b=this.fld[best].cov;if(b<0)b=-2}
   if(b>=0){const p=cvpos(b);f.tx=p.x;f.tz=p.z}else if(b===-2){f.tx=B.x*.5;f.tz=Math.min(-1.5,B.z*.5-1)}});
 }
 coverOf(b){b&=3;const L=this.live;let c=this.fld.find((f,i)=>f.cov===b&&i!==L.chaser&&!f.has);if(!c){c=this.fld[0];if(c.has||L.chaser===0){c=null;let bd=1e9;const p=bpos(b);for(const f of this.fld){if(f.has)continue;const d=hyp(f.x-p.x,f.z-p.z);if(d<bd){bd=d;c=f}}}}return c}

 /* runner bookkeeping */
 rpos(r,o){o=o||{};const a=bpos(r.from),b=bpos(r.from+1);o.x=lerp(a.x,b.x,r.f);o.z=lerp(a.z,b.z,r.f);return o}
 rspd(r){return TUNE.run*(this.solo?TUNE.srun:1)*(.84+.34*this.st(r.ch).wheels)*(QK(r.ch)==='zoom'&&(r.from>=1||!r.isBatter)?1.1:1)}
 rtime(r){if(r.st!=='run')return 1e9;return Math.max(0,r.delay)+((r.target-r.from)-r.f)*SEG/this.rspd(r)}
 alive(){return this.runners.filter(r=>r.st==='run'||r.st==='on')}
 /* does this runner HAVE to go? someone behind is taking the base he would go back to */
 forced(r){const b=r.target-1;if(b<1)return true;
  for(const t of this.runners){if(t===r||t.st==='out'||t.st==='scored')continue;
   if(t.st==='on'&&t.from===b)return true;
   if(t.st==='run'&&t.target===b&&t.origin<r.origin){if(t.isBatter||t.from===b||this.forced(t))return true}}
  return false}
 holdBack(r){r.target--;r.held=true;if(r.from===r.target&&r.f===0)r.st='on';
  for(const t of this.runners){if(t!==r&&t.st==='run'&&t.target===r.target&&t.origin<r.origin&&t.from<t.target)this.holdBack(t)}}
 /* a fielder with the ball steps on a base */
 tagBase(b,f){
  let did=false;
  for(const r of this.runners.slice()){if(r.st!=='run'||r.target!==b||r.from>=b)continue;
   const gap=((b-r.from)-r.f)*SEG;
   if(QK(r.ch)==='house'&&gap<.8){this.emit('house',{ch:r.ch});continue}
   /* Will: "sometimes they look safe when they get out." The tie goes to the runner: within a stride of the bag when the ball gets there, he is in. */
   /* his foot is on the bag before the fielder's is: safe. With Brick on the hill the tie goes to the house, so the runner has to be all the way there. */
   const tie=AK(this.pitcher())==='gas'?BAG*.4:reachRun(r.ch);
   if(gap<tie){this.emit('close',{ch:r.ch,b,safe:true});continue}
   if(tie<BAG&&gap<reachRun(r.ch))this.emit('perk',{k:'house',ch:this.pitcher()});
   if(gap<tie+.7)this.emit('close',{ch:r.ch,b,safe:false});
   if(r.isBatter){this.out(r,'base',b);did=true}
   else if(this.forced(r)){this.out(r,'force',b);did=true}
   else{this.holdBack(r);this.emit('hold',{ch:r.ch,b,to:r.target});did=true}}
  if(did)this.emit('tagbase',{b,f:f.ch});
  if(this.outs>=3)this.endLive();
  return did}
 stretch(){
  const L=this.live;if(this.phase!=='live'||!L)return false;const bt=this.runners.find(r=>r.isBatter);
  if(!bt||bt.st==='out'||bt.st==='scored'||bt.target>=4||this.ball.fair===null&&this.ball.st==='loose'&&!this.ball.grounded&&false)return false;
  if(bt.st==='on'&&this.ball.st==='held'&&L.held>.5)return false;
  bt.target++;bt.st='run';
  for(const r of this.runners){if(r.isBatter||r.st==='out'||r.st==='scored')continue;const t=Math.min(4,r.origin+bt.target);if(t>r.target||r.held){r.target=Math.max(t,r.from);r.held=false;if(r.target>r.from)r.st='run'}}
  this.emit('stretch',{ch:bt.ch,to:bt.target});return true}

 /* orders from the dugout */
 skipBreak(){if(this.phase==='switch'&&this.pt>.8)this.startHalf()}
 cmdThrow(b){if(this.phase==='live'){this.live.cmd={k:'throw',b};this.live.cmdT=this.live.t}}
 cmdTag(){if(this.phase==='live'){this.live.cmd={k:'tag'};this.live.cmdT=this.live.t}}
 tBall(h,b){const p=bpos(b),d=hyp(p.x-h.x,p.z-h.z);return d<1.5||this.solo?d/h.spd:.2+d/(TUNE.thr+3*this.st(h.ch).arm)+.04}
 cpuField(h){
  let best=null,bv=0;const two=this.outs===2;
  for(const r of this.runners){if(r.st!=='run'||r.from>=r.target)continue;const b=r.target,tb=this.tBall(h,b),tr=this.rtime(r),m=tr-tb;if(m<.04)continue;
   let v;if(r.isBatter)v=10+(two?6:0)+Math.min(m,1);else if(this.forced(r))v=11+b+(two?6:0)+Math.min(m,1);else v=(two?0:2.5)+(b===4?5.5:0)+b*.1;
   if(v>bv){bv=v;best={k:'throw',b}}}
  return best}
 doThrow(h,b){
  const p=bpos(b),d=hyp(p.x-h.x,p.z-h.z);
  if(d<1.5||this.solo){h.act={k:'run',b};h.tx=p.x;h.tz=p.z;return}
  const B=this.ball,sp=TUNE.thr+3*this.st(h.ch).arm;h.act={k:'throwing',b,t:.17};h.anim='throw';h.at=0;h.face=Math.atan2(p.x-h.x,p.z-h.z);
  this.thr={b,sp,d,from:{x:h.x,z:h.z},to:cvpos(b),T:d/sp,t:-0.17,by:h};B.st='thrown';h.has=false;this.holder=-1;this.emit('throw',{f:h.ch,b});
 }

 updateLive(dt){
  const L=this.live,B=this.ball;L.t+=dt;
  /* the ball */
  if(B.st==='loose'){const n=Math.max(1,Math.ceil(dt/.008));for(let i=0;i<n&&B.st==='loose'&&this.phase==='live';i++)this.stepBall(B,dt/n,true);if(this.phase!=='live')return;
   L.assign-=dt;if(L.assign<=0){L.assign=.12;this.assign()}}
  else if(B.st==='thrown'){const T=this.thr;T.t+=dt;const u=clamp(T.t/T.T,0,1);if(T.t>=0){B.x=lerp(T.from.x,T.to.x,u);B.z=lerp(T.from.z,T.to.z,u);B.y=1.25+Math.sin(u*Math.PI)*(.25+T.d*.05)}
   if(u>=1){const c=this.coverOf(T.b),p=T.to;
    if(c&&hyp(c.x-p.x,c.z-p.z)<1.25){c.x=p.x;c.z=p.z;c.tx=p.x;c.tz=p.z;c.has=true;c.act=null;c.anim='catch';c.at=0;c.sb=T.b;this.holder=this.fld.indexOf(c);B.st='held';L.pickT=L.t;L.coach=false;this.emit('catch',{f:c.ch,b:T.b});this.tagBase(T.b,c);if(this.phase!=='live')return}
    else{B.st='loose';B.vx=(T.to.x-T.from.x)/T.T*.35;B.vz=(T.to.z-T.from.z)/T.T*.35;B.vy=0;B.touched=true;B.grounded=true;this.traj=this.predict();this.traj.forEach(s=>s.t+=L.t);L.assign=0;this.emit('loose')}}}
  else if(B.st==='pickup'){L.pk-=dt;const h=this.fld[this.holder];B.x=h.x;B.z=h.z;B.y=lerp(B.y,.5,.3);if(L.pk<=0){B.st='held';h.has=true;h.act=null;L.pickT=L.t;this.emit('pickup',{f:h.ch})}}
  /* fielders */
  for(let i=0;i<this.fld.length;i++){const f=this.fld[i];f.at+=dt;
   if(f.react>0){f.react-=dt;continue}
   if(f.act&&f.act.k==='throwing'){f.act.t-=dt;if(f.act.t<=0)f.act=null;continue}
   if(B.st==='pickup'&&this.holder===i)continue;
   const dx=f.tx-f.x,dz=f.tz-f.z,d=hyp(dx,dz);
   if(d>.05){const s=Math.min(d,f.spd*dt);f.x+=dx/d*s;f.z+=dz/d*s;f.face=Math.atan2(dx,dz);f.moving=true}else f.moving=false;
   f.x=clamp(f.x,-this.arena.hw+.4,this.arena.hw-.4);f.z=clamp(f.z,-this.arena.depth+.4,this.arena.back-.3);
   if(B.st==='loose'){const bd=hyp(B.x-f.x,B.z-f.z);
    if(!B.grounded&&bd<.64&&B.y<2.2*f.ch.sc+.25&&B.y>.2&&L.t>(L.res&&L.res.kind==='back'?.5:.12)){/* caught on the fly (a tip straight back is past the catcher before he can close the glove) */
     /* a hard one straight back at the man who has just thrown it: he snags it some of the time, and the rest of the time it goes off him and is live */
     if(f.role==='P'&&!L.cb&&L.t<.8&&hyp(B.vx,B.vz)>5.6&&L.res&&L.res.kind!=='pop'){L.cb=1;if(QK(f.ch)!=='steady'&&RND()>(.22+.4*this.st(f.ch).glove)*TUNE.kind.snag){B.grounded=true;B.touched=true;if(B.fair===null)B.fair=true;const a=rnd(-1.2,1.2),s0=hyp(B.vx,B.vz)*rnd(.16,.3);B.vx=Math.sin(a)*s0+rnd(-.6,.6);B.vz=Math.abs(Math.cos(a)*s0)*(RND()<.5?1:-1);B.vy=rnd(1.2,2.4);f.react=.38;f.anim='catch';f.at=0;this.emit('deflect',{f:f.ch});this.traj=this.predict();this.traj.forEach(s2=>s2.t+=L.t);L.assign=0;continue}}
     /* a pop up hangs long enough to think about: now and then it is dropped, and a dropped one is a live ball */
     if(L.res&&L.res.kind==='pop'&&!L.muff&&B.z<.25&&Math.abs(B.x)<=-B.z+.35){L.muff=1;if(QK(f.ch)!=='steady'&&RND()<(.05+(1-this.st(f.ch).glove)*.13)*TUNE.kind.muff){B.grounded=true;B.touched=true;B.fair=true;B.vy=1.6;B.vx=rnd(-1.6,1.6);B.vz=rnd(-1.6,1.6);f.react=.45;f.anim='catch';f.at=0;this.emit('muff',{f:f.ch});this.traj=this.predict();this.traj.forEach(s2=>s2.t+=L.t);L.assign=0;continue}}
     B.st='held';f.has=true;this.holder=i;f.anim=B.y>1.45*f.ch.sc?'leap':'catch';f.at=0;this.emit('flyout',{f:f.ch,ch:this.batter});this.box(this.batter).ab++;
     const bt=this.runners.find(r=>r.isBatter);this.out(bt,'fly');this.fail(this.batter);this.resetRunners();this.off.bat++;this.addHype(this.def,12);this.result={k:'fly'};this.dead(2.2);return}
    if(B.grounded&&bd<.6&&B.y<1.1){B.touched=true;B.st='pickup';this.holder=i;const g=this.st(f.ch).glove,hard=hyp(B.vx,B.vz)>5.5;
     L.pk=(TUNE.pick+(1-g)*.2)*(hyp(B.vx,B.vz)<.8?.55:1);if(QK(f.ch)!=='steady'&&RND()<(.05+(1-g)*.09)*(hard?2.2:1)){L.pk+=.5;this.emit('bobble',{f:f.ch})}
     B.vx=B.vy=B.vz=0;f.anim=hard?'dive':'scoop';f.at=0;f.tx=f.x;f.tz=f.z}}
  }
  /* the man with the ball */
  if(B.st==='held'){const h=this.fld[this.holder];B.x=h.x;B.z=h.z;B.y=1.0*h.ch.sc;L.held+=dt;
   if(h.act&&h.act.k==='run'){const p=bpos(h.act.b);if(hyp(p.x-h.x,p.z-h.z)<reachFld(h.ch)){const b=h.act.b;h.act=null;/* he stops beside the bag with a foot on it */h.tx=h.x;h.tz=h.z;h.anim='stomp';h.at=0;h.sb=b;this.tagBase(b,h);if(this.phase!=='live')return}}
   else if(h.act&&h.act.k==='tag'){const r=h.act.r;if(r.st!=='run'){h.act=null}else{const p=this.rpos(r);h.tx=p.x;h.tz=p.z}}
   /* a tag on the man */
   for(const r of this.runners){if(r.st!=='run'||r.delay>0)continue;if(r.f<.05&&!(r.isBatter&&r.from===0))continue;const p=this.rpos(r);
    if(hyp(p.x-h.x,p.z-h.z)<reachTag(h.ch)){h.anim='tag';h.at=0;this.emit('tagman',{f:h.ch,ch:r.ch});this.out(r,'tag',r.target);if(this.outs>=3){this.endLive();return}}}
   if(!h.act){let c=null;
    if(this.def.human){if(L.cmd){c=L.cmd;L.cmd=null}else if(this.assist&&L.t-L.pickT>.2&&!L.coach){c=this.cpuField(h);if(c){L.coach=true;this.emit('coach')}}}
    else c=this.cpuField(h);
    if(c){if(c.k==='throw')this.doThrow(h,c.b);else{let br=null,bd=1e9;for(const r of this.runners){if(r.st!=='run')continue;const p=this.rpos(r),d=hyp(p.x-h.x,p.z-h.z);if(d<bd){bd=d;br=r}}if(br)h.act={k:'tag',r:br}}}}
  }else L.held=0;
  /* runners */
  for(const r of this.runners){if(r.st!=='run')continue;if(r.delay>0){r.delay-=dt;continue}
   const v=this.rspd(r)*dt/SEG;
   if(r.target>r.from){r.f+=v;r.dir=1;if(r.f>=1){r.from++;r.f=0;if(r.from>=4){r.st='scored';this.score(r.ch)}else if(r.from>=r.target){r.st='on';this.emit('safe',{ch:r.ch,b:r.from,bat:!!r.isBatter})}}}
   else if(r.f>0){r.f-=v;r.dir=-1;if(r.f<=0){r.f=0;r.st='on'}}
   else r.st='on'}
  /* does the CPU hitter try for two? */
  const bt=this.runners.find(r=>r.isBatter);
  if(bt&&!this.off.human&&bt.st!=='out'&&bt.target<3&&(bt.st==='on'||(bt.st==='run'&&bt.f>.7&&bt.from===bt.target-1))&&L.stretchChk!==bt.target){
   L.stretchChk=bt.target;const nb=bt.target+1,p=bpos(nb);let tb;
   if(B.st==='held'){tb=this.tBall(this.fld[this.holder],nb)}
   else if(B.st==='loose'||B.st==='pickup'){const c=this.fld[L.chaser];tb=(B.st==='pickup'?L.pk:L.eta+.35)+.25+hyp(p.x-B.x,p.z-B.z)/TUNE.thr}
   else tb=(this.thr.T-this.thr.t)+.3+hyp(p.x-this.thr.to.x,p.z-this.thr.to.z)/TUNE.thr;
   const trn=((bt.st==='on'?1:2-bt.f))*SEG/this.rspd(bt);
   if(trn<tb*.96)this.stretch()}
  /* is it over */
  const moving=this.runners.some(r=>r.st==='run');
  if(!moving&&B.st==='held'){L.idle+=dt;if(L.idle>.5)this.endLive()}else L.idle=0;
  if(!moving&&B.st==='loose'&&hyp(B.vx,B.vz)<.05&&L.t>6)this.endLive();
  if(L.t>16)this.endLive();
 }
 endLive(){
  if(this.phase!=='live')return;const nb=[null,null,null,null];const bt=this.runners.find(r=>r.isBatter),bx=this.box(this.batter);bx.ab++;
  for(const r of this.runners){if(r.st==='out'||r.st==='scored')continue;if(r.st==='run'){if(r.f>.5&&r.target>r.from){r.from++}r.f=0;if(r.from>=4){this.score(r.ch);r.st='scored';continue}r.st='on'}
   let b=r.from;while(b>0&&nb[b])b--;if(b>0)nb[b]=r.ch}
  this.onBase=nb;const safe=bt&&bt.st!=='out';
  const clean=safe&&this.outs===this.outs0;if(clean){bx.h++;this.off.hits++;this.def.pit.h++;this.hs.h++;this.credit(this.batter,1);this.addHype(this.off,14*(QK(this.batter)==='content'?2:1));this.reach(this.batter);if(++this.rally===3){this.emit('rally');this.addHype(this.off,20)}}else{this.addHype(this.def,12);if(!safe)this.fail(this.batter)}
  this.result={k:safe?'safe':'out',b:bt?bt.from:0};this.off.bat++;this.emit('playend',{safe,clean,ch:this.batter,b:bt?bt.from:0,runs:this.nullify?0:(this.pending||0),outs:this.outs-this.outs0,adv:this.runners.some(r=>!r.isBatter&&r.st!=='out'&&r.from>r.origin),sq:this.runners.some(r=>!r.isBatter&&r.origin===3&&r.st==='scored'),kind:this.live.res.kind,type:this.live.res.type});
  this.dead(this.outs>=3?2.2:1.7)}

 /* ---------- the clock ---------- */
 update(dt){
  this.time+=dt;this.pt+=dt;const P=this.fld[0];P.at+=dt;
  switch(this.phase){
   case 'intro':if(this.pt>2.3)this.go('select');break;
   case 'select':if(!this.def.human&&this.pt>this.cpuWait){this.cpuPitch();this.startWindup()}break;
   case 'windup':{const W=1.05,x=this.pt/W;this.meter=x<=1?x:Math.max(0,2-x);this.placeBallOnPitcher();
    if(!this.def.human){if(x>=(this.cpuRel||.88))this.release()}else if(x>=2)this.release();break}
   case 'delivery':this.placeBallOnPitcher();if(this.pt>.3)this.launch();break;
   case 'flight':{this.u+=dt/this.T;this.pitchPos(this.u,this.ball);
    this.ball.vis=!(this.sigk==='vanish'&&this.u>.3&&this.u<.74&&QK(this.batter)!=='deaf');
    if(this.plan&&!this.bunted&&this.u>=this.plan.u){this.bunt(this.plan.type);if(this.phase!=='flight')break}
    if(this.u>=1.22){this.ball.vis=true;this.callPitch()}break}
   case 'call':if(this.pt>1.05){this.placeBallOnPitcher();this.ball.st='held';this.holder=0;this.fld[0].anim='ready';this.go('select');this.cpuWait=rnd(.7,1.2)}break;
   case 'live':this.updateLive(dt);break;
   case 'dead':if(this.pt>this.deadT)this.afterDead();break;
   case 'switch':if(this.pt>(this.breakT||7.5))this.startHalf();break;
  }
 }
}
if(typeof module!=='undefined')module.exports={Game,ROSTER,CHX,ARENAS,ARX,TUNE,QUIRK,REP,repOf,ACE,BAG,reachRun,reachFld,reachTag,hotCold,mulberry,setRnd:f=>{RND=f},setDev:d=>{DEVMOD=d},PITCH,PKEYS,PALL,SIGK,clamp,TRK};
