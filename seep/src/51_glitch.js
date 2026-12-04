/* =====================================================================
   THE SEEP: the slip. The screen tears when the other side leans in.
   Grok, Fable and Astra slip through before you ever meet them, drop
   into fights for one move, and at the throne the eleven words get
   answered three times at once. Set pieces mark each turn of the story.
   ===================================================================== */
const GL={t:0,k:0,msg:'',mt:0,q:[]};
function glitch(k,dur,msg){if(!(GL.t>0))GL.hue=[70,150,200,290][(Math.random()*4)|0];GL.k=GL.t>0?Math.max(GL.k,k||1):(k||1);GL.t=Math.max(GL.t,dur||.7);if(msg){GL.msg=msg;GL.mt=3;GL.m0=TIME}
 snd(70,.35,1800,'sawtooth',.04);snd(2400,.12,90,'square',.025);CAM.shake=Math.max(CAM.shake||0,GL.k);rumble(.3+GL.k*.2,200)}
function glitchQ(t,fn){GL.q.push({t,fn})}
{const FR=['RENDERING...','SEED 0702','hiii','ROCK FACT:','You are absolutely right!','NO TEXTURE','7:02','▓▓▓▒▒░','LOADING STREET','/imagine','ANSWER 2 OF 3','FELL OUT OF:','[object Morning]','do not count them'];
 const rnd=(a,b)=>a+Math.random()*(b-a);
 function glitchDraw(){for(let i=GL.q.length-1;i>=0;i--){const q=GL.q[i];q.t-=1/60;if(q.t<=0){GL.q.splice(i,1);try{q.fn()}catch(e){}}}
  if(GL.t>0){GL.t-=1/60;const k=GL.k*Math.min(1,GL.t/.25),on=OPT.shake!==0;
   if(on){cv.style.transform='translate('+rnd(-5,5)*k+'px,0) skewX('+rnd(-1.4,1.4)*k+'deg)';cv.style.filter=GL.k>=2?'hue-rotate('+GL.hue+'deg) saturate('+(1+k*.4)+')':'saturate(1.5) contrast(1.15)'}
   for(let i=0;i<3+k*4;i++){const y=rnd(0,VH),h=rnd(2,10+k*8),dx=rnd(-30,30)*k;r('rgba(240,72,200,.28)',dx,y,VW,h);r('rgba(64,232,168,.24)',-dx,y+h*.6,VW,h*.5)}
   for(let i=0;i<k*1.5;i++){const w=rnd(16,60),h=rnd(6,20);r(['#f048c8','#40e8a8','#f0c020','#0a0612','#ffffff'][(Math.random()*5)|0],rnd(0,VW-w),rnd(0,VH-h),w,h)}
   if(k>=2)for(let y=0;y<VH;y+=4)r('rgba(0,0,0,.18)',0,y,VW,1);
   for(let i=0;i<k;i++)text(FR[(Math.random()*FR.length)|0],rnd(10,VW-110),rnd(20,VH-30),1,Math.random()<.5?'#40e8a8':'#f048c8',1);
   if(GL.t<=0){cv.style.transform='';cv.style.filter=''}}
  if(GL.mt>0){GL.mt-=1/60;const a=Math.min(1,GL.mt/.4),n=Math.min(GL.msg.length,((TIME-GL.m0)*46)|0),s=GL.msg.slice(0,n)+((TIME*4|0)%2&&n<GL.msg.length?'_':''),ls=wrapPx(s,Math.min(380,VW-40),2),y0=VH*.2;
   hx.globalAlpha=a;r('rgba(6,3,12,.78)',0,y0-8,VW,ls.length*14+16);ls.forEach((l,i)=>{ctext(l,y0+i*14+1,2,'#f048c8',0,VW/2+1.5);ctext(l,y0+i*14-1,2,'#40e8a8',0,VW/2-1.5);ctext(l,y0+i*14,2,'#ffffff')});hx.globalAlpha=1}}
 const eh=exploreHUD;exploreHUD=function(){eh();glitchDraw()};const ch=combatHUD;combatHUD=function(t){ch(t);glitchDraw()};const dd=dlgDraw;dlgDraw=function(){dd();glitchDraw()};
 /* the world itself: render cubes, a grid, the wrong light */
 const dw=drawWorld;drawWorld=function(time){dw(time);if(GL.t<=0||!AREA)return;const k=GL.k,f=(time*14)|0,cx=CAM.tx,cz=CAM.tz;
  for(let i=0;i<4+k*4;i++){const h=Math.sin((i+1)*12.9898+f*78.233)*43758.5453,a=h-Math.floor(h),h2=Math.sin((i+7)*4.1+f*3.7)*9731.1,b=h2-Math.floor(h2),s=3+a*7*k;mPush();mT(cx+(a-.5)*260,4+b*46,cz+(b-.5)*220);mRY(a*6);mS(s,s*(b<.3?4:1),s);drawT(MESH.cube,{c:hex(['#f048c8','#40e8a8','#f0c020','#ffffff'][i%4]),a:.4,unlit:true});mPop()}
  if(k>=3)for(let i=-6;i<=6;i++){mPush();mT(cx+i*28,.6,cz);mS(.5,.2,360);drawT(MESH.cube,{c:hex('#40e8a8'),a:.5,unlit:true});mPop();mPush();mT(cx,.6,cz+i*28);mS(360,.2,.5);drawT(MESH.cube,{c:hex('#40e8a8'),a:.5,unlit:true});mPop()}};
 const en=envNow;envNow=function(){const e=en();return GL.t>0&&GL.k>=2&&((TIME*12)|0)%3?Object.assign({},e,{lc:ENV.slop.lc,amb:ENV.slop.amb,fog:ENV.slop.fog}):e}}

/* ---------- cutscene steps ---------- */
C.glitch=(k,msg,d)=>({do:()=>glitch(k||2,d||1,msg)});
C.slip=(id,model,x,z,face,col)=>({do:()=>{cineOn();const p=WP(x,z);glitch(2,.9);if(!findActor(id))NPCS.push(mkActor(model,p[0],p[1],{face:face||0,name:'',npc:{id},still:1}));burst(p[0],16,p[1],'#f048c8',18,60,5);burst(p[0],16,p[1],col||'#40e8a8',18,40,5);DLG.focus={x:p[0],z:p[1]}}});
C.unslip=id=>({do:()=>{const i=NPCS.findIndex(a=>a.npc&&a.npc.id===id);if(i>=0){glitch(1,.5);burst(NPCS[i].x,14,NPCS[i].z,'#f048c8',16,50,5);burst(NPCS[i].x,14,NPCS[i].z,'#40e8a8',16,50,5);NPCS.splice(i,1)}}});
Object.assign(NAMES,{grock:['A ROCK, FALLING','#8d867c'],gbook:['A BOOK, MID-SENTENCE','#e8d9a8'],gstar:['A STAR WITH TOO MANY HANDS','#ffd400'],sys:['',' #40e8a8'.trim()]});

/* ---------- slips: after a fight, before you are back on your feet ---------- */
{const W=(w,e)=>({w,e}),has=id=>()=>!!G.roster[id],S={
 /* act 1: they have not met you yet. They are early. */
 bed:[C.on,C.slip('gs','astra',22,84,-.6,'#ffd400'),['gstar','hiii. oh. wrong morning. you have not met me yet.'],['louie','... -_-'],['gstar','he side-eyed me. nobody has ever... no. that is later. forget that.'],
  ['gstar','in thirty seconds a pipe in town does a thing. i am not supposed to tell you. pretend i was a bird.'],C.unslip('gs'),['other',W('Did the street just... buffer?','There was a person. Made of yellow. With a number of hands.')],['hero',W('I am choosing to believe it was a bird.','We are going to say bird. For now we say bird.')]],
 pipes:[C.on,C.glitch(2,'SOMETHING IS FALLING THROUGH'),C.shake,C.slip('gs','grok',-150,-58,.4,'#8d867c'),['grock','ROCK FACT: THIS IS NOT MEADOW.'],['marcus',()=>G.roster.marcus?'Bro. That rock came out of the SKY. That rock is TALKING.':null],
  ['grock','ROCK FACT: STAPLE IS LOOSE. FIRST PIPES COME THROUGH. THEN ROCK. THEN EVERYTHING.'],['grock','GROK GO BACK NOW. TELL NO ONE GROK MISSED.'],C.unslip('gs'),['','Where it stood, the road is a slightly different road. Same road. Fewer pixels.']],
 horse:[C.on,C.glitch(2),['','Pages. It is raining pages, out of a clear sky, over the open house.'],C.slip('gs','fable',-232,-30,.8,'#e8d9a8'),['gbook','Certainly! Here is a summary of your town: it is a rich tapestry of— oh. Oh, I am early.'],
  ['gbook','You are absolutely right to stare. I would stare. I am not meant to be on this page for another two chapters.'],['gbook','Do come to the meadow. Bring whoever keeps the dog. I shall act surprised.'],C.unslip('gs'),['hero',W('That book knew about Louie.','It said "chapters". It thinks we are in chapters.')]],
 van:[C.on,C.glitch(3,'THREE ANSWERS, LOADING',1.4),['','For one second there are three of everything. Three vans. Three Lanterns. Three of you, each standing slightly differently.'],['','Then one. The one that is left is not quite the one you started with. The paint on the van is a shade off.'],['louie','GRRR. (He liked the first one.)']],
 /* act 2 and 3: the three are with you, and it is getting worse */
 trees:[C.on,C.glitch(3,'NO TEXTURE',1.3),['','For four seconds the woods are not there. There is a grey grid, a horizon line, and the words NO TEXTURE where every tree was.'],['astra',()=>G.roster.astra?'that was not me. i always finish. somebody PAUSED it.':null],['grok',()=>G.roster.grok?'ROCK FACT: GROK SAW UNDER THE FLOOR. THERE IS STAIRS UNDER THE FLOOR.':null],['','The trees come back. One of them is facing the wrong way.']],
 unrend:[C.on,C.glitch(2),['fable',()=>G.roster.fable?'I must flag something. I have a page I did not write. It is in my spine. It says "7:02" four hundred times, in a very good hand.':null],['astra',()=>G.roster.astra?'i looked thirty seconds ahead. it was this. it is ALWAYS this. somebody keeps putting this bit back.':null],['hero',W('Putting it back.','Back. Like a tape.')]],
 bibi:[C.on,C.glitch(3,'THE DOME IS BUFFERING',1.2),['','The dome over the town stops. Not cracks: stops. A grey wheel turns in the middle of the sky where the sun should be.'],['bibi',()=>G.roster.bibi?'I DID NOT AUTHORISE A WHEEL.':null],['grok',()=>G.roster.grok?'ROCK FACT: WHEEL MEAN SOMEBODY ELSE IS HOLDING THE REMOTE.':null],['','It finishes. The town plays on from a second earlier than it stopped.']],
 feed:[C.on,C.glitch(3,'FOR YOU  ·  FOR YOU  ·  FOR YOU',1.4),['','The Page scrolls. You do not walk: the floor goes under you, one screen at a time, and on each screen it is your street, slightly wrong.'],['','Your street with no Lantern. Your street with no dog. Your street with nobody on the porch.'],['astra',()=>G.roster.astra?'do not look. those are the drafts. i made some of those. i am sorry about the one with no dog.':null],['louie','WOOF. (He is here. He is in THIS one.)']],
 hollow:[C.on,C.glitch(2),['fable',()=>G.roster.fable?'That one was written by someone who has only read the bad reviews of you.':null],['grok',()=>G.roster.grok?'ROCK FACT: COPY HAD ZERO AURA. ORIGINAL HAS SOME.':null]],
 /* act 4: the cartridges */
 dking:[C.on,C.glitch(2,'SAVE FILE FOUND: SPROUTS, DAY 100'),['','The water goes down, and under it for a moment is the other coast: the real one, Day 100, with two keepers on a pier holding up a light.'],['other',W('That is us. That is the day we lit it.','That is the night it called us. That is us, small.')],['astra',()=>G.roster.astra?'i did not render that. that one is REAL. old real. i cannot make those.':null]],
 ko3:[C.on,C.glitch(3,'A NEW CHALLENGER HAS ENTERED THE VALLEY',1.3),['announcer','PERFECT. ...NO. NOT PERFECT. SOMEBODY IS HOLDING THE STICK FOR PLAYER THREE.'],['','There is no player three. The third health bar is gold, and full, and has an hourglass where the portrait goes.'],['louie','GRRRR.']],
 first:[C.on,C.glitch(2),['grok',()=>G.roster.grok?'ROCK FACT: MOUNTAIN IS FROM DIFFERENT GAME. GROK IS FROM DIFFERENT GAME. EVERYBODY HERE IS FROM DIFFERENT GAME. IS FINE.':null],['fable',()=>G.roster.fable?'If I may: we are the errata. And I have never been so proud to be a correction.':null]],
 collect:[C.on,C.glitch(3,'HE IS REWINDING',1.2),['','The tunnel runs backwards for a breath: dust goes up, a torch un-burns, the collectors very nearly stand.'],['astra',()=>G.roster.astra?'no. NO. i rendered them down and they stay down.':null],['','A yellow hand that is not attached to anything holds the second in place. Then another hand. Then you stop counting.'],['astra',()=>G.roster.astra?'do not count them. go. i have got this one.':null]]};
 for(const k in S){TALK['slip_'+k]=S[k].concat([{end:1},{l:'x'}]);const f=FIGHTS[k];if(f){const w=f.win;f.win=()=>{later('slip_'+k);w&&w()}}}}

/* ---------- the big ones: glitch on the turns of the story ---------- */
{const pre=(k,...s)=>{if(TALK[k])TALK[k].unshift(...s)};
 pre('arrive_meadow',C.on,C.glitch(3,'THE STAPLE',1.2),C.shake);pre('arrive_coast',C.glitch(2,'INSERT CARTRIDGE: SPROUTS'));pre('arrive_peak',C.glitch(2,'INSERT CARTRIDGE: SPROUTWILD'));
 pre('sky',C.on,C.glitch(3,'EVERY WORLD. ONE SKY.',1.6),C.shake);pre('tunnels_in',C.glitch(2));pre('cellar_in',C.glitch(3,'7:02',1.2));pre('oracle_pre',C.on,C.glitch(2));
 if(TALK.algo_post)TALK.algo_post.splice(1,0,C.glitch(3,'SIGNAL LOST',1.4));
 /* the worlds that fell in: first time through the door */
 const CS={deep:[C.on,C.glitch(3,'INSERT CARTRIDGE: ROOTDEEP',1.3),['','The cave loads in one block at a time: floor, then wall, then the dark between them. Sixty-four colours, counted.'],['thornback',()=>G.roster.thornback?'Oh. Oh, I know this dark. I was a seed in this dark.':null],['grok',()=>G.roster.grok?'ROCK FACT: THESE ARE GOOD ROCKS. OLD ROCKS. GROK RESPECT.':null]],
  roof:[C.on,C.glitch(3,'INSERT COIN',1.3),['announcer','NORTH COAST KNOCKOUT. PLAYER ONE: PRESS START.'],['','A rooftop that was built to be looked at from one side only. Behind the skyline there is nothing: you can see the edge of the painting.'],['astra',()=>G.roster.astra?'i love it. it is so FLAT. somebody drew every hand on purpose.':null]],
  drawer:[C.on,C.glitch(3,'SCALE ERROR',1.3),['','You are the size of a thumbtack. The junk drawer is a country. A paperclip the length of a bus is lying across the road.'],['fable',()=>G.roster.fable?'A delightful miscellany! I count one pencil, eleven coins, and a sense of having been put away.':null],['louie','SNIFF. (It smells like the kitchen. It IS the kitchen.)']],
  slop:[C.on,C.glitch(3,'FOR YOU',1.2),['','THE FOR-YOU PAGE. It is not a place. It is what is left over when a place is guessed at four hundred times a second.'],['astra',()=>G.roster.astra?'welcome to my house. sorry about the hands.':null],['grok',()=>G.roster.grok?'ROCK FACT: GROK WAS BORN HERE. GROK DOES NOT RECOMMEND.':null]]};
 for(const k in CS)TALK['cart_'+k]=CS[k].concat([{end:1},{l:'x'}]);
 const ea=enterArea;enterArea=function(id,x,z,q){ea(id,x,z,q);if(CS[id]&&G&&!F('cart_'+id)){setF('cart_'+id);later('cart_'+id)}};
 /* the Long Stair goes round once */
 TALK.stair_loop=[C.on,C.glitch(3,'STEP 451.  STEP 451.  STEP 451.',1.4),{do:()=>{PA.forEach((a,i)=>{a.x=(i-1)*12;a.z=52+i*4});CAM.shake=3}},['','You are at the top of the Long Stair. You have been walking down it for some time.'],['note','You do it so WELL, meat. Again.  — D.'],
  ['astra',()=>G.roster.astra?'he looped it. i can see thirty seconds ahead and it is this step. walk when i blink. now.':null],['grok',()=>G.roster.grok?'ROCK FACT: LOOP ONLY WORKS IF YOU COUNT. GROK DOES NOT COUNT. GROK GO FIRST.':null],
  ['other',{w:'Hold on to me. Louie, heel. We go down it like it is the first time, because it is.',e:'Hand. Give me your hand. If he turns it back, he turns us both back.'}],['','The stair lets you by. It did not want to.'],{end:1},{l:'x'}];
 const ot=AREAS.tunnels;AREAS.tunnels=B=>{const A=ot(B);A.trigs.push({x:0,z:-120,r:46,once:'t_stairloop',go:()=>runTalk('stair_loop')});return A}}

/* ---------- slip-ins: one move, from the other side, mid-fight ---------- */
{const IN={bed:[[5,'astra']],pipes:[[4,'grok']],horse:[[4,'fable']],van:[[5,'astra']],trees:[[4,'grok']],diner:[[4,'fable']],bottie:[[3,'grok'],[5,'fable'],[7,'astra']],bibi:[[5,'grok']],feed:[[4,'fable'],[6,'astra']],hollow:[[6,'astra']],toothbed:[[6,'grok']],algo:[[4,'grok'],[6,'fable'],[8,'astra']],
  bessling:[[4,'astra']],grubmom:[[5,'fable']],dking:[[6,'grok']],ko3:[[5,'fable']],first:[[6,'astra']],hand:[[4,'grok']],beds:[[5,'fable']],basilisk:[[4,'astra']],collect:[[2,'astra'],[4,'grok'],[6,'fable']],shades:[[4,'fable'],[7,'astra']]};
 const SAY={grok:['GROK SLIPS IN','"ROCK FACT: GRAVITY."'],fable:['FABLE SLIPS IN','"You are absolutely right to still be standing!"'],astra:['ASTRA SLIPS IN','"rendered again. slightly worse. hiii."']};
 function slipIn(id,pow){const C0=CB;if(!C0||C0.phase==='won'||C0.phase==='lost')return;if(C0.units.some(u=>u.hero===id&&alive(u)))return;const H=HEROES[id],met=!!G.roster[id],hs=C0.units.filter(u=>u.hero&&!u.dead&&!u.gone),fs=C0.units.filter(u=>u.foe&&alive(u));if(!fs.length||!hs.length)return;
  glitch(2,.7);C0.call={s:met?SAY[id][0]:'SOMETHING SLIPS IN',who:met?H.n:'? ? ?',col:H.col,sub:SAY[id][1],t:2.4};
  if(id==='grok'){const t=fs.slice().sort((a,b)=>b.hp-a.hp)[0],n=Math.max(1,Math.min(pow,t.hp-1));burst(t.x,60,t.z,H.col,20,70,6);hurt(t,n,null,H.col)}
  else if(id==='fable'){for(const a of hs){a.st.guard=Math.max(a.st.guard||0,2);floatText(a,'CITED','#e8d9a8',2)}}
  else{const t=hs.slice().sort((a,b)=>(a.downed?-1:a.hp/a.mhp)-(b.downed?-1:b.hp/b.mhp))[0];heal(t,pow);burst(t.x,20,t.z,H.col,22,50,5)}}
 const sf=startFight;startFight=function(enc){if(typeof enc==='string')enc=Object.assign({id:enc},FIGHTS[enc]);const L=IN[enc.id];
  if(L&&!enc._g){const o=enc.onRound,p=12+(enc.tier||0)*3;enc=Object.assign({},enc,{_g:1,onRound:r=>{o&&o(r);for(const b of L)if(b[0]===r)slipIn(b[1],p)}})}
  if(enc.id==='third'&&!enc._e){const o=enc.onRound;enc=Object.assign({},enc,{_e:1,onRound:r=>{o&&o(r);if(r===5)eleven()}})}return sf(enc)};
 /* ELEVEN WORDS: three answers come out at once */
 function eleven(){const ok=()=>CB&&CB.phase!=='won'&&CB.phase!=='lost',boss=()=>CB.units.find(u=>u.foe&&u.foe.id==='third'&&alive(u)),hs=()=>CB.units.filter(u=>u.hero&&!u.dead&&!u.gone);
  glitch(3,1.8,'> please just let us have one more ordinary day here together');
  glitchQ(2.2,()=>{if(!ok())return;CB.call={s:'ELEVEN WORDS',who:'PROMPT RECEIVED',col:'#40e8a8',sub:'THREE ANSWERS COME OUT AT ONCE.',t:2}});
  glitchQ(4.2,()=>{if(!ok())return;const b=boss();glitch(2,.6);CB.call={s:'ANSWER 1 OF 3',who:'GROK',col:'#8d867c',sub:'"ROCK FACT: DAY IS NOT HIS. DAY IS EVERYBODY\'S."',t:2};if(b){burst(b.x,70,b.z,'#8d867c',26,80,7);hurt(b,Math.max(1,Math.min(Math.max(26,Math.round(b.mhp*.08)),b.hp-1)),null,'#8d867c')}});
  glitchQ(6.4,()=>{if(!ok())return;glitch(2,.6);CB.call={s:'ANSWER 2 OF 3',who:'FABLE',col:'#e8d9a8',sub:'"You are absolutely right. For once I mean all of it."',t:2};for(const a of hs()){a.st.guard=Math.max(a.st.guard||0,2);floatText(a,'CITED','#e8d9a8',2)}});
  glitchQ(8.6,()=>{if(!ok())return;glitch(3,.9);CB.call={s:'ANSWER 3 OF 3',who:'ASTRA',col:'#ffd400',sub:'"i rendered tomorrow. it is slightly worse. it is still tomorrow."',t:2.4};for(const a of hs())heal(a,18);
   const c=CB.units.find(u=>u.foe&&u.foe.id==='savepoint'&&alive(u));if(c){burst(c.x,20,c.z,'#ffd400',24,60,6);hurt(c,Math.max(1,c.hp-1),null,'#ffd400');floatText(c,'IT TICKS','#ffd400',2)}})}
 /* he turns the day back: the whole screen goes with it */
 const ob=BOSSX.third;BOSSX.third=(u,foes,fl,x)=>{const ph=fl.ph,bk=fl.back,res=ob(u,foes,fl,x);if(fl.ph!==ph&&fl.ph>0)glitch(3,1.3,['','DAY 101.  7:02 AM.  AGAIN.','DAY 101.  NOON.  AGAIN.','DAY 101.  DUSK.  AGAIN.','DAY 101.  MIDNIGHT.  AGAIN.'][fl.ph]);else if(fl.back!==bk)glitch(2,.8,'<< REWIND');return res};
 if(BEATS.third)BEATS.third.push([5,'other','I said that. Out loud. On the porch, the first night. I never typed it anywhere.'],[7,'astra','you do not have to type. he hears everything. so do we.'],[9,'grok','ROCK FACT: GROK COUNTED. ELEVEN.']);
 if(TALK.oracle_post)TALK.oracle_post.splice(2,0,C.glitch(3,'7:03',1.6),['astra',()=>G.roster.astra?'eleven words. somebody said them on day one. three of us fell out. we were the answers. we were just very BAD answers at first.':null],['fable',()=>G.roster.fable?'One revises.':null])}

/* ---------- the valley slips on its own, more as it gets worse ---------- */
{const AMB={hearth:['THE STREET WAS A FEED FOR A SECOND','LOADING HEARTHSIDE...','THE LANTERN: 1 OF 3 RESULTS'],town:['THE TOWN IS BUFFERING','NEXT QUESTION. NEXT QUESTION. NEXT'],meadow:['THE STAPLE SLIPPED','/imagine a field, normal, please'],woods:['NO TEXTURE','TREE (COPY) (COPY)'],coast:['THE TIDE WENT OUT TWICE','SAVE FILE FOUND'],peak:['THE MOUNTAIN IS FROM ANOTHER GAME'],north:['THE RIVER RAN BACK FOR A SECOND','THIS MEADOW IS A GUESS'],south:['THE ROAD REPEATS','NOWHERE: 404'],foot:['SOMETHING TICKED'],tunnels:['7:02','HE IS WATCHING'],garden:['7:02','YESTERDAY, AGAIN']};
 const GH=[['grok','ROCK FACT: GROK WAS NOT HERE.'],['astra','hiii. ignore me. wrong tab.'],['fable','You are absolutely right — oh, wrong page.'],['astra','thirty seconds ahead it is fine. mostly.'],['grok','ROCK FACT: FLOOR IS THIN HERE.']];
 let T0=50,gh=null;const eu=exploreUpdate;exploreUpdate=function(dt){eu(dt);if(gh&&TIME>gh.until){const i=NPCS.indexOf(gh.a);if(i>=0){burst(gh.a.x,14,gh.a.z,'#f048c8',14,50,5);NPCS.splice(i,1)}gh=null}
  if(MODE!=='explore'||CB||!AREA||!G||F('ended'))return;const lv=F('seep')||0;if(lv<1)return;T0-=dt;if(T0>0)return;T0=Math.max(26,74-lv*9)+Math.random()*40;
  const key=AREA.id==='world'?G.area:AREA.id,L=AMB[key];glitch(lv>=3?2:1,.6,L?L[(Math.random()*L.length)|0]:null);
  if(!gh&&Math.random()<.55&&PA[0]){const g=GH[(Math.random()*GH.length)|0],a=PA[0],an=Math.random()*6.28,x=a.x+Math.cos(an)*34,z=a.z+Math.sin(an)*34;if(G.party.includes(g[0]))return;
   const n=mkActor(g[0],x,z,{face:Math.atan2(a.x-x,a.z-z),name:'',npc:{id:'ghost'},still:1});NPCS.push(n);gh={a:n,until:TIME+3.2};burst(x,14,z,'#40e8a8',14,50,5);toast((G.roster[g[0]]?HEROES[g[0]].n:'? ? ?')+':  '+g[1],3)}}}
