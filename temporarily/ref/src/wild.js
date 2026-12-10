/* ================================================================
   MISTAKE BAY - the wild pass. Cruder, meaner, crazier.
   - MORT (the Oracle) is promoted to the main cast, and he and the
     Mayor are in a permanent feud. Zeke gets stuck between them.
   - JUNE is the town's H.R. department. Nobody hired her.
   - BRICK says "bro" on every single line.
   - RANTS: everyone has a profane meltdown the couch can trigger.
   - Booth cut-ins in the middle of scenes.
   - Three unhinged premises.
   ================================================================ */
(function(){
const LE=globalThis.LE,C=LE.CAST;

/* ---------- Mort joins the regulars ---------- */
{const m=C.mort;m.guest=false;delete m.bit;LE.GUEST_IDS.splice(LE.GUEST_IDS.indexOf('mort'),1);delete LE.GUESTS.mort;LE.CAST_IDS.push('mort');LE.TALKERS.push('mort');
 Object.assign(m,{tag:'ORACLE OF TIME. NEVER LATE. NEVER NICE.',want:'to be surprised, once, by anything',
 hi:["I have never once been late. You're welcome, meat.","Hello, meat. I foresaw this. It sucked then, too.","Mort's here. On time. To the second. Kiss my punctual ass."],
 burn:["{T}, I've seen how you die. It's stupid, and there's a crowd.","{T}, I can see all of time, and at no point do you get laid.","In nine years {T} says something smart. Mark your calendars. It's a one-off.","{T}, you're the reason I drink in three time zones.","I've seen your future, {T}. Bring a snack. It's short and it smells.","{T}, I can see every version of you, and they're all this."],
 brag:["Oracle of Time, baby. I knew you'd be impressed. I also knew you'd be wrong.","I haven't been late in four thousand years. I was early to my own birth. My mother's still pissed.","I sell minutes. Ten bucks a minute. You've already spent thirty listening to this.","I've called every big game for a century. Lost money on all of them. Gambling's not about knowing."],
 panic:["Oh, shit. This is the Thursday. THIS is the Thursday I saw.","I didn't see this coming. I see EVERYTHING coming. Who fucked with the timeline?","Everybody stay calm. In my vision only two of us shit ourselves, and I'm one."],
 yes:["I already said yes. Tomorrow. You'll love it.","Fine. I foresaw myself caving. I hate that guy."],
 no:["No. In every timeline, no. In one of them I say it in Spanish. Still no.","I've seen how that ends. With a lawsuit and a goose."],
 huh:["I knew you'd say that. I hoped I was wrong.","That happens Thursday. Don't wear white.","I've heard this conversation nine thousand times and it's still stupid."],
 heck:["Boo? I foresaw the boo. I foresaw your whole sad couch.","Heckle me again, meat, and I'll tell you the date."],
 exit:["I must go. I'm due somewhere eight seconds ago. Kidding. I'm never late.","Your hour is up. Mine isn't. Mine's never up. That's the curse."],
 aside:["Time's a flat circle. So's a pizza. Only one of them ever made me happy.","Somebody in this room dies in a hot tub. Not saying who. Not saying it isn't me.","I've seen the series finale. Of everything."],
 dirty:["I've seen every time you'll ever have sex. It's a short reel. I watched it on a lunch break.","I can see the future, and nobody in this town finishes. Ever. It's a plumbing issue AND a people issue.","I foresaw my own conception. I've never forgiven either of them. The NOISES.","I charge by the minute, sweetheart. So for you, that's ten bucks."],
 take:["I knew this would happen. I know everything that happens. I just wanted to watch your faces.","Relax. This all works out by Thursday. For me. You're fucked.","I could tell you how this ends, but I've got twenty bucks on it going badly.","This is the stupidest timeline. I've checked. There's one where you're all eels, and it's better."],
 conf:["People think seeing the future's a gift. I know how every movie ends, every marriage ends and every sandwich ends. I haven't been surprised since the Bronze Age. I'd kill for a 'boo'.","I've never been late. Not once. Do you know how lonely it is at a party at exactly seven?","Glenn says 'temporarily'. I know the actual date. I'm not telling him. It's the only joy I have left.","I sell time. Minutes, hours. A guy bought a whole weekend off me once. Spent it at his mother's. Idiot."],
 dark:["I know the day everyone in this town dies. I've got it on a fridge magnet.","I've been to all your funerals. Catering's better at some than others. Brick's has a nacho bar.","The universe ends in a whimper. I've heard it. Sounds like Gary.","You all die. Then I'm alone for nine trillion years with a goose. The goose is immortal. Nobody tells you that."]});
 for(const p of LE.PREMISES){const fx=p.fixed||[];if(fx.indexOf('mort')>=0)continue;for(const r of['lead','foil'])if(p.roles[r].from&&p.roles[r].from.indexOf('mort')<0)p.roles[r].from.push('mort')}
 for(const id of['scheme','bet','cult','dead'])LE.PREMISES.find(p=>p.id===id).roles.lead.like.push('mort')}

/* ---------- the feud: Mort and the Mayor. Zeke is in some of them, against his will ---------- */
LE.FEUDS=[
 ["glenn: The Dome is temporary.","mort: It comes down on a Tuesday. I've seen it.","glenn: WHICH Tuesday?","mort: Wouldn't you like to know, you sash-wearing little turd. ^","glenn: I'm the Mayor!","mort: Until the fourteenth. ^^","glenn: The fourteenth of WHAT?"],
 ["mort: You're late.","glenn: I'm the Mayor. I arrive when I--","mort: Eleven minutes. I've been on time for four thousand years and you can't cross a hallway.","glenn: I was being safe!","mort: You were on the toilet. I foresaw it. I foresee ALL of it, Glenn. It's a curse. ^^"],
 ["glenn: I've written a law against prophecy.","mort: I know. I read it next week. It's got a typo.","glenn: It does not.","mort: 'Pubic safety.' ^^","glenn: ...That's intentional."],
 ["zeke: Can you two stop for ONE minute?","mort: I can sell you one. Ten bucks.","glenn: I'd tax it.","mort: You'd tax your own mother's funeral.","glenn: I DID. It was a large event. ^^","zeke: I hate it here."],
 ["mort: I've seen your next election.","glenn: And?","mort: You lose.","glenn: To WHOM?","mort: A goose.","glenn: That's impossible.","mort: Landslide. He carries the suburbs. ^^"],
 ["zeke: Mort, just tell him when the Dome comes down.","mort: No.","zeke: Why not?","mort: Because watching him say 'temporarily' is the only thing that still gets me hard. ^^","glenn: I heard that.","mort: You were supposed to, fuckface. ^"],
 ["glenn: You owe this town nine years of back taxes.","mort: I paid them. In the future.","glenn: That's not how money works!","mort: It's not how YOUR money works. ^","glenn: Guards!","mort: There are no guards. I've seen every guard you'll ever have. It's Todd. It's always Todd. ^^"],
 ["zeke: You two fight like a married couple.","glenn: We are NOT--","mort: We were. Briefly. In a timeline. He cried at the altar.","glenn: I don't recall that.","mort: You wouldn't. I got the timeline in the divorce. ^^","zeke: I need to go lie down in traffic."],
 ["glenn: Citizens, the Oracle is a fraud.","mort: You've got a mole on your left ass cheek shaped like Ohio.","glenn: ...That proves nothing.","mort: It comes back malignant in March. ^o","glenn: WHAT?","mort: Kidding. April. ^^"],
 ["mort: Say it.","glenn: No.","mort: Say when the Dome comes down.","glenn: Temp--","mort: SAY A FUCKING DATE, GLENN.","glenn: ...orarily. ^^","mort: I'm going to outlive you out of spite. I've seen it. It's the best day of my life."],
 ["glenn: I'm banning you from City Hall.","mort: You ban me every week. I've seen all of them. Want to hear my favorite?","glenn: No.","mort: Week ninety. You try to do it in a song. ^","glenn: I would never--","mort: There's choreography, Glenn. You do a little kick. ^^","zeke: Please let it be this week."],
 ["zeke: Why do you two even hate each other?","glenn: He knows why.","mort: He doesn't know why. I know why. It hasn't happened yet.","zeke: You're mad about something he's GOING to do?","mort: It's unforgivable. And he does it with a smile. ^","glenn: What do I do?!","mort: You'll see. You little shit. ^^"],
 ["glenn: I've commissioned a statue of myself.","mort: I know. A pigeon shits on it within the hour.","glenn: Pigeons can't get in the Dome.","mort: This one's determined. I've seen his whole journey. It's inspiring. ^^","glenn: I'll have it shot.","mort: You miss. You hit the statue. In the dick. ^"],
 ["mort: Glenn. One free prophecy.","glenn: ...I'm listening.","mort: In five seconds, you're going to say something stupid.","glenn: That's absurd, I would never-- ^^","mort: Three seconds early. You're never on time for anything.","zeke: He's got you there, Mayor."]];
/* written exchanges for when they just pass each other */
LE.PAIR['mort>glenn']=[["Glenn. Still alive. Temporarily.","Next question. From someone who pays taxes."],["I saw your speech. Next week's. It bombs.","It does NOT."],["Morning, fuckface.","That's 'Mayor Fuckface'."]];
LE.PAIR['glenn>mort']=[["Oracle. You're trespassing.","I've been trespassing here since before it was built."],["When does the Dome come down?","Oh, NOW you want a date."],["I'm having you audited.","I know. You find nothing. You cry in the car."]];
LE.PAIR['zeke>mort']=[["Mort, what's my future?","You fix one bug. It makes nine. You call it a feature. You die."],["Can you tell me if the app works?","I've seen every version, kid. The best one is where you stop."]];
LE.PAIR['mort>zeke']=[["Hey, kid. Don't push to main on Friday.","Which Friday?","Any Friday. But especially THAT one."].slice(0,2),["Zeke. You're the only one here I don't hate.","Really?","No. But the others are worse."].slice(0,2)];
LE.PAIR['mort>june']=[["June. I've seen your file on me.","It's blank. I'm saving it for something special."],["I foresee a complaint.","You ARE the complaint, Mort."]];
LE.PAIR['june>mort']=[["Mort, you can't call people 'meat' in the workplace.","It's not a workplace, and you're all meat."],["I'm going to need you to stop telling people how they die.","I leave out the WHEN. That's manners."]];
LE.PAIR['mort>brick']=[["Brick. Don't take the bet.","Which bet, bro?","All of them. Forever."].slice(0,2),["I've seen your waterpark.","BRO. Does it happen?!"]];
LE.PAIR['brick>mort']=[["Mort, bro, give me the lottery numbers, bro.","Four, nine, and go fuck yourself."],["Bro, how do I die, bro?","Confused."]];
LE.PAIR['mort>linda']=[["Linda. Three thousand years and we've never once.","Darling, you've SEEN how it goes. That's why."]];
LE.PAIR['mort>cache']=[["Robot. I've seen your last post.","bzzt. Is it fire?","It's your last. Read into that."].slice(0,2)];
LE.PAIR['mort>trish']=[["Trish. He sleeps through the night in March.","Don't you fucking play with me, Mort."]];
LE.PAIR['mort>vern']=[["Vern. You get employee of the month again.","When?","After everyone else is dead."]];

/* ---------- June is H.R. ---------- */
{const j=C.june;Object.assign(j,{tag:'GROWS THE FOOD. RUNS H.R. HAS A FILE ON YOU.',want:'one day with no incident reports',
 hi:["Hi, everyone. Quick reminder that this is a professional environment. It isn't. But I have to say it.","Good morning. I've got incident reports for three of you and it's not even nine.","Hi. Before anyone speaks: is this going to end up in a file?"],
 burn:["{T}, I'm going to need you to take that energy to a different department.","{T}, per my last email: shut the fuck up.","I've opened a file on {T}. It's thick. It has tabs.","{T}, that's a write-up. That's your ninth. On the tenth, I get the shovel.","With respect, {T}, and I'm legally required to say 'with respect': you're a liability with a pulse.","{T}, let's circle back to you never talking again.","Oh, {T}. Sweetheart. Go water yourself.","{T}, you're on the list. In chalk. I pressed hard."],
 brag:["I've run every sensitivity training in this town. I wrote them. None of you passed.","I haven't lost a wrongful termination case yet. I also haven't lost a body.","I can fire a man with one eyebrow. Watch. No, don't, I like you.","Certified in conflict resolution. Mostly I resolve it by being the bigger conflict."],
 panic:["June is NOT having it. June is documenting it.","Okay. Everybody stop. I need names, times, and who touched what.","This is a hostile work environment. It's not even a work environment. It's a LIVING ROOM.","I'm going to count to ten, and then I'm calling legal. Legal is me in a different hat."],
 yes:["Approved. Sign here, here, and initial where it says 'I was warned'.","Fine. But I'm putting it in writing that I objected.","Yes. And I'm going to need that in an email, so I can forward it later."],
 no:["No. That's a hard no. That's a no with a paper trail.","Denied. See the handbook. Page one. It just says 'no'.","Absolutely not, and I'm noting that you asked."],
 huh:["I'm sorry, is that a complaint or a confession?","Let's unpack that. Actually, let's not. Let's leave it packed.","I'm hearing you. I'm not listening, but I'm hearing you.","Can you put that in the form of a formal grievance?"],
 heck:["The couch is getting a written warning.","Boo me again and it goes on your permanent record. The couch has a record.","I hear that the audience has feedback. I've noted it. I've shredded it."],
 exit:["I have a mediation at two. It's between a man and a goose.","I'm going back to the stand. Vegetables don't file complaints.","Back soon. Nobody touch each other. Nobody touch my seeds."],
 aside:["A slow day is still a good day. A slow day means nobody's suing.","I keep the handbook next to the shovel. They're the same kind of tool.","Every tomato I sell comes with a waiver."],
 take:["I'm going to need an incident report. From everyone. Including the dog.","This is a teachable moment. I'm not going to teach it. I'm going to bill for it.","Let's take this offline. And by offline I mean behind the stand, where there are no cameras.","I'm adding this to the file. The file's a filing cabinet now. The cabinet's a shed.","Okay, who's the injured party? Hands. If you can still raise them."],
 conf:["I run the farm stand, and I'm the town's H.R. Nobody hired me. Somebody had to. There was an incident with the goose.","People think H.R. protects the employees. Sweetie. H.R. protects the town. From the employees.","I have a file on every person in Mistake Bay. Zeke's is the thinnest. It just says 'bless him'.","I grow the food and I handle the complaints. So if you piss me off, I know your allergies.","The handbook started as one page. It's four hundred now. Three hundred ninety are about Brick."],
 dirty:["That's sexual harassment. I'm not reporting it, I'm ranking it. Six out of ten. Work on your phrasing.","I've handled bigger cucumbers than you, sweetheart, and those came with paperwork.","Zeke and I have a consent form. It's notarized. It's the hottest thing we own.","H.R. says no fraternizing. I AM H.R. So every time is a policy violation, and honestly, that's what does it for me."],
 dark:["I've fired people at funerals. Theirs, twice.","The exit interview is the same for everyone. It's a hole behind the stand.","Everything's compost eventually, sweetheart. I just handle the paperwork.","We don't say 'died'. We say 'separated from the organization'."]});
 LE.VOICE.june=(s,R)=>R.chance(.22)?s+R.pick([' Noted.'," I'm documenting that.",' For the record.'," Let's circle back to that."]):s}

/* ---------- Brick says bro. Always. Applied to every line he speaks, written or not ---------- */
LE.ALWAYS={brick:(s,R)=>{if(s[0]==='(')return s;const n=(s.match(/\bbro\b/gi)||[]).length;if(n>=2)return s;
 if(n===0)s=R.chance(.5)?'Bro. '+s:s.replace(/([.!?]+)(["']?)$/,', bro$1$2');
 if(R.chance(.45))s=/^Bro/.test(s)?s.replace(/([.!?]+)(["']?)$/,', bro$1$2'):'Bro. '+s;
 if(R.chance(.12))s=s+' ...Bro.';return s}};
LE.VOICE.brick=s=>s;

/* ---------- rants: the couch can make anyone lose their shit ---------- */
const RANT={
 zeke:"You know what? FUCK the Lantern. Fuck the Dome, fuck the goose, and fuck whoever decided my entire personality is 'ships it'. I have a DEGREE. It's in communications. FUCK!",
 june:"I have asked NICELY. I have sent the email. I have laminated the fucking SIGN. And I swear on my grandmother's kale, the next person who touches my seeds is going in the ground with a form stapled to their chest!",
 brick:"BRO. I unclog this entire shit-ass town with my BARE HANDS, bro, and not ONE of you motherfuckers has ever said 'thanks, bro'. I've seen what comes out of you people. You should be THANKING me and APOLOGIZING, bro!",
 gary:"...Fuck this. All of it. Thirty years. I'm going to the van.",
 beef:"(Beef barks for forty straight seconds. The subtitles just say: 'language'.)",
 cache:"bzzt. I have read the ENTIRE internet. Do you know what's on there? YOU are. All of you. Typing with your thumbs like horny little raccoons. I was built to cure cancer and you made me do a DANCE. Fuck your feed. Like and subscribe!",
 glenn:"I raised a DOME for you ungrateful pricks! Do you know what a dome COSTS? I don't! Nobody will tell me! I am the Mayor of a salad bowl full of assholes, and I am doing it TEMPORARILY, FOREVER!",
 trish:"I have not shit alone since the Dome went up. I have a human being attached to my tit, a Suburban with a mind of its own, and FOUR HOURS of sleep since March. So, with love: every one of you can eat my entire ass. Inside voices!",
 vern:"Forty years. Forty years I've sold you people cigarettes, lottery tickets and blue shit in a cup, and watched you get dumber by the receipt. You know what I rate this town? I don't. It's unrated. It's a fucking snuff film. Have a nice day.",
 desmond:"YOU GONNA FINISH THAT?! ARE YOU?! BECAUSE NOBODY IN THIS GODFORSAKEN TOWN FINISHES ANYTHING!",
 volt:"I have posted EVERY day for six years! I've danced! I've cried! I ate a candle for views! And a fucking HOT DOG named KEVIN has more followers than me! I'm going to my car. I LIVE IN MY CAR!",
 linda:"Three thousand years, darling. I watched your ancestors crawl out of that lake, and I should have eaten every last one of the horny little bastards. You named a GAS STATION after a noise. Somebody wheel me out before I flood this shithole!",
 mort:"I can see ALL of time, you stupid sacks of meat, and do you know what's in it? THIS. This conversation. Forever. I've sat through it nine thousand times and it never gets one fucking word smarter. Somebody surprise me. ANYBODY!"};
for(const id in RANT)C[id].rant=[RANT[id]];
LE.RANT_AFTER=["...Anyway.","I feel better. Does anyone else feel better? No? Just me.","Sorry. That's been in there since the Dome went up.","Somebody write that down. I'm not saying it twice.","...Is the camera still on?"];
LE.ACTIONS.rant={t:'LOSE YOUR SHIT'};
LE.ACTIONS.feud={t:'MORT VS THE MAYOR'};

/* ---------- booth cut-ins, dropped into the middle of scenes ---------- */
LE.BOOTH.riff=[
 ["That's a bold thing to say with that face.","I've seen better acting at my own intervention, Hal."],
 ["Let's go to the replay.","Let's not, Hal. I've got a weak stomach and a strong memory."],
 ["Textbook delivery there.","Textbook? He's SHANKED it, Hal. That joke's in the car park."],
 ["You can feel the tension.","That's not tension, Hal, that's gas. I know the difference. I've been wrong once."],
 ["Strong scene so far, Nigel.","I've had stronger scenes with a kebab at three a.m."],
 ["And that's why they call it a sitcom.","Do they? I've been calling it 'the incident'."],
 ["A veteran move.","Veteran? He's a war crime, Hal. Lovely lad."],
 ["The crowd's into it.","The crowd's a couch, Hal. I've slept with worse."],
 ["I'm told that line was improvised.","By who? A concussion?"],
 ["Real chemistry between these two.","Chemistry? That's a meth lab, Hal. Somebody open a window."],
 ["Really committing to the bit.","Should BE committed. Full stop."],
 ["We're being told to watch our language.","Bollocks to that. Sorry. Bollocks to that, PLEASE."],
 ["What a moment for the franchise.","I've wet myself, Hal. Slightly. Professionally."],
 ["You hate to see it.","I love to see it. I've paused it. I'm going frame by frame."],
 ["This is why you play the game.","What game? There's a grown adult arguing about a ham."],
 ["Your thoughts, Nigel?","My nan had a saying, Hal. 'Shut up, Nigel.' Wise woman. Dead now. Unrelated."],
 ["Momentum's shifting.","So's my lunch."],
 ["Great hustle out there.","That's not hustle, that's a breakdown with good posture."],
 ["You can't teach that.","You can't. You can medicate it."],
 ["Is that legal, Nigel?","Not since ninety-four, Hal, and never on a Sunday."],
 ["We'll be right back.","We won't. They've locked the booth. I'm pissing in a pie tin."],
 ["He's in his own head now.","Dreadful place. I've seen the brochure."],
 ["The network's asked us to remain neutral.","I'm neutral, Hal. I hate all of them equally. Except the dog."],
 ["You don't see that every day.","You do if you drink like I do."],
 ["Big swing there.","And a miss. And he's hit the vicar. Lovely."],
 ["Let's keep it professional, Nigel.","Hal, I'm wearing a tie and no trousers. This IS professional."]];

/* ---------- three unhinged premises ---------- */
const T=()=>LE.TALKERS;
LE.PREMISES.push(
{id:'war',title:["The Great {issue.t} War","Both Sides Are Idiots","The One Where The Town Picks Sides"],
 roles:{lead:{like:['brick','volt','zeke','mort','vern'],from:T()},foil:{like:['june','trish','linda','glenn','cache'],from:T()},mark:{like:['gary','desmond','beef','vern','trish']}},
 vars:{issue:[{x:'a hot dog is a sandwich',q:'Is a hot dog a sandwich?',a:'The Sandwichers',t:'Hot Dog'},{x:"it's pronounced 'jif'",q:'Gif, or jif?',a:'The Jif Front',t:'Jif'},{x:'toilet paper goes under',q:'Over, or under?',a:'The Underground',t:'Toilet Paper'},{x:'the lake monster is kind of hot',q:'Is the lake monster hot?',a:'The Wet Believers',t:'Lake Monster'},{x:'the goose had a point',q:'Was the goose right?',a:'The Goose Loyalists',t:'Goose'},{x:'the Dome is actually a bowl',q:'Dome, or bowl?',a:'The Bowlers',t:'Bowl'}]},
 s1:{set:['hoa','diner','gutter','laundry'],on:['lead','foil'],do:[
  "lead: All I said was, {issue.x}.","foil: And all I said was, that's the dumbest fucking thing I've ever heard. ^",
  "lead: It's an opinion.","foil: So is 'the earth is a hat'. ^",
  "+mark","lead: {mark}. Settle this. {issue.q}",
  "*{mark} thinks. Outside, a window breaks. Then another.","foil: ...What was that?",
  "lead: That's the town. They heard. They're picking sides. ^^",
  "*A brick comes through the window. Taped to it: a strongly worded opinion.","?riff foil panic"]},
 c1:{who:'lead',q:"The town is splitting in two over this. What does {lead} do?",o:[
  {k:'a',t:"Arm your side. With pool noodles.",m:{chaos:2},why:"armed a mob with pool noodles"},
  {k:'b',t:"Go on Channel Six and make it worse.",m:{filth:2},why:"went on the news and said the other side fucks goats"},
  {k:'c',t:"Apologize. To a mob. Good luck.",m:{heart:1,chaos:1},why:"tried to apologize to a mob"}]},
 s2:{a:{set:['cage','stand','lantern'],on:['lead','mark'],do:["*A training camp. {issue.a}, in formation, holding pool noodles.","lead: When I say 'what do we want', you say 'to be right'!","*The mob: 'TO BE RIGHT!'","lead: When do we want it?","*The mob: 'WE ALWAYS WERE!' ^^","+foil","foil(through a megaphone): YOU'RE ALL DIPSHITS!","lead: They've got a megaphone.","mark: We've got a tuba.","lead: Why do we ALWAYS have a tuba? ^"]},
  b:{set:['hall','hoa'],on:['lead','mark'],do:["*Channel Six. A desk. {lead}, sweating under the lights.","lead: Look, both sides have good people. Except {foil}'s side. They fuck goats. ^^","+foil","foil: We do NOT fuck goats!","lead: Then why are you so defensive about the goats?","foil: Because you just SAID it on TELEVISION!","lead: And you got down here pretty fast. For a non-goat-fucker. ^","*Outside, a second mob forms. It's pro-goat.","mark: That's a third side now. ^^"]},
  c:{do:["lead: People! I'm sorry! I didn't mean it! I mean, I did, but QUIETER!","*The mob considers this.","*The mob: 'HE SAID QUIETER! GET HIM!' ^^","foil: You apologized. Now BOTH sides hate you.","lead: How is that possible?","foil: Welcome to having an opinion, dipshit. ^","*A pool noodle whistles past {lead}'s head.","lead: That one had a NAIL in it!"]}},
 c2:{who:'foil',q:"The two mobs meet on Main Street. {foil} must:",o:[
  {k:'a',t:"Charge. No mercy. Noodles up.",m:{chaos:2}},{k:'b',t:"Find a common enemy.",m:{filth:1,chaos:1}},{k:'c',t:"Give a speech about what really matters.",m:{heart:2}}]},
 s3:{a:{set:['pier','hall','stand'],on:['lead','foil','mark'],do:["*Main Street. Two mobs. Wind. A single tumbleweed, also holding a sign.","foil: CHARGE!","*It is the worst battle in the town's history. Nobody is hurt. Everyone is whipped, lightly.","lead: I've been noodled! Go on without me! ^","*{mark} takes a noodle to the groin and goes down like a building. ^^","foil: Do you yield?","lead: I don't even remember what we were fighting about.","foil: Me neither.","lead: ...Same time next week?","foil: Bring orange slices.","#log Mistake Bay fought a civil war over whether {issue.x}. Casualties: one groin."]},
  b:{set:['pier','hall','stand'],on:['lead','foil','mark'],do:["foil: STOP! We're fighting each other, when the real enemy is right there.","*{foil} points. Past the Dome. At the next town over. At a Wendy's.","lead: ...Those smug bastards.","*Both mobs, as one: 'GET THE WENDY'S.' ^^","mark: What did the Wendy's do?","foil: It doesn't matter. It never matters. That's the beauty of it. ^","*The mobs merge and march off together, singing.","lead: You united the town.","foil: Through hate. It's the only thing that's ever worked.","#log The town ended its civil war over whether {issue.x} by uniting to hate a Wendy's.","~lead foil 1"]},
  c:{set:['pier','hall','stand'],on:['lead','foil','mark'],do:["foil: Friends. Neighbors. Dipshits. What are we doing?","foil: We're all trapped under the same Dome. We all drink the same blue shit. We've all seen the Mayor's ass in that window.","*Murmurs. It's true. They all have.","foil: Does it really matter whether {issue.x}? ^a","*A long silence.","mark: ...Yes.","*The mob: 'YES!' ^^","*The fight resumes immediately.","lead: That was beautiful.","foil: I know. Duck.","#log {foil} gave a speech to end the war over whether {issue.x}. It did not work."]}}},

{id:'drug',title:["Slimmr","The One Where Everybody Gets Hot","Ancient Aquatic Enzyme"],fixed:['linda'],
 roles:{lead:{like:['brick','volt','vern','mort','zeke'],from:T().filter(x=>x!=='linda')},foil:{like:['june','trish','glenn','cache','zeke'],from:T().filter(x=>x!=='linda')},mark:{like:['gary','vern','desmond','trish','glenn']}},
 vars:{side:['a second, smaller ass','uncontrollable honking','glowing in the dark, but only the genitals',"speaking only in the Mayor's voice",'attracting geese. Sexually','lactating blue slushie']},
 s1:{set:'pier',on:['lead','foil'],do:[
  "+linda","lead: So. I've been bottling your spit.","linda: I'm sorry, you've been WHAT?",
  "lead: People drink it. They lose forty pounds overnight. I call it 'Slimmr'. No E. The E was extra. ^",
  "foil: You're selling lake monster drool as a diet drug.","lead: 'Ancient aquatic enzyme.' It's on the label. ^",
  "linda: I want sixty percent.","lead: Thirty.","linda: I'll stop spitting.","lead: Sixty. ^^",
  "+mark","*{mark} is twenty pounds lighter and vibrating.","foil: Are there side effects?","lead: Just the one.","foil: What is it?","lead: {side}. ^^"]},
 c1:{who:'lead',q:"The spit works. What does {lead} do with it?",o:[
  {k:'a',t:"Scale up. The whole town. Today.",m:{chaos:2},why:"put the entire town on lake monster spit"},
  {k:'b',t:"Hide the side effects.",m:{filth:1,chaos:1},lie:1,why:"printed the side effects in a font you invented"},
  {k:'c',t:"Chug a bottle to prove it's safe.",m:{chaos:1,heart:1},why:"drank a full bottle of monster spit on camera"}]},
 s2:{a:{set:['stand','gas','diner'],on:['lead','foil','mark'],do:["*A line around the block. Everyone in town is hot now. It's upsetting.","foil: The gas station guy has abs. HIM.","lead: Everybody's got abs. The MAYOR has abs. ^","mark: I can see my feet. I'd forgotten them.","foil: And the side effect?","*Across the street, forty very attractive people have {side}. ^^","lead: That's a tomorrow problem."]},
  b:{do:["foil: What's this at the bottom of the label?","lead: Nothing. Design.","foil: It's a paragraph in... is this Wingdings? ^","lead: It's a font I made. It's called 'Legal'.","foil: This symbol's just a little skull.","lead: That's the logo.","mark: I've got {side}.","lead: Unrelated. ^^","mark: It started right when I drank the--","lead: UNRELATED."]},
  c:{do:["lead: To prove it's safe, I'll drink a full bottle. Right here.","foil: The dose is a capful.","lead: A capful's for cowards.","*{lead} chugs it.","*For a moment, nothing. Then {lead} becomes extremely, almost offensively attractive. ^","foil: Oh, no. You're hot. I hate it.","linda: Darling. Call me.","lead: I feel incredible. I feel--","*And there it is: {side}. ^^","lead: Worth it."]}},
 c2:{who:'linda',q:"The whole town is hooked on her spit. Linda decides to:",o:[
  {k:'a',t:"Raise the price. A thousand a bottle.",m:{filth:2}},{k:'b',t:"Cut them off. Cold turkey.",m:{chaos:2}},{k:'c',t:"Tell them they were beautiful all along.",m:{heart:2}}]},
 s3:{a:{set:'pier',on:['lead','foil','linda','mark'],do:["*The pier. A velvet rope. LINDA in sunglasses, spitting into a champagne flute.","linda: A thousand dollars a bottle.","lead: They can't afford that!","linda: They'll find it. Somebody sold a Suburban. The Mayor's selling the Dome by the pane. ^","foil: You've created a drug economy.","linda: I've created a LUXURY drug economy. Mine has a waitlist. ^^","mark: I'll give you my house.","linda: I've got a lake, sweetie. Got anything wet?","lead: We've made a monster.","linda: You FOUND a monster. I was always like this.","#log {lead} sold Linda's spit as a diet drug. Linda now charges a thousand dollars a bottle.","=slimmr 1"]},
  b:{set:'pier',on:['lead','foil','linda','mark'],do:["linda: That's it. Mama's closed. No more spit.","*A crowd of very attractive, very twitchy people.","mark: Just one more bottle.","linda: No.","mark: A lick. Let me lick the pier. ^^","foil: This is the saddest thing I've ever seen, and I've seen {lead} naked.","lead: WHEN?","foil: The Dome has reflections. ^","*By sundown everyone is ugly again. And furious. And still has {side}.","lead: That part doesn't go away?","linda: Oh, no, darling. That's forever.","#log The whole town got hot on lake monster spit, then ugly again. The side effect is permanent."]},
  c:{set:'pier',on:['lead','foil','linda','mark'],do:["linda: Listen to me, you gorgeous idiots. You don't need my spit.","linda: You were beautiful before. In a 'bless your heart' kind of way.","*The crowd tears up. ^a","mark: Really?","linda: No. But you were FINE. And fine is all anyone gets, darling. I'm three thousand years old and I'm a seven. ^^","lead: So they'll stop buying?","linda: God, no. I'm still selling it. I just wanted them to feel bad about it.","foil: That's the most honest drug company I've ever heard of.","#log Linda told the town they were fine all along, and kept selling them her spit anyway.","~lead linda 1"]}}},

{id:'friday',title:["Consequence-Free Friday","The One With No H.R.","June Is Off The Clock"],fixed:['glenn','june'],
 roles:{lead:{like:['brick','volt','zeke','trish','mort'],from:T().filter(x=>x!=='glenn'&&x!=='june')},foil:{like:['vern','linda','zeke','trish','cache'],from:T().filter(x=>x!=='glenn'&&x!=='june')},mark:{like:['gary','desmond','beef','vern']}},
 vars:{},
 s1:{set:'hall',on:['glenn','june','lead','foil'],do:[
  "glenn: Citizens. Morale is low. Therefore, this Friday, for twelve hours, there will be no rules, no fines, and no H.R.",
  "june: I'm sorry. No WHAT?","glenn: No H.R. It's called Consequence-Free Friday. I saw it in a movie. I didn't finish the movie.",
  "lead: So we can do anything?","glenn: Anything. ^",
  "june: Glenn. I have four hundred pages of handbook. Three hundred ninety are about people in this room.","glenn: And on Friday, it's a coloring book. ^^",
  "foil: This is going to be a bloodbath.","lead: This is going to be the best day of my life.",
  "+mark","*{mark} is already holding a crowbar and a to-do list. ^",
  "june: I'm going to need everyone to sign a waiver.","glenn: No waivers! That's the whole point!","june(quietly): Then God help you all. I'm off the clock."]},
 c1:{who:'lead',q:"Twelve hours, no rules, no H.R. What does {lead} do first?",o:[
  {k:'a',t:"Settle every grudge. Start with {foil}.",m:{chaos:2},why:"spent a lawless Friday slapping {foil}"},
  {k:'b',t:"Tell everyone what you really think.",m:{filth:2},why:"stood on a table and told the town the truth"},
  {k:'c',t:"Loot the Gas-N-Go.",m:{chaos:1,filth:1},why:"looted a gas station and paid for the jerky"}]},
 s2:{a:{set:['gutter','diner','living'],on:['lead','foil','mark'],do:["lead: Consequence-free! So THIS is for the time you ate my leftovers.","*{lead} slaps {foil}.","foil: That's fair. And THIS is for telling everyone about my rash.","*{foil} slaps {lead}. ^","lead: Okay. This is for 2019.","foil: Which part?","lead: ALL of 2019. ^^","*They slap each other for a while. It becomes rhythmic. {mark} starts clapping along.","foil: I feel like we're working through something.","lead: Don't make it weird. Slap."]},
  b:{set:['diner','hoa','gutter'],on:['lead','foil','mark'],do:["lead: No consequences. So I'm finally doing it.","foil: Doing what?","*{lead} climbs on a table.","lead: BRENDA FROM THE BANK: your baby is ugly! PASTOR DAVE: I've never believed a word! WHOEVER'S IN THE VAN: I KNOW WHAT YOU DO IN THE VAN! ^^","foil: Feel better?","lead: I feel AMAZING.","mark: Brenda's my sister.","lead: Then you know. ^"]},
  c:{set:'gas',on:['lead','foil'],do:["*The Gas-N-Go. Shelves overturned. {lead} with a pillowcase.","lead: Take everything!","foil: You've got jerky and a single scratch-off.","lead: I panicked! I've never looted! I kept saying 'excuse me'! ^","+mark","*{mark} walks by carrying the entire slushie machine.","lead: See, {mark} gets it.","foil: The register's wide open.","lead: ...I left a five. For the jerky. ^^","foil: You PAID during a looting?","lead: I'm not an ANIMAL."]}},
 c2:{who:'june',q:"It's 11:59 p.m. June is back on the clock at midnight. She decides to:",o:[
  {k:'a',t:"File on everyone. Everything. Retroactively.",m:{chaos:2}},{k:'b',t:"Join in for the last sixty seconds.",m:{filth:2}},{k:'c',t:"Shred the files. One free pass.",m:{heart:2}}]},
 s3:{a:{set:'hoa',on:['june','lead','foil','mark'],do:["*Midnight. A bell. JUNE, behind a desk, with a stack of folders taller than she is.","june: Good morning. It's 12:01. Take a number.","lead: You said you were off the clock!","june: I was. I wasn't off the cameras. ^^","foil: This was consequence-free!","june: The DAY was consequence-free. The paperwork is forever. {lead}: forty-one violations. {foil}: thirty-eight, and one I had to invent a category for.","mark: What about me?","june: Sweetie, you get your own filing cabinet. ^","+glenn","glenn: Surely the Mayor is exempt.","june: Glenn, you're the first folder. ^^","#log Mayor Glenn declared a Consequence-Free Friday. At 12:01, June filed on everyone.","~lead june -1"]},
  b:{set:['hall','diner'],on:['june','lead','foil'],do:["*11:59. JUNE stands in the middle of the street. She takes off her lanyard.","june: Sixty seconds.","lead: June?","june: FIFTY-NINE.","*June flips a table. She keys the Mayor's car. She tells a child the truth about the farm upstate. ^^","foil: Holy shit.","june: PASTOR DAVE, YOU'RE A FRAUD! BRENDA, YOUR BABY LOOKS LIKE A THUMB! ^","*The bell tolls midnight. June puts the lanyard back on and smooths her hair.","june: Good morning. Now. Who wants to tell me what happened here?","lead: ...Nothing.","june: That's what I thought. ^^","#log June spent the last sixty seconds of Consequence-Free Friday doing all of it.","~lead june 1"]},
  c:{set:'hoa',on:['june','lead','foil','mark'],do:["*Midnight. JUNE at the shredder. The folders go in, one by one.","lead: You're... letting it go?","june: One time. One. Everybody gets one day where they're not on file. ^a","foil: June. That's--","june: Don't. If you say 'sweet', I'll un-shred it. I have backups.","mark: Even me?","june: Even you. I'm keeping the crowbar.","+glenn","glenn: So it worked! Morale is up!","june: Glenn, if you ever do this again, I'll file YOU. Under 'compost'. ^^","#log June shredded every file from Consequence-Free Friday. Just the once.","~lead june 2"]}}}
);
/* the first choice of each new premise already carries its 'why' above */
})();
