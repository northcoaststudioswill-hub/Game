/* =====================================================================
   THE SEEP: two streets in one place. Mistake Bay is not a side trip any
   more: the show bleeds into the valley three times before you find the
   set, the four regulars can be played once you have met them properly,
   they answer the call at the throne, and the whole thing ends pointing
   at a bracket: NORTH COAST KNOCKOUT, the valley against the Bay.
   ===================================================================== */
{const mv=(id,o)=>{M[id]=Object.assign({id},o)};
 mv('ship_it',{n:'SHIPPED IT',t:'PEB',k:'a',rng:80,sh:'one',dmg:10,bl:{st:['blind',2]},d:'Push it at them, finished or not.',bd:'blinds',lv:1});
 mv('wont_fix',{n:"CLOSED: WON'T FIX",t:'LUCKY',k:'b',rng:90,sh:'one',st:['mark',3],d:'File them. A marked thing takes a quarter more.',lv:1});
 mv('roll_back',{n:'ROLL IT BACK',t:'LEAF',k:'b',l:1,rng:70,sh:'one',who:'ally',heal:14,sp:'cleanse1',bl:{sp:'cleanse'},d:'Undo the last thing that happened to a friend. Pulls one slop sprout.',bd:'pulls every slop sprout',lv:2});
 mv('my_machine',{n:'WORKS ON MY MACHINE',t:'EMBER',k:'a',sh:'line',len:110,wid:10,dmg:15,d:'A straight line of something that only ever worked at his desk.',bd:'more damage',bl:{dmg:20},lv:3});
 mv('ads',{n:'ADS IN THIS SHOW',t:'LUCKY',k:'a',sup:1,sh:'circle',rng:0,rad:70,dmg:18,st:['stun',1],d:'SUPER. Everything nearby has to sit through it.',lv:4});
 mv('compost',{n:'IN THE COMPOST',t:'DEW',k:'a',rng:26,sh:'one',dmg:12,bl:{st:['root',2]},d:'Somebody is going in the compost.',bd:'plants them there',lv:1});
 mv('bless',{n:'BLESS YOUR HEART',t:'LEAF',k:'b',rng:60,sh:'one',who:'ally',heal:11,sp:'cleanse',bl:{heal:17},d:'And only your heart. Heals a friend and washes their row.',bd:'heals more',lv:1});
 mv('not_having',{n:'JUNE IS NOT HAVING IT',t:'ZIP',k:'a',sh:'cone',len:44,dmg:8,push:22,d:'A cone of no.',bd:'they also flinch',bl:{st:['blind',1]},lv:2});
 mv('county',{n:'WON COUNTY. TWICE.',t:'LEAF',k:'a',sup:1,rng:80,sh:'circle',rad:34,dmg:20,d:'SUPER. A prize zucchini, thrown. It won county. Twice.',lv:3});
 mv('incident',{n:'INCIDENT REPORT',t:'PEB',k:'b',l:1,rng:90,sh:'one',st:['mark',3],d:'Per her last email. Marks one thing for three turns.',lv:4});
 mv('bad_news',{n:'BAD NEWS',t:'PEB',k:'a',rng:16,sh:'one',dmg:13,bl:{st:['mark',2]},d:'A bulldog arrives.',bd:'marks them',lv:1});
 mv('long_look',{n:'THE LONG LOOK',t:'ZIP',k:'b',sh:'cone',len:44,dmg:3,st:['blind',1],d:'They have been judged.',bd:'for longer',bl:{st:['blind',2]},lv:1});
 mv('zoomies',{n:'THE ZOOMIES',t:'ZIP',k:'a',sh:'line',len:80,wid:12,dmg:11,sp:'dash',d:'Nothing can be done.',bd:'more damage',bl:{dmg:16},lv:2});
 mv('sock',{n:'SECOND FAVOURITE SOCK',t:'LUCKY',k:'b',rng:50,sh:'one',who:'ally',heal:10,d:'He brings a friend the sock. It helps more than it should.',bd:'heals more',bl:{heal:16},lv:3});
 mv('confirmed',{n:'CONFIRMED KILLS',t:'LUCKY',k:'a',sup:1,sh:'circle',rng:0,rad:60,dmg:20,d:'SUPER. More than anyone in town.',lv:4});
 mv('go_deep',{n:'WE GO DEEP',t:'PEB',k:'a',rng:18,sh:'one',dmg:14,bl:{st:['stun',1]},d:"It's on the van.",bd:'stuns',lv:1});
 mv('got_a_guy',{n:"I'VE GOT A GUY",t:'LUCKY',k:'b',rng:90,sh:'one',who:'ally',sp:'extra',d:'The guy is a friend, who gets one more action this turn.',bd:'and their next action blooms',bl:{sp:'extra+'},lv:1});
 mv('my_reviews',{n:'READ MY REVIEWS',t:'DEW',k:'a',rng:80,sh:'one',dmg:8,st:['root',1],d:'Five stars. He wrote four of them. Holds one thing still.',bd:'for longer',bl:{st:['root',2]},lv:2});
 mv('wet_world',{n:"BRICK'S WET WORLD",t:'DEW',k:'a',sh:'circle',rng:0,rad:34,dmg:6,st:['wet',2],d:'A lazy river, briefly, around Brick.',bd:'more damage',bl:{dmg:11},lv:3});
 mv('all_gas',{n:'ALL GAS, BRO',t:'EMBER',k:'a',sup:1,sh:'circle',rng:0,rad:54,dmg:17,st:['blind',2],d:'SUPER. A cloud around Brick. It is unclear whose. Everything in it is hurt and cannot see.',lv:4});
 const H=(id,o)=>{HEROES[id]=Object.assign({id,model:id},o)};
 H('zeke',{n:'ZEKE',cls:'THE APP GUY',tag:'SHIPS IT BROKEN. FROM THE OTHER STREET.',col:'#e0a820',hp:44,mv:90,light:4,spd:6,row:['PEB','ZIP','LUCKY','EMBER','PEB','LEAF'],moves:['ship_it','wont_fix','roll_back','my_machine','ads']});
 H('june',{n:'JUNE',cls:'THE FARM STAND',tag:'GROWS IT. COOKS IT. ENDS IT.',col:'#e86a5a',hp:44,mv:90,light:5,spd:5,row:['DEW','LEAF','LEAF','ZIP','DEW','PEB'],moves:['compost','bless','not_having','county','incident']});
 H('beef',{n:'BEEF',cls:'A BULLDOG',tag:'GOOD BOY. BAD NEWS.',col:'#d8a070',hp:40,mv:110,light:3,spd:8,r:5,row:['PEB','ZIP','ZIP','LUCKY','PEB','ZIP'],moves:['bad_news','long_look','zoomies','sock','confirmed']});
 H('brick',{n:'BRICK',cls:'DRAIN DADDIES',tag:'ALL GAS, BRO. THE OTHER VAN.',col:'#20a0a8',hp:54,mv:80,light:4,spd:4,row:['DEW','PEB','LUCKY','DEW','EMBER','PEB'],moves:['go_deep','got_a_guy','my_reviews','wet_world','all_gas']});
 const BAY=['zeke','june','beef','brick'];
 if(typeof CALLS!=='undefined')Object.assign(CALLS,{zeke:['SHIPPED IT',18],june:['GO WATER YOURSELF, FROM THE OTHER SIDE',18],beef:['BAD NEWS',20],brick:['DRAIN DADDIES GO DEEP',20]});
 const W=(w,e)=>({w,e});
 /* somebody from the other channel, standing near whoever is leading */
 const put=(id,model,dx,dz)=>({do:()=>{cineOn();const L=PA[LEAD],a=mkActor(model,L.x+dx,L.z+dz,{name:'',npc:{id},still:1,sc:model==='beef'?1.2:1,r:model==='beef'?5:6});a.face=Math.atan2(L.x-a.x,L.z-a.z);a.bleed=1;NPCS.push(a);burst(a.x,12,a.z,'#ffe680',14,50,4)}}),
  wide=(d,orbit)=>({do:()=>{cineOn();const L=PA[LEAD];DLG.shotX={x:L.x+20,z:L.z-10,d:d||170,pitch:.3,yaw:.5,ty:16,fov:.6,k:1.6,orbit:orbit||.06};DLG.shotA=null}}),
  out=()=>({do:()=>{for(let i=NPCS.length-1;i>=0;i--)if(NPCS[i].bleed){burst(NPCS[i].x,14,NPCS[i].z,'#ffe680',16,50,5);NPCS.splice(i,1)}}});
 Object.assign(TALK,{
  bleed_1:[C.on,C.glitch(2,'CHANNEL SIX'),put('mb_brick','brick',52,-18),wide(150),C.wait(.8),
   ['','A man in teal coveralls is standing in the road. He holds a wrench exactly the way Marcus holds a wrench. He was not there a second ago, and the grass under his boots is a different green.'],
   ['hal','We seem to be picking up another channel, Nigel.'],['nigel','Is that allowed, Hal? I\'ve a man in teal on my monitor and a different man in orange underneath him.'],
   C.auto,['mb_brick','Bro. Is this the Henderson job?'],['marcus','Bro, this is Hearthside. Who is Henderson.'],['mb_brick','...Bro. Who are YOU.'],['marcus','Bro, who are YOU.'],
   C.manual,wide(120,.12),['','They look at each other the way two vans look at each other on a one-van street.'],
   C.auto,['mb_brick',"Drain Daddies. We go deep. It's on the van."],['marcus','FLOW PROS. It is on MY van. It has been on my van for nine years.'],
   C.glitch(2,'WE NOW RETURN'),out('mb_brick'),C.manual,wide(140),C.wait(.7),
   ['louie','GRR. (Other plumber: no rating. He was not here long enough to rate.)'],['hero',W('That was not slop. Slop does not have a logo.','That was not the slop. The slop does not ask for directions.')],
   ['marcus','Bro, he had my wrench. Bro. He had my WALK.'],{end:1}],
  bleed_2:[C.on,C.glitch(2,'CHANNEL SIX'),put('mb_june','june',46,-24),put('mb_zeke','zeke',62,-8),wide(160),C.wait(.8),
   ['','For a second there is the corner of a farm stand where there has never been a farm stand, and a woman in a sun hat behind it, weighing something.'],
   C.auto,['mb_june','Good morning. A slow day is still a good day.'],['erin','...That is what I say. I say that. It is on a tea towel.'],['mb_june','Then you have good taste, sweetheart. Nobody touch my seeds.'],
   ['mb_zeke','June, the register app is taking payments in the wrong direction again... oh. Hey. Quick thing. Why does that guy have my face under a hat?'],['will','Why do YOU have my face under glasses?'],
   ['mb_zeke','Works on my machine.'],['will','That is my line. I have that on a mug.'],['mb_zeke','I have it on a hoodie. The hoodie shipped with a bug.'],
   ['hal','Two of everybody, Nigel.'],['nigel',"Budget's gone up, Hal."],
   C.glitch(2,'WE NOW RETURN'),out('mb_june','mb_zeke'),C.manual,wide(140),C.wait(.6),
   ['','Somewhere a laugh track plays for half a second and is switched off, quickly, like somebody caught it.'],
   ['other',W('Those were not copies. Copies flicker. Those two had shadows.','They had shadows. The slop things do not have shadows. I checked the first day.')],
   ['hero',W('She said my line.','He said my line. Mine is on a mug.')],{end:1}],
  bleed_3:[C.on,C.glitch(3,'TWO SIGNALS'),put('mb_zeke','zeke',40,-30),put('mb_june','june',56,-22),put('mb_brick','brick',72,-10),put('mb_beef','beef',50,-4),wide(190,.1),C.wait(1),
   ['','The street doubles. For three seconds a second town lies exactly over this one: a lake where the meadow is, a dome, a gas station, a farm stand on your own front lawn.'],
   ['','Then it is only the four of them left standing in it. They look as surprised as you are. One of them is a bulldog.'],
   C.auto,['mb_beef','Woof. (Is it pate time?)'],['louie','... (There is a bulldog in his spot. There is a BULLDOG. In his SPOT.)'],
   ['mb_june','You are leaking into our show.'],['erin','You are leaking into our STREET.'],
   ['mb_zeke','Our Lantern cracked. Every world fell into one zip code. That is the premise. I assumed you were the fallout.'],['will','Ours did not crack. Ours is being rewound. By a man with a lot of clocks.'],['mb_zeke','...Huh. We have one of those.'],
   ['mb_brick','Bro, can we do this somewhere with chairs.'],['marcus','Bro, FINALLY. A sensible bro.'],
   ['hal','For viewers just joining us: there are now two of the show.'],['nigel',"And one beach, Hal. East end of the North Coast, that's where they've put the set. I've said too much."],
   C.glitch(2,'WE NOW RETURN'),out('mb_zeke','mb_june','mb_brick','mb_beef'),C.manual,wide(150),C.wait(.6),
   ['other',W('The east end of the beach.','East end of the North Coast. He said it out loud.')],['hero',W('Two streets in one place. One of us is going to have to move.','Two streets cannot sit in one place. Somebody is going to have to share.')],
   {do:()=>toast('MISTAKE BAY  ·  THE EAST END OF THE NORTH COAST',4.5)},{end:1}],
  ko_tease:[C.on,wide(170,.05),['','On the couch on the beach somebody has left a controller. Then, when you look again, two controllers.'],
   ['hal',"And that's the season, Nigel, unless the network has anything to add."],['nigel',"They have, Hal. They've sent a card."],
   C.card('NORTH COAST KNOCKOUT','Two streets. One bracket. Best of three.'),
   ['','A bracket draws itself in the air over the sand. WILL v ZEKE. ERIN v JUNE. MARCUS v BRICK. LOUIE v BEEF. It is already filled in. Nobody filled it in.'],
   put('mb_brick','brick',48,-16),C.auto,['marcus','Bro. Double or nothing.'],['mb_brick','Bro. I had money on you saying that.'],
   ['louie','WOOF. (He would like it noted that he is the final boss.)'],put('mb_beef','beef',34,-2),['mb_beef','Woof. (Of which street.)'],['louie','... (Both.)'],
   C.manual,C.dark,['unseen','A rematch. Every morning. Two of each. Forever.'],['unseen','...I did not think of that. I have had four hundred mornings and I did not once think of that. How VERY annoying.'],
   C.light,out('mb_brick','mb_beef'),{do:()=>{setF('ko_tease');toast('TO BE SETTLED IN: NORTH COAST KNOCKOUT',4.5)}},{end:1}]
 });
 /* the regulars can be played */
 const join=()=>{if(F('mbay_grudge'))return;let n=0;for(const id of BAY)if(!G.roster[id]){joinRoster(id);n++}if(n){toast('THE REGULARS WILL WALK WITH YOU  ·  ZEKE, JUNE, BEEF, BRICK  ·  PAUSE > PARTY',5);SFX.win()}};
 if(TALK.mbay_post){const P=TALK.mbay_post,i=P.findIndex(e=>e&&!Array.isArray(e)&&e.do&&/mbay_peace/.test(String(e.do)));P.splice(i<0?P.length-2:i,0,
   ['mb_brick','Bro. You are four. We are four. Your clock guy has, what, four hundred?'],['marcus','Bro, are you offering.'],['mb_june','The show is on hiatus until somebody fixes the sky. I have a free afternoon and I have never once changed my mind.'],
   ['mb_zeke','So. Three ways this goes. We come with you. We go home and settle it properly later. Or we stop pretending there are two streets.'],
   {q:[{t:'Come with us. Four and four.',go:'mb_p'},{t:'Go home. We settle it in a bracket, when the sky is fixed.',go:'mb_g'},{t:'Stay. One street. We will find the room.',go:'mb_m'}]},
   {l:'mb_g'},['mb_june','A grudge, then. A polite one. I will bring a casserole to it.'],['mb_brick','Bro. Best of three. I am putting it on the van.'],['marcus','Bro, I am putting it on MINE.'],
   ['mb_beef','Woof. (He takes the sock back. It was a loan.)'],['','The set stays where it is. The regulars stay on it. The applause sign stays lit, pointed at you, like a porch light left on for somebody.'],
   {do:()=>{setF('mbay_grudge');toast('THE REGULARS WENT HOME  ·  IT WILL BE SETTLED IN THE BRACKET',4.5)}},{go:'mb_z'},
   {l:'mb_m'},['mb_june','One street. Then I need the south-facing side of your flower bed and I am not negotiating.'],['erin','You may have the half without teeth in it.'],['mb_june','Sweetheart, I will have the half WITH teeth in it by Friday.'],
   ['mb_zeke','I will merge the two towns. I have done a merge before. There were conflicts. I kept both.'],['will','That is not how... actually, fine. Keep both.'],['mb_brick','Bro. ONE van. Two logos.'],['marcus','Bro. I am going to cry on a beach.'],
   ['mb_beef','Woof. (He will share the spot. Mornings only.)'],['louie','... (Afternoons are his. This is binding.)'],
   ['hal','They have merged the shows, Nigel.'],['nigel',"Twice the cast, same budget, Hal. That's television."],{do:()=>{setF('mbay_merge');join()}},{go:'mb_z'},
   {l:'mb_p'},['mb_zeke','I will come. I will ship something at him. It will not work, and it will be very distracting.'],['mb_beef','Woof. (He goes where the sock goes.)'],{do:join},{l:'mb_z'})}
 /* the set, shot properly */
 if(TALK.mbay_pre){const i=TALK.mbay_pre.findIndex(e=>Array.isArray(e)&&e[0]==='card');TALK.mbay_pre.splice(i+1,0,C.shot({x:250,z:-56,d:230,pitch:.42,yaw:.5,ty:10,k:.8,orbit:.07}));
  const j=TALK.mbay_pre.findIndex(e=>Array.isArray(e)&&e[0]==='hal');TALK.mbay_pre.splice(j,0,C.shot({x:258,z:-2,d:70,pitch:.2,yaw:3.3,ty:10,k:1.4}));
  const k=TALK.mbay_pre.findIndex(e=>Array.isArray(e)&&e[0]==='mb_zeke');TALK.mbay_pre.splice(k,0,C.auto)}
 /* the throne has an opinion */
 if(TALK.oracle_pre)TALK.oracle_pre.splice(2,0,['oracle',()=>F('mbay_peace')?'And a SECOND set of you. Off a television. I rewind one street, meat, one, and now there are two of everybody and one of them is a bulldog. I did not order that. Somebody else\'s clock is leaking into mine.':null],
  ['brick',()=>F('mbay_peace')&&G.party.includes('brick')?'Bro, our guy says "meat" too.':null],['oracle',()=>F('mbay_peace')?'...Does he. Does he really. How unoriginal of one of us.':null]);
 /* when the channels cross */
 const _eh=exploreHUD;exploreHUD=function(){const r=_eh.apply(this,arguments);if(!G||CB||MODE!=='explore'||!AREA||AREA.id!=='world')return r;
  if(F('mbay_peace')&&!F('mbay_grudge'))join();
  if(!F('bl1')&&F('won_bed')&&G.roster.marcus&&G.party.includes('marcus')&&(G.fought||0)>=2){setF('bl1');later('bleed_1')}
  else if(!F('bl2')&&F('bl1')&&F('act2')&&(G.fought||0)>=5){setF('bl2');later('bleed_2')}
  else if(!F('bl3')&&F('bl2')&&F('act4')&&!F('won_mbay')&&G.party.includes('marcus')){setF('bl3');later('bleed_3')}
  if(!F('ko_q')&&F('mbay_peace')&&F('won_ko3')){setF('ko_q');later('ko_tease')}
  return r};
 QUESTS.push({n:'TWO STREETS',side:1,show:()=>F('bl3')&&!F('won_mbay'),steps:[{t:'Mistake Bay: a television set at the east end of the North Coast.',done:()=>F('won_mbay'),at:['coast',250,-10]}]});
 const _fin=finish;finish=function(kind){_fin(kind);if(!ENDING||!ENDING.L||!F('mbay_peace'))return;ENDING.L.push('NEXT: NORTH COAST KNOCKOUT.','The valley against Mistake Bay. Two streets, one bracket. Louie is the final boss of both.')};
}
