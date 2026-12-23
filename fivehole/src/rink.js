/* =====================================================================
   FIVE HOLE — data, the rink, the venues, skaters on the rig
   ===================================================================== */
/* v0.28 the sheet grew (150 x 86 to 185 x 98): more room to skate, less of a scramble. Lines and dots scale with it */
const RX=202,RZ=108,CR=46,GX=RX-26,GW=13,GD=9,GH=10,BLX=Math.round(RX*.307),EFX=Math.round(RX*.573);
/* skaters are drawn at SKS on the ice, so the same sheet plays a quarter bigger; menus and line-ups stay full size */
const SKS=.9;let SKALE=1; /* v0.55: .8 -> .9, they read bigger on the sheet */
/* ranks and tiers are GOT NEXT's (same names, same Respect thresholds, same payout multipliers) */
const RANKS=[['NOBODY',0],['LOCAL',150],['REGULAR',450],['PROBLEM',1000],['CERTIFIED',2000],['BIG NAME',3600],['CITY LEGEND',6000],['IMMORTAL',10000]];
const rankOf=rep=>{let r=0;for(let i=0;i<RANKS.length;i++)if(rep>=RANKS[i][1])r=i;return r};
const TIERS=[
 {id:'pond',n:'THE POND',sub:'Lantern Hill, frozen over. Boots for goalposts, nearly.',rank:0,ai:.42,ovr:-9,mult:1},
 {id:'lot',n:'GAS-N-GO LOT',sub:'Vern flooded the lot. On purpose, he says.',rank:2,ai:.62,ovr:-2,mult:1.6},
 {id:'cage',n:'THE CAGE',sub:'Open gym. The Champ does pilates here now.',rank:4,ai:.8,ovr:6,mult:2.4},
 {id:'dome',n:'THE DOME',sub:'City Hall, under the Dome. Temporarily.',rank:6,ai:1,ovr:13,mult:3.5}];
const MODES={
 s3:{n:'PICK-UP 3 ON 3',size:3,to:5,ruckus:0,sub:'Pond rules. First to 5, win by 2. Cheap shots sit 15 seconds.'},
 r3:{n:'RUCKUS 3 ON 3',size:3,to:7,ruckus:1,sub:'No whistle. Power-ups on the ice. First to 7.',pay:.75},
 l1:{n:'THE LADDER',size:1,to:3,ruckus:0,half:1,sub:'One on one, half ice, and a goalie. Six rungs.'},
 p1:{n:'1 ON 1 · THE POND',size:1,to:3,ruckus:0,half:1,sub:'One on one with a regular, half ice. First to 3, win by 2.',pay:.6},
 so:{n:'SHOOTOUT',size:1,to:99,ruckus:0,sub:'Five breakaways. 20 HC a goal.'},
 dr:{n:"MERV'S DRILLS",size:1,to:99,ruckus:0,sub:''},
 fs:{n:'FREE SKATE',size:1,to:99,ruckus:0,sub:'An empty sheet and a bucket of pucks.'},
 hub:{n:'THE POND',size:1,to:99,ruckus:0,sub:''}};
const LADDER={PL:['desmond','vern','hank','trish','brick','glenn'],MB:['corbin','gasguy','ranger','mama','marcus','bottie']};
const LADOVR=[-10,-5,0,5,10,16];
const STYLES=[['SNIPER','sht','hnd','Picks corners.'],['DANGLER','hnd','spd','Hands like a pickpocket.'],['SPEEDSTER','spd','sta','First to every puck.'],
 ['ENFORCER','chk','sht','Finishes every check.'],['PLAYMAKER','pas','hnd','Sees it early.'],['TWO-WAY','sta','chk','Does all of it. Complains about none of it.'],
 ['POWER FORWARD','sht','chk','Goes through you to get to the net.'],['GRINDER','chk','sta','Lives in the corners.']];
/* v0.63 every type skates its own way and plays its own way.
   look: tp stride tempo, sr stride length, ln lean, kn knee bend, ar arm swing, rl shoulder roll, hd head (minus is up), wd stance width, sw head on a swivel
   play (the computer): sh shoots more, ps passes more, dk dekes more, ht hits more */
const TYAN=[{tp:.94,sr:1,ln:-.05,kn:0,ar:.8,rl:.8,hd:-.05,wd:0},{tp:1.06,sr:.94,ln:.02,kn:.1,ar:1,rl:1.55,hd:-.06,wd:.03},{tp:1.3,sr:.88,ln:.1,kn:.15,ar:1.4,rl:1.1,hd:0,wd:-.02},
 {tp:.8,sr:1.14,ln:-.13,kn:-.1,ar:1.2,rl:1.8,hd:-.1,wd:.08},{tp:.98,sr:1,ln:-.08,kn:0,ar:.85,rl:.9,hd:-.14,wd:0,sw:1},{tp:1,sr:1,ln:0,kn:0,ar:1,rl:1,hd:0,wd:0},
 {tp:.87,sr:1.22,ln:.06,kn:.06,ar:1.15,rl:1.35,hd:.02,wd:.05},{tp:1.2,sr:.8,ln:.08,kn:.17,ar:1,rl:1.2,hd:.03,wd:.04}];
const TYAI=[{sh:.3,ps:-.1,dk:0,ht:-.08},{sh:0,ps:-.1,dk:.35,ht:-.08},{sh:.05,ps:-.05,dk:.1,ht:-.04},{sh:-.1,ps:0,dk:-.3,ht:.2},{sh:-.2,ps:.15,dk:0,ht:-.06},{sh:0,ps:0,dk:0,ht:0},{sh:.15,ps:-.05,dk:-.15,ht:.1},{sh:-.05,ps:.05,dk:-.2,ht:.14}];
/* the cast, by hand, from who they are (LORE.md): 0 sniper 1 dangler 2 speedster 3 enforcer 4 playmaker 5 two-way 6 power forward 7 grinder */
const TYCAST={will:0,erin:4,marcus:7,louie:2,bottie:6,bibi:6,mama:5,corbin:1,derek:7,gasguy:3,nexx:1,ranger:5,thorn:3,gvir:3,elder:4,oracle:5,kael:0,bobbys:5,byron:3,ruby:2,algo:4,zeke:0,june:0,brick:2,gary:6,beef:7,cache:0,
 glenn:4,trish:2,vern:5,desmond:1,volt:1,hank:3,merv:3,todd:5,pappy:4,mort:1,edric:4,ratchet:7,kyron:5,saphhy:0,feed:4};
let TYMEAN=null;
/* which type a member of the cast is: where their numbers stand out from the rest of the cast (or ch.type says) */
function typeOf(ch){if(!ch)return 5;if(ch.id==='me'||ch.id==='custom')return clamp(S.style|0,0,STYLES.length-1);if(ch._ty!==undefined)return ch._ty;const base=Object.getPrototypeOf(ch);if(base&&base.id===ch.id&&base!==Object.prototype)return ch._ty=typeOf(base);
 if(ch.type!==undefined)return ch._ty=ch.type;if(TYCAST[ch.id]!==undefined)return ch._ty=TYCAST[ch.id];if(!TYMEAN){TYMEAN={};const L=CH.filter(c=>c.side),n=Math.max(1,L.length);for(const k of ATTR){const m=L.reduce((s,c)=>s+chAttr(c)[k],0)/n,sd=Math.sqrt(L.reduce((s,c)=>s+(chAttr(c)[k]-m)**2,0)/n)||1;TYMEAN[k]=[m,sd]}}
 const a=chAttr(ch),z=k=>(a[k]-TYMEAN[k][0])/TYMEAN[k][1]*(k==='pas'||k==='hnd'?.7:1);let b=5,bs=-1e9;STYLES.forEach((T,i)=>{const sc=z(T[1])+z(T[2])*.6+((hashS(ch.id+'ty')>>>(i*3))&7)*.04;if(sc>bs){bs=sc;b=i}});return ch._ty=b}
/* the look for one skater: their type, plus a little that is only theirs */
function skStyle(ch){if(!ch)return TYAN[5];const me=ch.id==='me'||ch.id==='custom';if(ch._sy&&!me)return ch._sy;const T=TYAN[ch.sks?ch.sks-1:typeOf(ch)]||TYAN[5],h=hashS((ch.id||'x')+'sk'),q=n=>(((h>>>n)&15)/7.5-1);
 const y={tp:T.tp*(1+.06*q(0)),sr:T.sr*(1+.07*q(4)),ln:T.ln+.035*q(8),kn:T.kn+.05*q(12),ar:T.ar*(1+.16*q(16)),rl:T.rl*(1+.15*q(20)),hd:T.hd+.04*q(24),wd:T.wd+.02*q(28),sw:T.sw||0};if(!me)ch._sy=y;return y}
const tyAI=p=>p&&p.ch?TYAI[typeOf(p.ch)]:TYAI[5];
const STICKS=[
 {id:'st0',n:'THE TWIG',c:'#b08850',c2:'#e8e0d0',cost:0,rank:0,buff:{}},
 {id:'st1',n:'GAS-N-GO SPECIAL',c:'#c83030',c2:'#ffffff',cost:150,rank:0,buff:{sht:2}},
 {id:'st2',n:"ERIN'S RAKE",c:'#9070d0',c2:'#c0a8f0',cost:300,rank:1,buff:{pas:3}},
 {id:'st3',n:'THE PIPE WRENCH',c:'#e88020',c2:'#3a3a48',cost:450,rank:2,buff:{chk:4}},
 {id:'st4',n:'SELFIE STICK',c:'#30a898',c2:'#78e0c8',cost:600,rank:2,buff:{hnd:4}},
 {id:'st5',n:'DRAIN SNAKE',c:'#20a0a8',c2:'#f06828',cost:900,rank:3,buff:{spd:3,hnd:2}},
 {id:'st6',n:'THE GOLD MIC',c:'#f8d030',c2:'#fff3b0',cost:1500,rank:4,buff:{sht:5}},
 {id:'st7',n:"THE MAYOR'S SCISSORS",c:'#8a78d8',c2:'#f8d030',cost:2500,rank:5,buff:{sht:4,pas:4}},
 {id:'st8',n:'LANTERN LIGHT',c:'#ffd94d',c2:'#ffffff',cost:4000,rank:6,buff:{spd:3,sht:3,hnd:3,pas:3,chk:3,sta:3},glow:1}];
const CELLYS=[{id:'ce0',n:'HANDS UP',cost:0,rank:0},{id:'ce1',n:'RIP A DAB',cost:200,rank:0},{id:'ce2',n:'ZOOM ZOOM ZOOM',cost:350,rank:1},{id:'ce3',n:'KNEE SLIDE',cost:500,rank:2},{id:'ce4',n:'CAN I GET A KISS',cost:800,rank:3},{id:'ce5',n:'THE SALUTE',cost:300,rank:1},{id:'ce6',n:'BOW AND ARROW',cost:600,rank:2},{id:'ce7',n:'AIR GUITAR',cost:900,rank:3}];
const BOOSTS=[{id:'bo0',n:'SOY DOG',d:'+10 stamina for one game. From Tofu Tony.',cost:25,k:'sta',v:10},{id:'bo1',n:'A COLD ONE',d:"+8 checking for one game. Gary's cooler.",cost:40,k:'chk',v:8},
 {id:'bo2',n:'GOJI WRAP',d:'+8 speed for one game. Link in bio.',cost:40,k:'spd',v:8},{id:'bo3',n:'BLUE SLUSH',d:'Start the game with half a SUPER.',cost:60,k:'juice',v:50}];
const ITEM={};for(const a of[STICKS,CELLYS,BOOSTS])for(const i of a)ITEM[i.id]=i;
/* trophies: k is a lifetime stat, t the target */
const ACH=[
 {id:'a1',n:'FIRST BLOOD',d:'Score a goal.',k:'goals',t:1,hc:50},{id:'a2',n:'TWENTY-FIVE',d:'Score 25 goals.',k:'goals',t:25,hc:200},{id:'a3',n:'TOP CORNER, HAL',d:'Score 100 goals.',k:'goals',t:100,hc:600},
 {id:'a4',n:'WINNERS STAY',d:'Win a game.',k:'wins',t:1,hc:50},{id:'a5',n:'HOLD THE ICE',d:'Win 10 games.',k:'wins',t:10,hc:250},{id:'a6',n:'CITY LEGEND',d:'Win 50 games.',k:'wins',t:50,hc:1000},
 {id:'a7',n:'SEE ONE, SEND ONE',d:'10 assists.',k:'ast',t:10,hc:150},{id:'a8',n:'FINISH YOUR CHECK',d:'Land 25 checks.',k:'hits',t:25,hc:150},{id:'a9',n:'PICKPOCKET',d:'25 takeaways.',k:'stl',t:25,hc:150},
 {id:'a10',n:'HAT TRICK',d:'Three goals in one game.',k:'bestG',t:3,hc:200},{id:'a11',n:'BAGEL',d:'Win a shutout.',k:'shutouts',t:1,hc:200},{id:'a12',n:'THE BIG ONE',d:'Score with a SUPER.',k:'supers',t:1,hc:150},
 {id:'a13',n:'ONE-TIMER',d:'Score 5 one-timers.',k:'onet',t:5,hc:200},{id:'a14',n:'BAR DOWN',d:'Ring one in off the iron.',k:'posts',t:1,hc:100},{id:'a15',n:'FIVE FOR FIVE',d:'Go 5 for 5 in the Shootout.',k:'soBest',t:5,hc:400},
 {id:'a16',n:'TOP RUNG',d:'Beat the whole Ladder.',k:'ladderWins',t:6,hc:1000},{id:'a17',n:'SIN BIN REGULAR',d:'Sit 5 penalties.',k:'pens',t:5,hc:50},{id:'a18',n:'THE HOUSE LOSES',d:'Win 5 bets.',k:'betsWon',t:5,hc:300},
 {id:'a19',n:'ON THE LINK',d:'Finish an online game.',k:'online',t:1,hc:150},{id:'a20',n:'RUCKUS',d:'Win 5 RUCKUS games.',k:'ruckWins',t:5,hc:250},
 {id:'b25',n:'GOOD NEIGHBOUR',d:'Do 10 odd jobs on the bank.',k:'jobs',t:10,hc:200},{id:'b26',n:'THE WHOLE BANK',d:'Finish a whole day of odd jobs 3 times.',k:'jobdays',t:3,hc:300},
 {id:'b27',n:'SNOW DAY',d:'Win 3 snowball fights.',k:'sfwins',t:3,hc:150},{id:'b28',n:'GONE FISHING',d:'Catch 10 things through the ice.',k:'fish',t:10,hc:150},{id:'b29',n:'PAPPY WAS WRONG',d:'Catch the Golden Perch.',k:'gperch',t:1,hc:300},
 {id:'a21',n:'GLOVES OFF',d:'Win a scrap.',k:'scraps',t:1,hc:150},{id:'a22',n:'ENFORCER',d:'Win 10 scraps.',k:'scraps',t:10,hc:400},{id:'a23',n:'NORTH COAST CUP',d:'Win the Cup.',k:'cups',t:1,hc:1000},{id:'a24',n:'DYNASTY',d:'Win the Cup three times.',k:'cups',t:3,hc:2500},
 {id:'a25',n:'RINK RAT',d:'Run 10 drills.',k:'drills',t:10,hc:150},{id:'a26',n:'PODIUM',d:'Six medals worth at Merv\'s (bronze 1, silver 2, gold 3).',k:'drillMedals',t:6,hc:300},{id:'a27',n:'ALL GOLD',d:'Gold in every drill.',k:'drillMedals',t:12,hc:1000},{id:'a28',n:'DAY ONES',d:'Two homies on your line.',k:'homies',t:2,hc:300},
 {id:'a29',n:'THE MICHIGAN',d:'Score lacrosse style: side, over the top, other side, then flick it in.',k:'laxG',t:1,hc:400},{id:'a30',n:'OFF THE DEKE',d:'Score 5 goals within a breath of a move.',k:'mvG',t:5,hc:250},{id:'a31',n:'DANGLER',d:'Pull off 100 moves.',k:'moves',t:100,hc:200},{id:'a32',n:'BAD BLOOD',d:'Beat your rival 5 times.',k:'rivW',t:5,hc:300},{id:'a33',n:'FINISH IT',d:'Win a scrap with a finisher.',k:'fins',t:1,hc:250},
 {id:'a34',n:'SHIN PADS',d:'Block 10 shots.',k:'blk',t:10,hc:200},{id:'a35',n:'GARBAGE COLLECTOR',d:'Score 5 rebound or tipped goals.',k:'dirtyG',t:5,hc:250},{id:'a36',n:'MAN UP',d:'Score 3 power-play goals.',k:'ppg',t:3,hc:200},{id:'a37',n:'ONE ON ONE',d:'Bury 3 breakaways.',k:'brkg',t:3,hc:250},{id:'a38',n:'CHEEKY',d:'Score shorthanded.',k:'shg',t:1,hc:300},{id:'a39',n:'ON THE TAPE',d:'Score 5 PERFECT one-timers.',k:'perfG',t:5,hc:300},{id:'a40',n:'SKILLS NIGHT',d:'Beat Merv\'s mark in all three skills.',k:'skillsGold',t:3,hc:600}];
const CONTRACTS=[['Score 3 goals','goals',3,120],['Score 6 goals','goals',6,220],['Win 2 games','wins',2,180],['Land 6 checks','hits',6,140],['5 takeaways','stl',5,140],['4 assists','ast',4,160],
 ['Play 3 games','games',3,120],['Win a RUCKUS game','ruckWins',1,160],['Score a one-timer','onet',1,150],['Score 3 in the Shootout','soGoals',3,130],['Score with a SUPER','supers',1,200],['Win a bet','betsWon',1,180],['Win a scrap','scraps',1,170],
 ['Block 2 shots','blk',2,140],['Score a power-play goal','ppg',1,170],['Bury a breakaway','brkg',1,170],['Tip one in or bang home a rebound','dirtyG',1,160],['Score a PERFECT one-timer','perfG',1,180]];
/* the booth. Hal calls it straight; Nigel has never seen hockey before and has opinions on all of it. */
const BOOTH={rl_snag:[["{n} SNAGS IT OUT OF THE AIR!","LIKE CATCHING A FLY, HAL. A VERY FAST, VERY HARD FLY."],["WHAT A GLOVE ON {n}!","HE'S HOLDING IT UP SO HIS MUM CAN SEE."]],
 rl_lift:[["{n} LIFTS THE STICK AND TAKES IT!","CAME FROM BEHIND LIKE THE TAX MAN."],["STICK LIFT, {n}!","CLEAN AS A WHISTLE. NOT A WHISTLE IN SIGHT."]],
 rl_fake:[["{n} SELLS THE SHOT!","HE WENT DOWN LIKE A DECKCHAIR, HAL."],["OH, THE FAKE FROM {n}!","THAT DEFENDER IS STILL LYING THERE THINKING ABOUT IT."]],
 rl_hit:[["{n} RINGS THE BOARDS!","THE KEEPER FELT THAT ONE AND HE WASN'T EVEN INVOLVED."],["BIG HIT FROM {n}!","SOMEBODY CHECK THE GLASS IS STILL IN."]],
 rl_top:[["TOP SHELF, {n}!","WHERE MUM KEEPS THE BISCUITS, HAL."],["{n} PICKS THE CORNER!","OFF THE BAR AND DOWN. LOVELY."]],
 gas:[["THE KEEPER IS GASSED, HAL.","HE'S BLOWING LIKE MY NAN ON THE STAIRS."],["THEY'VE GOT HIM ON THE ROPES!","SHOT AFTER SHOT. SOMEBODY GET THAT MAN A SQUASH."]],
 tip:[["TIPPED IN BY {n}!","HE MEANT THAT, HAL. I THINK HE MEANT THAT."],["{n} GETS A PIECE OF IT!","SHOULDN'T THAT COUNT FOR THE OTHER BLOKE? NO? RIGHT."]],
 blk:[["BLOCKED BY {n}!","PUT HIS BODY ON THE LINE THERE, HAL. AND HIS SHIN."],["{n} EATS THAT ONE!","THAT'LL BRUISE. THAT'S BRUISED ALREADY."]],
 ppg:[["POWER-PLAY GOAL! {n}!","THEY DID THE THING WITH THE EXTRA MAN, HAL."],["{n} MAKES THEM PAY!","THAT'S WHAT YOU GET FOR ELBOWS."]],
 shg:[["SHORTHANDED! {n}!","A MAN DOWN AND THEY SCORE ANYWAY. CHEEKY."]],
 brk:[["{n} IS IN ALL ALONE!","NOBODY BEHIND HIM, HAL. LIKE A FOX IN A HENHOUSE."],["BREAKAWAY, {n}!","HERE WE GO. I CAN'T LOOK. I'M LOOKING."]],
 brkg:[["{n} BURIES THE BREAKAWAY!","ICE IN THE VEINS, HAL. LITERALLY. IT'S MINUS NINE."],["{n} WINS THE ONE ON ONE!","THE KEEPER CAME OUT TO SAY HELLO AND {n} WALKED RIGHT PAST HIM."]],
 reb:[["{n} BANGS HOME THE REBOUND!","THE KEEPER LEFT IT LYING THERE LIKE A SOCK, HAL."],["{n} CLEANS UP THE GARBAGE!","SOMEBODY HAS TO, HAL."]],
 gp:[["GAME POINT.","ONE MORE AND WE CAN ALL GO HOME, HAL."]],ngw:[["NEXT GOAL WINS IT.","I'VE GONE ALL TINGLY, HAL."]],
 goal:[["{n} SCORES!","HE'S LEATHERED THAT, HAL. TOP BINS."],["IT'S IN! {n}!","MY NAN SAVES THAT, HAL. MY NAN'S BEEN DEAD SIX YEARS."],["{n} FINDS THE BACK OF THE NET!","LOVELY. IS IT ALWAYS THIS COLD, HAL?"],
  ["GOAL, {n}!","THE KEEPER'S HAD A NIGHTMARE THERE."],["{n}! WHAT A FINISH!","SQUEAKY BUM TIME, HAL."],["{n} LIGHTS THE LAMP!","WHAT LAMP? WHERE'S THE LAMP, HAL?"]],
 five:[["FIVE HOLE! {n}!","THROUGH HIS LEGS, HAL. YOU'D BE SICK."]],onet:[["ONE-TIMER! {n}!","DIDN'T EVEN TAKE A TOUCH. FILTHY."]],sup:[["{m}! {n}!","I DON'T THINK THAT'S ALLOWED, HAL. I LOVED IT."]],
 save:[["WHAT A SAVE!","SHELL OF A KEEPER, THAT."],["ROBBED!","HE'S BEEN MUGGED, HAL. IN BROAD DAYLIGHT."]],glass:[["{m} PUTS {n} INTO THE GLASS!","YOU COULD HEAR THAT IN THE CAR PARK, HAL."],["{n} MEETS THE BOARDS!","{m} SENT HIM THROUGH THE ADVERTS."]],hit:[["{n} GETS FLATTENED!","THAT'S A YELLOW IN ANY LEAGUE, HAL."],["BIG HIT ON {n}!","HE'LL FEEL THAT IN THE MORNING. AND THE ONE AFTER."]],
 riv:[["{n} AND {m} ON THE SAME SHEET. THIS IS PERSONAL.","THEY DON'T EXCHANGE CHRISTMAS CARDS, HAL. THEY EXCHANGE ELBOWS."],["BAD BLOOD TONIGHT: {n}, {m}.","I'VE SEEN THE GROUP CHAT, HAL. YOU DON'T WANT TO."]],
 rivg:[["{n} SCORES ON {m}'S SHIFT!","THAT'S GOING IN THE GROUP CHAT, HAL."],["{n}! AND {m} HAS TO WATCH!","THERE'LL BE WORDS ABOUT THAT AT CHRISTMAS."]],
 rivh:[["{n} LEVELS {m}!","THAT'S NOT HOCKEY, HAL. THAT'S HISTORY."]],
 pen:[["{n} TO THE BOX. FIFTEEN SECONDS.","THE NAUGHTY STEP, HAL. PROPER."]],
 ps:[["{n} TAKES HIM DOWN FROM BEHIND. PENALTY SHOT.","ALONE WITH THE KEEPER, HAL. LIKE A FIRST DATE."],["FROM BEHIND ON A BREAKAWAY. {m} GETS A FREE ONE.","CENTRE ICE. NOBODY HOME. NO PRESSURE. ALL THE PRESSURE."],["THAT'S A PENALTY SHOT. {n} WILL HEAR ABOUT THAT ONE.","IN THE GROUP CHAT, HAL. THE GROUP CHAT NEVER FORGETS."]],
 psin:[["{m} SCORES ON THE PENALTY SHOT!","COLD. COLD AS THE POND."]],pssave:[["STOPPED! THE PENALTY SHOT IS SAVED.","THE KEEPER READ IT LIKE A MENU, HAL."]],post:[["OFF THE IRON!","WOODWORK! WELL. METALWORK."]],
 scrap:[["{n} AND {m} HAVE DROPPED THE GLOVES!","IS THIS LEGAL, HAL? ... IT'S ENCOURAGED?"],["HERE WE GO! {n} AND {m}!","SIX-MATCH BAN WHERE I'M FROM. CARRY ON."]],
 scrapw:[["{n} TAKES THE DECISION!","HE'S CHINNED HIM, HAL."],["{n} WINS IT!","AND THE OTHER LAD JUST SITS DOWN FOR A BIT? MARVELLOUS SPORT."]],
 open:[["LIVE FROM {v}. I'M HAL.","AND I'M NIGEL. NOBODY'S EXPLAINED THE RULES TO ME, HAL."]],win:[["THAT'S THE GAME!","A DIVORCE IN ANY LEAGUE, HAL."]]};

/* ---------------- attributes ---------------- */
function chAttr(ch){const h=hashS(ch.id),q=n=>((h>>>n)&15),spd=ch.spd||1,pow=ch.pow||1,hp=ch.hp||100;
 const a={spd:60+(spd-1)*85,sht:61+(pow-1)*105+q(3)*.4,hnd:59+(spd-1)*40+q(7)-5,pas:57+q(11),chk:57+(hp-100)*1.1+(pow-1)*45,sta:58+(hp-100)*.8+q(15)*.6};
 for(const k of ATTR)a[k]=clamp(Math.round(a[k]),42,86);return a}
function styleAttr(st){const a={};for(const k of ATTR)a[k]=58;const T=STYLES[st]||STYLES[0];a[T[1]]+=13;a[T[2]]+=6;return a}
function myAttr(){const ch=myCh(),mp=mpOn(),a=mp?mpAttr():S.ch==='custom'?styleAttr(S.style):chAttr(ch);const st=ITEM[S.stick];
 for(const k of ATTR){a[k]+=(mp?0:S.up[k]*3)+(st&&st.buff[k]||0)+cribBuff(k)+(typeof gearBuff==='function'?gearBuff(k):0)+homeBuff(k)+skateBuff(k)+mstBuff(k);a[k]=clamp(a[k],30,99)}return a}
const ovrOf=a=>Math.round(ATTR.reduce((s,k)=>s+a[k],0)/6);
const upCost=l=>60+l*55;
/* your player: a face from the roster, or one you built */
const CUSTOM={id:'custom',n:'ROOKIE',side:'PL',tag:'YOUR OWN',col:'#58a8f8',wpn:'stick',pow:1,spd:1,hp:100,look:null,q:["THAT ONE'S MINE."],hurt:['OW.'],per:'cheery'};
const SKINS=['#f8dcb0','#f0c8a0','#e8b890','#d8a880','#c89068','#b07850','#8a5a3a','#6a4028'];
const HAIRS=['buzz','comb','bob','bun','curly','spike','pony','long','bald','flow','mullet','afro','mohawk','braids','undercut'],BEARDS=[['NONE',0],['STUBBLE','stubble'],['MOUSTACHE','stache'],['GOATEE','goatee'],['FULL BEARD','beard'],['PLAYOFF BEARD','longbeard']],EXTRAS=[['NONE',0],['GLASSES','glasses'],['SHADES','shades'],['TIRED EYES','bags'],['ROSY CHEEKS','blush'],['EYE BLACK','smudge'],['LASHES','lash'],['BUTTERFLY STITCH','stitch'],['MISSING TOOTH','tooth']],
 STANCES=['EASY','LOW AND READY','STOOD UP TALL','HANDS ON KNEES','HIP OUT'],HATS=['','cap','band','visor','bucket','wide','helmet','sun'];
const COLS=['#58a8f8','#30a898','#e84a5f','#e88020','#ffd94d','#9070d0','#f078a8','#58d078','#e8e4f5','#3a3a48','#20a0a8','#c83030','#8a78d8','#181820'];
const HAIRC=['#403020','#1c1410','#9a5a2c','#f0e0a0','#d85828','#f0f0f0','#787878','#28e0e0','#f078a8'];
function newLook(){return{skin:0,hair:0,hc:0,hat:1,hatc:0,top:0,bot:9,s:5,w:2,face:0}}
const MOUTHS=['smile','grin','smirk','flat','frown'],BROWS=[undefined,'mad','up','sad'];
function lookOf(L){L=L||newLook();const o={skin:SKINS[L.skin%SKINS.length],hair:HAIRS[L.hair%HAIRS.length],hc:HAIRC[L.hc%HAIRC.length],top:COLS[L.top%COLS.length],bot:COLS[L.bot%COLS.length],
  s:.8+(L.s%11)*.04,w:.9+(L.w%7)*.05,mouth:MOUTHS[L.face%MOUTHS.length],acc:['stripe'].concat(((BEARDS[(L.bd|0)%BEARDS.length]||[])[1])||[],((EXTRAS[(L.ex|0)%EXTRAS.length]||[])[1])||[])};const hat=HATS[L.hat%HATS.length];if(hat){o.hat=hat;o.hatc=COLS[L.hatc%COLS.length]}
 const b=BROWS[(L.face/MOUTHS.length|0)%BROWS.length];if(b)o.brow=b;return o}
function buildCustom(id,L,name,side){const c=Object.assign({},CUSTOM,{id,n:name||'ROOKIE',side:side||'PL',look:lookOf(L)});c.col=c.look.top;c.lh=L&&L.lh?1:0;c.sks=L?clamp(L.sks|0,0,TYAN.length):0;c.stn=L?clamp(L.stn|0,0,STANCES.length-1):0;c.cls='long';c.W=WCLS.long;CHX[id]=c;FM[id]=buildFighter(c);PORT[id]=null;return c}
function myCh(){if(S.ch==='custom')return CHX.me||buildCustom('me',S.look,S.name,S.side);return CHX[S.ch]||CHX.will}
const sideCol=s=>s==='MB'?'#f0a030':'#40c8b0',sideName=s=>s==='MB'?'MISTAKE BAY':'POCKET LANTERN';
const ROSTER=()=>CH.filter(c=>!c.cut);

/* ---------------- sticks, and anyone holding one ---------------- */
function buildSticks(){for(const s of STICKS){const b=new MB();b.box(0,0,6.6,.8,.8,13.2,s.c,shade(s.c,1.2));b.box(0,0,1.2,1,1,2.4,s.c2);b.box(-1.9,0,13.2,4.6,1.2,1.5,s.c2,shade(s.c2,1.1));WM['hs_'+s.id]=b.done()}
 const b=new MB();b.box(0,0,6.6,.9,.9,13.2,'#e8e4f5');b.box(-2.4,0,13.2,5.8,2.6,1.6,'#e8e4f5','#ffffff');WM.hs_goal=b.done()}
const SKC=new Map();
function skCh(ch,stick){const k=ch.id+'/'+stick;let c=SKC.get(k);if(!c){c=Object.create(ch);c.wpn='hs_'+stick;if(!WM[c.wpn]&&stick.includes('~')){const q=stick.split('~');WM[c.wpn]=buildTaped(q[0],q[1],ch.col)}SKC.set(k,c)}return c}
/* the pose: a skater's crouch on Rootdeep 64's springs */
/* ---- the skater's body: a real stride on Rootdeep 64's springs ----
   Each leg pushes out to the side and back (the hip opens, the knee straightens), then tucks back under for the
   next push. Weight rolls onto the gliding leg, shoulders counter the hips, and the free arm swings when the bottom
   hand comes off the stick. Hard turns cross the outside leg over, a hard stop turns the skates sideways, and
   skating backwards is C-cuts. Velocity, turn rate and braking come from the frame (sim) and the anim state. */
/* v0.81 one leg through one stride. LOAD: all of him over a bent knee. DRIVE: out to the side and back until the leg is nearly straight, off the toe.
   RETURN: folded up, low, back underneath. cross>0 is the outside skate of a turn (it comes back over the top of the other one), cross<0 the inside one (it drives out underneath him) */
function strideLeg(P,s,ph,w,h,turn,cross){const L=s<0;let u=ph/6.28318+.36;u-=Math.floor(u);
 const e=ss(.3,.58,u)*(1-ss(.7,.86,u)),r=ss(.68,.82,u)*(1-ss(.9,1,u)),ov1=ss(.7,.92,u)+(u<.34?1-ss(.08,.34,u):0),c=Math.min(1,ov1);
 let hz=.07+.7*e*w,hx=h+.1*w-1.2*e*w+.22*r*w,k=h*2*(1-.84*e*w)+(.12+.55*r)*w;
 if(cross>0){hz-=.78*cross*c;hx+=.24*cross*c;k+=.25*cross*r}
 else if(cross<0){hz=lerp(hz,.07-.62*e*w,-cross);hx+=.25*-cross*e*w}
 P[L?'lhz':'rhz']=hz;P[L?'lhx':'rhx']=hx;P[L?'lk':'rk']=k;P[L?'lhy':'rhy']=(.42*e-.04*r)*w*(1-.7*Math.abs(cross))}
/* ---- the goalie: a wide, low stance; squares up and shuffles with the puck; picks a save for where it is going ----
   glove is the left hand (s=-1), blocker and stick the right. f.sv: fly / glove / blk / body / kick / stack / cover; f.sd: side (-1 glove) */
function goaliePose(P,f,Sx,st,T){const t=Sx.t,sd=Sx.seed,near=clamp(1-(f.gd||200)/130,0,1),gv=f.gv||0,dt=ADT;
 /* the ready stance: knees in, pads wide, glove open at the hip, blocker and stick out in front */
 if(f.look!==undefined)P.hy=clamp(wrapA(f.look-(Sx.yaw||0)),-1,1)*.7;
 ov(P,1,{hy:P.hy,lhx:.5+.35*near,rhx:.5+.35*near,lk:1+.55*near,rk:1+.55*near,lhz:.42,rhz:.42,rp:.2+.12*near,cx:.25+.1*near,hx:-.3,
  lsx:.55+.35*near,lsz:.95,lsy:.5,le:.75,rsx:.75+.2*near,rsz:.3,rsy:-.2,re:.55,wx:1.05,ry:0});
 /* tracking: T-push shuffle along the crease */
 Sx.gph=(Sx.gph||0)+Math.abs(gv)*dt*.32;const mv=clamp(Math.abs(gv)/40,0,1),dir=gv<0?-1:1;
 if(mv>.05){const ph=Math.sin(Sx.gph*6.2832),push=Math.max(0,ph),L=dir<0;
  P[L?'rhz':'lhz']+=.35*push*mv;P[L?'lhz':'rhz']+=.12*mv;P[L?'lk':'rk']+=.25*mv*Math.max(0,-ph);P.rr+=-.08*dir*mv;P.ry=.25*mv*Math.abs(ph)}
 else{P.cx+=Math.sin(t*2+sd)*.025;P.wx+=Math.sin(t*1.3+sd)*.06}
 /* the puck's down the other end: stand up a bit, rest the glove, and every few seconds stretch a leg out */
 {const far=st==='skate'&&!f.hold?clamp(((f.gd||0)-210)/60,0,1):0;if(far>0){ov(P,far*.8,{lhx:.28,rhx:.28,lk:.55,rk:.55,rp:.06,cx:.12,hx:-.08,lsx:.35,lsz:.55,le:.9,rsx:.45,rsz:.2});
  const u=(t+sd*9)%6,side=Math.floor((t+sd*9)/6)%2?'l':'r',o=side==='l'?'r':'l';if(u<1.8){const k=far*Math.sin(u/1.8*3.14);ov(P,k,{[side+'hz']:1.05,[side+'k']:.25,[side+'hx']:.2,[o+'k']:1.7,[o+'hx']:.9,rr:side==='l'?.18:-.18,rp:.2})}
  else if(u>3.4&&u<4.4){const k=far*Math.sin((u-3.4)*3.14);P.hy+=Math.sin((u-3.4)*12)*.5*k;P.ry=Math.max(P.ry,.4*k)}}}
 const sv=f.sv||'fly',s=f.sd||1,G=s<0;
 const save=(k)=>{if(keeperPose(P,f,k,T,sv,s))return;switch(sv){
   /* butterfly: drop to the knees, pads flared, hands out wide */
   case'fly':ov(P,k,{lhx:1.35,rhx:1.35,lk:2.75,rk:2.75,lhz:.62,rhz:.62,rp:.08,cx:.3,lsx:.8,lsz:1.15,le:.35,rsx:.7,rsz:.75,re:.35,wx:1.4,ry:0});break;
   case'cover':ov(P,k,{lhx:1.35,rhx:1.35,lk:2.75,rk:2.75,lhz:.62,rhz:.62,rp:.28,cx:.45,hx:-.35,lsx:1.2,lsz:.15,le:.1,rsx:.9,rsz:.25,re:.5});break;
   /* glove: the catching hand snaps up and across to the puck */
   case'glove':ov(P,k,{lsx:1.7,lsz:2.05,lsy:0,le:.3,rr:.22,cz:.2,lhx:.7,rhx:.5,lk:1.2,rk:.9,lhz:.55,hy:-.6,hx:-.15,rsx:.6,rsz:.35});break;
   case'blk':ov(P,k,{rsx:1.6,rsz:1.95,re:.4,rr:-.24,cz:-.2,rhx:.7,lhx:.5,rk:1.2,lk:.9,rhz:.55,hy:.6,hx:-.15});break;
   case'body':ov(P,k,{lsx:1.35,lsz:.15,le:1.9,rsx:1.25,rsz:.1,re:1.8,rp:-.06,cx:-.15,hx:.35,lhx:.75,rhx:.75,lk:1.4,rk:1.4});break;
   /* kick: one pad shoots out to the post, the other knee drops */
   case'kick':{const a=G?'l':'r',b=G?'r':'l';ov(P,k,{[a+'hz']:1.25,[a+'hx']:.35,[a+'k']:.15,[b+'hx']:1.35,[b+'k']:2.7,[b+'hz']:.3,rr:.35*s,rp:.1,cx:.35,lsx:.7,lsz:1.2,rsx:.7,rsz:1,le:.4,re:.4,hy:.5*s});break}
   /* stack: desperation, both pads stacked, laid out across the crease */
   case'stack':ov(P,k,{rr:1.25*s,rp:.1,lhx:.2,rhx:.35,lk:.4,rk:.2,lhz:.1,rhz:.1,lsx:2.6,rsx:2.4,lsz:.6,rsz:.6,le:.2,re:.2,hx:-.2,hy:.4*s});break}};
 Sx.gsc=(Sx.gsc||0)+((f.scr&&st==='skate'&&!f.hold?1:0)-(Sx.gsc||0))*Math.min(1,dt*(f.scr?12:4));if(Sx.gsc>.02)scramblePose(P,f,Sx,Sx.gsc);
 if(st==='skate'&&!f.hold)keeperIdle(P,f,Sx,clamp(((f.gd||0)-180)/60,0,1));
 /* v0.61 the butterfly slide: he's going across hard with the puck in close, so he goes on the lead pad and pushes off the back skate */
 {const on=st==='skate'&&!f.hold&&near>.5&&Math.abs(gv)>34?1:0;Sx.gsl=(Sx.gsl||0)+(on-(Sx.gsl||0))*Math.min(1,dt*(on?16:5));if(on)Sx.gsd=dir;
  if(Sx.gsl>.02){const a=Sx.gsd<0?'l':'r',b=Sx.gsd<0?'r':'l';ov(P,Sx.gsl,{[a+'hx']:1.35,[a+'k']:2.75,[a+'hz']:.7,[b+'hx']:.25,[b+'k']:.2,[b+'hz']:1.42,rr:.12*Sx.gsd,rp:.12,cx:.3,ry:0,lsx:.85,lsz:1.05,le:.35,rsx:.75,rsz:.7,re:.35,wx:1.4})}}
 /* v0.61 the post seal: puck down by the goal line. The post-side pad stands up against the iron, the other one lies along the line, hands in tight */
 {const on=f.vh&&st==='skate'&&!f.hold?1:0;Sx.gvh=(Sx.gvh||0)+(on-(Sx.gvh||0))*Math.min(1,dt*(on?9:6));if(on)Sx.gvs=f.vh;
  if(Sx.gvh>.02){const a=Sx.gvs<0?'l':'r',b=Sx.gvs<0?'r':'l';ov(P,Sx.gvh*(1-(Sx.gsl||0)),{[a+'hx']:.7,[a+'k']:1.35,[a+'hz']:.3,[b+'hx']:1.35,[b+'k']:2.75,[b+'hz']:.5,rr:.24*Sx.gvs,rp:.1,cx:.22,ry:0,lsx:.75,lsz:.5,le:1.15,rsx:.75,rsz:.35,re:.95,wx:1.3})}}
 if(st==='gsave'){const lag=f.miss?.08:0,inn=ss(lag,lag+.09,T),out=ss(.42,.62,T);save(f.hold&&sv!=='glove'?inn:inn*(1-out));
  /* v0.61 getting back up: one skate under him first, the other knee stays down a beat */
  if(!f.hold&&(sv==='fly'||sv==='kick'||sv==='stack'||sv==='split'||sv==='paddle')){Sx.grT=t;Sx.grS=s;const b=G?'r':'l';ov(P,inn*out,{[b+'hx']:1.3,[b+'k']:2.6,[b+'hz']:.4,rr:-.1*s,rp:.14})}
  if(f.hold&&sv==='glove')ov(P,ss(.25,.45,T),{lsx:1.1,lsz:2.1,le:.7,lsy:0,rr:0,cz:0,hx:-.2,hy:-.5});}
 else if(f.hold){if(sv==='glove')ov(P,1,{lsx:1.1,lsz:2.1,le:.7,lsy:0,hx:-.2,hy:-.5});else{const k0=sv;f.sv='cover';save(1);f.sv=k0}}
 if(st==='skate'&&Sx.grT!==undefined&&t-Sx.grT<.3&&t>=Sx.grT){const k=1-ss(.02,.3,t-Sx.grT),b=Sx.grS<0?'r':'l';ov(P,k,{[b+'hx']:1.3,[b+'k']:2.6,[b+'hz']:.4,rr:-.1*Sx.grS,rp:.14})}
 if(f.grx==='bump'&&f.grxA>0&&f.grxA<.55){const k=Math.sin(clamp(f.grxA/.55,0,1)*3.14);ov(P,k,{rp:-.16,cx:-.1,hx:-.35,rr:.3*(f.grxS||1),lsz:1.5,rsz:1.3,lsx:1.1,rsx:1.1,le:.5,re:.5,lk:.6,rk:.6})}
 if(st==='gdown'){/* the miss, then the slump: on the knees, head down, the stick slapped on the ice */
  const m=ss(0,.08,T)*(1-ss(.45,.7,T));if(f.sv)save(m);
  const k=ss(.45,.9,T),bang=Math.max(0,Math.sin((T-1)*7))*ss(1,1.2,T)*(1-ss(2,2.3,T));
  ov(P,k,{lhx:1.35,rhx:1.35,lk:2.75,rk:2.75,lhz:.5,rhz:.5,rp:.12,cx:.3,hx:.55,hy:Math.sin(T*1.5)*.3,lsx:.3,lsz:.4,le:.3,rsx:.8+1.4*bang,rsz:.3,re:.2,wx:1})}
 /* v0.45 a big one stopped: the glove flashed out to the side and held there a beat. A ring off the iron: a tap on the post, thanks */
 if(f.grx==='flash'&&f.grxA>0&&f.grxA<1&&st!=='gsave'&&!f.hold){const k=ss(0,.15,f.grxA)*(1-ss(.7,1,f.grxA));ov(P,k,{lsx:1.5,lsz:1.6,le:.25,lsy:-.3,hy:-.4,hx:-.2})}
 if(f.grx==='post'&&f.grxA>0&&f.grxA<.9&&st==='skate'){const k=ss(0,.12,f.grxA)*(1-ss(.6,.9,f.grxA)),tp=Math.max(0,Math.sin(f.grxA*24))*(1-ss(.4,.6,f.grxA));const s2=f.grxS||1;
  ov(P,k,{rsx:.6+.5*tp,rsz:1.5+.3*tp,re:.3,hy:s2*.9,ry:.2})}
 /* v0.56 the snag: the glove goes straight up with the puck in it and stays there a beat for the crowd. The blocker punch: out and across. Off the bar: look up, shrug */
 if(f.grx==='snag'&&f.grxA>0&&f.grxA<1.1){const k=ss(0,.18,f.grxA)*(1-ss(.85,1.1,f.grxA));ov(P,k,{lsx:2.75,lsz:.35,le:.12,lsy:0,hx:-.45,hy:-.25,rr:0,cz:0,lhx:.4,rhx:.4,lk:.8,rk:.8,rp:.05})}
 if(f.grx==='blkr'&&f.grxA>0&&f.grxA<.5){const k=Math.sin(clamp(f.grxA/.5,0,1)*3.14);ov(P,k,{rsx:1.25,rsz:2.3,re:.1,rsy:.4,cy:-.35,hy:.5})}
 if(f.grx==='bar'&&f.grxA>0&&f.grxA<1.3&&st!=='gsave'){const k=ss(0,.2,f.grxA)*(1-ss(1,1.3,f.grxA)),sh=Math.max(0,Math.sin(f.grxA*9))*(1-ss(.5,.8,f.grxA));ov(P,k,{hx:-.85,hy:Math.sin(f.grxA*6)*.25,lsz:.9+.3*sh,rsz:.7+.3*sh,lsx:.7+.2*sh,rsx:.8+.2*sh,le:1,re:1,rp:-.02,cx:.05})}
}
/* v0.62 the stick model is 13.2 long but the taller bodies hold a longer one: stretch it so the blade is where the puck is */
const STKZ=(13.2+HIPUP)/13.2;
const BRL=-.3,BRC=.32;
const CARRY={skate:1,reach:1,deke:1,toe:1,btl:1,spin:1};
const LOOKS={skate:1,poke:1,check:1,stag:1,pass:1,draw:1,stand:1,deke:1};
/* through the puck: a = seconds since it left. The front knee takes everything, the back leg comes off the ice behind him, and he rides it out for a beat after he can move again */
function shotPose(P,f,a,big){const h=ss(0,.07,a),e=ss(.05,.24,a),up=(f.th||0)>6?1:0,w=1-ss(.3,.6,a);
 ov(P,h*(1-e),{tw:.05,cy:-.1,cx:.62,rp:.42,rr:.06,lhx:1.12,lk:1.75,lhz:.2,rhx:.35,rk:1.2,rhz:.45,hx:-.4,hy:.05});
 if(f.bh){/* v0.79 the backhand: it comes off the other side, so he opens up the other way and lifts it */const z=ss(0,.2,a);ov(P,z*w,{tw:.34*big,cy:.55+.3*big,cx:.34,rp:.28,rr:-.16*big,cz:.12*big,rhx:.98,rk:1.35,lhx:-.45,lk:.8,lhz:.25,hx:-.4,hy:-.35});return}
 ov(P,e*w,{tw:-.42*big,cy:-.62-.42*big,cx:.42-.16*big,rp:.34-.06*big,rr:.14*big,cz:-.12*big,lhx:.98,lk:1.55-.35*big,lhz:.12,rhx:-.3-.42*big,rk:.5+.55*big,rhz:.28,hx:-.32-.22*up,hy:.45+.3*big,rsy:0})}
/* beats: K is [when,pose]; ease in to the first, through each, and out from the last by `out`..1. Parts a beat doesn't name are left to the skating underneath */
function mvKeys(P,u,K,out){const n=K.length;let i=0;while(i<n&&u>K[i][0])i++;
 if(i===0){ov(P,ss(0,K[0][0],u),K[0][1]);return}
 if(i===n){ov(P,1-.75*ss(K[n-1][0],1,u),K[n-1][1]);return}
 const A=K[i-1],B=K[i],e=ss(A[0],B[0],u),Q={};for(const k in A[1])Q[k]=lerp(A[1][k],B[1][k]===undefined?P[k]:B[1][k],e);for(const k in B[1])if(Q[k]===undefined)Q[k]=lerp(P[k],B[1][k],e);ov(P,1,Q)}
/* how you stand about */
function stancePose(P,f,Sx,w){const n=f.ch.stn|0;if(!n||w<=.02||f.goalie)return;const b=Math.sin(Sx.t*2.1+Sx.seed);
 if(n===1)ov(P,w,{lhx:.95,rhx:.95,lk:1.85,rk:1.85,lhz:.34,rhz:.34,rp:.22+.02*b,cx:.42,hx:-.5,ry:.12*Math.max(0,b)});
 else if(n===2)ov(P,w,{lhx:.03,rhx:.03,lk:.06,rk:.06,lhz:.13,rhz:.13,rp:-.04,cx:-.05+.02*b,hx:.06});
 else if(n===3)ov(P,w*(f.has?0:1),{cx:.88+.05*b,rp:.12,lhx:.75,rhx:.75,lk:1.25,rk:1.25,lhz:.24,rhz:.24,hx:-.62});
 else ov(P,w,{rr:.09,cz:-.13,lhx:.02,lk:.05,rhx:.22,rk:.42,rhy:.5,rhz:.24,lhz:.05,hy:.18*b,hx:-.02,cx:.02})}
function hockeyPose(f,Sx){const P={};for(const k of PK)P[k]=0;const t=Sx.t,sd=Sx.seed,st=f.st||'skate',T=f.t||0;
 const sp=Sx.sp,w=clamp(sp/72,0,1),cy=Math.cos(Sx.yaw||0),sy=Math.sin(Sx.yaw||0),vf=(f.vx||0)*sy+(f.vz||0)*cy,back=vf<-10&&sp>10,
  turn=clamp((Sx.yr||0)*Math.min(sp,80)/150,-1,1),stop=Sx.stopT>0&&!Sx.stopB,boost=f.turbo?1:0,ph=Sx.ph,h=.62+.2*w+.06*boost;
 /* v0.62 the lean comes from the waist and the knees, not from tipping the whole body: hips stay over the skates, knee over the toe */
 ov(P,1,{lhx:h,rhx:h,lk:h*1.72,rk:h*1.72,rp:.08+.1*w+.03*boost,cx:.4+.16*w,lhz:.15,rhz:.15,hx:-.34-.18*w,
  rsx:.55,re:.6,rsz:.18,rsy:-.2,lsx:.9,le:.9,lsy:.4,lsz:.15,wx:.7});
 if(stop){const k=Math.min(1,Sx.stopT/.15),d=Sx.stopS||1;
  /* v0.76 sat right back against it: hips behind the skates, knees deep, shoulders staying level over them */ov(P,k,{tw:1.2*d,cy:-1.0*d,pt:0,lhx:1.02,rhx:1.02,lk:2.0,rk:2.0,lhz:.3,rhz:.3,rp:.02,rr:-.42*d,cz:.26*d,cx:.42,hx:-.35,hz:.12*d})}
 else if(back&&w>.08&&!(Sx.stopT>0)){const k=clamp(-vf/40,0,1);P.rp=.04;P.cx=.28;P.hx=-.25;
  /* sitting in the chair: knees deep, back up. Each C-cut: the heel swings out and the toe turns in. On a turn the outside skate crosses in front */
  const ct=Math.abs(turn)>.3?(Math.abs(turn)-.3)/.7:0;P.rp=.07+.1*k;P.cx=.3+.14*k;P.hx=-.3-.12*k;P.rsx=.75;P.rsz=.55+.25*k;P.re=.9;
  for(const s of[-1,1]){const sn=Math.sin(ph+(s<0?0:3.1416)),push=Math.max(0,sn),rec=Math.max(0,-sn),L=s<0,cr=(turn<0)===L?ct:0;
   P[L?'lhz':'rhz']=.12+.16*k+.56*push*k*(1-cr)-.7*cr*rec;P[L?'lhx':'rhx']=h+.2+.12*k+.12*push*k+.28*cr*rec;P[L?'lk':'rk']=h*2.15+.42*k-.75*push*k*(1-cr)+.2*rec*k;P[L?'lhy':'rhy']=(-.62*push+.16*rec)*k*(1-cr)}
  P.rr=.06*k*Math.sin(ph)+turn*.35*w;P.cy=.12*k*Math.sin(ph);P.ry=Math.abs(Math.cos(ph))*.22*k}
 else if(w>.05){const ct=Math.abs(turn)>.35?(Math.abs(turn)-.35)/.65:0;
  const gl=Sx.gl||0,bu=Sx.bu||0,ws=Math.max(w*(1-.8*gl),.9*bu);
  /* v0.44 three gaits. Cruising: upright, short pushes, head up. Flying: knees deep, every push long and full, the shoulders and the free arm driving it */
  const fk=clamp((sp-55)/22,0,1)+.35*boost*(1-clamp((sp-55)/22,0,1)),sk=clamp((32-sp)/18,0,1)*(1-bu);const SY=skStyle(f.ch),ws2=ws*(1+.2*fk)*(1-.32*sk)*SY.sr;
  strideLeg(P,-1,ph,ws2,h,turn,turn<0?ct:-ct);strideLeg(P,1,ph+3.1416,ws2,h,turn,turn>0?ct:-ct);
  const sn=Math.sin(ph);/* v0.76 on edge: the hips drop into the turn, the shoulders stay over the ice */P.rr=-.1*ws2*sn*SY.rl+turn*.78*w;P.cz=(P.cz||0)-turn*.34*w;P.hz-=turn*.24*w;P.lk+=.3*Math.abs(turn)*w;P.rk+=.3*Math.abs(turn)*w;P.lhx+=.15*Math.abs(turn)*w;P.rhx+=.15*Math.abs(turn)*w;P.pt=.14*ws2*sn;P.cy=-.2*ws2*sn*(1+.7*fk)*SY.rl;P.ry=Math.abs(Math.cos(ph))*.45*ws2;
  P.cx+=SY.ln*w;P.rp+=SY.ln*.35*w;P.lk+=SY.kn*w;P.rk+=SY.kn*w;P.lhx+=SY.kn*.5*w;P.rhx+=SY.kn*.5*w;P.hx+=SY.hd*w;P.lhz+=SY.wd;P.rhz+=SY.wd;
  P.rp+=.05*fk-.05*sk;P.cx+=.06*fk-.07*sk;P.hx+=.13*sk-.05*fk;P.lk+=.22*fk;P.rk+=.22*fk;
  /* the free arm swings with the opposite leg, longer when you're flying, pumping on a start */
  P.rsx=.35+(.75+.4*boost+.6*bu+.45*fk)*ws2*sn*SY.ar;if(SY.sw&&f.has)P.hy+=Math.sin(t*1.9+sd)*.4;P.re=.5+.3*w+.25*fk;P.rsz=.22+.12*fk;P.lsx=.9-.25*ws2*sn;
  /* cruising, now and then: a coast on one skate, the other trailing off the ice behind */
  if(sk>.35&&!f.has&&st==='skate'&&!(Sx.stopT>0)){const cyc=t*.8+sd*3,u=cyc%6;if(u<1.7){const k=Math.sin(u/1.7*3.1416)*sk,g=Math.floor(cyc/6)%2?'l':'r',o=g==='l'?'r':'l';
   ov(P,k,{[g+'hx']:h,[g+'k']:h*1.85,[g+'hz']:.12,[g+'hy']:0,[o+'hx']:h-.75,[o+'k']:.55,[o+'hz']:.22,[o+'hy']:-.2,rr:(g==='l'?-1:1)*.1,pt:0,cy:0,ry:0})}}
  /* a hard start: up on the toes, leaning out over them. A glide: both blades down, legs together, a breather */
  if(bu>0){P.rp+=.3*bu;P.cx-=.02*bu;P.hx-=.1*bu;P.lhy+=.5*bu;P.rhy+=.5*bu;P.lhz+=.1*bu;P.rhz+=.1*bu}
  /* v0.67 nobody strides without a break: at a steady cruise without the puck, a few pushes and then a glide on both skates */
  {const gp=(t*.4+sd*.37)%1,rg=!f.has&&!boost&&sp>24&&sp<60&&Math.abs(Sx.ac||0)<22&&!(bu>.1)&&st==='skate'?ss(.58,.68,gp)*(1-ss(.9,1,gp))*.85:0,g2=Math.max(gl,rg);
   if(g2>0)ov(P,g2*.85,{lhz:.13,rhz:.13,lhx:h*.85,rhx:h*.85,lk:h*1.65,rk:h*1.65,pt:0,ry:0,cy:0});if(rg>0){P.rsx=lerp(P.rsx,.45,rg);P.rr=lerp(P.rr,turn*.45*w,rg)}}}
 else{P.ry=Math.sin(t*2.2+sd)*.18;P.cx+=Math.sin(t*2.2+sd)*.03;
  /* turning on the spot: little steps round, the skate on the turn side opening up */
  const yr=Sx.yr||0;if(!f.goalie&&Math.abs(yr)>2.2){const k=clamp((Math.abs(yr)-2.2)/3,0,1),s2=Math.sin(t*12),a=Math.max(0,s2),b=Math.max(0,-s2);
   P.lhx+=(.15+.35*a)*k;P.lk+=(.4+.6*a)*k;P.rhx+=(.15+.35*b)*k;P.rk+=(.4+.6*b)*k;P[yr>0?'rhy':'lhy']+=.55*k;P.ry=0}}
 if(!f.goalie&&!f.land){
  /* moving sideways (the defensive strafe): the lead skate reaches, the trail skate crosses over, square to the play */
  const vs=(f.vx||0)*cy-(f.vz||0)*sy,lat=sp>10?clamp((Math.abs(vs)-Math.abs(vf))/(sp*.5),0,1):0;
  if(lat>.3&&!stop&&st==='skate'){const k=ss(.3,.75,lat),sn=Math.sin(ph*1.1),push=Math.max(0,sn),rec=Math.max(0,-sn),ld=vs<0?'l':'r',tr=vs<0?'r':'l',ws=Math.min(1,Math.abs(vs)/50);
   ov(P,k,{[ld+'hz']:.24+.42*push*ws,[ld+'hx']:h+.12,[ld+'k']:h*2.05,[ld+'hy']:.18,[tr+'hz']:.1+.28*push*ws-.42*rec*ws,[tr+'hx']:h+.1+.3*rec*ws,[tr+'k']:h*2.05+.4*rec*ws,[tr+'hy']:.22*push*ws,
    rp:.22,cx:.38,rr:(vs<0?-1:1)*.16*ws,pt:0,cy:0,tw:0,ry:Math.abs(sn)*.28*ws})}
  /* stopping going backwards: both heels out, toes in, lean over the knees */
  if(Sx.stopT>0&&Sx.stopB&&st==='skate'){const k=Math.min(1,Sx.stopT/.15);ov(P,k,{lhz:.52,rhz:.52,lhy:-.5,rhy:-.5,lhx:.95,rhx:.95,lk:2.1,rk:2.1,rp:.34,cx:.42,hx:-.35,rr:0,tw:0,pt:0})}
  /* forwards to backwards and back again. Which way the skates point flips at speed: that is a pivot, not a spin */
  if(sp>16&&Math.abs(vf)>12&&!(Sx.stopT>0)){const m=vf>0?1:-1;if(Sx.dm&&m!==Sx.dm&&(Sx.ac||0)>-60){Sx.pvT=t;Sx.pvK=m;Sx.pvD=(Sx.yr||0)<0?-1:1}Sx.dm=m}
  if(Sx.pvT!==undefined&&t-Sx.pvT<.38&&st==='skate'){const u=(t-Sx.pvT)/.38,k=Math.sin(u*3.14),d=Sx.pvD,ld=d>0?'r':'l',tr=d>0?'l':'r';
   if(Sx.pvK<0)/* a mohawk: heels together, the lead skate opens right round and takes the ice going backwards */
    ov(P,k,{[ld+'hy']:1.15,[ld+'hz']:.3,[ld+'hx']:.35,[ld+'k']:.9,[tr+'hx']:.85,[tr+'k']:1.9,[tr+'hz']:.12,[tr+'hy']:-.1,rp:.12,cx:.25,rr:-d*.12,hx:-.35,pt:0});
   else{/* opening up: hips swing open, step out on the lead skate, then the first crossover to get going */
    const a=ss(0,.5,u),b=ss(.45,1,u);ov(P,k,{[ld+'hy']:.95*(1-b),[ld+'hz']:.36,[ld+'hx']:.6,[ld+'k']:1.6,[tr+'hx']:.9+.3*b,[tr+'k']:2.1,[tr+'hz']:.2-.6*b,[tr+'hy']:.3*a,rp:.3+.15*b,cx:.45,rr:d*.15,hx:-.4,rsx:.35+.8*b,pt:0})}}}
 if(f.lean)P.rr+=clamp(f.lean,-.4,.4);
 /* v0.66 somebody's going by close: lean off him, turn that shoulder in and tuck the elbow, eyes on him for a beat */
 if(!f.goalie){Sx.br=(Sx.br||0)+((f.br||0)-(Sx.br||0))*Math.min(1,ADT*(Math.abs(f.br||0)>Math.abs(Sx.br||0)?14:6));const b=Sx.br;
  if(Math.abs(b)>.03&&(st==='skate'||st==='reach')){const k=Math.abs(b),a=b>0?'r':'l';P.rr+=BRL*b;P.cy+=BRC*b;P.cz=(P.cz||0)+BRL*.5*b;P.hy+=.3*b*(f.has?0:1);P.cx-=.05*k;P[a+'sz']=lerp(P[a+'sz'],.05,k);P[a+'e']=lerp(P[a+'e'],1.7,k*.8);P[a+'sx']=lerp(P[a+'sx'],.5,k*.6)}}
 if(!f.goalie&&st==='skate'){
  /* v0.67 out of legs: the chest heaves, he skates more upright with the head dropping; at a whistle he folds over the stick */
  const tk=f.tired||0;if(tk>0){P.cx+=Math.sin(t*5.4+sd)*.04*tk;if((f.stopd||tk>.7&&f.coast)&&sp<10)ov(P,tk*.9,{rp:.04,cx:1.02+Math.sin(t*5.4+sd)*.06,hx:.22,lhx:.85,rhx:.85,lk:1.45,rk:1.45});else{P.cx-=.09*tk;P.rp-=.03*tk;P.hx+=.14*tk}}
  /* v0.67 the boards are coming: sit back on the skates, knees in, turn a shoulder to the wall */
  Sx.wl=(Sx.wl||0)+((f.wall||0)-(Sx.wl||0))*Math.min(1,ADT*9);{const k=Math.abs(Sx.wl),s2=Sx.wl<0?-1:1;if(k>.03){P.rp-=.16*k;P.cx-=.1*k;P.cy+=.5*k*s2;P.lk+=.32*k;P.rk+=.32*k;P.lhx+=.18*k;P.rhx+=.18*k;P.hx-=.1*k}}}
 if(f.goalie){goaliePose(P,f,Sx,st,T); return P}
 if(f.ch.stn&&st==='skate'&&!f.fo&&!f.land)stancePose(P,f,Sx,(1-ss(5,18,sp))*(f.has?.35:1));
 if(f.fo&&st==='skate')ov(P,1,{lhx:1.05,rhx:1.05,lk:2,rk:2,lhz:.45,rhz:.45,rp:.3,cx:.42,hx:-.5,ry:0});
 /* v0.56 tied up: lean right in, shoulders working, sticks fighting over it */
 if(f.tipS&&st==='skate'&&!f.has)ov(P,.8,{rp:.32,cx:.38,lk:1.35,rk:1.35,lhx:.55,rhx:.55,lhz:.22,rhz:.22,hx:-.25});
 if(f.kickA<.36&&st==='skate'){const a=f.kickA,k=Math.sin(clamp(a/.36,0,1)*3.14);ov(P,k,{rhx:-.25+.75*ss(.08,.24,a),rhz:.4,rhy:.7,rk:.7+.5*ss(.1,.24,a),lk:1.15,hx:.4,cx:.28,rp:.12})}
 if(f.tie&&st==='skate'){const w=Math.sin(t*19+sd);ov(P,1,{rp:.5,cx:.5,rr:.1*w,tw:.12*w,cy:.25*Math.sin(t*13),lk:2.2,rk:2.2})}
 switch(st){
  case'draw':{const k=Math.sin(clamp(T/.3,0,1)*3.14);ov(P,1,{lhx:1,rhx:1,lk:1.9,rk:1.9,lhz:.4,rhz:.4,rp:.45,cx:.55,hx:-.5});ov(P,k,{cy:.75,tw:.3});break}
  /* v0.76 a shot is a weight shift. Load: down on the blade-side leg, hips and shoulders coiled over it, the front skate light. Then (below) onto the front leg and through */
  case'wind':{const k=clamp(f.chg||0,0,1),sl=ss(.3,1,k),q=ss(0,.09,T);ov(P,q*(.72+.28*k),{tw:.34+.22*sl,cy:.62+.42*sl,cx:.46+.1*sl,rp:.24,rr:-.16-.1*sl,cz:.1+.1*sl,rhx:.9+.15*sl,rk:1.7+.3*sl,rhz:.28,lhx:1.15+.25*sl,lk:.9+.35*sl,lhz:.36,hy:-.72-.45*sl,hx:-.28});break}
  case'follow':{const big=f.sk==='SLAP'||f.sk==='ONE-TIMER'?1:f.sk==='SNAP'?.55:.8;shotPose(P,f,T,big);break}
  case'pass':passPose(P,f,Math.min(T,f.psA));break;
  /* a pass on the way and SHOOT held: up on it already */
  case'otw':ov(P,1,{tw:.5,cy:.95,cx:.48,rp:.22,rr:-.16,cz:.12,rhx:1,rk:1.85,rhz:.28,lhx:1.25,lk:1.05,lhz:.36,hy:-.9,hx:-.25});break;
  case'kick':case'fslap':case'fors':handsPose(P,f,T);break;
  /* v0.78 the poke: a fencer's lunge. A flick back, then all of him down the line of the stick: front knee deep, back leg straight out behind, the free arm thrown back for balance */
  case'poke':{const u=clamp(T/.26,0,1),l=ss(0,.12,u)*(1-ss(.12,.3,u)),k=ss(.1,.36,u)*(1-ss(.68,1,u));ov(P,l,{cx:.3,rp:.1,cy:.35,lk:1.6,rk:1.6,lhx:.8,rhx:.8});
   if(f.lift)ov(P,k,{rp:.26,cx:.42,rhx:1.05,rk:1.7,lhx:.35,lk:1.1,cy:-.35,tw:-.2,hx:-.1,rsx:.4,rsz:.7});
   else ov(P,k,{rp:.5,cx:.62,rhx:1.35,rk:1.75,lhx:-.62,lk:.3,cy:-.6,tw:-.32,hx:-.62,rsx:-.7,rsz:.75,re:.25,lhz:.2,rhz:.1});break}
  case'check':{const ld=1-ss(.02,.08,T),dv=ss(.04,.12,T)*(1-ss(.22,.3,T));
   if(f.hip){ov(P,1,{lhx:1.1,rhx:1.1,lk:2.2,rk:2.2,lhz:.55,rhz:.55,rp:.18,cx:.3,hx:-.25,lsx:.65,lsz:.75,le:.5,rsx:.55,rsz:.75,re:.5});ov(P,dv,{rr:.45,tw:.45,lhz:.8,rk:1.6})}
   else if(f.shv){/* v0.61 the push check: not enough speed for the shoulder, so both hands go into him */
    ov(P,1,{rp:.22,cx:.1,hx:-.1,lsx:.95,rsx:.95,le:1.75,re:1.75,lsz:.1,rsz:.1,lhx:.75,rhx:.15,lk:.95,rk:.45});ov(P,dv,{rp:.38,cx:.22,lsx:1.5,rsx:1.5,le:.15,re:.15,lhx:.95,rhx:-.3,lk:.7,rk:.25,hx:-.2})}
   else{ov(P,1,{rp:.6,lsx:.3,rsx:.3,le:1.7,re:1.7,lsz:-.2,rsz:-.2,cy:.5,hx:.3,lhx:.9,rhx:-.2,lk:.8});ov(P,ld,{lk:2.3,rk:2.3,lhx:1.25,rhx:1.25,rp:.3,cy:-.1,cx:.5,hx:-.2});ov(P,dv,{rp:.5,cy:.85,tw:.32,rhx:-.55,rk:.15,lhx:1.1,lk:1.2,hx:.1,cx:.34})}
   /* v0.78 it lands: up through him off the legs, then he's stood up tall by it, rocking back on his heels */
   if(f.ckA<.5&&!f.hip){const a=f.ckA,up=1-ss(.1,.24,a),bk=ss(.12,.24,a);ov(P,up,f.shv?{rp:.3,cx:.05,lsx:1.55,rsx:1.55,le:.05,re:.05,lhx:.9,lk:.7,rhx:-.5,rk:.15,hx:-.1}:{rp:.3,cx:.02,cy:.95,tw:.4,rr:-.12,lhx:.75,lk:.5,rhx:-.6,rk:.1,hx:-.1,lsx:.6,le:1.9,lsz:.3});ov(P,bk,{rp:-.1,cx:.05,cy:.35,lhx:.45,lk:.8,rhx:.3,rk:.7,lhz:.3,rhz:.3,hx:.1,lsx:.8,le:1.2,rsx:.7,re:1.2})}break}
  /* v0.57 the moves, re-cut for the taller bodies: low and wide, the weight goes over to the side the puck goes and comes back. The shoulders follow the blade (carry stance, below) */
  /* v0.76 the moves again, each one four beats (mvKeys): SELL it the wrong way, PLANT on the outside skate, bring it ACROSS with the whole man, DRIVE out.
     The hips lead, the shoulders follow, the head comes last and looks where he's going. a is the skate on the d side, b the other one */
  case'deke':{const d=f.dk||1,u=clamp(T/MV.deke.dur,0,1),a=d>0?'r':'l',b=d>0?'l':'r';
   if(f.free){const k=Math.sin(clamp(u*1.15,0,1)*3.14);ov(P,k,{rr:-.3*d,cz:.2*d,tw:.3*d,cy:.22*d,cx:.5,rp:.34,[a+'hz']:.2,[b+'hz']:.85,[a+'k']:2.2,[b+'k']:.9,[a+'hx']:1.1,[b+'hx']:.5,hx:-.45,hy:.3*d});break}
   mvKeys(P,u,[[.17,{rr:.24*d,cz:.1*d,cy:-.5*d,tw:-.12*d,hy:-.65*d,cx:.42,rp:.26,[a+'hz']:.2,[b+'hz']:.3,[a+'k']:1.7,[b+'k']:2.1,[a+'hx']:.85,[b+'hx']:1.05,hx:-.3}],
    [.42,{rr:-.5*d,cz:.3*d,cy:.05*d,tw:.3*d,hy:.1*d,cx:.52,rp:.36,[a+'hz']:.12,[b+'hz']:.8,[a+'k']:2.3,[b+'k']:.45,[a+'hx']:1.2,[b+'hx']:.35,hx:-.5}],
    [.72,{rr:-.3*d,cz:.1*d,cy:.45*d,tw:.26*d,hy:.35*d,cx:.5,rp:.4,[a+'hz']:.3,[b+'hz']:.45,[a+'k']:1.9,[b+'k']:1.5,[a+'hx']:1.05,[b+'hx']:.9,hx:-.5}]],.9);break}
  case'toe':{const d=f.dk||1,u=clamp(T/MV.toe.dur,0,1),a=d>0?'r':'l',b=d>0?'l':'r';/* offered way out, everything over that skate; then the hips pull off it and the puck comes with them */
   mvKeys(P,u,[[.26,{rr:-.4*d,cz:.12*d,cy:.42*d,tw:.2*d,hy:.45*d,cx:.56,rp:.38,[a+'hz']:.35,[b+'hz']:.8,[a+'k']:2.3,[b+'k']:.7,[a+'hx']:1.2,[b+'hx']:.35,hx:-.35}],
    [.52,{rr:.34*d,cz:-.38*d,cy:.34*d,tw:.05*d,hy:.05*d,cx:.66,rp:.3,[a+'hz']:.95,[b+'hz']:.16,[a+'k']:.75,[b+'k']:2.4,[a+'hx']:.45,[b+'hx']:1.2,hx:-.35}],
    [.8,{rr:.3*d,cz:-.12*d,cy:-.36*d,tw:-.24*d,hy:-.4*d,cx:.5,rp:.44,[a+'hz']:.2,[b+'hz']:.3,[a+'k']:1.2,[b+'k']:2,[a+'hx']:1.05,[b+'hx']:.85,hx:-.55}]],.92);break}
  case'btl':{const d=f.dk||1,u=clamp(T/MV.btl.dur,0,1);/* sits down over it, skates apart, shoulders turned to feed it through, then stands up out of it */
   mvKeys(P,u,[[.2,{rr:-.16*d,cy:.3*d,cx:.42,rp:.26,lhx:1,rhx:1,lk:1.9,rk:1.9,lhz:.5,rhz:.5,hx:-.2,hy:.3*d}],
    [.52,{rr:.05*d,cy:-.2*d,tw:.12*d,cx:.74,rp:.12,lhx:1.12,rhx:.9,lk:2.15,rk:1.9,lhz:.78,rhz:.78,hx:.3,hy:-.1*d}],
    [.82,{rr:-.24*d,cz:.12*d,cy:-.4*d,cx:.4,rp:.36,lhx:.95,rhx:.8,lk:1.7,rk:1.4,lhz:.35,rhz:.35,hx:-.45,hy:-.2*d}]],.92);break}
  case'spin':{const d=f.dk||1,u=clamp(T/MV.spin.dur,0,1),a=d>0?'r':'l',b=d>0?'l':'r';/* the head goes round first, low on the inside edge, back into the man, the free skate swinging round after */
   mvKeys(P,u,[[.16,{rr:.2*d,cy:.5*d,hy:.9*d,cx:.44,rp:.3,[a+'hz']:.2,[b+'hz']:.5,lhx:1.05,rhx:1.05,lk:2.1,rk:2.1,hx:-.3}],
    [.5,{rr:-.34*d,cz:.2*d,cy:.34*d,hy:.8*d,cx:.36,rp:.12,[a+'hz']:.14,[b+'hz']:.9,[a+'hx']:1.1,[b+'hx']:.3,[a+'k']:2.25,[b+'k']:.8,hx:-.3}],
    [.82,{rr:-.2*d,cz:.05*d,cy:.15*d,hy:.3*d,cx:.5,rp:.42,[a+'hz']:.25,[b+'hz']:.3,[a+'hx']:1,[b+'hx']:.6,[a+'k']:1.9,[b+'k']:1.1,hx:-.5}]],.94);break}
  case'laxup':{const k=eOut(clamp(T/.3,0,1)),d=f.dk||1;ov(P,k,{rsx:2.1,re:.5,rsy:-.7,rsz:.3*d,wx:.25,lsx:1.7,le:.6,cy:.35*d,tw:.25*d,rp:.1});break}
  case'laxhold':{const d=f.dk||1;ov(P,1,{rsx:2.1,re:.5,rsy:-.7,rsz:.3*d,wx:.25+Math.sin(t*9)*.08,lsx:1.7,le:.6,cy:.35*d,tw:.25*d,rp:.1});break}
  case'reach':{const d=f.dk||1;ov(P,1,{rr:-.2*d,cy:.3*d,cx:.32,rp:.22,lhz:.3,rhz:.3});break}
  case'down':{const k=ss(0,.18,T),up=ss(f.dur-.3,f.dur,T),wb=Math.sin(T*16)*Math.max(0,1-T*2.5);
   if(f.fall===-1)ov(P,k*(1-up),{rp:-1.42,lsx:1.6+wb,rsx:1.9-wb,lsz:.9,rsz:.9,le:.5,re:.4,lhx:1.3,rhx:.7,lk:.9,rk:.4,hx:.6,lhz:.25,rhz:.3,wx:1.2,cx:-.2});
   else if(f.fall===2||f.fall===-2){const sd2=f.fall>0?1:-1;/* v0.45 over sideways: the shoulder takes it, the arm out to catch the ice */
    ov(P,k*(1-up),{rr:1.35*sd2,rp:.25,lsx:1.2,rsx:1.2,lsz:sd2<0?2.2:.4,rsz:sd2>0?2.2:.4,le:.3,re:.3,lhx:.9,rhx:.9,lk:1.2,rk:1.2,lhz:.3,rhz:.3,hx:.2,wx:1.1,cx:.2})}
   else if(f.fall===3)/* v0.45 to the knees: down on both, a glove on the ice, then straight back up */
    ov(P,k*(1-up),{lk:2.7,rk:2.7,lhx:.25,rhx:.25,lhz:.2,rhz:.2,rp:.35,cx:.4,hx:.35,lsx:1.3,lsz:.4,le:.4,rsx:.6,rsz:.3,re:.8});
   else ov(P,k*(1-up),{rp:1.5,lsx:2.6+wb*.5,rsx:2.4-wb*.5,lsz:.5,rsz:.5,le:.3,re:.3,lhx:.1,rhx:-.1,lk:.3+wb*.3,rk:.1,hx:-.5,lhz:.3,rhz:.25,wx:1.2});
   {const sc=ss(f.dur-.55,f.dur-.3,T)*(1-up);if(sc>0)ov(P,sc,{rhx:1.25,rk:1.7,lhx:.15,lk:2.75,lhz:.15,rp:.55,cx:.45,hx:-.2,lsx:1.1,le:.5,lsz:.3})}   /* one knee down, the other skate planted: scramble up */
   if(up>0&&up<1)ov(P,Math.sin(up*3.14),{lhx:1.4,rhx:.4,lk:2.4,rk:1.2,rp:.6,cx:.5});break}
  /* v0.45 pinned on the boards: the one with the puck leaning into the glass, gloves up on it; the pinner low behind him, shoulder in, legs driving */
  case'bord':bordPose(P,f,Sx,T);break;
  case'pin':{const k=ss(0,.12,T)*(1-ss((f.dur||.95)-.2,f.dur||.95,T)),wb=Math.sin(T*18);
   if(f.pinR)ov(P,k,{rp:.55,cx:.5,hx:-.2,lsx:1.4,lsz:.35,le:1.5,rsx:1.3,rsz:.45,re:1.6,lhx:1+.25*wb,rhx:.45-.25*wb,lk:1.7,rk:1.1,lhz:.2,rhz:.2,tw:.25});
   else ov(P,k,{rp:.35,cx:.25,hx:.25,lsx:2.1,lsz:.6,le:.6,rsx:2.1,rsz:.6,re:.6,lhx:.7,rhx:.7,lk:1.4,rk:1.4,lhz:.35,rhz:.35,rr:.12*wb});break}
  /* off balance: the skates slide out from under, the arms go looking for the ice */
  case'stag':{const k=Math.sin(clamp(T/(f.dur||.4),0,1)*3.14),fl=f.fall||-1,wb=Math.sin(T*22);
   if(fl===2||fl===-2){const sd2=fl>0?1:-1;ov(P,k,{rr:.55*sd2+.15*wb,rp:.12,cx:.1,hx:.3,lsz:sd2<0?1.6:.5,rsz:sd2>0?1.6:.5,lsx:1.1,rsx:1.1,le:.4,re:.4,lhz:sd2<0?.5:.15,rhz:sd2>0?.5:.15,lhx:.9,rhx:.9,lk:1.6,rk:1.6});break}
   ov(P,k,{rp:.34*fl,cx:-.35,hx:.4,lsx:1.9+wb*.4,lsz:.9,le:.4,rsx:1.4-wb*.4,rsz:.6,re:.5,rr:.25*wb,lhx:1.1,rhx:.3,lk:1.6,rk:.7,lhz:.4,rhz:.1,tw:.2*wb});break}
  case'celeb':{if(f.pil){pilePose(P,f);break}const c=f.celly||0,b=Math.abs(Math.sin(T*9));if(c>7&&!f.hug){cellyPose(P,c,T,sd);break}
   /* the pile-in: arms round whoever scored, everybody bouncing */
   if(f.hug){ov(P,1,{lsx:1.55,lsz:-.4,le:1.35,rsx:1.55,rsz:-.4,re:1.35,rp:.12,cx:.25,hx:-.25,lk:.7,rk:.7,lhx:.4,rhx:.4,ry:Math.abs(Math.sin(T*7+sd))*.5,wx:1.3});break}
   if(c===1)ov(P,1,{lsx:2.3,lsz:1,le:.1,rsx:2.1,re:2.3,rsy:-.9,hx:.55,hy:-.5,cy:-.3,rp:.05,wx:1.4});
   else if(c===2)ov(P,1,{tw:T*11,lsx:2.9,rsx:2.9,le:.2,re:.2,rp:0,wx:1.5});
   else if(c===3)ov(P,1,{lhx:1.5,rhx:1.5,lk:2.9,rk:2.9,lhz:.3,rhz:.3,rp:-.25,lsx:2.9,rsx:2.9,le:.2,re:.2,hx:-.4,wx:1.5});
   else if(c===4)ov(P,1,{lsx:1.6,le:2.2*b,lsy:.5,hx:-.1,rp:0,rsx:.3,cy:.3});
   /* the salute: stand tall, glove to the brow, then one finger to the rafters */
   else if(c===5){const up=ss(1.3,1.55,T);ov(P,1,{lhx:.1,rhx:.1,lk:.2,rk:.2,rp:-.04,cx:.05,hx:-.12,rsx:.2,re:.2,rsz:.15,lsx:1.95,lsz:.55,le:2.35,lsy:0,wx:1});ov(P,up,{lsx:2.95,lsz:.15,le:.05,hx:-.45})}
   /* bow and arrow: the glove out front, draw the string back to the cheek, let it fly */
   else if(c===6){const dr=ss(.1,.55,T),rl=ss(1.15,1.25,T);ov(P,1,{cy:.85,tw:.2,rp:-.03,cx:.1,hx:-.2,hy:-.5,lhx:.45,rhx:.2,lk:.9,rk:.4,lhz:.35,rhz:.2,lsx:1.57,lsz:.05,le:0,lsy:0,wx:1});
    ov(P,dr*(1-rl),{rsx:1.5,rsz:-.25,re:2.5});ov(P,rl,{rsx:1.3,rsz:1.1,re:.2,hy:-.3})}
   /* air guitar: stick across the body for a neck, the glove strums, the head goes */
   else if(c===7){const s=Math.sin(T*24),hb=Math.sin(T*8);ov(P,1,{rsx:.55,rsz:-.35,re:1.45,wx:-.2,lsx:.75+.18*s,lsz:-.25,le:1.55,lk:1.45,rk:1.45,lhx:.75,rhx:.75,lhz:.4,rhz:.4,rp:-.22,cx:-.1,hx:-.25+.35*hb,ry:Math.abs(hb)*.4})}
   else ov(P,1,{lsx:2.9,rsx:2.9,le:.2,re:.2,lsz:.3,rsz:.3,ry:b*3,hx:-.35,rp:0,wx:1.5});break}
  /* down on a knee in the lane, glove and pads square to the shot */
  case'block':{const k=Math.sin(clamp(T/.55,0,1)*3.14)*1.4;ov(P,Math.min(1,k),{lhx:1.4,rhx:-.1,lk:2.5,rk:1.6,ry:-2.4,rp:.25,cx:.35,lsx:.7,rsx:.7,le:1.7,re:1.7,lsz:-.35,rsz:-.35,hx:.45,lhz:.3,rhz:.35});break}
  /* scored on: slam the stick and hang the head, hands on the knees, or stare at the roof */
  case'sad':{const v=Math.floor(sd*100)%3;ov(P,1,{hx:.55,rp:.16,lsx:.1,rsx:.3,le:.1,re:.2,cx:.3});
   if(v===0){const u=ss(0,.22,T)*(1-ss(.32,.4,T));ov(P,u,{rsx:2.5,re:.6,rsz:.3,hx:-.2,cy:.3,rp:.05})}
   else if(v===1)ov(P,ss(.1,.6,T),{rp:.38,cx:.42,lhx:.95,rhx:.95,lk:1.5,rk:1.5,lsx:.7,rsx:.7,le:.35,re:.35,lsz:-.1,rsz:-.1,hx:.1,ry:Math.abs(Math.sin(T*3.2))*.35});
   else ov(P,ss(.1,.5,T),{hx:-.7,hy:Math.sin(T*2.2)*.5,rp:-.06,lsx:.5,lsz:.4,le:1.9,rsx:.25,cx:.05});break}
  case'box':ov(P,1,{lhx:1.45,rhx:1.45,lk:1.5,rk:1.5,rp:-.05,hx:.4,lsx:.6,rsx:.6,le:.9,re:.9,ry:-1.2});break;
  /* the scrap: North Coast Knockout's moves on skates. Fists up, chin down */
  case'fidle':case'fjab':case'fhay':case'fduck':case'fhurt':case'fblk':case'fgrab':case'fthr':case'fsp':case'fsup':{const bob=Math.sin(t*7+sd);
   ov(P,1,{lhx:.32,rhx:.32,lk:.55,rk:.55,rp:.14,lsx:1.25,le:1.9,rsx:1.25,re:1.9,lsz:.25,rsz:.25,lsy:0,rsy:0,cy:.4,hx:.06,wx:0,lhz:.2,rhz:.2,cx:bob*.05,ry:Math.abs(bob)*.5});
   if(st==='fjab'){const c=f.fc||1;
    if(c===3){const w=ss(0,.16,T),u=ss(.14,.26,T),k=1-ss(.36,.52,T);ov(P,w*(1-u)*k,{lk:1.5,rk:1.5,lhx:.9,rhx:.9,rsx:.3,re:2.2,cy:.5,rp:.35});ov(P,u*k,{rsx:2.7,re:.75,rsz:-.1,cy:-.55,rp:-.15,lk:.2,rk:.2,lhx:.1,rhx:.1,hx:-.3,ry:.8})}
    else{const k=Math.sin(clamp(T/.26,0,1)*3.14);if(c===2)ov(P,k,{lsx:1.62,le:.04,cy:.85,rp:.3,lsz:0});else ov(P,k,{rsx:1.62,re:.04,cy:-.45,rp:.34,rsz:0})}}
   else if(st==='fhay'){if(T<.44)ov(P,eOut(clamp(T/.3,0,1)),{cy:1.05,rsx:.3,re:1.3,rsz:1,rp:.05,tw:.3,rhx:.6,rk:1.1});else ov(P,1-ss(.62,.8,T),{cy:-.95,rsx:1.55,re:.15,rp:.45,rsz:.1,tw:-.4,rhx:.8,lhx:-.1})}
   else if(st==='fduck'){const k=Math.sin(clamp(T/.5,0,1)*3.14);ov(P,k,{rp:-.42,lhx:1.1,rhx:1.1,lk:2,rk:2,hx:-.3,cx:-.5,rr:.3})}
   else if(st==='fblk')ov(P,Math.min(1,T/.06),{lsx:2.05,le:2.35,rsx:2.05,re:2.35,lsz:-.22,rsz:-.22,rp:.32,hx:.4,cy:.05,cx:.2,lk:.9,rk:.9,lhx:.5,rhx:.5});
   else if(st==='fgrab'){const k=Math.sin(clamp(T/.4,0,1)*3.14);ov(P,k,{lsx:1.55,le:.1,lsz:-.1,rp:.42,cy:.5,rsx:1.4,re:1.9})}
   /* the sweater comes up over their head, then you go to work underneath it */
   else if(st==='fthr'){const u=ss(0,.2,T),dn=ss(.24,.4,T);ov(P,u,{lsx:2.8,le:.4,rsx:2.8,re:.4,lsz:-.15,rsz:-.15,rp:-.1,cy:.2});ov(P,dn*(1-ss(.55,.7,T)),{lsx:1.5,le:.5,rsx:.8,re:.3,rp:.75,cy:-.7,rhx:.9,rk:1})}
   else if(st==='fhurt'){const hk=f.hk||'';
    if(hk==='over')ov(P,1,{rp:.32,hx:-.5,lsx:2.9,rsx:2.9,le:.5,re:.5,lsz:.3,rsz:.3,cx:1.15,lk:1.3,rk:1.3,lhx:.8,rhx:.8,cy:Math.sin(t*14)*.25});
    else if(hk==='dizzy'){const w=Math.sin(t*4.5);ov(P,1,{rr:.22*w,cx:-.15,hx:.25,hy:w*.6,lsx:.35,rsx:.3,le:.4,re:.3,lsz:.4,rsz:.4,lk:.9,rk:.4,rp:-.05+.1*Math.cos(t*4.5),tw:.25*w})}
    else{const k=1-clamp(T/(hk==='big'?.45:.3),0,1);ov(P,k,{rp:hk==='big'?-.75:-.5,hx:-.7,hy:.6,lsx:.5,rsx:.4,le:.6,re:.6,cy:-.5,lk:1.2,rk:.4})}}
   else if(st==='fsp'){const k=f.spk||'stun';
    if(k==='stun'){const u=ss(0,.22,T)*(1-ss(.55,.72,T));ov(P,u,{rsx:2.75,re:.25,rsz:.2,rsy:-.4,lsx:.9,le:1.6,cy:-.25,rp:-.1,hx:-.2})}
    else if(k==='toss'){if(T<.3)ov(P,eOut(T/.3),{rsx:3,re:1.9,rsz:.5,cy:.75,rp:-.12});else ov(P,1-ss(.42,.58,T),{rsx:.95,re:.15,cy:-.8,rp:.45,rsz:.1})}
    else if(k==='rush'){const u=ss(0,.1,T)*(1-ss(.45,.62,T));ov(P,u,{rp:.62,lsx:.3,rsx:.3,le:1.7,re:1.7,lsz:-.2,rsz:-.2,cy:.55,hx:.3,lhx:.9,rhx:-.2,lk:.8})}
    else if(k==='flurry'){const u=ss(.08,.16,T)*(1-ss(.62,.74,T)),a=Math.sin(T*42);ov(P,u,{lsx:1.35+.3*a,le:.9+.9*a,rsx:1.35-.3*a,re:.9-.9*a,cy:.4*a,rp:.35,lsz:0,rsz:0})}
    else if(k==='pull'){if(T<.3)ov(P,ss(0,.12,T),{lsx:1.6,le:.08,rsx:1.6,re:.08,lsz:-.05,rsz:-.05,rp:.38});else ov(P,1-ss(.5,.68,T),{lsx:.7,le:2.1,rsx:.7,re:2.1,rp:-.3,cx:-.3,lhx:.1,rhx:.9,rk:1.1})}
    else{if(T<.36)ov(P,eOut(T/.36),{rsx:3.05,re:1.1,rsz:.35,cy:.7,rp:-.15,wx:1.2});else ov(P,1-ss(.55,.74,T),{rsx:.4,re:.15,cy:-.75,rp:.55,rsz:.1,wx:1.2,rhx:.8,rk:1})}}
   /* the super: wind it up, five-hit storm, then the one that ends the conversation */
   else if(st==='fsup'){const a=Math.sin(T*36);
    if(T<.4)ov(P,ss(0,.3,T),{lk:1.6,rk:1.6,lhx:1,rhx:1,cy:1,rsx:.4,re:2.2,lsx:.4,le:2.2,rp:.3,hx:.3});
    else if(T<1.1)ov(P,1,{lsx:1.4+.35*a,le:1+.95*a,rsx:1.4-.35*a,re:1-.95*a,cy:.5*a,rp:.4,lhx:.6,rhx:.4,lk:1,rk:.8});
    else ov(P,1-ss(1.35,1.55,T),{rsx:2.9,re:.4,lsx:2.4,le:.8,cy:-.6,rp:-.25,ry:1.6*Math.sin(clamp((T-1.1)/.3,0,1)*3.14),lk:.2,rk:.2,hx:-.4})}
   break}
  case'stand':ov(P,1,{lhx:.06,rhx:.06,lk:.1,rk:.1,rp:0,cx:.02,hx:0,lsx:.2,le:.3,lsy:.1,rsx:.45,re:.5,wx:1});persIdle(P,f,Sx,1);stancePose(P,f,Sx,1);break}
 /* v0.57 the carry stance: with the puck you are lower and over it, and the shoulders and hips turn to follow the blade
    across the body (so stickhandling and every move read from behind). Sits on top of the stride and the move poses */
 if(f.has&&!f.goalie&&!f.land&&CARRY[st]&&!f.prot){const c=Math.cos(Sx.yaw||0),s=Math.sin(Sx.yaw||0),dx=f.px-f.x,dz=f.pz-f.z,lx=c*dx-s*dz,u=clamp((lx-CL)/9,-1.2,.8),k=1-.65*(f.oh||0),mv=st!=='skate'&&st!=='reach'?.5:1;
  P.lk+=.34*k*mv;P.rk+=.34*k*mv;P.lhx+=.17*k*mv;P.rhx+=.17*k*mv;P.rp+=.03*k*mv;P.cx+=.04*k*mv;P.hx-=.04*k*mv;P.lhz+=.08*k*mv;P.rhz+=.08*k*mv;
  P.cy-=.32*u*k;P.tw-=.16*u*k;P.rr+=.05*u*k;
  /* the bottom hand, if the blade gets too far across for it: down by the shaft, ready, not swinging */
  if(!(f.oh>.5)){P.rsx=.7;P.re=1.1;P.rsz=.06;P.rsy=-.1}}
 /* v0.78 the first beat of being hit, whatever comes after: he folds round where it landed. From the front the chest caves and the arms and head come forward over it; from behind the back arches and the head snaps back; from the side he bends over the shoulder */
 if(f.imA<.3&&(st==='down'||st==='stag')&&!f.goalie){const a=f.imA,k=ss(0,.035,a)*(1-ss(.1,.3,a))*Math.min(1,.45+.55*f.imP),F=f.imF,L=f.imS,fr=Math.max(0,-F),bk=Math.max(0,F),sd=Math.abs(L),g=L>0?1:-1;
  if(fr>.4)ov(P,k*fr,{rp:-.3,cx:1.0,hx:.75,lsx:1.75,rsx:1.75,le:.25,re:.25,lsz:.35,rsz:.35,lhx:.95,rhx:.95,lk:.7,rk:.7,lhz:.3,rhz:.3});
  else if(bk>.4)ov(P,k*bk,{rp:.32,cx:-.62,hx:-.85,lsx:-.5,rsx:-.5,le:.6,re:.6,lsz:.9,rsz:.9,lhx:-.1,rhx:.3,lk:.9,rk:1.1});
  if(sd>.4)ov(P,k*sd,{rr:-.42*g,cz:.8*g,hz:.7*g,cy:.3*g,lsz:g>0?.3:1.5,rsz:g>0?1.5:.3,lsx:.8,rsx:.8,le:.3,re:.3,lhz:g>0?.6:.1,rhz:g>0?.1:.6,lk:1.2,rk:1.2})}
 /* the puck got knocked off him: the stick goes with it, the shoulders after the stick, and the head whips round to see where it went */
 if(f.pkdA<.55&&st==='skate'&&!f.goalie){const a=f.pkdA,g=f.pkdS,k=ss(0,.06,a)*(1-ss(.28,.55,a));ov(P,k,{cy:.55*g,tw:.2*g,rr:-.2*g,cx:.5,rp:.16,hy:.85*g,hx:.3,lk:1.9,rk:1.5,lhx:.95,rhx:.7,lhz:.35,rhz:.35,rsz:.8,rsx:.5,re:.4})}
 if(f.shA<.6&&f.shA>=.28&&st==='skate'&&!f.has&&!f.goalie&&!f.land&&!(Sx.stopT>0))shotPose(P,f,f.shA,f.sk==='SLAP'||f.sk==='ONE-TIMER'?1:f.sk==='SNAP'?.55:.8);
 if(f.psA<.44&&f.psA>=.2&&st==='skate'&&!f.has&&!f.goalie&&!f.land&&!(Sx.stopT>0)&&f.shA>.6)passPose(P,f,f.psA);
 /* v0.76 out of a move: one big push, the outside skate crossing over in front, chest down the lane he just opened */
 if(f.has&&st==='skate'&&f.exA<.4&&!(Sx.stopT>0)){const d=f.exD,k=(1-ss(.12,.4,f.exA))*clamp(sp/45,0,1),a=d>0?'r':'l',b=d>0?'l':'r',c=ss(0,.2,f.exA);ov(P,k*.85,{rr:-.26*d,rp:.42,cx:.56,hx:-.55,hy:.2*d,[b+'hx']:.2+1.05*c,[b+'k']:.5+1.5*c,[b+'hz']:.6-.95*c,[a+'hx']:1.05-.75*c,[a+'k']:2-1.4*c,[a+'hz']:.2+.45*c})}
 if(!f.land&&(st==='skate'||st==='reach')){
  /* A held: protect it. Low, shoulders turned away, the free arm out as a bar */
  if(f.prot&&f.has)ov(P,1,{lhx:1,rhx:1,lk:2,rk:2,lhz:.4,rhz:.4,rp:.42,cx:.5,cy:-.55,tw:-.25,hx:-.45,rsx:1,rsz:1.05,re:.45,rsy:0});
  /* the keeper had it: head back, then down. The stick does the swearing (stickPlan) */
  if(f.frA>=0&&f.frA<1.3&&!f.has){const a=f.frA,k=Math.sin(clamp(a/1.3,0,1)*3.14);ov(P,k,a<.5?{hx:-.75,rp:.02,cx:.15}:{hx:.5,rp:.22,cx:.3,hy:Math.sin(a*9)*.35})}
  /* a pass arrives: knees give, the hands go soft */
  if(f.has&&!Sx.hh)Sx.cT=Sx.t;Sx.hh=!!f.has;const ca=Sx.t-(Sx.cT===undefined?-9:Sx.cT);if(ca<.32){const k=Math.sin(ca/.32*3.14);P.lk+=.5*k;P.rk+=.5*k;P.lhx+=.25*k;P.rhx+=.25*k;P.rp+=.12*k;P.hx+=.15*k}}
 if(st==='emote')emotePose(P,f,T,t);else if(st==='bank')bankPose(P,f,Sx);else if(f.land&&(st==='skate'||st==='stand'))walkPose(P,f,Sx);
 /* eyes on the puck */
 if(f.look!==undefined&&LOOKS[st])P.hy=lerp(P.hy,clamp(wrapA(f.look-(Sx.yaw||0)),-1.2,1.2)*.85,f.has?0:1);
 /* v0.44 reactions, over the top of whatever the legs are doing */
 if(f.rx&&f.rxA<(RXD[f.rx]||1)&&(st==='skate'||st==='reach')&&!f.goalie){const D=RXD[f.rx],a=f.rxA,k=ss(0,.16,a)*(1-ss(D-.3,D,a));
  switch(f.rx){
   case'rue':ov(P,k,{hx:-.6,rsx:2.6,rsz:.12,re:1.95});break;                                          /* so close: head back, a glove to the lid */
   case'ping':ov(P,k,{hx:-.7,rsx:2.75,rsz:.12,re:1.85,cx:.2});P.hy+=Math.sin(a*9)*.25*k;break;              /* off the post: head back, rocking */
   case'shake':ov(P,k,{hx:.25,rsx:2.55*ss(0,.2,a)*(1-ss(.6,.8,a)),rsz:.12,re:1.95});P.hy+=Math.sin(a*20)*.5*k*(1-ss(.3,.9,a));break;   /* back up: shake it off */
   case'pump':{const u=Math.max(0,Math.sin(a*14))*(1-ss(.5,.8,a));ov(P,k,{rsx:2.95+.2*u,rsz:.2,re:.2+1.3*(1-u),hx:-.25,cx:.2,rp:.06})}break;   /* a fist pump */
   case'slump':ov(P,k,{hx:.6,rp:.3,cx:.55});break;
   case'lifted':ov(P,k,{rsx:1.55,rsz:.25,re:1.1,lsx:1.2,le:1.2,hx:.45,cx:-.12,rp:-.05});break;         /* stick lifted from behind: hands up, look down for it */                                                 /* it got took: head down */
  }}
return P}
/* ---- the stick: a prop with its own path; both hands hold it (models.js armIK) ----
   Everything here is in skater-local world units: x = the blade side, y = up, z = straight ahead.
   With the puck, the blade IS on the puck, so every stickhandle, dangle and move shows on the stick.
   Without it, each state has a blade path: the wind-up drags it back (and lifts it for a slapper), the
   follow-through sweeps it through the puck and up across the body (snap low, wrist rolled, slap high),
   a poke is a one-handed lunge, a check brings it up across the chest. The bottom hand lets go when the
   blade is out of reach, and when you're flying without the puck. */
const NOSTK={block:1,emote:1,bank:1,down:1,celeb:1,sad:1,box:1,stand:1,fidle:1,fjab:1,fhay:1,fduck:1,fhurt:1,fblk:1,fgrab:1,fthr:1,fsp:1,fsup:1};
/* v0.56 where the blade finishes: a slapper high over the shoulder, a wrister low and rolled over, a snap short. stickPlan lifts it for a top-shelf shot and keeps it down for one along the ice */
const SH_END={WRAPAROUND:[-2.6,1.4,8.6],SLAP:[-1.8,10.6,8.8],'ONE-TIMER':[-1.4,8.2,9.6],WRIST:[-2.6,3.4,9.8],SNAP:[-.6,2.4,9.8],MICHIGAN:[-1,6,9]};
function stickPlan(f,Sx){const st=f.st==='emote'?'stand':f.st||'skate',T=f.t||0,c=Math.cos(Sx.yaw),s=Math.sin(Sx.yaw),home=[CL,0,6.8];let B,t=[.22,0,1],one=false,snap=false;
 const P=f.has&&f.px!==undefined?(()=>{const dx=f.px-f.x,dz=f.pz-f.z;return[c*dx-s*dz,f.py||0,s*dx+c*dz]})():null;
 switch(st){
  case'wind':{const k=clamp(f.chg||0,0,1),a=ss(0,.35,k),up=ss(.3,1,k),st0=P||home;B=v3.lerp(st0,[5.4,0,2],a);B[1]+=up*15.5;B[2]-=up*5.5;B[0]+=up*1.5;t=[.2,up*.6,1];break}
  case'follow':{/* v0.79 the blade comes down through where the puck was first, then up and round */if(T<.06){B=[f.bh?-CL:CL+.6,0,7.2+42*T];snap=true;t=[.15,0,1];break}const u=eOut(clamp((T-.06)/.22,0,1)),e0=f.bh?[7.6,(SH_END[f.sk]||SH_END.WRIST)[1]+1.4,8.4]:SH_END[f.sk]||SH_END.WRIST,th=f.th||3,e=[e0[0],th>6?e0[1]+4.5:th<1.6?e0[1]*.35:e0[1],e0[2]];B=v3.lerp(home,e,u);t=f.sk==='WRIST'?[.2-.9*u,.5*u,1]:[.2,.3*u,1];break}
  case'pass':B=passStick(f,Math.min(T,f.psA));break;
  case'otw':B=[6.6,13.5,-2.6];t=[.2,.6,1];break;
  case'fslap':{const q=handsStick(f,P,home);if(q){B=q;t=[.2,q[1]*.04,1];break}}
  case'poke':{const u0=clamp(T/.26,0,1),u=ss(.1,.34,u0)*(1-ss(.7,1,u0));B=f.lift?v3.lerp([1.2,0,7],[.6,5.5,12],u):v3.lerp([1.2+2*ss(0,.12,u0)*(1-ss(.12,.3,u0)),0,6.4],[.3-1.6*ss(.4,.7,u0),0,16.4],u);one=u>.15;break}
  case'check':if(f.hip){B=[8.5,1.5,-1];t=[0,.3,1];one=true}else{B=[6.4,8.2,3.6];t=[0,1,.3]}break;
  case'draw':{const u=eOut(clamp(T/.22,0,1));B=v3.lerp([.6,0,9.5],[4.6,0,-1.2],u);t=[.35,0,1];break}
  case'stag':{const w=Math.sin(T*22);B=[CL+2.6,3.2+1.6*w,5.2];t=[.5,.6,1];one=true;break}
  case'laxup':case'laxhold':B=P||[2,6,6];t=[-.15,1,.25];snap=true;break;
  default:if(P&&f.prot&&st==='skate'){B=P;snap=true;one=true;t=[-.3,0,1];break}
   if(!P&&st==='skate'&&!f.land&&f.psA<.46&&f.psA>=.2&&f.shA>.6&&!f.rx&&!f.rcv){B=passStick(f,f.psA);break}
   if(!P&&st==='skate'&&f.pkdA<.5){const u=ss(0,.07,f.pkdA)*(1-ss(.25,.5,f.pkdA));B=v3.lerp([CL+.8,0,7.2],[7.5*f.pkdS,2.6,5.5],u);t=[.6*f.pkdS,.25*u,1];break}
   if(!P&&st==='skate'&&!f.land&&f.shA<.62&&f.shA>=.28&&!f.rx){const e0=SH_END[f.sk]||SH_END.WRIST;B=v3.lerp([e0[0],e0[1]+((f.th||3)>6?4.5:0),e0[2]],[CL+.8,.3,7.6],ss(.34,.62,f.shA));t=[.1,.2,1];break}
   if(!P&&st==='skate'&&!f.land&&f.frA>=0&&f.frA<.75){const a=f.frA;if(a<.42){const u=ss(.05,.42,a);B=v3.lerp([CL+.8,0,7.2],[4,10,3],u);t=[.2,.8,.6]}else{B=[CL+1.4,0,8.4];t=[.2,0,1];snap=true}break}
   if(P){B=P;snap=true;if(st==='toe'){const u=T/MV.toe.dur,k=ss(.2,.32,u)*(1-ss(.68,.82,u));t=[.22-1.22*k*(f.dk||1),-.35*k,1-.75*k]}else if(st==='btl')t=[-.6,0,.8];else if(st==='fors'){one=true;t=[.5*(f.dk||1),0,1]}else if(P[0]<-.4)t=[-.25,0,1];if(st==='skate'&&(f.oh||0)>.5){one=true;t=[.1,0,1]}}
   else if(f.land){B=[2.6,15,-7];t=[.2,.35,-1];one=true}
   else{one=Sx.sp>38&&st==='skate';B=one?[CL+.4,.7,8.6]:[CL+.8,0,7.2];
    /* v0.44 a stick tap for a mate (the same rhythm as calling for it); a hand off the stick for the helmet or the fist */
    if(st==='skate'&&f.rx==='tap'&&f.rxA<1){one=false;B=[CL+.8,Math.max(0,Math.sin(f.rxA*22))*2.6,7.8];snap=true}
    else if(st==='skate'&&f.rx&&f.rx!=='slump'&&f.rxA<(RXD[f.rx]||1)*.85){one=true;B=[CL+.6,1.2,7.6]}
    /* calling for it: two hands on, tap tap tap on the ice */
    if(st==='skate'&&f.callA<.8){one=false;B=[CL+.8,Math.max(0,Math.sin(f.callA*25))*2.4,8];snap=true}
    /* v0.56 parked on the crease for a tip: blade flat on the ice out front, both hands on */
    if(st==='skate'&&f.tipS&&!f.has){one=false;B=[CL+.4,0,9.6];snap=true}
    /* a pass on the way: the blade goes out to meet it. A faceoff: the blade on the dot */
    if((f.rcv||f.fo)&&st==='skate'&&f.qx!==undefined){const dx=f.qx-f.x,dz=f.qz-f.z,lx=c*dx-s*dz,lz=s*dx+c*dz;one=false;
     B=f.fo?[clamp(lx,-1.5,6),0,clamp(lz,5,15)]:[clamp(lx*.5+CL*.5,-3.5,9),0,clamp(lz*.4+4,6,11)];if(f.rcv)t=v3.norm([-.15,0,1])}}}
 return{B,t:v3.norm(t),one,snap}}
/* where the top hand's knob aims, in the chest's frame: left of centre, at the belt, a fist and a half in front */
const GRIP=[-3,-4.2,4.4];
/* v0.73 no stick in the hands for these */
const NOSTC={11:1,12:1,14:1,15:1,18:1,19:1,20:1,21:1};
/* v0.82 left-handers: the whole man drawn in a mirror, with everything that has a side to it turned over first, so every move there is works both ways */
const LFT=['x','px','qx','vx','yaw','look','dk','hs','imS','pkdS','exD','br','wall','lean'];
function drawLefty(f,o){const g=Object.assign({},f,{_m:1});for(const k of LFT)if(g[k])g[k]=-g[k];if(g.dk===undefined||g.dk===0)g.dk=-1;const x0=RN.fx;RN.fx=-1;mPush();mS(-1,1,1);const r=drawSkater(g,o);mPop();RN.fx=x0;f.kit=g.kit;return r}
function drawSkater(f,o){if(f.ch.lh&&!f._m&&!f.goalie&&!FST[f.st]&&!(GM&&GM.fight))return drawLefty(f,o);o=o||{};if(f.st==='emote'&&f.em!=='pad'||f.st==='celeb'&&!f.hug&&NOSTC[f.celly])f.nowpn=1;const dt=o.frozen?0:ADT,Sx=aState(f.id,f.x,f.z,f.yaw),M=FM[f.ch.id]||FM.will;
 if(f.kit===undefined&&!o.nokit)f.kit=f.land?2:1;
 aStep(Sx,f.x,f.z,dt);
 /* turn rate and braking, for crossovers and hockey stops */
 if(dt>0){const py=Sx.yaw===undefined?f.yaw:Sx.yaw,yr=wrapA(f.yaw-py)/dt;Sx.yr=lerp(Sx.yr||0,Math.abs(yr)>20?0:yr,clamp(dt*8,0,1));
  const sp=f.spd!==undefined?f.spd:Sx.sp,ac=(sp-(Sx.lsp===undefined?sp:Sx.lsp))/dt;Sx.lsp=sp;Sx.ac=lerp(Sx.ac||0,ac,clamp(dt*10,0,1));
  const vf0=(f.vx||0)*Math.sin(f.yaw)+(f.vz||0)*Math.cos(f.yaw);if(f.hs){if(!(Sx.stopT>0))Sx.stopB=0;Sx.stopS=f.hs;Sx.stopT=.34}else if(Sx.ac<-95&&!f.goalie&&(f.st==='skate'||!f.st)&&(Sx.stopT>0?sp>8:sp>26&&Sx.t-(Sx.stopE||-9)>.7)){if(!(Sx.stopT>0)){Sx.stopS=Math.random()<.5?-1:1;Sx.stopB=Sx.dm!==undefined?(Sx.dm<0?1:0):(vf0<-10?1:0)}Sx.stopT=.34}else if(Sx.stopT>0){Sx.stopT-=dt;if(Sx.stopT<=0)Sx.stopE=Sx.t}}
 Sx.yaw=f.yaw;if(f.spd!==undefined)Sx.sp=f.spd;
 if(dt>0&&!f.goalie){if(Sx.sp>4)Sx.ph+=dt*(4+Sx.sp*.09)*(skStyle(f.ch).tp-1);Sx.gl=lerp(Sx.gl||0,f.coast&&Sx.sp>20?1:0,clamp(dt*4,0,1));{/* v0.81 the first three steps: a push goes in the instant he does, then short and quick, then they open up */const go=f.burst&&(Sx.ac||0)>30;if(go&&!(Sx.bu>.1)&&Sx.sp<24){const a=((Sx.ph%6.28318)+6.28318)%6.28318;Sx.ph+=(a<3.1416?2.8:5.94)-a+(a>5.94?3.1416:0)}Sx.bu=lerp(Sx.bu||0,go?1:0,clamp(dt*(go?16:4.5),0,1))}if(Sx.bu>.15)Sx.ph+=dt*4.6*Sx.bu}
 const fast=f.goalie||f.st&&f.st!=='skate'&&f.st!=='stand'&&f.st!=='box',P=hockeyPose(f,Sx);
 aSpring(Sx,P,dt,fast?900:420,fast?40:28);
 const dr=(o.c||o.add)?{c:o.c,add:o.add}:null,sc=M.s*(o.scale||1)*(f.big||1)*(f.goalie?Math.min(1,SKALE):SKALE);
 if(!o.noshadow)shadow(f.x,f.z,6.4*sc);
 /* the stick: plan the blade, ease it there (or lock it to the puck), hang the shaft off it toward the hands */
 f.edge=f.goalie?(f.st==='gsave'&&GEDGE[f.sv]?1:0):!f.land&&CARRY[f.st||'skate']?1:0;let stk=null;const wm=WM[f.ch.wpn];
 if(!f.goalie&&!f.nowpn&&wm&&!NOSTK[f.st]){const pl=stickPlan(f,Sx),ks=SKALE*(f.big||1)*(o.scale||1);
  if(!Sx.bl||dt<=0&&!Sx.bl){Sx.bl=pl.B.slice();Sx.bt=pl.t.slice()}
  const kb=pl.snap?Math.min(1,dt*(f.st==="follow"?58:45)):Math.min(1,dt*24);Sx.bl=v3.lerp(Sx.bl,pl.B,kb);Sx.bt=v3.norm(v3.lerp(Sx.bt,pl.t,Math.min(1,dt*18)));
  const B=[Sx.bl[0],Sx.bl[1]+.5*ks,Sx.bl[2]],tt=Sx.bt,heel=v3.sub(B,v3.mul(tt,1.9*ks)),H0=v3.mul(chestToRoot(Sx.cur,GRIP,f.kit,f.edge),sc),Ls=(13.2+HIPUP)*ks;
  const K=v3.add(heel,v3.mul(v3.norm(v3.sub(H0,heel)),Ls)),Z=v3.norm(v3.sub(heel,K));let X=v3.sub(tt,v3.mul(Z,v3.dot(tt,Z)));X=v3.norm(v3.mul(X,-1));const Y=v3.cross(Z,X);
  /* v0.57 the hands slide on the shaft to where the body is: crouched over the puck the chest is nearer the blade than the stick is long, so choke up instead of the top hand riding up past the shoulder */
  const dH=v3.len(v3.sub(H0,heel)),gT=Ls-clamp(dH,Ls*.62,Ls-1.1*ks),Tg=v3.add(K,v3.mul(Z,gT));
  /* v0.64 the top hand holds the end of the stick: what gets drawn starts a knob above that hand, so no butt end pokes out through the body when he's crouched over the puck */
  const cut=Math.max(0,gT-1.3*ks),zs=(Ls-cut)/Ls;
  stk={K:v3.add(K,v3.mul(Z,cut)),X,Y,Z,ks,zs};f.ik={T:v3.mul(Tg,1/sc),B:pl.one?null:v3.mul(v3.add(Tg,v3.mul(Z,4.5*ks)),1/sc)}}
 else f.ik=null;
 mPush();mT(f.x,f.y||0,f.z);mRY(Sx.yaw);if(f.pitch)mRX(f.pitch);
 if(stk){mPush();mFrame(stk.K,v3.mul(stk.X,stk.ks),v3.mul(stk.Y,stk.ks),v3.mul(stk.Z,stk.ks*STKZ*stk.zs));{const bk=stickBend(f);if(Math.abs(bk)>.04)drawBent(f.ch,bk,dr);else draw(wm,dr)}mPop()}
 mS(sc);
 drawRig(M,Sx,f,dr);mPop();
 /* the carrier's stick shows through anyone standing in front of it, faintly */
 if(stk&&f.has&&!RN.mir&&!dr){XRAY={c:[1,1,1],a:.1,unlit:true,behind:1};mPush();mT(f.x,f.y||0,f.z);mRY(Sx.yaw);mFrame(stk.K,v3.mul(stk.X,stk.ks),v3.mul(stk.Y,stk.ks),v3.mul(stk.Z,stk.ks*STKZ*stk.zs));draw(wm);mPop();XRAY=null}
 if(Sx.tips&&Sx.tips.length)trailDraw(Sx,f.ch.col);
 if(!o.nobreath)breath(Sx,f,sc,dt);return Sx}
/* breath in the cold: a puff every couple of seconds, quicker when they're working */
function breath(Sx,f,sc,dt){if(VEN!==VENUE.pond&&VEN!==VENUE.lot&&VEN!==VENUE.first)return;const P=Sx.pf||(Sx.pf=[]);
 if(dt>0){Sx.bT=(Sx.bT===undefined?Math.random()*2:Sx.bT)-dt;if(Sx.bT<=0){Sx.bT=(Sx.sp>40||f.st!=='skate'&&f.st!=='stand'?1.1:2.3)+Math.random()*.8;
   const c=Math.cos(Sx.yaw),s=Math.sin(Sx.yaw),hy=(f.st==='stand'?17.2:15.4)*sc+HIPUP*sc;for(let i=0;i<3;i++)P.push({x:f.x+s*3*sc,y:hy,z:f.z+c*3*sc,vx:s*(7+i*3)+(f.vx||0)*.6,vz:c*(7+i*3)+(f.vz||0)*.6,t:-i*.06})}
  for(const q of P){q.t+=dt;q.x+=q.vx*dt;q.z+=q.vz*dt;q.y+=3*dt;q.vx*=1-dt*2.5;q.vz*=1-dt*2.5}
  while(P.length&&P[0].t>1.1)P.shift()}
 for(const q of P)if(q.t>0){const k=q.t/1.1;sprite(q.x,q.y,q.z,(1.4+k*3.6)*sc,[.85,.9,1],.2*(1-k)*Math.min(1,q.t*12))}}

/* ---------------- the sheet ---------------- */
const RK={};let VEN=null;const FOZ=Math.round(RZ*.53); /* the faceoff circles sit at the same share of the width as before */
function rinkPath(n){const P=[],ix=RX-CR,iz=RZ-CR,C=[[ix,iz,0],[-ix,iz,1.5708],[-ix,-iz,3.1416],[ix,-iz,4.7124]];
 for(const c of C)for(let i=0;i<=n;i++){const a=c[2]+i/n*1.5708;P.push([c[0]+Math.cos(a)*CR,c[1]+Math.sin(a)*CR])}return P}
function buildRink(){let b;const P=rinkPath(7),n=P.length;
 b=new MB();for(let i=0;i<n;i++){const p=P[i],q=P[(i+1)%n];const T=48;b.p(0,0,0,0,1,0,hex('#ffffff'),0,0);b.p(q[0],0,q[1],0,1,0,hex('#cfe2f4'),q[0]/T,q[1]/T);b.p(p[0],0,p[1],0,1,0,hex('#cfe2f4'),p[0]/T,p[1]/T)}RK.ice=b.done();
 /* boards face inward only, so the near side never hides the play (the oldest trick in the cartridge) */
 const wall=(h0,h1,c,c2,off)=>{const m=new MB();for(let i=0;i<n;i++){const p=P[i],q=P[(i+1)%n];const A=[p[0],h0,p[1]],B=[q[0],h0,q[1]],C=[q[0],h1,q[1]],D=[p[0],h1,p[1]];
   m.quad(B,A,D,C,c,c,c2,c2)}return m.done()};
 RK.boards=wall(0,7.5,'#e4e8f4','#ffffff');RK.kick=wall(0,1.4,'#f0c020','#ffd94d');RK.glass=wall(7.5,15,'#bfe6ff','#e8f6ff');
 b=new MB();for(let i=0;i<n;i++){const p=P[i],q=P[(i+1)%n],k=1.035;b.quad([p[0],7.6,p[1]],[q[0],7.6,q[1]],[q[0]*k,7.6,q[1]*k],[p[0]*k,7.6,p[1]*k],'#ffffff')}RK.rail=b.done();
 /* a goal for the +x end; the other end is this one turned round */
 b=new MB();const rd='#e02828';b.cyl(0,0,-GW,.75,.75,GH,6,rd,'#ff6a5a');b.cyl(0,0,GW,.75,.75,GH,6,rd,'#ff6a5a');b.box(0,GH,0,1.4,1.4,GW*2+1.4,rd,'#ff6a5a');
 b.box(GD,1,0,1,2,GW*2,'#d8dce8');b.box(GD/2,.5,-GW,GD,1,1,'#d8dce8');b.box(GD/2,.5,GW,GD,1,1,'#d8dce8');RK.goal=b.done();
 b=new MB();const nt='#ffffff';b.quad([0,GH,-GW],[0,GH,GW],[GD,2,GW],[GD,2,-GW],nt);b.quad([GD,0,-GW],[GD,0,GW],[GD,2,GW],[GD,2,-GW],nt);
 b.quad([0,0,-GW],[GD,0,-GW],[GD,2,-GW],[0,GH,-GW],nt);b.quad([0,0,GW],[GD,0,GW],[GD,2,GW],[0,GH,GW],nt);RK.net=b.done();
 b=new MB();b.cyl(0,0,0,1.5,1.5,.8,10,'#16121c','#2a2434');RK.puck=b.done();
 b=new MB();for(let i=0;i<12;i++){const a0=-1.5708+i/12*3.1416,a1=-1.5708+(i+1)/12*3.1416;b.p(0,0,0,0,1,0,[1,1,1]);b.p(Math.cos(a1),0,Math.sin(a1),0,1,0,[1,1,1]);b.p(Math.cos(a0),0,Math.sin(a0),0,1,0,[1,1,1])}RK.half=b.done();
 b=new MB();b.box(0,3,0,5,6,5,'#ffffff','#ffffff');b.box(0,7,0,6,1.4,6,'#ffd94d');RK.crate=b.done();
 /* a strip of crowd: blocks in a grandstand, coloured by seat */
 const crowd=(seed,lite)=>{const m=new MB(),cs=['#e84a5f','#58a8f8','#ffd94d','#58d078','#f078a8','#e8e4f5','#9070d0','#e88020','#30a898'];let h=seed;const rn=()=>{h=Math.imul(h^(h>>>15),2246822507)+7>>>0;return(h&1023)/1023};
  for(let r=0;r<5;r++){m.box(0,3+r*6,-r*9,RX*2+40,6,9,'#2a2434','#3a3448');for(let i=0;i<46;i++){if(rn()<.14)continue;const x=-RX-14+i*(RX*2+28)/45+rn()*2;const c=cs[((rn()*cs.length)|0)%cs.length];
    m.box(x,9.4+r*6,-r*9,4,lite?7:5,3.4,c,shade(c,1.2));if(!lite)m.sph(x,13.6+r*6,-r*9,1.9,1.9,1.9,5,3,SKINS[((rn()*SKINS.length)|0)%SKINS.length])}}return m.done()};
 RK.crowdA=crowd(11);RK.crowdB=crowd(77);RK.crowdC=crowd(5,1);RK.crowdD=crowd(31,1);
 /* dasher ads on the inside of the boards (inward faces only, like the boards), and the posts that hold the glass */
 {const A=new MB(),S=new MB(),ix=RX-CR,iz=RZ-CR,cs=['#e84a5f','#ffd94d','#58a8f8','#58d078','#f078a8','#8a78d8','#e88020','#30a898','#e8e4f5'],y0=2,y1=6.7;let k=0;
  const pan=(a,b,c,d)=>{const c1=cs[k++%cs.length];A.quad(a,b,c,d,c1,c1,shade(c1,1.15),shade(c1,1.15))};
  const logo=(a,b,c,d)=>{const f=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t],m=(u,v)=>f(f(a,b,u),f(d,c,u),v);A.quad(m(.2,.3),m(.8,.3),m(.8,.7),m(.2,.7),'#ffffff')};
  const W=22;for(let x=-ix;x<ix-1;x+=W){const x0=x+1,x1=x+W-1;let z=RZ-.2;pan([x1,y0,z],[x0,y0,z],[x0,y1,z],[x1,y1,z]);z-=.1;logo([x1,y0,z],[x0,y0,z],[x0,y1,z],[x1,y1,z]);
   z=-RZ+.2;pan([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]);z+=.1;logo([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]);
   for(const zz of[-RZ,RZ])S.box(x,11.3,zz,.7,7.6,.7,'#c8d0e0')}
  for(const zz of[-RZ,RZ])S.box(ix,11.3,zz,.7,7.6,.7,'#c8d0e0');
  const Wz=iz*2/3;for(let z=-iz;z<iz-1;z+=Wz){const z0=z+1,z1=z+Wz-1;let x=-RX+.2;pan([x,y0,z1],[x,y0,z0],[x,y1,z0],[x,y1,z1]);x+=.1;logo([x,y0,z1],[x,y0,z0],[x,y1,z0],[x,y1,z1]);
   x=RX-.2;pan([x,y0,z0],[x,y0,z1],[x,y1,z1],[x,y1,z0]);x-=.1;logo([x,y0,z0],[x,y0,z1],[x,y1,z1],[x,y1,z0]);
   for(const xx of[-RX,RX])S.box(xx,11.3,z,.7,7.6,.7,'#c8d0e0')}
  for(const xx of[-RX,RX])S.box(xx,11.3,iz,.7,7.6,.7,'#c8d0e0');
  RK.ads=A.done();RK.posts=S.done();
  const L=new MB();for(const sx of[-1,1]){L.cyl(sx*(RX+1.5),7.6,0,.6,.6,9.5,5,'#8890a0');L.box(sx*(RX+1.5),18.4,0,2.6,2.8,2.6,'#c02020','#ff5040')}RK.lamp=L.done()}}
const VENUE={
 pond:{fog:['#0e1630',420,1100],light:[[.58,.62,.42],[.62,.68,.9],[.4,.42,.58]],ice:[.86,.93,1.04],
  build(b){b.cyl(0,-2,0,620,620,2,18,'#c9d8ee','#e8f0fb');
   for(let i=0;i<26;i++){const a=i/26*TAU+.3,r=230+((i*37)%70),x=Math.cos(a)*r*1.25,z=Math.sin(a)*r*.9,h=34+((i*53)%30);if(Math.abs(z)<RZ+26&&Math.abs(x)<RX+26||z>RZ+10&&Math.abs(x)<250)continue;
    b.cyl(x,0,z,3,3,10,5,'#4a3020');b.cyl(x,8,z,15,0,h*.6,6,'#1e5a40','#3a8a60');b.cyl(x,8+h*.35,z,11,0,h*.5,6,'#28704e','#e8f0fb')}
   for(let i=0;i<16;i++){if(i>=3&&i<=5)continue;const a=i/16*TAU,x=Math.cos(a)*(RX+26),z=Math.sin(a)*(RZ+24);b.sph(x,0,z,22,7,16,7,4,'#b8c8e0','#f4f8ff')}
   b.sph(-40,-6,-250,150,54,70,10,5,'#9fb4d4','#e8f0fb');b.cyl(-40,44,-250,2.4,2,34,6,'#3a2a20');b.box(-40,84,-250,14,14,14,'#ffd94d','#fff3b0');b.cyl(-40,91,-250,11,0,8,4,'#3a2a20');
   b.box(210,9,-150,46,18,22,'#e88020','#f8c060');b.box(194,14,-150,12,7,23,'#bfe6ff');b.box(210,3,-150,48,6,23,'#3a3a48')},
  glow:[[-40,84,-250,70,[1,.85,.4]],[-40,84,-250,26,[1,.95,.7]]],crowd:0,glass:0},
 lot:{fog:['#141018',430,1100],light:[[.5,.7,.38],[.85,.72,.55],[.36,.34,.42]],ice:[.9,.92,1],
  build(b){b.box(0,-1.5,0,1300,3,1000,'#26242c','#34323c');
   b.box(0,62,-190,210,9,80,'#e8e4f5','#ffffff');b.box(0,56,-190,212,4,82,'#c83030','#e84a5f');for(const x of[-80,80])b.cyl(x,0,-190,4,4,58,6,'#c8c8d0');
   for(const x of[-50,0,50]){b.box(x,9,-190,9,18,6,'#c83030','#e84a5f');b.box(x,13,-186.5,6,5,.6,'#bfe6ff')}
   b.box(0,22,-270,150,44,50,'#3a3448','#4a4458');b.box(0,24,-244.5,90,22,1,'#ffd94d','#fff3b0');
   b.cyl(-230,0,-150,3,3,90,6,'#c8c8d0');b.box(-230,96,-150,60,26,6,'#c83030','#e84a5f');
   b.box(215,9,-120,46,18,22,'#20a0a8','#48c8d0');b.box(199,14,-120,12,7,23,'#bfe6ff');
   for(const p of[[-200,150],[200,150],[-200,-110],[200,-110]]){b.cyl(p[0],0,p[1],2,1.6,80,5,'#5a5868');b.box(p[0],80,p[1],14,3,5,'#e8e4f5')}
   for(let i=0;i<14;i++){const a=i/14*TAU,x=Math.cos(a)*(RX+20),z=Math.sin(a)*(RZ+18);b.sph(x,0,z,18,5,13,6,4,'#8a8a98','#d8d8e4')}},
  glow:[[-200,80,-110,60,[1,.9,.6]],[200,80,-110,60,[1,.9,.6]],[-230,96,-146,50,[1,.3,.3]],[0,24,-243,60,[1,.85,.4]]],crowd:0,glass:0,ads:1},
 cage:{fog:['#0c0a14',430,1000],light:[[-.45,.75,.34],[.8,.78,.9],[.34,.32,.44]],ice:[.92,.9,1.02],
  build(b){b.box(0,-1.5,0,1300,3,1000,'#1c1a24','#2a2834');
   for(let i=0;i<23;i++){const x=-RX-30+i*(RX*2+60)/22;b.cyl(x,0,-RZ-34,1.2,1.2,70,4,'#5a5868');b.cyl(x,0,RZ+34,1.2,1.2,70,4,'#5a5868')}
   for(let i=0;i<10;i++){const z=-RZ-34+i*(RZ*2+68)/9;b.cyl(-RX-30,0,z,1.2,1.2,70,4,'#5a5868');b.cyl(RX+30,0,z,1.2,1.2,70,4,'#5a5868')}
   for(const y of[22,46,70]){b.box(0,y,-RZ-34,RX*2+60,1.4,1.4,'#5a5868');b.box(-RX-30,y,0,1.4,1.4,RZ*2+68,'#5a5868');b.box(RX+30,y,0,1.4,1.4,RZ*2+68,'#5a5868')}
   b.box(0,90,-RZ-120,460,180,10,'#221e2e','#2e2a3c');b.box(-120,78,-RZ-114,90,5,2,'#ff4f8b','#ff9cc0');b.box(110,96,-RZ-114,120,5,2,'#3fd0c0','#9ff5e8');b.box(20,60,-RZ-114,60,5,2,'#ffc83d','#fff3b0')},
  glow:[[-120,78,-RZ-110,70,[1,.3,.55]],[110,96,-RZ-110,80,[.25,.82,.75]],[20,60,-RZ-110,50,[1,.78,.24]]],crowd:1,glass:1,ads:1},
 dome:{fog:['#12101e',470,1200],light:[[.4,.78,.3],[.95,.92,.88],[.4,.38,.48]],ice:[1,1,1.04],
  build(b){b.box(0,-1.5,0,1300,3,1000,'#221e30','#322e44');
   for(let i=0;i<9;i++){const a=i/8*3.1416,x=Math.cos(a)*330;b.xf(x,0,0,0,0,(a-1.5708)*.55).box(0,150,-215,7,300,7,'#8a78d8','#c8c0f0').rst()}
   b.box(0,150,0,44,26,44,'#1c1826','#2a2638');b.box(0,150,22.5,38,18,1,'#ffd94d','#fff3b0');b.box(0,150,-22.5,38,18,1,'#ffd94d','#fff3b0');b.box(22.5,150,0,1,18,38,'#ffd94d');b.box(-22.5,150,0,1,18,38,'#ffd94d');
   /* the barn: walls all the way round, a board over each end, banners, and a roof of lamps */
   {const wz=RZ+128,wx=RX+116,w1='#2a2440',w2='#3a3458';b.box(0,70,-wz,wx*2+16,160,8,w1,w2);b.box(0,70,wz,wx*2+16,160,8,w1,w2);b.box(-wx,70,0,8,160,wz*2,w1,w2);b.box(wx,70,0,8,160,wz*2,w1,w2);
    b.box(0,118,-wz+5,180,16,2,'#8a78d8','#c8c0f0');b.box(0,118,wz-5,180,16,2,'#8a78d8','#c8c0f0');
    for(const sx of[-1,1]){const x=sx*(wx-6);b.box(x,74,0,3,34,96,'#16121c','#221e2c');b.box(x-sx*1.8,74,0,.8,28,90,'#ffd94d','#fff3b0');b.box(x-sx*2.4,74,-24,.6,18,30,sx<0?'#30a898':'#e88020');b.box(x-sx*2.4,74,24,.6,18,30,sx<0?'#e88020':'#30a898');
     for(let i=0;i<6;i++){const z=-100+i*40;if(Math.abs(z)<56)continue;b.box(x-sx*2,84,z,.8,30,15,['#30a898','#e88020','#e84a5f','#58a8f8'][i%4],'#ffffff')}}
    for(const sz of[-1,1])for(let i=0;i<7;i++)b.box(-180+i*60,104,sz*(wz-6),15,26,.8,['#30a898','#e88020','#8a78d8','#e84a5f','#58a8f8','#ffd94d','#58d078'][i],'#ffffff');
    for(let i=0;i<5;i++)for(const z of[-52,52]){const x=-200+i*100;b.box(x,176,z,46,3,10,'#fff8e0','#ffffff');b.box(x,180,z,50,5,14,'#3a3458')}
    for(const z of[-RZ-66,RZ+66])b.box(0,34,z,RX*2+120,6,10,'#1c1826','#2a2638');}
  },
  glow:[[0,150,0,90,[1,.9,.5]],[-100,172,-52,70,[1,.95,.8]],[100,172,52,70,[1,.95,.8]],[-RX-108,74,0,80,[1,.85,.4]],[RX+108,74,0,80,[1,.85,.4]]],ads:1,crowd:2,glass:1}};
function venue(id){const V=VENUE[id]||VENUE.pond;if(!V.mesh){const b=new MB();V.build(b);V.mesh=b.done()}return V}
function useVenue(id){VEN=venue(id);setFog(VEN.fog[0],VEN.fog[1],VEN.fog[2]);setLight(VEN.light[0],VEN.light[1],VEN.light[2]);NG.g=GRADE[id]||null}
function flat(x,z,w,d,c,a){mPush();mT(x,.22,z);mS(w,.1,d);draw(MESH.cube,{c,unlit:true});mPop()}
function drawRink(o){o=o||{};const V=VEN;
 {const c=o.cast||o.refl;shadowPass(()=>{for(const s of[-1,1]){mPush();mT(s*GX,0,0);if(s<0)mRY(3.1416);draw(RK.goal);mPop()}draw(RK.boards);if(c)c()})}
 drawSky();
 /* the sheet and its paint first (marked for reflections), then whatever stands on it mirrored in it, then the building */
 iceAndReflections(()=>sheet(o),o.refl,S.set.refl===0?0:V.refl===undefined?.2:V.refl);
 if(o.cuts)drawCuts();
 draw(V.mesh);
 if(o.gates){shoreBuild();draw(SH.boards);draw(SH.kick);draw(SH.rail);draw(SH.back);draw(SH.gates)}else{draw(RK.boards);draw(RK.kick);draw(RK.rail)}if(V.ads)draw(RK.ads);
 if(V===VENUE.pond)drawShoreFar(o);if(V.glass){draw(RK.posts);draw(RK.lamp)}
 rinkRest(o)}
/* worn ice: skate cuts, carved turns and a little frost, tiled under the paint. Seamless: every stroke is drawn at its wrap-arounds too */
function iceTexture(){const N=256,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d');x.fillStyle='#ffffff';x.fillRect(0,0,N,N);
 let sd=11;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647,W=f=>{for(const ox of[-N,0,N])for(const oy of[-N,0,N]){x.save();x.translate(ox,oy);f();x.restore()}};
 for(let i=0;i<900;i++){const px=rn()*N,py=rn()*N,r=rn()*1.6+.4,a=rn()*.1;W(()=>{x.fillStyle='rgba(150,172,205,'+a+')';x.fillRect(px,py,r,r)})}
 for(let i=0;i<14;i++){const px=rn()*N,py=rn()*N,r=10+rn()*26;W(()=>{const g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,'rgba(196,214,236,.16)');g.addColorStop(1,'rgba(196,214,236,0)');x.fillStyle=g;x.fillRect(px-r,py-r,r*2,r*2)})}
 for(let i=0;i<64;i++){const px=rn()*N,py=rn()*N,R=40+rn()*220,a0=rn()*6.283,l=.15+rn()*.5,al=.13+rn()*.22,lw=.6+rn()*1.1;
  W(()=>{x.strokeStyle='rgba(128,152,190,'+al+')';x.lineWidth=lw;x.beginPath();x.arc(px,py,R,a0,a0+l);x.stroke()})}
 for(let i=0;i<10;i++){const px=rn()*N,py=rn()*N,R=30+rn()*60,a0=rn()*6.283;W(()=>{x.strokeStyle='rgba(255,255,255,.7)';x.lineWidth=1.4;x.beginPath();x.arc(px,py,R,a0,a0+.4);x.stroke()})}
 return mkTex(c)}
function sheet(o){const V=VEN,red=[.85,.16,.2],blue=[.2,.4,.86];
 if(!RK.iceTex)RK.iceTex=iceTexture();mPush();mT(0,.1,0);draw(RK.ice,{tex:RK.iceTex,c:V.ice,ice:V.gloss===undefined?.8:V.gloss,spec:.26,shin:80,rim:0});mPop(); /* a hair above the floor, or the two fight from the low camera */
 if(!o.plain){for(const sz of[-1,1])flat(0,sz*(RZ+8.5)/2,2.2,RZ-10.5,red);flat(-BLX,0,2.6,RZ*2-2,blue);flat(BLX,0,2.6,RZ*2-2,blue);flat(-GX,0,1,RZ*2-26,red);flat(GX,0,1,RZ*2-26,red);
  for(const c of[[0,0,22,blue],[-EFX,-FOZ,17,red],[-EFX,FOZ,17,red],[EFX,-FOZ,17,red],[EFX,FOZ,17,red]]){mPush();mT(c[0],.24,c[1]);mS(c[2],1,c[2]);draw(MESH.ring,{c:c[3],unlit:true});mPop();if(c[0]){mPush();mT(c[0],.26,c[1]);mS(1.8,1,1.8);draw(MESH.disc,{c:c[3],unlit:true});mPop()}}
  for(const s of[-1,1]){mPush();mT(s*GX,.25,0);mRY(s>0?3.1416:0);mS(15,1,17);draw(RK.half,{c:[.45,.7,1],unlit:true});mPop()}}
 if(!o.plain){for(const c of[[0,9.5,[1,.85,.3]],[0,7,[.12,.1,.2]],[0,3.2,[.25,.8,.7]]]){mPush();mT(0,.24-c[1]*.004,0);mS(c[1],1,c[1]);draw(MESH.disc,{c:c[2],unlit:true});mPop()}
  for(const sx of[-BLX*.6,BLX*.6])for(const sz of[-FOZ,FOZ]){mPush();mT(sx,.26,sz);mS(1.8,1,1.8);draw(MESH.disc,{c:red,unlit:true});mPop()}}}
function rinkRest(o){const V=VEN;
 for(const s of[-1,1]){mPush();mT(s*GX,0,0);if(s<0)mRY(3.1416);draw(RK.goal);netDraw(s);mPop()}
 if(V.glass)drawT(RK.glass,{c:[.8,.92,1],a:.13});
 if(V.crowd){const j=o.cheer?Math.abs(Math.sin(time*11))*1.6:0,j2=o.cheer?Math.abs(Math.sin(time*11+1))*1.6:0,ex=RX+(V.crowd>1?30:40);
  mPush();mT(0,j,-RZ-24);draw(RK.crowdA);mPop();mPush();mT(0,j,RZ+24);mRY(3.1416);draw(RK.crowdB);mPop();
  /* the ends: what you look at all game from behind your skater */
  mPush();mT(ex,j2,0);mRY(-1.5708);mS(.6,1,1);draw(RK.crowdB);mPop();mPush();mT(-ex,j2,0);mRY(1.5708);mS(.6,1,1);draw(RK.crowdA);mPop();
  if(V.crowd>1){mPush();mT(0,34+j2,-RZ-76);mS(1.12,1,1);draw(RK.crowdC);mPop();mPush();mT(0,34+j2,RZ+76);mRY(3.1416);mS(1.12,1,1);draw(RK.crowdD);mPop()}}
 for(const g of V.glow)sprite(g[0],g[1],g[2],g[3]*(1+.04*Math.sin(time*3+g[0])),g[4],.5,true);
 worldFx(o)}
/* keep a body of radius r on the sheet; returns the wall normal it met, or null */
function rinkClamp(o,r){const ix=RX-CR,iz=RZ-CR,ax=Math.abs(o.x),az=Math.abs(o.z);let n=null;
 if(GM&&GM.half&&o.x<r*.6){o.x=r*.6;n=[1,0]}
 if(ax>ix&&az>iz){const cx=sgn(o.x)*ix,cz=sgn(o.z)*iz,dx=o.x-cx,dz=o.z-cz,d=hyp(dx,dz),lim=CR-r;if(d>lim){const k=lim/d;o.x=cx+dx*k;o.z=cz+dz*k;n=[-dx/d,-dz/d]}}
 else{if(ax>RX-r){o.x=sgn(o.x)*(RX-r);n=[-sgn(o.x),0]}if(az>RZ-r){o.z=sgn(o.z)*(RZ-r);n=[0,-sgn(o.z)]}}
 return n}
/* portraits: everybody photographed once, off the 3D canvas, like the fighter does it */
const PORT={};
function mug(id){if(PORT[id])return PORT[id];const c=CHX[id];if(!c||!FM[id])return null;const M=FM[id],k=c.look.k||'h',s=M.s,ty=(k==='h'||k==='robot'?15.5:k==='neck'?17:k==='dog'?15:17)*s+(HIPUP+(s<.9?1.6:0))*s/* v0.71 the legs got longer in v0.55 and the faces went out of the top of the frame */,d=(k==='h'||k==='robot'?27:34)*s;
 const sv=[RN.fogC,RN.fog,lightDir,lightCol,ambCol,ADT];setLight([.4,.8,.6],[1,.96,.9],[.6,.58,.62]);ADT=0;
 setFog(shade(c.col,.5),900,2000);setCam([d*.45,ty+2,d],[0,ty,0],.5);frameBegin();{/* v0.83 the same moment of the same breath every time: a random one now and then put his hat out of the frame */const A=aState('PT'+id,0,0,.25);A.seed=0;A.t=2.1;A.ph=0}drawFighter({id:'PT'+id,ch:c,x:0,y:0,z:0,yaw:.25,st:'idle',t:0,nowpn:1},{noshadow:true,frozen:true});frameEnd();
 const p=document.createElement('canvas');p.width=p.height=64;const sz=Math.min(cv.width,cv.height);p.getContext('2d').drawImage(cv,(cv.width-sz)/2,(cv.height-sz)/2,sz,sz,0,0,64,64);PORT[id]=p;ANIM.delete('PT'+id);
 RN.fogC=sv[0];RN.fog=sv[1];lightDir=sv[2];lightCol=sv[3];ambCol=sv[4];ADT=sv[5];return p}
