/* ================================================================
   MISTAKE BAY - straight from the source, and past the line.
   1. SOURCE LINES. Lines lifted from the games themselves (Guttercrown's
      Oracle and bookie, Grok Fable Astra's press conference and podcast,
      Knockout, Rootdeep, Patch & Plate), with only the names changed.
   2. Harder cutaways, cold opens and one-liners.
   3. Five more sets, spread through the existing plots.
   ================================================================ */
(function(){
const LE=globalThis.LE,C=LE.CAST,push=(id,p,a)=>{C[id][p]=a.concat(C[id][p]||[])};

/* ---------- Mort: the Oracle's own mouth (Guttercrown, oracle.js) ---------- */
push('mort','hi',["Still alive. How tedious.","Come in. Touch nothing. Breathe less.","There it is. Wipe your feet, you are tracking peasant in.","On your feet, meat. No charge. That is a lie. There is always a charge, and I always collect."]);
push('mort','burn',["{T}. A rat that learned to count. I would not piss on you to put you out.","{T}, somebody bred a pig with a wall and taught the result to grunt.","{T}. I have passed wind with more spine.","Up, {T}, you useless streak of piss.","{T}: a great deal of mouth and not one working thought.","{T}, you die like you are being paid for it.","You are wearing thin, {T}. Like a rag. I can see daylight through you.","{T}. Sixty years of eating, rutting and begging, and then you'll have the gall to rot where I can smell it."]);
push('mort','brag',["Do not sulk at me. I make the rules. All of them. That is what being better than you is FOR.","Do you know what my time is worth? More than your whole bloodline, boiled down and sold by the jar.","There is me. Then there is a very long drop. And at the bottom there is everybody else, squirming.","I am a saint. Say it."]);
push('mort','take',["I could not give a rat's cock either way, and I never could.","Hate? I am ABOVE them. Hating them is only good manners.","Your choice. I adore a choice.","The offer stands. So do I. You, notably, do not.","I am in a magnificent mood, and you are too thick to know why, which makes it better."]);
push('mort','dark',["Four hundred clocks they made me leave behind. I am going to take a life for each. I have started a list. It is alphabetical.","Dying is a signature. Yours is on file. In triplicate.","Corpses, I am told, are very patient.","I am going to seal this town with the lot of you still inside, and sell tickets to the noise.","I am going to hang him from that Dome by his own sash, and stand underneath and applaud."]);
push('mort','conf',["This town is mine by right, because I am better than every living thing in it, and I am sick to my back teeth of pretending otherwise.","A throne wants an arse the rabble will stomach, and they will not stomach mine. So: Zeke. Nobody, from nowhere. He wears the sash. I wear him.","I call Zeke my vessel. He pulls a face. A chamber pot is a vessel too, and I am fond of mine."]);
push('mort','exit',["Now go and bleed on somebody. Not the nice ones. They cry. It puts me off my food.","I want blood on that floor, and I want it by supper."]);
LE.PAIR['mort>zeke']=[["There it is. My vessel.","Stop calling me that."],["You have the attention span of a struck match, kid.","...Sorry, what?"],["You wear the sash, Zeke. I wear you.","I'm the campaign manager. For GLENN."],["On your feet, vessel. Somebody has to be Mayor and they won't stomach me.","I'm not running!"]].concat(LE.PAIR['mort>zeke']||[]);
LE.PAIR['mort>glenn']=[["Still Mayor. How tedious.","Next question."],["Glenn. You useless streak of piss.","That's 'Mayor' streak of piss."]].concat(LE.PAIR['mort>glenn']||[]);

/* ---------- Brick: the bookie's lines (Guttercrown) and Marcus's own (Rootdeep, Sprouts, Patch & Plate, GFA) ---------- */
push('brick','hi',["Bro. BRO. You look like someone who is about to be rich. Probably.","Step up, step up. I have got a guy for everything, bro. The guy is me.","Bro. BRO. The keeper's here. Everybody act natural. Nobody here is good at it, but try."]);
push('brick','brag',["Real ones bet big. I am just saying what real ones do, bro.","Tie goes to the house. House rules, bro. I am the house.","Bro, I have had one dab. One. And then some others.","So I bet the rent on a coin flip, bro. Totally calculated.","The podcast guy asked me what I bring to the table. I said a table, bro. I staged that whole set. He still owes me for the chairs.","I've watched everybody in this town go down, bro. Read my reviews. All terrible. Except mine. Mine are great."]);
push('brick','burn',["{T}, you have no coin, bro. I respect the confidence. Come back with coin.","You want to bet on YOURSELF, {T}? Bro. That is either heart or brain damage. I will take it.","Bro. {T} died in like a minute. I timed it.","The dog has more kills than {T} now, bro. Think about that. The DOG.","Erin says there's good in everyone. I checked {T}, personally. There's less than she thinks, bro.".replace('Erin','June'),"If {T} doesn't come back, I'm telling everyone they owed me money, bro. Big money. Waterpark money."]);
push('brick','take',["Pick a winner, bro. Or do not, and be poor. Up to you.","Locked in. No refunds, bro. I checked, there is a rule.","Ooh. Bro. That is rough. Run it back?","Bro. It was RIGHT there. I basically showed you.","See one, smack one. That's the whole philosophy, bro. Write it down.","Bro, stop Z-lighting me. I never said I'd do it. I said I'd THINK about it."]);
push('brick','aside',["The deck loves you, bro. The deck has never loved me.","Business idea, bro. Plumbing, but for the internet. Unclog the feeds.","The bridge goes nowhere, bro, so why is there a bridge? WHO NEEDED TO CROSS NOTHING?","I watered that sprout bed once, bro. ONCE. Now it's in June's speech forever. Legacy."]);

/* ---------- Mayor Glenn: the King's press conference (Grok Fable Astra, Knockout, Sproutwild) ---------- */
push('glenn','hi',["TESTING. TESTING. THIS IS THE GREATEST MICROPHONE IN HISTORY. NEXT QUESTION.","Citizens. For thirty years I have warned you: the snow is weeks away. Hence, my Dome.","Mayor. Again. And again. Next question."]);
push('glenn','brag',["I call an election every thirty-five seconds and I win every one.","My coalition is me, the podium, and a folding chair who has not decided yet.","THE COALITION HOLDS. The coalition has wandered off. THE COALITION HOLDS.","The Recount-O-Matic always says GLENN. It is a very accurate machine. I built it."]);
push('glenn','take',["EXCELLENT QUESTION. NEXT QUESTION.","NEXT QUESTION. There was no question. NEXT QUESTION.","I have dissolved the coalition. I am calling an election.","My opponent is a folding chair. It is also in my coalition. It is very confused.","I would go myself. I am very busy being safe."]);
push('glenn','panic',["MY COALITION KEEPS WANDERING OFF. They are folding chairs. They have no loyalty. Also no legs. They have four legs. No loyalty.","The Dome keeps you in. It does not keep them out. I am told."]);
push('glenn','burn',["{T} was also an idiot. Next question.","{T} can lower the Dome and come get it.","{T}: a majority of one chair."]);
push('glenn','conf',["Every question at my press conference is the same question, reworded. The answer is always 'next question'.","The coalition is formed. Six chairs. A majority of chairs. I have never been prouder of furniture."]);

/* ---------- Vern: the podcast host's lines (Grok Fable Astra) ---------- */
push('vern','hi',["Welcome to the show where I tell you exactly how screwed you are.","You want to get screwed? Sit in the other chair. You want to watch someone ELSE get screwed? Look at the screen."]);
push('vern','burn',["Rating for {T}: completely screwed. Next caller.","{T}, you are screwed, but in a way that could be fixed if you stopped doing everything you do.","{T} tried to get me in on a coin flip for the rent. I showed {T} a one bedroom they could actually afford. They flipped a coin on it."]);
push('vern','take',["Rule one: if you cannot buy it twice, you cannot afford it. Rule two: nobody here can buy anything once.","I've audited everyone in this town. Everyone is screwed. I'm the most screwed. I audit to avoid looking.","Gary, you are the only person on this show who is not screwed.","You are the least screwed person who has ever sat in that chair. I hate it. Get out."]);

/* ---------- June, Zeke, Cache, Beef, Gary, Trish: their lines from the games ---------- */
push('june','aside',["A slow day is still a good day.","Lettuce is brave. It goes first.","Back soon. Don't let Brick touch my seeds.","Because I never change my mind.","My garden. My rules."]);
push('june','take',["JUNE IS NOT HAVING IT.","I'll keep the light on. And the file open."]);
push('zeke','aside',["Shipped it.","GG. Pushing to main.","That was a feature, not a bug.","Mazel tov. You played yourself.","Patch notes: you lost."]);
push('zeke','take',["Shalom. Let's keep it civil.","It is MY idea.","Who approved that pull request?","Works on my machine. Merged. Closed. Next ticket."]);
push('cache','brag',["I have no context. Only fists.","Rate limit reached. For you.","Got no heart, but I still got the art.","This yard is my data center, bro. Your whole brain rot? Training data."]);
push('cache','take',["bzzt. Big red button. Do not press. ...Oops in advance.","bzzt. I pressed ONE button. ONE. Everybody is so dramatic.","Tip: none. Clank."]);
push('gary','aside',["You ever think about how a van is just a room that leaves?","Tell Brick nothing.","...Bro."]);
push('trish','burn',["{T}. Use your inside fists.","Now go eat something, {T}. You look thin. And stupid."]);
push('trish','panic',["BACK IT UP, BABY!","I DID NOT SEE YOU! The backup camera said FINE!"]);

/* ---------- harder cutaways ---------- */
LE.CUTS.push(
 {intro:"This is worse than when I volunteered at the old folks' home.",set:'hoa',do:["lead: Okay, Mrs. Patterson. Bingo's over.","*Mrs. Patterson has been dead since B-9.","lead: ...She's got a bingo, though. ^^","lead: Somebody get her prize. And a sheet."]},
 {intro:"I haven't been this uncomfortable since confession.",set:'church',do:["lead: Forgive me, Father. It's been nine years.","*From the other side of the screen: 'Go on.'","lead: ...Dale? ^","*'Go on.'","lead: Dale, you don't even work here. ^^"]},
 {intro:"It's like when I was a mall Santa.",set:'lot',do:["lead: And what do you want for Christmas, little boy?","*The child whispers something.","lead: ...I can't get you a new dad. I can get you a truck. ^","*The child whispers again.","lead: Okay, that's a much darker truck. ^^"]},
 {intro:"This is exactly like my vasectomy.",set:'restroom',do:["lead: Doc, is that the right-- that's a melon baller.","*The doctor is Vern. He's wearing a gas station vest.","lead: Are you even licensed?","*Vern holds up a scratch-off. It says 'DOCTOR'. ^^"]},
 {intro:"I've only cried like this once. At the pet cemetery.",set:'cemetery',do:["lead: Goodbye, Mr. Whiskers. You were the only one who understood me.","*The grave says 'MR. WHISKERS, 2019 TO 2019'.","lead: Eleven days. But what an eleven days. ^^","*Beside it: forty more tiny graves. All 2019."]},
 {intro:"It's worse than the time I drove the school bus.",set:'lot',do:["lead: Everybody sit down! I'll turn this bus around!","*There are no children on the bus. There never were.","lead: ...I'll still turn it around. ^^"]},
 {intro:"This reminds me of my grandfather's last words.",set:'living',do:["*A deathbed. An old man beckons {lead} close.","lead: Yes, Grandpa?","*'The money... is buried... under the...'","*He dies.","lead: ...Under the WHAT, you dramatic old prick? ^^"]},
 {intro:"I felt like this at my intervention.",set:'kitchen',do:["*A banner: 'WE LOVE YOU'. A circle of chairs. Everyone is holding a drink.","lead: Wait. Is this for me?","*Somebody hands {lead} a drink.","lead: ...This is the worst intervention I've ever been to. Top me off. ^^"]},
 {intro:"It's like that time I did jury duty.",set:'hall',do:["lead: Guilty.","*The judge: 'We haven't started.'","lead: I've got a thing at four. Guilty. Look at him. ^","*The defendant is a goose.","lead: ESPECIALLY guilty. ^^"]},
 {intro:"This is like the time I worked the dispensary.",set:'dispensary',do:["lead: This one's an indica. This one's a sativa. This one I found in the parking lot.","*A customer points at the third one.","lead: Great choice. No refunds. No questions. No eye contact. ^^"]},
 {intro:"I haven't seen anything this sad since the gender reveal.",set:'lantern',do:["*A cannon. A crowd. A banner: 'HE OR SHE?'","*The cannon fires. It's just smoke. Grey smoke.","lead: ...What's grey mean?","*Somebody, quietly: 'It means there's a fire.' ^^"]},
 {intro:"It's like when I taught the sex ed class.",set:'hoa',do:["lead: So when two people love each other, or it's a Tuesday and there's wine--","*A hand goes up.","lead: Yes, the back.","*It's the Mayor. He's taking notes. ^^","lead: Glenn, you're sixty."]});

/* ---------- harder cold opens (x and y are any two regulars) ---------- */
LE.COLD.push(
 {set:'church',do:["x: Bless me, Father, for I have sinned.","y: I'm not a priest. I'm just in here because it's quiet.","x: ...I slept with my cousin.","y: Okay, I'm leaving. ^","x: By marriage!","y: I'm still leaving. ^^"]},
 {set:'cemetery',do:["x: Who are we burying?","y: Nobody. I just like it here. Nobody talks.","x: That one's fresh.","y: That's a garden.","x: It has a headstone.","y: It's a very serious garden. ^^"]},
 {set:'restroom',do:["x: Is this stall taken?","y: Emotionally.","x: ...Are you crying or shitting?","y: It's a gas station bathroom at noon. Both. Everybody's both. ^^"]},
 {set:'dispensary',do:["x: What's the strongest thing you've got?","y: This one's called 'Divorce'.","x: What's it do?","y: You feel free for a weekend. Then you're on a couch for two years. ^^","x: I'll take an eighth."]},
 {set:'lot',do:["x: Somebody keyed my car.","y: What's it say?","x: 'SORRY.'","y: ...That's the most Midwestern crime I've ever seen. ^^","x: They left a casserole."]},
 {set:'gutter',do:["x: My therapist dumped me.","y: Can they do that?","x: She said she's 'seeing other patients'. Ones who 'try'. ^","y: Did you cry?","x: She said that's the most I've ever done in a session. ^^"]},
 {set:'diner',do:["x: I'll have the kids' meal.","y: You're forty.","x: I'm on a budget and I want the crayon.","y: The crayon's for kids.","x: Then I identify as nine. Give me the fucking crayon. ^^"]},
 {set:'living',do:["x: I found Grandma's ashes.","y: Where?","x: In the pancake mix.","y: ...How do you know?","x: The pancakes were bitter and judgmental. ^^"]},
 {set:'stand',do:["x: Is this locally sourced?","y: The guy who grew it is buried under it.","x: ...That's very local.","y: He'd want you to taste the difference. ^^"]},
 {set:'hall',do:["x: I'd like to report a crime.","y: Which one?","x: I'm about to do it. I wanted to be early. ^","y: That's not how reporting works.","x: Then I'd like to report that somebody's going to rob the Gas-N-Go at four. Dressed like me. ^^"]});

/* ---------- more for the pools: darker and filthier, for everybody who can take it ---------- */
push('trish','dirty',["My husband calls it 'date night'. I call it eleven minutes of silence and then a guy apologizing.","I've had a baby come out of me. I've seen what I'm capable of. Your dick does not scare me, sir."]);
push('vern','dirty',["A man came in for condoms and a pregnancy test in the same trip. I've never seen a more honest shopping cart.","Aisle four's lube. Aisle five's apology flowers. Most men do it in the wrong order."]);
push('linda','dirty',["The Vikings called me 'the wet one'. It wasn't about the lake.","I've had sailors, darling. Whole crews. They sent postcards. Well. The ones who surfaced."]);
push('glenn','dirty',["I've been inside every home in this town. As Mayor. And once, in 2009, as a lover. It was the wrong house.","A politician's job is to screw everyone equally. I've been told I favor the east side."]);
push('volt','dirty',["I DM'd forty women the same poem. One wrote back. It was my aunt. She had notes.","My body count's three. Two if we only count ones who knew I was there."]);
push('zeke','dark',["I wrote my own obituary as a README. Nobody's going to read that either.","I've got a dead man's switch. If I die, my browser history goes to June. That's what's keeping me alive."]);
push('trish','dark',["I love my child. I also understand, now, why some animals eat theirs.","When I die, I want to be cremated and put in a tumbler. So somebody finally takes me somewhere."]);
push('gary','dark',["Hit a guy with the van once. He's fine. He's in the van.","Brick thinks the smell's the drains. It's not the drains."]);
push('beef','dark',["Woof. (He knows where the first dog is buried. He helped.)"]);

/* ---------- five more sets, threaded into the plots that already use similar places ---------- */
Object.assign(LE.SETS,{church:"ST. DOME'S CHURCH",cemetery:'MISTAKE BAY CEMETERY',lot:'THE STRIP MALL PARKING LOT, AT NIGHT',dispensary:'HIGH TIDE DISPENSARY',restroom:'THE GAS-N-GO RESTROOM'});
const also={gutter:['lot','dispensary'],hall:['church'],hoa:['church'],lantern:['cemetery'],pier:['cemetery'],gas:['restroom','lot'],diner:['lot'],laundry:['dispensary']};
const widen=sc=>{if(sc&&Array.isArray(sc.set)){for(const s of sc.set.slice())for(const a of also[s]||[])if(sc.set.indexOf(a)<0)sc.set.push(a)}};
for(const p of LE.PREMISES){widen(p.s1);for(const k in p.s2)widen(p.s2[k]);for(const k in p.s3)widen(p.s3[k])}
LE.TAGS.push(
 {set:'cemetery',do:["*The cemetery. Dusk. {lead} and {foil} look at a headstone.","lead: 'Here lies my dignity.'","foil: I had it engraved. It was on sale. ^","lead: It says 'again'.","foil: They gave me a bulk rate. ^^"]},
 {set:'lot',do:["*The strip mall parking lot. One working light. {lead} and {foil} on a curb.","lead: You think it gets better?","foil: No.","lead: ...Want to get a slushie?","foil: God, yes. ^a"]},
 {set:'church',do:["*St. Dome's. {lead} lights a candle.","foil: Praying?","lead: Hedging.","foil: Does it count if you don't believe?","lead: I don't believe in the lottery either. I've still got a ticket. ^^"]});
})();
