/* =====================================================================
   THE SEEP: one valley. Hearthside, the town, the meadow, the woods, the
   North Coast and Sunkeep are no longer separate maps: they are regions
   of one world you walk across, with three new stretches of country
   between them (the North Meadow, the South Road, the Zephyr Foothills).
   Houses, the Rootdeep, the Page, the rooftop, the drawer, the tunnels
   and the Hour Garden are still places you go INTO from it.
   Every script still speaks in its own region's coordinates; this file
   moves them to where the region sits.
   ===================================================================== */
const WSH=[105,135];
const RECT={hearth:[0,0,700,460],town:[-700,0,700,440],meadow:[700,0,700,460],woods:[700,-500,480,540],coast:[-1400,0,700,460],peak:[1240,-500,600,540],
 north:[-645,-500,2210,540],south:[-105,365,3290,270],foot:[1295,0,490,460]};
const O={};for(const id in RECT){RECT[id][0]+=WSH[0];RECT[id][1]+=WSH[1];O[id]=[RECT[id][0],RECT[id][1]]}
const FILL={north:1,south:1,foot:1},WW=3290,WD=1270;
const RNAME={hearth:'HEARTHSIDE STREET',town:'THE TOWN',meadow:'THE MEADOW',woods:'THE WOODS',coast:'THE NORTH COAST',peak:'SUNKEEP, UNDER ZEPHYR PEAK',north:'THE NORTH MEADOW',south:'THE SOUTH ROAD',foot:'THE ZEPHYR FOOTHILLS'};
const GATE={town:[()=>F('act2'),'THORNBACK: "THE STREET FIRST, LITTLE KEEPER."'],meadow:[()=>F('act2'),'THORNBACK: "THE STREET FIRST, LITTLE KEEPER."'],woods:[()=>F('act2'),'THORNBACK: "THE STREET FIRST, LITTLE KEEPER."'],north:[()=>F('act2'),'THORNBACK: "THE STREET FIRST, LITTLE KEEPER."'],south:[()=>F('act2'),'THORNBACK: "THE STREET FIRST, LITTLE KEEPER."'],foot:[()=>F('act2'),'THORNBACK: "THE STREET FIRST, LITTLE KEEPER."'],
 coast:[()=>F('act4'),'THE POND ROAD IS PADLOCKED. "FLOW PROS JOB SITE".'],peak:[()=>F('act4'),'THE MOUNTAIN ROAD IS LOST IN CLOUD. NOT YET.']};
function regionAt(x,z){for(const id in RECT){if(FILL[id])continue;const r=RECT[id];if(Math.abs(x-r[0])<=r[2]/2&&Math.abs(z-r[1])<=r[3]/2)return id}for(const id in FILL){const r=RECT[id];if(Math.abs(x-r[0])<=r[2]/2&&Math.abs(z-r[1])<=r[3]/2)return id}return'south'}
WP=(x,z)=>AREA&&AREA.id==='world'&&O[G.area]?[x+O[G.area][0],z+O[G.area][1]]:[x,z];

/* ---------- the new country ---------- */
Object.assign(NAMES,{camp:['THE OLD CAMP','#f0a040'],hollow:["THORNBACK'S HOLLOW",'#8a5a3a']});
AREAS.north=B=>{B.ground(2270,600,'#62b058','#70c064',28);
 /* the Crooked River, west to east, with three bridges */
 const br=[-760,-60,560];let x0=-1135;for(const bx of br.concat([1135])){const w=bx-18-x0;if(w>0){B.patch(x0+w/2,-60,w,34,'#3a86c8','#58a8e0',.15);B.solid(x0+w/2,-60,w,26)}x0=bx+18}
 for(const bx of br){B.box(bx,-60,34,3,44,'#8a6a40','#b08a58',1);B.box(bx-16,-60,2,8,44,'#5a4428','#7a5a38',1);B.box(bx+16,-60,2,8,44,'#5a4428','#7a5a38',1)}
 B.patch(-60,105,26,300,'#a89878','#b8a888');B.patch(560,105,26,300,'#a89878','#b8a888');B.patch(-760,105,26,300,'#a89878','#b8a888');B.patch(0,-150,1900,18,'#a89878','#b8a888');
 /* Lantern Field */
 for(let i=0;i<12;i++)B.lantern(560+((i%4)-1.5)*44+40,90+((i/4)|0)*44);B.bed(700,200,60,22,['#f8e060','#ffffff']);
 /* Sunny Orchard */
 for(let i=0;i<24;i++)B.tree(40+(i%6)*40,60+((i/6)|0)*42,2,1.1);
 /* Dew Pond */
 B.pond(-500,110,70,'#58a8e0');for(let i=0;i<7;i++){const a=i/7*6.283;B.rock(-500+Math.cos(a)*84,110+Math.sin(a)*66,1.2,'#8a8a98')}
 /* Thornback's Hollow */
 for(let i=0;i<9;i++){const a=i/9*5+1;B.rock(820+Math.cos(a)*46,-200+Math.sin(a)*40,2.6,'#6a5a48')}B.patch(820,-200,50,44,'#2a1c14','#3a2a1c',.2);
 /* North Meadow ruins */
 for(let i=0;i<8;i++){const a=i/8*6.283;B.pillar(-300+Math.cos(a)*70,-200+Math.sin(a)*50,'#b8b0a0',20+(i*13)%30)}B.patch(-300,-200,90,60,'#c8c0b0','#d8d0c0',.2);
 /* the old camp */
 B.b.rst();B.b.cyl(350,0,-196,16,0,18,4,'#c86030','#f0a040');B.b.cyl(410,0,-190,16,0,18,4,'#3d7be0','#88b8f8');B.round(350,-196,10);B.round(410,-190,10);B.rock(380,-160,.8,'#5a5660');
 /* Erin's first garden */
 B.bed(900,170,70,26,['#e03040','#f8e060','#ffffff']);B.bed(900,206,70,26,['#58c048','#f078c0']);B.fence(856,150,944,150,'#a88040');
 scatter(B,150,-1120,-290,1120,290,(x,z)=>Math.abs(z+60)<34||Math.abs(z+150)<16||Math.abs(x+60)<20&&z>-60||Math.abs(x-560)<20&&z>-60||Math.abs(x+760)<20&&z>-60||Math.hypot(x-560-40,z-150)<120||x>20&&x<260&&z>40&&z<200||Math.hypot(x+500,z-110)<100||Math.hypot(x-820,z+200)<70||Math.hypot(x+300,z+200)<90||Math.hypot(x-380,z+185)<60||Math.hypot(x-900,z-185)<70,[0,1,2],91);
 return{name:RNAME.north,w:2210,d:540,env:'day',music:'hearth',glows:[[380,8,-160,14,'#f0a040'],[600,30,130,80,'#ffd94d']],
  labels:[['LANTERN FIELD',600,34,130],['SUNNY ORCHARD',140,34,120],['DEW POND',-500,20,110],["THORNBACK'S HOLLOW",820,36,-200],['NORTH MEADOW RUINS',-300,50,-200],['THE OLD CAMP',380,30,-190],["ERIN'S GARDEN",900,24,180],['THE CROOKED RIVER',250,14,-60]],
  npcs:[{id:'w_n1a',model:'halluc',x:-300,z:-190,name:'',if:()=>!F('won_wild_n1')},{id:'w_n1b',model:'reply',x:-270,z:-215,name:'',if:()=>!F('won_wild_n1')},{id:'w_n2a',model:'meltree',x:140,z:130,name:'',r:9,if:()=>!F('won_wild_n2')},{id:'w_n3a',model:'clanker',x:-900,z:-130,name:'',if:()=>!F('won_wild_n3')}],
  things:[{x:380,z:-150,r:10,label:'REST',name:'THE OLD CAMP FIRE',go:()=>runTalk('camprest')},{x:820,z:-182,r:14,label:'ENTER',name:"THORNBACK'S HOLLOW",go:()=>runTalk('hollowdoor')},{x:900,z:140,r:8,label:'LOOK',name:"ERIN'S FIRST GARDEN",go:()=>runTalk('firstgarden')}],
  trigs:[{x:-300,z:-200,r:56,if:()=>!F('won_wild_n1'),go:()=>startFight('wild_n1')},{x:140,z:130,r:50,if:()=>!F('won_wild_n2'),go:()=>startFight('wild_n2')},{x:-900,z:-130,r:50,if:()=>!F('won_wild_n3'),go:()=>startFight('wild_n3')}],
  draw:t=>{sprite(380,8+Math.sin(t*9)*1.5,-160,7,hex('#f0a040'),.9,true)}}};
AREAS.south=B=>{B.ground(3350,330,'#6ab45a','#78c068',28);B.patch(0,20,3290,34,'#6a6a72','#7a7a82');for(let i=0;i<54;i++)B.patch(-1600+i*60,20,24,2,'#f0e8c0','#f0e8c0',.2);
 B.patch(105,-60,30,140,'#a89878','#b8a888');
 /* the overpass */
 B.box(-560,-70,26,40,60,'#8a8a92','#a8a8b0');B.box(-560,110,26,40,50,'#8a8a92','#a8a8b0');B.box(-560,20,40,8,240,'#787880','#9a9aa2',1);
 /* the gas station */
 B.house(760,-70,90,50,26,'#e8e4e0','#d03838');B.box(730,-20,8,14,8,'#d03838','#f06060');B.box(790,-20,8,14,8,'#d03838','#f06060');B.box(760,-22,90,3,30,'#e8e4e0','#ffffff',1);B.sign(690,-10,'#f0c020');
 /* bus stop, billboard, markers */
 B.box(160,-10,30,16,8,'#5a7a98','#88a8c8');B.box(-200,-90,70,34,4,'#f8f0d8','#3aa0e0');B.box(-230,-90,3,20,3,'#5a4428','#7a5a38');B.box(-170,-90,3,20,3,'#5a4428','#7a5a38');
 for(let i=0;i<9;i++)B.box(-1500+i*370,44,3,6,3,'#e8e4e0','#ffffff');B.sign(-1560,-10,'#e8e4e0');B.sign(1240,-20,'#58c048');
 B.box(340,60,26,4,6,'#9a9aaa','#c8c8d0');
 scatter(B,110,-1640,-150,1640,150,(x,z)=>Math.abs(z-20)<34||Math.abs(x-105)<24&&z<20||Math.abs(x+560)<40||x>690&&x<830&&z<10,[0,1,2],93);
 return{name:RNAME.south,w:3290,d:270,env:'day',music:'hearth',glows:[[760,30,-30,30,'#f0c020']],
  labels:[['THE OVERPASS',-560,50,20],['THE GAS STATION',760,40,-60],['BUS STOP',160,24,-10],['THE TRAIL',1240,20,-20]],
  npcs:[{id:'w_s1a',model:'reply',x:-560,z:30,name:'',if:()=>!F('won_wild_s1')},{id:'w_s1b',model:'reply',x:-530,z:6,name:'',if:()=>!F('won_wild_s1')},{id:'w_s2a',model:'clanker',x:820,z:-10,name:'',if:()=>!F('won_wild_s2')}],
  things:[{x:160,z:0,r:8,label:'READ',name:'BUS TIMETABLE',go:()=>runTalk('busstop')},{x:-200,z:-80,r:10,label:'READ',name:'BILLBOARD',go:()=>runTalk('billboard')},{x:-1560,z:0,r:8,label:'READ',name:'ROAD SIGN',go:()=>runTalk('roadsign')},{x:760,z:-38,r:10,label:'SHOP',name:'THE GAS STATION',go:()=>runTalk('gasshop')}],
  trigs:[{x:-560,z:20,r:50,if:()=>!F('won_wild_s1'),go:()=>startFight('wild_s1')},{x:820,z:-10,r:44,if:()=>!F('won_wild_s2'),go:()=>startFight('wild_s2')}]}};
AREAS.foot=B=>{B.ground(550,520,'#8a9a58','#9aac68',26);
 for(let i=0;i<6;i++)B.patch((i%2?60:-60),190-i*76,220,20,'#a89878','#b8a888');for(let i=0;i<5;i++)B.patch((i%2?-160:160)*.95,152-i*76,22,96,'#a89878','#b8a888');
 for(let i=0;i<8;i++)B.box(-180+((i*61)%120),-60+((i*37)%120),6,3,6,'#f07830','#f8e060',1);
 for(let i=0;i<8;i++){const a=i/8*5+.6;B.rock(170+Math.cos(a)*40,60+Math.sin(a)*34,2.4,'#3a3440')}B.patch(170,60,44,38,'#16101c','#241a2c',.2);
 for(const p of[[-210,180],[200,-150],[-60,20],[110,-60],[-150,-160]])B.rock(p[0],p[1],2,'#7a7a88');
 scatter(B,60,-270,-250,270,250,(x,z)=>Math.abs(x)<190&&Math.abs(((z+190)%76+76)%76-38)>24||Math.hypot(x-170,z-60)<60||Math.hypot(x+130,z)<80,[0,1],95);
 return{name:RNAME.foot,w:490,d:460,env:'day',music:'hearth',glows:[[-130,6,0,40,'#f07830'],[170,14,60,24,'#b048e0']],
  labels:[['EMBER VENTS',-130,20,0],['GLOOM HOLLOW',170,30,60],['THE SWITCHBACKS',0,20,120]],
  npcs:[{id:'w_f1a',model:'peanut',x:40,z:-150,sc:1.5,name:'',if:()=>F('act4')&&!F('won_wild_f1')},{id:'w_f1b',model:'bloom',x:70,z:-170,sc:1.4,name:'',if:()=>F('act4')&&!F('won_wild_f1')},
   {id:'herd',model:'diesel',x:-180,z:150,sc:1.7,r:9,name:'A CALM BOULDERHOUND',talk:'herd',if:()=>F('shard_peak')}],
  things:[{x:170,z:84,r:12,label:'LISTEN',name:'GLOOM HOLLOW',go:()=>runTalk('gloom')}],
  trigs:[{x:50,z:-160,r:50,if:()=>F('act4')&&!F('won_wild_f1'),go:()=>startFight('wild_f1')}]}};
Object.assign(FIGHTS,{
 wild_n1:{name:'RUINS, HAUNTED BY OPINIONS',tier:2,foes:[['halluc',-300,-190],['reply',-270,-215],['reply',-330,-215],['clog',-300,-230]],win:()=>{G.shek+=30;give('pate',1);toast('THE RUINS ARE QUIET  ·  +30 ₪  ·  +1 PATE',3)}},
 wild_n2:{name:'THE ORCHARD, MELTING',tier:3,foes:[['meltree',140,130],['meltree',200,110],['bloom',110,90],['bloom',170,160]],win:()=>{G.shek+=40;give('cookies',1);toast('THE ORCHARD IS AN ORCHARD AGAIN  ·  +40 ₪',3)}},
 wild_n3:{name:'UPSTREAM',tier:3,foes:[['clanker',-900,-130],['robot',-870,-110],['robot',-930,-110],['clog',-900,-160]],win:()=>{G.shek+=40;give('coffee',1);toast('THE RIVER RUNS CLEAN  ·  +40 ₪',3)}},
 wild_s1:{name:'UNDER THE OVERPASS',tier:2,foes:[['reply',-560,30],['reply',-530,6],['reply',-590,6],['hand',-560,-10]],win:()=>{G.shek+=30;toast('THE OVERPASS IS JUST AN OVERPASS  ·  +30 ₪',3)}},
 wild_s2:{name:'PUMP FOUR',tier:3,foes:[['clanker',820,-10],['clanker',850,20],['halluc',800,30]],win:()=>{G.shek+=40;give('pasta',1);toast('PUMP FOUR IS OPEN  ·  +40 ₪',3)}},
 wild_f1:{name:'THE SWITCHBACKS',tier:4,foes:[['volthare',40,-150],['volthare',90,-140],['fernfang',70,-170],['fernfang',20,-180]],win:()=>{G.shek+=50;toast('THE PATH IS CLEAR  ·  +50 ₪',3)}}});
{const T2={
 camprest:[['camp','Two tents and a fire that somebody keeps lit. A note under a stone: "For whoever is walking. — R."'],{q:[{t:'Rest here. Everyone heals, light returns, every sprout sent comes back.',do:()=>{restAll();SFX.heal();toast('RESTED AT THE OLD CAMP.',2.4);saveRun()},go:'x'},{t:'Not yet.',go:'x'}]}],
 hollowdoor:[['','THORNBACK\'S HOLLOW. Where he slept for three hundred years before anybody gave him a job.'],{if:()=>!F('act4'),go:'no'},['','At the back, the floor has fallen in. It goes down a long way. It is the same dark as the Root Door.'],{q:[{t:'Climb down into the Rootdeep.',do:()=>{enterArea('deep',0,300);saveRun()},go:'x'},{t:'Stay up here.',go:'x'}]},{end:1},
  {l:'no'},['','There is a Thornback-shaped dent in the moss, and a great many tickle-marks on the walls.'],['louie','SNIFF... (Thornback: 8/10. Good smell. Like a warm rock.)']],
 firstgarden:[['',{w:'Erin\'s first garden, from the first week. Before the street had a name. She planted it the day before you got here.',e:'Your first garden. Week one. You planted it so there would be something alive when he came up the road.'}],['other',{w:'I did not know if you were coming. I planted it anyway.',e:'You planted this before I got here? ...It is still going.'}]],
 busstop:[['sign','BUS TIMETABLE. ROUTE 67. EVERY DAY: 7:02. 7:02. 7:02. 7:02.'],['',{w:'You have never once seen this bus.',e:'There is a tick next to each one. In gold. Somebody has been catching it.'}]],
 billboard:[['sign','FLOW PROS. "NO LEAKS." CALL MARCUS. (DEREK HAS THE VAN.)'],['marcus','That is my good side. Both of them are.',1]],
 roadsign:[['sign','SOUTH. — 0 MILES.'],['','The road goes on past the sign for about a bus length and then it is just fog. This is the way you both came in. There is nowhere on the other end of it any more.'],['hero',{w:'I came up this on a bike. Last. I remember thinking the hill was the hard part.',e:'I drove up this with the dog and a car full of seed trays. I did not look back. I should have looked back once.'}]],
 gasshop:[['gas','Pumps are free. Air is free. Snacks are two stars.',1],['sign','THE GAS STATION. A STAGE IN ANOTHER GAME. A SHOP IN THIS ONE.'],{l:'top'},{q:[buy('pate'),buy('coffee'),buy('cookies'),{t:'That is all.',go:'x'}]}],
 gloom:[['','GLOOM HOLLOW. If you stand at the mouth you can hear something a long way down. It is ticking.'],['louie','GRRR.'],{if:()=>!F('act4'),go:'x'},['','There is a ladder just inside. It has a clock over it.'],{q:[{t:"Climb down into the Oracle's tunnels.",do:()=>{enterArea('tunnels',0,300);saveRun()},go:'x'},{t:'Stay up here.',go:'x'}]}],
 herd:[['','A BOULDERHOUND the size of the van, lying in the sun. It was an alpha this morning. Now it is a buddy.'],['louie','WOOF. (Big rock dog: 8/10. Upgraded.)']]};
 for(const k in T2){const s=T2[k];if(!s.some(e=>e&&e.l==='x'))s.push({end:1},{l:'x'});T2[k]=s.map(e=>Array.isArray(e)&&e.length===3?[e[0],()=>G.roster[e[0]]?e[1]:null]:e)}Object.assign(TALK,T2)}
Object.assign(POI,{
 north:[['LANTERN FIELD',600,150,'Twelve lanterns in the grass. This is where the Lanternwisp led the first sprouts in. On still nights they all lean the same way.'],['SUNNY ORCHARD',140,90,'The trees were here before the street. Somebody has hung a swing from the biggest one. Nobody admits to it.','cookies'],['DEW POND',-500,40,'Where the DEW sprouts come from. If you stand very still, one will climb on your shoe.'],['THE MIDDLE BRIDGE',-60,-30,'Three bridges over the Crooked River. Marcus built this one. It is the only one that does not creak. He would like that noted.'],['NORTH MEADOW RUINS',-300,-150,'Older than the Lantern. The stones are cut with three words. Two are worn away. The third is a clock face.'],['THE RIVER SOURCE',-1040,-110,'The Crooked River starts here, out of a crack in a rock. Marcus has put a small plaque on it: "INTAKE".','coffee'],['A DIG SPOT',1020,-240,'SNIFF SNIFF... Louie digs up a FOSSIL. It is a very old, very small Thornback. He puts it back.','pate']],
 south:[['MILE MARKER 67',-390,50,'Every marker on this road says 67. Derek has complained to the council. There is no council.'],['THE OVERPASS',-600,80,'STAGE 5: THE OVERPASS. The graffiti says LOUIE WUZ HERE in a hand that is clearly Will\'s.'],['WHERE THE BIKE STOPPED',105,60,'A skid mark, a hundred days old. Will stopped pedalling here and coasted the rest of the way in.'],['THE BROKEN BENCH',340,80,'A bench facing the road. Two people sat here on the first night and did not say much. It was a good not saying much.'],['PUMP FOUR',800,30,'Pump four has never worked. Gas Guy rates it one star and checks it every morning.','pasta'],['THE END OF THE ROAD',-1600,40,'The south road goes into the fog and does not come out. If you throw a stick in, it lands behind you.']],
 foot:[['EMBER VENTS',-130,30,'Warm ground. EMBER sprouts come up here in the cold months and argue.'],['THE SWITCHBACKS',60,190,'Six turns up to Sunkeep. Somebody has counted them on a post. Somebody else has corrected the count.'],['GLOOM HOLLOW',120,100,'The alphas used to come out of here at night. Now it only ticks.'],['DEWMIST OVERLOOK',-210,-190,'On a clear day you can see the Dewmist Shore from here. It has not been a clear day for a hundred and one days.','coffee'],['A BUDDY\'S NEST',200,-200,'A nest of grass and one LOST SOCK. A ZIPWIG lived here. It will again.']]});
POIN=Object.values(POI).reduce((n,a)=>n+a.length,0);
for(const id of['north','south','foot']){const old=AREAS[id];AREAS[id]=B=>{const A=old(B);A.things=A.things||[];POI[id].forEach((p,i)=>{B.box(p[1],p[2],1.4,9,1.4,'#8a6a40','#c8a040',1);B.box(p[1],p[2],5,3,.8,'#f0c95a','#fff6b8',1);
  A.things.push({x:p[1],z:p[2],r:10,label:'LOOK',name:p[0],go:()=>{poiFind(id,i);runTalk([['',p[3]]])}})});const od=A.draw;A.draw=t=>{od&&od(t);POI[id].forEach((p,i)=>{if(!poiHas(id,i))sprite(p[1],16+Math.sin(t*2+i)*2,p[2],5,hex('#f0c95a'),.75,true)})};return A}}

/* ---------- putting the puzzle together ---------- */
let SO=[0,0];const _sprite=sprite;sprite=function(x,y,z,...a){return _sprite(x+SO[0],y,z+SO[1],...a)};
AREAS.world=B=>{B.patch(0,0,1,1,'#000000','#000000',-9);const parts=[],W={name:'THE VALLEY',w:WW,d:WD,env:'day',music:'hearth',spawn:[O.hearth[0]-10,O.hearth[1]-100],npcs:[],things:[],trigs:[],exits:[],labels:[],glows:[],parts};
 for(const id in RECT){const b=new Build(),A=AREAS[id](b),[ox,oz]=O[id],mv=o=>Object.assign({},o,{x:o.x+ox,z:o.z+oz});parts.push({id,ox,oz,A,mesh:b.done(),y:FILL[id]?-.1:0,rad:Math.hypot(RECT[id][2],RECT[id][3])/2});
  for(const s of b.solids)B.solids.push(Object.assign({},s,{x:s.x+ox,z:s.z+oz}));
  for(const n of A.npcs||[])W.npcs.push(mv(n));for(const t of A.things||[])W.things.push(mv(t));for(const t of A.trigs||[])W.trigs.push(mv(t));
  for(const e of A.exits||[])if(!O[e.to])W.exits.push(mv(e));for(const l of A.labels||[])W.labels.push([l[0],l[1]+ox,l[2],l[3]+oz]);for(const g of A.glows||[])W.glows.push([g[0]+ox,g[1],g[2]+oz,g[3],g[4]])}
 W.draw=t=>{for(const p of parts){if(Math.hypot(p.ox-CAM.tx,p.oz-CAM.tz)>p.rad+1300)continue;mPush();mT(p.ox,p.y,p.oz);draw(p.mesh);SO=[p.ox,p.oz];try{if(p.A.draw)p.A.draw(t)}finally{SO=[0,0]}mPop()}};return W};
const _enterArea0=enterArea;
enterArea=function(id,x,z,quiet){if(!O[id])return _enterArea0(id,x,z,quiet);const was=AREA&&AREA.id==='world'&&G.area===id;
 if(x===undefined){const sp={hearth:[-10,-100],town:[318,-60],meadow:[-318,-60],woods:[0,238],coast:[318,60],peak:[0,236],north:[560,200],south:[105,-60],foot:[0,200]}[id];x=sp[0];z=sp[1]}
 _enterArea0('world',x+O[id][0],z+O[id][1],true);delete G.seen.world;G.area=id;G.seen[id]=1;musKey=id==='coast'||id==='peak'?'hearth':'hearth';if(!quiet&&!was)BANNER={s:RNAME[id],t:2.6}};
const _saveRun0=saveRun;saveRun=function(){const a=PA[0],o=AREA&&AREA.id==='world'&&O[G.area];if(a&&o){a.x-=o[0];a.z-=o[1]}try{_saveRun0()}finally{if(a&&o){a.x+=o[0];a.z+=o[1]}}};
const _startFight0=startFight;startFight=function(enc){if(typeof enc==='string')enc=Object.assign({id:enc},FIGHTS[enc]);const o=AREA&&AREA.id==='world'&&O[G.area];
 if(o&&!enc._w){const mv=l=>l&&l.map(f=>[f[0],f[1]+o[0],f[2]+o[1]]);enc=Object.assign({},enc,{_w:1,foes:mv(enc.foes),allies:mv(enc.allies),waves:enc.waves&&enc.waves.map(mv)});if(enc.at)enc.at=[enc.at[0]+o[0],enc.at[1]+o[1]];if(!enc.allies)delete enc.allies;if(!enc.waves)delete enc.waves}
 return _startFight0(enc)};
let gateT=0;const _exploreUpdate1=exploreUpdate;
exploreUpdate=function(dt){const inW=AREA&&AREA.id==='world',L0=PA[LEAD],px=L0?L0.x:0,pz=L0?L0.z:0;_exploreUpdate1(dt);if(!inW||MODE!=='explore'||!AREA||AREA.id!=='world')return;const L=PA[LEAD];if(!L)return;
 const r=regionAt(L.x,L.z);if(r===G.area)return;if(GATE[r]&&!GATE[r][0]()){L.x=px;L.z=pz;if(regionAt(L.x,L.z)!==G.area){const b=RECT[G.area];L.x=clamp(L.x,b[0]-b[2]/2+4,b[0]+b[2]/2-4);L.z=clamp(L.z,b[1]-b[3]/2+4,b[1]+b[3]/2-4)}if(G.t-gateT>3){gateT=G.t;toast(GATE[r][1])}return}
 G.area=r;G.seen=G.seen||{};const first=!G.seen[r];G.seen[r]=1;BANNER={s:RNAME[r],t:first?2.8:1.6};if(first){SFX.bloom();saveRun()}};

/* ---------- the gold marker and the map, for a world with distance in it ---------- */
for(const[a,b]of[['woods','peak'],['north','hearth'],['north','town'],['north','coast'],['north','woods'],['south','hearth'],['south','town'],['south','meadow'],['south','coast'],['foot','meadow'],['foot','peak'],['north','deep'],['foot','tunnels']])MAPL.push([a,b]);
EXITPOS['north>deep']=[820,-182];EXITPOS['deep>north']=[0,356];EXITPOS['foot>tunnels']=[170,84];EXITPOS['tunnels>foot']=[0,300];
Object.assign(MAPN,{north:[0,0,'THE NORTH MEADOW','#62b058'],south:[0,0,'THE SOUTH ROAD','#6a6a72'],foot:[0,0,'ZEPHYR FOOTHILLS','#8a9a58']});
for(const id in RECT){MAPN[id][0]=.07+.86*(RECT[id][0]+WW/2)/WW;MAPN[id][1]=.1+.5*(RECT[id][1]+WD/2)/WD}
{const N=MAPN,h=N.hearth;N.home[0]=h[0]-.03;N.home[1]=.7;N.roof[0]=h[0]-.1;N.roof[1]=.8;N.drawer[0]=h[0]-.17;N.drawer[1]=.7;N.slop[0]=h[0]+.06;N.slop[1]=.72;N.deep[0]=h[0]+.14;N.deep[1]=.8;N.tunnels[0]=.5;N.tunnels[1]=.92;N.garden[0]=.82;N.garden[1]=.9}
function markerPos(){const c=curStep();if(!c||!c.s.at)return null;const[a,x,z]=c.s.at,inW=AREA&&AREA.id==='world';
 if(a===G.area){const p=WP(x,z);return{x:p[0],z:p[1]}}if(inW&&O[a])return{x:x+O[a][0],z:z+O[a][1]};
 const open=l=>F('act4')||(l[0]!=='tunnels'&&l[1]!=='tunnels'),prev={},q=[G.area];prev[G.area]=1;
 while(q.length){const n=q.shift();if(n===a)break;const nb=[];for(const l of MAPL){if(!open(l))continue;const o=l[0]===n?l[1]:l[1]===n?l[0]:null;if(o)nb.push(o)}if(O[n])for(const o in O)nb.push(o);for(const o of nb)if(!prev[o]){prev[o]=n;q.push(o)}}
 if(!prev[a])return null;const path=[a];while(prev[path[0]]!==1)path.unshift(prev[path[0]]);
 if(!inW){const p=EXITPOS[G.area+'>'+path[1]];return p?{x:p[0],z:p[1],exit:1}:null}
 let i=1;while(i<path.length&&O[path[i]])i++;if(i>=path.length){const t=path[path.length-1];return{x:x+O[t][0],z:z+O[t][1]}}
 const from=path[i-1],p=EXITPOS[from+'>'+path[i]];return p?{x:p[0]+O[from][0],z:p[1]+O[from][1],exit:1}:null}
