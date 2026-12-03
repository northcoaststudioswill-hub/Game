/* =====================================================================
   THE SEEP: how it turns out for everybody else. Each of the ten who
   kept a job on the street has one thing left unsettled. Once their
   fight is behind them (or the fourth act has started) the next time
   you talk to them it comes up, you decide, and it stays decided: their
   lines change, and the ending says what became of them.
   ===================================================================== */
{const fate=id=>G&&G.flags['fate_'+id],
  set=(id,v,msg)=>({do:()=>{setF('fate_'+id,v);G.shek=(G.shek||0)+15;toast(msg+'  ·  +15 SHEK',4.2);SFX.win();saveRun()}}),
  ready=id=>G&&G.roster[id]&&!fate(id)&&(F('act4')||CUT[id].fights.some(f=>F('won_'+f))),
  Q=(...o)=>({q:o.map(([t,go])=>({t,go}))}),Z={go:'z'},END=[{l:'z'},{end:1}];
 const FATE={
  derek:[['derek','KKHHH. QUESTION. THE VAN HAS BEEN RUNNING SINCE DAY ONE. DEREK HAS NOT TURNED IT OFF. DEREK DOES NOT KNOW IF IT TURNS BACK ON.'],['derek','SOMEBODY HAS TO DECIDE. DEREK DRIVES. DEREK DOES NOT DECIDE.'],
   Q(['Keep it running. The valley needs a van.','a'],['Turn it off. You have earned a parked afternoon.','b'],['Give me the keys. I will turn it off, and back on.','c']),
   {l:'a'},['derek','COPY. VAN STAYS RUNNING. DEREK STAYS IN IT. THIS IS THE BEST DAY OF DEREK\'S LIFE. KKHHH.'],set('derek','a','DEREK KEEPS THE ROUTE'),Z,
   {l:'b'},['','He turns the key. The street is quieter than it has been in a hundred days. Derek sits very still, with both hands on the wheel, and listens to it.'],['derek','...IT IS UP TO CODE. THE QUIET. DEREK HAS INSPECTED IT.'],set('derek','b','DEREK PARKED THE VAN'),Z,
   {l:'c'},['','You turn it off. You count to three. You turn it on. It starts first time.'],['derek','KKHHH. IT TURNS BACK ON. IT ALWAYS TURNED BACK ON. DEREK COULD HAVE SLEPT.'],set('derek','c','THE VAN TURNS BACK ON'),...END],
  ranger:[['ranger','The Root Door does not keep hours. I do. Something is going to have to be on it after five.'],['ranger','Scout has volunteered. Scout volunteers for everything. I am asking somebody with thumbs.'],
   Q(['Take the nights. The valley needs you past five.','a'],['Keep your hours. Give Scout the badge.','b']),
   {l:'a'},['ranger','...Overtime. I have never said the word out loud. Fine. Time and a half, payable in jerky. Scout gets half.'],set('ranger','a','RANGER TOOK THE NIGHT WATCH'),Z,
   {l:'b'},['','Ranger takes the badge off and pins it to Scout\'s collar. Scout sits up so straight he falls over.'],['ranger','Night Warden Scout. He is licensed. I checked, and then I wrote the licence.'],set('ranger','b','SCOUT IS NIGHT WARDEN'),...END],
  mama:[['mama','There are pink things at the back door. Three of them. They do not bite. They stand there at closing and they look at the grill.'],['mama','I have been up since four and I do not have time to be confused about my own heart. Tell me what to do.'],
   Q(['Feed them. Everybody eats.','a'],['Not in your kitchen. The door stays shut.','b'],['Hire one. You need a dishwasher.','c']),
   {l:'a'},['mama','That is what I thought. I wanted somebody else to say it so it would not just be me being soft.'],['','She puts three plates on the back step. In the morning the plates are clean and stacked.'],set('mama','a','MAMA FEEDS THE BACK STEP'),Z,
   {l:'b'},['mama','Good. A kitchen has to have a door. I will leave the porch light on. That is not the same as feeding them.'],set('mama','b','THE DINER DOOR STAYS SHUT'),Z,
   {l:'c'},['mama','...One of them. The small one. It starts at four. If it is late once, it is fired, and I will cry about it in the walk-in.'],set('mama','c','THE DINER HIRED A DISHWASHER'),...END],
  bibi:[['bibi','I have held this podium for many days. Nobody has asked me a real question. I am beginning to suspect the podium is the job.'],['bibi','I will take one piece of advice. One. Next question.'],
   Q(['Hold a real election.','a'],['Keep the podium. One honest answer a day.','b'],['Step down. Run something small.','c']),
   {l:'a'},['bibi','An election. With votes. That other people cast.'],['','It is held on Thursday. King Bibi comes second. Louie wins, as a write-in, without campaigning.'],['louie','WOOF. (He accepts. His first act is a nap.)'],set('bibi','a','LOUIE WON THE ELECTION'),Z,
   {l:'b'},['bibi','One honest answer. Per day. ...That is more than I have given in my whole career. I will need to pace myself.'],set('bibi','b','ONE HONEST ANSWER A DAY'),Z,
   {l:'c'},['bibi','Small. I have never run anything small. I would be very good at it. I would be the best there has ever been at something small.'],['','He takes over trivia night at the diner. He does not allow questions from the floor.'],set('bibi','c','KING BIBI RUNS TRIVIA NIGHT'),...END],
  corbin:[['corbin','Okay. Real one. I have asked four hundred people for a kiss and I think I do not actually want a kiss.'],['corbin','I think I want somebody to say yes to something. Can I get a... what do I ask for?'],
   Q(['A high five.','a'],['A job that is not hype.','b'],['Ask Louie.','c']),
   {l:'a'},['corbin','Can I get a high five?'],['','You give him one. It is a good one. He looks at his hand for a while.'],['corbin','That is it. That was the thing. I have been asking for the wrong thing since I was nine.'],set('corbin','a','CORBIN GOT A HIGH FIVE'),Z,
   {l:'b'},['corbin','Can I get a... shift?'],['','Mama gives him Saturdays. He is the best host the diner has ever had. He seats everybody like they just won something.'],set('corbin','b','CORBIN WORKS SATURDAYS'),Z,
   {l:'c'},['corbin','Can I get a kiss?'],['louie','... (He considers it. He delivers one lick, to the forehead. It is rated 10/10 by the recipient.)'],['corbin','I am never washing this.'],set('corbin','c','LOUIE SAID YES. ONCE.'),...END],
  gas:[['gas','I have never given a ten. Forty years. I thought I was saving it for something.'],['gas','Yesterday I watched you lot and I had the pen on the paper. I had it right there. I wrote a seven. I want to know if I was wrong.'],
   Q(['Give the ten. Something has to be it.','a'],['Keep it. A ten you never give is still worth having.','b']),
   {l:'a'},['','He takes the pen out. He writes it on the back of a receipt. He does not say what it is for. He puts it in the till, under the twenties.'],['gas','Do not look at me.'],set('gas','a','THE GAS GUY GAVE A TEN'),Z,
   {l:'b'},['gas','Good. That is what I thought. Seven. Strong seven. ...Seven and a half. Do not tell anybody about the half.'],set('gas','b','SEVEN AND A HALF'),...END],
  kael:[['kael','This one is his. The man downstairs. It came up through the floor of the shop and it runs backwards and it keeps perfect time doing it.'],['kael','I can make it go forwards. I can stop it. Or I can leave it alone, which is the only thing I have never tried with a clock.'],
   Q(['Fix it. Send it back to him running forwards.','a'],['Stop it. One less clock.','b'],['Leave it. Let it be wrong on your bench.','c']),
   {l:'a'},['kael','Forwards, then. He will hate it. He will also keep it. Men like that keep everything.'],set('kael','a','KAEL SENT A CLOCK DOWNSTAIRS, RUNNING FORWARDS'),Z,
   {l:'b'},['','He stops it at the minute you walked in. He writes the time on a tag and ties it to the key.'],['kael','There. One morning he does not get to have again.'],set('kael','b','KAEL STOPPED ONE CLOCK'),Z,
   {l:'c'},['kael','...Restful. Yes. I will put it next to the others. It can be wrong in its own direction.'],set('kael','c','A BACKWARDS CLOCK ON THE BENCH'),...END],
  grok:[['grok','Rock fact: I have been in this exact spot since before the street. Rock fact: I have opinions about the plaza. I have never seen the plaza.'],['grok','Rock fact: rocks do not ask. Rock fact: this is me not asking.'],
   Q(['We will carry you to the plaza.','a'],['Stay. We will bring the plaza to you.','b'],['One roll. Down the hill. Just to see.','c']),
   {l:'a'},['','It takes all of you and the van. He says nothing the whole way. In the plaza he says nothing for an hour.'],['grok','Rock fact: it is smaller than I pictured. Rock fact: I am staying.'],set('grok','a','GROK IS IN THE PLAZA'),Z,
   {l:'b'},['','Sav puts a bench next to him. Mama sends a table. By the weekend there is bunting.'],['grok','Rock fact: a plaza is wherever people sit down near a rock. Rock fact: I have always been one.'],set('grok','b','THE PLAZA CAME TO GROK'),Z,
   {l:'c'},['','He goes down the hill. He does not roll well. He stops in the creek.'],['grok','Rock fact: AGAIN.'],set('grok','c','GROK ROLLED. ONCE. SO FAR.'),...END],
  fable:[['fable','Three drafts of the story so far. In the first one everything is true. In the second everyone is kind. In the third it is not finished.'],['fable','I can only shelve one. The shelf is very clear about that.'],
   Q(['The true one.','a'],['The kind one.','b'],['The one that is not finished.','c']),
   {l:'a'},['fable','The true one. Then the bed has teeth in it, and somebody was afraid, and it is all written down. Good. People should be able to check.'],set('fable','a','FABLE SHELVED THE TRUE DRAFT'),Z,
   {l:'b'},['fable','The kind one. Then everybody meant well, even the ones who did not. It is not accurate. It is how I will remember it anyway.'],set('fable','b','FABLE SHELVED THE KIND DRAFT'),Z,
   {l:'c'},['fable','...The unfinished one. Then I have to keep writing it. You have given a book homework.'],['fable','Thank you. Nobody ever does.'],set('fable','c','FABLE KEPT WRITING'),...END],
  astra:[['astra','you were going to ask whether i could come back. to now. where everybody else is. i have been thirty seconds ahead since i got here.'],['astra','i can. i have not seen what happens if i do. that is the only thing i have not seen. choose and i will have already heard you.'],
   Q(['Come back to now. Be surprised with the rest of us.','a'],['Stay ahead. Leave us notes.','b']),
   {l:'a'},['','She blinks. For the first time since you met her, she is looking at you while you are still talking.'],['astra','Oh. Oh, that is LOUD. Is it always this... I did not know what you were going to say. I still do not. Say something else.'],set('astra','a','ASTRA CAME BACK TO NOW'),Z,
   {l:'b'},['astra','notes, then. i left the first one already. it is in your pocket. it says "duck". you will know when.'],set('astra','b','ASTRA LEAVES NOTES'),...END]
 };
 const AFTER={
  derek:{a:'VAN IS RUNNING. VAN IS ALWAYS RUNNING. THAT IS NOW A PROMISE. KKHHH.',b:'VAN IS OFF. DEREK IS LISTENING TO A BIRD. DEREK HAS RATED THE BIRD. UP TO CODE.',c:'DEREK TURNED IT OFF AND ON NINE TIMES TODAY. FOR FUN. KKHHH.'},
  ranger:{a:'It is after five and I am still here. Do not make it weird.',b:'Night Warden Scout filed a report. It is a stick. It is a good report.'},
  mama:{a:'Three plates on the back step. Clean every morning. I do not ask.',b:'Porch light is on. Door is shut. Both of those things are love, do not start with me.',c:'The small pink one is on dishes. It is early every day. I have not had to cry in the walk-in once.'},
  bibi:{a:'I came second. To a dog. I have conceded. I am told that is a thing one does.',b:'Today\'s honest answer: I do not know. There. That is the allotment.',c:'Trivia is Thursday. I write the questions. I also know the answers. It is the ideal form of government.'},
  corbin:{a:'Can I get a high five?',b:'Table for four? Right this way. You all look like you just won something.',c:'He licked my forehead. I have told everyone. I will tell you again.'},
  gas:{a:'Do not ask what the ten was for. It is in the till. It is staying in the till.',b:'Seven. Do not push it.'},
  kael:{a:'He sent the clock back up. Still running forwards. With a note. The note says "tedious". He kept it a whole day first.',b:'Stopped at the minute you walked in. I look at it when I want a morning nobody can have back.',c:'It runs backwards next to forty that run wrong forwards. It is the most honest clock on the bench.'},
  grok:{a:'Rock fact: children climb me. Rock fact: I allow it.',b:'Rock fact: there is bunting. Rock fact: I have asked what bunting is for. Nobody knows.',c:'Rock fact: AGAIN.'},
  fable:{a:'It is all written down. Somebody checked a date with me yesterday. I was right. It was horrible. I loved it.',b:'In my copy, everybody meant well. Do not read over my shoulder.',c:'I am on a page I have not read before. I am going slowly. I do not want to get to the end.'},
  astra:{a:'Say something. No, do not tell me first. Just say it. ...Ha. I did not see that coming. I did not see ANYTHING coming.',b:'the note in your left pocket is for thursday. do not read it early. you read it early. it still helps.'}
 };
 const EPI={
  derek:{a:'Derek still runs the valley route. The van has not been turned off. It is a landmark now.',b:'Derek parked the van by the Lantern and has not moved it since. He inspects the quiet daily.',c:'Derek turns the van off at night now. It starts every morning. He is still surprised.'},
  ranger:{a:'Ranger works past five. Nobody has mentioned it to his face.',b:'Night Warden Scout has never missed a shift. His reports are sticks.'},
  mama:{a:'There are five plates on the diner\'s back step now. They come back clean.',b:'The diner door stayed shut. The porch light has not been off since.',c:'The diner\'s dishwasher is small, pink, and early. It got a raise. It does not know what a raise is.'},
  bibi:{a:'Louie is in his first term. He has passed one law. It concerns pate.',b:'King Bibi gives one honest answer a day. People queue for it.',c:'Trivia night is undefeated. So is its host. Those facts are related.'},
  corbin:{a:'Corbin asks for high fives now. He gets them.',b:'Corbin seats the Saturday crowd. Everybody leaves feeling like they won.',c:'Corbin still has not washed his forehead.'},
  gas:{a:'There is a ten in the till at the gas station. Nobody knows what it was for. He does.',b:'The Gas Guy has still never given a ten. The half is a secret.'},
  kael:{a:'One clock in the Hour Garden runs forwards. David pretends it is broken.',b:'One minute of one morning hangs on a tag in Kael\'s shop. It is not for sale.',c:'A clock on Kael\'s bench runs backwards. He says it is the only one that never lied about it.'},
  grok:{a:'Grok sits in the plaza. Children climb him. He allows it.',b:'There is a new plaza. It is wherever Grok is. There is bunting.',c:'Grok has been rolled down the hill eleven times. Rock fact: AGAIN.'},
  fable:{a:'The true draft is on the shelf. People check it. It holds up.',b:'The kind draft is on the shelf. Everybody in it meant well.',c:'Fable is still writing. The book has no last page. That was the point.'},
  astra:{a:'Astra lives in the same second as everyone else. She says it is very loud. She has not stopped smiling.',b:'There are notes in pockets all over the street. One of them just says "duck".'}
 };
 for(const id in FATE){TALK['fate_'+id]=FATE[id];const R=TALK['role_'+id];if(R)R.splice(0,0,[id,()=>{const f=fate(id);return f&&AFTER[id][f]||null}])}
 const _rt=runTalk;runTalk=function(script,actor,done){if(typeof script==='string'&&/^role_/.test(script)){const id=script.slice(5);if(FATE[id]&&ready(id))script='fate_'+id}return _rt.call(this,script,actor,done)};
 QUESTS.push({n:'LOOSE ENDS',side:1,show:()=>Object.keys(FATE).some(ready),steps:[{t:'Somebody on the street has something to settle. Talk to the people with jobs.',done:()=>!Object.keys(FATE).some(ready)}]});
 const _fin=finish;finish=function(kind){_fin(kind);if(!ENDING||!ENDING.L)return;const L=ENDING.L,add=[];
  for(const id in EPI){const f=fate(id);if(f&&EPI[id][f])add.push(EPI[id][f])}
  if(F('mbay_grudge')){const k=L.findIndex(l=>/share custody of the sock/.test(l));if(k>=0)L[k]='Beef took the sock back. It was a loan. Louie has not forgotten.'}
  if(F('mbay_grudge'))add.push('Mistake Bay stayed on its own channel. The applause sign is still lit, pointed at Hearthside. There is a casserole on the calendar.');
  if(F('mbay_merge'))add.push('There is one street now. It has two vans, two sun hats and a farm stand in the half of the bed with teeth in it. It is on weeknights.');
  let i=L.findIndex(l=>/^Louie rated the whole thing/.test(l));if(i<0)i=L.length;L.splice(i,0,...add);
  if(F('mbay_grudge')){const j=L.indexOf('NEXT: NORTH COAST KNOCKOUT.');if(j<0)L.push('NEXT: NORTH COAST KNOCKOUT.','A grudge match. Polite. Best of three. Louie is the final boss of both.')}};
}
