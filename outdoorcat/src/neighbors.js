/* =====================================================================
   OUTDOOR CAT — THE NEIGHBORS
   Will's cast from the other games on the shelf, moved onto the street:
   from North Coast Knockout, GAS GUY (unimpressed since forever), CORBIN
   (can I get a kiss), MAMA (runs on no sleep, pushing Bean) and LIL BOTTIE
   (born in the server; here he is a sidewalk delivery robot who runs the
   feed); from Sprouts / Sproutwild / Rootdeep, RANGER (keeps the paths),
   SCOUT (catalogues everything), PIP and THE ELDER (who remembers when the
   street was a cow field).
   Each one lives in a real house on the map, keeps a day (walks the
   sidewalks to work, the parks, the plaza, home), talks to the cat, has a
   chain of three asks, and likes you more the more you help. Friends stop
   reporting you; good friends feed you; close friends cover for you.
   They talk to each other too.
   Moves and catchphrases are canon from the other games; the asks and the
   houses are Claude's, to rename or cut freely.
   ===================================================================== */
'use strict';
Object.assign(ITEMS,{
 q_gauge:{n:"GAS GUY'S TIRE GAUGE",v:30,r:2,c:'#c8ccd4',q:1},q_binky:{n:"BEAN'S BINKY",v:30,r:2,c:'#f8a8c8',q:1},
 q_chip:{n:"BOTTIE'S MEMORY CHIP",v:30,r:2,c:'#40a0ff',q:1},q_notebook:{n:"SCOUT'S FIELD NOTEBOOK",v:30,r:2,c:'#78c870',q:1},
 q_kite:{n:"PIP'S KITE",v:30,r:2,c:'#f8d030',q:1},q_collar:{n:"THE ELDER'S OLD BROOCH",v:30,r:2,c:'#c8a040',q:1},
 q_whistle:{n:"POINTS'S LUCKY WHISTLE",v:30,r:2,c:'#ff9a3a',q:1},q_shard:{n:'THE SUN SHARD',v:40,r:3,c:'#ffe27a',q:1}});
DECOR.push({id:'twostar',n:'TWO STAR SIGN',lock:'nb_GASGUY'},{id:'kissbox',n:'LOVE LETTER MAILBOX',lock:'nb_CORBIN'},{id:'mobile',n:"BEAN'S MOBILE",lock:'nb_MAMA'},
 {id:'ringlight',n:"BOTTIE'S RING LIGHT",lock:'nb_BOTTIE'},{id:'lantern',n:"RANGER'S CAMP LAMP",lock:'nb_RANGER'},{id:'codex',n:"SCOUT'S FIELD GUIDE",lock:'nb_SCOUT'},
 {id:'chalk',n:"PIP'S CHALK CAT",lock:'nb_PIP'},{id:'rocker',n:"THE ELDER'S ROCKER",lock:'nb_ELDER'},
 {id:'scoreboard',n:'THE HOME SCOREBOARD',lock:'nb_POINTS'},{id:'shard',n:'THE SUN SHARD',lock:'nb_THORNBACK'});

/* ---------------- who they are ---------------- */
/* home: how their house is picked. day: [from time, place, what they do there] (two days, they alternate). spd: walking speed */
const NBS={
GASGUY:{n:'GAS GUY',c:'#d8b880',tag:'UNIMPRESSED SINCE FOREVER',stars:1,spd:30,home:'drive',
 days:[[[0,'drive','rate'],[150,'home','porch']],[[0,'plaza','rate'],[90,'drive','rate'],[150,'home','porch']]],
 intro:['...A cat.','Hm. Two stars.','Do not take it personally. Everything is two stars. The sky. Air. Air is free. Still two stars.'],
 idle:['Two stars.','Would not recommend.','That car? Two stars. Bad turn signal.','I reviewed the sunset yesterday. Too orange.','Marcus next door gave ME two stars. Can you believe that.','Air is free. So is my opinion.','Tire pressure on that bus is low. I can hear it.'],
 feed:'Here. Gas station jerky. Two stars. You will love it.',perk:'Close friends: he stalls animal control when they come near him.',
 q:[{n:'LOCAL CAPS',k:'give',it:'cap',num:4,xp:50,ask:['You look like you get into things.','Bottle caps. Four. I am reviewing the local caps.','So far the local caps are two stars.'],done:['Hm.','These are... three-star caps.','Do not let it go to your head. Your rating is going up. Slightly.']},
  {n:'ZERO STARS',k:'kill',foe:'alleycat',num:3,xp:80,ask:['Alley cats. Outside my window. Every night.','Yowling. Zero stars. I did not know you could get zero.','Three of them. You do whatever it is you do.'],done:['Quiet last night.','I slept. I do not sleep.','Three and a half stars. For you. Not for the night.']},
  {n:'TIRE PRESSURE',k:'find',it:'q_gauge',at:'creek',xp:130,deco:'twostar',ask:['My tire gauge. I dropped it at the creek in Grove Park.','I do not want to talk about why I was at the creek.','It is silver. It says PRESSURE. You cannot read. Bring anything silver.'],done:['...That is my gauge.','You went in the creek. For a gauge. For me.','Four stars. FOUR. I have never given four stars to anything with fur.','Take this sign. It says TWO STARS. It is a joke now. Between us.']}],
 fav:[['cap',5],['band',3],['spoon',1]],favAsk:'Need {n} {i}. For a review.',favDone:'Adequate. Three stars.'},
CORBIN:{n:'CORBIN',c:'#f078a8',tag:'CAN I GET A KISS MAN',spd:34,home:'plaza',
 days:[[[0,'plaza','kiss'],[70,'thrift','kiss'],[140,'parkW','kiss'],[270,'home','porch']],[[0,'thrift','kiss'],[80,'plaza','kiss'],[200,'home','porch']]],
 intro:['Oh hey! A cat!','...','Can I get a kiss?','(You bonk your head on his shin. He looks like he might cry.)','HE GOT A KISS.'],
 idle:['Can I get a kiss?','Can I get a kiss, man?','...Can I get a kiss?','Sneaky kiss. Nobody saw that.','Double-oh-seven. Licensed to kiss.','The thrift store lady said maybe. MAYBE.','Can I get a kiss? No? That is fine. Can I get a kiss?'],
 feed:'Can I get a- you know what. Here. Half my sandwich.',perk:'Close friends: he stops officers to ask them for a kiss.',
 q:[{n:'FOR HER',k:'give',it:'feather',num:2,xp:50,ask:['There is a girl at the thrift store. Works the register.','I asked if I could get a kiss. She said can you get a JOB.','She likes birds. Feathers. Two. Can I get... two feathers?'],done:['Two feathers! She is gonna love it.','She is gonna say can I get a... she is gonna say yes.']},
  {n:'THE SCARF',k:'give',it:'yarn',num:2,xp:80,ask:['She said thank you. THANK YOU.','Next step. She knits. I saw a scarf. Yarn. Two balls.','Can I get a kiss for this one? From her? We will see.'],done:['She knitted me a scarf. It says CORBIN.','It is pink. I am pink. We match.','Can I get a kiss? From YOU? Little boop? There it is.']},
  {n:'007',k:'give',it:'ring',num:1,xp:160,deco:'kissbox',ask:['Double-oh-seven. Secret mission. Top secret.','I need a ring. A real one. Shiny.','The big raccoon behind the drive-thru has a pile. Rings in it. I heard.'],done:['...','She said YES.',"Then she said can I get a kiss. I have never been so happy.",'This is for your yard. A mailbox. For love letters. It has lips on it.']}],
 fav:[['feather',2],['yarn',1],['band',2]],favAsk:'Can I get {n} {i}? And a kiss?',favDone:'Kiss accepted.'},
MAMA:{n:'MAMA',c:'#e87888',tag:'RUNS ON NO SLEEP',spd:28,home:'near',
 days:[[[0,'home','porch'],[20,'loop','stroll'],[110,'playW','stroll'],[170,'home','porch']],[[0,'parkW','stroll'],[60,'loop','stroll'],[150,'home','porch']]],
 intro:['Shhh. SHHH. She is sleeping.','Oh. Hi kitty. Sorry. Bean does not sleep.','I have been up since 4. I have been up since 4 since she was born.'],
 idle:['Shhh. Nap time.','I have been up since 4.','Use your inside paws.','Bean on the move. Bean is always on the move.','If you hear crying, it is me. Not her. Me.','Erin said she would babysit. ERIN. I could kiss her.'],
 feed:'Here. Bean\'s teething biscuit. She will not miss it. She will. She will get over it.',perk:'Close friends: MOM VOICE. Get hurt near her and every animal scatters.',
 q:[{n:'NAP TIME',k:'quiet',num:15,xp:60,ask:['She likes cats. She stops crying when a cat walks by.','Walk with us a minute? Stay close. Quietly.','No fighting. No hissing. Inside voices.'],done:['...She is asleep.','She is ASLEEP. Oh my gosh.','You are hired. You are the nanny now. I am going to sit down.']},
  {n:'THE BINKY',k:'find',it:'q_binky',at:'playW',xp:80,ask:['She threw her binky at the playground. Marigold Park.','Threw it. Like a pitcher. Again.','I cannot go back there. The other moms have seen my hair.'],done:['The binky! You found the binky!','It has been in the sand. Whatever. Five second rule. Five hour rule.','I owe you. I owe you a nap.']},
  {n:'OUTSIDE CLAWS',k:'kill',foe:'goose',num:2,xp:140,deco:'mobile',ask:['The geese at the creek chased the stroller.','CHASED the stroller. I ran. Bean laughed. I did not.','Two of them. Use your outside claws.'],done:['You chased off the geese?','Bean saw. She said her first word. It was cat.','...It was gah. But she was looking at you. Take this mobile. It spins. It helps nobody sleep.']}],
 fav:[['string',2],['feather',2],['yarn',1]],favAsk:'Can you find {n} {i}? For the crib. Do not ask.',favDone:'Thank you. I am going to cry a little. Normal amount.'},
BOTTIE:{n:'LIL BOTTIE',c:'#40a0ff',tag:'BORN IN THE SERVER',spd:62,bot:1,home:'thrift',
 days:[[[0,'route','deliver']],[[0,'route','deliver']]],
 intro:['bzzt. CLANK. Look at this little light show, gang.','Delivery unit B-0TT13. Also: rapper. Also: the feed.','Every spark on this street trends through ME. Smile, cat. SMILE.EXE.'],
 idle:['bzzt.','CLANK CLANK.','The feed wants its cut.','You just got chained. ...Content.','Smile.exe complete.','Three hundred views on that squirrel. THREE HUNDRED.','Born in the server. Raised by the code. Delivering your packages.','Come back trending, gang.'],
 feed:'bzzt. Package for you. It is a sardine. I did not open it. I scanned it.',perk:'Close friends: AIR SUPPORT. He warns you when animal control is near.',
 q:[{n:'CONTENT',k:'film',num:2,xp:60,ask:['You fight squirrels. I have seen the footage.','Do it where my camera can see. Two. Make it cinematic.','The feed is hungry, gang.'],done:['bzzt. Posted.','Fourteen views. It is a start. It is the START, gang.','You have followers now. Do not let it change you. Let it change you a little.']},
  {n:'THE CHASE',k:'heat',num:3,xp:110,ask:['The feed loves a chase.','Get animal control on you. Three paws. Then roll back to me.','Do not get caught. Getting caught is bad content.'],done:['THE CHASE. The VAN. The NET. bzzt bzzt BZZT.','Ten thousand views. You are TRENDING.','I am putting you in my next verse. You rhyme with nothing. I will make it work.']},
  {n:'BACKUP',k:'find',it:'q_chip',at:'king',xp:160,deco:'ringlight',ask:['My backup memory chip fell out behind the drive-thru.','Something big and furry sat on it. Now it is in a pile.','The feed has rules. Rule one: get the chip back.'],done:['My chip. My MEMORIES. All my old verses.','...beep. Fine. The feed bows. The light is yours, cat.','Take my ring light. Every cat with a yard needs a ring light.']}],
 fav:[['key',1],['cap',4],['tag',1]],favAsk:'bzzt. Need {n} {i}. Spare parts. Do not ask what for.',favDone:'CLANK. Installed. Probably.'},
RANGER:{n:'RANGER',c:'#f8a070',tag:'KEEPS THE PATHS',spd:36,home:'creek',
 days:[[[0,'parkE','patrol'],[60,'creek','patrol'],[120,'parkW','patrol'],[200,'parkE','patrol']],[[0,'parkW','patrol'],[90,'creek','patrol'],[180,'parkE','patrol']]],
 intro:['Easy. You are Will\'s cat.','I keep the parks. The paths, the creek, the dark parts.','Mark your turns out here. Or do not come back.'],
 idle:['Paths shift. Mark your turns.','Patrolled the creek twice today. It only whispered once. Improvement.','The way through is usually on fire. Or full of geese.','Marcus complains about the dark. Then he sleeps in it like a baby.','The coyote came by last night. Did not stay. They never stay.','Take the long way home when you are carrying something.'],
 feed:'Here. Berries. I always share the berries.',perk:'Close friends: his flashlight. Coyotes and dogs near him back off.',
 q:[{n:'MARK YOUR TURNS',k:'visit',num:3,xp:60,ask:['Three trail markers in the parks. Orange posts.','Touch each one. Learn the way.','Then come back here. Most do not.'],done:['You came back.','Most do not. That is not a joke. Have a berry.','He shares his berries. You will hear that about me. It is true.']},
  {n:'THE HOWLING',k:'kill',foe:'coyote',num:1,xp:120,ask:['Something has been howling in my park.','Thornback was the garden\'s problem. This one is mine.','It only comes out after dark. You climb. Remember that.'],done:['Quiet park tonight.','You went out in the dark for somebody else\'s park.','That is what a keeper does.']},
  {n:'A HUNDRED YEARS',k:'give',it:'acorn',num:5,xp:120,deco:'lantern',ask:['Acorns. Five.','A park needs trees more than it needs me.','I will plant them. In a hundred years somebody\'s cat will climb them.'],done:['Five. Good ones.','Take my old camp lamp for your yard. The light helps. Out there, and at home.']}],
 fav:[['acorn',4],['rope',2],['feather',3]],favAsk:'Need {n} {i} for the trails.',favDone:'Good. The trails thank you. Quietly.'},
SCOUT:{n:'SCOUT',c:'#a8f080',tag:'CATALOGUES EVERYTHING',spd:34,home:'parkE',
 days:[[[0,'creek','watch'],[80,'parkE','watch'],[160,'parkW','watch'],[270,'home','porch']],[[0,'parkW','watch'],[90,'shelter','watch'],[180,'home','porch']]],
 intro:['Oh! OH. A domestic short-hair in the field!','I am Scout. I catalogue everything. Squirrels, geese, the owl, you.','I catalogued 40 species around here. 39 want to eat you. The goose is undecided.'],
 idle:['Field note: squirrels throw on a three count. Then they lose their nerve.','Science marches on!','Marcus reviewed my field guide. One star. He said the star was generous.','I timed Louie\'s naps. He is awake for your returns. Every single one.','The geese are not undecided. I was wrong. Update the notes.','Field note: raccoons come out at night. Field note two: I should go home.'],
 feed:'Here. Trail mix. Field rations. The raisins are a test.',perk:'Close friends: field glasses. Every animal near you shows on your map.',
 q:[{n:'FIELD DATA',k:'study',num:3,xp:60,ask:['I need real field data. Behavior under pressure.','Go chase something where I can see. Three somethings.','For science! Not for violence. Mostly for science.'],done:['Incredible data. INCREDIBLE.','Your pounce has a wind-up. Did you know you have a wind-up?','Page 41: the cat. You are page 41.']},
  {n:'PAGE 12',k:'find',it:'q_notebook',at:'culvert',xp:90,ask:['I dropped my field notebook by the culvert at the end of Grove Park.','Forty pages. Do NOT read page 12.','You cannot read. Never mind. Bring it back.'],done:['My notes! They are only a little wet.','Page 12 is fine. Page 12 is about Marcus. Do not tell him.']},
  {n:'THE WINGSPAN',k:'kill',foe:'owl',num:1,xp:150,deco:'codex',ask:['The owl. I have never gotten a good look at it.','It only comes out at night. In the trees.','Chase it down where I can see the wingspan. Please. For the guide.'],done:['The WINGSPAN. Did you see the wingspan?','My field guide is done. Forty-one species. Including you.','Here. A shelf for your yard. My guide is on it. First edition.']}],
 fav:[['feather',2],['acorn',2],['scale',1]],favAsk:'Specimens! {n} {i}. Gently collected.',favDone:'Catalogued. Thank you, field assistant!'},
PIP:{n:'PIP',c:'#f8d030',tag:'LIVES BY THE BIG PARK',spd:40,kid:1,home:'parkW',
 days:[[[0,'playW','play'],[120,'home','porch']],[[0,'home','porch'],[30,'playW','play'],[130,'playE','play'],[200,'home','porch']]],
 intro:['KITTY!','Are you Will and Erin\'s cat? I am Pip. I live by the big park.','Folks around here always need something. I need a friend. You can be it.'],
 idle:['Tag! You are it! ...You are not playing.','I saw a hawk. It was THIS big.','My mom says do not pet strange cats. You are not strange. You are my friend.','The Elder tells the best stories. Ask her about the cow field.','Can cats come to school?','Louie barked at me. I think it means I love you.'],
 feed:'You can have my cheese stick. I do not like cheese sticks. I love you.',perk:'Close friends: he points animal control the wrong way.',
 q:[{n:'TAG',k:'tag',num:1,xp:40,ask:['Let\'s play tag! I chase, you... let me catch you.','Just once! I will be gentle!'],done:['I CAUGHT YOU!','You are so soft. You are the softest friend.']},
  {n:'KITE STRING',k:'give',it:'string',num:3,xp:60,ask:['I am making a kite. I need string. Three pieces.','The last kite went in a tree. The tree kept it.'],done:['String! Now it can fly!','When it flies I am gonna tell it your name.']},
  {n:'THE KITE',k:'find',it:'q_kite',at:'shelter',xp:110,deco:'chalk',ask:['The kite flew! It flew so good.','Then it flew to Grove Park. By the shelter. It is still there.','Can you get it? Kitty please?'],done:['MY KITE!','You are the best friend I ever had. Even better than my fish.','I drew you on the sidewalk. In chalk. It is at your house now.']}],
 fav:[['band',2],['string',2],['cap',3]],favAsk:'Can I have {n} {i}? For a fort!',favDone:'The fort is getting SO big.'},
ELDER:{n:'THE ELDER',c:'#c8a8f8',tag:'REMEMBERS EVERYTHING',spd:20,home:'across',
 days:[[[0,'home','porch'],[270,'home','inside']],[[0,'home','porch'],[270,'home','inside']]],
 intro:['Well, look who it is. Come up on the porch. I do not bite.','I have lived on this street longer than the streetlights.','I have seen a lot of cats come and go on this street. You have a good face.'],
 idle:['This whole street was a cow field when I was a girl. The cows were nicer.','Old promises keep a street together. Feeding cats is one of them.','That Marcus. Hated everything since he was nine.','Every cat on this street came back changed. Mostly wiser. Some just rounder.','The night belongs to the raccoons. The porch belongs to us.','When the streetlight flickers, that is my husband saying hello. I am old. Let me have it.'],
 feed:'There is a bowl on the porch. There is always a bowl on the porch.',perk:'Close friends: her porch is a sanctuary. Heat cools fast there.',
 q:[{n:'A FEATHER',k:'give',it:'feather',num:1,xp:40,ask:['Bring me a feather, would you?','I like to know the birds are still out there.','My husband brought me one every spring. Never the bird. Just the feather.'],done:['Oh. Oh, that is a good one.','Just like he used to. You will do, little one.']},
  {n:'THE JINGLE',k:'give',it:'tag',num:1,xp:80,ask:['My husband\'s keys had a little brass tag. It jingled when he came home.','Bring me a tag like it. Any tag. I would like to hear that sound again.'],done:['(jingle)','...','There it is. Thank you, dear. Sit a while.']},
  {n:'THE BROOCH',k:'find',it:'q_collar',at:'upcreek',xp:200,deco:'rocker',ask:['My brooch. I lost it by the creek the summer I met my husband.','Up the creek in Grove Park, past where the geese sleep. I could never walk that far.','It is old and brass and it does not matter. It matters. Would you look?'],done:['...','That is it. That is my brooch.','Sixty years in that creek and it still shines. Like him.','Here. I had a little brass tag made for you. For a collar. And take my old rocker, I never sit in it anyway.','(THE OLD BRASS collar is on the cat screen now. So is her rocker, for your yard.)']}],
 fav:[['feather',2],['tag',1],['yarn',1]],favAsk:'If you are passing, {n} {i} would make an old woman happy.',favDone:'Bless you. Sit a minute.'},
/* down south, past the highway */
POINTS:{n:'POINTS',c:'#ff9a3a',tag:'KEEPS SCORE',spd:40,home:'gas',
 days:[[[0,'school','ref'],[110,'gas','score'],[230,'home','porch']],[[0,'underpass','shoot'],[40,'school','ref'],[110,'underpass','shoot'],[190,'school','ref'],[260,'home','porch']]],
 intro:['Whoa. A cat. Plus two.','I am Points. I keep score. Of everything. Somebody has to.','I used to be in a fighting game. Eighth fighter. Point Blank was my move. Then they put MARCUS in my spot.'],
 idle:['Plus two.','Minus one. You stepped in that.','Point. Blank. That was MY move.','Marcus. MARCUS. A plumber. In my slot.','That bus? Plus three. Right on time.','I am up four thousand on the day. Against who? Everybody.','Keep your elbow in. Your paw. Whatever.','Recess is the only fair game left in this town.'],
 feed:'Here. Gas station nachos. Plus ten. For you.',perk:'Close friends: TIMEOUT. He blows the whistle and the cars near you stop.',
 q:[{n:'PEST CONTROL',k:'kill',foe:'rat',num:3,near:'gas',xp:70,ask:['The gas station. Out back. Rats in the dumpster.','Every rat is minus five for the station.','Three of them. Chase them out of there. Plus fifteen for you.'],done:['Three rats! PLUS FIFTEEN.','The guy behind the counter gave me a free coffee. Plus one for me.']},
  {n:'RECESS',k:'recess',num:3,xp:100,ask:['I ref recess up at the school. Kickball. Very serious.','The kids keep asking me: is there a cat. There is never a cat.','Go up there when the bell rings. Let three of them pet you. Big points.'],done:['THREE kids. They talked about you all afternoon.','Nobody looked at the kickball. I did not even call the score.','Best recess on record. I keep the record.']},
  {n:'THE WHISTLE',k:'find',it:'q_whistle',at:'underpass',xp:170,deco:'scoreboard',ask:['My lucky whistle. Orange. I lost it up by the overpass.','I practice over there. Where nobody keeps score of me.','It is the whistle from the fighting game days. Bring it back?'],done:['My WHISTLE. *FWEEEET*','That is the sound of a fair game.','You get the scoreboard. For your yard. It says HOME and AWAY and you are always winning.']}],
 fav:[['coin',2],['marble',3],['cap',4]],favAsk:'Need {n} {i}. For the scorekeeping. Do not ask how.',favDone:'Plus twenty. Fair is fair.'},
THORNBACK:{n:'OLD THORNBACK',c:'#8ac070',tag:'SLEEPS LIKE A BOULDER',spd:5,turtle:1,nohouse:1,home:'river',
 days:[[[0,'home','porch']],[[0,'home','porch']]],
 intro:['(A rock on the riverbank. The rock has a face.)','...','...Mm. Mmmm. A cat.','Your Will came down here once. Looking for a sun shard. A whole crowd of sprouts climbing on me to wake me up.','You are only one cat. You will do. I am Thornback. The river is mine. Mostly I sleep on it.'],
 idle:['...zzz...','Mm. Still here.','The river says hello. It says it slowly.','A hundred winters on this bank. The highway is new. Fifty winters. New.','The raccoons dig. I do not like the raccoons.','Will and Erin grew a whole garden once, they say. Sprouts everywhere. I slept through it.','Slow down, little cat. The river is not going anywhere.'],
 feed:'There is a fish on the rock. I was saving it. For years. Take it.',perk:'Close friends: the bank is his. Near him, animals leave you be and heat cools fast.',
 q:[{n:'THE LITTER',k:'litter',num:4,xp:70,ask:['Mm. People throw things in my river.','Cans. Bags. Four of them on the bank, upstream and down.','Walk over them. Push them out. I would, but it would take me until spring.'],done:['...The water tastes like water again.','Mm. Thank you. That will last me a hundred years.']},
  {n:'THE NESTS',k:'kill',foe:'raccoon',num:2,near:'river',xp:120,ask:['The raccoons. They dig up the nests on my bank.','Not my nests. The ducks. It is a bank. It is for everybody.','Two of them. Chase them off. Gently. Or not gently.'],done:['The ducks are back.','I watched it all. Slowly. It was very exciting. I almost woke up.']},
  {n:'THE SUN SHARD',k:'find',it:'q_shard',at:'downriver',xp:200,deco:'shard',ask:['Will took one sun shard home. There were two. I kept the other one.','Then I slept, and the river carried it off. Downstream, past the bend.','It glows. Even a cat can find a thing that glows.'],done:['...There it is. Still warm.','It kept the dark off this bank for fifty winters.','You keep it now. Put it in your yard. It will keep the dark off you too.']}],
 fav:[['acorn',2],['feather',2],['marble',1]],favAsk:'Mm. {n} {i}. For the bank. No hurry. Ever.',favDone:'Mm. Good. Now I sleep.'},};
/* the Waterworks ring (waterworks.js), here because the houses are picked at load */
const WWR=28,WWW=11;
/* they talk to each other: [a, b, what a says, what b says] */
const NBPAIRS=[['GASGUY','CORBIN','Two stars.','Can I get a kiss though?'],['CORBIN','MAMA','Can I get a kiss?','NOT near the baby, Corbin.'],['BOTTIE','GASGUY','bzzt. Rate my stream.','One star. The audio.'],
 ['SCOUT','RANGER','Field note: you patrolled the creek twice.','It whispered once. Write that down.'],['PIP','ELDER','Tell the cow field story again!','Again? Sit down, then.'],['BOTTIE','SCOUT','bzzt. Can I film the owl?','NO flash photography!'],
 ['MAMA','ELDER','She is finally asleep.','Then you sit too, dear.'],['PIP','RANGER','Ranger! Can I come on patrol?','Mark your turns, kid.'],['PIP','BOTTIE','Robot! Do a rap!','bzzt. Pip. Pip. Hip. Hop. CLANK.'],
 ['CORBIN','ELDER','Can I get a kiss?','On the cheek, you sweet boy.'],['GASGUY','RANGER','Your park. Two stars.','Your face. Same.'],['SCOUT','MAMA','Field note: Bean is awake.','Bean is ALWAYS awake.'],
 ['BOTTIE','CORBIN','bzzt. Say something for the feed.','Can I get a kiss, internet?'],['GASGUY','MAMA','That stroller. Two stars. Squeaky wheel.','I KNOW about the wheel.'],
 ['POINTS','THORNBACK','Plus two for the turtle.','...Mm.'],['POINTS','PIP','Pip! Kickball! You are on red!','I am ALWAYS on red!'],['POINTS','GASGUY','Plus two.','Two stars.']];
for(const id in NBS)WHO[id]={n:NBS[id].n,c:NBS[id].c};
/* chores: what they do at home on the days they are not on the porch. fx is what you see; some of them are good for a cat */
const CHORES={GASGUY:{n:'WASHING HIS CAR',fx:'water',spray:1,line:'Two stars. For the car. It is a good car.',hi:'Hey. Do not walk behind me. The hose has no opinions.'},
 CORBIN:{n:'GUITAR ON THE PORCH',fx:'notes',heal:12,line:'This one is called Can I Get A Kiss. It is a love song.',hi:'Can I get a... can I get an audience?'},
 MAMA:{n:'ROCKING BEAN',fx:'zzz',heal:15,line:'She is asleep. Do not move. Do not breathe. Good kitty.',hi:'Shhh. Rocking. Rocking.'},
 BOTTIE:{n:'CHARGING',fx:'spark',line:'bzzt. 12 percent. Do not unplug me, gang.',hi:'bzzt. Low power mode. Still filming.'},
 RANGER:{n:'GRILLING',fx:'smoke',gift:'wing',line:'Here. One for the cat. I always share the grill too.',hi:'Smell that? Do not tell Marcus.'},
 SCOUT:{n:'STARGAZING',fx:'scope',line:'Field note: that one is Orion. Probably. Science marches on.',hi:'Look up! No, up. Cats never look up.'},
 PIP:{n:'CHALK DRAWING',fx:'chalk',heal:8,line:'I am drawing you! You have six legs in it. You look great.',hi:'Hold still! I am drawing you!'},
 ELDER:{n:'WATERING HER GARDEN',fx:'water',gift:'tuna',line:'There is a dish of tuna by the roses. There is always a dish.',hi:'Mind the roses, dear.'},
 POINTS:{n:'SHOOTING FREE THROWS',fx:'ball',heal:10,line:'Nothing but net. Plus one. You are my witness.',hi:'Watch this. Watch. ...Minus one.'},
 THORNBACK:{n:'SUNNING ON A ROCK',fx:'zzz',heal:20,line:'Mm. Sit in the sun with me. Nothing happens. It is wonderful.',hi:'...zzz...'}};
/* on alternating days half of them do their chore instead of sitting on the porch */
(()=>{let i=0;for(const id in NBS){const d=NBS[id].days[i%2];for(const st of d)if(st[1]==='home'&&st[2]==='porch'){st[2]='chore';break}i++}
 for(const st of NBS.ELDER.days[1])if(st[2]==='porch'){st[2]='chore';break}
 NBS.SCOUT.days.forEach(d=>{for(const st of d)if(st[0]>=270&&st[1]==='home')st[2]='chore'})})();

/* ---------------- save ---------------- */
const nbS=id=>{const N=SV.nb||(SV.nb={});return N[id]||(N[id]={rel:0,q:0,given:false,prog:0,met:false,mk:0,has:0,fav:null})};
const nbQ=id=>{const s=nbS(id),Q=NBS[id].q;return s.q<Q.length?Q[s.q]:null};
const nbLv=id=>Math.floor(nbS(id).rel);
function nbUnlocks(){if(SV.nb&&SV.nb.ELDER&&SV.nb.ELDER.q>=3&&!COLLARS.some(c=>c[0]==='OLD BRASS'))COLLARS.push(['OLD BRASS','#c8a040'])}
function nbRel(id,d,quiet){const s=nbS(id),lv0=Math.floor(s.rel);s.rel=clamp(s.rel+d,0,5);const lv=Math.floor(s.rel);
 if(!quiet&&lv>lv0){const P=NBS[id],what=lv===2?'FRIENDS: '+P.n+' WILL NOT REPORT YOU':lv===3?'GOOD FRIENDS: '+P.n+' WILL FEED YOU ONCE A TRIP':lv===4?'CLOSE FRIENDS: '+P.perk.replace('Close friends: ',''):lv===5?P.n+' WOULD DO ANYTHING FOR YOU':P.n+' LIKES YOU';say(what,3.6,P.c);snd(660,.1,990,'triangle',.04)}
 if(!quiet&&d<0&&lv<lv0)say(NBS[id].n+' LIKES YOU LESS',2.2,'#ff8a7a')}

/* ---------------- where things are ---------------- */
function nbWalkable(M,x,y){const G=M.wG,cw=M.wcw,ok=M.walk;if(!ok)return[x,y];for(let r=0;r<420;r+=G)for(let a=0;a<(r?16:1);a++){const X=x+Math.cos(a/16*6.283)*r,Y=y+Math.sin(a/16*6.283)*r,cx=(X/G)|0,cy=(Y/G)|0;if(cx>=0&&cy>=0&&cx<cw&&cy<M.wch&&ok[cy*cw+cx]&&!mapBlocked(M,X,Y,5))return[X,Y]}return[x,y]}
function nbPlaces(M){if(M.nbP)return M.nbP;const W=(x,y)=>nbWalkable(M,x,y),pc=(px,py)=>W(px*MU,(py+NY)*MU),S=M.spots,pond=M.cont.find(c=>c.kind==='pond');
 const pg=M.pg||[],nearPG=p=>pg.length?pg.reduce((a,b)=>Math.hypot(a[0]-p[0],a[1]-p[1])<Math.hypot(b[0]-p[0],b[1]-p[1])?a:b):p;
 const cul=M.ext.find(e=>e.n==='THE CULVERT')||{x:S.parkE[0],y:S.parkE[1]+200};let sh=S.parkE;if(typeof OSMDATA!=='undefined'&&OSMDATA.shelters[0]){const s=OSMDATA.shelters[0];sh=[(s[0]+s[2]/2)*MU,(s[1]+s[3]+12)*MU]}
 let up=pond?[pond.x,pond.y-200]:S.parkE;if(typeof OSMDATA!=='undefined'){let bd=0;for(const st of OSMDATA.streams)for(let i=0;i<st.length;i+=2){const x=st[i]*MU,y=st[i+1]*MU;if(x<0||y<0||x>M.w||y>M.h)continue;const d=Math.hypot(x-M.home.x,y-M.home.y);if(d>bd&&d<2600&&Math.abs(x-(pond?pond.x:x))<900){bd=d;up=[x,y]}}}
 M.nbP={plaza:pc(772,100),thrift:W(S.thrift[0],S.thrift[1]+20),drive:pc(70,330),parkE:W(S.parkE[0],S.parkE[1]),parkW:W(S.parkW[0],S.parkW[1]),creek:pond?W(pond.x+30,pond.y+20):W(S.parkE[0],S.parkE[1]),
  playW:W(...nearPG(S.parkW)),playE:W(...nearPG(S.parkE)),shelter:W(sh[0],sh[1]),culvert:W(cul.x-20,cul.y-30),king:W(S.king[0]-30,S.king[1]+10),upcreek:W(up[0]+14,up[1])};Object.assign(M.nbP,southPlaces(M));return M.nbP}
/* the houses: each picked once, the same every time */
function nbHomes(M){if(M.nbH)return M.nbH;const P=nbPlaces(M),used=new Set([M.homeH,M.marH]),H=(M.H||[]).filter(h=>h.kind==='house'&&!used.has(h)),out={};
 const door=h=>{const d=[[0,1],[0,-1],[1,0],[-1,0]][h.face||0],fd=(h.face||0)<2?h.h:h.w;return nbWalkable(M,h.x+h.w/2+d[0]*(fd/2+10),h.y+h.h/2+d[1]*(fd/2+10))};
 const near=(x,y,skip)=>{let b=null,bd=1e9;for(const h of H){if(used.has(h))continue;const d=Math.hypot(h.x+h.w/2-x,h.y+h.h/2-y);if(d<bd&&d>(skip||0)){bd=d;b=h}}return b};
 const hx=M.home.x,hy=M.home.y,want={ELDER:()=>near(hx,hy+70),MAMA:()=>near(hx+260,hy,140),PIP:()=>near(...P.parkW),SCOUT:()=>near(...P.parkE),RANGER:()=>near(...P.creek),GASGUY:()=>near(...P.drive),CORBIN:()=>near(...P.plaza),BOTTIE:()=>near(...P.thrift),POINTS:()=>near(...P.gas)};
 for(const id in want){const h=want[id]();if(!h)continue;used.add(h);out[id]={h,door:door(h),cx:h.x+h.w/2,cy:h.y+h.h/2}}
 /* Thornback has no house: his hollow on the riverbank, looking out at the water */
 if(P.river&&P.riverW){const[x,y]=P.river;out.THORNBACK={h:{x:x-1,y:y-1,w:2,h:2,face:0,hollow:1},door:[x,y],cx:x*2-P.riverW[0],cy:y*2-P.riverW[1]}}
 /* Marcus: out back at the Waterworks */
 {const W=wwSite(M);if(W&&M.marH)out.MARCUS={h:M.marH,door:nbWalkable(M,W.x-WWR-14,W.y-12),cx:W.x,cy:W.y}}return M.nbH=out}

/* ---------------- getting about: the sidewalks ---------------- */
function nbEdgeNear(x,y){let b=null,bd=1e9;for(const E of NETW.edges){const bx=Math.min(E.p[0][0],E.p[E.p.length-1][0])-E.len,bX=Math.max(E.p[0][0],E.p[E.p.length-1][0])+E.len;if(x<bx-300||x>bX+300)continue;for(let s=0;s<=E.len;s+=14){const q=edgeAt(E,s),d=Math.hypot(q[0]-x,q[1]-y);if(d<bd){bd=d;b={E,s}}}}return b}
/* points along a street from s0 to s1, kept to the right-hand sidewalk */
function nbAlong(E,s0,s1,out){const n=Math.max(1,Math.ceil(Math.abs(s1-s0)/24)),dir=s1>=s0?1:-1,off=E.hw+8;for(let i=1;i<=n;i++){const s=s0+(s1-s0)*i/n,q=edgeAt(E,s),tx=q[2]*dir,ty=q[3]*dir;out.push([q[0]-ty*off,q[1]+tx*off])}}
function nbPath(x0,y0,x1,y1){const a=nbEdgeNear(x0,y0),b=nbEdgeNear(x1,y1),pts=[];if(!a||!b||Math.hypot(x1-x0,y1-y0)<90)return[[x1,y1]];
 if(a.E===b.E)nbAlong(a.E,a.s,b.s,pts);
 else{const Da=netDistTo(b.E.a),Db=netDistTo(b.E.b),cost=n=>Math.min(Da[n]+b.s,Db[n]+b.E.len-b.s);
  const n0=a.s+cost(a.E.a)<=a.E.len-a.s+cost(a.E.b)?a.E.a:a.E.b;nbAlong(a.E,a.s,n0===a.E.a?0:a.E.len,pts);
  const nT=Da[n0]+b.s<=Db[n0]+b.E.len-b.s?b.E.a:b.E.b,D=netDistTo(nT);let cur=n0;
  for(let k=0;k<80&&cur!==nT;k++){const N=NETW.nodes[cur];let pe=-1,pc=1e12;for(const ei of N.e){const E=NETW.edges[ei],o=otherEnd(E,cur),c=E.len+D[o];if(c<pc){pc=c;pe=ei}}if(pe<0||!isFinite(pc))break;const E=NETW.edges[pe];
   if(E.a===cur)nbAlong(E,0,E.len,pts);else nbAlong(E,E.len,0,pts);cur=otherEnd(E,cur)}
  nbAlong(b.E,nT===b.E.a?0:b.E.len,b.s,pts)}
 pts.push([x1,y1]);return pts}

/* ---------------- the day ---------------- */
function nbStart(){const M=RUN.M;RUN.npcs=[];RUN.nbTalk=null;RUN.nbChat=0;RUN.nbMk=[];if(!M.gen||!NETW.edges.length)return;nbUnlocks();
 nbPlaces(M);const Hs=nbHomes(M),day=(SV.stats.trips||0)%2;
 for(const id in NBS){const B=NBS[id],h=Hs[id];if(!h)continue;const n={id,B,h,x:h.door[0],y:h.door[1],yaw:0,path:null,pi:0,plan:RUN.today==='storm'?[[0,'home','porch']]:RUN.today==='pool'?[[0,'ww','party']]:B.days[day],step:-1,act:'porch',at:h.door,t:0,talkT:0,say:0,tripHi:false,fed:false,stuck:0,quiet:0,cool:R(3,9),seed:Math.random()};
  RUN.npcs.push(n);nbPlan(n,true)}
 /* quest things waiting out there */
 for(const id in NBS){const q=nbQ(id),s=nbS(id);if(q&&s.given&&q.k==='find'&&!s.has)nbDropQ(q)}
 nbMarkers();southStart()}
const nbSpotOf=(n,place)=>{const P=nbPlaces(RUN.M);if(place==='home')return n.h.door;if(place==='loop'){const a=Math.random()*6.283;return nbWalkable(RUN.M,n.h.door[0]+Math.cos(a)*260,n.h.door[1]+Math.sin(a)*260)}if(place==='route')return null;return P[place]||n.h.door};
function nbPlan(n,snap){const t=RUN.t;let k=0;for(let i=0;i<n.plan.length;i++)if(t>=n.plan[i][0])k=i;if(k===n.step&&!snap)return;n.step=k;const[,place,act]=n.plan[k];n.act=act;
 if(act==='deliver'){nbNextDelivery(n,snap);return}
 const p=nbSpotOf(n,place);n.at=[p[0]+R(-12,12),p[1]+R(-12,12)];n.at=nbWalkable(RUN.M,n.at[0],n.at[1]);
 if(snap){n.x=n.at[0];n.y=n.at[1];n.path=null}else{n.path=nbPath(n.x,n.y,n.at[0],n.at[1]);n.pi=0}}
/* Bottie: house to house, near wherever the cat is, leaving packages */
function nbNextDelivery(n,snap){const H=(RUN.M.H||[]).filter(h=>h.kind==='house'&&Math.hypot(h.x-C.x,h.y-C.y)<650&&Math.hypot(h.x-n.x,h.y-n.y)>150);
 const h=H.length?H[(Math.random()*H.length)|0]:n.h.h,d=[[0,1],[0,-1],[1,0],[-1,0]][h.face||0],fd=(h.face||0)<2?h.h:h.w;
 n.at=nbWalkable(RUN.M,h.x+h.w/2+d[0]*(fd/2+12),h.y+h.h/2+d[1]*(fd/2+12));if(snap){n.x=n.at[0];n.y=n.at[1];n.path=null}else{n.path=nbPath(n.x,n.y,n.at[0],n.at[1]);n.pi=0}n.drop=true}
function nbDropQ(q){const p=nbPlaces(RUN.M)[q.at];if(!p)return;if(RUN.drops.some(d=>d.it===q.it))return;RUN.drops.push({it:q.it,x:p[0],y:p[1],t:9,q:1})}
/* Ranger's trail markers, while that ask is out */
function nbMarkers(){RUN.nbMk=[];const P=nbPlaces(RUN.M);{const q=nbQ('RANGER'),s=nbS('RANGER');if(q&&q.k==='visit'&&s.given)
 [P.parkW,P.parkE,P.creek].forEach((p,i)=>{if(!(s.mk&(1<<i))){const o=nbWalkable(RUN.M,p[0]+40,p[1]-30);RUN.nbMk.push({who:'RANGER',i,x:o[0],y:o[1]})}})}
 {const q=nbQ('THORNBACK'),s=nbS('THORNBACK');if(q&&q.k==='litter'&&s.given)(P.litter||[]).forEach((p,i)=>{if(!(s.mk&(1<<i)))RUN.nbMk.push({who:'THORNBACK',i,x:p[0],y:p[1],litter:1})})}}

function nbUpdate(dt){if(!RUN.npcs)return;const lv=heatLv();
 for(const n of RUN.npcs)withNearest(n.x,n.y,()=>{nbPlan(n);n.t+=dt;if(n.talkT>0)n.talkT-=dt;if(n.cool>0)n.cool-=dt;const dc=Math.hypot(C.x-n.x,C.y-n.y),B=n.B,talking=RUN.nbTalk&&RUN.nbTalk.n===n;
  if(n.act==='inside'&&!n.path){n.hidden=true;return}n.hidden=false;
  /* walking somewhere: follow the sidewalk points */
  if(n.path&&!talking){const p=n.path[n.pi],far=dc>900,sp=B.spd*1.6*(n.act==='deliver'?1:1)*(lv>=4&&!far?1.1:1);
   if(far){const dx=p[0]-n.x,dy=p[1]-n.y,d=Math.hypot(dx,dy),k=Math.min(d,sp*dt);if(d>.01){n.x+=dx/d*k;n.y+=dy/d*k;n.yaw=Math.atan2(dx,dy)}if(d<6)n.pi++}
   else{const ox=n.x,oy=n.y,d=walkTo(n,p[0],p[1],sp,dt);if(d<7)n.pi++;n.stuck=Math.hypot(n.x-ox,n.y-oy)<sp*dt*.2?n.stuck+dt:0;if(n.stuck>2.5){n.pi++;n.stuck=0;if(n.pi<n.path.length&&dc>260){n.x=n.path[n.pi][0];n.y=n.path[n.pi][1]}}}
   if(n.pi>=n.path.length){n.path=null;if(n.act==='inside')n.hidden=true;if(n.drop){n.drop=false;nbDeliver(n)}}}
  else if(!talking)nbAct(n,dt,dc);
  if(talking||dc<40&&!n.path)n.yaw+=wrapA(Math.atan2(C.x-n.x,C.y-n.y)-n.yaw)*Math.min(1,dt*5);
  /* hello, from a distance */
  if(C.house===n.id&&!n.ownSeen&&dc<120&&!C.down){n.ownSeen=true;nbSay(n,'THERE is my '+(C.look?C.look.name:'cat')+'!')}
  if(!n.hi&&dc<120&&!C.down&&n.cool<=0&&!talking){n.cool=R(9,16);nbSay(n,nbS(n.id).met?B.idle[(Math.random()*B.idle.length)|0]:(n.id==='CORBIN'?'Can I get a kiss?':B.intro[0]))}
  nbPerks(n,dt,dc,lv)});
 /* quest bits that are about where you are */
 nbQuestTick(dt);southUpdate(dt);
 /* the neighbors talk to each other */
 RUN.nbChat-=dt;if(RUN.nbChat<=0){RUN.nbChat=4;for(const[a,b,la,lb]of NBPAIRS){const A=RUN.npcs.find(n=>n.id===a),Bn=RUN.npcs.find(n=>n.id===b);if(!A||!Bn||A.hidden||Bn.hidden)continue;
   if(Math.hypot(A.x-Bn.x,A.y-Bn.y)<70&&Math.hypot(A.x-C.x,A.y-C.y)<330&&!(A.pair>RUN.t)){A.pair=Bn.pair=RUN.t+40;nbSay(A,la);setTimeout(()=>{if(RUN&&RUN.npcs)nbSay(Bn,lb)},1600);break}}}
 /* the talk box ticks over by itself, or with A */
 const T=RUN.nbTalk;if(T){T.t+=dt;if(T.t>3.2){T.t=0;T.ix++;if(T.ix<T.lines.length)nbVoice(T.n,T.lines[T.ix])}if(T.ix>=T.lines.length||Math.hypot(C.x-T.n.x,C.y-T.n.y)>70||C.down){if(T.after)T.after();RUN.nbTalk=null}}}
function nbSay(n,s){n.talkT=1.6;if(Math.hypot(n.x-C.x,n.y-C.y)<340)ftxt(n.x,n.y-6,s,n.B.c)}
/* what they do once they are there */
function nbAct(n,dt,dc){const a=n.act,B=n.B;n.wT=(n.wT||0)-dt;
 const wander=(r,sp)=>{if(!n.wp||n.wT<=0||Math.hypot(n.wp[0]-n.x,n.wp[1]-n.y)<5){n.wT=R(2.5,6);const o=nbWalkable(RUN.M,n.at[0]+R(-r,r),n.at[1]+R(-r,r));n.wp=Math.hypot(o[0]-n.at[0],o[1]-n.at[1])<r*1.6?o:n.at}if(n.wp)walkTo(n,n.wp[0],n.wp[1],sp,dt)};
 if(a==='porch'){if(Math.hypot(n.x-n.at[0],n.y-n.at[1])>4)walkTo(n,n.at[0],n.at[1],B.spd,dt);else n.yaw+=wrapA(Math.atan2(n.at[0]-n.h.cx,n.at[1]-n.h.cy)-n.yaw)*Math.min(1,dt*2)}
 else if(a==='patrol')wander(110,B.spd*.8);
 else if(a==='stroll')wander(150,B.spd);
 else if(a==='play'){if(nbS('PIP').given&&nbQ('PIP')&&nbQ('PIP').k==='tag'&&dc<150&&!C.up&&!C.down){walkTo(n,C.x,C.y,58,dt);if(dc<10&&C.inv<=0&&!(C.held>0)){C.held=1.6;nbSay(n,'TAG!')}}else wander(55,B.spd*1.3)}
 else if(a==='watch'){let b=null,bd=200;for(const e of RUN.foes){if(e.dead)continue;const d=Math.hypot(e.x-n.x,e.y-n.y);if(d<bd){bd=d;b=e}}if(b)n.yaw+=wrapA(Math.atan2(b.x-n.x,b.y-n.y)-n.yaw)*Math.min(1,dt*2);else wander(40,B.spd*.6)}
 else if(a==='rate'){wander(30,B.spd*.5);if(n.cool<=0&&dc<300){const v=RUN.vehs.find(v=>Math.hypot(v.x-n.x,v.y-n.y)<120);if(v){n.cool=R(6,10);nbSay(n,['Two stars.','Would not recommend.','One star. Did not signal.','Three stars. Nice rims.'][(Math.random()*4)|0])}}}
 else if(a==='kiss'){wander(70,B.spd);if(n.cool<=0&&dc<300){const p=RUN.peds.find(p=>!p.gone&&p.type!=='catcher'&&Math.hypot(p.x-n.x,p.y-n.y)<90);if(p){n.cool=R(7,12);nbSay(n,'Can I get a kiss?');setTimeout(()=>{if(RUN&&RUN.peds&&!p.gone)pedSay(p,['NO, CORBIN.','Who ARE you?','...Maybe later.','Not today, Corbin.'][(Math.random()*4)|0])},1400)}}}
 else if(a==='deliver'){nbNextDelivery(n,false)}
 else if(a==='ref'||a==='score'||a==='shoot')southAct(n,dt,dc,wander);
 else if(a==='build'||a==='party')wwAct(n,dt,dc,wander);
 else if(a==='chore'){const K=CHORES[n.id];if(Math.hypot(n.x-n.at[0],n.y-n.at[1])>4)walkTo(n,n.at[0],n.at[1],B.spd,dt);else n.yaw+=wrapA(Math.atan2(n.at[0]-n.h.cx,n.at[1]-n.h.cy)-n.yaw+(K.fx==='water'?1.2:0))*Math.min(1,dt*2);
  if(K&&K.spray&&dc<38&&!C.up&&!(C.wet>6)){C.wet=12;ftxt(C.x,C.y,'SPLASH','#9ad8ff');if(n.cool<=0){n.cool=6;nbSay(n,'OH. SORRY. Two stars for me.')}}
  if(K&&n.cool<=0&&dc<140){n.cool=R(8,13);nbSay(n,K.hi)}}}
/* Bottie arrives at a porch: drops a package. Before you are friends, he also takes any package lying about */
function nbDeliver(n){const fr=nbLv('BOTTIE')>=3;RUN.cont.push({kind:'pkg',x:n.x+R(-6,6),y:n.y+R(-6,6),ry:0,id:'bt'+Math.random().toString(36).slice(2,7)});
 if(Math.hypot(n.x-C.x,n.y-C.y)<340)nbSay(n,fr?'bzzt. Delivered. That one is for you, gang.':'bzzt. DELIVERED.');
 if(!fr)for(const c of RUN.M.cont.concat(RUN.cont)){if(c.kind!=='pkg'||RUN.looted[c.id]||String(c.id).startsWith('bt'))continue;if(Math.hypot(c.x-n.x,c.y-n.y)<90){RUN.looted[c.id]=1;if(Math.hypot(n.x-C.x,n.y-C.y)<340)ftxt(c.x,c.y,'THE FEED TAKES ITS CUT','#40a0ff');break}}}
/* friendship does things */
function nbPerks(n,dt,dc,lv){const L=nbLv(n.id);if(L<4||n.hidden)return;n.pk=(n.pk||0)-dt;
 if((n.id==='GASGUY'||n.id==='CORBIN')&&n.pk<=0){const o=RUN.peds.find(p=>(p.type==='catcher')&&!p.home&&!(p.stunT>0)&&Math.hypot(p.x-n.x,p.y-n.y)<90);if(o){n.pk=12;o.stunT=3.5;nbSay(n,n.id==='CORBIN'?'Officer! Can I get a kiss?':'That cat? Never seen it. Two stars, this street.');pedSay(o,'...WHAT?')}}
 if(n.id==='PIP'&&n.pk<=0&&lv>=1&&dc<150&&RUN.heatSeen){n.pk=15;const a=Math.atan2(n.y-C.y,n.x-C.x);RUN.heatSeen={x:C.x+Math.cos(a)*420,y:C.y+Math.sin(a)*420};nbSay(n,'IT WENT THAT WAY!');RUN.heatUnseen=Math.max(RUN.heatUnseen,3)}
 if(n.id==='RANGER')for(const e of RUN.foes){if(e.dead||(e.kind!=='coyote'&&e.kind!=='dog'))continue;if(Math.hypot(e.x-n.x,e.y-n.y)<140&&!(e.flee>0)){e.flee=3;e.al=false;e.aw=0;if(n.pk<=0){n.pk=8;nbSay(n,'GO ON. GIT.')}}}
 if(n.id==='BOTTIE'&&n.pk<=0&&lv>=1){const v=RUN.vehs.find(v=>v.hunt&&Math.hypot(v.x-C.x,v.y-C.y)<520);if(v){n.pk=14;say('BOTTIE: bzzt. VAN INCOMING. '+Math.round(Math.hypot(v.x-C.x,v.y-C.y)/100)+' BLOCKS.',2.4,'#40a0ff')}}
 if(n.id==='ELDER'&&dc<34&&lv>=1){RUN.heatUnseen+=dt*3}
 southPerks(n,dt,dc,lv)}
/* hurt near Mama when she likes you: MOM VOICE */
function nbMomVoice(){const m=RUN.npcs&&RUN.npcs.find(n=>n.id==='MAMA'&&!n.hidden);if(!m||nbLv('MAMA')<4||Math.hypot(m.x-C.x,m.y-C.y)>160||m.mv>RUN.t)return;m.mv=RUN.t+25;
 nbSay(m,'HEY! INSIDE VOICES!');RUN.rings.push({x:m.x,y:m.y,r:160,t:.5,c:'#e87888'});noise(.5,.4,900);for(const e of RUN.foes){if(e.dead||FOES[e.kind].boss)continue;if(Math.hypot(e.x-m.x,e.y-m.y)<170){e.flee=4;e.al=false;e.aw=0;e.stun=Math.max(e.stun||0,.6)}}}

/* ---------------- the asks ---------------- */
function nbQuestTick(dt){
 /* Mama: walking with the stroller, quietly */
 {const q=nbQ('MAMA'),s=nbS('MAMA'),m=RUN.npcs.find(n=>n.id==='MAMA');if(q&&s.given&&q.k==='quiet'&&m&&s.prog<q.num){const close=Math.hypot(m.x-C.x,m.y-C.y)<55&&!m.hidden;
   if(close&&(C.swing>0||C.hissA>0)){if(s.prog>2)nbSay(m,'SHHH! Inside voices!');s.prog=0}else if(close){const p0=Math.floor(s.prog);s.prog=Math.min(q.num,s.prog+dt);if(Math.floor(s.prog)!==p0&&Math.floor(s.prog)%5===0)ftxt(m.x,m.y,s.prog>=q.num?'zzz... (SHE IS ASLEEP. TELL MAMA)':'zzz','#e87888')}}}
 /* Pip: tag */
 {const q=nbQ('PIP'),s=nbS('PIP'),p=RUN.npcs.find(n=>n.id==='PIP');if(q&&s.given&&q.k==='tag'&&p&&C.held>0&&Math.hypot(p.x-C.x,p.y-C.y)<20&&s.prog<1){s.prog=1}}
 /* Ranger's markers */
 for(const k of RUN.nbMk||[]){if(Math.hypot(k.x-C.x,k.y-C.y)<16){const s=nbS(k.who),N=k.who==='RANGER'?3:4;s.mk|=1<<k.i;s.prog=[0,1,2,3].filter(i=>s.mk&(1<<i)).length;k.done=true;ftxt(k.x,k.y,(k.litter?'OUT OF THE RIVER ':'MARKED ')+s.prog+'/'+N,k.litter?'#8ac070':'#f8a070');snd(700,.08,1000,'triangle',.04)}}
 RUN.nbMk=(RUN.nbMk||[]).filter(k=>!k.done)}
/* something was chased off: kills count for whoever asked, study/film count if they were watching */
function nbKill(e){if(!RUN.npcs)return;for(const id in NBS){const q=nbQ(id),s=nbS(id);if(!q||!s.given||s.prog>=q.num)continue;
 if(q.k==='kill'&&q.foe===e.kind&&(!q.near||Math.hypot(e.x-nbPlaces(RUN.M)[q.near][0],e.y-nbPlaces(RUN.M)[q.near][1])<700))s.prog++;
 else if(q.k==='study'||q.k==='film'){const n=RUN.npcs.find(n=>n.id===id);if(n&&!n.hidden&&Math.hypot(n.x-e.x,n.y-e.y)<190){s.prog++;nbSay(n,q.k==='film'?'bzzt. RECORDING. '+s.prog+'/'+q.num:'Field note '+s.prog+'/'+q.num+'!')}}}}
function nbFound(it){for(const id in NBS){const q=nbQ(id);if(q&&q.k==='find'&&q.it===it){nbS(id).has=1;nbS(id).prog=1}}}
function nbReady(id){const q=nbQ(id),s=nbS(id);if(!q||!s.given)return false;
 if(q.k==='give')return RUN&&RUN.pack&&RUN.pack.filter(i=>i===q.it).length>=q.num;
 if(q.k==='find')return s.has||(RUN&&RUN.pack&&RUN.pack.includes(q.it));
 if(q.k==='heat')return RUN&&(RUN.heatPeak||0)>=q.num;
 return s.prog>=q.num}
function nbProg(id){const q=nbQ(id),s=nbS(id);if(q.k==='give'){const n=RUN&&RUN.pack?RUN.pack.filter(i=>i===q.it).length:0;return Math.min(n,q.num)+'/'+q.num+' ON YOU'}
 if(q.k==='find')return nbReady(id)?'GOT IT':'NOT YET';if(q.k==='heat')return(RUN&&RUN.heatPeak||0)+'/'+q.num+' PAWS';if(q.k==='quiet')return Math.floor(s.prog)+'/'+q.num+'S';return Math.floor(s.prog)+'/'+q.num}
function nbHint(q){switch(q.k){case'give':return'Bring '+q.num+' '+plural(ITEMS[q.it].n,q.num)+' out to them';case'find':return'Find '+ITEMS[q.it].n;case'kill':return'Chase off '+(q.num>1?q.num+' '+plural(FOES[q.foe].n,q.num):FOES[q.foe].n)+(q.near==='gas'?' at the gas station':q.near==='river'?' on the riverbank':'');
 case'quiet':return'Walk by the stroller, quietly';case'study':return'Chase off '+q.num+' animals where Scout can see';case'film':return'Chase off '+q.num+' animals near Bottie';case'heat':return'Get to '+q.num+' paws, then find Bottie';case'visit':return'Touch the 3 orange trail markers';case'tag':return'Let Pip catch you';case'recess':return'Let '+q.num+' kids pet you at the school, at recess';case'litter':return'Push the '+q.num+' bits of litter out of the river';default:return''}}
/* talking: A near one of them */
function nbTalk(n){const T=RUN.nbTalk;if(T&&T.n===n){T.ix++;T.t=0;if(T.ix>=T.lines.length){RUN.nbTalk=null;if(T.after)T.after()}else nbVoice(n,T.lines[T.ix]);return}const id=n.id,B=n.B,s=nbS(id),q=nbQ(id);let lines,after=null;
 const own=C.house===id,K=n.act==='chore'?CHORES[id]:null;
 if(!s.met){s.met=true;lines=B.intro.slice();nbRel(id,.4,true);n.tripHi=true;if(id==='CORBIN'){C.hp=Math.min(catStats().hp,C.hp+8)}}
 else if(q&&!s.given){lines=q.ask.slice();after=()=>{s.given=true;s.prog=0;if(q.k==='find')nbDropQ(q);if(q.k==='visit'||q.k==='litter'){s.mk=0;nbMarkers()}say(B.n+' ASKS: '+q.n,3,B.c)}}
 else if(q&&nbReady(id)){lines=q.done.slice();after=()=>nbComplete(id)}
 else if(!q){/* all three done: small favours, forever */
  if(!s.fav){const f=B.fav[(Math.random()*B.fav.length)|0];s.fav=f;lines=[B.favAsk.replace('{n}',f[1]).replace('{i}',plural(ITEMS[f[0]].n,f[1]))]}
  else if(RUN.pack.filter(i=>i===s.fav[0]).length>=s.fav[1]){const f=s.fav;lines=[B.favDone];after=()=>{for(let k=0;k<f[1];k++)RUN.pack.splice(RUN.pack.indexOf(f[0]),1);s.fav=null;const x=20+f[1]*4;addXP(x);RUN.xp+=0;nbRel(id,.35);say('FAVOR DONE +'+x+' XP',3,'#ffd94d')}}
  else lines=[B.idle[(Math.random()*B.idle.length)|0],'(Still wants '+s.fav[1]+' '+plural(ITEMS[s.fav[0]].n,s.fav[1])+'.)']}
 else lines=[B.idle[(Math.random()*B.idle.length)|0],'('+q.n+': '+nbHint(q)+' - '+nbProg(id)+')'];
 if(own&&!n.ownHi){n.ownHi=true;lines.unshift('THERE is my '+(C.look?C.look.name:'cat')+'! Where have you BEEN?');if(!n.fed){n.fed=true;const was=after;after=()=>{if(was)was();C.hp=catStats().hp;ftxt(C.x,C.y,'FED AT HOME','#a8f080')}}}
 if(K&&!n.choreGift){n.choreGift=true;lines.push(K.line);const was=after;after=()=>{if(was)was();if(K.gift)dropItem(K.gift,n.x,n.y+10,true);if(K.heal){C.hp=Math.min(catStats().hp,C.hp+K.heal);ftxt(C.x,C.y,'+'+K.heal,'#a8f080')}}}
 /* once a trip: saying hi counts, and good friends feed you */
 if(!n.tripHi){n.tripHi=true;nbRel(id,.15)}
 if(nbLv(id)>=3&&!n.fed&&C.hp<catStats().hp){n.fed=true;lines.push(B.feed);const was=after;after=()=>{if(was)was();C.hp=Math.min(catStats().hp,C.hp+25);ftxt(C.x,C.y,'+25','#a8f080')}}
 after=stormShelter(n,lines,after);after=photoGift(n,lines,after);
 RUN.nbTalk={n,lines,ix:0,t:0,after};nbVoice(n,lines[0])}
function nbComplete(id){const s=nbS(id),q=nbQ(id),B=NBS[id];if(!q)return;
 if(q.k==='give')for(let k=0;k<q.num;k++){const i=RUN.pack.indexOf(q.it);if(i>=0)RUN.pack.splice(i,1)}
 if(q.k==='find'){const i=RUN.pack.indexOf(q.it);if(i>=0)RUN.pack.splice(i,1)}
 s.q++;s.given=false;s.prog=0;s.has=0;const up=addXP(q.xp);let t=B.n+': '+q.n+' DONE +'+q.xp+' XP';
 if(q.deco){SV.deco.owned[q.deco]=1;t+=' · NEW FOR THE YARD: '+DECOR.find(d=>d.id===q.deco).n}if(up)t+=' · LEVEL '+SV.lvl+'!';
 nbUnlocks();say(t,5,'#ffd94d');snd(523,.1,0,'triangle');setTimeout(()=>snd(784,.16,0,'triangle'),110);nbRel(id,1.1);svSave()}
/* scratched one of them: that costs */
function nbScratch(n){nbRel(n.id,-1);nbSay(n,n.id==='BOTTIE'?'bzzt! RUDE. That is going on the feed.':n.id==='GASGUY'?'ZERO stars.':n.id==='CORBIN'?'...Not that kind of kiss.':'OW!');heatAdd(.6,'YOU SCRATCHED A NEIGHBOR')}
/* the pause list and the home list show their asks too */
function nbMisList(){const out=[];for(const id in NBS){const q=nbQ(id),s=nbS(id);if(q&&s.given)out.push({who:id,n:q.n,p:nbProg(id),ok:nbReady(id),hint:nbHint(q)})}return out}
/* the A prompt */
function nbNear(){let b=null,bd=26;for(const n of RUN.npcs||[]){if(n.hidden)continue;const d=Math.hypot(n.x-C.x,n.y-C.y);if(d<bd){bd=d;b=n}}if(!b)return null;
 const s=nbS(b.id),q=nbQ(b.id);return{k:'npc',nb:b,n:(q&&s.given&&nbReady(b.id)?'GIVE TO ':'MEOW AT ')+b.B.n}}

/* ---------------- what they look like ---------------- */
function buildNeighbors(){let b;
 CAST.GASGUY=human({top:'#34466e',top2:'#4a5e8e',pant:'#c8c8c0',belt:'#2a2018',skin:'#e8c098',head:b=>{b.sph(0,6.4,-.2,5.4,3.6,5.3,8,5,'#3a2c24','#5a4434');b.cyl(0,7.6,0,5.5,5.6,2.4,8,'#b89058','#d8b880');b.box(0,6.8,5,7.2,.9,4,'#b89058','#d8b880');b.box(0,2.6,4.3,4.4,1,.8,'#3a2c24')}});
 CAST.CORBIN=human({top:'#d83c8c',top2:'#f070a8',pant:'#d83c8c',boot:'#c02030',skin:'#b07850',head:b=>{b.sph(0,6.6,-.2,5.3,3.2,5.2,8,5,'#1c1410','#2a201a');b.box(0,1.6,4.6,2.6,1,.8,'#f05888')}});
 CAST.MAMA=human({top:'#7a2434',top2:'#a03848',pant:'#34486c',skin:'#e8b890',head:b=>{b.sph(0,6,-.6,5.6,4.4,5.4,8,6,'#2e1e1a','#4e342a');b.sph(0,9.2,-2.6,2.4,2.4,2.4,6,4,'#2e1e1a','#4e342a');b.box(-2.2,2.6,4.6,2,.5,.4,'#6a4a50');b.box(2.2,2.6,4.6,2,.5,.4,'#6a4a50');b.box(-3.8,8.6,-1,1,3,1,'#4e342a')}});
 CAST.RANGER=human({top:'#506838',top2:'#88a060',pant:'#583828',belt:'#282038',skin:'#e8c098',head:b=>{b.cyl(0,6.7,0,8.2,8.2,.9,10,'#c8a060','#e8c888');b.cyl(0,7.4,0,4.6,3.9,3.6,8,'#c8a060','#e8c888');b.cyl(0,7.5,0,4.7,4.6,1.1,8,'#c03030')}});
 CAST.SCOUT=human({top:'#b89858',top2:'#e0c888',pant:'#8a7040',noeyes:1,head:b=>{b.sph(0,5.2,-.7,5.8,5.6,5.5,8,6,'#3c8840','#78c870');b.box(-2,4.7,4.5,2.6,2.3,.9,'#e0f8ff');b.box(2,4.7,4.5,2.6,2.3,.9,'#e0f8ff');b.box(0,4.7,4.4,1.6,.8,.7,K);b.box(-2,4.6,4.9,1,1.2,.4,K);b.box(2,4.6,4.9,1,1.2,.4,K)}});
 CAST.PIP=human({top:'#58b048',top2:'#88d870',pant:'#3a5a90',skin:'#f6d2b4',head:b=>{b.sph(0,5.8,-.6,5.8,5,5.6,8,6,'#58b048','#88d870');b.box(0,10.6,-.4,1,2.6,1,'#3a7a30');b.sph(1.6,12,-.4,2,.8,1.2,5,3,'#88d870')}});
 CAST.ELDER=human({dress:1,top:'#8a7aa8',top2:'#b0a0d0',pant:'#e8d0c0',sleeve:'#8a7aa8',sleeve2:'#b0a0d0',skin:'#ecc8b0',head:b=>{b.sph(0,6,-.8,5.6,4.6,5.4,8,6,'#d8d8e0','#ffffff');b.sph(0,8.6,-3.4,2.6,2.6,2.6,6,4,'#d8d8e0','#ffffff');b.box(-2,4.6,4.8,2.2,1.6,.5,'#a8a8b8');b.box(2,4.6,4.8,2.2,1.6,.5,'#a8a8b8');b.box(0,4.6,4.9,1.4,.4,.3,'#a8a8b8')}});
 /* Bean's stroller */
 b=new MB();b.box(0,6,0,9,5,13,'#3a4a6a','#5a6a9a');b.cyl(0,10,-4,5,5,5,8,'#5a6a9a','#7a8ac0');b.sph(0,9.5,1,2.4,2.2,2.4,6,4,'#f8dcb0');b.box(0,8.8,1.6,1,.5,.3,'#f8a8c8');
 for(const[x,z]of[[-4.6,-5],[4.6,-5],[-4.6,5],[4.6,5]])b.cyl(x,2,z,2,2,1,8,'#202028','#404048');b.box(0,12,-9,8,1,1,'#202028');b.box(-4,9,-8,1,7,1,'#202028');b.box(4,9,-8,1,7,1,'#202028');MESH.stroller=b.done();
 /* lil Bottie, sidewalk delivery robot: six wheels, a lid, a screen, a flag */
 b=new MB();b.box(0,8,0,12,9,16,'#aab2c0','#e4eaf2');b.box(0,13,0,12.6,1.6,16.6,'#3a4050','#6a7080');b.box(0,8.6,8.1,9,5.4,.6,'#101420');
 for(const x of[-6.4,6.4])for(const z of[-5.5,0,5.5])b.cyl(x,2.6,z,2.6,2.6,1.6,8,'#16161c','#2a2a34');b.box(4.6,20,-6,.5,14,.5,'#8a8a90');b.box(5.6,25,-6,2.6,2.4,.3,'#40a0ff');MESH.bottie=b.done();
 b=new MB();b.box(0,0,0,2.2,6,2.2,'#f07830','#f8a060');b.box(0,3.6,0,2.6,1.4,2.6,'#ffffff');MESH.marker=b.done();
 b=new MB();b.box(0,4,0,9,1,9,'#6a4a30','#8a6a48');b.box(0,9,-4,9,10,1,'#6a4a30','#8a6a48');for(const x of[-4,4])b.box(x,2,0,1,4,8,'#6a4a30');b.box(0,0,0,12,.8,1.4,'#5a3a20');MESH.rocker=b.done()}
function buildNbDecor(D){
 D('stone',b=>{b.box(0,4,0,9,8,3,'#8a8a90','#a8a8b0');b.box(0,8.4,0,7,1.6,3,'#8a8a90','#a8a8b0');b.box(0,.3,2.4,12,.6,4,'#4a7a3a');b.sph(-3,1,3,1.2,1.2,1.2,5,3,'#f070a8');b.sph(2.6,1,3.2,1.2,1.2,1.2,5,3,'#f8d030')});
 D('twostar',b=>{b.box(-6,6,0,1,12,1,'#5a4a3a');b.box(6,6,0,1,12,1,'#5a4a3a');b.box(0,13,0,16,8,1,'#f0e8d0','#ffffff');b.box(-3,13,.6,3.4,3.4,.4,'#f8c830');b.box(3,13,.6,3.4,3.4,.4,'#f8c830');b.box(0,13,.6,2,2,.3,'#c8c8c0')});
 D('kissbox',b=>{b.box(0,5,0,1.4,10,1.4,'#5a4a3a');b.box(0,12,0,5,4.4,8,'#f070a8','#f8a0c8');b.box(-1.2,12.6,4.2,2.2,1.6,.4,'#e02040');b.box(1.2,12.6,4.2,2.2,1.6,.4,'#e02040');b.box(0,11.4,4.2,2.6,1.4,.4,'#e02040')});
 D('mobile',b=>{b.box(0,8,0,1,16,1,'#e8e0d0');b.box(0,16,0,14,.6,.6,'#e8e0d0');for(const[x,c]of[[-6,'#f8a8c8'],[0,'#a8d8f8'],[6,'#f8e080']]){b.box(x,13,0,.3,5,.3,'#c8c8c0');b.sph(x,10.6,0,1.6,1.6,1.6,6,4,c)}});
 D('ringlight',b=>{for(const[x,y]of[[-1,0],[1,0],[0,-1],[0,1]])b.box(0,0,0,1,1,1,'#202028');b.box(-3,4,0,.8,9,.8,'#202028');b.box(3,4,0,.8,9,.8,'#202028');b.box(0,9,0,.8,6,.8,'#202028');
  for(let i=0;i<12;i++){const a=i/12*6.283;b.box(Math.cos(a)*5,17+Math.sin(a)*5,0,2.4,2.4,1.2,'#e8f4ff','#ffffff')}b.box(0,17,.2,2,3.2,.4,'#101420')});
 D('lantern',b=>{b.box(0,8,0,1.4,16,1.4,'#3a3a30');b.box(2.4,16,0,4,1,1,'#3a3a30');b.box(4.4,12.6,0,3.6,4.4,3.6,'#f8c860','#fff0b0');b.box(4.4,15.2,0,4.2,1,4.2,'#3a3a30')});
 D('codex',b=>{b.box(0,5,0,12,10,5,'#8a6a48','#a88a60');for(let i=0;i<5;i++)b.box(-4.4+i*2.2,11.6,0,1.8,3.4,3.6,['#78c870','#3c8840','#e0c888','#c03030','#3a6ac0'][i]);b.box(3.6,10.6,0,3,1.6,2,'#202028')});
 D('chalk',b=>{b.box(0,.12,0,14,.2,10,'#c8c8c0');b.box(0,.25,0,8,.2,5,'#f8a060');b.box(-4.6,.25,-1,3.6,.2,3.6,'#f8a060');b.box(-5.6,.3,-2.6,1,.2,1.6,'#f8a060');b.box(-3.6,.3,-2.6,1,.2,1.6,'#f8a060');b.box(5,.25,1,3,.2,1,'#f8a060');b.box(-4.6,.35,-.6,.6,.2,.6,'#3a7a30');b.box(-3.6,.35,-.6,.6,.2,.6,'#3a7a30')});
 D('rocker',b=>{b.box(0,4,0,9,1,9,'#6a4a30','#8a6a48');b.box(0,9,-4,9,10,1,'#6a4a30','#8a6a48');for(const x of[-4,4])b.box(x,2,0,1,4,8,'#6a4a30');b.box(-4.6,1,0,1,1.4,12,'#5a3a20');b.box(4.6,1,0,1,1.4,12,'#5a3a20');b.box(0,4.8,0,7,1,7,'#c8a8f8')})}
/* drawing them, out on the street */
function drawNeighbors(){if(!RUN.npcs)return;const dk=darkness();
 for(const n of RUN.npcs){if(n.hidden||!seen(n.x,n.y))continue;const talk=n.talkT>0||(RUN.nbTalk&&RUN.nbTalk.n===n);
  if(n.B.bot){const bob=Math.sin(time*16)*.25*(n.path?1:0);shadow(n.x,n.y,9,.3);prop(MESH.bottie,n.x,bob,n.y,n.yaw);
   const fx=n.x+Math.sin(n.yaw)*8.4,fz=n.y+Math.cos(n.yaw)*8.4,bl=((time*1.5+n.seed*9)%3)<.12;for(const s of[-1,1])sprite(fx+Math.cos(n.yaw)*s*2,bl?9:9.6,fz-Math.sin(n.yaw)*s*2,bl?.6:2.2,hex('#40a0ff'),1,true);
   if(talk)sprite(fx,7,fz,3,hex('#40a0ff'),.9,true);if(dk>0)sprite(n.x,26,n.y,6,hex('#ff3040'),.8*dk*(((time*2)|0)%2),true);continue}
  if(n.B.turtle){drawTurtle(n,talk);continue}
  if(n.id==='ELDER'&&n.act==='porch'){const cx=n.at[0]+Math.cos(n.yaw)*12,cz=n.at[1]-Math.sin(n.yaw)*12;prop(MESH.rocker,cx,0,cz,n.yaw+Math.sin(time*1.4)*.04)}
  shadow(n.x,n.y,5);drawCast(n.id,n.x,n.y,n.yaw,{id:'nb'+n.id,scale:n.B.kid?.74:1,talk,npc:n.id==='SCOUT'||n.id==='RANGER'?n.id:null,act:n.id==='SCOUT'&&n.act==='watch',happy:n.id==='PIP'});
  if(n.id==='MAMA'&&n.act==='stroll'){const sx=n.x+Math.sin(n.yaw)*12,sz=n.y+Math.cos(n.yaw)*12;shadow(sx,sz,6,.25);prop(MESH.stroller,sx,0,sz,n.yaw)}
  if(n.act==='chore'&&!n.path&&Math.hypot(n.x-C.x,n.y-C.y)<500){const K=CHORES[n.id],fx=n.x+Math.sin(n.yaw)*9,fz=n.y+Math.cos(n.yaw)*9,t=time;
   if(K.fx==='water')for(let k=0;k<8;k++){const u=((t*1.6+k/8)%1);sprite(fx+Math.sin(n.yaw)*u*30,10-u*9+Math.sin(u*3.14)*6,fz+Math.cos(n.yaw)*u*30,2.2,hex('#bfe8ff'),.9-u*.5,true)}
   else if(K.fx==='smoke'){prop(PROP.bowl,fx,0,fz);for(let k=0;k<4;k++){const u=((t*.5+k/4)%1);sprite(fx+Math.sin(t+k)*3,8+u*30,fz,6+u*10,[.75,.75,.78],.4*(1-u),false)}sprite(fx,7,fz,8,hex('#ff8030'),.6,true)}
   else if(K.fx==='notes'){for(let k=0;k<3;k++){const u=((t*.7+k/3)%1);sprite(n.x+Math.sin(t*2+k*2)*8,18+u*20,n.y,3,hex(['#f070a8','#ffd94d','#58c8f8'][k]),1-u,true)}}
   else if(K.fx==='zzz'){const u=(t*.5)%1;sprite(n.x+6+u*6,22+u*14,n.y,3+u*3,hex('#c8c8f8'),1-u,true)}
   else if(K.fx==='spark'){if(((t*7)|0)%3===0)sprite(n.x+R(-5,5),8+R(0,6),n.y+R(-5,5),3,hex('#ffe060'),1,true);sprite(n.x,26,n.y,5,hex('#40ff80'),.8,true)}
   else if(K.fx==='chalk'){for(let k=0;k<6;k++)discAt(fx+Math.cos(k)*8,fz+Math.sin(k*1.7)*6,2.5,['#f8a060','#58c8f8','#a8f080'][k%3],.8)}
   else if(K.fx==='scope'){prop(MESH.marker,fx,0,fz,0,.8,{c:[.3,.3,.4]})}
   else if(K.fx==='ball'){const u=(t*.8)%1;sprite(fx+Math.sin(n.yaw)*u*40,14+Math.sin(u*3.14)*26,fz+Math.cos(n.yaw)*u*40,4,hex('#ff8a30'),1,false)}}
  if(!n.path&&(n.act==='ref'||n.act==='shoot'||n.act==='score'))southDrawNb(n);
  if(n.id==='RANGER'&&dk>.2){const lx=n.x+Math.sin(n.yaw)*30,lz=n.y+Math.cos(n.yaw)*30;sprite(lx,2,lz,46,hex('#fff4c0'),.22*dk,true);sprite(n.x+Math.sin(n.yaw)*5,11,n.y+Math.cos(n.yaw)*5,4,hex('#fff4c0'),.9*dk,true)}}
 for(const k of RUN.nbMk||[]){if(!seen(k.x,k.y))continue;if(k.litter){shadow(k.x,k.y,3);prop(MESH.litter,k.x,0,k.y,k.i*1.7);sprite(k.x,8,k.y,9,hex('#8ac070'),.3+.15*Math.sin(time*4),true);continue}shadow(k.x,k.y,3);prop(MESH.marker,k.x,0,k.y,time);sprite(k.x,10,k.y,10,hex('#f07830'),.3+.15*Math.sin(time*4),true)}}
/* their names over their heads, with hearts */
function heartShape(x,y,s,c){hx.fillStyle=c;hx.beginPath();hx.moveTo(x,y+s*.35);hx.bezierCurveTo(x,y-s*.1,x-s*.6,y-s*.2,x-s*.55,y+s*.15);hx.bezierCurveTo(x-s*.5,y+s*.45,x,y+s*.7,x,y+s*.85);hx.bezierCurveTo(x,y+s*.7,x+s*.5,y+s*.45,x+s*.55,y+s*.15);hx.bezierCurveTo(x+s*.6,y-s*.2,x,y-s*.1,x,y+s*.35);hx.fill()}
function starShape(x,y,s,c){hx.fillStyle=c;hx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?s*.22:s*.5;hx.lineTo(x+Math.cos(a)*r,y+s*.4+Math.sin(a)*r)}hx.closePath();hx.fill()}
function nbHud(){if(!RUN.npcs)return;
 for(const n of RUN.npcs){if(n.hidden)continue;const d=Math.hypot(n.x-C.x,n.y-C.y);if(d>140)continue;const p=project(n.x,(n.B.bot?30:n.B.kid?26:n.B.turtle?18:34),n.y);if(!p)continue;const s=nbS(n.id);
  ctext(s.met?n.B.n:'???',p.y-10,1,n.B.c,'#120a18',p.x);if(s.met){const rel=s.rel,sh=n.id==='GASGUY'?starShape:heartShape;for(let i=0;i<5;i++){const x=p.x-24+i*12,f=clamp(rel-i,0,1);sh(x,p.y,9,'#120a18');sh(x,p.y+.6,7,f>=1?n.B.c:f>.3?'rgba(255,255,255,.55)':'rgba(60,64,80,.85)')}}
  const q=nbQ(n.id);if(s.met&&q&&!s.given)ctext('!',p.y-24,2,'#ffd94d','#120a18',p.x);else if(q&&s.given&&nbReady(n.id))ctext('?',p.y-24,2,'#a8f080','#120a18',p.x)}
 const T=RUN.nbTalk;if(T&&T.lines[T.ix]){const B=T.n.B,W0=Math.min(VW-16,400),x=(VW-W0)/2,y=VH-62;panel(x,y,W0,54,'rgba(12,16,26,.9)',B.c);
  r(B.c,x+8,y-9,tw(B.n,1)+14,13);text(B.n,x+15,y-7,1,'#120a18',null);wrapPx(T.lines[T.ix],W0-24,1).slice(0,3).forEach((l,i)=>text(l,x+12,y+10+i*12,1,'#f0f0f8',null));
  {hx.globalAlpha=.55+.45*Math.sin(time*5);rtext(touchSeen?'TAP A >':bn('a')+' >',x+W0-10,y+44,1,'#ffd94d',null);hx.globalAlpha=1}}}
/* on the minimap: their houses once you have met them, and them when they are near */
function nbMini(mx,my,k){if(!RUN||!RUN.npcs)return;for(const n of RUN.npcs){const s=nbS(n.id);if(!s.met)continue;const h=n.h;hx.strokeStyle=n.B.c;hx.lineWidth=1;hx.strokeRect(mx+h.h.x*k,my+h.h.y*k,Math.max(2,h.h.w*k),Math.max(2,h.h.h*k));
  if(!n.hidden&&Math.hypot(n.x-C.x,n.y-C.y)<700)r(n.B.c,mx+n.x*k-1.5,my+n.y*k-1.5,3,3)}
 if(nbLv('SCOUT')>=4)for(const e of RUN.foes)if(!e.dead&&!e.al&&Math.hypot(e.x-C.x,e.y-C.y)<420)r('#c8a060',mx+e.x*k-1,my+e.y*k-1,2,2)}
