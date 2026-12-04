/* =====================================================================
   DEV MENU (SETTINGS > DEV, PIN 1111). A scene gallery: play any
   cutscene in the game. Your save is snapshotted before a scene and put
   back exactly when it's over, so nothing a scene does sticks (money,
   hearts, time, flags). Saves made during a scene write the snapshot.
   RECENT replays any scene you've seen this session, including the
   event ones that only fire on their own.
   ===================================================================== */
const DEVPIN='1111';let devOK=false,devW=null;const devRecent=[];
/* remember every scene that plays */
const devMkCut=mkCut;mkCut=function(shots,done){try{if(!devW&&shots&&shots.length){const c=shots.find(s=>s.cap&&s.cap[1]);const l=c?c.cap[1]:'SCENE';devRecent.unshift({l:(c&&c.cap[0]?c.cap[0]+': ':'')+l,shots});if(devRecent.length>30)devRecent.pop()}}catch(e){}return devMkCut(shots,done)};
const devF=['WILL','ERIN','MARCUS','DEREK','SAV','RANGER'],devS=sh=>()=>{cut=mkCut(sh())};
const DEVSC=[
 ['STORY',()=>{const L=[['THE OPENING',devS(()=>CUTS.opening())],['ERIN MORNING',()=>erinMorning()]];
   if(typeof MEET!=='undefined')Object.keys(MEET).forEach(id=>L.push(['MEETING '+id,()=>meetScene(id)]));
   META.forEach(m=>L.push([String(m.k).toUpperCase().replace(/_/g,' '),devS(m.shots)]));return L}],
 ['HOME',()=>[['GAME NIGHT',devS(()=>CUTS.games(devF))],['GAMES ALONE',devS(()=>CUTS.solo())],['SESH',devS(()=>CUTS.sesh(devF))],['HOT TUB',devS(()=>CUTS.tub(devF))],['SLEEP',devS(()=>CUTS.sleep())],['PASS OUT',devS(()=>CUTS.passout())],['BLOOMS',devS(()=>CUTS.blooms())],['THE VAN',devS(()=>CUTS.van())],['TRUCK RIDE',devS(()=>CUTS.truck(true))],
   ['COUCH NIGHT',couchNight],['READING NIGHT',()=>readNight(true)],['TACO NIGHT',()=>cook('tacos',{},3,"Taco night.")],['WORK ON A PROJECT',workProject],['WATCH ERIN PLAY',watchErin],['BATH DAY',bathDay],['VET DAY',vetDay],['SAV\'S TAPE',savTape],['BAKE-OUT',bakeout]]],
 ['STREET',()=>[['RALLY',()=>{devCamp();rally()}],['DEBATE',()=>{devCamp();debate()}],['TOWN HALL',startHall],['KARAOKE',karaoke],['DOG PARK FETCH',dogParkFetch],['LOUIE THE VILLAIN',louieVillain],['HARVEST PARTY',harvestParty],['GOOD HOMES',goodHomes],['FLOW PROS OPENING',grandOpening],['FLOW PROS PROMO',()=>promo(1)],
   ['THE FORT',fortCut],['PICKUP GAME',pickupCut],['THE PARK',parkCut],['OPEN HOUSE',openHouseCut],['PIPE EMERGENCY',emergencyCut],['MEETING THORNBACK',thornMeet],['FOLLOW LOUIE',followLouie],['CREW BREAKFAST',crewBreakfast],['DINER DATE',dinerDate],['MOVIE DATE',()=>movieDate(false)],['NIGHT DRIVE',nightDrive],['MUNCHIES RUN',munchiesRun],['ERRAND RUN',errandRun],
   ['THE BOTS',botsFinale],['THE PODIUM',()=>podium(()=>0)],['FIGHT NIGHT',()=>{const CH=koGet()._.CH;runFight(CH[0].n,CH[1].n,CH[0].n,null,0)}],['SHIP A GAME',()=>shipGame('COZY','LOUIE',1)],['VIDEO GAME NIGHT',()=>vgPlay(VG[0])],['HANGOUT SESH',()=>genSesh('HANGOUT',['WILL','ERIN','MARCUS'])]]],
 ['OUTDOORS',()=>{const L=[['RIVER WALK',walkRiver],['SMOKE WITH RANGER',rangerSmoke],['TREE WORK',treeWork],['RANGER ADVICE',rangerAdvice],['TRAIL RIBBON',ribbon],['HIKE TOGETHER',()=>devHike('partner')],['HIKE WITH RANGER',()=>devHike('ranger')],['HIKE ALONE',()=>devHike('alone')],
   ['STARS WITH ERIN',()=>starScene('ERIN',[['ERIN',"Look. That one's ours."]],()=>0)]];
   if(typeof TRIPS!=='undefined')TRIPS.forEach(T=>L.push(['TRIP: '+(T.n||T.name||T.k||'?'),()=>trip(T)]));
   if(typeof OUTS!=='undefined')Object.keys(OUTS).forEach(k=>L.push(['WITH KP: '+k,()=>outing(k)]));return L}],
 ['STORIES',()=>{const L=[];for(const k in ARCS)ARCS[k].ch.forEach((c,i)=>L.push([ARCS[k].t+' '+(i+1)+': '+c.t,()=>playArc(k,c)]));return L}],
 ['SEEP SIGNS',()=>[['LOUIE AND THE SIDEWALK',omenBark],['THORNBACK AT MIDNIGHT',omenThorn]]],
 ['THE WEEK',()=>[['SUNDAY PANCAKES',()=>{S.day=84;wkPancakes()}],['FRIDAY NIGHT AT THE LOT',()=>{S.day=82;wkLot()}]]],
 ['DAY 100',()=>[['THE LANTERN FESTIVAL',()=>{S.fin={st:1};festival()}],['THE FESTIVAL, FIREWORKS FUNDED',()=>{S.fin={st:1};(S.fund||(S.fund={})).fireworks=1;festival()}],['THE END + CREDITS',()=>{S.fin={st:2};ending('end')}],['DAY 101 + THE GARDEN',()=>{S.fin={st:2};day101()}],['TAKE THE DEAL',()=>{S.fin={st:3};takeDeal()}],['NO DEAL',()=>{S.fin={st:3};refuseDeal()}]]],
 ['RECENT',()=>devRecent.map(r=>[String(r.l).slice(0,40),()=>{cut=mkCut(r.shots)}])]];
function devCamp(){S.day=CYC*2-3;S.camp=null;campInit();const c=S.camp;if(c&&!c.back)c.back='BIBI'}
function devHike(k){S.talked.rtHike=0;hike(k)}
/* timers a scene sets up are dropped once the scene is over and the save is put back */
const devST=window.setTimeout.bind(window);let devGen=0;
window.setTimeout=function(f,ms,...a){if(devW&&typeof f==='function'){const g=devW.gen;return devST(()=>{if(devW&&devW.gen===g)f(...a)},ms)}return devST(f,ms,...a)};
function devPrep(){try{rtI()}catch(e){}S.vg=S.vg||{seen:{},day:0,last:null};S.talked=S.talked||{}}
function devPlay(fn){if(!S||state!=='play'){toast('LOAD A GAME FIRST');return}
 devW={snap:JSON.stringify(S),p:{scene:P.scene,x:P.x,z:P.z,ang:P.ang},t:0,gen:++devGen};menu=null;cut=null;talk=null;
 try{devPrep();const r=fn();if(!cut&&!talk&&!menu){devRestore();toast(r===false?'NOTHING LEFT TO PLAY THERE':'THAT SCENE NEEDS ITS MOMENT. TRY IT IN PLAY.')}}catch(e){devRestore();toast('COULD NOT PLAY: '+String(e.message||e).slice(0,40).toUpperCase())}}
function devRestore(){if(!devW)return;const w=devW;devW=null;S=JSON.parse(w.snap);Object.assign(P,w.p);if(state==='title'||!P){state='play'}camPos=null;cut=null;talk=null;menu={k:'devlist',g:devLast.g,i:devLast.i,s:devLast.s}}
let devLast={g:0,i:0,s:0};
/* put it back once the scene (and anything it chained into) is over */
const devWatch=dt=>{if(!devW)return;if(state==='title'){devW.t=1;}if(cut||talk||(menu&&menu.k!=='devlist')||(typeof modalOn==='function'&&modalOn())||fadeTo){devW.t=0;return}devW.t+=dt||1/60;if(devW.t>.25)devRestore()};
on('tick',devWatch);
const devUpd0=update;update=function(dt){devUpd0(dt);if(devW&&(state==='title'||!S)){S=JSON.parse(devW.snap);state='play';if(!P)startPlay(false);devRestore()}};
const devSave0=save;save=function(){if(devW&&S){const cur=S;try{S=JSON.parse(devW.snap);return devSave0()}finally{S=cur}}return devSave0()};
/* SETTINGS > DEV */
SETROWS.splice(SETROWS.length-1,0,['DEV','dev']);
const devSetVal0=setVal;setVal=function(k){return k==='dev'?(devOK?'OPEN':'LOCKED'):devSetVal0(k)};
on('menu',m=>{if(m.k==='settings'&&SETROWS[m.i]&&SETROWS[m.i][1]==='dev'&&pressed('a')){menu=devOK?{k:'dev',i:0,back:m}:{k:'devpin',i:0,pin:'',back:m};SFX.ok()}});
const PADK=['1','2','3','4','5','6','7','8','9','CLR','0','OK'];
on('menu',m=>{if(m.k!=='devpin')return;if(m.err>0)m.err-=1/60;
 if(pressed('left'))m.i=(m.i+11)%12;if(pressed('right'))m.i=(m.i+1)%12;if(pressed('up'))m.i=(m.i+9)%12;if(pressed('down'))m.i=(m.i+3)%12;
 if(pressed('b')||pressed('menu')){menu=m.back;SFX.back();return}
 const keys=devKeys.splice(0);if(pressed('a'))keys.push(PADK[m.i]);
 for(const key of keys){if(menu!==m)break;SFX.blip();if(key==='CLR')m.pin='';else if(key==='OK')devTry(m);else if(m.pin.length<4){m.pin+=key;if(m.pin.length===4)devTry(m)}}});
function devTry(m){if(m.pin===DEVPIN){devOK=true;SFX.ok();menu={k:'dev',i:0,back:m.back}}else{m.pin='';m.err=1;SFX.back()}}
const devKeys=[];addEventListener('keydown',e=>{if(!menu||menu.k!=='devpin')return;if(/^[0-9]$/.test(e.key))devKeys.push(e.key);else if(e.key==='Enter')devKeys.push('OK');else if(e.key==='Backspace')devKeys.push('CLR')});
on('menu',m=>{if(m.k!=='dev')return;m.i=nav(m.i,DEVSC.length+1);if(pressed('b')||pressed('menu')||(pressed('a')&&m.i===DEVSC.length)){menu=m.back;SFX.back();return}
 if(pressed('a')){SFX.ok();menu={k:'devlist',g:m.i,i:0,s:0,back:m}}});
on('menu',m=>{if(m.k!=='devlist')return;const L=DEVSC[m.g][1]();m.i=nav(m.i,Math.max(1,L.length));if(m.i<m.s)m.s=m.i;if(m.i>=m.s+10)m.s=m.i-9;
 if(pressed('b')||pressed('menu')){menu=m.back&&m.back.k?m.back:{k:'dev',i:m.g,back:{k:'settings',i:SETROWS.length-2}};SFX.back();return}
 if(pressed('a')&&L[m.i]){devLast={g:m.g,i:m.i,s:m.s};SFX.ok();devPlay(L[m.i][1])}});
on('drawMenu',m=>{if(m.k==='devpin'){r('rgba(6,5,12,.6)',0,0,W,H);const w=120,h=128,x=Math.round(W/2-w/2),y=Math.round(H/2-h/2);panel(x,y,w,h,'DEV');
  r('#14101c',x+10,y+20,w-20,14);ctext(m.err>0?'NOPE':('****'.slice(0,m.pin.length)+'----'.slice(m.pin.length)).split('').join(' '),y+24,1,m.err>0?'#f86060':'#f8e060',null);
  PADK.forEach((k,i)=>{const bx=x+12+(i%3)*33,by=y+40+Math.floor(i/3)*20,sel=i===m.i;r(sel?'#f8e060':'#2a2234',bx,by,30,17);const tw=k.length*6;text(k,bx+15-tw/2,by+5,1,sel?'#14101c':'#d8d4e8',null)});
  return true}
 if(m.k==='dev'){r('rgba(6,5,12,.6)',0,0,W,H);const w=170,rows=DEVSC.length+1,h=rows*14+30,x=Math.round(W/2-w/2),y=Math.round(H/2-h/2);panel(x,y,w,h,'SCENES');
  DEVSC.concat([['BACK']]).forEach(([n],i)=>{const yy=y+22+i*14,sel=i===m.i;if(sel)r('rgba(248,224,96,.18)',x+2,yy-2,w-4,13);text(n,x+10,yy,1,sel?'#f8e060':'#d8d4e8',null);if(i<DEVSC.length)rtext(String(DEVSC[i][1]().length),x+w-10,yy,1,'#a098b0',null)});
  text('SCENES PLAY, THEN YOUR SAVE IS PUT BACK',x+6,y+h-10,1,'#a098b0',null);return true}
 if(m.k==='devlist'){r('rgba(6,5,12,.6)',0,0,W,H);const L=DEVSC[m.g][1](),w=260,h=10*12+36,x=Math.round(W/2-w/2),y=Math.round(H/2-h/2);panel(x,y,w,h,DEVSC[m.g][0]);rtext((L.length?m.i+1:0)+'/'+L.length,x+w-8,y+6,1,'#a098b0',null);
  if(!L.length)text(m.g===DEVSC.length-1?'NOTHING YET. SCENES YOU SEE SHOW UP HERE.':'EMPTY',x+10,y+24,1,'#a098b0',null);
  L.slice(m.s,m.s+10).forEach(([n],j)=>{const i=m.s+j,yy=y+22+j*12,sel=i===m.i;if(sel)r('rgba(248,224,96,.18)',x+2,yy-2,w-4,12);text(n.slice(0,42),x+10,yy,1,sel?'#f8e060':'#d8d4e8',null)});
  text(gl('a')+': PLAY   '+gl('b')+': BACK',x+10,y+h-11,1,'#a098b0',null);return true}
 return false});
