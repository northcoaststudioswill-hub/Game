/* =====================================================================
   THE SEEP: the intro movie. A new story opens on a dream: a flash
   forward through the whole game, shot on the real valley at night.
   The Lantern leaking, the first teeth, the robot in the crown, the
   thing in the woods, the other street on the beach, the grey stranger
   at number 9, and the man who owns the morning. Then 7:02, the dog,
   and the dreamer tells the other one about it before they go outside
   and find it has already started. START (or P) skips the movie.
   ===================================================================== */
{const W=(w,e)=>({w,e}),at=(reg,x,z)=>[O[reg][0]+x,O[reg][1]+z];
 const cut=(reg,x,z,o)=>({do:()=>{cineOn();const p=at(reg,x,z);DLG.shotX=Object.assign({x:p[0],z:p[1],d:120,pitch:.28,yaw:.6,ty:14,fov:.6,k:2,cut:1},o||{});DLG.shotA=null;DLG.auto=0;DLG.autoG=0;DLG.night=1}}),
  put=(reg,model,x,z,o)=>({do:()=>{if(typeof model==='number'){const m=z;z=x;x=model;model=m}const p=at(reg,x,z),a=mkActor(model,p[0],p[1],Object.assign({name:'',npc:{id:'mv_'+model},still:1,face:0},o||{}));a.mv=1;NPCS.push(a)}}),
  rise=(reg,model,x,z,o)=>({do:()=>{if(typeof model==='number'){const m=z;z=x;x=model;model=m}const p=at(reg,x,z),a=mkActor(model,p[0],p[1],Object.assign({name:'',npc:{id:'mv_'+model},still:1,y:-26,rise:1},o||{}));a.mv=1;NPCS.push(a);burst(p[0],2,p[1],'#f048c8',18,60,5)}}),
  pool=(reg,x,z,r)=>({do:()=>{const p=at(reg,x,z);POOLS.push({x:p[0],z:p[1],r:0,tr:r,t:0,mv:1})}}),
  clear=()=>({do:()=>{for(let i=NPCS.length-1;i>=0;i--)if(NPCS[i].mv)NPCS.splice(i,1)}}),
  flash=(msg)=>({do:()=>{glitch(2,.5,msg||'');GL.mt=msg?1.1:0;CAM.shake=3}}),
  boom=()=>({do:()=>{CAM.shake=5;rumble(.8,400);snd(70,.6,35,'sawtooth',.06)}}),
  tick=()=>({do:()=>{snd(1200,.03,0,'square',.03);setTimeout(()=>snd(900,.03,0,'square',.03),500)}});
 Object.assign(NAMES,{dream:['','']});
 TALK.movie=[C.on,C.dark,{do:()=>{DLG.movie=1;DLG.autoG=0;musKey='title'}},C.card('NORTH COAST STUDIOS','A Pocket Lantern story'),
  ['','You are asleep. You know that you are asleep. It does not help.'],
  /* the lantern */
  C.light,cut('hearth',0,70,{d:150,pitch:.3,yaw:.4,orbit:.1}),C.wait(1.6),['','A street with a lantern on it. A hundred quiet days.'],
  cut('hearth',0,70,{d:60,pitch:.12,yaw:1.2,ty:20,orbit:.2}),tick(),['','The Lantern is ticking. Lanterns do not tick.'],
  pool('hearth',-18,92,20),pool('hearth',22,100,16),C.wait(.7),pool('hearth',-40,64,18),pool('hearth',34,58,14),boom(),cut('hearth',0,84,{d:110,pitch:.5,yaw:-.4,orbit:-.12}),C.wait(1.2),
  ['','Something pink comes up through the road, the way damp comes up through a wall.'],
  rise('hearth',-18,92,'bloom'),rise('hearth',22,100,'bloom'),rise('hearth',-40,64,'bloom'),cut('hearth',-18,92,{d:78,pitch:.16,yaw:.8,ty:10,orbit:.2}),C.wait(1.3),
  ['','The flower bed has teeth. You knew that. You do not know how you knew that.'],
  /* the robot in the crown */
  flash('CLANKIN\' IN THE CLOUD'),clear(),put('town','bottie',200,84,{sc:1.6,face:0}),put('town','clanker',172,96,{face:.3}),put('town','clanker',228,96,{face:-.3}),
  cut('town',200,84,{d:120,pitch:.42,yaw:.5,ty:14,orbit:.1}),boom(),C.wait(1.4),['','A little robot with a crown on, at one percent, with a dome over the town.'],
  /* the thing in the woods */
  flash('SHAKE ON IT'),clear(),put('woods',0,-150,'unrend',{sc:1.3,face:0}),put('woods',-40,-140,'meltree'),put('woods',44,-160,'meltree'),
  cut('woods',0,-150,{d:150,pitch:.14,yaw:-.2,ty:24,orbit:-.1}),C.wait(1.4),['','A thing in the woods with too many fingers, holding out its hand.'],
  /* the other street */
  flash('CHANNEL SIX'),clear(),put('coast',226,-40,'zeke',{face:.2}),put('coast',242,-44,'june',{face:.1}),put('coast',258,-44,'brick',{face:-.1}),put('coast',272,-38,'beef',{face:-.2,r:5,sc:1.2}),
  cut('coast',248,-40,{d:104,pitch:.14,yaw:.2,ty:12,orbit:.1}),C.wait(1.2),['','A beach, and a television set, and four people standing on it who have your faces under different hats.'],
  ['hal','We seem to be in somebody\'s dream, Nigel.'],['nigel','Is that in the contract, Hal?'],
  /* number 9 */
  flash(''),clear(),put('hearth',254,58,'nb',{face:0}),cut('hearth',254,58,{d:56,pitch:.14,yaw:.4,ty:13,orbit:.2}),C.wait(1.2),
  ['','A house with the light on, and somebody on the step who has not been filled in yet. They are waiting for you to tell them who they are.'],
  /* the man */
  clear(),C.dark,tick(),['unseen','Seven oh two.'],['unseen','The dog barks. The toast. The bed bites. I do love this part.'],
  C.light,put('hearth',0,96,'david',{sc:1.3,face:0}),cut('hearth',0,96,{d:46,pitch:.04,yaw:3.5,ty:20,orbit:.16}),C.wait(1.5),
  ['','A man in a tall hat is standing at your Lantern with his back to you. He is winding something.'],
  {do:()=>{const d=NPCS.find(a=>a.mv&&a.model==='david');if(d)d.face=3.14}},cut('hearth',0,96,{d:34,pitch:.02,yaw:3.44,ty:22,orbit:.1}),boom(),C.wait(.9),
  ['unseen','Good morning, meat.'],['unseen','Again.'],
  /* everything at once */
  flash('DAY 101'),cut('hearth',-18,92,{d:60,pitch:.2,yaw:1}),C.wait(.35),flash(''),cut('town',200,84,{d:130,pitch:.3,yaw:-.4}),C.wait(.35),flash(''),cut('woods',0,-150,{d:190,pitch:.25,yaw:.4}),C.wait(.35),
  flash(''),cut('coast',248,-40,{d:120,pitch:.4,yaw:-.3}),C.wait(.35),flash(''),cut('hearth',0,70,{d:420,pitch:.75,yaw:.3,dolly:-60,k:3}),boom(),C.wait(1.4),
  C.card('THE SEEP','Day 101 on Hearthside Street. It has never been Day 102.'),
  C.dark,clear(),['louie','WOOF.'],['louie','WOOF. WOOF. WOOF.'],{end:1}];
 const wrap=()=>{for(let i=POOLS.length-1;i>=0;i--)if(POOLS[i].mv)POOLS.splice(i,1);for(let i=NPCS.length-1;i>=0;i--)if(NPCS[i].mv)NPCS.splice(i,1)};
 /* START skips */
 const _du=dlgUpdate;dlgUpdate=function(dt){const D=DLG;if(D&&D.movie){const i={startp:SEATS.some(q=>IN[q.dev].startp)};if(i.startp){SFX.ok();const done=D.done;DLG=null;MODE='explore';if(done)done();return}}return _du(dt)};
 const _dd=dlgDraw;dlgDraw=function(){_dd();if(DLG&&DLG.movie)text(LASTDEV==='kb'?'P  SKIP':'START  SKIP',VW-62,6,1,'rgba(255,255,255,.5)')};
 /* a new story opens on the dream */
 const _home=AREAS.home;AREAS.home=B=>{const A=_home(B),oe=A.onEnter;A.onEnter=()=>{if(!F('intro')&&!F('movie')){setF('movie');playMovie(()=>{wrap();enterArea('home')});return}oe&&oe()};return A};
 const playMovie=done=>{enterArea('hearth',0,104,true);G.pend=[];for(const a of PA)a.y=-900;runTalk('movie',null,()=>{for(const a of PA)a.y=0;done&&done()})};
 window.__movie=()=>{const b={id:AREA.id==='world'?regionAt(PA[LEAD].x,PA[LEAD].z):AREA.id,x:PA[LEAD].x,z:PA[LEAD].z};playMovie(()=>{wrap();enterArea('hearth',0,104)})};
 /* waking up: the dreamer tells it */
 const I=TALK.intro;if(Array.isArray(I[2])&&I[2][0]==='unseen')I.splice(1,4);const k=I.findIndex(e=>Array.isArray(e)&&e[0]==='louie');
 I.splice(k<0?4:k,0,
  ['',W('Will is sitting bolt upright in bed with one sock on.','Erin is sitting bolt upright in bed, already holding a pen.')],
  ['hero',W('I had the dream again. ...No. I have never had it. Why did I say again.','I had the dream again. I have never had it before. I wrote "again" in the file. Why did I write "again".')],
  ['other',W('What dream?','What was in it?')],
  ['hero',W('The Lantern was leaking. Pink. Up through the road. The flower bed had teeth.','The Lantern was leaking. Pink, coming up through the road. My flower bed had teeth in it.')],
  ['hero',W('There was a robot in a crown. Something in the woods that wanted to shake my hand. And us. Two of us, on a beach, in different hats.','A robot with a crown on. Something in the woods with too many fingers. And us, twice. On a beach. I had a sun hat.')],
  ['other',W('You pushed to main at four. That is not a dream, that is a build log.','That is extremely specific for a dream. You gave the robot a crown.')],
  ['hero',W('There was a man at the Lantern. In a hat. Winding something. He said good morning.','And a man at the Lantern, in a tall hat, winding something. He said good morning.')],
  ['hero',W('He called me meat.','He called me meat. He said "again".')],
  ['other',W('...Okay. That part I do not love.','...Huh. Okay. I am not putting that in the file. Yes I am.')]);
 /* and then they go outside */
 const S=TALK.step_out;if(S){const j=S.findIndex(e=>Array.isArray(e)&&(e[0]===''||e[0]==='hero'||e[0]==='other'));S.splice(j<0?S.length-1:j+1,0,
  ['hero',W('...The light is wrong. This is how it started. In the dream. This exact light.','The light is wrong. It was wrong exactly like this. In the dream.')],['other',W('Then we know what happens next.','Then tell me what comes next.')],['hero',W('That is what I am afraid of.','The road. Something comes up through the road.')])}
}
