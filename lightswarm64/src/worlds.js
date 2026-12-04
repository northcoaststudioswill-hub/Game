/* =====================================================================
   LIGHTSWARM 64 - more worlds
   Will's ask: more enemy types, more levels and areas from more games.
   Eight places from eight of the studio's other games, with their foes:
     Guttercrown (the Blood Pit), Second Chance (Halloran Alley),
     Starhaven 3D (the Winter Wood), Sootborn (Cinderwell),
     The Quiet Between (Harbor), Drawerbound (the Junk Drawer),
     GOT NEXT (the Cages), DREAMSTATE (the Empty Mall).
   Names, looks and lines come from those games. Left out on purpose:
   anything with a lantern, and characters based on real people.
   New foe behaviours: blink (appears behind you), creep (only moves when
   you are not facing it), bark (says its line when it shows up).
   ===================================================================== */
'use strict';
Object.assign(EN,{
 /* THE BLOOD PIT (Guttercrown) */
 PITFODDER:{hp:12,spd:30,dmg:8,r:7,sz:18,xp:1,n:'PIT FODDER',c:'#7a5a3a'},
 PITBAT:{hp:6,spd:52,dmg:5,r:5,sz:12,xp:1,ai:'zig',n:'PIT BAT',c:'#2a2028'},
 CROSSBOW:{hp:14,spd:26,dmg:8,r:7,sz:18,xp:2,spit:1,n:'GUILD CROSSBOW',c:'#5a1f3a'},
 GUILDTHUG:{hp:30,spd:34,dmg:12,r:8,sz:20,xp:2,ai:'charge',n:'GUILD THUG',c:'#3b4048'},
 GRUBB:{hp:560,spd:40,dmg:15,r:13,sz:38,xp:0,elite:1,spit:1,n:'GRUBB, THE RAT-CATCHER',c:'#5b4a2a',ln:'FRESH MEAT. I GET PAID BY THE TAIL, YOU KNOW.'},
 DOLLY:{hp:720,spd:36,dmg:17,r:13,sz:34,xp:0,elite:1,ai:'charge',n:'DOLLY TWO-TEETH',c:'#c8a24a',ln:'I BUILT THIS ARMOUR OUT OF PEOPLE WHO THOUGHT I WAS SHORT.'},
 SISTERMAUL:{hp:620,spd:30,dmg:15,r:13,sz:36,xp:0,elite:1,heal:1,n:'SISTER MAUL',c:'#5a2a2a',ln:'KNEEL NOW AND I WILL MAKE THE SERMON SHORT.'},
 KESSA:{hp:540,spd:34,dmg:15,r:13,sz:38,xp:0,elite:1,spit:1,blink:4,n:'KESSA CINDERHAND',c:'#3a1f4a',ln:'THEY SWEEP WHAT IS LEFT OF YOU INTO A JAR. I KEEP THE JARS.'},
 BRAKK:{hp:900,spd:34,dmg:19,r:16,sz:46,xp:0,elite:1,ai:'charge',n:'BRAKK IRONJAW',c:'#3b4048',ln:'FORTY FIGHTS. FORTY STRETCHERS. YOU ARE NUMBER FORTY-ONE.'},
 VEXA:{hp:5000,spd:30,dmg:19,r:22,sz:64,xp:0,boss:1,ai:'boss',summon:'PITFODDER',shot:'#c79bff',blink:5,n:'VEXA, THE PALE QUEEN',c:'#d8d2e6',ln:'YOU CLIMBED ALL THIS WAY TO BLEED ON MY FLOOR. HOW THOUGHTFUL.'},
 /* HALLORAN ALLEY (Second Chance) */
 HOLLOW2:{hp:14,spd:36,dmg:9,r:7,sz:18,xp:1,n:'HOLLOW',c:'#56608a'},
 KNIFER:{hp:12,spd:44,dmg:8,r:7,sz:18,xp:1,ai:'charge',n:'KNIFER',c:'#9c2f3f'},
 CALLER:{hp:14,spd:24,dmg:8,r:7,sz:18,xp:2,spit:1,n:'CALLER',c:'#5b3f78'},
 RUNNER:{hp:8,spd:54,dmg:6,r:6,sz:16,xp:1,ai:'zig',n:'RUNNER',c:'#b5613a'},
 GREYMAN:{hp:26,spd:34,dmg:11,r:8,sz:20,xp:2,n:'GREY MAN',c:'#6f7690',bk:['THAT IS NOT A THREAT. IT IS BOOKKEEPING.']},
 ALLEYBRUISER:{hp:640,spd:32,dmg:17,r:15,sz:42,xp:0,elite:1,ai:'charge',n:'BRUISER',c:'#3f6b55'},
 USHER:{hp:600,spd:30,dmg:15,r:13,sz:38,xp:0,elite:1,creep:1,n:'USHER',c:'#3a3a42'},
 MOTHERMERCY:{hp:820,spd:26,dmg:16,r:14,sz:40,xp:0,elite:1,heal:1,n:'MOTHER MERCY',c:'#15151f',ln:'UP, MY LAMBS!'},
 DEACONVOSS:{hp:5200,spd:30,dmg:19,r:22,sz:64,xp:0,boss:1,ai:'boss',summon:'HOLLOW2',shot:'#b3202a',blink:6,n:'DEACON VOSS',c:'#efe9da',ln:'CALLOWAY. I PUT THREE IN YOU MYSELF. I COUNTED.'},
 /* THE WINTER WOOD (Starhaven 3D) */
 WOLF:{hp:16,spd:42,dmg:9,r:8,sz:18,xp:2,ai:'charge',n:'WOLF',c:'#8a8a98'},
 ASHWISP:{hp:10,spd:40,dmg:7,r:6,sz:16,xp:1,ai:'zig',spit:1,n:'ASH WISP',c:'#ffa040'},
 GLASSLING:{hp:18,spd:34,dmg:9,r:7,sz:16,xp:2,split:'GLASSMITE',n:'GLASSLING',c:'#a080ff'},
 BRUTE:{hp:60,spd:22,dmg:14,r:10,sz:24,xp:3,n:'BRUTE',c:'#3e3844'},
 PALEALPHA:{hp:700,spd:44,dmg:17,r:14,sz:40,xp:0,elite:1,ai:'charge',n:'PALE ALPHA',c:'#e8ecf4'},
 GLASSHOUND:{hp:760,spd:40,dmg:17,r:14,sz:40,xp:0,elite:1,ai:'charge',split:'GLASSLING',n:"THE GLASSWRIGHT'S HOUND",c:'#160e2a'},
 ASHWARDEN:{hp:5400,spd:24,dmg:20,r:24,sz:66,xp:0,boss:1,ai:'boss',summon:'ASHWISP',shot:'#ff6a20',n:'THE ASH WARDEN',c:'#36303e'},
 /* CINDERWELL (Sootborn) */
 TALLYMAN:{hp:14,spd:36,dmg:9,r:7,sz:18,xp:1,n:'TALLYMAN',c:'#5a5048',bk:['BACK IN LINE.','RATION DOCKED.']},
 CADET:{hp:18,spd:44,dmg:10,r:7,sz:18,xp:2,n:'CADET',c:'#e8e4dc',bk:['KNEEL.']},
 LANCER:{hp:22,spd:40,dmg:12,r:8,sz:20,xp:2,ai:'charge',n:'LANCER',c:'#d8d0c0',bk:['THAT IS NOT FORM.']},
 DUELIST:{hp:20,spd:38,dmg:11,r:7,sz:18,xp:2,blink:3,n:'DUELIST',c:'#fbf8f0',bk:['YOU FIGHT LIKE A PIPE BURSTS.']},
 CAPTAINVANT:{hp:700,spd:38,dmg:17,r:14,sz:40,xp:0,elite:1,ai:'charge',n:'CAPTAIN VANT',c:'#2aa6a0'},
 VEYTWINS:{hp:760,spd:40,dmg:16,r:15,sz:40,xp:0,elite:1,ai:'zig',n:'ANSA & ORIA VEY',c:'#c8c0b0'},
 SEVERIN:{hp:720,spd:34,dmg:17,r:13,sz:38,xp:0,elite:1,blink:3,n:'SEVERIN CADE',c:'#e8e0d0'},
 CELESTINE:{hp:5400,spd:28,dmg:20,r:22,sz:64,xp:0,boss:1,ai:'boss',summon:'CADET',shot:'#e8c25a',blink:7,n:'HIGH AUDITOR CELESTINE AUREL',c:'#f4f2ec',ln:'GRIEF IS A LUXURY ITEM. YOU WILL BE INVOICED.'},
 /* HARBOR (The Quiet Between) */
 CREWBRUISER:{hp:16,spd:30,dmg:9,r:8,sz:20,xp:2,n:'CREW BRUISER',c:'#8a4a22'},
 GUNNER:{hp:14,spd:24,dmg:9,r:7,sz:18,xp:2,spit:1,n:'GUNNER',c:'#6d5a2a'},
 POACHER:{hp:10,spd:50,dmg:7,r:7,sz:18,xp:1,ai:'zig',n:'POACHER',c:'#3a2a4a'},
 SENTRY:{hp:30,spd:16,dmg:10,r:8,sz:20,xp:2,spit:1,n:'SENTRY',c:'#8a8f94'},
 QBHEAVY:{hp:720,spd:30,dmg:18,r:15,sz:44,xp:0,elite:1,n:'HEAVY',c:'#5a3220'},
 DOCKLOADER:{hp:900,spd:22,dmg:19,r:16,sz:48,xp:0,elite:1,ai:'charge',n:'LOADER',c:'#c9a227'},
 QBFOREMAN:{hp:760,spd:36,dmg:17,r:14,sz:40,xp:0,elite:1,ai:'charge',n:'THE LEAGUE FOREMAN',c:'#5a3a1e',ln:"THAT CORE IS LEAGUE SALVAGE, CONVICT. KARACA'S WORD ON IT."},
 POACHERCHIEF:{hp:700,spd:44,dmg:16,r:13,sz:38,xp:0,elite:1,ai:'zig',n:'POACHER CHIEF',c:'#3a2a4a',ln:"WE TAKE WHAT THE COUNCIL FORGOT. TONIGHT THAT'S YOU."},
 FLETCHER:{hp:5400,spd:30,dmg:21,r:24,sz:66,xp:0,boss:1,ai:'boss',summon:'CREWBRUISER',shot:'#ff5030',n:'FLETCHER',c:'#8a4a22'},
 /* THE JUNK DRAWER (Drawerbound) */
 WINDUP:{hp:14,spd:30,dmg:8,r:7,sz:16,xp:1,n:'WIND-UP ROBOT',c:'#c84040'},
 BUZZPHONE:{hp:10,spd:56,dmg:7,r:6,sz:12,xp:1,ai:'zig',n:'BUZZING PHONE',c:'#2a2a34',bk:['BZZZT','BZZZT BZZZT']},
 PENCIL:{hp:12,spd:60,dmg:9,r:6,sz:12,xp:1,ai:'charge',n:'ROLLING PENCIL',c:'#f8c030'},
 PEN:{hp:10,spd:50,dmg:8,r:6,sz:12,xp:1,ai:'charge',n:'ROLLING PEN',c:'#2a50c0'},
 RULER:{hp:680,spd:40,dmg:16,r:16,sz:30,xp:0,elite:1,ai:'charge',n:'THE GIANT RULER',c:'#e8d8a0'},
 MUG:{hp:760,spd:22,dmg:16,r:14,sz:36,xp:0,elite:1,gas:1,n:'THE COFFEE MUG',c:'#e8e4dc'},
 THEHAND:{hp:5600,spd:26,dmg:21,r:26,sz:64,xp:0,boss:1,ai:'boss',summon:'WINDUP',shot:'#f0c8a0',n:'THE HAND',c:'#f0c8a0'},
 /* THE CAGES (GOT NEXT) */
 HOOPER:{hp:14,spd:36,dmg:8,r:7,sz:20,xp:2,n:'HOOPER',c:'#ff2d78'},
 HECKLER:{hp:12,spd:30,dmg:8,r:7,sz:18,xp:1,spit:1,n:'HECKLER',c:'#8a8090',bk:['BRICK!','AIRBALL!','YOU GOT NEXT? YOU GOT NOTHING.']},
 BBALL:{hp:6,spd:50,dmg:6,r:5,sz:10,xp:1,ai:'zig',n:'LOOSE BALL',c:'#f08030'},
 KICKSTAND:{hp:560,spd:44,dmg:15,r:13,sz:36,xp:0,elite:1,ai:'zig',n:'LIL KICKSTAND',c:'#2a2a30',ln:"FIRST ONE'S FREE. AFTER THAT I CHARGE."},
 TWOPLY:{hp:620,spd:46,dmg:16,r:13,sz:38,xp:0,elite:1,ai:'charge',n:'TWO-PLY',c:'#f2c14e',ln:'I GO TO THE RIM LIKE IT OWES ME MONEY. BECAUSE IT DOES.'},
 DEACONGAINS:{hp:760,spd:36,dmg:17,r:15,sz:42,xp:0,elite:1,ai:'charge',n:'DEACON GAINS',c:'#c02030',ln:'EVERY REBOUND IS A SERMON. YOU ARE ABOUT TO BE PREACHED AT.'},
 MINIMORTGAGE:{hp:640,spd:38,dmg:15,r:13,sz:36,xp:0,elite:1,n:'MINI MORTGAGE',c:'#2aa6a0',ln:'I RUN THE FLOOR LIKE A 30-YEAR FIXED. YOU WILL BE PAYING FOR A LONG TIME.'},
 STATIC:{hp:700,spd:34,dmg:16,r:14,sz:38,xp:0,elite:1,creep:1,n:'STATIC',c:'#5a5e66',ln:'YOU WILL NOT SCORE. I HAVE IT IN WRITING.'},
 COMMISSIONER:{hp:5600,spd:28,dmg:21,r:22,sz:66,xp:0,boss:1,ai:'boss',summon:'HOOPER',shot:'#f2c14e',n:'THE COMMISSIONER',c:'#f2c14e',ln:'I DO NOT PLAY PEOPLE. I REVIEW THEM.'},
 /* THE EMPTY MALL (DREAMSTATE) */
 MANNEQUIN:{hp:22,spd:54,dmg:10,r:7,sz:20,xp:2,creep:1,n:'MANNEQUIN',c:'#f4f0ea'},
 SHADE:{hp:8,spd:46,dmg:8,r:7,sz:20,xp:1,ai:'zig',blink:5,n:'SHADE',c:'#2a2630'},
 TVHEAD:{hp:28,spd:28,dmg:11,r:8,sz:22,xp:2,n:'MAN WITH A TELEVISION FOR A HEAD',c:'#5a5e66'},
 TALLONE:{hp:760,spd:60,dmg:18,r:13,sz:48,xp:0,elite:1,creep:1,n:'THE TALL ONE',c:'#1e1c22'},
 WOMANRED:{hp:640,spd:40,dmg:16,r:13,sz:38,xp:0,elite:1,ai:'charge',n:'THE WOMAN IN RED',c:'#b8202e'},
 HGIANT:{hp:6000,spd:18,dmg:22,r:26,sz:70,xp:0,boss:1,ai:'boss',summon:'MANNEQUIN',shot:'#f0e8c0',creep:1,n:'THE GIANT ON THE HORIZON',c:'#2a2838'}});
/* ---------- places, with where they sit on the world map ---------- */
const MAPXY={hollow:[0,0],woods:[-70,-40],yard:[70,-50],badlands:[0,-110],block:[-120,60],wastes:[120,70],gloom:[-60,120],thornback:[60,140],tower:[150,-130],peak:[0,-200],
 pit:[-230,-60],alley:[-260,40],winter:[-180,-170],cinderwell:[220,10],harbor:[260,140],drawer:[-200,190],cages:[-60,240],mall:[150,250]};
const REGION={hollow:'POCKET LANTERN',woods:'POCKET LANTERN',yard:'POCKET LANTERN',badlands:'POCKET LANTERN',block:'OUTDOOR CAT',wastes:'SPROUTWILD',gloom:'SPROUTWILD',thornback:'ROOTDEEP',tower:'CLANKAWATCH',peak:'ZEPHYR',
 pit:'GUTTERCROWN',alley:'SECOND CHANCE',winter:'STARHAVEN',cinderwell:'SOOTBORN',harbor:'THE QUIET BETWEEN',drawer:'DRAWERBOUND',cages:'GOT NEXT',mall:'DREAMSTATE'};
const MAPEDGE=[['hollow','woods'],['hollow','yard'],['woods','badlands'],['yard','badlands'],['badlands','peak'],['hollow','block'],['hollow','wastes'],['block','gloom'],['wastes','thornback'],['gloom','thornback'],['yard','tower'],['tower','peak'],
 ['woods','pit'],['pit','alley'],['pit','winter'],['winter','peak'],['block','alley'],['wastes','cinderwell'],['cinderwell','harbor'],['tower','cinderwell'],['gloom','drawer'],['alley','drawer'],['drawer','cages'],['gloom','cages'],['thornback','mall'],['mall','harbor'],['cages','mall']];
PLACES.push(
 {id:'pit',n:'THE BLOOD PIT',g:'VEXA',sig:'GUILD SIGIL',goal:null,d:"Guttercrown's arena. Gibbets, a guild box, eyes behind the bars. The crowd pays to watch you lose.",
  pick:t=>W8(t,[['PITFODDER',0,8],['PITBAT',30,6],['CROSSBOW',30,4],['GUILDTHUG',60,4],['RAT',90,3]]),
  pack:'PITBAT',pack2:'GUILDTHUG',ringD:'PITFODDER',e1:'GRUBB',e2:'BRAKK',el:['GRUBB','DOLLY','SISTERMAUL','KESSA','BRAKK'],bossQ:'THE PALE QUEEN HAS COME DOWN TO THE SAND.',
  rw:['Vexa folds herself back into the shadows of the guild box. The Guild Sigil is home.','Vexa is lit again. The crowd is quiet for once.'],
  radio:[[30,'marc','will','I HAVE YOU AT NINE TO ONE IN THE PIT. NO OFFENCE.'],[150,'scout','erin','NOTE: THE BARS HAVE EYES BEHIND THEM. THE EYES HAVE BETS.'],[270,'marc','will','THE QUEEN IS UP. I HAVE STOPPED TAKING BETS.']]},
 {id:'alley',n:'HALLORAN ALLEY',g:'DEACONVOSS',sig:'COURIER SIGIL',goal:null,d:"Second Chance's alley. Nearly black and white. Masked men, a red coat somewhere, and a man with a hook who counts.",
  pick:t=>W8(t,[['HOLLOW2',0,8],['KNIFER',0,5],['RUNNER',40,5],['CALLER',50,4],['GREYMAN',90,4]]),
  pack:'RUNNER',pack2:'KNIFER',ringD:'HOLLOW2',e1:'ALLEYBRUISER',e2:'MOTHERMERCY',el:['ALLEYBRUISER','USHER','MOTHERMERCY'],bossQ:'A HOOK SCRAPES THE BRICK. HE IS COUNTING.',
  rw:['Deacon Voss walks back into the fog and does not count anything. The Courier Sigil is home.','Deacon Voss is lit again. He lost count.'],
  radio:[[30,'slopez','scout','THIS ALLEY. I HAVE A HUNCH ABOUT THIS ALLEY.'],[150,'carl','slopez','THE GREY MEN ARE BOOKKEEPERS. CARL KNEW.'],[270,'slopez','carl','THE DEACON. I KNEW IT WAS THE DEACON. I DID NOT KNOW.']]},
 {id:'winter',n:'THE WINTER WOOD',g:'ASHWARDEN',sig:'BIRCH SIGIL',goal:null,d:"Starhaven's snow: birches, blue ice and wolves that circle before they lunge. Something made of ash is walking.",
  pick:t=>W8(t,[['WOLF',0,7],['ASHWISP',0,6],['GLASSLING',40,4],['GLASSMITE',40,4],['BRUTE',100,3]]),
  pack:'WOLF',pack2:'ASHWISP',ringD:'GLASSLING',e1:'PALEALPHA',e2:'GLASSHOUND',el:['PALEALPHA','GLASSHOUND'],bossQ:'THE ASH WARDEN WAKES. THE SNOW GOES GREY.',
  rw:['The Ash Warden lies down in the snow and lets it cover him. The Birch Sigil is home.','The Ash Warden is lit again. The snow is white.'],
  radio:[[30,'ranger','scout','WOLVES. THEY CIRCLE. MIND THE RING.'],[150,'louie','will','*HOWLS BACK AT THE WOLVES*'],[270,'ranger','scout','...ASH.']]},
 {id:'cinderwell',n:'CINDERWELL',g:'CELESTINE',sig:'SOOT SIGIL',goal:null,d:"Sootborn's undercity: pipes, fever wards and Tallymen who dock your ration. Above it all, someone white and gold is keeping the books.",
  pick:t=>W8(t,[['TALLYMAN',0,8],['CADET',20,5],['LANCER',60,4],['DUELIST',100,3]]),
  pack:'TALLYMAN',pack2:'LANCER',ringD:'CADET',e1:'CAPTAINVANT',e2:'SEVERIN',el:['CAPTAINVANT','VEYTWINS','SEVERIN'],bossQ:'THE HIGH AUDITOR HAS COME DOWN NINE FLOORS. SHE IS NOT PLEASED.',
  rw:['The High Auditor closes her ledger. The Soot Sigil is home.','The High Auditor is lit again. Your ration is restored.'],
  radio:[[30,'kael','derek','I KNOW THESE PIPES. I DO NOT LIKE THESE PIPES.'],[150,'derek','kael','THEY DOCKED MY RATION. I HAVE THE RECEIPT.'],[270,'kael','derek','SHE IS COMING DOWN. THE WHOLE WELL CAN HEAR IT.']]},
 {id:'harbor',n:'HARBOR AT 1.1 G',g:'FLETCHER',sig:'SALVAGE SIGIL',goal:null,d:"The Quiet Between's harbor: a yellow-grey sky, a storm wall on the sea, acid rain and a salvage crew that wants your core.",
  pick:t=>W8(t,[['CREWBRUISER',0,7],['POACHER',0,5],['GUNNER',60,4],['SENTRY',80,3]]),
  pack:'POACHER',pack2:'CREWBRUISER',ringD:'GUNNER',e1:'QBHEAVY',e2:'DOCKLOADER',el:['QBHEAVY','DOCKLOADER','QBFOREMAN','POACHERCHIEF'],bossQ:'FLETCHER IS COMING DOWN THE LANE. THE LANE IS RED.',
  rw:['Fletcher drops his maul and sits on a crate. The Salvage Sigil is home.','Fletcher is lit again. He says it was a fair fight. It was not.'],
  radio:[[30,'bottie','erin','BZZT. THE RAIN IS ACID. MY WARRANTY IS VOID.'],[150,'grindset','bottie','1.1 G. FREE RESISTANCE TRAINING.'],[270,'erin','will','STAY OUT OF THE RED LANE.']]},
 {id:'drawer',n:'THE JUNK DRAWER',g:'THEHAND',sig:'DRAWER SIGIL',goal:null,d:"Drawerbound's drawer, wide open. Pencils roll, the phone buzzes, the wind-up robot marches in circles. A hand is reaching in.",
  pick:t=>W8(t,[['WINDUP',0,7],['PENCIL',0,6],['BUZZPHONE',20,5],['PEN',40,5]]),
  pack:'PENCIL',pack2:'BUZZPHONE',ringD:'WINDUP',e1:'RULER',e2:'MUG',el:['RULER','MUG'],bossQ:'THE DRAWER SLIDES OPEN. THE HAND COMES IN.',
  rw:['The Hand lets go and the drawer slides shut. The Drawer Sigil is home.','The Hand is lit again. It waves.'],
  radio:[[30,'pip','will','THERE IS A WHOLE BATTERY IN HERE. I AM TAKING IT.'],[150,'gasguy','pip','THIS DRAWER. TWO STARS. THE PENCIL IS ONE.'],[270,'pip','will','THE HAND. DO NOT LET IT PICK YOU UP.']]},
 {id:'cages',n:'THE CAGES',g:'COMMISSIONER',sig:'KINGS COURT SIGIL',goal:null,d:"GOT NEXT's floodlit chain-link cage. The ladder is here: side court, main court, the cage, Kings Court. Everyone talks.",
  pick:t=>W8(t,[['HOOPER',0,7],['BBALL',30,5],['HECKLER',30,5]]),
  pack:'BBALL',pack2:'HOOPER',ringD:'HECKLER',e1:'TWOPLY',e2:'DEACONGAINS',el:['KICKSTAND','TWOPLY','DEACONGAINS','MINIMORTGAGE','STATIC'],bossQ:'THE COMMISSIONER HAS ARRIVED TO REVIEW YOU.',
  rw:['The Commissioner signs your card and leaves the cage. The Kings Court Sigil is home.','The Commissioner is lit again. Review: passing.'],
  radio:[[30,'triston','bigeth','CAGE BALL. +5000 AURA PER BUCKET.'],[150,'bigeth','triston','THE HECKLERS ARE CANCELLING ME. GOOD.'],[270,'triston','bigeth','THE COMMISSIONER. -9000 AURA JUST LOOKING AT HIM.']]},
 {id:'mall',n:'THE EMPTY MALL',g:'HGIANT',sig:'ESCALATOR SIGIL',goal:null,d:"DREAMSTATE's mall after closing. The mannequins move when you look away. Something on the horizon is turning its head.",
  pick:t=>W8(t,[['MANNEQUIN',0,7],['SHADE',0,6],['TVHEAD',40,4]]),
  pack:'SHADE',pack2:'MANNEQUIN',ringD:'MANNEQUIN',e1:'TALLONE',e2:'WOMANRED',el:['TALLONE','WOMANRED'],bossQ:'THE GIANT HAS TURNED ITS HEAD. IT IS LOOKING AT YOU.',
  rw:['The Giant looks away again, very slowly. The Escalator Sigil is home.','The Giant is lit again. The mall music comes back on.'],
  radio:[[30,'scout','ranger','NOTE: THE MANNEQUINS ONLY MOVE WHEN I AM NOT LOOKING. KEEP LOOKING.'],[150,'david','scout','YOU ARE LATE. THE MALL CLOSED IN 2009.'],[270,'scout','ranger','NOTE: THE HORIZON HAS A FACE.']]});
Object.assign(FOGC,{pit:'#07060a',alley:'#0a0a0e',winter:'#1a2232',cinderwell:'#120b0f',harbor:'#2a2818',drawer:'#1a1208',cages:'#08080a',mall:'#16141c'});
Object.assign(AMBC,{pit:'#5a3040',alley:'#5a5a66',winter:'#8090b8',cinderwell:'#6a4030',harbor:'#8a8460',drawer:'#8a7050',cages:'#604858',mall:'#706878'});
/* ---------- models ---------- */
function hum(o){const b=new MB(),s=o.s||1,h=person(b,o),hy=16.4*s,X=x=>x*s;
 if(o.helm)b.box(0,hy+X(.6),0,X(9.4),X(8),X(9),o.helm,o.helm2||o.helm);
 if(o.hood){b.sph(0,hy+X(.8),X(-.6),X(5.4),X(5.4),X(5.2),8,5,o.hood,o.hood2||o.hood);}
 if(o.mask)b.box(0,hy,X(3.8),X(6.4),X(5.4),X(1.2),o.mask);
 if(o.tv){b.box(0,hy+X(.4),0,X(10),X(8),X(8),o.tv,'#3a3e46');b.box(0,hy+X(.4),X(4.1),X(7.4),X(5.4),X(.2),'#a8c0c8');}
 if(o.hat==='bowler'){b.cyl(0,hy+X(3.4),0,X(6),X(6),X(.6),10,o.hc||'#1c1c22');b.sph(0,hy+X(4),0,X(4),X(3),X(4),8,4,o.hc||'#1c1c22')}
 if(o.hat==='brim'){b.cyl(0,hy+X(3.4),0,X(8),X(8),X(.6),10,o.hc||'#15151f');b.cyl(0,hy+X(3.8),0,X(4.2),X(4),X(4),10,o.hc||'#15151f')}
 if(o.hat==='visor')b.box(0,hy+X(2.6),X(2.4),X(9),X(1.4),X(5),o.hc||'#2aa6a0');
 if(o.hat==='crown')for(let i=0;i<5;i++)b.cyl(X(-4+i*2),hy+X(3.4),0,X(.8),0,X(3),4,o.hc||'#f2c14e');
 if(o.hat==='band')b.box(0,hy+X(2),0,X(9),X(1.4),X(9),o.hc||'#c02030');
 if(o.hat==='antenna'){b.cyl(X(2),hy+X(3.6),0,X(.3),X(.3),X(5),4,'#8a8f94');b.sph(X(2),hy+X(9),0,X(1),X(1),X(1),5,3,'#ff2a10')}
 if(o.hair2)b.sph(0,hy+X(4.6),X(-1),X(5.6),X(4),X(5.4),8,4,o.hair2,o.hair2b||o.hair2);
 if(o.shades)b.box(0,hy+X(.6),X(4.2),X(7),X(1.6),X(.6),'#101014');
 if(o.goggles)b.box(0,hy+X(.6),X(4.2),X(8),X(2.4),X(1),'#40fff0');
 if(o.visorc)b.box(0,hy+X(.2),X(4),X(7),X(3),X(.8),o.visorc);
 if(o.cape)b.box(0,X(9),X(-2.8),X(9),X(14),X(.8),o.cape,o.cape2||o.cape);
 if(o.apron)b.box(0,X(7),X(2.5),X(7),X(10),X(.4),o.apron);
 if(o.sash)b.xf(0,X(10),X(2.4),0,0,.7).box(0,0,0,X(1.6),X(11),X(.4),o.sash).rst();
 if(o.robe)b.cyl(0,0,0,X(5.6),X(4.4),X(12),8,o.robe,o.robe2||o.robe);
 if(o.wings)for(const sx of[-1,1])b.quad([sx*X(2),X(13),X(-2.4)],[sx*X(14),X(20),X(-4)],[sx*X(12),X(8),X(-4)],[sx*X(2),X(8),X(-2.4)],o.wings,o.wings2||o.wings);
 const W=o.wpn,hx=X(5),hyy=X(6.6),hz=X(1.4);
 if(W==='knife')b.box(hx,hyy,hz+X(2),X(.6),X(.8),X(4),'#d8d8e0');
 if(W==='sword')b.box(hx,hyy+X(5),hz,X(.8),X(12),X(1.4),'#c8ccd4','#ffffff');
 if(W==='hammer'){b.cyl(hx,hyy-X(1),hz,X(.5),X(.5),X(10),5,'#6a4a2a');b.box(hx,hyy+X(9),hz,X(4),X(3),X(3),'#8a8f98','#c8ccd4')}
 if(W==='pipe')b.cyl(hx,hyy-X(1),hz,X(.7),X(.7),X(12),6,'#6a6a72','#9a9aa4');
 if(W==='halberd'){b.cyl(hx,0,hz,X(.5),X(.5),X(26),5,'#6a4a2a');b.box(hx,X(24),hz+X(1.4),X(.6),X(5),X(3.4),'#c8ccd4','#ffffff')}
 if(W==='lance'){b.xf(hx,hyy,hz,1.3,0,0).cyl(0,0,0,X(.6),X(.1),X(22),5,'#d8d0c0').rst()}
 if(W==='hook')b.xf(hx,hyy,hz,0,0,0).cyl(0,0,0,X(.4),X(.4),X(4),4,'#8a8f98').rst(),b.sph(hx,hyy+X(4.4),hz+X(1),X(1.4),X(1.4),X(.6),6,3,'#8a8f98');
 if(W==='maul'){b.cyl(hx,hyy-X(2),hz,X(.6),X(.6),X(14),5,'#5a3a1e');b.box(hx,hyy+X(12),hz,X(6),X(4),X(4),'#3a3a40','#6a6a72')}
 if(W==='gun')b.box(hx,hyy+X(1),hz+X(3),X(1.4),X(2),X(7),'#2a2a30');
 if(W==='crossbow'){b.box(hx,hyy+X(1),hz+X(3),X(1),X(1),X(6),'#5a3a1e');b.box(hx,hyy+X(1),hz+X(5),X(6),X(.6),X(.6),'#6a4a2a')}
 if(W==='ball')b.sph(hx,hyy,hz+X(1),X(2.6),X(2.6),X(2.6),8,5,'#f08030','#f8a050');
 if(W==='staff'){b.cyl(hx,0,hz,X(.5),X(.5),X(22),5,'#3a2a1a');b.sph(hx,X(22),hz,X(1.6),X(1.6),X(1.6),6,4,o.glow||'#9ad04a')}
 if(o.extra2)o.extra2(b,s);
 return{m:b.done(),h}}
function bld(id,o,eyeSz){const r=hum(o);BUDDY[id]=r.m;setEye(id,r.h,eyeSz||EN[id].sz)}
function buildWorlds(){let b,h;const M=f=>{const b=new MB();f(b);return b.done()},hs=id=>EN[id].sz/21,bs=id=>EN[id].sz/63;
 const tex=(base,dots,seed)=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,64,64);let s=seed;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let i=0;i<260;i++){x.fillStyle=dots[i%dots.length];x.fillRect((rnd()*64)|0,(rnd()*64)|0,1+(rnd()*2|0),2+(rnd()*3|0))}return mkTex(c,false)};
 /* boss meshes are built at a third of their size and drawn three times bigger */
 const boss=(id,o)=>bld(id,Object.assign({s:1},o),EN[id].sz/3);
 /* --- the Blood Pit --- */
 bld('PITFODDER',{s:hs('PITFODDER'),pant:'#4a4031',top:'#7a5a3a',top2:'#8a7a4a',skin:'#d8a878',hair:'#3a2a1a',wpn:'sword'});
 b=new MB();h=bird(b,{c:'#2a2028',c2:'#4a3a48',beak:'#5a4a50',s:.8,wing:10,wc:'#3a2a38'});BUDDY.PITBAT=b.done();setEye('PITBAT',h,12);
 bld('CROSSBOW',{s:hs('CROSSBOW'),pant:'#2a2a3a',top:'#5a1f3a',top2:'#7a2a4a',skin:'#d8b088',hood:'#2a2a3a',wpn:'crossbow'});
 bld('GUILDTHUG',{s:hs('GUILDTHUG'),pant:'#2a2a30',top:'#3b4048',top2:'#1e3a2a',skin:'#8aa070',hair:'#1a1a1a',wpn:'pipe'});
 bld('GRUBB',{s:hs('GRUBB'),pant:'#4a4031',top:'#5b4a2a',top2:'#8a7a4a',skin:'#8aa070',hood:'#4a4031',wpn:'knife'});
 bld('DOLLY',{s:hs('DOLLY')*.9,pant:'#5a5a62',top:'#8a8f98',top2:'#c8a24a',skin:'#e0b090',hair2:'#b8522a',wpn:'hammer',extra2:(b,s)=>b.box(0,10*s,2.6*s,9*s,8*s,.6*s,'#c8a24a')});
 bld('SISTERMAUL',{s:hs('SISTERMAUL'),pant:'#2c2228',top:'#5a2a2a',top2:'#d8b04a',skin:'#e0b090',hood:'#2c2228',wpn:'hammer',robe:'#5a2a2a'});
 bld('KESSA',{s:hs('KESSA'),pant:'#2a1a30',top:'#3a1f4a',top2:'#ff9a3a',skin:'#c85050',hair2:'#1a1020',wpn:'staff',glow:'#ff9a3a',extra2:(b,s)=>{for(const x of[-1,1])b.xf(x*2.6*s,20*s,0,0,0,x*.4).cyl(0,0,0,.7*s,0,4*s,4,'#2a1a20').rst()}});
 bld('BRAKK',{s:hs('BRAKK'),pant:'#2a2a30',top:'#3b4048',top2:'#1e3a2a',skin:'#7a9a60',hair:'#1a1a1a',wpn:'maul'});
 boss('VEXA',{pant:'#2a1a3a',top:'#d8d2e6',top2:'#6a2a8a',skin:'#e8e0f0',hair2:'#f2eefc',wpn:'knife',cape:'#6a2a8a',cape2:'#ffd36b',hat:'crown',hc:'#ffd36b'});
 /* --- Halloran Alley --- */
 bld('HOLLOW2',{s:hs('HOLLOW2'),pant:'#2a2e44',top:'#56608a',top2:'#343b5c',hood:'#343b5c',mask:'#e8e4d8'});
 bld('KNIFER',{s:hs('KNIFER'),pant:'#3c1018',top:'#9c2f3f',top2:'#5c1a26',hood:'#5c1a26',mask:'#e8e4d8',wpn:'knife'});
 bld('CALLER',{s:hs('CALLER'),pant:'#2a1e38',top:'#5b3f78',top2:'#3b2a50',hood:'#3b2a50',mask:'#e8e4d8',tie:'#ffb52e'});
 bld('RUNNER',{s:hs('RUNNER'),pant:'#3a2a1e',top:'#b5613a',top2:'#8a4a2a',hood:'#8a4a2a',mask:'#e8e4d8'});
 bld('GREYMAN',{s:hs('GREYMAN'),pant:'#3a3e50',top:'#6f7690',top2:'#5a6078',skin:'#c8c0b8',hat:'bowler',tie:'#2a2a30'});
 bld('ALLEYBRUISER',{s:hs('ALLEYBRUISER'),pant:'#2a3a30',top:'#3f6b55',top2:'#2a4a3a',skin:'#d8b090',apron:'#5a4a3a',wpn:'pipe'});
 bld('USHER',{s:hs('USHER')*1.1,pant:'#1a1a20',top:'#3a3a42',top2:'#2a2a30',hood:'#2a2a30',mask:'#e8e4d8',robe:'#3a3a42'});
 bld('MOTHERMERCY',{s:hs('MOTHERMERCY'),pant:'#15151f',top:'#15151f',top2:'#e8e0c8',hood:'#15151f',hood2:'#e8e0c8',skin:'#e8dcc8',robe:'#15151f',robe2:'#2a2a38'});
 boss('DEACONVOSS',{pant:'#15151f',top:'#15151f',top2:'#b3202a',skin:'#efe9da',hat:'brim',hc:'#15151f',wpn:'hook',cape:'#15151f',cape2:'#b3202a',extra2:(b,s)=>{b.box(-1.6*s,17*s,4.2*s,1.6*s,1.6*s,.4*s,'#101014');b.box(1.6*s,17*s,4.2*s,1.6*s,1.6*s,.4*s,'#101014')}});
 /* --- the Winter Wood --- */
 b=new MB();h=q4(b,{len:13,w:5,h:5.4,leg:6,c:'#6a6a78',c2:'#a8a8b8',hs:5,ears:.7,snout:'#4a4a58',tail:8,ta:-.9,tw:2.4,tc:'#8a8a98'});BUDDY.WOLF=b.done();setEye('WOLF',h,18);
 b=new MB();b.sph(0,9,0,4.6,4.6,4.6,5,3,'#2e2834','#4a4050');b.sph(0,9,0,3,3,3,6,4,'#ffa040','#ffe080');BUDDY.ASHWISP=b.done();BEYE.ASHWISP=[9/16,4.4/16,.08];
 b=new MB();b.sph(0,8,0,5,6,5,4,2,'#140c24','#a080ff');for(const sx of[-1,1])for(const sz of[-1,1])b.xf(sx*3,4,sz*3,sz*.5,0,-sx*.5).cyl(0,0,0,.8,.2,5,4,'#a080ff').rst();BUDDY.GLASSLING=b.done();BEYE.GLASSLING=[9/16,4.4/16,.07];
 b=new MB();b.sph(0,11,0,9,10,8,6,4,'#3e3844','#5a5060');for(let i=0;i<6;i++)b.box(-6+i*2.4,6+(i%3)*4,7.6,.8,5,.4,'#ff6a20');b.box(-10,10,4,2,14,10,'#3a2a1a','#5a4030');BUDDY.BRUTE=b.done();BEYE.BRUTE=[15/24,8/24,.06];
 b=new MB();h=q4(b,{len:28,w:11,h:11,leg:12,c:'#d8dce8',c2:'#ffffff',hs:10,ears:.7,snout:'#c8ccd8',tail:12,ta:-.9,tw:4});BUDDY.PALEALPHA=b.done();setEye('PALEALPHA',h,40);
 b=new MB();h=q4(b,{len:26,w:11,h:12,leg:11,c:'#160e2a',c2:'#c8a8ff',hs:10,ears:.5,snout:'#2a1a48',tail:10,ta:-.6,tw:3,tc:'#c8a8ff'});for(let i=0;i<5;i++)b.xf(0,h.hy+2,-8+i*4,-.4,0,0).cyl(0,0,0,1.6,0,7,4,'#c8a8ff').rst();b.sph(0,24,0,3,3,3,6,4,'#c8a8ff','#ffffff');BUDDY.GLASSHOUND=b.done();setEye('GLASSHOUND',h,40);
 b=new MB();b.sph(0,12,0,9,9,7,6,4,'#36303e','#4a4252');b.box(-3,4,0,4,8,4,'#36303e');b.box(3,4,0,4,8,4,'#36303e');b.sph(0,22,1,5,5,5,6,4,'#36303e','#4a4252');for(const x of[-1,1])b.box(x*11,12,0,4,12,4,'#36303e');for(let i=0;i<5;i++)b.box(-4+i*2,8+i*2,6.6,.6,4,.4,'#ff6a20');b.box(0,12,-7,16,18,1,'#2a2028','#5a2a28');BUDDY.ASHWARDEN=b.done();BEYE.ASHWARDEN=[22/22,5/22,.06];
 /* --- Cinderwell --- */
 bld('TALLYMAN',{s:hs('TALLYMAN'),pant:'#2a2622',top:'#5a5048',top2:'#3a342e',skin:'#c48a64',hat:'bowler',hc:'#2a2622',extra2:(b,s)=>b.box(4.4*s,7*s,2*s,3*s,4*s,.6*s,'#e8dcc0')});
 bld('CADET',{s:hs('CADET'),pant:'#d8d4cc',top:'#fbf8f0',top2:'#e8c25a',skin:'#f0d8c0',hair:'#e8d8a0',wpn:'sword'});
 bld('LANCER',{s:hs('LANCER'),pant:'#c8c0b0',top:'#e8e4dc',top2:'#e8c25a',skin:'#f0d8c0',helm:'#e8e4dc',helm2:'#e8c25a',wpn:'lance'});
 bld('DUELIST',{s:hs('DUELIST'),pant:'#e8e4dc',top:'#fbf8f0',top2:'#e8c25a',skin:'#f0d8c0',hair2:'#2a2018',wpn:'sword',cape:'#fbf8f0',cape2:'#e8c25a'});
 bld('CAPTAINVANT',{s:hs('CAPTAINVANT'),pant:'#2a2a30',top:'#e8e4dc',top2:'#c8c0b0',skin:'#e0c0a0',sash:'#2aa6a0',hair:'#3a2a1a',wpn:'sword'});
 bld('VEYTWINS',{s:hs('VEYTWINS'),pant:'#3a3630',top:'#c8c0b0',top2:'#e8c25a',skin:'#f0d8c0',hair2:'#a88050',wpn:'sword',extra2:(b,s)=>{b.box(-8*s,9.5*s,0,6*s,7*s,4*s,'#c8c0b0');b.sph(-8*s,16*s,0,3.6*s,3.6*s,3.6*s,7,5,'#f0d8c0');b.sph(-8*s,18*s,-.6*s,3.8*s,2.4*s,3.6*s,7,4,'#a88050')}});
 bld('SEVERIN',{s:hs('SEVERIN'),pant:'#2a2a30',top:'#e8e0d0',top2:'#c8b890',skin:'#e0c0a0',hair2:'#1a1410',wpn:'sword',cape:'#2a2a30'});
 boss('CELESTINE',{pant:'#e8e4dc',top:'#f4f2ec',top2:'#e8c25a',skin:'#f0dcc8',hair2:'#f8f0d8',robe:'#f4f2ec',robe2:'#e8c25a',hat:'crown',hc:'#e8c25a',extra2:(b,s)=>{for(const x of[-1,1])b.box(x*5*s,6.4*s,0,2.4*s,2*s,2.6*s,'#a8905c')}});
 /* --- Harbor --- */
 const suit=(top,vis,o)=>Object.assign({pant:'#2a2a2a',top,top2:top,skin:top,helm:top,visorc:vis},o||{});
 bld('CREWBRUISER',suit('#8a4a22','#ffa030',{s:hs('CREWBRUISER'),wpn:'pipe'}));
 bld('GUNNER',suit('#6d5a2a','#ff5030',{s:hs('GUNNER'),wpn:'gun'}));
 bld('POACHER',suit('#3a2a4a','#ff50ff',{s:hs('POACHER'),wpn:'knife'}));
 bld('SENTRY',suit('#8a8f94','#ff2a10',{s:hs('SENTRY'),wpn:'gun',hat:'antenna'}));
 bld('QBHEAVY',suit('#5a3220','#ff2a10',{s:hs('QBHEAVY'),wpn:'maul'}));
 bld('DOCKLOADER',suit('#c9a227','#ff2a10',{s:hs('DOCKLOADER'),wpn:'maul',extra2:(b,s)=>{b.box(0,9*s,-3.4*s,8*s,10*s,3*s,'#8a7020')}}));
 bld('QBFOREMAN',suit('#5a3a1e','#ffc040',{s:hs('QBFOREMAN'),wpn:'maul'}));
 bld('POACHERCHIEF',suit('#3a2a4a','#ff50ff',{s:hs('POACHERCHIEF'),wpn:'gun',cape:'#2a1a38'}));
 boss('FLETCHER',suit('#8a4a22','#ffa030',{wpn:'maul',extra2:(b,s)=>b.box(0,13*s,2.5*s,6*s,2*s,.4*s,'#ff2a10')}));
 /* --- the Junk Drawer --- */
 b=new MB();b.box(0,9,0,9,9,7,'#c84040','#e86060');b.box(0,16,0,7,5,6,'#c8ccd4','#e8eaf0');b.box(-2.6,4,0,2.6,6,3,'#8a8f98');b.box(2.6,4,0,2.6,6,3,'#8a8f98');b.box(0,9,-4.4,1,1,2,'#f8d030');b.box(0,9,-5.6,5,1,1,'#f8d030');for(const x of[-1,1])b.box(x*5.6,9,0,1.6,6,1.6,'#c84040');BUDDY.WINDUP=b.done();BEYE.WINDUP=[16/16,3.1/16,.06];
 b=new MB();b.box(0,2,0,6,1.4,11,'#1a1a22','#2a2a34');b.box(0,2.8,0,5,.2,9,'#40a0ff','#a8d8ff');BUDDY.BUZZPHONE=b.done();BEYE.BUZZPHONE=[3/12,4/12,.05];
 b=new MB();b.xf(0,2,-7,1.57,0,0).cyl(0,0,0,1.8,1.8,12,6,'#f8c030','#ffe070').rst();b.xf(0,2,5,1.57,0,0).cyl(0,0,0,1.8,0,4,6,'#e8c8a0').rst();b.xf(0,2,-8.6,1.57,0,0).cyl(0,0,0,1.8,1.8,1.6,6,'#f08080').rst();BUDDY.PENCIL=b.done();
 b=new MB();b.xf(0,2,-7,1.57,0,0).cyl(0,0,0,1.6,1.6,13,6,'#2a50c0','#4a70e0').rst();b.xf(0,2,6,1.57,0,0).cyl(0,0,0,1.6,0,3,6,'#c8ccd4').rst();BUDDY.PEN=b.done();
 b=new MB();b.box(0,2,0,6,1.4,44,'#e8d8a0','#f8ecc0');for(let i=0;i<20;i++)b.box(-2,2.8,-21+i*2.2,i%5?1.4:3,.1,.3,'#3a3020');BUDDY.RULER=b.done();
 b=new MB();b.cyl(0,0,0,12,11,26,12,'#e8e4dc','#ffffff');b.cyl(0,25,0,10,10,.6,12,'#4a2a1a');b.xf(12,13,0,0,0,0).box(0,0,0,4,14,3,'#e8e4dc').rst();b.box(0,14,11.4,12,6,.4,'#ff2d78');BUDDY.MUG=b.done();BEYE.MUG=[22/36,11/36,.06];
 b=new MB();b.box(0,8,0,14,4,16,'#f0c8a0','#f8dcb8');for(let i=0;i<4;i++)b.box(-5.4+i*3.6,8,13,3,3.4,10,'#f0c8a0','#f8dcb8');b.xf(-8,8,2,0,-.7,0).box(0,0,4,3.4,3.4,9,'#f0c8a0').rst();b.box(0,8,-11,10,6,8,'#4a6ab0','#6a8ad0');for(let i=0;i<4;i++)b.box(-5.4+i*3.6,9.8,17.4,2.4,.4,1.6,'#f8e8e0');BUDDY.THEHAND=b.done();BEYE.THEHAND=[10/22,0,.0];
 /* --- the Cages --- */
 const jer=(top,o)=>Object.assign({pant:'#1a1a22',top,top2:'#ffffff',skin:'#a87050'},o||{});
 bld('HOOPER',jer('#ff2d78',{s:hs('HOOPER'),hair:'#1a1410',wpn:'ball'}));
 bld('HECKLER',jer('#8a8090',{s:hs('HECKLER'),hat:'band',hc:'#2a2a30',skin:'#e0b090',hair:'#5a3a1a'}));
 b=new MB();b.sph(0,5,0,5,5,5,10,7,'#f08030','#f8a050');b.box(0,5,0,10.2,.4,.4,'#2a1a10');b.box(0,5,0,.4,10.2,.4,'#2a1a10');b.box(0,5,0,.4,.4,10.2,'#2a1a10');BUDDY.BBALL=b.done();BEYE.BBALL=[6/10,4.6/10,.08];
 bld('KICKSTAND',jer('#2a2a30',{s:hs('KICKSTAND')*.85,shades:1,hair:'#1a1410',wpn:'ball'}));
 bld('TWOPLY',jer('#f2c14e',{s:hs('TWOPLY'),hair2:'#1a1410',wpn:'ball'}));
 bld('DEACONGAINS',jer('#c02030',{s:hs('DEACONGAINS'),mask:'#2a2a30',hat:'band',hc:'#c02030',wpn:'ball'}));
 bld('MINIMORTGAGE',jer('#2aa6a0',{s:hs('MINIMORTGAGE')*.85,hat:'visor',hc:'#2aa6a0',hair:'#3a2a1a',wpn:'ball'}));
 bld('STATIC',jer('#5a5e66',{s:hs('STATIC'),goggles:1,hat:'antenna'}));
 boss('COMMISSIONER',jer('#f2c14e',{top2:'#ffd870',skin:'#c89070',cape:'#f2c14e',cape2:'#ff2d78',hair2:'#ff7a20',hair2b:'#ffd040',hat:'crown',hc:'#f2c14e',extra2:(b,s)=>b.box(4.4*s,8*s,2.4*s,3*s,4*s,.6*s,'#ffffff')}));
 /* --- the Empty Mall --- */
 bld('MANNEQUIN',{s:hs('MANNEQUIN'),pant:'#f4f0ea',top:'#f4f0ea',top2:'#ffffff',skin:'#f4f0ea'});
 bld('SHADE',{s:hs('SHADE'),pant:'#1a1820',top:'#2a2630',top2:'#3a3640',skin:'#2a2630',hood:'#1a1820'});
 bld('TVHEAD',{s:hs('TVHEAD'),pant:'#2a2a30',top:'#5a5e66',top2:'#3a3e46',skin:'#c8b098',tv:'#5a5e66',tie:'#8a2020'});
 bld('TALLONE',{s:hs('TALLONE'),pant:'#141218',top:'#1e1c22',top2:'#2a2830',skin:'#1e1c22',hat:'brim',hc:'#141218',extra2:(b,s)=>{for(const x of[-1,1])b.box(x*5*s,4*s,0,2*s,8*s,2*s,'#1e1c22')}});
 bld('WOMANRED',{s:hs('WOMANRED'),pant:'#b8202e',top:'#b8202e',top2:'#d83040',skin:'#e8c8b0',hair2:'#2a1a14',robe:'#b8202e',extra2:(b,s)=>b.xf(5*s,13*s,1*s,-1.3,0,0).box(0,0,0,1.6*s,1.6*s,7*s,'#e8c8b0').rst()});
 boss('HGIANT',{s:1.15,pant:'#1a1826',top:'#2a2838',top2:'#3a3848',skin:'#f0e8c0',hair:'#2a2838'});
 /* --- grounds and props --- */
 GROUND.pit=tex('#3a2018',['#2e1810','#4a2a1e','#5a3424','#7a1c22','#2a1410'],41);
 GROUND.alley=tex('#2a2a2e',['#202024','#3a3a40','#34343a','#5a5a62','#18181c'],43);
 GROUND.winter=tex('#d8e0ec',['#c8d0e0','#e8eef8','#b8c4d8','#ffffff','#a8b8d8'],47);
 GROUND.cinderwell=tex('#1e1410',['#120b0f','#2a1a14','#3a2418','#ff6a3d','#ffb35a'],53);
 GROUND.harbor=tex('#5a5640',['#4a4632','#6a6648','#5a5238','#8a8460','#3a3a2a'],59);
 GROUND.drawer=tex('#6a4a2a',['#5a3e22','#7a5632','#6a4628','#8a6a42','#4a321a'],61);
 GROUND.cages=tex('#3a3a40',['#2e2e34','#46464e','#ff2d78','#f2c14e','#ffffff'],67);
 GROUND.mall=tex('#c8c4bc',['#b8b4ac','#d8d4cc','#a8a49c','#e8e4dc','#908c84'],71);
 PROPS.pit=[M(b=>{b.cyl(0,0,0,.8,.8,24,5,'#3a2a1a');b.box(4,22,0,9,1,1,'#3a2a1a');b.cyl(8,10,0,3,3,10,6,'#2a2028','#3a3038')}),M(b=>{b.cyl(0,0,0,3,4,8,8,'#3a3038','#5a5058');b.sph(0,10,0,3,4,3,6,4,'#ff7030','#ffd070')}),M(b=>{for(let i=0;i<6;i++)b.cyl(-10+i*4,0,0,.6,.6,16,4,'#3a3a40')})];
 PROPS.alley=[M(b=>{b.box(0,14,0,30,28,6,'#3a3638','#4a4648');for(let i=0;i<3;i++)b.box(-9+i*9,18,3.1,5,6,.2,i===1?'#b8202e':'#14141a')}),M(b=>{b.cyl(0,0,0,4,4,10,10,'#4a4a50','#6a6a72');b.cyl(0,10,0,4.4,4.4,1,10,'#3a3a40')}),M(b=>{b.cyl(0,0,0,.6,.6,22,5,'#2a2a30');b.box(2,22,0,5,1,1,'#2a2a30');b.sph(4,20,0,1.6,1.6,1.6,5,3,'#f8e8a0','#fff8d0')})];
 PROPS.winter=[M(b=>{b.cyl(0,0,0,1.6,1,30,6,'#f0f0f4','#d8d8e0');for(let i=0;i<5;i++)b.box(0,5+i*5,1.6,.6,.6,.2,'#2a2a30');b.sph(0,30,0,6,5,6,6,4,'#c8d8a0','#f8f8ff')}),M(b=>{b.cyl(0,0,0,5,0,12,4,'#78a8d8','#e0f4ff');b.cyl(4,0,2,3,0,8,4,'#a8d8f8','#ffffff')}),M(b=>{b.sph(0,3,0,8,4,6,6,3,'#e8eef8','#ffffff')})];
 PROPS.cinderwell=[M(b=>{b.cyl(0,0,0,3,3,30,8,'#3a2a22','#5a4030');b.cyl(0,26,0,4,4,2,8,'#ff6a3d')}),M(b=>{b.xf(0,6,0,0,0,1.57).cyl(0,-14,0,2.4,2.4,28,8,'#4a3a30','#6a5040').rst();b.box(0,6,0,4,4,4,'#ffb35a')}),M(b=>{b.box(0,4,0,10,8,10,'#2a1a14','#3a2a1e');b.sph(0,9,0,3,2,3,6,3,'#ff6a3d','#ffb35a')})];
 PROPS.harbor=[M(b=>{b.box(0,6,0,14,12,10,'#8a4a22','#a85a2a');b.box(0,12.6,0,14.4,1,10.4,'#5a3a1e')}),M(b=>{b.box(0,6,0,12,12,12,'#2a5a8a','#3a6a9a');b.box(0,12.6,0,12.4,1,12.4,'#1a3a5a')}),M(b=>{b.cyl(0,0,0,1,1,26,5,'#6a6a62');b.box(6,25,0,12,1,1,'#6a6a62');b.cyl(12,14,0,.2,.2,11,3,'#3a3a30')})];
 PROPS.drawer=[M(b=>{b.box(0,1,0,18,2,6,'#e8e4dc');b.box(0,2.2,0,18,.4,6,'#3a3a40')}),M(b=>{b.cyl(0,0,0,4,4,12,10,'#8a8f98','#c8ccd4');b.cyl(0,12,0,4,4,.6,10,'#5a5e66')}),M(b=>{b.box(0,1.4,0,8,2.8,4,'#2b2b33');b.box(4.4,1.4,0,1,1.4,1.4,'#c8a030')})];
 PROPS.cages=[M(b=>{for(let i=0;i<6;i++)b.cyl(-15+i*6,0,0,.5,.5,26,4,'#8a8f94');for(let j=0;j<5;j++)b.box(0,3+j*5,0,32,.3,.3,'#8a8f94')}),M(b=>{b.cyl(0,0,0,1,1,30,5,'#2a2a30');b.box(0,30,3,12,8,1,'#ffffff');b.cyl(0,25,7,3,3,.4,10,'#ff5020')}),M(b=>{b.cyl(0,0,0,1,1,34,5,'#2a2a30');b.box(0,34,0,8,3,3,'#f8f0c0','#ffffff')})];
 PROPS.mall=[M(b=>{for(let i=0;i<8;i++)b.box(0,i*2+1,i*3,12,2,3,'#a8a49c','#c8c4bc');b.box(-6.6,9,10,1,18,24,'#3a3a40')}),M(b=>{b.box(0,1,0,6,2,6,'#e8e4dc');b.cyl(0,2,0,.6,.6,14,4,'#c8c4bc');b.sph(0,19,0,3,4,3,6,4,'#f4f0ea')}),M(b=>{b.cyl(0,0,0,5,5,6,10,'#5a8a5a','#7aaa7a');b.sph(0,10,0,6,6,6,6,4,'#3a6a3a','#5a8a5a')})]}
/* ---------- new foe behaviours ---------- */
{const _sp=spawn;spawn=function(id,x,y){const e=_sp(id,x,y);const N=RN,D=EN[id];if(e&&D&&N){if(D.ln&&(D.elite||D.boss)){N.bark={s:D.ln,n:D.n,c:D.c,t:0}}else if(D.bk&&Math.random()<.08&&N.dn)dnum(N,e.x,D.sz+14,e.y,pick(D.bk),'#f8e0c0',0);if(D.blink)e.bt=R(1,D.blink)}return e}}
{const _en=enemies;enemies=function(dt){const N=RN,P=N.P,old=[];for(const e of N.en)if(!e.gone&&e.D.creep)old.push([e,e.x,e.y]);_en(dt);
 /* creep: frozen while you face it */
 for(const [e,x,y] of old){const dx=e.x-P.x,dy=e.y-P.y,d=Math.hypot(dx,dy)||1;if((dx*P.fx+dy*P.fy)/d>.35){e.x=x;e.y=y}}
 /* blink: turns up behind you */
 for(const e of N.en){if(e.gone||!e.D.blink||e.stun>0)continue;e.bt-=dt;if(e.bt<=0){e.bt=e.D.blink*R(.8,1.3);const d=e.D.boss?60:36;N.fx.push({k:'poof',x:e.x,y:e.y,t:0});e.x=P.x-P.fx*d+R(-8,8);e.y=P.y-P.fy*d+R(-8,8);N.fx.push({k:'poof',x:e.x,y:e.y,t:0});say('blink',.1,()=>snd(1400,.06,300,'sine',.04))}}
 if(N.bark){N.bark.t+=dt;if(N.bark.t>3.6)N.bark=null}}}
{const _h=hudChaos;hudChaos=function(N,W){_h(N,W);const b=N.bark;if(!b)return;const a=Math.min(1,b.t*4,(3.6-b.t)*3);hx.globalAlpha=Math.max(0,a);const y=HH-168,L=wrap(b.s,W-24,1);r('rgba(8,6,16,.82)',4,y-4,W-8,20+L.length*10);r(b.c,4,y-4,3,20+L.length*10);
 text(b.n,12,y,1,'#ff8aa0',null);L.forEach((l,i)=>text(l,12,y+11+i*10,1,'#ffffff',null));hx.globalAlpha=1}}
