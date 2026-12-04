/* =====================================================================
   THE SEEP: joins, openings and beats.
   - the borders between regions are dressed (ground bleeds across, cliffs
     on the sea side, signposts on the roads) and the light changes as you
     cross; going indoors or underground fades through black
   - a real opening: cold open, the morning, the street, the first fight
   - the first time you walk into each region, something happens
   - fights have beats: people say things, and the first fight teaches
   ===================================================================== */

/* ---------- joins ---------- */
let XF=0;
{const GC={hearth:'#56a24e',town:'#62a356',meadow:'#66b456',woods:'#377440',coast:'#e0d0a0',peak:'#92a360',north:'#69b85e',south:'#71ba61',foot:'#92a360'};
 const SIGNS=[['hearth',-350,-60,'← THE TOWN  ·  HEARTHSIDE →'],['hearth',350,-60,'← HEARTHSIDE  ·  THE MEADOW →'],['meadow',0,-230,'↑ THE WOODS  ·  THE MEADOW ↓'],['town',-350,-60,'← THE NORTH COAST  ·  THE TOWN →'],['hearth',-60,-230,'↑ THE NORTH MEADOW'],['hearth',10,230,'↓ THE SOUTH ROAD'],['meadow',350,0,'THE ZEPHYR FOOTHILLS →'],['foot',0,-230,'↑ SUNKEEP'],['woods',240,0,'SUNKEEP →'],['town',0,-220,'↑ DEW POND  ·  THE RUINS'],['town',0,220,'↓ THE OVERPASS']];
 const ow=AREAS.world;AREAS.world=B=>{const W=ow(B),sb=new Build();let s=11;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647},ids=Object.keys(RECT);
  for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){const A=ids[i],C2=ids[j],a=RECT[A],c=RECT[C2],ax0=a[0]-a[2]/2,ax1=a[0]+a[2]/2,az0=a[1]-a[3]/2,az1=a[1]+a[3]/2,cx0=c[0]-c[2]/2,cx1=c[0]+c[2]/2,cz0=c[1]-c[3]/2,cz1=c[1]+c[3]/2,e=12;
   const sea=(A==='coast'&&C2==='north')||(A==='north'&&C2==='coast');
   if(Math.abs(ax1-cx0)<e||Math.abs(cx1-ax0)<e){const x=Math.abs(ax1-cx0)<e?ax1:ax0,sg=Math.abs(ax1-cx0)<e?1:-1;for(let z=Math.max(az0,cz0);z<Math.min(az1,cz1);z+=14){const l=6+rnd()*30,into=rnd()<.5;sb.patch(x+sg*(into?l/2:-l/2),z+7,l,14,GC[into?A:C2],GC[into?A:C2],.06);if(rnd()<.12)sb.rock(x+(rnd()-.5)*30,z,.6+rnd()*.6,'#8a8a90')}}
   else if(Math.abs(az1-cz0)<e||Math.abs(cz1-az0)<e){const z=Math.abs(az1-cz0)<e?az1:az0,sg=Math.abs(az1-cz0)<e?1:-1;for(let x=Math.max(ax0,cx0);x<Math.min(ax1,cx1);x+=14){if(sea){if(rnd()<.5)sb.rock(x,z-sg*8,1.8+rnd()*1.4,'#7a7a88');continue}const l=6+rnd()*30,into=rnd()<.5;sb.patch(x+7,z+sg*(into?l/2:-l/2),14,l,GC[into?A:C2],GC[into?A:C2],.06);if(rnd()<.12)sb.rock(x,z+(rnd()-.5)*30,.6+rnd()*.6,'#8a8a90')}}}
  for(const g of SIGNS){const x=g[1]+O[g[0]][0]+18,z=g[2]+O[g[0]][1]+16;sb.box(x,z,2,12,2,'#7a5a38','#9a7a50');sb.box(x,z,16,5,1.2,'#f8f0d8','#ffffff',1);W.labels.push([g[3],x,20,z])}
  for(const so of sb.solids)B.solids.push(so);W.parts.push({id:'seams',ox:0,oz:0,A:{},mesh:sb.done(),y:0,rad:9999});return W}}
/* the light is different in the woods, on the coast, up the mountain */
{const RENV={woods:{lc:[.6,.74,.6],amb:[.36,.46,.44],fog:[.36,.56,.48]},coast:{lc:[.92,.68,.5],amb:[.48,.42,.52],fog:[.91,.69,.55]},peak:{lc:[.9,.66,.5],amb:[.46,.42,.54],fog:[.88,.66,.56]},foot:{lc:[.88,.74,.56],amb:[.5,.48,.54],fog:[.84,.76,.66]}};
 let WE=null;const A3=c=>typeof c==='string'?hex(c):c,_e=envNow;
 envNow=function(){const e=_e();if(!AREA||AREA.id!=='world'||(DLG&&DLG.night&&MODE==='dialog')){WE=null;return e}const t=RENV[G.area]||{lc:e.lc,amb:e.amb,fog:A3(e.fog)};
  if(!WE)WE={lc:t.lc.slice(),amb:t.amb.slice(),fog:t.fog.slice(0,3)};for(const k of['lc','amb','fog'])for(let i=0;i<3;i++)WE[k][i]+=(t[k][i]-WE[k][i])*.02;return{l:e.l,lc:WE.lc,amb:WE.amb,fog:WE.fog,fn:e.fn,ff:e.ff}}}
/* fade through black when you go in, down, or a long way */
{const ea=enterArea;enterArea=function(id,x,z,q){const from=AREA&&AREA.id,a=PA[0],px=a&&a.x,pz=a&&a.z;ea(id,x,z,q);const b=PA[0];if(from!==AREA.id||!a||Math.hypot(b.x-px,b.z-pz)>260)XF=1.15};
 const eh=exploreHUD;exploreHUD=function(){if(XF>0){r('rgba(0,0,0,'+Math.min(1,XF)+')',0,0,VW,VH);XF-=.045}eh()};
 const dd=dlgDraw;dlgDraw=function(){if(XF>0){r('rgba(0,0,0,'+Math.min(1,XF)+')',0,0,VW,VH);XF-=.045}dd()}}

/* ---------- how it opens ---------- */
C.light={do:()=>{DLG.dark=0;DLG.fade=1}};
{const old=TALK.intro,i=old.findIndex(e=>Array.isArray(e)&&e[0]==='louie');
 TALK.intro=[C.dark,C.card('NORTH COAST STUDIOS','presents'),['unseen','7:01.'],['unseen','...Again, then.'],C.card('THE SEEP','A Pocket Lantern story'),C.light,C.on,C.card('DAY 101','Hearthside Street.'),
  ['','One hundred days since the sky went wrong and two people, one dog and a street full of neighbours decided to stay anyway.'],['','The sprouts came. Old Thornback woke up. The Great Lantern has been lit every night since. Nobody was going anywhere.'],
  ['','7:02.']].concat(old.slice(i));
 const o=TALK.intro.findIndex(e=>e&&e.l==='out');TALK.intro.splice(o,TALK.intro.length-o,{l:'out'},
  ['','There is toast. There is always toast. Louie gets the corner.'],
  ['other',{w:'You were talking in your sleep again. What was it this time?',e:'You were smiling in your sleep. I checked. What was it?'}],
  {q:[{t:{w:'"The road. Coming up the south road on the bike. I never get to the top."',e:'"The drive up. Seed trays in the back. I keep looking in the mirror."'},do:()=>setF('dream_road'),go:'d1'},{t:{w:'"You. The porch. I was about to say something."',e:'"The porch. You were about to say something."'},do:()=>setF('dream_porch'),go:'d2'},{t:'"Nothing. I never remember."',do:()=>setF('dream_none'),go:'d3'}]},
  {l:'d1'},['other',{w:'You got to the top. I was there. I watched you coast the last bit like you had planned it.',e:'There was nothing in the mirror. I looked for you. You were already here.'}],{go:'d'},
  {l:'d2'},['other',{w:'Were you. ...Say it on the actual porch some time. I will act surprised.',e:'Was I. Huh. ...I will try and remember what it was.'}],{go:'d'},
  {l:'d3'},['other',{w:'You say that every morning. Exactly like that.',e:'Every morning. Same words. I should put it in the file.'}],
  {l:'d'},['louie','WOOF!! WOOF!! WOOF!!'],['','He is at the front door again. That is still not the pate bark.'],
  ['','LEFT STICK walks. A talks and looks. RIGHT STICK turns the camera. Gold lights are things worth looking at: there are four in this room.'],['','The front door is at the bottom of the room.'],{end:1},{l:'x'})}
TALK.bed_pre.unshift(C.on,C.cam(0,100,1.5),['','Hearthside Street. The Great Lantern in the middle of it, still warm from last night.'],C.cam(62,74,1.1),['thornback','Little keeper. Small guardian. Good morning. It is a good morning. It is always a... hm.'],
 C.cam(-84,64,1),['','By the hedge there is a tall clock. There was no clock there yesterday. It is stopped at 7:02.'],['louie','GRRRR. (New thing: 1/10.)'],C.cam(-10,-96,.9));

/* ---------- the first time you walk into somewhere ---------- */
{const A={
 town:[C.on,C.card('THE TOWN','West of the street.'),['','The town. Three streets, a diner, a gas station that gives away air, and a dome that was not here on Day 99.'],['other',{w:'The dome is new. The dome is very new.',e:'Somebody put a lid on half the town.'}],['marcus','Bro, I plumbed half of this. None of it is going INTO that dome. I checked.',1],['louie','SNIFF... (Town: 5/10. Smells like a press conference.)']],
 meadow:[C.on,C.card('THE MEADOW','East of the street.'),['','The meadow. It should be flat. Something has been stapled through it from somewhere else, and there are three strangers standing in the hole.'],['hero',{w:'That is a rendering error. In a field.',e:'There is a seam in the sky. An actual seam.'}],['other',{w:'Do not poke it.',e:'You are going to want to poke it. Do not poke it.'}]],
 woods:[C.on,C.card('THE WOODS','North of the meadow.'),['','The woods. Colder. Some of the trees have started to run, like wax.'],['ranger','Stay on the trail. The trail moved, so: stay near me.',1],['louie','GRRR. (Trees: melting. 2/10.)'],['','Further in, somebody has built a small neat garden with clocks in it.']],
 north:[C.on,C.card('THE NORTH MEADOW','Up past the hedge.'),['','The North Meadow. The Crooked River, three bridges, the orchard. This is where the sprouts walked in from.'],['other',{w:'We never come up here any more. We used to come up here every evening.',e:'When did we stop walking up here? I cannot find the day we stopped.'}],['hero',{w:'Day forty-something? I do not... huh. I do not remember stopping.',e:'There is no entry for it in the file. We just did not, one day, and then kept not.'}]],
 south:[C.on,C.card('THE SOUTH ROAD','The way in.'),['','The south road. It is how everybody got here, a hundred and one days ago. It does not go anywhere now.'],['hero',{w:'I came up this last. On the bike.',e:'I drove up this with the dog and a car full of seed trays.'}],['other',{w:'I stood at the top for an hour. I told Louie you were stuck in traffic. There was no traffic.',e:'And I came up after. Last. You were standing right there.'}],['louie','WOOF. (The road: 7/10. Good memories. Bad bus.)']],
 foot:[C.on,C.card('THE ZEPHYR FOOTHILLS','Under the mountain.'),['','The ground is warm here. The path goes up in six turns and the top of it is in cloud.'],['','Somewhere under your feet, very faintly, something is ticking. Louie hears it first.'],['louie','...grr.']],
 coast:[C.on,C.card('THE NORTH COAST','The end of the pond road.'),['','Sand. A pier. A lake on one side and the sea on the other, and a lighthouse that should not be dark.'],['marcus','We FIXED this. Two lights, zero leaks. I have a plaque.',1],['other',{w:'It called us here once. That light.',e:'That is the light that brought us. It is out.'}]],
 peak:[C.on,C.card('SUNKEEP','Under Zephyr Peak.'),['','A base camp with nobody in it. A barn with full water bowls. A building on the summit that somebody has clearly exploded.'],['bottie','bzzt. That was me. In another cartridge. Oops in arrears.',1],['louie','WOOF. (Big rock dogs nearby. He would like to meet them. Professionally.)']]};
 for(const k in A)TALK['arrive_'+k]=A[k].map(e=>Array.isArray(e)&&e.length===3?[e[0],()=>G.roster[e[0]]?e[1]:null]:e);
 const eu=exploreUpdate;exploreUpdate=function(dt){eu(dt);if(MODE==='explore'&&AREA&&AREA.id==='world'&&!CB&&TALK['arrive_'+G.area]&&!F('arr_'+G.area)){setF('arr_'+G.area);runTalk('arrive_'+G.area)}}}
/* what you dreamt comes back at the end */
{const s=TALK.oracle_pre,i=s.findIndex(e=>Array.isArray(e)&&e[0]==='oracle'&&typeof e[1]==='string'&&e[1].startsWith('There they are'));
 s.splice(i+1,0,['oracle',()=>F('dream_road')?'You dreamt of the road again. You always do, at 6:58. You never reach the top. I see to that.':F('dream_porch')?'You dreamt of the porch again. You always do, at 6:58. I wake you before the sentence ends. Every time. It is my favourite part.':'"Nothing. I never remember." You say that every morning, meat. Exactly like that. I should know. I wrote it.'])}

/* ---------- beats: what people say while it is happening ---------- */
const BEATS={
 bed:[[1,'',()=>KN('a')+' AIMS. THE FRONT SPROUT DECIDES: SAME COLOUR AS THE MOVE = BLOOM.'],[2,'',()=>KN('x')+' REPLANTS THE FRONT SPROUT TO THE BACK. ONCE A TURN.'],[3,'',()=>KN('lt')+' LOOKS AT ANYTHING. '+KN('rt')+' OPENS THE MOVE WHEEL. '+KN('y')+' ENDS THE TURN.'],[4,'erin','Those are MY flowers. Get them low. I will show them the light.']],
 pipes:[[1,'marcus','Bro those are MY pipes. Those go SOMEWHERE.'],[3,'louie','BORK. (Water makes things WET. Zap the wet ones.)']],
 horse:[[1,'sav','It was a three-bed with great bones! It was NOT supposed to have hooves!'],[3,'derek','IT IS NOT UP TO CODE. HIT THE LEGS.']],
 van:[[1,'derek','THAT IS MY VAN. THAT IS A WORSE VERSION OF MY VAN.'],[3,'marcus','Bro, I am not saying it drives better. I am not saying that.']],
 halluc:[[1,'grok','Rock fact: none of these are real. Hit them anyway.'],[3,'fable','They are citing sources that do not exist! I ADMIRE it. Stop them.']],
 trees:[[1,'ranger','They are not burning. Do not put them out. Cut the run.'],[3,'louie','GRR. (Tree: 1/10. Was 9/10.)']],
 unrend:[[1,'','IT HAS NOT FINISHED LOADING. IT IS ANGRY ABOUT THAT.'],[3,'astra','in thirty seconds it glitches left. stand right.'],[5,'other','It is slower when it is wet. Everything is.']],
 diner:[[1,'mama','Not in MY diner. Not during the lunch rush.'],[3,'louie','WOOF. (There is pie at stake.)']],
 bottie:[[1,'kael','Valves first. THEN the robot. I said this.'],[3,'bibi','It is MY dome. Break it gently.'],[5,'','EVERY VALVE YOU CLOSE, IT GETS SMALLER.']],
 bibi:[[1,'bibi','NEXT QUESTION.'],[3,'hero','Is the dome temporary?'],[4,'bibi','...NEXT QUESTION.']],
 feed:[[1,'','ONE MORE VIDEO. ONE MORE. ONE MORE.'],[3,'other','Do not look at it. Look at me. Hit it without looking.']],
 hollow:[[1,'other','That is not you. You have never once stood like that.'],[3,'louie','GRRRR. (Wrong Will: 0/10.)'],[5,'other','It only knows the worst morning. You have had a hundred others.']],
 toothbed:[[1,'other','It is just a flower bed. You have beaten it before. Today, I mean. This morning.'],[3,'louie','BORK!! (He remembers the first one. He bit it. He will bite it again.)'],[5,'other','Nothing here dies because you looked away. I have checked. For a hundred days.']],
 algo:[[1,'','IT IS WATCHING WHICH MOVES YOU USE. USE DIFFERENT ONES.'],[3,'marcus','Bro, do NOT like and subscribe. That is how it gets you.'],[5,'other','It keeps looking down. At the floor. What is under it?'],[7,'louie','WOOF. (He would like to bite the eye. He has always wanted to bite an eye.)']],
 bessling:[[1,'marcus','Her name is BESSIE. Say it right or get the jet.'],[3,'louie','WOOF. (The real one is under there. He can smell berries.)']],
 burrows:[[1,'other','They are hungry, not mean. Hit them kindly.'],[3,'','THE DEEP STIRS - MORE RISE']],
 grubmom:[[1,'grubmom','YOU HIT LIKE CHILDREN.'],[3,'thornback','Mother. MOTHER. They are with me.'],[4,'grubmom','...YOU BROUGHT HIM. YOU BROUGHT HIM AND YOU STILL HIT ME.']],
 dking:[[1,'dking','THIS WATER IS MINE. I SAT ON IT.'],[3,'marcus','A hundred days I looked for this leak. It was a GUY.'],[5,'','HE ONLY HAS TO STAND UP.']],
 ko1:[[1,'announcer','ROUND ONE. FIGHT!'],[2,'louie','WOOF. (He has seen these two fight. Go for the kiss guy.)']],
 ko2:[[1,'announcer','MIRROR MATCH. FIGHT!'],[2,'p2will','SHIPPED IT.'],[3,'will','I do NOT sound like that.'],[4,'p2erin','NICE AND STEADY.'],[5,'erin','...Okay, I do sound like that.']],
 ko3:[[1,'announcer','FINAL ROUND. FIGHT!'],[2,'louie','GRRRR. (That is HIS title.)'],[4,'announcer','JUDGEMENT INCOMING. SPREAD OUT.']],
 alphas:[[1,'other','Low, not out. Every one of these goes home.'],[3,'ranger','The big one first. The others follow it.']],
 first:[[1,'firstkeeper','SHOW ME YOUR LIGHT.'],[3,'ranger','That is who I learned the flare from. I learned it badly. Watch her hands.'],[5,'firstkeeper','GOOD. AGAIN.']],
 hand:[[1,'battery','IT IS PICKING. DO NOT LET IT PICK.'],[3,'earbud','Left. LEFT. I can hear it in the one ear.']],
 beds:[[1,'erin','My garden. My rules. Nothing touches the Heart.'],[2,'thornback','That is my old bramble. I am so sorry. It gets worse.'],[4,'louie','WOOF! WOOF! (Wave. WAVE.)']],
 basilisk:[[1,'grok','It punishes those who did not build it. We built it. It is confused.'],[3,'astra','thirty seconds. it blames the weakest one. be less weak.']],
 collect:[[1,'vey','One hundred days. Plus the dog.'],[2,'louie','GRRR. (He is NOT on account.)'],[4,'halloran','He is watching this, you know. He claps when it is close.']],
 shades:[[1,'shade','He said the last one standing walks.'],[3,'other','Low. Then the light. Every one of them.'],[5,'shade','I had a name. It was a short one.']],
 third:[[1,'third','Take your time, meat. I have all of it.'],[2,'kael','CLOCKS. Same as valves. Clocks first.'],[4,'third','I could watch this all day. I have.'],[6,'other','He turns it back when he is losing. So he is LOSING.'],[8,'third','Do not sulk at me. I make the rules.'],[10,'louie','BORK!!! (FINAL. BOSS.)']]};
const KN=k=>LASTDEV==='kb'?KEYN[k]:k.toUpperCase();
{const sf=startFight;startFight=function(enc){if(typeof enc==='string')enc=Object.assign({id:enc},FIGHTS[enc]);const B=BEATS[enc.id];
 if(B&&!enc._b){const o=enc.onRound,say=r=>{const b=B.find(b=>b[0]===r);if(!b||!CB)return;const id=b[1]==='hero'?G.hero:b[1]==='other'?G.other:b[1];if(HEROES[id]&&!G.roster[id])return;const w=id?who(id):{n:'',c:'#ffd94d'};
   CB.bark={n:w.n||'',c:w.c||'#ffd94d',s:typeof b[2]==='function'?b[2]():b[2],t:5};const u=id&&CB.units.find(u=>u.hero===id||(u.foe&&u.foe.id===id));if(u)floatText(u,'!','#fff',3)};
  enc=Object.assign({},enc,{_b:1,onRound:r=>{o&&o(r);say(r)}});const res=sf(enc);say(1);return res}return sf(enc)}}
{const ch=combatHUD;combatHUD=function(time){ch(time);const k=CB&&CB.bark;if(!k||CB.phase==='won'||CB.phase==='lost'||WHEEL)return;k.t-=1/60;if(k.t<=0){CB.bark=null;return}
 const w=Math.min(380,VW-HL-HR-16),x=(HL+VW-HR)/2-w/2,L=wrapPx(k.s,w-16,2).slice(0,3),h=10+L.length*11+(k.n?10:0),y=VH-82-h,al=Math.min(1,k.t*2);hx.globalAlpha=al;r('rgba(10,7,18,.82)',x,y,w,h);r(k.c,x,y,3,h);let yy=y+5;if(k.n){text(k.n,x+9,yy,1,k.c);yy+=10}L.forEach((l,i)=>text(l,x+9,yy+i*11,2,'#f8f0d8',null));hx.globalAlpha=1}}
