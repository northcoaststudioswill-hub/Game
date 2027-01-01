/* LANTERN BAY, every word of it. What a thing costs, how it looks and the honest sentence under it (`ad`) are the yard's own (home/yard-list.js and whoever brings more with G.yard.add); this page only says who sells it and what people thought of it.
   ADS n: [seller, silly title, [who, stars, words], ...]   the first review is always on the card, the rest when it is opened
   Rules of the house (docs/phone.md 5): GAS GUY always two stars. ERIN one word too honest. DEREK always five. CORBIN only ever asks for a kiss. LOUIE cannot write. Nothing rude from or to PIP, RUBY and SCOUT.
   King Bibi is a parody of himself and gets none of anybody else's bits. Nobody from anywhere else buys here.
   Lines marked D are from docs/phone.md, ALL OTHERS ARE OURS: the owner may strike any of them. */
export const SLOGAN='you want it? somebody died with it';/* D */
/* a few big kinds. id, name, which families of the yard */
export const KINDS=[['sit','SIT',['SEATS','SESH']],['play','PLAY',['PLAY']],['green','GREEN',['GREEN','GROW']],['wet','WET',['WATER']],['look','LOOK',['STONE','SIGNS','LIGHT']],['floor','FLOOR',['PATHS']]];
export const ADS={
 /* the ground */
 1:['MARCUS','DIRT. PRE-WALKED',['GASGUY',2,'It is the ground. I already had ground.'],['DEREK',5,'walked on it. would walk again']],
 3:['MARCUS','STREET (FELL OFF A TOWN)',['ERIN',3,'There is a hole in the square. The hole is the exact shape of our path.'],['BIBI',5,'I opened this street. It vanished. I opened it again.'],['GASGUY',2,'Hard.']],
 4:['DEREK','WOOD BUT FLAT',['MARCUS',5,'creaks when i step on it. so do i'],['RANGER',3,'I knew that tree.'],['GASGUY',2,'Got a splinter. Named it.']],
 5:['ELDER','THREE STONES. COUNT THEM',['GASGUY',2,'Three stones. Two stars.'],['PIP',4,'i fell off the middle one. on purpose. twice'],['ELDER',1,'I SOLD THESE. HOW DO I GET THEM BACK']],
 7:['SAV','BEACHFRONT. SEA PENDING',['MAMA',1,'it is in the diapers. it is in the PHONE'],['GYM',4,'RAN ON IT. WENT NOWHERE. GREAT WORKOUT.'],['GASGUY',2,'Found half a sandwich. The wrong half.']],
 /* green */
 22:['ERIN','ROUND BUSH, SLIGHTLY OCCUPIED',['GASGUY',2,'It looked back.'],['MARCUS',5,'very private. nobody use it before thursday'],['RANGER',5,'Bush.']],
 23:['RANGER','KNEE HIGH. HONEST',['ERIN',3,'Keeps nobody out. I checked. Marcus is in here.'],['DEREK',5,'fell over it at night. stayed there. good night, good hedge']],
 24:['HATS','POINTY FRIEND, COLD HEAD',['MAMA',5,'stands there. says nothing. needs nothing. perfect'],['GASGUY',2,'Grew a hat overnight. I ordered a bush.']],
 25:['PIP','LOUIE BUT A BUSH BUT LOUIE',['LOUIE',5,'(he answered it. for a while)'],['ERIN',4,'The leg is up. It is always up. I cut around it for one hour, Will.'],['GASGUY',2,'It pissed on me in the rain. The real one does not wait for rain.']],
 26:['LAMPER','WALK THROUGH. PRETEND',['KISS',5,'Can I get a kiss?'],['ERIN',5,'Nobody type the word wedding. I can hear you all typing.'],['BIBI',5,'I walked through it. History did too, behind me.']],
 /* what grows */
 9:['ERIN','TREE (BABY)',['MARCUS',5,'came for the shade. stayed for the bathroom'],['RANGER',5,'That one will be all right.'],['GASGUY',2,'Slow.']],
 10:['ERIN','TREE WITH SNACKS',['PIP',5,'i shook it and a GUY fell out'],['GASGUY',2,'Lunch hit me on the head. Fresh, though.']],
 11:['ERIN','PINK. CRIES EVERY MORNING',['MARCUS',4,'i held it in. for THIS tree. thats love'],['HATS',5,'I stood under it and wept, dear. It wept back.'],['GASGUY',2,'Sneezed eleven times. It started it.']],
 13:['PIP','BERRIES (SOME LEFT)',['BAKER',3,'It is berry. It is not raisin. I checked with a knife.'],['GASGUY',2,'Sweet. Then somebody small bit me.']],
 14:['RANGER','TALL GRASS WITH PRIVACY',['DEREK',5,'good for one thing. bring your own leaf'],['ERIN',4,'You can see the hat. You can always see the hat.'],['GASGUY',2,'Occupied.']],
 15:['ERIN','FLOWERS. THEY LISTEN',['GASGUY',2,'Smells like somebody is trying.'],['MAMA',5,'told them everything. they are dead now. so are my problems']],
 16:['ERIN','THE SAME BUT LONGER',['MARCUS',5,'told erin length isnt everything. she laughed until supper'],['GASGUY',2,'Too long. People say that to be nice. I mean it.']],
 18:['HATS','THEY ARE LOOKING AT YOU',['MAMA',1,'they turned round. ALL of them. i was crying. they WATCHED'],['DEREK',5,'they look at will. for once its not me'],['GASGUY',2,'I looked away first.']],
 19:['MARCUS','PARSLEY, PRE-SEASONED',['ERIN',1,'It is YELLOW, Marcus.'],['BAKER',1,'I no longer cook with it. Do not ask. Do not ask what was in Tuesday.'],['LOUIE',5,'(a fresh signature)']],
 21:['SAV','GLASS HOUSE. LIGHT. NO SECRETS',['DEREK',5,'changed my pants in there. learned about glass'],['GASGUY',2,'You can see right in. I saw Derek.'],['ERIN',4,'The carrots have not looked up since.']],
 /* seats */
 39:['DEREK','LOG',['RANGER',5,'Log.'],['GASGUY',2,'Log.'],['MARCUS',5,'sat down tuesday. somebody bring soup']],
 40:['ELDER','SEAT. ONE OWNER. ONE BOTTOM',['GYM',1,'CAUGHT PEOPLE RESTING ON IT.'],['GASGUY',2,'Sat. Stood up. That was the whole thing.'],['KISS',5,'Can I get a kiss?']],
 41:['BAKER','TABLE. WIPED ONCE',['MAMA',5,'there is room UNDER it. tell nobody where i am'],['MARCUS',4,'ate on it. ate under it. ate some of it'],['GASGUY',2,'Wobbles. So does the pie.']],
 42:['MARCUS','EXECUTIVE OFFICE',['DEREK',5,'it folded up with him in it. five stars for the chair'],['ERIN',2,'He calls it work. I have seen him work. I cannot tell the difference.']],
 43:['SAV','OPEN PLAN. SLEEPS 1.5',['MAMA',5,'got stuck. nobody could reach me for four hours. best holiday of my life'],['GYM',1,'IT WON.'],['GASGUY',2,'Threw me out. I have been thrown out of better.']],
 44:['SAV','LOVE SEAT. LOVE SOLD SEPARATELY',['MARCUS',3,'tried it alone. it squeaked. we both said it was the seat'],['KISS',5,'Can I get a kiss?'],['ERIN',5,'Do not sit on the left side. That is my side. That is all I will say.']],
 45:['HATS','FOR VERY SMALL BOTTOMS',['GASGUY',2,'One cheek. Two stars.'],['DEREK',5,'sat on it. now i cant find it. im going to stand for a while']],
 82:['MARCUS','COUCH. DIP NOT INCLUDED IN PRICE',['ERIN',2,'It has a smell. The smell has a NAME.'],['DEREK',5,'found my keys in it. found marcus keys. found a guys keys'],['GASGUY',2,'I sat in the dip. I have regrets and a damp back.']],
 83:['MARCUS','GLASSWARE (FANCY)',['DEREK',5,'see one send one. five stars. six. whats a star'],['SAV',3,'Hydrate.'],['GASGUY',2,'Coughed until I gave it three stars. Then I came down.']],
 84:['MARCUS','RUG. LOAD BEARING',['LOUIE',5,'(rolled on it. then on something dead. then on it)'],['ERIN',3,'There is no room for it to tie together. I told him. He had to sit down.']],
 /* signs and cloth */
 47:['RANGER','THAT WAY',['GASGUY',2,'Followed it. It was here.'],['ELDER',1,'IT POINTED AT ME. I WENT THERE. I WAS ALREADY THERE'],['SCOUT',5,'it points at a SECRET. i dug. it was more ground. thats what they WANT']],
 48:['LAMPER','SIGN. TALKS FIRST',['MARCUS',5,'read it twice. thats my book for the year'],['BIBI',3,'I have seen many signs. This one is not about me. That can be fixed.'],['GASGUY',2,'I read it out loud. Nobody clapped.']],
 52:['ERIN','BARELY USED. NEVER OBEYED'/* D */,['LOUIE',5,'(a paw. then the other thing)'],['MARCUS',5,'very clear letters. great thing to aim at'],['GASGUY',2,'Read it too late.']],
 53:['DEREK','POLE (COMES WITH A FLAG)',['GVIR',5,'THIS FLAG IS IN CHARGE HERE.'],['GASGUY',2,'It waved. I did not wave back.'],['LOUIE',5,'(he has read it with his leg)']],
 55:['HATS','ONE SOCK. HE HAS NO FEET',['MARCUS',5,'when the wind picks up it gets BIG. i had to go sit down'],['ERIN',3,'Grown men stand in front of it and go quiet. It is a SOCK.'],['GASGUY',2,'Where is the other one.']],
 101:['SAV','ONE OWNER. GREAT BONES. SITS FOUR SEASONS'/* D */,['MARCUS',5,'did not know about the flowers. five stars'/* D */],['ERIN',4,'It is a PLANTER. That is not fertilizer, Marcus.'],['GASGUY',2,'No door. No paper. Nice tulips.']],
 /* stone */
 57:['ELDER','SMALL MAN. HEAVY',['DEREK',5,'dropped it on my foot. great stone. bad foot'],['HATS',5,'I put a hat on him. He said nothing. I cried, dear.'],['GASGUY',2,'He judged me. Fair.']],
 58:['PIP','GOOSE!! HAS CLOTHES!!',['GASGUY',2,'She changed while I was looking at her.'],['MARCUS',5,'bro. the wedding dress one. dont tell anyone i wrote this'],['MAMA',4,'she has more outfits than me. she is CONCRETE']],
 59:['LAMPER','HE FACES YOU. HE ALWAYS FACES YOU'/* D */,['ERIN',1,'He was in the bath.'/* D */],['GASGUY',2,'One star for each.'],['DEREK',5,'nice not to be the only one']],
 60:['MARCUS','WILL BUT HOT',['ERIN',3,'Who is that?'/* D */],['GASGUY',2,'Generous. In places.'],['MARCUS',5,'i made the jaw myself bro'/* D */]],
 /* light */
 64:['RANGER','NOT A SNACK',['MARCUS',5,'had one. the log is my dad now'],['LAMPER',1,'They do my job and they do it for free.'],['GASGUY',2,'Tasted like Tuesday. Saw Wednesday.']],
 66:['BAKER','FIRE, SMALL, YOURS',['GASGUY',2,'Hot. It said so. I touched it anyway.'],['LAMPER',5,'Something to sit next to that does not walk off.'],['DEREK',5,'dried my socks on it. they are part of it now']],
 67:['PIP','THE MOON',['ELDER',5,'I KNEW IT WAS THAT CLOSE'],['GASGUY',2,'The other one is bigger.'],['LOUIE',5,'(six seconds of howling)']],
 69:['SAV','ADDS A BALLROOM. NO ROOM NEEDED',['DEREK',5,'my ass went first. i followed'],['MAMA',5,'ruby stared at it for one hour. ONE HOUR. i sat DOWN'],['GASGUY',2,'I did not dance. My foot did.']],
 /* play */
 70:['GYM','UP. DOWN. THAT IS ONE SET',['MARCUS',1,'derek got off. nobody told me derek got off'],['RUBY',5,'jjjjjjjjjjj'],['GASGUY',2,'Half of it was good.']],
 71:['LAMPER','LEAVES. COMES BACK. UNLIKE SOME',['MAMA',5,'somebody pushed ME for once'],['GASGUY',2,'Ended up exactly where I started.'],['GYM',3,'NO WEIGHTS. ADDED DEREK.']],
 72:['DEREK','HOLE W/ MUD',['ERIN',1,'There were eleven of them. Then they all hugged me.'],['GASGUY',2,'Warm. I did not ask why it was warm.'],['RUBY',5,'jjjj (this one is a handprint)']],
 73:['PIP','BALL',['GYM',5,'KICKED IT. IT LEFT. I RESPECT THAT.'],['GASGUY',2,'Round.'],['LOUIE',5,'(it has teeth in it. his)']],
 74:['RANGER','LOG. NOTHING IN IT. USUALLY',['MARCUS',3,'something in there held my hand. it was nice. we dont talk about it'],['DEREK',5,'got stuck halfway. quiet in there. ass was cold'],['GASGUY',2,'Same log. Less log.']],
 75:['PIP','LOUD',['ERIN',1,'WHO. WHO ORDERED THIS.'],['MAMA',1,'i know where you live. EVERYBODY lives there'],['GASGUY',2,'Heard it from the lake. Did not enjoy the lake.']],
 76:['GYM','THE GROUND BUT BETTER',['MARCUS',5,'went so high i saw my house. my house is a chair'],['GASGUY',2,'Up: fine. Down: my knees wrote their own review.'],['ERIN',4,'I went on it once. In a dress. Nobody is to discuss it.']],
 79:['MARCUS','BOTTIE. HIT HERE',['BOTTIE',4,'kinda slay gang. bit fat. who hurt u (me)'],['BAKER',5,'I brought my own rolling pin.'],['GASGUY',2,'He said thank you.']],
 80:['GYM','BAG. IT KNOWS WHAT IT DID',['MARCUS',1,'one of the faces is ME??'],['DEREK',5,'i picked marcus'],['ERIN',5,'Very calming. The Marcus face is worn through. Send another.']],
 /* wet */
 27:['DEREK','SHE SUCKS. WATER',['MARCUS',5,'you gotta talk to her first bro. ask about her day'],['GASGUY',2,'Wet hand. Tried the other hand. Wet.']],
 28:['MARCUS','SPINS. SPITS. NO MANNERS',['ERIN',4,'The beds love it. So does Marcus. In his socks. With soap.'],['GASGUY',2,'It got me twice. It came back round for the second one.']],
 32:['ELDER','ART (HE IS PEEING)',['LOUIE',5,'(a nod between professionals)'],['LAMPER',4,'He has been going for nine days. Is anybody going to ask if he is all right?'],['BIBI',5,'A monument to staying power. I sat for it, in spirit.']],
 33:['GYM','COLD. OUTSIDE. YOU',['MARCUS',3,'it has one wall. everybody was on the other side'],['GASGUY',2,'Saw the gym goer. That was not in the listing.'],['MAMA',5,'eleven minutes. ALONE. i do not care who saw']],
 34:['MARCUS','SOUP FOR FOUR PEOPLE',['ERIN',3,'I counted nine feet.'],['DEREK',5,'there were bubbles. its not a bubble tub. sorry'],['MAMA',5,'fell asleep and drank some. do NOT tell me what was in it']],
 115:['RANGER','ONE ROOM. NO QUESTIONS',['GASGUY',2,'Number one, fine. Number two, two stars.'],['SAV',4,'Cozy. Private. I have it listed as a studio.'],['MARCUS',5,'wrote my name on the wall. then my whole life. theres time in there']]};
/* a thing nobody wrote anything about yet */
export const PLAIN=['PIP','A THING',['GASGUY',2,'It is a thing. Two stars.'],['DEREK',5,'yep']];
/* today's odd one: one a day, on top, whether you have learned it or not. What the seller says instead of the honest sentence */
export const ODD={58:'She was standing in my yard. I do not have a yard.',59:'I turned him round, closed the door and went to bed. He was in the bed.',67:'I got it down with a ladder. Tell nobody it is gone.',69:'Three buyers brought it back. All three of them were limping, and happy.',75:'Somebody said it goes or I go. I asked for a day to think.',25:'It barked. ONE time. I am not sleeping.'};
/* what is not for sale, or not any more. One or two a day between the others: [seller, title, words, what is stamped across it] */
export const GONE=[
 ['ERIN','MARCUS','Free. House trained on some days. Eats anything, then complains about it.','NO BIDS'],
 ['MARCUS','HALF A BATH','The other half is a different conversation, bro.','SOLD TO DEREK'],
 ['DEREK','my sandwich','one bite out of it. two bites. ok its a crust','EATEN'],
 ['MAMA','ONE WHISTLE. TAKE IT','it is free. i will pay YOU','RUBY WON'],
 ['BAKER','ONE RAISIN','Evidence. Not for eating. I will want it back for the trial.','EVIDENCE'],
 ['BOTTIE','ur password','found it on the floor gang. its "louie". everybodys is "louie"','BANNED'],
 ['ELDER','HAT','I WANT A HAT. IS THIS WHERE I SEARCH','0 VIEWS'],
 ['LAMPER','SOMEBODY TO CARRY THE LADDER','Eight lamps a night. You do not even have to talk. You can talk.','NO BIDS'],
 ['RANGER','(a photo of his boot)','Wrong button.','STILL ON FOOT'],
 ['GVIR','THIS SHOP','WE ARE IN CHARGE OF THIS SHOP.','REPORTED'],
 ['GYM','MY LEFT KNEE','BARELY BENDS. GREAT STORY.','PICK UP ONLY'],
 ['SAV','DEREK\'S VAN, 1 BED','Walk-in kitchen. You walk in, that is the kitchen.','NOT HIS TO SELL'],
 ['BIBI','A SPEECH','Three hours. Slightly used. I am in it.','RESERVED FOR ME']];
/* his one listing, for ever */
export const KISS=['KISS','Can I get a kiss?'];
/* what the seller has to say when you press the button. Those you have not met yet have no name */
export const SOLD={MARCUS:['cash is gone bro. we dont talk about the cash','no refunds. no funds either'],DEREK:['oh. wow. ok. sold','im also the delivery. hi'],ERIN:['Sold. It is in the file.','Good. Water it. Whatever it is.'],PIP:['SOLD!! no backsies','i have a BUSINESS'],ELDER:['SOLD. WHERE DID THE MONEY GO','I PRESSED SOMETHING'],
 SAV:['Closed! Congratulations, boss. You good? For real?','Sold. Hydrate.'],LAMPER:['Sold. You could still write back.','I will miss it. It was a good listener.'],HATS:['Oh, dear. OH, dear. It is going to a HOME.','I put a hat in with it. You did not ask. Nobody does.'],GYM:['SOLD. NOW CARRY IT. NO. RUN WITH IT.','ONE MORE. YOU HAVE ONE MORE IN YOU.'],BAKER:['Sold. There is no raisin in it. Stop asking.','Fine. Take it. It never rose.'],
 RANGER:['Sold.','Yours. Be kind to it.'],'':['Sold. You never saw me. True, actually.','Pleasure. Do not turn round.']};
export const STRANGER='A STRANGER';
/* where the parcel is. By who brings it, and how far it is: 0 nobody has moved, 1 being wrapped, 2 on the road, 3 nearly there */
export const WAY={
 sprouts:[['Somebody is looking for it','In a pile. Under Derek.'],['Being wrapped','One sprout is inside the paper now. It was not like that before.'],['Three sprouts have it','One pushes. One pulls. One is IN it.'],['Nearly there','They put it down to argue about whose turn it is.']],
 derek:[['Somebody is looking for it','It is big. They still cannot find it.'],['Derek is tying it to Derek','There is a lot of string. Not much of it is on the thing.'],['Derek has it. On foot','He waved at a duck. The duck waved back. That took a while.'],['Derek is nearly there','You will hear him before you see him.']],
 van:[['Somebody is looking for it','A whole order. Marcus says he never sleeps. He is asleep.'],['Being loaded','Derek moved the mattress. Something moved in the mattress.'],['In the Flow Pros van','She is running. Nobody breathe on her.'],['The van is nearly there','Smells like it, too.']]};
export const THERE=[['At the gate','Louie has signed for it. With a leg.'],['At the gate','A sprout is sitting on it. It works here now.']],NOW=['In the last few metres','Get off me and go and look.'],WALKS=['Derek is ','The van is '],WALKS2=' m from your gate';
export const DEREKS={fold:['...I folded it.','...It bends. It didn\'t before.','...That was the front.'],sign:['...Sign here.'/* D */,'...Need a name.'],hand:['...That was my hand.','...You press hard.','...I\'m gonna leave that on.'],off:['...Ok. Bye, thing.','...Gate is extra.']};
export const END='That is everything. Most of it has been washed.',NONE='Nothing like that. Marcus can get you one by Thursday. He cannot.',TIPS={goose:'OTHER OUTFIT',bag:'OTHER FACE',board:'OTHER WORDS'},HEAD=['Everything','Things to sit on','Things to fall off','Things that grow','Things that leak','Things to look at','Things to step on'];
export const SHADOW=['SOMETHING','Not yet. Somebody has to show it to you first.'];
