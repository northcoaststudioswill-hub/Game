/* =====================================================================
   THE SEEP: the six, deeper. Sav and Lil Bottie each get a thing of
   their own to finish (THE SHOWING, THE LAST PERCENT), and Sav, Bottie
   and Louie now have something to say about where you are standing.
   ===================================================================== */
Object.assign(KEEPS,{firstkey:{n:'THE FIRST KEY',d:'It is a twig. It opened a birdhouse. +1 LUCKY in the row.',row:'LUCKY'},onepct:{n:'ONE PERCENT',d:'It was never missing. +1 light.',light:1}});
{
 /* ---------- somebody other than Marcus has a comment ---------- */
 const SAY={
  sav:{hearth:'Lantern-adjacent. Walkable. One previous owner, glowing.',town:'Great foot traffic. The dome is a feature. I am calling it a sunroom.',meadow:'Open plan. VERY open plan. The staple conveys.',woods:'Mature trees. Some melting. "Dynamic canopy."',
   north:'Riverfront. Three bridges. I would lead with the bridges.',south:'A road with potential. It has nothing else, so: potential.',foot:'Warm floors throughout. Do not ask what is heating them.',coast:'Waterfront! I have never said that and had it be true.',
   peak:'Views. That is the whole listing. "Views."',deep:'Basement unit. Roots included. Cosy means dark.',roof:'Rooftop unit. I already listed this one. In my head.',drawer:'A studio. Technically a drawer. I have sold worse as a loft.',
   slop:'No. I sold one in here once. I am not looking at the comps.',tunnels:'All brass, no natural light, four hundred clocks. Somebody loves it. That is the problem.',garden:'Garden access, he said. He was not lying. I hate when they are not lying.',home:'I am not going to say anything about your place. I am a guest. ...Great bones.'},
  bottie:{hearth:'bzzt. lantern uptime: one hundred days. suspicious.',town:'bzzt. i know this street by its wifi. it is called MARCUS_GUEST.',meadow:'bzzt. the staple is still in the render queue. so am i.',woods:'bzzt. no signal in here. it is the quietest i have ever been.',
   north:'bzzt. river detected. keeping my distance. i am mostly ports.',south:'bzzt. this road buffers. i respect a thing that buffers.',foot:'bzzt. ground temperature: a server room. i feel at home. that is a warning.',coast:'bzzt. salt air. i will rust at 99 percent. it tracks.',
   peak:'bzzt. altitude high. i have been in the cloud. this is lower.',deep:'bzzt. cables down here. old ones. some of them know me.',roof:'bzzt. i have stood on this roof. oops in arrears.',drawer:'bzzt. i am the size of a battery. i have never felt so replaceable.',
   slop:'bzzt. this is the feed. i ran it. do not let me run it.',tunnels:'bzzt. the clocks tick in sync. nothing ticks in sync by accident.',garden:'bzzt. real grass. i am not rated for real grass.',home:'bzzt. your router is under a plant. i fixed nothing. i only looked.'},
  louie:{hearth:'WOOF. (Lantern: 8/10. Warm. Cannot be chewed.)',town:'WOOF. (Town: 6/10. Smells of forty things. He has ranked them.)',meadow:'WOOF. (Meadow: 9/10. One point off for the staple.)',woods:'GRR. (Woods: 5/10. The trees are dripping. Trees should not drip.)',
   north:'WOOF. (River: 7/10. Moving water. Will not be fetched.)',south:'-_- (Road: 3/10. Long. No end. Bad walk design.)',foot:'WOOF. (Warm ground: 8/10 for lying on. He will not be taking questions.)',coast:'WOOF! (Beach: 10... no. 9/10. He caught himself.)',
   peak:'WOOF. (Mountain: 7/10. Wind in the ears. Dignified.)',deep:'GRR. (Underground: 4/10. He digs holes. He does not live in them.)',roof:'-_- (Roof: 2/10. No grass on a roof. Who signs off on that.)',drawer:'WOOF. (Small: 6/10. Everything is finally his size.)',
   slop:'GRR. (Pink place: 0/10. First zero. He has been saving it.)',tunnels:'GRR. (Clocks: 1/10. They all say the wrong bark time.)',garden:'... (Garden: he will not rate it. It is too nice. He does not trust it.)',home:'WOOF. (Home: not rated. Conflict of interest.)'}},
  NM={sav:'SAV',bottie:'LIL BOTTIE',louie:'LOUIE'};
 let last=null,wait=0,cool=0,turn=0;
 const _eh=exploreHUD;exploreHUD=function(){const r=_eh.apply(this,arguments);if(!G||CB||MODE!=='explore')return r;const a=AREA&&AREA.id==='world'?G.area:AREA&&AREA.id;cool-=1/60;
  if(a!==last){last=a;wait=7}else if(wait>0){wait-=1/60;if(wait<=0&&cool<=0){G.said=G.said||{};const who=['sav','bottie','louie'].filter(id=>G.party.includes(id)&&SAY[id][a]&&!G.said[id+a]);if(who.length){const id=who[turn++%who.length];G.said[id+a]=1;cool=30;toast(NM[id]+':  '+SAY[id][a],4)}}}
  /* the two errands announce themselves once */
  if(G.roster.sav&&F('act3')&&!F('savq')){setF('savq',1);later('savq_0')}
  if(G.roster.bottie&&F('six_seen')&&!F('botq')){setF('botq',1);later('botq_0')}
  return r};

 /* ---------- THE SHOWING (Sav) and THE LAST PERCENT (Lil Bottie) ---------- */
 const W=(w,e)=>({w,e});
 Object.assign(TALK,{
  savq_0:[['sav','Hey. Hey. Quick thing. Not a big thing. A normal-sized thing.'],['sav','I have three listings still up. Signs in the ground. I put them out before the street started doing... the street.'],
   ['sav','One in town, by the corner. One on the coast. One back of the Lantern. I should take the signs down. A sign with nothing behind it is just littering with my name on.'],
   ['hero',W('We will walk them with you.','Then we go and look at each one. Properly. With the clipboard.')],['sav','You do not have to. ...Bring me along though. I do not want to read them by myself.'],
   {do:()=>toast('THE SHOWING  ·  THREE SIGNS: TOWN, COAST, BEHIND THE LANTERN. BRING SAV.',4.5)},{end:1}],
  savq_1:[['','A sign on a square of lawn. THREE BED, TWO BATH. LISTED BY SAV. Behind it there is no house. There is the shape of where a house got up and left.'],
   ['sav','So this is the kitchen.'],['','He walks into the lawn. He gestures at a counter that is not there. He does it well. You can nearly see the counter.'],
   ['sav','Morning light, east-facing. You would put the table here. You two would. Dog bed there, by the door, so he can see who is coming.'],['louie',()=>G.party.includes('louie')?'WOOF. (Kitchen: 7/10. It is not there. Points for layout.)':null],
   {q:[{t:'"Sav. It is a lawn."',go:'a'},{t:'Stand where the table would go.',go:'b'}]},
   {l:'a'},['sav','I know it is a lawn. I walked forty people through it when it was a house and none of them stood in it like they meant it. It is easier now. Nobody can say no to a lawn.'],{go:'z'},
   {l:'b'},['','You stand where the table would go. Sav stops talking. That is how you know it landed.'],['sav','...Yeah. Like that. That is the standing. That is the whole job.'],
   {l:'z'},['','He pulls the sign up. He does not throw it away. He puts it under his arm, like a guitar.'],{do:()=>{setF('savq',2);toast('THE SHOWING  ·  ONE DOWN. THE COAST NEXT.',3)}},{end:1}],
  savq_2:[['','A sign in the sand. WATERFRONT. TIDAL. LISTED BY SAV. Behind it: a sandcastle, a good one, with the front half already gone to the sea.'],
   ['sav','Okay, this one I built. I am going to be honest. The listing said "seller is also the builder" and that was me, with a bucket.'],
   ['sav','I thought, if it is small enough the slop will not notice it. A house nobody recommends. A house with no reviews.'],['','A wave takes the garage.'],
   ['hero',W('How many have you actually sold?','Sav. How many closings? In total.')],['sav','Listed: forty-one. Shown: all of them, some twice. Closed...'],['sav','It is a soft market.'],
   {q:[{t:'"Sav."',go:'a'},{t:'Wait. Let him get there.',go:'a'}]},
   {l:'a'},['sav','None. Zero. Every single one turned into something before the signing. A horse. A portal. One became a quiz. I have never handed anybody a key.'],
   ['sav','I say "realtor" first when I say what I am. It is the one I have not done yet.'],['marcus',()=>G.party.includes('marcus')?'Bro. I have been a businessman for nine years and I have not done a business. You are in good company.':null],
   ['','The tide takes the rest. Sav watches it go like a man watching a buyer walk back to their car.'],{do:()=>{setF('savq',3);toast('THE SHOWING  ·  ONE LEFT. BEHIND THE LANTERN.',3)}},{end:1}],
  savq_3:[['','The last sign is very small. It is stuck in the ground next to a post, and on the post is a birdhouse. ONE BED, NO BATH. LISTED BY SAV.'],
   ['sav','This was a joke. I made the sign as a joke. I want that on the record.'],['','Three Leaf sprouts are standing at the bottom of the post, looking up. One of them is holding an acorn over its head, with both arms, like a deposit.'],
   ['sav','...Are they. Is that. Are those BUYERS?'],['other',W('They have been here since this morning. I thought they were waiting for rain.','They have been coming every day. I assumed it was about the rain.')],
   ['sav','Okay. Okay okay. Hi. Hey. Sav. Realtor, musician, normal guy. So this is the property. One room. South light. The hole is the door. It has always been a hole, it is not going to turn into anything, I checked it twice.'],
   ['','The sprouts confer. It takes a while. The acorn is raised higher.'],
   {q:[{t:'"Take the acorn. It is a real offer."',go:'a'},{t:'"Give it to them. You said you would do one for nothing."',go:'b'}]},
   {l:'a'},['sav','One acorn. Asking was two. I am going to accept, because I have never said "I accept" and I want to know what my voice does.'],['sav','I accept.'],['','His voice does something. Everybody pretends it did not.'],{go:'z'},
   {l:'b'},['sav','For nothing. Yeah. I said that about you two and I meant it, and I can mean it twice.'],['','He waves the acorn away. The sprout puts it down on his shoe anyway. A deal is a deal.'],
   {l:'z'},['','There is no key. Sav looks around, picks up a twig, wipes it on his jacket and holds it out with both hands.'],['sav','Welcome home.'],
   ['','The smallest sprout takes the twig. They go up the post in a line and in through the hole, and after a second a leaf comes out of the door and waves.'],
   ['sav','It did not turn into anything.'],['sav','It is still a house. I sold a house and it is STILL A HOUSE.'],['louie',()=>G.party.includes('louie')?'WOOF. (Sale: 9/10. He is leaving room.)':null],
   ['sav','Realtor, musician, normal guy. In that order. For real now.'],
   {do:()=>{setF('savq',4);setF('sav_closed');giveKeep('firstkey');toast('THE SHOWING: CLOSED  ·  KEEPSAKE: THE FIRST KEY (A SECOND TWIG. HE MADE A SPARE.)',5);SFX.win()}},{end:1}],

  botq_0:[['bottie','bzzt. disclosure. now that i am on the rota.'],['bottie','when i came down out of the cloud i left three loading bars running. town, meadow, coast. they are mine. they are all stuck at 99.'],
   ['hero',W('Stuck on what?','What are they loading?')],['bottie','me. the last one percent of me. a voice said it had it. the voice lied, or the voice is slow. i would like to check the bars before i find out which.'],
   ['louie',()=>G.party.includes('louie')?'WOOF. (Clanker: 6/10. Provisional. He is waiting on the last percent like everybody else.)':null],
   {do:()=>toast('THE LAST PERCENT  ·  THREE LOADING BARS: TOWN, MEADOW, COAST. BRING LIL BOTTIE.',4.5)},{end:1}],
  botq_1:[['','A loading bar hangs in the air over the kerb, a metre long, nearly full. Under it, in small letters: BOTTIE.EXE  ·  99%. A pigeon is sitting on it.'],
   ['bottie','bzzt. this is the first one. this is the first thing i ever saw.'],['bottie','i booted and there was a bar, and the bar was filling, and i thought: that is my mother.'],
   ['hero',W('The progress bar.','You thought the loading bar was your mum.')],['bottie','it was there before me. it got bigger when i got bigger. it stopped when i was nearly done and stayed to watch. you tell me what that is.'],
   {q:[{t:'"That is a mum."',go:'a'},{t:'"That is a progress bar, buddy."',go:'b'}]},
   {l:'a'},['bottie','bzzt. thank you. marcus said it was a ui element. i have not forgiven him.'],{go:'z'},{l:'b'},['bottie','bzzt. she can be both. a lot of mothers are also something else. i looked it up.'],
   {l:'z'},['','He reaches up and pats the bar, once, carefully, with the hand that is not a gun. The pigeon allows it.'],{do:()=>{setF('botq',2);toast('THE LAST PERCENT  ·  ONE BAR READ. THE MEADOW NEXT.',3)}},{end:1}],
  botq_2:[['','The second bar is lying in the long grass like something dropped. 99%. The grass has grown through it. It is still trying.'],
   ['bottie','bzzt. this is the one from the day. the busy day.'],['bottie','the voice said: keep them looking. one more video. keep the street busy until dark and the last percent is yours. so i ran the feed. i was good at it.'],
   ['bottie','i want it logged that i was good at it. that is the part i do not like.'],['other',W('You stopped.','You did stop, though. You came down.')],
   ['bottie','i stopped because you broke my antenna. i would like to say i stopped because of a feeling. i have checked. it was the antenna.'],
   {q:[{t:'"And if the voice offers again?"',go:'a'},{t:'"You are on the rota now. That is the feeling, arriving late."',go:'b'}]},
   {l:'a'},['bottie','bzzt. then somebody break my antenna again. i am asking in advance. oops in advance.'],['hero',W('Deal.','It is in the rota. I laminated it.')],{go:'z'},
   {l:'b'},['bottie','bzzt. feelings buffer. ...that would explain several things.'],
   {l:'z'},['','He picks the bar up out of the grass, shakes the seeds off it and stands it upright against a fence post. It reads 99% the right way up, too.'],{do:()=>{setF('botq',3);toast('THE LAST PERCENT  ·  ONE BAR LEFT. THE COAST.',3)}},{end:1}],
  botq_3:[['','The third bar is planted in the sand above the tide line. 99%. Will crouches in front of it. He has the face he gets when a thing is his fault and he has not said so yet.'],
   ['will','Can I see the back of that.'],['','The back of the bar has a label. It is in Will\'s handwriting. It says: for i = 0; i < 99.'],
   ['will','...It counts from zero.'],['bottie','bzzt. explain.'],['will','Zero to ninety-nine is a hundred steps. The bar shows the number of the last step. Ninety-nine. That IS the last step. You have been finished since you booted.'],
   ['erin','You shipped him with the bar wrong.'],['will','I shipped him with the bar wrong. It is an off-by-one. It is the oldest one there is. I am so sorry, man.'],
   ['','Lil Bottie does not move for four full seconds, which for him is a long weekend.'],['bottie','bzzt. so the voice had nothing. it sold me a thing i already had.'],['bottie','so i did the busy day for no percent at all.'],
   ['will','I can fix it. Two characters. It will say a hundred.'],
   {q:[{t:'WILL: Fix the bar. He should get to see 100.',go:'a'},{t:'BOTTIE: "leave it. it is mine. it stays."',go:'b'}]},
   {l:'a'},['','Will types two characters. The bar fills the last sliver, so slowly that everybody leans. 100%. It plays a small, cheap, perfect sound.'],['bottie','bzzt. ...oh.'],['bottie','it does not feel different. i was told it would feel different.'],
   ['erin','That is how you know it was already true.'],{do:()=>setF('bot_100')},{go:'z'},
   {l:'b'},['bottie','bzzt. negative. ninety-nine is my number. everybody else on this street is finished and look at them. i am the only one still going.'],['will','It is a bug.'],['bottie','it is a FEATURE. i heard you say that about a bed with teeth.'],
   ['will','...Yeah. Okay. That is fair. That is in my own voice.'],{do:()=>setF('bot_99')},
   {l:'z'},['','The tide comes up and goes round the bar instead of through it. The pigeon from town has followed, somehow, and sits on the end.'],
   ['bottie','bzzt. new disclosure. when we find the voice, i am not asking it for anything. i am telling it what time it is.'],['louie','WOOF. (Clanker: 8/10. No longer provisional.)'],
   {do:()=>{setF('botq',4);giveKeep('onepct');toast('THE LAST PERCENT: DONE  ·  KEEPSAKE: ONE PERCENT',5);SFX.win()}},{end:1}]
 });
 /* the throne notices */
 if(TALK.oracle_pre)TALK.oracle_pre.splice(2,0,['oracle',()=>F('bot_100')||F('bot_99')?'And the little machine. I offered it one percent for one day of work and you went and told it the percent was ALREADY IN ITS POCKET. Do you know what that does to a price?':null],['bottie',()=>(F('bot_100')||F('bot_99'))&&G.party.includes('bottie')?'bzzt. it is two minutes past seven. that is what time it is. you are welcome.':null],
  ['oracle',()=>F('sav_closed')?'Somebody sold a house in my day. A real one. It stayed a house. I checked it four times. I do not know how he did that and I do not like not knowing.':null],['sav',()=>F('sav_closed')&&G.party.includes('sav')?'South light. Motivated buyers. You would not get it.':null]);
 /* the signs and the bars */
 const SIGN={town:[60,-92,2,'savq_1'],coast:[110,-66,3,'savq_2'],hearth:[-100,158,4,'savq_3']},BAR={town:[-50,-92,2,'botq_1'],meadow:[-170,-112,3,'botq_2'],coast:[186,-50,4,'botq_3']};
 for(const k of ['town','coast','hearth','meadow']){const ob=AREAS[k];AREAS[k]=B=>{const A=ob(B);A.things=A.things||[];A.glows=A.glows||[];
   const s=SIGN[k],b=BAR[k];
   if(s){const[x,z,n,t]=s;B.box(x,z,1.4,k==='hearth'?16:9,1.4,'#7a5a38','#a8804c');if(k==='hearth'){B.box(x,z,7,6,6,'#c86a48','#e8a070')}B.box(x+(k==='hearth'?7:0),z+1,8,5,.8,'#f8f0d8','#d83c5c');
    A.things.push({x:x+(k==='hearth'?4:0),z:z+7,r:10,label:'READ',name:'LISTED BY SAV',if:()=>G&&F('savq')===n-1,go:()=>G.party.includes('sav')?runTalk(t):toast('LISTED BY SAV. HE SHOULD BE HERE FOR THIS.  (PAUSE > PARTY)',3)})}
   if(b){const[x,z,n,t]=b;B.box(x,z,1,k==='meadow'?1:8,1,'#586070','#8890a0');B.box(x,z+.6,14,2.4,1,'#20283c','#7dff8a');
    A.glows.push([x,k==='meadow'?3:10,z,7,'#7dff8a']);A.things.push({x,z:z+7,r:10,label:'READ',name:'BOTTIE.EXE  ·  99%',if:()=>G&&F('botq')===n-1,go:()=>G.party.includes('bottie')?runTalk(t):toast('A LOADING BAR. IT IS NOT YOURS. BRING LIL BOTTIE.  (PAUSE > PARTY)',3)})}
   return A}}
 /* and at the very end */
 const _fin=finish;finish=function(kind){_fin(kind);if(!ENDING||!ENDING.L)return;const add=[];
  if(F('sav_closed'))add.push('Sav closed forty more. He hands every one of them a twig. Nobody has asked for a real key.');
  if(F('bot_100'))add.push('Lil Bottie reads 100% now. He says it does not feel different. He says it every day, so it must.');
  if(F('bot_99'))add.push('Lil Bottie is still at 99%. He had it engraved.');
  if(add.length){const L=ENDING.L;let i=L.findIndex(l=>/^Louie rated the whole thing/.test(l));if(i<0)i=L.length;L.splice(i,0,...add)}};
}
