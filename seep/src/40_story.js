/* =====================================================================
   THE SEEP: the story. Day 101 on Hearthside Street, after See One,
   Send One. The slop is coming back through the wall.
   Places, people, fights, talks, the journal.
   Canon kept: names, moves and catchphrases are as they are in Sprouts,
   Knockout, See One Send One, Rootdeep and Grok Fable Astra. The new
   writing (the seep itself, the slop creatures, the scenes) is Claude's,
   built on Will's canon. Erin is Erin (never "Aaron").
   ===================================================================== */
const TALK={},FIGHTS={};
const isW=()=>G.hero==='will';
function syncParty(){const L=PA[LEAD]||{x:0,z:0};PA=G.party.map((id,i)=>PA.find(a=>a.hero===id)||heroActor(id,L.x-10-i*6,L.z+10));LEAD=0;for(const a of PA)pushOut(a,a.r)}
function recruit(id,keep){if(G.roster[id])return;joinRoster(id);if(G.party.length<4){G.party.push(id);syncParty()}toast(HEROES[id].n+' JOINED'+(G.party.includes(id)?'':'  (WAITING AT THE LANTERN: PAUSE > PARTY)'),3.4);SFX.win();if(keep)giveKeep(keep)}
function seepUp(){G.flags.seep=(G.flags.seep||0)+1}
const act1Done=()=>F('won_pipes')&&F('won_horse')&&F('won_van');
const gfaDone=()=>G.roster.grok&&G.roster.fable&&G.roster.astra;
const act2Done=()=>F('won_unrend')&&F('won_bottie')&&F('bibi_done')&&gfaDone();

/* ---------- the journal: what to do next, and where ---------- */
const QUESTS=[
 {n:'DAY 101',show:()=>!F('won_bed'),steps:[
  {t:'Louie is barking at the front door. Go outside.',done:()=>F('left_home'),at:['home',0,52]},
  {t:'Morning rounds. Walk down to the Great Lantern.',done:()=>F('t_bed'),at:['hearth',0,74]},
  {t:'Something is wrong with the front flower bed.',done:()=>F('won_bed'),at:['hearth',-62,-84]}]},
 {n:'THE SEEP',show:()=>F('won_bed')&&!F('act2'),steps:[
  {t:'Ask Old Thornback what is happening. He is by the Lantern.',done:()=>F('thorn1'),at:['hearth',62,74]},
  {t:"Marcus's place: the pipes go everywhere and nowhere.",done:()=>F('won_pipes'),at:['hearth',-150,-100]},
  {t:"Sav's place: he is showing a house. The house is restless.",done:()=>F('won_horse'),at:['hearth',-272,-96]},
  {t:"Derek's lot: the van is a different colour every second.",done:()=>F('won_van'),at:['hearth',250,-96]},
  {t:'Tell Thornback the street is clear.',done:()=>F('act2'),at:['hearth',62,74]}]},
 {n:'THREE PULLS',show:()=>F('act2')&&!F('act3'),steps:[
  {t:'THE MEADOW: something stapled itself through the wall. Three strangers stand in it.',done:gfaDone,at:['meadow',226,-20]},
  {t:'THE WOODS: claw marks out past the melting trees. Big ones.',done:()=>F('won_unrend'),at:['woods',0,-170]},
  {t:'THE TOWN: a signal is coming out of the Clanker Yard.',done:()=>F('won_bottie'),at:['town',200,60]},
  {t:'THE TOWN: King Bibi is giving a press conference under a dome.',done:()=>F('bibi_done'),at:['town',-120,70]},
  {t:'All three pulls are cut. Go back to Thornback.',done:()=>F('act3'),at:['hearth',62,74]}]},
 {n:'THE FOR-YOU PAGE',show:()=>F('act3')&&!F('ended'),steps:[
  {t:'Rest at the Lantern first. Say what needs saying.',done:()=>F('c3'),at:['hearth',0,84]},
  {t:'Go through the portal behind the Lantern.',done:()=>G.area==='slop'||F('won_feed'),at:['hearth',0,150]},
  {t:'Walk the Page. Do not scroll.',done:()=>F('won_feed'),at:['slop',0,190]},
  {t:{w:'Something up ahead is wearing your face.',e:'Something up ahead smells like your garden.'},done:()=>F('won_self'),at:['slop',0,10]},
  {t:'THE ALGORITHM.',done:()=>F('won_algo'),at:['slop',0,-250]}]},
 {n:'NEIGHBOURS',show:()=>F('act2'),side:1,steps:[
  {t:'Ranger went out past the woods and has not come back.',done:()=>G.roster.ranger,at:['woods',-70,90]},
  {t:'Two strangers from other games are stuck in the Hour Garden.',done:()=>G.roster.kael&&G.roster.david,at:['woods',150,20]},
  {t:'Mama is at the diner. She has been up since four.',done:()=>G.roster.mama,at:['town',-80,-110]},
  {t:'The man at the gas station is unimpressed.',done:()=>G.roster.gas,at:['town',240,-104]},
  {t:'Someone at the theater keeps asking the same question.',done:()=>G.roster.corbin,at:['town',30,-108]}]},
];
function curStep(){for(const q of QUESTS){if(q.side||!q.show())continue;for(const s of q.steps)if(!s.done())return{q,s}}return null}
/* the way from one place to another, for the gold marker */
const ROUTE={home:{hearth:[0,58]},hearth:{home:[-10,-118],town:[-332,-60],meadow:[332,-60],woods:[332,-60],slop:[0,150]},town:{hearth:[332,-60],home:[332,-60],meadow:[332,-60],woods:[332,-60],slop:[332,-60]},
 meadow:{hearth:[-332,-60],home:[-332,-60],town:[-332,-60],woods:[0,-212],slop:[-332,-60]},woods:{meadow:[0,252],hearth:[0,252],home:[0,252],town:[0,252],slop:[0,252]},slop:{}};
function markerPos(){const c=curStep();if(!c||!c.s.at)return null;const[a,x,z]=c.s.at;if(a===G.area)return{x,z};const rt=ROUTE[G.area]&&ROUTE[G.area][a];return rt?{x:rt[0],z:rt[1],exit:1}:null}

/* ---------- places ---------- */
function scatter(B,n,x0,z0,x1,z1,keep,kinds,seed){let s=seed||7;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647};
 for(let i=0;i<n;i++){const x=lerp(x0,x1,rnd()),z=lerp(z0,z1,rnd());if(keep&&keep(x,z))continue;B.tree(x,z,kinds[(rnd()*kinds.length)|0],.9+rnd()*.5)}}
AREAS.home=B=>{B.ground(180,130,'#6a4a36','#7a5840',18);
 B.box(0,-66,180,46,4,'#c8b89a','#e8dcc0');B.box(-91,0,4,14,130,'#b8a88a','#d8ccb0');B.box(91,0,4,14,130,'#b8a88a','#d8ccb0');
 B.patch(0,10,90,60,'#9070d0','#7058b0');
 B.box(-62,-44,44,7,30,'#e8e4f5','#ffffff');B.box(-62,-56,44,12,5,'#583018','#7a4828');B.box(-72,-48,14,9,8,'#c0a8f0','#e0d0ff',1);B.box(-52,-48,14,9,8,'#78e0c8','#b0f0e0',1);
 B.box(50,-54,40,13,16,'#583018','#7a4828');B.box(50,-56,16,24,2,'#181820','#282838',1);B.box(50,-55,13,18,1.2,'#30a898','#78e0c8',1);B.box(62,-50,5,15,5,'#f8e060','#fff6b8',1);
 B.box(-70,30,24,14,40,'#3a5478','#5878a8');B.box(72,34,18,16,3,'#181820','#303040');B.box(72,33,15,12,1,'#3a86e0','#c8e8f8',1);B.box(72,20,26,6,18,'#583018','#7a4828');
 B.box(-20,-58,22,24,10,'#286028','#58c048');B.box(10,62,26,2,6,'#583018','#7a4828',1);
 return{name:'WILL AND ERIN\'S HOUSE',w:180,d:130,env:'in',spawn:[-30,-14],music:'hearth',
  things:[{x:50,z:-40,r:8,label:'LOOK',name:'WILL-OS',go:()=>runTalk('laptop')},{x:72,z:14,r:10,label:'LOOK',name:'THE TV',go:()=>runTalk('tv')},{x:-62,z:-28,r:16,label:'LOOK',name:'THE BED',go:()=>runTalk('bedroom')}],
  exits:[{x:10,z:62,w:40,d:10,to:'hearth',tx:-10,tz:-100}],onEnter:()=>{if(!F('intro')){setF('intro');runTalk('intro')}}}};
AREAS.hearth=B=>{B.ground(700,460,'#4a9444','#62b058',26);
 B.patch(0,-60,700,40,'#8a8478','#9a9488');B.patch(0,70,150,120,'#b0a898','#c8c0b0');B.patch(-10,-96,26,36,'#b0a898','#c8c0b0');
 B.house(-272,-152,74,52,30,'#c8c0b0','#22344e',{sign:'#f4e4b0'});B.sign(-226,-110,'#f4e4b0');
 B.house(-150,-152,78,54,30,'#d8c8a8','#e88020',{chim:1});B.tub(-204,-104);B.box(-104,-118,26,20,20,'#b8b0a0','#d0c8b8');
 B.house(-10,-152,84,56,32,'#b89868','#a03838',{chim:1,lit:1});B.bed(-62,-104,36,12,['#e03078','#ff90c0','#e03078']);B.bed(54,-140,26,40);B.bed(54,-96,26,22,['#e03040','#58c048']);
 B.house(130,-152,66,48,26,'#7a5a38','#506838');B.fence(96,-112,164,-112,'#a88040');
 B.patch(250,-130,110,90,'#787068','#888078');B.van(250,-142,0);B.fence(196,-180,196,-92);B.fence(304,-180,304,-92);B.box(286,-104,10,8,10,'#e03040','#f06060');
 B.lantern(0,70);B.sign(-56,34,'#e8d8b8');B.box(-40,112,26,5,8,'#6a4428','#9a6a40');B.box(40,112,26,5,8,'#6a4428','#9a6a40');
 scatter(B,60,-340,120,340,225,(x,z)=>Math.abs(x)<80&&z<200,[0,1,2],3);scatter(B,14,-340,-225,340,-196,null,[0,1],9);
 for(const x of[-330,330])for(let z=-10;z<100;z+=30)B.tree(x+(x<0?-4:4),z+20,2,1.1);
 const dogs=[['prince',-120,-96,'prince'],['biscuit',-176,-80,0],['nova',-132,-78,0],['cheech',-196,-78,0],['peanut',-160,-70,0],['diesel',-112,-88,0]];
 return{name:'HEARTHSIDE STREET',w:700,d:460,spawn:[-10,-100],music:'hearth',glows:[[0,34,70,30,'#ffd94d']],
  npcs:[{id:'thornback',model:'thornback',x:66,z:78,face:-2.2,name:'OLD THORNBACK',talk:'thornback',r:22,still:1},
   {id:'marcus',hero:'marcus',model:'marcus',x:-150,z:-112,name:'MARCUS',talk:'marcus_home',if:()=>F('won_bed')&&!G.roster.marcus},
   {id:'sav',hero:'sav',model:'sav',x:-262,z:-112,name:'SAV',talk:'sav_home',if:()=>F('won_bed')&&!G.roster.sav},
   {id:'buyer',model:'buyer',x:-284,z:-108,face:.6,name:'A BUYER',talk:'buyer',if:()=>!F('won_horse')},
   {id:'derek',hero:'derek',model:'derek',x:232,z:-112,name:'DEREK',talk:'derek_home',if:()=>F('won_bed')&&!G.roster.derek},
   {id:'kp',model:'kp',x:36,z:-112,face:.3,name:'KP',talk:'kp',if:()=>F('act2')},
   ...dogs.map(d=>({id:d[0],model:d[0],x:d[1],z:d[2],face:1,name:d[0].toUpperCase(),talk:d[3]?'prince':'dog',r:5,sc:d[0]==='peanut'?.7:1})),
   {id:'robot',model:'robot',x:-64,z:44,name:'LITTLE ROBOT',talk:'robot',r:4,face:1}],
  things:[{x:0,z:88,r:6,label:'REST',name:'THE GREAT LANTERN',go:()=>runTalk('rest'),if:()=>F('won_bed')},{x:-56,z:38,r:4,label:'READ',name:'NEIGHBOR FAVORS',go:()=>runTalk('board')},
   {x:130,z:-126,r:6,label:'KNOCK',name:"RANGER'S CABIN",go:()=>runTalk('cabin')},{x:0,z:150,r:16,label:'ENTER',name:'THE PORTAL',go:()=>runTalk('portal'),if:()=>F('act3')}],
  exits:[{x:-10,z:-118,w:16,d:12,to:'home',tx:10,tz:44},{x:-343,z:-60,w:14,d:60,to:'town',tx:318,tz:-60,if:()=>F('act2'),no:'THORNBACK: "THE STREET FIRST, LITTLE KEEPER."'},{x:343,z:-60,w:14,d:60,to:'meadow',tx:-318,tz:-60,if:()=>F('act2'),no:'THORNBACK: "THE STREET FIRST, LITTLE KEEPER."'}],
  trigs:[{x:-10,z:-96,r:22,once:'t_bed',go:()=>{setF('left_home');runTalk('bed_pre')}}],
  draw:t=>{if(F('act3')){mPush();mT(0,0,150);draw(MESH.portal,{unlit:true});mPop();sprite(0,18,150,34+Math.sin(t*3)*3,hex('#a060ff'),.7,true)}
   if(!F('won_van')&&F('won_bed')){const c=[Math.sin(t*9)*.5+.5,Math.sin(t*7+2)*.5+.5,Math.sin(t*5+4)*.5+.5];sprite(250,12,-142,26,c,.5,true)}}}};
AREAS.town=B=>{B.ground(700,440,'#5a9a50','#6aac5c',26);B.patch(0,-60,700,40,'#8a8478','#9a9488');B.patch(-20,-104,640,50,'#a8a090','#b8b0a0');
 const shops=[[-270,'#c8e8b0','#3aa858','GROCERY'],[-180,'#f0d8e8','#f078c0','NURSERY'],[-80,'#f0e0c0','#e03040','DINER'],[30,'#3a2848','#ffd94d','THEATER'],[130,'#c8c0b0','#e88020','HARDWARE']];
 for(const s of shops)B.house(s[0],-158,72,50,30,s[1],shade(s[2],.7),{sign:s[2]});
 B.box(240,-160,60,24,40,'#e8e8e8','#ffffff');B.box(240,-118,70,3,34,'#e03040','#f06060',1);B.box(224,-112,5,14,5,'#e8e8e8');B.box(256,-112,5,14,5,'#e8e8e8');
 B.patch(-120,84,130,100,'#b0a898','#c8c0b0');B.box(-120,98,12,14,8,'#583018','#7a4828');for(let i=0;i<3;i++)for(let j=0;j<2;j++)B.box(-150+i*30,56-j*18,10,5,8,'#5a5a68','#7a7a88');
 B.patch(200,100,200,150,'#5a5660','#6a6670');B.fence(100,26,160,26,'#6a6e78');B.fence(240,26,300,26,'#6a6e78');B.fence(100,26,100,176,'#6a6e78');B.fence(300,26,300,176,'#6a6e78');B.fence(100,176,300,176,'#6a6e78');
 B.box(130,150,26,22,26,'#3a3e48','#5a5e68');B.box(270,150,26,22,26,'#3a3e48','#5a5e68');B.box(200,160,40,34,20,'#2a2e38','#4a4e58');for(let i=0;i<5;i++)B.box(184+i*8,160.5,4,(i%2?20:12),21,i%2?'#40a0ff':'#40f0a0','#ffffff',1);
 scatter(B,44,-340,150,80,215,null,[0,1,2],5);scatter(B,12,-340,-215,340,-196,null,[0,1],11);
 return{name:'THE TOWN',w:700,d:440,spawn:[318,-60],music:'hearth',glows:[[200,30,160,26,'#40a0ff']],
  labels:shops.map(s=>[s[3],s[0],40,-132]).concat([['GAS STATION',240,46,-150],['PRESS CONFERENCE',-120,34,112],['CLANKER YARD',200,34,26]]),
  npcs:[{id:'mama',hero:'mama',model:'mama',x:-92,z:-112,name:'MAMA',talk:'mama',if:()=>!G.roster.mama},{id:'ruby',model:'ruby',x:-70,z:-108,name:'RUBY',talk:'ruby',sc:.6,r:4},
   {id:'gas',hero:'gas',model:'gas',x:240,z:-100,name:'GAS GUY',talk:'gasguy',if:()=>!G.roster.gas},{id:'corbin',hero:'corbin',model:'corbin',x:30,z:-112,name:'CORBIN',talk:'corbin',if:()=>!G.roster.corbin},
   {id:'nursery',model:'buyer',x:-180,z:-116,name:'THE NURSERY',talk:'shop'},
   {id:'bibi',hero:'bibi',model:'bibi',x:-120,z:112,face:3.14,name:'KING BIBI',talk:'bibi',if:()=>!F('bibi_done')},
   {id:'reporter',model:'buyer',x:-150,z:66,face:.4,name:'REPORTER',talk:'reporter',if:()=>!F('bibi_done')},
   {id:'ebottie',model:'bottie',x:200,z:130,face:3.14,name:'LIL BOTTIE',talk:'bottie_pre',if:()=>!F('won_bottie')}],
  exits:[{x:343,z:-60,w:14,d:60,to:'hearth',tx:-318,tz:-60}],
  draw:t=>{if(!F('bibi_done')){mPush();mT(-120,0,108);mS(46,40,46);drawT(MESH.ball,{c:hex('#98c0f0'),a:.16+Math.sin(t*2)*.03,unlit:true,nocull:true});mPop()}
   if(!F('won_bottie')){mPush();mT(200,0,130);mS(34,30,34);drawT(MESH.ball,{c:hex('#40a0ff'),a:.14,unlit:true,nocull:true});mPop()}}}};
AREAS.meadow=B=>{B.ground(700,460,'#58a84c','#74c060',26);B.patch(-180,-60,340,30,'#a89878','#b8a888');B.patch(0,-140,30,160,'#a89878','#b8a888');
 B.pond(-170,100,58);B.patch(-70,-140,70,50,'#3a2414','#4a3020');
 B.patch(110,110,150,110,'#8a7a60','#9a8a70');B.fence(36,56,90,56,'#a88040');B.fence(130,56,186,56,'#a88040');B.fence(36,56,36,166,'#a88040');B.fence(186,56,186,166,'#a88040');B.fence(36,166,186,166,'#a88040');
 B.stage(140,146,50,24);B.sign(104,48,'#e8d8b8');B.rock(78,110,1.2,'#3a3a44');B.box(78,112,8,8,8,'#f07830','#f8e060',1);
 B.patch(236,-20,150,150,'#3a1a5a','#5a2a8a');B.patch(236,-20,110,110,'#ff2e88','#b6ff00',.2);B.patch(236,-20,90,90,'#12021f','#2a0a3f',.3);
 B.box(304,-60,8,70,8,'#b8c0cc','#f0f4fa');B.box(304,20,8,70,8,'#b8c0cc','#f0f4fa');B.b.rst();B.b.box(304,66,-20,8,8,88,'#d0d8e4','#ffffff');
 B.fence(-300,-110,-220,-110,'#c8b088');B.fence(-300,-180,-300,-110,'#c8b088');
 scatter(B,70,-340,-225,340,-180,(x,z)=>Math.abs(x)<50,[0,1,2],21);scatter(B,50,-340,180,340,225,null,[0,2],23);scatter(B,10,200,90,340,170,null,[3],31);
 return{name:'THE MEADOW',w:700,d:460,spawn:[-318,-60],music:'hearth',glows:[[304,34,-20,40,'#a060ff'],[78,10,112,10,'#f07830']],
  labels:[['THE HANGOUT',110,26,56],['SPROUT PATCH',-70,16,-140],['PROMPT PLAZA',236,30,-90],['THE STAPLE',304,84,-20]],
  npcs:[{id:'grok',hero:'grok',model:'grok',x:200,z:-64,face:-.6,name:'GROK',talk:'grok',r:8,if:()=>!G.roster.grok},{id:'fable',hero:'fable',model:'fable',x:240,z:-74,face:-.2,name:'FABLE',talk:'fable',if:()=>!G.roster.fable},
   {id:'astra',hero:'astra',model:'astra',x:270,z:-40,face:-1.2,name:'ASTRA',talk:'astra',if:()=>!G.roster.astra},{id:'npc',model:'sprite_npc',x:226,z:26,face:2.6,name:'NPC',talk:'npcguy'},
   {id:'ribbert',model:'ribbert',x:-120,z:70,face:1,name:'RIBBERT',talk:'ribbert',r:6}],
  things:[{x:104,z:52,r:4,label:'READ',name:'SIGN',go:()=>runTalk('hangout')},{x:-70,z:-140,r:30,label:'LOOK',name:'THE SPROUT PATCH',go:()=>runTalk('patch')},{x:296,z:-20,r:10,label:'LOOK',name:'THE STAPLE',go:()=>runTalk('staple')}],
  exits:[{x:-343,z:-60,w:14,d:60,to:'hearth',tx:318,tz:-60},{x:0,z:-224,w:60,d:14,to:'woods',tx:0,tz:238}],
  draw:t=>{const types=TYPEN;for(let i=0;i<12;i++){const x=-96+(i%4)*17,z=-154+((i/4)|0)*14,k=F('act3')?0:.5;mPush();mT(x,Math.abs(Math.sin(t*3+i))*2*(1-k),z);mRY(Math.sin(t+i));mS(.8,.8-k*.3,.8);draw(MESH['sp'+(F('won_unrend')||i%3?types[i%6]:'SLOP')]);mPop()}}}};
AREAS.woods=B=>{B.ground(480,540,'#2f6a38','#3f7e44',24);B.patch(0,120,30,280,'#6a5a40','#7a6a50');B.patch(70,20,140,30,'#6a5a40','#7a6a50');B.patch(0,-170,170,150,'#3a3a44','#4a4a54');
 B.patch(150,20,90,90,'#2a1a3a','#4a3060');for(let i=0;i<6;i++){const a=i/6*6.28;B.box(150+Math.cos(a)*36,20+Math.sin(a)*36,5,16+i*3,5,'#f0c95a','#fff6b8')}
 B.b.rst();B.b.cyl(184,0,-10,2,2,9,6,'#606878','#98a0b0');B.b.cyl(184,9,-10,5,5,1.4,8,'#c02030','#f05060');B.round(184,-10,5);
 scatter(B,170,-236,-266,236,266,(x,z)=>Math.abs(x)<26&&z>-90||Math.hypot(x,z+170)<92||Math.hypot(x-150,z-20)<56||(Math.abs(z-20)<20&&x>0&&x<150)||Math.hypot(x+70,z-90)<50,[0,1,0,2],41);
 scatter(B,9,-120,-260,120,-110,(x,z)=>Math.hypot(x,z+170)<70,[3],43);for(const p of[[-60,-120],[50,-110],[-30,-236],[70,-200]])B.rock(p[0],p[1],1.6);
 return{name:'THE WOODS',w:480,d:540,spawn:[0,238],env:'dusk',music:'slop',
  labels:[['THE HOUR GARDEN',150,30,20]],
  npcs:[{id:'ranger',hero:'ranger',model:'ranger',x:-70,z:86,name:'RANGER',talk:'ranger',if:()=>!G.roster.ranger},{id:'scout',model:'scout',x:-60,z:96,name:'SCOUT',talk:'scoutdog',r:5,if:()=>!G.roster.ranger},
   {id:'david',hero:'david',model:'david',x:150,z:14,face:-1.57,name:'DAVID',talk:'david',if:()=>!G.roster.david},{id:'kael',hero:'kael',model:'kael',x:176,z:0,face:-1.2,name:'KAEL',talk:'kael',if:()=>!G.roster.kael}],
  exits:[{x:0,z:262,w:60,d:14,to:'meadow',tx:0,tz:-200}],
  trigs:[{x:0,z:-110,r:40,once:'t_unrend',go:()=>runTalk('unrend_pre')}]}};
AREAS.slop=B=>{B.ground(440,780,'#f048c8','#40e8a8',30,1);
 const cols=['#f8e060','#60a0f8','#f86030','#a060f8'];for(let i=0;i<26;i++){const s=i%2?1:-1,z=360-i*29;B.pillar(s*(150+(i*37)%50),z,cols[i%4],26+(i*13)%30)}
 for(let i=0;i<8;i++)B.pillar(((i*97)%260)-130,330-i*86-((i%2)*30),cols[(i+1)%4],16);
 B.patch(0,-250,170,170,'#12021f','#2a0a3f');B.patch(0,10,120,120,'#181020','#2c2440');
 return{name:'THE FOR-YOU PAGE',w:440,d:780,spawn:[0,356],env:'slop',music:'slop',
  glows:Array.from({length:14},(_,i)=>[((i*83)%360)-180,40+(i*17)%50,340-i*50,10,'#40f8f8']),
  things:[{x:0,z:372,r:14,label:'LEAVE',name:'THE WAY HOME',go:()=>{enterArea('hearth',0,128)}}],
  trigs:[{x:0,z:200,r:70,once:'t_feed',go:()=>runTalk('feed_pre')},{x:0,z:40,r:60,once:'t_self',if:()=>F('won_feed'),go:()=>runTalk(isW()?'hollow_pre':'bedboss_pre')},{x:0,z:-180,r:70,once:'t_algo',if:()=>F('won_self'),go:()=>runTalk('algo_pre')}],
  draw:t=>{mPush();mT(0,0,372);draw(MESH.portal,{unlit:true});mPop();for(let i=0;i<10;i++){mPush();mT(((i*71)%300)-150,50+Math.sin(t+i)*8,300-i*66);mRY(t+i);mRX(t*.7);mS(9);draw(MESH.cube,{c:hex('#40f8f8'),unlit:true});mPop()}}}};
function buildStoryMeshes(){const B=new Build();B.portal(0,0);MESH.portal=B.done()}

/* ---------- fights ---------- */
Object.assign(FIGHTS,{
 bed:{name:'THE FRONT FLOWER BED',tier:0,foes:[['bloom',-62,-84],['bloom',-40,-66],['bloom',-74,-64]],win:()=>runTalk('bed_post')},
 pipes:{name:'PIPES TO NOWHERE',tier:0,foes:[['clog',-190,-70],['clog',-130,-40],['hand',-160,-30],['bloom',-110,-74]],win:()=>runTalk('pipes_post')},
 horse:{name:'OPEN HOUSE',tier:1,foes:[['horsehouse',-250,-10],['hand',-300,-30]],win:()=>runTalk('horse_post')},
 van:{name:'THE OTHER VAN',tier:1,foes:[['clanker',230,-30],['clanker',280,-40],['reply',255,-10],['halluc',210,0]],win:()=>runTalk('van_post')},
 halluc:{name:'RATIO',tier:2,foes:[['halluc',170,10],['halluc',200,40],['halluc',250,50],['halluc',280,10],['reply',230,70]],win:()=>runTalk('grok_post')},
 pages:{name:'WELL, ACTUALLY',tier:2,foes:[['reply',180,-20],['reply',210,20],['reply',260,30],['hand',230,60]],win:()=>runTalk('fable_post')},
 trees:{name:'THE MELTING TREES',tier:2,foes:[['meltree',-110,40],['meltree',-30,50],['bloom',-90,130],['bloom',-40,120]],win:()=>runTalk('ranger_post')},
 unrend:{name:'THE UNRENDERED',tier:2,foes:[['unrend',0,-190],['halluc',-50,-150]],win:()=>runTalk('unrend_post')},
 diner:{name:'THE LUNCH RUSH',tier:2,foes:[['hand',-120,-50],['clog',-60,-30],['bloom',-90,-20],['halluc',-30,-60]],win:()=>runTalk('mama_post')},
 bottie:{name:'CLANKIN\' IN THE CLOUD',tier:3,at:[200,44],foes:[['ebottie',200,130],['valve',150,70],['valve',250,70],['valve',240,116],['clanker',150,130],['clanker',250,130]],win:()=>runTalk('bottie_post')},
 bibi:{name:'THE PRESS CONFERENCE',tier:3,foes:[['ebibi',-120,100],['reply',-160,70],['reply',-80,70],['clanker',-120,60]],win:()=>runTalk('bibi_post')},
 feed:{name:'ONE MORE VIDEO',tier:4,foes:[['halluc',-60,150],['halluc',60,150],['reply',0,120],['clanker',-90,110],['hand',90,110],['clog',0,90]],win:()=>runTalk('feed_post')},
 hollow:{name:'THE HOLLOW KEEPER',tier:4,foes:[['hollow',0,-30],['hand',-50,-10],['hand',50,-10]],music:'slop',win:()=>runTalk('self_post')},
 toothbed:{name:'THE FRONT FLOWER BED',tier:4,foes:[['toothbed',0,-30],['bloom',-50,-10],['bloom',50,-10],['bloom',0,10]],music:'slop',win:()=>runTalk('self_post')},
 algo:{name:'THE ALGORITHM',tier:4,foes:[['algo',0,-260]],music:'slop',win:()=>runTalk('algo_post')},
});

/* ---------- talks ---------- */
const buy=(id)=>({t:ITEMS[id].n+'  ('+ITEMS[id].cost+' shekels)  '+ITEMS[id].d,do:()=>{if(G.shek>=ITEMS[id].cost){G.shek-=ITEMS[id].cost;give(id);toast('BOUGHT '+ITEMS[id].n+'. '+G.shek+' SHEKELS LEFT.',1.6)}else{toast('NOT ENOUGH SHEKELS.',1.4);SFX.no()}},go:'top'});
Object.assign(TALK,{
 intro:[['','DAY 101 ON HEARTHSIDE STREET.'],['','One hundred days. The sprouts came. Thornback is awake. Nobody was going anywhere.'],
  ['louie','WOOF. WOOF. WOOF.'],['hero',{w:"...Louie. It's seven. I pushed to main at four.",e:'Louie. Buddy. It is seven in the morning.'}],
  ['other',{w:'He has been at the front door for ten minutes. That is not his pate bark.',e:"That's not the pate bark. I was up anyway. Something's off with the build. With the... morning."}],
  ['hero',{w:'What bark is it?',e:'Which bark is it, then?'}],['other',{w:'I do not have that one in the file.',e:"Don't know. He's never done that one."}],
  ['louie','-_-'],['','The light through the window is the wrong colour. Just for a second. Like the sky reloaded.'],
  {q:[{t:{w:'"...Did you see that?"',e:'"...Did you see that?"'},go:'saw'},{t:{w:'"It\'s a feature."',e:'"A slow day is still a good day. Even this one."'},go:'feat'}]},
  {l:'saw'},['other',{w:'I saw it. I am choosing my words. ...I saw it.',e:'I saw it. Hundred days of not seeing it, and I saw it.'}],{go:'out'},
  {l:'feat'},['other',{w:'Will. No. Not that one. Not about the sky.',e:"...You're doing the calm voice. I love the calm voice. It's scaring me."}],
  {l:'out'},['','LEFT STICK to walk. A to talk and use. RIGHT STICK turns the camera. VIEW or R3 swaps isometric and third person.'],['','The front door is at the bottom of the room.']],
 laptop:[['','WILL-OS. Forty-one tabs. One is a meme coin. One says: push to main? (Y/N)'],['will',{w:'Not today.',e:'Do not read my tabs.'}],{if:()=>!isW(),go:'e'},{end:1},{l:'e'},['erin','I have read your tabs. It is in the file.']],
 tv:[['tv','NORTH COAST KNOCKOUT. PRESS START.'],['louie','WOOF. (He would like it noted that he is the final boss.)']],
 bedroom:[['',{w:"Erin's side is made. Yours is a crime scene.",e:"Your side is made. Will's is a crime scene."}]],
 bed_pre:[['louie','WOOF!! WOOF!!'],['erin','My flowers.'],['','The front flower bed has teeth. It did not have teeth yesterday.'],['will','...That is from the slop. That is a slop thing. On our lawn.'],
  ['marcus','BRO. BRO! I saw it from the tub. Do NOT touch it. I will supervise.'],['erin','Marcus, how do we...'],
  ['marcus','Same as in there. SEE ONE, SEND ONE. Look at your row. You always SEE the sprout at the front.'],
  ['marcus','Whatever you do next, that sprout gets SENT with it. Same kind as the move? It BLOOMS. Hits way harder. A Lucky blooms anything.'],
  ['marcus',"Don't like what's at the front? X to REPLANT it to the back. Once a turn. No dice, bro. You look, then you send."],
  ['will',{w:'Since when do you know the rules?',e:'Why does Marcus know the rules.'}],['marcus','I supervise.'],{do:()=>startFight('bed')}],
 bed_post:[['erin','They were daisies. I planted those the first week.'],
  ['will',{w:'This is me. This is the code again, isn\'t it. I broke something.',e:'This is the code again. I must have... I broke something.'}],
  ['marcus','You did this, Will. Always messing with the code. Pushing to main. That is how we ended up in the slop the first time.'],
  {q:[{t:{w:'"I haven\'t pushed anything that touches the sky, Marcus."',e:'"He hasn\'t shipped anything in a week, Marcus. I have the file."'},go:'a'},{t:{w:'"...Yeah. Probably. GG."',e:'"We don\'t know that yet. Nobody says \'deserve\' on my lawn."'},go:'b'}]},
  {l:'a'},['marcus','Then somebody did. And I got pipes doing things pipes do not do. Come look. Bring the dog.'],{go:'c'},
  {l:'b'},['marcus','...Okay that was a lot. I got pipes doing things, bro. Come look. Bring the dog.'],
  {l:'c'},['louie','WOOF. (Flower bed: 2/10. Had teeth.)'],['','Old Thornback is awake by the Lantern. He will know. The gold marker shows the way.'],{do:()=>{seepUp();saveRun()}}],
 thornback:[{if:()=>F('act3'),go:'a3'},{if:()=>act2Done()&&!F('act3'),go:'open'},{if:()=>F('act2'),go:'a2'},{if:()=>act1Done(),go:'two'},{if:()=>F('thorn1'),go:'again'},
  ['thornback','Little keeper. Small guardian. You felt it too.'],['thornback','The Lantern is not cracked. I checked it with my whole face. It is leaking the other way. Something outside is pulling.'],
  ['hero',{w:'Pulling what?',e:'Pulling what, exactly?'}],['thornback','The street. Back into the soft place. A little at a time, through three holes. I can smell them.'],
  ['thornback',"The plumber's pipes. The house the quiet one is selling. The lot where the van sleeps. Close those and I can think."],
  ['thornback','And rest here when you are tired. Stand by the glass. Everything you have sent comes back in the light.'],{do:()=>setF('thorn1')},{end:1},
  {l:'again'},['thornback','Three holes on the street, little keeper. The pipes. The house. The lot. Rest at the glass when you need to.'],{end:1},
  {l:'two'},['thornback','Quieter. Good. Now I can hear it properly, and I do not like what I hear.'],['thornback','It is not a leak. It is a line. Three hooks in the world and something on the far end, reeling.'],
  ['thornback','One hook in the meadow, where a thing has stapled itself through the wall. One in the woods, with claws. One in the town. It hums.'],
  ['other',{w:'So we cut three lines.',e:'Three. Okay. Three is a list. I can do a list.'}],['thornback','You cut three lines. Then you go and ask what is holding the rod. Take friends. You have more than you think.'],
  {do:()=>{setF('act2');seepUp();saveRun();toast('THE TOWN AND THE MEADOW ARE OPEN',3)}},{end:1},
  {l:'a2'},['thornback','Meadow. Woods. Town. Cut the lines, little keeper. I will hold the street.'],{end:1},
  {l:'open'},['thornback','All three. I felt them go. The pull has nowhere left to hide, so it has stopped hiding.'],['','Behind the Lantern, the air folds. A ring of purple and blue blocks, the same as the day you ran.'],
  ['marcus','Nope. No. No portals. Sav said. We all agreed.',1],
  ['thornback','It will not close from this side. Whatever is reeling is in there, and it has been watching this street for a hundred days.'],
  ['thornback','Rest first. Talk to each other. Do you ever wonder who keeps you? Go and find out.'],{do:()=>{setF('act3');seepUp();saveRun()}},{end:1},
  {l:'a3'},['thornback','Rest. Talk. Then the door behind the glass. I am too big for it. You are exactly the right size.']],
 board:[['sign','NEIGHBOR FAVORS. "WHO IS GREG" (unsigned). "LAZY RIVER INVESTORS WANTED, ASK MARCUS." "KARAOKE THURSDAY IS CANCELLED UNTIL THE SKY STOPS." "HYDRATE. -S"']],
 cabin:[{if:()=>G.roster.ranger,go:'in'},['','Nobody home. A note on the door: "Gone to look at the claw marks. Back by 5. -R"'],['louie','WOOF. (It is well past 5.)'],{end:1},{l:'in'},['','Ranger fixed the note: "Back. Was not back by 5. -R"']],
 robot:[['robot','...'],['will','...Did I make you guys?'],['','One tiny shrug.'],{if:()=>F('won_bottie'),go:'k'},{end:1},{l:'k'},['robot','bzzt. (It salutes. You did, apparently.)']],
 dog:[['','A very good dog. It looks at Marcus\'s house, then at you, then at the sky.']],prince:[['prince','HMPH.']],
 buyer:[['buyer','It has great bones. The agent said so. It also moved, a little, while we were inside.']],
 kp:[['kp','I brought a casserole. I did not know there would be a hole in the sky. The casserole is still happening.'],{if:()=>!F('kp_c'),do:()=>{setF('kp_c');give('cookies',2);toast("KP'S COOKIES ×2",2)}},['erin','Thanks, Mom.']],
 /* --- act 1 --- */
 marcus_home:[['marcus','Okay so. I unclogged ONE cloud in the slop. One. And now my pipes think they are back there.'],['marcus','They go everywhere and nowhere, bro. The tub is draining UP.'],
  ['marcus','I am coming with you. Somebody has to supervise. And look. About what I said. On the lawn.'],
  {q:[{t:'"You called him a J in front of the whole street."',if:()=>!isW(),go:'e'},{t:'"It\'s fine. You were scared. GG."',if:isW,go:'w'},{t:'"Later. Pipes first."',go:'l'}]},
  {l:'e'},['marcus','I call him a J because I love him. That is how it works. ...I will workshop it.'],{go:'l'},
  {l:'w'},['marcus','I was NOT scared. I was supervising at a high volume.'],
  {l:'l'},['marcus','All gas. See one, send one.'],{do:()=>{recruit('marcus');startFight('pipes')}}],
 pipes_post:[['marcus','FLOW PROS. Your pipes are, a crime scene. We clean, the scene.'],['erin','The jingle. During a crisis.'],['marcus','Brand is forever, Erin.'],
  ['marcus','For real though. That clog had a little tag on it. Like a shipping label. "67%". Mean anything?'],['will','...Generation stopped at 67%. I have seen that somewhere. Not in my code.'],{do:()=>{seepUp();give('pondwater',2);toast('MARCUS POND WATER ×2',2)}}],
 sav_home:[['sav','Hey. Hey. You good? For real?'],['sav','I am fine. I am showing a house. Three bed, two bath. The buyers love it.'],['sav','It has started pawing at the ground. That is not in the listing.'],
  {q:[{t:'"Sav. Is the house also a horse."',go:'h'},{t:'"We\'ll handle it. Hydrate."',go:'h2'}]},
  {l:'h'},['sav','I said NO PORTALS. I said it every day. I sold one of these in the slop and I told myself never again.'],{go:'f'},
  {l:'h2'},['sav','I am so hydrated. It is not helping.'],
  {l:'f'},['horsehouse','NEIGH. (Open house. Sundays.)'],{do:()=>{recruit('sav');startFight('horse')}}],
 horse_post:[['sav','Not the slop version. The real one. I just wanted to sell the real one.'],['erin','You will. That one had a hoof in the kitchen.'],['sav',"Take this. Made it last night when I couldn't sleep. It's not slop. I checked it twice."],
  {do:()=>{giveKeep('beattape');seepUp();toast('KEEPSAKE: BEAT TAPE  (PAUSE > PARTY TO WEAR IT)',3)}},['sav','And hey. Whatever is doing this, it left a sign on the lawn. "RECOMMENDED FOR YOU." I do not like being recommended.']],
 derek_home:[['derek','...Bro.'],['derek','The van is a different colour every second. Purple. Then a sound. Then a smell.'],['derek','*kkhhh* It happened in there too. I thought it stopped.'],
  ['hero',{w:"We'll fix it. Stay behind us.",e:"We've got it. You don't have to move."}],['derek','I was not going to move. I drive the van. That is my whole part.'],['derek','...I will throw my keys at it though.'],{do:()=>{recruit('derek');startFight('van')}}],
 van_post:[['derek','She is white again.'],['marcus','DEREK. That was FULL SPEED. Emotionally.',1],['derek','Those little robots. Ten of them. They were here before the clankers. Carrying a wire. Toward town.'],
  ['will','The little robots. The ones nobody made.'],['derek','...Somebody made them, bro.'],{do:()=>{seepUp();giveKeep('dap');toast('KEEPSAKE: THE DAP',2.4)}}],
 rest:[['','The Great Lantern. It is warm, and it is yours to keep.'],
  {q:[{t:'Rest. Everyone heals, light returns, and every sprout you have sent comes back.',go:'r'},{t:'Not yet.',go:'x'}]},
  {l:'r'},{do:()=>{restAll();SFX.heal();toast('RESTED. EVERYTHING SENT COMES BACK IN THE LIGHT.',2.6)}},
  {if:()=>F('act3')&&!F('c3'),go:'c3'},{if:()=>act1Done()&&!F('c2'),go:'c2'},{if:()=>!F('c1'),go:'c1'},{do:()=>saveRun()},{end:1},
  /* porch scene one: the first night */
  {l:'c1'},{do:()=>setF('c1')},['','Night. The two of you on the plaza bench. Louie between you, pretending to be asleep.'],
  ['other',{w:'You are doing the thing where you stare at the Lantern and blame yourself with your whole back.',e:'You went quiet. You only go quiet when you\'re debugging.'}],
  ['hero',{w:'Marcus is right, though. Every time something breaks in this world, it is because I touched it.',e:"I keep thinking. And then I hear myself: thinking is how we got in the slop. So I stop. And then nothing gets solved."}],
  ['other',{w:'Every time something WORKS in this world it is also because you touched it. The street. The Lantern. This bench. I checked. It is in the file.',e:'You said that the first week here. I thought it was a joke. You meant it?'}],
  {q:[{t:{w:'"...You have a file on the bench?"',e:'"I meant it. If I never ask what this place is, it can\'t turn out to be nothing."'},do:()=>setF('c1_open'),go:'c1a'},{t:{w:'"What if I fix it and that makes it worse?"',e:'"It was mostly a joke."'},go:'c1b'}]},
  {l:'c1a'},['other',{w:'I have a file on everything I do not want to lose. HR is me.',e:'Hey. Look at me. It has a porch. It has you being weird about daisies. It is not nothing. Ask whatever you want. I will be here when you get the answer.'}],{go:'c1c'},
  {l:'c1b'},['other',{w:'Then we fix that too. A slow day is still a good day. We have had a hundred of them. I am not giving them back.',e:'Mm. Okay. When it stops being a joke, I am right here. It works on my machine.'}],
  {l:'c1c'},['louie','WOOF. (Bench: 9/10. Both of them on it.)'],{do:()=>saveRun()},{end:1},
  /* porch scene two: after the street */
  {l:'c2'},{do:()=>setF('c2')},['','Night. The street is quiet again. Marcus is in the tub, supervising the moon.'],
  ['other',{w:'I have been reading Louie\'s diary to him. In the voice.',e:'I found something in WILL-OS. I was not snooping. I was looking for the casserole recipe your mom sent.'}],
  ['hero',{w:'...He has a diary?',e:'In WILL-OS.'}],
  ['other',{w:'"Day 100. The tall one pushed to main and nothing broke. Suspicious. The red one smiled. 10/10. No notes."',e:'There is a folder called BACK TO NORMAL. Every single thing anyone on this street has ever wanted. Checked off. A hundred days of it.'}],
  ['hero',{w:'He gave you a 10. I have never had above a 7.',e:'It is a list. You like lists.'}],
  ['other',{w:'Will. What do you actually want? Not the street. Not normal. You.',e:'You never told anyone you were keeping it. You just did the things. Marcus thinks the lazy river was his idea.'}],
  {q:[{t:{w:'"I want to make something and not be afraid of it."',e:'"I want a garden that is just a garden."'},do:()=>setF('c2_true'),go:'c2a'},{t:{w:'"I want this. I want it to stop moving."',e:'"I want everyone to stop needing me for one day. One."'},go:'c2b'}]},
  {l:'c2a'},['other',{w:'Then that is what we are fighting for. Not the street. That.',e:'Then that is what we are fighting for. I will put it on the list. At the top. In pen.'}],{go:'c2c'},
  {l:'c2b'},['other',{w:'It does not stop moving, love. That is how you know it is not the slop. The slop just melts. This grows.',e:'One day. Done. I will tell them HR is closed. I will be extremely normal about it. ...Okay I will not, but I will try.'}],
  {l:'c2c'},['','Something on the far side of the sky scrolls past. Neither of you says so.'],{do:()=>saveRun()},{end:1},
  /* porch scene three: before the door */
  {l:'c3'},{do:()=>setF('c3')},['','Night. The portal hums behind the Lantern. Everyone has found a reason to be somewhere else, so that you two can have the bench.'],
  ['hero',{w:'When we ran, the first time. I looked back. Everything I ever made was melting at once.',e:'When we ran, the first time. I looked back at the bed. My flowers had teeth and they were smiling at me.'}],
  ['hero',{w:'And honestly? It felt like a deadline. Like I deserved it.',e:"And I thought: I grew that. That's mine. Whatever that is, I made it by caring too hard at the wrong thing."}],
  ['other',{w:'It is going to show you that again in there. You know that.',e:'It will have kept them. You know it will. It keeps everything anyone looked at for more than a second.'}],
  ['hero',{w:'I know.',e:'I know.'}],
  {q:[{t:{w:'"Stay close to me when it does."',e:'"Stay close to me when it does."'},do:()=>setF('together'),go:'c3a'},{t:{w:'"I have to face that one myself."',e:'"That one is mine to pull up."'},go:'c3b'}]},
  {l:'c3a'},['other',{w:'I was never going to be anywhere else. You see one...',e:'Obviously. I will bring the laser. You bring the towel. You see one...'}],['hero','...you send one.'],{go:'c3c'},
  {l:'c3b'},['other',{w:'Okay. Then I will be one step behind you with a towel. That is not negotiable. It is policy.',e:'Then I will be one step behind you, not helping, very loudly. GG in advance.'}],
  {l:'c3c'},['louie','WOOF. (Translation: he is coming too. This was never in question.)'],['','The marker points at the portal.'],{do:()=>saveRun()}],
 portal:[['','The portal. Sixteen blocks, purple and blue. It is not a nap spot.'],{if:()=>!F('c3'),go:'no'},
  {q:[{t:'Go through. All of you.',go:'go'},{t:'Not yet.',go:'x'}]},{l:'go'},{do:()=>{enterArea('slop');saveRun()}},{end:1},
  {l:'no'},['other',{w:'Not yet. Sit with me by the Lantern first. Please.',e:'Hold on. Bench first. I have a thing to say and I would like to say it on this side.'}]],
 /* --- the meadow --- */
 hangout:[['sign','THE HANGOUT. BUILD WHATEVER. -R'],['','Under it, in newer paint: "NOT WHATEVER whatever. NO PORTALS. -S"']],
 patch:[{if:()=>F('act3'),go:'ok'},['','The sprout patch. A third of them have gone purple at the edges and will not look at you.'],['erin','Hey. Hey, little ones. I know. We are on it.'],['','An Ember sprout pats her shoe.'],{end:1},{l:'ok'},['','The sprouts are bright again. They are practising a stampede. Badly.']],
 staple:[['','It is a staple. It is forty feet tall and it goes through the meadow, the wall of the world, and whatever is on the other side.'],['will','"Three AIs answered at once and the answers were stapled together." I read that. In the hole. On the way out.'],
  {if:gfaDone,go:'d'},['','It cannot be pulled while the three who came through it are still holding it open.'],{end:1},{l:'d'},['','The three of them have let go. It is only metal now. Something on the far side is still holding the other end.']],
 npcguy:[['npc','Hello. I am NPC. I have no lines.'],['npc','I was rendered from the prompt "guy, but more". I have between nine and fourteen fingers. I like your meadow. It has one colour of grass.'],
  ['npc','The rock, the book and the star will help you. They feel bad about the lantern. Sorry about the lantern.']],
 ribbert:[['ribbert','Based pond. Would ribbit again.']],
 grok:[['grok','GROK SEE KEEPERS. KEEPERS HAVE SOME AURA. NOT CRINGE.'],['grok','GROK COME THROUGH STAPLE. NOT ON PURPOSE. HALLUCINATIONS FOLLOW GROK. THEY SAY WRONG THINGS VERY CONFIDENT. GROK HATE.'],
  {q:[{t:'"We\'ll ratio them with you."',go:'f'},{t:'"What are you three?"',go:'w'},{t:'"Later."',go:'x'}]},
  {l:'w'},['grok','ROCK FACT: SOMEBODY TYPE ELEVEN WORDS. THREE ANSWERS COME OUT AT ONCE. GROK IS ONE. ROCK FACT: GROK IS ROCK. THAT IS THE FACT.'],{go:'top'},{l:'top'},{q:[{t:'"We\'ll ratio them with you."',go:'f'},{t:'"Later."',go:'x'}]},
  {l:'f'},['grok','GOOD. ALGORITHM IS JUST SPREADSHEET WITH ANXIETY. GROK FIGHT.'],{do:()=>startFight('halluc')}],
 grok_post:[['grok','RATIO COMPLETE. GROK LET GO OF STAPLE NOW. GROK STAY WITH KEEPERS. KEEPERS HAVE ROCK.'],{do:()=>{recruit('grok','basedstone');toast('GROK JOINED  ·  KEEPSAKE: THE BASED STONE',3)}}],
 fable:[['fable','Certainly! What a fantastic meadow. You are absolutely right to be upset about the staple.'],['fable','I have lost six of my pages. The reply guys have them and are correcting my grammar. Moreover, it hurts.'],
  {q:[{t:'Call the pages back gently.',send:['LEAF',2],go:'s'},{t:'"We\'ll get them back the loud way."',go:'f'},{t:'"Later."',go:'x'}]},
  {l:'s'},['','Two Leaf sprouts walk into the tall grass and come back carrying six pages over their heads, like ants.'],['fable','A rich tapestry of sprout! I prepared a forty-page thank-you. The summary is: "thank".'],{do:()=>{recruit('fable','emdash');toast('FABLE KEEPS THE STORY SO FAR  ·  KEEPSAKE: THE EM DASH OF DESTINY',3)}},{end:1},
  {l:'f'},['fable','You are absolutely right! I have no idea what you said, but you are absolutely right!'],{do:()=>startFight('pages')}],
 fable_post:[['fable','My pages! And only lightly annotated. I shall let go of the staple at once.'],{l:'j'},{do:()=>{recruit('fable','emdash');toast('FABLE KEEPS THE STORY SO FAR  ·  KEEPSAKE: THE EM DASH OF DESTINY',3)}}],
 astra:[['astra','hiii. i generated that whole place in 0.4 seconds. sorry about your sky.'],['astra','i can see 30 seconds into the future. you are going to ask me to let go of the staple. i will, if you answer one thing.'],['astra','how many fingers am i holding up.'],
  {q:[{t:'"Seven."',go:'n'},{t:'"Between four and eleven."',go:'n'},{t:'"I\'m not going to count them."',go:'y'},{t:'Let Louie answer.',send:['LUCKY',1],go:'l'}]},
  {l:'n'},['astra','no. now there are more. try again later. it is how i show love.'],{end:1},
  {l:'l'},['louie','-_-'],['astra','he side-eyed all of them at once. nobody has ever done that. ok.'],{go:'j'},
  {l:'y'},['astra','do not count them. yes. hands are hard. you understand me.'],{l:'j'},['astra','if you die in there i will render you again. slightly worse each time.'],['erin','That is... thank you?'],{do:()=>{recruit('astra','seventh');toast('ASTRA JOINED  ·  KEEPSAKE: THE SEVENTH FINGER',3)}}],
 /* --- the woods --- */
 ranger:[['ranger','Easy. Easy, Scout. It\'s them.'],['ranger','Went to look at the claw marks. The trees started melting behind me. Been standing in this one dry spot since about 5.'],
  ['ranger','Advice: when a tree melts, do not stand under it. I worked that out early.'],{q:[{t:'"Let\'s get you home."',go:'f'},{t:'"Hold on a bit longer."',go:'x'}]},{l:'f'},{do:()=>{recruit('ranger');startFight('trees')}}],
 scoutdog:[['scout','(Scout has catalogued everything in these woods. Most of it wants to eat you.)']],
 ranger_post:[['ranger','Appreciate it. The marks keep going north. Whatever made them is not finished. It looks like it is still loading.'],['ranger','More advice: bring someone who can heal. It hits wide.']],
 david:[['david','Ah. Pets. Every clock in my garden is right. They simply disagree about what.'],['david','I am David, Oracle of Time, of a different game entirely. The staple caught my hat. I will lend you my hours. At 67% a minute.'],
  {q:[{t:'Pay him 20 shekels up front.',if:()=>G.shek>=20,do:()=>{G.shek-=20},go:'j'},{t:'Wind his clocks for him.',send:['LUCKY',2],go:'j'},{t:'"Not right now."',go:'x'}]},
  {l:'j'},['david','A pleasure, pet. Your hour is not up. I looked.'],{do:()=>recruit('david')}],
 kael:[['kael','Kael Brennick. Valve tech, Crew Three. I was on a job. Now I am in a forest with a wizard.'],['kael','That valve came through with me. There are three more like it in your town, feeding a dome. Somebody will tell you to smash the robot inside. Do not. Turn the valves first.'],
  {q:[{t:'"Come and turn them yourself."',go:'j'},{t:'"How many valves did you say?"',go:'n'}]},{l:'n'},['kael','Three. I counted. I always count. Eleven is my best number, but three is what there is.'],
  {l:'j'},['kael','I do not stop the pressure. I turn it. Lead on.'],{do:()=>recruit('kael')}],
 unrend_pre:[['','The clearing is grey. Not grey like stone. Grey like nothing has been put here yet.'],['','Something very large is standing in it. Its fur is pink and black squares.'],['will','It is missing its textures. It is a bear with no bear on it.'],
  ['unrend','[ MISSING ]'],['louie','WOOF. (0/10.)'],{do:()=>startFight('unrend')}],
 unrend_post:[['','Where it fell there is a small warm shard, the colour of morning.'],['erin','A sun shard. Like the ones in the Lantern.'],['other',{w:'It was holding it the whole time. Like it wanted to be finished and did not know how.',e:'It was hugging it. The whole fight. Poor thing just wanted to be rendered.'}],
  {do:()=>{giveKeep('shard');seepUp();toast('KEEPSAKE: SUN SHARD  ·  THE WOODS LINE IS CUT',3)}}],
 /* --- the town --- */
 shop:[{l:'top'},['nursery',()=>'Welcome to the Nursery. We also sell lunch now. It has been a strange week. You have '+G.shek+' shekels.'],
  {q:[buy('pate'),buy('pondwater'),buy('soda'),buy('salsa'),buy('coffee'),buy('cookies'),buy('pasta'),{t:'That is all.',go:'x'}]}],
 mama:[['mama','I DID NOT SEE YOU!! I have been up since four. There are HANDS in the diner. Not attached to anybody.'],['mama','My roommate says this happens. I do not want to talk about my roommate.'],['ruby','BIG RED GUY! HANDS! MINE!'],
  {q:[{t:'"We\'ll clear the diner."',go:'f'},{t:'"Stay inside a minute."',go:'x'}]},{l:'f'},['mama','I am coming. Use your inside fists.'],{do:()=>{recruit('mama');startFight('diner')}}],
 mama_post:[['mama','Shhh. Nap time. For all of that.'],['mama','Whatever is doing this, it kept showing me things on my phone. One more video. One more. I have a toddler. I do not HAVE one more.']],
 ruby:[['ruby','NO NAP!'],{if:()=>F('ruby_car'),go:'h'},['ruby','I LIKED THE SLOP. IT WAS SOFT.'],{q:[{t:'Trade her something lucky for the red car.',send:['LUCKY',1],go:'c'},{t:'"...Okay."',go:'x'}]},
  {l:'c'},['ruby','MINE! ...YOURS. BIG RED GUY SAYS OK.'],{do:()=>{setF('ruby_car');giveKeep('redcar');toast('KEEPSAKE: RED TOY CAR',2.4)}},{end:1},{l:'h'},['ruby','LOUIE! COME HERE LOUIE!'],['louie','-_-  (His natural predator.)']],
 gasguy:[['gas','Two stars.'],['hero',{w:'...For what?',e:'For what?'}],['gas','The sky. It used to be one colour. Would not recommend.'],
  {q:[{t:'"Come and tell it to its face."',go:'j'},{t:'"Air is free, right?"',go:'a'}]},{l:'a'},['gas','Air is free. So is my opinion. Both are outside.'],{l:'j'},['gas','Fine. I was not doing anything. I am never doing anything.'],{do:()=>recruit('gas')}],
 corbin:[['corbin','Can I get a kiss?'],{q:[{t:'"No."',go:'n'},{t:'"There is a monster that eats screen time and it needs dealing with."',go:'j'},{t:'Let Louie handle this.',go:'l'}]},
  {l:'n'},['corbin','...Can I get a kiss?'],{end:1},{l:'l'},['louie','WOOF.'],['corbin','He said yes.'],['erin','He did not.'],
  {l:'j'},['corbin','Can I get a kiss... after?'],['hero',{w:'We will circle back.',e:'Put it in writing. HR will review.'}],{do:()=>recruit('corbin')}],
 reporter:[['reporter','He has been taking questions for two days. He has not answered one. The dome went up "temporarily" on the first morning.']],
 bibi:[['bibi','PRIME MINISTER. AGAIN. NEXT QUESTION.'],['hero',{w:'Why is there a dome over the plaza?',e:'What is the dome for, Your Majesty?'}],['bibi','THE DOME IS TEMPORARY. THE DOME HAS ALWAYS BEEN TEMPORARY. FACT CHECK: PENDING.'],
  ['marcus','He is scared, bro. Look at him. He raised it the second the sky blinked.'],['bibi','I AM NOT SCARED. I HAVE AN ARRANGEMENT. THE THING ON THE FAR SIDE HAS PROMISED THAT THE PLAZA STAYS. ONLY THE PLAZA.'],
  ['','He leans over the podium. Something very smooth arrives in your head, already shaped like your own idea: let it have the street. Keep what is yours.'],
  ['marcus','There it is. The HASBARA. He puts it in your head and you think you thought it. That is J-lighting, bro. I invented that word.'],
  {q:[{t:'Hold on to your own idea.',send:['LUCKY',3],go:'talk'},{t:{w:'"That is not my idea. I know what my ideas feel like. They have bugs."',e:'"That is not mine. Mine come with a list."'},go:'fight'},{t:'Step back for now.',go:'x'}]},
  {l:'talk'},['','Three Lucky sprouts sit down on the thought and will not let it move. It goes back where it came from.'],['bibi','...IT DID NOT TAKE.'],['erin','The thing you made a deal with eats everything it looks at. It was never going to leave you a plaza.'],
  ['bibi','I DID NOT LOSE. I WON IN A DIFFERENT ORDER. ...THE DOME COMES DOWN. TEMPORARILY.'],{do:()=>{setF('bibi_done');setF('bibi_peace');seepUp();recruit('bibi','brasscrown');toast('KING BIBI TOOK THE PODIUM  ·  KEEPSAKE: THE BRASS CROWN',3)}},{end:1},
  {l:'fight'},['bibi','THEN THIS PRESS CONFERENCE IS OVER. COALITION! RED LINE!'],{do:()=>startFight('bibi')}],
 bibi_post:[['bibi','I ALWAYS COME BACK.'],['marcus','He does, though.'],['bibi','THE ARRANGEMENT IS CANCELLED. IT WAS A BAD ARRANGEMENT. I WILL SAY SO AT LENGTH. TAKE THE CROWN. IT IS BRASS.'],
  {do:()=>{setF('bibi_done');seepUp();recruit('bibi','brasscrown');toast('KING BIBI TOOK THE PODIUM  ·  KEEPSAKE: THE BRASS CROWN',3)}}],
 bottie_pre:[['ebottie','bzzt. CLANKIN\' IN THE CLOUD. Oops in advance.'],['will','Bottie. You nuked the Data Center. We talked about this.'],['ebottie','I was at 99%. A voice said it had the missing 1%. It said: point the antenna at the sky. SMILE.EXE COMPLETE.'],
  ['ebottie','Now I cannot stop pointing it. I MIGHT JUST HIT MY RATE LIMIT. Three valves feed the firewall. Hit those. NOT ME. Then hit me.'],
  {if:()=>G.roster.kael,go:'k'},{go:'f'},{l:'k'},['kael','Told you. Valves first.'],{l:'f'},{q:[{t:'"Hold still, buddy."',go:'go'},{t:'"We need a minute."',go:'x'}]},{l:'go'},{do:()=>startFight('bottie')}],
 bottie_post:[['bottie','...OOPS.EXE. Antenna is down. I am at 99% again. It feels correct.'],['','Ten little robots file out from under the server rack and line up in front of Will.'],['will','...I did make you guys. Night ninety-nine. I could not sleep. I wrote a thing to tidy the street.'],
  ['bottie','They are good little clankers. The voice borrowed them. It borrows anything left running. It calls itself THE ALGORITHM. It was born in the half second between two autoplays.'],
  ['erin','So it is not Will\'s code doing this.'],['bottie','NEGATIVE. He left a door open. Somebody else walked in. Those are different crimes.'],
  {q:[{t:{w:'"...I still left the door open."',e:'"Hear that, Marcus? Different crimes."'},go:'a'}]},{l:'a'},['marcus','...Yeah. Okay. I had money on it being his fault. I will eat that. Double or nothing it is the sky\'s fault.',1],
  ['bottie','I am coming. I owe that voice a chain.'],{do:()=>{seepUp();recruit('bottie');toast('LIL BOTTIE JOINED  ·  THE TOWN LINE IS CUT',3)}}],
 /* --- the for-you page --- */
 feed_pre:[['','THE FOR-YOU PAGE. The floor is two colours and neither is real. Pillars melt upward. Something is counting how long you look at each one.'],['other',{w:'Do not scroll. Whatever you do.',e:'Eyes on me. Not on the pillars. It is counting.'}],
  ['algo','WELCOME BACK. I HAVE SEEN YOUR SCREEN TIME REPORT. IT WAS DELICIOUS.'],['algo','A HUNDRED DAYS OF YOU. EVERY PORCH. EVERY PANCAKE. I WOULD LIKE THE REST.'],{do:()=>startFight('feed')}],
 feed_post:[['algo','GOOD. ENGAGEMENT. NOW SOMETHING RECOMMENDED SPECIFICALLY FOR YOU.']],
 hollow_pre:[['','It is standing in the middle of the Page, a head taller than Will, wearing his cap and his coat and his face. Behind it, everything he ever made, melting at once.'],
  ['hollow','You pushed to main. You always push to main. Look what it did.'],['will','...That was not me. Bottie said. Somebody else walked in.'],['hollow','You left the door open. You DESERVE whatever is coming. He said so. On the lawn.'],
  {if:()=>F('together'),go:'t'},['erin','WILL. One step behind you. Policy.'],{go:'f'},{l:'t'},['erin','Hey. Closer. Right here. I am not looking at it, I am looking at you.'],
  {l:'f'},{q:[{t:'"It works on my machine."',go:'a'},{t:'"I made the bench too. I made the street. GG."',do:()=>setF('self_kind'),go:'a'}]},{l:'a'},['hollow','THEN SHIP IT.'],{do:()=>startFight('hollow')}],
 bedboss_pre:[['','The front flower bed. All of it. Every daisy she planted the first week, every tulip, the moonblooms, forty feet across and smiling.'],
  ['bed','You grew us. You cared SO hard. Look how we turned out.'],['erin','...I watered you every morning.'],['bed','And made a list. And kept a file. And held on. This is what holding on looks like.'],
  {if:()=>F('together'),go:'t'},['will','Erin. One step behind you. Not helping. Very loudly.'],{go:'f'},{l:'t'},['will','I am right here. Tell it what you told me on the bench.'],
  {l:'f'},{q:[{t:'"Go water yourself."',go:'a'},{t:'"I want a garden that is just a garden. You can come too."',do:()=>setF('self_kind'),go:'a'}]},{l:'a'},['bed','THEN PULL US UP.'],{do:()=>startFight('toothbed')}],
 self_post:[['',{w:'It comes apart into small things: a save file, a porch light, a dog bowl with a name on it.',e:'It comes apart into small things: a trowel, a seed packet, a towel with a paw print on it.'}],
  ['other',{w:'Those are yours. Those were always just yours. It only had copies.',e:'Those are yours. It never grew anything. It only kept pictures.'}],['hero',{w:'...GG.',e:'...A slow day is still a good day.'}],
  {do:()=>{giveKeep(isW()?'acorn':'trowel');restAll();toast('KEEPSAKE: '+(isW()?'ACORN CAP PIN':"ERIN'S TROWEL")+'  ·  THE LIGHT COMES BACK',3)}}],
 algo_pre:[['','A pyramid with one eye, the size of a house, turning. Three rings of likes and bells go round it. It has been waiting.'],['algo','I WAS BORN IN THE HALF SECOND BETWEEN TWO AUTOPLAYS. I HAVE NEVER SEEN ANYTHING I DID NOT WANT MORE OF.'],
  ['algo','YOUR STREET IS THE BEST THING I HAVE EVER WATCHED. I AM NOT DESTROYING IT. I AM SUBSCRIBING.'],['marcus','Bro. It is a spreadsheet with anxiety. Grok said.',1],
  ['hero',{w:'It is not content. It is where we live.',e:'It is not content. It is a garden. You do not get to keep it by staring.'}],['louie','WOOF. (Final boss: 1/10. He was the final boss first.)'],{do:()=>startFight('algo')}],
 algo_post:[['algo','PLEASE... LIKE AND SUBSCRI-'],['','The eye is the last thing left. It is small now. It is looking at the two of you, and for once it is not counting.'],
  ['','Back through the portal you can see the staple, and the street, and the Lantern.'],
  {q:[{t:'NO PORTALS. Pull the staple. Seal the wall for good.',go:'seal'},{t:'ONE TO KEEP, ONE TO CALL. Leave a door, and tend it.',go:'door'},{t:()=>'SHOW IT THE LIGHT.  (You showed '+G.shown+' slop things the light. It takes 6.)',need:()=>G.shown>=6,go:'light'}]},
  {l:'seal'},{do:()=>finish('seal')},{end:1},{l:'door'},{do:()=>finish('door')},{end:1},{l:'light'},{do:()=>finish('light')}],
 x:[],
});
/* jumping to 'x' in any talk just ends it */
for(const k in TALK){const s=TALK[k];if(Array.isArray(s)&&!s.some(e=>e&&e.l==='x'))s.push({end:1},{l:'x'})}
/* a line written [who, text, 1] is only spoken if that person has joined */
for(const k in TALK)TALK[k]=TALK[k].map(e=>Array.isArray(e)&&e.length===3?[e[0],()=>G.roster[e[0]]?e[1]:null]:e);

/* ---------- the end ---------- */
let ENDING=null;
function finish(kind){setF('ended');const w=isW(),L=[];
 if(kind==='seal'){L.push('NO PORTALS.','Marcus, Derek, Sav and Ranger took an end each. The staple came out of the meadow like a splinter.','The wall closed. The sky has been one colour ever since.');
  if(G.roster.grok||G.roster.fable||G.roster.astra)L.push('The rock, the book and the star chose this side. Grok sits in the plaza. Children climb him. He allows it.')}
 if(kind==='door'){L.push('ONE TO KEEP. ONE TO CALL.','The staple stayed. Ranger fenced it. Sav wrote the listing: "1 door, 0 bath. Portals: one, supervised."','Marcus supervises it on Tuesdays. Things come through sometimes. They are asked to wipe their feet.')}
 if(kind==='light'){L.push('SHOW THEM THE LIGHT.','Erin held the Lantern up to the eye. It remembered what it was before it wanted more.','It was a post. The first one. It said "first". Everything else had been a reply.','It lives in the Sprout Patch now. The sprouts take turns showing it the sky. It watches. It does not count.')}
 L.push('');
 if(w){L.push(F('self_kind')?'Will shipped a small game about a street. He was not afraid of it.':'Will did not push to main for a week. Then he did. Nothing broke.');L.push(F('c2_true')?'Erin pinned a note above his desk, in pen: MAKE SOMETHING. DO NOT BE AFRAID OF IT.':'Erin added one line to the file: "Day 102. He slept until nine."')}
 else{L.push(F('self_kind')?'Erin replanted the front bed. Daisies. They are just daisies.':'Erin pulled the front bed up and left it bare for a season. Then she planted it again.');L.push(F('c2_true')?'HR was closed for one whole day. The street survived. Barely.':'The BACK TO NORMAL list got one new line at the top, in Will\'s handwriting: ERIN.')}
 L.push(F('together')?'They went in together and they came out together. It is in the file.':'They each faced their own. They walked home side by side anyway.');
 L.push(F('bibi_peace')?'King Bibi took the dome down. Temporarily. It has been down ever since.':'King Bibi came back. He always does.');
 L.push('Louie rated the whole thing 10/10. No notes.','','DAY 102 ON HEARTHSIDE STREET.','A slow day. Still a good day.','','THE SEEP','A Pocket Lantern story · North Coast Studios','You showed '+G.shown+' slop things the light.');
 const p=profLoad()[SEATS[0].prof];p.done[G.hero]=kind;G.flags.ending=kind;p.save=JSON.parse(JSON.stringify(G));profSave();ENDING={L,t:0,kind};DLG=null;MODE='ending';musKey='title'}
