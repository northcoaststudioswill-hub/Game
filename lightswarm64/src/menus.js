/* =====================================================================
   LIGHTSWARM 64 - profiles, settings and the rest of the menus
   Will's ask: the menu, sign in flow for profiles, settings, UI/UX and
   options way more built out.
   - Profiles: up to six people on one device, each with their own save,
     name and avatar keeper. First launch asks for a name (or plays as a
     guest). "Who's playing?" at start when there is more than one.
     Everything stays on the device: there is no server, so no online
     account. The first profile keeps the cartridge's save.
   - Settings, in five tabs: sound, screen, game, controls, profile. Kept
     per profile in the save (SV.opt).
   - Title menu: collection (every foe met, in 3D, and every keeper),
     records, settings, credits, profiles. Pause has settings too.
   ===================================================================== */
'use strict';
const XUPD={},XDRAW={};
/* ---------- options ---------- */
const OPT0={shake:2,nums:2,words:1,flash:1,cam:1,fps:0,diff:1,swarm:1,radio:2,mute:0,gfx:0};
const opt=k=>{const o=SV.opt||{};return o[k]===undefined?OPT0[k]:o[k]};
const setOpt=(k,v)=>{SV.opt=Object.assign({},SV.opt||{},{[k]:v});store()};
const camK=()=>[.8,1,1.22][opt('cam')];
const shakeK=()=>[0,.45,1][opt('shake')];
/* ---------- profiles ---------- */
const PKEY='lightswarm64-profiles',PMAX=6;let PF=null;
const keyOf=id=>id==='p1'?'lightswarm-v1':'lightswarm-v1:'+id;
const curP=()=>PF.list.find(p=>p.id===PF.cur)||PF.list[0];
const pfById=id=>PF.list.find(p=>p.id===id);
function pfSave(){try{localStorage.setItem(PKEY,JSON.stringify(PF))}catch(e){}}
function pfLoad(){try{PF=JSON.parse(localStorage.getItem(PKEY)||'null')}catch(e){PF=null}
 if(!PF||!PF.list||!PF.list.length){let had=false;try{had=!!localStorage.getItem('lightswarm-v1')}catch(e){}
  PF={cur:'p1',ask:true,list:[{id:'p1',name:'KEEPER',av:SV.hero||'will',made:Date.now(),last:0}],fresh:!had};pfSave()}}
function pfPeek(p){let o=null;try{o=JSON.parse(localStorage.getItem(keyOf(p.id))||'null')}catch(e){}o=o||{};const st=o.stat||{};
 return{seeds:o.seeds||0,rank:krOf(st.calm||0)[0],lit:Object.keys(st.winsAt||{}).length,runs:st.runs||0,best:(o.best||{}).t||0,calm:st.calm||0}}
function signIn(id){PF.cur=id;const p=curP();p.last=Date.now();delete PF.fresh;pfSave();KEY=keyOf(id);loadSV();RN=null;G.rep=null;G.mi=0}
function newProfile(name){const id='p'+Date.now().toString(36)+RI(99);PF.list.push({id,name,av:'will',made:Date.now(),last:0});pfSave();return id}
function delProfile(id){try{localStorage.removeItem(keyOf(id))}catch(e){}PF.list=PF.list.filter(p=>p.id!==id);if(PF.cur===id)signIn(PF.list[0].id);else pfSave()}
function avChip(x,y,s,p){const h=heroOf(p.av)||HERO[0];r('#141018',x-1,y-1,s+2,s+2);r(h.col,x,y,s,s);r('rgba(255,255,255,.25)',x,y,s,s*.3);const c=(p.name||'?')[0];text(c,x+s/2-tw(c,s>=16?2:1)/2,y+s/2-(s>=16?7:4),s>=16?2:1,'#ffffff','#141018')}
pfLoad();KEY=keyOf(curP().id);loadSV();
/* ---------- shared bits ---------- */
const back=s=>{snd(392,.05);G.s=s};
const go=(s,o)=>{snd(660,.06,880);G.s=s;if(o)Object.assign(G,o)};
function hd(to,t,sub){head('',sub);let x=20;if(to){backBtn(to);x=tw('< BACK',1)+16}ftext(t,x,5,2,'#f8e060','#141018',(sub?232-tw(sub,1)-6:232)-x)}
function backBtn(to){const w=tw('< BACK',1)+10;tile(2,3,w,13,false);text('< BACK',7,6,1,'#d8d0ec',null);hb(2,2,w,16,false,()=>{if(typeof to==='function')to();else back(to)})}
function tabs(list,i,y,set){const w=232/list.length;list.forEach((t,k)=>{const on=k===i,x=4+k*w;r(on?'#f8e060':'#1f2236',x,y,w-2,14);if(!on)r('#2a2c46',x,y,w-2,1);text(t,x+(w-2)/2-tw(t,1)/2,y+4,1,on?'#281c30':'#a8a0c0',null);hb(x,y,w-2,14,false,()=>set(k))})}
/* a two-way move on a grid of n items, c columns */
function gnav(i,n,c){if(pressed('right')){snd(520,.04);return(i+1)%n}if(pressed('left')){snd(520,.04);return(i+n-1)%n}if(pressed('down')){snd(520,.04);return i+c<n?i+c:i%c}if(pressed('up')){snd(520,.04);return i-c>=0?i-c:Math.min(n-1,i+c*Math.floor((n-1-i)/c))}return i}
/* ---------- first launch ---------- */
if(PF.fresh&&(!navigator.webdriver||window.__onboard))G.s='welcome';
else if(PF.list.length>1&&PF.ask!==false)G.s='profiles',G.pfFrom='boot',G.pfi=Math.max(0,PF.list.findIndex(p=>p.id===PF.cur));
XDRAW.welcome=()=>{const cy=HH*.24;ctext('WELCOME TO',cy,1,'#a8f080',null);ctext('LIGHTSWARM 64',cy+12,3,'#f8e060','#403010');
 const L=['MAKE A PROFILE SO YOUR KEEPERS, SEEDS AND LIT PLACES ARE YOURS.','UP TO SIX PEOPLE CAN SHARE THIS DEVICE.','EVERYTHING STAYS ON THIS DEVICE.'];let y=cy+42;for(const l of L)for(const w of wrap(l,210,1)){ctext(w,y,1,'#d8d0ec',null);y+=11}
 const M=['MAKE MY PROFILE','PLAY AS A GUEST'];y=Math.max(y+14,HH*.62);M.forEach((m,i)=>{const on=i===(G.wi||0);tile(44,y+i*22,152,18,on);text(m,120-tw(m,1)/2,y+i*22+5,1,on?'#281c30':'#d8d0ec',null);hb(44,y+i*22,152,18,on,()=>{G.wi=i})});
 hint(bn('a')+': CHOOSE')};
XUPD.welcome=()=>{G.wi=nav(G.wi||0,2);if(pressed('a')||pressed('start')){if((G.wi||0)===0){go('name',{nm:{t:'',mode:'first'},nk:0})}else{snd(660,.06,880);delete PF.fresh;pfSave();G.s='title';note('PLAYING AS A GUEST. MAKE A PROFILE ANY TIME.')}}};
/* ---------- who's playing ---------- */
XDRAW.profiles=()=>{hd(G.pfFrom==='title'?'title':null,"WHO'S PLAYING?",PF.list.length+' / '+PMAX);
 const n=PF.list.length+(PF.list.length<PMAX?1:0),rh=Math.min(36,Math.floor((HH-70)/n));let y=26;
 PF.list.forEach((p,i)=>{const on=i===G.pfi,s=pfPeek(p);tile(5,y,230,rh-3,on);avChip(10,y+3,Math.min(22,rh-9),p);const x=10+Math.min(22,rh-9)+6;
  text(p.name,x,y+4,rh>=30?2:1,on?'#281c30':'#f8e060',null);if(p.id===PF.cur){const t='PLAYING';text(t,230-tw(t,1),y+4,1,on?'#a02848':'#a8f080',null)}
  if(rh>=26){const sub='RANK '+s.rank+'  ·  '+s.seeds+' SEEDS  ·  '+s.lit+' / '+PLACES.length+' LIT  ·  '+s.runs+' RUNS';ftext(sub,x,y+(rh>=30?19:14),1,on?'#4a3a50':'#a8a0c0',null,230-x)}
  hb(5,y,230,rh-3,on,()=>{G.pfi=i});y+=rh});
 if(PF.list.length<PMAX){const on=G.pfi===PF.list.length;tile(5,y,230,rh-3,on);text('+  NEW PROFILE',14,y+(rh-3)/2-3,1,on?'#281c30':'#a8f080',null);hb(5,y,230,rh-3,on,()=>{G.pfi=PF.list.length})}
 hint(bn('a')+': PLAY    '+bn('sel')+': EDIT'+(G.pfFrom==='title'?'    '+bn('b')+': BACK':''))};
XUPD.profiles=()=>{const n=PF.list.length+(PF.list.length<PMAX?1:0);G.pfi=nav(G.pfi||0,n);
 if(pressed('b')&&G.pfFrom==='title')back('title');
 else if(pressed('a')||pressed('start')){if(G.pfi>=PF.list.length)go('name',{nm:{t:'',mode:'new'},nk:0});else{const p=PF.list[G.pfi];signIn(p.id);go('title');note('PLAYING AS '+p.name)}}
 else if(pressed('sel')&&G.pfi<PF.list.length)go('pmanage',{pmId:PF.list[G.pfi].id,pmi:0,pmFrom:'profiles'})};
/* ---------- one profile ---------- */
const PMM=['PLAY AS THIS PROFILE','RENAME','CHANGE AVATAR','DELETE PROFILE','BACK'];
XDRAW.pmanage=()=>{const p=pfById(G.pmId)||curP(),s=pfPeek(p);hd(()=>back(G.pmFrom||'profiles'),'PROFILE',p.id===PF.cur?'PLAYING NOW':'');
 avChip(8,28,26,p);text(p.name,40,30,2,'#f8e060');text('KEEPER: '+((heroOf(p.av)||HERO[0]).n),40,47,1,'#a8a0c0',null);
 const rows=[['KEEPER RANK',s.rank],['SEEDS',s.seeds],['PLACES LIT',s.lit+' / '+PLACES.length],['EXPEDITIONS',s.runs],['BUDDIES CALMED',s.calm],['LONGEST RUN',mmss(s.best)]];
 let y=62;rows.forEach(([a,b],i)=>{const x=i%2?122:6;r('#14101e',x,y,112,12);text(a,x+3,y+3,1,'#a8a0c0',null);text(String(b),x+109-tw(String(b),1),y+3,1,'#ffffff',null);if(i%2)y+=14});
 y+=6;PMM.forEach((m,i)=>{const on=i===G.pmi,dl=m==='DELETE PROFILE';tile(30,y,180,17,on);text(m,120-tw(m,1)/2,y+5,1,on?'#281c30':dl?'#ff8aa0':'#d8d0ec',null);hb(30,y,180,17,on,()=>{G.pmi=i});y+=20});
 hint(bn('a')+': CHOOSE    '+bn('b')+': BACK')};
XUPD.pmanage=()=>{G.pmi=nav(G.pmi||0,PMM.length);const p=pfById(G.pmId)||curP();
 if(pressed('b'))back(G.pmFrom||'profiles');
 else if(pressed('a')||pressed('start')){const k=PMM[G.pmi];
  if(k==='PLAY AS THIS PROFILE'){signIn(p.id);go('title');note('PLAYING AS '+p.name)}
  else if(k==='RENAME')go('name',{nm:{t:p.name,mode:'rename',id:p.id},nk:0});
  else if(k==='CHANGE AVATAR')go('avatar',{avId:p.id,avMode:'edit',avi:Math.max(0,HERO.findIndex(h=>h.id===p.av))});
  else if(k==='DELETE PROFILE'){if(PF.list.length<2){snd(140,.1);note('KEEP AT LEAST ONE. RESET IS IN SETTINGS.')}else confirmBox('DELETE '+p.name+'?','THEIR KEEPERS, SEEDS AND LIT PLACES GO WITH THEM. THIS CANNOT BE UNDONE.','DELETE',()=>{delProfile(p.id);G.pfi=0;G.s='profiles';note('DELETED')},()=>{G.s='pmanage'})}
  else back(G.pmFrom||'profiles')}};
/* ---------- are you sure ---------- */
function confirmBox(msg,sub,yes,onYes,onNo){snd(330,.08);G.cf={msg,sub,yes,onYes,onNo,i:0};G.s='confirm'}
XDRAW.confirm=()=>{const c=G.cf,y=HH*.32;r('rgba(40,8,20,.6)',-MX,y-12,HW,130);ctext(c.msg,y,tw(c.msg,2)>226?1:2,'#ff8aa0','#141018');let yy=y+22;for(const l of wrap(c.sub,210,1)){ctext(l,yy,1,'#ffffff',null);yy+=11}
 [ 'NO, KEEP IT',c.yes].forEach((m,i)=>{const on=i===c.i,x=i?124:20;tile(x,yy+10,96,18,on);text(m,x+48-tw(m,1)/2,yy+15,1,on?'#281c30':i?'#ff8aa0':'#d8d0ec',null);hb(x,yy+10,96,18,on,()=>{c.i=i})});hint(bn('a')+': CHOOSE    '+bn('b')+': NO')};
XUPD.confirm=()=>{const c=G.cf;c.i=nav(c.i,2,'right','left');if(pressed('up')||pressed('down'))c.i=1-c.i;if(pressed('b')){snd(392,.05);c.onNo()}else if(pressed('a')){if(c.i===1){snd(196,.2,98);c.onYes()}else{snd(392,.05);c.onNo()}}};
/* ---------- typing a name ---------- */
const NKEYS='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'.split('').concat(['SPACE','DEL','DONE']),NMAX=12;
const nkPos=i=>i<36?[i%10,(i/10)|0,1]:[[0,4,4],[4,4,3],[7,4,3]][i-36];
function nkMove(i,dx,dy){const [c,rw,w]=nkPos(i);const cx=c+w/2;if(dx){if(i>=36)return 36+((i-36+dx+3)%3);const n=rw===3?6:10,base=rw*10;return base+((c+dx+n)%n)}
 const nr=(rw+dy+5)%5;let best=i,bd=99;NKEYS.forEach((_,j)=>{const [c2,r2,w2]=nkPos(j);if(r2!==nr)return;const d=Math.abs(c2+w2/2-cx);if(d<bd){bd=d;best=j}});return best}
function nameDone(){const t=G.nm.t.trim();if(!t){snd(140,.1);note('TYPE A NAME FIRST');return}
 if(PF.list.some(p=>p.name===t&&p.id!==G.nm.id)){snd(140,.1);note('SOMEONE IS ALREADY CALLED THAT');return}
 const m=G.nm.mode;if(m==='rename'){pfById(G.nm.id).name=t;pfSave();go('pmanage');note('RENAMED')}
 else if(m==='first'){const p=PF.list[0];p.name=t;delete PF.fresh;pfSave();go('avatar',{avId:p.id,avMode:'new',avi:0})}
 else{const id=newProfile(t);go('avatar',{avId:id,avMode:'new',avi:0})}}
function nameType(k){const nm=G.nm;if(k==='DEL'){nm.t=nm.t.slice(0,-1);snd(330,.03)}else if(k==='DONE')nameDone();else if(nm.t.length<NMAX){nm.t+=k==='SPACE'?' ':k;snd(880,.03)}else{snd(140,.08)}}
XDRAW.name=()=>{const m=G.nm.mode;hd(nameBack,m==='rename'?'RENAME':m==='first'?'YOUR PROFILE':'NEW PROFILE');
 ctext('WHAT DO WE CALL YOU?',28,1,'#a8f080',null);r('#0c0a1c',30,40,180,22);r('#f8e060',30,61,180,1);const s=G.nm.t+(((G.t*2)|0)%2?'_':' ');text(s,36,44,2,'#ffffff',null);text(G.nm.t.length+'/'+NMAX,206-tw(G.nm.t.length+'/'+NMAX,1),66,1,'#8f86a8',null);
 const kw=22,kh=18,x0=10,y0=Math.min(84,HH-5*(kh+3)-44);NKEYS.forEach((k,i)=>{const [c,rw,w]=nkPos(i),x=x0+c*kw,y=y0+rw*(kh+3),on=i===G.nk,ww=w*kw-2;tile(x,y,ww,kh,on);const lab=k;text(lab,x+ww/2-tw(lab,1)/2,y+6,1,on?'#281c30':k==='DONE'?'#a8f080':k==='DEL'?'#ff8aa0':'#d8d0ec',null);hb(x,y,ww,kh,false,()=>{G.nk=i;nameType(k)})});
 const ky=y0+5*(kh+3)+4;ctext(lastDev==='keys'?'OR JUST TYPE. ENTER: DONE   ESC: BACK':bn('a')+': TYPE   '+bn('b')+': DELETE',ky,1,'#8f86a8',null)};
function nameBack(){const m=G.nm.mode;if(m==='first'){G.s='welcome'}else if(m==='rename')back('pmanage');else back('profiles')}
XUPD.name=()=>{G.nk=pressed('left')?nkMove(G.nk,-1,0):pressed('right')?nkMove(G.nk,1,0):pressed('up')?nkMove(G.nk,0,-1):pressed('down')?nkMove(G.nk,0,1):G.nk;
 if(pressed('a'))nameType(NKEYS[G.nk]);else if(pressed('b')){if(G.nm.t)nameType('DEL');else nameBack()}else if(pressed('start'))nameDone()};
/* the keyboard types straight in (before the game's own keys see it, so Z and X are letters here) */
window.addEventListener('keydown',e=>{if(G.s!=='name')return;const k=e.key;
 if(/^[a-z0-9]$/i.test(k)){nameType(k.toUpperCase());e.stopImmediatePropagation();e.preventDefault()}
 else if(k===' '){nameType('SPACE');e.stopImmediatePropagation();e.preventDefault()}
 else if(k==='Backspace'){nameType('DEL');e.stopImmediatePropagation();e.preventDefault()}
 else if(k==='Enter'){nameDone();e.stopImmediatePropagation();e.preventDefault()}
 else if(k==='Escape'){nameBack();e.stopImmediatePropagation();e.preventDefault()}},true);
/* ---------- avatar ---------- */
XDRAW.avatar=()=>{const p=pfById(G.avId)||curP();hd(avBack,'PICK YOUR AVATAR',p.name);const C=6,cw=36.6,chh=15,nr=Math.ceil(HERO.length/C),vr=Math.max(3,Math.min(nr,Math.floor((HH-120)/(chh+3)))),sr=Math.floor(G.avi/C),r0=Math.max(0,Math.min(nr-vr,sr-((vr/2)|0)));
 HERO.forEach((q,i)=>{const rw=(i/C)|0;if(rw<r0||rw>=r0+vr)return;const x=5+(i%C)*(cw+1.6),y=25+(rw-r0)*(chh+3),on=i===G.avi;tile(x,y,cw,chh,on);r(q.col,x+2,y+2,3,chh-4);ftext(q.n,x+7,y+4,1,on?'#281c30':'#d8d0ec',null,cw-9);hb(x,y,cw,chh,on,()=>{G.avi=i})});
 const h=HERO[G.avi];let y=25+vr*(chh+3)+8;r('rgba(8,6,24,.78)',-MX,y-6,HW,HH-y+6);text(h.n,8,y,2,'#f8e060');y+=15;for(const l of wrap(BIO[h.id]||h.tag,224,1).slice(0,3)){text(l,8,y,1,'#c8b8e0',null);y+=10}
 ctext('JUST FOR LOOKS. PLAY AS ANYONE YOU HAVE OPENED.',HH-26,1,'#8f86a8',null);hint(bn('a')+': THIS ONE    '+bn('b')+': BACK')};
function avBack(){if(G.avMode==='new'){avSet()}else back('pmanage')}
function avSet(){const p=pfById(G.avId);if(p){p.av=HERO[G.avi].id;pfSave()}if(G.avMode==='new'){signIn(G.avId);go('title');note('WELCOME, '+p.name)}else{go('pmanage');note('AVATAR CHANGED')}}
XUPD.avatar=()=>{G.avi=gnav(G.avi,HERO.length,6);if(pressed('a')||pressed('start'))avSet();else if(pressed('b'))avBack()};
/* ---------- settings ---------- */
const OPTV=(k,n,vals,d)=>({n,d,vals,get:()=>opt(k),set:v=>setOpt(k,v)});
const STABS=['SOUND','SCREEN','GAME','CONTROLS','PROFILE'];
const SETS=()=>[
 [{n:'VOLUME',d:'How loud everything is.',range:10,get:()=>SV.vol!==undefined?SV.vol:7,set:v=>{SV.vol=v;store();snd(523,.06)}},
  OPTV('mute','MUTE',['OFF','ON'],'Silence, without losing your volume.'),
  {n:'TEST SOUND',d:'Plays the super chime.',act:()=>{snd(262,.1);later(()=>snd(392,.1),90);later(()=>snd(523,.3),180)}}],
 [OPTV('shake','SCREEN SHAKE',['OFF','LOW','FULL'],'How much the camera shakes on big hits.'),
  OPTV('nums','DAMAGE NUMBERS',['OFF','BIG ONLY','ALL'],'The numbers over buddies when they are hit.'),
  OPTV('words','KILL WORDS',['OFF','ON'],'BONK, SENT TO OHIO and the keepers\' own words when buddies pop.'),
  OPTV('flash','WHITE FLASHES',['OFF','ON'],'The full-screen flash on nukes and Guardians. Turn off if flashing light bothers you.'),
  OPTV('cam','CAMERA',['CLOSE','NORMAL','FAR'],'How far the camera sits. Close is easier to read on a phone; far shows more of the swarm.'),
  OPTV('fps','SHOW FRAME RATE',['OFF','ON'],'Frames per second in the corner while you play.'),
  OPTV('gfx','GRAPHICS',['AUTO','CLASSIC','LOW','MEDIUM','HIGH'],'Auto starts high and steps down if your device cannot keep up. Classic is the old chunky picture.')],
 [OPTV('diff','DIFFICULTY',['CHILL','NORMAL','CHAOS'],'Chill: buddies are softer and hit you less. Chaos: tougher buddies, harder hits.'),
  OPTV('swarm','SWARM SIZE',['LIGHT','FULL','MAXIMUM'],'How many buddies come at once. Light is kinder to older phones.'),
  OPTV('radio','RADIO CHATTER',['OFF','SOME','ALL'],'The keepers talking on the radio. Some keeps the important lines and drops the conversations.'),
  {n:'WATCH THE STORY AGAIN',d:'The opening story, from the start.',act:()=>{G.s='story';G.ip=0}}],
 [{n:'MOVE',ro:'WASD/ARROWS · STICK · LEFT THUMB',d:'You only steer. The sprouts and your auto weapon do the fighting.'},
  {n:'KEEPER\'S MOVE',ro:'Z J SPACE · A · A',d:'Each keeper\'s own move. It has a cooldown.'},
  {n:'WHISTLE',ro:'X K · B · B',d:'Calls the sprouts back to you. Also BACK in menus.'},
  {n:'SUPER',ro:'C V Q TAB · Y X SELECT · SUPER',d:'When the bar is full. On the keeper screen it switches which super you take.'},
  {n:'PAUSE',ro:'ENTER P ESC · START · START',d:'Putting the phone down pauses too.'},
  {n:'MENUS',ro:'TAP A ROW, TAP AGAIN TO GO',d:'On a phone every menu row can be tapped. Keyboard, controller and touch all work everywhere.'}],
 [{n:'PLAYING AS',ro:()=>curP().name,d:'Each profile has its own keepers, seeds, lit places and settings.'},
  {n:'SWITCH PROFILE',d:'Back to "who\'s playing?".',act:()=>{RN=null;go('profiles',{pfFrom:'title',pfi:Math.max(0,PF.list.findIndex(p=>p.id===PF.cur))})}},
  {n:'EDIT THIS PROFILE',d:'Rename it, change the avatar or delete it.',act:()=>{RN=null;go('pmanage',{pmId:PF.cur,pmi:0,pmFrom:'title'})}},
  {n:'ASK WHO\'S PLAYING',d:'Show "who\'s playing?" when the game starts, if there is more than one profile.',vals:['OFF','ON'],get:()=>PF.ask===false?0:1,set:v=>{PF.ask=!!v;pfSave()}},
  {n:'RESET THIS PROFILE',d:'Starts this profile over: seeds, keepers, lit places, records. Settings stay.',danger:1,act:()=>{const o=SV.opt;confirmBox('RESET '+curP().name+'?','EVERY SEED, KEEPER AND LIT PLACE ON THIS PROFILE IS LOST. THIS CANNOT BE UNDONE.','RESET',()=>{SV=DEF();SV.opt=o;store();RN=null;G.s='title';G.mi=0;note('PROFILE RESET')},()=>{G.s='settings'})}}]];
const inPlay=()=>G.stFrom==='pause'&&RN&&!RN.dead&&!RN.won;
XDRAW.settings=()=>{hd(stBack,'SETTINGS',curP().name);const st=G.st,T=SETS();tabs(STABS,st.tab,24,k=>{st.tab=k;st.i=0});
 const L=T[st.tab],rh=17;let y=44;L.forEach((it,i)=>{const on=i===st.i,lock=it.act&&inPlay()&&/PROFILE|STORY/.test(it.n);tile(5,y,230,rh-2,on&&!it.ro);
  text(it.n,10,y+4,1,on&&!it.ro?'#281c30':it.danger?'#ff8aa0':lock?'#585070':it.ro?'#a8f080':'#d8d0ec',null);
  if(it.ro){const v=typeof it.ro==='function'?it.ro():it.ro;ftext(v,232-Math.min(tw(v,1),130),y+4,1,'#ffffff',null,130)}
  else if(it.range!==undefined){const v=it.get(),bx=120,bw=86;r('#0c0a1c',bx,y+4,bw,7);r(on?'#a02848':'#f8e060',bx,y+4,bw*v/it.range,7);text(String(v),230-tw(String(v),1),y+4,1,on?'#281c30':'#ffffff',null);
   hb(bx-12,y,12,rh-2,false,()=>{st.i=i;it.set(Math.max(0,v-1))});hb(bx+bw,y,24,rh-2,false,()=>{st.i=i;it.set(Math.min(it.range,v+1))})}
  else if(it.vals){const v=it.vals[it.get()],s='<  '+v+'  >';text(s,230-tw(s,1),y+4,1,on?'#281c30':'#f8e060',null);hb(130,y,105,rh-2,false,()=>{st.i=i;it.set((it.get()+1)%it.vals.length)})}
  else if(it.act){text('>',226,y+4,1,on?'#281c30':'#8f86a8',null)}
  if(!it.ro&&!it.range&&!it.vals)hb(5,y,230,rh-2,on,()=>{st.i=i});else if(!it.ro)hb(5,y,120,rh-2,on,()=>{st.i=i});y+=rh});
 const it=L[st.i];if(it){y+=6;r('rgba(8,6,24,.7)',-MX,y-3,HW,40);for(const l of wrap(it.d.toUpperCase(),224,1).slice(0,3)){text(l,8,y,1,'#c8c0e0',null);y+=10}}
 hint('< >: CHANGE    '+bn('sel')+': NEXT TAB    '+bn('b')+': BACK')};
function stBack(){snd(392,.05);G.s=G.stFrom==='pause'&&RN?'pause':'title'}
XUPD.settings=()=>{const st=G.st,T=SETS(),L=T[st.tab],it=L[st.i];
 if(pressed('sel')){st.tab=(st.tab+1)%STABS.length;st.i=0;snd(520,.04);return}
 if(pressed('down')){snd(520,.04);st.i=(st.i+1)%L.length;return}if(pressed('up')){snd(520,.04);st.i=(st.i+L.length-1)%L.length;return}
 const lr=pressed('right')?1:pressed('left')?-1:0;
 if(lr&&it){if(it.range!==undefined)it.set(cl(it.get()+lr,0,it.range));else if(it.vals){it.set((it.get()+lr+it.vals.length)%it.vals.length);snd(660,.04)}else if(it.ro||it.act){st.tab=(st.tab+lr+STABS.length)%STABS.length;st.i=0;snd(520,.04)}}
 if(pressed('b'))stBack();
 else if(pressed('a')&&it){if(it.act){if(inPlay()&&/PROFILE|STORY/.test(it.n)){snd(140,.1);note('FINISH OR LEAVE THE EXPEDITION FIRST')}else{snd(660,.06,880);it.act()}}else if(it.vals){it.set((it.get()+1)%it.vals.length);snd(660,.04)}else if(it.range!==undefined)it.set(it.get()>=it.range?0:it.get()+1)}};
/* ---------- collection ---------- */
let CODEXL=null;const FPL={};
function CODEX(){if(CODEXL)return CODEXL;const seen=new Set(),o=[];
 for(const p of PLACES){const ids=[...((p.pick+'').match(/'([A-Z0-9]+)'/g)||[]).map(s=>s.slice(1,-1)),...(p.hallu||[]),p.pack,p.pack2,p.ringD,...(p.el||[]),p.e1,p.e2,p.g];
  for(const id of ids)if(id&&EN[id]&&!seen.has(id)){seen.add(id);o.push(id);FPL[id]=p.id}}return CODEXL=o}
const kindOf=D=>D.boss?'GUARDIAN':D.elite?'BIG ONE':'BUDDY';
const nameOf=id=>{const D=EN[id];return D.n||id.charAt(0)+id.slice(1).toLowerCase()};
XDRAW.codex=()=>{const c=G.cx,L=CODEX();{const n=c.tab?HERO.length:L.length;if(!(c.i>=0&&c.i<n))c.i=0}const met=L.filter(id=>SV.met&&SV.met[id]).length;hd('title','COLLECTION',c.tab?HERO.filter(heroOpen).length+' / '+HERO.length+' OPEN':met+' / '+L.length+' MET');
 tabs(['FOES','KEEPERS'],c.tab,24,k=>{c.tab=k;c.i=0});const n=c.tab?HERO.length:L.length;
 /* arrows either side of the 3D model */
 const my=HH*.42;for(const [s,x,d] of [['<',8,-1],['>',224,1]]){tile(x-4,my-12,16,26,false);text(s,x,my-4,2,'#f8e060',null);hb(x-4,my-12,16,26,false,()=>{c.i=(c.i+d+n)%n;snd(520,.04)})}
 const y0=HH-(HW>HH*1.3?86:118);r('rgba(8,6,24,.86)',-MX,y0-6,HW,HH-y0+6);r('#f8e060',-MX,y0-6,HW,1);let y=y0;
 if(!c.tab){const id=L[c.i],D=EN[id],m=SV.met&&SV.met[id],k=(SV.kills&&SV.kills[id])||0,pl=PLACES.find(p=>p.id===FPL[id]);
  text(m?nameOf(id).toUpperCase():'???',8,y,2,m?'#f8e060':'#585070');const nn=(c.i+1)+' / '+n;text(nn,232-tw(nn,1),y+3,1,'#8f86a8',null);y+=16;
  text(kindOf(D)+'  ·  '+(pl?pl.n:''),8,y,1,D.boss?'#ff8aa0':D.elite?'#f8a030':'#a8f080',null);y+=11;
  if(m){text('CALMED: '+k,8,y,1,'#ffffff',null);const f=[D.blink&&'BLINKS BEHIND YOU',D.creep&&'MOVES WHEN YOU LOOK AWAY',D.spit&&'SPITS',D.gas&&'LEAVES GAS',D.heal&&'HEALS THE OTHERS',D.split&&'SPLITS',D.ai==='charge'&&'CHARGES',D.ai==='zig'&&'ZIGZAGS'].filter(Boolean).join(' · ');y+=11;if(f){ftext(f,8,y,1,'#c8c0e0',null,224);y+=11}
   const ln=D.ln||(D.bk&&D.bk[0]);if(ln)for(const l of wrap('"'+ln+'"',224,1).slice(0,3)){text(l,8,y,1,'#f8e0c0',null);y+=10}}
  else{for(const l of wrap('NOT MET YET. '+(pl?'IT LIVES IN '+pl.n+'.':''),224,1)){text(l,8,y,1,'#8f86a8',null);y+=10}}}
 else{const h=HERO[c.i],o=heroOpen(h),w=(SV.stat.winsBy||{})[h.id]||0;text(o?h.n:'???',8,y,2,o?'#f8e060':'#585070');const nn=(c.i+1)+' / '+n;text(nn,232-tw(nn,1),y+3,1,'#8f86a8',null);y+=16;
  if(o){text('RANK '+rankOf(h.id)+' / 5  ·  GUARDIANS LIT WITH: '+w,8,y,1,'#a8f080',null);y+=11;const sw=SIGW[h.id];if(sw){text('AUTO: '+sw.n,8,y,1,'#9ffcff',null);y+=11}for(const l of wrap(BIO[h.id]||h.tag,224,1).slice(0,4)){text(l,8,y,1,'#c8b8e0',null);y+=10}}
  else{const q=GOALS.find(g=>g.id===h.goal);if(q)for(const l of wrap('ON THE KEEPER\'S TRAIL: '+q.n+'. '+q.d+'.',224,1)){text(l,8,y,1,'#8f86a8',null);y+=10}}}
 hint('< >: BROWSE    '+bn('sel')+': '+(c.tab?'FOES':'KEEPERS')+'    '+bn('b')+': BACK')};
XUPD.codex=()=>{const c=G.cx,n=c.tab?HERO.length:CODEX().length;if(pressed('right')||pressed('down')){c.i=(c.i+1)%n;snd(520,.04)}else if(pressed('left')||pressed('up')){c.i=(c.i+n-1)%n;snd(520,.04)}
 if(pressed('sel')){c.tab=1-c.tab;c.i=0;snd(520,.04)}if(pressed('b')||pressed('a')&&false)back('title')};
const BIGX={STONESQUIRE:()=>MESH.squire,BOTTIEPRIME:()=>MESH.prime,ALGORITHM:()=>MESH.algo};
function codex3D(dt){const c=G.cx;{const n=c.tab?HERO.length:CODEX().length;if(!(c.i>=0&&c.i<n))c.i=0}if(c.tab){const h=HERO[c.i];drawCamp(dt,heroOpen(h)?h.id:'will',.2,80,0,.18);return}
 const id=CODEX()[c.i],D=EN[id],m=SV.met&&SV.met[id],pl=FPL[id]||'hollow',bm=BIGM[id]||(BIGX[id]&&BIGX[id]()),big=id!=='PYTHORN'&&D.boss&&bm;lightField(.35,pl);
 const py=id==='PYTHORN',wide=HW>HH*1.3,th=big||py?30:16,d=(big||py?190:120)*(wide?1:1.15);setCam([0,th+d*.22,d],[0,th-d*(wide?.12:.24),0],.84);frameBegin();addLight(20,big?70:40,big?90:50,big?320:180,'#ffe0b0',1.5);KEYL={x:14,z:big?80:40,r:200};ground(0,0,190,260,200,70,pl);shadow(0,0,big?26:12,.4);
 const o={c:m?[1,1,1]:[.1,.08,.16],add:m?.05:0,rim:m?.3:.12},yaw=GT*.7;walkPose(big?bm:BUDDY[id],o,GT*6,m?1:0,m&&(GT%5)>3.6?.5-.5*Math.cos(GT*8):0);
 if(py){for(let n=8;n>0;n--){const a=yaw+n*.55,x=Math.sin(a)*n*7,z=Math.cos(a)*n*7-20;mPush();mT(x,0,z);mS(1.25-n*.05);draw(MESH.pySeg,o);mPop()}mPush();mRY(yaw+1.6);mS(1.25);draw(MESH.pyHead,o);mPop()}else if(big){mPush();mRY(yaw);mS(BIGS[id]||1);draw(bm,o);mPop()}else buddy(id,0,0,yaw,Object.assign({s:(D.boss?3:1)*30/D.sz},o));
 frameEnd()}
/* who you have met and calmed */
{const _sp=spawn;spawn=function(id,x,y){const e=_sp(id,x,y);if(e&&RN){SV.met=SV.met||{};SV.met[id]=1;const D=EN[id];
  const k=[[.7,.6],[1,1],[1.35,1.3]][opt('diff')][D.boss?1:0];if(k!==1){e.hp*=k;e.max=e.hp}
  if(!D.boss&&!D.elite&&!e.extra&&G.s==='play'){const s=opt('swarm');if(s===0&&Math.random()<.4)e.gone=1;else if(s===2&&Math.random()<.35){const x2=spawn(id);if(x2)x2.extra=1}}}return e}}
{const _c=calm;calm=function(e){const g=e.gone;_c(e);if(!g&&e.gone&&!e.extra2){SV.kills=SV.kills||{};SV.kills[e.id]=(SV.kills[e.id]||0)+1}}}
{const _h=hurt;hurt=function(d){_h(d*[.6,1,1.4][opt('diff')])}}
{const _r=radio;radio=function(a,b,s){const o=opt('radio');if(o===0||o===1&&Math.random()<.4)return;_r(a,b,s)}}
{const _t=talkTick;talkTick=function(dt){if(opt('radio')<2)return;_t(dt)}}
{const _d=dnum;dnum=function(N,x,y,z,s,c,big){const num=/^[\d.,KM!]+$/.test(s),o=opt('nums');if(num){if(o===0||o===1&&!big)return}else if(!opt('words')&&s!=='OVERKILL'&&!/HONK|SPAWNS|OPIE/.test(s))return;_d(N,x,y,z,s,c,big)}}
{const _f=sfxVol;sfxVol=function(){return opt('mute')?0:_f()}}
let FPSA=60;{const _ds=drawScene;drawScene=function(dt){if(dt>0)FPSA+=(1/dt-FPSA)*.05;const s=G.s;GT=G.t;ADT=dt;
 if(s==='settings'&&G.stFrom==='pause'&&RN){drawField(0);return}
 if(s==='profiles'){const p=PF.list[G.pfi]||curP();drawCamp(dt,p.av||'will',.2,80,0,.18);return}
 if(s==='pmanage'||s==='name'||s==='welcome'){const p=pfById(G.pmId)||curP();drawCamp(dt,p.av||'will',.2,80,0,.18);return}
 if(s==='avatar'){drawCamp(dt,HERO[G.avi].id,.2,80,0,.18);return}
 if(s==='codex'){codex3D(dt);return}
 _ds(dt)}}
{const _h=hudChaos;hudChaos=function(N,W){const nk=N.nk;if(!opt('flash'))N.nk=0;_h(N,W);N.nk=nk;if(opt('fps')){const s=Math.round(FPSA)+' FPS';text(s,234-tw(s,1),26,1,FPSA<30?'#ff8aa0':'#a8f080','#141018')}}}
/* ---------- records ---------- */
XDRAW.records=()=>{const S=SV.stat,L=CODEX(),p=curP();hd('title','RECORDS',p.name);let fav='-',fv=0;for(const h of HERO){const v=(S.winsBy||{})[h.id]||0;if(v>fv){fv=v;fav=h.n}}
 const rows=[['EXPEDITIONS',S.runs],['GUARDIANS LIT',S.wins],['PLACES LIT',Object.keys(S.winsAt||{}).length+' / '+PLACES.length],['BUDDIES CALMED',S.calm],['BIG ONES',S.bigs],['SUPERS',S.supers],['LONGEST RUN',mmss(S.maxT)],['HIGHEST LEVEL',S.maxLv],['KEEPER RANK',krOf(S.calm)[0]],['SEEDS',SV.seeds],['FOES MET',L.filter(id=>SV.met&&SV.met[id]).length+' / '+L.length],['KEEPERS OPEN',HERO.filter(heroOpen).length+' / '+HERO.length],['TRAIL DONE',GOALS.filter(q=>SV.done[q.id]).length+' / '+GOALS.length],['FAVOURITE',fav],['EVOLUTIONS',S.evos||0],['TASKS DONE',S.obs||0]];
 let y=26;rows.forEach(([a,b],i)=>{const x=i%2?122:6;r('#14101e',x,y,112,13);text(a,x+3,y+3,1,'#a8a0c0',null);const v=String(b);ftext(v,x+109-Math.min(tw(v,1),60),y+3,1,'#ffffff',null,60);if(i%2)y+=15});
 y+=6;text('PLACES',8,y,1,'#f8e060',null);y+=12;const w=(S.winsAt||{});PLACES.forEach((q,i)=>{const x=i%2?122:6;if(y>HH-28)return;const lit=w[q.id],o=placeOpen(q);r(lit?'#1d2b18':'#14101e',x,y,112,11);r(lit?'#58c048':'#2a2640',x,y,2,11);ftext(o?q.n:'???',x+5,y+2,1,lit?'#a8f080':o?'#d8d0ec':'#585070',null,104);if(i%2)y+=13});
 hint(bn('b')+': BACK')};
XUPD.records=()=>{if(pressed('b')||pressed('a')||pressed('start'))back('title')};
/* ---------- credits ---------- */
const CRED=[['LIGHTSWARM 64',3,'#f8e060'],['A NORTH COAST STUDIOS GAME',1,'#a8f080'],['',1],['CARTRIDGE 6 OF POCKET LANTERN,',1,'#d8d0ec'],['REBUILT ON THE ROOTDEEP 64 ENGINE',1,'#d8d0ec'],['',1],['THE CAST AND PLACES COME FROM',1,'#f8a030'],
 ['POCKET LANTERN · SPROUTWILD · ROOTDEEP',1,'#ffffff'],['OUTDOOR CAT · CLANKAWATCH · GROK FABLE ASTRA',1,'#ffffff'],['KNOCKOUT · GUTTERCROWN · SECOND CHANCE',1,'#ffffff'],['STARHAVEN · SOOTBORN · THE QUIET BETWEEN',1,'#ffffff'],['DRAWERBOUND · GOT NEXT · DREAMSTATE',1,'#ffffff'],['',1],
 ['THE SATIRICAL CHARACTERS ARE PARODY.',1,'#8f86a8'],['BEN GVIR ONLY SAYS WHAT HE HAS REALLY SAID.',1,'#8f86a8'],['',1],['THANK YOU FOR PLAYING.',2,'#f8e060']];
XDRAW.credits=()=>{hd('title','CREDITS');const H=CRED.reduce((a,c)=>a+(c[1]===3?30:c[1]===2?20:12),0),k=Math.min(1,(HH-56)/H);let y=Math.max(28,(HH-H*k)/2);for(const [s,z,c] of CRED){if(s)ctext(s,y,z,c||'#ffffff',z>1?'#141018':null);y+=(z===3?30:z===2?20:12)*k}hint(bn('b')+': BACK')};
XUPD.credits=()=>{if(pressed('b')||pressed('a')||pressed('start'))back('title')};
/* ---------- the title ---------- */
const TM2=['START EXPEDITION',"KEEPER'S TRAIL",'SUNKEEP','COLLECTION','RECORDS','SETTINGS','HOW IT WORKS','CREDITS','PROFILES'];
function menuTitle(){const cy=HH*.3,p=curP();
 ctext('LIGHTSWARM',Math.max(18,cy-70),5,'#f8e060','#403010');ctext('64',Math.max(18,cy-70)+25,3,'#ffd890','#403010');
 ctext('AN EXPEDITION FROM SUNKEEP',Math.max(68,cy-20),1,'#a8f080',null);
 const M=TM2,two=HH-HH*.5<M.length*19+26,rows=two?Math.ceil(M.length/2):M.length,y0=two?Math.max(84,HH-rows*19-24):Math.min(HH-M.length*19-24,HH*.5);
 M.forEach((m,i)=>{const on=i===G.mi,c=two?(i<rows?0:1):0,rw=two?i%rows:i,x=two?(c?122:6):44,ww=two?112:152,y=y0+rw*19;tile(x,y,ww,16,on);text(m,x+ww/2-tw(m,1)/2,y+4,1,on?'#281c30':'#d8d0ec',null);hb(x,y,ww,16,on,()=>{G.mi=i})});
 /* who is playing, top left; tap to switch */
 const w=tw(p.name,1)+24;tile(3,3,w,14,false);avChip(5,5,10,p);text(p.name,18,6,1,'#f8e060',null);hb(3,3,w,14,false,()=>{titleGo('PROFILES')});
 if(G.noteT>0)ctext(G.note,HH-28,1,'#a8f080',null);
 text('SEEDS '+SV.seeds+'   RANK '+krOf(SV.stat.calm)[0],5,HH-14,1,'#f8e060',null);const b=SV.wins?'GUARDIANS LIT '+SV.wins:SV.best.t?'BEST '+mmss(SV.best.t):'ROOTDEEP 64 ENGINE';text(b,235-tw(b,1),HH-14,1,'#8f86a8',null)}
function titleGo(k){snd(660,.06,880);
 if(k==='START EXPEDITION'){if(!SV.seen){G.s='story';G.ip=0}else{G.s='pick';G.si=Math.max(0,HERO.findIndex(h=>h.id===SV.hero))}}
 else if(k==="KEEPER'S TRAIL"){G.s='trail';G.gi=Math.max(0,GOALS.findIndex(q=>!SV.done[q.id]));G.hold=0}
 else if(k==='SUNKEEP'){G.s='shop';G.ui=0;G.from=''}
 else if(k==='COLLECTION'){G.s='codex';G.cx=G.cx||{tab:0,i:0}}
 else if(k==='RECORDS')G.s='records';
 else if(k==='SETTINGS'){G.s='settings';G.st={tab:0,i:0};G.stFrom='title'}
 else if(k==='HOW IT WORKS')G.s='how';
 else if(k==='CREDITS')G.s='credits';
 else if(k==='PROFILES'){G.s='profiles';G.pfFrom='title';G.pfi=Math.max(0,PF.list.findIndex(q=>q.id===PF.cur))}}
XUPD.title=()=>{const M=TM2,two=HH-HH*.5<M.length*19+26,rows=Math.ceil(M.length/2);G.mi=nav(G.mi,M.length);
 if(two&&(pressed('left')||pressed('right'))){snd(520,.04);G.mi=G.mi<rows?Math.min(M.length-1,G.mi+rows):G.mi-rows}
 if(pressed('a')||pressed('start'))titleGo(M[G.mi]);else if(pressed('sel'))titleGo('PROFILES')};
/* ---------- pause ---------- */
const PM2=['RESUME','SETTINGS','START OVER','GO HOME'];
function menuPause(){r('rgba(8,6,24,.8)',0,0,HW,HH);MX=(HW-240)/2;CW=240;hx.translate(MX,0);const y=HH*.2;ctext('PAUSED',y,3,'#f8e060');
 PM2.forEach((m,i)=>{const on=i===G.pi;tile(54,y+26+i*21,132,18,on);text(m,120-tw(m,1)/2,y+31+i*21,1,on?'#281c30':'#d8d0ec',null);hb(54,y+26+i*21,132,18,on,()=>{G.pi=i})});
 const N=RN;let yy=y+120;const pl=PL();ctext(pl.n+'  ·  '+mmss(N.t)+'  ·  LV '+N.lv,yy,1,'#a8f080',null);yy+=14;
 for(let t=0;t<6;t++)if(N.w[t]&&yy<HH-14){spr2(20,yy+4,t,.8);text(wName(t)+(N.evo&&N.evo[t]?'':'  LV '+N.w[t]+(N.w[t]>=5?'  (EVOLVES WITH '+psOf(EVO[t].w).n+')':'')),30,yy,1,N.evo&&N.evo[t]?'#ffd23f':'#ffffff',null);yy+=12}for(const p of PS)if(N.p[p.id]&&yy<HH-14){text(p.n+'  LV '+N.p[p.id],30,yy,1,'#a8f080',null);yy+=12}for(const q of RL)if(N.r[q.id]&&yy<HH-14){text(q.n,30,yy,1,'#f8a030',null);yy+=12}}
XUPD.pause=()=>{G.pi=nav(G.pi,PM2.length);if(pressed('start')||pressed('b'))G.s='play';else if(pressed('a')){snd(660,.06,880);const k=PM2[G.pi];
 if(k==='RESUME')G.s='play';else if(k==='SETTINGS'){G.s='settings';G.st={tab:1,i:0};G.stFrom='pause'}else if(k==='START OVER'){const s=RN.start;newRun(s,RN.pl);G.s='play'}else finish(false)}};
/* short messages (RENAMED, TYPE A NAME FIRST...) show on every one of these screens */
for(const k in XDRAW){const f=XDRAW[k];XDRAW[k]=()=>{f();if(G.noteT>0){r('#0c0a1c',-MX,HH-40,HW,14);ctext(G.note,HH-37,1,'#f8e060',null)}}}
