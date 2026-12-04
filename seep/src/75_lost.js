/* ---------- LOST AND FOUND: a side quest ----------
   A box behind the diner, full of things the slop coughed up. Each belongs to somebody. Carry one at a time and hand it to
   whoever you think it belongs to. The right person gets it back. The wrong person might decide it is theirs now, and you
   can let them. The ending remembers who has whose things. */
{const W=(w,e)=>({w,e}),BX=[-120,18],
 ITEMS={
  fob:{n:'A VAN KEY',d:'A van key on a fob shaped like a tiny van. The tiny van has its own key. Somebody is very serious about vans.',own:'derek',
   back:[['derek','MY SPARE. I HAVE BEEN DRIVING ON THE MAIN KEY FOR A HUNDRED DAYS. DO YOU KNOW HOW THAT FEELS.'],['derek','...Thank you. I am going to put it somewhere I will lose it again. That is how you know it is home.']]},
  pad:{n:'AN ORDER PAD',d:'A diner order pad. Every page says the same thing, in the same hand: TWO EGGS. TOAST. 7:02.',own:'mama',
   back:[['mama','Oh, baby. That is my pad. That is your order. I have written it four hundred times and I did not know why I knew it.'],['mama','Sit down sometime. I will write it once more. On purpose.']]},
  whistle:{n:'A WHISTLE',d:'A brass whistle on a green lanyard. Stamped on the side: TRAIL CREW. Somebody has chewed the end.',own:'ranger',
   back:[['ranger','That is mine. I blew it the first morning the slop came. Nobody came. I stopped blowing it.'],['ranger','...I will blow it again. Somebody might come now. You did.']]},
  crown:{n:'A TINY CROWN',d:'A crown the size of a bottle cap, very slightly sticky. Somebody small was king of something.',own:'bottie',
   back:[['bottie','beep. that is MY crown. i was king of the server. for nine minutes. it was a good nine minutes.'],['bottie','thank you. i will wear it at one percent. that is how kings do it.']]},
  wrench:{n:'A WRENCH',d:'A good wrench, worn shiny where a hand goes. Engraved on the handle, badly: BRO.',own:'marcus',
   back:[['marcus','Bro. BRO. My wrench. I thought the slop ate it. I grieved, bro. I had a little moment by the sink.'],['marcus','I am never putting it down again. I am going to sleep with it. Normal amount of with it.']]},
  sold:{n:'A SOLD STICKER',d:'One SOLD sticker, still on its backing paper. Never used. Kept flat in a wallet for a long time, for something special.',own:'sav',
   back:[['sav','...Where did you find that.'],['sav','I was saving it. For a house I actually liked. I have shown a thousand houses. I have never once wanted one.'],['sav','I will keep saving it. That is the point of it. Thank you. Seriously.']]}},
 KEEP={
  marcus:'Bro. Is this... for me? Nobody gives me stuff. I do not know what it is. I am going to treasure it. Look at it. It is mine now.',
  sav:'I can list this. Mint condition. Previous owner: unclear. Current owner: me. That is how listings work.',
  derek:'IS THIS FOR THE VAN. EVERYTHING IS FOR THE VAN IF YOU WANT IT ENOUGH. IT IS GOING IN THE VAN.',
  mama:'Baby, this is not mine. ...I will keep it by the register. Somebody will come for it. Somebody always does. Sometimes it is me.',
  ranger:'Not mine. I will log it as lost property. Logged. I am the lost property office. So it is mine.',
  bottie:'beep. not mine. but i have no things. i have one thing now. can i keep it. i will be careful. i will be at one percent careful.'},
 IDS=Object.keys(ITEMS),st=k=>G&&G.flags['lf_'+k],carrying=()=>G&&G.lf,
 nm=id=>HEROES[id]?HEROES[id].n:id.toUpperCase(),
 who=a=>a?(a.hero||(a.npc&&HEROES[a.npc.id]&&a.npc.id)||(HEROES[a.model]&&a.model)):null;
 const give=(k,to)=>{const I=ITEMS[k];
  if(to===I.own)return[C.on,{do:()=>{G.lf=null}},['','You hold out '+I.n.toLowerCase()+'.']].concat(I.back,[{do:()=>{setF('lf_'+k,'r');G.shek=(G.shek||0)+15;SFX.win();toast('RETURNED  ·  '+IDS.filter(x=>st(x)==='r').length+' OF '+IDS.length+'  ·  +15 ₪',3);saveRun()}},{end:1}]);
  return[C.on,{do:()=>{G.lf=null}},['','You hold out '+I.n.toLowerCase()+'.'],[to,KEEP[to]],
   {q:[{t:'Let '+nm(to)+' keep it.',do:()=>{setF('lf_'+k,'k:'+to);toast(I.n+' HAS A NEW HOME',2.4);saveRun()},go:'z'},{t:'"Sorry. I think it is somebody else\'s."',do:()=>{G.lf=k},go:'b'}]},
   {l:'b'},[to,to==='derek'?'FINE. THE VAN DID NOT WANT IT ANYWAY.':to==='bottie'?'beep. okay. i will go back to having no things.':'Fair. Fair. ...Fair.'],{l:'z'},{end:1}]};
 /* the box */
 const boxTalk=()=>{const c=carrying();
  if(c)return[[ '','The box behind the diner. You are already carrying '+ITEMS[c].n.toLowerCase()+'. One thing at a time; it is the rule on the lid.'],{q:[{t:'Put it back.',do:()=>{G.lf=null},go:'z'},{t:'Keep looking for whoever owns it.',go:'z'}]},{l:'z'},{end:1}];
  const left=IDS.filter(k=>!st(k));if(!left.length)return[['','The box is empty. On the bottom, in marker: THANK YOU. Under that, smaller: (the slop)']];
  const intro=F('lf_seen')?[]:[['','A cardboard box behind the diner, wet at the corners. On the lid: LOST AND FOUND. FOUND IN THE SLOP. TAKE ONE, FIND WHO IT IS FOR. ONE AT A TIME.'],
   ['other',W('Somebody has been fishing these out of the puddles.','Somebody has been pulling these out of the slop and drying them off.')],['mama',()=>G.roster.mama?'That is me, baby. I cannot find who half of it belongs to. My feet hurt.':null],{do:()=>{setF('lf_seen');toast('LOST AND FOUND  ·  A SIDE QUEST',3)}}];
  const here=PA.map(a=>a.hero);
  return intro.concat([['','Inside: '+left.map(k=>ITEMS[k].n.toLowerCase()).join(', ')+'.'],
   {q:left.map(k=>({t:'Take '+ITEMS[k].n.toLowerCase()+'.',go:'i_'+k})).concat([{t:'Leave it for now.',go:'z'}])},
   ...left.map(k=>[{l:'i_'+k},['',ITEMS[k].d],{q:[{t:'Take it. Find who it belongs to.',do:()=>{G.lf=k;toast('CARRYING: '+ITEMS[k].n,2.4)},go:'z'}].concat(here.filter(h=>KEEP[h]).map(h=>({t:'Give it to '+nm(h)+', right here.',do:()=>later('__lf_'+k+'_'+h),go:'z'}))).concat([{t:'Put it back.',go:'z'}])}]).flat(),
   {l:'z'},{end:1}])};
 for(const k of IDS)for(const h in KEEP)Object.defineProperty(TALK,'__lf_'+k+'_'+h,{get:()=>give(k,h),enumerable:false,configurable:true});
 const old=AREAS.town;AREAS.town=B=>{const A=old(B),b=B.b;b.rst();b.box(BX[0],3.5,BX[1],12,7,9,'#a8804c','#c8a468');b.box(BX[0],7.2,BX[1]-3,12,.6,4,'#8a6a40','#a8804c');
  (A.things=A.things||[]).push({x:BX[0],z:BX[1],r:12,label:'LOOK',name:'LOST AND FOUND',h:16,if:()=>!!G&&F('act2'),go:()=>runTalk(boxTalk())});
  const od=A.draw;A.draw=t=>{od&&od(t);if(G&&F('act2')&&IDS.some(k=>!st(k)))sprite(BX[0],12+Math.sin(t*2)*1.2,BX[1],3.4,hex('#ffe680'),.6,true)};return A};
 /* hand it to whoever you talk to, if they could be the one */
 const rt=runTalk;runTalk=function(script,actor,done){const c=carrying(),id=who(actor);
  if(c&&id&&KEEP[id]&&typeof script==='string'&&!/^(lf_|__lf_)/.test(script)&&MODE!=='combat'){const I=ITEMS[c];let pick=null;
   return rt([['','You are carrying '+I.n.toLowerCase()+'.'],{q:[{t:'Give it to '+nm(id)+'.',do:()=>{pick='g'}},{t:'Not now. Just talk.',do:()=>{pick='t'}}]},{end:1}],actor,
    ()=>{if(pick==='g')rt(give(c,id),actor,done);else rt(script,actor,done)})}
  return rt.apply(this,arguments)};
 QUESTS.push({n:'LOST AND FOUND',side:1,show:()=>F('lf_seen'),steps:IDS.map(k=>({t:()=>{const v=st(k),I=ITEMS[k];return v==='r'?I.n+': back with '+nm(I.own)+'.':v?I.n+': '+nm(v.slice(2))+' has it now. It is not theirs.':carrying()===k?I.n+': you are carrying it. Whose is it?':I.n+': still in the box behind the diner.'},done:()=>!!st(k)}))});
 if(window.LEAFH)LEAFH.push([()=>IDS.filter(k=>st(k)==='r').length>=4,'LOST PROPERTY FOUND','A box behind the diner is nearly empty. A van has its spare key. A plumber has been seen hugging a wrench. This paper did not ask.']);
 const _fin=finish;finish=function(kind){_fin(kind);if(!ENDING||!ENDING.L)return;const L=ENDING.L,r=IDS.filter(k=>st(k)==='r').length,kept=IDS.filter(k=>/^k:/.test(st(k)||''));const add=[];
  if(r===IDS.length)add.push('Everything in the lost and found went home. Mama turned the box over and used it as a step. It is a good step.');
  else if(r)add.push(r+' of the things from the lost and found went home to the people who lost them.');
  for(const k of kept){const h=st(k).slice(2);add.push(nm(h)+' still has '+ITEMS[k].n.toLowerCase()+'. It is not theirs. Nobody has the heart to say.')}
  if(add.length){let i=L.findIndex(l=>/^Louie rated the whole thing/.test(l));if(i<0)i=L.length;L.splice(i,0,...add)}}}
