/* ================================================================
   MISTAKE BAY - more cold opens and tags, Trish versus Diane,
   a dog's day, and more moves for the scene.
   All pools.
   ================================================================ */
(function(){
const LE=globalThis.LE,C=LE.CAST;

/* ---------- cold opens: any two of them, before the title ---------- */
LE.COLD.push(
 {set:'diner',do:["x: I ordered the soup.","y: And?","x: They brought me a man. He says he's the soup. ^","y: Is he good?","x: He's lukewarm. ^^"]},
 {set:'gas',do:["x: What's 'blue' flavor?","y: Don't.","x: I just want to know what it is.","y: Nobody knows. Vern doesn't know. The machine knows. The machine won't say. ^^"]},
 {set:'laundry',do:["x: Somebody stole one of my socks.","y: Just one?","x: Just one. They left a note. It says 'you know what you did'. ^","y: Do you?","x: ...Yeah. ^^"]},
 {set:'lot',do:["x: I've been parked here so long the lines moved.","y: Lines don't move.","x: They do around me. ^^"]},
 {set:'stand',do:["x: Is this tomato organic?","y: It's a tomato.","x: Is it local?","y: It grew. Twenty feet away. You can see its family. ^","x: ...I'll take two. Out of guilt. ^^"]},
 {set:'gutter',do:["x: First drink of the day.","y: It's eleven at night.","x: It's been a long day. It started this morning. ^^"]},
 {set:'living',do:["x: Have you seen the remote?","y: You're sitting on it.","x: I know. I'm asking if you've SEEN it. Emotionally. ^^"]},
 {set:'dogpark',do:["x: Which one's your dog?","y: I don't have a dog.","x: Then why are you here?","y: To feel something. ^","x: ...Same. ^^"]},
 {set:'hall',do:["x: Is there a meeting today?","y: There's always a meeting.","x: About what?","y: The meeting. ^^"]},
 {set:'roof',do:["x: You can see the whole town from up here.","y: It's a small town.","x: You can see the whole town from down there too. This is just higher. ^^"]},
 {set:'church',do:["x: I came here to confess.","y: I'm not a priest. I'm just sitting here.","x: That's fine. I just need a witness. ^","y: Go ahead.","x: I've never once read the terms and conditions. Not one. ^^"]},
 {set:'cemetery',do:["x: Whose grave is this?","y: Nobody's. It's a spare.","x: Who buys a spare grave?","y: The Mayor. He has three. 'In case.' ^^"]},
 {set:'creek',do:["x: Is the water clean?","y: Define clean.","x: Is there a shoe in it?","y: There's a shoe in it. ^^"]},
 {set:'kitchen',do:["x: What are you making?","y: Toast.","x: You've been making toast for an hour.","y: It's artisanal toast. It's being made by an artist. Who's bad at toast. ^^"]},
 {set:'van',do:["x: Why does the van smell like cinnamon?","y: Don't ask about the van.","x: I'm asking about the cinnamon.","y: The cinnamon is covering something. Don't ask what. ^^"]},
 {set:'office',do:["x: I need to file a complaint.","y: About what?","x: The complaint process. ^","y: That's form nine.","x: Where's form nine?","y: You have to file a complaint to get it. ^^"]},
 {set:'yard',do:["x: Why is there a boat in your yard?","y: It came with the house.","x: You don't have a house. You have a yard.","y: It came with the yard. ^^"]},
 {set:'basement',do:["x: What's that noise?","y: The house settling.","x: It said my name.","y: It's settling a score. ^^"]},
 {set:'pier',do:["x: Caught anything?","y: A cold. A boot. A man's will. ^","x: Whose?","y: Mine, apparently. I'm leaving everything to the fish. ^^"]},
 {set:'dispensary',do:["x: What do you recommend?","y: For what?","x: For this. All of this. The whole thing. ^","y: That's a strong one.","x: I'll take two. ^^"]},
 {set:'gas',do:["x: Pump four's been saying 'please pay inside' for nine years.","y: Has anybody?","x: Paid inside? Once. Nobody's seen him since. ^^"]},
 {set:'diner',do:["x: This coffee tastes like a decision.","y: A good one?","x: A permanent one. ^^"]},
 {set:'living',do:["x: Do you hear that?","y: The hum?","x: There's a hum?","y: ...Oh, you meant the dog. Never mind. Forget the hum. ^o"]},
 {set:'lot',do:["x: My horoscope said today I'd meet someone important.","y: And?","x: I met you. ^","y: Thanks.","x: So it's wrong. ^^"]},
 {set:'gutter',do:["x: Is it trivia night?","y: Every night's trivia night. Nobody's ever got one right.","x: What's the question?","y: Same one. 'What is the Dome for.' ^^"]});

/* ---------- tags: after the story, before the credits ---------- */
LE.TAGS.push(
 {set:'van',do:["*The van, night. {lead} and {mark} eating gas station sushi.","lead: Was today a good day?","?riff mark huh","lead: Yeah. Mine either. ^","*The sushi moves. Slightly. Nobody mentions it. ^^"]},
 {set:'living',do:["lead: I want to apologize.","foil: For what?","lead: I don't know yet. But I want to get it in early. ^","foil: That's mature.","lead: It's strategic. ^^"]},
 {set:'roof',do:["*A rooftop. {lead} and {mark}, looking up at the Dome.","lead: Do you think there's stars up there?","mark: There's a lid up there.","lead: But past the lid. ^","mark: Probably a second lid. ^^"]},
 {set:'diner',do:["lead: I learned something today.","foil: What?","lead: I can't remember. But I'm proud of it. ^^"]},
 {set:'gutter',do:["lead: Same time tomorrow?","foil: We say that every night.","lead: And we're always here.","foil: That's the sad part.","lead: That's the beautiful part. ^","foil: It's both. ^^"]},
 {set:'stand',do:["*The farm stand, closing time. {lead} buys the last tomato.","lead: For the road.","mark: You don't have a road.","lead: For the idea of a road. ^^"]},
 {set:'lot',do:["lead: You know what, I think it all worked out.","foil: Nothing worked out.","lead: Right. But it FELT like it did. ^","foil: That's just exhaustion.","lead: Best feeling there is. ^^"]},
 {set:'laundry',do:["*The laundromat. {lead} and {mark} watching a dryer like it's television.","mark: What's on?","lead: Somebody's whole week. Round and round. ^a","mark: Any good?","lead: There's a twist. It's a red sock. ^^"]},
 {set:'creek',do:["lead: Do you ever feel like we're being watched?","mark: Every day.","lead: By who?","mark: Dale. ^^","*Across the creek, a man with a bowl of soup waves. ^^"]},
 {set:'kitchen',do:["lead: I'm going to be better tomorrow.","foil: You said that yesterday.","lead: And today I was. A tiny bit. In one way. ^","foil: Which way?","lead: I don't want to jinx it. ^^"]},
 {set:'pier',do:["*The pier at sunset, under the Dome. {lead} and {foil} with their feet over the water that isn't there.","foil: Nice night.","lead: It's always this night. Same sunset. Every day. ^","foil: Still nice, though. ^a"]},
 {set:'hall',do:["lead: Do you think anyone will remember today?","foil: Somebody's writing it down.","lead: Who?","foil: There's always somebody writing it down. ^o"]},
 {set:'dogpark',do:["*The dog park after dark. {lead} on a bench. A dog nobody owns sits next to them.","lead: Rough day too?","*The dog sighs. ^a","lead: Yeah. ^a"]},
 {set:'basement',do:["lead: You up?","mark: It's four in the morning.","lead: So you're up.","mark: I'm awake. That's different from up. ^^"]},
 {set:'gas',do:["*The Gas-N-Go at closing. {lead} buys one thing. It's a lottery ticket.","lead: If I win, things change.","mark: If you win, you'll buy another ticket.","lead: ...Yeah. That's the change. ^^"]});

/* ---------- TRISH VERSUS DIANE: the roommate crash-outs ---------- */
const DR=[["*TRISH'S kitchen. The thermostat is set to 74. TRISH set it to 68 an hour ago. Nobody else lives here. Except DIANE.","trish: SEVENTY-FOUR. Who lives at seventy-four? LIZARDS live at seventy-four.","*From upstairs, faintly: a hairdryer. ^o","trish: You're DRYING YOUR HAIR in MY heat? I'M GONNA HIT YOU, DIANE. With the THERMOSTAT. I'm ripping it out of the wall and I'm coming up there. ^^"],
 ["*The fridge. TRISH'S leftover lasagna, labeled 'TRISH. DO NOT.' The label now has a second line in someone else's handwriting: 'sorry! — D.' Half the lasagna is gone.","trish: SORRY?! You ate half my lasagna and wrote SORRY? On MY label? With MY pen? ^o","june: Trish, she apologized.","trish: She apologized IN WRITING, June. That's EVIDENCE. That's a CONFESSION. ^^"],
 ["*The Yukon's driver seat has been moved. Two inches forward. TRISH can feel it before she sits down. ^o","trish: Somebody drove my car. SOMEBODY. DROVE. MY. CAR. Nobody drives the Yukon. The Yukon drives ME.","*The mileage is up four miles. There's a receipt on the dash: a farmers market. ^","trish: She went to the FARMERS MARKET in my YUKON? Without me? I LOVE the farmers market! ^^"],
 ["*TRISH'S good towels. All of them. Folded into swans. On TRISH'S bed. ^o","trish: Swans. She made swans. Out of my good towels. She's mocking me with BIRDS, June.","june: Or she was being nice.","trish: Nobody makes a swan to be nice, June. A swan is a THREAT. ^^"],
 ["*A Post-it on the bathroom mirror: 'Trish — the baby said ‘Diane’ today. Thought you'd want to know. — D.' ^o","trish: SHE TAUGHT MY GRANDDAUGHTER HER NAME? Before MINE? The baby knows 'Yukon' and 'Diane' and NOT GRANDMA? ^^","*SAPHHY, from her crib: 'Gramma Yukon.' ^a","trish: ...Okay. Okay. That's acceptable. Diane, you live. TODAY. ^^"]];
const DR_END=[["*TRISH stands at the bottom of the stairs, breathing hard. Upstairs, a door clicks shut. Very gently. Like an apology. ^","trish: Six years. One day I'm going to see your FACE, Diane. And on that day, we are going to HAVE IT OUT. ...And then maybe lunch. ^^"],["*TRISH sits down at the kitchen table. There's a cup of tea waiting for her. Still hot. Nobody saw it get made. ^a","trish: ...Damn it, Diane. ^a"],["*TRISH writes a note and sticks it on the fridge: 'DIANE. WE NEED TO TALK. — T.' An hour later there's a reply underneath: 'Okay! When? — D.' TRISH stares at it for a long time. ^","trish: ...Never. I need to be mad at you. It's all I've got some days. ^a"]];
LE.SEGX.dianerage=function(x){const R=x.R,S=x.S,T=S.town;T.dianerages=(T.dianerages||0)+1;const d=["*TRISH'S HOUSE. Somewhere upstairs: DIANE, the roommate TRISH has never seen. Six years. Today TRISH is done."].concat(x.fresh('drage',DR),x.fresh('drend',DR_END),["#log Trish crashed out about Diane. Diane did not come downstairs.","%chaos 1"]);
 return{ev:['dianerage',{}],card:['TRISH VERSUS DIANE','six years. she is done. (she is not done.)'],scene:{set:'house',on:['trish','june'],label:"TRISH'S HOUSE, THE BOTTOM OF THE STAIRS",do:d}}};

/* ---------- A DOG'S DAY: from Beef's point of view ---------- */
const BB=["blah blah blah BEEF blah blah","blah blah GOOD BOY blah blah blah","blah blah blah blah WALK? blah","blah blah CHEESE blah blah blah blah","blah blah blah NO blah blah BEEF NO","blah blah blah blah blah VET blah"];
const DOG_MID=[["*BEEF'S POINT OF VIEW: a hallway, from eight inches off the ground. Everything is legs. One set of legs is BRICK'S. They smell like the van. BEEF respects the van.","brick: Bro, "+"blah blah BRO blah blah DOG blah bro. ^^","beef: (Beef understands one word. It's 'bro'. He thinks it's his second name.)"],["*BEEF'S POINT OF VIEW: the kitchen. A crumb on the floor. The greatest discovery in the history of dogs. ^o","beef: (Beef eats the crumb. It was a raisin. Beef doesn't know raisins are bad for him. Neither do we. It was cheese. We're saying it was cheese.)"],["*BEEF'S POINT OF VIEW: the mailman. The enemy. Every day he comes. Every day BEEF scares him off. Every day he comes back. A war with no end. ^o","beef: (Beef barks nine times. The mailman leaves. Victory. Tomorrow, the war continues.) ^^"],["*BEEF'S POINT OF VIEW: MORT'S garden gate. Behind it, things only dogs can see. They wave at him. He wags at them. ^o","beef: (Beef has friends in the garden. Nobody else knows their names. He's named them all 'Cheese'.)"]];
LE.SEGX.beefpov=function(x){const R=x.R,S=x.S,T=S.town;T.beefpovs=(T.beefpovs||0)+1;const mids=R.shuffle(DOG_MID).slice(0,2),d=["*A DOG'S DAY. Everything that follows is from the point of view of BEEF. The colors are slightly wrong. Everyone is very tall.","zeke: "+R.pick(BB)+" ^","june: "+R.pick(BB)].concat(...mids,["zeke: blah blah blah... Beef? Buddy? blah blah LOVE YOU blah. ^a","beef: (Beef doesn't understand any of it. Beef understands all of it.) ^a","*Night. BEEF in the middle of the bed. Both his humans asleep on the edges. He watches over them until he falls asleep, which takes four seconds. ^a","#log A day in the life of Beef. He understood one word. It was 'bro'.","%heart 1"]);
 return{ev:['beefpov',{}],card:["A DOG'S DAY",'the whole thing, from eight inches off the ground'],scene:{set:'living',on:['zeke','june','beef'],label:"A DOG'S DAY",do:d}}};

LE.SEGW=Object.assign(LE.SEGW||{},{dianerage:3.6,beefpov:2});
if(LE.SEGOWN)Object.assign(LE.SEGOWN,{dianerage:['trish'],beefpov:['beef']});

/* ---------- more moves for the scene ---------- */
if(LE.MOVES)Object.assign(LE.MOVES,{
 savtrack:{t:"Sav's next track drops",when:(on,S)=>on.length>=1&&(S.town&&(S.town.tape||0)<7),do:on=>["*Every phone in the room buzzes at once. A file: Sav's next track. ^o","*They play it out loud. Somebody nods along. Then everybody does. ^a",on[0]+": ...That's good. Why is that good?"]},
 c9:{t:'Channel 9 walks in',when:(on,S)=>on.length>=1&&!!(S.net&&S.net.rival),do:on=>["*The door opens. A CHANNEL 9 crew. Lights, a boom mic, and CHAD LAKEVIEW'S perfect teeth. ^o",on[0]+": "+(on[0]==='brick'?"Bro. BRO. Get out, bro. This is OUR show, bro.":on[0]==='glenn'?"Arrest them. Somebody. Anybody. I'll deputize the dog.":"We're closed. We've always been closed. Go away."),"*CHAD LAKEVIEW backs out, still smiling, still filming. ^^"]},
 rage:{t:'Saphhy goes rage mode',when:(on)=>on.indexOf('trish')>=0,do:on=>["*SAPHHY, on TRISH'S hip, looks at someone. She decides she hates their face. ^o","*RAGE MODE. Eleven seconds. A sound no instrument can make. Glasses vibrate. A dog three streets away lies down. ^^","trish: Nobody make eye contact. Let it pass like weather. ^","*It passes. SAPHHY smiles sweetly. Everybody in the room is shaking. ^^"]},
 timeline:{t:'Mort shows a timeline',when:(on)=>on.length>=1,do:on=>{const t=on.find(id=>id!=='mort')||on[0];return(on.indexOf('mort')<0?["+mort"]:[]).concat(["mort: "+C[t].name+". Would you like to see the timeline where you made different choices? You won't like it. Nobody does.","@fx cuton","*ANOTHER TIMELINE: "+C[t].name.toUpperCase()+" is exactly the same, but with a moustache. Things went worse. ^^","@fx cutoff",t+": ...Why the moustache?","mort: It's always the moustache. ^^"])}},
 dianerage:{t:'Trish texts Diane',when:(on)=>on.indexOf('trish')>=0,do:on=>["*TRISH takes out her phone. Types for a full minute. Hits send. ^o","*Her phone buzzes back instantly. 'ok! 💕 — D.' ^^","trish: 'OK?' I sent her four paragraphs and a threat and she sent me a HEART? I'm gonna hit you, Diane. With LOVE. With the Yukon. With love AND the Yukon. ^^"]},
 bark:{t:'Beef barks at nothing',when:(on)=>on.indexOf('beef')>=0,do:on=>["*BEEF stares at an empty corner of the room. Then barks at it. Nine times. Everyone slowly turns to look at the corner. ^o",on.find(id=>id!=='beef')?on.find(id=>id!=='beef')+": ...What's in the corner, buddy?":"*Nobody asks what's in the corner.","*Something in the corner leaves. Nobody saw it. Everybody felt it. ^^"]},
 kyron:{t:'Kyron questions a number',when:(on)=>on.length>=1&&on.indexOf('kyron')<0&&!!C.kyron,do:on=>["+kyron","kyron: Sorry. Couldn't help overhearing. Somebody said a number. Which number? Who counted it? I'm just asking questions.",on[0]+": Nobody said a number.","kyron: That's what they WANT you to think. ^^","-kyron"]},
 booth:{t:'Hal and Nigel argue',when:(on)=>true,do:on=>["*The booth. HAL and NIGEL have stopped commenting on the show. They're arguing about who ate the other one's sandwich. ^o","*The whole town stops to listen. It's better than the episode. ^^","*NIGEL admits it. HAL forgives him. The show resumes. Everybody's a little disappointed. ^"]},
 patchnow:{t:'Zeke pushes a hotfix',when:(on)=>on.indexOf('zeke')>=0,do:on=>["zeke: Hang on. Hotfix. Live. Nobody move.","@fx glitch","*Everything in the room flickers. One of the chairs is now a different chair. Nobody can prove it. ^^",on.find(id=>id!=='zeke')?on.find(id=>id!=='zeke')+": STOP FUCKING WITH THE GAME, ZEKE.":"*Somewhere, Brick shouts 'stop fucking with the game' without knowing why. ^^"]},
 knock:{t:'Somebody knocks',when:(on)=>on.length>=1,do:on=>["*A knock. Three slow knocks. Everybody freezes. ^o",on[0]+": ...Who is it?","*Silence. Then, through the door, very politely: 'Soup?' ^^","*It's DALE. Nobody opens the door. DALE waits a while, then leaves the soup on the step. ^^"]},
 lights:{t:'The lights flicker',when:(on)=>on.length>=1,do:on=>["*The lights flicker. Under the hill, the hum changes pitch. Everybody looks up. ^o",on[0]+": That's normal. That's totally normal.","*The lights come back. Somebody's drink is now on the other side of the table. ^^"]},
 gossip:{t:'Somebody spills a rumour',when:(on)=>on.length>=2,do:on=>{const F=(LE.D&&LE.D.S&&LE.D.S.facts)||[],f=F.length?F[F.length-1]:null;return[on[0]+": Okay, I wasn't going to say anything, but did you hear "+(f&&C[f.who]?C[f.who].name+' '+f.d:"what Mort keeps in the drawer")+"?",on[1]+": ...Everybody heard. Everybody always hears. ^^"]}},
 mayorcall:{t:'The Mayor calls Zeke',when:(on)=>on.indexOf('zeke')>=0&&on.indexOf('glenn')<0,do:on=>["*ZEKE'S phone. The screen says 'THE MAYOR'. ZEKE answers so fast he drops it. ^o","zeke: Sir! Yes sir! ...Yes. ...Yes. ...It's Zeke, sir. ...No, that's fine. Zack is fine. ^^","*He hangs up glowing. The Mayor asked him to pick up dry cleaning. It's the best day of his life. ^a"]}});
})();
