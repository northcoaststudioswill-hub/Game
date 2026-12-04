/* =====================================================================
   RANGER, A NORMAL GUY. Goes to work every morning, home by five, a fire
   after dark. He has one dog, River, who came through the portal with him,
   and he's glad. Talk to him and he drops advice. He's not a tutorial guy;
   his little scenes just happen to teach you how things work here, the way
   a neighbor would mention it over the fence.
   Also: people don't repeat themselves (a shuffled bag of lines each, and
   more lines for everyone), and Marcus doesn't FaceTime you while he's
   standing right next to you.
   ===================================================================== */
const weekend=d=>d%7===6||d%7===0;
SCHED.RANGER=(h,d)=>{if(h<7)return['in:ranger',9.7,1.3];if(weekend(d))return h<10?['out',-22,-3.4]:h<16?['out',31,-8]:h<22?['out',-20,-13.4]:['in:ranger',9.7,1.3];
 return h<8.6?['out',-22.4,-3.6]:h<17.2?null:h<17.8?['out',-22.4,-3.6]:h<22?['out',-20,-13.4]:['in:ranger',9.7,1.3]};
Object.assign(LINES.RANGER,{m:["Off to work. Same as every day. River, stay. ...River, I said stay.","Morning. Coffee in the truck. Back by five.","Work. Eight to five. It's boring. I love it.","River walked me to the end of the street again. He does that."],
 d:["Weekend. No work. I'm going to sit in that meadow and do nothing on purpose.","River found a stick. He's very proud. Let him have this.","Nice day. Don't waste it on chores. Or do. Up to you."],
 e:["Home. Long day. Fire's going in a bit.","River came through the portal with me. Didn't have to. Glad he did.","Work was fine. Work's always fine. That's the point of it."],
 n:["Stars are out. Good night to sit by a fire and not think about anything.","River's asleep on my boots. I'm not moving till he does."],
 c:["...You're staring at the fire like it owes you money.","Drink some water. Sit down. River will supervise."]});
MEET.RANGER={sub:'WORKS 8 TO 5. HAS A DOG. GIVES ADVICE.',mem:"The slopverse? ...Yeah. I was there. Out past the melting trees. Don't talk about it much. I grabbed the last sprout and held on.",
 want:["Normal, for me: work. Home by five. A fire after dark.","And River. My dog. He came through the portal with me. Didn't have to. I'm real glad he did."],end:"If you ever need to know how something works around here, just ask. I've been here a week longer than you."};
/* River, always somewhere near Ranger */
const RIVER={col:'#6a5a48',col2:'#d8c8b0',band:'#3a8a3a',s:1.05};
on('drawActors',sc=>{const n=npc.RANGER;if(!n||n.sc!==sc||asleep('RANGER',hour()))return;const a=(n.ang||0)+2.2,x=(n.seat?n.seat[0]:n.x)+Math.sin(a)*.9,z=(n.seat?n.seat[1]:n.z)+Math.cos(a)*.9;c3Dog(x,z,n.ang||0,Object.assign({},RIVER,{walk:n.mv?n.walk:0,sit:!n.mv,up:.2,y:sc==='out'?undefined:0}))});
on('objsOut',out=>{const n=npc.RANGER;if(n&&n.sc==='out'&&!travelling(n)){const a=(n.ang||0)+2.2;out.push({k:'scout',x:n.x+Math.sin(a)*.9,z:n.z+Math.cos(a)*.9,r:.9,label:'PET RIVER'})}});
on('use',o=>{if(o.k!=='scout')return false;SFX.heart();S.stats.scout=(S.stats.scout||0)+1;if(!S.talked.scout){S.talked.scout=1;addHeart('RANGER',1)}say(null,pick(["River leans his whole weight on your leg. That's a hug, in dog.","River sniffs you. He can smell Louie. He forgives you.","River rolls over. Ranger says he never does that for anyone. He does it for everyone."]));return true});
/* Ranger's advice: little scenes, in his own words */
const RADV=[
 ['normal',()=>!S.seen.rNormal,["You got a phone? Course you do. There's a thing on there, NORMAL. Shows what everybody's after.","I check it with my coffee. Saves me from guessing what people want. I'm bad at guessing."]],
 ['bowl',()=>(S.stats.bowl||0)<3,["Saw Louie staring at his bowl through your window this morning. Long stare.","Here's a trick. Ask Erin if she fed him before you do. Saves you both a lecture. Mostly saves Louie from getting fat."]],
 ['decor',()=>!(S.decor||[]).length,["Moved my rug the other day. Just walked up to it and picked it up. Turned it, put it down.","Your pause menu does that too. DECORATE. Walk up to a thing, move it, turn it. Little stuff goes on tables now. Learned that the hard way. Lamp under a table. Don't."]],
 ['favors',()=>(S.stats.favors||0)<3,["There's a board by the Lantern. Three little favors, every morning. Bring somebody a soda, water a plant.","Do all three and people owe you. It adds up. Shekels, too."]],
 ['lot',()=>lotCount()<3,["That empty lot across from my place? I fenced it off. Figured you all needed somewhere that's yours.","Buy stuff at the sign by the gate. Put it down inside the fence. People'll show up. They always do."]],
 ['sprouts',()=>Object.keys(S.gsprouts||{}).length<2,["Out past the meadow there's a patch where the little ones grow out of the ground. You can take one home a day.","Each kind's good at something. Blue ones water. Green ones grow. The yellow ones are fast. Ask 'em nicely, once a day."]],
 ['money',()=>S.shek<60,["Tight on shekels? Marcus's van takes help nine to four. Sav buys beats. Your pocket sells flowers.","Don't do the scratch tickets. ...Or do. I'm not your dad."]],
 ['sleep',()=>true,["Bed after eight. If you're up past two you'll just fall asleep wherever you are. Erin finds you. Every time.","There's a backup of your morning, too, if a day goes sideways. Settings. Nobody needs to know."]],
 ['rain',()=>true,["Rain days, don't bother watering. The sky's got it.","And the back porch is the best seat on the street when it rains. Ask Marcus. Don't ask Marcus. He'll come over."]],
 ['bots',()=>!Object.keys(S.bots||{}).length,["Found a little robot behind my woodpile this morning. Beeped at me. Then it just... sat there.","Pretty sure there's more of 'em around. Ten, maybe. Don't know where they came from. Don't love that I don't know."]]];
function rangerAdvice(){const L=RADV.filter(([k,ok])=>!(S.radv||{})[k]&&ok());if(!L.length)return false;const [k,,lines]=L[0];(S.radv||(S.radv={}))[k]=1;if(k==='normal')S.seen.rNormal=1;S.stats.advice=(S.stats.advice||0)+1;
 const n=npc.RANGER,x=n?(n.seat?n.seat[0]:n.x):P.x,z=n?(n.seat?n.seat[1]:n.z):P.z,sc=n?n.sc:P.scene,a=Math.atan2(P.x-x,P.z-z)+.9,cam=t=>[x+Math.sin(a)*2.6,1.5,z+Math.cos(a)*2.6,x,1.1,z,44];
 if(n&&!n.seat){n.ang=a;n.route=[];n.mv=0}cut=mkCut([{cap:['',pick(["Ranger leans on the fence like he's been waiting to mention something.","Ranger nods at you. River wags."])],sc,cam},...lines.map(s=>({cap:['RANGER',s],sc,cam})),{cap:['RANGER',pick(["Anyway. That's all I got.","Anyway. River says hi.","Anyway. Don't tell Marcus I'm helpful. He'll want a cut."])],sc,cam}]);return true;}
const talkTo4=talkTo;talkTo=function(id){if(id==='RANGER'&&(S.met||{}).RANGER&&!asleep(id,hour())&&(!S.talked.radvToday||Math.random()<.35)){S.talked.radvToday=1;hook('talk',id);if(!S.talked[id]){S.talked[id]=1;addHeart(id,1)}if(rangerAdvice())return}talkTo4(id)};
ACH.push(['GOOD NEIGHBOR ADVICE',"Hear 5 of Ranger's tips",()=>(S.stats.advice||0)>=5,15]);

/* ---------- nobody repeats themselves: a shuffled bag of lines per person ---------- */
const BAGS={};
function bagPick(id,pool){if(!pool||!pool.length)return'';const key=id+'|'+pool[0]+pool.length;let b=BAGS[key];if(!b||!b.length){b=BAGS[key]=pool.slice().sort(()=>Math.random()-.5);if(b.length>1&&b[b.length-1]===BAGS[key+'last'])b.unshift(b.pop())}const s=b.pop();BAGS[key+'last']=s;return s;}
/* more to say, for everyone */
LINES.ERIN.m.push("I made two coffees. One's for you. The other one's also for me.","Louie woke me up at five to tell me nothing. He just wanted me awake.","Morning. Don't look at the sink. I'm going to deal with the sink.");
LINES.ERIN.d.push("If anyone asks, I've been productive today. Don't fact check that.","The garden's doing so good. I talk to it. Don't tell anyone I talk to it.","You have something on your face. ...No, that's just your face. I like your face.");
LINES.ERIN.e.push("Okay what are we eating. And don't say 'whatever you want.' That's a trap and you know it.","Sunset's nice tonight. Come look. Bring Louie. Louie, come look.");
LINES.ERIN.n.push("Come to bed. Or don't. But be quiet about it.","Last one up turns off the lights. That's you. It's always you.");
LINES.MARCUS.m.push("Bro, I've been up since five. Not like Mama. Different five.","Morning, J. That's a term of endearment now. Since today.","I got three calls already. Two were my mom. One was a pipe.");
LINES.MARCUS.d.push("Bro. New idea. Don't laugh. ...You laughed. J.","The dogs ate a whole shoe. Not mine. I don't know whose. That's the scary part.","I supervised a guy fixing his own sink today. Charged him. Bro, it's a service.","Prince bit Diesel. Diesel didn't notice for a minute. Then he was SO mad.");
LINES.MARCUS.e.push("You eat yet? I got leftover nothing. Want some?","Sunset's making the truck look crazy. Look at her. That's a business truck.");
LINES.MARCUS.n.push("Can't sleep. Thinking about pipes. And lazy rivers. And pipes for the lazy river.","Bro, it's late. Why are you awake. ...Why am I awake.");
LINES.SAV.m.push("Showing at nine. Coffee at eight. Panic at eight thirty.","Morning, bro. Hydrate before you caffeinate. That's not a saying. It is now.");
LINES.SAV.d.push("Client asked if the house was haunted. I said only by good vibes. He bought it.","Real estate's ninety percent listening. Ten percent knowing where the light switches are.","My mom called. She says hi. She doesn't know you. She says hi anyway.");
LINES.SAV.e.push("Studio tonight. If you hear a weird sound from my place, that's art.","Long day. I sold a house to a guy who only asked about the mailbox.");
LINES.DEREK.d.push("...Van's warm. Seats are good. That's my update.","Marcus is in the passenger seat talking about a business. I'm just listening. To the engine.");
LINES.DEREK.e.push("Sunsets look good through the windshield. Better than through nothing.","...Want to hear the van radio? It only plays one song. It's a good song.");
LINES.MAMA.d.push("I need a nap. Not the kid. Me. I need the nap.","She got into the flour. ALL the flour. We're fine. We're totally fine.");
LINES.RUBY.d.push("I'm a dog.","Louie is MY dog.","Can I have a juice. Can I have two juices.");
LINES.THORNBACK.e.push("...The little ones are glowing tonight. That means they're happy. Or hungry.","...You smell like the hangout. Smoke and grass. Good.");
/* Marcus doesn't FaceTime you while he's right there */
const callTick0=callTick;callTick=function(){const m=npc.MARCUS;if(m&&S.callAt&&S.min>=S.callAt){for(const Q of[P,...(coop&&PLAYERS?otherPlayers():[])])if(m.sc===Q.scene&&Math.hypot(m.x-Q.x,m.z-Q.z)<14){S.callAt=S.min+40;return}}callTick0()};
