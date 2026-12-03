/* =====================================================================
   THE SEEP: MISTAKE BAY. The seep has leaked a television show onto the
   east end of the beach: a sitcom, filmed in front of a live couch, whose
   regulars are Zeke, June, Beef and Brick. They are Will, Erin, Louie and
   Marcus with new names and new looks, and they think you are tonight's
   guest stars. Cast and lines are from the Mistake Bay bible (sitcom/).
   ===================================================================== */
/* the regulars' looks, from the bible: blond buzz, round glasses, mustard hoodie; black bob, sun hat, overalls;
   bald, moustache, teal coveralls; a bulldog */
Object.assign(PEOPLE,{
 zeke:{top:'#e0a820',top2:'#f8d060',pant:'#3a3a48',head:b=>{b.sph(0,7.4,-.2,5.1,2.4,4.9,8,4,'#e8d48a','#fff0b0');for(const x of[-1.9,1.9]){b.box(x,4.5,5,2.6,2.6,.3,'#20242e');b.box(x,4.5,5.2,1.6,1.6,.3,'#d8f0ff')}b.box(0,4.6,5,1.4,.5,.3,'#20242e')}},
 june:{top:'#f0e8d8',top2:'#ffffff',pant:'#4a6aa8',belt:'#4a6aa8',chest:b=>{b.box(0,3.2,2.7,5,4.4,.5,'#4a6aa8','#6a8ac8');b.box(-2,5.6,2.7,.9,2.2,.5,'#4a6aa8');b.box(2,5.6,2.7,.9,2.2,.5,'#4a6aa8')},
  head:b=>{b.sph(0,6.4,-.6,5.4,3.6,5.3,8,4,'#18141c','#2c2630');b.box(0,4,-4.2,8.6,4.4,2.2,'#18141c','#2c2630');b.box(-4.9,4,-.6,1.5,4,3.8,'#18141c');b.box(4.9,4,-.6,1.5,4,3.8,'#18141c');b.cyl(0,8.6,0,9,9,.7,10,'#e8d090','#fff0b8');b.cyl(0,9.2,0,4.6,4,2.6,8,'#e8d090','#fff0b8');b.cyl(0,9,0,4.8,4.8,.8,8,'#e86a5a','#e86a5a')}},
 brick:{top:'#20a0a8',top2:'#60d8d8',pant:'#20a0a8',belt:'#186a70',head:b=>{b.box(0,3,4.7,4.6,1.1,.9,'#5a3a20');b.box(-2.6,2.5,4.5,1,1.4,.8,'#5a3a20');b.box(2.6,2.5,4.5,1,1.4,.8,'#5a3a20')}}});
DOGS.beef=['#d8a070','#fff0d8','#5a3a28','#20a0a8'];
Object.assign(M,{e_shipped:{id:'e_shipped',n:'SHIPPED IT',t:'PEB',k:'a',rng:85,sh:'one',dmg:9,st:['blind',2]},e_waterself:{id:'e_waterself',n:'GO WATER YOURSELF',t:'DEW',k:'a',rng:80,sh:'one',dmg:8,st:['wet',2]},
 e_longlook:{id:'e_longlook',n:'THE LONG LOOK',t:'ZIP',k:'a',rng:60,sh:'one',dmg:7,st:['mark',2]},e_reviews:{id:'e_reviews',n:'READ MY REVIEWS',t:'DEW',k:'a',rng:80,sh:'one',dmg:8,st:['root',1]}});
Object.assign(FOES,{mb_zeke:{n:'ZEKE (THE APP GUY)',model:'zeke',hp:92,mv:90,spd:6,moves:['e_shipped','e_p2laser'],ai:'ranged',xp:90,sh:30,nolight:1,lore:'SHIPS IT BROKEN. WORKS ON HIS MACHINE.'},
 mb_june:{n:'JUNE (THE FARM STAND)',model:'june',hp:90,mv:90,spd:5,moves:['e_waterself','e_p2whip'],ai:'melee',xp:90,sh:30,nolight:1,lore:'GROWS IT. COOKS IT. ENDS IT.'},
 mb_beef:{n:'BEEF (A BULLDOG)',model:'beef',hp:80,mv:110,spd:8,moves:['e_longlook','e_zoom'],ai:'melee',xp:90,sh:30,nolight:1,sc:1.2,r:5,lore:'GOOD BOY. BAD NEWS.'},
 mb_brick:{n:'BRICK (DRAIN DADDIES)',model:'brick',hp:98,mv:70,spd:4,moves:['e_reviews','e_drip'],ai:'ranged',xp:90,sh:30,nolight:1,lore:'ALL GAS, BRO.'}});
Object.assign(NAMES,{mb_zeke:['ZEKE','#e0a820'],mb_june:['JUNE','#e86a5a'],mb_beef:['BEEF','#d8a070'],mb_brick:['BRICK','#20a0a8'],hal:['HAL, IN THE BOOTH','#c8d0e0'],nigel:['NIGEL, IN THE BOOTH','#e0a070']});
KEEPS.applause={n:'THE APPLAUSE SIGN',d:'It lights up when you walk in. +1 LUCKY in the row.',row:'LUCKY'};
{const W=(w,e)=>({w,e}),BX=250,BZ=-60,D=['mb_zeke','mb_june','mb_beef','mb_brick'],POS=[[230,-76],[270,-76],[248,-56],[292,-64]];
 const call=(s,sub,col)=>{CB.call={s,who:'',col:col||'#ffd94d',sub,t:2.6}},foes=()=>CB.units.filter(u=>u.foe&&alive(u));
 FIGHTS.mbay={name:'MISTAKE BAY',tier:5,at:[250,16],foes:D.map((id,i)=>[id,POS[i][0],POS[i][1]]),music:'fight',
  onRound:r=>{if(!CB)return;const fs=foes();if(!fs.length)return;
   if(r===2){fs.forEach(u=>heal(u,8));call('LAUGH TRACK','THE COUCH LAUGHED. THE REGULARS FEED ON IT.','#ffe680')}
   if(r===4){const P=fs.map(u=>[u.x,u.z]);P.push(P.shift());fs.forEach((u,i)=>{u.x=P[i][0];u.z=P[i][1]});glitch(2,.7,'A NOTE FROM THE NETWORK');call('NETWORK NOTE','"SWAP THEM ROUND. NOBODY WILL NOTICE." THEY CHANGE PLACES.','#e86a5a')}
   if(r===6){fs.forEach(u=>hurt(u,6,null,'#b048e0'));call('THE COUCH BOOS','TOUGH CROWD. EVERY REGULAR TAKES 6.','#b048e0')}
   if(r===8){CB.units.filter(u=>u.hero&&alive(u)).forEach(u=>{u.glow=Math.min(3,(u.glow||0)+1)});call('GUEST STARS CRASH ACT THREE','THE COUCH IS ON YOUR SIDE NOW. EVERYBODY GLOWS.','#7dff8a')}},
  win:()=>{if(G.mbParty){G.party=G.mbParty.filter(id=>G.roster[id]);G.mbParty=null;syncParty()}later('slip_mbay');runTalk('mbay_post')}};
 if(typeof BEATS!=='undefined')BEATS.mbay=[[1,'mb_brick',"Bro. BRO. Everybody act natural."],[1,'marcus','Bro, that is MY bro. He is saying my bro. Bro.'],[2,'mb_zeke','Works on my machine. My machine is also on fire.'],[3,'mb_june','Oh, sweetheart. Go water yourself.'],[3,'erin','That is MY line. I have a move called that. It is on my sheet.'],
  [4,'mb_beef','Woof. (Direct translation: you smell like fear.)'],[4,'louie','GRR. (Bulldog: 3/10. Loud breathing. Unearned confidence.)'],[5,'mb_zeke','Closing you as "won\'t fix".'],[5,'will','I wrote that joke. I wrote it in a commit message. In March.'],
  [6,'mb_brick',"I've got a guy. The guy is me."],[7,'mb_june','June is NOT having it.'],[8,'mb_beef','(Beef has the zoomies. Nothing can be done.)']];
 TALK.mbay_pre=[C.on,C.glitch(2,'CHANNEL SIX'),C.card('MISTAKE BAY','Filmed in front of a live couch.'),
  ['','The east end of the beach has been built over with a television set. Paper flats, propped up from behind. A farm stand with no back. A van that is only the side of a van. An APPLAUSE sign on a pole, unlit.'],
  ['','And a couch, facing it, in the sand. Nobody is on the couch. The couch is watching anyway.'],
  ['hal','Welcome back to Mistake Bay, where the Dome is temporary and so is everybody\'s dignity. I\'m Hal.'],['nigel','And I\'m Nigel. Hal, four people and a dog have just walked onto the set. Is that the guest stars? Nobody tells me anything.'],
  ['mb_zeke','Hey. Quick thing, then I\'m back to work. You are standing in my shot. Zeke. I make apps. I pushed to main from the car.'],['will','...I pushed to main from the car. Yesterday. That is a thing I did.'],
  ['mb_zeke','Sure, buddy. Every guest star says that. You are a merge conflict with legs.'],
  ['mb_june','Hi, everybody. Nobody touch my seeds. I am June. This is my stand. A slow day is still a good day, and you are making it a fast one.'],['erin','She has a sun hat. I look GOOD in a sun hat. Why was I never given a sun hat.'],
  ['mb_brick','Bro. Dap me up. Brick. Drain Daddies. I supervise.'],['marcus','Bro.'],['mb_brick','Bro.'],['marcus','BRO.'],['mb_brick','Bro, bro.'],['','This goes on. Nigel times it. It is forty seconds. Neither of them learns anything.'],
  ['mb_beef','Woof. (Is it pate time?)'],['','It is Louie\'s whole deal. The barks, the brackets, the pate. It is a bulldog.'],['louie','... (He does not rate it. He needs a minute. They gave his pate to a BULLDOG.)'],
  ['mb_zeke','Here is how it works. We are the regulars. We carry the plots. You came in off some other show, and at the end of act three you leave and we forget you. That is a guest star. It is in the bible.'],
  ['hero',W('We are not a guest spot. You are us with the names filed off.','You are us. Somebody changed the names and gave me a hat.')],['mb_june','Bless your heart. And only your heart.'],
  {q:[{t:'"Then we are crashing act three."',go:'f'},{t:'"Who is on the couch?"',go:'s'},{t:'Not yet. Back off the set.',go:'x'}]},
  {l:'s'},['hal','Nobody is ever on the couch, sir. That is rather the point of it.'],['nigel','It picks, Hal. One, two or three. I\'ve seen it leave a man hanging twenty-five seconds.'],['','The APPLAUSE sign flickers once, by itself, like something clearing its throat.'],
  {l:'f'},['','Will, Erin, Louie and Marcus. Nobody else. This one is between the four of you and the four of you.'],
  {do:()=>{if(!G.roster.marcus){joinRoster('marcus');toast('MARCUS SHOWS UP.  "Bro, somebody is using my BRO."',3)}G.mbParty=G.party.slice();G.party=[G.hero,G.other,'louie','marcus'];syncParty();startFight('mbay')}},{end:1},{l:'x'}];
 TALK.mbay_post=[C.on,['','Nobody wilts. The four regulars sit down on the sand in the order they were standing, the way people do when a scene is over.'],
  ['hal','And that\'s act three. Ratings are in, Nigel. Highest share of the season.'],['nigel','Best episode they\'ve done, Hal, and it was just eight people hitting each other on a beach. My nan would have loved it.'],
  ['mb_zeke','Okay. Honest question. Is yours finished? The street. The whole thing. Is it done?'],['will','No. It has a bed with teeth in it. I patch it every time somebody levels up.'],['mb_zeke','...Mine either. I have nine users. Six are me.'],['will','I have two. One is a dog.'],['','They shake hands. It is the worst handshake either of them has ever been part of. Both of them log it.'],
  ['mb_june','You never change your mind either.'],['erin','Not once.'],['mb_june','Good. Then we agree that I keep the hat.'],['erin','We agree that there are two hats. I have decided. It is in the handbook.'],['','June takes the sun hat off, looks inside it, and takes out a second sun hat. Nobody asks.'],
  ['marcus','Bro. Real talk. The lazy river. Is that yours or mine?'],['mb_brick','Bro, it is on my van.'],['marcus','It is in my HEART, bro.'],['mb_brick','...Double or nothing we both build it.'],['marcus','BRO.'],['','They dap. A small cloud goes up. It is unclear whose.'],
  ['','Beef and Louie look at each other for some time. Beef has brought his second favourite sock. He puts it down between them.'],['louie','WOOF. (Bulldog: 6/10. Up from three. The sock was a strong move.)'],['mb_beef','Woof. (He has judged Louie. It was a long look. Louie passed.)'],
  ['mb_june','You should know. On our side, the show says the Lantern cracked and every world fell into one zip code. That is the premise. That is all anybody told us.'],['hero',W('Ours has not cracked. It is leaking. There is a man under the street with a lot of clocks.','Ours is not cracked. Something pink is coming up through it, and there is a man with clocks.')],
  ['mb_zeke','We have one of those. Ours is called Mort. He is never late and he calls everybody "meat".'],['','Nobody says anything for a moment. Somewhere under the sand, something that was listening stops winding.'],
  ['nigel','Are they allowed to say that, Hal?'],['hal','We\'ll be right back.'],
  {do:()=>{setF('mbay_peace');giveKeep('applause');if(typeof addSpark==='function')addSpark('HIGHEST SHARE OF THE SEASON');toast('KEEPSAKE: THE APPLAUSE SIGN  ·  MISTAKE BAY IS STILL ON, WEEKNIGHTS, CHANNEL SIX',4.5);saveRun()}},{end:1},{l:'x'}];
 TALK.slip_mbay=[C.on,C.glitch(2,'WE NOW RETURN TO YOUR REGULAR VALLEY'),['','Behind you the flats fold down by themselves, one at a time, like somebody striking a set. The couch stays. The tide goes round it.'],
  ['other',W('We are keeping the couch. I am not discussing it.','The couch stays. It can watch the sea. That is a slow day.')],['marcus',()=>G.roster.marcus?'Bro, for the record, I said bro first. Check the tape. There is a tape.':null],{end:1},{l:'x'}];
 const oc=AREAS.coast;AREAS.coast=B=>{const A=oc(B),b=B.b;
  /* the set: flats, a stand with no back, the side of a van, the sign, the couch */
  b.rst();b.box(BX-34,9,BZ-34,34,18,1,'#f0d8b0','#fff0d0');b.box(BX-34,3,BZ-32,26,6,5,'#c86a48','#e8a070');b.box(BX-34,14,BZ-33,30,3,.6,'#e86a5a','#ffb0a0');
  b.box(BX+10,10,BZ-36,30,20,1,'#a8d0e8','#d8f0ff');b.box(BX+62,7,BZ-28,30,14,1,'#20a0a8','#60d8d8');for(const p of[-9,9])b.cyl(BX+62+p,3,BZ-27,3,3,1.4,8,'#1a1e2c','#3a3e4c');
  b.box(BX-60,8,BZ+6,1.2,16,1.2,'#787c88','#c0c4d0');b.box(BX-60,16,BZ+6,18,5,1,'#2a1c30','#ffe680');
  b.box(BX+8,3,BZ+58,30,6,10,'#7a4a8a','#a878b8');b.box(BX+8,8,BZ+62,30,6,2,'#6a3a7a','#9868a8');for(const p of[-16,16])b.box(BX+8+p,5,BZ+58,3,5,10,'#6a3a7a','#9868a8');B.round(BX+8,BZ+58,12);
  b.cyl(BX+60,0,BZ+40,1,1,12,5,'#2a2e38','#5a5e68');b.box(BX+60,13,BZ+40,6,5,9,'#20242e','#4a4e5a');b.box(BX+60,13,BZ+35,3,3,2,'#101218','#e23b5e');
  (A.labels=A.labels||[]).push(['MISTAKE BAY',BX+10,26,BZ-36],["JUNE'S FARM STAND",BX-34,22,BZ-34],['DRAIN DADDIES',BX+62,18,BZ-28],['APPLAUSE',BX-60,22,BZ+6],['THE COUCH',BX+8,14,BZ+58],['CHANNEL SIX',BX+60,20,BZ+40]);
  (A.glows=A.glows||[]).push([BX-60,16,BZ+6,8,'#ffe680']);
  A.npcs=(A.npcs||[]).concat(D.map((id,i)=>({id,model:FOES[id].model,x:POS[i][0],z:POS[i][1],face:0,sc:FOES[id].sc,name:NAMES[id][0],talk:'mbay_pre',tint:FOES[id].tint,still:1,if:()=>G&&!F('won_mbay')})));return A};
 const of=finish;finish=function(kind){of(kind);if(!ENDING||!F('mbay_peace'))return;const L=ENDING.L;let i=L.findIndex(l=>/^Louie rated the whole thing/.test(l));if(i<0)i=L.length;
  L.splice(i,0,'Mistake Bay is still on, weeknights, Channel Six. The valley watches it on the couch on the beach. Marcus counts the bros and keeps a tally against Brick. He is behind.','Erin got a sun hat. June got a trowel. Neither of them changed her mind about anything.','Beef and Louie share custody of the sock.')}}
