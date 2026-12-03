/* =====================================================================
   ROOTDEEP 64 — lines for whoever is the keeper
   The Hearth was written to Will. These are the same people talking to
   Erin, Louie or Marcus when one of them is the one going down:
   HELLO    the first talk with each of them as that keeper
   LINESTO  what they say after that, in turn
   BOSSKEEP what each keeper says when a Guardian rises and when it falls
   SENDOFF  who sees each keeper off, on the first chamber of a run
   DEATHK / ESCK  the end screen's line, by keeper
   Will keeps the Hearth's own lines (LINES), which were always his.
   ===================================================================== */
'use strict';
const HELLO={
 ERIN:{
  LOUIE:[['ERIN',"Louie. You're the keeper today? Come here. Let me look at you."],['LOUIE',"WOOF. (He is very official today. He has a lantern. It is on his collar.)"],['ERIN',"You come back to me with all four paws, you hear? I'll have the good blanket warm."]],
  MARCUS:[['ERIN',"Marcus. You're going down. On purpose."],['MARCUS',"Somebody has to keep them honest down there."],['ERIN',"...Thank you. Really. Take some bread. Don't argue with me."],['MARCUS',"I wasn't going to. It's good bread. I hate that it's good bread."]]},
 LOUIE:{
  ERIN:[['LOUIE',"WHINE. (She's going down the hole. He has decided he is fine with this. He is not fine with this.)"],['ERIN',"I'll be back by supper, Lou. Guard the beans."],['LOUIE',"BOOF. (He will guard the beans with his whole life.)"]],
  MARCUS:[['LOUIE',"GRRR... (He smells Marcus wearing the keeper's lantern. Suspicious.)"],['MARCUS',"Yeah. Me. Deal with it."],['LOUIE',"SNIFF. (...Okay. Marcus smells scared. He will lick him once. For luck.)"],['MARCUS',"Do NOT. ...Fine. Once."]]},
 MARCUS:{
  ERIN:[['MARCUS',"Oh, so Erin's going down now. The one person up here I don't hate."],['ERIN',"You don't hate anyone, Marcus."],['MARCUS',"I hate the deep. If it touches you I'm writing it a letter. A mean one. Two pages."]],
  LOUIE:[['MARCUS',"They gave the lantern to the DOG."],['LOUIE',"BOOF. (Yes.)"],['MARCUS',"...Honestly? Best keeper we've had. Doesn't overthink it. Go get 'em, idiot."]]},
 SCOUT:{
  ERIN:[['SCOUT',"Erin! A gardener's eye in the deep! Will you count the root species for me? There are at least nine. I've only seen eight."],['ERIN',"I'll bring you a cutting of each, Scout."],['SCOUT',"A CUTTING. I need to sit down."]],
  LOUIE:[['SCOUT',"Louie's going? Oh, this is wonderful data. A nose like that will find things my notes never could."],['LOUIE',"WOOF. (He will find snacks.)"],['SCOUT',"Snacks count! Everything counts! Write... I'll write it down for you."]],
  MARCUS:[['SCOUT',"Marcus, I made you a field guide for the deep! Forty pages!"],['MARCUS',"I'm not reading forty pages."],['SCOUT',"Page one just says DON'T TOUCH THE GLOWING ONES. You can stop there."],['MARCUS',"...That's a good page. I like that page."]]},
 RANGER:{
  ERIN:[['RANGER',"Erin. The deep has teeth."],['ERIN',"So do weeds, Ranger. I've been pulling them for years."],['RANGER',"Hm. Keep your buds close. They follow a steady hand. Yours is the steadiest I know."]],
  LOUIE:[['RANGER',"The dog walks point. Good. Dogs don't freeze."],['LOUIE',"ARF. (He doesn't know what point is. He is walking it.)"],['RANGER',"Trust your nose, keeper. Mine got me home a hundred times before Bramble taught me to use my eyes."]],
  MARCUS:[['RANGER',"Marcus. You've complained about every keeper who ever walked through that door."],['MARCUS',"And I was right every time."],['RANGER',"Then you know every mistake there is to make. That's a map. Use it."]]},
 WILL:{
  ERIN:[['WILL',"You're going down? ...Of course you are. You've been ready longer than I have."],['ERIN',"Somebody has to bring the garden back, Will."],['WILL',"Then bring yourself back first. The garden can wait. I can't."]],
  LOUIE:[['WILL',"Lou! Big day. You got the lantern?"],['LOUIE',"BOOF! (He has the lantern! It is very heavy! He is very brave!)"],['WILL',"Go easy on the grubs. ...No, actually, don't. Get 'em."]],
  MARCUS:[['WILL',"Marcus. You're the keeper."],['MARCUS',"Don't make it weird."],['WILL',"I'm not making it weird. I'm proud of you. That's different."],['MARCUS',"That's weirder. That's so much weirder."]]}};
const LINESTO={
 ERIN:{
  LOUIE:["Wipe your paws before you go down. I know it's dirt down there too. It's the principle.","If you smell something sweet, Lou, it's a trap. Probably. Bring it home anyway and we'll check.","Your buds will follow you anywhere. They always have. You're very easy to follow.","I left a bowl by the door for when you're back. Don't tell Marcus there's cheese in it.","When the Grub Mother charges, step aside. Like when Marcus tries to pick you up."],
  MARCUS:["You keep saying you hate it down there and you keep going back. I've noticed, Marcus.","Eat before you go. You get mean when you're hungry. Meaner.","The buds like you. I know you don't want to hear it. They hum when you walk in.","If it gets bad, think of something you like. ...Think of something you dislike less, then.","You came home last time with a petal behind your ear. You're welcome. I put it there."]},
 LOUIE:{
  ERIN:["WOOF. (He saved you the warm spot by the Lantern. He is lying in it so nobody steals it.)","SNIFF. (You smell like the deep AND the garden. He doesn't like the first one.)","WHINE. (He dreamed you came back with a bone the size of a door. Did you? Check again.)","BOOF. (He will be right here. Right here. The whole time. Except for naps.)","ARF! (If the king says sit, do not sit. Only good dogs sit. You are a good gardener.)"],
  MARCUS:["GRRR. (A friendly grr. The friendliest he has.)","SNIFF SNIFF. (Marcus came back. He checks that every time. Every time it is still Marcus.)","WOOF. (He saw you hug the door frame when you came up. He will not tell anyone. He is telling you.)","ARF. (You're bad at being the keeper. He loves you. Both things.)","BOOF. (Next time bring him. He is very good at hating things too. Mostly the vacuum.)"]},
 MARCUS:{
  ERIN:["You came back with all your fingers. Good. You need those for the garden. And for pointing at me.","I wrote a list of what's down there. Every item says 'be careful, Erin' in capital letters.","Don't let the King talk you into sitting. I've seen you sit. You never get up.","Scout says the deep likes you. Of course it does. Everything likes you. It's annoying.","If anything down there makes you cry I'm going down myself and I'm gonna be SO rude to it."],
  LOUIE:["Bro, you're a dog. You're a dog with a LANTERN. Do you know how that looks?","Did you bite the Grub Mother? You did. I can tell. You're doing the proud ears.","Okay, real talk, dog to... me. You're good at this. Better than me. Don't let it go to your head.","You fetched a key back last time. A KEY. I've never fetched anything in my life.","Sit. ...Wow. You actually sat. Why don't the keepers listen like that."]},
 SCOUT:{
  ERIN:["Field note: plants down there lean toward you, Erin. Toward YOU. Not the lantern. I measured.","Every bud you bring home, I log it. You're going to break my notebook.","If you find the ninth root species, describe the smell. Erin, you're good at smells.","The Codex says gardeners last longer in the deep. The Codex is me. I said it. It's true.","I named a moss after you. It's very small and very stubborn. It was the best moss."],
  LOUIE:["Louie, how many grubs did you chase? Bark once per grub. ...Okay, that's too many barks.","Your dash goes straight through them! It's not in any of my notes! I'm making new notes!","I think the wisps are scared of you. That's never happened before. You have a big presence.","Bring me a sample of the Vault water. In a jar. Not in your mouth. Okay, also in your mouth, fine.","You found my lost pen down there. You FOUND my PEN. In the DEEP. I'm crying a little."],
  MARCUS:["Marcus! Rate the Grub Mother out of five!","Your grudges are scientifically interesting. Everything that hits you dies faster. Correlation is causation, here.","I wrote down every insult you used last run. Thirty-one. Nine were new. I'm so proud.","Did page one help? DON'T TOUCH THE GLOWING ONES? You touched one. I can see the glow.","The Codex has a page for you now. It says MARCUS: HOSTILE TO EVERYTHING, LOYAL TO EVERYONE."]},
 RANGER:{
  ERIN:["Your buds grow down there. Bramble's never did. He said they needed a gardener's patience.","Don't fight the deep head on. Let it come to you, the way weather does.","The Hollow wore your face last time. Did it look kind? ...It learns. Show it kind.","You walk soft. Good. Soft feet find the dry stones.","When you're tired, stop. The deep isn't going anywhere. Neither are we."],
  LOUIE:["You run into them. That's not a tactic. ...It's working. Keep doing it.","A good dog brings everyone home. Bring yourself first.","The grubs scatter when you bark. They know a hunter when they hear one.","You came up with a thorn in your paw. I took it out. You didn't flinch. Good.","Follow your nose past the shrines. There's always something left for a dog who looks."],
  MARCUS:["Every grudge you carry down there makes you slower up here. Leave some at the door.","You fight angry. Angry is fine. Careless isn't. Learn the difference.","You stood over the lower stone and swore at it for a full minute. It moved. I've never seen that.","Bramble was a hater too. Best patrol I ever walked with.","Pick a fight you can win, Marcus. Then win it twice."]},
 WILL:{
  ERIN:["I keep the Lantern low for you. Like you showed me. It lasts longer that way.","You came up with dirt on your face and a sprout in your hair. Best thing I've seen all week.","If you meet the king, tell him I'm sorry. He'll know what for.","Don't let them grow on you. The roots, I mean. Bring the buds home. Leave the roots.","I'll have the kettle on. I always have the kettle on. That's my whole job now."],
  LOUIE:["Who's a brave keeper? It's you. It's you, Lou.","You bit a beetle in half last time. Scout says that's not possible. You did it twice.","Don't eat anything that glows. Or talks. Or both. Especially both.","I taught you fetch. The deep taught you everything else. I'm a little jealous.","Come back and tell me all about it. In barks. I've gotten pretty good at barks."],
  MARCUS:["You know you're good at this, right? You're allowed to know that.","I went down angry once. The deep loved it. Don't feed it that, Marcus.","Every keeper hated it at first. You just never stopped. That's commitment.","Your grudge thing is terrifying. Scout showed me the numbers. Keep it.","If you need a break, take the dog down instead. He's begging. Literally begging."]}};
/* the keeper speaks when a Guardian rises (intro) and when it falls (down) */
const BOSSKEEP={
 mother:{WILL:["Big mom energy. Okay. Okay okay okay.","I'm sorry about your kids. I'm also going to fight you."],ERIN:["Oh, you're hungry. You're just hungry. I'm still not letting you eat me.","Rest now. I'll put something green over the burrow."],LOUIE:["GRRRR. (Big grub. Biggest grub. He wants it.)","BOOF. (He won. He would like to bring it home. He is told no.)"],MARCUS:["Somebody's mom. Of course. Of COURSE it's somebody's mom.","I'm not gonna feel bad. ...I feel a little bad. Shut up."]},
 king:{WILL:["Your Majesty. I've come for the water.","Get up when you're ready. Take your time. Somebody should."],ERIN:["That's our dew. That's every morning you took. I'd like them back now.","Go and stand in the sun, your Majesty. You've earned it. We both have."],LOUIE:["WOOF? (A man in a puddle wearing a hat. He will be judging this.)","SNIFF. (He licked the king. The king smiled. Case closed.)"],MARCUS:["A king. In a puddle. You're the only person down here I understand.","Sat on the water for a hundred years. Bro, I'd do the same."]},
 hollow:{WILL:["That's my face. Why does it look so tired? Do I look that tired?","Rest. I'll carry the rest of it up."],ERIN:["It's got my hands. Look at it. It's trying to plant something.","There. You don't have to be me any more. You can just be still."],LOUIE:["WHINE? (It smells like him. It smells like HIM. He is very confused. He will bite it.)","BOOF. (He is the only Louie. He checked.)"],MARCUS:["Oh it's ME. It's got my face. It's doing the frown. The frown's not even that good.","I won an argument with myself. Write that down, Scout."]}};
/* a voice from the Hearth on the way down */
const SENDOFF={WILL:[['ERIN',"Bring me back a story, keeper."],['MARCUS',"Don't die. It's a whole thing when you die."]],
 ERIN:[['WILL',"Come home, Erin. The kettle's on."],['LOUIE',"WHINE. (Guarding the beans. Come back.)"]],
 LOUIE:[['ERIN',"All four paws, Lou!"],['MARCUS',"Go bite something, dog."]],
 MARCUS:[['ERIN',"Be nice to the buds, Marcus."],['SCOUT',"Page one, Marcus! Page one!"]]};
const DEATHK={WILL:["THE KETTLE'S ON. IT ALWAYS IS","ERIN WILL COME DIGGING. SHE ALWAYS DOES"],ERIN:["THE ROOTS LET GO OF HER GENTLY","SHE CAME UP IN HER OWN GARDEN BED"],LOUIE:["HE DUG HIS WAY HOME. MUDDY. PROUD","GOOD BOY. TRY AGAIN"],MARCUS:["HE'S ALREADY WRITING THE COMPLAINT","THE DEEP WILL BE HEARING FROM HIS LAWYER"]};
const ESCK={WILL:"THE LANTERN KNEW YOUR STEP",ERIN:"THE GARDEN TURNED TOWARD HER ON THE WAY UP",LOUIE:"HE BROUGHT THE WHOLE DEEP HOME, ONE STICK AT A TIME",MARCUS:"HE HATED EVERY STEP. HE TOOK EVERY ONE"};
/* who is talking at the Hearth right now (the one whose device opened the talk) */
function talker(){const p=PL.find(q=>q.dev===menuDev)||PL[0];return p?p.char:'WILL'}
/* lines written to Will, said to someone else: call them by their name */
function toK(s,k){k=k||talker();if(k==='WILL'||typeof s!=='string')return s;const nm=k[0]+k.slice(1).toLowerCase();
 return s.replace(/, Will([.!?,])/g,', '+nm+'$1').replace(/^Will, /,nm+', ')}
function linesFor(who,k){k=k||talker();return(LINESTO[who]&&LINESTO[who][k])||LINES[who]}
function helloFor(who,k){k=k||talker();const L=HELLO[who]&&HELLO[who][k];if(!L||RD.flags['ev_hi_'+who+'_'+k])return null;return{id:'ev_hi_'+who+'_'+k,lines:L}}
function bossKeep(e,part){if(!RUN)return;const B=BOSSES[e.bossIx],L=lead();if(!L)return;const K=BOSSKEEP[B.id]&&BOSSKEEP[B.id][L.char];if(!K)return;
 subLater(part==='intro'?3.9:2.4,L.char,K[part==='intro'?0:1],3.4,PCOL[L.ix])}
