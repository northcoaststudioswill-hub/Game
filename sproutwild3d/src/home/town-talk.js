/* What they say in the box when you press Talk. An entry may be a list (said one after another). Most of it is Will's own, word for word from the 2D game;
   the people of round four are at the end. What they say out loud as you go past is in life-lines.js. */
const n=G=>G.save.d.sigils.length;
export const TALK={
 ERIN:['The beds grow better when someone sings. So I sing.','A fed valley is a calm valley. That is the other half of the job.','Louie has a route. Always trust the route.','A tidy base is a happy base. Mostly.','Everything you carry home feeds the Lantern.',"If a buddy is good at a job, it will find that job.",'Kin sprouts bloom best. Leaf on leaf, dew on dew.',
  /* HR is me: hers. One a day: hers (See One). The rest is ours */['HR is me.','Complaints go in the folder. The folder is Marcus.'],'One a day. If I do more, they get competitive.','Water ones pour. Leaf ones plant. I point. Pointing is the hard part.','I planted six sprouts in a row this morning. No. I stood them in a row. It was early.','Whatever is new gets me first. Then the old ones sulk. You know how that is.'],
 MARCUS:['Bro. I got an idea. Never mind. It was bad.',"I'm not an NPC, bro. I'm between protagonists.","Erin's stand does a burger with aura, bro. I basically invented it.",'Your throwing form is terrible. The sprouts respect it anyway.','Hydro jet solves most problems. The rest are personal.','King Bibi called that dome temporary. In writing, bro.','You know what this place needs? A van. And a lazy river.','See one, send one. Works for sprouts. Works for buddies.','I would have caught that one faster. Respectfully, bro.','You built this place. I helped. A little. A lot.'],
 ELDER:['Lantern Town was three tents and a dream when I was your size, keeper.','A good base is a garden and a workshop at once. Tend both.','The Sigils are old promises. The guardians have kept them through the dark.','When I was your size this was all dark.'],
 PIP:['A wild ZIPWIG chased me home once. It just wanted my sandwich, I think.','When I grow up I want a whole FORTUNE sprout. They bring luck AND snacks.','Ranger says every place has a GUARDIAN. I hid from ours under the porch.'],
 RANGER:["No battles at my lodge, keeper. The castle in Squire's Woods has a guardian. That is the real test.",'My buddies grew up in this meadow.','Old stones hum at night.'],
 /* Corbin. He asks for a kiss and for nothing else, ever */
 KISS:['Can I get a kiss?','...Can I get a kiss?'],
 DEREK:[['Yo! The Flow Pros van died. Again.','Wild buddies chased me off the road. Your sprouts calm them down? Wild.'],'Tell Marcus the van is, uh, fine.'],
 MAMA:[['I have been up since four, keeper.','The buddies on this beach used to bring me shells. Now they hiss. Bring them the light, will you?'],'And eat something. You look thin.'],
 BIBI:[['Ah. The little keeper. Sit. I have brought a chart.','This is the Lantern. This is the night the robot nuked the Data Center. I drew it myself. With a marker.','The valley was promised to sprouts and buddies three thousand years ago. Then: dark. So: dome.'],'Bring the light to the four guardians. Four Sigils, and the dome comes down.'],
 GUARD:[["Halt. King's orders: the dome stays up till the valley is safe.",'Bring the light to the four guardians. Four Sigils, and the King might listen.'],'The IRON DOME only drops for the King. He sits in the Gloom.',
  /* ours, from here on: the King's Servant */'Guarding was my idea. I stood here once, and then it was a job.','I am guarding the... No. Do not tell me. ...Is it you?','Ben says he is in charge. The King says he is. I said yes to both. That is called balance.','Did I do great? You can say it. Slower.'],
 /* the first two are Ben Gvir's own, word for word (roster bible); the rest is ours. He is a parody of a politician: he is in charge, and nobody noticed */
 GVIR:['WE ARE IN CHARGE HERE.',"WE'RE THE LANDLORDS HERE. REMEMBER THAT.",['I am in charge here.','I AM in charge here.','...Why is nobody writing this down?'],'Nobody gets in without three Sigils! My rule! ...His rule. I said it louder.','I told the wall who is in charge. The wall had no objections.','A goose walked by. I gave it an order. It shat on my boot. Respectfully.'],
 RUBY:['MINE!','NO NAP!'],
 SCOUT:["I'm writing this down. Somebody has to.",'Do NOT read page 12.',"Shh. Ladybug. ...Gone. That's all right. I got the spots. Seven.","Derek said 'not up to code' eleven times. I counted. Noted."],
 BAKER:["It's berry. It's always berry. Everything here is fucking berry.","Dough is like people. Leave it alone and it's fine.",'I get up at four so nobody can talk to me. And here you are.'],
 LAMPER:['Eight lamps. One ladder. No dental.','I light them, I put them out. God does the same job and gets a book.'],
 HATS:["I knit forty a week. I haven't been touched since spring.",'My ex got the money. I got the sprouts. Look at their little faces. I won.'],
 GYM:['Second place is first place with a better view.','I skipped leg day once. At night I still hear them crying.'],
 SAV:["Cut the grass, paint the door, put a plant on the stair. It's not that deep.",'Long day. I sold a house to a guy who only asked about the mailbox.'],
 GASGUY:['Two stars.'],
 LOUIE:['*sniff sniff*','Woof.','(tail wag)','(found a stick)','Arf! Arf!']};
/* instead of the lines above, once the dome is down. The resort is his own line (See One, Send One, the super of King Bibi), and Will likes it */
export const AFTER={GUARD:["BEAUTIFUL. WE'LL BUILD A RESORT.",'The dome fell down. I told it to. After.','I ate a whole pie on duty. Nobody stole the pie. That is guarding.','Did I do great? You can say it. Slower.'],
 GVIR:['WE ARE IN CHARGE HERE.','Nobody goes through this gate! ...Stop going AROUND it!',"WE'RE THE LANDLORDS HERE. REMEMBER THAT.",'I yelled so hard I pissed myself. That was also an order.']};
/* said first when true, once per visit. n(G): Sigils */
const lampDark=G=>{const L=G.things&&G.things.lamps;return L&&L.length?L.some(l=>l.tier>n(G)):n(G)<2};
/* what he thinks of what he is looking at */
const VIEW=[[84,103,"It's wet. That's the whole lake."],[-180.6,96.7,'It pisses all day and they call it a fountain.'],[-371,-68,'Sand got in places. The places, one star.'],[1,247,'No roof. No bar. The ghost was rude.'],[12,40,'Smells like wet dog and good intentions.'],[301,22,"Big rock. ...It's a nice rock. Two stars."]];
export const viewOf=(x,z)=>{for(const[a,b,t]of VIEW)if(Math.hypot(a-x,b-z)<26)return t;return null};
/* the King's Servant while he stands at the open gate, not behind the throne */
const atGate=G=>{const g=G.town&&G.town.npcs.GUARD,p=G.player.pos,d=G.world.dome;return g&&!g.hidden&&d&&d.gatesOpen&&!G.save.d.flags.dome&&!d.inner(g.pos)&&Math.hypot(g.pos.x-p.x,g.pos.z-p.z)<6};
export const NOW={ERIN:G=>G.sky.isNight?'Night already. The fire is lit if you want company.':null,MARCUS:G=>n(G)===1?"One Sigil! That's my guy. Three more. Dap me up.":/* ours */G.water&&G.water.leak?"A leak? That's not a leak, bro. That's a feature with water in it.":null,BIBI:G=>G.save.d.flags.dome?'Order is restored. I was always going to do this.':null,
 GUARD:G=>G.save.d.flags.dome?"At ease. Nobody's yelled at me all day. I took my pants off. It felt wrong.":atGate(G)?'He is right up the road. Do not say I let you through.':null,
 GVIR:G=>G.save.d.flags.dome?'The dome came down because I LET it! I was yelling NO at the time.':G.world.dome&&G.world.dome.gatesOpen?'I OPENED THIS GATE! PERSONALLY! ...It opened. I was standing next to it.':null,
 RANGER:G=>n(G)>=1?"The castle shut up. First night I've slept since spring.":null,
 ELDER:G=>n(G)>=4?'Brightest street in the valley. Now I can see how ugly it is.':n(G)>=1?"The fountain's running again. Wonderful. Now I have to piss all day.":null,
 DEREK:G=>/* SP */G.water&&G.water.leak?"...It's been running since Tuesday.":n(G)>=3?"First thing I ever built that's meant to stay where it is.":null,
 MAMA:G=>n(G)>=1?'They bring me shells again. Eleven today. One was a crab. It was in my bra.':null,
 LAMPER:G=>lampDark(G)?"That one's out till its Guardian's lit. Don't look at me.":null,
 GASGUY:G=>{const g=G.town&&G.town.npcs.GASGUY;return g&&g.i>0?viewOf(g.pos.x,g.pos.z):null}};
/* lines on the notes in the hidden caches */
export const CACHE=['A tiny hat. Sprout sized.','A jar labelled NOT FOR LOUIE.','A trophy. It says SECOND PLACE.','A seed packet, filed under MOOD: HORNY.','One boot, with a flower growing in it. The foot is still helping.','A note: GONE TO THE GYM. BACK NEVER.','A circus poster from 1944. One of the snakes has been scratched out. ESCAPED, it says. CHECK YOUR TOILET.',"A fishing log. The last line: I SAW HER. SHE IS HUGE. I HAVE SHIT THE BOAT.",'A reward poster for a lake monster. It was never claimed. Somebody has drawn a dick on her. A good one.','A plaster cast of a very large footprint. Under it, in pencil: YOU KNOW WHAT THEY SAY.','A matchbook from a river town. The river on the cover is on fire. Again. It says: PLEASE DO NOT SMOKE.','A castle plan. Half of the page is blank. Where the roof should be, the builder has drawn a middle finger.','A royal notice: THE DOME IS TEMPORARY. In writing.','A bent bolt. Hold it to your ear and it goes: bzzt. PLEASE RATE THIS BOLT.','A Flow Pros card. SEE ONE, SEND ONE.','A marker drawing of the night the Data Center burned.','A clay tile with a pawprint pressed in it. Very old. So is what he stepped in first.','Chalk on a slate: THE DOME IS NOT THE SKY.','A postcard of Lantern Town, every string lit. LOVELY TIME. STILL WANT THE DIVORCE.','A page in an old hand: the valley was promised to sprouts and buddies. Keep the promise.'];
