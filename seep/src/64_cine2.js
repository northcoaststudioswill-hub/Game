/* =====================================================================
   THE SEEP: a real camera for the talking. Cutscenes get shots (crane,
   close-up, dolly, slow orbit), timed beats with no text, slop that
   pools on the ground and things that rise out of it. Every outdoor
   conversation is shot over the shoulder: whoever speaks gets the frame.
   And a new first morning: you walk out, you check the Lantern, you see
   how much valley there is, and then the slop comes up the path.
   ===================================================================== */
NAMES.wait=['',''];
const POOLS=[];
{
 /* ---------- steps ---------- */
 const mkShot=o=>{const s=Object.assign({d:120,pitch:.3,yaw:.6,ty:14,fov:.6,k:2},o);if(s.x!==undefined){const p=WP(s.x,s.z);s.x=p[0];s.z=p[1]}return s};
 C.shot=o=>({do:()=>{cineOn();DLG.shotX=mkShot(o);DLG.shotA=null}});
 C.auto={do:()=>{cineOn();DLG.auto=1}};C.manual={do:()=>{DLG.auto=0;DLG.shotA=null}};
 C.wait=s=>['wait',''+s];
 {const mv=C.move;C.move=(id,x,z,spd)=>id==='other'?{do:()=>{const a=findActor(G.other),p=WP(x,z);if(a)(DLG.mv=DLG.mv||[]).push({a,x:p[0],z:p[1],s:spd||60})}}:mv(id,x,z,spd)}
 C.pool=(x,z,r)=>({do:()=>{const p=WP(x,z);POOLS.push({x:p[0],z:p[1],r:0,tr:r,t:0});SFX.flop&&SFX.flop()}});
 C.rise=(id,model,x,z,face)=>({do:()=>{const p=WP(x,z);NPCS.push(mkActor(model,p[0],p[1],{face:face||0,name:'',npc:{id},still:1,y:-26,rise:1}));burst(p[0],2,p[1],'#f048c8',18,60,5)}});
 C.rm=(...ids)=>({do:()=>{for(let i=NPCS.length-1;i>=0;i--)if(NPCS[i].npc&&ids.includes(NPCS[i].npc.id))NPCS.splice(i,1)}});
 C.face=(id,x,z)=>({do:()=>{const a=findActor(id==='hero'?G.hero:id==='other'?G.other:id),p=WP(x,z);if(a)a.face=Math.atan2(p[0]-a.x,p[1]-a.z)}});

 /* ---------- the camera ---------- */
 const cur=()=>{const D=MODE==='dialog'&&DLG;if(!D||D.dark)return null;return(D.auto&&D.shotA)||D.shotX||null};
 const _cu=camUpdate;camUpdate=function(dt,tgt,inp,close){const S=RAWCAM?null:cur();if(!S){_cu(dt,tgt,inp,close);return}
  let tx=S.x,tz=S.z;if(S.on){const a=S.on.x!==undefined?S.on:findActor(S.on==='hero'?heroNow():S.on==='other'?otherNow():S.on);if(a){tx=a.x;tz=a.z}}if(tx===undefined){tx=tgt.x;tz=tgt.z}
  if(S.orbit)S.yaw+=S.orbit*dt;if(S.dolly)S.d=Math.max(30,S.d+S.dolly*dt);
  const k=S.cut?1:Math.min(1,dt*S.k);S.cut=0;
  CAM.tx+=(tx-CAM.tx)*k;CAM.tz+=(tz-CAM.tz)*k;CAM.ty+=(S.ty-CAM.ty)*k;CAM.fov+=(S.fov-CAM.fov)*k;
  const dd=S.d*(RN.asp<1.2?clamp(1.25/RN.asp,1,1.8):1),ex=tx+Math.sin(S.yaw)*Math.cos(S.pitch)*dd,ey=S.ty+Math.sin(S.pitch)*dd,ez=tz+Math.cos(S.yaw)*Math.cos(S.pitch)*dd;
  CAM.ex+=(ex-CAM.ex)*k;CAM.ey+=(ey-CAM.ey)*k;CAM.ez+=(ez-CAM.ez)*k;CAM.shake=Math.max(0,CAM.shake-dt*14)};

 /* ---------- whoever speaks gets the frame ---------- */
 let flip=1;
 const onLine=()=>{const D=DLG;if(!D||!D.line||MODE!=='dialog')return;const id=D.line.w.id;if(id==='wait'){D.ch=999;D.wt=0;return}
  if(D.autoG===undefined){D.autoG=D.prev==='explore'&&AREA&&AREA.env!=='in'&&!CB?1:0}
  if(!(D.auto||D.autoG)||id==='card'||D.dark)return;
  const a=id?findActor(id):null,L=PA[LEAD];
  if(!a||!L||Math.hypot(a.x-L.x,a.z-L.z)>260){if(!D.auto)D.shotA=null;return}
  if(!D.auto){cineOn();D.auto=1;D.autoSelf=1}
  /* everyone nearby turns to the speaker; the speaker turns to whoever spoke last, or the leader */
  const last=D.lastSp&&D.lastSp!==a?D.lastSp:(a===L?PA.find(p=>p!==a)||L:L);
  if(!a.moving&&last&&last!==a&&!(a.npc&&a.r>14))a.face=Math.atan2(last.x-a.x,last.z-a.z);
  for(const p of PA)if(p!==a&&!p.moving&&Math.hypot(p.x-a.x,p.z-a.z)<160)p.face=Math.atan2(a.x-p.x,a.z-p.z);
  if(D.lastSp!==a){flip=-flip;D.lastSp=a}
  const big=(a.r||6)>14,small=DOGS[a.model]?1:0,d=big?130:small?46:58;let best=null;
  for(const off of[.5*flip,-.5*flip,.95*flip,-.95*flip,0,1.5*flip,-1.5*flip,2.4*flip,-2.4*flip]){const yaw=a.face+off,ex=a.x+Math.sin(yaw)*d,ez=a.z+Math.cos(yaw)*d;let sc=Math.abs(off)*.6;
   for(const o of PA.concat(NPCS)){if(o===a||o.y<-2)continue;const t=clamp(((o.x-a.x)*(ex-a.x)+(o.z-a.z)*(ez-a.z))/(d*d),0,1),px=a.x+(ex-a.x)*t,pz=a.z+(ez-a.z)*t,q=Math.hypot(o.x-px,o.z-pz);if(t>.12&&q<(o.r||6)+7)sc+=4+(t>.5?3:0)}
   for(const s0 of AREA.solids||[])for(const t of[1,.75,.5]){const px=a.x+(ex-a.x)*t,pz=a.z+(ez-a.z)*t;if(s0.r?Math.hypot(px-s0.x,pz-s0.z)<s0.r+3:(Math.abs(px-s0.x)<(s0.w||0)/2+3&&Math.abs(pz-s0.z)<(s0.d||0)/2+3)){sc+=6;break}}
   if(!best||sc<best.sc)best={sc,off}}
  D.shotA={on:a,d,pitch:big?.2:.16,yaw:a.face+best.off,ty:big?26:small?7:15,fov:.55,k:3.2,orbit:(best.off<0?-1:1)*.025}};
 const _ds=dlgStep;dlgStep=function(){const D=DLG,l=D&&D.line;_ds();if(DLG&&DLG===D&&DLG.line!==l)onLine();else if(DLG&&DLG!==D)onLine()};
 const _rt=runTalk;runTalk=function(s,a,d){const was=DLG;_rt(s,a,d);if(DLG&&DLG!==was&&DLG.line)onLine()};
 const _du=dlgUpdate;dlgUpdate=function(dt){const D=DLG;
  for(const n of NPCS)if(n.rise){n.y+=dt*20;if(Math.random()<.3)burst(n.x,1,n.z,Math.random()<.5?'#f048c8':'#40e8a8',2,30,3);if(n.y>=0){n.y=0;n.rise=0;CAM.shake=Math.max(CAM.shake,2)}}
  if(D&&D.line&&D.line.w.id==='wait'){D.wt=(D.wt||0)+dt;for(const a of PA)animActor(a,dt);for(const n of NPCS)animActor(n,dt);
   if(D.mv)for(let i=D.mv.length-1;i>=0;i--){const m=D.mv[i],a=m.a;a.face=Math.atan2(m.x-a.x,m.z-a.z);a.moving=true;if(toward(a,m.x,m.z,m.s*dt)){a.moving=false;D.mv.splice(i,1)}}
   const f=D.focus||PA[LEAD];if(f)camUpdate(dt,{x:f.x,z:f.z},null,true);const inp=seatIn(0);if(D.wt>=+D.line.t||inp.ap){dlgStep()}return}
  _du(dt)};
 const _dd=dlgDraw;dlgDraw=function(){const D=DLG;if(D&&D.line&&D.line.w.id==='wait'){const l=D.line;D.line=null;_dd();if(DLG===D)D.line=l;return}_dd()};

 /* ---------- slop on the ground ---------- */
 const _dw=drawWorld;drawWorld=function(t){_dw(t);if(!G||!AREA)return;
  if(F('won_bed')){for(let i=POOLS.length-1;i>=0;i--){POOLS[i].tr=0;POOLS[i].r-=.4;if(POOLS[i].r<=0)POOLS.splice(i,1)}}
  else if(F('t_bed')&&!POOLS.length&&MODE==='explore'&&AREA.id==='world'){for(const q of SEEPPATH){const p=WP(q[0],q[1]);POOLS.push({x:p[0],z:p[1],r:q[2],tr:q[2],t:9})}}
  POOLS.forEach((p,i)=>{p.t+=1/60;p.r+=(p.tr-p.r)*.04;const s=p.r*(1+Math.sin(t*1.6+i)*.05);if(s<.5)return;
   mPush();mT(p.x,.3,p.z);mS(s,.22,s*.86);drawT(MESH.ball,{c:hex('#f048c8'),a:.62,unlit:true,nocull:true});mPop();
   mPush();mT(p.x+Math.sin(t+i)*s*.2,.36,p.z+Math.cos(t*.8+i)*s*.2);mS(s*.55,.22,s*.5);drawT(MESH.ball,{c:hex('#40e8a8'),a:.55,unlit:true,nocull:true});mPop();
   for(let k=0;k<3;k++)sprite(p.x+Math.sin(t*1.7+i+k*2)*s*.5,2+((t*10+i*5+k*7)%14),p.z+Math.cos(t*1.3+i+k)*s*.5,2,hex(k%2?'#40e8a8':'#f048c8'),.8,true)})};
 const SEEPPATH=[[-84,64,24],[-74,22,15],[-58,-22,15],[-50,-58,16],[-60,-90,30]];

 /* ---------- the first morning ---------- */
 const W=(w,e)=>({w,e});
 TALK.step_out=[C.on,C.shot({x:-10,z:-96,d:70,pitch:.2,yaw:.5,ty:14,cut:1}),C.shot({x:-6,z:-20,d:300,pitch:.62,yaw:.25,ty:10,k:.55}),
  ['','Hearthside Street. Six houses, one van, one hot tub with six dogs in it, and at the bottom of the path the Great Lantern.'],
  ['','A hundred mornings in a row, the first thing these three have done is walk down and check it is still warm.'],
  C.auto,['other',W('Lantern first. Then coffee. Then whatever you broke overnight.','Lantern first. Same as every morning.')],['louie','WOOF. (He will lead. He always leads.)'],
  {do:()=>toast('MORNING ROUNDS  ·  WALK DOWN TO THE GREAT LANTERN',4)},{end:1}];
 TALK.bed_pre=[C.on,
  /* 1: the Lantern */
  C.shot({x:0,z:70,d:260,pitch:.95,yaw:.2,ty:20,cut:1}),C.shot({x:0,z:74,d:150,pitch:.3,yaw:.55,ty:24,orbit:.05,k:.7}),
  C.move('hero',-14,98,44),C.move('other',12,100,44),C.move('louie',0,112,60),
  ['','The Great Lantern. Lit every night for a hundred nights. It called them here, and then it kept them.'],
  C.auto,['other',W('Still warm.','Still warm. Hundred and one.')],['hero',W('Hundred and one. I am going to stop counting when it gets embarrassing.','You have said "hundred and one" three times this morning.')],
  ['thornback','Little keeper. Small guardian. Good morning. It is a good morning. It is always a... hm.'],['hero',W('Always a what?','Always a what, Thornback?')],
  ['thornback','I had the word. I have had it a great many times. It will come back round.'],
  /* 2: how much valley there is */
  C.manual,C.shot({x:0,z:-150,d:300,pitch:.2,yaw:0,ty:60,k:.8,dolly:-10}),
  ['','North, over the roofs: the hedge, and behind it the North Meadow. The Crooked River and its three bridges. The orchard. Thornback\'s Hollow.'],
  ['other',W('We used to walk up there every evening. When did we stop?','We walked up there every evening, once. I cannot find the day we stopped.')],
  C.shot({x:0,z:70,d:240,pitch:.16,yaw:1.2,ty:50,orbit:.5,k:.8}),
  ['','West, the town. East, the meadow, the woods behind it, and a mountain with its head in cloud. Nobody has been up the mountain. Nobody has thought about the mountain in weeks.'],
  C.shot({x:0,z:215,d:230,pitch:.2,yaw:3.14,ty:40,k:.8}),
  ['','South, the road everybody came in on. It does not go anywhere now.'],
  ['hero',W('A hundred days, and we have not been past the end of the street.','There is a whole valley. We live on forty metres of it.')],['louie','WOOF. (Street: 8/10. He has long suspected there is more.)'],
  /* 3: the deep */
  C.shot({x:-34,z:112,d:64,pitch:.55,yaw:.3,ty:2,k:1.4}),C.move('louie',-28,120,60),
  ['','And down. By the Lantern there is a door in the ground. Under it is the Rootdeep: everything the valley grew up out of. It was nailed shut on Day 9, and somebody wrote CLOSED on it in marker.'],
  ['louie','... (He is not sniffing the door. He is listening to it.)'],['','Under the door, a long way down, something is ticking.'],
  C.auto,['hero',W('That is not the pipes. I know what the pipes sound like. Marcus makes me listen.','Roots do not tick.')],['other',W('It was not doing that yesterday.','It was not doing that yesterday. I would have a note.')],
  /* 4: the clock */
  C.manual,C.shot({x:-84,z:64,d:120,pitch:.2,yaw:.9,ty:20,k:1.2,dolly:-5}),C.move('louie',-68,76,110),
  ['louie','GRRRRR.'],['','By the hedge stands a tall clock. There was no clock there yesterday. It is stopped at 7:02.'],
  C.move('hero',-62,86,56),C.move('other',-52,92,56),['','There is a note tucked in the door of it. Good paper. A very good hand.'],
  ['note','The lantern is theirs. The day is mine. Do not confuse the two, as they do.  — D.'],
  C.auto,['other',W('Who is D?','Do we know a D?')],['hero',W('"The day is mine." Who talks like that?','Derek does not write like this. Derek does not write.')],
  C.manual,C.shot({x:-84,z:64,d:84,pitch:.22,yaw:2.3,ty:20,k:4,dolly:-6}),['','The clock ticks. Once. Backwards.'],
  /* 5: the seep */
  C.shake,{do:()=>glitch(2,.9,'7:02')},C.pool(-84,64,24),C.shot({x:-84,z:64,d:90,pitch:.45,yaw:1.3,ty:2,k:1.5}),C.wait(1.4),
  ['','Under the clock the grass goes soft, then pink, then wrong. It comes up through the ground the way water comes up through a towel.'],
  C.auto,['hero',W('That is slop. That is from IN THERE. I closed that. I wrote CLOSED on it.','That is the slop. From in the game. It is on our street.')],
  C.manual,C.shot({x:-62,z:-10,d:230,pitch:.7,yaw:.35,ty:4,k:.9}),C.pool(-74,22,15),C.wait(.5),C.pool(-58,-22,15),C.wait(.5),C.pool(-50,-58,16),C.move('louie',-34,-52,150),C.wait(.5),C.pool(-60,-90,30),C.wait(.6),
  ['','It does not spread. It RUNS: across the grass, up the path, straight for the house. Like it has been given the address.'],
  ['other',W('My flowers.','My flowers. It is going for my flowers.')],C.move('hero',-18,-60,120),C.move('other',-4,-52,120),
  C.shot({x:-58,z:-80,d:84,pitch:.16,yaw:.5,ty:8,cut:1,dolly:-3}),C.wait(.7),C.rise('sb1','bloom',-62,-84,.4),C.wait(.6),C.rise('sb2','bloom',-40,-66,.2),C.wait(.4),C.rise('sb3','bloom',-74,-64,.8),C.wait(1.3),
  ['','The front flower bed sinks into the pink. Then it comes back up. It has teeth. It did not have teeth yesterday.'],
  ['louie','WOOF!! WOOF!! WOOF!!'],['','The daisies turn round. All of them. They are looking at the dog.'],
  C.actor('mj','marcus',-150,-110,1.2),C.move('mj',-98,-66,120),C.auto,
  ['marcus','BRO. BRO! I saw it from the tub. Do NOT touch it. I will supervise.'],['other',W('Marcus, how do we...','Marcus. How do we fight a flower bed.')],
  ['marcus','Same as in there. SEE ONE, SEND ONE. Look at your row. You always SEE the sprout at the front.'],
  ['marcus','Whatever you do next, that sprout gets SENT with it. Same kind as the move? It BLOOMS. Hits way harder. A Lucky blooms anything.'],
  ['marcus',"Don't like what's at the front? X to REPLANT it to the back. Once a turn. No dice, bro. You look, then you send."],
  ['hero',W('Since when do you know the rules?','Why does Marcus know the rules.')],['marcus','I supervise.'],
  C.rm('sb1','sb2','sb3','mj'),{do:()=>{setF('left_home');startFight('bed')}}];
 /* walk out of the door; the Lantern is where the morning starts */
 const oh=AREAS.hearth;AREAS.hearth=B=>{const A=oh(B);B.box(-34,112,16,1.2,12,'#3a2a1c','#6a4a30');B.box(-34,112.2,13,1.6,2,'#8a6a40','#c8a468');B.box(-34,112.2,2,1.7,10,'#8a6a40','#c8a468');
  A.trigs=(A.trigs||[]).filter(t=>t.once!=='t_bed');A.trigs.push({x:-10,z:-96,r:20,once:'t_step',go:()=>{setF('left_home');runTalk('step_out')}},{x:0,z:78,r:44,once:'t_bed',go:()=>runTalk('bed_pre')});return A};
}
