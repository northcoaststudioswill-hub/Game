/* ---------- threads: choices the game used to record and then forget ----------
   Each of these flags was set by a choice and never read again. Now each one comes back. */
{const W=(w,e)=>({w,e});
 /* the breakfast question used to ask about a dream the hero had just told. Now it asks about the other one. */
 {const I=TALK.intro,k=I.findIndex(e=>Array.isArray(e)&&e[0]==='other'&&e[1]&&e[1].w&&/talking in your sleep again/.test(e[1].w));
  if(k>=0)I[k]=['other',W('Before all that. Before the man in the hat. You were smiling first. What was that part?','Before the hat man you were smiling. I checked. What was that part?')]}

 /* the porch: "after", said on the rail, comes due one evening at home */
 EVEPORCH:{const c={id:'porch',if:()=>F('note_say')&&!F('note_said')&&(F('act3')||F('act4')),s:[
  ['','The porch, after dark. The rail with SAY IT TODAY cut into it, four hundred times, the newest one right through the wood.'],
  ['other',W('You said "after". On the rail. I have been holding you to it.','You said "after" at the rail. It is after. A bit.')],
  ['hero',W('I know. I keep waiting for it to be quieter.','I know. I keep waiting until it is not a big thing.')],
  ['louie','... (He has been holding the ten for four hundred mornings. His paw is tired.)'],
  {q:[{t:'"I love you. On the actual porch. Like I said."',go:'y'},{t:'"After. The real after. When he is gone."',go:'n'}]},
  {l:'y'},['other',W('...There it is. It was very nearly worth four hundred mornings.','...Okay. Yes. That is the one I wanted. Say it again tomorrow. There is going to be one.')],
  ['louie','WOOF!! (TEN. He gives it. Then takes it back, in case of tomorrow.)'],{do:()=>{setF('note_said');toast('IT GOT SAID',2.6)}},{end:1},
  {l:'n'},['other',W('The real after. Fine. I will be on the porch when there is one.','The real after. I am writing that in the file, in pen.')],{do:()=>setF('porch_after')}]};
  TALK['camp_'+c.id]=[C.night,C.card('THAT NIGHT','The porch. Just the two of you, and the dog.')].concat(c.s,[{do:()=>saveRun()}]);CAMPS.unshift(c)}

 /* the ending remembers */
 const _fin=finish;finish=function(kind){_fin(kind);if(!ENDING||!ENDING.L)return;const L=ENDING.L,add=[],will=G.hero==='will';
  if(F('c1_open'))add.push(will?'Erin\'s file on the bench got a new page on Day 102. It is called WHAT THIS PLACE IS. It is not empty.':'Erin asked what this place was, in the end. It turned out to be something.');
  if(F('dream_none'))add.push('On Day 102 somebody asked about the dream again, and for the first time there was an answer. It was the porch. It is always the porch.');
  if(F('porch_after')&&!F('note_said'))add.push('It got said after. The real after, on Day 102, on the porch. Like it was promised.');
  if(F('sprout_home'))add.push('The sprout you sent home went home. Somewhere in the meadow there is a green one, knee high, that stops every morning at 7:02 and looks at the road.');
  let i=L.findIndex(l=>/^Louie rated the whole thing/.test(l));if(i<0)i=L.length;L.splice(i,0,...add)}}
