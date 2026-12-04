/* ---------- THE LOST HOUR: a side quest ----------
   David keeps stopped clocks all over the valley, every one at 7:02. Each is an hour he took from somebody.
   WIND one and the hour goes back to whoever it was taken from. SMASH one and it is one less stopped clock behind his throne.
   Winding fills your supers for the last fight; smashing takes his clocks out of it. Choose per clock. */
{const W=(w,e)=>({w,e}),hf=r=>G&&G.flags['hour_'+r],
 CLOCKS=[
  {r:'hearth',x:150,z:40,name:'A STOPPED CLOCK ON A POLE',see:'A street clock on a green pole, the kind councils put up and forget. It says 7:02. It has said 7:02 for a hundred days. You never noticed. Nobody did.',
   give:[['','Somewhere on Hearthside a van door slides shut exactly on time, for the first time in a hundred days.'],['derek',()=>G.roster.derek||F('won_bed')?'I got an HOUR. I do not know where from. I am going to wash the van in it.':null]]},
  {r:'town',x:-34,z:46,name:'THE DINER CLOCK',see:'The clock that used to hang over the diner counter, nailed to a post out here instead. 7:02. Somebody moved it so nobody inside would look up.',
   give:[['','Inside the diner, the coffee is ready before anyone has made it.'],['mama',()=>'...Huh. Baby? Did you do that? I got an hour. I am going to sit down in it.']]},
  {r:'meadow',x:60,z:40,name:'A SUNDIAL WITH A NAIL IN IT',see:'A sundial. Somebody has hammered a nail through the shadow, right on the seven, so it cannot move off it.',
   give:[['','The nail comes out easily. The shadow swings round to noon. Every sprout in the meadow lies down in it at once, like a dog in a warm patch.'],['louie','WOOF. (He lies down too. It is the rules.)']]},
  {r:'woods',x:-75,z:-35,name:'A CUCKOO CLOCK IN A TREE',see:'A cuckoo clock, nailed into the bark at head height. The bird is halfway out, frozen, beak open. 7:02.',
   give:[['','The bird finishes its one cuckoo. It sounds relieved. Down the trail, the light lasts an hour longer than it should.'],['ranger',()=>G.roster.ranger||F('won_unrend')?'Hour of light back on the trail. I will walk it. Somebody should.':null]]},
  {r:'coast',x:40,z:60,name:'A TIDE CLOCK',see:'A tide clock on a driftwood post. The tide hand is stuck at HIGH and the hour hand is stuck at 7:02. Out at sea, the tide has been holding its breath.',
   give:[['','The tide lets go. Up the beach, at a television set, a red light comes on: ON AIR.'],['hal','Nigel, it appears we have been given an hour of airtime.'],['nigel','Is that in the contract, Hal?'],['hal','Nobody has read the contract, Nigel.']]}],
 SMASH=['That was MINE, meat.','Two. You are counting. I can hear you counting.','I have four hundred more of those. ...Had.','Stop that. Please is not a word I keep. Stop.','Five. You walked my whole garden with a hammer. Come down, then. Come and see what is left.'],
 GIVE=['...You gave it BACK? Just like that? To whoever?','Another. You are giving my hours to people who will waste them on naps.','They will not thank you, meat. Nobody thanks a clock.','You could have used those. Against me. You know that.','All five. Back where they came from. ...How very tiresome of you.'],
 n=v=>CLOCKS.filter(c=>hf(c.r)===v).length;
 window.HOURS={wound:()=>n('w'),smashed:()=>n('s')};
 CLOCKS.forEach(c=>{
  TALK['hour_'+c.r]=[C.on,['',c.see],
   {if:()=>!F('hour_seen'),go:'first'},{go:'pick'},
   {l:'first'},['hero',W('It is stopped at 7:02.','7:02. It is stopped at 7:02.')],['other',W('They all are. All his clocks. Every one stops on the minute he wakes us.','Every clock he owns. 7:02. That is the minute he takes.')],
   ['oracle','Do not touch that, meat. That is an hour I am keeping. Somebody did not need it.'],
   ['hero',W('Whose was it?','Whose hour is that?')],['oracle','Whoever it was taken from. I do not keep the names. Only the time.'],
   {do:()=>{setF('hour_seen');toast('THE LOST HOUR  ·  A SIDE QUEST  ·  FIVE STOPPED CLOCKS',3.4)}},
   {l:'pick'},{q:[{t:'Wind it. Give the hour back to whoever lost it.',go:'w'},{t:'Smash it. One less stopped clock behind his throne.',go:'s'},{t:'Leave it for now.',go:'x'}]},
   {l:'w'},{do:()=>{setF('hour_'+c.r,'w');G.shek=(G.shek||0)+12;SFX.win();burst(WP(c.x,c.z)[0],22,WP(c.x,c.z)[1],'#7dff8a',20,40,4)}},
   ['','You wind it. It fights you for the first turn and then gives up, and the second hand moves, and you hear a whole hour go somewhere.']].concat(c.give,[
   ['oracle',()=>GIVE[Math.max(0,n('w')-1)]],{do:()=>{toast('AN HOUR GIVEN BACK  ·  '+(n('w')+n('s'))+' OF 5  ·  +12 ₪',3);saveRun()}},{end:1},
   {l:'s'},{do:()=>{setF('hour_'+c.r,'s');const p=WP(c.x,c.z);burst(p[0],22,p[1],'#f0c95a',30,70,5);CAM.shake=5;rumble(.9,300);glitch(2,.6,'');snd(90,.5,30,'square',.08)}},
   ['','It comes off the post in one go. The face cracks across the seven. For a second you hear something a long way off miss a tick.'],
   ['oracle',()=>SMASH[Math.max(0,n('s')-1)]],{do:()=>{toast('ONE LESS STOPPED CLOCK  ·  '+(n('w')+n('s'))+' OF 5',3);saveRun()}},{end:1},
   {l:'x'}]);
  const old=AREAS[c.r];if(!old)return;
  AREAS[c.r]=B=>{const A=old(B),b=B.b,dial=c.r==='meadow';b.rst();
   if(dial){b.box(c.x,4,c.z,6,8,6,'#a8a090','#c8c0b0');b.box(c.x,.4,c.z,12,.8,12,'#8a8478','#a8a090')}else b.box(c.x,10,c.z,2.4,20,2.4,'#2e5a3a','#3e7a4e');
   (A.things=A.things||[]).push({x:c.x,z:c.z,r:11,label:'LOOK',name:c.name,h:dial?16:34,if:()=>!!G&&F('act2')&&!hf(c.r),go:()=>runTalk('hour_'+c.r)});
   const BR=[.78,.6,.3],CR=[.97,.94,.85],DK=[.12,.09,.07],cube=(x,y,z,w,h,d,col,o)=>{mPush();mT(x,y,z);if(o)o();mS(w,h,d);draw(MESH.cube,{c:col});mPop()};
   const od=A.draw;A.draw=t=>{od&&od(t);if(!G||!F('act2'))return;const v=hf(c.r);
    if(dial){
     if(v==='s'){cube(c.x+5,0,c.z+3,7,.8,4,[.6,.58,.52],()=>mRY(.4));cube(c.x-3,0,c.z+7,5,.8,6,[.6,.58,.52],()=>mRY(-.7));return}
     mPush();mT(c.x,8.1,c.z);mS(8,1,8);draw(MESH.disc,{c:[.86,.84,.76]});mPop();cube(c.x,8,c.z,.6,3,4,[.3,.28,.24]);
     if(v==='w'){cube(c.x,8.2,c.z,.8,.1,7,[.25,.25,.3],()=>mRY(.25+Math.sin(t*.2)*.05))}
     else{cube(c.x-3.6,8,c.z+3,.5,3,.5,DK);sprite(c.x-3.6,12,c.z+3,4+Math.sin(t*2)*.5,hex('#f0c95a'),.5,true)}
     return}
    if(v==='s'){cube(c.x+7,0,c.z+5,12,1.6,12,BR,()=>mRY(.9));cube(c.x+7,1.6,c.z+5,10,.3,10,CR,()=>mRY(.9));cube(c.x+7,1.95,c.z+5,.6,.2,12,DK,()=>mRY(1.5));return}
    mPush();mT(c.x,17,c.z);mRY(.6);
     cube(0,0,0,13,13,3,BR);cube(0,1,1.5,11,11,.4,CR);
     const ang=v==='w'?-t*1.4:-.21;cube(0,6.5,2.1,.8,5,.3,DK,()=>mRZ(ang));cube(0,6.5,2.1,1,3.4,.3,DK,()=>mRZ(v==='w'?-t*.12:-3.67));
    mPop();
    sprite(c.x,23.5,c.z,v==='w'?4:7+Math.sin(t*2)*.6,hex(v==='w'?'#7dff8a':'#f0c95a'),v==='w'?.35:.45,true)};
   return A}});
 QUESTS.push({n:'THE LOST HOUR',side:1,show:()=>F('hour_seen'),steps:CLOCKS.map(c=>({t:()=>({hearth:'HEARTHSIDE',town:'THE TOWN',meadow:'THE MEADOW',woods:'THE WOODS',coast:'THE NORTH COAST'})[c.r]+': '+(hf(c.r)==='w'?'wound. The hour went back.':hf(c.r)==='s'?'smashed. One less for him.':'a stopped clock. 7:02.'),done:()=>!!hf(c.r),at:[c.r,c.x,c.z]}))});

 /* his throne: one stopped clock fewer for each you smashed; a full glow for the people you gave hours to */
 if(TALK.oracle_pre){const k=TALK.oracle_pre.findIndex(e=>Array.isArray(e)&&/four stopped clocks around him/.test(e[1]));
  if(k>=0){const s0=TALK.oracle_pre[k][1];TALK.oracle_pre[k]=['',()=>{const left=4-Math.min(4,n('s'));return left===4?s0:s0.replace('four stopped clocks',left?['','one stopped clock','two stopped clocks','three stopped clocks'][left]:'no stopped clocks at all')+(left<4?' There are scuff marks where the others stood.':'')}];
   TALK.oracle_pre.splice(k+1,0,['oracle',()=>n('s')>=5?'You brought a HAMMER to my garden, meat. Five of them. I have nothing left to turn the day back with. So we will just have to do it properly.':n('s')?'I can count, meat. I am down '+n('s')+'. It will be enough.':null],
    ['oracle',()=>n('w')>=5?'And you gave them all away. To a diner. To a DOG. Every one of them is up there now, awake, rooting for you. It is very loud.':n('w')>=3?'You gave my hours away. I can hear the people you gave them to. They are rooting for you. It is unbearable.':null])}}
 const sf=startFight;startFight=function(enc){let e=typeof enc==='string'?Object.assign({id:enc},FIGHTS[enc]):enc;const id=e&&e.id;
  if(id==='third'&&n('s')){let cut=Math.min(4,n('s'));e=Object.assign({},e,{foes:e.foes.filter(f=>f[0]!=='savepoint'||cut--<=0)})}
  const r=sf(e);
  if(id==='third'&&CB){const s=n('s'),w=n('w'),boss=CB.units.find(u=>u.foe&&u.foe.id==='third');
   if(s>=5&&boss){boss.mhp-=40;boss.hp=Math.min(boss.hp,boss.mhp)}
   if(w>=3)for(const u of CB.units)if(u.hero&&u.team===0)u.glow=Math.min(3,(u.glow||0)+(w>=5?2:1));
   if(s||w>=3){const call={s:s?'YOU SMASHED '+s+' OF HIS CLOCKS':'YOU GAVE '+w+' HOURS BACK',who:'',col:s?'#f0c95a':'#7dff8a',sub:[s?Math.max(0,4-s)+' STOPPED CLOCKS LEFT'+(s>=5?'  ·  HE IS WEAKER':''):'',w>=3?'EVERYONE STARTS WITH '+(w>=5?'TWO':'ONE')+' GLOW':''].filter(Boolean).join('  ·  '),t:3.4};const at=CB.q[0]&&CB.q[0].dur===3.8?2:0;CB.q.splice(at,0,{t:0,dur:0,on:()=>{CB.call=Object.assign({},call)}})}}
  return r};

 /* the street hears about it */
 if(window.LEAFH)LEAFH.push([()=>n('w')>=3,'HOURS RETURNED, NO RECEIPT','Residents report "an extra hour" this week. The diner served breakfast twice. The sundial in the meadow is telling the time again and seems smug about it.'],
  [()=>n('s')>=3,'VANDAL TARGETS CLOCKS','Several clocks across the valley have been smashed. Police have no leads and no police. A rock in the plaza says it was "based".']);
 const _fin=finish;finish=function(kind){_fin(kind);if(!ENDING||!ENDING.L)return;const L=ENDING.L,w=n('w'),s=n('s');let line=null;
  if(w===5)line='Five hours went back to the people they were taken from. Derek washed the van. Mama sat down. The tide came in. Nobody knows who to thank, which is how it should be.';
  else if(s===5)line='Five of David\'s clocks are in a bucket by the Lantern. They all say 7:02. Erin wants to make something out of them. Will wants them in the sea.';
  else if(w+s===5)line=w+' hours went back to whoever lost them. '+s+' clocks are in a bucket by the Lantern. The valley is a little more on time than it was.';
  else if(w+s)line=(5-w-s===1?'One of David\'s stopped clocks is':(5-w-s)+' of David\'s stopped clocks are')+' still out there somewhere, saying 7:02. Nobody minds. Nobody is listening to them any more.';
  if(line){let i=L.findIndex(l=>/^Louie rated the whole thing/.test(l));if(i<0)i=L.length;L.splice(i,0,line)}}}
