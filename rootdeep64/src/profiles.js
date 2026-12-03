/* ---------------- profiles, controls, rumble, controllers coming and going ----------------
   Profiles: each person on the couch keeps their own save (Mirror, keys, keepers, stats,
   settings). The first profile is the save that already existed, so nobody loses a run.
   The active profile owns the session; friends who join on the couch play inside it. */
var PROF; /* var, and no initialiser: game.js fills it in before this file runs */
function profKeyBoot(){let P=null;try{P=JSON.parse(localStorage.getItem('rootdeep64-profiles')||'null')}catch(e){}
 if(!P||!Array.isArray(P.list)||!P.list.length)P={active:0,list:[{name:'KEEPER 1',key:'rootdeep64-v1'}]};
 if(!(P.active>=0&&P.active<P.list.length))P.active=0;PROF=P;return P.list[P.active].key}
const PROFMAX=6,NAMECH='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 -';
let profCache={},profAsk=-1,nameBuf='',nameCur=0,nameIx=0,nameNew=false,ctrlPage=0,ctrlReturn='set',padToast='',padToastT=0;
function profSave(){try{localStorage.setItem('rootdeep64-profiles',JSON.stringify(PROF))}catch(e){}profCache={}}
function profName(i){const p=PROF.list[i===undefined?PROF.active:i];return p?p.name:''}
function profInfo(i){const k=PROF.list[i].key;if(profCache[k])return profCache[k];let s=null;
 try{s=i===PROF.active?RD:JSON.parse(localStorage.getItem(k)||'null')}catch(e){}
 const st=(s&&s.stats)||{},o=(s&&s.open)?Object.keys(s.open).length:0;
 return profCache[k]={runs:st.runs||0,esc:st.escapes||0,open:o,dew:(s&&s.dew)||0,keys:(s&&s.keys)||0}}
function profSwitch(i){if(i===PROF.active)return;rdSave();PROF.active=i;profSave();SAVEKEY=PROF.list[i].key;RD=RDDEF();rdLoad();
 for(const p of PL){p.char=RD.chars[p.ix]||keeperDefault()}}
function profNew(){if(PROF.list.length>=PROFMAX)return false;let n=PROF.list.length+1;while(PROF.list.some(p=>p.name==='KEEPER '+n))n++;
 PROF.list.push({name:'KEEPER '+n,key:'rootdeep64-p'+Date.now().toString(36)});profSave();return true}
function profDelete(i){const p=PROF.list[i];if(!p)return;try{localStorage.removeItem(p.key)}catch(e){}
 const wasActive=i===PROF.active;PROF.list.splice(i,1);
 if(!PROF.list.length)PROF.list.push({name:'KEEPER 1',key:'rootdeep64-p'+Date.now().toString(36)});
 if(wasActive){PROF.active=0;SAVEKEY=PROF.list[0].key;RD=RDDEF();rdLoad()}else if(i<PROF.active)PROF.active--;profSave()}
function profEnter(){uiSel=PROF.active;profAsk=-1;state='prof'}
function profUpdate(){const n=PROF.list.length,rows=n+(n<PROFMAX?1:0),was=uiSel;uiSel=nav(uiSel,rows);if(uiSel!==was)profAsk=-1;
 if(pressed('b')){state='menu';return}
 if(uiSel===n){if(pressed('a')&&profNew()){profSwitch(PROF.list.length-1);nameOpen(PROF.list.length-1,true);snd(784,.1,1175)}return}
 if(pressed('a')){if(uiSel!==PROF.active){profSwitch(uiSel);snd(784,.1,1175);joinMsg='NOW PLAYING AS '+profName();joinT=2.4;state='menu'}else{state='menu'}return}
 if(pressed('sp')){nameOpen(uiSel,false);return}
 if(pressed('sup')){if(profAsk===uiSel){profDelete(uiSel);profAsk=-1;uiSel=Math.min(uiSel,PROF.list.length-1);snd(220,.15,110)}else{profAsk=uiSel;snd(330,.06)}}}
/* names: a pad spells it arcade style, a keyboard just types */
function nameOpen(i,isNew){nameIx=i;nameNew=isNew;nameBuf=isNew?'':PROF.list[i].name;nameCur=nameBuf.length;state='name'}
function nameDone(){const s=nameBuf.trim().replace(/\s+/g,' ');if(s)PROF.list[nameIx].name=s.slice(0,12);profSave();snd(784,.1,1175);state='prof';uiSel=nameIx}
window.addEventListener('keydown',e=>{if(state!=='name')return;
 if(e.key==='Enter'){nameDone();e.preventDefault();return}if(e.key==='Escape'){state='prof';return}
 if(e.key==='Backspace'){if(nameCur>0){nameBuf=nameBuf.slice(0,nameCur-1)+nameBuf.slice(nameCur);nameCur--}e.preventDefault();return}
 const ch=e.key.length===1?e.key.toUpperCase():'';if(ch&&NAMECH.includes(ch)&&nameBuf.length<12){nameBuf=nameBuf.slice(0,nameCur)+ch+nameBuf.slice(nameCur);nameCur++;e.preventDefault()}});
function nameUpdate(){for(const d of menuDevs()){if(d.id.slice(0,2)==='kb')continue; /* keyboards type (see the keydown above) */
  const pr=b=>d.pr[b]||d.rp===b;
  if(pr('up')||pr('down')){const dir=pr('up')?-1:1;
   if(nameCur>=nameBuf.length){if(nameBuf.length<12){nameBuf+=dir<0?'A':'-';}}
   else{const k=(NAMECH.indexOf(nameBuf[nameCur])+dir+NAMECH.length)%NAMECH.length;nameBuf=nameBuf.slice(0,nameCur)+NAMECH[k]+nameBuf.slice(nameCur+1)}snd(600,.03)}
  if((pr('right')||d.pr.a)&&nameCur<nameBuf.length){nameCur++;snd(700,.03)}
  if(pr('left')&&nameCur>0)nameCur--;
  if(d.pr.b){if(nameCur>0){nameBuf=nameBuf.slice(0,nameCur-1)+nameBuf.slice(nameCur);nameCur--;snd(400,.03)}else if(!nameBuf.length)state='prof'}
  if(d.pr.start){nameDone();return}}}
/* settings rows past the original five */
function setExtra(i,lr){if(i===5){RD.set.rumble=RD.set.rumble===false;if(RD.set.rumble!==false)rumbleAll(.5,.5,160);return true}
 if(i===6){fullToggle();return true}
 if(i===7&&!lr){ctrlReturn=state;ctrlPage=ctrlDefault();state='ctrl';return true}return false}
function fullToggle(){try{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen()}catch(e){}}
/* the controls card, one page per kind of device */
const CTRLS=[
 {n:'CONTROLLER (XBOX LAYOUT)',r:[['MOVE','LEFT STICK / D-PAD'],['AIM','RIGHT STICK'],['ATTACK  (HOLD: HEAVY)','X'],['DASH','A'],['SPECIAL','Y'],['CAST','B'],['SUPER','RT'],['TALK / READ / TOUCH','RB'],['PAUSE','MENU'],['MENU (HEARTH)','VIEW / LB'],['IN MENUS','A CHOOSE  ·  B BACK']]},
 {n:'KEYBOARD 1',r:[['MOVE','WASD / ARROWS'],['ATTACK  (HOLD: HEAVY)','Z / J / SPACE'],['DASH','SHIFT / L  (OR DOUBLE-TAP)'],['SPECIAL','C / I'],['CAST','X / K'],['SUPER','V / O'],['TALK / READ / TOUCH','E  (OR ATTACK)'],['PAUSE','ENTER / P'],['MENU (HEARTH)','Q / ESC'],['IN MENUS','Z CHOOSE  ·  X BACK']]},
 {n:'KEYBOARD 2',r:[['MOVE','ARROWS'],['ATTACK','  ,  '],['CAST','  .  '],['SPECIAL','M'],['SUPER','N'],['DASH','/'],['PAUSE','BACKSPACE'],['JOIN','PRESS  ,  IN THE HEARTH']]},
 {n:'TOUCH',r:[['MOVE','LEFT THUMB (FLOATING STICK)'],['ATTACK  (HOLD: HEAVY)','A'],['CAST','B'],['SPECIAL','SP'],['SUPER','SUPER'],['DASH','DASH'],['PAUSE','START']]}];
function ctrlDefault(){const d=lead0&&lead0();if(!d)return 0;return d.id.slice(0,2)==='gp'?0:d.id==='kb2'?2:d.id==='touch'?3:1}
function ctrlUpdate(){if(pressed('left'))ctrlPage=(ctrlPage+CTRLS.length-1)%CTRLS.length;if(pressed('right'))ctrlPage=(ctrlPage+1)%CTRLS.length;
 if(pressed('b')||pressed('a')||pressed('start'))state=ctrlReturn==='ctrl'?'set':ctrlReturn==='set'?'set':ctrlReturn}
/* rumble: Xbox pads in Chrome and Edge */
function rumble(dev,strong,weak,ms){if(!dev||RD.set.rumble===false||dev.id.slice(0,2)!=='gp')return;
 try{const g=navigator.getGamepads()[+dev.id.slice(2)];if(g&&g.vibrationActuator)g.vibrationActuator.playEffect('dual-rumble',{startDelay:0,duration:ms,strongMagnitude:strong,weakMagnitude:weak})}catch(e){}}
function rumbleAll(s,w,ms){for(const p of PL)rumble(p.dev,s,w,ms);if(!PL.length)for(const id in DEV)rumble(DEV[id],s,w,ms)}
{const dp=damagePlayer;damagePlayer=function(p,n){const hp=p.hp,dn=p.down;const r=dp(p,n);if(p.hp<hp)rumble(p.dev,p.down&&!dn?1:.55,p.down&&!dn?1:.35,p.down&&!dn?420:150);return r}}
{const hf=heavyFx;heavyFx=function(p,ax,ay){hf(p,ax,ay);rumble(p.dev,.15,.45,90)}}
{const bd=bossDown;bossDown=function(e){bd(e);rumbleAll(.8,.6,500)}}
/* controllers coming and going */
function padNote(msg){padToast=msg;padToastT=3}
window.addEventListener('gamepadconnected',e=>{const id='gp'+e.gamepad.index,bound=PL.find(p=>p.dev.id===id);
 padNote(bound?'P'+(bound.ix+1)+' CONTROLLER BACK':'CONTROLLER CONNECTED'+(PL.length<4&&!NET.client?'  ·  PRESS A TO JOIN':''));snd(880,.06,1320)});
window.addEventListener('gamepaddisconnected',e=>{const id='gp'+e.gamepad.index,bound=PL.find(p=>p.dev.id===id);
 padNote(bound?'P'+(bound.ix+1)+' CONTROLLER DISCONNECTED':'CONTROLLER DISCONNECTED');snd(330,.08,160)});
function padWatch(dt){if(padToastT>0)padToastT-=dt;
 for(const p of PL){const lost=!p.dev.live&&p.dev.id.slice(0,2)==='gp';
  if(lost){p.lostT=(p.lostT||0)+dt;
   /* mid-fight: stop the clock once, so nobody gets hit while plugging back in */
   if(state==='run'&&!p.lostPaused&&RUN&&!RUN.cut){p.lostPaused=true;pausePage=0;pauseSel=0;pauseConfirm=-1;menuDev=null;state='pause'}}
  else{p.lostT=0;p.lostPaused=false}}
 /* a pad that comes back under a new number: the first button it presses takes the lost seat */
 const lostP=PL.find(p=>!p.dev.live&&p.dev.id.slice(0,2)==='gp');
 if(lostP)for(const id in DEV){const d=DEV[id];if(!d.live||id.slice(0,2)!=='gp'||PL.some(p=>p.dev===d))continue;
  if(BTN.some(b=>d.cur[b])){if(menuDev===lostP.dev)menuDev=d;lostP.dev=d;lostP.lostT=0;padNote('P'+(lostP.ix+1)+' IS BACK ON PAD '+(+id.slice(2)+1));snd(784,.08,1175);for(const b of BTN)d.pr[b]=false;break}}}
function padLostLine(){const L=PL.filter(p=>!p.dev.live&&p.dev.id.slice(0,2)==='gp');if(!L.length)return'';
 return L.map(p=>'P'+(p.ix+1)).join(' + ')+(L.length>1?' CONTROLLERS':' CONTROLLER')+' DISCONNECTED  ·  PLUG IN ANY PAD AND PRESS A BUTTON'}
{const gs=gameStep;gameStep=function(dt){padWatch(dt);
 switch(state){case 'prof':time+=dt;if(joinT>0)joinT-=dt;profUpdate();return;case 'name':time+=dt;nameUpdate();return;case 'ctrl':time+=dt;ctrlUpdate();return}
 return gs(dt)}}
{const dh=drawHudInner;drawHudInner=function(){
 if(state==='prof'||state==='name'||state==='ctrl'){hudTitleBack();drawProfUI();}else dh();
 const lost=padLostLine();if(lost&&state==='pause'){r('rgba(8,5,14,.97)',0,VH-74,VW,74);banner(lost,VH-42)}else if(lost&&(state==='hub'||state==='chars'))banner(lost,VH*.3);
 else if(padToastT>0)banner(padToast,VH*.18)}}
function hudTitleBack(){r('rgba(6,4,12,.5)',0,0,VW,VH)}
function drawProfUI(){const d=lead0(),A=btnName(d,'a'),Bk=btnName(d,'b');
 if(state==='prof'){screenShell('PROFILES','EACH KEEPS ITS OWN MIRROR, KEYS, KEEPERS AND SETTINGS');
  const rows=PROF.list.map((p,i)=>{const s=profInfo(i);return{a:(i===PROF.active?'* ':'')+p.name,b:profAsk===i?'DELETE?':'RUNS '+s.runs+' · ESC '+s.esc}});
  if(PROF.list.length<PROFMAX)rows.push({a:'+ NEW PROFILE',b:''});
  const cur=uiSel<PROF.list.length?profInfo(uiSel):null;
  rowsDraw2(rows,uiSel,cur?(uiSel===PROF.active?'PLAYING NOW.  ':'')+'Keepers home '+cur.open+'/4  ·  Moondew '+cur.dew+'  ·  Keys '+cur.keys+'.  Friends who join on the couch play in the active profile.':'A fresh start: one keeper, one key, a little Moondew.');
  footer(uiSel<PROF.list.length?(profAsk===uiSel?btnName(d,'sup')+' AGAIN: DELETE FOR GOOD   '+Bk+': BACK':A+': PLAY  '+btnName(d,'sp')+': RENAME  '+btnName(d,'sup')+': DELETE  '+Bk+': BACK'):A+': CREATE    '+Bk+': BACK');return}
 if(state==='name'){screenShell(nameNew?'NAME THE NEW PROFILE':'RENAME PROFILE','UP TO 12 LETTERS');
  const s=nameBuf,x0=VW/2-6*12;for(let i=0;i<12;i++){const c=s[i]||'',x=x0+i*12,on=i===nameCur;r(on?'#ffd94d':'#3a3050',x,96,10,2);if(c)ctext(c,80,2,on?'#ffd94d':'#ffffff',null,x+5)}
  ['CONTROLLER','UP / DOWN: CHANGE LETTER   < >: MOVE','A: NEXT   B: DELETE   MENU: DONE','','KEYBOARD','TYPE IT   BACKSPACE: DELETE','ENTER: DONE   ESC: CANCEL'].forEach((l,i)=>ctext(l,122+i*12,1,i===0||i===4?'#ffd94d':'#a89ec2',null));return}
 if(state==='ctrl'){const C=CTRLS[ctrlPage];screenShell('CONTROLS','<  '+C.n+'  >');
  C.r.forEach((q,i)=>{const y=56+i*17;text(q[0],PX+14,y,1,'#c8c0d8',null);rtext(q[1],PX+286,y,1,'#ffd94d',null)});
  footer('< > OTHER DEVICES    '+Bk+': BACK')}}
