/* ================================================================
   MISTAKE BAY - more story machinery, built on what the non-AI shows do:
   - THEREFORE / BUT: every first choice carries a 'why' (what you did),
     and act two is written as its consequence, so scenes cause each other.
   - CUTAWAYS: "this is worse than the time..." smash cuts.
   - RUNNERS: a running gag set up, repeated bigger, then broken (rule of
     three), and remembered across the season.
   - Three more premises, darker.
   ================================================================ */
(function(){
const LE=globalThis.LE,TALK=LE.TALKERS;
/* what the lead did, in the second person past, for each premise's first choice */
const WHY={scheme:{a:"told {mark} a dying child needed {idea}",b:"bet the rent on scratch-offs and somehow won",c:"asked nicely and got pity money"},
 coverup:{a:"tried to pass off {thing.f} as a {thing}",b:"framed {wild}, who wasn't even there",c:"confessed like a coward"},
 decree:{a:"obeyed the law with a tuba",b:"led a protest with a traffic cone",c:"announced a run for Mayor"},
 viral:{a:"started selling merch of your own worst moment",b:"leaked the robot's private smile file",c:"became a man named Doug"},
 bet:{a:"bribed the witness with five dollars",b:"trained, in a headband",c:"went quadruple or nothing"},
 baby:{a:"swaddled a ham",b:"lost a baby and decided to 'retrace'",c:"told the whole town there was a baby on the loose"},
 lake:{a:"pimped out {mark} to a lake monster",b:"made a dating profile that says she's thirty",c:"agreed to date a lake monster"}};
for(const p of LE.PREMISES)for(const o of p.c1.o)o.why=WHY[p.id][o.k];
/* act two opens on the consequence. {why} is filled from the choice. */
LE.BRIDGE=[
 ["foil: Let me get this straight. You {why}, and THEREFORE we are here.","lead: But in my defense, it felt right at the time. Like a tattoo. ^"],
 ["foil: You {why}. That is the sentence the police are going to say.","lead: But they'll say it with respect. ^"],
 ["foil: Because you {why}, I had to lie to a child today.","lead: Therefore, we're closer. ^"],
 ["foil: You {why}. I want you to hear how that sounds out loud.","lead: It sounds like initiative. ^","foil: It sounds like a deposition. ^^"],
 ["foil: So you {why}. And now the whole town knows.","lead: But do they know, or do they just have proof? ^"],
 ["foil: You {why}. Therefore I've started drinking at noon.","lead: But you were going to anyway. I just gave it a story. ^"]];
/* cutaways: 'intro' is said by the lead, then a hard cut */
LE.CUTS=[
 {intro:"This is worse than the time I was a lifeguard.",set:'pier',do:["*{lead} on a lifeguard chair. Somebody is drowning, loudly.","lead: Sir. SIR. This is a no-splashing zone. ^^","*The drowning continues, more quietly.","lead: Thank you."]},
 {intro:"This is like when they asked me to give the eulogy.",set:'hoa',do:["lead: Dennis was a man. And now he's not. In between, he owed me forty dollars. ^","lead: So really, who died here? Me. Financially. ^^","*A widow sobs.","lead: Exactly."]},
 {intro:"I haven't felt like this since I was a substitute teacher.",set:'basement',do:["lead: Today we're learning about consequences. Who here has a dad?","*Half the hands go up.","lead: Okay. This lesson is going to land differently for some of you. ^^"]},
 {intro:"It's the cemetery phone job all over again.",set:'lantern',do:["lead: Mistake Bay Cemetery, how can I-- No, ma'am, he can't come to the phone. ^^","lead: ...No, I don't know when he'll be back. That's between him and the Lord.","lead: I can take a message. I can't promise delivery. ^"]},
 {intro:"This is exactly like when my DNA results came back.",set:'gas',do:["lead: It says I'm forty percent Irish, thirty percent 'unknown', and thirty percent 'please call us'. ^^","*The phone rings. It's them.","lead: ...I'm not getting that."]},
 {intro:"I haven't been this uncomfortable since my first date under the Dome.",set:'diner',do:["lead: So. What do you do?","*The date is a goose in a tie.","lead: ...And is that full time? ^^","*The goose pays. In cash. It's a lot of cash.","lead: Okay, second date. ^"]},
 {intro:"It's like the one time I tried therapy.",set:'kitchen',do:["lead: And how does that make YOU feel?","*The therapist is crying.","lead: Great. Same time next week. ^^"]},
 {intro:"This is the blood drive all over again.",set:'hall',do:["lead: How much do you need?","*A nurse holds up a bucket.","lead: ...Is that the small? ^^","*The nurse holds up a second bucket."]},
 {intro:"It reminds me of my eleven minutes as Mayor.",set:'hall',do:["lead: First order of business: I'm sorry.","*Applause.","lead: Second order of business: it gets worse. ^^"]},
 {intro:"This is worse than babysitting the Mayor's goose.",set:'lantern',do:["*{lead} and a goose, on a hill, at night. Neither blinks.","lead: He knows what I did.","*HONK.","lead: He's right. ^^"]},
 {intro:"I've only been this scared once. At the open mic.",set:'gutter',do:["lead: So what's the deal with airline food? ^","*Silence. A cough.","lead: I've never been on a plane. There's a Dome. I've never been anywhere. I'm so alone. ^^","*One person claps. It's Dale."]},
 {intro:"It's like when I read my own baby book.",set:'living',do:["lead: 'First word: sorry.' 'First steps: away.' ^","lead: 'Weight at birth: disappointing.' Who WRITES in pen? ^^"]}];
LE.CUT_BACK=["Why do you always do that?","Where do you GO when you do that?","You stared at the wall for nine seconds.","Nobody asked about that. Nobody will ever ask about that.","You've got to stop having those. They're getting sadder."];
/* running gags: three beats an episode (set up, bigger, break). ra / rb are whoever is on stage. */
LE.RUNNERS=[
 {id:'ham',name:'the ham',b:[["*There is a ham on the counter. Nobody put it there.","rb: Whose ham is that?","ra: Don't look at it. ^"],["*The ham is closer now.","ra: It moved.","rb: Hams don't move.","ra: THAT one does. ^^"],["*The ham is gone. In its place: a smaller ham.","rb: ...It had a baby.","ra: We don't know that it was its. ^^"]]},
 {id:'dale',name:'Dale',b:[["*A man stands at the window, eating soup, watching. This is DALE.","rb: Who's that?","ra: Dale. He watches. Don't make it weird. ^"],["*DALE is inside now. Still soup.","ra: Dale, we talked about this.","*DALE nods, and does not leave. ^^"],["*DALE is gone. His soup is still warm.","rb: I miss him.","ra: That's how he gets you. ^^"]]},
 {id:'geese',name:'the goose union',b:[["*A goose walks through, holding a tiny picket sign.","ra: They're organizing.","rb: Who?","ra: Don't say 'who'. That's what they want. ^"],["*Three geese now. One has a clipboard.","rb: Is that a petition?","ra: It's a list. We're on it. ^^"],["*A single feather drifts down. Attached to it: a subpoena.","ra: Told you. ^^"]]},
 {id:'crack',name:'the crack in the Dome',b:[["*A faint crack runs across the Dome overhead. Everyone agrees not to see it.","rb: Was that always there?","ra: Yes. Temporarily. ^"],["*The crack is longer. Somebody has put tape on it.","rb: Is that Scotch tape?","ra: The Mayor says it's load-bearing tape. ^^"],["*A single snowflake falls through the crack and lands on {ra}.","ra: ...It's fine.","*It is not fine. ^^"]]},
 {id:'hum',name:'the hum under the hill',b:[["*The floor hums. One note. Everyone's fillings ache.","rb: Is that the Data Center?","ra: It does that when it's proud. Or hungry. ^"],["*The hum again. It's a tune now. Almost.","rb: Is that 'Happy Birthday'?","ra: It's nobody's birthday. That's the problem. ^^"],["*The hum stops. In the silence, a voice from under the hill: 'One to keep. One to call. One to compute.'","ra: Nope.","rb: Nope. ^^"]]},
 {id:'kevin',name:'Kevin the hot dog',b:[["*On a shelf, a hot dog in a tiny tie. A name tag: KEVIN.","rb: Why is there a hot dog here?","ra: Kevin's regional manager now. Show some respect. ^"],["*Kevin has an office. It's a shoebox. There's a tiny plant.","rb: He got an office?","ra: He earned it. He's never once called in sick. ^^"],["*Kevin's shoebox is empty. A note: 'Promoted. Don't follow me.'","ra: He got out.","rb: Nobody gets out.","ra: Kevin did. ^^"]]}];
/* headlines for the Channel Six card before the credits. {x} from town state. */
LE.NEWS=["DOME ENTERS DAY {dome}. MAYOR: 'TEMPORARILY.'","MAYOR'S APPROVAL AT {approval} PERCENT. AN EMPTY CHAIR POLLING HIGHER.","SWEAR JAR REACHES ${jar}. TOWN CONSIDERS {buy}.","MAYOR'S HEARING POSTPONED. MAYOR: 'THERE IS NOTHING.'","DATA CENTER HUMS FOR {hum} STRAIGHT HOURS. EXPERTS: 'IT SEEMS HAPPY.'","{gag} SIGHTED AGAIN. THAT'S {gagn} THIS SEASON.","LOCAL {a} AND {b} 'NOT SPEAKING', SOURCES CONFIRM."];
LE.JARBUYS=['a second, smaller Dome','a statue of the goose','new tape for the Dome','a lazy river (denied)','therapy, for everyone, at once','a sign that says "sorry"'];

/* ---------- more premises ---------- */
LE.PREMISES.push(
{id:'audit',title:["Screwed","{lead} Gets Audited","The One With The Receipts"],fixed:['vern'],
 roles:{lead:{like:['brick','volt','zeke','glenn','trish'],from:TALK.filter(x=>x!=='vern')},foil:{like:['june','zeke','trish','linda','brick'],from:TALK.filter(x=>x!=='vern')},mark:{like:['gary','desmond','beef','cache']}},
 vars:{buy:[{n:'eleven hundred dollars on a jet ski. There is a Dome over the lake',x:"It's an investment. In joy."},{n:'six hundred dollars a month on a storage unit. The unit holds a second, smaller storage unit',x:"That's called diversification."},{n:'nine hundred dollars on a sword',x:"For protection. And for when I'm sad."},{n:"two thousand dollars on a course called 'How To Stop Buying Courses'",x:"I'm on module one. It's about commitment."},{n:"four hundred dollars a week at a restaurant the health department calls 'dog-adjacent'",x:"They know my name there. The sign says 'not you', and then my name."},{n:'three hundred dollars on candles. In one day. They are all the same candle',x:"It's called a signature scent."}]},
 s1:{set:'gas',on:['vern','lead','foil'],do:[
  "vern: Welcome to 'Screwed'. The show where I put your receipts on the security monitor and tell you how screwed you are. Sit on the other stool.",
  "lead: I just came in for gum.","vern: You came in for gum. On credit. ^",
  "*The security monitor flickers. A spreadsheet. It is mostly red.",
  "vern: You make thirty-one thousand dollars a year. You spent {buy.n}.","lead: {buy.x}","foil: I'm sorry, you WHAT? ^^",
  "vern: Rule one. If you can't afford it twice, you can't afford it. You couldn't afford this once. You couldn't afford to look at it.",
  "?riff lead panic","+mark","vern: And here's the co-signer. ^","?riff mark huh"]},
 c1:{who:'lead',q:"{lead} is being audited at a gas station. What's the move?",o:[
  {k:'a',t:"Deny everything. The numbers are lying.",m:{chaos:1,filth:1},lie:1,why:"called a spreadsheet a liar"},
  {k:'b',t:"Budget. Cut out everything fun.",m:{heart:1},why:"cut out everything that made you a person"},
  {k:'c',t:"Buy more stuff to feel better.",m:{chaos:2},why:"went shopping to cope with being audited for shopping"}]},
 s2:{a:{do:["lead: Those numbers are fake. That's not my card.","vern: It has your face on it.","lead: A lot of people have my face. ^","vern: It's a photo of you holding the card.","lead: Deepfake. ^^","foil: You don't know what that word means.","lead: And yet somebody did it to me.","vern: I'm adding 'delusion' as a line item. It's your biggest expense."]},
  b:{set:['kitchen','living','basement'],on:['lead','foil'],do:["*A whiteboard: BUDGET. Under 'fun': a drawing of a tombstone.","lead: No coffee. No streaming. No joy. I'm going to live on rice and spite.","foil: How long have you been doing this?","lead: Forty minutes. I've never been so alive. Or so hungry. ^","foil: You're shaking.","lead: That's the savings. ^^","+mark","lead: {mark}. Do you have any food? Not to buy. To look at."]},
  c:{do:["lead: You know what fixes feeling poor? A little treat.","foil: No.","lead: A small one. A treat-let.","*{lead} is holding a receipt as long as a scarf. ^","vern: That's another four hundred dollars.","lead: But I SAVED sixty. It was on sale. ^^","vern: You can't save your way out of spending. They teach that in kindergarten.","lead: I didn't go to a fancy kindergarten."]}},
 c2:{who:'vern',q:"Vern delivers the verdict on {lead}. What is it?",o:[
  {k:'a',t:"Bankruptcy. Televised.",m:{chaos:2}},{k:'b',t:"A payment plan. He's almost kind.",m:{heart:2}},{k:'c',t:"Sell everything {lead} owns outside the Gas-N-Go.",m:{filth:1,chaos:1}}]},
 s3:{a:{set:['hall','hoa'],on:['vern','lead','foil','mark'],do:["*A gavel. A banner: BANKRUPTCY, LIVE.","vern: By the power vested in me by nobody, I declare you financially dead.","lead: Do I get a last meal?","vern: You can't afford one. ^^","foil: Is this legally binding?","vern: Nothing I do is legal. That's why it works.","lead: I feel free. I have nothing. Nothing can be taken.","*{mark} takes {lead}'s shoes. ^","lead: Okay, there was one more thing.","#log Vern audited {lead} on his register show and declared them financially dead.","~lead vern -1"]},
  b:{set:'gas',on:['vern','lead','foil'],do:["vern: Here's the plan. Forty dollars a month. For nine years.","lead: That's... actually doable.","vern: I rounded down. Don't make it a thing.","foil: Vern. Are you being nice?","vern: I'm being accurate. It just looks nice from where you're standing. ^","lead: Why are you helping me?","vern: Employee of the month, nineteen ninety-eight. I had dreams too. I gave them two stars. Don't be me. ^a","lead: ...Can I hug you?","vern: That'll be forty dollars. ^^","#log Vern audited {lead}, then quietly set up a payment plan.","~lead vern 2"]},
  c:{set:'gas',on:['vern','lead','foil','mark'],do:["*A folding table outside the Gas-N-Go. A sign: EVERYTHING {lead} OWNS. MUST GO.","lead: That's my lamp. That's my couch. That's my DIPLOMA.","vern: Three dollars. It's not accredited. ^","*{mark} buys the diploma.","foil: How much for the dignity?","vern: Sold it this morning. To a guy named Dale. ^^","lead: You sold my bed.","vern: You weren't using it. You've been awake three days doing math.","#log Vern audited {lead} and sold everything they owned outside the Gas-N-Go.","~lead vern -2"]}}},

{id:'cult',title:["{lead} Starts A Religion","The One With The Bathrobes","Tiered Salvation"],
 roles:{lead:{like:['volt','brick','cache','zeke','glenn'],from:TALK},foil:{like:['june','trish','vern','linda','zeke'],from:TALK},mark:{like:['gary','desmond','beef','trish','vern']}},
 vars:{idol:['a crack in the Dome that looks like a face','the blue slushie machine','a stain on the laundromat wall','Kevin the hot dog','the hum under the hill','a ham nobody remembers buying']},
 s1:{set:['laundry','gas','lantern','diner'],on:['lead','foil'],do:[
  "lead: I'm just saying. If you look at {idol} long enough, it kind of looks back.","foil: That's called a stroke. ^",
  "lead: It told me things. It said, 'you are enough.'","foil: It did not.","lead: It said, 'tell the others.' ^",
  "+mark","lead: {mark}. Come here. Look at it. Tell me it doesn't know your name.",
  "*{mark} looks. For a long time. {mark} kneels. ^^","foil: Oh no.","lead: Oh YES.","*Outside, a line is forming."]},
 c1:{who:'lead',q:"{lead} has followers. What now?",o:[
  {k:'a',t:"Lean in. Robes. A newsletter.",m:{chaos:2},why:"bought forty bathrobes and called them vestments"},
  {k:'b',t:"Shut it down before it gets weird.",m:{heart:1},why:"tried to cancel a religion by saying 'guys, come on'"},
  {k:'c',t:"Monetize it. Tiered salvation.",m:{filth:2},lie:1,why:"put eternal life on a subscription"}]},
 s2:{a:{do:["*{lead} in a bathrobe. A lot of people in bathrobes.","lead: Brothers. Sisters. Others. We gather before {idol}.","foil: You're wearing my bathrobe.","lead: It's a vestment now. It's tax exempt. ^","*The crowd hums. Nobody taught them the hum.","foil: What do you even believe?","lead: That we are all one. And that the one is me. ^^","*{mark} hands out pamphlets. They're takeout menus."]},
  b:{do:["lead: Everyone. Go home. It's not a god. It's just {idol}.","*Silence.","mark: That's what a god would say.","*Murmurs of agreement. ^","lead: I'm not your leader!","foil: They're writing that down.","lead: STOP writing things down!","*They write that down. ^^","foil: Congratulations. You've got scripture."]},
  c:{do:["lead: Bronze tier: you're forgiven. Nine ninety-nine a month.","foil: And silver?","lead: Forgiven, plus a tote bag.","foil: Gold?","lead: You get to forgive ME. ^^","*{mark} buys gold. Immediately.","foil: This is a pyramid scheme.","lead: It's a triangle of trust. ^"]}},
 c2:{who:'foil',q:"The followers want a miracle by sundown. {foil} decides to:",o:[
  {k:'a',t:"Fake one, from a bush.",m:{chaos:2},lie:1},{k:'b',t:"Tell them the truth about {lead}.",m:{heart:2}},{k:'c',t:"Start a rival church. With snacks.",m:{chaos:1,filth:1}}]},
 s3:{a:{set:['lantern','pier'],on:['lead','mark'],do:["*Sundown. Bathrobes. Candles. {foil} is behind a bush with a flashlight and a fishing line.","lead: BEHOLD.","*{idol} glows. It rises, slightly, on a fishing line.","*Gasps. ^o","mark: It's a miracle.","foil(from the bush): It's a sixty-watt bulb.","lead: THE BUSH SPEAKS. ^^","foil: Oh, come on.","lead: Kneel before the bush!","*They kneel before the bush.","foil: ...I could get used to this. ^","#log {lead} started a cult around {idol}. {foil} is now a holy bush."]},
  b:{set:['lantern','hoa','laundry'],on:['lead','foil','mark'],do:["foil: Listen to me. {lead} is not a prophet. {lead} once got locked in a porta-potty for six hours and didn't notice.","lead: I was thinking.","foil: {lead} thinks 'nonchalant' is a French pastry. ^","*The crowd murmurs.","mark: So it was all a lie?","foil: Yes.","mark: Even the tote bags?","lead: The tote bags are real. ^","*The crowd leaves, sadly, with tote bags.","lead: You ruined my religion.","foil: I saved your life. They were getting into 'sacrifice', and you were the only volunteer. ^^","#log {lead} started a cult around {idol}, and {foil} talked everyone out of it.","~lead foil 1"]},
  c:{set:['lantern','hoa','laundry'],on:['lead','foil','mark'],do:["foil: People! Why follow {lead}, when you could follow ME?","lead: What?","foil: Same salvation. Half the price. And snacks.","*Half the crowd crosses the room. ^","lead: This is a schism!","foil: It's a free market.","*{mark} stands in the middle, torn.","lead: {mark}. Choose.","?riff mark huh","foil: {mark} chooses snacks. ^^","lead: Fine. But I keep the bathrobes.","#log {lead}'s cult around {idol} split in two. {foil} leads the half with snacks.","~lead foil -1"]}}},

{id:'dead',title:["Rest In Peace, {lead}","The One Where {lead} Is Legally Dead","Survived By No One In Particular"],
 roles:{lead:{like:['zeke','brick','volt','vern','glenn','trish'],from:TALK},foil:{like:['june','linda','vern','trish','cache'],from:TALK},mark:{like:['glenn','gary','trish','vern','desmond']}},
 vars:{cause:["natural causes, which is to say, a goose","choking on an opinion","falling into the lake and being, quote, 'not missed'","a long battle with being like that","spontaneous disappointment","'we assume'"]},
 s1:{set:['diner','gutter','kitchen','laundry'],on:['lead','foil'],do:[
  "foil: Why is your face in the paper?","lead: Did I win something?","foil: It's the obituaries. ^",
  "lead: 'Beloved local {lead}, dead at... an age.' They didn't even guess my age?","foil: 'Survived by no one in particular.' ^^",
  "lead: Who wrote this?","foil: 'Cause of death: {cause}.'","lead: I'm RIGHT HERE.",
  "+mark","*{mark} sees {lead}, screams, and throws holy water. It's a slushie. ^","lead: I'm not dead!","?riff mark huh"]},
 c1:{who:'lead',q:"The whole town thinks {lead} is dead. What does {lead} do?",o:[
  {k:'a',t:"Stay dead. Enjoy the freedom.",m:{chaos:2},lie:1,why:"decided to stay legally dead"},
  {k:'b',t:"Go to the funeral, in disguise.",m:{filth:1,chaos:1},lie:1,why:"went to your own funeral in a fake mustache"},
  {k:'c',t:"Prove you're alive, with paperwork.",m:{heart:1},why:"tried to un-die through paperwork"}]},
 s2:{a:{do:["lead: Think about it. No debts. No jury duty. Nobody can ask me to help them move.","foil: You'd have to hide forever.","lead: I've been hiding from my potential for years. This is just hiding with paperwork. ^","foil: What about your stuff?","lead: You inherit it.","foil: I don't want your stuff.","lead: Nobody does. That's the tragedy of me. ^^","lead(whispering): I'm a ghost now. Tell no one.","?riff mark yes"]},
  b:{set:['hoa','lantern','hall'],on:['lead','foil','mark'],do:["*A funeral. A small one. A photo of {lead}. It's a bad photo. {lead} stands at the back in a fake mustache.","mark: We are here to remember {lead}.","*A long pause.","mark: ...Anyone?","*Nobody stands. ^^","lead(in disguise): I'll say something. I knew the deceased. Brilliant. Gorgeous. Owed money by many.","foil: Sit down, 'Doug'.","lead: The deceased was also very brave--","foil: The deceased cried at a car wash. ^","lead: IT WAS DARK IN THERE."]},
  c:{set:['hall','hoa'],on:['lead','foil','mark'],do:["lead: I'd like to report that I'm alive.","mark: Do you have proof?","lead: I'm TALKING to you.","foil: That's not on the form. The form wants a utility bill. ^","lead: The dead don't get bills!","foil: Then you've got nothing to worry about.","lead: What happens if I can't prove it?","foil: Legally? We bury you. ^^","lead: ALIVE?","foil: The form doesn't specify."]}},
 c2:{who:'mark',q:"The town already spent {lead}'s life insurance. {mark} decides:",o:[
  {k:'a',t:"{lead} stays dead. The town needs the money.",m:{chaos:1,filth:1}},{k:'b',t:"Throw a welcome-back party.",m:{heart:2}},{k:'c',t:"Hold a vote on whether {lead} is alive.",m:{chaos:2}}]},
 s3:{a:{set:['hoa','hall'],on:['lead','foil','mark'],do:["mark: We've discussed it. You're staying dead.","lead: You can't do that!","foil: They bought a fountain with your insurance. It's got your name on it. It's lovely. ^","lead: I get a fountain?","foil: 'In memory of {lead}. They were here.' ^^","lead: 'They were here'? That's ALL?","foil: There was a character limit.","lead: ...Can I visit the fountain?","mark: After dark.","lead: I'll take it. I've never been this respected.","#log The town declared {lead} dead, spent the insurance on a fountain, and refused to take it back.","=fountain 1"]},
  b:{set:['gutter','diner','kitchen'],on:['lead','foil','mark'],do:["*A banner: WELCOME BACK FROM THE DEAD. Under it, crossed out: R.I.P.","foil: We reused the funeral cake. Don't read the icing. ^","lead: You threw me a party.","foil: {mark} organized it.","?riff mark brag","lead: I thought nobody would care if I was gone.","foil: We didn't. Then you weren't, and it was weird. So. ^a","lead: That's the nicest thing you've ever said.","foil: Eat your death cake. ^^","#log The town thought {lead} was dead, then threw a party with the funeral cake.","~lead foil 1","~lead mark 1"]},
  c:{set:['hall','hoa'],on:['lead','foil','mark'],do:["mark: All in favor of {lead} being alive?","*A few hands.","mark: All opposed?","*More hands. One of them is {foil}'s. ^^","lead: {foil}!","foil: I'm voting my conscience.","mark: The motion fails. {lead} remains dead, pending appeal.","lead: When's the appeal?","foil: After the Dome comes down.","lead: So-- ^","foil: Temporarily. ^^","#log The town voted on whether {lead} was alive. {lead} lost, nine to four."]}}}
);
/* more things the couch can do mid-scene */
LE.ACTIONS.dark={t:'GO DARK'};
LE.ACTIONS.conf={t:'CONFESSIONAL'};
LE.ACTIONS.cut={t:'CUTAWAY GAG'};
/* fights get bigger each time the couch starts one (the game of the scene, heightened) */
LE.FIGHT_UP=[["*{A} throws a drink in {B}'s face. {B} licks it off, slowly, maintaining eye contact. ^^"],["*{A} throws a chair. {B} catches it and sits in it, to make a point. ^^"],["*It becomes a full brawl. A dust cloud. A single shoe flies out. Then a second shoe. Then a ham. ^^","*When the dust clears, {A} and {B} are holding each other like people at the end of a marathon."]];
})();
