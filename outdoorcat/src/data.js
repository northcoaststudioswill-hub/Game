/* =====================================================================
   OUTDOOR CAT — data
   Everything you tune lives here: loot, containers, the animals, the
   skill tree, missions and what everyone says, yard decorations.

   Canon from Will: you are Will and Erin's cat. Their house and yard are
   home. Marcus lives next door. Louie is the family dog.
   The map is Will's real neighborhood, from his own screenshot.
   Placeholders (Claude's, rename freely): the cat has no name yet, THE
   CROW, THE DUMPSTER KING, SUNBEAM AVE (the street home is on).
   ===================================================================== */
'use strict';
/* phones and tablets: draw less town at once, so the 3D memory stays small enough for mobile browsers */
const LITE=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches;
/* ---------------- loot ---------------- */
/* v = worth (XP when you get it home). r = rarity tier 0 common, 1 uncommon, 2 rare. */
const ITEMS={
 cap:{n:'BOTTLE CAP',v:5,r:0,c:'#c8c8d0'},
 string:{n:'STRING',v:5,r:0,c:'#f0e8d0'},
 feather:{n:'FEATHER',v:8,r:0,c:'#8ac8f0'},
 bones:{n:'FISH BONES',v:8,r:0,c:'#e8e0d0'},
 acorn:{n:'ACORN',v:6,r:0,c:'#a86a30'},
 band:{n:'RUBBER BAND',v:6,r:0,c:'#e86a5a'},
 rope:{n:'ROPE',v:15,r:1,c:'#c8a060'},
 yarn:{n:'YARN BALL',v:18,r:1,c:'#f070a8'},
 tuna:{n:'TUNA CAN',v:25,r:1,c:'#58a8f8'},
 catnip:{n:'CATNIP',v:20,r:1,c:'#68d050'},
 key:{n:'SHINY KEY',v:22,r:1,c:'#ffd94d'},
 wing:{n:'CHICKEN WING',v:20,r:1,c:'#e89040'},
 spoon:{n:'SILVER SPOON',v:45,r:2,c:'#e8f0ff'},
 tag:{n:'LOST COLLAR TAG',v:50,r:2,c:'#f8c040'},
 scale:{n:'KOI SCALE',v:55,r:2,c:'#ff8a50'},
 ring:{n:'GOLD RING',v:80,r:2,c:'#fff3b0'},
 /* things somebody at home asked for: they only exist while that mission is open */
 q_ball:{n:"LOUIE'S BALL",v:30,r:2,c:'#e84a5f',q:1},
 q_glove:{n:"ERIN'S GARDEN GLOVE",v:30,r:2,c:'#9070d0',q:1},
 q_phone:{n:"WILL'S PHONE",v:30,r:2,c:'#30a898',q:1}
};
/* what you search. t = seconds of rummaging, loud = wakes the neighbours, n = how many things, table = [item, weight] */
const CONT={
 can:{n:'TRASH CAN',t:1.5,n0:1,n1:1,table:[['cap',5],['bones',5],['band',4],['string',3],['wing',2],['tuna',1]]},
 bin:{n:'RECYCLING BIN',t:1.4,n0:1,n1:1,table:[['cap',7],['band',3],['string',3],['tuna',2],['key',1]]},
 dump:{n:'DUMPSTER',t:2.8,loud:1,n0:2,n1:3,table:[['bones',5],['wing',4],['tuna',3],['cap',3],['rope',3],['spoon',1],['tag',1]]},
 feeder:{n:'BIRD FEEDER',t:1.6,n0:1,n1:2,table:[['feather',8],['acorn',3],['string',1]]},
 pkg:{n:'PORCH PACKAGE',t:2,n0:1,n1:1,table:[['yarn',4],['rope',4],['catnip',3],['key',2],['string',3],['spoon',1]]},
 basket:{n:'PICNIC BASKET',t:1.8,n0:1,n1:2,table:[['wing',5],['tuna',3],['bones',3],['spoon',2],['band',2]]},
 crate:{n:'JUNK CRATE',t:2.2,n0:1,n1:2,table:[['rope',5],['key',3],['tag',2],['spoon',2],['yarn',2],['cap',3]]},
 donate:{n:'DONATION BIN',t:1.8,n0:1,n1:2,table:[['yarn',5],['string',5],['rope',4],['band',3],['key',2],['tag',1]]},
 pond:{n:'THE CREEK',t:2.6,n0:1,n1:1,table:[['scale',2],['bones',5]]},
 hoard:{n:"THE KING'S HOARD",t:3,loud:1,n0:4,n1:5,table:[['ring',3],['spoon',4],['tag',4],['tuna',3],['key',3]]}
};
/* ---------------- the animals out there ---------------- */
/* see = how far they notice you, reach = how close they need to be, wind = the tell before the hit */
const FOES={
 squirrel:{n:'SQUIRREL',hp:14,spd:96,r:5,dmg:4,see:105,xp:4,sc:.62,drop:[['acorn',.7],['string',.15]]},
 alleycat:{n:'ALLEY CAT',hp:38,spd:82,r:6,dmg:9,see:120,reach:20,wind:.42,cd:1.1,lunge:46,xp:9,sc:.9,drop:[['bones',.4],['band',.25],['tag',.06]]},
 raccoon:{n:'RACCOON',hp:68,spd:60,r:8,dmg:15,see:110,reach:22,wind:.6,cd:1.5,lunge:34,xp:15,sc:1.1,drop:[['wing',.35],['cap',.4],['key',.15],['spoon',.06]]},
 crow:{n:'CROW',hp:16,spd:150,r:6,dmg:7,see:170,xp:7,sc:1,drop:[['feather',.9],['key',.1]]},
 skunk:{n:'SKUNK',hp:30,spd:52,r:6,dmg:0,see:90,xp:12,sc:.85,drop:[['band',.3],['catnip',.15]]},
 goose:{n:'GOOSE',hp:46,spd:74,r:7,dmg:8,see:110,reach:22,wind:.5,cd:1,lunge:58,xp:14,sc:1,leash:130,drop:[['feather',.9],['feather',.5],['scale',.22]]},
 coyote:{n:'COYOTE',hp:70,spd:112,r:8,dmg:16,see:150,reach:24,wind:.4,cd:1.1,lunge:60,xp:22,sc:1.15,drop:[['bones',.6],['tag',.12]]},
 owl:{n:'OWL',hp:20,spd:140,r:7,dmg:12,see:210,xp:12,sc:1.3,drop:[['feather',1],['feather',.6]]},
 hawk:{n:'HAWK',hp:24,spd:165,r:7,dmg:14,see:230,xp:14,sc:1.4,drop:[['feather',1],['feather',.8]]},
 deer:{n:'DEER',hp:60,spd:55,r:9,dmg:12,see:0,xp:6,sc:1.7,drop:[]},
 dog:{n:'LOOSE DOG',hp:220,spd:104,r:11,dmg:24,see:170,reach:30,wind:.55,cd:1.3,lunge:80,xp:60,sc:1.7,drop:[['tag',1],['rope',.5]]},
 king:{n:'THE DUMPSTER KING',hp:260,spd:54,r:15,dmg:20,see:140,reach:32,wind:.7,cd:1.7,lunge:52,xp:90,sc:2.1,boss:1,adds:'raccoon',addsLine:'HE CALLS THE FAMILY',throws:1,drop:[['cap',1],['cap',1],['spoon',.5]]},
 /* BIG TOM runs Fairlook Plaza: fast, leaps from a distance, and the alley cats come when he calls */
 tom:{n:'BIG TOM',hp:300,spd:92,r:12,dmg:16,see:150,reach:26,wind:.45,cd:1.1,lunge:72,leap:150,xp:110,sc:1.75,boss:1,adds:'alleycat',addsLine:'THE ALLEY CATS COME RUNNING',drop:[['tag',1],['ring',.5],['catnip',.6]]}
};
/* how each one behaves. Most animals want nothing to do with a cat: they keep their distance and only fight
   back when they are hit or cornered. 'shy' keeps away. ['terr', warn radius, seconds]: warns you off its patch,
   and fights if you stay that long. 'pred': the coyote, the one real hunter, after dark. Birds never come for you. */
const TEMPER={squirrel:'shy',raccoon:'shy',crow:'bird',owl:'bird',hawk:'bird',deer:'deer',skunk:'skunk',coyote:'pred',
 alleycat:['terr',58,3],goose:['terr',80,1.6],dog:['terr',55,2.6],king:['terr',90,2.2],tom:['terr',110,3]};
const WARN={alleycat:'HSSSS',tom:'HSSSSSS',goose:'HONK!',dog:'WOOF WOOF',king:'GRRRR',raccoon:'CHRRR'};
/* what the field notes say about each animal, once you have met it */
const NOTES={squirrel:'Keeps a tree between you and it. Sneak close and pounce, or let it be.',
 alleycat:'Hisses when you are on its patch. Stay, and it fights. Walk on, and it lets you.',
 raccoon:'Keeps away by day. After dark it works the bins, and it will fight you for one.',crow:'Hops off when you come near. Sneak up, if you must.',
 skunk:'Minds its business. Get close and it turns around. Do not be there.',goose:'Owns the creek. Honks a warning. Keep coming and it comes at you.',
 dog:'Loose, not mean. Barks you off its patch. Do not corner it.',king:'Guards his hoard behind the drive-thru. Leave it, or fight him for it.',
 tom:'Runs Fairlook Plaza. Warns you. Leaps across the lot when he is done warning.',deer:'Grazes the parks and bolts at nothing. The danger is the car that hits one.',
 coyote:'The one real hunter. Parks, after dark. Keeps away from people. Find a tree, or a person.',owl:'Sits still at night. Never comes for you. Sneak up and it is gone.',
 hawk:'Circles by day, hunting squirrels, not cats. Lands now and then.'};
/* ---------------- the cat ---------------- */
const CATBASE={hp:60,spd:100,claw:9,finisher:16,range:21,pack:6,pounceCd:1.15,hissCd:9};
const RAID={dusk:150,night:270,extractT:3.5,stink:22};
/* how far from home the good stuff starts, and where it is best (map units). Near home is picked over. */
const FAR={near:850,far:4400}; /* seconds outside: day, then dusk, then night (raccoons) */
/* ---------------- what the cat looks like (picked on the first start, changed from the pause menu at home) ---------------- */
const COATS=[
 {n:'ORANGE TABBY',fur:'#e08a30',fur2:'#f8b050',stripe:'#b05c18',sock:'#fff8ec',tip:'#fff8ec',eye:'#8ae060'},
 {n:'BLACK',fur:'#22202a',fur2:'#3a3644',belly:'#2a2832',white:'#3a3644',sock:'#2a2832',tip:'#3a3644',eye:'#f8d030'},
 {n:'GREY TABBY',fur:'#7a7a84',fur2:'#a4a4ae',stripe:'#4a4a54',eye:'#68d050'},
 {n:'TUXEDO',fur:'#1e1c24',fur2:'#34303e',belly:'#fff8ec',white:'#fff8ec',sock:'#fff8ec',tip:'#34303e',eye:'#8ae060'},
 {n:'CALICO',fur:'#f4ece0',fur2:'#fff8ec',eye:'#e8a030',patch:[['#e08a30',1.4,2.2,-2.6,3.2,1,4.4],['#2a2630',-1.5,2.1,2,2.8,1,3.4],['#e08a30',-1.2,1.4,-4.4,2.6,2.4,2]],hpatch:[['#e08a30',-1.6,2.6,1.4,2.6,1,3],['#2a2630',1.8,2.4,.6,2.4,1.4,2.6]]},
 {n:'WHITE',fur:'#f0ece6',fur2:'#ffffff',eye:'#58a8f8'},
 {n:'SIAMESE',fur:'#e8dcc4',fur2:'#f4ecd8',belly:'#f4ecd8',white:'#5a4030',sock:'#5a4030',tip:'#5a4030',ear:'#5a4030',eye:'#58a8f8'},
 {n:'BROWN TABBY',fur:'#8a6a48',fur2:'#b08a60',stripe:'#4a3420',eye:'#c8b030'}];
const COLLARS=[['BLUE','#3a78e0'],['RED','#e04a4a'],['GREEN','#3aa858'],['PINK','#f070a8'],['YELLOW','#f8c830'],['PURPLE','#9060d0'],['NO COLLAR',null]];
/* ---------------- skill tree ---------------- */
/* three branches, five steps each, top to bottom. cost = skill points; need = something you bring home */
const TREE=[
 {id:'CLAW',c:'#f85858',nodes:[
  {id:'sharp',n:'SHARP CLAWS',cost:1,d:'Claw damage +30%.'},
  {id:'pstrike',n:'POUNCE STRIKE',cost:1,d:'Landing a pounce hurts and bowls them over.'},
  {id:'hiss',n:'HISS',cost:1,d:'HISS: everything near you backs off. Big ones just flinch.'},
  {id:'razor',n:'RAZOR CLAWS',cost:2,need:['spoon',1],d:'Another +30%, and every third swipe leaves them bleeding.'},
  {id:'nine',n:'NINE LIVES',cost:2,need:['tag',1],d:'Once per trip, get back up instead of going down.'}]},
 {id:'PAW',c:'#58c8f8',nodes:[
  {id:'soft',n:'SOFT PAWS',cost:1,d:'Sneak faster. They notice you later.'},
  {id:'ambush',n:'AMBUSH',cost:1,d:'Clawing something that has not seen you: x4 instead of x2.'},
  {id:'quick',n:'QUICK FEET',cost:1,d:'Run 12% faster. Pounce comes back sooner.'},
  {id:'double',n:'DOUBLE POUNCE',cost:2,need:['feather',5],d:'Two pounces before you need a breath.'},
  {id:'shadow',n:'SHADOW',cost:2,need:['yarn',2],d:'After dark, nothing sees you until you are close.'}]},
 {id:'WHISKER',c:'#a8f080',nodes:[
  {id:'pockets',n:'DEEP POCKETS',cost:1,d:'Carry 2 more things.'},
  {id:'trap',n:'ROPE TRAP',cost:1,d:'TRAP: lay a rope snare. Costs 1 ROPE each. You carry up to 2.'},
  {id:'nose',n:'KEEN NOSE',cost:1,d:'Rummage 35% faster, and find the good stuff more often.'},
  {id:'trapper',n:'TRAPPER',cost:2,need:['rope',4],d:'Carry 4 snares. Snared animals stay stuck longer and take double.'},
  {id:'packrat',n:'PACK RAT',cost:2,need:['key',2],d:'Carry 3 more, and the first 2 things you grab survive a knockout.'}]}
];
const xpFor=l=>60+l*40; /* XP to go from level l to l+1 */
/* ---------------- who is at home ---------------- */
/* People talk AT the cat, the way people do. Louie and the Crow talk TO the cat. */
const WHO={
 ERIN:{n:'ERIN',c:'#c0a8f0'},WILL:{n:'WILL',c:'#78e0c8'},LOUIE:{n:'LOUIE',c:'#f0a050'},MARCUS:{n:'MARCUS',c:'#f8c060'},CROW:{n:'THE CROW',c:'#b8b8d0'},OPIE:{n:'OPIE',c:'#d8c8d0'}
};
/* mission kinds: bring (hand over from the stash), kill (count), find (a q_ item brought home), extract (come home n times), night (come home after dark) */
const MISSIONS={
 WILL:[
  {id:'w1',n:'COME HOME',k:'extract',num:1,xp:30,deco:'bed',
   ask:['There {he} goes. Out the gate again.','Just come back in one piece, buddy. That is the whole job.'],
   done:['Hey! {He} came back!','Erin, {he} came back. I told you {he} comes back.','I got you a bed. It goes in the yard. Do not look at me like that.']},
  {id:'w2',n:'THE PHONE',k:'find',it:'q_phone',xp:60,deco:'lights',
   ask:['Has anybody seen my phone?','I had it at the drive-thru on Fairlook Rd. I took one picture and then... no phone.','You would tell me if you saw it. You would not. You are a cat.'],
   done:['Is that... MY PHONE? Where did you... it smells like a dumpster.','Still works. Selfie with {name}. Hold still.','You have earned the string lights.']},
  {id:'w3',n:'DINNER',k:'bring',it:'tuna',num:3,xp:90,deco:'castle',
   ask:['We are out of tuna. I am not saying it is your fault.','I am saying the cans go missing and you are the only one who likes them.'],
   done:['Three cans. Unopened. On the porch.','...Are you paying RENT?','Fine. You get the big box the fridge came in. It is a castle now.']}],
 ERIN:[
  {id:'e1',n:'FEATHERS',k:'bring',it:'feather',num:3,xp:35,deco:'flowers',
   ask:['Look at you, all ready for the big outside.','If you find any feathers out there, I am making something. No birds. Just the feathers.'],
   done:['Oh! Three of them. And no bird attached. Good {boy}.','These are perfect. I planted you something.']},
  {id:'e2',n:'THE GARDEN GLOVE',k:'find',it:'q_glove',xp:60,deco:'bath',
   ask:['I left a garden glove at Grove Park. By the shelter, I think.','It is purple. You cannot see purple. Never mind. Have a nice walk.'],
   done:['My glove! You went all the way to the shelter?','You hate the geese.','That is the nicest thing anyone has done for me this week. Do not tell Will.']},
  {id:'e3',n:'CATNIP',k:'bring',it:'catnip',num:2,xp:90,deco:'herbs',
   ask:['I want to grow catnip. For you. Mostly for you.','I just need a little to start. People leave it in packages on porches, apparently.'],
   done:['You brought it home and did NOT eat it?','I am so proud. There is an herb pot with your name on it.']}],
 LOUIE:[
  {id:'l1',n:'THE BALL',k:'find',it:'q_ball',xp:45,deco:'bowl',
   ask:['CAT. Cat. Cat. I lost it.','The ball. THE ball. At Marigold Park. I looked away for ONE squirrel.','I cannot go out the gate. You can go out the gate.'],
   done:['THE BALL.','YOU FOUND THE BALL. You are my best friend. You are the best cat.','You can drink out of my bowl. One time.']},
  {id:'l2',n:'SQUIRRELS',k:'kill',foe:'squirrel',num:6,xp:60,deco:'post',
   ask:['They sit on the fence. The squirrels. They LOOK at me.','I cannot reach the fence. You can reach the fence.','Six of them. Just chase six.'],
   done:['Six? SIX? I felt it. I felt every one.','The fence is quiet. I can nap. Thank you. THANK you.']},
  {id:'l3',n:'AFTER DARK',k:'night',num:1,xp:120,deco:'trophy',
   ask:['I hear them at night. By the bins. Little hands.','Nobody believes me. Go out. Stay out till dark. Come back and tell me they are real.'],
   done:['You stayed out. In the dark. With the hands.','They ARE real. I KNEW it. I am a good boy and I was RIGHT.']}],
 MARCUS:[
  {id:'m1',n:'THE BINS',k:'kill',foe:'raccoon',num:4,xp:60,deco:'chime',
   ask:['Bro. I got an idea.','Raccoons knocked my bins over again. Third time. I am not picking that up.','You are a cat. Cats fight raccoons. That is nature. Four of them. Go.'],
   done:['Four? You fought four raccoons?','I was kidding. I did not think you would do it. That is insane.','Respect. Do not make it weird.']},
  {id:'m2',n:'THE PROJECT',k:'bring',it:'cap',num:5,xp:60,deco:'gnome',
   ask:['Bro. I got an idea.','Bottle caps. Five. I am building something. Do not ask what.','Will asked what. I did not tell him either.'],
   done:['Five caps. Okay. Okay okay okay.','It is a wind chime. It is bad. I made you a gnome instead.','It looks like Will. That part is on purpose.']},
  {id:'m3',n:'THE KING',k:'kill',foe:'king',num:1,xp:200,deco:'throne',
   ask:['Bro. I got an idea.','There is a raccoon behind the drive-thru on Fairlook Rd the size of a microwave. He has a hoard.','I am not saying fight him. I am saying somebody should, and it is not gonna be me.'],
   done:['You beat the big one. The MICROWAVE one.','Nah. Nah, that is crazy. Will, your cat is crazy.','Take the throne. I found it by the curb. You earned a curb throne.']}],
 CROW:[
  {id:'c1',n:'SOMETHING SHINY',k:'bring',it:'key',num:1,xp:40,deco:'perch',
   ask:['You. Housecat with a gate.','I watch this street. I know every bin on it. I trade.','Bring me a key. Shiny. Porch packages have them. Then we talk.'],
   done:['Mm. Good weight. Good shine.','Here is what I know: the alley cats run the alley, the raccoons run the night.','And the dog in Grove Park runs YOU. Go around him.']},
  {id:'c2',n:'THE ALLEY',k:'kill',foe:'alleycat',num:5,xp:80,deco:'bells',
   ask:['The alley behind Fairlook Plaza was mine. Best bins in town.','Then the cats moved in. Five of them. No offense.','Thin them out and I will show you where things fall off trucks.'],
   done:['Five. I counted from the wire.','You fight like something with a home to go back to.','That is not an insult. It is why you win.']},
  {id:'c3',n:'SILVER',k:'bring',it:'spoon',num:2,xp:140,deco:'weather',
   ask:['Last trade. Silver. Two spoons.','The drive-thru throws them out by accident. The King keeps the rest.'],
   done:['Two. Real silver.','You are the best thief west of Grove Park and you sleep in a sunbeam.','Unbelievable.']},
  {id:'c4',n:'BIG TOM',k:'kill',foe:'tom',num:1,xp:220,deco:'tire',
   ask:['One more thing. Not a trade. A favour, between thieves.','The plaza has a boss. BIG TOM. Ear like a torn bag, leaps like he has springs.','He took the alley from me. He will take your street next. Watch for the leap. Get out of the line.'],
   done:['Big Tom. Down.','The alley cats are already saying your name.','He left something behind. A tire. He slept in it. It is yours now. Do not ask me to carry it.']}]
};
/* what they say when they have nothing to ask (one is picked) */
/* OPIE (Claude's placeholder name) is an opossum who moves in under the porch the first night you make it
   home after dark. Talks slowly, plays dead when startled, has seen everything. */
MISSIONS.ERIN.push({id:'e4',n:'THE HAWK',k:'kill',foe:'hawk',num:1,xp:120,deco:'birdhouse',
  ask:['There is a hawk over the parks. It took one of the little birds from my feeder.','I know. I know it is nature. I still do not like it.','Chase it off. Far off.'],
  done:['The hawk is gone? You chased off a HAWK?','I built the birds a house. I built you one too. It is the same house. Share.']});
MISSIONS.OPIE=[
 {id:'o1',n:'HUNGRY',k:'bring',it:'wing',num:2,xp:60,deco:'porchlamp',
  ask:['...Oh. You can see me. I was being dead.','I live here now. Under the porch. Nobody uses it.','I am very hungry. Chicken wings. Two. The bins behind the drive-thru have them.'],
  done:['...Two wings.','You are a good neighbour for a predator.','Here. A little lamp for the porch. I found it. Do not ask where.']},
 {id:'o2',n:'THE SPRAYERS',k:'kill',foe:'skunk',num:3,xp:90,deco:'stump',
  ask:['The skunks think the back yards are theirs.','They spray my cousins. My cousins play dead. It does not help with skunks.','Chase off three of them. Stay behind them. Never in front.'],
  done:['Three skunks.','You smell terrible.','You smell like a hero. A terrible hero.']},
 {id:'o3',n:'THE SHINE',k:'bring',it:'scale',num:1,xp:150,deco:'pond',
  ask:['When I was young I lived under the shelter in Grove Park.','There was a scale there that shone like a coin. A koi scale. The geese took it, I think.','Bring me one of the scales. I want to remember.'],
  done:['...','That is it. That is the shine.','Thank you. I am going to lie here and be dead for a while. The good kind.']},
 {id:'o4',n:'THE HOWLING',k:'kill',foe:'coyote',num:1,xp:200,deco:'moonlamp',
  ask:['At night, in the parks, something howls.','A coyote. Playing dead does not work on a coyote. I have checked.','You climb. I do not. Please.'],
  done:['...It is quiet.','You went into the park in the dark and came back. That is not normal.','Here. A lamp shaped like the moon. So you can see them coming.']}];
/* once someone's own missions are done, they keep asking small favours: [item, how many] they might want */
const FAVORS={WILL:[['tuna',2],['cap',5],['key',1],['wing',2]],ERIN:[['feather',4],['acorn',4],['catnip',1],['yarn',1]],LOUIE:[['bones',3],['wing',2],['string',3]],
 MARCUS:[['cap',6],['band',4],['rope',2],['spoon',1]],CROW:[['key',2],['spoon',1],['tag',1],['ring',1]],OPIE:[['wing',2],['bones',3],['scale',1]]};
const FAVORTALK={WILL:[['Hey buddy. If you happen to see any {i}, we could use {n}.','No pressure. Some pressure.'],['You did it. Again.','I am starting to think you understand me.']],
 ERIN:[['Do you think you could find me {n} {i}?','I have a project. It is a secret project.'],['Perfect. Thank you, little thief.','It is still a secret.']],
 LOUIE:[['CAT. I need {n} {i}.','I do not know why. I just need them.'],['YES.','I still do not know why. It is perfect.']],
 MARCUS:[['Bro. I got an idea.','{n} {i}. Do not ask questions.'],['Okay okay okay.','Will, your cat is running a business now. I respect it.']],
 CROW:[['Trade?','{n} {i}. Same as always.'],['Good weight.','You know where to find me.']],
 OPIE:[['...Are you going out?','If you see {n} {i}... I would not say no.'],['...','Thank you. I will be dead now. Resting. Dead-resting.']]};
const CHAT={
 WILL:['Stay off the road. I mean it. The bus does not stop for cats.','If you see a white van with an orange stripe, you come home. That is animal control.','Who is a good cat. {name} is. Probably.','I watched you stare at a wall for ten minutes today.','If Marcus offers you food, it is a trap. Or it is fine. I never know with him.','You have your whole own life out there, huh.'],
 ERIN:['The sprinklers come on first thing. Wet cat, slow cat. Go out later or go round.','Ice cream truck! Do not chase it. Okay, follow it a LITTLE.','Bin day is Thursday. The trucks get the good stuff if you are slow.','The kids down the street will not stop picking you up. Just let them. It is nice.','Stay off the tomatoes and we are friends.','You have a leaf on you, {name}. There. {Handsome}.','Louie missed you. He sat by the gate the whole time.','Be careful up by Fairlook Rd. I mean it.','You smell like a skunk. You are not coming in. Okay, you are coming in.'],
 OPIE:['...I am not here.','The night is quieter than you think, if you are dead.','The raccoons used to be my friends. Then the King happened.','I like your human. The tall one. He leaves the porch light off.'],
 LOUIE:['There is a deer in the park as big as a CAR. I barked. It did not care.','The dogs on leashes are not free like me. Well. Like me in the yard.','Did you see the squirrel. There was a squirrel.','You smell like OUTSIDE. Tell me everything.','I guarded the yard. Nothing happened. Because I guarded it.','Marcus threw me a chip over the fence. I love him.','A goose looked at me once. Through the fence. I still think about it.'],
 MARCUS:['Bro. I got an idea. Cars are faster than you. That is the whole idea.','The guy on the corner yells at everything. He yelled at my car. My car did nothing.','Bro. I got an idea. Never mind. It was bad.','{name} is looking at me, Will. With JUDGMENT.','I do not like cats. This is not about you. It is a little about you.','That dog of yours ate a chip off the ground. Zero standards. Legend.'],
 CROW:['Under a parked car, nothing sees you. Not even me, and I see everything.','At night the owls take over the sky. I go to bed.','A wreck spills groceries. Sirens mean dinner, if you are quick.','The mail carrier leaves boxes on porches. Nobody guards a box.','The bins behind Fairlook Plaza fill up on Thursdays.','Bushes. Nothing looks in bushes.','Night comes faster than you think. Watch the sky, not your paws.','A full mouth is a slow cat. Know when to go home.','Nothing good is left in the bins on your own street. Go further.','A skunk does not chase. It does not need to. Go around.','The geese own the creek in Grove Park. Ask them.']
};
/* ---------------- yard decorations ---------------- */
/* the first five you make from what you bring home (cost). The rest are given to you for finishing a mission (lock = its id). */
const DECOR=[
 {id:'yarnb',n:'YARN BASKET',cost:[['yarn',3]]},
 {id:'porchlamp',n:'PORCH LAMP',lock:'o1'},
 {id:'stump',n:'HOLLOW STUMP',lock:'o2'},
 {id:'pond',n:'TINY POND',lock:'o3'},
 {id:'tire',n:"BIG TOM'S TIRE",lock:'c4'},
 {id:'birdhouse',n:'BIRDHOUSE',lock:'e4'},
 {id:'moonlamp',n:'MOON LAMP',lock:'o4'},
 {id:'fishline',n:'FISH BONE GARLAND',cost:[['bones',6],['string',2]]},
 {id:'acorns',n:'ACORN PILE',cost:[['acorn',4]]},
 {id:'ftoy',n:'FEATHER TOY',cost:[['feather',2],['string',1]]},
 {id:'capline',n:'BOTTLE CAP ROW',cost:[['cap',6]]},
 {id:'bed',n:'CAT BED',lock:'w1'},
 {id:'flowers',n:'FLOWER BED',lock:'e1'},
 {id:'bowl',n:"LOUIE'S SPARE BOWL",lock:'l1'},
 {id:'post',n:'LOOKOUT POST',lock:'l2'},
 {id:'lights',n:'STRING LIGHTS',lock:'w2'},
 {id:'bath',n:'BIRD BATH',lock:'e2'},
 {id:'chime',n:'BOTTLE CAP CHIME',lock:'m1'},
 {id:'gnome',n:'THE GNOME',lock:'m2'},
 {id:'perch',n:'CROW PERCH',lock:'c1'},
 {id:'herbs',n:'HERB POT',lock:'e3'},
 {id:'castle',n:'CARDBOARD CASTLE',lock:'w3'},
 {id:'bells',n:'TIN CAN BELLS',lock:'c2'},
 {id:'trophy',n:'RACCOON TROPHY',lock:'l3'},
 {id:'weather',n:'SPOON WEATHERVANE',lock:'c3'},
 {id:'throne',n:'CURB THRONE',lock:'m3'},
 {id:'stone',n:'THE STONE',lock:'gone'}
];
