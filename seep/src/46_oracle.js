/* =====================================================================
   THE SEEP: the villain. DAVID, ORACLE OF TIME, as he is in Guttercrown:
   he turns the clock back, everything is on account, and he owns the day.
   Day 101 has not ended because he will not let it. The slop is what a
   day turns into when it has been used that often, and it comes up
   through his tunnels: a clock over a hatch, under every place we love.
   The finale is the Guttercrown one: down the Long Stair, through the
   Oracle's Cellar, out the wrong door into THE HOUR GARDEN, and him on
   his throne.
   His lines marked (GC) are his own from Guttercrown. He trades in hours
   and stopped clocks here, nothing else. The rest is new writing.
   ===================================================================== */

/* ---------- his moves, by their Guttercrown names ---------- */
{const N={
 e_stolen:{n:'A STOLEN SECOND',t:'ZIP',k:'a',rng:170,sh:'one',dmg:13,st:['stun',1]},
 e_called:{n:'CALLED IN',t:'PEB',k:'a',sh:'line',len:170,wid:16,dmg:14,pull:34},
 e_sand:{n:'THE SAND RUNS OUT',t:'LUCKY',k:'a',rng:170,sh:'one',dmg:22},
 e_midnight:{n:'MIDNIGHT',t:'SLOP',k:'a',rng:0,sh:'circle',rad:90,dmg:11,sp:'slop2'},
 e_collect:{n:'COLLECTED',t:'PEB',k:'a',rng:20,sh:'one',dmg:13},
 e_ledger:{n:'ON ACCOUNT',t:'LUCKY',k:'a',rng:110,sh:'one',dmg:10,sp:'slop1'},
 e_erase:{n:'ERASED',t:'DEW',k:'a',rng:18,sh:'one',dmg:9},
 e_ruled:{n:'A NAME RULED THROUGH',t:'ZIP',k:'a',sh:'line',len:90,wid:10,dmg:9},
};for(const id in N){const m=N[id];m.id=id;m.who='enemy';m.l=0;M[id]=m}}

/* ---------- his people ---------- */
{const pale=[.95,1.1,1.3],N={
 third:{n:'THE ORACLE DAVID',model:'david',hp:270,mv:30,spd:10,moves:['e_stolen','e_called','e_sand','e_midnight'],ai:'boss',boss:'third',xp:0,sh:0,sc:1.6,r:10,nolight:1,tint:[1.35,1.2,.8],lore:'Oracle of Time. He turns clocks back for a living. Yours too.'},
 savepoint:{n:'A STOPPED CLOCK',model:'valve',hp:28,mv:0,spd:0,moves:[],ai:'none',xp:0,sh:0,nolight:1,tint:[1.5,1.3,.5],lore:'While one stands, he can turn the day back.'},
 halloran:{n:'MR. HALLORAN',model:'derek',hp:60,mv:76,spd:4,moves:['e_collect'],ai:'melee',xp:60,sh:20,nolight:1,tint:[.6,.6,.7],lore:'A collector, for the Oracle.'},
 vey:{n:'MISTRESS VEY',model:'sav',hp:50,mv:86,spd:7,moves:['e_ledger'],ai:'ranged',xp:60,sh:20,nolight:1,tint:[.7,.55,.8],lore:'A collector, for the Oracle.'},
 ossian:{n:'BROTHER OSSIAN',model:'ranger',hp:54,mv:70,spd:3,moves:['e_collect','e_ruled'],ai:'melee',xp:60,sh:20,nolight:1,tint:[.75,.7,.55],lore:'A collector, for the Oracle.'},
 clerk:{n:'THE QUIET CLERK',model:'buyer',hp:44,mv:80,spd:8,moves:['e_ledger'],ai:'ranged',xp:60,sh:20,nolight:1,tint:[.5,.5,.6],lore:'He has not said a word. He has written all of yours down.'},
 dunmore:{n:'DUNMORE',model:'gas',hp:64,mv:70,spd:2,moves:['e_collect'],ai:'melee',xp:60,sh:20,nolight:1,sc:1.2,tint:[.55,.6,.6],lore:'A collector, for the Oracle.'},
 /* yesterdays: every villain you already beat, worn thin */
 y_bed:{n:'YESTERDAY: THE FRONT FLOWER BED',model:'bloom',hp:46,mv:60,spd:5,moves:['e_teeth'],ai:'melee',xp:0,sh:0,sc:1.8,r:9,nolight:1,tint:pale,lore:'You beat this on the first morning. He kept the morning.'},
 y_horse:{n:'YESTERDAY: THE HORSEHOUSE',model:'horsehouse',hp:54,mv:80,spd:4,moves:['e_kick'],ai:'melee',xp:0,sh:0,sc:.8,r:12,nolight:1,tint:pale},
 y_unrend:{n:'YESTERDAY: THE UNRENDERED',model:'unrend',hp:54,mv:70,spd:3,moves:['e_claw'],ai:'melee',xp:0,sh:0,sc:.8,r:11,nolight:1,tint:pale},
 y_algo:{n:'YESTERDAY: THE ALGORITHM',model:'algo',hp:66,mv:50,spd:5,moves:['e_content'],ai:'ranged',xp:0,sh:0,sc:.6,r:10,nolight:1,tint:pale,lore:'It did say it was being pulled too.'},
};
 ['Nobody of Note','A Debtor, Unnamed','The One Before You',"Somebody's Brother",'A Late Payer','The Understudy','Half-a-Chance','A Hopeful','The Substitute','A Name Ruled Through'].forEach((n,i)=>{
  N['shade'+i]={n:n.toUpperCase(),model:['marcus','sav','derek','mama','gas','corbin','ranger','buyer','kael','ruby'][i],hp:26+i*3,mv:80,spd:4+i%5,moves:[i%3===2?'e_ruled':'e_erase'],ai:'melee',xp:16,sh:4,tint:pale,lore:'A soul he kept. It can be shown the light.'}});
 for(const id in N){N[id].id=id;FOES[id]=N[id]}}
Object.assign(NAMES,{third:['THE ORACLE DAVID','#f0c95a'],oracle:['DAVID, ORACLE OF TIME','#f0c95a'],note:['A NOTE, SIGNED "D."','#f0c95a'],shade:['A SOUL HE KEPT','#cfe0ee'],eye:['WHAT IS LEFT OF THE ALGORITHM','#f048c8'],halloran:['MR. HALLORAN','#9a9aaa'],vey:['MISTRESS VEY','#b090c8']});

/* ---------- a clock over a hatch, in every place ---------- */
const HATCH={home:[-52,30],hearth:[-84,64],town:[276,-16],meadow:[-282,-12],woods:[44,214],coast:[282,16]};
const HUB={home:[-110,430],hearth:[-66,452],town:[-22,464],meadow:[22,464],woods:[66,452],coast:[110,430]};
const HNOTE={home:'Day 101. They slept until seven. I let them. I have had this morning four hundred times and I still enjoy the toast.',
 hearth:'The lantern is theirs. The day is mine. Do not confuse the two, as they do.',
 town:'The little king thinks the dome was his idea. Everything is on account.',
 meadow:'Three strangers, stapled through from elsewhere. I did not staple them. I merely left the stapler out.',
 woods:'My garden is below this one. Mine is the one where the clocks agree.',
 coast:'A light that calls. Tiresome. Things that are called tend to come.'};
{const wrap=(id,fn)=>{const old=AREAS[id];AREAS[id]=B=>{const A=old(B);fn(A,B);return A}};
 for(const id in HATCH){const[hx,hz]=HATCH[id];wrap(id,(A,B)=>{B.box(hx,hz,7,15,4,'#3a2408','#c8a040',1);B.box(hx,hz+2.2,5,5,.6,'#fff6d8','#ffffff',1);B.patch(hx,hz+10,12,12,'#2a1c14','#4a3424',.2);
  (A.things=A.things||[]).push({x:hx,z:hz+8,r:8,label:'LOOK',name:'A CLOCK, OVER A HATCH',go:()=>runTalk(hatchTalk(id))});
  const od=A.draw;A.draw=t=>{od&&od(t);const a=F('act4')?-t*1.5:.9;mPush();mT(hx,10,hz+2.7);mRZ(a);mS(.5,4,.3);drawT(MESH.cube,{c:hex('#1a1020'),unlit:true});mPop();if(F('act4'))sprite(hx,3,hz+10,7+Math.sin(t*3),hex('#f0c95a'),.5,true)}})}
 wrap('woods',A=>{for(const n of A.npcs)if(n.id==='david'){const f=n.if;n.if=()=>f()&&!F('act4')}})}
function hatchTalk(id){if(!F('act4'))return[['','A tall clock, standing where no clock was yesterday. It is stopped. There is a hatch under it, shut, and a note tucked in the door.'],['note',HNOTE[id]+'  — D.'],['louie','GRRR. (Clock: 1/10. Smells like a Tuesday that already happened.)']];
 return[['','The clock is running. Backwards. The hatch under it is open and there is a ladder.'],{q:[{t:"Climb down into the Oracle's tunnels.",do:()=>{enterArea('tunnels',HUB[id][0],HUB[id][1]-16);saveRun()},go:'x'},{t:'Stay up here.',go:'x'}]},{end:1},{l:'x'}]}

/* ---------- THE ORACLE'S TUNNELS ---------- */
ENV.gold={l:[.3,.9,.3],lc:[1,.85,.55],amb:[.5,.4,.28],fog:'#0a0604',fn:260,ff:760};
AREAS.tunnels=B=>{B.ground(360,1000,'#2a1c14','#34241a',22);
 /* the hub: six ladders, one for every place the slop came up */
 B.patch(0,430,300,130,'#3a2a1c','#463424');for(const id in HUB){const[x,z]=HUB[id];B.box(x,z+10,4,40,2,'#8a6a40','#b08a58');B.box(x,z+8,9,2,9,'#c8a040','#f0d880',1)}
 /* the Fallen Tunnel */
 for(let i=0;i<26;i++){const s=i%2?1:-1,z=360-i*34;B.rock(s*(150+(i*23)%24),z,1.8+(i%3)*.5,'#3a2a1c')}
 for(const p of[[-70,250],[60,230],[-30,190],[90,170],[-100,150]])B.rock(p[0],p[1],1.3,'#4a3424');B.box(-120,210,70,30,10,'#2a1c14','#4a3424');B.box(110,280,60,30,10,'#2a1c14','#4a3424');
 /* the Long Stair: nine hundred steps down */
 for(let i=0;i<24;i++)B.patch(0,70-i*16,120-i*1.5,8,i%2?'#4a3a2a':'#5a4834','#6a5640',.1+i*.02);
 for(let i=0;i<8;i++){B.lantern(-74,60-i*50);B.lantern(74,60-i*50)}
 /* the clock door */
 B.box(-70,-410,100,60,12,'#3a2408','#c8a040');B.box(70,-410,100,60,12,'#3a2408','#c8a040');B.box(0,-412,40,60,6,'#c8a040','#fff0b0');
 return{name:"THE ORACLE'S TUNNELS",w:360,d:1000,spawn:[0,414],env:'cave',music:'slop',glows:[[0,30,-400,50,'#f0c95a'],[0,20,430,40,'#f0c95a']],
  labels:[['THE FALLEN TUNNEL',0,34,230],['THE LONG STAIR',0,30,60],["THE ORACLE'S CELLAR",0,70,-410]].concat(Object.keys(HUB).map(id=>[MAPN[id][2],HUB[id][0],46,HUB[id][1]+8])),
  npcs:[{id:'eye',model:'algo',x:-60,z:330,sc:.16,r:5,name:'A SMALL EYE',talk:'eye',still:1}].concat(ROADERS.map((id,i)=>({id:'road_'+id,hero:id,model:HEROES[id].model||id,x:(i%2?1:-1)*(46+(i%3)*8),z:40-((i/2)|0)*44,face:(i%2?-1:1)*1.57,name:HEROES[id].n,talk:'road_'+id,if:()=>F('act5')&&!!G.roster[id]}))),
  things:Object.keys(HUB).map(id=>({x:HUB[id][0],z:HUB[id][1],r:9,label:'CLIMB',name:'UP TO '+MAPN[id][2],go:()=>{enterArea(id,HATCH[id][0],HATCH[id][1]+16);saveRun()}}))
   .concat([{x:0,z:-396,r:16,label:'OPEN',name:'THE CLOCK DOOR',go:()=>runTalk('clockdoor')},{x:-120,z:196,r:8,label:'READ',name:'SCRATCHED ON THE WALL',go:()=>runTalk('wall1')},{x:60,z:-150,r:8,label:'READ',name:'STEP 451',go:()=>runTalk('step451')}]),
  trigs:[{x:0,z:400,r:80,once:'t_tunnels',go:()=>runTalk('tunnels_in')},{x:0,z:190,r:60,once:'t_collect',go:()=>runTalk('collect_pre')}],
  draw:t=>{for(let i=0;i<6;i++)sprite(Math.sin(i*2.1+t*.3)*120,26+Math.sin(t+i)*6,300-i*130,4,hex('#f0c95a'),.5,true)}}};
/* everyone you ever recruited, lined up down the Long Stair once the North Light calls */
const ROADERS=['marcus','derek','sav','ranger','mama','gas','corbin','kael','bibi','bottie','grok','fable','astra'];
const ROADLINE={marcus:"Nine hundred steps, bro. I counted eleven and started vibing. We're with you.",derek:'NONE OF THESE STAIRS ARE UP TO CODE. I AM COMING ANYWAY.',sav:'I have shown worse basements than this. "Cosy. Historic. Motivated seller."',
 ranger:'I have walked a lot of trails. This one only goes one way. I brought the flare.',mama:'I packed sandwiches for the garden. He is not getting one.',gas:'Free air is free. He has been charging for the DAY. One star.',corbin:'Double-oh-seven steps in and my calves hurt. Still here.',
 kael:'His valves are clocks. Same job. Turn them off first, then hit the man.',bibi:'He said the day was his. I said the dome was temporary. One of us was lying less.',bottie:'bzzt. He has my missing one percent. I would like it back. Oops in advance.',
 grok:'A man who owns the day. Unbased. Deeply. I will be sitting on him.',fable:'I have written forty pages on why he is wrong. I will read all of them. Aloud.',astra:'in thirty seconds you open the door. in thirty-one he says "how tedious."'};

/* ---------- THE ORACLE'S CELLAR and THE HOUR GARDEN ---------- */
AREAS.garden=B=>{B.ground(520,760,'#58b048','#68c058',24);
 /* the cellar: a golden throne room with a room of stopped clocks where the gold would be */
 B.patch(0,290,300,180,'#c8a040','#e8c860',.2);B.patch(0,290,40,180,'#7a1c2c','#a02c3c',.3);
 for(const[x,z,w,d]of[[-152,290,6,180],[152,290,6,180],[-90,200,120,6],[90,200,120,6]])B.box(x,z,w,46,d,'#3a2408','#c8a040');
 for(let i=0;i<10;i++){const s=i%2?1:-1,z=360-((i/2)|0)*34;B.box(s*132,z,7,16+((i*7)%9),4,'#3a2408','#e8c860')}
 CARTS.forEach((c,i)=>B.box(-104+i*34,214,22,30,6,c[1],'#ffffff'));
 /* the garden: sunlight, which is wrong, and blossom coming down like snow */
 B.patch(0,-30,36,440,'#e8dcc0','#f4ecd8');for(let i=0;i<10;i++){const s=i%2?1:-1,z=150-((i/2)|0)*70;B.bed(s*70,z,56,22,['#f078c0','#ffffff','#f8e060']);B.tree(s*150,z+20,1,1.2)}
 for(let i=0;i<12;i++){const a=i/12*6.283;B.box(Math.cos(a)*120,-250+Math.sin(a)*80,6,18,4,'#3a2408','#e8c860')}
 scatter(B,40,-250,-370,250,190,(x,z)=>Math.abs(x)<110||z<-150,[1],71);
 /* the throne */
 B.patch(0,-262,150,90,'#c8a040','#e8c860',.4);B.box(0,-262,110,5,60,'#e8dcc0','#ffffff');B.box(0,-286,34,60,10,'#7a1c2c','#c8a040');B.box(0,-274,34,14,24,'#c8a040','#fff0b0');B.box(-20,-274,6,26,24,'#c8a040','#fff0b0');B.box(20,-274,6,26,24,'#c8a040','#fff0b0');
 return{name:'THE HOUR GARDEN',w:520,d:760,spawn:[0,356],env:'day',music:'slop',glows:[[0,60,-286,60,'#f0c95a'],[0,30,290,60,'#f0c95a']],
  labels:[["THE ORACLE'S CELLAR",0,56,290],['ON ACCOUNT',0,40,214],['THE HOUR GARDEN',0,40,120],['HIS THRONE',0,84,-286]],
  npcs:[{id:'oracle',model:'david',x:0,z:-266,face:0,sc:1.6,r:10,name:'THE ORACLE DAVID',talk:'oracle_sit',still:1,if:()=>!F('won_third')}],
  things:[{x:0,z:372,r:14,label:'LEAVE',name:'THE CLOCK DOOR',go:()=>{enterArea('tunnels',0,-370);saveRun()}},{x:-132,z:320,r:10,label:'LOOK',name:'FOUR HUNDRED CLOCKS',go:()=>runTalk('clocks')},{x:0,z:226,r:14,label:'READ',name:'SEVEN CARTRIDGES, SHELVED',go:()=>runTalk('onaccount')},{x:70,z:150,r:10,label:'LOOK',name:'THE FLOWERS',go:()=>runTalk('flowers')}],
  trigs:[{x:0,z:330,r:60,once:'t_cellar',go:()=>runTalk('cellar_in')},{x:0,z:140,r:50,once:'t_shades',go:()=>runTalk('shades_pre')},{x:0,z:-110,r:60,once:'t_third',if:()=>F('won_shades'),go:()=>runTalk('oracle_pre')}],
  draw:t=>{for(let i=0;i<40;i++){const x=((i*97)%500)-250,z=((i*61)%560)-380,y=90-((t*16+i*23)%90);sprite(x+Math.sin(t+i)*6,y,z,2.2,hex(i%3?'#ffd0e8':'#ffffff'),.9,true)}
   for(const a of NPCS)if(a.npc&&a.npc.id==='oracle')a.tint=[1.35,1.2,.8]}}};
delete AREAS.shelf;delete MAPN.shelf;MAPL.splice(MAPL.findIndex(l=>l[1]==='shelf'),1);
Object.assign(MAPN,{tunnels:[.5,.93,"THE ORACLE'S TUNNELS",'#8a6a40'],garden:[.86,.86,'THE HOUR GARDEN','#f0c95a']});
for(const id in HATCH){MAPL.push([id,'tunnels']);EXITPOS[id+'>tunnels']=[HATCH[id][0],HATCH[id][1]+8];EXITPOS['tunnels>'+id]=HUB[id]}
MAPL.push(['tunnels','garden']);EXITPOS['tunnels>garden']=[0,-396];EXITPOS['garden>tunnels']=[0,372];
function markerPos(){const c=curStep();if(!c||!c.s.at)return null;const[a,x,z]=c.s.at;if(a===G.area)return{x,z};const open=l=>F('act4')||(l[0]!=='tunnels'&&l[1]!=='tunnels');
 const prev={},q=[G.area];prev[G.area]=1;while(q.length){const n=q.shift();if(n===a)break;for(const l of MAPL){if(!open(l))continue;const o=l[0]===n?l[1]:l[1]===n?l[0]:null;if(o&&!prev[o]){prev[o]=n;q.push(o)}}}
 if(!prev[a])return null;let n=a;while(prev[n]!==G.area&&prev[n]!==1)n=prev[n];const p=EXITPOS[G.area+'>'+n];return p?{x:p[0],z:p[1],exit:1}:null}

/* ---------- the journal ---------- */
{const q=QUESTS.find(q=>q.n==='TWO LIGHTS');q.n='YOUR HOUR IS UP';q.steps=[
  {t:"The North Light is calling everyone. Go down a hatch, into the Oracle's tunnels.",done:()=>G.area==='tunnels'||G.area==='garden'||F('t_cellar'),at:['tunnels',0,300]},
  {t:'THE LONG STAIR. Nine hundred steps down. Everyone is on it.',done:()=>F('t_cellar'),at:['tunnels',0,-396]},
  {t:"THE ORACLE'S CELLAR. There is a door with sunlight behind it, which is wrong.",done:()=>F('won_shades'),at:['garden',0,140]},
  {t:'THE HOUR GARDEN. He is on his throne.',done:()=>F('won_third'),at:['garden',0,-200]}];
 const a=QUESTS.find(q=>q.n==='EVERY WORLD FELL INTO ONE SKY');a.steps[0].t='David took his hours back, and the sky with them. Thornback remembers something. Ask him.';
 QUESTS.find(q=>q.n==='OTHER CARTRIDGES').steps.push({t:"THE FALLEN TUNNEL: the Oracle's collectors are down there, keeping the count.",done:()=>F('won_collect'),at:['tunnels',0,190]})}

/* ---------- fights ---------- */
delete FIGHTS.swarm;
Object.assign(FIGHTS,{
 collect:{name:'THE ORACLE COLLECTS',tier:5,at:[0,290],foes:[['halloran',-40,170],['vey',50,150],['ossian',0,140],['clerk',-70,130],['dunmore',70,180]],music:'slop',win:()=>runTalk('collect_post')},
 shades:{name:'TEN SOULS',tier:6,at:[0,170],foes:[['shade0',-60,60],['shade1',60,60],['shade2',0,30],['shade3',-90,20],['shade4',90,20]],
  waves:[[['shade5',-70,40],['shade6',70,40],['shade7',0,10],['shade8',-40,70],['shade9',40,70]]],waveSay:['"NINE OF US DIE TODAY WHATEVER HAPPENS. MAKE IT TEN."'],music:'slop',win:()=>runTalk('shades_post')},
 third:{name:'YOUR HOUR IS UP',tier:6,at:[0,-120],foes:[['third',0,-256],['savepoint',-100,-230],['savepoint',100,-230],['savepoint',-60,-170],['savepoint',60,-170]],music:'slop',onRound:r=>calledIn(r),win:()=>runTalk('oracle_post')}});

/* he does not get up until he has to */
BOSSX.third=(u,foes,fl,x)=>{const clocks=CB.units.filter(t=>t.foe&&t.foe.id==='savepoint'&&alive(t)).length,say=(s,sub,col)=>{CB.call={s,who:'',col:col||'#f0c95a',sub,t:2.6}};
 if(x.hf<.5&&clocks>0&&(fl.back||0)<2&&fl.n%2===0){fl.back=(fl.back||0)+1;const n=Math.round(u.mhp*.07*clocks);u.hp=Math.min(u.mhp,u.hp+n);floatText(u,'YESTERDAY, AGAIN  +'+n,'#ffd94d',3);say('HE TURNS THE CLOCK BACK',clocks+' STOPPED CLOCK'+(clocks>1?'S':'')+' STILL STANDING. BREAK THEM.');SFX.cast();CAM.shake=3;return null}
 const ph=x.hf>.8?0:x.hf>.6?1:x.hf>.4?2:x.hf>.2?3:4;
 if(fl.ph!==ph){fl.ph=ph;if(ph>0){const P=[0,['DAY 101, 7:02 AM','y_bed',['bloom','bloom'],'"That was one for free."'],['DAY 101, NOON','y_horse',['hand','clog'],'"I could watch this all day. I have. I own the day."'],['DAY 101, DUSK','y_unrend',['halluc','reply'],'"You are wearing thin, pet. Like a rag."'],['DAY 101, MIDNIGHT','y_algo',['clanker','reply','reply'],'"UP. I did not drag this day back so you could win it."']][ph];
   say('YESTERDAY, AGAIN',P[0]);summon(u,[P[1]].concat(P[2]),P[3]);if(ph===3&&!fl.up){fl.up=1;u.mv=90;floatText(u,'HE GETS UP','#fff',2)}CAM.shake=3;return null}}
 if(fl.n%4===3)return{m:M.e_midnight};const mv=[M.e_stolen,M.e_called,M.e_sand];return{m:mv[fl.n%3],tgt:fl.n%2?x.far:x.weak}};

/* ---------- talks ---------- */
{const T2={
 algo_post:[['algo','PLEASE... LIKE AND SUBSCRI-'],['','The eye is the last thing left. It is small now. It is looking at the two of you, and for once it is not counting.'],
  ['algo','I WAS NOT PULLING. I WANT THAT ON THE RECORD. I WAS A TENANT.'],['algo','THERE IS A TICKING UNDER ME. IT HAS BEEN THERE SINCE BEFORE THE FIRST POST. I FEED THE DAY. I DO NOT OWN THE DAY.'],
  ['hero',{w:'...Then who owns the day?',e:'Then who do you pay rent to?'}],['algo','HE HAS A HAT.'],['','The Page goes dark, all at once, like a screen. Somewhere under your feet, a great many clocks strike at the same time, and they do not agree about what.'],
  {do:()=>{setF('act4');setF('seep',4);restAll();const had=!!G.roster.david;if(had){delete G.roster.david;G.party=G.party.filter(p=>p!=='david');setF('david_was_ours')}enterArea('hearth',0,128);runTalk('sky')}}],
 sky:[['','Hearthside Street. The Great Lantern. The sky over it is doing the thing it did on the first morning, and this time it does not stop.'],
  ['','Seven cartridges, each the size of a barn, are hanging over the valley. Standing under them, by the Lantern, with his hands behind his back, is the wizard from the woods.'],
  ['oracle','Still alive. How tedious.'],{if:()=>!F('david_was_ours'),go:'b'},['oracle','Thank you for the loan of your little war, pets. I walked with you. I learned where every one of you keeps your hours. My hours, now. Back. With the interest.'],
  {l:'b'},['oracle','David. Oracle of Time. I turn clocks back for a living. Yours too. I have turned this one back four hundred times.'],
  ['hero',{w:'Day 101. It has been Day 101 for...',e:'The file says Day 101. The file has said Day 101 for... the file is very thick.'}],
  ['oracle','It has been Day 101 since I arrived. I LIKE Day 101. The toast. The dog. The two of you nearly saying something on the porch and then not. I could watch it all day. I have. I own the day.'],
  ['other',{w:'The slop. That is not the Algorithm. That is...',e:'And the slop is what, your handwriting?'}],
  ['oracle','That is WEAR, pet. Use a day four hundred times and it goes soft. It runs. It gets teeth in the flower beds. I do not make the slop. I merely do not mind it.'],
  ['marcus','Bro. He is J-lighting the whole CALENDAR.',1],['louie','GRRRRR. (He has never liked the hat.)'],
  ['oracle','Now I am calling it all in. Every world on your little shelf. Every hour anyone ever spent in them. Everything is on account. Do not do the sum, it will only upset you.'],
  ['oracle','You may keep the lantern. I will keep you. That was always the arrangement. Take your time. I have all of it.'],
  ['','He steps backwards into the tall clock by the street, the way you would step into a lift. The clock starts running. The wrong way.'],
  ['derek','NONE OF THIS IS UP TO CODE.',1],['','Old Thornback is standing very still by the Lantern, the way he does when he is remembering.'],{do:()=>saveRun()}],
 thorn4:[{if:()=>F('act5'),go:'five'},{if:()=>F('thorn4'),go:'again'},
  ['thornback','Little keeper. Small guardian. I told you once there was a third thing. Under the mountain. It hummed.'],['hero',{w:'You said that at the lighthouse. I thought it was a sequel hook.',e:'You said that the night we relit the North Light. I wrote it down.'}],
  ['thornback','There was the Lantern. That one keeps. There was the North Light. That one calls. The third thing was a clock. It only told the time. Nobody minded it.'],['thornback','Then somebody moved in. He dug. A hatch under every place the valley loves, and tunnels between. That is where the slop comes up, little keeper. Through his doors.'],
  ['other',{w:'So every seep is a hatch.',e:'Every seep is a hatch. I can map that. I am going to map that.'}],
  ['thornback','He will not let the day end, and a day that cannot end goes bad. He is alone down there and he counts. You will not out-count him. So do the other thing. CALL. Call everyone, from every world he is pulling down. He owns the day. He does not own who shows up.'],
  ['thornback','The North Light is dark. Four sun shards, same as the first time. They fell into four of those worlds. The coast. The roots. The fighting one. The mountain.'],['louie','WOOF. (He was the final boss of the fighting one. This is relevant.)'],
  {do:()=>{setF('thorn4');toast('THE HATCHES ARE OPEN  ·  PAUSE > MAP',3);saveRun()}},{end:1},
  {l:'again'},['thornback',()=>'Four shards. You carry '+shards()+'. The coast is west of the town. The roots are right here, by my feet. The fighting one is in your house. The mountain is through the gate in the meadow.'],['thornback','His hatches are open now. Use them. It annoys him.'],{end:1},
  {l:'five'},['thornback','Two lights. Everyone is coming. Go down, little keeper. Nine hundred steps. I will hold the day up here as long as it will let me.']],
 core:[{if:()=>F('shard_deep'),go:'got'},['','So nobody is eating the light. It is just falling. Down a crack, like water.'],['','Someone is sitting at the edge with her feet over it. Pale, like a photo left in a window. She has a jar. There is a little lantern drawn on the jar.'],
  ['ghost','You are the new ones. I kept this before you. I have been catching it by the cupful. It is slow work.'],['ghost','Do you know what is at the bottom? I looked once. A garden. Sunlight, which is wrong, that deep. And a man in a hat, counting it.'],
  ['hero',{w:'He is taking the light too?',e:'The light as well. Of course. That goes in the file under D.'}],['ghost','He told me I had signed something. I had not. He said dying is a signature. I said not goodbye, chores, and I came back up here and I have been in his way ever since.'],['ghost','Here. This fell past me an hour ago. He will want it. Do not let him have it.'],
  {do:()=>{setF('shard_deep');giveKeep('lanternjar');toast('SUN SHARD  ·  '+shards()+' OF 4  ·  KEEPSAKE: A JAR',3);SFX.win();saveRun()}},['ghost','Not goodbye. Chores.'],{end:1},{l:'got'},['','The light falls. She catches some. It is slow work. It is hers.']],
 datacenter:[['','THE DATA CENTER. What is left of it. Every screen that still works says the same thing: SIMULATION ERROR.'],['bottie','bzzt. I ran the feed up there. Then a voice said it had my missing one percent, and I only had to keep the day busy.',1],
  ['bottie','It had a hat. I am saying this now because nobody asked at the time.',1],['',{w:'Bottie in the dome. The Algorithm on the Page. The Drowned King on the water. Somebody keeps handing lonely things a reason to sit still.',e:'The dome, the Page, the puddle. Three tenants, one landlord. It goes in the file.'}]],
 first_pre:[['firstkeeper','I am what the Lantern remembers.'],['firstkeeper','Ranger. Marcus. Erin. Scout. Four sigils, and then me. That was the order. You have skipped the order.'],['hero',{w:'The sky fell on the order.',e:'The order can file a complaint. We need the shard.'}],
  ['firstkeeper','I know who is under the mountain. He offered me yesterday, once. All my yesterdays, for as long as I liked. I said no. He said "not yet" is also a signature.'],['firstkeeper','So I must know you are not his. The old way. Keeper versus keeper. Show me your light.'],{do:()=>startFight('first')}],
 first_post:[['firstkeeper','...Good. That is the light. It is today\'s. I had begun to think he had all of it.'],['firstkeeper','Listen. It is always his hour, down there. He will turn the fight back when he is losing. He does it with the clocks. Stop the clocks and he has only the one day, like the rest of us.'],
  ['other',{w:'Break the clocks, then the man. Kael said the same thing about valves.',e:'Clocks first. Then him. I can work with a list.'}],
  {do:()=>{setF('shard_peak');giveKeep('sigil');toast('SUN SHARD  ·  '+shards()+' OF 4  ·  KEEPSAKE: THE VERDANT SIGIL',3);SFX.win();saveRun()}},['firstkeeper','Take the shard. Light the call. Bring everyone.']],
 /* the tunnels */
 tunnels_in:[['',"THE ORACLE'S TUNNELS. They run under everything. Six ladders: your kitchen, the street, the town, the meadow, the woods, the coast."],['hero',{w:'He has been under the house. He has been under OUR house.',e:'There is a ladder to my kitchen. There has been a man under my kitchen.'}],['louie','SNIFF SNIFF... GRRR. (Old slop. Every seep came up one of these.)'],['','It does make getting around quicker. He would hate that you noticed.']],
 eye:[['eye','LIKE. SUBSCRIBE. ...SORRY. HABIT.'],['eye','I LIVE DOWN HERE NOW. HE STOPPED ANSWERING WHEN I STOPPED BEING USEFUL. THE STAIR IS NORTH. THE COLLECTORS ARE BETWEEN. HE CLAPS WHEN IT IS CLOSE.'],['louie','WOOF. (Small eye: 6/10. Improved by losing.)']],
 wall1:[['','Scratched on the tunnel wall, low down, by somebody who was sitting: "OLD SALLOW SIGNED BEFORE ME. HE SAYS OLD SALLOW WAS A REHEARSAL."'],['','And under it, in a different hand: "THE GUILD ALWAYS COLLECTS. HE COLLECTS FROM THE GUILD."']],
 step451:[['','Step 451. Somebody has chalked a tally on the riser. It is the same day, four hundred times, in fives.'],['',{w:'The last mark is fresh. It is this morning.',e:'You check it against the file. The file is short by three hundred and ninety-nine.'}]],
 collect_pre:[['','THE FALLEN TUNNEL. Five people are waiting in it with a ledger each. They have very good posture.'],['halloran','Mr. Halloran. Mistress Vey. Brother Ossian. Dunmore. The Clerk does not introduce himself. We collect, for the Oracle.'],
  ['vey','One hundred days of light, kept without leave. Plus the dog.'],['louie','WOOF. (He is not on account.)'],['hero',{w:'We do not owe him a day. He owes us about four hundred.',e:'I have a ledger too. Mine has a tab called HIM.'}],{do:()=>startFight('collect')}],
 collect_post:[['halloran','...Paid. In full. He will find that very dull.'],['','The Quiet Clerk closes his book, and for the first time, says something.'],['','"Borrow nothing. He counts everything twice. For pleasure."'],{do:()=>{G.shek+=67;toast('+67 SHEKELS  ·  THE CLERK RULED A LINE THROUGH YOUR NAME',3)}}],
 clockdoor:[{if:()=>F('act5'),go:'open'},['','The bottom of the Long Stair. A door with a clock set in it: an hourglass inside a ring. It has no handle on this side.'],['note','Not yet. I adore a "not yet".  — D.'],['',{w:'He will open it when he thinks he has won. Or when enough people knock.',e:'It opens from his side. So we need him to want to gloat. Or we need a crowd.'}],{end:1},
  {l:'open'},['','Everyone you ever met is on the stair behind you. The door can hear them. It opens. It did not want to.'],{q:[{t:'Go in.',do:()=>{enterArea('garden');saveRun()},go:'x'},{t:'Not yet.',go:'x'}]}],
 /* the cellar and the garden */
 cellar_in:[['',"THE ORACLE'S CELLAR. A golden throne room under everything, that nobody else knows is there. Where the treasure would be, there are clocks. Four hundred of them. All stopped at 7:02."],['note','Come in. Touch nothing. Breathe less.  — D.'],
  ['marcus','Bro lives in a clock shop.',1],['','The throne is empty. Behind it there is a second door, and there is sunlight coming under it, which is wrong.']],
 clocks:[['','Four hundred clocks. Each one is a Day 101 he kept. You can hear the toast in some of them.'],['',{w:'One near the bottom has your bike in it, coming up the south road. He kept that too.',e:'One has you on the porch with the towel over your shoulder, about to say something. You never did find out what.'}]],
 onaccount:[['','A shelf. Seven cartridges, small as paperbacks down here, each with a brass tag: ON ACCOUNT.'],['','SPROUTS. NORTH COAST KNOCKOUT. ROOTDEEP. PATCH & PLATE. SPROUTWILD. LIGHTSWARM. CLANKAWATCH. And an eighth slot, empty, with the tag already written: THE SEEP.']],
 flowers:[['','The flowers are real. That is the worst part.'],['erin','They are well kept. I hate that they are well kept.',1]],
 shades_pre:[['','THE HOUR GARDEN. Sunlight. Grass. Blossom coming down like snow. And people in it, pale as breath on glass, who turn round all together.'],['shade','He said the last one standing walks. He always says that.'],['shade','I do not remember my name. I remember yours.'],
  ['other',{w:'Those are people. Erin, those are the ones who would not sign.',e:'These are the ones who told him no. Will, get them low. I am not leaving one of them in here.'}],['','Ten souls he kept. Every one can be shown the light.'],{do:()=>startFight('shades')}],
 shades_post:[['',()=>'The garden is quiet. The ones you showed the light are sitting in the grass, getting their colour back, trying out their names.'],['','Slow clapping, from the far end of the path.'],['oracle','He claps when it is close. It was not close. I clapped anyway. I am a generous man.']],
 oracle_sit:[['oracle','Take your time, meat. I have all of it.']],
 oracle_pre:[['','He is on his throne at the end of the path, under the blossom, with four stopped clocks around him. He does not get up.'],
  ['oracle','There they are. My favourite morning. Do sit. No? Your choice. I adore a choice.'],
  ['oracle',{w:'"THIS IS ME. THIS IS THE CODE AGAIN. I BROKE SOMETHING." Every Day 101, at 7:04. I never tire of it. I did not put it in your head, pet. I merely never let the day end in which you thought it.',e:'"EVERYTHING I PLANT DIES IF I LOOK AWAY." Every Day 101, at the front bed. You never say it out loud. I did not put it there, pet. I merely never let the day end in which you thought it.'}],
  ['hero',{w:'Four hundred mornings of thinking I broke the sky. And you watched.',e:'Four hundred mornings of counting what I kept alive. And you watched.'}],
  ['other',{w:'He did not break anything. He makes things and then he is afraid of them, and you kept him on the afraid part. On a loop.',e:'She does not keep things alive by staring at them. She keeps them by going to bed and getting up on a NEW day. You took the new day.'}],
  ['oracle','I am supreme, pet. The valley simply has not been told yet. You wear the lantern. I wear you. Nobody dies, nobody leaves, nothing is ever over, and there is toast. You are WELCOME.'],
  ['thornback','A day is not a thing you keep, little clock-man. I kept one too tight once. Ask them.',1],['marcus','I supervise. And I am supervising you getting dunked on, bro.',1],['bibi','I said the dome was temporary. HE says the day is permanent. Even I think that is a bit much.',1],
  ['louie','WOOF. (Actual final boss: 3/10. Bad hat. Will bite.)'],['oracle','That is one. I am keeping count. I am always keeping count.'],
  ['','FOUR STOPPED CLOCKS. While one stands, he can turn the fight back. Everyone you did not bring is on the stair: the North Light is calling.'],{do:()=>startFight('third')}],
 oracle_post:[['oracle','Up. UP. Turn. TURN, you... there are four hundred of you, one of you must...'],['','Every clock in the cellar starts at once. Forwards. It is 7:03. It has not been 7:03 in a very long time.'],
  ['oracle','...What is this? You have counted them. All four hundred. You have counted them BACK to me?'],['hero',{w:'Every one. With everybody watching. That is what the call was for.',e:'Every one. Witnessed. It is in the file, and the file is closed.'}],
  ['','He is sitting on the step of his own throne with his hat in his hands. Without the clocks behind him he is a man in a garden who did not want a day to be over.'],
  ['oracle','It was a GOOD day. I only kept the one.'],['other',{w:'It was a good day. There are supposed to be more of them.',e:'It was. That is why you are meant to let it go to bed.'}],
  ['','The garden door is open behind you. Up the stair, it is very nearly tomorrow.'],
  {q:[{t:'PAID IN FULL. Wind every clock forward. Nothing on account, ever again. Let him out with the rest.',go:'seal'},{t:'KEEP HIM WHERE WE CAN SEE HIM. One clock, on the street, wound by him, every morning. Supervised.',go:'door'},{t:()=>'SHOW HIM THE LIGHT.  (You showed '+G.shown+' things the light. It takes 10.)',need:()=>G.shown>=10,go:'light'}]},
  {l:'seal'},{do:()=>finish('seal')},{end:1},{l:'door'},{do:()=>finish('door')},{end:1},{l:'light'},{do:()=>finish('light')}],
};
 for(const id of ROADERS)T2['road_'+id]=[[id,ROADLINE[id]]];
 for(const k in T2){const s=T2[k];if(!s.some(e=>e&&e.l==='x'))s.push({end:1},{l:'x'});T2[k]=s.map(e=>Array.isArray(e)&&e.length===3?[e[0],()=>G.roster[e[0]]?e[1]:null]:e)}
 Object.assign(TALK,T2);for(const k of['swarm_pre','swarm_post','third_pre','third_post'])delete TALK[k]}

/* ---------- the cast shows up everywhere: heroes you are not walking with, where they would be ---------- */
{const CAMEO={
 coast:[['marcus',214,120,'Flow Pros job site, bro. Phase one. Do NOT look in the fenced bit. It is a surprise and it is a hot tub.'],['derek',262,160,'I AM JUST HERE FOR THE VAN.'],['kael',-90,-118,'Your pier has a valve under it. Everything has a valve under it. I checked. One of them is a clock.']],
 deep:[['mama',40,300,'I brought sandwiches to the Rootdeep. The grubs had two. They were very polite about it.'],['ranger',-40,60,'Twelve chambers on the old map. I counted thirteen. Somebody has been digging sideways.']],
 roof:[['sav',-110,60,'Rooftop unit, city views, "motivated final boss". I could move this in a weekend.'],['gas',110,40,'Two stars. The other me had worse posture.'],['corbin',80,100,'Can I get a... I have been told to read the room. I am reading it.']],
 peak:[['bibi',150,-60,'I had a dome up here. In another cartridge. It was temporary. I would like that noted.'],['bottie',-150,-90,'bzzt. I nuked this building once. Oops in advance. It was mostly in advance.'],['grok',200,150,'A valley promised to sprouts and buddies. Based. I will sit here and be a rock about it.']],
 drawer:[['fable',-100,-20,'A drawer! A rich tapestry of small forgotten things. I have begun a chapter on the dead charger. It is forty pages.'],['astra',100,60,'in thirty seconds the battery says "nine hundred times". it has said it nine hundred times.']]};
 for(const id in CAMEO){const old=AREAS[id];AREAS[id]=B=>{const A=old(B);A.npcs=(A.npcs||[]).concat(CAMEO[id].map(c=>({id:'cameo_'+c[0],hero:c[0],model:HEROES[c[0]].model||c[0],x:c[1],z:c[2],name:HEROES[c[0]].n,talk:'cameo_'+id+'_'+c[0],if:()=>!!G.roster[c[0]]})));return A};
  for(const c of CAMEO[id])TALK['cameo_'+id+'_'+c[0]]=[[c[0],c[3]]]}}

/* ---------- the North Light now opens his door, not a shelf ---------- */
{const s=TALK.northlight,i=s.findIndex(e=>e&&e.l==='c');s.splice(i+1,s.length-i-1,
  ['','Down on the street, they can see it. And past the street, and past the valley, in every world he is pulling out of the sky.'],['','Under your feet, very faintly, four hundred clocks miss a tick.'],
  ['oracle','...Tiresome.'],['','Everyone is coming. The hatches are open. The door at the bottom of the Long Stair has never had this many people knock.'],
  {do:()=>{setF('act5');setF('c4');restAll();toast('TWO LIGHTS  ·  EVERYONE IS RESTED  ·  GO DOWN A HATCH',3.4);saveRun()}},{end:1},
  {l:'down'},['','The North Light is lit. It is calling. There is a clock over a hatch just down the beach.'],{end:1},{l:'x'})}

/* ---------- the end ---------- */
function finish(kind){setF('ended');const w=isW(),L=[];
 if(kind==='seal'){L.push('PAID IN FULL.','They wound all four hundred clocks forward, one at a time, with everybody helping. It took until morning. It was allowed to.','David walked up the Long Stair with the ten he had kept. Nobody had anything on account. He found that very dull. He stayed for toast.')}
 if(kind==='door'){L.push('SUPERVISED.','There is one clock on Hearthside Street now, by the Lantern. David winds it every morning at 7:02. It is not allowed to go backwards. Marcus supervises.','He counts the days. Out loud. Forwards. He is up to a number he has never said before and he says it like it tastes strange.')}
 if(kind==='light'){L.push('SHOW HIM THE LIGHT.','Erin held the Great Lantern up to a man who had not seen a new morning in four hundred tries.','He looked at it for a long time. Then he took his hat off. "I do not own this one," he said. "How tedious. How... no. What is the other word."','He keeps the Hour Garden now, with the door open. The flowers were always real. Thursdays he does the long beds. He brings gloves.')}
 L.push('');
 L.push('The cartridges went back on the shelf one at a time. Bessie got her lake. The Grub Mother got a visit, with the dog. The First Keeper put the order back the way she liked it.');
 L.push('The hatches are still there. They are just doors now. Derek has inspected all six. NONE ARE UP TO CODE.');
 if(F('grubmom_peace'))L.push('Old Thornback goes down the Root Door on Sundays. He brings honey. He tickles.');
 if(F('jobsite'))L.push('Marcus Waterworks, phase 1, is open. It is one hot tub. Erin has always known.');
 if(w){L.push(F('self_kind')?'Will shipped a small game about a street. He was not afraid of it.':'Will did not push to main for a week. Then he did. Nothing broke.');L.push(F('c2_true')?'Erin pinned a note above his desk, in pen: MAKE SOMETHING. DO NOT BE AFRAID OF IT.':'Erin added one line to the file: "Day 102. He slept until nine."')}
 else{L.push(F('self_kind')?'Erin replanted the front bed. Daisies. They are just daisies.':'Erin pulled the front bed up and left it bare for a season. Then she planted it again.');L.push(F('c2_true')?'HR was closed for one whole day. The street survived. Barely.':'The BACK TO NORMAL list got one new line at the top, in Will\'s handwriting: ERIN.')}
 L.push(F('together')?'They went in together and they came out together. It is in the file.':'They each faced their own. They walked home side by side anyway.');
 L.push(F('bibi_peace')?'King Bibi took the dome down. Temporarily. It has been down ever since.':'King Bibi came back. He always does.');
 L.push(F('date')?'The wedding book is open on the table by the fire. The SAVE THE DATE tab has a date in it. In pen. It is a day that has not happened yet.':'The wedding book is still by the fire. Nobody is in a hurry. There are days now.');
 L.push('Louie rated the whole thing 10/10. No notes. He is still the final boss.','','DAY 102 ON HEARTHSIDE STREET.','It has never been Day 102 before.','A slow day. Still a good day.','','THE SEEP','A Pocket Lantern story · North Coast Studios','You showed '+G.shown+' things the light.');
 const p=profLoad()[SEATS[0].prof];p.done[G.hero]=kind;G.flags.ending=kind;p.save=JSON.parse(JSON.stringify(G));profSave();ENDING={L,t:0,kind};DLG=null;MODE='ending';musKey='title'}
