/* ================================================================
   MISTAKE BAY - the anchors, Hal and Nigel, round two.
   Commentary that knows what is going on: who is on stage, which
   event is running, the last line said, the town's numbers, the
   season's arcs, old memories, the relationship map, the ratings war.

   Every exchange is a little dialogue tree: Hal opens, Nigel answers
   in the mood of the episode (hyped, soft, sore, or flat), and
   sometimes Hal gets the last word. Nothing repeats inside an
   episode, and a topic rests for several episodes after it is used.

   The anchors have their own running stories that move forward each
   time they come up, and every so often they call something in on
   air, and it happens.
   LE.Anchors.riff / stats / open / close (ctx) -> {lines:[['h'|'n',text]], then?}
   ================================================================ */
(function(){
const LE=globalThis.LE,C=LE.CAST;
const nm=id=>(C[id]||{}).name||id,fn=id=>nm(id).replace(/^(Mayor|Lil|Big) /,'').split(' ')[0];
const pick=(R,a)=>a[Math.floor(R.next?R.next()*a.length:Math.random()*a.length)];
const has=(c,id)=>c.on.indexOf(id)>=0;
const T=c=>c.S.town||{};

/* ---------- Nigel's replies, by the mood of the episode ---------- */
const MOOD={
 hyped:["GET IN, Hal. GET IN.","I've had four coffees and this is still the most exciting thing in my life, Hal.","Somebody's going to get arrested and I want it to be live, Hal.","My heart's going like a washing machine full of shoes.","This is why I left accountancy, Hal. This, specifically.","I'm standing up, Hal. I'm not allowed to stand up. I've stood up.","Lock the doors, Hal. Nobody leaves till it's over.","Absolute scenes, Hal. ABSOLUTE scenes.","I've spilled my tea on the desk and I don't care, Hal.","Somebody ring my nan. She's dead. Ring her anyway."],
 soft:["Leave me alone, Hal, I'm having a moment.","That's lovely, that is. I'm not crying. The booth's dusty.","Say what you like about this town, Hal, they love each other. Badly. Loudly. But they do.","I'd like to hug the whole Dome, Hal. Carefully. With gloves.","Don't look at me, Hal. I'm emotional and I've got crisps on me.","Pass me a tissue, Hal. Not that one. That's the sandwich napkin.","That's the most love this town's shown since the fountain, Hal.","I'm going to ring my mum after this, Hal. Not about anything. Just to hear her disappointment.","They're good people, Hal. Terrible. But good.","My heart's warm, Hal. That might be the heater."],
 sore:["The couch is booing, Hal. The couch is right.","I've seen better television on a microwave, Hal.","Boo away, couch. I'm with you. I'm one of you now.","They're not laughing, Hal. That's the sound of nobody laughing. Treasure it.","If I wanted this I'd have stayed married, Hal.","I'd change the channel, Hal, but we ARE the channel.","Even Beef looks bored, Hal. Beef's never bored.","Somebody in the writers' room owes the couch an apology, Hal.","Channel 9 is watching this and laughing, Hal. At us. Not with us.","Tough room, Hal. Tough couch. Tough cushions."],
 flat:["Mm.","Yeah. Yep. That's happening.","I've no notes, Hal. I've got one note and it's 'why'.","Can't argue with that, Hal. Legally. I signed something.","I'll allow it, Hal. Grudgingly. Like a tax.","Right. Right. Okay. Right.","I've seen this before, Hal. Not this exactly. But I've seen it.","Noted, Hal. I've written 'noted' on my hand.","That's television, Hal. Somebody's got to make it.","If you say so, Hal. You usually do."]};
const TAG=["We'll be right here, unfortunately.","Back to it.","Roll it, Gerald.","Somebody check on the cameraman, he's laughing.","Lovely. Moving on before anyone sues.","Don't write in. Please. We read them.","And we're back. We never left. We can't leave.","Let's see where this goes. Nowhere, probably. Let's see.","Mic down. Eyes up. Here we go again.","Somebody get Nigel a water.","On we go, then.","Keep it rolling, lads.","Nobody touch anything."];

/* ---------- people: what the booth says when you're on stage ---------- */
const WHO={
 brick:[c=>["Brick's said 'bro' "+(c.E.bro||'a number of')+" times tonight, Nigel. That's a pace.","He'll pass a hundred by the credits, Hal. I've got money on it."],
  c=>T(c).biz&&T(c).biz.stage<=4?["Brick's current business is '"+T(c).biz.name+"', Nigel.","Is it doing well, Hal?","It has a name, Nigel. That's further than the last one."]:null,
  c=>["Brick's got the hazmat suit on again.","Is there a hazmat situation, Hal?","There's always a hazmat situation when he's in it, Nigel. He IS the situation."],
  c=>["You know Brick's real name isn't Brick, Nigel.","What is it?","It's Bartholomew. Don't use it. He'll cry and then he'll fight you."],
  c=>T(c).bizlog?["Brick's sold "+T(c).bizlog.w+" businesses and closed "+T(c).bizlog.l+", Nigel.","So he's an entrepreneur, Hal.","He's a weather system, Nigel."]:null],
 zeke:[c=>["Zeke's laptop is open, Nigel. That means somewhere, something is about to break.","I can feel it in my teeth, Hal."],
  c=>["Zeke's game has been 'nearly done' for six years, Nigel.","Year one took six years, Hal. He told me. He was proud."],
  c=>["Zeke defended the Mayor on the way in tonight, Nigel. To a parking meter.","Did the meter agree, Hal?","It took his money, Nigel. So in a sense, yes."],
  c=>T(c).junepct?["Zeke's got June to "+T(c).junepct+"% on the Mayor's side, Nigel.","Out of what, Hal?","He doesn't know, Nigel. He made the chart and the chart made him."]:null],
 june:[c=>T(c).crashes?["June's put her purse down "+T(c).crashes+" times this year, Nigel.","Every time it's someone else's fault, Hal.","Every time it IS someone else's fault, Nigel. That's the scary part."]:["June's smiling, Nigel.","With how many teeth, Hal?","Too early to say."],
  c=>["June's got a clipboard, Nigel.","Who's getting written up, Hal?","Everyone, eventually. It's a long clipboard."],
  c=>["June's sweet as anything, Nigel. Until.","Until what, Hal?","You'll know. Everyone knows. The birds leave first."]],
 trish:[c=>T(c).dianerages?["Trish has crashed out about Diane "+T(c).dianerages+" times now, Nigel.","Has anyone seen Diane yet, Hal?","Nobody's seen Diane, Nigel. Diane might be the Dome's landlord."]:["Trish is here, Nigel.","Where's the Yukon, Hal?","On something. It's always on something."],
  c=>["Trish has the baby on her hip again, Nigel.","Is the baby in rage mode, Hal?","Not yet. Don't make eye contact with the screen."],
  c=>["Trish said she'd hit someone with the Yukon today, Nigel.","Who, Hal?","She didn't say. She just looked at everybody slowly."]],
 beef:[c=>["Beef's in the scene, Nigel.","Best actor in the building, Hal. He's never once broken character.","He doesn't know he's on television, Nigel.","That's method, Hal."],
  c=>T(c).beefpovs?["We did a whole episode from Beef's eyes once, Nigel.","He thinks 'bro' is his middle name, Hal. I've not been the same since."]:null],
 mort:[c=>["Mort's here, Nigel. Nobody heard him come in.","Nobody ever does, Hal. I checked the tape once. He's not on it."],
  c=>["Mort the Oracle has a contract for everyone in this room, Nigel.","Has he got one for us, Hal?","We signed it in episode one, Nigel. You don't remember because of the contract."],
  c=>["Mort can show you the timeline where you made different choices, Nigel.","What's in mine, Hal?","You've got a moustache in all of them, Nigel. Every single one."]],
 glenn:[c=>["The Mayor's approval is at "+T(c).approval+"%, Nigel.","Who's approving, Hal?","Mostly himself. Twice. He votes from both podiums."],
  c=>["The Mayor brought the tall podium, Nigel.","That's a bad sign, Hal.","The tall podium means policy, Nigel. The short one just means lunch."],
  c=>["The Dome's temporary, Nigel. The Mayor said so.","Since when, Hal?","Since day one. It's been temporary for "+(1461+(c.S.ep||0)*7)+" days."]],
 vern:[c=>["Vern's checking the Kevin cam, Nigel.","How's Kevin, Hal?","Still rolling. Kevin's the longest-serving employee of anything in this town."],
  c=>["Vern gives everything three stars, Nigel.","What would get four, Hal?","Nothing. He gave his wedding five by accident and he's still apologising."]],
 gary:[c=>["Gary's here, Nigel.","Has he said anything, Hal?","Not yet. Everybody's waiting. It's like a lunar eclipse with a wrench."],
  c=>T(c).garys?["Gary has spoken out loud "+T(c).garys+" times on this show, Nigel.","Each one's in a museum, Hal."]:null],
 cache:[c=>["Lil Cache is in the building, Nigel.","Did you hear the theme song, Hal? That's him. He's never let anyone forget it."],
  c=>["Lil Cache has more spawns than fans, Nigel.","How many fans, Hal?","His spawns, Nigel. That's the joke. That's the whole tour."]],
 volt:[c=>["Volt's filming, Nigel.","Is he live, Hal?","He's always live. He's been live since he was born. The nurse got a shoutout."]],
 kyron:[c=>["Kyron's here, Nigel. New name, same face.","What's he called this week, Hal?","He'll tell you. Then he'll ask who counted it."],
  c=>["Kyron's going to question a number, Nigel. Any number.","Which number, Hal?","Don't. Don't do his bit. He'll hear you."]],
 bobby:[c=>["Bobby's got a statement prepared, Nigel.","About what, Hal?","He doesn't know yet. That's how he prepares."]],
 keith:[c=>["Big Keith is streaming this, Nigel.","To who, Hal?","Chat. Chat's always there. Chat never sleeps. Chat's a lot like Mort."]],
 sav:[c=>["Sav's here, Nigel. The light came with her.","I've got goosebumps, Hal. I'm a grown man with goosebumps."]],
 rhett:[c=>["Kael Brennick is narrating himself again, Nigel.","He's good at it, Hal. Better than us.","Don't say that on air, Nigel."]]};

/* ---------- events: when a big thing is running ---------- */
const SEG={
 dianerage:[c=>["Trish versus Diane, Nigel. Round "+(T(c).dianerages||1)+".","Has Diane come downstairs, Hal?","Diane never comes downstairs. Diane is a rumour with a hairdryer."],c=>["Somebody made swans out of Trish's towels, Nigel.","A swan is a threat, Hal. Everybody knows that."]],
 beefpov:[c=>["We're seeing it all from Beef's eyes tonight, Nigel.","Everyone's very tall, Hal. And it all smells like cheese.","That's just the booth, Nigel."]],
 errands:[c=>["June's doing errands, Nigel.","How many, Hal?","Three. She'll crash out at all three. It's like a triathlon of rage."]],
 crashout:[c=>["June's put her purse down, Nigel.","Oh no. Oh no, Hal. Somebody get the children inside."]],
 scoop:[c=>["Ice cream run, Nigel. June and Zeke.","How long before it's a mission, Hal?","It's already a mission. The ice cream was a cover story."]],
 bropod:[c=>["Bro and J is recording, Nigel. Episode "+(T(c).bropods||1)+".","How many listeners, Hal?","Three. One's his mum. One's Volt, hate-listening."]],
 heist:[c=>["They're stealing the Mayor's tall podium, Nigel.","Live, Hal?","Live. Two a.m. in hazmat suits. This is a documentary now."]],
 bootcamp:[c=>["Brick is training Zeke, Nigel.","For what, Hal?","Brick doesn't know. Zeke doesn't know. The whistle knows."]],
 bzsit:[c=>["Brick and Zeke are babysitting, Nigel.","Is the baby safe, Hal?","The baby's fine. I'm worried about the visor."]],
 ridealong:[c=>["Zeke's on a plumbing job, Nigel.","Is it warm, Hal?","It's always warm, Nigel. That's how you know it's alive."]],
 funeral:[c=>["It's Brick's funeral, Nigel.","Is he dead, Hal?","He's in the casket. He's eating chips. It's complicated."]],
 brotrip:[c=>["Brick and Zeke on a road trip, Nigel.","Where to, Hal?","The edge of the Dome. It's eleven minutes away. They packed for a week."]],
 savtape:[c=>["Sav dropped a tape, Nigel.","Is it good, Hal?","It's very good, Nigel. That's the problem. Nobody knows what to do with good."]],
 channel9:[c=>["Channel 9 is on our turf tonight, Nigel.","Chad Lakeview's teeth, Hal. I can see them from the booth.","Don't look directly at the teeth, Nigel."]],
 debate:[c=>["It's the debate, Nigel.","Who's debating, Hal?","The Mayor and the Mayor's other podium. It's tight."]],
 mortmayor:[c=>["Mort and the Mayor in the same room, Nigel.","Who's got the upper hand, Hal?","Whoever's holding the pen, Nigel. Mort's holding four."]],
 fair:[c=>["The town fair, Nigel.","Any rides, Hal?","One. It's Brick's van. It goes in a circle and you pay at the end."]],
 flood:[c=>["The town's flooding, Nigel.","Under a Dome, Hal? Where's the water coming from?","Nobody knows, Nigel. That's the scariest part. Also the pipe."]],
 lockdown:[c=>["Lockdown, Nigel. Nobody in, nobody out.","Same as usual, then, Hal.","Same as usual, but with a speech."]],
 reality:[c=>["They're making a reality show, Nigel. Inside our show.","Who's watching that, Hal?","Us, Nigel. We're the market."]],
 roast:[c=>["It's a roast, Nigel.","Who's getting roasted, Hal?","Everybody. That's the format. Nobody leaves unburnt."]],
 potluck:[c=>["Potluck, Nigel.","What did Brick bring, Hal?","A bag of ice and an idea."]],
 blackout:[c=>["The lights are out under the Dome, Nigel.","Can the audience see anything, Hal?","No, Nigel. Some say it's the best episode we've done."]],
 vet:[c=>["Beef's at the vet, Nigel.","Is he alright, Hal?","He's fine. Zeke's not. Zeke's never been fine at a vet."]],
 walk:[c=>["Beef's on his walk, Nigel.","Who's walking who, Hal?","Beef's walking the town. The town's on a lead."]],
 brickwife:[c=>["Brick's wife's involved, Nigel.","Have we ever seen her, Hal?","We've heard her. Down the phone. Brick says 'yes ma'am' and gets smaller."]],
 diane:[c=>["Diane's done something in Trish's house again, Nigel.","What, Hal?","Something nice. That's what makes it unbearable."]]};

/* ---------- places ---------- */
const SET={
 gutter:[c=>["The Gutter, Nigel. Our finest establishment.","I've been sick in it, Hal.","Everybody has, Nigel. It's on the sign."]],
 van:[c=>["The van, Nigel.","What's in the van, Hal?","Don't ask about the van. Nobody asks about the van. That's how the van survives."]],
 gas:[c=>["The Gas-N-Go, Nigel. Pump four still says 'please pay inside'.","Has anyone ever, Hal?","Once. Nobody's seen him since."]],
 hall:[c=>["City Hall, Nigel.","Any policy today, Hal?","There's always a policy, Nigel. It's usually about the other podium."]],
 stand:[c=>["June's farm stand, Nigel.","How are the tomatoes, Hal?","Sixty cents if they've got a face, apparently. A dollar if they haven't."]],
 diner:[c=>["Tony's, Nigel.","What's the special, Hal?","A man who says he's the soup. He's lukewarm."]],
 basement:[c=>["Zeke's basement, Nigel. Where the patches come from.","I've seen it, Hal. There's a sign that says 'ship it'.","He's never once listened to it."]],
 pier:[c=>["The pier, Nigel. Same sunset as yesterday.","Every day, Hal?","Every day. It's on a timer. The Mayor bought it."]],
 yukon:[c=>["The Yukon, Nigel.","Where's it parked, Hal?","On three spaces and a flower bed. As God intended."]],
 cellar:[c=>["Mort's cellar of gold, Nigel.","Is that real gold, Hal?","It's real something, Nigel. Don't touch it. It touches back."]],
 lot:[c=>["The strip mall lot, Nigel.","At night, Hal?","Always at night. It doesn't do day. It's not licensed for it."]]};

/* ---------- the anchors' own stories: each step happens once, in order ---------- */
const BITS={
 nan:[["@n","My nan could write this, Hal.","Your nan's been dead six years, Nigel.","And she'd still do it better."],
  ["@n","My nan left me something in her will, Hal.","What was it, Nigel?","A note. It says 'don't go into television'. I framed it. It's in the booth."],
  ["@n","Hal, I think my nan's watching.","From heaven, Nigel?","From Channel 9. She always liked Chad Lakeview. Traitor."],
  ["@n","I found my nan's recipe book, Hal.","Anything good?","Every recipe ends with 'and then you cry'. It's a cookbook and a warning."],
  ["@n","I put my nan's urn in the booth tonight, Hal.","Is that legal, Nigel?","She's got a better seat than the sponsors. She's earned it."],
  ["@n","Hal, my nan's urn got a fan letter.","From who?","Mort. It just says 'see you soon'. I've moved her to a higher shelf."]],
 sandwich:[["@n","Hal. Did you eat my sandwich?","...Which sandwich, Nigel?","There was only one sandwich, Hal."],
  ["@n","I've labelled my sandwich, Hal. In pen. With your name crossed out.","That's petty, Nigel.","So's eating a man's sandwich, Hal."],
  ["@n","My sandwich has a lock on it now, Hal.","A lock, Nigel?","A small one. Vern sold it to me. Three stars."],
  ["@n","Somebody picked the lock on my sandwich, Hal.","Wasn't me.","There's mustard on your tie, Hal."],
  ["@n","I've forgiven you about the sandwich, Hal.","Thank you, Nigel.","I've not forgotten. I've had the bread tested."],
  ["@n","Mort offered me a contract for my sandwich back, Hal.","Did you sign it?","Of course I signed it. It was a good sandwich."]],
 barbara:[["My ex-wife Barbara is watching tonight, Nigel.","How do you know, Hal?","She texted 'still on that show?'. Every episode. Like clockwork."],
  ["Barbara says hello, Nigel.","Hello, Barbara.","She didn't say it to you. She said it about you. Different energy."],
  ["Barbara's dating a man from Channel 9, Nigel.","Not Chad Lakeview, Hal?","His teeth, Nigel. Just the teeth. The rest of him is somewhere else."],
  ["Barbara says the Dome is temporary, Nigel.","Like your marriage, Hal.","...I walked into that one."],
  ["Barbara's coming to the finale, Nigel.","Will you be alright, Hal?","I'll be at the desk. Desks are good. You can hide your legs."]],
 sitcom:[["@n","I still don't really know what a sitcom is, Hal.","It's a situation, Nigel. And it's a comedy.","Which one's this?","...Next question."],
  ["@n","Hal, I've worked out the laugh track. It's people. Somewhere. Laughing.","That's right, Nigel.","Where are they, Hal? Are they alright?"],
  ["@n","I've been taking notes, Hal. Act one, somebody wants something. Act two, it goes wrong.","And act three, Nigel?","Brick dabs and everybody forgets."],
  ["@n","I wrote a sitcom, Hal.","Oh no.","It's about two men in a booth. It's very sad. Nobody laughs."]],
 nine:[["Channel 9 got a three-point share last night, Nigel.","With what, Hal?","A man reading a phone book. In a nice suit."],
  ["Chad Lakeview sent us a fruit basket, Nigel.","That's nice, Hal.","It's all lemons, Nigel. It's a message."],
  ["I saw Chad Lakeview at the Gas-N-Go, Nigel.","What did he buy, Hal?","Nothing. He just stood near Kevin and smiled. Kevin's not been the same."],
  ["Channel 9 is doing a sitcom now, Nigel.","About what, Hal?","A nice town where people learn things. It'll never work."]]};

/* ---------- on-air calls: the booth makes something happen ---------- */
const CALLS=[
 {when:c=>!has(c,'trish'),then:'ctx:yukon',say:["@n","I'll bet you a sandwich Trish turns up in the next ten seconds, Hal.","You can't just say that, Nigel.","Watch me, Hal."]},
 {when:c=>c.on.length>=2,then:'fight',say:["@n","This scene needs a fight, Hal.","Nigel, we don't call fights.","I've called one in, Hal. It's done. They're stretching."]},
 {when:c=>!has(c,'glenn'),then:'ctx:podium',say:["@n","You know who'd improve this, Hal?","Don't say it.","The Mayor. With a podium. I've rung him. He's coming."]},
 {when:c=>has(c,'vern'),then:'ctx:kevin',say:["@n","Can we go to the Kevin cam, Hal?","Nigel, it's a hot dog.","It's the only thing in this town that's ever finished anything, Hal."]},
 {when:c=>has(c,'gary'),then:'ctx:gary',say:["@n","Make Gary talk, Hal.","Nobody makes Gary talk, Nigel.","Gary. GARY. Say a word, Gary. For the people."]},
 {when:c=>has(c,'zeke'),then:'ctx:patchnow',say:["@n","Zeke's going to push a patch, Hal. I can feel it.","He's not even near his laptop, Nigel.","He doesn't need a laptop, Hal. He's become the patch."]},
 {when:c=>c.on.length>=1,then:'ctx:knock',say:["@n","Somebody should knock, Hal.","Who, Nigel?","Dale. It's always Dale. He's got soup."]},
 {when:c=>has(c,'trish'),then:'ctx:rage',say:["@n","Hal, I think the baby's looking at someone.","Oh no.","Brace, Hal. Brace your whole face."]},
 {when:c=>has(c,'trish'),then:'ctx:dianerage',say:["@n","Text Diane, Trish! Text her!","Nigel, you're not supposed to talk to them.","She can't hear me, Hal. She can FEEL me."]},
 {when:c=>has(c,'brick'),then:'ctx:wife',say:["@n","Brick's wife hasn't called in a while, has she, Hal?","Don't jinx it, Nigel.","Too late. I can hear the phone vibrating from here."]},
 {when:c=>!has(c,'beef'),then:'ctx:beef',say:["@n","This scene needs a dog, Hal.","It doesn't, Nigel.","Every scene needs a dog. Let him in. LET HIM IN."]},
 {when:c=>c.on.length>=1&&!has(c,'mort'),then:'ctx:timeline',say:["@n","I want to see the timeline where this went well, Hal.","There isn't one, Nigel.","Mort'll find one. Mort always finds one. MORT."]},
 {when:c=>c.on.length>=2,then:'weird',say:["@n","Make it weird, Hal.","It's already weird, Nigel.","Weirder, Hal. I'm paying for this. Spiritually."]},
 {when:c=>c.on.length>=1,then:'walkin',say:["@n","Send somebody in, Hal. Anybody.","Nigel—","I'm the producer now, Hal. I found a lanyard."]}];

/* ---------- live reaction: to what was just said ---------- */
const LAST=[
 [/\bbro\b/i,c=>["He said 'bro' again, Nigel.","I've stopped counting, Hal. I've started worshipping."]],
 [/\bdome\b/i,c=>["They're talking about the Dome again, Nigel.","It's temporary, Hal.","It's been temporary longer than my marriage, Nigel."]],
 [/\bmayor\b/i,c=>["Somebody mentioned the Mayor, Nigel.","He'll be here in a minute, Hal. He hears his name like a dog hears a tin."]],
 [/\bdiane\b/i,c=>["Did somebody say Diane, Nigel?","Don't, Hal. Trish can hear that word through walls."]],
 [/\bpatch|\bship it\b|\bgame\b/i,c=>["Did someone mention the game, Nigel?","Don't, Hal. Zeke's ears are on fire and he's coming."]],
 [/\bcontract\b|\bsign\b/i,c=>["Somebody said 'sign', Nigel.","Mort's already here, Hal. He was always here."]],
 [/\bfuck|\bshit/i,c=>["That's another fine for the swear jar, Nigel. "+(c.E.swears?"$"+(c.E.swears*250).toLocaleString('en-US')+" tonight.":""),"Put it on my tab, Hal. I've said worse in my head."]],
 [/\bsorry\b/i,c=>["Did somebody apologise, Nigel?","In Mistake Bay, Hal? Ring the bell."]]];

/* ---------- the town and the season ---------- */
const TOWN=[
 c=>T(c).jar>2000?["The swear jar's at $"+T(c).jar.toLocaleString('en-US')+", Nigel.","What's it for, Hal?","Nobody knows. It's bigger than the town budget. It might BE the town budget."]:null,
 c=>(T(c).houses||[]).length?["Brick's flooded "+(T(c).houses||[]).length+" houses on a job lately, Nigel. Latest: "+T(c).houses[T(c).houses.length-1]+".","Good to see him keeping busy, Hal."]:null,
 c=>c.S.arcs&&c.S.arcs.list.some(a=>!a.res)?(()=>{const a=c.S.arcs.list.find(x=>!x.res),A=LE.ARCS[a.id];return A?["This season, Nigel: "+A.name+". The goal: "+A.goal.replace(/[.]$/,'')+".","Will it happen, Hal?",a.stage>=2?"It's close, Nigel. Too close. Something's about to go wrong on purpose.":"Not yet, Nigel. We're getting there. Slowly. Like a tide with a hangover."]:null})():null,
 c=>{const m=c.S.mem;if(!m)return null;const all=(m.canon||[]).concat(m.rec||[]).filter(x=>x.np&&x.ep<c.S.ep);if(!all.length)return null;const x=pick(c.R,all);return["Remember "+x.np+", Nigel? Episode "+x.ep+".","I've tried to forget, Hal. I've had therapy.","It didn't work, Nigel."]},
 c=>{let best=null;for(const k in c.S.rel||{}){const p=k.split('|');if(has(c,p[0])&&has(c,p[1])&&(!best||Math.abs(c.S.rel[k])>Math.abs(c.S.rel[best])))best=k}if(!best||Math.abs(c.S.rel[best])<2)return null;const p=best.split('|'),v=c.S.rel[best];return v>0?[fn(p[0])+" and "+fn(p[1])+" in the same scene, Nigel. Thick as thieves lately.","They'll ruin it by the end of the episode, Hal. Watch.","They always do, Nigel."]:[fn(p[0])+" and "+fn(p[1])+", Nigel. In one room.","They can't stand each other, Hal.","Then why are they standing so close?"]},
 c=>c.S.net&&c.S.net.rating?["We're rating "+(+c.S.net.rating).toFixed(1)+" tonight, Nigel.","Is that good, Hal?","It's better than Channel 9's phone book, Nigel. Just."]:null,
 c=>c.epIn===LE.SEASON_LEN-1?["Next week is the finale, Nigel.","Already, Hal? I've only just learned their names.","You've not learned their names, Nigel. You call everybody 'him'."]:null];

/* ---------- openings and closings: a fact about the night, a reply, sometimes a sign-off ---------- */
const OPEN_H=[
 c=>"Good evening, and welcome to Mistake Bay. Episode "+c.epIn+" of season "+c.season+". I'm Hal.",
 c=>{const a=(c.S.arch||[]).slice(-1)[0];return a?"Last week on Mistake Bay: '"+a.title+"'. I'm Hal.":null},
 c=>{const a=(c.S.arch||[]).slice(-1)[0];return a&&a.quote?"Last week, "+a.quote.who+" said, and I quote, '"+a.quote.text.replace(/\s*\^+[oa]?$/,'')+"'. Good evening. I'm Hal.":null},
 c=>"Welcome back. Day "+(1461+(c.S.ep||0)*7)+" under the Dome, which remains temporary. I'm Hal.",
 c=>T(c).approval!=null?"Good evening. The Mayor's approval rating is "+T(c).approval+"%. I'm Hal.":null,
 c=>"We're live. Nobody told the cast. I'm Hal.",
 c=>"Evening, everybody. The couch is watching, and so are we. I'm Hal.",
 c=>c.epIn===1?"A new season. A fresh start. Same town. I'm Hal.":null,
 c=>c.epIn===LE.SEASON_LEN?"It's the finale. Twelve weeks of this. I'm Hal, and I'm tired.":null,
 c=>T(c).jar>500?"Good evening. The swear jar stands at $"+T(c).jar.toLocaleString('en-US')+". I'm Hal.":null,
 c=>T(c).biz&&T(c).biz.stage<=4?"Good evening. Brick's business, '"+T(c).biz.name+"', is still technically open. I'm Hal.":null,
 c=>T(c).crashes?"Good evening. June has put her purse down "+T(c).crashes+" times. Stand well back. I'm Hal.":null,
 c=>T(c).dianerages?"Good evening. Nobody has seen Diane. Trish has looked. I'm Hal.":null,
 c=>c.S.net&&c.S.net.rating?"Good evening. Last week we rated "+(+c.S.net.rating).toFixed(1)+". Channel 9 rated less. I'm Hal.":null,
 c=>{const m=c.S.mem;const x=m&&(m.rec||[]).slice(-1)[0];return x?"Good evening. Everybody's still talking about "+x.np+". I'm Hal.":null}];
const OPEN_N=["And I'm Nigel. I've watched every one of them, Hal, and I've learned absolutely nothing. Like the town.","And I'm Nigel, and I've not slept, Hal.","And I'm Nigel. I've brought a sandwich. It's mine. Look at it, Hal. It's mine.","And I'm Nigel. My nan would've loved this. She'd have hated it, but she'd have loved hating it.","And I'm Nigel, and my approval rating is also falling, Hal. Mostly at home.","And I'm Nigel. I've got a good feeling about tonight, Hal. I always have a good feeling. It's always wrong.","And I'm Nigel. Hello, couch. Be gentle. Or don't. I'm not your dad.","And I'm Nigel, and I want it on the record that I didn't agree to any of this.","And I'm Nigel. Somebody's going to cry tonight, Hal, and I've a feeling it's me.","And I'm Nigel. Channel 9, if you're watching: no you're not.","And I'm Nigel. I read the script, Hal. There isn't one.","And I'm Nigel, and I've been told not to say anything about the Mayor. So: the Mayor."];
const CLOSE_H=[
 c=>"That's the show. A "+c.share+" share and $"+(c.E.swears*250).toLocaleString('en-US')+" in fines.",
 c=>{const ids=Object.keys(c.E.lines||{}).sort((a,b)=>c.E.lines[b]-c.E.lines[a]);return ids[0]?"Most lines tonight: "+fn(ids[0])+", with "+c.E.lines[ids[0]]+".":null},
 c=>(c.E.segsThis||[]).length>1?"Tonight we had "+(c.E.segsThis||[]).length+" big moments, and not one of them was planned.":null,
 c=>c.E.bro>5?"Brick said 'bro' "+c.E.bro+" times tonight.":null,
 c=>c.E.boos>c.E.laughs?"The couch booed more than it laughed tonight.":null,
 c=>c.E.laughs>3?"The couch laughed "+c.E.laughs+" times tonight.":null,
 c=>c.E.lies>1?"We counted "+c.E.lies+" lies tonight. That we know of.":null,
 c=>c.E.couch>3?"The couch pushed "+c.E.couch+" buttons tonight.":null,
 c=>(c.E.boothCalls||0)>0?"The booth called something in tonight, which we're told we're not allowed to do.":null,
 c=>c.epIn===LE.SEASON_LEN?"That's the season.":null,
 c=>c.title?"That was '"+c.title+"'.":null,
 c=>c.title?"And that's '"+c.title+"'. Thank you for watching it. Somebody had to.":null,
 c=>c.lead&&c.goal?fn(c.lead)+" wanted to "+c.goal.replace(/[.]$/,'')+" tonight. You saw how that went.":null,
 c=>"That's it from the booth.",c=>"And that's the episode.",c=>"That's your lot, Mistake Bay.",c=>"Roll the credits, Gerald."];
const CLOSE_N=["I've no idea what I just watched, Hal. Ten out of ten.","Two stars, Hal. One of them's for Beef.","Somebody get them a lozenge, Hal. And a lawyer.","A personal best, Hal. Somebody should tell his wife.","We had it coming, Hal. I've booed myself in the mirror.","They're easily pleased, Hal. That's why we're still on.","That's what I love about it, Hal. Nothing's planned. Not even by the people who planned it.","I'm going to need a minute, Hal. Or a year.","Best one yet, Hal. I say that every week. I mean it every week. I'm not well.","The jar's doing better than the show, Hal.","I've got so many questions, Hal, and I'm not going to ask any of them.","I'll be in the car, Hal. Not driving. Just sitting.","Pay the network, Hal. Pay them in cash, they like cash."];
const CLOSE_S=["Join us next week, when absolutely nothing will have changed.","Same Dome next week. Goodnight.","Goodnight, Mistake Bay. Lock your doors. Not that it matters. Mort's got a key.","Goodnight. Don't text Barbara.","We'll be back. We always are. It's in the contract.","Goodnight from the booth. Mind the van on your way out.","That's it. Somebody turn the Dome off. Joking. Nobody can."];
function compose(c,H,N,Sg,key){const h=[];H.forEach((f,i)=>{let v=null;try{v=f(c)}catch(e){}if(v)h.push([i,v])});if(!h.length)return null;const b=mem(c),fr=h.filter(x=>b.used[key+x[0]]===undefined||c.S.ep-b.used[key+x[0]]>=3),src=fr.length?fr:h,got=pick(c.R,src);b.used[key+got[0]]=c.S.ep;
 const out=[got[1],rot(c,N)];if(Sg&&c.R.chance(.6))out.push(rot(c,Sg));return{lines:asLines(out),key:key+got[0]}}
/* the plot just turned: the booth reacts to the kind of turn */
const TURN={
 chaos:[["Bold call from the writers' room there.","Bold? It's deranged, Hal. Get IN!"],["And they've gone for chaos.","They always go for chaos, Hal. It's a couch full of animals."],["Well. That's the worst possible choice.","Best possible television, Hal. Same thing."],["Somebody on that couch wants to watch the world burn, Nigel.","And they've brought marshmallows, Hal."],["That'll end in a police report, Nigel.","Two, Hal. One for each side."],["Chaos again, Nigel.","They've found the button, Hal, and they love the button."],["Is that legal, Nigel?","Under the Dome, Hal, everything's legal until the Mayor notices."],["They've chosen violence, Nigel.","Violence chose them, Hal. They just said yes."]],
 heart:[["A bit of heart from the room there, Nigel.","I don't like it, Hal. I didn't come here to feel."],["They've gone soft, Nigel.","Let them, Hal. It's cold under that Dome."],["Oh, that's sweet, Nigel.","Don't, Hal. My mascara. I'm not wearing mascara. It's the principle."],["A kind choice, Nigel.","Suspicious, Hal. Nobody in this town is kind for free."],["They want them to get along, Nigel.","They'll last four minutes, Hal. But what a four minutes."],["That's the couch hugging the screen, Nigel.","Wipe it after, Hal."],["Heart over chaos, Nigel.","For once, Hal. Write it down. Date it."]],
 filth:[["And the couch goes straight to the gutter.","Where they LIVE, Hal. Where they pay rent."],["That'll be a fine from the network.","Worth every penny, Hal. Squeaky bum time for standards and practices."],["Filthy choice, Nigel.","My nan's urn just turned round, Hal."],["The couch wants it dirty, Nigel.","The couch IS dirty, Hal. Have you seen it? There's a chip in the cushion from 2009."],["We're going to get letters, Nigel.","Good, Hal. I like letters. I'll frame them."],["Somebody's mum is watching this, Nigel.","Not anymore, Hal."]],
 auto:[["The algorithm has decided, Nigel.","Nobody asked the couch, Hal. The couch is shook."],["The couch went quiet, Nigel. The machine's driving.","I don't trust it, Hal. It's got Zeke's fingerprints all over it."],["Left it to the computer, Nigel.","Bold, Hal. That computer's never once been right."],["The show's picked for itself, Nigel.","It's learning, Hal. Soon it won't need any of us."]]};
/* ---------- stats remarks, now with follow-ups ---------- */
const STATS=[
 c=>c.lead&&c.goal&&(c.E.total||0)>20?["Has "+fn(c.lead)+" managed to "+c.goal.replace(/[.]$/,'')+" yet, Nigel?",rot(c,["Not even close, Hal.","Further away than when we started, Hal.","Define 'managed', Hal.","There's still time, Hal. There isn't. But there is."])]:null,
 c=>c.title&&(c.E.total||0)>30?["We're halfway through '"+c.title+"', Nigel.",rot(c,["Is that what it's called, Hal? I thought it was called 'Why'.","Feels longer, Hal.","Best half so far, Hal."])]:null,
 c=>{const ids=Object.keys(c.E.lines||{}).sort((a,b)=>c.E.lines[b]-c.E.lines[a]);return ids[0]&&c.E.lines[ids[0]]>4?[fn(ids[0])+" leads the room with "+c.E.lines[ids[0]]+" lines, Nigel.",rot(c,["Never shuts up, Hal. Like a kettle with a grudge.","Somebody unplug "+fn(ids[0])+", Hal.","That's not a part, Hal. That's a hostage situation.",fn(ids[0])+" is paid by the word, Hal. I've seen the contract. Mort drew it up.","Give the others a go, "+fn(ids[0])+". Share the oxygen.","The microphone's begging for mercy, Hal."])]:null},
 c=>c.E.swears>1?["That's "+c.E.swears+" swears so far, Nigel. $"+(c.E.swears*250).toLocaleString('en-US')+" for the jar.",rot(c,["The jar's doing better than the show, Hal.","Put it on my tab, Hal.","Standards and practices just fainted, Hal.","At this rate the jar buys the Dome, Hal.","I'd swear about it, Hal, but I can't afford to."])]:null,
 c=>c.E.lies>0?["That's "+c.E.lies+(c.E.lies===1?" lie":" lies")+" tonight, Nigel. That we know of.",rot(c,["The ones we don't know of are the good ones, Hal.","Mort's counting too, Hal. For different reasons.","Honesty's not in the budget, Hal.","I've lied twice in this booth myself, Hal. Including that."])]:null,
 c=>c.E.laughs+c.E.boos>2?["The couch: "+c.E.laughs+" laughs, "+c.E.boos+" boos, Nigel.",rot(c,["It's a close race, Hal. Like a horse race. Between two donkeys.","Democracy, Hal. Loud, sticky democracy.","The couch is a harsh judge, Hal. I respect it.","That couch has seen things, Hal."])]:null,
 c=>{const q=c.on.find(id=>!(c.E.lines||{})[id]);return q?[fn(q)+" hasn't said a word yet, Nigel.",rot(c,["Saving it, Hal. Something big's coming.","Strong silent type, Hal. Mostly silent.","Maybe they're shy, Hal. In this town? No.","Gary's been teaching lessons, Hal."])]:null},
 c=>c.E.bro>3?["Bro count: "+c.E.bro+", Nigel.",rot(c,["Bro, Hal.","It's a number, Hal. It's a number nobody asked for.","Somebody tell Brick there are other words, Hal. Gently."])]:null];
/* ---------- choosing: relevant first, never the same twice in a row ---------- */
/* rotate a pool of single lines: a line rests 8 episodes after use */
function rot(c,arr){const b=mem(c),u=b.used,ok=arr.filter(t=>u['L:'+t]===undefined||c.S.ep-u['L:'+t]>=8),src=ok.length?ok:arr,t=pick(c.R,src);u['L:'+t]=c.S.ep;return t}
function mood(c){const m=c.E.m||{};return c.E.boos>c.E.laughs+1?'sore':(m.chaos||0)>(m.heart||0)+1?'hyped':(m.heart||0)>(m.chaos||0)?'soft':'flat'}
function mem(c){const S=c.S;S.booth=S.booth||{used:{},bits:{}};return S.booth}
function fresh(c,key){const b=mem(c),u=b.used[key];return u===undefined||(c.S.ep-u)>=(/^call/.test(key)?12:/^bit/.test(key)?1:6)}
function mark(c,key){const b=mem(c);b.used[key]=c.S.ep;const ks=Object.keys(b.used);if(ks.length>220){ks.sort((x,y)=>b.used[x]-b.used[y]);for(const k of ks.slice(0,ks.length-200))delete b.used[k]}}
/* a candidate list: [key, weight, (c)=>lines|null, then?] */
function tree(c,base){const r=c.R,nf=base[0]==='@n',out=nf?base.slice(1):base.slice(),last=(out.length-1+(nf?1:0))%2?'n':'h';
 /* Nigel answers in the mood of the night, or Hal gets the last word */
 if(last==='h'){if(r.chance(.3)){const l=rot(c,MOOD[mood(c)]);if(l)out.push(l)}}else if(r.chance(.22)){const l=rot(c,TAG);if(l)out.push(l)}return nf?['@n'].concat(out):out}
function asLines(arr){const nf=arr[0]==='@n',a=nf?arr.slice(1):arr;return a.map((t,i)=>[(i+(nf?1:0))%2?'n':'h',t])}
function choose(c,cands,o){o=o||{};const ok=[];for(const [key,w,fnc,then] of cands){if(!fresh(c,key))continue;let v=null;try{v=fnc(c)}catch(e){v=null}if(v&&v.length)ok.push([key,w,v,then])}
 if(!ok.length)return null;let tot=0;for(const x of ok)tot+=x[1];let r=(c.R.next?c.R.next():Math.random())*tot;let got=ok[0];for(const x of ok){r-=x[1];if(r<=0){got=x;break}}
 mark(c,got[0]);const lines=o.raw?got[2]:tree(c,got[2]);return{lines:asLines(lines),then:got[3]||null,key:got[0]}}

const A=LE.Anchors={};
A.riff=function(c){const cands=[];const b=mem(c);
 /* what was just said */
 if(c.last&&c.last.text)LAST.forEach(([re,f],i)=>{if(re.test(c.last.text))cands.push(['last'+i+'.'+c.S.ep+'.'+(c.E.total||0),5,f])});
 /* the event running now */
 if(c.seg&&SEG[c.seg])SEG[c.seg].forEach((f,i)=>cands.push(['seg.'+c.seg+i,7,f]));
 /* who is on stage */
 for(const id of c.on)(WHO[id]||[]).forEach((f,i)=>cands.push(['who.'+id+i,3.2,f]));
 /* where */
 (SET[c.set]||[]).forEach((f,i)=>cands.push(['set.'+c.set+i,1.6,f]));
 /* the town and the season */
 TOWN.forEach((f,i)=>cands.push(['town'+i,2,f]));
 /* their own stories, one step at a time */
 for(const k in BITS){const st=b.bits[k]||0;if(st<BITS[k].length)cands.push(['bit.'+k+st,1.4,()=>BITS[k][st]])}
 /* an on-air call, now and then */
 if(!c.E.boothCalls||c.E.boothCalls<1)CALLS.forEach((x,i)=>{let ok=false;try{ok=x.when(c)&&(/^ctx:/.test(x.then)?!!(LE.MOVES&&LE.MOVES[x.then.slice(4)]&&LE.MOVES[x.then.slice(4)].when(c.on,c.S)):!!(LE.ACTIONS&&LE.ACTIONS[x.then]))}catch(e){}if(ok)cands.push(['call'+i,1.1,()=>x.say,x.then])});
 const got=choose(c,cands,{raw:false});if(!got)return null;
 if(/^bit\./.test(got.key)){const k=got.key.slice(4).replace(/\d+$/,'');b.bits[k]=(b.bits[k]||0)+1}
 if(got.then){c.E.boothCalls=(c.E.boothCalls||0)+1;got.lines=asLines(CALLS.find(x=>x.then===got.then).say)}
 return got};
A.stats=function(c){const cands=STATS.map((f,i)=>['stat'+i+'.'+c.S.ep+'.'+(c.E.boothStat=(c.E.boothStat||0)+0),2,f]);/* stats can come back next episode, not twice tonight */
 const used=c.E.statUsed||(c.E.statUsed={});const ok=cands.filter(x=>!used[x[0]]);const got=choose(c,ok.length?ok:cands);if(got)used[got.key]=1;return got};
/* ---------- the opening knows tonight's episode ---------- */
const LEADR={brick:["A Brick episode. Lock up your pipes, Hal.","Brick's in charge tonight? Somebody hide the van keys.","Bro. Sorry. It's contagious, Hal."],
 zeke:["Zeke's leading? Somebody unplug the laptop, Hal.","A Zeke episode. Something's getting patched that shouldn't be.","He'll ship it broken, Hal. He always ships it broken."],
 june:["June's episode. Somebody's getting written up, Hal. Probably me.","June leading? Everybody be nice. Please. For your own safety.","She's smiling already, Hal. I don't like it."],
 trish:["Trish leading? Clear the roads, Hal.","A Trish episode. Diane, stay upstairs.","She's in the Yukon already, Hal. I can hear it."],
 glenn:["The Mayor's episode. He'll take credit whether it's good or not.","Glenn in the lead. Two podiums minimum, Hal.","He's already declared it a success, Hal. It hasn't started."],
 mort:["Mort's episode. I've read the ending, Hal. I signed it.","Mort leading. Check your pockets for contracts.","He's been here since before the episode was written, Hal."],
 vern:["Vern leading. Three stars, Hal. Already.","A Vern episode. Kevin's going to be in it. Kevin's always in it."],
 gary:["Gary's the lead? Has he got lines, Hal?","A Gary episode. I've cleared my schedule for the silence."],
 cache:["Lil Cache leading. Fresh off the theme song. He won't shut up about it.","A Cache episode. Count the spawns, Hal. Then count them again."],
 beef:["A Beef episode. Finally, Hal. A professional.","Beef's leading. Best actor in the building."],
 volt:["Volt's episode. He's live already, Hal. He's always live.","Volt leading? Somebody's getting filmed without consent."],
 kyron:["Kyron's leading? Under which name, Hal?","A Kyron episode. Somebody's numbers are going to get questioned."],
 rhett:["Kael's leading. He'll narrate it himself, Hal. We're redundant."],
 sav:["Sav's in it, Hal. The light's coming with her."]};
const GOALR=["{L} wants to {goal}? Bold, Hal. Doomed, but bold.","{L} wants to {goal}. I give it eleven minutes.","That's never going to work, Hal. I can't wait to watch it not work.","{L}, wanting to {goal}. Somebody call Mort. He'll have a contract for it.","I've seen the plan, Hal. There is no plan. There's {L}."];
const GUESTR=["And a guest, Hal! {G}! Lock the doors.","{G} is in town, Hal. Somebody warn the pier.","{G}? Tonight? I'd have worn a nicer jumper.","Oh no. {G}. Hide the snacks, Hal."];
const RUNR=["Plus the return of {R}, Nigel. Nobody knows why.","And keep an eye out for {R}, Nigel.","Also tonight: {R}. Again. Don't ask."];
const TEASE={funeral:"a funeral. Nobody's dead. Yet.",wedding:"a wedding. Somebody bring tissues and a lawyer.",heist:"something's getting stolen. Probably a podium.",dianerage:"Trish versus Diane. Round whatever.",beefpov:"the whole town from Beef's eyes. Everyone's very tall.",errands:"June runs errands. Pray for the clerks.",crashout:"June puts her purse down. Get the children inside.",scoop:"an ice cream run that won't stay an ice cream run.",bropod:"a new episode of Bro and J. Three listeners. One's his mum.",bootcamp:"Brick trains Zeke. There's a whistle. There's no shirt.",bzsit:"Brick and Zeke babysit. Pray for the visor.",ridealong:"Zeke goes on a plumbing job. It's warm.",brotrip:"a road trip to the edge of the Dome. Eleven minutes away.",savtape:"Sav drops a tape.",channel9:"Channel 9 comes to town. Mind the teeth.",debate:"the debate. The Mayor versus a podium.",mortmayor:"Mort and the Mayor in one room.",fair:"the town fair. One ride. It's Brick's van.",flood:"a flood. Under a Dome. Somehow.",lockdown:"lockdown. Nobody in, nobody out. Pyjamas on.",reality:"a reality show inside our show.",roast:"a roast. Nobody leaves unburnt.",potluck:"a potluck. Brick's bringing ice.",blackout:"a blackout. Best episode we'll never see.",vet:"Beef at the vet.",walk:"Beef walks the town.",bday:"a birthday. Somebody's getting a cake they didn't want.",night3am:"three a.m. at Zeke and June's. Pyjamas.",brickwife:"Brick's wife. On the phone. He gets smaller.",diane:"something nice from Diane. Trish will hate it.",firstword:"the baby's first word. Pray it isn't 'Yukon'.",soulaudit:"a soul audit. Mort's got a clipboard too.",playdate:"a playdate. Supervised. Barely.",saphday:"a day with Saphhy. Rage mode is on the table.",townphoto:"the town photo. Nobody blinks. Everybody blinks.",lanes:"bowling. Somebody's dropping a ball on a foot.",idea:"one of Brick's business ideas.",sesh:"a sesh. Bring snacks.",wreck:"a wreck. Insurance hates this town.",press:"a press conference. No follow-ups."};
function nm2(id){return(LE.CAST[id]||{}).name||id}
A.open=function(c){const r=c.R,b=mem(c),f=(t,o)=>t.replace(/\{L\}/g,o.L).replace(/\{goal\}/g,o.goal).replace(/\{G\}/g,o.G).replace(/\{R\}/g,o.R);
 const o={L:c.lead?fn(c.lead):'somebody',goal:(c.goal||'get through the day').replace(/[.]$/,''),G:c.guest?nm2(c.guest):'',R:c.runner||''};
 /* 1. Hal's greeting: special at a premiere or a finale */
 let hi;if(c.finale)hi=rot(c,["It's the season finale. Twelve weeks of this. I'm Hal, and I'm tired.","Good evening and welcome to the finale. Everything is at stake. Same as every week. I'm Hal.","The finale, everybody. Season "+c.season+" ends tonight. I'm Hal."]);
 else if(c.premiere)hi=rot(c,["Welcome back to Mistake Bay. Season "+c.season+". Same town, same Dome, slightly worse people. I'm Hal.","A new season. A fresh start. Same town. I'm Hal.","Season "+c.season+", everybody. We're back. Nobody asked. I'm Hal."]);
 else{const g=compose(c,OPEN_H,OPEN_N,null,'open');hi=g?g.lines[0][1]:"Good evening. I'm Hal."}
 const out=[hi,rot(c,OPEN_N)];
 /* 2. Hal names tonight's episode: the title, what the lead wants, the guest */
 let tn="Tonight's episode: '"+(c.title||'untitled')+"'.";if(c.lead&&c.goal)tn+=" "+o.L+" wants to "+o.goal+".";else if(c.lead)tn+=" Starring "+o.L+(c.foil?" and "+fn(c.foil):"")+".";if(c.guest)tn+=" With special guest "+o.G+".";out.push(tn);
 /* 3. Nigel reacts to the part he cares about most */
 const opts=[];if(c.guest)opts.push(['guest',3,()=>f(rot(c,GUESTR),o)]);if(c.lead&&LEADR[c.lead])opts.push(['lead',3,()=>rot(c,LEADR[c.lead])]);if(c.goal)opts.push(['goal',2,()=>f(rot(c,GOALR),o)]);
 {const last=(c.S.arch||[]).slice(-1)[0];if(last&&last.cast&&last.cast[0]&&c.lead&&last.cast[0]===nm2(c.lead))opts.push(['again',4,()=>o.L+" again, Hal? "+o.L+" had last week. Somebody's got a favourite."])}
 if(!opts.length)opts.push(['flat',1,()=>rot(c,MOOD.flat)]);{let tot=0;for(const x of opts)tot+=x[1];let rr=r.next()*tot,got=opts[0];for(const x of opts){rr-=x[1];if(rr<=0){got=x;break}}out.push(got[2]())}
 /* 4. the tease: the big event later, the running gag, the sponsor */
 const tz=c.planned&&TEASE[c.planned];if(tz&&r.chance(.75)){c.E.promised=c.planned;out.push("And later tonight: "+tz);out.push(rot(c,["Can't wait, Hal.","I've cleared my evening, Hal. I had nothing on.","That's the one I'm here for, Hal.","Oh, Hal. Oh no. Oh yes.","Stay tuned, couch. Or don't. You will."]))}
 else if(c.runner&&r.chance(.45)){out.push(f(rot(c,RUNR),o));out.push(rot(c,["Not again, Hal.","It's my favourite part, Hal. Don't tell anyone.","Somebody should stop it, Hal. Nobody will."]))}
 return{lines:asLines(out),key:'open.ep'}};
A.close=function(c){return compose(c,CLOSE_H,CLOSE_N,CLOSE_S,'close')};
A.choice=function(c,kind){const pool=TURN[kind]||TURN.chaos;const b=mem(c),ok=pool.map((p,i)=>i).filter(i=>b.used['turn.'+kind+i]===undefined||c.S.ep-b.used['turn.'+kind+i]>=5),i=pick(c.R,ok.length?ok:pool.map((p,i)=>i));b.used['turn.'+kind+i]=c.S.ep;return{lines:asLines(tree(c,pool[i])),key:'turn.'+kind+i}};
})();
