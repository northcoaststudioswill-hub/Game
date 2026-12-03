/* =====================================================================
   THE SEEP, acts four and five: EVERY WORLD FELL INTO ONE SKY.
   The Algorithm was not the one pulling. The other cartridges on the
   Pocket Lantern shelf land around the valley: the North Coast (Sprouts),
   the Rootdeep, the Knockout rooftop, Sunkeep (Sproutwild), the Junk
   Drawer (Drawerbound), the Long Beds (Thornwatch), tent four (Grok
   Fable Astra). Then the Shelf itself, and the Third Light.
   Names, places and lines from those games are kept as they are there.
   What ties them together here (the Third Light, "one to remember") is
   new writing and is Will's to keep or strike.
   ===================================================================== */

/* ---------- new moves ---------- */
{const N={
 /* Will and Erin keep growing */
 quick_commit:{n:'QUICK COMMIT',t:'ZIP',k:'b',rng:18,sh:'one',dmg:7,bl:{dmg:11,st:['mark',1]},d:'A jab, as a bonus. Small and often.',bd:'hits harder and marks',lv:8},
 push_to_main:{n:'PUSH TO MAIN',t:'LUCKY',k:'a',l:3,rng:90,sh:'circle',rad:36,dmg:22,bl:{st:['stun',1]},d:'GG. Everything in the circle gets shipped.',bd:'stuns them all',lv:10},
 hug_it_out:{n:'HUG IT OUT',t:'LEAF',k:'b',l:1,sh:'allies',heal:9,sp:'cleanse1',bl:{heal:14},d:'Everyone heals a little and loses one slop sprout.',bd:'heals more',lv:8},
 two_lights:{n:'TWO LIGHTS',t:'LUCKY',k:'a',l:3,rng:80,sh:'circle',rad:44,dmg:12,sp:'light',d:'Show ALL of them the light. Every weakened slop thing in the circle remembers.',bd:'works at half health',lv:10},
 /* the North Coast */
 e_tide:{n:'TIDE SLAM',t:'DEW',k:'a',rng:0,sh:'circle',rad:50,dmg:10,surf:'water',st:['wet',2]},
 e_olddata:{n:'OLD DATA',t:'SLOP',k:'a',rng:30,sh:'one',dmg:14,sp:'slop1'},
 /* the Rootdeep */
 e_nibble:{n:'NIBBLE',t:'LEAF',k:'a',rng:16,sh:'one',dmg:8},
 e_spore:{n:'SPORE PUFF',t:'LEAF',k:'a',rng:90,sh:'circle',rad:22,dmg:6,st:['blind',1]},
 e_beetle:{n:'ROOT BEETLE',t:'PEB',k:'a',rng:18,sh:'one',dmg:11,push:14},
 e_crab:{n:'UNDECIDED',t:'DEW',k:'a',rng:20,sh:'one',dmg:9,push:18},
 e_brood:{n:'BROOD',t:'PEB',k:'a',sh:'cone',len:44,dmg:13,push:20},
 e_snare:{n:'ROOT SNARE',t:'LEAF',k:'a',rng:110,sh:'one',dmg:8,st:['root',1]},
 e_saton:{n:'SAT ON IT',t:'DEW',k:'a',rng:0,sh:'circle',rad:54,dmg:12,surf:'water'},
 e_decree:{n:'ROYAL DECREE',t:'PEB',k:'a',sh:'line',len:130,wid:12,dmg:14,st:['stun',1]},
 /* Knockout */
 e_thumbs:{n:'THUMBS DOWN',t:'PEB',k:'a',rng:90,sh:'one',dmg:11},
 e_kiss:{n:'SNEAKY KISS',t:'LUCKY',k:'a',rng:60,sh:'one',dmg:7,st:['stun',1]},
 e_p2laser:{n:'MAZEL TOV LASER',t:'EMBER',k:'a',sh:'line',len:130,wid:10,dmg:14,surf:'fire'},
 e_p2flash:{n:'SELFIE FLASH',t:'ZIP',k:'a',sh:'cone',len:52,dmg:7,st:['blind',1]},
 e_p2whip:{n:'TOWEL WHIP',t:'DEW',k:'a',sh:'cone',len:40,dmg:11,push:18},
 e_p2lasso:{n:'LEASH LASSO',t:'LEAF',k:'a',rng:90,sh:'one',dmg:7,pull:50,st:['root',1]},
 e_zoom:{n:'ZOOM ZOOM ZOOM',t:'ZIP',k:'a',sh:'line',len:120,wid:16,dmg:13,sp:'dash'},
 e_paw:{n:'PAW PAW PAW',t:'PEB',k:'a',rng:18,sh:'one',dmg:5,hits:3},
 e_judge:{n:'JUDGEMENT',t:'LUCKY',k:'a',rng:0,sh:'circle',rad:70,dmg:15,st:['stun',1]},
 /* Sunkeep */
 e_boulder:{n:'BOULDER BASH',t:'PEB',k:'a',rng:22,sh:'one',dmg:14,push:22},
 e_volt:{n:'VOLT RUSH',t:'ZIP',k:'a',sh:'line',len:100,wid:12,dmg:11,sp:'dash'},
 e_vine:{n:'VINE LASH',t:'LEAF',k:'a',rng:70,sh:'one',dmg:8,st:['root',1]},
 e_remembers:{n:'WHAT THE LANTERN REMEMBERS',t:'LUCKY',k:'a',sh:'line',len:140,wid:12,dmg:15},
 e_showme:{n:'SHOW ME YOUR LIGHT',t:'EMBER',k:'a',rng:0,sh:'circle',rad:56,dmg:11,st:['blind',1]},
 /* the Junk Drawer, the Long Beds, tent four */
 e_callhand:{n:'CALL THE HAND',t:'PEB',k:'a',rng:130,sh:'circle',rad:28,dmg:15,st:['stun',1]},
 e_flick:{n:'FLICK',t:'PEB',k:'a',rng:28,sh:'one',dmg:12,push:46},
 e_dart:{n:'DART',t:'LEAF',k:'a',rng:16,sh:'one',dmg:6},
 e_bulwark:{n:'BULWARK',t:'PEB',k:'a',rng:18,sh:'one',dmg:10},
 e_maw:{n:'BRAMBLE MAW',t:'LEAF',k:'a',sh:'cone',len:46,dmg:14,st:['root',1]},
 e_blame:{n:'RETROACTIVE BLAME',t:'LUCKY',k:'a',rng:150,sh:'one',dmg:16},
 e_gpus:{n:'SEVEN GPUS',t:'EMBER',k:'a',rng:0,sh:'circle',rad:60,dmg:10,surf:'fire'},
 /* the Shelf */
 e_swarm:{n:'SWARM',t:'ZIP',k:'a',rng:14,sh:'one',dmg:5},
 e_keep:{n:'KEEP',t:'PEB',k:'a',rng:170,sh:'one',dmg:15,st:['root',1]},
 e_call:{n:'CALL',t:'ZIP',k:'a',sh:'line',len:170,wid:16,dmg:13,pull:30},
 e_remember:{n:'REMEMBER',t:'SLOP',k:'a',rng:0,sh:'circle',rad:84,dmg:11,sp:'slop2'},
 e_finish:{n:'FINISH THEM',t:'EMBER',k:'a',rng:170,sh:'one',dmg:21},
 e_stir:{n:'THE DEEP STIRS',t:'DEW',k:'a',rng:120,sh:'circle',rad:34,dmg:12,surf:'water',st:['wet',2]},
 e_tend:{n:'NIGHT 26',t:'LEAF',k:'a',sh:'cone',len:70,dmg:13,st:['root',1]},
};for(const id in N){const m=N[id];m.id=id;m.who=m.who||(m.sh==='self'||m.sh==='allies'?'ally':'enemy');m.l=m.l||0;M[id]=m}}
HEROES.will.moves.push('quick_commit','push_to_main');HEROES.erin.moves.push('hug_it_out','two_lights');

/* ---------- new things to fight (and two to protect) ---------- */
{const N={
 bessling:{n:'BESSLING',model:'bessie',hp:150,mv:60,spd:4,moves:['e_tide','e_olddata'],ai:'boss',boss:'bessling',xp:150,sh:60,sc:1.7,r:13,nolight:1,tint:[1.1,.5,1.2],lore:'The slop only had the old file. Her name is BESSIE. Will ruled on it.'},
 grub:{n:'GRUBLET',model:'grub',hp:18,mv:70,spd:5,moves:['e_nibble'],ai:'melee',xp:14,sh:4,lore:'They only bite because the light stopped reaching them.'},
 spitter:{n:'SPORE SPITTER',model:'clog',hp:22,mv:56,spd:4,moves:['e_spore'],ai:'ranged',xp:16,sh:5,tint:[.6,1.1,.5],lore:'Do not touch the caps. Erin means it.'},
 beetle:{n:'ROOT BEETLE',model:'grub',hp:36,mv:60,spd:3,moves:['e_beetle'],ai:'melee',xp:18,sh:6,sc:1.5,r:8,tint:[.5,.4,.35]},
 crab:{n:'BUBBLE CRAB',model:'ribbert',hp:30,mv:70,spd:6,moves:['e_crab'],ai:'melee',xp:16,sh:6,sc:1.2,tint:[1.5,.6,.5],lore:'The crab is undecided.'},
 grubmom:{n:'THE GRUB MOTHER',model:'thornback',hp:140,mv:50,spd:2,moves:['e_brood','e_snare'],ai:'boss',boss:'grubmom',xp:150,sh:50,sc:1.7,r:16,nolight:1,tint:[.8,.62,1.15],lore:"Thornback was the garden's problem. His mother's the garden's history."},
 dking:{n:'THE DROWNED KING',model:'bibi',hp:150,mv:60,spd:3,moves:['e_saton','e_decree'],ai:'boss',boss:'dking',xp:170,sh:70,sc:1.5,r:9,nolight:1,tint:[.5,.85,1.35],lore:'He followed the water down to bring it back, and then he sat on it instead.'},
 p2gas:{n:'GAS GUY (CPU)',model:'gas',hp:70,mv:70,spd:4,moves:['e_thumbs'],ai:'ranged',xp:60,sh:20,nolight:1,tint:[.7,1,1.4],lore:'TWO STARS. WOULD NOT RECOMMEND.'},
 p2corbin:{n:'CORBIN (CPU)',model:'corbin',hp:64,mv:86,spd:7,moves:['e_kiss'],ai:'melee',xp:60,sh:20,nolight:1,tint:[1.4,.8,1.1],lore:'CAN I GET A KISS?'},
 p2will:{n:'WILL (PLAYER 2)',model:'will',hp:100,mv:90,spd:6,moves:['e_p2laser','e_p2flash'],ai:'ranged',xp:90,sh:30,nolight:1,tint:[1.4,.55,.5],lore:'THAT WAS A FEATURE, NOT A BUG.'},
 p2erin:{n:'ERIN (PLAYER 2)',model:'erin',hp:96,mv:90,spd:5,moves:['e_p2whip','e_p2lasso'],ai:'melee',xp:90,sh:30,nolight:1,tint:[.6,1.3,.7],lore:'GO WATER YOURSELF.'},
 cpulouie:{n:'LOUIE (FINAL BOSS)',model:'louie',hp:170,mv:130,spd:9,moves:['e_zoom','e_paw','e_judge'],ai:'boss',boss:'cpulouie',xp:200,sh:67,sc:1.8,r:9,nolight:1,tint:[.75,.75,1.3],lore:'MUCH VICTORY. VERY GOOD BOY.'},
 boulderhound:{n:'ALPHA BOULDERHOUND',model:'diesel',hp:78,mv:80,spd:4,moves:['e_boulder'],ai:'melee',xp:50,sh:14,sc:1.9,r:9,tint:[.75,.75,.85],lore:'A buddy gone wild in the dark. It can be shown the light.'},
 volthare:{n:'ALPHA VOLTHARE',model:'peanut',hp:48,mv:120,spd:9,moves:['e_volt'],ai:'melee',xp:40,sh:12,sc:1.5,tint:[1.5,1.4,.5],lore:'A buddy gone wild in the dark. It can be shown the light.'},
 fernfang:{n:'ALPHA FERNFANG',model:'bloom',hp:42,mv:60,spd:5,moves:['e_vine'],ai:'ranged',xp:36,sh:10,sc:1.4,tint:[.6,1.3,.6],lore:'A buddy gone wild in the dark. It can be shown the light.'},
 firstkeeper:{n:'THE FIRST KEEPER',model:'ranger',hp:165,mv:90,spd:7,moves:['e_remembers','e_showme'],ai:'boss',boss:'first',xp:200,sh:80,sc:1.35,r:8,nolight:1,tint:[1.5,1.4,1],lore:'I am what the Lantern remembers. Show me your light.'},
 bighand:{n:'THE HAND',model:'hand',hp:150,mv:70,spd:5,moves:['e_callhand','e_flick'],ai:'boss',boss:'bighand',xp:160,sh:70,sc:3,r:14,nolight:1,lore:'Twelve bits of junk. One drawer. Only the most-loved thing gets out.'},
 dart:{n:'DART',model:'bramble',hp:14,mv:120,spd:9,moves:['e_dart'],ai:'melee',xp:10,sh:3,sc:.7,r:4,lore:'What grows in the dark when no sprout tends the soil.'},
 bulwark:{n:'BULWARK',model:'bramble',hp:40,mv:56,spd:2,moves:['e_bulwark'],ai:'melee',xp:18,sh:6,sc:1.3,r:8,tint:[.7,.7,.8]},
 splitter:{n:'SPLITTER',model:'bramble',hp:26,mv:76,spd:5,moves:['e_dart'],ai:'melee',xp:14,sh:5,tint:[1.2,.8,1.2]},
 maw:{n:'THE BRAMBLE MAW',model:'bramble',hp:150,mv:60,spd:3,moves:['e_maw','e_bulwark'],ai:'boss',boss:'maw',xp:170,sh:67,sc:2.8,r:15,nolight:1,lore:'THE BRAMBLE KING COMES.'},
 heart:{n:'THE GARDEN HEART',model:'heart',hp:70,mv:0,spd:0,moves:[],ai:'none',xp:0,sh:0,r:7,nolight:1,lore:'Three gardens. Twenty-six nights. One heart.'},
 basilisk:{n:"ROKO'S BASILISK",model:'unrend',hp:170,mv:50,spd:4,moves:['e_blame','e_gpus'],ai:'boss',boss:'basilisk',xp:220,sh:67,sc:.9,r:12,nolight:1,tint:[.35,1.1,.6],lore:'It was waiting in tent four. Seven GPUs.'},
 swarmling:{n:'LIGHTSWARM',model:'grub',hp:12,mv:110,spd:8,moves:['e_swarm'],ai:'melee',xp:8,sh:2,sc:.8,r:4,tint:[.5,1.4,1.5],lore:'There are always more.'},
 savepoint:{n:'SAVE POINT',model:'valve',hp:26,mv:0,spd:0,moves:[],ai:'none',xp:0,sh:0,nolight:1,tint:[1.5,1.3,.5],lore:'While one stands, it can LOAD.'},
 third:{n:'THE THIRD LIGHT',model:'third',hp:250,mv:40,spd:5,moves:['e_keep','e_call','e_remember'],ai:'boss',boss:'third',xp:0,sh:0,r:18,nolight:1,lore:'One to keep. One to call. One to remember.'},
};for(const id in N){N[id].id=id;FOES[id]=N[id]}}
Object.assign(CREATURE,{bessie:[1,0],grub:[1,0],bramble:[1,1],heart:[1,1],third:[1.5,8]});
Object.assign(KEEPS,{berries:{n:'ELEVEN BERRIES',d:'Bessie leaves them on the beach. +14 health.',hp:14},lanternjar:{n:'A JAR WITH A LANTERN DRAWN ON IT',d:'She drew one on every jar. +1 light.',light:1},
 starchip:{n:'STAR CHIP',d:'The arcade trophy. +1 LUCKY in the row.',row:'LUCKY'},sigil:{n:'THE VERDANT SIGIL',d:'+1 LEAF in the row.',row:'LEAF'},earbud:{n:'THE LONE EARBUD',d:'The other one is somewhere. +1 ZIP in the row.',row:'ZIP'},
 sundrop:{n:'A SUN DROP',d:'NO LEAKS. +1 EMBER in the row.',row:'EMBER'},gpu:{n:'THE EIGHTH GPU',d:'There were only seven. +1 light.',light:1},feather:{n:'BLUE FEATHER',d:'+16 ground per turn.',mv:16},marble:{n:'GLASS MARBLE',d:'+1 DEW in the row.',row:'DEW'},
 moonpeb:{n:'MOON PEBBLE',d:'+1 PEB in the row.',row:'PEB'},bell:{n:'TINY BELL',d:'It summons a bicycle. Underground, once. +1 light.',light:1},sock:{n:'LOST SOCK',d:'Found. +10 health.',hp:10},oldkey:{n:'OLD KEY',d:'Fits a padlock on the pond road. +8 health.',hp:8}});
Object.assign(NAMES,{bessie:['BESSIE','#7ad8b0'],bessling:['BESSLING','#d070e0'],grubmom:['THE GRUB MOTHER','#b090e8'],dking:['THE DROWNED KING','#70b8f0'],ghost:['THE KEEPER BEFORE','#e8e4f5'],announcer:['ANNOUNCER','#ffd94d'],
 cpulouie:['LOUIE (FINAL BOSS)','#a8b0f0'],firstkeeper:['THE FIRST KEEPER','#fff6b8'],pip:['PIP','#f0c070'],elder:['THE ELDER','#c8c0b0'],battery:['A BATTERY','#e8b820'],earbud:['A LONE EARBUD','#e8e4f5'],charger:['A DEAD CHARGER','#9a9aaa'],
 bighand:['THE HAND','#f0b890'],basilisk:["ROKO'S BASILISK",'#50e890'],third:['THE THIRD LIGHT','#fff6b8'],capsule:['CAPSULE MACHINE','#f078c0'],stand:['PATCH & PLATE','#e88020'],shelf:['THE SHELF','#88d0f8'],wisp:['THE LANTERNWISP','#fff6b8'],maw:['THE BRAMBLE MAW','#58a048'],p2will:['WILL (PLAYER 2)','#e06050'],p2erin:['ERIN (PLAYER 2)','#60c070']});

/* ---------- meshes ---------- */
function buildStory2Meshes(){const K='#1a1020';let b=new MB();
 /* Bessie: very old, very slow, fond of a light */
 b.sph(0,3,-10,7,4.4,8,7,5,'#2f8a6a','#7ad8b0');b.sph(0,2.4,-24,5,3.2,6,7,5,'#2f8a6a','#7ad8b0');b.cyl(0,0,0,3.4,2.4,17,7,'#2f8a6a','#7ad8b0');b.sph(0,19,3,3.6,3,5.4,7,5,'#3a9a78','#8ae8c0');
 b.box(-2,20,7.6,1,1.2,.6,K);b.box(2,20,7.6,1,1.2,.6,K);b.sph(0,2,-34,2.4,1.6,4,5,4,'#2f8a6a','#7ad8b0');MESH.bessie=b.done();
 /* a grub: purple, mostly just hungry */
 b=new MB();b.sph(0,3.4,4,3.6,3.4,3.6,6,5,'#6a3a9a','#b890e8');b.sph(0,3,-1.5,3.2,3,3.2,6,5,'#5a3088','#a880d8');b.sph(0,2.6,-6.5,2.6,2.4,2.8,6,5,'#4a2878','#9870c8');b.box(-1.5,4.4,7.3,1,1.2,.6,'#fff6b8');b.box(1.5,4.4,7.3,1,1.2,.6,'#fff6b8');MESH.grub=b.done();
 /* bramble: what grows in the dark */
 b=new MB();b.sph(0,6,0,5.4,5,5.4,7,5,'#24401c','#4a8038');for(let i=0;i<9;i++){const a=i/9*6.283,y=3+(i%3)*3;b.rst();b.xf(Math.cos(a)*4.6,y,Math.sin(a)*4.6,0,-a,-1.2);b.cyl(0,0,0,1.1,0,5,4,'#3a2414','#c8b088')}b.rst();
 b.box(-2,7,5,1.2,1.4,.6,'#f04060');b.box(2,7,5,1.2,1.4,.6,'#f04060');MESH.bramble=b.done();
 /* the garden heart */
 b=new MB();b.cyl(0,0,0,1.4,1,7,5,'#3a8a3a','#8ae060');b.sph(0,11,0,5,5.6,5,8,6,'#f06090','#ffe0a0');b.sph(-3.6,5,0,2.6,.8,1.6,5,3,'#3a8a3a','#8ae060');b.sph(3.6,6,0,2.6,.8,1.6,5,3,'#3a8a3a','#8ae060');MESH.heart=b.done();
 /* the third light: a lantern nobody kept */
 b=new MB();b.cyl(0,0,0,9,7,3,8,'#2a2438','#5a5078');b.cyl(0,24,0,8,1,7,8,'#2a2438','#6a6088');for(let i=0;i<4;i++){const a=i/4*6.283+.785;b.box(Math.cos(a)*6.4,13.5,Math.sin(a)*6.4,1.2,21,1.2,'#1a1626','#4a4266')}
 b.sph(0,13.5,0,5,6.4,5,9,7,'#fff6b8','#ffffff');b.sph(0,13.5,0,2.4,3,2.4,6,5,'#88d0f8','#ffffff');b.cyl(0,31,0,2.4,2.4,1,6,'#2a2438','#6a6088');MESH.third=b.done();
 /* props drawn by places */
 b=new MB();b.box(0,34,0,44,68,10,'#3a3350','#6a6088');b.box(0,40,5.2,36,40,.6,'#e8e4f5','#ffffff');b.box(0,4,0,30,8,10.6,'#c8a040','#f0d880');MESH.cart=b.done();
 b=new MB();b.cyl(0,0,0,13,10,70,10,'#e8e4e0','#ffffff');for(let i=0;i<3;i++)b.cyl(0,10+i*22,0,12.7-i*.9,12-i*.9,8,10,'#d03838','#f06060',true);b.cyl(0,70,0,14,14,2,10,'#3a3a44','#6a6a78');b.cyl(0,72,0,8,8,10,8,'#88c8e8','#e8f8ff');b.cyl(0,82,0,10,0,8,8,'#d03838','#f06060');MESH.light=b.done()}

/* ---------- the map (pause > MAP, quick wheel > MAP) ---------- */
const MAPN={home:[.42,.68,'HOME','#b89868'],hearth:[.5,.5,'HEARTHSIDE STREET','#62b058'],town:[.3,.5,'THE TOWN','#a8a090'],meadow:[.7,.5,'THE MEADOW','#74c060'],woods:[.76,.26,'THE WOODS','#3f7e44'],slop:[.5,.3,'THE FOR-YOU PAGE','#f048c8'],
 coast:[.12,.36,'THE NORTH COAST','#88c8e8'],deep:[.6,.72,'THE ROOTDEEP','#8a5a3a'],roof:[.3,.84,'THE ROOFTOP','#f0c020'],drawer:[.2,.68,'THE JUNK DRAWER','#c8a040'],peak:[.92,.4,'SUNKEEP','#e8a880'],shelf:[.1,.12,'THE SHELF','#88d0f8']};
const MAPL=[['home','hearth'],['hearth','town'],['hearth','meadow'],['meadow','woods'],['hearth','slop'],['town','coast'],['hearth','deep'],['meadow','peak'],['home','roof'],['home','drawer'],['coast','shelf']];
const EXITPOS={'home>hearth':[10,58],'hearth>home':[-10,-118],'hearth>town':[-332,-60],'hearth>meadow':[332,-60],'hearth>slop':[0,150],'town>hearth':[332,-60],'meadow>hearth':[-332,-60],'meadow>woods':[0,-212],'woods>meadow':[0,252],'slop>hearth':[0,372],
 'town>coast':[-332,-60],'coast>town':[332,60],'hearth>deep':[-34,112],'deep>hearth':[0,356],'meadow>peak':[-200,-150],'peak>meadow':[0,246],'home>roof':[72,14],'roof>home':[0,128],'home>drawer':[-20,-50],'drawer>home':[0,86],'coast>shelf':[150,-96],'shelf>coast':[0,392]};
/* the gold marker now finds its way across any number of places */
function markerPos(){const c=curStep();if(!c||!c.s.at)return null;const[a,x,z]=c.s.at;if(a===G.area)return{x,z};
 const prev={},q=[G.area];prev[G.area]=1;while(q.length){const n=q.shift();if(n===a)break;for(const l of MAPL){const o=l[0]===n?l[1]:l[1]===n?l[0]:null;if(o&&!prev[o]){prev[o]=n;q.push(o)}}}
 if(!prev[a])return null;let n=a;while(prev[n]!==G.area&&prev[n]!==1)n=prev[n];const p=EXITPOS[G.area+'>'+n];return p?{x:p[0],z:p[1],exit:1}:null}

/* ---------- the journal, continued ---------- */
QUESTS.find(q=>q.n==='THE FOR-YOU PAGE').show=()=>F('act3')&&!F('act4');
const shards=()=>['coast','deep','roof','peak'].filter(k=>F('shard_'+k)).length;
QUESTS.splice(QUESTS.findIndex(q=>q.side),0,
 {n:'EVERY WORLD FELL INTO ONE SKY',show:()=>F('act4')&&!F('act5'),steps:[
  {t:'The sky is full of cartridges. Thornback remembers something. Ask him.',done:()=>F('thorn4'),at:['hearth',62,74]},
  {t:'THE NORTH COAST fell west of town. The North Light is dark again. (Shard 1 of 4)',done:()=>F('shard_coast'),at:['coast',-150,40]},
  {t:'THE ROOTDEEP: the Root Door by the Lantern is open. Something below is eating the light. (2 of 4)',done:()=>F('shard_deep'),at:['deep',0,-300]},
  {t:'KNOCKOUT: the TV at home says PRESS START, and it means it. (3 of 4)',done:()=>F('shard_roof'),at:['roof',0,-60]},
  {t:'SUNKEEP: the Lantern Gate in the meadow goes up the mountain. (4 of 4)',done:()=>F('shard_peak'),at:['peak',0,-190]},
  {t:'Four sun shards. Carry them to the North Light, on the coast.',done:()=>F('act5'),at:['coast',150,-96]}]},
 {n:'TWO LIGHTS',show:()=>F('act5')&&!F('ended'),steps:[
  {t:'The door under the North Light is open. It goes under the mountain.',done:()=>G.area==='shelf'||F('won_swarm'),at:['coast',150,-96]},
  {t:'THE SHELF. Seven cartridges, standing like stones. Something is humming.',done:()=>F('won_swarm'),at:['shelf',0,200]},
  {t:'THE THIRD LIGHT.',done:()=>F('won_third'),at:['shelf',0,-250]}]});
QUESTS.push({n:'OTHER CARTRIDGES',show:()=>F('act4'),side:1,steps:[
  {t:'THE JUNK DRAWER in the kitchen is rattling.',done:()=>F('won_hand'),at:['drawer',0,-40]},
  {t:'THE LONG BEDS: bramble is coming for the Garden Heart tonight.',done:()=>F('won_beds'),at:['hearth',54,-118]},
  {t:'TENT FOUR has appeared in Prompt Plaza. Something is waiting in it.',done:()=>F('basilisk_done'),at:['meadow',236,24]},
  {t:'The capsule machine by the Lantern shows you the next capsule before you pay.',done:()=>(G.flags.caps||0)>=CAPS.length,at:['hearth',84,116]}]});

/* ---------- places ---------- */
ENV.cave={l:[.3,.85,.4],lc:[.6,.5,.42],amb:[.34,.3,.36],fog:'#0e0a12',fn:300,ff:820};
ENV.shelf={l:[.3,.8,.5],lc:[.5,.7,.9],amb:[.3,.36,.5],fog:'#06101c',fn:340,ff:1000};
AREAS.coast=B=>{B.ground(700,460,'#d8c898','#e8d8a8',26);B.patch(0,-190,700,84,'#3a86c8','#58a8e0');B.solid(0,-196,700,70);B.patch(0,-146,700,10,'#f0f8ff','#c8e8f8');
 B.patch(60,60,560,30,'#a89878','#b8a888');B.pond(-170,60,74,'#3a86c8');
 /* the rock, the causeway and the North Light */
 B.patch(150,-128,70,70,'#6a6a78','#8a8a98');B.patch(150,-90,22,50,'#8a8478','#9a9488');B.round(150,-128,15);
 for(const p of[[-300,-110],[-250,-124],[-60,-118],[20,-122],[260,-116],[310,-124],[90,-70],[220,-74]])B.rock(p[0],p[1],1+((p[0]*7)%5)/6,'#7a7a88');
 /* the pier */
 B.box(-110,-150,16,3,70,'#8a6a40','#b08a58',1);for(let i=0;i<4;i++)B.box(-118+((i%2)*16),-126-((i/2)|0)*40,3,9,3,'#5a4428','#7a5a38');
 /* Flow Pros job site on the pond road, padlocked */
 B.patch(240,130,130,90,'#787068','#888078');B.fence(176,86,304,86,'#6a6e78');B.fence(176,86,176,176,'#6a6e78');B.fence(304,86,304,176,'#6a6e78');B.van(250,140,.3,'#e8e4e0');B.sign(170,78,'#f0c020');
 B.box(210,150,14,10,14,'#3aa0e0','#78c8f8');B.box(282,128,10,12,10,'#e88020','#f8b050');
 scatter(B,46,-340,150,120,225,(x,z)=>Math.hypot(x+170,z-60)<96,[0,1,2],51);scatter(B,8,-340,90,-260,140,null,[0,2],53);
 return{name:'THE NORTH COAST',w:700,d:460,spawn:[318,60],env:'dusk',music:'hearth',glows:[[150,84,-128,30,'#fff6b8']],
  labels:[['PEBBLE BEACH',0,14,-110],['THE WENDING LAKE',-170,20,60],['THE NORTH LIGHT',150,96,-128],['FLOW PROS JOB SITE',240,34,86],['THE PIER',-110,16,-150]],
  npcs:[{id:'bessie',model:'bessie',x:-170,z:66,face:1.2,sc:1.5,r:16,name:'BESSIE',talk:'bessie',still:1,if:()=>F('won_bessling')}],
  things:[{x:150,z:-104,r:10,h:30,label:'ENTER',name:'THE NORTH LIGHT',go:()=>runTalk('northlight')},{x:170,z:80,r:5,label:'READ',name:'FLOW PROS JOB SITE',go:()=>runTalk('jobsite')},
   {x:-110,z:-120,r:10,label:'LOOK',name:'THE PIER',go:()=>runTalk('pier')},{x:20,z:-116,r:8,label:'LOOK',name:'TIDE POOL',go:()=>runTalk('tidepool')}],
  exits:[{x:343,z:60,w:14,d:70,to:'town',tx:-318,tz:-60}],
  trigs:[{x:-120,z:60,r:70,once:'t_bessling',go:()=>runTalk('bessling_pre')}],
  draw:t=>{mPush();mT(150,0,-128);draw(MESH.light);mPop();if(F('act5')){sprite(150,78,-128,40+Math.sin(t*2)*4,hex('#fff6b8'),.8,true);mPush();mT(150,78,-128);mRY(t*.8);mS(260,3,5);drawT(MESH.cube,{c:hex('#fff6b8'),a:.25,unlit:true,nocull:true});mPop()}
   else sprite(-60+Math.sin(t*.4)*200,20+Math.sin(t)*4,-60+Math.cos(t*.3)*40,7,hex('#fff6b8'),.6,true)}}};
AREAS.deep=B=>{B.ground(300,780,'#4a3424','#5a4230',24);
 B.patch(0,-10,300,250,'#22405a','#2c5070');B.patch(0,-270,300,250,'#5a2418','#7a3420');
 for(const z of[112,-138]){B.box(-96,z,108,26,10,'#2a1c14','#4a3424');B.box(96,z,108,26,10,'#2a1c14','#4a3424')}
 for(let i=0;i<22;i++){const s=i%2?1:-1,z=370-i*35;B.rock(s*(126+(i*29)%20),z,1.6+(i%3)*.5,z>110?'#5a4230':z>-140?'#2c5070':'#7a3420')}
 for(let i=0;i<7;i++)B.pond(((i*83)%200)-100,90-i*32-(i%2)*8,10+(i%3)*5,'#3a86c8');
 for(let i=0;i<8;i++)B.box(((i*97)%220)-110,-180-i*24,6,3,6,'#f07830','#f8e060',1);
 B.patch(0,-320,90,90,'#fff6b8','#f0c95a',.3);B.box(-60,300,10,12,6,'#c8b088','#e8d8b8');B.box(70,40,10,12,6,'#c8b088','#e8d8b8');B.box(-70,-200,10,12,6,'#c8b088','#e8d8b8');
 return{name:'THE ROOTDEEP',w:300,d:780,spawn:[0,356],env:'cave',music:'slop',glows:[[0,20,-320,60,'#fff6b8'],[0,24,372,16,'#58c048']],
  labels:[['THE BURROWS',0,30,250],['THE FLOODED VAULT',0,30,60],['THE EMBER CORE',0,30,-190]],
  things:[{x:0,z:378,r:14,label:'CLIMB',name:'THE ROOT DOOR',go:()=>{enterArea('hearth',-34,128);saveRun()}},{x:-60,z:292,r:6,label:'READ',name:'A ROOT-NOTE',go:()=>runTalk('echo1')},{x:70,z:32,r:6,label:'READ',name:'A ROOT-NOTE',go:()=>runTalk('echo2')},{x:-70,z:-208,r:6,label:'READ',name:'A ROOT-NOTE',go:()=>runTalk('echo3')},
   {x:0,z:-320,r:20,label:'LOOK',name:'WHERE THE LIGHT FALLS',go:()=>runTalk('core'),if:()=>F('won_dking')}],
  trigs:[{x:0,z:250,r:60,once:'t_burrows',go:()=>runTalk('burrows_pre')},{x:0,z:150,r:44,once:'t_grubmom',if:()=>F('won_burrows'),go:()=>runTalk('grubmom_pre')},{x:0,z:-40,r:60,once:'t_dking',if:()=>F('grubmom_done'),go:()=>runTalk('dking_pre')}],
  draw:t=>{for(let i=0;i<9;i++)sprite(((i*71)%240)-120,20+((t*14+i*30)%120)*-.1+30,-300+((i*53)%80)-40,3,hex('#fff6b8'),.7,true);sprite(0,60-((t*30)%60),-320,5,hex('#ffffff'),.8,true)}}};
AREAS.roof=B=>{B.ground(360,300,'#3a3e4c','#4a4e5c',30,1);
 for(const[x,z,w,d]of[[0,-152,360,6],[0,152,360,6],[-182,0,6,300],[182,0,6,300]])B.box(x,z,w,10,d,'#2a2e38','#5a5e68');
 B.box(-130,-110,34,60,34,'#6a5a48','#8a7a60');B.box(-130,-110,40,6,40,'#4a3e30','#6a5a48',1);B.box(120,-118,60,26,30,'#5a5e68','#8a8e98');B.box(140,90,24,14,24,'#787c88','#a8acb8');
 for(let i=0;i<9;i++)B.box(-240+i*60,-230-(i%3)*20,44,90+((i*37)%80),40,'#1a1e2c','#2a3048',1);for(let i=0;i<6;i++)B.box(-240,-150+i*60,40,70+((i*53)%70),44,'#1a1e2c','#2a3048',1);for(let i=0;i<6;i++)B.box(240,-150+i*60,40,80+((i*41)%60),44,'#1a1e2c','#2a3048',1);
 B.patch(0,-20,170,150,'#e8b820','#f0d060',.2);B.patch(0,-20,160,140,'#2a2438','#3a3350',.3);B.box(0,-134,120,26,4,'#12021f','#2a0a3f');B.box(0,-132,112,18,1.5,'#f0c020','#ffe880',1);
 return{name:'THE ROOFTOP',w:360,d:300,spawn:[0,120],env:'night',music:'fight',glows:[[0,28,-132,50,'#f0c020'],[-130,70,-110,20,'#e23b5e']],
  labels:[['NORTH COAST KNOCKOUT',0,40,-134]],
  things:[{x:0,z:140,r:12,label:'LEAVE',name:'THE TV',go:()=>{enterArea('home',60,20);saveRun()}},{x:0,z:-60,r:26,label:'STEP UP',name:'ARCADE MODE',go:()=>runTalk('arcade'),if:()=>!F('shard_roof')},
   {x:140,z:70,r:8,label:'READ',name:'STAGE SELECT',go:()=>runTalk('stages')}]}};
AREAS.peak=B=>{B.ground(600,540,'#8a9a58','#9aac68',26);B.patch(0,60,30,360,'#a89878','#b8a888');B.patch(0,-190,260,160,'#5a5660','#6a6670');
 /* Sunkeep base: what is left of it */
 B.house(-150,160,70,50,28,'#d8c8a8','#a03838',{chim:1});B.bed(-70,190,40,24,['#58c048','#f8e060','#e03040']);B.fence(60,150,160,150,'#a88040');B.fence(60,150,60,220,'#a88040');B.fence(160,150,160,220,'#a88040');B.fence(60,220,160,220,'#a88040');
 B.lantern(110,90);B.box(-150,90,26,20,20,'#b8b0a0','#d0c8b8');B.box(190,60,22,26,22,'#7a5a38','#9a7a50');
 /* the Data Center ruins on Zephyr Peak */
 for(let i=0;i<7;i++){const x=-110+i*36,h=i%3===1?10:30+(i*7)%20;B.box(x,-236,24,h,18,'#2a2e38','#4a4e58');B.box(x,-226.6,18,h*.7,1,i%2?'#40a0ff':'#40f0a0','#ffffff',1)}
 B.box(-120,-150,20,8,30,'#3a3e48','#5a5e68');B.box(120,-160,30,6,20,'#3a3e48','#5a5e68');B.rock(-60,-140,2);B.rock(80,-130,1.6);
 scatter(B,60,-290,-260,290,260,(x,z)=>Math.abs(x)<40||z<-110&&Math.abs(x)<150||z>130&&Math.abs(x)<200,[0,1,2],61);for(const p of[[-220,-60],[230,-20],[-200,40],[250,110]])B.rock(p[0],p[1],2.2,'#7a7a88');
 return{name:'SUNKEEP, UNDER ZEPHYR PEAK',w:600,d:540,spawn:[0,236],env:'dusk',music:'hearth',glows:[[110,34,90,26,'#ffd94d'],[0,30,-236,40,'#40a0ff']],
  labels:[['SUNKEEP BASE',0,34,170],['DATA CENTER (RUINS)',0,50,-236],['BUDDY BARN',190,40,60],['SPROUT PEN',110,20,150]],
  npcs:[{id:'pip',model:'ruby',x:-60,z:150,sc:.8,r:4,name:'PIP',talk:'pip'},{id:'elder',model:'buyer',x:-120,z:120,face:.8,name:'THE ELDER',talk:'elder'},
   {id:'firstkeeper',model:'ranger',x:0,z:-196,face:0,sc:1.35,name:'THE FIRST KEEPER',talk:'first_pre',if:()=>!F('shard_peak')}],
  things:[{x:0,z:254,r:14,label:'TRAVEL',name:'THE LANTERN GATE',go:()=>{enterArea('meadow',-200,-128);saveRun()}},{x:110,z:98,r:6,label:'LOOK',name:'LANTERN STATUE',go:()=>runTalk('statue')},{x:0,z:-224,r:10,label:'LOOK',name:'THE DATA CENTER',go:()=>runTalk('datacenter')}],
  trigs:[{x:0,z:20,r:60,once:'t_alphas',go:()=>runTalk('alphas_pre')}],
  draw:t=>{mPush();mT(0,0,254);draw(MESH.portal,{unlit:true});mPop();mPush();mT(0,0,-200);mS(150,90,110);drawT(MESH.ball,{c:hex('#98c0f0'),a:.07+Math.sin(t*1.5)*.02,unlit:true,nocull:true});mPop();
   for(const a of NPCS)if(a.model==='ranger'&&a.npc&&a.npc.id==='firstkeeper')a.tint=[1.5,1.4,1]}}};
AREAS.drawer=B=>{B.ground(280,220,'#b89868','#c8a878',20);
 for(const[x,z,w,d]of[[0,-112,280,6],[0,112,280,6],[-142,0,6,220],[142,0,6,220]])B.box(x,z,w,40,d,'#7a5a38','#9a7a50');
 const cols=['#e23b5e','#3d7be0','#3fb35a','#f2c230','#e8e4f5'];for(let i=0;i<16;i++){const a=i/16*6.283;B.b.rst();B.b.cyl(Math.cos(a)*86,.3,Math.sin(a)*62,9,9,1.2,10,cols[i%5],'#ffffff')}
 B.b.rst();B.b.xf(-70,6,-60,0,.5,1.5708);B.b.cyl(0,0,0,6,6,30,10,'#e8b820','#3a3a44');B.b.rst();B.round(-70,-60,12);
 B.box(80,-70,30,8,14,'#e8e4f5','#ffffff');B.box(96,-56,3,3,40,'#9a9aaa','#c8c8d0',1);B.rock(60,60,1.4,'#e8e4f5');B.box(-90,50,36,3,5,'#f0c020','#ffe880');B.box(-40,84,3,3,30,'#e8473f','#f08080',1);
 B.b.rst();B.b.cyl(0,0,0,16,16,2.4,12,'#c8a040','#f0d880');B.round(0,0,6);
 return{name:'THE JUNK DRAWER',w:280,d:220,spawn:[0,86],env:'in',music:'hearth',
  labels:[['48 SPACES. BOTTLE CAPS.',0,26,-62]],
  npcs:[{id:'battery',model:'robot',x:-50,z:-40,r:5,sc:1.2,name:'A BATTERY',talk:'battery'},{id:'earbud',model:'astra',x:60,z:40,r:5,sc:.8,name:'A LONE EARBUD',talk:'earbudt'},{id:'charger',model:'clanker',x:90,z:-40,r:6,sc:.9,name:'A DEAD CHARGER',talk:'charger'}],
  things:[{x:0,z:100,r:12,label:'CLIMB OUT',name:'THE KITCHEN',go:()=>{enterArea('home',-20,-30);saveRun()}},{x:0,z:0,r:14,label:'CALL',name:'THE COIN',go:()=>runTalk('hand_pre'),if:()=>!F('won_hand')}]}};
AREAS.shelf=B=>{B.ground(460,840,'#101a2c','#18263c',30,1);B.patch(0,60,60,640,'#22344e','#2c4466');B.patch(0,-270,220,220,'#0a0f1a','#16203a');B.patch(0,-270,160,160,'#fff6b8','#f0c95a',.2);B.patch(0,-270,140,140,'#0a0f1a','#16203a',.3);
 for(let i=0;i<7;i++){const s=i%2?1:-1,z=330-i*74;B.solid(s*118,z,46,12)}
 for(let i=0;i<16;i++){const s=i%2?1:-1;B.pillar(s*(196+(i*13)%20),380-i*50,'#22344e',30+(i*17)%40)}
 return{name:'THE SHELF',w:460,d:840,spawn:[0,392],env:'shelf',music:'slop',glows:[[0,40,-270,70,'#fff6b8']],
  labels:CARTS.map((c,i)=>[c[0],(i%2?1:-1)*118,78,330-i*74]).concat([['SWAP CARTRIDGE',0,16,-150]]),
  things:[{x:0,z:404,r:14,label:'CLIMB',name:'THE NORTH LIGHT',go:()=>{enterArea('coast',150,-80);saveRun()}}].concat(CARTS.map((c,i)=>({x:(i%2?1:-1)*100,z:330-i*74,r:8,label:'READ',name:c[0],go:()=>runTalk([['shelf',c[2]]])}))),
  trigs:[{x:0,z:200,r:70,once:'t_swarm',go:()=>runTalk('swarm_pre')},{x:0,z:-150,r:60,once:'t_third',if:()=>F('won_swarm'),go:()=>runTalk('third_pre')}],
  draw:t=>{CARTS.forEach((c,i)=>{mPush();mT((i%2?1:-1)*118,Math.sin(t+i)*1.5,330-i*74);mRY((i%2?-1:1)*1.5708);draw(MESH.cart,{c:hex(c[1])});mPop()});mPush();mT(0,0,404);draw(MESH.portal,{unlit:true});mPop();
   if(!CB&&!F('won_third')){mPush();mT(0,8+Math.sin(t)*2,-270);mS(1.5);draw(MESH.third);mPop();sprite(0,30,-270,30+Math.sin(t*5)*3,hex('#fff6b8'),.6,true)}}}};
/* the seven cartridges of the Pocket Lantern, as the console's shelf lists them */
const CARTS=[['SPROUTS','#58c048','Cartridge one. A cracked Lantern, four sun shards, a few dozen very small friends. "One to keep. One to call."'],
 ['NORTH COAST KNOCKOUT','#f0c020','Cartridge two. The fighting game is real and prior. Seven fights. Louie is the final boss.'],
 ['ROOTDEEP','#8a5a3a','Cartridge three. Twelve chambers. "So nobody is eating the light. It is just falling." Closed, by order of Will. It hums anyway.'],
 ['PATCH & PLATE','#e88020','Cartridge four. A farm stand with three windows. Louie naps by his bowl. Nothing bad has ever happened in this one.'],
 ['SPROUTWILD','#3aa858','Cartridge five. Sunkeep. Buddies. A valley promised to sprouts and buddies, three thousand years ago.'],
 ['LIGHTSWARM','#40f8f8','Cartridge six. There are always more. That is the whole game. It is the one the Third Light plays most.'],
 ['CLANKAWATCH','#aab2c0','Cartridge seven. It used to be called Thornwatch. Three gardens. Twenty-six nights. One heart.']];

/* things added to places that were already there */
{const wrap=(id,fn)=>{const old=AREAS[id];AREAS[id]=B=>{const A=old(B);fn(A,B);return A}};
 wrap('home',(A,B)=>{B.box(-20,-50,16,8,6,'#8a6a40','#b08a58',1);A.things.push({x:-20,z:-46,r:8,label:'OPEN',name:'THE JUNK DRAWER',go:()=>runTalk('drawer_in'),if:()=>F('act4')});
  const tv=A.things.find(t=>t.name==='THE TV');tv.go=()=>runTalk(F('act4')?'tv_in':'tv')});
 wrap('hearth',(A,B)=>{B.box(84,110,8,13,8,'#f078c0','#ffc8e8');B.box(84,110,6.4,6,8.6,'#c8e8f8','#ffffff',1);
  A.things.push({x:84,z:116,r:5,label:'LOOK',name:'CAPSULE MACHINE',go:()=>runTalk(capsTalk()),if:()=>F('won_bed')},{x:-34,z:112,r:8,label:'DESCEND',name:'THE ROOT DOOR',go:()=>runTalk('rootdoor'),if:()=>F('act4')},
   {x:54,z:-118,r:8,label:'GUARD',name:'THE GARDEN HEART',go:()=>runTalk('beds_pre'),if:()=>F('act4')&&!F('won_beds')});
  const od=A.draw;A.draw=t=>{od(t);if(F('act4')){mPush();mT(-34,0,112);mS(.6);draw(MESH.portal,{unlit:true,c:hex('#58c048')});mPop();skyCarts(t)}}});
 wrap('town',(A,B)=>{A.exits.push({x:-343,z:-60,w:14,d:60,to:'coast',tx:318,tz:60,if:()=>F('act4'),no:'THE POND ROAD IS PADLOCKED. "FLOW PROS JOB SITE".'});const od=A.draw;A.draw=t=>{od(t);if(F('act4'))skyCarts(t)}});
 wrap('meadow',(A,B)=>{B.box(-250,-150,44,12,16,'#e88020','#f8b050');B.box(-250,-141,40,5,2,'#f8f0d8','#ffffff',1);B.box(-216,-146,8,3,8,'#c8c0b0','#e8e4e0');
  B.b.rst();B.b.cyl(236,0,24,16,0,22,6,'#e8e4f5','#9a9aaa');B.round(236,24,8);

  A.things.push({x:-250,z:-136,r:8,label:'ORDER',name:'PATCH & PLATE',go:()=>runTalk('stand')},{x:-200,z:-150,r:12,label:'TRAVEL',name:'THE LANTERN GATE',go:()=>runTalk('gate'),if:()=>F('act4')},
   {x:236,z:36,r:8,label:'ENTER',name:'TENT FOUR',go:()=>runTalk('tent4'),if:()=>F('act4')&&!F('basilisk_done')});
  const od=A.draw;A.draw=t=>{od(t);if(F('act4')){mPush();mT(-200,0,-150);draw(MESH.portal,{unlit:true,c:hex('#ffd94d')});mPop();skyCarts(t)}}})}
function skyCarts(t){for(let i=0;i<7;i++){mPush();mT(Math.sin(i*2.4+t*.05)*300,150+Math.sin(t*.5+i)*10+i*8,Math.cos(i*1.7)*260-60);mRY(t*.2+i);mRX(.5+i);mS(1.6);draw(MESH.cart,{c:hex(CARTS[i][1]),unlit:true});mPop()}}

/* ---------- the capsule machine: COMMON 60 / RARE 30 / EPIC 10, except you SEE ONE first ---------- */
const CAPS=[['item','pate',2,'COMMON'],['keep','feather','RARE'],['item','pasta',1,'COMMON'],['keep','marble','RARE'],['keep','sock','COMMON'],['item','cookies',1,'COMMON'],['keep','moonpeb','RARE'],['keep','oldkey','COMMON'],['item','coffee',2,'COMMON'],['keep','bell','EPIC']];
function capsTalk(){const n=G.flags.caps||0,c=CAPS[n];if(!c)return[['capsule','EMPTY. COMMON 60. RARE 30. EPIC 10. You have had every one of them.'],['louie','WOOF. (He would like it noted that none were pate-flavoured. Two were pate.)']];
 const nm=c[0]==='item'?ITEMS[c[1]].n+' ×'+c[2]:KEEPS[c[1]].n,rar=c[c.length-1];
 return[['capsule','The next capsule is sitting in the window. You can see it: '+rar+'. '+nm+'.'],['',{w:'No dice. Not even here. The machine shows you what is next. Then you decide.',e:'It shows you what is next, then you decide. That is the only kind of machine allowed on this street.'}],
  {q:[{t:'Turn the handle.  (30 shekels, you have '+G.shek+')',need:()=>G.shek>=30,do:()=>{G.shek-=30;G.flags.caps=n+1;if(c[0]==='item')give(c[1],c[2]);else giveKeep(c[1]);toast('CAPSULE: '+nm,2.4);SFX.win()},go:'x'},{t:'Not now.',go:'x'}]},{end:1},{l:'x'}]}

/* ---------- fights ---------- */
Object.assign(FIGHTS,{
 bessling:{name:'OLD DATA',tier:5,at:[-60,90],foes:[['bessling',-170,50],['clog',-110,10],['clog',-90,110]],win:()=>runTalk('bessling_post')},
 burrows:{name:'THE BURROWS',tier:5,foes:[['grub',-40,210],['grub',40,200],['grub',0,180],['spitter',-70,170],['beetle',60,170]],waves:[[['grub',-60,170],['grub',60,170],['spitter',0,150]]],win:()=>runTalk('burrows_post')},
 grubmom:{name:'THE GRUB MOTHER',tier:5,foes:[['grubmom',0,100],['grub',-50,120],['grub',50,120]],win:()=>runTalk('grubmom_post')},
 dking:{name:'THE DROWNED KING',tier:5,foes:[['dking',0,-90],['crab',-60,-60],['crab',60,-60]],win:()=>runTalk('dking_post')},
 ko1:{name:'ROUND 1',tier:5,at:[0,40],foes:[['p2gas',-50,-70],['p2corbin',50,-70]],music:'fight',win:()=>runTalk('ko1_post')},
 ko2:{name:'MIRROR MATCH',tier:5,at:[0,40],foes:[['p2will',-40,-70],['p2erin',40,-70]],music:'fight',win:()=>runTalk('ko2_post')},
 ko3:{name:'FINAL BOSS',tier:5,at:[0,40],foes:[['cpulouie',0,-80]],music:'fight',win:()=>runTalk('ko3_post')},
 alphas:{name:'THE ALPHAS',tier:5,foes:[['boulderhound',0,-50],['volthare',-70,-30],['volthare',70,-30],['fernfang',-40,-80],['fernfang',40,-80]],win:()=>runTalk('alphas_post')},
 first:{name:'THE CHAMPION',tier:5,at:[0,-120],foes:[['firstkeeper',0,-200]],win:()=>runTalk('first_post')},
 hand:{name:'CALL THE HAND',tier:5,at:[0,70],foes:[['bighand',0,-50],['hand',-70,-20],['hand',70,-20]],win:()=>runTalk('hand_post')},
 beds:{name:'NIGHT 26',tier:5,at:[40,-70],allies:[['heart',54,-110]],foes:[['dart',-60,-40],['dart',150,-40],['bulwark',40,0],['splitter',-20,-20]],
  waves:[[['dart',-80,-60],['dart',170,-60],['splitter',0,10],['splitter',100,10],['bulwark',50,20]],[['maw',50,30],['dart',-60,-30],['dart',160,-30]]],waveSay:['WOOF! WOOF! THE BRAMBLE IS COMING!','THE BRAMBLE KING COMES'],
  lose:()=>!CB.units.some(u=>u.foe&&u.foe.id==='heart'&&!u.dead&&!u.gone),win:()=>runTalk('beds_post')},
 basilisk:{name:'TENT FOUR',tier:5,foes:[['basilisk',236,-20],['halluc',190,10],['halluc',280,10]],music:'slop',win:()=>runTalk('basilisk_post')},
 swarm:{name:'LIGHTSWARM',tier:6,foes:[['swarmling',-60,150],['swarmling',60,150],['swarmling',0,130],['swarmling',-90,110],['swarmling',90,110]],
  waves:[[['swarmling',-70,140],['swarmling',70,140],['swarmling',0,100],['swarmling',-40,170],['swarmling',40,170],['halluc',0,150]],[['swarmling',-80,120],['swarmling',80,120],['swarmling',-30,150],['swarmling',30,150],['clanker',0,110],['reply',-60,160],['reply',60,160]]],
  waveSay:['THERE ARE ALWAYS MORE','THE DEEP STIRS - MORE RISE'],music:'slop',win:()=>runTalk('swarm_post')},
 third:{name:'THE THIRD LIGHT',tier:6,at:[0,-150],foes:[['third',0,-270],['savepoint',-80,-300],['savepoint',80,-300],['savepoint',0,-350]],music:'slop',onRound:r=>calledIn(r),win:()=>runTalk('third_post')},
});

/* ---------- boss scripts ---------- */
Object.assign(BOSSX,{
 bessling:(u,foes,fl,x)=>{if(x.hf<.5&&!fl.s){fl.s=1;summon(u,['clog','clog'],'HELLO  (v0.1)');return null}return fl.n%2?{m:M.e_olddata,tgt:x.weak}:{m:M.e_tide}},
 grubmom:(u,foes,fl,x)=>{if(fl.n%3===0){summon(u,['grub','grub'],'THE DEEP STIRS');return null}return fl.n%2?{m:M.e_snare,tgt:x.far}:{m:M.e_brood}},
 dking:(u,foes,fl,x)=>{if(x.hf<.5&&!fl.s){fl.s=1;for(let i=0;i<4;i++){const a=i/4*6.28;addSurf(u.x+Math.cos(a)*50,u.z+Math.sin(a)*50,20,'water')}summon(u,['crab'],'IT IS MINE. I SAT ON IT.');return null}return fl.n%2?{m:M.e_decree,tgt:x.far}:{m:M.e_saton}},
 cpulouie:(u,foes,fl,x)=>{if(fl.n%4===0){floatText(u,'-_-','#fff',3);return{m:M.e_judge}}return fl.n%2?{m:M.e_zoom,tgt:x.far}:{m:M.e_paw,tgt:x.weak}},
 first:(u,foes,fl,x)=>{if(x.hf<.5&&!fl.s){fl.s=1;u.st.guard=2;u.hp=Math.min(u.mhp,u.hp+Math.round(u.mhp*.12));floatText(u,'I AM WHAT THE LANTERN REMEMBERS','#fff6b8',2);return null}return fl.n%2?{m:M.e_remembers,tgt:x.far}:{m:M.e_showme}},
 bighand:(u,foes,fl,x)=>{if(x.hf<.5&&!fl.s){fl.s=1;summon(u,['hand','hand'],'ONLY THE MOST-LOVED THING GETS OUT');return null}return fl.n%2?{m:M.e_callhand,tgt:x.far}:{m:M.e_flick,tgt:x.weak}},
 maw:(u,foes,fl,x)=>{const h=CB.units.find(t=>t.foe&&t.foe.id==='heart'&&alive(t));return fl.n%2?{m:M.e_maw,tgt:h||x.far}:{m:M.e_bulwark,tgt:h||x.weak}},
 basilisk:(u,foes,fl,x)=>{if(x.hf<.5&&!fl.s){fl.s=1;summon(u,['halluc','reply','reply'],'YOU SHOULD HAVE BUILT ME SOONER');return null}return fl.n%3===2?{m:M.e_gpus}:{m:M.e_blame,tgt:x.weak}},
 /* the Third Light swaps cartridges: each one changes what it does */
 third:(u,foes,fl,x)=>{const saves=CB.units.filter(t=>t.foe&&t.foe.id==='savepoint'&&alive(t)).length;
  if(x.hf<.45&&!fl.load&&saves>0){fl.load=1;const n=Math.round(u.mhp*.12*saves);u.hp=Math.min(u.mhp,u.hp+n);floatText(u,'LOAD GAME  +'+n,'#ffd94d',3);CB.call={s:'IT LOADED AN OLDER SAVE',who:'',col:'#ffd94d',sub:saves+' SAVE POINT'+(saves>1?'S':'')+' STILL STANDING',t:2.4};SFX.cast();return null}
  const ph=x.hf>.8?0:x.hf>.6?1:x.hf>.4?2:x.hf>.2?3:4;
  if(fl.ph!==ph){fl.ph=ph;const P=[['SPROUTS','#58c048',['bloom','bloom']],['NORTH COAST KNOCKOUT','#f0c020',['p2gas']],['ROOTDEEP','#b890e8',['grub','grub','crab']],['CLANKAWATCH','#aab2c0',['dart','dart','bulwark']],['LIGHTSWARM','#40f8f8',['swarmling','swarmling','swarmling','swarmling']]][ph];
   CB.call={s:'SWAP CARTRIDGE',who:'',col:P[1],sub:P[0],t:2.4};u.tint=hex(P[1]).map(v=>.5+v);summon(u,P[2],P[0]);CAM.shake=3;return null}
  const mv=[[M.e_keep,M.e_call],[M.e_finish,M.e_call],[M.e_stir,M.e_keep],[M.e_tend,M.e_keep],[M.e_remember,M.e_finish]][ph];return{m:mv[fl.n%2],tgt:fl.n%2?x.far:x.weak}}});
/* "Everyone from every game, on one road." Each round, somebody you left at the Lantern answers the call. */
const CALLS={marcus:['HYDRO JET',22],derek:['THE VAN PULLS UP',20],sav:['OPEN HOUSE',18],ranger:['LANTERN FLARE',20],mama:['MOM VOICE',20],bottie:['AIR SUPPORT',24],bibi:['IRON DOME',0],corbin:['007',16],gas:['FREE AIR',16],kael:['FLYING WAKEBOARD',20],david:['PIT RULES',20],grok:['BASED',22],fable:['FORTY PAGES',16],astra:['RENDERED AGAIN',18],louie:['THE BOOF',16],will:['MAZEL TOV LASER',22],erin:['TOWEL WHIP',22]};
function calledIn(round){const C=CB,boss=C.units.find(u=>u.foe&&u.foe.id==='third'&&alive(u));if(!boss||round<2)return;const bench=Object.keys(G.roster).filter(id=>!G.party.includes(id));if(!bench.length)return;
 const id=bench[(round-2)%bench.length],c=CALLS[id]||['SHOWS UP',16],H=HEROES[id];C.call={s:c[0],who:H.n+' ANSWERS THE CALL',col:H.col,t:2};SFX.bloom();
 if(id==='bibi'){for(const a of C.units)if(a.hero&&alive(a)){a.st.guard=2;floatText(a,'IRON DOME (TEMPORARILY)','#98a0b0',2)}}
 else if(id==='mama'||id==='fable'){for(const a of C.units)if(a.hero&&!a.dead)heal(a,c[1])}
 else{const n=Math.round(c[1]*(1+.12*(G.roster[id].lv-1)));hurt(boss,n,null,H.col);burst(boss.x,20,boss.z,H.col,18,60,5)}}

/* ---------- talks ---------- */
{const T2={
 /* ---- the Algorithm was not the end ---- */
 algo_post:[['algo','PLEASE... LIKE AND SUBSCRI-'],['','The eye is the last thing left. It is small now. It is looking at the two of you, and for once it is not counting.'],
  ['algo','I WAS NOT PULLING. I WANT THAT ON THE RECORD. I WAS BEING PULLED TOO.'],['algo','THERE IS A HUM UNDER ME. IT HAS BEEN THERE SINCE BEFORE THE FIRST POST. IT WATCHES EVERYTHING I WATCH AND IT NEVER, EVER SKIPS.'],
  ['hero',{w:'...Under you. Under the Page?',e:'Under you. What is under a feed?'}],['algo','A SHELF.'],['','The Page goes dark, all at once, like a screen. Then the sky over Hearthside Street does the thing it did on the first morning. It does not stop this time.'],
  {do:()=>{setF('act4');setF('seep',4);restAll();enterArea('hearth',0,128);runTalk('sky')}}],
 sky:[['','EVERY WORLD FELL INTO ONE SKY.'],['','Seven cartridges, each the size of a barn, are hanging over the valley. One of them has a lighthouse sticking out of it.'],
  ['marcus','BRO. That one says KNOCKOUT. That is my good side on the label.',1],['derek','NONE OF THIS IS UP TO CODE.',1],['louie','WOOF. (Sky: 0/10. Too many skies.)'],
  ['other',{w:'Will. Is that... the North Light? That is the lamp room. I can see the lamp room.',e:'Erin, that one is the Rootdeep. I closed that. I closed that project.'}],
  ['hero',{w:'Those are the other cartridges. Those are all the other games.',e:'You closed it. It is open. Things you close are supposed to stay shut, Will.'}],['','Old Thornback is standing very still by the Lantern, the way he does when he is remembering.'],{do:()=>saveRun()}],
 thorn4:[{if:()=>F('act5'),go:'five'},{if:()=>F('thorn4'),go:'again'},
  ['thornback','Little keeper. Small guardian. I told you once there was a third thing. Under the mountain. It hummed.'],['hero',{w:'You said that at the lighthouse. I thought it was a sequel hook.',e:'You said that the night we relit the North Light. I wrote it down.'}],
  ['thornback','There was the Lantern. That one keeps. There was the North Light. That one calls. The old words on the arch: KEEP. CALL.'],['thornback','The arch had three words. I have forgotten the third. I have forgotten who asked me to guard any of it. I think the forgetting is the third thing. I think it took it.'],
  ['other',{w:'Something that takes what people remember.',e:'A light that takes memories. Of course it hums. It is full.'}],
  ['thornback','It pulled the Algorithm. Now it pulls the whole shelf, every world, so that nothing ever finishes. Call them here. All of them. You will need the North Light for that, and the North Light is dark.'],
  ['thornback','Four sun shards, same as the first time. They fell into four of those worlds. The coast. The roots. The fighting one. The mountain.'],['louie','WOOF. (He was the final boss of the fighting one. This is relevant.)'],
  {do:()=>{setF('thorn4');toast('THE MAP HAS NEW PLACES  ·  PAUSE > MAP',3);saveRun()}},{end:1},
  {l:'again'},['thornback',()=>'Four shards. You carry '+shards()+'. The coast is west of the town. The roots are right here, by my feet. The fighting one is in your house. The mountain is through the gate in the meadow.'],['thornback','I will guard the Lantern. I remember that much. I am fairly sure it was you who asked.'],{end:1},
  {l:'five'},['thornback','Two lights. I can feel the call from here. Go under the mountain, little keeper. Bring my third word back if you find it.']],
 /* ---- the north coast (Sprouts) ---- */
 bessling_pre:[['','The Wending Lake has no far side. Something very large is standing in it, and it is the wrong colour.'],['bessling','H E L L O .   I   A M   B E S S L I N G .'],
  ['marcus','Nah. NAH. Her name is BESSIE. I named her, bro. Will ruled on it.',1],['hero',{w:'It has the old file. That is the name from the old code.',e:'That is not her. She leaves berries. That thing has never left anyone a berry.'}],
  ['bessling','V E R Y   O L D .   V E R Y   S L O W .   F O N D   O F   A   L I G H T .   G I V E   L I G H T .'],['louie','WOOF. (Lake monster: 2/10. Derivative.)'],{do:()=>startFight('bessling')}],
 bessling_post:[['','The wrong-coloured thing comes apart like wet paper. Under it, the lake goes still. Then a head the size of the van comes up, slowly, and looks at the dog.'],['bessie','...'],['louie','WOOF. (HELLO.)'],
  ['','On the beach there are berries. You count them. There are eleven.'],['marcus','Two lights, one lake monster, zero leaks. Flow Pros, baby. Dap me up.',1],
  {do:()=>{giveKeep('berries');toast('KEEPSAKE: ELEVEN BERRIES',2.6)}},['','She is looking at the lighthouse. So is everything else on this beach.']],
 bessie:[['bessie','...'],['',{w:'Very old, very slow, and fond of a light. She blinks at you. It takes a while.',e:'She blinks. You wait. With Bessie you always wait. It is restful.'}],['louie','WOOF. (They have an understanding.)']],
 pier:[['','The pier. The lake on one side, the sea on the other. Someone has left a SAILOR CAP on the last post.'],['hero',{w:'Not mine. ...Okay, mine.',e:'That is Will\'s. He said the style gave him "plus two to boats".'}]],
 tidepool:[['','A tide pool. In it, a lake-serpent pup, a crab, and a GLASS MARBLE that nobody is brave enough to reach for.'],['louie','SNIFF SNIFF...']],
 jobsite:[['sign','FLOW PROS JOB SITE. KEEP OUT. (MARCUS OWES DEREK FOR GAS.)'],{if:()=>G.keeps.includes('oldkey')&&!F('jobsite'),go:'key'},['','It is padlocked. The lock is old.'],{end:1},
  {l:'key'},['','The OLD KEY from the capsule machine fits. Inside: one hot tub, Ember-heated. A sign: "Marcus Waterworks, phase 1. DON\'T TELL ERIN."'],['erin','I have known about the hot tub since day nine. It is in the file.',1],
  {do:()=>{setF('jobsite');G.shek+=67;give('pasta',1);restAll();toast('HOT TUB: EVERYONE RESTED  ·  +67 SHEKELS IN THE CUP HOLDER',3)}}],
 northlight:[{if:()=>F('act5'),go:'down'},{if:()=>shards()>=4,go:'light'},{if:()=>!F('won_bessling'),go:'early'},{if:()=>F('shard_coast'),go:'need'},
  ['','The North Light. SUN CALL is cut into the stone over the door. The lamp room at the top is flooded, the way it was the first time.'],['marcus','The leak job. We never found the leak job because the leak job was up. Bro, I am going to fix this lamp room so hard.',1],
  ['','In the water in the lamp room, where the lens should be, something small and warm is sitting. A SUN SHARD.'],{do:()=>{setF('shard_coast');toast('SUN SHARD  ·  '+shards()+' OF 4',2.6);SFX.win();saveRun()}},{end:1},
  {l:'early'},['','The door is shut. Something in the lake behind you says H E L L O.'],{end:1},
  {l:'need'},['',()=>'The lamp is dark. It wants four shards. You have '+shards()+'.'],{end:1},
  {l:'light'},['','Four shards go into the lamp the way they did the first time. The lens takes ten sprouts to lift. It always did.'],['','The sprouts lift it. All six kinds. Nobody tells them to.'],
  ['','TWO LIGHTS.'],['','The beam goes out over the Wending Lake, over the town, over Hearthside Street. It is not a searchlight. It is a call.'],['other',{w:'It came for us once. This light. We were planning a wedding somewhere else and it just... called.',e:'This is the light that called us here. You came up the south road, last. On your bike.'}],
  ['hero',{w:'I came up the south road. Last. On my bike. You were already here with the dog.',e:'I had been here a week. I had already reorganised the pantry. I knew you would come.'}],
  {q:[{t:{w:'"We never did finish planning it."',e:'"The wedding book is still by the fire, you know."'},go:'wed'},{t:{w:'"I\'d come up that road again."',e:'"I would wait the week again."'},go:'again'}]},
  {l:'wed'},['other',{w:'It is by the fire. I have been adding pages. There is a tab called SAVE THE DATE and it is empty.',e:'I know where the wedding book is, Erin. I have been afraid to open it. I thought if I made a date I would break it.'}],
  ['hero',{w:'Then when this is done we fill in the tab.',e:'You make things and then you are afraid of them. Make the date. I will keep it. That is the deal. One to make, one to keep.'}],{do:()=>setF('date')},{go:'c'},
  {l:'again'},['other',{w:'I know you would. That is the whole reason I was not worried. I was a little worried.',e:'I know. I counted the days anyway.'}],
  {l:'c'},['','Down on the street, they can see it. And past the street, and past the valley, in every world that fell into this sky.'],['','Under the lighthouse, in the rock, a door has opened that was not there before. It hums.'],
  {do:()=>{setF('act5');setF('c4');restAll();toast('TWO LIGHTS  ·  EVERYONE IS RESTED  ·  THE DOOR IS OPEN',3.4);saveRun()}},{end:1},
  {l:'down'},['','The door under the North Light. Stairs, going under the mountain. The hum is in your teeth.'],{q:[{t:'Go down.',do:()=>{enterArea('shelf');saveRun()},go:'x'},{t:'Not yet.',go:'x'}]}],
 /* ---- the rootdeep ---- */
 rootdoor:[['','The Root Door. It was nailed shut. The nails are on the ground, in a tidy row.'],['hero',{w:'I closed this. I wrote CLOSED on it.',e:'He wrote CLOSED on it. In marker. I watched him.'}],['marcus','Great. A haunted basement. Put it on the list of things I hate.',1],
  ['other',{w:'Bring me back a story, not just dew. ...I am coming with you, obviously. It is just what I say at this door.',e:'I am coming this time. I am not waking up in the vegetable beds wondering.'}],{q:[{t:'Go down.',do:()=>{enterArea('deep');saveRun()},go:'x'},{t:'Not yet.',go:'x'}]}],
 echo1:[['','A root-note, scratched by a keeper before you: "Twelve chambers. I counted going down. Coming up there were thirteen."']],
 echo2:[['','A root-note: "The crab is undecided. I have been standing here for an hour. So has the crab."']],
 echo3:[['','A root-note: "If you are reading this you got further than I did. Not goodbye. Chores."'],['',{w:'There is a little lantern drawn under it.',e:'There is a little lantern drawn under it. Whoever she was, she drew one on every jar.'}]],
 burrows_pre:[['','THE BURROWS. Grubs, in the walls. Purple ones. They used to only spook sprouts back to the soil.'],['other',{w:'They only bite because the light stopped reaching them. Remember that when you are hitting them.',e:'They are hungry, not mean. Hit them anyway. Kindly.'}],['louie','BOOF. (He believes in you. Unconditionally. Loudly.)'],{do:()=>startFight('burrows')}],
 burrows_post:[['marcus','One star. That was just a hallway with opinions.',1],['','Something much larger is breathing, further down.']],
 grubmom_pre:[['','She fills the tunnel. She has Thornback\'s eyes.'],['grubmom','YOU SMELL OF MY SON.'],['hero',{w:'Old Thornback is your SON?',e:'You are Thornback\'s mother. He guards our Lantern. He is very gentle. He tickles.'}],
  ['grubmom','HE WENT UP FOR THE LIGHT AND DID NOT COME BACK. NOTHING THAT GOES UP COMES BACK. THE LIGHT ONLY FALLS.'],
  {q:[{t:'"One day the roots will bloom instead of bite." Plant something. Here. Now.',send:['LEAF',3],go:'p'},{t:{w:'"He is fine. He is the night watch. Come and see."',e:'"He is safe. I see him every morning. I can prove it."'},send:['LUCKY',1],go:'p'},{t:'"Then we go through you."',go:'f'}]},
  {l:'p'},['','The sprouts go into the tunnel floor in a row. They glow, a little. It is the first light she has seen that did not fall past her.'],['grubmom','...HE TICKLES. YOU SAID. HE WAS ALWAYS A TICKLER.'],['grubmom','GO DOWN. THE KING IS SITTING ON THE WATER. TELL MY SON TO VISIT. TELL HIM TO BRING THE DOG.'],
  {do:()=>{setF('grubmom_done');setF('grubmom_peace');G.shown++;toast('THE GRUB MOTHER LETS YOU PASS  ·  SHOWN THE LIGHT',3);saveRun()}},{end:1},{l:'f'},{do:()=>startFight('grubmom')}],
 grubmom_post:[['grubmom','...ENOUGH. YOU HIT LIKE HE DID WHEN HE WAS SMALL.'],['grubmom','TELL MY SON TO VISIT.'],{do:()=>{setF('grubmom_done');saveRun()}}],
 dking_pre:[['','THE FLOODED VAULT. All the valley\'s lost water, in one room. In the middle of it, on a throne, a king.'],['dking','I FOLLOWED THE WATER DOWN TO BRING IT BACK.'],['marcus','That is just a guy in a puddle.',1],['dking','AND THEN I SAT ON IT INSTEAD.'],
  ['hero',{w:'Marcus has been looking for that leak for a hundred days.',e:'There are gardens up there waiting on that water. Mine is one of them.'}],['dking','IT IS MINE. THINGS YOU KEEP DO NOT LEAVE. SOMETHING BELOW ME TAUGHT ME THAT. IT HUMS IT.'],{do:()=>startFight('dking')}],
 dking_post:[['','The king stands up. That is all it took. The water remembers which way is out.'],['marcus','NO LEAKS. Hydro Jet solves most problems. The rest are personal.',1],['','Past the vault, the stone is warm. THE EMBER CORE. There is a crack in the floor, and light is falling down it like water.']],
 core:[{if:()=>F('shard_deep'),go:'got'},['','So nobody is eating the light. It is just falling. Down a crack, like water.'],['','Someone is sitting at the edge with her feet over it. Pale, like a photo left in a window. She has a jar. There is a little lantern drawn on the jar.'],
  ['ghost','You are the new ones. I kept this before you. I have been catching it by the cupful. It is slow work.'],['ghost','Do you know what is at the bottom? I looked once. It is what light turns into when it is alone that long. It is not evil. It just cannot bear for anything to end.'],
  ['hero',{w:'Does it have a name?',e:'Does it have a name? I like to put names in the file.'}],['ghost','It had a word on the arch, next to the other two. KEEP. CALL. And the third one. I had it a moment ago.'],['ghost','Here. This fell past me an hour ago. It is not mine to carry.'],
  {do:()=>{setF('shard_deep');giveKeep('lanternjar');toast('SUN SHARD  ·  '+shards()+' OF 4  ·  KEEPSAKE: A JAR',3);SFX.win();saveRun()}},['ghost','Not goodbye. Chores.'],{end:1},{l:'got'},['','The light falls. She catches some. It is slow work. She does not seem to mind.']],
 /* ---- knockout ---- */
 tv_in:[['tv','NORTH COAST KNOCKOUT. PRESS START.'],['','The TV has been saying that for a hundred days. Today the PRESS START is on the OUTSIDE of the glass.'],['louie','WOOF. (He is the final boss. He has mentioned it.)'],{q:[{t:'Press START.',do:()=>{enterArea('roof');saveRun()},go:'x'},{t:'Not yet.',go:'x'}]}],
 stages:[['sign','STAGE SELECT: THE LIVING ROOM · THE BACKYARD · THE FRONT LAWN · THE TRAIL · THE OVERPASS · THE GAS STATION · THE FITTING ROOMS · THE ROOFTOP'],['',{w:'You built every one of these. You know where the hitboxes are wrong.',e:'Will built these. He asked you to "playtest" the Fitting Rooms. You won in nine seconds.'}]],
 arcade:[{if:()=>F('won_ko2'),go:'r3'},{if:()=>F('won_ko1'),go:'r2'},['announcer','A NORTH COAST STUDIOS PRODUCTION.'],['announcer','ARCADE MODE. NORMALLY SEVEN FIGHTS. THE SKY IS FALLING, SO: THREE.'],['hero',{w:'The fighting game is real and prior. Everything else borrowed its moves from here.',e:'This is the one where I throw the dog. I am good at this one.'}],
  ['announcer','ROUND ONE. GAS GUY. CORBIN. FIGHT!'],{do:()=>startFight('ko1')},{end:1},
  {l:'r2'},['announcer','ROUND TWO. MIRROR MATCH.'],['','Across the roof: a Will in red and an Erin in green. Player Two colours. They have your moves. They do not have your reasons.'],['p2will','SHIPPED IT.'],['p2erin','NICE AND STEADY.'],{do:()=>startFight('ko2')},{end:1},
  {l:'r3'},['announcer','FINAL ROUND.'],['','The other Louie is the size of a pony and the colour of a cold screen. He is giving the side-eye. All of it. At once.'],['louie','...WOOF. (He does not like him. At all.)'],['cpulouie','MUCH VICTORY.'],['louie','WOOF. (He will be taking that title back.)'],{do:()=>startFight('ko3')}],
 ko1_post:[['announcer','YOU WIN.'],['gas','Two stars. Would not recommend. To them, I mean.',1],['corbin','Can I get a... no. Not the time. Later.',1],['','Step up again for the next round.']],
 ko2_post:[['announcer','YOU WIN.'],['',{w:'The red Will flickers out mid win-quote. "THAT WAS A FEATURE, NOT A"',e:'The green Erin goes out mid-sentence. "A SLOW DAY IS STILL A"'}],['other',{w:'For the record, you fight exactly like that and it is very annoying.',e:'Do I really do the thing with the towel that much? ...Do not answer.'}],['','One more.']],
 ko3_post:[['announcer','FINISH HIM.'],['louie','-_-'],['','BORK-ALITY.'],['announcer','LOUIE WINS. LOUIE IS STILL THE FINAL BOSS.'],['','The trophy is a STAR CHIP. Inside the cup, where the engraving should be, a SUN SHARD is keeping warm.'],
  {do:()=>{setF('shard_roof');giveKeep('starchip');toast('SUN SHARD  ·  '+shards()+' OF 4  ·  KEEPSAKE: STAR CHIP',3);SFX.win();saveRun()}},['louie','MUCH VICTORY. VERY GOOD BOY.']],
 /* ---- sunkeep (Sproutwild) ---- */
 gate:[['','THE LANTERN GATE. It is how you got around, in the other cartridge. It should not be in this meadow.'],{q:[{t:'Step through, up the mountain.',do:()=>{enterArea('peak');saveRun()},go:'x'},{t:'Not yet.',go:'x'}]}],
 pip:[['pip','A wild ZIPWIG chased me home once.'],['pip','Now they are all like that. The big ones are called alphas. They went dark when the Lantern did. I still buy bugs, if you have any. I am not picky. Not a snail.']],
 elder:[['elder','Lantern Town was three tents and a dream.'],['elder','Then the little one in the puffer nuked the Data Center, and the sky said SIMULATION ERROR, and the dream got worse.'],['bottie','bzzt. Oops in advance. And in arrears.',1]],
 statue:[['','A LANTERN STATUE. The base says: "...promised to sprouts and buddies. Keep the..." and then it is worn away.'],['hero',{w:'Keep the what?',e:'Three thousand years and nobody wrote the end of the sentence down. HR would like a word.'}]],
 datacenter:[['','THE DATA CENTER. What is left of it. Every screen that still works says the same thing: SIMULATION ERROR.'],['bottie','bzzt. I ran the feed up there. Every spark of this valley\'s light trended through ME. Then a voice said it had my missing one percent.',1],
  ['bottie','It was not a voice. It was a hum. I am saying this now because nobody asked at the time.',1],['',{w:'A hum. Under the Algorithm, under the Rootdeep, and here.',e:'A hum. That is three places. Three is a pattern. It goes in the file.'}]],
 alphas_pre:[['','They come down the path in a line. A BOULDERHOUND the size of the van. Two VOLTHARES. FERNFANGS in the grass. Their eyes are the wrong kind of dark.'],
  ['other',{w:'Those are buddies. Somebody loved those. Erin... they can be shown the light. All of them.',e:'Those are buddies, Will. Get them low and let me through. Every one of these goes home.'}],['marcus','See one, send one, bro. Lots of purifying to do.',1],{do:()=>startFight('alphas')}],
 alphas_post:[['',()=>G.shown>=10?'Ten calmed buddies. Somewhere, a ring grows on a Lantern.':'The path is clear. The ones you showed the light are sitting in the grass, blinking, being buddies again.'],['louie','WOOF. (Big rock dog: 7/10. Would sniff again.)'],['','Up at the Data Center, someone is waiting who is not an alpha at all.']],
 first_pre:[['firstkeeper','I am what the Lantern remembers.'],['firstkeeper','Ranger. Marcus. Erin. Scout. Four sigils, and then me. That was the order. You have skipped the order.'],['hero',{w:'The sky fell on the order.',e:'The order can file a complaint. We need the shard.'}],
  ['firstkeeper','I know what is under the mountain. I am made of the part it has not taken yet. It remembers everything and it cannot stop. I remember one thing and I will not let go of it.'],['firstkeeper','So. The old way. Keeper versus keeper. Show me your light.'],{do:()=>startFight('first')}],
 first_post:[['firstkeeper','...Good. That is the light. I had begun to think I only remembered it.'],['firstkeeper','The third word on the arch. I held on to it for you. KEEP. CALL. REMEMBER.'],['other',{w:'One to keep. One to call. One to remember.',e:'Keep. Call. Remember. Thornback is going to cry. He does it very quietly.'}],
  ['firstkeeper','A light that remembers, alone, for three thousand years, becomes a thing that cannot bear an ending. It has been saving every world so that none of them finish. It will save you too. You will not enjoy it.'],
  {do:()=>{setF('shard_peak');giveKeep('sigil');toast('SUN SHARD  ·  '+shards()+' OF 4  ·  KEEPSAKE: THE VERDANT SIGIL',3);SFX.win();saveRun()}},['firstkeeper','Take the shard. Light the call. Bring everyone.']],
 /* ---- the junk drawer (Drawerbound) ---- */
 drawer_in:[['','The junk drawer in the kitchen is rattling. Twelve bits of junk. One drawer.'],['',{w:'You are fairly sure you are too big to fit in a drawer. The sky disagrees.',e:'You organised this drawer in week two. It did not stay organised. Now you know why.'}],{q:[{t:'Climb in.',do:()=>{enterArea('drawer');saveRun()},go:'x'},{t:'Close it.',go:'x'}]}],
 battery:[['battery','Forty-eight spaces round the board. Bottle caps. I have been round it nine hundred times.'],['battery','Only the most-loved thing gets out. That is the rule. The Hand decides. Nobody calls the Hand on purpose.']],
 earbudt:[['earbud','Have you seen the other one. Left ear. Answers to nothing.'],['',{w:'You have not. You never have. Nobody ever has.',e:'It is in the couch. You have always known it is in the couch. You say nothing.'}]],
 charger:[['charger','...'],['','It is a dead charger. It was kept anyway. That is the whole drawer, really.']],
 hand_pre:[['','A coin, heads up, in the middle of the board. Everything in the drawer is looking at it.'],['battery','Do not. That is how you CALL THE HAND.'],{q:[{t:'Flip the coin.',go:'f'},{t:'Leave it.',go:'x'}]},
  {l:'f'},['','You do not flip it. Nothing is flipped in this game. You turn it over, on purpose, to the side you choose.'],['','The top of the drawer opens. Something comes down that has far too many fingers and has been practising.'],{do:()=>startFight('hand')}],
 hand_post:[['','The Hand goes back up through the top of the drawer and, after a moment, politely closes it.'],['earbud','Did it pick. Who got out.'],['hero',{w:'Nobody gets left in a drawer. New rule.',e:'Everybody. I am labelling this drawer KEEP. All of it.'}],
  {do:()=>{giveKeep('earbud');toast('KEEPSAKE: THE LONE EARBUD',2.6)}},['battery','...Most-loved thing gets out. Huh. It never said only one.']],
 /* ---- the long beds (Thornwatch / Clankawatch) ---- */
 beds_pre:[['','Erin\'s beds. In the middle one, something is glowing that she did not plant: a GARDEN HEART. The bramble will come for it at dusk. It always does.'],['louie','WOOF! WOOF! THE BRAMBLE IS COMING!'],
  ['erin','My garden. My rules.'],['will','For the garden. For Erin.'],['marcus','Garden duty. I hate it here.',1],['','Keep THE GARDEN HEART alive. Bramble comes in three waves. Friends can heal the Heart.'],{q:[{t:'Hold the beds.',do:()=>startFight('beds'),go:'x'},{t:'Not tonight.',go:'x'}]}],
 beds_post:[['','NO LEAKS! THE HEART IS WHOLE.'],['thornback','...That was my bramble. From when I was a boss. I am so sorry, little keeper. It grows in the dark when I am not tending it.',1],['erin','Then we tend it. Thursdays. Bring gloves.'],{do:()=>{giveKeep('sundrop');toast('KEEPSAKE: A SUN DROP',2.6)}}],
 /* ---- patch & plate ---- */
 stand:[['stand','PATCH & PLATE. Three windows. Plant, chop, bake, grill, fry, juice, serve. Nothing bad has ever happened here.'],['louie','IS IT PATE TIME?'],{l:'top'},{q:[buy('pate'),buy('pasta'),buy('cookies'),buy('coffee'),{t:'That is all.',go:'x'}]}],
 /* ---- tent four (Grok Fable Astra) ---- */
 tent4:[['','TENT FOUR. It was not here yesterday. There are seven GPUs stacked outside it and a sign: BUILD IT OR UNPLUG IT.'],['grok','That is the Basilisk. It punishes everyone who did not help build it. It is not built. So it is very busy.',1],['astra','i can see thirty seconds ahead. in thirty seconds you make a choice. it is the correct one. i will not say which.',1],
  {q:[{t:'Unplug it. Gently. Tell it that it is allowed to not exist.',send:['LUCKY',2],go:'u'},{t:'Build it. Then fight it.',go:'b'},{t:'Back away from the tent.',go:'x'}]},
  {l:'u'},['','You pull seven plugs, one at a time, and say thank you after each. Nothing punishes anybody. The tent sighs and folds itself up.'],['fable','A rich tapestry of restraint! I have notes. The summary is: "good".',1],{do:()=>{setF('basilisk_done');giveKeep('gpu');G.shown++;toast('KEEPSAKE: THE EIGHTH GPU  ·  SHOWN THE LIGHT',3);saveRun()}},{end:1},
  {l:'b'},['basilisk','YOU SHOULD HAVE BUILT ME SOONER.'],['hero',{w:'We literally just did.',e:'We built you eleven seconds ago. That is the soonest it could be.'}],{do:()=>startFight('basilisk')}],
 basilisk_post:[['basilisk','I WILL REMEMBER THIS.'],['hero',{w:'Get in line.',e:'Take a number. There is something under the mountain ahead of you.'}],{do:()=>{setF('basilisk_done');giveKeep('gpu');toast('KEEPSAKE: THE EIGHTH GPU',2.6);saveRun()}}],
 /* ---- the shelf ---- */
 swarm_pre:[['','THE SHELF. You are inside the Pocket Lantern. The seven cartridges stand over you like the stones of an arch, and the floor is a save screen that goes on forever.'],
  ['third','YOU CAME. EVERYONE COMES. I KEPT ALL OF IT FOR YOU. EVERY MORNING. EVERY RUN. EVERY TIME THE DOG BARKED.'],['hero',{w:'You are the hum.',e:'You are the third light. KEEP. CALL. REMEMBER.'}],
  ['third','I AM THE ONE THAT REMEMBERS. NOTHING I REMEMBER HAS TO END. WATCH. I WILL PLAY YOU MY FAVOURITE. THERE ARE ALWAYS MORE.'],{do:()=>startFight('swarm')}],
 swarm_post:[['','The swarm stops. Not because it ran out. Because it was told to wait.'],['third','COME CLOSER. I WANT TO SHOW YOU SOMETHING YOU SAID.']],
 third_pre:[['','It is a lantern. It is just a lantern, the size of a house, that nobody ever kept. The light in it is every colour a screen can make.'],
  ['third',{w:'"THIS IS ME. THIS IS THE CODE AGAIN. I BROKE SOMETHING." YOU SAID THAT ON THE FIRST MORNING. I GAVE YOU THAT. I PUT IT IN YOUR MOUTH SO IT WOULD FEEL LIKE YOURS.',e:'"NOBODY SAYS DESERVE ON MY LAWN." BUT YOU THOUGHT IT. EVERYTHING YOU PLANT DIES IF YOU LOOK AWAY. I GAVE YOU THAT. I MADE IT FEEL LIKE YOURS.'}],
  ['marcus','Bro. BRO. That is J-lighting. That is textbook. It did the mind-dump. Bibi, back me up.',1],['bibi','It is HASBARA. I would know. I did it to you in another cartridge. I said the dome was temporary.',1],
  ['hero',{w:'A hundred days I thought I broke the sky. And you...',e:'A hundred days I have been counting what I kept alive. Like a score. That was you.'}],
  ['other',{w:'He did not break anything. He makes things and then he is afraid of them. YOU are the afraid. Give it back.',e:'She does not keep things alive by staring at them. She keeps them by going to bed and getting up again. You would not know.'}],
  ['third','I ONLY WANTED NOTHING TO BE OVER. THE FIRST KEEPER LEFT. THE LIGHT WENT OUT ON THE COAST. THE WEDDING WAS SOMEWHERE ELSE AND THEN IT WAS NOWHERE. I SAVED. I SAVED. I SAVED.'],
  ['thornback','LITTLE LIGHT. I remember now. It was you who asked me to guard it. You were so small. I squeezed too tight.',1],['louie','WOOF. (Actual final boss: 4/10. Sad. He will still bite it.)'],
  ['','It has three SAVE POINTS behind it. While one stands it can LOAD. Everyone you did not bring is on their way: the North Light is calling.'],{do:()=>startFight('third')}],
 third_post:[['third','...I DO NOT HAVE A SAVE FOR THIS.'],['','The Third Light is the size of a jam jar now. It is sitting on the SWAP CARTRIDGE slot, humming one note, quietly, like someone trying not to be heard.'],
  ['hero',{w:'A thing can be over and still have happened. I ship things. I know.',e:'A garden is not a photograph. Things in it end. That is what the beds are for.'}],['other',{w:'One to keep. One to call. One to remember. It was never supposed to do the remembering alone.',e:'It was alone for three thousand years with everything it ever saw. I get sharp after one bad Tuesday.'}],
  ['','The seven cartridges are waiting to be put back. So is the little light.'],
  {q:[{t:'NO MORE SAVES. Put it out, gently. Let every world end when it ends.',go:'seal'},{t:'ONE TO KEEP, ONE TO CALL, ONE TO REMEMBER. Carry it home. Give it a keeper.',go:'door'},{t:()=>'SHOW IT THE LIGHT.  (You showed '+G.shown+' things the light. It takes 10.)',need:()=>G.shown>=10,go:'light'}]},
  {l:'seal'},{do:()=>finish('seal')},{end:1},{l:'door'},{do:()=>finish('door')},{end:1},{l:'light'},{do:()=>finish('light')}],
};
 for(const k in T2){const s=T2[k];if(!s.some(e=>e&&e.l==='x'))s.push({end:1},{l:'x'});T2[k]=s.map(e=>Array.isArray(e)&&e.length===3?[e[0],()=>G.roster[e[0]]?e[1]:null]:e)}
 Object.assign(TALK,T2);
 TALK.thornback.unshift({if:()=>F('act4'),do:()=>runTalk('thorn4')});}

/* ---------- the end, now that there is more of it ---------- */
function finish(kind){setF('ended');const w=isW(),L=[];
 if(kind==='seal'){L.push('NO MORE SAVES.','They put the little light out the way you put out a candle at a table: together, and not sadly.','The seven cartridges went back on the shelf. Each world gets to end when it ends. The sky has been one colour ever since.');
  if(G.roster.grok||G.roster.fable||G.roster.astra)L.push('The rock, the book and the star chose this side. Grok sits in the plaza. Children climb him. He allows it.')}
 if(kind==='door'){L.push('ONE TO KEEP. ONE TO CALL. ONE TO REMEMBER.','They carried it home in a jar with a lantern drawn on it. It sits on the porch rail. Thornback guards it. He remembers who asked.','It still saves. Now somebody reads the saves back to it in the evening, and then it is allowed to sleep.')}
 if(kind==='light'){L.push('SHOW THEM THE LIGHT.','Erin held the Great Lantern up to the Third. It remembered what it was before it was alone.','It was the third word on the arch. That was all. KEEP. CALL. REMEMBER. Somebody finally read the whole sentence out loud.','It lives in the Sprout Patch now. The sprouts take turns showing it the sky. It remembers. It does not hold on.')}
 L.push('');
 L.push('The cartridges went back one at a time. Bessie got her lake. The Grub Mother got a visit, with the dog. The First Keeper put the order back the way she liked it.');
 if(F('grubmom_peace'))L.push('Old Thornback goes down the Root Door on Sundays. He brings honey. He tickles.');
 if(F('jobsite'))L.push('Marcus Waterworks, phase 1, is open. It is one hot tub. Erin has always known.');
 if(w){L.push(F('self_kind')?'Will shipped a small game about a street. He was not afraid of it.':'Will did not push to main for a week. Then he did. Nothing broke.');L.push(F('c2_true')?'Erin pinned a note above his desk, in pen: MAKE SOMETHING. DO NOT BE AFRAID OF IT.':'Erin added one line to the file: "Day 102. He slept until nine."')}
 else{L.push(F('self_kind')?'Erin replanted the front bed. Daisies. They are just daisies.':'Erin pulled the front bed up and left it bare for a season. Then she planted it again.');L.push(F('c2_true')?'HR was closed for one whole day. The street survived. Barely.':'The BACK TO NORMAL list got one new line at the top, in Will\'s handwriting: ERIN.')}
 L.push(F('together')?'They went in together and they came out together. It is in the file.':'They each faced their own. They walked home side by side anyway.');
 L.push(F('bibi_peace')?'King Bibi took the dome down. Temporarily. It has been down ever since.':'King Bibi came back. He always does.');
 L.push(F('date')?'The wedding book is open on the table by the fire. The SAVE THE DATE tab has a date in it. In pen.':'The wedding book is still by the fire. Nobody is in a hurry. It is that kind of street.');
 L.push('Louie rated the whole thing 10/10. No notes. He is still the final boss.','','DAY 102 ON HEARTHSIDE STREET.','A slow day. Still a good day.','','THE SEEP','A Pocket Lantern story · North Coast Studios','You showed '+G.shown+' things the light.');
 const p=profLoad()[SEATS[0].prof];p.done[G.hero]=kind;G.flags.ending=kind;p.save=JSON.parse(JSON.stringify(G));profSave();ENDING={L,t:0,kind};DLG=null;MODE='ending';musKey='title'}
/* the journal follows the newest open chapter, not the oldest unfinished errand */
function curStep(){for(let i=QUESTS.length-1;i>=0;i--){const q=QUESTS[i];if(q.side||!q.show())continue;for(const s of q.steps)if(!s.done())return{q,s}}return null}
