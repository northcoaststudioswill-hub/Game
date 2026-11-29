/* ================================================================
   MISTAKE BAY - lore threads and the rival network.
   Diane (the woman in Trish's house), Brick's wife, Saphhy's parents:
   all three stay off-screen. You get glimpses, voices, notes, calls.
   Channel 9 leaks into the show: their cast, their crews, their
   sabotage. Their people are only seen on screens and described.
   Mixed edge. All pools.
   ================================================================ */
(function(){
const LE=globalThis.LE,C=LE.CAST,nm=id=>C[id].name;
const R9=S=>(S.net&&S.net.rival)||{net:'Channel 9',show:'Lake Bay Heights'};

/* ---------- DIANE: glimpses ---------- */
const DIANE=[["*TRISH'S kitchen. The good towels are folded. Folded in a way TRISH has never folded anything. Perfectly. Like a threat.","trish: She's MOCKING me. With my own TOWELS.","june: Or she's being nice.","trish: Nobody in this house has been nice since 2019. I'd know. ^^"],
 ["*A hand reaches into frame and takes the last yogurt out of TRISH'S fridge. Just the hand. Painted nails. A ring TRISH has never seen. ^o","trish: HEY. HEY! That's-- she's gone. She's FAST. June, she's fast like a ghost. With a yogurt. ^^"],
 ["*A voice through the ceiling, humming. It's a lullaby. Upstairs, SAPHHY stops crying for the first time in three days. ^a","trish: ...Okay. Okay, she can stay. For now. Until I find out who she is. Then she can stay or I hit her with the Yukon. ^^"],
 ["*The Yukon, in the driveway. Somebody has cleaned it. Inside and out. There's a tree-shaped air freshener. It smells like lavender and judgment.","trish: Nobody touches the Yukon. NOBODY.","june: It looks nice, though.","trish: ...It does look nice. I hate that it looks nice. ^^"]];
LE.SEGX.diane=function(x){const R=x.R,S=x.S,T=S.town;T.dianes=(T.dianes||0)+1;const d=["*TRISH'S HOUSE. Somewhere in it: DIANE. Six years. TRISH has never seen her face."].concat(x.fresh('diane',DIANE),["#log Diane did something in Trish's house. Trish still hasn't seen her face.","%chaos 1"]);
 return{ev:['diane',{}],card:['DIANE','she lives in trish\'s house. nobody has seen her face.'],scene:{set:'house',on:['trish','june'],label:"TRISH'S HOUSE, SOMEWHERE",do:d}}};

/* ---------- BRICK'S WIFE: off screen, always winning ---------- */
const WIFE2=[["*BRICK'S phone. The screen says 'HER'. He answers on speaker. You hear her voice for the first time. It's calm. It's terrifying.","brick: Babe-- bro-- babe. I'm at work.","*Her voice: 'You're at the Gutter. I can hear Mort.' ^^","mort: Hello, Denise.","brick: ...You know my WIFE, bro?","mort: I know everyone's wife, plumber. Yours is the only one who scares me. ^^"],
 ["*BRICK'S van. A note taped to the steering wheel. Neat handwriting.","gary: (reading) '...Dinner's at six. You know the one. Don't bring the van. Don't bring Gary. Bring Gary.'","brick: Bro, she wants you there, bro?","gary: ...She likes me. ^a"],
 ["*BRICK, on the phone, mouthing off. Mid-rant he stops. You hear one word from her end. His real first name. Just: 'Bartholomew.' ^o","brick: ...Yes, ma'am. ...Yeah. ...Yeah, I'll pick up the dry cleaning. ...I love you too. ^a","*He hangs up. Everyone in the room is staring.","brick: Bro, NOBODY heard that. Nobody, bro. ^^"]];
LE.SEGX.brickwife=function(x){const R=x.R,S=x.S,T=S.town;T.wives=(T.wives||0)+1;const d=["*BRICK'S WIFE. You never see her. She's been calling since the Dome went up. She's winning."].concat(x.fresh('wife2',WIFE2),["#log Brick's wife called. She won. She always wins.","~brick gary +1"]);
 return{ev:['brickwife',{}],card:["BRICK'S WIFE",'you never see her. she always wins.'],scene:{set:R.pick(['van','gutter','yard']),on:['brick','gary'],label:"WHEREVER BRICK IS, HIS PHONE RINGS",do:d}}};

/* ---------- SAPHHY'S PARENTS: always working, never seen ---------- */
const SAPP=[["*TRISH, on a video call. The screen shows a ceiling. A voice: 'Hi Mom! Can't talk, in a meeting. Is she walking yet?'","trish: She's been walking for a month. She ran away from me in the Yukon. She took the WHEEL.","*The voice: 'That's amazing! Gotta go! Love you! Kiss her!' The call ends. The ceiling stays on screen for a second. ^","trish: ...They didn't even point the camera at their face. ^"],
 ["*SAPHHY'S birthday. A cake. A card. Two chairs at the end of the table, empty, with balloons tied to them.","june: They said they'd try.","trish: They always try. They're very good at trying. ^a","*The doorbell. Everybody turns. It's a delivery. A giant teddy bear. A card: 'SORRY! WORK!' ^o","trish: ...She'll love it. She'll eat the eyes. ^^"],
 ["*A near-sighting. A car pulls up outside TRISH'S. Two people in suits in the front seats, both on phones. SAPHHY presses her face to the window. ^o","*The car pulls away before anyone gets out. One of the phones was still on a call. ^","trish: That's my daughter. That was my daughter in a car. On a call. With somebody she likes more than her kid. ^^"],
 ["*SAPHHY says her first full sentence. Everyone is there. Except the two people who should be.","*SAPHHY: 'Gramma. Yukon. GO.' ^^","trish: That's my girl. ...I'm going to put that on a voicemail. They'll listen to it. Eventually. On a train. ^a"]];
LE.SEGX.saphparents=function(x){const R=x.R,S=x.S,T=S.town;T.sapps=(T.sapps||0)+1;const d=["*SAPHHY'S PARENTS. Always working. Never seen. TRISH has been raising their daughter for two years."].concat(x.fresh('sapp',SAPP),["#log Saphhy's parents were nearly here. They were working.","%heart 1"]);
 return{ev:['saphparents',{}],card:["SAPHHY'S PARENTS",'always working. never seen.'],scene:{set:R.pick(['house','living','yukon']),on:['trish','june'],label:"TRISH'S, AGAIN, WITH THE BABY",do:d}}};

/* ---------- CHANNEL 9 LEAKS INTO THE SHOW ---------- */
const C9=[["crew","*A CHANNEL 9 film crew sets up on Main Street. Their lead, CHAD LAKEVIEW, has perfect teeth and a stand-in for his stand-in.","glenn: A rival production. In MY town. Filming MY citizens. Without a permit.","june: You don't issue permits.","glenn: I'm issuing one now. It's denied. ^^","*CHAD LAKEVIEW asks BRICK for directions. BRICK sends him into the lake that isn't there. CHAD goes. ^^"],
 ["poach","*VOLT gets a call. It's Channel 9. They want him for a recurring role on {show}: 'Guy Who Lives In Car'.","volt: Bro. BRO. A network wants me. A NETWORK.","brick: Bro, that's betrayal, bro. That's a J move, bro. ...What's the pay, bro?","volt: ...It's exposure.","brick: Bro, then it's free betrayal, bro. You can't even sell us out properly. ^^"],
 ["sabotage","*Somebody has replaced the town's tea in the diner with Channel 9 decaf. Everyone in Mistake Bay is calm, polite and slow. It's horrifying. ^o","trish: I just let a man merge in front of me. I SMILED at him.","zeke: I haven't thought about the game in an hour. Is this what peace feels like? I hate it.","june: It's sabotage. They want us boring. Somebody get Brick a coffee. A real one. Four. ^^"],
 ["brawl","*The Channel 9 cast and the people of Mistake Bay meet in the Gas-N-Go parking lot. Nobody knows who threw the first slushie. It was Vern. ^o","vern: One star. Get off my lot.","*A brawl. Mostly slapping. CHAD LAKEVIEW'S teeth are fine. GARY'S hand is fine. Something else is not fine. ^^","gary: ...Sorry.","*The Channel 9 cast retreats to their trailer. Ratings are up. Everybody's ratings are up. ^^"],
 ["crossover","*A crossover nobody approved. The cast of {show} walks into the Gutter by mistake. Everyone freezes like two packs of dogs.","mort: Ah. Television people. I've signed several of you. Not in this life.","brick: Bro, which one of you is the J, bro?","*CHAD LAKEVIEW, confused, raises his hand. Everyone cheers. He doesn't know why. Neither do we. ^^"]];
LE.SEGX.channel9=function(x){const R=x.R,S=x.S,T=S.town;T.c9=(T.c9||0)+1;const rv=R9(S),pick=x.fresh('c9',C9),ids=new Set();const d=["*"+rv.net.toUpperCase()+", the other channel, the one with "+rv.show.toUpperCase()+", is in town."];
 for(const l of pick.slice(1)){const t=l.replace(/\{show\}/g,rv.show);d.push(t);const m=t.match(/^([a-z]+):/);if(m&&C[m[1]])ids.add(m[1])}
 d.push("#log "+rv.net+" came to Mistake Bay. It went how you'd think.","%chaos 1");
 return{ev:['channel9',{kind:pick[0]}],card:['THE OTHER CHANNEL',rv.net+' is in town'],scene:{set:R.pick(['lot','gas','diner','hall','gutter']),on:[...ids].slice(0,4),label:'MISTAKE BAY, INVADED',do:d}}};

LE.SEGW=Object.assign(LE.SEGW||{},{diane:1.8,brickwife:1.8,saphparents:1.6,channel9:1.4});
LE.BOOTH.riff.push(["That's Diane, Nigel.","We still haven't seen her face, Hal. Best character on the show."],["Channel 9 is in town, Hal.","Our biggest enemy, Nigel. They have production values."],["His wife's on the phone.","Then he's losing, Nigel. He's always losing. It's beautiful."]);
})();
