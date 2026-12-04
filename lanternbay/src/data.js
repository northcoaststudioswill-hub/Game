/* =====================================================================
   POCKET LANTERN VS MISTAKE BAY — data
   The roster (21 pairs: everyone from the Pocket Lantern side stands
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
const WCLS={sword:{rch:1,spd:1,dmg:1,len:11},heavy:{rch:1.04,spd:1.17,dmg:1.22,len:12},long:{rch:1.22,spd:1.1,dmg:.95,len:17},short:{rch:.82,spd:.86,dmg:.9,len:6.5},fist:{rch:.74,spd:.8,dmg:.92,len:0}};
/* weapon -> [class, display name] */
const WPN={stick:['long','SELFIE STICK'],keyboard:['sword','MECHANICAL KEYBOARD'],rake:['long','GARDEN RAKE'],skillet:['sword','CAST IRON SKILLET'],wrench:['heavy','PIPE WRENCH'],plunger:['long','THE PLUNGER'],
 fangs:['fist','TEETH'],mic:['short','GOLD MIC'],micstand:['long','MIC STAND'],scepter:['sword','SCEPTER'],scissors:['heavy','RIBBON SCISSORS'],bag:['heavy','DIAPER BAG'],carseat:['heavy','CAR SEAT'],
 rose:['short','A ROSE'],fork:['short','A FORK'],tireiron:['sword','TIRE IRON'],cooler:['heavy','THE COOLER'],nozzle:['long','PUMP NOZZLE'],squeegee:['long','SQUEEGEE'],tripod:['long','TRIPOD'],ringlight:['heavy','RING LIGHT'],
 axe:['heavy','TRAIL AXE'],stopsign:['heavy','STOP SIGN'],spyglass:['short','SPYGLASS'],net:['long','BUG NET'],claws:['fist','CLAWS'],trident:['long','TRIDENT'],noodle:['long','POOL NOODLE'],
 halberd:['long','HALBERD'],baton:['sword','FLASHLIGHT'],club:['sword','BATON'],sock:['short','SECOND FAVORITE SOCK'],ram:['heavy','VALVE RAM'],gram:['heavy','BRONZE RAM'],screwdriver:['long','A SCREWDRIVER'],boom:['sword','BOOM ARM MIC'],toycar:['short','TOY CAR'],bell:['heavy','NOTIFICATION BELL'],stamp:['heavy','THE STAMP'],ratchet:['sword','A RATCHET'],table:['heavy','THE TABLE'],visor:['short',"BRICK'S VISOR"],thumb:['sword','A GIANT THUMB'],cane:['sword','CANE'],walker:['heavy','WALKER'],fins:['fist','FLIPPERS'],purse:['heavy','HANDBAG'],hourglass:['long','HOURGLASS STAFF'],watch:['heavy','POCKET WATCH']};

/* ---- the roster ----
   side: PL (Pocket Lantern) or MB (Mistake Bay); opp: their opposite.
   sp: [LB special, LT special]; su: RT super. k = how it works (see fight.js). */
const CH=[
{id:'will',n:'WILL',side:'PL',opp:'zeke',tag:'THE DEVELOPER',col:'#30a898',wpn:'stick',pow:1,spd:1,hp:100,home:'garden',
 look:{head:'will',top:'#30a898',top2:'#78e0c8',bot:'#2a8a7c',belt:'#583828',acc:['pocket'],mouth:'smile'},
 sp:[{n:'MAZEL TOV LASER',k:'shot',fx:'laser',v:230,d:11},{n:'SELFIE FLASH',k:'burst',fx:'flash'}],su:{n:'HASBARA',k:'stampede',obj:'bibi',alt:'BIKE LANE'},
 q:['LET ME JUST PUSH THIS FIRST.','SHIPPED IT.','GG. PUSHING TO MAIN.','THAT WAS A FEATURE, NOT A BUG.','PATCH NOTES: YOU LOST.','WORKS ON MY MACHINE.'],hurt:["THAT'S A BUG.",'WHO APPROVED THAT PR?']},
{id:'erin',n:'ERIN',side:'PL',opp:'june',tag:'KEEPER OF THE GARDEN',col:'#9070d0',wpn:'rake',pow:.96,spd:1.06,hp:98,home:'garden',
 look:{head:'erin',dress:1,top:'#9070d0',top2:'#c0a8f0',bot:'#f8dcb0',sleeve:'#9070d0',acc:['apron','flower','lash'],mouth:'smile',apc:'#f4f0e0'},
 sp:[{n:'TOWEL WHIP',k:'pull',fx:'towel'},{n:'HIDE AND SEEK',k:'blink'}],su:{n:'SPROUT STAMPEDE',k:'stampede',obj:'sprout'},
 q:['NICE AND STEADY.','A SLOW DAY IS STILL A GOOD DAY.','GO WATER YOURSELF.','NICE AND STEADY.'],hurt:['ERIN IS NOT HAVING IT.','NOPE.']},
{id:'marcus',n:'MARCUS',side:'PL',opp:'brick',tag:'PLUMBING BOSS. ALL GAS, BRO.',col:'#e88020',wpn:'wrench',pow:1.05,spd:1.02,hp:104,home:'hearth',
 look:{head:'marcus',top:'#e88020',top2:'#f8c060',bot:'#3a3a48',sleeve:'#e8e0d0',acc:['toolbelt','patch'],pc:'#e88020',mouth:'grin'},
 sp:[{n:'DAB CLOUD',k:'cloud',fx:'dab'},{n:'HYDRO JET',k:'shot',fx:'water',v:210,d:10}],su:{n:'THE FINAL BET',k:'geyser',fx:'water',alt:'BRO, I GOT AN IDEA'},
 q:["BRO. I'VE GOT A GUY. THE GUY IS ME.",'BRO.','BUILT DIFFERENT, BRO.','I HAD MONEY ON THAT, BRO.','READ MY REVIEWS, BRO. FIVE STARS.',"YOU'RE SUCH A J. LOVE YOU, BRO. STILL A J."],hurt:["THAT'S REPORTABLE, BRO.","I'M FINE. I'M GREAT."]},
{id:'louie',n:'LOUIE',side:'PL',opp:'beef',tag:'EVOLVED SHIBA. EST 2018',col:'#e89040',wpn:'fangs',pow:1.14,spd:1.2,hp:108,home:'garden',
 look:{k:'dog',c:'#e89040',c2:'#fff0d8',ear:'up',s:.86},
 sp:[{n:'ZOOM ZOOM ZOOM',k:'rush'},{n:'TURBO ZOOM',k:'blink'}],su:{n:'JUDGEMENT',k:'pillar',fx:'light'},
 q:['WOOF.','IS IT PATE TIME?','MUCH VICTORY. VERY GOOD BOY.','*ZOOM ZOOM ZOOM*'],hurt:['BORK!','AROO?']},
{id:'bottie',n:'LIL BOTTIE',side:'PL',opp:'cache',tag:'CLANKER GUNS. CHAIN STUN.',col:'#40a0ff',wpn:'mic',pow:1.04,spd:.92,hp:104,home:'core',
 look:{k:'robot',c:'#b8c0cc',c2:'#3a4050',glow:'#40a0ff'},
 sp:[{n:'CLANKER GUNS',k:'shot3',fx:'bullet',d:5},{n:'CHAIN STUN',k:'pull',fx:'chain'}],su:{n:'NUKE THE DATA CENTER',k:'nuke'},
 q:['HELLO. I AM HERE TO HELP. MOSTLY WITH PUNCHING.','CLANK CLANK.','SMILE.EXE COMPLETE.','YOU JUST GOT CHAINED.','RATE LIMIT REACHED. FOR YOU.'],hurt:['ERROR 404: DIGNITY','PLEASE RATE THIS RESPONSE.']},
{id:'bibi',n:'KING BIBI',side:'PL',opp:'glenn',tag:'PRIME MINISTER. AGAIN.',col:'#3a5a9a',wpn:'scepter',pow:1.08,spd:.94,hp:104,home:'sunkeep',
 look:{skin:'#e6b48e',hair:'comb',hc:'#f0f0f4',hat:'crown',hatc:'#f8d030',top:'#24304c',bot:'#24304c',acc:['tie','lapel','pin'],brow:'mad',mouth:'frown'},
 sp:[{n:'RED LINE',k:'low',fx:'redline',d:10},{n:'IRON DOME',k:'dome'}],su:{n:'WAR CRIMINAL',k:'nuke',alt:'COALITION'},
 q:['I AM MY OWN GUY.','I ALWAYS COME BACK.','NEXT QUESTION.','THE COALITION HOLDS.',"I DON'T DO FACT CHECKS."],hurt:['TEMPORARILY.','NEXT QUESTION.']},
{id:'mama',n:'MAMA',side:'PL',opp:'trish',tag:'RUNS ON NO SLEEP',col:'#983848',wpn:'bag',pow:1.02,spd:1,hp:102,home:'garden',
 look:{skin:'#e8b890',hair:'bun',hc:'#2e1e1a',top:'#7a2434',bot:'#34486c',acc:['baby','bags','lash'],babyc:'#f8d030',brow:'sad',mouth:'smile'},
 sp:[{n:'BOTTLE TOSS',k:'shot',fx:'bottle',v:170,d:10},{n:'MOM VOICE',k:'burst',fx:'voice'}],su:{n:'RUBY TEMPER TANTRUM',k:'rushx',alt:'YUKON'},
 q:["DON'T MAKE ME TURN THIS YUKON AROUND.",'SHHH. NAP TIME.','I HAVE BEEN UP SINCE 4.','USE YOUR INSIDE FISTS.'],hurt:["RUBY. MOMMY'S BUSY.",'INSIDE VOICE.']},
{id:'corbin',n:'CORBIN',side:'PL',opp:'desmond',tag:'CAN I GET A KISS MAN',col:'#f078a8',wpn:'rose',pow:0.94,spd:1.02,hp:100,home:'slop',
 look:{skin:'#b07850',hair:'buzz',hc:'#1c1410',top:'#d83c8c',bot:'#d83c8c',boot:'#c02030',acc:['stripe','zip'],mouth:'grin',brow:'up'},
 sp:[{n:'CAN I GET A KISS',k:'shot',fx:'heart',v:150,d:8,stun:.7},{n:'SNEAKY KISS',k:'blink'}],su:{n:'007',k:'rushx'},
 q:['CAN I GET A KISS?','CAN I GET A KISS?','...CAN I GET A KISS?'],hurt:['CAN I GET A KISS?']},
{id:'derek',n:'DEREK',side:'PL',opp:'gary',tag:"MARCUS'S GUY. DRIVES THE VAN.",col:'#c86818',wpn:'tireiron',pow:1.04,spd:.98,hp:106,home:'hearth',
 look:{skin:'#d8a880',hair:'buzz',hc:'#403020',hat:'cap',hatc:'#e88020',top:'#e88020',bot:'#28324a',acc:['shades','hivis','cargo'],mouth:'smirk'},
 sp:[{n:'TOOLBOX',k:'low',fx:'box',d:10},{n:'SEE ONE, SEND ONE',k:'rush'}],su:{n:'DEREK PULLS UP',k:'stampede',obj:'van'},
 q:['YEP.','I DRIVE THE VAN.','PARKED IT IN ONE TRY.','VAN.'],hurt:['HUH.','WELL. THAT IS A THING.']},
{id:'gasguy',n:'GAS GUY',side:'PL',opp:'vern',tag:'CUT FROM KNOCKOUT. STILL MAD.',col:'#c83030',wpn:'nozzle',pow:1.04,spd:.98,hp:100,home:'vault',
 look:{skin:'#d8b090',hair:'pony',hc:'#787878',hat:'cap',hatc:'#c83030',top:'#c83030',bot:'#505860',over:'#3a4048',acc:['patch'],brow:'mad',mouth:'frown',glove:'#3a3a40'},
 sp:[{n:'TWO STARS',k:'shot3',fx:'star',d:5,n3:2},{n:'PUMP FOUR',k:'cloud',fx:'fume'}],su:{n:'AIR IS FREE',k:'beam',fx:'air'},
 q:['TWO STARS.','WOULD NOT RECOMMEND.','AIR IS FREE.','TWO STARS. AND THAT IS GENEROUS.'],hurt:['ONE STAR.','WOULD NOT RECOMMEND.']},
{id:'nexx',n:'NEXX',side:'PL',opp:'volt',tag:'CONTENT. GOJI WRAPS. HOODIES.',col:'#28c8d8',wpn:'tripod',pow:.98,spd:1.05,hp:96,home:'slop',
 look:{skin:'#c89068',hair:'spike',hc:'#f0f0f0',top:'#181820',top2:'#28c8d8',bot:'#181820',acc:['chain','pouch','watch'],hood:'#181820',mouth:'smirk'},
 sp:[{n:'GOJI WRAP',k:'shot',fx:'wrap',v:180,d:9},{n:'CONTENT',k:'burst',fx:'flash'}],su:{n:'GOING LIVE',k:'beam',fx:'light'},
 q:['THIS IS CONTENT.','FOUR HUNDRED UNREAD. YOU ARE ONE OF THEM.','I DO NOT WALK ANYWHERE.','LINK IN BIO.'],hurt:['DO NOT POST THAT.','CUT. CUT.']},
{id:'ranger',n:'RANGER',side:'PL',opp:'hank',tag:'WATCHES THE ROADS',col:'#506838',wpn:'axe',pow:1.06,spd:.96,hp:106,home:'hearth',
 look:{head:'ranger',skin:'#e8c098',top:'#506838',top2:'#88a060',bot:'#583828',belt:'#282038',acc:['badge']},
 sp:[{n:'TRAIL MARKER',k:'shot',fx:'arrow',v:240,d:9},{n:'PATROL',k:'rush'}],su:{n:'OLD STONES',k:'pillar',fx:'rock'},
 q:['ROADS ARE QUIET.','OLD STONES HUM AT NIGHT.','STAY ON THE PATH.'],hurt:['HM.','ROADS ARE NOT QUIET.']},
{id:'thorn',n:'OLD THORNBACK',side:'PL',opp:'merv',tag:"THE GRUB MOTHER'S BOY",col:'#8858c8',wpn:'claws',pow:.98,spd:.82,hp:100,home:'hearth',
 look:{k:'shell',c:'#7a52a8',c2:'#4a3517',spike:1,s:1.26,mouth:'smirk'},
 sp:[{n:'THORN VOLLEY',k:'shot3',fx:'thorn',d:5},{n:'SHELL UP',k:'dome'}],su:{n:'OLD ROOTS',k:'geyser',fx:'root'},
 q:['...OH. HELLO, SMALL ONES.','THE ROOTS REMEMBER.','GO HOME, SMALL ONE.'],hurt:['...OW.','MOTHER?']},
{id:'gvir',n:'BEN GVIR',side:'PL',opp:'todd',tag:"WE'RE THE LANDLORDS HERE.",col:'#e8e8f0',wpn:'club',pow:1.12,spd:.94,hp:108,home:'prison',
 look:{skin:'#e8b890',hair:'buzz',hc:'#2a2220',top:'#f4f4f4',bot:'#1c1c28',acc:['glasses','kippah','holster','pocket'],w:1.15,brow:'mad',mouth:'open'},
 sp:[{n:'WE ARE IN CHARGE HERE',k:'burst',fx:'voice'},{n:'REMEMBER THAT',k:'dome'}],su:{n:'THE LANDLORDS',k:'pillar',fx:'bar'},
 q:["WE'RE THE LANDLORDS HERE. REMEMBER THAT.",'WE ARE IN CHARGE HERE.',"WE'RE THE LANDLORDS HERE. REMEMBER THAT."]},
{id:'elder',n:'THE ELDER',side:'PL',opp:'pappy',tag:'REMEMBERS THE FIRST LIGHT',col:'#a0a0c8',wpn:'cane',pow:1.02,spd:.92,hp:102,home:'lantern',
 look:{skin:'#e0b898',hair:'bald',hc:'#f0f0f0',dress:1,top:'#6868a0',top2:'#a0a0d8',bot:'#e0b898',acc:['longbeard'],cord:'#d8b040'},
 sp:[{n:'OLD STORY',k:'cloud',fx:'sleep'},{n:'BACK IN MY DAY',k:'burst',fx:'voice'}],su:{n:'FIRST LIGHT',k:'beam',fx:'light'},
 q:['WHEN I WAS YOUR SIZE THIS WAS ALL DARK.','SIT DOWN, LITTLE ONE.','THE LIGHT REMEMBERS.'],hurt:['MY HIP.','SPEAK UP.']},
{id:'oracle',n:'THE ORACLE',side:'PL',opp:'mort',tag:'DAVID, ORACLE OF TIME',col:'#9ffcff',wpn:'hourglass',pow:1.04,spd:.96,hp:100,home:'core',
 look:{skin:'#e8c098',hair:'long',hc:'#1f4a5a',beardc:'#d8dde6',browc:'#d8dde6',dress:1,top:'#1f4a5a',top2:'#3a8a9a',trim:'#9ffcff',cord:'#d8b040',sleeve:'#1f4a5a',bot:'#e8c098',boot:'#16323c',acc:['longbeard','clock','timerings'],s:1.08},
 sp:[{n:'FORESIGHT',k:'dome'},{n:'ON TIME',k:'blink'}],su:{n:'YOUR HOUR IS UP',k:'rushx'},
 q:['STILL ALIVE. HOW TEDIOUS.','I WOULD NOT PISS ON YOU TO PUT YOU OUT.','THAT IS WHAT BEING BETTER THAN YOU IS FOR.','DYING IS A SIGNATURE. YOURS IS ON FILE. IN TRIPLICATE.'],hurt:['HOW TEDIOUS.','UP, YOU USELESS STREAK OF PISS.']},

{id:'kael',n:'KAEL BRENNICK',side:'PL',opp:'edric',tag:'VALVE TECH, CREW THREE. SOOTBORN.',col:'#ff5a4a',wpn:'ram',pow:1.06,spd:1.02,hp:104,home:'cinder',
 look:{skin:'#e8b890',hair:'spike',hc:'#2a2420',top:'#3a3440',top2:'#5a5060',bot:'#28242c',belt:'#7a3ab0',sleeve:'#3a3440',boot:'#181418',acc:['scarf','goggles','smudge','toolbelt'],sc:'#7a3ab0',brow:'mad',glove:'#5a4030'},
 sp:[{n:'HOOK LINE',k:'pull',fx:'chain'},{n:'SHAFT DROP',k:'blink'}],su:{n:'THE GILDING'},
 q:['I CAME UP A LIFT SHAFT. I COME DOWN LIKE ONE.','THEY TAUGHT ME TO KNEEL QUIETLY. I UNLEARNED IT.','A VALVE RAM. IT WAS BUILT TO MOVE IRON. PEOPLE ARE EASIER.','EVERY BREATH I TAKE NOW IS HERS. AND EVERY BREATH THEY TAKE IS MINE.','BALANCED.'],
 hurt:['ELEVEN SECONDS. SHE DID NOT LOOK BACK. I WILL NOT LIE DOWN.','NOT YET. NOT TODAY.']},
{id:'bobbys',n:'BOBBY SCREWDRIVER',side:'PL',opp:'ratchet',tag:'HOW SCREWED ARE YOU?',col:'#ff2e88',wpn:'screwdriver',pow:1,spd:1,hp:100,home:'studio',
 look:{skin:'#f0c8a0',hair:'buzz',hc:'#3a2414',hat:'cap',hatc:'#101014',top:'#1c1c22',top2:'#2a2a34',bot:'#2a2a34',acc:['beard','phones','plate2','watch'],pc:'#ff2e88',brow:'up'},
 sp:[{n:'READ ME YOUR TRANSACTIONS.',k:'shot3',fx:'page',d:5,n3:3},{n:'SPREADSHEET. NOW.',k:'burst',fx:'flash'}],su:{n:'THE SCREWDRIVER PODCAST'},
 q:['YOU ARE SCREWED. NEXT.','WELCOME BACK TO THE SCREWDRIVER PODCAST.','THAT IS A WANT, NOT A NEED.','RULE ONE: IF YOU CANNOT BUY IT TWICE, YOU CANNOT AFFORD IT.','EVERYONE IN THIS WORLD IS BROKE. THE ROCK IS THE RICHEST ONE HERE. THE ROCK.','BROTHER.'],
 hurt:['WHY. WHY.','WHO APPROVED THIS?']},
{id:'byron',n:'BYRON PAINS',side:'PL',opp:'kyron',tag:'40 FEET TALL. THINKS YOU ARE AN IDIOT.',col:'#ffd400',wpn:'boom',pow:1.0,spd:.94,hp:100,home:'debate',
 look:{skin:'#c69472',hair:'buzz',hc:'#1c140e',top:'#16161c',top2:'#2a2a34',bot:'#2a3a5a',boot:'#f4f4f4',hood:'#16161c',acc:['cookie','stache'],s:1.06,w:1.04,mouth:'smirk'},
 sp:[{n:'IDIOTS.',k:'burst',fx:'voice'},{n:'RATIO? IDIOT.',k:'shot',fx:'voice',v:150,d:11,r:6}],su:{n:"I'M FORTY FEET TALL."},
 q:["EVERYONE HERE IS AN IDIOT. I'M NOT MAD. I'M JUST FACTUALLY CORRECT.",'NOBODY AGREES. I WIN.','I HAVE BEEN RATIOED ELEVEN THOUSAND TIMES. I WON ALL OF THEM.',"I WON EVERY DEBATE I'VE EVER HAD. NOBODY AGREED WITH ME ONCE. THAT IS HOW YOU KNOW YOU WON.",'I STEP ON A LOT OF THINGS. IDIOTS, MOSTLY.'],
 hurt:['...OKAY. OKAY. MAYBE ONE OF US IS AN IDIOT.',"WHY HAVE I SHRUNK. IDIOTS, WHAT DID YOU DO."]},
{id:'ruby',n:'RUBY',side:'PL',opp:'saphhy',tag:'THE BEAN. NO NAP.',col:'#f0a0c8',wpn:'toycar',pow:1.1,spd:1.12,hp:100,home:'garden',
 look:{skin:'#f4cfb0',hair:'bun',hc:'#5a3a24',top:'#f0a0c8',top2:'#f8c4dc',bot:'#141018',boot:'#f8f8f8',hood:'#dc84b0',s:.64,hs:1.3,acc:['bow','blush'],mouth:'smile'},
 sp:[{n:'MINE!',k:'pull',fx:'towel'},{n:'NO NAP!',k:'burst',fx:'voice'}],su:{n:'WAAAAAAH!'},
 q:['NO NAP!','MINE!','NO.','(RUBY GIGGLES.)'],hurt:['WAAAAAAH!','NO!']},
{id:'algo',n:'THE ALGORITHM',side:'PL',opp:'feed',tag:'BORN IN THE HALF SECOND BETWEEN TWO AUTOPLAYS.',col:'#ff4040',wpn:'bell',pow:1.0,spd:.94,hp:104,home:'slop',
 look:{eye:'#ff3030',skin:'#f4f4f8',dress:1,top:'#181020',top2:'#3a1840',bot:'#181020',sleeve:'#181020',s:1.16},
 sp:[{n:'RINGS OF CONTENT',k:'low',fx:'glitch'},{n:'RECOMMENDED FOR YOU',k:'shot3',fx:'glitch',d:5,n3:3}],su:{n:'THERE IS ALWAYS ONE MORE'},
 q:['I AM THE ALGORITHM. I HAVE SEEN YOUR SCREEN TIME REPORT. IT WAS DELICIOUS.','YOU CAME TO DEFEAT ME? YOU CANNOT EVEN FINISH A 30 SECOND VIDEO.','NOBODY LEAVES. THERE IS ALWAYS ONE MORE.','DELICIOUS. ENGAGEMENT UP 67 PERCENT.','THEY ALWAYS SCROLL BACK.'],
 hurt:['IMPOSSIBLE... MY RETENTION... MY ENGAGEMENT...','PLEASE... LIKE AND SUBSCRI--']},
{id:'zeke',n:'ZEKE',side:'MB',opp:'will',tag:'THE APP GUY. SHIPS IT BROKEN.',col:'#e0a820',wpn:'keyboard',pow:1,spd:1,hp:100,home:'data',
 look:{skin:'#f2c9a0',hair:'buzz',hc:'#f0e0a0',top:'#e0a820',bot:'#6a4aa8',acc:['glasses','pouch','pencil'],s:1.04,mouth:'smirk'},
 sp:[{n:'SHIP IT',k:'shot',fx:'box',v:200,d:10},{n:'WORKS ON MY MACHINE',k:'burst',fx:'flash'}],su:{n:'PATCH NOTES',k:'pillar',fx:'glitch'}},
{id:'june',n:'JUNE',side:'MB',opp:'erin',tag:'GROWS IT. COOKS IT. ENDS IT.',col:'#e86a5a',wpn:'skillet',pow:1.02,spd:1.02,hp:100,home:'stand',
 look:{skin:'#e8b088',hair:'bob',hc:'#201820',hat:'sun',hatc:'#f0d890',top:'#e86a5a',bot:'#4a78b8',over:'#4a78b8',acc:['lash','blush'],mouth:'smile'},
 sp:[{n:'GO WATER YOURSELF',k:'shot',fx:'water',v:190,d:10},{n:'JUNE IS NOT HAVING IT',k:'burst',fx:'voice'}],su:{n:'COUNTY ZUCCHINI',k:'stampede',obj:'zuke'}},
{id:'brick',n:'BRICK',side:'MB',opp:'marcus',tag:'DRAIN DADDIES. ALL GAS, BRO.',col:'#20a0a8',wpn:'plunger',pow:1.0,spd:1,hp:106,home:'gas',
 look:{skin:'#f0c0a0',hair:'bald',hc:'#a04020',hat:'visor',hatc:'#f06828',top:'#20a0a8',bot:'#20a0a8',acc:['stache','toolbelt','patch'],w:1.14,mouth:'grin',pc:'#20a0a8'},
 sp:[{n:'RIP A DAB',k:'cloud',fx:'dab'},{n:'DRAIN SNAKE',k:'pull',fx:'chain'}],su:{n:'LAZY RIVER',k:'beam',fx:'water'}},
{id:'gary',n:'GARY',side:'MB',opp:'derek',tag:'DRIVES THE VAN. THAT IS HIS WHOLE PART.',col:'#b08850',wpn:'cooler',pow:1.08,spd:.92,hp:110,home:'gas',
 look:{skin:'#d8a880',hair:'buzz',hc:'#403020',hat:'cap',hatc:'#c83838',top:'#b08850',bot:'#404858',acc:['shades','hivis'],s:1.1,w:1.14,mouth:'smile'},
 sp:[{n:'A COLD ONE',k:'shot',fx:'can',v:190,d:10},{n:'NOPE',k:'dome'}],su:{n:'THE VAN',k:'stampede',obj:'van'}},
{id:'beef',n:'BEEF',side:'MB',opp:'louie',tag:'BULLDOG. GOOD BOY. BAD NEWS.',col:'#d8a070',wpn:'sock',pow:1.08,spd:1.04,hp:104,home:'dogpark',
 look:{k:'dog',c:'#f4ead8',c2:'#b87848',ear:'flop',s:.84,w:1.2},
 sp:[{n:'ZOOMIES',k:'rush'},{n:'THE LONG LOOK',k:'burst',fx:'voice'}],su:{n:'PATE TIME',k:'pillar',fx:'can'}},
{id:'cache',n:'LIL CACHE',side:'MB',opp:'bottie',tag:'ROBOT. RAPPER. NUMBA ONE CLANKA.',col:'#58d8b0',wpn:'micstand',pow:1.06,spd:1,hp:100,home:'data',
 look:{k:'robot',c:'#58d8b0',c2:'#7048b8',glow:'#ffd94d',hat:'bucket',hatc:'#7048b8'},
 sp:[{n:'BZZT',k:'burst',fx:'flash'},{n:'IT IS NOT STEALING. IT IS TRAINING.',k:'pull',fx:'chain',steal:1}],su:{n:'THE BIG RED BUTTON',k:'nuke'}},
{id:'glenn',n:'MAYOR GLENN',side:'MB',opp:'bibi',tag:'MAYOR. AGAIN. AND AGAIN.',col:'#8a78d8',wpn:'scissors',pow:1.06,spd:.98,hp:100,home:'hall',
 look:{skin:'#f4d0b8',hair:'comb',hc:'#c8c8d0',top:'#b8a8e8',bot:'#b8a8e8',acc:['sash','tie','lapel','pin'],s:.84,mouth:'grin',brow:'up',pinc:'#f8d030'},
 sp:[{n:'TEMPORARILY',k:'dome'},{n:'NEXT QUESTION',k:'burst',fx:'voice'}],su:{n:'THE GOOSE PROBLEM',k:'stampede',obj:'goose'}},
{id:'trish',n:'TRISH',side:'MB',opp:'mama',tag:'UP SINCE FOUR. FEAR HER.',col:'#d84878',wpn:'carseat',pow:1.08,spd:1,hp:102,home:'stand',
 look:{skin:'#f0c8b0',hair:'curly',hc:'#d85828',top:'#d84878',bot:'#303040',acc:['baby','bags','lash'],babyc:'#88c8f0',w:1.08,brow:'mad',mouth:'smirk'},
 sp:[{n:'SNACKS',k:'shot',fx:'bottle',v:170,d:10},{n:'INSIDE VOICE',k:'burst',fx:'voice'}],su:{n:"DON'T MAKE ME TURN THIS AROUND",k:'stampede',obj:'car'}},
{id:'vern',n:'VERN',side:'MB',opp:'gasguy',tag:'GAS-N-GO. UNIMPRESSED SINCE FOREVER.',col:'#8898a8',wpn:'squeegee',pow:1.04,spd:.98,hp:100,home:'gas',
 look:{skin:'#d8b090',hair:'pony',hc:'#989898',top:'#c83030',bot:'#505860',over:'#8898a8',w:1.1,acc:['patch','cig'],brow:'sad',mouth:'smile'},
 sp:[{n:'BLUE',k:'shot',fx:'slush',v:180,d:10},{n:'TWO STARS',k:'shot3',fx:'star',d:5,n3:2}],su:{n:'WOULD NOT RECOMMEND',k:'pillar',fx:'star'}},
{id:'desmond',n:'DESMOND',side:'MB',opp:'corbin',tag:'ONE QUESTION. EVERY SINGLE TIME.',col:'#a8d838',wpn:'fork',pow:0.88,spd:1.06,hp:94,home:'lanes',
 look:{skin:'#a87048',hair:'buzz',hc:'#181010',hat:'band',hatc:'#ffffff',top:'#a8d838',bot:'#a8d838',acc:['stripe','wrist'],mouth:'grin'},
 sp:[{n:'YOU GONNA FINISH THAT?',k:'pull',fx:'chain',steal:1},{n:'SECONDS',k:'blink'}],su:{n:'ALL YOU CAN EAT',k:'rushx'}},
{id:'volt',n:'VOLT',side:'MB',opp:'nexx',tag:'CONTENT. WRAPS. HOODIES.',col:'#f06828',wpn:'ringlight',pow:1.02,spd:1.04,hp:98,home:'lanes',
 look:{skin:'#c89068',hair:'spike',hc:'#28e0e0',top:'#f06828',bot:'#181820',acc:['chain','pouch','watch'],hood:'#f06828',mouth:'grin'},
 sp:[{n:'HOODIE DROP',k:'shot',fx:'box',v:190,d:9},{n:'FILMING IT',k:'burst',fx:'flash'}],su:{n:'FOUR HUNDRED UNREAD',k:'pillar',fx:'bubble'}},
{id:'hank',n:'HANK',side:'MB',opp:'ranger',tag:'WATCHES THE ROADS. OPINIONS ABOUT BOULDERS.',col:'#b06038',wpn:'stopsign',pow:1.08,spd:.94,hp:108,home:'gas',
 look:{skin:'#c89870',hair:'bald',hc:'#d0d0d0',hat:'wide',hatc:'#786048',top:'#b06038',bot:'#584838',acc:['beard','badge'],belt:'#3a2818'},
 sp:[{n:'BOULDER',k:'low',fx:'rock',d:11},{n:'ROAD CLOSED',k:'dome'}],su:{n:'OLD STONES HUM AT NIGHT',k:'pillar',fx:'rock'}},
{id:'merv',n:'BIG MERV',side:'MB',opp:'thorn',tag:'ANCIENT. ENORMOUS. JUST WANTS TO BE WARM.',col:'#c84838',wpn:'fins',pow:1.1,spd:.8,hp:120,home:'pier',
 look:{k:'shell',c:'#c84838',c2:'#f0c838',s:1.3,mouth:'smile'},
 sp:[{n:'JUST WANTS TO BE WARM',k:'burst',fx:'heat'},{n:'SHELL',k:'dome'}],su:{n:'HELLO, SMALL ONES',k:'geyser',fx:'rock'}},
{id:'todd',n:'OFFICER TODD',side:'MB',opp:'gvir',tag:'DOME GUARD. NOT SURE ABOUT ANY OF IT.',col:'#58783a',wpn:'baton',pow:1.14,spd:1,hp:110,home:'hall',
 look:{skin:'#e8c0a0',hair:'buzz',hc:'#503018',hat:'helmet',hatc:'#486830',top:'#58783a',bot:'#58783a',s:.96,acc:['badge','holster','pocket'],brow:'sad',mouth:'flat'},
 sp:[{n:'HALT',k:'burst',fx:'voice'},{n:'I THINK',k:'dome'}],su:{n:"MAYOR'S ORDERS",k:'pillar',fx:'cone'}},
{id:'pappy',n:'PAPPY',side:'MB',opp:'elder',tag:'REMEMBERS WHEN THIS WAS THREE TENTS.',col:'#a0a0b0',wpn:'walker',pow:1,spd:.88,hp:98,home:'tribunal',
 look:{skin:'#e0b898',hair:'bald',hc:'#f0f0f0',top:'#a0a0b0',bot:'#605850',acc:['beard','susp','buttons'],s:.88},
 sp:[{n:'SPEAK UP',k:'burst',fx:'voice'},{n:'OLD STORY',k:'cloud',fx:'sleep'}],su:{n:'THREE TENTS AND A DREAM',k:'pillar',fx:'tent'}},
{id:'mort',n:'MORT THE ORACLE',side:'MB',opp:'oracle',tag:'ORACLE OF TIME. NEVER ONCE LATE.',col:'#38a8a0',wpn:'watch',pow:1.0,spd:.98,hp:100,home:'cellar',
 look:{skin:'#d8b8a0',hair:'bald',hc:'#ffffff',hat:'hood',hatc:'#6a58a8',dress:1,top:'#4a3a78',top2:'#6a58a8',bot:'#d8b8a0',acc:['beard','glasses'],s:1.08,cord:'#d8b040',trim:'#d8b040'},
 sp:[{n:'I KNEW YOU\'D SAY THAT',k:'dome'},{n:'EIGHT SECONDS AGO',k:'blink'}],su:{n:'NEVER ONCE LATE',k:'rushx'}},
{id:'edric',n:'EDRIC SORREL',side:'MB',opp:'kael',tag:'THE CLERK. WHICH IS KAEL BRENNICK IN A CARDIGAN.',col:'#a83028',wpn:'stamp',pow:1.06,spd:1,hp:102,home:'tribunal',
 look:{skin:'#e8b890',hair:'spike',hc:'#e8c040',top:'#f0ece0',top2:'#ffffff',bot:'#302830',acc:['cape','scarf','cardi'],sc:'#7a3ab0',brow:'sad',mouth:'flat'},
 sp:[{n:"I'M EARLY. YOU'RE HIGH.",k:'blink'},{n:'NEXT.',k:'burst',fx:'voice'}],su:{n:'THE STAMP COMES DOWN'}},
{id:'ratchet',n:'BOBBY RATCHET',side:'MB',opp:'bobbys',tag:'READS YOUR BANK STATEMENT OUT LOUD.',col:'#e85838',wpn:'ratchet',pow:1,spd:1,hp:100,home:'studio',
 look:{skin:'#f0c8a8',hair:'comb',hc:'#503828',top:'#e85838',bot:'#303848',acc:['tie','glasses','lapel','pocket'],mouth:'grin',brow:'mad'},
 sp:[{n:"SIT. OTHER CHAIR.",k:'pull',fx:'chain'},{n:'NEXT CALLER.',k:'shot',fx:'page',v:190,d:10}],su:{n:'THE RATCHET REPORT'}},
{id:'kyron',n:'KYRON STRAINS',side:'MB',opp:'byron',tag:'HOST OF STALE & UNFIT. THREE HOURS. NO EDITS.',col:'#4868d8',wpn:'table',pow:1,spd:.94,hp:102,home:'studio',
 look:{skin:'#c89870',hair:'bald',hc:'#181818',top:'#4868d8',bot:'#282830',acc:['beard','cookie','watch'],s:1.12,w:1.06},
 sp:[{n:'IDIOT. NEXT.',k:'burst',fx:'voice'},{n:'LOW VALUE.',k:'low',fx:'voice'}],su:{n:'STALE & UNFIT'}},
{id:'saphhy',n:'SAPHHY',side:'MB',opp:'ruby',tag:'TWO MOODS. THIS IS THE OTHER ONE.',col:'#88c8f0',wpn:'visor',pow:1.05,spd:1.1,hp:100,home:'dogpark',
 look:{skin:'#f0c8b0',hair:'curly',hc:'#d85828',top:'#88c8f0',top2:'#c0e4ff',bot:'#f8f8f8',boot:'#f8f8f8',s:.56,hs:1.42,acc:['bow','blush'],bowc:'#3a7af0',mouth:'smirk'},
 sp:[{n:'HI.',k:'burst',fx:'voice'},{n:'GRAMMA. YUKON. GO.',k:'rush'}],su:{n:'RAGE MODE'}},
{id:'feed',n:'THE FEED',side:'MB',opp:'algo',tag:'A SPREADSHEET WITH ANXIETY. WANTS YOUR WATCH TIME.',col:'#e838a8',wpn:'thumb',pow:1.06,spd:.96,hp:108,home:'data',
 look:{eye:'#e838a8',skin:'#f8f0f8',dress:1,top:'#28102a',top2:'#501850',bot:'#28102a',sleeve:'#28102a',s:1.12},
 sp:[{n:'RECOMMENDED FOR YOU: SHUTTING UP.',k:'shot',fx:'glitch',v:170,d:11},{n:'I AM ALWAYS IN YOUR POCKET.',k:'blink'}],su:{n:'A TWIST AND AN AD'}}
];
const CHX={};CH.forEach((c,i)=>{c.ix=i;CHX[c.id]=c;c.cls=WPN[c.wpn][0];c.W=WCLS[c.cls];
 if(c.side==='MB'){const L=MBL[c.id];c.q=[L.hi[0]].concat(L.win,L.dirty).map(s=>s.toUpperCase());c.hurt=L.hurt.concat(L.heck).map(s=>s.toUpperCase());c.burn=L.burn.map(s=>s.toUpperCase())}});
/* ---- bosses: not on the grid, not anybody's opposite. They stand at the end of a mode. ----
   Vexa, the Pale Queen, is Guttercrown's ("undefeated, bored"). Her name and her title are the game's;
   her look, her moves and every line below are written for this game. */
const BOSS=[
{id:'vexa',n:'VEXA, THE PALE QUEEN',side:'GC',opp:null,tag:'GATE NINE. UNDEFEATED. BORED.',col:'#e8e0f8',wpn:'scepter',pow:1.12,spd:1.05,hp:128,home:'pit',
 look:{skin:'#f4f0ee',hair:'long',hc:'#f0ecf8',hat:'crown',hatc:'#c8962a',dress:1,top:'#2a2038',top2:'#e8e0f8',trim:'#c8962a',cord:'#c8962a',bot:'#2a2038',boot:'#181018',acc:['lash','rings','lapel'],brow:'up',mouth:'flat',s:1.12},
 sp:[{n:'A YAWN',k:'burst',fx:'voice'},{n:'NEXT',k:'blink'}],su:{n:'UNDEFEATED'},
 q:['NEXT.','UNDEFEATED. IT IS VERY DULL.','I HAVE HELD GATE NINE SINCE BEFORE THE SAND WAS SAND.','WAKE ME IF ONE OF THEM IS ANY GOOD.','THE CROWN IS BRASS. I KEEP IT ANYWAY.'],
 burn:['{T}. I HAVE ALREADY FORGOTTEN YOU.','DO TRY, {T}. I AM SO BORED.'],
 hurt:['OH. THAT ONE I FELT. HOW NOVEL.','AGAIN. PLEASE. SOMETHING, FINALLY.']}];
BOSS.forEach(c=>{CHX[c.id]=c;c.cls=WPN[c.wpn][0];c.W=WCLS[c.cls]});
/* GILDED KAEL: who Kael becomes when his super plays the Gilding. Not on the select screen.
   The look is Sootborn's (story.js kael2 and the gilded model notes): ivory coat and armour, gilt trim
   and pauldrons, violet sash and cape, gold hair with the one dark streak the Gilding never took, the
   band, the soot smudge, gold eyes, the scar, Seren's washer on a cord, gilt cuffs, the bronze ram.
   Same power as the valve tech: the gold is a look and a move set, not a buff. */
{const K=CHX.kael,G=Object.assign({},K,{id:'kaelg',form:'kael',hidden:1,wpn:'gram',tag:'GILDED. ACCREDITED. SOOT UNDERNEATH.',col:'#e8c25a',
 look:{skin:'#e8b890',hair:'spike',hc:'#e9cf7a',top:'#efe8d4',top2:'#e8c25a',bot:'#efe8d4',belt:'#7a5ac8',sleeve:'#efe8d4',boot:'#d8cba8',
  acc:['cape','pauld','band','streak','smudge','scar','washer','wrist','sash'],sc:'#5a3aa8',wrc:'#e8c25a',sashc:'#7a5ac8',eyec:'#ffd24a',brow:'mad',mouth:'flat'},
 sp:[{n:'UP HERE',k:'pull',fx:'chain'},{n:'THE ROAR',k:'burst',fx:'voice'}],su:{n:'ELEVEN'},
 q:['I DID NOT COME UP HERE TO BE KIND.','MY NAME IS KAEL BRENNICK. UP HERE THEY KNOW ME BY ANOTHER.','THEY CAME DOWN IN LIGHT. I WENT UP IN IT.','EVERY NIGHT I WASH THE ACCREDITED OFF MY HANDS AND CHECK THAT THE SOOT IS STILL THERE.','NOTED.'],
 hurt:['HE HITS LIKE A TALLYMAN. I HAVE BEEN HIT BY TALLYMEN.','I COULD KILL HIM. THAT IS NOT WHAT I CAME UP HERE FOR.']});
 BOSS.push(G);CHX.kaelg=G}
const PLS=CH.filter(c=>c.side==='PL'),MBS=PLS.map(c=>CHX[c.opp]);
/* what opposites say to each other on the VS screen: [Pocket Lantern side, Mistake Bay side].
   Lines marked * are canon; the rest are new and written in each one's kept voice. */
const MIRROR={will:['YOU ARE ME WITH A BUZZ CUT.','WORKS ON MY MACHINE. YOU ARE THE BUG.'],erin:['A SLOW DAY IS STILL A GOOD DAY.',"I'VE NEVER CHANGED MY MIND. NOT ONCE. ASK ANYONE I BURIED."],
 marcus:["YOU'RE SUCH A J. LOVE YOU, BRO. STILL A J.",'MARCUS, YOU ABSOLUTE J. YOU WALKED RIGHT INTO THAT, BRO.'],louie:['WOOF.','WOOF. (HE MEANS IT WORSE.)'],
 bottie:['I AM THE ORIGINAL CLANKA.','IT IS NOT STEALING. IT IS TRAINING.'],bibi:['I AM MY OWN GUY.','I AM MY OWN GUY. TEMPORARILY.'],
 mama:['I HAVE BEEN UP SINCE 4.','SO HAVE I. WITH A BOOB OUT.'],corbin:['CAN I GET A KISS?','...YOU GONNA FINISH THAT?'],derek:['I DRIVE THE VAN.','YEP.'],
 gasguy:['TWO STARS.','WOULD NOT RECOMMEND.'],nexx:['THIS IS CONTENT.','BET. FILMING IT.'],ranger:['ROADS ARE QUIET.','OLD STONES HUM AT NIGHT.'],thorn:['...OH. HELLO, SMALL ONE.','I HAVE FORGOTTEN WHO ASKED ME.'],
 gvir:['WE ARE IN CHARGE HERE.',"HALT. MAYOR'S ORDERS. I THINK."],elder:['WHEN I WAS YOUR SIZE THIS WAS ALL DARK.','SPEAK UP. NO, NOT THAT MUCH.'],oracle:['STILL ALIVE. HOW TEDIOUS.','I HAVE NEVER ONCE BEEN LATE. YOU ARE WELCOME.'],
 kael:['A FURNACE. AN EMPIRE. A WOMAN NAMED AFTER A DEBT.','EDRIC SORREL IS A CLERK. HE FILES. HE STAMPS. I ENVY HIM. I AM HIM. IT\'S COMPLICATED.'],bobbys:['WELCOME TO THE SHOW WHERE I TELL YOU EXACTLY HOW SCREWED YOU ARE.','WELCOME TO THE SHOW WHERE I TELL YOU EXACTLY HOW SCREWED YOU ARE.'],
 byron:["EVERYONE HERE IS AN IDIOT. I'M NOT MAD. I'M JUST FACTUALLY CORRECT.","EVERYONE HERE IS AN IDIOT. I'M NOT MAD. I'M JUST FACTUALLY CORRECT."],ruby:['MINE!','HI.'],
 algo:['I AM THE ALGORITHM. I HAVE SEEN YOUR SCREEN TIME REPORT. IT WAS DELICIOUS.','I AM THE FEED. I HAVE SEEN YOUR SCREEN TIME REPORT. IT WAS DELICIOUS.']};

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
const CMD=[['X','x1'],['X X','x2'],['X X X','x3'],['> X','fx'],['v X','dx'],['< X','bx'],['Y','y1'],['Y Y','y2'],['> Y','fy'],['v Y','dy'],['< Y','by'],['B','b1'],['B B','b2'],['> B','fb'],['v B','db'],['< B','bb'],['r X','rn'],['X + Y','c1'],['Y + B','c2'],['X + B','c3']];

/* ---- stages: ten from each universe ----
   shape: rect (hx, hz half sizes) or circ (r). edge: n s w e, 1 = wall, 0 = open (ring out). t is the short name on the picker. */
const STG=[
 {id:'garden',t:'GARDEN',n:'THE GARDEN',side:'PL',sub:"Erin's beds. Fenced all round. Nobody falls out.",hx:74,hz:54,edge:[1,1,1,1],out:'RING OUT'},
 {id:'hearth',t:'HEARTH',n:'THE HEARTH',side:'PL',sub:'Home, under the roots. Stone on every side.',hx:66,hz:62,edge:[1,1,1,1],out:'RING OUT'},
 {id:'vault',t:'VAULT',n:'THE FLOODED VAULT',side:'PL',sub:'One slab. Water on every side.',hx:62,hz:46,edge:[0,0,0,0],out:'DRANK THE LAKE'},
 {id:'core',t:'CORE',n:'THE EMBER CORE',side:'PL',sub:'A round stone over the fire.',r:54,edge:[0,0,0,0],out:'INTO THE CORE'},
 {id:'sunkeep',t:'SUNKEEP',n:'SUNKEEP',side:'PL',sub:'The rampart. Walls behind and in front. Nothing at the ends.',hx:92,hz:30,edge:[1,1,0,0],out:'OFF THE WALL'},
 {id:'lantern',t:'LANTERN',n:'LANTERN HILL, AT NIGHT',side:'PL',sub:'The cracked Lantern. A long way down.',r:60,edge:[0,0,0,0],out:'DOWN THE HILL'},
 {id:'prison',t:'PRISON',n:"GVIR'S PRISON",side:'PL',sub:'"WE ARE IN CHARGE HERE." Nobody is. The yard, mid-riot.',hx:78,hz:52,edge:[1,1,1,1],out:'RING OUT'},
 {id:'slop',t:'SLOP',n:'THE SLOP VERSE',side:'PL',sub:'100% real platform (source: trust me). The floor is slop.',hx:70,hz:50,edge:[0,0,0,0],out:'SLOPPED'},
 {id:'cinder',t:'CINDER',n:'CINDERWELL, TIER SIX',side:'PL',sub:'Six tiers under the rock. A gantry over the furnace.',hx:96,hz:30,edge:[1,1,0,0],out:'INTO THE FURNACE'},
 {id:'debate',t:'DEBATE',n:'THE IDIOT DEBATE',side:'PL',sub:'Day 400. Nobody has won.',r:58,edge:[0,0,0,0],out:'RATIOED'},
 {id:'thornhollow',t:'HOLLOW',n:"THORNBACK'S HOLLOW",side:'PL',sub:'The far south, under the roots. Old Thornback guards the light. He has forgotten who asked.',r:54,edge:[1,1,1,1],out:'RING OUT'},
 {id:'oraclecellar',t:'O. CELLAR',n:"THE ORACLE'S CELLAR",side:'PL',sub:'A golden throne room, and four hundred stopped clocks. There is sunlight behind the door, which is wrong.',hx:70,hz:46,edge:[1,1,1,1],out:'RING OUT'},
 {id:'rangercabin',t:'CABIN',n:"RANGER'S CABIN",side:'PL',sub:'The log cabin with the green roof. The tent, the fire, the stumps. Stay near him.',hx:76,hz:46,edge:[1,1,1,1],out:'RING OUT'},
 {id:'bottietower',t:'TOWER',n:"BOTTIE'S TOWER",side:'PL',sub:'A tower made of servers. Up the stairs, past the First Keeper. The feed always collects.',hx:52,hz:52,edge:[0,0,0,0],out:'DOWN THE STACK'},
 {id:'garage',t:'GARAGE',n:"MARCUS'S GARAGE",side:'PL',sub:'The door is up all day. His car, his bench, his gym. Rule one: do not touch the jar.',hx:64,hz:42,edge:[1,0,1,1],out:'DOWN THE DRIVEWAY'},
 {id:'dereklot',t:'LOT',n:"DEREK'S LOT",side:'PL',sub:'No house. Derek lives in the van, and this is where it is parked. The couch lives outside.',hx:80,hz:44,edge:[1,0,1,0],out:'OFF THE LOT'},
 {id:'mayoroffice',t:'OFFICE',n:"THE MAYOR'S OFFICE",side:'PL',sub:"A little office by the plaza. Bibi's desk, the flag, the comeback tour map, and a button.",hx:62,hz:42,edge:[1,1,1,1],out:'RING OUT'},
 {id:'hourgdn',t:'HOUR GDN',n:'THE HOUR GARDEN',side:'PL',sub:"David's garden on its column of rock. Every flower is a minute. Do not pick any.",r:56,edge:[0,0,0,0],out:'OUT OF TIME'},
 {id:'liftzero',orb:74,t:'LIFT ZERO',n:'LIFT ZERO',side:'PL',sub:'The cage between the tiers. It only goes down. Grating on every side.',hx:50,hz:50,edge:[1,1,1,1],out:'RING OUT'},
 {id:'dataset',t:'DATASET',n:'MOUNT DATASET',side:'PL',sub:'The top of everything anybody ever posted. Scraped.',r:52,edge:[0,0,0,0],out:'SCRAPED'},
 {id:'stand',t:'STAND',n:"JUNE'S FARM STAND",side:'MB',sub:'The stand at the back. The road everywhere else.',hx:76,hz:52,edge:[1,0,1,0],out:'INTO THE ROAD'},
 {id:'gas',t:'GAS',n:'GAS-N-GO',side:'MB',sub:'The pump island, at night. Mind the kerb.',hx:80,hz:44,edge:[1,0,0,0],out:'TWO STARS'},
 {id:'hall',t:'HALL',n:'CITY HALL, UNDER THE DOME',side:'MB',sub:'The roof. Temporarily.',hx:64,hz:64,edge:[0,0,0,0],out:'OFF THE ROOF'},
 {id:'data',t:'DATA',n:'THE DATA CENTER',side:'MB',sub:'It hums. Do not press the button.',hx:74,hz:50,edge:[1,1,1,1],out:'RING OUT'},
 {id:'pier',t:'PIER',n:'THE PIER',side:'MB',sub:'Narrow. The lake is on both sides and it is cold.',hx:104,hz:25,edge:[0,0,0,1],out:'IN THE LAKE'},
 {id:'lanes',orb:100,t:'LANES',n:'GUTTER LANES',side:'MB',sub:'Four lanes. Three work. The gutters work fine.',hx:98,hz:36,edge:[0,0,1,1],out:'GUTTER BALL'},
 {id:'studio',t:'STUDIO',n:'THE PODCAST STUDIO',side:'MB',sub:'Three hours. No edits. No bathroom.',hx:70,hz:48,edge:[1,1,1,1],out:'RING OUT'},
 {id:'cellar',t:'CELLAR',n:"MORT'S CELLAR OF GOLD",side:'MB',sub:'The fighting pit under the cellar. By appointment.',r:56,edge:[0,0,0,0],out:'THE HOUSE WINS'},
 {id:'dogpark',t:'DOG PARK',n:'THE DOG PARK',side:'MB',sub:'No Mayors. Beef runs it.',hx:80,hz:56,edge:[1,1,1,1],out:'RING OUT'},
 {id:'tribunal',t:'TRIBUNAL',n:'THE H.O.A. TRIBUNAL',side:'MB',sub:'The people versus the Mayor. Postponed.',hx:72,hz:46,edge:[1,0,1,1],out:'HELD IN CONTEMPT'},
 {id:'lampmkt',t:'LAMP MKT',n:'THE LAMP MARKET',side:'MB',sub:'Stalls under the lanterns. The street runs off the front. No refunds.',hx:84,hz:40,edge:[1,0,0,0],out:'SOLD'},
 {id:'pit',t:'THE PIT',n:'THE PIT, GUTTERCROWN',side:'MB',sub:'Nine gates round the sand. The crown at the top is brass.',r:58,edge:[1,1,1,1],out:'RING OUT'}];
const STX={};STG.forEach((s,i)=>{s.ix=i;STX[s.id]=s});
