/* ---------- THE DELIVERY: a side quest ----------
   Derek has been carrying a lamp for a hundred days. Nobody on the street ordered a lamp (53_bench says so). The label is
   half eaten. Switch it on and the slop moths come: fight them, or keep it shut. Then it goes somewhere, for good:
   the porch with the light off (yours, it turns out), the van, or (only if the moths are still about) the moths. */
{const W=(w,e)=>({w,e}),T=[60,-40],P=[-59,-79],M=[60,70],
 end=()=>G&&G.flags.dl_end,moths=()=>G&&G.flags.dl_moths,on=()=>G&&F('dl_seen')&&!end();
 Object.assign(FOES,{
  moth:{n:'SLOP MOTH',model:'grub',hp:14,mv:120,spd:7,moves:['e_swarm'],ai:'melee',xp:9,sh:3,sc:.7,r:4,tint:[1.5,1.3,.6],lore:'Drawn to anything that is on. Including you, if you are having a good day.'},
  bigmoth:{n:'THE BIG MOTH',model:'halluc',hp:48,mv:90,spd:5,moves:['e_longlook','e_swarm'],ai:'melee',xp:30,sh:12,sc:1.15,r:6,tint:[1.4,1.2,.5],lore:'Has been looking at the lamp for a hundred days. Has opinions about it.'}});
 /* the fight happens wherever you switch the lamp on */
 /* laid out on open ground (checked against a walk grid): the party to the south, the moths spread out north of them */
 const LAY={town:{at:[40,-6],f:[['bigmoth',40,-62],['moth',12,-50],['moth',68,-52],['moth',22,-72],['moth',58,-72]]},
  woods:{at:[60,140],f:[['bigmoth',60,96],['moth',30,88],['moth',88,86],['moth',24,110],['moth',96,110]]}};
 /* local to the region: the world wrapper adds the region's offset itself */
 const fight=reg=>{const L=LAY[reg];startFight(Object.assign({id:'dl_moths'},FIGHTS.dl_moths,{at:L.at.slice(),foes:L.f.map(f=>f.slice())}))};
 FIGHTS.dl_moths={name:'THE MOTHS COME FOR THE LAMP',tier:3,foes:[['bigmoth',0,-24],['moth',-30,-6],['moth',30,-6]],
  win:()=>{setF('dl_moths','f');G.shek=(G.shek||0)+25;toast('THE MOTHS ARE GONE  ·  +25 ₪',2.6);runTalk('dl_after')}};
 TALK.dl_after=[['','Wing dust everywhere. It has settled on the parcel, and on the label, and in the dust you can read a little more of it than before.'],
  ['','...ORCH WITH THE LIGHT OFF. LAST ON THE LIST.'],['derek','LAST ON THE LIST. I HAVE A LIST. I KNOW WHO IS LAST ON IT.'],{do:()=>saveRun()}];

 /* the parcel, on a crate in town */
 const parcel=()=>{
  if(on())return[['derek','THE LAMP IS STILL IN THE PARCEL. THE PARCEL IS STILL IN MY ARMS. I AM STILL DELIVERING IT.'],
   {q:[{t:'"Keep it in the van, Derek. It is yours now."',go:'v'},{t:'"We will find the porch."',go:'z'}]},
   {l:'v'},['derek','...IN THE VAN.'],['derek','I HAVE NEVER KEPT A DELIVERY. IT IS AGAINST EVERYTHING. ...IT WOULD GO NEXT TO WHERE THE CUPHOLDER WOULD BE.'],
   ['louie','(He sniffs the parcel. It smells of a hundred days of van. He approves of the van.)'],
   {do:()=>{setF('dl_end','van');G.shek=(G.shek||0)+40;SFX.win();toast('THE VAN HAS A LAMP NOW  ·  +40 ₪ (HE REFUSED THE DELIVERY FEE)',3.2);saveRun()}},{end:1},{l:'z'},{end:1}];
  return[C.on,['','A crate by the road with a parcel on it, wrapped in brown paper gone soft at the corners. Derek is standing next to it like a guard.'],
   ['derek','THE LAMP. FROM THE DAY I GOT HERE. I AM DELIVERING IT. I HAVE BEEN DELIVERING IT FOR A HUNDRED DAYS.'],
   ['other',W('The label is half gone.','Somebody has eaten the label.')],['derek','SOMETHING ATE IT. IT SAYS ...ORCH. THEN IT SAYS LIGHT OFF. THEN TEETH MARKS.'],
   ['derek','I DO NOT SWITCH IT ON. WHEN IT IS ON, THINGS COME. WINGS. LOTS OF WINGS.'],
   {do:()=>{setF('dl_seen');toast('THE DELIVERY  ·  A SIDE QUEST',3)}},
   {q:[{t:'"Switch it on. Let them come." (A FIGHT)',go:'f'},{t:'"Keep it shut. We will deliver it in the dark."',go:'k'}]},
   {l:'f'},['derek','OKAY. OKAY. I AM SWITCHING IT ON. I AM DOING IT. I AM-'],['','The lamp comes on. It is a very good lamp. Something in the trees goes quiet, the way things go quiet before they come.'],
   {do:()=>fight('town')},{end:1},
   {l:'k'},['derek','SHUT. GOOD. SHUT IS HOW I LIKE IT.'],['','Somewhere out past the trees, something with too many wings turns towards town anyway, and then turns away.'],
   {do:()=>{setF('dl_moths','k');saveRun()}},{end:1}]};

 /* the porch: yours */
 TALK.dl_porch=[C.on,['','The porch at home. The light by the door has been out since the slop came. Nobody had a bulb. Nobody had a lamp.'],
  ['derek','...I HAVE A LIST.'],['derek','IT HAS EVERYBODY ON THE STREET. YOU ARE LAST ON IT. THE PORCH WITH THE LIGHT OFF.'],
  ['hero',W('Derek. Did we order a lamp?','Derek. Did WE order a lamp?')],['other',W('...I ordered a lamp. A hundred days ago. For the porch. So you would come out and sit.','I ordered a lamp. For the porch. I was going to say it was nothing.')],
  {q:[{t:'Hang it by the door.',go:'y'},{t:'"Not yet. It is still a parcel."',go:'z'}]},
  {l:'y'},['','It fits. Of course it fits. It was always for here. Derek switches it on himself and stands back with his arms folded.'],
  ['derek','DELIVERED.'],['derek','...I AM GOING TO SIT IN THE VAN FOR A WHILE. DO NOT FOLLOW ME. IT IS NOT A BIG THING.'],
  ['louie','WOOF. (Porch: 10/10. Has always been 10/10. Is now also lit.)'],
  {do:()=>{setF('dl_end','porch');giveKeep('porchlamp');SFX.win();toast('DELIVERED  ·  KEEPSAKE: THE PORCH LAMP',3);saveRun()}},{end:1},{l:'z'},{end:1}];
 KEEPS.porchlamp={n:'THE PORCH LAMP',d:'Always on. +1 LEAF in the row.',row:'LEAF'};

 /* the moths: only if they are still about */
 TALK.dl_tree=[C.on,['','A tree out in the woods, and every leaf on it is a moth. They are all facing the parcel. They have been facing it for a hundred days, from a long way off.'],
  ['derek','THEY WANT IT. THEY HAVE ALWAYS WANTED IT.'],['other',W('They are not even attacking. They are just looking.','They just want to look at it. That is all they are doing.')],
  {q:[{t:'Unwrap it and leave it on, under the tree.',go:'g'},{t:'"No. It is ours." (A FIGHT)',go:'f'},{t:'Walk on.',go:'z'}]},
  {l:'g'},['','The lamp goes on in the woods. The tree lets go of itself, all at once, and settles around the light, very gently, like a coat being put down.'],
  ['derek','...THAT WAS NOT THE ADDRESS. THAT WAS A GOOD ADDRESS, THOUGH.'],
  {do:()=>{setF('dl_end','moths');give('pate',2);SFX.heal();toast('THE MOTHS HAVE A LAMP  ·  +2 PATE (THEY LEFT SOMETHING)',3.2);saveRun()}},{end:1},
  {l:'f'},['','The parcel paper comes off. The lamp comes on. A hundred days of looking is over at once.'],{do:()=>fight('woods')},{end:1},{l:'z'},{end:1}];

 const add=(reg,fn)=>{const old=AREAS[reg];AREAS[reg]=B=>{const A=old(B);fn(A,B.b);return A}};
 add('town',(A,b)=>{b.rst();b.box(T[0],3,T[1],12,6,10,'#8a6a40','#a8804c');b.box(T[0],7.4,T[1],8,3,6,'#b89870','#d8bc90');
  A.things.push({x:T[0],z:T[1],r:12,label:'LOOK',name:'A PARCEL ON A CRATE',h:14,if:()=>!!G&&F('act2')&&!!G.roster.derek&&!end(),go:()=>runTalk(parcel())});
  const od=A.draw;A.draw=t=>{od&&od(t);if(G&&F('act2')&&G.roster.derek&&!F('dl_seen'))sprite(T[0],14+Math.sin(t*2)*1.2,T[1],3.4,hex('#ffe680'),.6,true)}});
 add('hearth',(A,b)=>{A.things.push({x:P[0],z:P[1],r:12,label:'DELIVER',name:'THE PORCH WITH THE LIGHT OFF',h:16,if:on,go:()=>runTalk('dl_porch')});
  const od=A.draw;A.draw=t=>{od&&od(t);if(end()==='porch'){sprite(P[0],20,P[1],6+Math.sin(t*3)*.4,hex('#ffe9a0'),.75,true);sprite(P[0],20,P[1],16,hex('#ffd060'),.18,true)}}});
 add('woods',(A,b)=>{A.things.push({x:M[0],z:M[1],r:14,label:'LOOK',name:'A TREE FULL OF MOTHS',h:26,if:()=>on()&&moths()==='k',go:()=>runTalk('dl_tree')});
  const od=A.draw;A.draw=t=>{od&&od(t);if(on()&&moths()==='k')for(let k=0;k<7;k++)sprite(M[0]+Math.sin(t*1.3+k)*14,22+Math.sin(t*2.1+k*2)*6,M[1]+Math.cos(t*1.7+k)*12,1.6,hex('#f0e080'),.8,true);
   if(end()==='moths'){sprite(M[0],10,M[1],8,hex('#ffe9a0'),.6,true);for(let k=0;k<9;k++){const a=t*.6+k*.7;sprite(M[0]+Math.sin(a)*(9+k%3*3),10+Math.sin(t*2+k)*4,M[1]+Math.cos(a)*(9+k%3*3),1.3,hex('#f0e080'),.8,true)}}}});

 QUESTS.push({n:'THE DELIVERY',side:1,show:()=>F('dl_seen'),steps:[
  {t:()=>moths()==='f'?'The moths came for the lamp. They did not get it.':moths()==='k'?'The lamp stayed shut. The moths are still out there, in the woods, looking.':'Derek\'s lamp: switch it on, or keep it shut.',done:()=>!!moths()||!!end()},
  {t:()=>end()==='porch'?'Delivered to the porch with the light off. Yours. It is on now.':end()==='van'?'It lives in the van now. Next to where the cupholder would be.':end()==='moths'?'Left on, under the moth tree. That was not the address. It was a good address.':'Deliver it. The porch with the light off, Derek\'s van'+(moths()==='k'?', or the moths in the woods':'')+'.',done:()=>!!end(),at:['hearth',P[0],P[1]]}]});
 if(window.LEAFH)LEAFH.push([()=>end()==='porch','A PORCH IS LIT','After a hundred days in a van, a lamp has been delivered to the last address on the list. The driver would like it known that it was not a big thing.'],
  [()=>end()==='moths','THE WOODS HAVE A LAMP','Ramblers report a tree that is lit from inside and very calm about it. Do not take the lamp. They will know.'],
  [()=>end()==='van','VAN NOW HAS LAMP','A local van now has a lamp in it. It still does not have cupholders. The driver says those are two separate issues.']);
 const _fin=finish;finish=function(kind){_fin(kind);if(!ENDING||!ENDING.L)return;const L=ENDING.L,e=end(),add=[];
  if(e==='porch')add.push('The porch light is on every night now. Derek drives past it at 7:02 every morning, slowly, to check it is still delivered.');
  if(e==='van')add.push('Derek still has the lamp in the van. He switches it on when he picks people up, so they know it is him.');
  if(e==='moths')add.push('Out in the woods there is a tree that glows. The moths never came to town again. They had what they wanted.');
  if(add.length){let i=L.findIndex(l=>/^Louie rated the whole thing/.test(l));if(i<0)i=L.length;L.splice(i,0,...add)}}}
