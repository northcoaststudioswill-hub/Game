/* =====================================================================
   LIGHTSWARM 64 - the rules
   Lightswarm, cartridge 6 of the Pocket Lantern, as its own game on the
   Rootdeep 64 engine. Everything in this file is the cartridge's own:
   the keepers, the sprouts, the dark, the Guardian, the cards, the trail,
   Sunkeep's upgrades and the save. The simulation still runs on the
   cartridge's flat field in the cartridge's units (a 240 x 304 view), so
   speeds, ranges, damage and the five-minute clock are the original
   values. The 3D is how it is drawn, not a re-tune.

   Changes from the cartridge, and only these:
   - the analog stick steers at full speed in any direction (the
     cartridge had a d-pad: eight directions);
   - no SWAP CARTRIDGE on the title: there is no shelf;
   - the drawing is gone from here (see draw.js).
   ===================================================================== */
'use strict';
const W=240;let H=304;
const later=(f,ms)=>setTimeout(f,ms);
const RI=n=>(Math.random()*n)|0,pick=a=>a[RI(a.length)],cl=(v,a,b)=>v<a?a:v>b?b:v,TAU=Math.PI*2;
const mmss=t=>{t=Math.max(0,t|0);return((t/60)|0)+':'+('0'+(t%60)).slice(-2)};
/* ---------- save ---------- */
let KEY='lightswarm-v1'; /* each profile has its own save; the first profile keeps the cartridge's key (src/menus.js) */
const ST0=()=>({calm:0,runs:0,bigs:0,wisps:0,supers:0,wins:0,wake:0,maxT:0,maxLv:0,maxW:0,falls:0,winsBy:{},winsAt:{},hallu:0});
const DEF=()=>({seeds:0,up:{glass:0,boots:0,pockets:0,head:0,reroll:0},best:{t:0,calm:0,lv:0},wins:0,runs:0,seen:0,hero:'will',done:{},mast:{},sup:{},stat:ST0()});
let SV=DEF();
function loadSV(){SV=DEF();try{const o=JSON.parse(localStorage.getItem(KEY)||'null');if(o){SV=Object.assign(DEF(),o);SV.up=Object.assign(DEF().up,o.up||{});SV.best=Object.assign(DEF().best,o.best||{});SV.stat=Object.assign(ST0(),o.stat||{});SV.stat.winsBy=Object.assign({},(o.stat||{}).winsBy||{});SV.stat.winsAt=Object.assign({},(o.stat||{}).winsAt||{});SV.done=Object.assign({},o.done||{});SV.mast=Object.assign({},o.mast||{});SV.sup=Object.assign({},o.sup||{});
  if(!o.stat){SV.stat.runs=o.runs||0;SV.stat.wins=o.wins||0;SV.stat.maxT=SV.best.t;SV.stat.maxLv=SV.best.lv;SV.stat.calm=SV.best.calm}}}catch(e){}} /* v0.1 saves carry over what they can */
loadSV();
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(SV))}catch(e){}};

/* ---------- what the sprouts do (one weapon per sprout kind, five levels each) ---------- */
const WP=[
 {n:'EMBER TOSS',d:'Embers fly at the nearest dim buddy.',lv:['One ember at a time','Two embers','Hotter. Passes through one buddy','Three embers','Faster and hotter']},
 {n:'PEB DROP',d:'A Peb is lobbed high and lands with a thump.',lv:['One Peb, a small thump','Bigger thump','Two Pebs','Heavier','Three Pebs, huge thump']},
 {n:'DEW RING',d:'Dews circle you. Anything that touches them is lit.',lv:['Three Dews','Four Dews','Wider ring, brighter','Five Dews','Six Dews, fast']},
 {n:'ZIP LINE',d:'A Zip darts from buddy to buddy in a chain.',lv:['Chains to 3','Chains to 4','Quicker','Chains to 6','Chains to 8, brighter']},
 {n:'LEAF PATCH',d:'Leafs plant a glowing patch. It slows the dark and mends you.',lv:['A small patch','Lasts longer','Wider','Brighter','Two patches']},
 {n:'LUCKY STAR',d:'A star drops on a buddy. More light from every mote.',lv:['One star','Motes +15%','Two stars','Motes +30%','Three stars, bigger']}];
/* things from home (passives, five levels each unless noted) */
const PS=[
 {id:'louie',n:'LOUIE',d:'Louie fetches far motes and brings them to you.',max:3,lv:['He fetches','He runs faster','He carries twice as much']},
 {id:'oil',n:'LANTERN OIL',d:'+20 light, and tops you up by 20.',max:5},
 {id:'boots',n:'TRAIL BOOTS',d:'Walk 8% faster.',max:5},
 {id:'bell',n:'TINY BELL',d:'Motes come to you from 30% further.',max:5},
 {id:'wrench',n:"MARCUS'S WRENCH",d:'All gas, bro. Sprouts shine 12% brighter.',max:5},
 {id:'tea',n:"ERIN'S TEA",d:'Your light slowly mends itself.',max:5},
 {id:'moon',n:'MOON PEBBLE',d:'Sprouts, your move and WHISTLE are ready 8% sooner.',max:5},
 {id:'nectar',n:'NECTAR',d:'Every mote carries 8% more light.',max:5},
 {id:'acorn',n:'ACORN CAP',d:'A hit dims your light 8% less.',max:5}];
/* finds: one-of-a-kind things from the valley, offered every fifth level. Some have to be opened on the trail first. */
const RL=[
 {id:'shard',n:'SUN SHARD',d:'A piece of the old Lantern. Your light reaches further and slowly mends.'},
 {id:'datac',n:'DATA CENTER KEY',d:'The machine that keeps the valley running. Every level shows four cards.'},
 {id:'coin',n:'GOLD COIN',d:'Half again as many seeds come home, and motes carry a little more.'},
 {id:'feather',n:'BLUE FEATHER',d:'Walk 12% faster. Your move is ready a fifth sooner.'},
 {id:'cuya',n:'CUYAPUP',d:'The river is on fire. Again. It walks with you and tackles the dark.',bud:'CUYAPUP'},
 {id:'bess',n:'BESSLING',d:'Something big just moved under the water. It walks with you.',bud:'BESSLING',goal:'big5'},
 {id:'grass',n:'GRASSKIN',d:'A footprint people will argue about. It walks with you.',bud:'GRASSKIN',goal:'lv20'},
 {id:'lamp',n:'SOUL LAMP',d:'It keeps a little light. Once, when yours goes out, it gives it back.',goal:'fall3'},
 {id:'key',n:'OLD KEY',d:'Every gift holds one more pick.',goal:'wisp3'},
 {id:'chip',n:'STAR CHIP',d:'Your SUPER fills 30% sooner.',goal:'su15'},
 {id:'moonb',n:'MOONBLOOM',d:'It only opens in the dark. Under a third light, sprouts shine 40% brighter.',goal:'t430'},
 {id:'scale',n:"BESSIE'S SCALE",d:'WHISTLE is ready twice as often and hits three times as hard.',goal:'c2500'},
 {id:'sigil',n:'SIGIL STONE',d:'It remembers the Guardian. 30% more light on big buddies and Guardians.',goal:'win2'}];

/* lasting upgrades bought with seeds at Sunkeep */
const UPS=[
 {id:'glass',n:'LANTERN GLASS',d:'+15 light at the start',c:[12,30,60]},
 {id:'boots',n:'WORN-IN BOOTS',d:'+5% walking speed',c:[12,30,60]},
 {id:'pockets',n:'BIG POCKETS',d:'+20% mote reach',c:[10,25,50]},
 {id:'head',n:'HEAD START',d:'Start with one more pick',c:[20,45,90]},
 {id:'reroll',n:"ERIN'S SECOND LOOK",d:'+1 reroll each expedition',c:[15,35,70]}];

/* ---------- the keepers: everyone who has turned up more than once, each played the way the lore has them ----------
   st = the sprout kind they lead with. at = what A does. Passives are read where they apply (search h.id). */
const HERO=[
 {id:'will',s2:"BIKE LANE",sd2:"Five bikes come down the lane you are facing. They do not brake.",q2:"ON YOUR LEFT.",idle:["ERIN AND I WERE PLANNING A WEDDING.", "NOBODY KNOWS WHO CALLED US HERE."],n:'WILL',tag:'THE KEEPER. THROWS FIRST, ASKS LATER.',ko:'will',st:0,hp:100,col:'#3a6ea8',pas:'SHIPPED IT: sprouts throw 10% sooner.',an:'CHARGE',ad:'The swarm surges the way you face.',at:'surge',acd:7,
  su:'HASBARA',sd:'An idea arrives from somewhere. Every buddy in sight stops to have it explained.',
  q:{go:['SPROUTS FIRST. QUESTIONS LATER.','I GOT HERE LAST. I KNOW.'],lv:['SHIPPED IT.','THAT WAS A FEATURE, NOT A BUG.'],low:['THIS IS FINE. PUSHING TO MAIN.'],big:['GG.'],boss:['IS THAT A SNAKE ON A CIRCUS TRUNK?'],su:['I JUST HAD AN IDEA.'],win:['GG. PUSHING TO MAIN.']}},
 {id:'erin',s2:"SPROUT STAMPEDE",sd2:"For seven seconds the whole swarm throws more than twice as fast.",q2:"EVERYBODY. NOW.",idle:["SOMEBODY KEPT THIS LIGHT BEFORE US.", "LOUIE LOOKS AFTER THE SNACKS."],n:'ERIN',tag:'KEEPER OF THE GARDEN.',ko:'erin',spr:'ERIN',st:4,hp:100,col:'#58a868',goal:'first',pas:'GREEN THUMB: her light mends itself, and berries turn up three times as often.',an:'TOWEL WHIP',ad:'A whip all the way round you.',at:'ring',acd:6,ar:52,admg:20,
  su:'LOUIE AIRLINES',sd:'Louie folds into a paper plane, ears for wings, and loops the whole field.',
  q:{go:['NICE AND STEADY.','A SLOW DAY IS STILL A GOOD DAY.'],lv:['THEY WATCH THE LIGHT.','GOOD. KEEP GOING.'],low:['OKAY. THAT ONE HURT.'],big:['GO WATER YOURSELF.'],boss:['IT IS ONLY DIM. IT IS NOT GONE.'],su:['LOUIE. PLANE.'],win:['GOOD BOY. GOOD EVERYBODY.']}},
 {id:'marcus',s2:"THE FINAL BET",sd2:"A coin. Heads, every small buddy in sight goes home. Tails, it costs him light.",q2:"DOUBLE OR NOTHING, BRO.",idle:["DEREK AND I WERE MID JOB, BRO.", "I GOT PLANS FOR THAT POND."],n:'MARCUS',tag:'PLUMBING BOSS. ALL GAS, BRO.',ko:'marcus',spr:'MARCUS',st:1,hp:100,col:'#d06818',goal:'c250',pas:'DOUBLE OR NOTHING: sprouts shine 15% brighter, and every gift is two picks.',an:'DAB CLOUD',ad:'A cloud ahead of you. The dark walks slow in it.',at:'cloud',acd:8,
  su:'THE DAB RIG',sd:'Marcus gets the rig out. The whole field goes very, very slow.',
  q:{go:['FLOW PROS, BABY.','I SUPERVISE.'],lv:['BUILT DIFFERENT, BRO.','I HAD MONEY ON THAT, BRO.'],low:['BRO. BRO. BRO.'],big:['DAP ME UP.'],boss:['I GOT A GUY FOR SNAKES. IT IS ME.'],su:['HOLD THIS, BRO.'],win:['BRO.']}},
 {id:'derek',s2:"BURST PIPE",sd2:"A main goes. The wave carries everything away from him.",q2:"THAT IS NOT UP TO CODE.",idle:["MARCUS OWES ME FOR GAS.", "A LAZY RIVER. HIS IDEA."],n:'DEREK',tag:'FLOW PROS. ON TIME. EVERY TIME.',st:3,hp:95,col:'#1c64c8',goal:'big',pas:'ON TIME: walks 15% faster, and PULL UP is ready a third sooner.',an:'PULL UP',ad:'The swarm surges the way you face.',at:'surge',acd:4.8,
  su:'DEREK PULLS UP',sd:'The Flow Pros truck comes through. Three times. Things fall out the back.',
  q:{go:['ON TIME. EVERY TIME.','MARCUS SAID IT WAS A QUICK JOB.'],lv:['THAT IS BILLABLE.','PUT IT ON THE INVOICE.'],low:['I LEFT THE TRUCK RUNNING.'],big:['THAT ONE IS COMING ON THE VAN.'],boss:['NOT IN THE QUOTE.'],su:['PULLING UP.'],win:['JOB DONE. WHO IS PAYING?']}},
 {id:'mama',s2:"YUKON",sd2:"The big white Yukon backs straight through. Once. That is enough.",q2:"DON'T MAKE ME TURN THIS AROUND.",idle:["RUBY IS ASLEEP. FINALLY.", "THE YUKON IS PARKED AT SUNKEEP."],n:'MAMA',tag:'RUNS ON NO SLEEP.',ko:'mama',st:2,hp:105,col:'#983848',goal:'t4',pas:'UP SINCE 4: everything is ready 15% sooner, and she walks 8% faster.',an:'MOM VOICE',ad:'Everything near you stops dead.',at:'ring',acd:7,ar:64,admg:8,astun:2.2,
  su:'RUBY TEMPER TANTRUM',sd:'Ruby does not want to go home. Five stomps. Everything on the field feels them.',
  q:{go:['I HAVE BEEN UP SINCE 4.','USE YOUR INSIDE FISTS.'],lv:['SHHH. NAP TIME.','ONE. TWO. DO NOT MAKE ME SAY THREE.'],low:["DON'T MAKE ME TURN THIS YUKON AROUND."],big:['NAP TIME FOR YOU TOO.'],boss:["RUBY. MOMMY'S BUSY."],su:['RUBY. GO AHEAD.'],win:['EVERYBODY IN THE YUKON.']}},
 {id:'corbin',s2:"007",sd2:"Nobody can see him for six seconds, and his sprouts shine twice as bright.",q2:"SNEAKY KISS.",idle:["...CAN I GET A KISS, THOUGH?", "ONE QUESTION."],n:'CORBIN',tag:'ONE QUESTION. EVERY SINGLE TIME.',ko:'kiss',st:5,hp:95,col:'#f078a8',goal:'su5',pas:'SMOOCH: some calmed buddies leave a heart that mends you.',an:'KISS',ad:'A blown kiss that goes through everything.',at:'shot',acd:5,ag:'heart',admg:26,
  su:'CAN I GET A KISS?',sd:'He asks. Every small buddy in sight says yes and goes home.',
  q:{go:['CAN I GET A KISS?','CAN I GET A KISS, MAN?'],lv:['CAN I GET A KISS?','...CAN I GET A KISS?'],low:['CAN I GET A... OW.'],big:['CAN I GET A BIG KISS?'],boss:['CAN IT GET A KISS?'],su:['CAN I GET A KISS?'],win:['I GOT A KISS.']}},
 {id:'scout',s2:"WISP LIGHT",sd2:"The Lanternwisp comes. For eight seconds the dark is thin and it burns.",q2:"THERE SHE IS.",idle:["SHE WALKS THE OLD GATEHOUSE AT NIGHT.", "MELONKIN: SHY. NOTED."],n:'SCOUT',tag:'WRITES EVERYTHING DOWN.',spr:'SCOUT',st:3,hp:90,col:'#3c8840',goal:'wisp',pas:'SHARP EYES: sees further in the dark, reaches motes from further, learns 12% more from each.',an:'BUG NET',ad:'Sweeps in every mote for a long way round.',at:'net',acd:5,
  su:'FIELD NOTES',sd:'Everything in sight holds still to be sketched. For ten seconds, every buddy leaves an extra mote.',
  q:{go:['EVER SEEN THE WISP?','I HAVE NEVER CAUGHT ONE MYSELF.'],lv:['WRITING THAT DOWN.','NEW ENTRY.'],low:['NOTE: THEY BITE.'],big:['THAT GOES IN THE GUIDE.'],boss:['OH. OH, THAT IS A BIG ENTRY.'],su:['HOLD STILL, PLEASE.'],win:['FIELD GUIDE COMPLETE. FOR TODAY.']}},
 {id:'ranger',s2:"TRAIL POST",sd2:"He plants a lantern post. Its ring mends him and burns the dark for ten seconds.",q2:"STAY BY THE POST.",idle:["OLD THORNBACK GUARDED A LIGHT ONCE.", "STAY ON THE DIRT."],n:'RANGER',tag:'WATCHES THE PATHS. SAYS LITTLE.',spr:'RANGER',st:1,hp:140,col:'#506838',goal:'w5',pas:'OLD STONES: 40 more light, a slower walk, and Pebs land a quarter wider.',an:'BOULDER',ad:'Rolls one. It does not stop for anything.',at:'shot',acd:6.5,ag:'rock',admg:34,
  su:'ROCKSLIDE',sd:'He has strong opinions about boulders. Here are fourteen of them.',
  q:{go:['PATH IS CLEAR. FOR NOW.','OLD STONES HUM AT NIGHT.'],lv:['HM.','GOOD.'],low:['HM. NOT GOOD.'],big:['OFF THE PATH.'],boss:['THAT IS NOT A BOULDER.'],su:['MIND YOUR HEADS.'],win:['PATH IS CLEAR.']}},
 {id:'bibi',s2:"IRON DOME",sd2:"The big one. Six seconds under it, and it shoves back whatever leans on it.",q2:"TEMPORARILY.",idle:["THREE THOUSAND YEARS. IT WAS PROMISED.", "THE DOME IS TEMPORARY."],n:'KING BIBI',tag:'PRIME MINISTER. AGAIN. AND AGAIN.',ko:'bibi',st:2,hp:110,col:'#3a5a9a',goal:'win',pas:'IRON DOME: the dome takes one hit for him every 14 seconds.',an:'IRON DOME',ad:'Raise it. Nothing touches you. Temporarily.',at:'ring',acd:9,ar:46,admg:14,adome:2.6,
  su:'THE COALITION',sd:'Six lit buddies turn up to walk with him. It holds for a while.',
  q:{go:['STAY CALM. I AM RAISING THE DOME.','TEMPORARILY.'],lv:['NEXT QUESTION.','I ALWAYS COME BACK.'],low:['THIS IS A RED LINE.'],big:['WELCOME TO THE COALITION.'],boss:['A DIM GUARDIAN SPELLS PERIL FOR THE KINGDOM.'],su:['THE COALITION HOLDS.'],win:['I ALWAYS COME BACK.']}},
 {id:'bottie',s2:"AIR SUPPORT",sd2:"Ten strikes from above, each on the strongest thing in sight.",q2:"CLANK CLANK. INCOMING.",idle:["BIG RED BUTTON. DO NOT PRESS.", "BZZT. I AM HELPING."],n:'LIL BOTTIE',tag:'CLANKER GUNS. CHAIN STUN.',ko:'chrome',sw:'BOTTIE',st:0,hp:80,col:'#7050a0',goal:'win3',pas:'CLANKER GUNS: fires by himself, all the time. Less light than anyone.',an:'CLANKERS',ad:'Seven shots in a fan.',at:'shot',acd:4,ag:'bullet',admg:12,an2:7,
  su:'NUKE THE DATA CENTER',sd:'The big red button. Every small buddy in sight is reset. It costs him some light.',
  q:{go:['BZZT. HERE TO HELP. PROBABLY.','SMILE.EXE LOADING.'],lv:['CLANK CLANK.','SMILE.EXE COMPLETE.'],low:['I MIGHT JUST HIT MY RATE LIMIT.'],big:['YOU JUST GOT CHAINED.'],boss:['BIG. RED. SNAKE. DO NOT PRESS.'],su:['OOPS IN ADVANCE.'],win:['THIS WAS FOR MY FEED.']}}];
const heroOf=id=>HERO.find(h=>h.id===id)||HERO[0];
/* the keeper's trail: every unlock is something you did, not something you bought */
const GOALS=[
 {id:'first',n:'FIRST STEPS',d:'Come home from any expedition',p:s=>[Math.min(1,s.runs),1],rw:'ERIN joins. LOUIE can be found.'},
 {id:'c250',n:'A GOOD START',d:'Calm 250 buddies in all',p:s=>[s.calm,250],rw:'MARCUS joins'},
 {id:'t3',n:'THREE MINUTES',d:'Last 3:00 on one expedition',p:s=>[s.maxT,180],rw:'PEB sprouts join the swarm',f:mmss},
 {id:'big',n:'THE BIG ONE',d:'Calm a big buddy',p:s=>[s.bigs,1],rw:'DEREK joins'},
 {id:'lv10',n:'GROWING',d:'Reach level 10 on one expedition',p:s=>[s.maxLv,10],rw:'LEAF sprouts join the swarm'},
 {id:'wisp',n:'EVER SEEN THE WISP?',d:'Catch a Lanternwisp',p:s=>[s.wisps,1],rw:'SCOUT joins'},
 {id:'t4',n:'UP SINCE 4',d:'Last 4:00 on one expedition',p:s=>[s.maxT,240],rw:'MAMA joins',f:mmss},
 {id:'c1000',n:'A THOUSAND LIGHTS',d:'Calm 1000 buddies in all',p:s=>[s.calm,1000],rw:'LUCKY sprouts join the swarm'},
 {id:'w5',n:'FULL BLOOM',d:'Get any sprout kind to LV 5',p:s=>[s.maxW,5],rw:'RANGER joins'},
 {id:'su5',n:'SHOWTIME',d:'Use a SUPER 5 times',p:s=>[s.supers,5],rw:'CORBIN joins'},
 {id:'wake',n:'IT STIRS',d:'Be there when the Guardian wakes',p:s=>[s.wake,1],rw:'MOON PEBBLE can be found'},
 {id:'win',n:'THE HOLLOW REMEMBERS',d:'Light the Guardian',p:s=>[s.wins,1],rw:'KING BIBI joins'},
 {id:'win3',n:'EVERYBODY HELPS',d:'Light the Guardian with 3 keepers',p:s=>[Object.keys(s.winsBy).length,3],rw:'LIL BOTTIE joins. Somehow.'},
 {id:'fall3',n:'IT KEEPS A LITTLE',d:'Have the light go out 3 times',p:s=>[s.falls,3],rw:'SOUL LAMP can be found'},
 {id:'big5',n:'BIG FRIENDS',d:'Calm 5 big buddies in all',p:s=>[s.bigs,5],rw:'BESSLING can be found'},
 {id:'wisp3',n:'SHE KNOWS YOU NOW',d:'Catch 3 Lanternwisps in all',p:s=>[s.wisps,3],rw:'OLD KEY can be found'},
 {id:'lv20',n:'FULL SWARM',d:'Reach level 20 on one expedition',p:s=>[s.maxLv,20],rw:'GRASSKIN can be found'},
 {id:'t430',n:'NIGHT BLOOM',d:'Last 4:30 on one expedition',p:s=>[s.maxT,270],rw:'MOONBLOOM can be found',f:mmss},
 {id:'su15',n:'ENCORE',d:'Use a SUPER 15 times',p:s=>[s.supers,15],rw:'STAR CHIP can be found'},
 {id:'c2500',n:'SOMETHING IN THE LAKE',d:'Calm 2500 buddies in all',p:s=>[s.calm,2500],rw:"BESSIE'S SCALE can be found"},
 {id:'win2',n:'TWO STONES',d:'Light the Guardian twice',p:s=>[s.wins,2],rw:'SIGIL STONE can be found'},
 {id:'c5000',n:'KEEPER OF THE VALLEY',d:'Calm 5000 buddies in all',p:s=>[s.calm,5000],rw:'+60 seeds',seeds:60}];
const KIND_GOAL={1:'t3',4:'lv10',5:'c1000'},ITEM_GOAL={louie:'first',moon:'wake'};
const has=id=>!id||!!SV.done[id],heroOpen=h=>has(h.goal);
function checkGoals(){const o=[];for(const q of GOALS){if(SV.done[q.id])continue;const[a,b]=q.p(SV.stat);if(a>=b){SV.done[q.id]=1;if(q.seeds)SV.seeds+=q.seeds;o.push(q)}}return o}
/* mastery: each keeper has five ranks of their own, earned by buddies calmed as them */
const MR=[0,200,600,1500,3000],MRW=['','+10 light','A second SUPER to choose','Starts with one more pick','Leads with a LV 2 sprout'];
/* keeper rank: one for the whole save, from every buddy ever calmed. Each rank pays seeds. (Sprouts has a Keeper Rank too.) */
const krOf=c=>{let k=1,need=120;while(c>=need){c-=need;k++;need+=90}return[k,c,need]},krPay=k=>3+k;
const supOf=h=>rankOf(h.id)>=3&&SV.sup[h.id]?1:0,supName=(h,k)=>k?h.s2:h.su;
const rankOf=id=>{const c=SV.mast[id]||0;let k=1;for(let i=1;i<MR.length;i++)if(c>=MR[i])k=i+1;return k};

/* ---------- the dark ---------- */
const EN={
 CINDERCAP:{hp:10,spd:24,dmg:7,r:7,sz:18,xp:1},
 ZIPWIG:{hp:7,spd:50,dmg:6,r:6,sz:16,xp:1,ai:'zig'},
 CLOVERIMP:{hp:12,spd:36,dmg:7,r:6,sz:16,xp:1},
 DRIZZLET:{hp:16,spd:30,dmg:7,r:7,sz:18,xp:1},
 PEBBLIT:{hp:46,spd:15,dmg:12,r:9,sz:22,xp:3},
 FERNFANG:{hp:24,spd:26,dmg:11,r:8,sz:20,xp:2,ai:'charge'},
 MELONKIN:{hp:32,spd:32,dmg:10,r:8,sz:20,xp:2},
 BOULDERHOUND:{hp:360,spd:29,dmg:15,r:14,sz:40,xp:0,elite:1},
 BLOOMBOAR:{hp:700,spd:33,dmg:17,r:15,sz:44,xp:0,elite:1},
 LANTERNWISP:{hp:40,spd:60,dmg:0,r:8,sz:20,xp:0,ai:'flee',wisp:1},
 PYTHORN:{hp:4200,spd:27,dmg:18,r:22,sz:64,xp:0,boss:1,ai:'boss'}};
const BOSS_AT=300;
/* the place of the current expedition (places.js) */
const PL=()=>placeOf(RN&&RN.pl);
const hsh=(a,b)=>{let h=(a*73856093)^(b*19349663);h=(h^(h>>>13))*1274126177;return(h^(h>>>16))>>>0};

/* ---------- state ---------- */
const G={s:'title',mi:0,t:0,si:0,ui:0,ci:0,pi:0,lock:0,cards:[],gift:0,note:'',noteT:0,rep:null,ip:0};
let RN=null,sT={};
const say=(k,gap,f)=>{const n=G.t;if((sT[k]||0)>n)return;sT[k]=n+gap;f()};
function newRun(hid,pid){const h=heroOf(hid),rk=rankOf(h.id),st=h.st,hp=h.hp+15*SV.up.glass+(rk>=2?10:0)+(h.id==='ranger'?0:0);
 RN={t:0,pl:pid||'hollow',h,P:{x:0,y:0,fx:0,fy:1,mv:0,inv:0},hp,max:hp,xp:0,need:6,lv:1,calm:0,elites:0,seeds:0,
  w:[0,0,0,0,0,0],wt:[0,0,0,0,0,0],p:{louie:0,oil:0,boots:0,bell:0,wrench:0,tea:0,moon:0,nectar:0,acorn:0},
  en:[],pr:[],ep:[],mo:[],fx:[],pa:[],it:[],sw:[],fr:[],zl:[],pt:[],lob:[],st:[],su:[],
  spT:1,ev:{},aCd:0,bCd:0,ch:null,wh:0,ring:null,shake:0,freeze:0,queue:SV.up.head+(rk>=4?1:0),rr:SV.up.reroll,boss:null,won:0,dead:0,lou:null,cam:{x:-W/2,y:-H/2},ban:null,tip:0,start:h.id,hurtT:0,dmgTaken:0,
  sm:0,smNeed:160,sk:supOf(h),r:{},rq:0,rad:null,radQ:[],pop:null,cheer:0,idleT:22,stamp:0,spy:0,wl:0,bigDome:0,lampUsed:0,rdyPop:0,say:null,sayT:0,dome:0,domeCd:0,gT:0,bigs:0,wisps:0,supers:0,woke:0,notes:0};
 RN.w[st]=rk>=5?2:1;syncSwarm();SV.runs++;SV.hero=h.id;store();banner('EXPEDITION: '+PL().n,'CARRY THE LIGHT. THE SPROUTS DO THE THROWING.',4);quip('go',1)}
/* the radio from Sunkeep: somebody back home (never the keeper you are playing), a face and a line */
function radio(who,alt,s){const N=RN;if(!N)return;const id=N.h.id===who?alt:who;if(!id||id===N.h.id)return;N.radQ.push({h:heroOf(id),s});if(N.radQ.length>3)N.radQ.shift()}
const RADIO=[[18,'erin','marcus','SUNKEEP HERE. WE CAN SEE YOUR LIGHT FROM THE GATE.'],[75,'marcus','derek','FLOW PROS NEVER HAD A JOB LIKE THIS, BRO.'],[105,'scout','erin','THEY ARE NOT ANGRY. THEY JUST CANNOT SEE.'],
 [150,'bibi','erin','CITIZENS. THE DOME STAYS UP. TEMPORARILY.'],[195,'ranger','erin','EVERY PLACE HAS A GUARDIAN. THIS ONE SLEEPS ON A TRUNK.','hollow'],[225,'bottie','marcus','BZZT. NICE LIGHT. IT WOULD LOOK GOOD ON MY FEED.'],
 [262,'erin','will','IT SLIPPED OFF A CIRCUS TRAIN IN 1944. IT NEVER STOPPED GROWING.','hollow'],[284,'marcus','derek','FOUR GUARDIANS, FOUR SIGILS. THIS IS ONE OF THEM, BRO.']];
/* one voice at a time, never over a banner */
function quip(k,force){const N=RN;if(!N||!N.h.q[k])return;if(!force&&(N.sayT>0||Math.random()<.35))return;N.say={s:pick(N.h.q[k]),t:2.6};N.sayT=force?4:9}
const banner=(a,b,t=3)=>{RN.ban={a,b,t,T:t}};
const mul=()=>{const i=RN.h.id,q=RN.r,HP=RN.h.P||{};return{dmg:(HP.dmg||1)*(1+.12*RN.p.wrench)*(i==='marcus'?1.15:1)*(q.moonb&&RN.hp<RN.max*.34?1.4:1)*(RN.spy>0?2:1),cd:(HP.cd||1)*Math.pow(.92,RN.p.moon)*(i==='mama'?.85:1),wcd:i==='will'?.9:1,spd:(HP.spd||1)*60*(1+.05*SV.up.boots)*(1+.08*RN.p.boots)*(i==='derek'?1.15:i==='mama'?1.08:i==='ranger'?.92:i==='louie'?1.12:i==='elder'?.9:i==='grok'?.86:1)*(q.feather?1.12:1),reach:(HP.reach||1)*26*(1+.2*SV.up.pockets)*(1+.3*RN.p.bell)*(i==='scout'?1.4:i==='astra'?2:i==='louie'?1.25:1),mote:(HP.mote||1)*(1+(RN.w[5]>=4?.3:RN.w[5]>=2?.15:0))*(i==='scout'?1.12:1)*(1+.08*RN.p.nectar)*(q.coin?1.1:1)*(i==='pip'?1.2:1)}};
function syncSwarm(){const N=RN,want=[];for(let t=0;t<6;t++)for(let i=0;i<(N.w[t]?N.w[t]+1+(N.h.id==='king'?1:0):0);i++)want.push(t);
 while(N.sw.length<want.length){const t=want[N.sw.length];N.sw.push({t,x:N.P.x+R(-8,8),y:N.P.y+R(-8,8),a:R(0,TAU),i:N.sw.length})}
 N.sw.forEach((s,i)=>{s.t=want[i];s.i=i})}

/* ---------- spawning: the dark comes in waves, thicker by the minute ---------- */
function spawn(id,x,y){const N=RN,D=EN[id],k=1+N.t/85+Math.pow(N.t/165,2),a=N.P.mv&&Math.random()<.5?Math.atan2(N.P.fy,N.P.fx)+R(-1.1,1.1):R(0,TAU),d=Math.hypot(W,H)/2+24;
 const e={id,D,x:x===undefined?N.P.x+Math.cos(a)*d:x,y:y===undefined?N.P.y+Math.sin(a)*d:y,hp:D.hp*(D.boss||D.wisp?1:k),spd:D.spd*R(.9,1.1)*(D.boss?1:1+N.t/650),fl:0,kx:0,ky:0,stun:0,slow:0,a:R(0,TAU),dh:0,ph:0,pt:0,cd:R(1,2),fx:-1,life:D.wisp?16:0};
 e.max=e.hp;N.en.push(e);return e}
function ring(id,n,d=150){for(let i=0;i<n;i++){const a=i/n*TAU;spawn(id,RN.P.x+Math.cos(a)*d,RN.P.y+Math.sin(a)*d)}}
function pickType(t){const w=[['CINDERCAP',t<200?10:4],['ZIPWIG',t>30?4:0],['CLOVERIMP',t>60?3:0],['PEBBLIT',t>90?2:0],['FERNFANG',t>150?3:0],['DRIZZLET',t>180?2:0],['MELONKIN',t>210?5:0]];
 let s=0;for(const q of w)s+=q[1];let x=Math.random()*s;for(const q of w){x-=q[1];if(x<0)return q[0]}return'CINDERCAP'}
const EVENTS=[[45,'wisp'],[60,'pack'],[120,'elite1'],[150,'pack'],[180,'ringD'],[205,'wisp'],[240,'elite2'],[270,'pack2'],[BOSS_AT,'boss']];
function director(dt){const N=RN,t=N.t;
 for(const [at,k] of EVENTS)if(t>=at&&!N.ev[at]){N.ev[at]=1;
  if(k==='wisp'){spawn('LANTERNWISP');banner('A LANTERNWISP!','CATCH HER LIGHT FOR A GIFT',2.5);snd(1319,.12,1760,'sine',.05)}
  else if(k==='pack'){const a=R(0,TAU);const L=PL();for(let i=0;i<10;i++)spawn(L.pack,N.P.x+Math.cos(a)*170+R(-24,24),N.P.y+Math.sin(a)*170+R(-24,24))}
  else if(k==='pack2'){for(let q=0;q<3;q++){const a=R(0,TAU);for(let i=0;i<8;i++)spawn(PL().pack2,N.P.x+Math.cos(a)*175+R(-24,24),N.P.y+Math.sin(a)*175+R(-24,24))}}
  else if(k==='ringD'){ring(PL().ringD,18,160);banner('THEY ARE ALL AROUND YOU','B: WHISTLE SHOVES THEM BACK',2.5);snd(196,.3,98,'sawtooth',.05)}
  else if(k==='elite1'||k==='elite2'){const L=PL(),id=k==='elite1'?L.e1:L.e2;spawn(id);banner('A BIG ONE',(EN[id].n||id)+' HAS FORGOTTEN THE MOST',2.5);snd(147,.35,73,'sawtooth',.06)}
  else if(k==='boss'){const L=PL();N.boss=spawn(L.g);N.boss.cd=2.5;banner('A DIM GUARDIAN STIRS',(EN[L.g].n||L.g)+', GUARDIAN OF '+L.n,3.5);N.woke=1;N.sayT=0;later(()=>{if(RN===N){if(N.pl==='hollow')quip('boss',1);else{N.say={s:L.bossQ,t:3};N.sayT=5}}},3600);N.shake=.5;snd(98,.6,49,'sawtooth',.08);later(()=>snd(73,.7,37,'sawtooth',.08),300)}}
 if(N.won)return;const rate=(1+t/27)*(N.boss?.5:1),cap=N.boss?90:140;
 N.spT-=dt;while(N.spT<=0){N.spT+=1/rate;if(N.en.length<cap)spawn(PL().pick(t))}}

/* ---------- light on a buddy ---------- */
function hit(e,dmg,kx=0,ky=0,quiet){const N=RN;if(e.gone)return;e.hp-=dmg*mul().dmg*(N.r.sigil&&(e.D.elite||e.D.boss)?1.3:1);if(!quiet)e.fl=.07;const kb=e.D.boss?0:e.D.elite?.25:1;e.kx+=kx*kb;e.ky+=ky*kb;
 if(e.hp<=0)calm(e);else say('hit',.05,()=>snd(R(420,520),.03,0,'square',.02))}
function calm(e){const N=RN;if(e.gone)return;e.gone=1;N.calm++;const D=e.D;if(D.hallu){SV.stat.hallu=(SV.stat.hallu||0)+1;if(Math.random()<.12)N.fx.push({k:'txt',s:pick(OHIO),x:e.x,y:e.y-D.sz,t:0,c:'#ff2e88'})}if(D.split&&!N.won)for(let k=0;k<3;k++)spawn(D.split,e.x+R(-8,8),e.y+R(-8,8));N.sm=Math.min(N.smNeed,N.sm+(D.elite?12:1)*(N.r.chip?1.3:1));if(N.calm%100===0){N.pop={s:N.calm+' HOME',t:0};snd(1047,.08);later(()=>snd(1319,.15),80)}if(N.notes>0&&D.xp)mote(e.x+R(-5,5),e.y+R(-5,5),1);if(N.h.id==='corbin'&&!D.boss&&Math.random()<.06)N.it.push({k:'heart',x:e.x,y:e.y,t:0});
 N.fx.push({k:'calm',id:e.id,sz:D.sz,x:e.x,y:e.y,t:0,ax:e.x-N.P.x,ay:e.y-N.P.y,big:D.elite||D.boss});
 for(let i=0;i<(D.elite?12:5);i++)N.pa.push({x:e.x,y:e.y-6,vx:R(-50,50),vy:R(-70,-10),l:R(.3,.6),c:pick(['#fff8a0','#f8e060','#ffffff'])});
 if(D.boss){win();return}
 if(D.xp)mote(e.x,e.y,D.xp);if(D.xp&&N.w[5]&&Math.random()<.12)mote(e.x+R(-6,6),e.y+R(-6,6),1);
 if(D.elite){N.elites++;N.bigs++;quip('big',1);if(N.bigs===1)radio('ranger','erin','BIG ONE OFF THE PATH. IT HAD FORGOTTEN THE MOST.');N.it.push({k:'chest',x:e.x,y:e.y,t:0});for(let i=0;i<8;i++)mote(e.x+R(-16,16),e.y+R(-16,16),2);if(N.fr.filter(f=>!f.sm&&!f.star).length<2)N.fr.push({id:e.id,x:e.x,y:e.y,cd:1,tg:null,fx:-1});N.freeze=.08;N.shake=.3;
  banner((D.n||e.id)+' REMEMBERS','IT WALKS WITH YOU NOW',2.5);snd(523,.1);later(()=>snd(784,.1),90);later(()=>snd(1047,.22),180)}
 else if(D.wisp){N.wisps++;radio('scout','erin','YOU CAUGHT HER LIGHT. I HAVE NEVER MANAGED THAT.');N.it.push({k:'chest',x:e.x,y:e.y,t:0});snd(1319,.1,1976,'sine',.05)}
 else{if(Math.random()<(N.h.id==='erin'?.036:.012))N.it.push({k:'berry',x:e.x,y:e.y,t:0});say('calm',.045,()=>snd(R(700,980),.05,R(1100,1400),'sine',.03))}}
function mote(x,y,v){const N=RN;if(N.mo.length>240){const o=N.mo[RI(60)];o.v+=v;return}N.mo.push({x,y,v,pull:0,a:R(0,TAU)})}
function hurt(d){const N=RN;if(N.P.inv>0||N.won||N.dead)return;if(N.h.id==='bibi'&&N.domeCd<=0){N.domeCd=14;N.P.inv=.8;N.dome=.5;snd(880,.12,440,'triangle',.05);N.fx.push({k:'txt',s:'DOME',x:N.P.x,y:N.P.y-18,t:0,c:'#a8c8ff'});return}const lo0=N.hp<N.max*.3;d*=1-.08*N.p.acorn;if(N.h.id==='grok')d*=.8;N.hp-=d;N.dmgTaken+=d;N.P.inv=.7;N.shake=.25;N.hurtT=.3;noise(.09,.4,500,'lowpass');snd(180,.12,90,'square',.05);
 if(N.hp<=0&&N.r.lamp&&!N.lampUsed){N.lampUsed=1;N.hp=N.max*.5;N.P.inv=2.5;N.fx.push({k:'flash',x:N.P.x,y:N.P.y,t:0});N.wh=.5;for(const e of N.en){const dx=e.x-N.P.x,dy=e.y-N.P.y,q=Math.hypot(dx,dy)||1;if(q<110){e.kx+=dx/q*260;e.ky+=dy/q*260;e.stun=1.5}}banner('THE SOUL LAMP','IT KEPT A LITTLE LIGHT FOR YOU',3);radio('erin','marcus','THE LAMP GAVE IT BACK. DO NOT WASTE IT.');snd(523,.15);later(()=>snd(784,.3),140)}
 else if(N.hp<=0){N.hp=0;N.dead=.001;snd(220,.5,55,'sine',.08)}else if(!lo0&&N.hp<N.max*.3)quip('low',1)}
function gain(v){const N=RN;N.xp+=v*mul().mote;say('mote',.035,()=>snd(1320+Math.min(600,N.xp/N.need*600),.03,0,'sine',.025));
 while(N.xp>=N.need){N.xp-=N.need;N.lv++;N.need=Math.round(5+N.lv*5+N.lv*N.lv*.2);N.queue++;if(N.lv%5===0)N.rq++;quip('lv');N.cheer=.9;N.fx.push({k:'lvl',x:N.P.x,y:N.P.y,t:0});N.fx.push({k:'txt',s:'LEVEL '+N.lv,x:N.P.x,y:N.P.y-22,t:0,c:'#a8f080'})}}
function win(){const N=RN;N.won=.001;N.boss=null;N.freeze=.25;N.shake=.6;N.ep.length=0;for(const e of N.en)if(!e.gone)later(()=>{if(RN===N)calm(e)},R(100,900));
 snd(523,.12);later(()=>snd(659,.12),120);later(()=>snd(784,.12),240);later(()=>snd(1047,.5),360);banner((EN[PL().g].n||PL().g)+' REMEMBERS','THE '+PL().sig+' GOES HOME TO THE LANTERN',5);later(()=>{if(RN===N)quip('win',1)},1500)}

/* ---------- the cards ---------- */
function options(){const N=RN,o=[];for(let t=0;t<6;t++)if(N.w[t]<5&&(N.w[t]>0||has(KIND_GOAL[t])))o.push({k:'w',t,lv:N.w[t]});for(const p of PS)if(!(p.id==='louie'&&N.h.id==='louie')&&N.p[p.id]<p.max&&has(ITEM_GOAL[p.id]))o.push({k:'p',p,lv:N.p[p.id]});return o}
function deal(){const N=RN;G.ct=0;
 if(N.rq>0){const o=RL.filter(q=>has(q.goal)&&!N.r[q.id]),c=[];while(c.length<3&&o.length){const q=pick(o);o.splice(o.indexOf(q),1);c.push({k:'r',r:q})}if(c.length){G.cards=c;G.ci=0;G.lock=.5;G.s='cards';G.find=1;snd(523,.1);later(()=>snd(784,.1),90);later(()=>snd(1047,.1),180);later(()=>snd(1568,.3),270);return}N.rq=0;if(N.queue<=0){G.s='play';return}}
 G.find=0;const o=options(),own=o.filter(q=>q.lv>0),c=[];
 /* at most four sprout kinds in a swarm, so a build takes shape */
 const kinds=N.w.filter(v=>v>0).length,ok=o.filter(q=>q.k!=='w'||q.lv>0||kinds<4);
 while(c.length<(N.r.datac||N.h.id==='fable'?4:3)&&ok.length){const src=own.length&&Math.random()<.45?own.filter(q=>ok.includes(q)):ok;if(!src.length){own.length=0;continue}const q=pick(src);ok.splice(ok.indexOf(q),1);const j=own.indexOf(q);if(j>=0)own.splice(j,1);c.push(q)}
 if(!c.length)c.push({k:'b'});G.cards=c;G.ci=0;G.lock=.45;G.s='cards';snd(784,.08);later(()=>snd(988,.08),70);later(()=>snd(1319,.2),140)}
function take(c){const N=RN;if(c.k==='r'){const id=c.r.id;N.r[id]=1;N.rq--;if(c.r.bud)N.fr.push({id:c.r.bud,x:N.P.x,y:N.P.y+10,cd:.5,tg:null,fx:-1,star:1});N.fx.push({k:'lvl',x:N.P.x,y:N.P.y,t:0});snd(660,.06,990);if(N.rq>0||N.queue>0)deal();else{G.s='play';G.gift=0;N.P.inv=Math.max(N.P.inv,.6)}return}
 if(c.k==='w'){N.w[c.t]++;syncSwarm()}else if(c.k==='p'){N.p[c.p.id]++;if(c.p.id==='oil'){N.max+=20;N.hp=Math.min(N.max,N.hp+20)}if(c.p.id==='louie'&&!N.lou)N.lou={x:N.P.x-20,y:N.P.y,st:0,tg:null,n:0,v:0,fx:1}}else N.hp=Math.min(N.max,N.hp+30);
 N.queue--;snd(660,.06,990);if(N.queue>0)deal();else{G.s='play';G.gift=0;N.P.inv=Math.max(N.P.inv,.6)}}
const cardName=c=>c.k==='e'?EVO[c.t].n:c.k==='r'?c.r.n:c.k==='w'?WP[c.t].n:c.k==='p'?c.p.n:'BERRIES';
const cardSub=c=>c.k==='e'?'EVOLVE':c.k==='r'?'FIND':c.k==='b'?'':c.lv?'LV '+c.lv+' > '+(c.lv+1):'NEW';
const cardDesc=c=>c.k==='e'?EVO[c.t].d:c.k==='r'?c.r.d:c.k==='w'?(c.lv?WP[c.t].lv[c.lv]:WP[c.t].d)+pairHint(c):c.k==='p'?(c.p.lv?c.p.lv[c.lv]:c.p.d)+pairHint(c):'Everything is maxed. Eat. +30 light.';

/* ---------- update: play ---------- */
const near=(x,y,n,rad,skip)=>{const N=RN,o=[];for(const e of N.en){if(e.gone||(skip&&skip.has(e)))continue;const d=(e.x-x)*(e.x-x)+(e.y-y)*(e.y-y);if(d<rad*rad)o.push([d,e])}o.sort((a,b)=>a[0]-b[0]);return o.slice(0,n).map(q=>q[1])};
function weapons(dt){const N=RN,P=N.P,M=mul(),L=N.w,bz=N.boss&&!N.boss.gone&&Math.hypot(N.boss.x-P.x,N.boss.y-P.y)<125; /* with the Guardian close, the swarm goes for it */
 if(L[0]){N.wt[0]-=dt;if(N.wt[0]<=0){const lv=L[0],n=lv>=4?3:lv>=2?2:1,tg=near(P.x,P.y,n,150);if(bz&&!tg.includes(N.boss))tg[0]=N.boss;if(tg.length){N.wt[0]=(lv>=5?.62:.9)*M.cd*M.wcd;
   tg.forEach((e,i)=>{const d=Math.hypot(e.x-P.x,e.y-P.y)||1;N.pr.push({t:0,x:P.x,y:P.y-6,vx:(e.x-P.x)/d*175,vy:(e.y-P.y)/d*175,l:1.1,dmg:lv>=5?17:lv>=3?13:10,pc:lv>=3?1:0,hs:new Set(),a:0})});say('th',.08,()=>snd(620,.04,860,'square',.018))}}}
 if(L[1]){N.wt[1]-=dt;if(N.wt[1]<=0){const lv=L[1],n=lv>=5?3:lv>=3?2:1,c=N.en.filter(e=>!e.gone&&Math.abs(e.x-P.x)<115&&Math.abs(e.y-P.y)<115);if(c.length){N.wt[1]=2.5*M.cd*M.wcd;
   for(let i=0;i<n;i++){const e=bz&&i===0?N.boss:pick(c);N.lob.push({t:1,sx:P.x,sy:P.y-6,tx:e.x+e.kx*.1,ty:e.y,u:-i*.12,rad:(lv>=5?40:lv>=2?32:25)*(N.h.id==='ranger'?1.25:1),dmg:lv>=4?40:24})}}}}
 if(L[2]){const lv=L[2],n=lv>=5?6:lv>=4?5:lv>=2?4:3,rad=lv>=3?40:31,dmg=lv>=3?12:9,sp=lv>=5?3.6:2.7;
  for(let i=0;i<n;i++){const a=N.t*sp+i*TAU/n,x=P.x+Math.cos(a)*rad,y=P.y-4+Math.sin(a)*rad;for(const e of N.en)if(!e.gone&&e.dh<=0&&Math.abs(e.x-x)<e.D.r+5&&Math.abs(e.y-6-y)<e.D.r+5){e.dh=.3;hit(e,dmg,Math.cos(a)*110,Math.sin(a)*110)}}}
 if(L[3]){N.wt[3]-=dt;if(N.wt[3]<=0){const lv=L[3],n=lv>=5?8:lv>=4?6:lv>=2?4:3,first=bz?N.boss:near(P.x,P.y,1,125)[0];if(first){N.wt[3]=(lv>=3?1.7:2.2)*M.cd*M.wcd;const seen=new Set(),pts=[[P.x,P.y-6]];let e=first;
   for(let i=0;i<n&&e;i++){seen.add(e);pts.push([e.x,e.y-6]);hit(e,lv>=5?17:12);e=near(e.x,e.y,1,85,seen)[0]}N.zl.push({pts,t:.2});snd(1500,.07,500,'sawtooth',.02)}}}
 if(L[4]){N.wt[4]-=dt;if(N.wt[4]<=0){const lv=L[4];N.wt[4]=(lv>=5?2.2:4.2)*M.cd*M.wcd;N.pt.push({x:P.x,y:P.y,rad:lv>=3?34:25,t:0,dur:lv>=2?5.5:4,dps:lv>=4?15:9,tk:0});snd(392,.08,523,'sine',.03)}}
 if(L[5]){N.wt[5]-=dt;if(N.wt[5]<=0){const lv=L[5],n=lv>=5?3:lv>=3?2:1,c=N.en.filter(e=>!e.gone&&Math.abs(e.x-P.x)<118&&Math.abs(e.y-P.y)<Math.min(140,H/2));if(c.length){N.wt[5]=2.8*M.cd*M.wcd;for(let i=0;i<n;i++){const e=bz&&i===0?N.boss:pick(c);N.st.push({x:e.x,y:e.y,t:.42+i*.1,rad:lv>=5?24:16,dmg:30})}}}}
 if(N.h.id==='bottie'){N.gT-=dt;if(N.gT<=0){const e=near(P.x,P.y,1,140)[0];if(e){N.gT=.5;const d=Math.hypot(e.x-P.x,e.y-P.y)||1;N.pr.push({x:P.x,y:P.y-6,vx:(e.x-P.x)/d*230,vy:(e.y-P.y)/d*230,l:.8,dmg:6+N.lv*.4,pc:0,hs:new Set(),a:0,g:'bullet'})}}}
 /* things in flight */
 for(const p of N.pr){p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt;p.a+=dt*14;for(const e of N.en)if(!e.gone&&!p.hs.has(e)&&Math.abs(e.x-p.x)<e.D.r+3+(p.r||0)&&Math.abs(e.y-6-p.y)<e.D.r+4+(p.r||0)){p.hs.add(e);hit(e,p.dmg,p.vx*.35,p.vy*.35);if(p.pc-->0)continue;p.l=0;break}}
 N.pr=N.pr.filter(p=>p.l>0);
 for(const b of N.lob){b.u+=dt/.55;if(b.u>=1){b.done=1;N.fx.push({k:'thump',x:b.tx,y:b.ty,rad:b.rad,t:0});N.shake=Math.max(N.shake,.12);say('thump',.06,()=>{noise(.1,.35,300,'lowpass');snd(110,.1,55,'sine',.06)});
   for(const e of N.en){if(e.gone)continue;const dx=e.x-b.tx,dy=e.y-b.ty,d=Math.hypot(dx,dy);if(d<b.rad+e.D.r)hit(e,b.dmg,dx/(d||1)*130,dy/(d||1)*130)}}}
 N.lob=N.lob.filter(b=>!b.done);
 for(const s of N.st){s.t-=dt;if(s.t<=0){s.done=1;N.fx.push({k:'star',x:s.x,y:s.y,rad:s.rad,t:0});say('star',.06,()=>snd(1568,.09,784,'triangle',.04));for(const e of N.en)if(!e.gone&&Math.hypot(e.x-s.x,e.y-s.y)<s.rad+e.D.r)hit(e,s.dmg)}}
 N.st=N.st.filter(s=>!s.done);
 for(const q of N.pt){q.t+=dt;q.tk-=dt;const tick=q.tk<=0;if(tick)q.tk=.25;for(const e of N.en){if(e.gone)continue;if(Math.hypot(e.x-q.x,e.y-q.y)<q.rad+e.D.r){e.slow=.2;if(tick)hit(e,q.dps*.25,0,0,1)}}
  if(!q.cl&&Math.hypot(P.x-q.x,P.y-q.y)<q.rad)N.hp=Math.min(N.max,N.hp+(q.post?4:1.2)*dt)}
 N.pt=N.pt.filter(q=>q.t<q.dur);for(const z of N.zl)z.t-=dt;N.zl=N.zl.filter(z=>z.t>0)}
function enemies(dt){const N=RN,P=N.P;
 for(const e of N.en){if(e.gone)continue;const D=e.D;let dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||1;
  if(e.fl>0)e.fl-=dt;if(e.dh>0)e.dh-=dt;if(e.slow>0)e.slow-=dt;if(e.dab>0)e.dab-=dt;e.a+=dt;
  if(!D.boss&&d>330){const a=R(0,TAU),q=Math.hypot(W,H)/2+24;e.x=P.x+Math.cos(a)*q;e.y=P.y+Math.sin(a)*q;continue}
  let vx=dx/d,vy=dy/d,sp=e.spd*(e.dab>0?.3:e.slow>0?.5:1);
  if(e.stun>0){e.stun-=dt;sp=0}
  else if(D.ai==='zig'){const s=Math.sin(e.a*5)*.9;vx+=-dy/d*s;vy+=dx/d*s}
  else if(D.ai==='charge'){e.cd-=dt;if(e.ph===0&&d<85&&e.cd<=0){e.ph=1;e.pt=.5;e.cx=vx;e.cy=vy}
   if(e.ph===1){sp=0;e.pt-=dt;if(e.pt<=0){e.ph=2;e.pt=.42}}else if(e.ph===2){vx=e.cx;vy=e.cy;sp=165;e.pt-=dt;if(e.pt<=0){e.ph=0;e.cd=2.6}}}
  else if(D.ai==='flee'){e.life-=dt;if(e.life<=0){e.gone=1;N.fx.push({k:'poof',x:e.x,y:e.y,t:0});continue}if(d<110){vx=-vx;vy=-vy}else{vx=Math.cos(e.a*.7);vy=Math.sin(e.a*.9);sp*=.4}}
  else if(D.ai==='boss')sp=bossAI(e,dt,dx/d,dy/d,d,sp);
  if(N.spy>0&&!D.boss){vx=Math.cos(e.a*.8+e.x);vy=Math.sin(e.a*.7+e.y);sp*=.5}
  if(D.ai==='boss'&&e.ph===2){vx=e.cx;vy=e.cy}
  e.x+=(vx*sp+e.kx)*dt;e.y+=(vy*sp+e.ky)*dt;const f=Math.pow(.004,dt);e.kx*=f;e.ky*=f;if(Math.abs(vx)>.2&&sp>0)e.fx=vx>0?1:-1;
  if(D.dmg&&d<D.r+6&&e.stun<=0&&N.spy<=0)hurt(D.dmg*(1+N.t/380))}
 /* shoulder room: buddies do not stand on each other */
 const E=N.en;for(let i=0;i<E.length;i++){const a=E[i];if(a.gone||a.D.boss)continue;for(let j=i+1;j<E.length;j++){const b=E[j];if(b.gone)continue;const dx=b.x-a.x,dy=b.y-a.y,m=a.D.r+b.D.r;if(Math.abs(dx)>=m||Math.abs(dy)>=m)continue;const d=Math.hypot(dx,dy)||.01;if(d<m){const k=(m-d)/d*.5*(b.D.boss?2:1);a.x-=dx*k;a.y-=dy*k;if(!b.D.boss){b.x+=dx*k;b.y+=dy*k}}}}
 N.en=E.filter(e=>!e.gone);
 for(const q of N.ep){q.x+=q.vx*dt;q.y+=q.vy*dt;q.l-=dt;if(Math.abs(q.x-P.x)<6&&Math.abs(q.y-(P.y-5))<7){q.l=0;hurt(10)}}N.ep=N.ep.filter(q=>q.l>0)}
/* PYTHORN: slithers after you, winds up and charges along a line, throws rings of thorns, calls the Hollow */
function bossAI(e,dt,ux,uy,d,sp){const N=RN;
 if(e.ph===0){sp*=1+Math.max(0,N.t-BOSS_AT)/120; /* it gets angrier the longer you run from it */e.cd-=dt;if(e.cd<=0){const k=(e.n=(e.n||0)+1)%3;if(k===1){e.ph=1;e.pt=.85;e.cx=ux;e.cy=uy;snd(147,.3,220,'sawtooth',.05)}else if(k===2){e.ph=3;e.pt=.6}else{e.ph=4;e.pt=.5}}return sp}
 if(e.ph===1){e.pt-=dt;if(e.pt>.25){e.cx=ux;e.cy=uy}if(e.pt<=0){e.ph=2;e.pt=.75;noise(.2,.4,400,'lowpass')}return 0}
 if(e.ph===2){e.pt-=dt;if(e.pt<=0){e.ph=0;e.cd=e.hp<e.max*.5?1.5:2.3}return 215}
 if(e.ph===3){e.pt-=dt;if(e.pt<=0){const n=e.hp<e.max*.5?14:10,o=R(0,TAU);for(let i=0;i<n;i++){const a=o+i/n*TAU;N.ep.push({x:e.x,y:e.y-10,vx:Math.cos(a)*62,vy:Math.sin(a)*62,l:4,c:e.D.shot})}snd(330,.15,165,'square',.04);e.ph=0;e.cd=2}return sp*.3}
 e.pt-=dt;if(e.pt<=0){ring(e.D.summon||'MELONKIN',6,120);snd(196,.2,131,'sawtooth',.04);e.ph=0;e.cd=2.4}return sp*.3}
function others(dt){const N=RN,P=N.P,M=mul();
 /* motes */
 for(const m of N.mo){m.a+=dt*4;const dx=P.x-m.x,dy=P.y-6-m.y,d=Math.hypot(dx,dy)||1;if(!m.pull&&!m.held&&d<M.reach)m.pull=1;if(m.pull){m.pull+=dt*5;const s=Math.min(d,(90+m.pull*60)*dt);m.x+=dx/d*s;m.y+=dy/d*s;if(d<7){m.done=1;gain(m.v)}}}
 N.mo=N.mo.filter(m=>!m.done);
 /* berries and gifts */
 for(const it of N.it){it.t+=dt;if(Math.hypot(P.x-it.x,P.y-it.y)<13){it.done=1;if(it.k==='berry'){N.hp=Math.min(N.max,N.hp+18);N.berries=(N.berries||0)+1;snd(660,.08,990,'sine',.05);N.fx.push({k:'txt',s:'+18',x:P.x,y:P.y-18,t:0,c:'#ff8aa0'})}else if(it.k==='heart'){N.hp=Math.min(N.max,N.hp+4);snd(880,.05,1320,'sine',.04)}else{N.queue+=(N.h.id==='marcus'?2:1)+(N.r.key?1:0);N.hp=Math.min(N.max,N.hp+15);G.gift=1;snd(988,.1);later(()=>snd(1319,.1),80);later(()=>snd(1760,.25),160)}}}
 N.it=N.it.filter(q=>!q.done);
 /* Louie fetches */
 const L=N.lou;if(L){const lv=N.p.louie,sp=lv>=2?150:112,capN=lv>=3?12:6,go=(x,y)=>{const dx=x-L.x,dy=y-L.y,d=Math.hypot(dx,dy)||1,s=Math.min(d,sp*dt);L.x+=dx/d*s;L.y+=dy/d*s;if(Math.abs(dx)>1)L.fx=dx>0?1:-1;return d};
  if(L.st===0){if(!L.tg||L.tg.done||L.tg.pull){L.tg=null;let bd=1e9;for(const m of N.mo){if(m.pull||m.held)continue;const d=(m.x-L.x)**2+(m.y-L.y)**2,dp=(m.x-P.x)**2+(m.y-P.y)**2;if(dp>50*50&&dp<230*230&&d<bd){bd=d;L.tg=m}}}
   if(L.tg){if(go(L.tg.x,L.tg.y)<6){L.tg.done=1;L.v+=L.tg.v;L.n++;L.tg=null;say('lou',.1,()=>snd(880,.03,0,'square',.02));if(L.n>=capN)L.st=1}}else if(L.n)L.st=1;else go(P.x-18*(P.fx||1),P.y+8)}
  else if(go(P.x,P.y)<10){gain(L.v);L.v=0;L.n=0;L.st=0;N.fx.push({k:'txt',s:'WOOF!',x:L.x,y:L.y-16,t:0,c:'#fff0d8'});snd(520,.05,390,'square',.03)}}
 /* calmed big ones that walk with you */
 for(const f of N.fr){f.cd-=dt;if(f.life!==undefined){f.life-=dt;if(f.life<=0){f.done=1;N.fx.push({k:'poof',x:f.x,y:f.y,t:0});continue}}if(f.tg&&(f.tg.gone||Math.hypot(f.tg.x-P.x,f.tg.y-P.y)>120))f.tg=null;if(!f.tg&&f.cd<=0)f.tg=near(P.x,P.y,3,95).filter(e=>!N.fr.some(o=>o!==f&&o.tg===e))[0]||null;
  const fi=N.fr.indexOf(f),tx=f.tg?f.tg.x:P.x+Math.cos(fi*1.05+2.6)*30,ty=f.tg?f.tg.y:P.y+10+Math.sin(fi*1.05+2.6)*18,dx=tx-f.x,dy=ty-f.y,d=Math.hypot(dx,dy)||1,s=Math.min(d,(f.tg?130:80)*dt);if(d>4){f.x+=dx/d*s;f.y+=dy/d*s;f.fx=dx>0?1:-1}
  if(f.tg&&d<f.tg.D.r+12&&f.cd<=0){hit(f.tg,f.star?34:f.dm||(f.sm?15:26),dx/d*150,dy/d*150);f.cd=.7;f.tg=null}}
 N.fr=N.fr.filter(f=>!f.done);
 /* the swarm: a loose crowd behind you; it surges on CHARGE */
 const c=N.ch,n=N.sw.length;if(N.cheer>0)N.cheer-=dt;for(const s of N.sw){const k=Math.sqrt(s.i+.6)*8.5,a=s.i*2.4+Math.sin(N.t*1.3+s.a)*.5;let tx=P.x-P.fx*(14+k*.5)+Math.cos(a)*k,ty=P.y+4-P.fy*(14+k*.5)+Math.sin(a)*k*.8;if(c){const f=Math.sin(Math.min(1,c.t/.4)*Math.PI)*62;tx+=c.dx*f;ty+=c.dy*f}
  const dx=tx-s.x,dy=ty-s.y,d=Math.hypot(dx,dy);s.mv=d>2;const sp=Math.min(d,(c?330:60+d*5)*dt);if(d>.5){s.x+=dx/d*sp;s.y+=dy/d*sp}}
 /* sprouts keep shoulder room: no two stand on the same spot, moving or still */
 for(let i=0;i<n;i++){const a=N.sw[i];for(let j=i+1;j<n;j++){const b=N.sw[j],dx=b.x-a.x,dy=b.y-a.y;if(Math.abs(dx)>9||Math.abs(dy)>7)continue;const d=Math.hypot(dx,dy*1.3)||.01;if(d<9){const k=(9-d)/d*.5,px=d<.05?Math.cos(i*2.4):dx,py=d<.05?Math.sin(i*2.4):dy;a.x-=px*k;a.y-=py*k;b.x+=px*k;b.y+=py*k}}const hx=a.x-P.x,hy=a.y-P.y,hd=Math.hypot(hx,hy);if(hd<9&&!c){a.x=P.x+(hd?hx/hd:1)*9;a.y=P.y+(hd?hy/hd:0)*9}}
 for(const f of N.fx)f.t+=dt;N.fx=N.fx.filter(f=>f.t<(f.k==='calm'?1.1:f.k==='txt'?.8:.4));
 for(const p of N.pa){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=140*dt;p.l-=dt}N.pa=N.pa.filter(p=>p.l>0)}
const onScr=e=>Math.abs(e.x-RN.P.x)<W/2+12&&Math.abs(e.y-RN.P.y)<H/2+12;
let rdy=false;function setReady(v){if(v===rdy)return;rdy=v;try{const e=document.getElementById('bSel');if(e)e.classList.toggle('ready',v)}catch(e){}}
/* A: each keeper's own move */
function doA(){const N=RN,P=N.P,h=N.h,M=mul(),k=h.at,lvD=N.lv*2;N.aCd=h.acd*M.cd*(N.r.feather?.8:1);
 if(k==='surge'){N.ch={t:0,dx:P.fx,dy:P.fy,hs:new Set()};P.inv=Math.max(P.inv,.45);noise(.18,.3,900);snd(330,.16,660,'square',.04)}
 else if(k==='ring'){N.ring={t:0,rad:h.ar,col:h.adome?'#a8c8ff':h.astun?'#ff8aa0':'#ffffff'};for(const e of N.en){if(e.gone)continue;const dx=e.x-P.x,dy=e.y-P.y,d=Math.hypot(dx,dy)||1;if(d<h.ar+e.D.r){hit(e,h.admg+lvD,dx/d*210,dy/d*210);if(h.astun&&!e.D.boss&&!e.gone)e.stun=h.astun}}
  if(h.adome){P.inv=h.adome;N.dome=h.adome}else P.inv=Math.max(P.inv,.3);noise(.12,.35,h.astun?1800:1100);snd(h.astun?784:440,.14,h.astun?392:880,'square',.04)}
 else if(k==='cloud'){N.pt.push({x:P.x+P.fx*42,y:P.y+P.fy*42,rad:46,t:0,dur:5,dps:14+N.lv*1.5,tk:0,cl:1});snd(200,.3,120,'sine',.05);noise(.3,.2,600,'lowpass')}
 else if(k==='shot'){const n=h.an2||1,a0=Math.atan2(P.fy,P.fx),big=h.ag!=='bullet';for(let i=0;i<n;i++){const a=a0+(n>1?(i-(n-1)/2)*.16:0),sp=h.ag==='rock'?120:h.ag==='heart'?150:240;N.pr.push({x:P.x,y:P.y-6,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,l:big?1.7:.8,dmg:h.admg+lvD,pc:big?99:1,hs:new Set(),a:0,g:h.ag,r:big?(h.ag==='rock'?9:6):0})}
  snd(h.ag==='rock'?147:h.ag==='heart'?988:660,.12,h.ag==='rock'?73:h.ag==='heart'?1319:330,'square',.04)}
 else if(k==='net'){N.ring={t:0,rad:150,col:'#a8f080'};for(const m of N.mo)if(Math.hypot(m.x-P.x,m.y-P.y)<170)m.pull=1;for(const e of N.en){if(e.gone)continue;const d=Math.hypot(e.x-P.x,e.y-P.y);if(d<56){hit(e,10+lvD);if(!e.D.boss&&!e.gone)e.stun=.7}}snd(1175,.12,1568,'sine',.04)}}
/* SELECT: the super. A cut-in, a short scene, then it lands. */
function startSuper(){const N=RN;N.sm=0;N.rdyPop=0;N.supers++;N.smNeed+=70;G.su={t:0,h:N.h,k:N.sk};G.s='super';setReady(false);snd(262,.1);later(()=>snd(392,.1),90);later(()=>snd(523,.3),180)}
function doSuper(){const N=RN,P=N.P,id=N.h.id,vis=N.en.filter(e=>!e.gone&&onScr(e)),big=e=>e.D.elite||e.D.boss;P.inv=Math.max(P.inv,1.2);N.shake=.4;N.sayT=0;noise(.3,.5,300,'lowpass');
 if(G.su&&G.su.k){N.say={s:N.h.q2,t:2.6};N.sayT=4;
  if(id==='will')N.su.push({k:'bikes',t:0,dur:2.1,x0:P.x,y0:P.y,dx:P.fx,dy:P.fy,pts:[]});
  else if(id==='erin'){N.stamp=7;N.cheer=7}
  else if(id==='marcus'){if(Math.random()<.65){for(const e of vis){if(big(e))hit(e,400);else calm(e)}N.seeds+=5;N.pop={s:'PAID OUT',t:0};radio('derek','erin','HE HAD MONEY ON THAT.')}else{N.hp=Math.max(1,N.hp-20);N.sm=N.smNeed*.6;N.pop={s:'TAILS',t:0};N.hurtT=.3;radio('derek','erin','HE HAD MONEY ON THAT TOO.')}}
  else if(id==='derek')N.su.push({k:'wave',t:0,dur:1.2,hs:new Set()});
  else if(id==='mama')N.su.push({k:'truck',yuk:1,t:0,dur:1.5});
  else if(id==='corbin'){N.spy=6;P.inv=6}
  else if(id==='scout'){N.wl=8;N.su.push({k:'wisp',t:0,dur:8})}
  else if(id==='ranger')N.pt.push({x:P.x,y:P.y,rad:70,t:0,dur:10,dps:26,tk:0,post:1});
  else if(id==='bibi'){N.bigDome=6;N.dome=6;P.inv=6}
  else if(id==='louie')N.su.push({k:'plane',t:0,dur:4.2,zoom:1});
  else if(id==='king'){for(const e of vis)if(!e.D.boss){e.stun=5;N.fx.push({k:'txt',s:'KNEELS',x:e.x,y:e.y-e.D.sz,t:0,c:'#f8d030'})}for(const m of N.mo)m.pull=1}
  else if(id==='pip'){const tg=vis.slice().sort((a,b)=>b.hp-a.hp);for(let i=0;i<10;i++){const e=tg.length?tg[i%tg.length]:null;N.st.push({x:e?e.x:P.x+R(-90,90),y:e?e.y:P.y+R(-90,90),t:.3+i*.12,rad:22,dmg:60})}}
  else if(id==='elder'){for(let i=0;i<3;i++){const a=i/3*TAU;N.pt.push({x:P.x+Math.cos(a)*60,y:P.y+Math.sin(a)*60,rad:52,t:0,dur:10,dps:22,tk:0,post:1})}}
  else if(id==='points')N.su.push({k:'wave',t:0,dur:1.2,hs:new Set()});
  else if(id==='grok'){for(const e of vis){if(big(e))hit(e,200);else calm(e)}}
  else if(id==='fable'){const ids=PLACES.find(p=>p.id==='badlands').hallu;N.fr=N.fr.filter(f=>!f.sm);for(let i=0;i<6;i++){const a=i/6*TAU;N.fr.push({id:ids[i%ids.length],x:P.x+Math.cos(a)*30,y:P.y+Math.sin(a)*30,cd:.15*i,tg:null,fx:-1,life:12,sm:1})}}
  else if(id==='astra'){const tg=vis.slice().sort((a,b)=>b.hp-a.hp);for(let i=0;i<12;i++){const e=tg.length?tg[i%tg.length]:null;N.st.push({x:e?e.x:P.x+R(-90,90),y:e?e.y:P.y+R(-90,90),t:.3+i*.1,rad:26,dmg:70})}}
  else{const tg=vis.slice().sort((a,b)=>b.hp-a.hp);for(let i=0;i<10;i++){const e=tg.length?tg[i%tg.length]:null;N.lob.push({t:1,sx:P.x+R(-60,60),sy:P.y-H/2-30,tx:e?e.x:P.x+R(-90,90),ty:e?e.y:P.y+R(-90,90),u:-i*.16,rad:36,dmg:110,rock:2})}}
  return}
 quip('su',1);if(id==='will')radio('marcus','erin',"BRO. YOU'RE J-LIGHTING AGAIN.");
 if(id==='will'){for(const e of vis){hit(e,big(e)?250:60);if(!e.gone){if(!e.D.boss)e.stun=4;N.fx.push({k:'txt',s:'OH.',x:e.x,y:e.y-e.D.sz,t:0,c:'#a8f080'})}}}
 else if(id==='erin')N.su.push({k:'plane',t:0,dur:4.2});
 else if(id==='marcus')N.su.push({k:'dab',t:0,dur:8});
 else if(id==='derek')N.su.push({k:'truck',t:0,dur:3.3});
 else if(id==='mama')N.su.push({k:'tantrum',t:0,dur:2.6,n:0});
 else if(id==='corbin'){for(const e of vis){if(big(e))hit(e,220);else calm(e)}N.hp=Math.min(N.max,N.hp+15)}
 else if(id==='scout'){N.notes=10;for(const m of N.mo)m.pull=1;for(const e of vis){hit(e,30);if(!e.gone&&!e.D.boss)e.stun=2.5}}
 else if(id==='ranger'){for(let i=0;i<14;i++){const e=vis.length?pick(vis):null;N.lob.push({t:1,sx:P.x+R(-90,90),sy:P.y-H/2-30,tx:e?e.x:P.x+R(-100,100),ty:e?e.y:P.y+R(-100,100),u:-i*.24,rad:42,dmg:75,rock:1})}}
 else if(id==='bibi'){const ids=['CINDERCAP','PEBBLIT','DRIZZLET','ZIPWIG','FERNFANG','CLOVERIMP'];N.fr=N.fr.filter(f=>!f.sm);for(let i=0;i<6;i++){const a=i/6*TAU;N.fr.push({id:ids[i],x:P.x+Math.cos(a)*30,y:P.y+Math.sin(a)*30,cd:.15*i,tg:null,fx:-1,life:14,sm:1})}}
 else if(id==='louie'){for(const e of vis){hit(e,big(e)?250:60);if(!e.gone){if(!e.D.boss)e.stun=4;N.fx.push({k:'txt',s:'...',x:e.x,y:e.y-e.D.sz,t:0,c:'#fff0d8'})}}}
 else if(id==='king'){N.stamp=6;N.cheer=6;N.hp=Math.min(N.max,N.hp+30)}
 else if(id==='pip'){N.fr=N.fr.filter(f=>!f.sm);for(let i=0;i<8;i++){const a=i/8*TAU;N.fr.push({id:'ZIPWIG',x:P.x+Math.cos(a)*30,y:P.y+Math.sin(a)*30,cd:.1*i,tg:null,fx:-1,life:10,sm:1})}}
 else if(id==='elder'){N.pt.push({x:P.x,y:P.y,rad:80,t:0,dur:10,dps:26,tk:0,post:1});N.hp=Math.min(N.max,N.hp+20)}
 else if(id==='points'){N.su.push({k:'dab',t:0,dur:6});radio('marcus','derek','THAT IS MY SPOT NOW, BRO. I AM IN IT.')}
 else if(id==='grok'){for(let i=0;i<14;i++){const e=vis.length?pick(vis):null;N.lob.push({t:1,sx:P.x+R(-90,90),sy:P.y-H/2-30,tx:e?e.x:P.x+R(-100,100),ty:e?e.y:P.y+R(-100,100),u:-i*.2,rad:40,dmg:85,rock:3})}}
 else if(id==='fable'){for(const e of vis){if(big(e))hit(e,200);else calm(e)}}
 else if(id==='astra')N.su.push({k:'tantrum',t:0,dur:2.6,n:0,hands:1});
 else{for(const e of vis){if(big(e))hit(e,350);else calm(e)}N.hp=Math.max(1,N.hp-15);N.fx.push({k:'flash',x:P.x,y:P.y,t:0})}}
function supers(dt){const N=RN,P=N.P;if(N.notes>0)N.notes-=dt;
 for(const q of N.su){q.t+=dt;
  if(q.k==='plane'){const a=q.t*3.2,rx=95*Math.min(1,q.t*2),x=P.x+Math.cos(a)*rx,y=P.y+Math.sin(a*2)*rx*.7;q.dir=-Math.sin(a)>0?1:-1;q.px=x;q.py=y;for(const e of N.en)if(!e.gone&&(e.sh||0)<=N.t&&Math.hypot(e.x-x,e.y-y)<34+e.D.r){e.sh=N.t+.35;hit(e,55,(e.x-x)*3,(e.y-y)*3)}}
  else if(q.k==='dab'){for(const e of N.en)if(!e.gone&&Math.hypot(e.x-P.x,e.y-P.y)<150){e.dab=.3;hit(e,22*dt,0,0,1)}}
  else if(q.k==='bikes'){const px=-q.dy,py=q.dx;q.pts=[];for(let i=0;i<5;i++){const u=(q.t-i*.14)/1.3;if(u<0||u>1)continue;const d=-150+u*340,o=(i-2)*26,x=q.x0+q.dx*d+px*o,y=q.y0+q.dy*d+py*o;q.pts.push([x,y]);for(const e of N.en)if(!e.gone&&(e.sh||0)<=N.t&&Math.hypot(e.x-x,e.y-y)<15+e.D.r){e.sh=N.t+.5;hit(e,95,q.dx*240+px*R(-60,60),q.dy*240+py*R(-60,60))}}}
  else if(q.k==='wave'){const rr=q.t/q.dur*215;q.rr=rr;for(const e of N.en){if(e.gone||q.hs.has(e))continue;const dx=e.x-P.x,dy=e.y-P.y,d=Math.hypot(dx,dy)||1;if(d<rr+8){q.hs.add(e);hit(e,90,dx/d*320,dy/d*320);if(!e.gone&&!e.D.boss)e.stun=1.1}}}
  else if(q.k==='wisp'){q.px=P.x+Math.cos(q.t*2.2)*46;q.py=P.y-10+Math.sin(q.t*2.2)*30}
  else if(q.k==='truck'&&q.yuk){const u=q.t/q.dur,x=P.x-190+u*380,y=P.y;q.px=x;q.py=y;q.dir=1;if(u<.05)say('trk',.5,()=>{noise(.6,.3,260,'lowpass');snd(880,.12,0,'square',.03);later(()=>snd(880,.12,0,'square',.03),260)});for(const e of N.en)if(!e.gone&&(e.sh||0)<=N.t&&Math.abs(e.x-x)<36+e.D.r&&Math.abs(e.y-y)<44+e.D.r){e.sh=N.t+2;hit(e,260,300,R(-120,120));if(!e.gone&&!e.D.boss)e.stun=2}}
  else if(q.k==='truck'){const ps=Math.min(2,(q.t/1.1)|0),u=(q.t-ps*1.1)/1.1,dir=ps%2?-1:1,x=P.x+dir*(-175+u*350),y=P.y+[-34,34,0][ps];q.px=x;q.py=y;q.dir=dir;if(u<.05)say('trk',.5,()=>{noise(.5,.3,300,'lowpass');snd(110,.5,70,'sawtooth',.05)});
   for(const e of N.en)if(!e.gone&&(e.sh||0)<=N.t&&Math.abs(e.x-x)<30+e.D.r&&Math.abs(e.y-y)<20+e.D.r){e.sh=N.t+.6;hit(e,130,dir*260,R(-80,80))}if(Math.random()<dt*14)N.pa.push({x:x-dir*24,y:y-6,vx:-dir*R(20,60),vy:R(-60,-20),l:.6,c:pick(['#c8d0dc','#f8e060'])})}
  else if(q.k==='tantrum'){const n=Math.min(5,((q.t/.5)|0)+1);if(n>q.n){q.n=n;N.shake=.35;noise(.15,.5,200,'lowpass');snd(98,.15,49,'sine',.08);N.fx.push({k:'thump',x:P.x,y:P.y,rad:120,t:0});for(const e of N.en)if(!e.gone&&onScr(e)){hit(e,36);if(!e.gone&&!e.D.boss)e.stun=.7}}}}
 N.su=N.su.filter(q=>q.t<q.dur)}
function upPlay(dt){const N=RN,P=N.P;
 if(N.dead){N.dead+=dt;if(N.dead>2.4)finish(false);return}
 if(pressed('start')&&!N.won){G.s='pause';G.pi=0;snd(440,.05);return}
 if(N.freeze>0){N.freeze-=dt;return}
 if(N.won){N.won+=dt;dt*=.6;if(N.won>5.2){finish(true);return}}else N.t+=dt;
 if(N.ban){N.ban.t-=dt;if(N.ban.t<=0)N.ban=null}
 const M=mul();let mx=MOVE.x,my=MOVE.y;P.mv=mx||my?1:0; /* the stick (or the d-pad, or the keys) */
 if(P.mv){const d=Math.hypot(mx,my);mx/=d;my/=d;P.fx=mx;P.fy=my;P.x+=mx*M.spd*dt;P.y+=my*M.spd*dt}
 if(P.inv>0)P.inv-=dt;if(N.hurtT>0)N.hurtT-=dt;if(N.shake>0)N.shake-=dt;if(N.p.tea)N.hp=Math.min(N.max,N.hp+.35*N.p.tea*dt);if(N.r.shard)N.hp=Math.min(N.max,N.hp+.5*dt);if(N.h.id==='erin')N.hp=Math.min(N.max,N.hp+.5*dt);if(N.h.id==='elder')N.hp=Math.min(N.max,N.hp+.6*dt);
 for(const q of RADIO.concat(PL().radio||[]))if(N.t>=q[0]&&!N.ev['r'+q[0]]&&(!q[4]||q[4]===N.pl)){N.ev['r'+q[0]]=1;radio(q[1],q[2],q[3])}
 if(N.rad){N.rad.t+=dt;if(N.rad.t>4.2)N.rad=null}else if(N.radQ.length&&!N.ban){N.rad={h:N.radQ[0].h,s:N.radQ[0].s,t:0};N.radQ.shift();snd(880,.04,0,'square',.03);later(()=>snd(660,.04,0,'square',.03),70)}
 if(N.pop){N.pop.t+=dt;if(N.pop.t>1.6)N.pop=null}N.idleT-=dt;if(N.idleT<=0&&N.sayT<=0&&!N.boss){N.idleT=R(28,40);if(N.h.idle){N.say={s:pick(N.h.idle),t:3};N.sayT=8}}
 if(N.stamp>0)N.stamp-=dt;if(N.spy>0){N.spy-=dt;P.inv=Math.max(P.inv,.1)}if(N.wl>0){N.wl-=dt;for(const e of N.en)if(!e.gone&&onScr(e))hit(e,14*dt,0,0,1)}
 if(N.bigDome>0){N.bigDome-=dt;P.inv=Math.max(P.inv,.1);N.dome=Math.max(N.dome,.1);for(const e of N.en){if(e.gone)continue;const dx=e.x-P.x,dy=e.y-P.y,d=Math.hypot(dx,dy)||1;if(d<50+e.D.r){e.kx+=dx/d*40;e.ky+=dy/d*40;hit(e,34*dt,0,0,1)}}}
 if(N.sm>=N.smNeed&&!N.rdyPop){N.rdyPop=1;N.pop={s:'SUPER READY',t:0};snd(784,.08);later(()=>snd(1175,.2),90)}
 N.aCd-=dt;N.bCd-=dt;if(N.wh>0)N.wh-=dt;
 if(N.sayT>0)N.sayT-=dt;if(N.say){N.say.t-=dt;if(N.say.t<=0)N.say=null}if(N.domeCd>0)N.domeCd-=dt;if(N.dome>0)N.dome-=dt;if(N.ring){N.ring.t+=dt;if(N.ring.t>.35)N.ring=null}
 if(pressed('a')&&N.aCd<=0&&!N.won)doA();
 if(pressed('sel')&&N.sm>=N.smNeed&&!N.won){startSuper();return}
 if(pressed('b')&&N.bCd<=0&&!N.won){N.bCd=12*M.cd*(N.r.scale?.5:1)*(N.h.id==='points'?.5:1);N.wh=.5;for(const m of N.mo)if(!m.held)m.pull=1;for(const e of N.en){const dx=e.x-P.x,dy=e.y-P.y,d=Math.hypot(dx,dy)||1;if(d<86){hit(e,N.r.scale?18:6,dx/d*170,dy/d*170);if(!e.D.boss)e.stun=.9}}snd(1568,.3,2093,'sine',.05);later(()=>snd(2093,.2,1568,'sine',.04),120)}
 if(N.ch){const c=N.ch;c.t+=dt;const f=Math.min(1,c.t/.4),hx=P.x+c.dx*(18+f*62),hy=P.y+c.dy*(18+f*62);for(const e of N.en)if(!e.gone&&!c.hs.has(e)&&Math.hypot(e.x-hx,e.y-hy)<30+e.D.r){c.hs.add(e);hit(e,22+N.lv*2.5,c.dx*190,c.dy*190)}if(c.t>.5)N.ch=null}
 if(!N.tip&&N.t>7&&SV.runs<=3&&!N.ban){N.tip=1;banner(bn('a')+': '+N.h.an+'    '+bn('b')+': WHISTLE',bn('sel')+': YOUR SUPER, WHEN ITS BAR IS FULL',4.5)}
 director(dt);weapons(dt*(N.stamp>0?2.3:1));enemies(dt);others(dt);supers(dt);
 const cx=P.x-W/2,cy=P.y-H/2;N.cam.x+=(cx-N.cam.x)*Math.min(1,dt*9);N.cam.y+=(cy-N.cam.y)*Math.min(1,dt*9);
 if((N.queue>0||N.rq>0)&&!N.dead&&!N.won&&G.s==='play')deal()}
function finish(won){const N=RN,S=SV.stat,id=N.h.id,k0=krOf(S.calm)[0];let seeds=Math.round((Math.floor(N.calm/40)+Math.floor(N.t/30)+N.elites*3+(won?30:0)+N.seeds)*(N.r.coin?1.5:1));
 const rec=[];if(N.t>SV.best.t+.5){SV.best.t=Math.floor(N.t);if(!won)rec.push('LONGEST')}if(N.calm>SV.best.calm){SV.best.calm=N.calm;rec.push('MOST CALMED')}if(N.lv>SV.best.lv)SV.best.lv=N.lv;
 S.calm+=N.calm;S.runs++;S.bigs+=N.bigs;S.wisps+=N.wisps;S.supers+=N.supers;S.wake+=N.woke;S.maxT=Math.max(S.maxT,Math.floor(N.t));S.maxLv=Math.max(S.maxLv,N.lv);S.maxW=Math.max(S.maxW,...N.w);const fa=won&&!S.winsAt[N.pl];if(won){S.wins++;S.winsBy[id]=1;S.winsAt[N.pl]=1}else S.falls++;const kr=krOf(S.calm);let kpay=0;for(let k=k0+1;k<=kr[0];k++)kpay+=krPay(k);seeds+=kpay;
 const r0=rankOf(id);SV.mast[id]=(SV.mast[id]||0)+N.calm;const r1=rankOf(id);
 if(won)SV.wins++;SV.seeds+=seeds;const un=checkGoals();store();setReady(false);
 G.rep={won,pl:N.pl,t:N.t,calm:N.calm,lv:N.lv,seeds,rec,first:fa,w:N.w.slice(),fr:N.fr.map(f=>f.id),un,hero:N.h,rank:r1>r0?r1:0,kr,kup:kr[0]>k0?kr[0]:0,kpay,finds:Object.keys(N.r),evo:Object.assign({},N.evo),obN:N.obN||0};G.s='report';G.t=0;G.lock=.9}

/* ---------- update: menus ---------- */
const TMENU=()=>['START EXPEDITION',"KEEPER'S TRAIL",'SUNKEEP','HOW IT WORKS'];
const nav=(i,n,a='down',b='up')=>{if(pressed(a)){snd(520,.04);return(i+1)%n}if(pressed(b)){snd(520,.04);return(i+n-1)%n}return i};
function update(dt){G.t+=dt;if(G.lock>0)G.lock-=dt;if(G.noteT>0)G.noteT-=dt;setReady(G.s==='play'&&!!RN&&RN.sm>=RN.smNeed&&!RN.dead&&!RN.won);
 if(XUPD[G.s]){XUPD[G.s](dt);return} /* the newer screens: src/menus.js */
 switch(G.s){
 case 'title':{const M=TMENU();G.mi=nav(G.mi,M.length);if(pressed('a')||pressed('start')){snd(660,.06,880);const k=M[G.mi];if(k==='START EXPEDITION'){if(!SV.seen){G.s='story';G.ip=0}else{G.s='pick';G.si=Math.max(0,HERO.findIndex(h=>h.id===SV.hero))}}else if(k==="KEEPER'S TRAIL"){G.s='trail';G.gi=Math.max(0,GOALS.findIndex(q=>!SV.done[q.id]));G.hold=0}else if(k==='SUNKEEP'){G.s='shop';G.ui=0}else if(k==='HOW IT WORKS'){G.s='how'}}break}
 case 'story':if(pressed('a')||pressed('start')){snd(440,.04);if(++G.ip>=STORY.length){SV.seen=1;store();G.s='pick';G.si=0}}else if(pressed('b')){SV.seen=1;store();G.s='pick';G.si=0}break;
 case 'how':if(pressed('a')||pressed('b')||pressed('start'))G.s='title';break;
 case 'pick':{const n=HERO.length;if(pressed('right')){G.si=(G.si+1)%n;snd(520,.04)}if(pressed('left')){G.si=(G.si+n-1)%n;snd(520,.04)}if(pressed('down')){G.si=(G.si+6)%n;snd(520,.04)}if(pressed('up')){G.si=(G.si+n-6)%n;snd(520,.04)}if(pressed('b'))G.s='title';if(pressed('sel')){const h=HERO[G.si];if(heroOpen(h)&&rankOf(h.id)>=3){SV.sup[h.id]=SV.sup[h.id]?0:1;store();snd(660,.05,880)}else{snd(140,.1);note('A SECOND SUPER COMES AT RANK 3')}}
  if(pressed('a')||pressed('start')){const h=HERO[G.si];if(heroOpen(h)){snd(784,.08,1175);G.hid=h.id;const op=PLACES.filter(placeOpen);if(op.length>1){G.s='place';G.li=Math.max(0,op.findIndex(p=>p.id===SV.place))}else{newRun(h.id,'hollow');G.s='play'}}else{snd(140,.1);const q=GOALS.find(o=>o.id===h.goal);note('ON THE TRAIL: '+q.d.toUpperCase())}}break}
 case 'place':{const op=PLACES.filter(placeOpen);G.li=mapNav(G.li||0,op);if(pressed('b'))G.s='pick';else if(pressed('a')||pressed('start')){const p=op[G.li];SV.place=p.id;store();snd(784,.08,1175);newRun(G.hid,p.id);G.s='play'}break}
 case 'trail':G.gi=nav(G.gi,GOALS.length);if(pressed('b')||pressed('a')||pressed('start'))G.s='title';
  /* for testing: hold SELECT here for two seconds and the whole trail opens */
  if(keys.sel){G.hold+=dt;if(G.hold>2&&(GOALS.some(q=>!SV.done[q.id])||HERO.some(h=>rankOf(h.id)<3))){for(const q of GOALS)SV.done[q.id]=1;for(const h of HERO)SV.mast[h.id]=Math.max(SV.mast[h.id]||0,MR[2]);store();snd(784,.1);later(()=>snd(1175,.25),110);note('WHOLE TRAIL OPENED (TESTING)')}}else G.hold=0;break;
 case 'super':{const u=G.su;u.t+=dt;if(u.t>(u.k?2.1:2.5)||(u.t>.75&&pressed('a'))){G.s='play';doSuper()}break}
 case 'shop':G.ui=nav(G.ui,UPS.length);if(pressed('b')||pressed('start'))G.s=G.rep&&G.from==='report'?'report':'title';
  if(pressed('a')){const u=UPS[G.ui],lv=SV.up[u.id];if(lv>=3){snd(140,.1);note('ALREADY AS GOOD AS IT GETS')}else if(SV.seeds<u.c[lv]){snd(140,.1);note('NEEDS '+u.c[lv]+' SEEDS')}else{SV.seeds-=u.c[lv];SV.up[u.id]++;store();snd(784,.1);later(()=>snd(1175,.2),100);note(u.n+' LV '+SV.up[u.id])}}break;
 case 'play':upPlay(dt);break;
 case 'cards':{const n=G.cards.length;G.ct=(G.ct||0)+dt;G.ci=nav(G.ci,n);if(G.lock<=0){if(pressed('a'))take(G.cards[G.ci]);else if(pressed('sel')&&RN.rr>0&&G.cards[0].k!=='b'&&G.cards[0].k!=='r'){RN.rr--;deal();G.lock=.25}}break}
 case 'pause':G.pi=nav(G.pi,3);if(pressed('start')||pressed('b'))G.s='play';else if(pressed('a')){snd(660,.06,880);if(G.pi===0)G.s='play';else if(G.pi===1){const s=RN.start;newRun(s,RN.pl);G.s='play'}else finish(false)}break;
 case 'report':if(G.lock<=0){if(pressed('a')||pressed('start')){snd(784,.08,1175);newRun(RN?RN.start:'will',RN?RN.pl:'hollow');G.s='play'}else if(pressed('b')){G.s='shop';G.ui=0;G.from='report'}else if(pressed('sel')){G.s='title';G.from=''}}break}}
const note=s=>{G.note=s;G.noteT=2.4};
const STORY=[
 ['The Great Lantern is dark, and in the dark the valley\'s buddies forgot the promise.',''],
 ['Sunkeep still grows sprouts, more than the garden can hold. So the spare ones go out, to carry the light to far places.','ERIN'],
 ['Tonight it is CROOKED HOLLOW. You walk, bro. The sprouts do the throwing. I supervise.','MARCUS'],
 ['Show a dim buddy enough light and it remembers. Nothing gets hurt. It just goes home.','ERIN'],
 ['Every place has a Guardian of the Light, and the Hollow\'s has gone dim. Last till it wakes. Then light it.','ERIN']];

