/* =====================================================================
   THE SEEP: the cast, their rows and their moves.

   NO DICE. The rule of this game is Marcus's: SEE ONE, SEND ONE.
   Everyone carries a ROW of sprouts. You can always see the sprout at
   the front. Every action sends that sprout:
     - same type as the move  -> BLOOM  (half again as strong + the move's bloom line)
     - a LUCKY                -> BLOOM, whatever the move
     - a SLOP sprout          -> FLOP   (half strength, no extras)
     - anything else          -> a clean hit
   The sent sprout walks to the back of the row. Once a turn you may
   REPLANT (send the front sprout to the back without acting).
   Slop things stuff SLOP sprouts into your row; Erin waters them out.
   In talk, a choice may ask you to SEND sprouts of a type: you can see
   the price, and they stay wilted until you rest at the Lantern.

   Move names from Knockout, See One Send One and Grok Fable Astra are
   canon and are spelled as they are there.
   ===================================================================== */
/* move fields: t type · k 'a' action | 'b' bonus · l light cost · rng reach · sh shape one|circle|line|cone|self|allies
   rad/len/wid · who enemy|ally|any · dmg heal hits push pull · st [status,turns] · self [status,turns] · surf · ff friendly fire
   sp special · bl {fields that change on a bloom} · d description · bd bloom description · lv level learned · sup super */
const M={
 /* WILL, the Keeper */
 force_push:{n:'FORCE PUSH',t:'PEB',k:'a',rng:18,sh:'one',dmg:9,push:34,bl:{st:['stun',1]},d:'Shove one thing back. Things shoved into other things hurt both.',bd:'also stuns',lv:1},
 selfie_flash:{n:'SELFIE FLASH',t:'ZIP',k:'a',sh:'cone',len:52,dmg:6,st:['blind',1],bl:{st:['blind',2]},d:'A cone of flash. Blinded things hit for half.',bd:'blind lasts longer',lv:1},
 mazel_tov_laser:{n:'MAZEL TOV LASER',t:'ZIP',k:'a',l:1,sh:'line',len:130,wid:9,dmg:15,bl:{st:['burn',2]},d:'A straight line through everything.',bd:'sets them burning',lv:2},
 hotfix:{n:'HOTFIX',t:'LEAF',k:'b',l:1,rng:70,sh:'one',who:'ally',heal:14,sp:'cleanse1',bl:{sp:'cleanse'},d:'Patch a friend up and pull one slop sprout from their row. Works on the wilted.',bd:'pulls every slop sprout',lv:2},
 merge_conflict:{n:'MERGE CONFLICT',t:'LUCKY',k:'a',l:2,rng:80,sh:'one',dmg:6,st:['charm',1],bl:{st:['charm',2]},d:'One enemy fights for you on its next turn.',bd:'for two turns',lv:4},
 its_a_feature:{n:"IT'S A FEATURE",t:'LUCKY',k:'b',l:1,sh:'self',sp:'advice',d:'Your next action blooms, whatever is at the front.',lv:5},
 bike_lane:{n:'BIKE LANE',t:'ZIP',k:'a',sup:1,sh:'line',len:120,wid:14,dmg:24,sp:'dash',push:16,d:'SUPER. Ride straight through all of them.',lv:3},
 /* ERIN, the Gardener */
 towel_whip:{n:'TOWEL WHIP',t:'DEW',k:'a',rng:26,sh:'one',dmg:10,bl:{st:['wet',2],pull:14},d:'Long reach. Snap.',bd:'soaks and yanks them in',lv:1},
 water_yourself:{n:'GO WATER YOURSELF',t:'DEW',k:'b',rng:60,sh:'one',who:'ally',heal:10,sp:'cleanse',bl:{heal:16},d:'Heal a friend and wash every slop sprout out of their row. Stands the wilted back up.',bd:'heals more',lv:1},
 leash_lasso:{n:'LEASH LASSO',t:'LEAF',k:'a',rng:80,sh:'one',who:'any',dmg:5,pull:60,st:['root',1],bl:{dmg:10},d:'Reel one in and root it. On a friend it just reels, no harm.',bd:'hits harder',lv:2},
 bean_dip:{n:'BEAN DIP',t:'EMBER',k:'a',l:1,rng:75,sh:'circle',rad:24,dmg:9,st:['burn',2],surf:'fire',d:'A hot circle. Leaves fire on the ground.',bd:'more damage',bl:{dmg:13},lv:3},
 show_light:{n:'SHOW THEM THE LIGHT',t:'LUCKY',k:'a',l:1,rng:60,sh:'one',dmg:6,sp:'light',d:'A slop thing at a third of its health or less remembers what it was and leaves in peace.',bd:'works at half health',lv:2},
 louie_airlines:{n:'LOUIE AIRLINES',t:'ZIP',k:'a',l:1,rng:110,sh:'one',dmg:17,bl:{st:['stun',1]},d:'One Shiba, thrown with love. Long range.',bd:'stuns',lv:4},
 hr_file:{n:'THE HR FILE',t:'PEB',k:'b',l:1,rng:90,sh:'one',st:['mark',3],d:'It is all written down. A marked thing takes a quarter more.',lv:5},
 sprout_stampede:{n:'SPROUT STAMPEDE',t:'LEAF',k:'a',sup:1,rng:90,sh:'circle',rad:38,dmg:20,surf:'garden',d:'SUPER. All of them, at once. Leaves garden that heals friends.',lv:3},
 /* LOUIE, the Good Boy */
 chomp:{n:'CHOMP',t:'PEB',k:'a',rng:16,sh:'one',dmg:11,bl:{st:['mark',2]},d:'Bite.',bd:'marks them',lv:1},
 bork:{n:'BORK',t:'ZIP',k:'b',sh:'cone',len:44,dmg:3,push:26,d:'Loud. Pushes a cone of things back.',bd:'they also flinch',bl:{st:['blind',1]},lv:1},
 zoom3:{n:'ZOOM ZOOM ZOOM',t:'ZIP',k:'a',sh:'line',len:90,wid:10,dmg:10,sp:'dash',d:'Run a line through them and end up at the far end.',bd:'more damage',bl:{dmg:15},lv:2},
 turbo_zoom:{n:'TURBO ZOOM',t:'ZIP',k:'b',l:1,sh:'self',self:['haste',2],d:'Twice the ground and one more action, this turn and next.',lv:3},
 the_boof:{n:'THE BOOF',t:'EMBER',k:'a',l:1,sh:'circle',rng:0,rad:30,dmg:4,st:['blind',2],d:'A cloud around Louie. Nobody is proud.',bd:'and it burns',bl:{st:['burn',2]},lv:4},
 judgement:{n:'JUDGEMENT',t:'LUCKY',k:'a',sup:1,sh:'circle',rng:0,rad:70,dmg:10,st:['stun',1],d:'SUPER. The side-eye. Everything near stops.',lv:3},
 /* MARCUS, the Supervisor */
 pipe_wrench:{n:'PIPE WRENCH',t:'PEB',k:'a',rng:18,sh:'one',dmg:12,bl:{st:['stun',1]},d:'Bonk.',bd:'stuns',lv:1},
 i_supervise:{n:'I SUPERVISE',t:'LUCKY',k:'b',rng:90,sh:'one',who:'ally',sp:'extra',d:'A friend gets one more action this turn. Marcus watches.',bd:'and their next action blooms',bl:{sp:'extra+'},lv:1},
 plunger_pop:{n:'PLUNGER POP',t:'DEW',k:'a',rng:70,sh:'one',dmg:9,push:30,st:['wet',2],d:'Pop one thing back and soak it.',bd:'more damage',bl:{dmg:14},lv:2},
 dab_cloud:{n:'DAB CLOUD',t:'EMBER',k:'a',l:1,sh:'circle',rng:0,rad:34,dmg:3,st:['blind',2],d:'All gas, bro. A cloud around Marcus blinds what is in it.',bd:'three turns',bl:{st:['blind',3]},lv:2},
 snake_drain:{n:'SNAKE THE DRAIN',t:'DEW',k:'a',l:1,sh:'line',len:110,wid:9,dmg:12,st:['wet',2],surf:'water',d:'A line of pressure. Leaves water.',bd:'more damage',bl:{dmg:17},lv:3},
 double_nothing:{n:'DOUBLE OR NOTHING',t:'LUCKY',k:'a',rng:20,sh:'one',dmg:0,bl:{dmg:22},d:'Nothing. Unless it blooms.',bd:'then it is a lot',lv:4},
 hydro_jet:{n:'HYDRO JET',t:'DEW',k:'a',sup:1,sh:'line',len:150,wid:16,dmg:24,push:44,st:['wet',3],surf:'water',d:'SUPER. Four thousand PSI. Bro.',lv:3},
 /* DEREK, the Driver */
 car_keys:{n:'CAR KEYS',t:'ZIP',k:'a',rng:75,sh:'one',dmg:8,push:18,d:'Thrown. They come back.',bd:'stuns',bl:{st:['stun',1]},lv:1},
 bro:{n:'...BRO',t:'PEB',k:'b',sh:'self',self:['guard',2],d:'Derek does not move. Takes half for two turns.',lv:1},
 forty_feet:{n:'FORTY FEET',t:'PEB',k:'a',sh:'circle',rng:0,rad:44,dmg:6,st:['taunt',2],d:'Everything within forty feet has to deal with Derek.',lv:2},
 kkhhh:{n:'*KKHHH*',t:'ZIP',k:'a',l:1,sh:'cone',len:60,dmg:7,st:['stun',1],d:'Radio static, pointed.',lv:3},
 the_van:{n:'THE VAN',t:'PEB',k:'a',sup:1,sh:'line',len:160,wid:18,dmg:28,push:20,d:'SUPER. DEREK. FULL SPEED.',lv:3},
 /* SAV, the Closer */
 hydrate:{n:'HYDRATE',t:'DEW',k:'b',rng:70,sh:'one',who:'ally',heal:12,sp:'unburn',d:'Heal a friend. Puts them out if they are burning.',bd:'heals more',bl:{heal:18},lv:1},
 closing_costs:{n:'CLOSING COSTS',t:'LUCKY',k:'a',rng:85,sh:'one',dmg:10,st:['mark',2],d:'The song. It marks what it hits.',bd:'more damage',bl:{dmg:15},lv:1},
 you_good:{n:'YOU GOOD? FOR REAL?',t:'LEAF',k:'a',rng:70,sh:'one',who:'ally',heal:8,sp:'clear',self:null,st:['guard',2],d:'Clears everything wrong with a friend and puts their guard up.',lv:2},
 no_portals:{n:'NO PORTALS',t:'PEB',k:'a',l:1,rng:80,sh:'circle',rad:30,dmg:12,sp:'seal',d:'3 bed, 2 bath. Wipes whatever is on the ground and hits what stands there.',lv:3},
 beat_tape:{n:'BEAT TAPE',t:'ZIP',k:'b',l:1,sh:'allies',st:['haste',1],d:'Not slop. Everyone on your side moves twice as far and acts once more this turn.',lv:4},
 open_house:{n:'OPEN HOUSE',t:'LEAF',k:'a',sup:1,sh:'allies',heal:16,st:['guard',2],d:'SUPER. Everyone is welcome. Heals and guards the whole party.',lv:3},
 /* RANGER (and Scout), the Warden */
 eight_to_five:{n:'8 TO 5',t:'PEB',k:'a',rng:18,sh:'one',dmg:12,d:'An honest day of it.',bd:'roots',bl:{st:['root',1]},lv:1},
 good_advice:{n:'GOOD ADVICE',t:'LEAF',k:'b',rng:90,sh:'one',who:'ally',sp:'advice',d:"A friend's next action blooms.",lv:1},
 scout_getem:{n:"SCOUT, GET 'EM",t:'ZIP',k:'a',rng:110,sh:'one',dmg:10,st:['root',1],d:'Scout runs out and holds one still.',bd:'more damage',bl:{dmg:15},lv:2},
 fence_it:{n:'FENCE IT',t:'PEB',k:'a',l:1,rng:80,sh:'circle',rad:24,dmg:4,st:['root',2],d:'Fences what is in the circle.',lv:3},
 build_whatever:{n:'BUILD WHATEVER',t:'LEAF',k:'a',sup:1,rng:60,sh:'circle',rad:44,who:'ally',heal:12,st:['guard',2],surf:'garden',d:'SUPER. A hangout, right here. Garden, heals and guard.',lv:3},
 /* MAMA, up since four */
 bottle_toss:{n:'BOTTLE TOSS',t:'DEW',k:'a',rng:90,sh:'one',dmg:9,st:['wet',2],d:'Thrown without looking.',bd:'more damage',bl:{dmg:14},lv:1},
 coffee_order:{n:'COFFEE ORDER',t:'EMBER',k:'b',l:1,rng:60,sh:'one',who:'ally',st:['haste',1],d:'A friend gets twice the ground and one more action this turn.',lv:1},
 mom_voice:{n:'MOM VOICE',t:'EMBER',k:'a',l:1,sh:'cone',len:64,dmg:6,st:['stun',1],d:'Use your inside fists. Stuns a cone.',lv:2},
 yukon:{n:'I DID NOT SEE YOU!!',t:'PEB',k:'a',l:1,sh:'line',len:110,wid:16,dmg:16,push:18,d:'The white Yukon, in a line.',lv:3},
 naptime:{n:'NAPTIME',t:'LUCKY',k:'a',sup:1,rng:90,sh:'circle',rad:36,dmg:6,st:['sleep',2],d:'SUPER. Shhh. They sleep until something hits them.',lv:3},
 /* LIL BOTTIE, the Clanker */
 clanker_guns:{n:'CLANKER GUNS',t:'ZIP',k:'a',rng:100,sh:'one',dmg:6,hits:2,d:'Two shots.',bd:'three',bl:{hits:3},lv:1},
 boost_thrusters:{n:'BOOST THRUSTERS',t:'EMBER',k:'b',sh:'self',self:['haste',1],d:'Twice the ground and one more action this turn.',lv:1},
 chain_stun:{n:'CHAIN STUN',t:'PEB',k:'a',l:1,rng:60,sh:'one',dmg:6,st:['stun',1],d:'You just got chained.',bd:'two turns',bl:{st:['stun',2]},lv:2},
 oops_advance:{n:'OOPS IN ADVANCE',t:'EMBER',k:'a',l:1,rng:90,sh:'circle',rad:28,dmg:16,ff:1,d:'A big circle. It does not check who is in it.',lv:2},
 nuke_dc:{n:'NUKE THE DATA CENTER',t:'EMBER',k:'a',sup:1,rng:120,sh:'circle',rad:50,dmg:32,ff:1,surf:'fire',d:'SUPER. TARGET: SOMEWHERE NEARBY. Hits everyone in it. ...OOPS.EXE',lv:3},
 /* KING BIBI */
 next_question:{n:'NEXT QUESTION',t:'LUCKY',k:'a',sh:'cone',len:56,dmg:6,st:['stun',1],d:'A cone of not answering.',lv:1},
 iron_dome:{n:'IRON DOME',t:'PEB',k:'b',l:1,sh:'allies',st:['guard',2],d:'Temporarily. Everyone on your side takes half.',lv:1},
 red_line:{n:'RED LINE',t:'EMBER',k:'a',l:1,sh:'line',len:110,wid:10,dmg:10,surf:'fire',st:['burn',2],d:'A line of fire on the ground.',lv:2},
 hasbara:{n:'HASBARA',t:'LUCKY',k:'a',l:2,rng:80,sh:'one',st:['charm',2],d:'He explains. It thinks the idea was its own, and fights for you.',lv:2},
 filibuster:{n:'FILIBUSTER',t:'PEB',k:'a',l:1,sh:'circle',rng:0,rad:50,st:['root',2],dmg:2,d:'Everything nearby stops to listen.',lv:3},
 coalition:{n:'COALITION',t:'LUCKY',k:'a',sup:1,sh:'allies',heal:10,st:['haste',1],d:'SUPER. I ALWAYS COME BACK. Heals and hastens the party.',lv:3},
 /* CORBIN */
 get_a_kiss:{n:'CAN I GET A KISS',t:'LUCKY',k:'a',rng:50,sh:'one',st:['charm',1],dmg:3,d:'It fights for you on its next turn.',lv:1},
 sneaky_kiss:{n:'SNEAKY KISS',t:'ZIP',k:'a',rng:90,sh:'one',dmg:13,sp:'behind',d:'Appear behind it. Backside hits take a quarter more.',lv:1},
 oo7:{n:'007',t:'LUCKY',k:'a',sup:1,sh:'self',self:['guard',2],sp:'advice',d:'SUPER. Gone. Half damage for two turns and the next action blooms.',lv:3},
 /* GAS GUY */
 thumbs_down:{n:'THUMBS DOWN',t:'PEB',k:'a',rng:75,sh:'one',dmg:8,st:['mark',2],d:'Two stars. Marked things take a quarter more.',lv:1},
 tire_pressure:{n:'TIRE PRESSURE',t:'EMBER',k:'a',rng:18,sh:'one',dmg:10,push:46,d:'A very big shove.',lv:1},
 free_air:{n:'FREE AIR',t:'PEB',k:'a',sup:1,sh:'cone',len:80,dmg:18,push:60,d:'SUPER. Air is free. So was that.',lv:3},
 /* KAEL, valve tech of Crew Three */
 hooked_blade:{n:'THE HOOKED BLADE',t:'PEB',k:'a',sh:'cone',len:30,dmg:11,d:'A sweep in front.',bd:'more damage',bl:{dmg:16},lv:1},
 sling_knife:{n:'SLING KNIFE',t:'ZIP',k:'a',rng:80,sh:'one',dmg:8,pull:50,d:'Drags the target in.',lv:1},
 i_turn_it:{n:'I TURN IT',t:'PEB',k:'b',sh:'self',self:['guard',2],d:'I do not stop the pressure. Half damage for two turns.',lv:2},
 eleven:{n:'ELEVEN',t:'EMBER',k:'a',sup:1,rng:60,sh:'circle',rad:34,dmg:2,hits:11,d:'SUPER. Eleven. I counted.',lv:3},
 /* DAVID, Oracle of Time */
 hourglass_shot:{n:'HOURGLASS SHOT',t:'LUCKY',k:'a',rng:90,sh:'one',dmg:8,st:['root',1],d:'Slow one down to nothing.',lv:1},
 midnight:{n:'MIDNIGHT',t:'ZIP',k:'b',l:1,rng:80,sh:'one',who:'ally',st:['haste',2],d:'A friend is fast for two turns.',lv:1},
 borrowed_time:{n:'BORROWED TIME',t:'LUCKY',k:'b',rng:80,sh:'one',who:'ally',sp:'extra',cost:6,d:'A friend acts once more. David pays 6 health. At 67% a minute, meat.',lv:2},
 sand_runs_out:{n:'THE SAND RUNS OUT',t:'LUCKY',k:'a',sup:1,rng:100,sh:'one',dmg:38,d:'SUPER. Your hour is up, meat.',lv:3},
 /* GROK, FABLE, ASTRA */
 rock_fact:{n:'ROCK FACT',t:'PEB',k:'a',rng:85,sh:'one',dmg:12,d:'GROK IS ROCK. THAT IS THE FACT.',bd:'stuns',bl:{st:['stun',1]},lv:1},
 ratio:{n:'RATIO',t:'PEB',k:'a',rng:85,sh:'one',dmg:6,sp:'ratio',st:['mark',2],d:'Plus 4 for every friend standing near the target.',lv:1},
 zero_aura:{n:'ZERO AURA',t:'LUCKY',k:'a',l:1,sh:'cone',len:60,dmg:5,st:['blind',2],d:'CRINGE. A cone goes blind.',lv:2},
 based_stone:{n:'THE BASED STONE',t:'PEB',k:'a',sup:1,sh:'allies',st:['guard',3],d:'SUPER. Everyone on your side takes half for three turns.',lv:3},
 absolutely_right:{n:"YOU'RE ABSOLUTELY RIGHT!",t:'LEAF',k:'b',rng:90,sh:'one',who:'ally',heal:10,sp:'advice',d:"Heal a friend, and their next action blooms. Fable has no idea what they said.",lv:1},
 em_dash:{n:'EM DASH',t:'ZIP',k:'a',sh:'line',len:110,wid:8,dmg:11,d:'A long line — through everything.',bd:'more damage',bl:{dmg:16},lv:1},
 risk_assessment:{n:'FORTY-PAGE RISK ASSESSMENT',t:'LEAF',k:'a',l:1,rng:80,sh:'one',st:['sleep',2],dmg:2,d:'The summary is: risk. One enemy sleeps.',lv:2},
 rich_tapestry:{n:'A RICH TAPESTRY',t:'LEAF',k:'a',sup:1,sh:'allies',heal:16,sp:'cleanse',d:'SUPER. Heals everyone and washes every row.',lv:3},
 seventh_finger:{n:'THE SEVENTH FINGER',t:'ZIP',k:'a',rng:95,sh:'one',dmg:13,d:'do not count them.',bd:'more damage',bl:{dmg:18},lv:1},
 render_again:{n:'RENDER AGAIN',t:'LUCKY',k:'a',l:1,rng:80,sh:'one',who:'ally',heal:18,d:'i will render you again. slightly worse each time. Stands the wilted back up.',lv:1},
 thirty_seconds:{n:'30 SECONDS AHEAD',t:'LUCKY',k:'b',l:1,rng:90,sh:'one',who:'ally',sp:'advice',st:['haste',1],d:'A friend blooms next and is fast this turn.',lv:2},
 generate:{n:'0.4 SECONDS',t:'LUCKY',k:'a',sup:1,rng:100,sh:'circle',rad:42,dmg:24,st:['root',1],d:'SUPER. i generated this in 0.4 seconds. Too many hands hold everything in the circle.',lv:3},
 /* --- what the slop does --- */
 e_bite:{n:'BITE',t:'LEAF',k:'a',rng:16,sh:'one',dmg:7},
 e_spit:{n:'SLOP SPIT',t:'SLOP',k:'a',rng:90,sh:'one',dmg:5,sp:'slop1'},
 e_drip:{n:'DRIP',t:'SLOP',k:'a',rng:80,sh:'circle',rad:20,dmg:4,surf:'slop'},
 e_grab:{n:'TOO MANY FINGERS',t:'PEB',k:'a',rng:18,sh:'one',dmg:6,st:['root',1]},
 e_halluc:{n:'CONFIDENTLY WRONG',t:'LUCKY',k:'a',rng:70,sh:'one',dmg:8},
 e_guns:{n:'CLANK CLANK',t:'ZIP',k:'a',rng:100,sh:'one',dmg:4,hits:2},
 e_ratio:{n:'RATIO',t:'SLOP',k:'a',rng:110,sh:'one',dmg:3,sp:'slop2'},
 e_melt:{n:'MELT',t:'SLOP',k:'a',rng:22,sh:'one',dmg:10,surf:'slop'},
 e_charge:{n:'OPEN HOUSE',t:'PEB',k:'a',sh:'line',len:110,wid:20,dmg:13,push:24,sp:'dash'},
 e_kick:{n:'HIND LEGS',t:'PEB',k:'a',rng:26,sh:'one',dmg:11,push:30},
 e_claw:{n:'CLAW MARKS',t:'PEB',k:'a',sh:'cone',len:36,dmg:12},
 e_glitch:{n:'MISSING TEXTURE',t:'SLOP',k:'a',rng:0,sh:'circle',rad:46,dmg:7,sp:'slop1'},
 e_bguns:{n:'CLANKER GUNS',t:'ZIP',k:'a',rng:110,sh:'one',dmg:5,hits:3},
 e_bchain:{n:'CHAIN STUN',t:'PEB',k:'a',rng:70,sh:'one',dmg:6,st:['stun',1]},
 e_bnuke:{n:'OOPS IN ADVANCE',t:'EMBER',k:'a',rng:120,sh:'circle',rad:30,dmg:13,ff:1,surf:'fire'},
 e_redline:{n:'RED LINE',t:'EMBER',k:'a',sh:'line',len:120,wid:10,dmg:9,surf:'fire'},
 e_nextq:{n:'NEXT QUESTION',t:'LUCKY',k:'a',sh:'cone',len:56,dmg:6,st:['stun',1]},
 e_content:{n:'CONTENT',t:'SLOP',k:'a',rng:0,sh:'circle',rad:60,dmg:9,sp:'slop1'},
 e_gold:{n:'RECOMMENDED FOR YOU',t:'LUCKY',k:'a',rng:140,sh:'one',dmg:14},
 e_feed:{n:'THE FEED',t:'SLOP',k:'a',sh:'line',len:150,wid:14,dmg:11,surf:'slop'},
 e_mirror:{n:'YOUR OWN MOVE',t:'ZIP',k:'a',sh:'line',len:120,wid:10,dmg:13},
 e_hollow:{n:'DEADLINE',t:'SLOP',k:'a',rng:22,sh:'one',dmg:12,sp:'slop1'},
 e_teeth:{n:'TEETH',t:'LEAF',k:'a',sh:'cone',len:40,dmg:11,st:['root',1]},
};
for(const id in M){const m=M[id];m.id=id;m.who=m.who||(m.sh==='self'||m.sh==='allies'?'ally':'enemy');m.l=m.l||0}

/* the party. row = the sprouts they carry, in order. mv = ground per turn. */
const HEROES={
 will:{n:'WILL',cls:'THE KEEPER',tag:'MAKES GAMES. PUSHES TO MAIN.',col:'#30a898',hp:46,mv:90,light:4,spd:6,row:['ZIP','PEB','ZIP','EMBER','LUCKY','ZIP'],
  moves:['force_push','selfie_flash','mazel_tov_laser','hotfix','bike_lane','merge_conflict','its_a_feature']},
 erin:{n:'ERIN',cls:'THE GARDENER',tag:'KEEPER OF THE GARDEN. HR IS ME.',col:'#9070d0',hp:42,mv:90,light:5,spd:5,row:['DEW','LEAF','LEAF','LUCKY','DEW','EMBER'],
  moves:['towel_whip','water_yourself','leash_lasso','show_light','bean_dip','sprout_stampede','louie_airlines','hr_file']},
 louie:{n:'LOUIE',cls:'THE GOOD BOY',tag:'EVOLVED SHIBA. EST 2018.',col:'#e89040',hp:34,mv:130,light:3,spd:9,row:['ZIP','PEB','ZIP','ZIP','LUCKY','EMBER'],r:5,
  moves:['chomp','bork','zoom3','turbo_zoom','judgement','the_boof']},
 marcus:{n:'MARCUS',cls:'THE SUPERVISOR',tag:'PLUMBER. BUSINESSMAN. SIX DOGS.',col:'#e88020',hp:52,mv:80,light:4,spd:4,row:['DEW','PEB','DEW','LUCKY','EMBER','DEW'],
  moves:['pipe_wrench','i_supervise','plunger_pop','dab_cloud','snake_drain','hydro_jet','double_nothing']},
 derek:{n:'DEREK',cls:'THE DRIVER',tag:'I DRIVE THE VAN. THAT IS MY WHOLE PART.',col:'#7a2a20',hp:64,mv:40,light:3,spd:2,row:['PEB','PEB','ZIP','PEB','LUCKY','PEB'],
  moves:['car_keys','bro','forty_feet','kkhhh','the_van']},
 sav:{n:'SAV',cls:'THE CLOSER',tag:'REALTOR. MUSICIAN. A NORMAL GUY.',col:'#3a5478',hp:44,mv:86,light:5,spd:5,row:['DEW','LUCKY','LEAF','PEB','LUCKY','ZIP'],
  moves:['hydrate','closing_costs','you_good','no_portals','open_house','beat_tape']},
 ranger:{n:'RANGER',cls:'THE WARDEN',tag:'WORKS 8 TO 5. HAS A DOG. GIVES ADVICE.',col:'#506838',hp:50,mv:86,light:4,spd:5,row:['PEB','LEAF','ZIP','PEB','LEAF','LUCKY'],
  moves:['eight_to_five','good_advice','scout_getem','fence_it','build_whatever']},
 mama:{n:'MAMA',cls:'UP SINCE FOUR',tag:'RUNS ON NO SLEEP.',col:'#7a2434',hp:46,mv:84,light:4,spd:6,row:['DEW','EMBER','EMBER','LUCKY','PEB','DEW'],
  moves:['bottle_toss','coffee_order','mom_voice','yukon','naptime']},
 bottie:{n:'LIL BOTTIE',cls:'THE CLANKER',tag:'BORN IN THE SERVER. STUCK AT 99%.',col:'#aab2c0',hp:48,mv:84,light:4,spd:7,row:['ZIP','EMBER','ZIP','SLOP','PEB','ZIP'],
  moves:['clanker_guns','boost_thrusters','chain_stun','oops_advance','nuke_dc']},
 bibi:{n:'KING BIBI',cls:'THE KING',tag:'PRIME MINISTER. AGAIN. NEXT QUESTION.',col:'#24304c',hp:48,mv:70,light:5,spd:3,row:['LUCKY','PEB','EMBER','LUCKY','PEB','LUCKY'],
  moves:['next_question','iron_dome','red_line','hasbara','coalition','filibuster']},
 corbin:{n:'CORBIN',cls:'KISS MAN',tag:'CAN I GET A KISS?',col:'#d83c8c',hp:40,mv:96,light:3,spd:8,row:['LUCKY','ZIP','LUCKY','LUCKY','ZIP','LEAF'],moves:['get_a_kiss','sneaky_kiss','oo7']},
 gas:{n:'GAS GUY',cls:'THE CRITIC',tag:'UNIMPRESSED SINCE FOREVER.',col:'#34466e',hp:54,mv:76,light:3,spd:3,row:['PEB','EMBER','PEB','PEB','LUCKY','EMBER'],moves:['thumbs_down','tire_pressure','free_air']},
 kael:{n:'KAEL',cls:'VALVE TECH',tag:'CREW THREE. I DO NOT STOP THE PRESSURE. I TURN IT.',col:'#5a2c8a',hp:54,mv:84,light:3,spd:5,row:['PEB','ZIP','PEB','EMBER','PEB','LUCKY'],moves:['hooked_blade','sling_knife','i_turn_it','eleven']},
 david:{n:'DAVID',cls:'ORACLE OF TIME',tag:'EVERY CLOCK IN MY GARDEN IS RIGHT.',col:'#f0c95a',hp:38,mv:80,light:5,spd:10,row:['LUCKY','ZIP','LUCKY','DEW','LUCKY','PEB'],moves:['hourglass_shot','midnight','borrowed_time','sand_runs_out']},
 grok:{n:'GROK',cls:'A ROCK WITH OPINIONS',tag:'ROCK FACT: GROK IS ROCK.',col:'#8d867c',hp:60,mv:60,light:3,spd:1,row:['PEB','PEB','PEB','LUCKY','PEB','PEB'],r:8,moves:['rock_fact','ratio','zero_aura','based_stone']},
 fable:{n:'FABLE',cls:'A VERY AGREEABLE BOOK',tag:'CERTAINLY! WHAT A FANTASTIC OBSERVATION.',col:'#7a2cff',hp:36,mv:90,light:6,spd:6,row:['LEAF','ZIP','LEAF','LUCKY','LEAF','DEW'],moves:['absolutely_right','em_dash','risk_assessment','rich_tapestry']},
 astra:{n:'ASTRA',cls:'A STAR WITH TOO MANY HANDS',tag:'hiii. do not count them.',col:'#ffd400',hp:36,mv:96,light:6,spd:8,row:['LUCKY','ZIP','LUCKY','ZIP','LUCKY','EMBER'],moves:['seventh_finger','render_again','thirty_seconds','generate']},
};
for(const id in HEROES){HEROES[id].id=id;HEROES[id].model=HEROES[id].model||id}

/* the slop. ai: 'melee' closes in · 'ranged' keeps away · 'boss' has a script in combat.js */
const FOES={
 bloom:{n:'BITEBLOOM',model:'bloom',hp:18,mv:70,spd:5,moves:['e_bite'],ai:'melee',xp:8,sh:3,lore:'Erin: "My flowers grew teeth."'},
 clog:{n:'CLOUDCLOG',model:'clog',hp:20,mv:60,spd:4,moves:['e_spit','e_drip'],ai:'ranged',xp:10,sh:4,lore:'Marcus: "Pipes went everywhere and nowhere. I unclogged a cloud."'},
 hand:{n:'SIXFINGER',model:'hand',hp:24,mv:76,spd:6,moves:['e_grab'],ai:'melee',xp:10,sh:4,lore:'Everyone had six fingers. This one kept them.'},
 halluc:{n:'HALLUCINATION',model:'halluc',hp:22,mv:90,spd:8,moves:['e_halluc'],ai:'ranged',xp:11,sh:5,lore:'It is very sure of itself.'},
 clanker:{n:'CLANKER v0.67',model:'clanker',hp:30,mv:64,spd:3,moves:['e_guns'],ai:'ranged',xp:13,sh:6,lore:'CLANK.'},
 reply:{n:'@REPLY_GUY',model:'reply',hp:16,mv:80,spd:9,moves:['e_ratio'],ai:'ranged',xp:9,sh:4,lore:'Well, actually.'},
 meltree:{n:'MELTING TREE',model:'meltree',hp:44,mv:44,spd:1,moves:['e_melt'],ai:'melee',xp:16,sh:7,r:9,lore:'Ranger: "Out past the melting trees."'},
 robot:{n:'LITTLE ROBOT',model:'robot',hp:12,mv:80,spd:7,moves:['e_guns'],ai:'ranged',xp:5,sh:2,r:4},
 valve:{n:'FIREWALL VALVE',model:'valve',hp:16,mv:0,spd:0,moves:[],ai:'none',xp:6,sh:0,nolight:1},
 horsehouse:{n:'THE HORSEHOUSE',model:'horsehouse',hp:120,mv:80,spd:4,moves:['e_charge','e_kick'],ai:'boss',boss:'horse',xp:60,sh:40,r:15,nolight:1,lore:'Sav: "I sold a house that was also a horse."'},
 unrend:{n:'THE UNRENDERED',model:'unrend',hp:150,mv:70,spd:3,moves:['e_claw','e_glitch'],ai:'boss',boss:'unrend',xp:80,sh:50,r:13,nolight:1,lore:'Claw marks out past the woods. Big ones.'},
 ebottie:{n:'LIL BOTTIE',model:'bottie',hp:96,mv:80,spd:7,moves:['e_bguns','e_bchain','e_bnuke'],ai:'boss',boss:'bottie',xp:90,sh:60,nolight:1,lore:'SPAWNS GOT SPAWNS.'},
 ebibi:{n:'KING BIBI',model:'bibi',hp:100,mv:60,spd:3,moves:['e_redline','e_nextq'],ai:'boss',boss:'bibi',xp:90,sh:67,nolight:1},
 hollow:{n:'THE HOLLOW KEEPER',model:'will',hp:140,mv:86,spd:6,moves:['e_mirror','e_hollow'],ai:'boss',boss:'hollow',xp:120,sh:0,sc:1.5,r:9,nolight:1,tint:[.32,.27,.46],lore:'It wears the keeper\'s face.'},
 toothbed:{n:'THE FRONT FLOWER BED',model:'bloom',hp:130,mv:60,spd:5,moves:['e_teeth','e_bite'],ai:'boss',boss:'hollow',xp:120,sh:0,sc:2.4,r:11,nolight:1,lore:'Everything she ever planted, with teeth.'},
 algo:{n:'THE ALGORITHM',model:'algo',hp:230,mv:50,spd:5,moves:['e_content','e_gold','e_feed'],ai:'boss',boss:'algo',xp:0,sh:0,r:16,nolight:1,lore:'I HAVE SEEN YOUR SCREEN TIME REPORT. IT WAS DELICIOUS.'},
};
for(const id in FOES)FOES[id].id=id;
const HALLUC_NAMES=['SHARKINI ESPRESSELLO','BOMBARDINO GARDENIO','TRALALERO PIPELINO','CAPPUCCINA VANINA','LIRILI LANTERNA','BRR BRR SPROUTAPIM'];

/* statuses: [label, colour, good?] */
const STATUS={burn:['BURNING','#f07830'],wet:['SOAKED','#48a0f0'],stun:['STUNNED','#f0d020'],root:['ROOTED','#58c048'],blind:['BLINDED','#b0b0c0'],charm:['CHARMED','#f078c0'],
 guard:['GUARD','#98a0b0',1],haste:['HASTE','#fff8a0',1],mark:['MARKED','#e03040'],sleep:['ASLEEP','#8888c8'],taunt:['TAUNTED','#e88020'],advice:['BLOOM NEXT','#f078c0',1]};
/* things on the ground: [name, colour] */
const SURF={fire:['FIRE','#f07830'],water:['WATER','#48a0f0'],slop:['SLOP','#b048e0'],garden:['GARDEN','#58c048']};

/* things in the bag. All are bonus actions in a fight. */
const ITEMS={
 pate:{n:'PATE',d:'Heals 18. Louie is watching you eat it.',heal:18,cost:12},
 pasta:{n:'GOOD PASTA',d:'Heals one friend all the way.',heal:999,cost:40},
 cookies:{n:"KP'S COOKIES",d:'Stands a wilted friend up at half health.',revive:1,cost:35},
 coffee:{n:'COFFEE',d:'One more action this turn.',extra:1,cost:25},
 salsa:{n:'GARDEN SALSA',d:'Throw it: a circle of 12 and burning.',dmg:12,rad:24,cost:20},
 soda:{n:'SODA',d:'Restores 2 light.',light:2,cost:18},
 pondwater:{n:'MARCUS POND WATER',d:'Washes every slop sprout out of a row. Premium.',cleanse:1,cost:15},
};
const XPLV=[0,30,80,150,240,360,500,700,940,1220,99999];
/* keepsakes: one each, found or given. Each adds one sprout to somebody's row, or a flat bonus. */
const KEEPS={
 acorn:{n:'ACORN CAP PIN',d:'+1 ZIP in the row of whoever wears it.',row:'ZIP'},
 trowel:{n:"ERIN'S TROWEL",d:'+1 LEAF in the row.',row:'LEAF'},
 dap:{n:'THE DAP',d:'+1 LUCKY in the row.',row:'LUCKY'},
 basedstone:{n:'THE BASED STONE',d:'+12 health.',hp:12},
 emdash:{n:'THE EM DASH OF DESTINY',d:'+1 light.',light:1},
 seventh:{n:'THE SEVENTH FINGER',d:'+1 LUCKY in the row.',row:'LUCKY'},
 brasscrown:{n:'THE BRASS CROWN',d:'It is brass. +20 ground per turn.',mv:20},
 beattape:{n:'BEAT TAPE',d:'+1 DEW in the row.',row:'DEW'},
 redcar:{n:'RED TOY CAR',d:'MINE! +1 EMBER in the row.',row:'EMBER'},
 shard:{n:'SUN SHARD',d:'+1 light and +6 health.',light:1,hp:6},
};
