/* What the people of the valley say out loud as you go past (OVER) and to each other (PAIRS). The box lines are in town-talk.js.
   Each line: t the words · s where they come from (2D = original-2d, SP = Sprouts, SO = See One Send One, RB = roster bible, OC = Outdoor Cat, MD = master document, 3D = already here, NEW)
   w(c) only when true · p how much sooner than the others · f a face. c: {h hour, night, rain, n Sigils, act and key of what they are doing (life-days.js), near(id,r), fought seconds since a fight,
   still seconds you have stood still, on: you stand on them, quest, flags}. Will's own words stay word for word. own:1 = never said by itself, somebody else asks for it. */
/* at the supper table only what makes sense over food is said. van: at Derek's van or on its step */
const sup=c=>/^table/.test(c.key),van=c=>/sill|van|under|bonnet|grill/.test(c.key);
const L=(t,s,w,p,f)=>({t,s,w,p:p||(w?1:0),f}),at=(c,r)=>r.test(c.act+' '+c.key),dry=f=>c=>!c.rain&&f(c),rain=c=>c.rain;
/* the pipes at Sunkeep (water.js): how many, and whether one of them leaks today */
const pipes=()=>{const w=typeof window!=='undefined'&&window.G&&window.G.water;return w?w.pipes.length:0},leaks=()=>{const w=typeof window!=='undefined'&&window.G&&window.G.water;return!!(w&&w.leak)};
export const LINES={
 ERIN:{over:[
  L('There he is.','SO',c=>!c.rain,2,'happy'),L('The soil is warm today.','SP',c=>!c.rain&&!c.night&&at(c,/tend|water|bed/)),L('Louie ate a daisy again.','SP',c=>!c.night,.2),L('Nice and steady.','RB'),L('Go water yourself.','RB'),
  L("I made two coffees. One's for you. The other one's also for me.",'SO',c=>c.h>=5&&c.h<9.5&&!c.rain,2),
  L("Good morning. You look great. You look great. You... we'll talk later.",'SO',c=>c.h>=7&&c.h<11.5&&!c.rain,1.5,'happy'),
  L("The garden's so happy. Listen to it.",'SO',rain,2,'joy'),
  L('Somebody pissed on the parsley. It was Louie or Marcus, and Louie looked sorry.','NEW',c=>c.h>=9.2&&c.h<17&&!c.rain,1.6),
  L('We had a seating chart, Will. Marcus was next to the toilets. It was perfect.','NEW',c=>!c.rain&&c.h>=11,.6),
  L("I'm not bossy. I'm right, loudly.",'NEW'),L('Three of them copy everything. One copied my sigh.','NEW',c=>!c.rain&&!c.night&&/bedg|avenueg/.test(c.key),1.4),L('They wiped their foreheads. They have no foreheads.','NEW',c=>!c.rain&&c.act==='wipe',2),
  L('Every flower is a plant with its junk out. I water junk for a living.','NEW',c=>!c.rain&&at(c,/tend|water|bed/),.9)]},
 MARCUS:{over:[
  L('Bro, perfect timing.','SO',null,.5,'happy'),L("Bro. I've got a guy. The guy is me.",'RB'),L("Next idea: a hot tub. Heated by Embers. Don't tell Erin yet.",'SP',c=>!c.near('ERIN',7)),
  L('Long day, bro.','SP',c=>c.h>=17&&c.h<24&&!c.rain,1.2),
  L('Who did this plumbing? A J did this plumbing.','SO',c=>at(c,/pipe|kick|plumb/)||leaks(),2,'angry'),
  L('Forty metres of pipe and not one straight piece, bro. That is called handmade.','NEW',c=>pipes()>2&&!c.rain,.8),L('Hear that? Water. In a pipe. Where I PUT it.','NEW',c=>pipes()>0&&!c.rain&&!leaks(),.6),
  L("Bro. It's wet. Everything's wet. The dogs are VERY wet.",'SO',rain,2),
  L("Bro, it's late. Why are you awake. ...Why am I awake.",'SO',c=>c.h<5||c.h>=22.4,2.4),
  L('I push SPIRITUALLY, bro.','SO',c=>c.h>=13&&c.h<17.2&&!c.rain,1.5),
  L("Bro. I'm watering.",'NEW',c=>c.act==='pee',4),
  L('Six dogs, bro. One bag. Do the math.','NEW',c=>at(c,/leash|dogs/),3),
  L("No lying down. It's a WALK. It's in the name.",'NEW',c=>at(c,/leash|dogs/),2.4),L('Diesel. Bro. Keep up.','SO',c=>at(c,/leash|dogs/),2.8),L('Prince. Heel. ...He never heels.','SO',c=>at(c,/leash|dogs/),2.6),
  L("Beatrice needs eye contact to shit, bro. It's a trust thing.",'NEW',c=>at(c,/leash|dogs/)||c.h>=18.5&&c.h<23.5&&!c.rain,2.2),
  L('Layla ate a wallet. Not mine. Best dog I ever had.','NEW',c=>at(c,/leash|dogs/)||c.h>=9.5&&c.h<16&&!c.rain,1),
  L('Cheech has been asleep since Tuesday. That dog is my hero.','NEW',c=>!at(c,/leash|dogs/)&&!c.rain&&!c.near('DEREK',9),.6),
  L('Peanut weighs four pounds and three of it is hate.','NEW',c=>at(c,/leash|dogs/)||c.h>=18.5&&c.h<23.5&&!c.rain,1.4),
  /* in the van, on a good day */L("We're on a job, bro. Nobody's called. We're early.",'NEW',c=>c.key==='vanride',3),L('Seatbelt is a bungee, bro. It has worked once.','NEW',c=>c.key==='vanride',2.4),L("If it smells like ass that's the heater. If it smells like feet that's Derek.",'NEW',c=>c.key==='vanride',2),
  L("Derek's got a mattress and a view. That's Malibu, bro.",'NEW',c=>van(c)||c.near('DEREK',14)&&!sup(c),2),
  L("I'm on break, bro. I was on break when I got here.",'NEW',c=>c.h>=9&&c.h<18&&!c.rain,.4)]},
 DEREK:{over:[
  L('Yep.','RB'),L('I drive the van.','RB'),L('Parked it in one try.','RB'),L('...Hey.','SO',null,.5),L('The van is fine. Probably.','SP',null,.1),L('Marcus owes me for gas.','MD',c=>!c.near('MARCUS',8)),L('That is not up to code. None of this is.','SP',null,.2),
  L("...It's been running since Tuesday.",'SP',c=>leaks(),3),L('I have been in that hole. It is a good hole.','NEW',c=>pipes()>0&&!van(c)&&c.key!=='vanride',.7),
  L("She's got one gear. It's this one.",'NEW',c=>c.key==='vanride',3),L('Do not touch that. That was the brake.','NEW',c=>c.key==='vanride',2.6),L('Road goes that way. We go sort of that way.','NEW',c=>c.key==='vanride',2),
  L("She does this. She just needs to know she's loved.",'SO',van,.6),
  L("...Van's got a good roof. Told you.",'SO',rain,2),
  L("Caught a boot. It's my boot.",'NEW',c=>at(c,/fish/),2),
  L("Don't use the bucket. ...Don't look at the bucket.",'NEW',c=>c.d<5&&at(c,/sill|van|under|bonnet/),3)]},
 ELDER:{over:[
  L('Speak up.','RB',null,.3),L('My hip.','RB'),L('Sit down, little one.','RB',c=>at(c,/sit|rock|bench|chair|sip|talk|tell/),.8),
  L('Forty-one. Forty-two. ...Some little shit moved one.','NEW',c=>c.act==='count'||c.h>=9&&c.h<12,2.5),
  L('And the dragon said: I am not a dragon, I am your uncle.','NEW',c=>c.near('PIP',5)&&c.h>=14&&c.h<17.2,3),
  L('Who farted? It was me. I just like to ask.','NEW',c=>at(c,/table/),2.6),
  L('I remember when all this was darkness and nobody pissed in the fountain.','NEW',c=>c.n>0,.6)]},
 PIP:{over:[
  L('I am drawing you! You have six legs in it. You look great.','OC',c=>!sup(c),.5,'happy'),L("The Elder says I can't say ass until I'm taller. ...Ass.",'NEW',c=>!c.near('ELDER',3),1.2),
  L('Buy something or stop breathing on it.','NEW',c=>at(c,/serve|stall|counter|shop/)||c.h>=6.5&&c.h<14,1),
  L('The berries are washed! I licked every one.','NEW',c=>at(c,/serve|stall|counter|shop/)||c.h>=6.5&&c.h<14,.8,'happy')]},
 RANGER:{over:[
  L('Roads are quiet.','RB'),L('Stay on the path.','RB',c=>!sup(c)),L('Hm.','RB'),L("Rounds. Somebody has to. Foxes don't check themselves.",'SO',c=>c.h>=17&&c.h<21&&!c.rain&&!sup(c),2),
  L('Morning. Did a loop. Saw an owl. Owl saw me. We agreed not to talk about it.','SO',c=>c.h>=5.5&&c.h<10&&!c.rain,2),
  L('Good rain. The woods needed it.','SO',rain,2),L('Straight.','NEW',c=>c.act==='straighten'||c.act==='salute'&&c.key==='post',3),
  L("That's bear shit. ...That is not bear shit.",'NEW',c=>!c.rain&&c.h>=8&&!/lodge|camp/.test(c.key),1)]},
 KISS:{own:1,over:[L('Can I get a kiss?','RB'),L('...Can I get a kiss?','RB')]},
 MAMA:{over:[
  L('Shhh. Nap time. Not you. Her.','SO',c=>!c.rain&&(c.h>=18||c.h<9.5),1.5),L('If you hear crying, it is me. Not her. Me.','OC',c=>!c.rain),L('I need a nap. Not the kid. Me. I need the nap.','SO',c=>!c.rain&&!c.night),
  L("Don't make me turn this Yukon around.",'RB',c=>!c.rain&&(at(c,/yukon|load|car/)||c.h>=14)),L('Use your inside fists.','RB',c=>c.fought<25,4),
  L('Leave me. This is my first shower since Tuesday.','NEW',rain,3),L('She bit a crab. The crab is scared now.','NEW',c=>!c.rain&&c.h>=10&&c.h<19,1.2),
  L('Nobody talk to me. I am eating something warm.','NEW',c=>at(c,/table/),2.6),
  L('Something in this bag is alive. I am not checking.','NEW',c=>!c.rain&&!sup(c),.3)]},
 RUBY:{over:[L('MINE!','SO',null,1,'angry'),L('NO NAP!','SO',null,0,'angry')]},
 SCOUT:{over:[
  L('Science marches on!','OC',c=>!c.rain,.2,'happy'),L('Bugs love the dusk.','SP',c=>c.h>=17.5&&c.h<21.5,2),L('A PEBBLIT pissed on me. I wrote down the angle.','NEW',c=>!c.night,1.2),
  L('Page nine is where they poop. Page ten is why.','NEW',null,.8),L('Do not step there. ...That was a good poop.','NEW',c=>!c.night&&!c.rain,.6)]},
 THORN:{over:[
  L('...Oh. Hello, small one.','MD',null,9),L('...I am awake, you know. Go again.','SP',c=>c.on&&c.still>4,4),L('The roots remember.','RB',c=>!c.on),L('...Ow.','RB',c=>c.on,3),
  L("...The little ones are glowing tonight. That means they're happy. Or hungry.",'SO',c=>c.night,2),L("Something moved into my ass. It pays nothing. I don't mind.",'NEW',c=>c.n>0&&!c.on,2),
  L('...That was not thunder. Forgive me.','NEW',c=>!c.on&&!c.rain,.5)]},
 BAKER:{over:[
  L('Get your nose off my glass.','NEW',c=>c.act!=='carry'&&!sup(c),1),L('Can you read? It says NOT FOR LOUIE.','NEW',c=>c.near('LOUIE',5),2.5,'angry'),L('Twelve chairs. Nine people I like.','NEW',c=>at(c,/supper|table\d/)||c.h>=18.8&&c.h<21.5&&c.n>0,2),
  L('That is not a raisin. Buy it anyway.','NEW',c=>c.h>=6&&c.h<18),L('Touch the pie and I bake the hand.','NEW',c=>c.h>=15&&c.h<18.8,1)]},
 LAMPER:{over:[
  L('Everyone loves the light. Nobody buys the guy a drink.','NEW',c=>!c.rain,1),L('Light, you little bastard.','NEW',c=>c.rain||at(c,/lamp|pole|round/),2,'angry'),L('My wife left me for a candle.','NEW',c=>!c.rain&&(c.night||c.h>=17),.5),
  L('I lit this table. You may clap.','NEW',c=>at(c,/table/),2.6),
  L('Long pole, long night. That is also what I tell the ladies.','NEW',c=>at(c,/lamp|pole|round/)&&!c.rain,.8)]},
 HATS:{over:[
  L("Hold still. HOLD STILL. ...There. Now you're somebody.",'NEW',c=>c.act==='hatput',4,'happy'),L("Don't ask what the yarn is.",'NEW',null,1),L('I knitted the napkins. Nothing personal goes in them.','NEW',c=>at(c,/table/),2.6),L('They have no ears and no necks. I make it work.','NEW',c=>!sup(c),.4),L('The wool is mine. So is some of the hair.','NEW',c=>!c.rain)]},
 /* the two men at the gate. RB and SO are their own lines, word for word; NEW is ours */
 GVIR:{over:[
  L('WE ARE IN CHARGE HERE.','RB',null,.5,'angry'),L("WE'RE THE LANDLORDS HERE. REMEMBER THAT.",'RB',null,.4,'angry'),L('THE GOOSE HAS BEEN WARNED!','NEW',null,.3,'angry'),L('LOUDER MEANS TRUER! LOOK IT UP!','NEW',null,.1,'angry')]},
 GUARD:{over:[
  L('Halt! ...Or go. Both are good.','NEW',null,.5,'happy'),L('I am standing so well today. Nobody has said it.','NEW',null,.2,'happy'),L("BEAUTIFUL. WE'LL BUILD A RESORT.",'SO',c=>!!c.flags.dome,1.5,'joy')]},
 GYM:{over:[
  L('On your left! ...Fine. On my left.','NEW',c=>!at(c,/pushup|press|rest|bench|table/),1),L('Ninety-eight. Ninety-nine. Four.','NEW',c=>at(c,/pushup|press/),3),L('Pain is weakness leaving through the shorts.','NEW',c=>!c.rain,.4),
  L("I don't eat. I refuel. Pass the butter. All of it.",'NEW',c=>at(c,/table/),2.6),
  L('That sprout is on something.','NEW',c=>!c.rain&&c.n>1,.2)]},
 SAV:{over:[
  L('Hydrate.','MD'),L('You good? For real?','SO',null,.4),L('Three bed, two bath, one curse. Price reduced.','NEW',c=>c.h>=8&&c.h<18&&!c.rain,1.5),
  L("Listing sign! Listing sign is an umbrella! It's waterproof! It's a feature!",'SO',rain,3,'surprised'),L('I just sold the chair you want.','NEW',c=>at(c,/table/),2.6),L('Great bones. We found them in the basement.','NEW',c=>c.h>=8&&c.h<18&&!c.rain,1)]},
 GASGUY:{over:[
  L('Would not recommend.','RB'),L('Air is free.','RB'),L('I reviewed the sunset yesterday. Too orange.','OC',c=>c.h>=17&&c.h<20.5&&!c.rain,2),L('The bread touched me. One star.','NEW',c=>at(c,/table/),2.6),L('You walk loud. One star.','NEW',null,.5),L('Rain. Zero stars. It got in the chair.','NEW',rain,2)]}};
/* Corbin asks, somebody answers. The question is always his own */
export const KISSES={MAMA:['NOT near the baby, Corbin.','OC'],ELDER:['On the cheek, you sweet boy.','OC'],GASGUY:['Two stars.','OC'],MARCUS:["Bro. I'm flattered. I'm also taken. By debt.",'NEW'],DEREK:['Nope. ...Nice flower.','NEW'],GYM:["I'm in training.",'NEW'],
 /* most of these are words of their own from elsewhere */ERIN:['Go water yourself.','RB'],SAV:['Hydrate.','MD'],RANGER:['No.','SO'],BAKER:["I'd rather kiss the oven.",'NEW'],LAMPER:['No dental.','NEW'],HATS:["I haven't been touched since spring.",'NEW']};
const Q=(a,la,b,lb,s,w,o)=>({a,la,b,lb,s,w,...o});
/* two people, one line each. r: how far apart they may be (5.4 m), for those who shout. A pair comes back only when all that could play have played */
export const PAIRS=[
 Q('PIP','Three thousand years ago this valley was promised to sprouts and buddies. Who keeps a promise that long?','ELDER','The light, I guess.','2D'),
 Q('MARCUS','Erin. Erin. What if the garden was a business.','ERIN',"It's a garden, Marcus.",'SO',c=>!c.rain),
 Q('RANGER','Saw a fox by your beds.','ERIN',"Louie's going to be SO mad.",'SO'),
 Q('RANGER','Your dogs were in my woodpile.','MARCUS','They were inspecting it, bro. Free of charge.','SO'),
 Q('PIP','Ranger! Can I come on patrol?','RANGER','Mark your turns, kid.','OC',null,{r:13}),
 Q('MARCUS','Mama! Big idea.','MAMA','I have been up since four. No.','SO'),
 Q('RANGER',"Ma'am.",'MAMA','Finally. Manners.','SO',null,{r:28}),
 Q('MAMA','She is finally asleep.','ELDER','Then you sit too, dear.','OC'),
 Q('MARCUS','Sav. Bro. Lazy river. Hear me out.','SAV','Hydrate, Marcus.','SO'),
 Q('SAV','You ever think about selling the cabin?','RANGER','No.','SO'),
 Q('SAV','You good? For real?','MAMA','No. But thank you for asking. Nobody asks.','SO'),
 Q('GASGUY','Your woods. One star. Something bit me.','RANGER','I know. I paid it.','NEW',null,{r:17}),
 /* ours: he shouts, the other one agrees, the King says temporarily */
 Q('GVIR','I AM IN CHARGE HERE!','GUARD','He is. I said it first.','NEW',null,{r:12,fa:'angry',fb:'happy'}),
 Q('GUARD','What are we guarding again?','GVIR','THAT IS A SECRET! ...What did they tell YOU?','NEW',null,{r:12}),
 Q('GVIR','WHO LET THE GOOSE IN?','GUARD','Me. My idea. Did I do great?','NEW',null,{r:12,fa:'angry',fb:'happy'}),
 Q('GVIR','WHO IS IN CHARGE HERE? ME!','BIBI','Wonderful. Temporarily.','NEW',null,{r:9,fa:'angry',fb:'happy'}),
 Q('BIBI','Everything is temporary.','GUARD','I was about to say temporary.','NEW',null,{r:9,fb:'happy'}),
 Q('BAKER',"You're late.",'LAMPER',"It's dark. That's when I start.",'NEW',c=>c.h>=17||c.h<7),
 /* at the table he goes round and asks them all himself (life-habits.js) */...Object.entries(KISSES).map(([b,[t,s]])=>Q('KISS','Can I get a kiss?',b,t,s,c=>!sup(c))),
 Q('MARCUS','It just needs a tap, bro.','DEREK','You hit it with a pipe Tuesday.','NEW',c=>!sup(c)),
 Q('BAKER',"That's four.",'GYM','Four is a warm-up.','NEW',c=>c.h>=6&&c.h<18.5),
 Q('HATS','I made you a hat, dear.','GYM','It says SECOND.','NEW'),
 Q('PIP','What does the pole do?','LAMPER','Gets me out of the house.','NEW'),
 Q('ELDER','I smell pie.','BAKER','That is your blanket, Grandad.','NEW',c=>!c.rain),
 Q('ERIN','Marcus. Did you water the parsley?','MARCUS','Every morning, bro.','NEW',c=>c.h>=9.3&&c.h<13.5&&!c.rain,{p:1}),
 Q('MARCUS','Bro. Did you just rip one?','DEREK','Van does that.','NEW',c=>!sup(c)),
 Q('DEREK','You take the mattress.','MARCUS','Bro. We BOTH take the mattress.','NEW',c=>(c.h>=18||c.h<3)&&!sup(c))];
