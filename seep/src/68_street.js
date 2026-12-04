/* =====================================================================
   THE SEEP: home. Hearthside Street is where the run lives between
   outings. Whoever is not walking with you waits around the Great
   Lantern and can be talked to and swapped in. You can head home from
   anywhere (PAUSE > HEAD HOME) and go straight back out again. More
   evenings play after a rest. And about half an hour in, somebody moves
   into number 9: one neighbour, built by you, who joins the run.
   ===================================================================== */
{const mv=(id,o)=>{M[id]=Object.assign({id},o)},W=(w,e)=>({w,e});
 /* ---------- the neighbour: four trades ---------- */
 mv('nb_roll',{n:'WARM ROLL',t:'LEAF',k:'b',rng:70,sh:'one',who:'ally',heal:12,bl:{heal:18},d:'Still warm. Heals a friend.',bd:'heals more',lv:1});
 mv('nb_pin',{n:'ROLLING PIN',t:'PEB',k:'a',rng:18,sh:'one',dmg:12,bl:{st:['stun',1]},d:'It was to hand.',bd:'stuns',lv:1});
 mv('nb_flour',{n:'FLOUR CLOUD',t:'ZIP',k:'b',sh:'cone',len:46,dmg:3,st:['blind',2],d:'Nobody can see a thing. It will be in everything for weeks.',lv:2});
 mv('nb_dozen',{n:"BAKER'S DOZEN",t:'LEAF',k:'a',l:1,sh:'allies',heal:8,st:['guard',1],d:'Thirteen. One each and some over. Heals and guards everyone a little.',lv:3});
 mv('nb_oven',{n:'OUT OF THE OVEN',t:'EMBER',k:'a',sup:1,sh:'circle',rng:0,rad:60,dmg:18,st:['burn',2],d:'SUPER. The tray is very hot and it is coming through.',lv:4});
 mv('nb_hammer',{n:'CLAW HAMMER',t:'PEB',k:'a',rng:18,sh:'one',dmg:13,bl:{dmg:18},d:'Measure once. Hit twice.',bd:'more damage',lv:1});
 mv('nb_brace',{n:'BRACE IT',t:'PEB',k:'b',rng:60,sh:'one',who:'ally',st:['guard',2],d:'Puts a friend\'s guard up for two turns.',lv:1});
 mv('nb_ladder',{n:'MIND THE LADDER',t:'ZIP',k:'a',sh:'line',len:70,wid:12,dmg:9,push:26,d:'Everything in a line gets a ladder.',bd:'more damage',bl:{dmg:14},lv:2});
 mv('nb_shingle',{n:'LOOSE SHINGLES',t:'PEB',k:'a',rng:80,sh:'circle',rad:24,dmg:10,d:'They were coming off anyway.',bd:'marks what they hit',bl:{st:['mark',2]},lv:3});
 mv('nb_roof',{n:'THE WHOLE ROOF',t:'PEB',k:'a',sup:1,sh:'circle',rng:0,rad:56,dmg:22,st:['stun',1],d:'SUPER. Somebody will have to put it back.',lv:4});
 mv('nb_parcel',{n:'SIGNED FOR',t:'PEB',k:'a',rng:95,sh:'one',dmg:11,bl:{dmg:16},d:'A parcel, at range, with intent.',bd:'more damage',lv:1});
 mv('nb_notice',{n:'WHILE YOU WERE OUT',t:'LUCKY',k:'b',rng:95,sh:'one',st:['mark',3],d:'A red card on something. Marked things take a quarter more.',lv:1});
 mv('nb_route',{n:'THE WHOLE ROUTE',t:'ZIP',k:'a',sh:'line',len:90,wid:12,dmg:12,sp:'dash',d:'Every house on the street, at a run.',bd:'more damage',bl:{dmg:15},lv:2});
 mv('nb_express',{n:'NEXT DAY DELIVERY',t:'ZIP',k:'b',l:1,rng:90,sh:'one',who:'ally',sp:'extra',d:'A friend acts once more this turn.',lv:3});
 mv('nb_first',{n:'FIRST CLASS',t:'ZIP',k:'a',sup:1,sh:'line',len:130,wid:14,dmg:22,d:'SUPER. It gets there today.',lv:4});
 mv('nb_sting',{n:'ONE GOOD STING',t:'EMBER',k:'a',rng:70,sh:'one',dmg:10,st:['burn',2],d:'She only gets one. She made it count.',lv:1});
 mv('nb_smoke',{n:'SMOKER',t:'ZIP',k:'b',sh:'cone',len:46,dmg:2,st:['blind',2],d:'Calms bees. Does not calm anything else.',lv:1});
 mv('nb_honey',{n:'SPOON OF HONEY',t:'LEAF',k:'b',rng:70,sh:'one',who:'ally',heal:10,sp:'cleanse1',d:'Heals a friend and pulls one slop sprout.',bd:'heals more',bl:{heal:15},lv:2});
 mv('nb_swarm',{n:'THE SWARM',t:'LUCKY',k:'a',rng:80,sh:'circle',rad:26,dmg:11,st:['root',1],d:'Nobody runs from bees. They try.',bd:'more damage',bl:{dmg:13},lv:3});
 mv('nb_queen',{n:'THE QUEEN IS OUT',t:'LUCKY',k:'a',sup:1,sh:'circle',rng:0,rad:64,dmg:17,st:['stun',1],d:'SUPER. Everything nearby stands very, very still.',lv:4});
 const TRADE={
  baker:{n:'THE BAKER',d:'Keeps everybody standing. Heals, guards, and a rolling pin.',hp:44,mv:86,light:6,spd:5,row:['LEAF','PEB','LEAF','ZIP','EMBER','LEAF'],moves:['nb_roll','nb_pin','nb_flour','nb_dozen','nb_oven'],tag:'UP SINCE FOUR. BROUGHT ROLLS.'},
  roofer:{n:'THE ROOFER',d:'Stands at the front. Hits hard, shoves things, puts a guard up.',hp:58,mv:80,light:3,spd:4,row:['PEB','PEB','ZIP','PEB','LUCKY','ZIP'],moves:['nb_hammer','nb_brace','nb_ladder','nb_shingle','nb_roof'],tag:'NOT AFRAID OF HEIGHTS. OR OF YOU.'},
  post:{n:'THE POST',d:'Fast, long reach. Marks a target and gives a friend a second go.',hp:42,mv:112,light:4,spd:8,row:['ZIP','PEB','LUCKY','ZIP','PEB','ZIP'],moves:['nb_parcel','nb_notice','nb_route','nb_express','nb_first'],tag:'KNOWS EVERY DOOR ON THE STREET.'},
  bees:{n:'THE BEEKEEPER',d:'Tricks. Burns, blinds, roots, and a spoon of honey.',hp:46,mv:90,light:5,spd:6,row:['EMBER','ZIP','LEAF','LUCKY','EMBER','LUCKY'],moves:['nb_sting','nb_smoke','nb_honey','nb_swarm','nb_queen'],tag:'THE BEES CAME TOO.'}
 };
 const SKIN=['#f0d0b0','#e0b088','#b07850','#7a5038'],HAIRC=['#1c1410','#5a3a22','#b84828','#e0c060','#d8d8e0','#3a70c0'],
  TOP=[['#c83c3c','#f07070'],['#3a78c8','#78a8f0'],['#3a9a50','#78d088'],['#e0a820','#f8d060'],['#8a50b8','#b888e0'],['#e8e0d0','#ffffff'],['#30343c','#606878']],
  STYLE=['SHORT','LONG','A CAP','BALD, WITH A BEARD'],DEF={name:'JO',skin:0,hc:1,hs:0,top:1,trade:'baker'};
 /* not listed in THE CAST on the title screen: they do not exist until you fill them in */
 Object.defineProperty(HEROES,'nb',{enumerable:false,writable:true,configurable:true,value:{id:'nb',model:'nb',n:'???',cls:'THE BAKER',tag:'',col:'#78a8f0',hp:44,mv:86,light:6,spd:5,row:TRADE.baker.row,moves:TRADE.baker.moves}});
 let sig='';
 const GREY=()=>({top:'#8a8a96',top2:'#b0b0bc',pant:'#6a6a76',skin:'#c8c8d0',head:hair('#9a9aa6','#c0c0cc')});
 const apply=()=>{if(!(G&&G.nb)){if(sig){sig='';PEOPLE.nb=GREY();delete LOOK.nb;NAMES.nb=['???','#c0c0cc'];HEROES.nb.n='???'}return}const d=Object.assign({},DEF,G.nb),s=JSON.stringify(d);if(s===sig)return;sig=s;const T=TRADE[d.trade]||TRADE.baker,hc=HAIRC[d.hc],h2=shade(hc,1.35).map(v=>Math.min(1,v));
  const hx='#'+h2.map(v=>('0'+Math.round(v*255).toString(16)).slice(-2)).join('');
  PEOPLE.nb={top:TOP[d.top][0],top2:TOP[d.top][1],pant:'#3a3a48',skin:SKIN[d.skin],head:d.hs===0?hair(hc,hx):d.hs===1?hair(hc,hx,1):d.hs===2?cap(TOP[d.top][0],TOP[d.top][1]):beard(hc)};
  delete LOOK.nb;Object.assign(HEROES.nb,{n:d.name,cls:T.n,tag:T.tag,col:TOP[d.top][1],hp:T.hp,mv:T.mv,light:T.light,spd:T.spd,row:T.row,moves:T.moves});NAMES.nb=[d.name,TOP[d.top][1]];
  for(const a of (typeof PA!=='undefined'&&PA||[]).concat(typeof NPCS!=='undefined'&&NPCS||[]))if(a&&(a.hero==='nb'||(a.npc&&a.npc.hero==='nb')))a.name=d.name};window.__nbApply=apply;
 PEOPLE.nb={top:'#8a8a96',top2:'#b0b0bc',pant:'#6a6a76',skin:'#c8c8d0',head:hair('#9a9aa6','#c0c0cc')};NAMES.nb=['???','#c0c0cc'];
 const setN=(k,v)=>()=>{G.nb=Object.assign({},DEF,G.nb,{[k]:v});apply();SFX.sel&&SFX.sel()};
 const H=[254,22],door=()=>[O.hearth[0]+H[0],O.hearth[1]+H[1]+36],
  stage=()=>({do:()=>{cineOn();const p=door();for(let i=NPCS.length-1;i>=0;i--)if(NPCS[i].nbA)NPCS.splice(i,1);const a=mkActor('nb',p[0],p[1],{name:'',npc:{id:'nb'},still:1,r:6});a.face=0;a.nbA=1;NPCS.push(a);
    DLG.shotX={x:p[0],z:p[1],d:62,pitch:.16,yaw:.35,ty:13,fov:.6,k:2,orbit:.22};DLG.shotA=null}}),
  focus=()=>({do:()=>{cineOn();const a=NPCS.find(n=>n.nbA)||PA.find(n=>n.hero==='nb')||NPCS.find(n=>n.npc&&n.npc.hero==='nb'),p=a?[a.x,a.z]:door();DLG.shotX={x:p[0],z:p[1],d:62,pitch:.16,yaw:.35,ty:13,fov:.6,k:2,orbit:.22};DLG.shotA=null;DLG.auto=0}}),
  strike=()=>({do:()=>{for(let i=NPCS.length-1;i>=0;i--)if(NPCS[i].nbA)NPCS.splice(i,1)}}),
  nm=()=>(G.nb&&G.nb.name)||'JO';
 const NAMELIST=['JO','PAT','SAM','ROBIN','ALEX','NOOR','FRANKIE','MOSS'];
 const FORM=[
  {l:'name'},focus(),['','NAME. The ink has run. It could say almost anything.'],
  {q:NAMELIST.slice(0,4).map(n=>({t:n,do:setN('name',n),go:'skin'})).concat([{t:'More names.',go:'name2'},{t:'Write it in myself.',do:()=>{let s='';try{s=(prompt('Their name (up to 10 letters):','')||'')}catch(e){}s=s.toUpperCase().replace(/[^A-Z0-9 \-']/g,'').trim().slice(0,10);setN('name',s||'JO')()},go:'skin'}])},
  {l:'name2'},focus(),{q:NAMELIST.slice(4).map(n=>({t:n,do:setN('name',n),go:'skin'})).concat([{t:'Back.',go:'name'}])},
  {l:'skin'},focus(),['nb',()=>nm()+'. Yes. That is me. I knew that. Keep going.'],{q:SKIN.map((c,i)=>({t:['Fair','Tan','Brown','Deep brown'][i]+'.',do:setN('skin',i),go:'hs'}))},
  {l:'hs'},focus(),['','HAIR. There is a box for it. The box is a smudge.'],{q:STYLE.map((c,i)=>({t:c[0]+c.slice(1).toLowerCase()+'.',do:setN('hs',i),go:'hc'}))},
  {l:'hc'},focus(),{q:['Black','Brown','Red','Blond','Grey','Blue. On purpose.'].map((c,i)=>({t:c+(i<5?'.':''),do:setN('hc',i),go:'top'}))},
  {l:'top'},focus(),['','COLOUR OF COAT. Underlined twice. Somebody thought this mattered.'],{q:['Red','Blue','Green','Mustard','Purple','Cream','Charcoal'].map((c,i)=>({t:c+'.',do:setN('top',i),go:'trade'}))},
  {l:'trade'},focus(),['nb','Last box. TRADE. This is the one I actually cannot remember. What do I do? What does this street need?'],
  {q:Object.keys(TRADE).map(k=>({t:TRADE[k].n+'. '+TRADE[k].d,do:setN('trade',k),go:'ok'}))},
  {l:'ok'},focus(),['nb',()=>({baker:'A baker. Of course. I have been up since four. I thought that was nerves.',roofer:'A roofer. That is why I keep looking up. Yours needs doing, by the way.',post:'The post. THAT is why I know your names. I thought I was psychic.',bees:'A beekeeper. That explains the box. Do not open the box.'})[(G.nb||DEF).trade]],
  {q:[{t:'That is you. Welcome to the street.',go:'done'},{t:'Start the form again.',go:'name'}]},{l:'done'}];
 Object.assign(TALK,{
  nb_arrive:[C.on,stage(),C.card('NUMBER 9','The empty house at the end of the street.'),['','There is a light on in number 9. There has never been a light on in number 9. Sav has had it listed for a hundred days.'],
   ['','Somebody is standing on the step with a cardboard box and a wet piece of paper. They are grey. Not ill. Not slop. Just not filled in yet.'],
   ['nb','Hello. Sorry. I am moving in. I had a form with everything about me on it, and I walked through a pink puddle, and the answers ran.'],['nb','I know I live here. I know I am on your side. The rest is on the form. Could you read it back to me?'],
   ['louie','... (Stranger: unrated. There is nothing on them to rate yet. He will wait.)'],
   ...FORM,
   ['nb',()=>'Right. '+nm()+'. '+HEROES.nb.cls+'. Number 9. I have got it all now. Thank you. Nobody has ever just told me who I was before, it saves a great deal of time.'],
   ['other',W('You filled in a person.','You just decided a whole person. On a doorstep.')],['hero',W('They asked. And the form was mostly there. I only did the ink.','They asked me to. And the street needed one.')],
   ['nb','I will put the box down and then I am coming with you. I heard about the man with the clocks. He has been posting things through my door and I have not even got a door yet.'],
   strike(),{do:()=>{setF('nb_seen');if(!G.roster.nb){joinRoster('nb');if(G.party.length<4){G.party.push('nb');syncParty()}toast(nm()+' MOVED INTO NUMBER 9  ·  '+HEROES.nb.cls+'  ·  PAUSE > PARTY',5);SFX.win()}saveRun()}},{end:1}],
  nb_redo:[C.on,focus(),['nb',()=>'Paperwork? Again? Fine. Sav says I am allowed to amend it. Sav says it costs 20 shek.'],
   {q:[{t:'Amend the form. (20 shek)',if:()=>(G.shek||0)>=20,do:()=>{G.shek-=20},go:'name'},{t:'Never mind.',go:'bye'}]},...FORM,['nb',()=>'There. '+nm()+', '+HEROES.nb.cls+'. Still me. Slightly different me.'],{l:'bye'},{do:()=>{syncParty();saveRun()}},{end:1}]
 });
 /* ---------- home: who waits at the Lantern, and what they say ---------- */
 const HOME={
  will:['I am fixing the porch light. It is not broken. I am fixing it anyway.','Go on. I will be here. Committing things.'],
  erin:['I have reorganised the file. It is by street now, then by teeth.','Somebody has to water the half of the bed that does not bite.'],
  louie:['WOOF. (He is guarding the Lantern. Nobody asked. Lantern: 10/10.)','... (He would come if there were pate. There is no visible pate.)'],
  marcus:['Bro, I am on standby. Standby is a job. I have a clipboard.','Bro, I checked every pipe on the street. Twice. One of them checked me back.'],
  sav:['I have shown number 9 forty times. It finally went to somebody grey. I am counting it.','You good? For real? Then go. I will mind the street. I mind it anyway.'],
  bottie:['beep. charging. the lamp is helping. do not make it weird.','beep. i am at a number. it is not one. that is all i will say.'],
  zeke:['I am porting your street to our street. There are conflicts. I am keeping both.','Works on my machine. My machine is on your porch now.'],
  june:['I have put a farm stand on your lawn. You are welcome. Nobody touch my seeds.','A slow day is still a good day. Now go and have a fast one.'],
  beef:['Woof. (He has found a spot. It was Louie\'s. Talks are ongoing.)','Woof. (Is it pate time?)'],
  brick:['Bro. Two vans on one street. It is beautiful. I might cry.','Bro, I have got a guy for whatever it is. The guy is me.'],
  nb:[()=>({baker:'There are rolls. There are always rolls now. Take one for the road.',roofer:'I have been up on every roof on the street. Yours is the worst. I say that as a neighbour.',post:'Nothing for you today. Something for the man under the road. I am not delivering it.',bees:'The bees like it here. They have voted. It was unanimous. It is always unanimous.'})[(G.nb||DEF).trade],()=>'Number 9 has a door now. I am very proud of the door.']
 };
 const turn={};
 for(const id in HOME)TALK['home_'+id]=[{do:()=>{DLG.autoG=0}},[id,()=>{const L=HOME[id],i=(turn[id]=(turn[id]||0)+1)%L.length,v=L[i];return typeof v==='function'?v():v}],
  {q:[{t:'Walk with us.',go:'in'},{t:'Stay and mind the street.',go:'x'}]},{l:'in'},
  {do:()=>{if(G.party.includes(id))return;if(G.party.length<4){G.party.push(id);toast(HEROES[id].n+' IS WALKING WITH YOU',3)}else{let k=-1;for(let i=G.party.length-1;i>=0;i--)if(G.party[i]!==G.hero&&G.party[i]!==G.other){k=i;break}if(k<0)k=G.party.length-1;const o=G.party[k];G.party[k]=id;toast(HEROES[id].n+' IS WALKING WITH YOU  ·  '+HEROES[o].n+' STAYS HOME',3.6)}SFX.win();syncParty();refreshArea()}},{l:'x'},{end:1}];
 const RING=Object.keys(HOME),_h=AREAS.hearth;
 AREAS.hearth=B=>{const A=_h(B);B.house(H[0],H[1],66,48,26,'#d8d0c0','#7a4a3a',{sign:'#f4e4b0'});B.box(H[0]+22,H[1]+40,6,6,5,'#b08a50','#d0aa70');B.box(H[0]+27,H[1]+46,5,5,4,'#b08a50','#d0aa70');B.box(H[0]-20,H[1]+44,2,2,9,'#6a6a76');B.box(H[0]-20,H[1]+44,5,3,13,'#c83c3c','#f07070');
  A.npcs=A.npcs||[];A.things=A.things||[];A.trigs=A.trigs||[];
  RING.forEach((id,i)=>{const a=-1.9+i*(3.8/(RING.length-1)),x=Math.sin(a)*42,z=70+Math.cos(a)*38+6;A.npcs.push({id:'home_'+id,hero:id,model:HEROES[id].model,x,z,face:Math.atan2(-x,70-z),name:()=>HEROES[id].n,talk:'home_'+id,r:HEROES[id].r,if:()=>G&&!!G.roster[id]&&F('won_bed')&&!F('act5')})});
  for(const n of A.npcs)if(typeof n.name==='function'){const f=n.name;Object.defineProperty(n,'name',{get:f,enumerable:true})}
  A.things.push({x:H[0]-20,z:H[1]+50,r:8,label:'KNOCK',name:'NUMBER 9',if:()=>G&&!!G.roster.nb,go:()=>runTalk('nb_redo')},
   {x:30,z:122,r:8,label:'GO',name:'BACK TO WHERE YOU WERE',if:()=>G&&!!G.back,go:()=>{const b=G.back;G.back=null;SFX.step();enterArea(b.id,b.x,b.z);saveRun()}});
  B.box(30,128,2,2,10,'#6a5038');B.box(30,128,12,2,4,'#f4e4b0','#fff4d0');
  A.trigs.push({x:H[0],z:H[1]+60,r:70,once:'nb_seen',if:()=>nbReady(),go:()=>runTalk('nb_arrive')});return A};
 const nbReady=()=>G&&F('won_bed')&&!G.roster.nb&&(F('act2')||(G.fought||0)>=4);
 /* ---------- heading home, from anywhere ---------- */
 const goHome=()=>{if(!G||!F('won_bed')){toast('NOT YET.');return}if(F('act5')){toast('NOT TONIGHT. THE STAIR FIRST.');return}const L=PA[LEAD];let id=AREA.id,x=L.x,z=L.z;
  if(id==='world'){id=regionAt(L.x,L.z);if(id==='hearth'){toast('YOU ARE HOME.');return}x=L.x-O[id][0];z=L.z-O[id][1]}G.back={id,x,z};SFX.step();enterArea('hearth',0,104);toast('HOME  ·  HEARTHSIDE STREET  ·  THE SIGN BY THE LANTERN TAKES YOU BACK',4.2);saveRun()};
 PTOP.splice(5,0,['HEAD HOME','home']);
 const _pu=pauseUpdate;pauseUpdate=function(dt){_pu(dt);if(PAUSE&&PAUSE.k==='home'){const from=PAUSE.from;PAUSE=null;MODE=from;if(from==='explore'&&!CB)goHome();else toast('NOT FROM HERE.')}};
 const _ea=enterArea;enterArea=function(){apply();return _ea.apply(this,arguments)};
 const _sp=syncParty;syncParty=function(){apply();_sp();for(const a of PA)if(a.hero==='nb')a.name=HEROES.nb.n};
 /* ---------- more evenings ---------- */
 const EVE=[
  {id:'lamp',if:()=>G.roster.sav&&G.roster.bottie,s:[['','Sav is sitting on the kerb with her shoes off. Bottie is under the nearest street lamp, at an angle, charging.'],['sav','You know I could list you. "Compact. Low mileage. One careful owner."'],['bottie','beep. zero careful owners.'],['sav','...Yeah. Same.'],['','Neither of them says anything else. The lamp stays on a little brighter than it needs to.']]},
  {id:'nine',if:()=>G.roster.nb,s:[['',()=>'There is a light on in number 9. '+nm()+' has left the door open, the way people do when they are new and want somebody to notice.'],['nb',()=>({baker:'I made too many. I always make too many. Come in, there is no furniture, sit on the rolls.',roofer:'Come in. Mind the ladder. The ladder is the furniture.',post:'Come in. I have forty letters for people who do not exist yet. I am keeping them. They will.',bees:'Come in. Slowly. They are asleep. All sixty thousand of them. Do not laugh loudly.'})[(G.nb||DEF).trade]],
    ['other',W('A hundred days and we finally have a neighbour who was not here by accident.','I like them. I have started a page.')],['louie','WOOF. (Neighbour: now rated. 8/10. Has a door.)']]},
  {id:'vans',if:()=>G.roster.marcus&&G.roster.brick,s:[['','Two vans are parked nose to nose on the street. One orange logo. One teal. Both men are underneath the same one.'],['marcus','Bro, pass me the half-inch.'],['brick','Bro, that IS the half-inch.'],['marcus','...Bro, we have the same hands.'],['brick','Bro, do not make it weird. Pass me the half-inch.']]},
  {id:'stand',if:()=>G.roster.june,s:[['','June has set a table in the road. Nobody agreed to this. Everybody is sitting at it.'],['june','It is a casserole. It has things from your side and things from mine. Do not ask which is which. It is one casserole now.'],['erin','I had a recipe for this.'],['june','Sweetheart, so did I. We will find out whose it was when somebody cries.'],['louie','... (Casserole: he has not been given any. Casserole: 0/10 until further notice.)']]},
  {id:'quiet',if:()=>G.rests>=3,s:[['','For once nobody is up. The Lantern does what it does. Down the street, one at a time, the porch lights go off, and the last one, as always, is yours.'],['thornback','Sleep, little keepers. I have the watch. I have had it for a while. I do not mind.']]}
 ];
 for(const c of EVE){TALK['camp_'+c.id]=[C.night,C.card('THAT NIGHT','Hearthside Street. Whoever is home, is home.')].concat(c.s,[{do:()=>saveRun()}]);CAMPS.push(c)}
 /* the nudge, once, when somebody is moving in */
 const _eh=exploreHUD;exploreHUD=function(){const r=_eh.apply(this,arguments);if(G&&!CB&&MODE==='explore'){apply();if(!F('nb_note')&&nbReady()){setF('nb_note');toast('THERE IS A LIGHT ON IN NUMBER 9  ·  SOMEBODY IS MOVING IN',5)}}return r};
 QUESTS.push({n:'A NEW NEIGHBOUR',side:1,show:()=>nbReady(),steps:[{t:'Somebody is moving into number 9, at the east end of Hearthside Street. Go and say hello.',done:()=>!!G.roster.nb,at:['hearth',H[0],H[1]+50]}]});
 const _fin=finish;finish=function(kind){_fin(kind);if(!ENDING||!ENDING.L||!G.roster.nb)return;const L=ENDING.L;let i=L.findIndex(l=>/^Louie rated the whole thing/.test(l));if(i<0)i=L.length;
  L.splice(i,0,nm()+' still lives at number 9. '+({baker:'There are rolls on every doorstep by five.',roofer:'Every roof on the street is done. Yours was last. It was the worst.',post:'The post comes twice a day now. Some of it is for people who have not arrived yet.',bees:'There is Hearthside honey. The label has a dog on it.'})[(G.nb||DEF).trade])};
}
/* the Lantern ring: lay out whoever is actually waiting, evenly, all the way round, clear of the benches */
{const rf=refreshArea;refreshArea=function(){rf();if(!AREA||!G)return;const H=NPCS.filter(n=>n.npc&&/^home_/.test(n.npc.id||''));if(!H.length)return;
 const c=AREA.id==='world'?[O.hearth[0],O.hearth[1]+70]:[0,70],n=H.length,span=Math.min(5.2,1.1+n*.62),R=n>5?60:52;
 H.forEach((a,i)=>{const t=n===1?0:-span/2+i*span/(n-1);a.x=c[0]+Math.sin(t)*R;a.z=c[1]+Math.cos(t)*R;pushOut(a,a.r||6);
  for(const th of AREA.things||[]){const d=Math.hypot(a.x-th.x,a.z-th.z),m=(th.r||8)+(a.r||6)+4;if(d<m&&d>0){a.x=th.x+(a.x-th.x)/d*m;a.z=th.z+(a.z-th.z)/d*m}}
  a.face=Math.atan2(c[0]-a.x,c[1]-a.z)})}}
