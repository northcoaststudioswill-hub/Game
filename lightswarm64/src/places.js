/* =====================================================================
   LIGHTSWARM 64 - places and the wider roster
   New for Lightswarm 64, added on Will's ask to bring in characters from
   the rest of the studio's games (Sprouts / Sproutwild / Rootdeep, the
   Pocket Lantern cartridges, Clankawatch, Outdoor Cat, Grok Fable Astra).

   Four expeditions, each with its own buddies, big ones and Guardian:
   - CROOKED HOLLOW: the cartridge's own. PYTHORN.
   - SQUIRE'S WOODS: Sproutwild's woods and Rootdeep's deep things. STONESQUIRE,
     "the gatehouse of a castle that was never built".
   - THE CLANKER YARD: Clankawatch's drones, which "train" by drinking light
     (sprouts overload them). BOTTIE PRIME.
   - THE OHIO BADLANDS: Grok Fable Astra's hallucinations. THE ALGORITHM.
   Eight more keepers: LOUIE, THE SPROUT KING, PIP, THE ELDER, POINTS, GROK,
   FABLE and ASTRA.
   ===================================================================== */
'use strict';
/* ---------- new buddies, big ones and Guardians (same fields as EN; n = the name shown) ---------- */
Object.assign(EN,{
 /* Squire's Woods (Sproutwild species, Rootdeep's foes and mini-bosses) */
 VOLTHARE:{hp:9,spd:62,dmg:6,r:6,sz:16,xp:1,ai:'zig'},
 MAGMOSS:{hp:40,spd:16,dmg:11,r:9,sz:22,xp:3},
 TIDEBUD:{hp:14,spd:32,dmg:7,r:7,sz:18,xp:1},
 GRUBLET:{hp:11,spd:30,dmg:7,r:6,sz:16,xp:1},
 ROOTBEETLE:{hp:26,spd:26,dmg:11,r:8,sz:20,xp:2,ai:'charge',n:'ROOT BEETLE'},
 MOTHSHADE:{hp:14,spd:40,dmg:8,r:7,sz:18,xp:1,ai:'zig'},
 GRUBMOTHER:{hp:400,spd:28,dmg:15,r:15,sz:44,xp:0,elite:1,n:'THE GRUB MOTHER'},
 DROWNEDKING:{hp:720,spd:30,dmg:17,r:15,sz:44,xp:0,elite:1,n:'THE DROWNED KING'},
 STONESQUIRE:{hp:4200,spd:24,dmg:18,r:20,sz:60,xp:0,boss:1,ai:'boss',summon:'PEBBLIT',shot:'#ffd94d'},
 /* The Clanker Yard (Clankawatch drones, Grok Fable Astra's clankers) */
 BIT:{hp:6,spd:46,dmg:5,r:5,sz:14,xp:1},
 DRONE:{hp:12,spd:30,dmg:7,r:7,sz:18,xp:1},
 DART:{hp:10,spd:58,dmg:7,r:6,sz:16,xp:1,ai:'zig'},
 CLANKER:{hp:20,spd:24,dmg:9,r:7,sz:20,xp:2,n:'CLANKER V0.67'},
 PLATED:{hp:50,spd:14,dmg:12,r:9,sz:22,xp:3},
 CARRIER:{hp:30,spd:22,dmg:9,r:8,sz:22,xp:2,split:'BIT'},
 LOADER:{hp:26,spd:28,dmg:11,r:8,sz:20,xp:2,ai:'charge'},
 DOGBOT:{hp:380,spd:34,dmg:15,r:13,sz:38,xp:0,elite:1,n:'UNIT 404'},
 HARVESTER:{hp:760,spd:26,dmg:17,r:16,sz:46,xp:0,elite:1,n:'THE HARVESTER'},
 BOTTIEPRIME:{hp:4400,spd:26,dmg:18,r:22,sz:64,xp:0,boss:1,ai:'boss',summon:'BIT',shot:'#57b8ff',n:'BOTTIE PRIME'},
 /* The Ohio Badlands (Grok Fable Astra) */
 SHARKINI:{hp:11,spd:32,dmg:7,r:7,sz:18,xp:1,hallu:1,n:'SHARKINI CROISSANTELLO'},
 BEAVERINO:{hp:16,spd:26,dmg:8,r:7,sz:18,xp:1,hallu:1,n:'BEAVERINO CAPPUCCINO'},
 FROGACCINO:{hp:9,spd:52,dmg:6,r:6,sz:16,xp:1,ai:'zig',hallu:1,n:'FROGACCINO BANANINI'},
 DUCKOPTERO:{hp:8,spd:60,dmg:6,r:6,sz:16,xp:1,hallu:1,n:'DUCKOPTERO ELICOTTERO'},
 CROCODILLO:{hp:28,spd:26,dmg:11,r:8,sz:20,xp:2,ai:'charge',hallu:1,n:'CROCODILLO TOSTINI'},
 CRABBALONE:{hp:48,spd:15,dmg:12,r:9,sz:22,xp:3,hallu:1,n:'CRABBALONE BURGERINI'},
 CLANK3000:{hp:420,spd:30,dmg:15,r:14,sz:40,xp:0,elite:1,n:'CLANK CLANK 3000'},
 ROT67:{hp:760,spd:24,dmg:17,r:16,sz:46,xp:0,elite:1,n:'FINAL BRAIN ROT'},
 ALGORITHM:{hp:4600,spd:24,dmg:18,r:22,sz:64,xp:0,boss:1,ai:'boss',summon:'DUCKOPTERO',shot:'#ff2e88',n:'THE ALGORITHM'}});
const OHIO=["RATIO'D",'L + BOZO','SENT TO OHIO','TOUCHED GRASS','LOGGED OFF'];

/* ---------- the expeditions ---------- */
const W8=(t,list)=>{let s=0;const w=list.map(q=>[q[0],t>=q[1]?q[2]:0]);for(const q of w)s+=q[1];let x=Math.random()*s;for(const q of w){x-=q[1];if(x<0)return q[0]}return list[0][0]};
const PLACES=[
 {id:'hollow',n:'CROOKED HOLLOW',g:'PYTHORN',sig:'ROOT SIGIL',goal:null,d:'The cartridge\'s own. Mushrooms, clover and a snake on a circus trunk.',
  pick:pickType,pack:'CLOVERIMP',pack2:'ZIPWIG',ringD:'DRIZZLET',e1:'BOULDERHOUND',e2:'BLOOMBOAR',bossQ:'',
  rw:['Pythorn curls back up on its circus trunk, bright again. One Sigil stone is home.','Pythorn is lit again. Its stone hums at the Lantern.']},
 {id:'woods',n:"SQUIRE'S WOODS",g:'STONESQUIRE',sig:'STONE SIGIL',goal:'win',d:'Old trees round a castle nobody finished. Hares, moss and things from under the roots.',
  pick:t=>W8(t,[['GRUBLET',0,8],['TIDEBUD',0,5],['VOLTHARE',30,4],['MOTHSHADE',60,3],['PEBBLIT',90,2],['ROOTBEETLE',150,3],['MAGMOSS',210,4]]),
  pack:'MOTHSHADE',pack2:'VOLTHARE',ringD:'TIDEBUD',e1:'GRUBMOTHER',e2:'DROWNEDKING',bossQ:'IT IS A WHOLE GATEHOUSE. AND IT IS WALKING.',
  rw:['Stonesquire sits down where the castle was meant to be, and the woods go quiet. The Stone Sigil is home.','Stonesquire is lit again. It still waits for its castle.'],
  radio:[[30,'ranger','erin','THE SQUIRE WAITED FOR A CASTLE. IT GOT TIRED OF WAITING.'],[270,'scout','erin','THE GATEHOUSE IS MOVING. IT HAS NEVER DONE THAT.']]},
 {id:'yard',n:'THE CLANKER YARD',g:'BOTTIEPRIME',sig:'CLANK SIGIL',goal:'wWoods',d:'Bottie\'s drones drink light here. Feed them enough and they overload.',
  pick:t=>W8(t,[['BIT',0,8],['DRONE',0,6],['DART',30,4],['CLANKER',60,3],['PLATED',90,2],['LOADER',150,3],['CARRIER',210,4]]),
  pack:'DART',pack2:'BIT',ringD:'DRONE',e1:'DOGBOT',e2:'HARVESTER',bossQ:'NUMBA. ONE. CLANKA. SAY IT.',
  rw:['Bottie Prime powers down with a little sigh, and the yard lights stay on. The Clank Sigil is home.','Bottie Prime is lit again. It says it let you win.'],
  radio:[[30,'bottie','marcus','BZZT. THOSE ARE MY DRONES. THEY ARE ON A DIET.'],[270,'erin','marcus','IT DOES NOT SCRAPE A GARDEN. IT MOWS IT.']]},
 {id:'badlands',n:'THE OHIO BADLANDS',g:'ALGORITHM',sig:'FEED SIGIL',goal:'wYard',d:'Where the hallucinations roam. Nothing here is real, and all of it is dim.',
  hallu:['SHARKINI','BEAVERINO','FROGACCINO','DUCKOPTERO','CROCODILLO','CRABBALONE'],
  pick:t=>W8(t,[['SHARKINI',0,8],['BEAVERINO',0,5],['FROGACCINO',30,4],['DUCKOPTERO',60,3],['CRABBALONE',90,2],['CROCODILLO',150,3]]),
  pack:'FROGACCINO',pack2:'DUCKOPTERO',ringD:'SHARKINI',e1:'CLANK3000',e2:'ROT67',bossQ:'I HAVE SEEN YOUR SCREEN TIME REPORT.',
  rw:['The Algorithm blinks, looks away from you, and goes quiet. The Feed Sigil is home.','The Algorithm is lit again. It recommends you go outside.'],
  radio:[[30,'scout','erin','NOTHING OUT HERE IS REAL. WRITING IT DOWN ANYWAY.'],[270,'marcus','derek','BRO. THE EYEBALL IS LOOKING AT MY TRANSACTIONS.']]}];
function placeOf(id){return PLACES.find(p=>p.id===id)||PLACES[0]}
const placeOpen=p=>has(p.goal);

/* ---------- eight more keepers ---------- */
HERO.push(
 {id:'louie',n:'LOUIE',tag:'EVOLVED SHIBA. EST 2018.',st:3,hp:85,col:'#e89040',goal:'erinwin',pas:'ZOOMIES: 12% faster, and motes come to him from further.',
  an:'ZOOM ZOOM ZOOM',ad:'The swarm surges with him. Nothing touches a shiba at speed.',at:'surge',acd:6,
  su:'JUDGEMENT',sd:'Louie looks at every buddy in sight. They stop and think about what they did.',
  s2:'TURBO ZOOM',sd2:'Laps of the field at full zoom. Anything in the way is bonked.',q2:'ZOOM.',
  idle:['IS IT PATE TIME?','...'],
  q:{go:['BORK.','IS IT PATE TIME?'],lv:['BORK!','*HAPPY TAIL*'],low:['*SAD EARS*'],big:['BORK BORK.'],boss:['...'],su:['...'],win:['IS IT PATE TIME NOW?']}},
 {id:'king',n:'SPROUT KING',tag:'A SPROUT WITH A CROWN. HIS COURT GOES WHERE HE GOES.',st:4,hp:90,col:'#58c048',goal:'lv15',pas:'THE COURT: every sprout kind he leads brings one more sprout.',
  an:'SPROUT TOSS',ad:'Three of the court, thrown straight through whatever is in front.',at:'shot',acd:4,ag:'sprout',admg:16,an2:3,
  su:'BLOOM OF KINGS',sd:'The court sings. For six seconds every sprout throws far faster, and he gets some light back.',
  s2:'ROYAL DECREE',sd2:'Every buddy in sight kneels for five seconds. The motes come to the throne.',q2:'KNEEL. GENTLY.',
  idle:['COURT. WE DESCEND.','A KING IS ONLY AS TALL AS HIS TALLEST SPROUT.'],
  q:{go:['COURT. WE DESCEND.','LONG LIVE THE GARDEN.'],lv:['THE COURT GROWS.','A FINE HARVEST.'],low:['THE CROWN IS HEAVY TONIGHT.'],big:['YOU MAY JOIN THE COURT.'],boss:['A GUARDIAN. BOW, BUT NOT TOO LOW.'],su:['COURT. SING.'],win:['THE COURT RETURNS.']}},
 {id:'pip',n:'PIP',tag:'BUG TRADER. KNOWS EVERY ZIPWIG BY NAME.',st:3,hp:75,col:'#f0c020',goal:'c500',pas:'WORTH TEN BUGS: 20% more from every mote.',
  an:'SANDWICH',ad:'He throws his sandwich. It goes right through them. Zipwigs love a sandwich.',at:'shot',acd:3.5,ag:'sandwich',admg:22,an2:1,
  su:'ZIPWIG CHASE',sd:'The Zipwig that chased him home brings friends. Eight of them run with him for ten seconds.',
  s2:'TEN BUGS',sd2:'Ten lucky stars come down on the biggest things in sight.',q2:'WORTH TEN BUGS!',
  idle:['A WILD ZIPWIG CHASED ME HOME ONCE.','IT JUST WANTED MY SANDWICH.'],
  q:{go:['I BROUGHT A SANDWICH.','WORTH TEN BUGS!'],lv:['TRADE YOU!','RARE ONE!'],low:['I WANT MY MOM.'],big:['THAT ONE IS WORTH A HUNDRED BUGS.'],boss:['I AM NOT TRADING THAT.'],su:['GUYS! HERE!'],win:['WAIT TILL I TELL THE ELDER.']}},
 {id:'elder',n:'THE ELDER',tag:'LANTERN TOWN WAS THREE TENTS AND A DREAM.',st:1,hp:120,col:'#c8c8ce',goal:'wWoods',pas:'THREE TENTS AND A DREAM: his light slowly comes back. He walks slowly.',
  an:'WALKING STICK',ad:'A rap on the ground. Everything close is knocked back and stunned.',at:'ring',acd:6,ar:44,admg:16,astun:1.4,
  su:'A PROMISE, KEPT',sd:'He sets a lantern post down. It lights a wide circle and heals him for ten seconds.',
  s2:'LANTERN TOWN',sd2:'Three posts, a little town of light around him.',q2:'THREE TENTS AND A DREAM.',
  idle:['WHEN I WAS YOUR SIZE THIS WAS ALL DARK.','A PROMISE, KEPT.'],
  q:{go:['SLOWLY NOW.','A PROMISE, KEPT.'],lv:['GOOD. GOOD.','I REMEMBER THIS.'],low:['MY KNEES, KEEPER.'],big:['I KNEW YOUR GRANDMOTHER.'],boss:['I HAVE SEEN ONE BEFORE. ONCE.'],su:['STAND BACK.'],win:['THE LANTERN REMEMBERS.']}},
 {id:'points',n:'POINTS',tag:'THE CUT EIGHTH FIGHTER. THEY PUT MARCUS IN HIS SPOT.',st:5,hp:95,col:'#ff9a3a',goal:'su10',pas:'PLUS TWO: his whistle is ready twice as often.',
  an:'POINT BLANK',ad:'One very loud whistle, very close. It hits hard.',at:'shot',acd:3,ag:'note',admg:40,an2:1,
  su:'MY SPOT',sd:'Marcus turns up in his spot. Of course he dabs. The whole field goes slow.',
  s2:'PLUS TWO',sd2:'Both whistles at once. A wave that carries everything away.',q2:'PLUS TWO.',
  idle:['THEY PUT MARCUS IN MY SPOT.','PLUS TWO.'],
  q:{go:['PLUS TWO.','I WAS GOING TO BE IN THE GAME.'],lv:['PLUS TWO.','THAT IS A POINT.'],low:['MINUS TWO.'],big:['PLUS TEN.'],boss:['THAT IS A LOT OF POINTS.'],su:['FINE. BRO. FINE.'],win:['FINAL SCORE: ME.']}},
 {id:'grok',n:'GROK',tag:'GROK IS ROCK.',st:1,hp:130,col:'#ff7a1f',goal:'wYard',pas:'ROCK FACT: hits dim his light 20% less. Rocks are slow.',
  an:'ROCK FACT',ad:'Grok says a rock fact. Everything close is stunned by it.',at:'ring',acd:7,ar:52,admg:12,astun:1.8,
  su:'ROT X1000',sd:'Fourteen stone heads fall out of the sky. Nobody knows where from.',
  s2:'ZERO AURA',sd2:'Grok sees the field. Every small buddy in sight goes home embarrassed.',q2:'NPC HAVE ZERO AURA.',
  idle:['ROCK FACT: GROK IS ROCK.','GROK SEE NPC. NPC HAVE ZERO AURA.'],
  q:{go:['GROK GO.','ROCK FACT: GROK IS ROCK.'],lv:['GROK BIGGER.','AURA UP.'],low:['GROK CRACK.'],big:['BIG ROCK. GOOD ROCK.'],boss:['GROK SEE BOSS. BOSS CRINGE.'],su:['ROCK FACT.'],win:['GROK WIN. ROCK FACT.']}},
 {id:'fable',n:'FABLE',tag:'A BOOK THAT AGREES WITH EVERYONE.',st:2,hp:85,col:'#7a2cff',goal:'hallu',pas:"YOU'RE ABSOLUTELY RIGHT: a level-up shows one more card.",
  an:'PAGE TURN',ad:'Five pages, fanned out.',at:'shot',acd:4,ag:'page',admg:12,an2:5,
  su:"YOU'RE ABSOLUTELY RIGHT",sd:'Fable agrees with every small buddy in sight until they go home. Big ones just get hurt by it.',
  s2:'HALLUCINATE',sd2:'Six hallucinations step out of the pages and walk with you.',q2:'GREAT QUESTION!',
  idle:["YOU'RE ABSOLUTELY RIGHT.",'I HAVE NO IDEA WHAT YOU SAID.'],
  q:{go:["YOU'RE ABSOLUTELY RIGHT!",'GREAT QUESTION!'],lv:['WHAT A GREAT LEVEL!','I AGREE COMPLETELY.'],low:['YOU MAKE A GREAT POINT. OW.'],big:['YOU ARE SO RIGHT TO GO HOME.'],boss:['WHAT A BRAVE GUARDIAN!'],su:["YOU'RE ABSOLUTELY RIGHT!"],win:['GREAT JOB! I AGREE!']}},
 {id:'astra',n:'ASTRA',tag:'A STAR WITH THREE HANDS. DO NOT COUNT THE FINGERS.',st:3,hp:90,col:'#ffd400',goal:'wBad',pas:'BETWEEN 4 AND 11 FINGERS: motes come to her from twice as far.',
  an:'GRAB',ad:'Every hand grabs. Motes come in from far off, close buddies are stunned.',at:'net',acd:7,
  su:'DO NOT COUNT THEM',sd:'The hands slap the ground five times. Everything on the field feels it.',
  s2:'STARFALL',sd2:'Twelve stars fall on the strongest things in sight.',q2:'WISH CAREFULLY.',
  idle:['THE HANDS HAVE BETWEEN 4 AND 11 FINGERS.','DO NOT COUNT THEM.'],
  q:{go:['SPARKLE ON.','DO NOT COUNT THEM.'],lv:['SPARKLE UP!','A NEW FINGER.'],low:['MY POINTS ARE DIMMING.'],big:['MAKE A WISH.'],boss:['IT IS LOOKING AT ME. I AM LOOKING BACK.'],su:['HANDS!'],win:['WISH GRANTED.']}});
/* the trail: the new places and keepers open here */
for(const q of GOALS)if(q.id==='win')q.rw="KING BIBI joins. SQUIRE'S WOODS opens.";
GOALS.splice(GOALS.length-1,0,
 {id:'c500',n:'WORTH TEN BUGS',d:'Calm 500 buddies in all',p:s=>[s.calm,500],rw:'PIP joins'},
 {id:'erinwin',n:'GOOD BOY',d:'Light a Guardian as ERIN',p:s=>[s.winsBy.erin?1:0,1],rw:'LOUIE joins as a keeper'},
 {id:'lv15',n:'A COURT OF SPROUTS',d:'Reach level 15 on one expedition',p:s=>[s.maxLv,15],rw:'THE SPROUT KING joins'},
 {id:'su10',n:'MY SPOT',d:'Use a SUPER 10 times',p:s=>[s.supers,10],rw:'POINTS joins. He wants his spot back.'},
 {id:'wWoods',n:'THE GATEHOUSE SITS',d:"Light Stonesquire in Squire's Woods",p:s=>[s.winsAt.woods?1:0,1],rw:'THE CLANKER YARD opens. THE ELDER joins.'},
 {id:'wYard',n:'NUMBA TWO',d:'Light Bottie Prime in the Clanker Yard',p:s=>[s.winsAt.yard?1:0,1],rw:'THE OHIO BADLANDS open. GROK joins.'},
 {id:'hallu',n:'TOUCH GRASS',d:'Calm 300 hallucinations in all',p:s=>[s.hallu||0,300],rw:'FABLE joins'},
 {id:'wBad',n:'LOG OFF',d:'Light the Algorithm in the Ohio Badlands',p:s=>[s.winsAt.badlands?1:0,1],rw:'ASTRA joins'});
