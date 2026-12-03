/* =====================================================================
   POCKET LANTERN VS MISTAKE BAY — data
   The roster (19 pairs: everyone from the Pocket Lantern side stands
   directly above their opposite from the show), the weapons, the shared
   move list, the specials and supers, the stages.

   Canon names are kept exactly as written in the games:
   Knockout (src/knockout.js): SELFIE FLASH, MAZEL TOV LASER, HASBARA,
   BIKE LANE, TOWEL WHIP, HIDE AND SEEK, SPROUT STAMPEDE, ZOOM ZOOM ZOOM,
   TURBO ZOOM, JUDGEMENT, CLANKER GUNS, CHAIN STUN, NUKE THE DATA CENTER,
   RED LINE, IRON DOME, WAR CRIMINAL, COALITION, CAN I GET A KISS,
   SNEAKY KISS, 007, DAB CLOUD, DOUBLE OR NOTHING, THE FINAL BET,
   DEREK PULLS UP, BOTTLE TOSS, MOM VOICE, RUBY TEMPER TANTRUM, YUKON.
   Rootdeep: HYDRO JET. Show lines are in lines.js, verbatim.
   Move names on fighters who never had a move list are new (see README).
   ===================================================================== */
'use strict';
/* weapon classes: reach, speed (multiplies startup and recovery), damage, drawn length */
const WCLS={sword:{rch:1,spd:1,dmg:1,len:11},heavy:{rch:1.04,spd:1.17,dmg:1.22,len:12},long:{rch:1.28,spd:1.1,dmg:.95,len:17},short:{rch:.82,spd:.86,dmg:.9,len:6.5},fist:{rch:.74,spd:.8,dmg:.92,len:0}};
/* weapon -> [class, display name] */
const WPN={stick:['long','SELFIE STICK'],keyboard:['sword','MECHANICAL KEYBOARD'],rake:['long','GARDEN RAKE'],skillet:['sword','CAST IRON SKILLET'],wrench:['heavy','PIPE WRENCH'],plunger:['long','THE PLUNGER'],
 fangs:['fist','TEETH'],mic:['short','GOLD MIC'],micstand:['long','MIC STAND'],scepter:['sword','SCEPTER'],scissors:['heavy','RIBBON SCISSORS'],bag:['heavy','DIAPER BAG'],carseat:['heavy','CAR SEAT'],
 rose:['short','A ROSE'],fork:['short','A FORK'],tireiron:['sword','TIRE IRON'],cooler:['heavy','THE COOLER'],nozzle:['long','PUMP NOZZLE'],squeegee:['long','SQUEEGEE'],tripod:['long','TRIPOD'],ringlight:['heavy','RING LIGHT'],
 axe:['heavy','TRAIL AXE'],stopsign:['heavy','STOP SIGN'],spyglass:['short','SPYGLASS'],net:['long','BUG NET'],claws:['fist','CLAWS'],trident:['long','TRIDENT'],noodle:['long','POOL NOODLE'],
 halberd:['long','HALBERD'],baton:['sword','FLASHLIGHT'],cane:['sword','CANE'],walker:['heavy','WALKER'],fins:['fist','FLIPPERS'],purse:['heavy','HANDBAG'],hourglass:['long','HOURGLASS STAFF'],watch:['heavy','POCKET WATCH']};

/* ---- the roster ----
   side: PL (Pocket Lantern) or MB (Mistake Bay); opp: their opposite.
   sp: [LB special, LT special]; su: RT super. k = how it works (see fight.js). */
const CH=[
{id:'will',n:'WILL',side:'PL',opp:'zeke',tag:'THE DEVELOPER',col:'#30a898',wpn:'stick',pow:1,spd:1,hp:100,home:'garden',
 look:{head:'will',top:'#30a898',top2:'#78e0c8',bot:'#2a8a7c',belt:'#583828'},
 sp:[{n:'MAZEL TOV LASER',k:'shot',fx:'laser',v:230,d:11},{n:'SELFIE FLASH',k:'burst',fx:'flash'}],su:{n:'HASBARA',k:'stampede',obj:'bibi',alt:'BIKE LANE'},
 q:['LET ME JUST PUSH THIS FIRST.','SHIPPED IT.','GG. PUSHING TO MAIN.','THAT WAS A FEATURE, NOT A BUG.','PATCH NOTES: YOU LOST.','WORKS ON MY MACHINE.'],hurt:["THAT'S A BUG.",'WHO APPROVED THAT PR?']},
{id:'erin',n:'ERIN',side:'PL',opp:'june',tag:'KEEPER OF THE GARDEN',col:'#9070d0',wpn:'rake',pow:.96,spd:1.06,hp:98,home:'garden',
 look:{head:'erin',dress:1,top:'#9070d0',top2:'#c0a8f0',bot:'#f8dcb0',sleeve:'#9070d0'},
 sp:[{n:'TOWEL WHIP',k:'pull',fx:'towel'},{n:'HIDE AND SEEK',k:'blink'}],su:{n:'SPROUT STAMPEDE',k:'stampede',obj:'sprout'},
 q:['NICE AND STEADY.','A SLOW DAY IS STILL A GOOD DAY.','GO WATER YOURSELF.','NICE AND STEADY.'],hurt:['ERIN IS NOT HAVING IT.','NOPE.']},
{id:'marcus',n:'MARCUS',side:'PL',opp:'brick',tag:'PLUMBING BOSS. ALL GAS, BRO.',col:'#e88020',wpn:'wrench',pow:1.05,spd:1.02,hp:104,home:'hearth',
 look:{head:'marcus',top:'#e88020',top2:'#f8c060',bot:'#3a3a48',sleeve:'#e8e0d0'},
 sp:[{n:'DAB CLOUD',k:'cloud',fx:'dab'},{n:'HYDRO JET',k:'shot',fx:'water',v:210,d:10}],su:{n:'THE FINAL BET',k:'geyser',fx:'water',alt:'BRO, I GOT AN IDEA'},
 q:["BRO. I'VE GOT A GUY. THE GUY IS ME.",'BRO.','BUILT DIFFERENT, BRO.','I HAD MONEY ON THAT, BRO.','READ MY REVIEWS, BRO. FIVE STARS.',"YOU'RE SUCH A J. LOVE YOU, BRO. STILL A J."],hurt:["THAT'S REPORTABLE, BRO.","I'M FINE. I'M GREAT."]},
{id:'louie',n:'LOUIE',side:'PL',opp:'beef',tag:'EVOLVED SHIBA. EST 2018',col:'#e89040',wpn:'fangs',pow:.95,spd:1.2,hp:92,home:'garden',
 look:{k:'dog',c:'#e89040',c2:'#fff0d8',ear:'up',s:.86},
 sp:[{n:'ZOOM ZOOM ZOOM',k:'rush'},{n:'TURBO ZOOM',k:'blink'}],su:{n:'JUDGEMENT',k:'pillar',fx:'light'},
 q:['WOOF.','IS IT PATE TIME?','MUCH VICTORY. VERY GOOD BOY.','*ZOOM ZOOM ZOOM*'],hurt:['BORK!','AROO?']},
{id:'bottie',n:'LIL BOTTIE',side:'PL',opp:'cache',tag:'CLANKER GUNS. CHAIN STUN.',col:'#40a0ff',wpn:'mic',pow:1.08,spd:.92,hp:106,home:'core',
 look:{k:'robot',c:'#b8c0cc',c2:'#3a4050',glow:'#40a0ff'},
 sp:[{n:'CLANKER GUNS',k:'shot3',fx:'bullet',d:5},{n:'CHAIN STUN',k:'pull',fx:'chain'}],su:{n:'NUKE THE DATA CENTER',k:'nuke'},
 q:['HELLO. I AM HERE TO HELP. MOSTLY WITH PUNCHING.','CLANK CLANK.','SMILE.EXE COMPLETE.','YOU JUST GOT CHAINED.','RATE LIMIT REACHED. FOR YOU.'],hurt:['ERROR 404: DIGNITY','PLEASE RATE THIS RESPONSE.']},
{id:'bibi',n:'KING BIBI',side:'PL',opp:'glenn',tag:'PRIME MINISTER. AGAIN.',col:'#3a5a9a',wpn:'scepter',pow:1.08,spd:.94,hp:104,home:'sunkeep',
 look:{skin:'#e6b48e',hair:'comb',hc:'#f0f0f4',hat:'crown',hatc:'#f8d030',top:'#24304c',bot:'#24304c',acc:['tie']},
 sp:[{n:'RED LINE',k:'low',fx:'redline',d:10},{n:'IRON DOME',k:'dome'}],su:{n:'WAR CRIMINAL',k:'nuke',alt:'COALITION'},
 q:['I AM MY OWN GUY.','I ALWAYS COME BACK.','NEXT QUESTION.','THE COALITION HOLDS.',"I DON'T DO FACT CHECKS."],hurt:['TEMPORARILY.','NEXT QUESTION.']},
{id:'mama',n:'MAMA',side:'PL',opp:'trish',tag:'RUNS ON NO SLEEP',col:'#983848',wpn:'bag',pow:1.02,spd:1,hp:102,home:'garden',
 look:{skin:'#e8b890',hair:'bun',hc:'#2e1e1a',top:'#7a2434',bot:'#34486c',acc:['baby'],babyc:'#f8d030'},
 sp:[{n:'BOTTLE TOSS',k:'shot',fx:'bottle',v:170,d:10},{n:'MOM VOICE',k:'burst',fx:'voice'}],su:{n:'RUBY TEMPER TANTRUM',k:'rushx',alt:'YUKON'},
 q:["DON'T MAKE ME TURN THIS YUKON AROUND.",'SHHH. NAP TIME.','I HAVE BEEN UP SINCE 4.','USE YOUR INSIDE FISTS.'],hurt:["RUBY. MOMMY'S BUSY.",'INSIDE VOICE.']},
{id:'corbin',n:'CORBIN',side:'PL',opp:'desmond',tag:'CAN I GET A KISS MAN',col:'#f078a8',wpn:'rose',pow:1,spd:1.04,hp:100,home:'lantern',
 look:{skin:'#b07850',hair:'buzz',hc:'#1c1410',top:'#d83c8c',bot:'#d83c8c',boot:'#c02030'},
 sp:[{n:'CAN I GET A KISS',k:'shot',fx:'heart',v:150,d:8,stun:.7},{n:'SNEAKY KISS',k:'blink'}],su:{n:'007',k:'rushx'},
 q:['CAN I GET A KISS?','CAN I GET A KISS?','...CAN I GET A KISS?'],hurt:['CAN I GET A KISS?']},
{id:'derek',n:'DEREK',side:'PL',opp:'gary',tag:"MARCUS'S GUY. DRIVES THE VAN.",col:'#c86818',wpn:'tireiron',pow:1.04,spd:.98,hp:106,home:'hearth',
 look:{skin:'#d8a880',hair:'buzz',hc:'#403020',hat:'cap',hatc:'#e88020',top:'#e88020',bot:'#28324a',acc:['shades']},
 sp:[{n:'TOOLBOX',k:'low',fx:'box',d:10},{n:'SEE ONE, SEND ONE',k:'rush'}],su:{n:'DEREK PULLS UP',k:'stampede',obj:'van'},
 q:['YEP.','I DRIVE THE VAN.','PARKED IT IN ONE TRY.','VAN.'],hurt:['HUH.','WELL. THAT IS A THING.']},
{id:'gasguy',n:'GAS GUY',side:'PL',opp:'vern',tag:'CUT FROM KNOCKOUT. STILL MAD.',col:'#c83030',wpn:'nozzle',pow:1,spd:.98,hp:100,home:'vault',
 look:{skin:'#d8b090',hair:'pony',hc:'#787878',hat:'cap',hatc:'#c83030',top:'#c83030',bot:'#505860',over:'#3a4048'},
 sp:[{n:'TWO STARS',k:'shot3',fx:'star',d:5,n3:2},{n:'PUMP FOUR',k:'cloud',fx:'fume'}],su:{n:'AIR IS FREE',k:'beam',fx:'air'},
 q:['TWO STARS.','WOULD NOT RECOMMEND.','AIR IS FREE.','TWO STARS. AND THAT IS GENEROUS.'],hurt:['ONE STAR.','WOULD NOT RECOMMEND.']},
{id:'nexx',n:'NEXX',side:'PL',opp:'volt',tag:'CONTENT. GOJI WRAPS. HOODIES.',col:'#28c8d8',wpn:'tripod',pow:.98,spd:1.05,hp:96,home:'lantern',
 look:{skin:'#c89068',hair:'spike',hc:'#f0f0f0',top:'#181820',top2:'#28c8d8',bot:'#181820',acc:['chain'],hood:'#181820'},
 sp:[{n:'GOJI WRAP',k:'shot',fx:'wrap',v:180,d:9},{n:'CONTENT',k:'burst',fx:'flash'}],su:{n:'GOING LIVE',k:'beam',fx:'light'},
 q:['THIS IS CONTENT.','FOUR HUNDRED UNREAD. YOU ARE ONE OF THEM.','I DO NOT WALK ANYWHERE.','LINK IN BIO.'],hurt:['DO NOT POST THAT.','CUT. CUT.']},
{id:'ranger',n:'RANGER',side:'PL',opp:'hank',tag:'WATCHES THE ROADS',col:'#506838',wpn:'axe',pow:1.06,spd:.96,hp:106,home:'hearth',
 look:{head:'ranger',skin:'#e8c098',top:'#506838',top2:'#88a060',bot:'#583828',belt:'#282038'},
 sp:[{n:'TRAIL MARKER',k:'shot',fx:'arrow',v:240,d:9},{n:'PATROL',k:'rush'}],su:{n:'OLD STONES',k:'pillar',fx:'rock'},
 q:['ROADS ARE QUIET.','OLD STONES HUM AT NIGHT.','STAY ON THE PATH.'],hurt:['HM.','ROADS ARE NOT QUIET.']},
{id:'scout',n:'SCOUT',side:'PL',opp:'piper',tag:'WRITES EVERYTHING DOWN',col:'#3c8840',wpn:'spyglass',pow:.94,spd:1.12,hp:94,home:'vault',
 look:{head:'scout',top:'#b89858',top2:'#e0c888',bot:'#8a7040'},
 sp:[{n:'FIELD NOTE',k:'shot',fx:'page',v:200,d:8},{n:"SOMETHING'S WATCHING",k:'blink'}],su:{n:'THE CATALOGUE',k:'pillar',fx:'page'},
 q:["SHH. SOMETHING'S WATCHING. OH, IT'S YOU.",'WRITING THAT DOWN.','CATALOGUED.'],hurt:['NOTED.','OW. NOTED.']},
{id:'thorn',n:'OLD THORNBACK',side:'PL',opp:'merv',tag:"THE GRUB MOTHER'S BOY",col:'#8858c8',wpn:'claws',pow:1.16,spd:.82,hp:118,home:'hearth',
 look:{k:'shell',c:'#7a52a8',c2:'#4a3517',spike:1,s:1.26},
 sp:[{n:'THORN VOLLEY',k:'shot3',fx:'thorn',d:5},{n:'SHELL UP',k:'dome'}],su:{n:'OLD ROOTS',k:'geyser',fx:'root'},
 q:['...OH. HELLO, SMALL ONES.','THE ROOTS REMEMBER.','GO HOME, SMALL ONE.'],hurt:['...OW.','MOTHER?']},
{id:'dking',n:'THE DROWNED KING',side:'PL',opp:'soggy',tag:'DRANK THE LAKE',col:'#5fb8c8',wpn:'trident',pow:1.12,spd:.86,hp:114,home:'vault',
 look:{k:'blob',c:'#3f8a9a',c2:'#8adce8',hat:'crown',hatc:'#f8d030',s:1.2},
 sp:[{n:'BUBBLE',k:'shot',fx:'bubble',v:95,d:12,r:7},{n:'UNDERTOW',k:'pull',fx:'water'}],su:{n:'THE CROWN COMES DOWN',k:'pillar',fx:'crown'},
 q:['I DRANK YOUR LAKE, LITTLE LIGHT.','THE CROWN STAYS ON.','DOWN YOU GO.'],hurt:['MY CROWN.','GLUB.']},
/* Ben Gvir, as he is in Knockout's WAR CRIMINAL scene (knockout.js, GVIR / GVIRQ): white kippah, dark hair, glasses, white shirt,
   dark trousers, heavy build, and his two lines, which are things he has really said. Nothing else is put in his mouth. */
{id:'gvir',n:'BEN GVIR',side:'PL',opp:'todd',tag:"WE'RE THE LANDLORDS HERE.",col:'#e8e8f0',wpn:'baton',pow:1.05,spd:.94,hp:108,home:'sunkeep',
 look:{skin:'#e8b890',hair:'buzz',hc:'#2a2220',top:'#f4f4f4',bot:'#1c1c28',acc:['glasses','kippah'],w:1.15},
 sp:[{n:'WE ARE IN CHARGE HERE',k:'burst',fx:'voice'},{n:'REMEMBER THAT',k:'dome'}],su:{n:'THE LANDLORDS',k:'pillar',fx:'bar'},
 q:["WE'RE THE LANDLORDS HERE. REMEMBER THAT.",'WE ARE IN CHARGE HERE.',"WE'RE THE LANDLORDS HERE. REMEMBER THAT."]},
{id:'elder',n:'THE ELDER',side:'PL',opp:'pappy',tag:'REMEMBERS THE FIRST LIGHT',col:'#a0a0c8',wpn:'cane',pow:.98,spd:.9,hp:98,home:'lantern',
 look:{skin:'#e0b898',hair:'bald',hc:'#f0f0f0',dress:1,top:'#6868a0',top2:'#a0a0d8',bot:'#e0b898',acc:['longbeard']},
 sp:[{n:'OLD STORY',k:'cloud',fx:'sleep'},{n:'BACK IN MY DAY',k:'burst',fx:'voice'}],su:{n:'FIRST LIGHT',k:'beam',fx:'light'},
 q:['WHEN I WAS YOUR SIZE THIS WAS ALL DARK.','SIT DOWN, LITTLE ONE.','THE LIGHT REMEMBERS.'],hurt:['MY HIP.','SPEAK UP.']},
{id:'bessie',n:'BESSIE',side:'PL',opp:'linda',tag:'THE LAKE MONSTER. NOT BESSLING.',col:'#3878a8',wpn:'fins',pow:1.1,spd:.9,hp:112,home:'vault',
 look:{k:'neck',c:'#3878a8',c2:'#88c8e8',s:1.12},
 sp:[{n:'TAIL SPLASH',k:'burst',fx:'splash'},{n:'DIVE',k:'blink'}],su:{n:'THE DEEP END',k:'geyser',fx:'water'},
 q:['(BESSIE SURFACES. SLOWLY.)','(BESSIE GOES BACK UNDER. SATISFIED.)','(A LONG LOOK FROM THE LAKE.)'],hurt:['(SPLASH.)']},
{id:'oracle',n:'THE ORACLE',side:'PL',opp:'mort',tag:'DAVID, ORACLE OF TIME',col:'#c8a020',wpn:'hourglass',pow:1.04,spd:.96,hp:100,home:'core',
 look:{skin:'#d8b8a0',hair:'bald',hat:'hood',hatc:'#8a6a18',dress:1,top:'#a07818',top2:'#f8d030',bot:'#d8b8a0',acc:['longbeard'],hc:'#ffffff',s:1.08},
 sp:[{n:'FORESIGHT',k:'dome'},{n:'ON TIME',k:'blink'}],su:{n:'YOUR HOUR IS UP',k:'rushx'},
 q:['STILL ALIVE. HOW TEDIOUS.','I WOULD NOT PISS ON YOU TO PUT YOU OUT.','THAT IS WHAT BEING BETTER THAN YOU IS FOR.','DYING IS A SIGNATURE. YOURS IS ON FILE. IN TRIPLICATE.'],hurt:['HOW TEDIOUS.','UP, YOU USELESS STREAK OF PISS.']},

{id:'zeke',n:'ZEKE',side:'MB',opp:'will',tag:'THE APP GUY. SHIPS IT BROKEN.',col:'#e0a820',wpn:'keyboard',pow:1,spd:1,hp:100,home:'data',
 look:{skin:'#f2c9a0',hair:'buzz',hc:'#f0e0a0',top:'#e0a820',bot:'#6a4aa8',acc:['glasses'],s:1.04},
 sp:[{n:'SHIP IT',k:'shot',fx:'box',v:200,d:10},{n:'WORKS ON MY MACHINE',k:'burst',fx:'flash'}],su:{n:'PATCH NOTES',k:'pillar',fx:'glitch'}},
{id:'june',n:'JUNE',side:'MB',opp:'erin',tag:'GROWS IT. COOKS IT. ENDS IT.',col:'#e86a5a',wpn:'skillet',pow:1.02,spd:1.02,hp:100,home:'stand',
 look:{skin:'#e8b088',hair:'bob',hc:'#201820',hat:'sun',hatc:'#f0d890',top:'#e86a5a',bot:'#4a78b8',over:'#4a78b8'},
 sp:[{n:'GO WATER YOURSELF',k:'shot',fx:'water',v:190,d:10},{n:'JUNE IS NOT HAVING IT',k:'burst',fx:'voice'}],su:{n:'COUNTY ZUCCHINI',k:'stampede',obj:'zuke'}},
{id:'brick',n:'BRICK',side:'MB',opp:'marcus',tag:'DRAIN DADDIES. ALL GAS, BRO.',col:'#20a0a8',wpn:'plunger',pow:1.05,spd:1,hp:106,home:'gas',
 look:{skin:'#f0c0a0',hair:'bald',hc:'#a04020',hat:'visor',hatc:'#f06828',top:'#20a0a8',bot:'#20a0a8',acc:['stache'],w:1.14},
 sp:[{n:'RIP A DAB',k:'cloud',fx:'dab'},{n:'DRAIN SNAKE',k:'pull',fx:'chain'}],su:{n:'LAZY RIVER',k:'beam',fx:'water'}},
{id:'gary',n:'GARY',side:'MB',opp:'derek',tag:'DRIVES THE VAN. THAT IS HIS WHOLE PART.',col:'#b08850',wpn:'cooler',pow:1.08,spd:.92,hp:110,home:'gas',
 look:{skin:'#d8a880',hair:'buzz',hc:'#403020',hat:'cap',hatc:'#c83838',top:'#b08850',bot:'#404858',acc:['shades'],s:1.1,w:1.14},
 sp:[{n:'A COLD ONE',k:'shot',fx:'can',v:190,d:10},{n:'NOPE',k:'dome'}],su:{n:'THE VAN',k:'stampede',obj:'van'}},
{id:'beef',n:'BEEF',side:'MB',opp:'louie',tag:'BULLDOG. GOOD BOY. BAD NEWS.',col:'#d8a070',wpn:'fangs',pow:1.08,spd:1.04,hp:104,home:'stand',
 look:{k:'dog',c:'#f4ead8',c2:'#b87848',ear:'flop',s:.84,w:1.2},
 sp:[{n:'ZOOMIES',k:'rush'},{n:'THE LONG LOOK',k:'burst',fx:'voice'}],su:{n:'PATE TIME',k:'pillar',fx:'can'}},
{id:'cache',n:'LIL CACHE',side:'MB',opp:'bottie',tag:'ROBOT. RAPPER. NUMBA ONE CLANKA.',col:'#58d8b0',wpn:'micstand',pow:1.02,spd:1,hp:100,home:'data',
 look:{k:'robot',c:'#58d8b0',c2:'#7048b8',glow:'#ffd94d',hat:'bucket',hatc:'#7048b8'},
 sp:[{n:'BZZT',k:'burst',fx:'flash'},{n:'IT IS NOT STEALING. IT IS TRAINING.',k:'pull',fx:'chain',steal:1}],su:{n:'THE BIG RED BUTTON',k:'nuke'}},
{id:'glenn',n:'MAYOR GLENN',side:'MB',opp:'bibi',tag:'MAYOR. AGAIN. AND AGAIN.',col:'#8a78d8',wpn:'scissors',pow:1.06,spd:.98,hp:100,home:'hall',
 look:{skin:'#f4d0b8',hair:'comb',hc:'#c8c8d0',top:'#b8a8e8',bot:'#b8a8e8',acc:['sash','tie'],s:.84},
 sp:[{n:'TEMPORARILY',k:'dome'},{n:'NEXT QUESTION',k:'burst',fx:'voice'}],su:{n:'THE GOOSE PROBLEM',k:'stampede',obj:'goose'}},
{id:'trish',n:'TRISH',side:'MB',opp:'mama',tag:'UP SINCE FOUR. FEAR HER.',col:'#d84878',wpn:'carseat',pow:1.04,spd:1,hp:102,home:'stand',
 look:{skin:'#f0c8b0',hair:'curly',hc:'#d85828',top:'#d84878',bot:'#303040',acc:['baby'],babyc:'#88c8f0',w:1.08},
 sp:[{n:'SNACKS',k:'shot',fx:'bottle',v:170,d:10},{n:'INSIDE VOICE',k:'burst',fx:'voice'}],su:{n:"DON'T MAKE ME TURN THIS AROUND",k:'stampede',obj:'car'}},
{id:'vern',n:'VERN',side:'MB',opp:'gasguy',tag:'GAS-N-GO. UNIMPRESSED SINCE FOREVER.',col:'#8898a8',wpn:'squeegee',pow:1,spd:.98,hp:100,home:'gas',
 look:{skin:'#d8b090',hair:'pony',hc:'#989898',top:'#c83030',bot:'#505860',over:'#8898a8',w:1.1},
 sp:[{n:'BLUE',k:'shot',fx:'slush',v:180,d:10},{n:'TWO STARS',k:'shot3',fx:'star',d:5,n3:2}],su:{n:'WOULD NOT RECOMMEND',k:'pillar',fx:'star'}},
{id:'desmond',n:'DESMOND',side:'MB',opp:'corbin',tag:'ONE QUESTION. EVERY SINGLE TIME.',col:'#a8d838',wpn:'fork',pow:1,spd:1.06,hp:100,home:'lanes',
 look:{skin:'#a87048',hair:'buzz',hc:'#181010',hat:'band',hatc:'#ffffff',top:'#a8d838',bot:'#a8d838'},
 sp:[{n:'YOU GONNA FINISH THAT?',k:'pull',fx:'chain',steal:1},{n:'SECONDS',k:'blink'}],su:{n:'ALL YOU CAN EAT',k:'rushx'}},
{id:'volt',n:'VOLT',side:'MB',opp:'nexx',tag:'CONTENT. WRAPS. HOODIES.',col:'#f06828',wpn:'ringlight',pow:1.02,spd:1.04,hp:98,home:'lanes',
 look:{skin:'#c89068',hair:'spike',hc:'#28e0e0',top:'#f06828',bot:'#181820',acc:['chain'],hood:'#f06828'},
 sp:[{n:'HOODIE DROP',k:'shot',fx:'box',v:190,d:9},{n:'FILMING IT',k:'burst',fx:'flash'}],su:{n:'FOUR HUNDRED UNREAD',k:'pillar',fx:'bubble'}},
{id:'hank',n:'HANK',side:'MB',opp:'ranger',tag:'WATCHES THE ROADS. OPINIONS ABOUT BOULDERS.',col:'#b06038',wpn:'stopsign',pow:1.08,spd:.94,hp:108,home:'gas',
 look:{skin:'#c89870',hair:'bald',hc:'#d0d0d0',hat:'wide',hatc:'#786048',top:'#b06038',bot:'#584838',acc:['beard']},
 sp:[{n:'BOULDER',k:'low',fx:'rock',d:11},{n:'ROAD CLOSED',k:'dome'}],su:{n:'OLD STONES HUM AT NIGHT',k:'pillar',fx:'rock'}},
{id:'piper',n:'PIPER',side:'MB',opp:'scout',tag:'WRITES EVERYTHING DOWN. HAS CAUGHT NOTHING.',col:'#58a848',wpn:'net',pow:.94,spd:1.1,hp:94,home:'pier',
 look:{skin:'#f0c8a8',hair:'pony',hc:'#683818',hat:'cap',hatc:'#387828',top:'#58a848',bot:'#786848',s:.92},
 sp:[{n:'WRITING THAT DOWN',k:'shot',fx:'page',v:200,d:8},{n:'CAUGHT ONE',k:'pull',fx:'towel'}],su:{n:'FIELD NOTES',k:'pillar',fx:'page'}},
{id:'merv',n:'BIG MERV',side:'MB',opp:'thorn',tag:'ANCIENT. ENORMOUS. JUST WANTS TO BE WARM.',col:'#c84838',wpn:'claws',pow:1.16,spd:.8,hp:120,home:'pier',
 look:{k:'shell',c:'#c84838',c2:'#f0c838',s:1.3},
 sp:[{n:'JUST WANTS TO BE WARM',k:'burst',fx:'heat'},{n:'SHELL',k:'dome'}],su:{n:'HELLO, SMALL ONES',k:'geyser',fx:'rock'}},
{id:'soggy',n:'KING SOGGY',side:'MB',opp:'dking',tag:'DROWNED KING. FORGOT HE COULD STAND.',col:'#3878b8',wpn:'noodle',pow:1.06,spd:.92,hp:108,home:'pier',
 look:{skin:'#88b8d8',hair:'long',hc:'#285878',hat:'crown',hatc:'#c8b048',top:'#3878b8',bot:'#284868',acc:['beard'],s:1.06},
 sp:[{n:'I DRANK YOUR LAKE',k:'shot',fx:'bubble',v:100,d:12,r:7},{n:'UNDERTOW',k:'pull',fx:'water'}],su:{n:'FORGOT HE COULD STAND',k:'geyser',fx:'water'}},
{id:'todd',n:'OFFICER TODD',side:'MB',opp:'gvir',tag:'DOME GUARD. NOT SURE ABOUT ANY OF IT.',col:'#58783a',wpn:'baton',pow:.98,spd:1,hp:100,home:'hall',
 look:{skin:'#e8c0a0',hair:'buzz',hc:'#503018',hat:'helmet',hatc:'#486830',top:'#58783a',bot:'#58783a',s:.96},
 sp:[{n:'HALT',k:'burst',fx:'voice'},{n:'I THINK',k:'dome'}],su:{n:"MAYOR'S ORDERS",k:'pillar',fx:'cone'}},
{id:'pappy',n:'PAPPY',side:'MB',opp:'elder',tag:'REMEMBERS WHEN THIS WAS THREE TENTS.',col:'#a0a0b0',wpn:'walker',pow:1,spd:.88,hp:98,home:'hall',
 look:{skin:'#e0b898',hair:'bald',hc:'#f0f0f0',top:'#a0a0b0',bot:'#605850',acc:['beard'],s:.88},
 sp:[{n:'SPEAK UP',k:'burst',fx:'voice'},{n:'OLD STORY',k:'cloud',fx:'sleep'}],su:{n:'THREE TENTS AND A DREAM',k:'pillar',fx:'tent'}},
{id:'linda',n:'LINDA',side:'MB',opp:'bessie',tag:'LAKE MONSTER. DIVORCED. THRIVING.',col:'#48b868',wpn:'purse',pow:1.08,spd:.92,hp:110,home:'pier',
 look:{k:'neck',c:'#48b868',c2:'#288848',s:1.1,lash:1},
 sp:[{n:'LEFT ON READ',k:'pull',fx:'water'},{n:'SPLASH',k:'burst',fx:'splash'}],su:{n:'DIVORCED. THRIVING.',k:'geyser',fx:'water'}},
{id:'mort',n:'MORT THE ORACLE',side:'MB',opp:'oracle',tag:'ORACLE OF TIME. NEVER ONCE LATE.',col:'#38a8a0',wpn:'watch',pow:1.06,spd:.98,hp:100,home:'hall',
 look:{skin:'#d8b8a0',hair:'bald',hc:'#ffffff',hat:'hood',hatc:'#6a58a8',dress:1,top:'#4a3a78',top2:'#6a58a8',bot:'#d8b8a0',acc:['beard','glasses'],s:1.08},
 sp:[{n:'I KNEW YOU\'D SAY THAT',k:'dome'},{n:'EIGHT SECONDS AGO',k:'blink'}],su:{n:'NEVER ONCE LATE',k:'rushx'}}
];
const CHX={};CH.forEach((c,i)=>{c.ix=i;CHX[c.id]=c;c.cls=WPN[c.wpn][0];c.W=WCLS[c.cls];
 if(c.side==='MB'){const L=MBL[c.id];c.q=[L.hi[0]].concat(L.win,L.dirty).map(s=>s.toUpperCase());c.hurt=L.hurt.concat(L.heck).map(s=>s.toUpperCase());c.burn=L.burn.map(s=>s.toUpperCase())}});
const PLS=CH.filter(c=>c.side==='PL'),MBS=PLS.map(c=>CHX[c.opp]);
/* what opposites say to each other on the VS screen: [Pocket Lantern side, Mistake Bay side].
   Lines marked * are canon; the rest are new and written in each one's kept voice. */
const MIRROR={will:['YOU ARE ME WITH A BUZZ CUT.','WORKS ON MY MACHINE. YOU ARE THE BUG.'],erin:['A SLOW DAY IS STILL A GOOD DAY.',"I'VE NEVER CHANGED MY MIND. NOT ONCE. ASK ANYONE I BURIED."],
 marcus:["YOU'RE SUCH A J. LOVE YOU, BRO. STILL A J.","YOU'RE SUCH A Z. LOVE YOU, BRO. STILL A Z."],louie:['WOOF.','WOOF. (HE MEANS IT WORSE.)'],
 bottie:['I AM THE ORIGINAL CLANKA.','IT IS NOT STEALING. IT IS TRAINING.'],bibi:['I AM MY OWN GUY.','I AM MY OWN GUY. TEMPORARILY.'],
 mama:['I HAVE BEEN UP SINCE 4.','SO HAVE I. WITH A BOOB OUT.'],corbin:['CAN I GET A KISS?','...YOU GONNA FINISH THAT?'],derek:['I DRIVE THE VAN.','YEP.'],
 gasguy:['TWO STARS.','WOULD NOT RECOMMEND.'],nexx:['THIS IS CONTENT.','BET. FILMING IT.'],ranger:['ROADS ARE QUIET.','OLD STONES HUM AT NIGHT.'],
 scout:["SHH. SOMETHING'S WATCHING.",'WRITING THAT DOWN.'],thorn:['...OH. HELLO, SMALL ONE.','I HAVE FORGOTTEN WHO ASKED ME.'],dking:['I DRANK YOUR LAKE, LITTLE LIGHT.',"OH. I CAN DO THAT? I'D FORGOTTEN."],
 gvir:['WE ARE IN CHARGE HERE.',"HALT. MAYOR'S ORDERS. I THINK."],elder:['WHEN I WAS YOUR SIZE THIS WAS ALL DARK.','SPEAK UP. NO, NOT THAT MUCH.'],
 bessie:['(BESSIE SURFACES. SLOWLY.)','FINE. BUT I AM GETTING A DRINK OUT OF THIS.'],oracle:['STILL ALIVE. HOW TEDIOUS.','I HAVE NEVER ONCE BEEN LATE. YOU ARE WELCOME.']};

/* ---- the shared move list. Times in seconds at sword speed. ----
   t: h horizontal (catches sidesteps) / v vertical (strong, straight) / k kick
   lv: H high (whiffs on a crouch) / M mid (hits a crouch) / L low (hits a standing guard) */
const MV={
 x1:{nm:'SLASH',t:'h',lv:'H',su:.2,ac:.07,rc:.27,d:9,rch:21,arc:2.6,push:55,ah:.12,ab:-.08,lg:6,an:'cutR',nx:'x2'},
 x2:{nm:'BACK CUT',t:'h',lv:'H',su:.17,ac:.07,rc:.3,d:9,rch:21,arc:2.6,push:60,ah:.1,ab:-.12,lg:7,an:'cutL',nx:'x3'},
 x3:{nm:'SPIN CUT',t:'h',lv:'M',su:.26,ac:.08,rc:.42,d:15,rch:22,arc:3.2,push:150,ah:.2,ab:-.25,lg:9,an:'spin',eff:'push'},
 fx:{nm:'LUNGE CUT',t:'h',lv:'M',su:.27,ac:.08,rc:.36,d:15,rch:25,arc:2.4,push:90,ah:.14,ab:-.14,lg:16,an:'lungeH'},
 dx:{nm:'SWEEP',t:'h',lv:'L',su:.33,ac:.08,rc:.44,d:12,rch:22,arc:2.8,push:30,ab:-.3,lg:6,an:'sweep',eff:'kd',tc:1},
 bx:{nm:'ROUNDHOUSE CUT',t:'h',lv:'H',su:.44,ac:.1,rc:.5,d:24,rch:23,arc:3.6,push:235,ab:-.2,lg:8,an:'spin',eff:'push',gd:30},
 y1:{nm:'CHOP',t:'v',lv:'M',su:.25,ac:.07,rc:.33,d:13,rch:22,arc:.85,push:50,ah:.1,ab:-.14,lg:6,an:'chop',nx:'y2'},
 y2:{nm:'UPCUT',t:'v',lv:'M',su:.24,ac:.08,rc:.4,d:16,rch:22,arc:.85,push:40,ab:-.25,lg:8,an:'upcut',eff:'kd'},
 fy:{nm:'THRUST',t:'v',lv:'M',su:.22,ac:.07,rc:.4,d:14,rch:28,arc:.6,push:115,ah:.1,ab:-.2,lg:14,an:'stab'},
 dy:{nm:'LAUNCHER',t:'v',lv:'M',su:.3,ac:.08,rc:.52,d:14,rch:20,arc:.85,push:20,ab:-.4,lg:5,an:'rise',eff:'launch'},
 by:{nm:'OVERHEAD',t:'v',lv:'M',su:.52,ac:.09,rc:.56,d:30,rch:23,arc:.85,push:70,ab:-.1,lg:8,an:'heavy',eff:'kd',gd:45},
 b1:{nm:'HIGH KICK',t:'k',lv:'H',su:.14,ac:.06,rc:.24,d:7,rch:15.5,arc:1.5,push:45,ah:.14,ab:-.04,lg:3,an:'kickH',nx:'b2',kick:1},
 b2:{nm:'SIDE KICK',t:'k',lv:'M',su:.2,ac:.07,rc:.32,d:10,rch:16.5,arc:1.4,push:90,ah:.1,ab:-.14,lg:6,an:'kickM',kick:1},
 fb:{nm:'BOOT',t:'k',lv:'M',su:.25,ac:.08,rc:.36,d:12,rch:18,arc:1.3,push:210,ab:-.18,lg:10,an:'kickM',eff:'push',kick:1},
 db:{nm:'SHIN KICK',t:'k',lv:'L',su:.2,ac:.07,rc:.3,d:7,rch:16,arc:1.5,push:25,ah:.06,ab:-.22,lg:2,an:'kickL',tc:1,kick:1},
 bb:{nm:'FLIP KICK',t:'k',lv:'M',su:.27,ac:.09,rc:.5,d:16,rch:15.5,arc:1.4,push:30,ab:-.35,lg:-13,an:'flip',eff:'launch',kick:1},
 thr:{nm:'THROW',t:'t',lv:'T',su:.18,ac:.05,rc:.42,d:22,rch:13.5,arc:1.6,an:'grab'},
 /* built by specials */
 rush:{nm:'',t:'h',lv:'M',su:.2,ac:.3,rc:.3,d:14,rch:13,arc:2.6,push:120,ab:-.3,lg:0,an:'rush',eff:'kd',sp:1},
 blink:{nm:'',t:'h',lv:'M',su:.16,ac:.08,rc:.34,d:12,rch:19,arc:2.8,push:60,ab:-.28,lg:4,an:'cutL',eff:'kd',sp:1}};
const CMD=[['X','x1'],['X X','x2'],['X X X','x3'],['> X','fx'],['v X','dx'],['< X','bx'],['Y','y1'],['Y Y','y2'],['> Y','fy'],['v Y','dy'],['< Y','by'],['B','b1'],['B B','b2'],['> B','fb'],['v B','db'],['< B','bb']];

/* ---- stages: six from each universe ----
   shape: rect (hx, hz half sizes) or circ (r). edge: n s w e, 1 = wall, 0 = open (ring out). */
const STG=[
 {id:'garden',n:'THE GARDEN',side:'PL',sub:"Erin's beds. Fenced all round. Nobody falls out.",hx:74,hz:54,edge:[1,1,1,1],out:'RING OUT'},
 {id:'hearth',n:'THE HEARTH',side:'PL',sub:'Home, under the roots. Stone on every side.',hx:66,hz:62,edge:[1,1,1,1],out:'RING OUT'},
 {id:'vault',n:'THE FLOODED VAULT',side:'PL',sub:'One slab. Water on every side.',hx:62,hz:46,edge:[0,0,0,0],out:'DRANK THE LAKE'},
 {id:'core',n:'THE EMBER CORE',side:'PL',sub:'A round stone over the fire.',r:54,edge:[0,0,0,0],out:'INTO THE CORE'},
 {id:'sunkeep',n:'SUNKEEP',side:'PL',sub:'The rampart. Walls behind and in front. Nothing at the ends.',hx:92,hz:30,edge:[1,1,0,0],out:'OFF THE WALL'},
 {id:'lantern',n:'LANTERN HILL, AT NIGHT',side:'PL',sub:'The cracked Lantern. A long way down.',r:60,edge:[0,0,0,0],out:'DOWN THE HILL'},
 {id:'stand',n:"JUNE'S FARM STAND",side:'MB',sub:'The stand at the back. The road everywhere else.',hx:76,hz:52,edge:[1,0,1,0],out:'INTO THE ROAD'},
 {id:'gas',n:'GAS-N-GO',side:'MB',sub:'The pump island, at night. Mind the kerb.',hx:80,hz:44,edge:[1,0,0,0],out:'TWO STARS'},
 {id:'hall',n:'CITY HALL, UNDER THE DOME',side:'MB',sub:'The roof. Temporarily.',hx:64,hz:64,edge:[0,0,0,0],out:'OFF THE ROOF'},
 {id:'data',n:'THE DATA CENTER',side:'MB',sub:'It hums. Do not press the button.',hx:74,hz:50,edge:[1,1,1,1],out:'RING OUT'},
 {id:'pier',n:'THE PIER',side:'MB',sub:'Narrow. The lake is on both sides and it is cold.',hx:104,hz:25,edge:[0,0,0,1],out:'IN THE LAKE'},
 {id:'lanes',n:'GUTTER LANES',side:'MB',sub:'Four lanes. Three work. The gutters work fine.',hx:98,hz:36,edge:[0,0,1,1],out:'GUTTER BALL'}];
const STX={};STG.forEach((s,i)=>{s.ix=i;STX[s.id]=s});
