/* ---------------- v0.74 more to earn, and how it all fits together ----------------
   Skates with something in them, more sticks, tape, pucks and steel. Three new kinds of thing: the horn you score to, what happens when you score,
   and what comes off your blades. Upgrades reach perks, badges reach LEGEND by being used, career ladders pay as your numbers climb, and the
   collection pays for filling it. The Road goes on to a hundred. */

/* ---- skates: a pair is on your feet, and it's worth something ---- */
const SKATES=[{id:'sk0',n:'HAND-ME-DOWNS',c:'#1c1a24',cost:0,buff:{},d:'Somebody\'s cousin\'s. They fit if you believe.'},
 {id:'sk1',n:'THE RENTALS',c:'#7a5038',c2:'#e88020',cost:120,buff:{chk:2},d:'Size on the heel in orange. They weigh what they weigh.'},
 {id:'sk2',n:'GAS-N-GO CRUISERS',c:'#c83030',c2:'#ffd94d',cost:260,rank:1,buff:{sta:4},d:'VERN: "I WEAR THEM BEHIND THE COUNTER."'},
 {id:'sk3',n:'TUBE SKATES',c:'#e8dcc8',c2:'#8a5a3a',cost:400,rank:1,buff:{pas:3,hnd:1},d:'Pappy\'s style. Leather, laces, no ankle support, no complaints.'},
 {id:'sk4',n:'CAGE BOOTS',c:'#3a3a48',c2:'#e84a5f',cost:600,rank:2,buff:{chk:5},d:'Steel in the toe. Open gym rules.'},
 {id:'sk5',n:'DRAIN RUNNERS',c:'#20a0a8',c2:'#f06828',cost:800,rank:2,buff:{spd:3,sta:1},d:'BRICK: "ALL GAS, BRO. ON YOUR FEET, BRO."'},
 {id:'sk6',n:'VALVE CREW BOOTS',c:'#3a4a5a',c2:'#ff8a3a',cost:1000,rank:3,buff:{sht:4,sta:2},d:'KAEL: "YOU PLANT, THEN YOU TURN IT. SAME AS A VALVE."'},
 {id:'sk7',n:'THE DANCERS',c:'#f0f0f4',c2:'#f078a8',cost:1200,rank:3,buff:{hnd:6},d:'Toe picks filed off. Mostly.'},
 {id:'sk8',n:'ZOOMERS',c:'#e8a050',c2:'#ffffff',cost:1800,rank:4,buff:{spd:6},d:'LOUIE has four of them. He needs four.'},
 {id:'sk9',n:'MAYORAL PATENTS',c:'#1c2440',c2:'#e8c25a',cost:2600,rank:5,buff:{spd:3,hnd:3,pas:3},d:'Shiny enough to read a speech in. Temporarily.'},
 {id:'sk10',n:'FIRST ICE',c:'#bfe8ff',c2:'#ffffff',cost:4200,rank:6,buff:{spd:4,sta:4,hnd:3,sht:2},d:'THE ELDER: "THE POND FROZE. SOMEBODY STEPPED ON IT. THESE."'},
 {id:'sk11',n:'FLOOD CREW WADERS',c:'#2850c0',c2:'#7de3ff',cost:700,need:'c7',needT:'SOAK ON 5 DAYS',buff:{sta:4,pas:2},d:'MORT: "NOT SKATES. THEN I PUT A BLADE ON."'},
 {id:'sk12',n:'ROAD WORN',c:'#ff8a3a',c2:'#24222c',cost:1,need:'road',needT:'THE ROAD, STEP 58',buff:{spd:3,sht:3,hnd:2},d:'Resoled eleven times. None of it is the original skate.'}];
/* ---- more sticks ---- */
STICKS.push({id:'st9',n:'SNOWMAN\'S ARM',c:'#6a4a32',c2:'#e8f0fb',cost:220,rank:0,buff:{pas:2,hnd:1}},{id:'st10',n:'THE CURTAIN ROD',c:'#c8a060',c2:'#8a2a3a',cost:380,rank:1,buff:{sta:4}},{id:'st11',n:'BOULDER SPLITTER',c:'#7a7a86',c2:'#4a4a58',cost:750,rank:2,buff:{chk:4,sta:2}},
 {id:'st12',n:'THE BOOM MIC',c:'#24222c',c2:'#9a9aa6',cost:1100,rank:3,buff:{pas:6}},{id:'st13',n:'SIGNAL FLARE',c:'#e84a5f',c2:'#ffd94d',cost:1400,rank:3,buff:{spd:2,sht:4}},{id:'st14',n:'THE BIG VALVE',c:'#3a4a5a',c2:'#ff8a3a',cost:1900,rank:4,buff:{sht:4,chk:4}},
 {id:'st15',n:'THE BUCKET HANDLE',c:'#c8ccd8',c2:'#2850c0',cost:900,rank:0,need:'a23',needT:'WIN THE CUP',buff:{sht:3,hnd:3,pas:2}},{id:'st16',n:'THE PERCH ROD',c:'#f8d030',c2:'#2a6a3a',cost:700,rank:0,need:'b29',needT:'CATCH THE GOLDEN PERCH',buff:{hnd:6}},
 {id:'st17',n:'THE WALKING STICK',c:'#8a6448',c2:'#ff8a3a',cost:1,rank:0,need:'road',needT:'THE ROAD, STEP 72',buff:{spd:3,sta:4,pas:2}});
for(const s of STICKS)ITEM[s.id]=s;
/* ---- more tape, pucks and steel ---- */
TAPES.push({id:'tp7',n:'CANDY CANE TAPE',c:'#f0f0f4',c2:'#c83030',cost:110,rank:1,d:'It is not for eating. RUBY: "IT IS A LITTLE FOR EATING."'},{id:'tp8',n:'TARTAN',c:'#2a6a3a',c2:'#c83030',cost:140,rank:1,d:'Off the arm of Hank\'s chair.'},{id:'tp9',n:'GOLD LEAF',c:'#f8d030',c2:'#fff3b0',cost:500,rank:4,d:'Real. Do not tell Gary.'},{id:'tp10',n:'ROAD TAPE',c:'#24222c',c2:'#ffd94d',cost:1,need:'road',needT:'THE ROAD, STEP 43',d:'The dotted line, all the way round.'});
PUCKS.push({id:'pk9',n:'A ROCK',c:'#7a7a86',c2:'#9a9aa6',cost:60,d:'HANK: "THAT ONE CAME DOWN ON ITS OWN."'},{id:'pk10',n:'THE COOKIE',c:'#c8965a',c2:'#5a3418',cost:180,rank:1,d:'JUNE baked it. It is harder than the puck.'},{id:'pk11',n:'8 BALL',c:'#101014',c2:'#ffffff',cost:280,rank:2,d:'It says ASK AGAIN LATER. You do not have time.'},{id:'pk12',n:'NORTHERN PUCK',c:'#58f0b0',c2:'#9070d0',cost:1,glow:1,need:'road',needT:'THE ROAD, STEP 66',d:'Pappy watched the sky fall on the pond. This is a bit of it.'});
STEELS.push({id:'sl5',n:'COPPER STEEL',c:'#c87840',cost:240,rank:1,d:'Off the Gas-N-Go\'s old pipes. Vern has not noticed.'},{id:'sl6',n:'EMBER STEEL',c:'#ff5a2a',cost:700,rank:4,d:'Looks hot. Is not hot. Mort checked with his tongue.'},{id:'sl7',n:'AURORA STEEL',c:'#58f0b0',cost:1,need:'road',needT:'THE ROAD, STEP 84',d:'You leave a little light behind.'});
/* ---- and a few more clothes ---- */
DRIP.push({id:'db21',slot:'boot',n:'CANDY SKATES',c:'#f078a8',cost:180,rank:1},{id:'db22',slot:'boot',n:'FOREST SKATES',c:'#2a6a3a',cost:160},{id:'dg21',slot:'glove',n:'COPPER GLOVES',c:'#c87840',cost:200,rank:2},
 {id:'dh21',slot:'hat',n:'CANDY CANE TOQUE',c:'#c83030',c2:'#ffffff',p:'#ffffff',cost:220,rank:1,say:'RUBY put one on the snowman first. He gave it back.'},{id:'ds21',slot:'scarf',n:'TARTAN SCARF',c:'#2a6a3a',c2:'#c83030',cost:200,rank:1,say:'HANK: "IT WAS MY CHAIR\'S."'},
 {id:'dw33',slot:'sweater',n:'FIVE HOLE \'86',c:'#0a2a4a',s:'#f078a8',s2:'#58d078',k:'#ffd94d',nc:'#ffd94d',cost:500,need:'c5',needT:'25 ON THE CABINET',say:'NO CONTINUES, across the back. Under the number. Small.'},
 {id:'dw34',slot:'sweater',n:'THE BAG MAN',c:'#8a2a3a',s:'#e8e4f5',k:'#e8e4f5',cost:420,need:'c4',needT:'40 ON THE HEAVY BAG',say:'MARCUS: "BRO. YOU HIT IT FORTY TIMES. ARE YOU OK, BRO."'},
 {id:'dw35',slot:'sweater',n:'LEGEND',c:'#24222c',s:'#9ff5ff',s2:'#ffffff',k:'#9ff5ff',nc:'#9ff5ff',cost:1,need:'road',needT:'THE ROAD, STEP 80',say:'NIGEL: "LEGEND OF WHAT, HAL?" HAL: "OF THIS."'});
for(const d of DRIP)DRIPX[d.id]=d;

/* ---- the horn: what they play when you score. Notes are [pitch, start, length, voice] ---- */
const HORNS=[{id:'hn0',n:'THE BIG HORN',cost:0,q:null,d:'Every rink has one.'},
 {id:'hn1',n:'THE VAN',cost:120,q:[[392,0,.18],[494,0,.18],[392,.26,.7],[494,.26,.7]],d:'GARY: "YEP."'},
 {id:'hn2',n:'SHAVE AND A HAIRCUT',cost:180,q:[[523,0,.14],[392,.2,.09],[392,.31,.09],[440,.42,.18],[392,.63,.2],[494,1.05,.18],[523,1.27,.4]],d:'Everybody finishes it. Everybody.'},
 {id:'hn3',n:'GOAT',cost:220,rank:1,v:'sawtooth',q:[[620,0,.12],[560,.1,.12],[610,.2,.12],[540,.3,.12],[600,.4,.14],[500,.52,.4]],d:'Not a compliment. It is a goat.'},
 {id:'hn4',n:'CABINET WIN',cost:300,rank:1,v:'square',q:[[523,0,.08],[659,.08,.08],[784,.16,.08],[1047,.24,.08],[784,.34,.08],[1047,.42,.36]],d:'From the back of the Gas-N-Go.'},
 {id:'hn5',n:'THE FIGHT CARD',cost:450,rank:2,v:'sawtooth',q:[[196,0,.12],[196,.16,.12],[196,.32,.12],[262,.48,.5],[330,.48,.5],[392,.48,.5],[523,1.02,.6]],d:'Off the Knockout tour. Gas Guy mutes it.'},
 {id:'hn6',n:'ON TWO, ON TWO',cost:450,rank:2,v:'square',q:[[330,0,.1],[330,.14,.1],[440,.3,.3],[330,.7,.1],[330,.84,.1],[494,1,.4]],d:'Break. No. ON TWO.'},
 {id:'hn7',n:'FOUR CHORDS',cost:500,need:'c6',needT:'PLAY A WHOLE SET',v:'triangle',q:[[330,0,.4],[392,0,.4],[494,0,.4],[262,.4,.4],[330,.4,.4],[392,.4,.4],[392,.8,.4],[494,.8,.4],[587,.8,.4],[294,1.2,.7],[370,1.2,.7],[440,1.2,.7]],d:'Yours. You played it. In your socks.'},
 {id:'hn8',n:'THE DOME ORGAN',cost:900,rank:4,v:'triangle',q:[[262,0,.28],[330,0,.28],[392,0,.28],[349,.3,.28],[440,.3,.28],[523,.3,.28],[392,.6,.28],[494,.6,.28],[587,.6,.28],[523,.92,.9],[659,.92,.9],[784,.92,.9]],d:'Mayor Glenn bought an organ. Nobody asked with what.'},
 {id:'hn9',n:'THE LONG NOTE',cost:1,need:'road',needT:'THE ROAD, STEP 48',v:'sine',q:[[220,0,1.8],[330,.25,1.6],[440,.5,1.4],[554,.75,1.2],[659,1,1.1]],d:'Carries right across the pond. People come out to look.'}];
for(const h of HORNS)if(h.q)SFX[h.id]=()=>{for(const[f,at,len]of h.q)setTimeout(()=>{snd(f,len,f,h.v||'sawtooth',.06);if(!h.v)snd(f/2,len,f/2,'sawtooth',.04)},at*1000)};
/* ---- what happens when you score ---- */
const GOALFX=[{id:'gx0',n:'NOTHING FANCY',cost:0,d:'It went in. That is plenty.'},{id:'gx1',n:'CONFETTI',cost:200,d:'June throws it. June also sweeps it up.'},{id:'gx2',n:'SNOW GLOBE',cost:260,rank:1,d:'Somebody shook the rink.'},{id:'gx3',n:'SPARKS',cost:350,rank:1,d:'Off the iron. Off the ice. Off everything.'},
 {id:'gx4',n:'FIREWORKS',cost:600,rank:2,d:'Not just at the Pond any more. Indoors, too. Nobody signed off on that.'},{id:'gx5',n:'LANTERNS',cost:700,rank:3,d:'A dozen little lights, straight up.'},{id:'gx6',n:'PUCK FOUNTAIN',cost:900,rank:3,d:'Where was he keeping them?'},
 {id:'gx7',n:'IT IS RAINING PERCH',cost:800,need:'b29',needT:'CATCH THE GOLDEN PERCH',d:'PAPPY: "NOW HOLD ON."'},{id:'gx8',n:'GOLD RAIN',cost:2000,rank:5,d:'It is foil. It is mostly foil.'},{id:'gx9',n:'NORTHERN LIGHTS',cost:1,need:'road',needT:'THE ROAD, STEP 90',d:'For about two seconds the whole sky comes down to have a look.'}];
/* ---- what comes off your blades at full tilt ---- */
const TRAILS=[{id:'tr0',n:'SNOW',cost:0,d:'What comes off everybody\'s.'},{id:'tr1',n:'TEAL',c:['#40c8b0'],cost:150,d:'Side of the light.'},{id:'tr2',n:'ORANGE',c:['#ff8a3a'],cost:150,d:'Side that ships it.'},{id:'tr3',n:'BUBBLEGUM',c:['#f078a8','#ffc0dc'],cost:220,rank:1,d:'Smells like it too. Do not ask how.'},
 {id:'tr4',n:'EMBERS',c:['#ff5a2a','#ffd94d'],g:1,cost:500,rank:2,d:'You are not on fire. You look like you are on fire.'},{id:'tr5',n:'BUBBLES',c:['#bfe8ff','#ffffff'],b:1,cost:450,rank:2,d:'From the hot tub, probably.'},{id:'tr6',n:'MIDNIGHT',c:['#2a2440','#5a4a8a'],cost:600,rank:3,d:'Night shift. You leave a bit of it behind.'},
 {id:'tr7',n:'GOLD DUST',c:['#f8d030','#fff3b0'],g:1,cost:1500,rank:5,d:'Somebody is following you with a dustpan.'},{id:'tr8',n:'THE CATCH',c:['#58d8b0','#f8d030'],cost:400,need:'b28',needT:'CATCH 10 THINGS',d:'Little silver ones.'},{id:'tr9',n:'AURORA',c:['#58f0b0','#58a8f8','#9070d0'],g:1,cost:1,need:'road',needT:'THE ROAD, STEP 62',d:'Green, then blue, then a colour with no name.'}];
/* the three of them and the skates live with the rest of the gear */
const GKEYS=[['skate',SKATES],['horn',HORNS],['gfx',GOALFX],['trail',TRAILS],['tape',TAPES],['puck',PUCKS],['steel',STEELS]];
function earnS(){const g=S.gear||(S.gear={});if(!g.own)g.own=['tp0','pk0','sl0'];for(const[k,L]of GKEYS)if(!g[k]||!L.some(x=>x.id===g[k]))g[k]=L[0].id;return g}
const gearOn=k=>{const g=earnS(),L=GKEYS.find(x=>x[0]===k)[1];return L.find(x=>x.id===g[k])||L[0]};
const gearHas=it=>!it.cost||earnS().own.includes(it.id);
function skateBuff(k){const b=gearOn('skate').buff;return b&&b[k]||0}

/* ---- goal effects and trails: one little pile of particles ---- */
const GFX=[];
const GFXN={gx1:70,gx2:80,gx3:46,gx5:14,gx6:26,gx7:16,gx8:60,gx9:26};
function goalFx(p){if(!p||p.human!=='local'||p.lp)return;const id=gearOn('gfx').id;if(id==='gx0')return;if(id==='gx4'){fireworks(4);return}goalFxAt(id,p.x,p.z)}
function goalFxAt(id,x,z){const tf=id==='gx10';if(tf)id='gx1';const n=GFXN[id]||0;for(let i=0;i<n&&GFX.length<240;i++){const a=Math.random()*6.283,R=Math.random(),q={k:id,t:-R*.35,x,z,y:2,vx:Math.cos(a),vz:Math.sin(a),r:rnd(-4,4),s:1,c:BULB[(Math.random()*5)|0]};
  if(tf){q.tf=1;q.c=[.97,.95,.88]}if(id==='gx1')Object.assign(q,{vx:q.vx*rnd(8,34),vz:q.vz*rnd(8,34),vy:rnd(34,64),g:42,d:3.2,dr:1.3});else if(id==='gx2')Object.assign(q,{x:x+q.vx*rnd(4,44),z:z+q.vz*rnd(4,44),y:rnd(6,44),vx:q.vz*26,vz:-q.vx*26,vy:rnd(-4,4),g:3,d:3.4,dr:.1,sw:1});
  else if(id==='gx3')Object.assign(q,{vx:q.vx*rnd(30,80),vz:q.vz*rnd(30,80),vy:rnd(14,56),g:78,d:1.1,dr:.6,t:-R*.7});else if(id==='gx5')Object.assign(q,{x:x+q.vx*rnd(3,30),z:z+q.vz*rnd(3,30),vx:rnd(-2,2),vz:rnd(-2,2),vy:rnd(9,15),g:-1.5,d:4.2,dr:0});
  else if(id==='gx6')Object.assign(q,{vx:q.vx*rnd(8,26),vz:q.vz*rnd(8,26),vy:rnd(44,66),g:70,d:2.4,dr:.1,t:-i*.05});else if(id==='gx7')Object.assign(q,{x:x+q.vx*rnd(2,40),z:z+q.vz*rnd(2,40),y:rnd(50,80),vx:0,vz:0,vy:0,g:60,d:3,dr:0,t:-R*.9});
  else if(id==='gx8')Object.assign(q,{x:x+q.vx*rnd(0,46),z:z+q.vz*rnd(0,46),y:rnd(40,70),vx:rnd(-3,3),vz:rnd(-3,3),vy:-10,g:9,d:3.6,dr:1,t:-R*1.4});else if(id==='gx9')Object.assign(q,{x:x-60+i*4.8,z:z-16,y:26,vx:0,vz:0,vy:0,g:0,d:3.2,dr:0,t:-.05*Math.abs(i-13),i});
  GFX.push(q)}}
/* the trail: a puff off each skate while you're moving */
let trailT=0;
function trailFx(p,dt){if(p.human!=='local'||p.lp||p.box>0||dt<=0)return;const T=gearOn('trail');if(T.id==='tr0')return;const sp=hyp(p.vx,p.vz);if(sp<36||p.land)return;trailT+=dt*sp/46;if(trailT<.026)return;trailT=0;const s=Math.random()<.5?-1:1,l=sp||1,ux=p.vx/l,uz=p.vz/l;
 if(GFX.length<240)GFX.push({k:'tr',b:T.b,gl:T.g,t:0,x:p.x-ux*3+uz*s*1.6,z:p.z-uz*3-ux*s*1.6,y:1,vx:-ux*4+rnd(-3,3),vz:-uz*4+rnd(-3,3),vy:T.b?rnd(3,8):rnd(1,5),g:T.b?-2:T.g?2:9,d:T.b?1.5:.95,dr:1.4,r:0,s:T.b?rnd(.7,1.3):1,c:hex(T.c[(Math.random()*T.c.length)|0])})}
function drawGfx(){const dt=ADT;for(let i=GFX.length-1;i>=0;i--){const q=GFX[i];q.t+=dt;if(q.t<0)continue;if(q.t>q.d){GFX.splice(i,1);continue}const u=q.t/q.d,a=u<.7?1:(1-u)/.3;q.vx*=1-q.dr*dt;q.vz*=1-q.dr*dt;q.vy-=q.g*dt;if(q.k==='gx1'&&q.vy<-13)q.vy=-13;q.x+=q.vx*dt;q.z+=q.vz*dt;q.y+=q.vy*dt;
  if(q.sw){const w=Math.sin(q.t*3+q.r)*20*dt;q.x+=w}if(q.y<.5&&q.g>0){q.y=.5;if((q.k==='gx6'||q.k==='gx7'||q.k==='gx3')&&q.vy<-12){q.vy*=-.42;q.vx*=.7;q.vz*=.7}else{q.vy=0;q.vx=q.vz=0}}
  const k=q.k;if(k==='tr')sprite(q.x,q.y,q.z,q.b?1.9*q.s:3.6+3.2*u,q.c,(q.b?.85:.8)*(1-u),!!q.gl);
  else if(k==='gx1'||k==='gx8'){mPush();mT(q.x,q.y,q.z);mRY(q.t*q.r*2);mRX(q.t*(6+q.r));q.tf?mS(1.9):mS(1.3,.12,.9);drawT(MESH.cube,{c:k==='gx8'?[1,.82+.18*Math.sin(q.t*14+q.r),.3]:q.c,a,unlit:true});mPop();if(k==='gx8')sprite(q.x,q.y,q.z,2.4,[1,.85,.3],.35*a,true)}
  else if(k==='gx2')sprite(q.x,q.y,q.z,1.8,[1,1,1],.85*a,false);else if(k==='gx3')sprite(q.x,q.y,q.z,2.2*(1-u*.6),u<.3?[1,.95,.7]:[1,.6,.2],a,true);
  else if(k==='gx5'){sprite(q.x+Math.sin(q.t*1.3+q.r)*1.4,q.y,q.z,7,[1,.72,.3],.55*a*Math.min(1,q.t*3),true);sprite(q.x+Math.sin(q.t*1.3+q.r)*1.4,q.y,q.z,2.6,[1,.93,.7],.95*a*Math.min(1,q.t*3),true)}
  else if(k==='gx6'){mPush();mT(q.x,q.y,q.z);mRX(q.t*q.r*1.6);mRZ(q.t*q.r);mS(1.2);draw(RK.puck);mPop()}
  else if(k==='gx7'){const f=q.y<=.6?Math.sin(q.t*26)*.5:0;mPush();mT(q.x,q.y+.4,q.z);mRY(q.r+f);mRZ(f*.6);mS(.7,1.2,3);draw(MESH.cube,{c:q.r>3.2?[.97,.82,.19]:[.35,.72,.6]});mT(0,0,-.62);mS(.7,1.1,.32);draw(MESH.cube,{c:[.25,.55,.45]});mPop()}
  else if(k==='gx9'){const w=.5+.5*Math.sin(q.t*3+q.i*.5),e=Math.min(1,q.t*2.5)*a;for(let j=0;j<3;j++)sprite(q.x+Math.sin(q.t*1.1+q.i*.3)*5,q.y+j*9+w*5,q.z,17,j===0?[.35,.95,.7]:j===1?[.3,.7,1]:[.55,.4,.9],(.2+.2*w)*e,true)}}}

/* ---- upgrade perks: at +3, +6 and +10 an attribute hands you a level of a badge on top of whatever you bought ---- */
const PERKL=[3,6,10];
const PERKS={spd:['edge','hound','edge'],sht:['quick','snipe','clutch'],hnd:['velcro','soft','flash'],pas:['tape','draw','vision'],chk:['wall','freight','shin'],sta:['wind','motor','wind']};
BADGES.push({id:'hound',cat:'D',n:'PUCK HOUND',d:'You reach further for a loose puck.',req:['spd',55,68,80,92]},{id:'freight',cat:'D',n:'FREIGHT TRAIN',d:'You are harder to move, and you move them.',req:['chk',58,70,82,93]},
 {id:'soft',cat:'H',n:'SOFT HANDS',d:'Rough ice bobbles the puck off you less.',req:['hnd',50,62,74,86]},{id:'draw',cat:'P',n:'DRAW KING',d:'More room for error on the faceoff.',req:['hnd',52,64,76,88]});
for(const b of BADGES)BADGE[b.id]=b;
/* LEGEND: not for sale. Ice a badge out, then do the thing it is about this many times */
const FEAT={snipe:['goals',100,'GOALS'],quick:['goals',60,'GOALS'],onet:['onet',20,'ONE-TIMERS'],garbage:['dirtyG',20,'REBOUNDS AND TIPS'],clutch:['wins',40,'WINS'],silk:['moves',300,'MOVES'],velcro:['games',50,'GAMES'],flash:['mvG',20,'GOALS OFF A DEKE'],edge:['games',60,'GAMES'],soft:['moves',200,'MOVES'],
 tape:['ast',40,'ASSISTS'],vision:['ast',75,'ASSISTS'],wind:['games',40,'GAMES'],draw:['draws',40,'DRAWS WON'],pick:['stl',75,'TAKEAWAYS'],wall:['hits',120,'CHECKS'],chin:['scraps',10,'SCRAPS WON'],motor:['games',80,'GAMES'],shin:['blk',40,'SHOTS BLOCKED'],hound:['stl',50,'TAKEAWAYS'],freight:['hits',80,'CHECKS']};
const badgeLegend=id=>!!(S.bd&&(S.bd[id]|0)>=4&&FEAT[id]&&lifeN(FEAT[id][0])>=FEAT[id][1]);
const perkLv=id=>{let n=0;for(const a in PERKS)PERKS[a].forEach((b,i)=>{if(b===id&&(S.up&&S.up[a]|0)>=PERKL[i])n++});return n};
const badgeLv=id=>((S.bd&&S.bd[id])|0)+perkLv(id)+(badgeLegend(id)?1:0);
/* everything your skater takes onto the ice */
function badgeAll(){const o={};for(const b of BADGES){const l=badgeLv(b.id);if(l)o[b.id]=l}return o}
function perkText(k,l){const i=PERKL.findIndex(x=>x>l);return i<0?'All three perks.':'At +'+PERKL[i]*3+': '+BADGE[PERKS[k][i]].n+' goes up a level.'}
function badgesMenu(){smartsInit();const m=openMenu({title:'RINK SMARTS',sub:()=>BADGES.filter(b=>badgeLv(b.id)).length+' OF '+BADGES.length+' ON · '+BADGES.filter(b=>badgeLegend(b.id)).length+' LEGEND · POINTS '+Object.keys(BCAT).map(c=>c+' '+S.bp[c]).join(' '),rows:()=>{const a=myAttr(),R=[{t:'HOW THIS WORKS',col:'#ffd94d',on:badgeHow}];
 for(const c in BCAT){R.push({sep:1,t:BCAT[c][0]+' · '+S.bp[c]+' POINTS · '+S.bxp[c]+'/100 XP'});
  for(const b of BADGES.filter(b=>b.cat===c)){const lv=S.bd[b.id]|0,nx=lv+1,need=b.req[nx],have=a[b.req[0]],cost=nx,F=FEAT[b.id],lg=badgeLegend(b.id),pk=perkLv(b.id),can=nx<=4&&have>=need&&S.bp[c]>=cost;
   R.push({t:b.n+(pk?' +'+pk:''),col:lg?'#ff9af0':lv?BTC[lv]:pk?'#e8e4f5':BTC[0],r:lg?'LEGEND':lv>=4?Math.min(F[1],lifeN(F[0]))+'/'+F[1]:(lv?BTIER[lv]+' > ':'')+BTIER[nx]+' · '+cost+' PT',rc:lg?'#ff9af0':nx>4?BTC[4]:can?'#58d078':'#8d84a8',
    d:b.d+(pk?' Your upgrades add '+pk+(pk>1?' levels.':' level.'):'')+(lg?' As good as it gets.':lv<4?' '+BTIER[nx]+' needs '+ATTRN[b.req[0]]+' '+need+' (you have '+have+') and '+cost+' '+BCAT[c][0]+' point'+(cost>1?'s':'')+'.':' LEGEND at '+F[1]+' '+F[2]+'. You have '+lifeN(F[0])+'.'),
    on:()=>{if(nx>4){sfx('no');return}if(have<need){sfx('no');toast(ATTRN[b.req[0]]+' '+need+' FIRST','#e84a5f');return}if(S.bp[c]<cost){sfx('no');toast('NOT ENOUGH '+BCAT[c][0]+' POINTS','#e84a5f');return}
     S.bp[c]-=cost;S.bd[b.id]=nx;sfx('buy');toast(b.n+': '+(badgeLegend(b.id)?'LEGEND':BTIER[nx]),badgeLegend(b.id)?'#ff9af0':BTC[nx]);life('badgeTiers');save()}})}}
 return R}});return m}
function badgeHow(){infoMenu('HOW BADGES WORK',[['1. PLAY','',undefined,'What you do in a game is XP. Goals and shots: Finishing. Moves: Hands. Assists and passes: Playmaking. Checks and takeaways: Defense. Winning is worth a quarter more.'],['2. A HUNDRED XP IS A POINT','','#ffd94d','Points only spend in their own category. The Road pays some too.'],
 ['3. BUY A TIER','BRONZE TO ICED OUT','#d08a50','A tier costs 1, 2, 3, then 4 points, and your attribute has to be high enough. That is what upgrades and gear are for.'],['4. UPGRADES ADD MORE','+9, +18, +30','#58d078','At those three marks an attribute gives you a level of a badge for nothing, whether you bought it or not.'],['5. LEGEND','NOT FOR SALE','#ff9af0','Once a badge is ICED OUT, do the thing it is about enough times. One more level, and it stays pink.']])}

/* ---- career ladders: your numbers, and what they pay as they climb ---- */
const CAREER=[['goals','GOALS',[10,50,150,400,1000,2500]],['ast','ASSISTS',[10,40,120,300,750,1800]],['hits','CHECKS',[10,50,150,400,1000,2500]],['stl','TAKEAWAYS',[10,50,150,400,1000,2500]],['wins','WINS',[3,15,50,120,300,700]],['games','GAMES',[5,25,80,200,500,1200]],
 ['blk','SHOTS BLOCKED',[3,15,50,150,400,900]],['onet','ONE-TIMERS',[2,10,30,80,200,500]],['moves','MOVES',[25,150,500,1500,4000,10000]],['draws','DRAWS WON',[5,25,80,200,500,1200]],['shutouts','SHUTOUTS',[1,4,10,25,60,140]],['scraps','SCRAPS WON',[1,5,15,40,100,250]],
 ['jobs','ODD JOBS',[3,15,40,100,250,600]],['fish','CAUGHT THROUGH THE ICE',[3,15,50,120,300,700]],['bagRuns','ROUNDS ON THE BAG',[1,8,25,60,150,365]],['arcRuns','GOES ON THE CABINET',[1,8,25,60,150,365]]];
const CARHC=[30,80,160,320,650,1500],ROMAN=['I','II','III','IV','V','VI'],CARC=['#8d84a8','#d08a50','#d8dce8','#ffd94d','#9ff5ff','#f078a8','#ff9af0'];
function carS(){if(!S.car||typeof S.car!=='object')S.car={};return S.car}
/* pay anything reached. From IV up a point in every badge category comes with it */
function careerCheck(){const C=carS(),out=[];for(const[k,n,t]of CAREER){let i=C[k]|0;while(i<6&&lifeN(k)>=t[i]){S.hc+=CARHC[i];if(i>=3){smartsInit();for(const c in S.bp)S.bp[c]++}out.push({n:n+' '+ROMAN[i],hc:CARHC[i]});i++}C[k]=i}
 return out.length>3?[{n:out.length+' CAREER STEPS',hc:out.reduce((s,o)=>s+o.hc,0)}]:out.map(o=>({n:'CAREER: '+o.n,hc:o.hc}))}
function careerMenu(){carS();homePay();openMenu({title:'CAREER',sub:()=>CAREER.reduce((s,q)=>s+(S.car[q[0]]|0),0)+' OF '+CAREER.length*6+' STEPS · THEY PAY THEMSELVES',rows:()=>CAREER.map(([k,n,t])=>{const i=S.car[k]|0,v=lifeN(k);return{t:n+(i?' '+ROMAN[i-1]:''),col:CARC[i],r:i>=6?v+' · DONE':v+' / '+t[i],rc:i>=6?CARC[6]:'#a8a0c0',
  d:i>=6?'All six. There is no seven.':'At '+t[i]+': +'+CARHC[i]+' HC'+(i>=3?' and a badge point in every category':'')+'.'}})})}

/* ---- the collection: everything there is, counted, with something at half and something at all of it ---- */
const COLL=[['CELLYS',()=>CELLYS.filter(c=>S.owned.includes(c.id)).length,()=>CELLYS.length],['EMOTES',()=>emoMine().length,()=>EMOTES.filter(e=>!e.hide).length],['STICKS',()=>STICKS.filter(c=>S.owned.includes(c.id)).length,()=>STICKS.length],
 ['SKATES',()=>SKATES.filter(gearHas).length,()=>SKATES.length],['HORNS',()=>HORNS.filter(gearHas).length,()=>HORNS.length],['GOAL EFFECTS',()=>GOALFX.filter(gearHas).length,()=>GOALFX.length],['TRAILS',()=>TRAILS.filter(gearHas).length,()=>TRAILS.length],['TAPE',()=>TAPES.filter(gearHas).length,()=>TAPES.length],['PUCKS',()=>PUCKS.filter(gearHas).length,()=>PUCKS.length],['STEEL',()=>STEELS.filter(gearHas).length,()=>STEELS.length],
 ['CLOTHES',()=>DRIP.filter(d=>d.cost&&dripOwned(d.id)).length,()=>DRIP.filter(d=>d.cost).length],['OUTFITS',()=>SETS.filter(setOwned).length,()=>SETS.length],['THE CRIB',()=>CRIB.filter(c=>cribHas(c.id)).length,()=>CRIB.length],['INSTINCTS',()=>{gearS();return S.ins.own.length},()=>INS.length],['TITLES',()=>TITLES.filter(titleHas).length,()=>TITLES.length],['TROPHIES',()=>ACH.filter(a=>S.ach[a.id]).length,()=>ACH.length],['LEGENDS',()=>BADGES.filter(b=>badgeLegend(b.id)).length,()=>BADGES.length]];
const COLHC=[250,1200];
function collCheck(){shoreSave();emoS();const C=S.col&&typeof S.col==='object'?S.col:S.col={},out=[];for(const[n,h,t]of COLL){const f=h()/t();for(let i=C[n]|0;i<2&&f>=(i?1:.5);i++){S.hc+=COLHC[i];C[n]=i+1;out.push({n:(i?'ALL THE ':'HALF THE ')+n.replace('THE ',''),hc:COLHC[i]})}}return out}
/* (titles are left out of the total: two of them are for the total) */
function collPct(){let a=0,b=0;for(const[n,h,t]of COLL){if(n==='TITLES')continue;a+=h();b+=t()}return Math.floor(100*a/b)}
function collMenu(){homePay();openMenu({title:'THE COLLECTION',sub:()=>collPct()+'% OF EVERYTHING · HALF PAYS '+COLHC[0]+', ALL PAYS '+COLHC[1],rows:()=>COLL.map(([n,h,t])=>{const a=h(),b=t();return{t:n,r:a+' / '+b,rc:a>=b?'#ffd94d':a*2>=b?'#58d078':'#a8a0c0',col:a>=b?'#ffd94d':undefined,d:a>=b?'Every one of them.':'Half is '+Math.ceil(b/2)+' (+'+COLHC[0]+' HC). All '+b+' is +'+COLHC[1]+' HC.'}})})}
/* the ladders and the collection, paid wherever trophies are */
function earnCheck(){return careerCheck().concat(collCheck())}
function homePay(){const L=earnCheck();if(!L.length)return;for(const a of L.slice(0,3))toast(a.n+' · +'+a.hc+' HC','#ffd94d');save()}

/* ---- on to a hundred ---- */
CELLYS.push({id:'ce18',n:'PHONE HOME',cost:1200,rank:0,road:46},{id:'ce19',n:'ROLL THE DICE',cost:1300,rank:0,road:64},{id:'ce20',n:'THE TOP',cost:1500,rank:0,road:86},{id:'ce21',n:'DUST IT OFF',cost:650,rank:1});for(const c of CELLYS)ITEM[c.id]=c;
EMOTES.push({id:'phone',n:'PHONE HOME',dur:3.4,road:52,cost:300},{id:'dice',n:'ROLL THE DICE',dur:2.6,road:69,cost:300},{id:'dust',n:'DUST IT OFF',dur:2.6,cost:220},{id:'knee',n:'DOWN ON A KNEE',dur:99,road:93,cost:400});for(const e of EMOTES)EMX[e.id]=e;
ROAD.push(['hc',400],['bp',2],['tape','tp10'],['hc',450],['ti','r45'],['ce','ce18'],['bp',2],['horn','hn9'],['hc',500],['bp',3],
 ['hc',500],['em','phone'],['bp',2],['hc',600],['ti','r55'],['bp',3],['hc',600],['skate','sk12'],['hc',650],['bp',3],
 ['hc',700],['trail','tr9'],['bp',3],['ce','ce19'],['hc',750],['puck','pk12'],['bp',3],['hc',800],['em','dice'],['ti','r70'],
 ['hc',800],['st','st17'],['bp',4],['hc',900],['bp',4],['hc',900],['ti','r77'],['bp',4],['hc',1000],['dr','dw35'],
 ['hc',1000],['bp',4],['hc',1100],['steel','sl7'],['bp',5],['ce','ce20'],['hc',1200],['bp',5],['hc',1200],['gfx','gx9'],
 ['hc',1300],['bp',5],['em','knee'],['hc',1400],['ti','r95'],['bp',6],['hc',1600],['bp',6],['hc',2500],['dr','dw32']);
TITLES.push({id:'r45',n:'STILL WALKING',road:45},{id:'r55',n:'KNOWS A SHORTCUT',road:55},{id:'r70',n:'SEEN THE LIGHTS',road:70},{id:'r77',n:'LUCKY SEVENS',road:77},{id:'r95',n:'NEARLY THERE',road:95},{id:'r100',n:'FIVE HOLE',road:100},
 {id:'leg1',n:'A BIT OF A LEGEND',how:'Take any badge to LEGEND.',ok:()=>BADGES.some(b=>badgeLegend(b.id))},{id:'leg5',n:'LIVING LEGEND',how:'Take 5 badges to LEGEND.',ok:()=>BADGES.filter(b=>badgeLegend(b.id)).length>=5},{id:'col50',n:'COLLECTOR',how:'Half of everything there is.',ok:()=>collPct()>=50},{id:'col99',n:'HOARDER',how:'All of it. Every last thing.',ok:()=>collPct()>=100},{id:'car',n:'CAREER SKATER',how:'40 career steps.',ok:()=>CAREER.reduce((s,q)=>s+(carS()[q[0]]|0),0)>=40});
ACH.push({id:'d1',n:'LEGEND',d:'Take a badge past ICED OUT.',k:'legends',t:1,hc:400},{id:'d2',n:'HALL OF FAME',d:'Five badges at LEGEND.',k:'legends',t:5,hc:1500},{id:'d3',n:'NEW FEET',d:'Own 5 pairs of skates.',k:'skates',t:5,hc:250},{id:'d4',n:'LOUD',d:'Own 5 goal horns.',k:'horns',t:5,hc:250},{id:'d5',n:'MADE A MESS',d:'Own 5 goal effects.',k:'gfxs',t:5,hc:250},
 {id:'d6',n:'MAXED',d:'Take any attribute to +30.',k:'maxed',t:1,hc:400},{id:'d7',n:'ALL OF THEM',d:'Every attribute to +30.',k:'maxed',t:6,hc:2500},{id:'d8',n:'LONG WAY ROUND',d:'Reach step 60 of the Road.',k:'roadAt',t:60,hc:800});
function earnCount(){lifeMax('mvsN',mvsS().length);lifeMax('legends',BADGES.filter(b=>badgeLegend(b.id)).length);lifeMax('skates',SKATES.filter(gearHas).length);lifeMax('horns',HORNS.filter(gearHas).length);lifeMax('gfxs',GOALFX.filter(gearHas).length);lifeMax('maxed',ATTR.filter(k=>(S.up[k]|0)>=10).length);starCount()}
/* the new poses */
function cellyPose3(P,c,T){const b=Math.abs(Math.sin(T*9));
 if(c===18){/* hand to the ear, a lot of nodding, and a wave down the line */const k=ss(0,.25,T);ov(P,k,{lsx:1.35,lsz:.35,le:2.45,lsy:.2,hz:-.22,hx:.05+.14*Math.sin(T*7),hy:.15,rsx:.5+.5*Math.abs(Math.sin(T*3.3)),rsz:.45,re:.9,rp:-.03,cx:.02,lhx:.2+.2*Math.sin(T*3.5),rhx:.2-.2*Math.sin(T*3.5),lk:.4,rk:.4,wx:1,tw:Math.sin(T*1.2)*.4})}
 else if(c===19){/* shake them by the ear, blow, down on one knee and throw */const s=1-ss(.95,1.05,T),h=ss(1.05,1.3,T);ov(P,1,{lhx:.35,rhx:.1,lk:.6,rk:.3,rp:0,cx:0,hx:-.05,rsx:.4,rsz:.3,re:.9,wx:1});ov(P,s,{lsx:2.1+.2*Math.sin(T*34),lsz:.35,le:2+.2*Math.sin(T*34),hz:-.15});ov(P,h,{lhx:1.45,rhx:-.15,lk:1.6,rk:1.75,ry:-1.75,rp:.12,cx:.4,lsx:1.1,lsz:.1,le:.05,hx:-.15})}
 else if(c===20){/* arms out, then in, and faster */const q=clamp(T/1.6,0,1),w=T*(5+9*q);ov(P,1,{tw:w,lsz:1.5-1.3*q,rsz:1.5-1.3*q,lsx:.1+.9*q,rsx:.1+.9*q,le:.1+1.7*q,re:.1+1.7*q,lhx:.05,rhx:.75-.55*q,lk:.1,rk:1.35-1.1*q,rp:0,cx:0,hx:-.1,ry:0,wx:1.2})}
 else{/* 21: one shoulder, then the other, and a look */const u=T%1.5,s=u<.75,q=Math.sin((s?u:u-.75)*25)*.18;ov(P,1,{[s?'rsx':'lsx']:1.45+q,[s?'rsz':'lsz']:-.72,[s?'re':'le']:2.05+q,[s?'lsx':'rsx']:.2,[s?'le':'re']:.4,[s?'lsz':'rsz']:.25,hy:s?-.65:.65,hx:.1,rp:-.04,cx:-.03,lhx:.15,rhx:.15,lk:.3,rk:.3,wx:1})}}
function emotePose3(P,f,T){const em=f.em;if(em==='phone')cellyPose3(P,18,T);else if(em==='dice')cellyPose3(P,19,T);else if(em==='dust')cellyPose3(P,21,T);
 else if(em==='knee')ov(P,Math.min(1,T/.35),{lhx:1.5,rhx:-.1,lk:1.55,rk:1.7,ry:-1.75,rp:.05,cx:.2+Math.sin(T*1.4)*.03,lsx:.95,lsz:.05,le:.6,rsx:.45,rsz:.1,re:.3,hx:.3});else return false;return true}

/* ---- the shop rows for all of it ---- */
function earnRows(){const g=earnS(),rk=rankOf(S.rep),R=[];
 const row=(key,try_)=>it=>{const own=gearHas(it),on=g[key]===it.id,need=it.need&&!S.ach[it.need],lock=!own&&(need||(it.rank||0)>rk),pr=price(it);
  return{t:it.n,r:on?'ON':own?'OWNED':need?it.needT:lock?RANKS[it.rank][0]:pr+' HC',rc:on?'#58d078':own?'#a8a0c0':lock?'#e84a5f':'#ffd94d',dis:!own&&(lock||S.hc<pr),why:need?it.needT+' FIRST':lock?'RANK UP FIRST':'NOT ENOUGH HC',
   d:(it.buff?buffTxt(it)+'. ':'')+(it.d||'')+' '+(own?(on?'On now.':'Press to use it.'):'Buy it and it goes straight on.'+tapRow(own)),
   on:()=>{if(!own){S.hc-=pr;g.own.push(it.id);sfx('buy');toast('BOUGHT '+it.n,'#58d078')}else sfx('ok');g[key]=it.id;kitClear();save();refreshMe();if(try_)try_(it);homeTrophies()}}};
 R.push({sep:1,t:'SKATES'});for(const s of SKATES)R.push(row('skate')(s));
 R.push({sep:1,t:'GOAL HORNS · PLAYS WHEN YOUR SIDE SCORES'});for(const h of HORNS)R.push(row('horn',it=>sfx(it.q?it.id:'horn'))(h));
 R.push({sep:1,t:'GOAL EFFECTS · WHEN YOU SCORE'});for(const x of GOALFX)R.push(row('gfx',it=>{const y=SCR==='hub'&&GM&&GM.P[0];if(y&&it.id!=='gx0'){if(it.id==='gx4')fireworks(3);else goalFxAt(it.id,y.x,y.z)}})(x));
 R.push({sep:1,t:'TRAILS · AT FULL TILT'});for(const x of TRAILS)R.push(row('trail')(x));return R}
/* one place that says what there is and where it comes from */
function earnMenu(){homePay();openMenu({title:'EVERYTHING YOU CAN EARN',sub:()=>collPct()+'% FOUND · '+S.hc+' HC · '+S.rep+' RESPECT',rows:()=>[{t:'THE ROAD',col:'#ffd94d',r:roadWait()?roadWait()+' WAITING':roadS().at+' / '+ROAD.length,rc:roadWait()?'#58d078':'#a8a0c0',d:'A hundred steps up on Respect. The only place some of it comes from.',on:()=>{closeMenu();roadMenu()}},
  {t:'RINK STARS',col:'#ffd94d',r:starAll()+' / '+TIERS.length*5,d:'Five things to do at every rink. All five gets you its sweater.',on:starsMenu},{t:'RARE DROPS',col:'#ff9af0',r:RARES.filter(rareHas).length+' / '+RARES.length,d:'Two things that only turn up at each rink, after a win.',on:raresMenu},{t:'MASTERY',col:'#c08aff',r:mstS().reduce((s,q,i)=>s+mstLv(i),0)+' / 80',d:'Ten steps for each type of skater. You climb by playing like one.',on:mastMenu},{t:'CAREER',r:CAREER.reduce((s,q)=>s+(carS()[q[0]]|0),0)+' / '+CAREER.length*6,d:'Your numbers. Six steps on each, and every one pays.',on:careerMenu},{t:'THE COLLECTION',r:collPct()+'%',d:'Every kind of thing, counted. Half and all of each pays.',on:collMenu},
  {t:'RINK SMARTS',col:'#9ff5ff',r:BADGES.filter(b=>badgeLv(b.id)).length+' / '+BADGES.length,d:'Badges: earned by playing, bought in tiers, made LEGEND by being used.',on:badgesMenu},{t:'CELLYS AND EMOTES',col:'#f078a8',r:CELLYS.filter(c=>S.owned.includes(c.id)).length+emoMine().length+' / '+(CELLYS.length+EMOTES.filter(e=>!e.hide).length),d:'Every animation, with a look at each.',on:movesOwnMenu},
  {t:'TITLES',r:TITLES.filter(titleHas).length+' / '+TITLES.length,d:'A line under your name.',on:titlesMenu},{t:'OUTFITS',r:SETS.filter(setOwned).length+' / '+SETS.length,d:'Wear every piece for the bonus.',on:setsMenu},{t:'TROPHIES AND CONTRACTS',r:ACH.filter(a=>S.ach[a.id]).length+' / '+ACH.length,d:'On the Board, with today\'s three contracts.',on:boardMenu},
  {sep:1,t:'WHERE IT COMES FROM'},{t:'HC',r:'SPEND IT',col:'#58d078',d:'Games, contracts, trophies, jobs, fish, bets. Spends at the Pro Shop, the corner store and the Locker Room.'},{t:'RESPECT',r:'NEVER SPENT',col:'#7de3ff',d:'Games and jobs. It opens rinks, raises your rank (which unlocks things to buy) and walks you up the Road.'},{t:'BADGE POINTS',r:'FROM PLAYING',col:'#9ff5ff',d:'A hundred XP in a category is a point. The Road and the career ladders pay them too.'}]})}
