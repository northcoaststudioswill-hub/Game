/* =====================================================================
   THE SEEP: title, the couch (Drawerbound's log-in: press A to join,
   pick account 1-4, then your own menu), pause screens, HUD, main loop.
   ===================================================================== */
let SCR=null,TIME=0;
const SEATCOL=['#e8473f','#3d7be0','#3fb35a','#f2c230'];
const KEYS=['ABCDEF','GHIJKL','MNOPQR','STUVWX','YZ0123','456789',['SPACE','DEL','OK']];
function kbInput(st,i){const rows=KEYS.length;if(i.u)st.r=(st.r+rows-1)%rows;if(i.dn)st.r=(st.r+1)%rows;const n=KEYS[st.r].length;st.c=Math.min(st.c,n-1);
 if(i.l)st.c=(st.c+n-1)%n;if(i.r)st.c=(st.c+1)%n;if(i.u||i.dn||i.l||i.r)SFX.sel();if(i.bp){st.text=st.text.slice(0,-1);SFX.no()}if(i.startp)return'done';
 if(i.ap){const k=KEYS[st.r][st.c];if(k==='OK')return'done';if(k==='DEL')st.text=st.text.slice(0,-1);else if(st.text.length<12)st.text+=k==='SPACE'?' ':k;SFX.ok()}return null}
function kbDraw(st,x,y){ctext(st.text+((TIME*2)%2<1?'_':' '),y,3,'#fff',undefined,x);KEYS.forEach((row,rr)=>{const n=row.length,w=n===3?30:15;for(let c=0;c<n;c++){const kx=x-(n*w)/2+c*w,ky=y+20+rr*14,sel=st.r===rr&&st.c===c;r(sel?'#ffd94d':'#3a3350',kx+1,ky,w-2,12);ctext(row[c],ky+2,1,sel?'#1a1020':'#e8e4f5',null,kx+w/2)}})}

/* ---------- title and main menu ---------- */
function goTitle(){CB=null;DLG=null;ENDING=null;SEATS=[];G=newRun('will');G.flags.won_bed=1;enterArea('hearth',0,0,true);PA=[heroActor('will',-14,104),heroActor('erin',2,108),heroActor('louie',16,100)];PA[0].face=.4;PA[1].face=-.3;PA[2].face=0;MODE='title';SCR={k:'title',sel:0,t:0};musKey='title'}
const HOWTO=[['SEE ONE, SEND ONE','Nothing in this game is rolled. Everyone carries a ROW of sprouts and you can always SEE the one at the front.','Whatever you do next SENDS that sprout. Same type as the move, or a LUCKY: it BLOOMS (half again as strong, plus the move\'s bloom line).','A SLOP sprout FLOPS (half strength, nothing extra) and is gone. Anything else is a clean hit. The number you see while aiming is the number that happens.','X replants the front sprout to the back, once a turn. Three blooms fill your GLOW for a SUPER.'],
 ['A FIGHT','On your turn you get GROUND to walk (left stick), one ACTION, one BONUS, and LIGHT for the bigger moves.','LB/RB pick a move. A aims it: single targets, circles, lines and cones. A again sends it. B backs out. Y ends the turn.','Things stay on the ground: FIRE burns, WATER soaks (soaked things take half again from ZIP), SLOP stuffs slop sprouts into your row, GARDEN heals.','Hit a thing in the back for a quarter more. Shove things into each other. A slop thing at a third of its health can be SHOWN THE LIGHT by Erin.'],
 ['THE STREET','LEFT STICK walks. A talks and uses. RIGHT STICK turns and zooms the camera. VIEW or R3 swaps ISOMETRIC and THIRD PERSON, any time.','LB/RB change who leads. START is the pause menu: PARTY (who comes, what they wear), BAG, JOURNAL.','In talk, some choices ask you to SEND sprouts. You see the price first. Sent sprouts are out of your rows until you REST at the Great Lantern.','Resting heals everyone. The gold marker is always the next step of the story.'],
 ['THE COUCH','Up to four can play. Each presses A to join, picks account 1 to 4, and readies up. The first to join hosts the story.','Player 2 walks and fights as the other keeper (Will or Erin). Players 3 and 4 take the next party members. In a fight, each of you takes your own turn.','Progress is saved in this browser, in the host\'s account, at every door, fight and rest.','Keyboard: WASD walk · arrows camera · SPACE = A · ESC = B · F = X · R = Y · Q/E = LB/RB · V = view · P = pause']];
function titleUpdate(dt){const S=SCR;S.t+=dt;const d=anyDev('ap')||anyDev('startp'),inp=d?IN[d]:null;let any=NOIN;for(const k of DEVICES){const s=IN[k];if(s.u||s.dn||s.l||s.r||s.ap||s.bp)any=s}
 CAM.yaw+=dt*.07;CAM.zoom=1.05;camUpdate(dt,{x:0,z:84},null);for(const a of PA.concat(NPCS))animActor(a,dt);
 if(S.k==='title'){if(S.t>.4&&d){SFX.ok();SCR={k:'menu',sel:0,t:0}}return}
 if(S.k==='menu'){const items=4;if(any.u){S.sel=(S.sel+items-1)%items;SFX.sel()}if(any.dn){S.sel=(S.sel+1)%items;SFX.sel()}
  if(any.ap&&S.t>.2){SFX.ok();if(S.sel===0)SCR={k:'lobby',t:0,slots:[0,1,2,3].map(()=>({dev:null}))};else if(S.sel===1)SCR={k:'how',p:0,t:0,back:'menu'};else if(S.sel===2)SCR={k:'cast',i:0,t:0};else{SET.sfx=SET.sfx?0:7;SET.mus=SET.mus?0:5}}
  if(any.bp){SCR={k:'title',t:0}}return}
 if(S.k==='how'){if(any.r||any.ap){S.p++;SFX.sel();if(S.p>=HOWTO.length)SCR={k:S.back,sel:1,t:0}}if(any.l&&S.p>0){S.p--;SFX.sel()}if(any.bp)SCR={k:S.back,sel:1,t:0};return}
 if(S.k==='cast'){const ids=Object.keys(HEROES);if(any.r||any.dn){S.i=(S.i+1)%ids.length;SFX.sel()}if(any.l||any.u){S.i=(S.i+ids.length-1)%ids.length;SFX.sel()}if(any.bp)SCR={k:'menu',sel:2,t:0};
  PA=[heroActor(ids[S.i],0,112)];PA[0].face=CAM.yaw+Math.sin(TIME)*.4;PA[0].an.t=TIME;return}
 if(S.k==='lobby')lobbyUpdate(dt)}
function lobbyUpdate(dt){const S=SCR,slots=S.slots,P=profLoad();const taken=(a,ex)=>slots.some(s=>s!==ex&&s.dev&&s.stage!=='acct'&&s.stage!=='name'&&s.acct===a);
 const host=slots.find(s=>s.dev);
 for(const d of DEVICES){const i=IN[d],slot=slots.find(s=>s.dev===d);
  if(!slot){if(i.ap&&S.t>.3){const f=slots.find(s=>!s.dev);if(f){f.dev=d;f.stage='acct';f.acct=[0,1,2,3].find(a=>!slots.some(s=>s!==f&&s.dev&&s.acct===a))||0;f.sel=0;f.ready=false;f.warn=0;SFX.ok()}}else if(i.bp&&!slots.some(s=>s.dev)){SCR={k:'menu',sel:0,t:0};return}continue}
  if(slot.stage==='acct'){const cyc=k=>{let a=slot.acct;for(let n=0;n<4;n++){a=(a+k+4)%4;if(!taken(a,slot))break}slot.acct=a;SFX.sel()};if(taken(slot.acct,slot))cyc(1);if(i.u)cyc(-1);if(i.dn)cyc(1);
   if(i.yp){slot.stage='name';slot.kb={text:P[slot.acct].name,r:0,c:0};SFX.ok()}else if(i.ap&&!taken(slot.acct,slot)){slot.stage='menu';slot.sel=0;SFX.ok()}else if(i.bp){slot.dev=null;SFX.no()}continue}
  if(slot.stage==='name'){if(kbInput(slot.kb,i)==='done'){P[slot.acct].name=slot.kb.text.trim()||P[slot.acct].name;profSave();slot.stage='acct'}continue}
  /* each player's own menu */
  const isHost=slot===host,sv=P[slot.acct].save,items=isHost?(sv?['CONTINUE','NEW STORY: WILL','NEW STORY: ERIN']:['NEW STORY: WILL','NEW STORY: ERIN']):['READY'];slot.items=items;
  if(!slot.ready){if(i.u){slot.sel=(slot.sel+items.length-1)%items.length;slot.warn=0;SFX.sel()}if(i.dn){slot.sel=(slot.sel+1)%items.length;slot.warn=0;SFX.sel()}
   if(i.ap){const it=items[slot.sel];if(isHost&&sv&&it!=='CONTINUE'&&!slot.warn){slot.warn=1;SFX.no()}else{slot.ready=true;slot.pick=it;SFX.ok()}}
   if(i.bp){slot.stage='acct';SFX.no()}}
  else{if(i.bp){slot.ready=false;slot.warn=0;SFX.no()}
   const joined=slots.filter(s=>s.dev);if(isHost&&(i.startp||i.ap&&slot.rt>.4)&&joined.every(s=>s.ready)){beginGame(joined);return}slot.rt=(slot.rt||0)+dt}
  if(!slot.ready)slot.rt=0}}
function beginGame(joined){SEATS=joined.map(s=>({dev:s.dev,prof:s.acct}));const host=joined[0],P=profLoad()[host.acct];SFX.win();SCR=null;PA=[];
 if(host.pick==='CONTINUE'&&P.save){G=JSON.parse(JSON.stringify(P.save));MODE='explore';if(G.flags.ended){delete G.flags.ended;delete G.flags.t_algo;G.area='hearth';G.px=0;G.pz=110}enterArea(G.area,G.px,G.pz)}
 else{newRun(host.pick==='NEW STORY: ERIN'?'erin':'will');MODE='explore';enterArea('home')}}
function titleDraw(){const S=SCR;
 if(S.k==='title'||S.k==='menu'){logoText('THE SEEP',VW/2,34,54);ctext('A POCKET LANTERN STORY',92,3,'#f8f0d8');ctext('Day 101 on Hearthside Street. The slop is coming back through the wall.',110,2,'#c8c0e0')}
 if(S.k==='title'){if((TIME*2)%2<1.4){const kb=LASTDEV==='kb';ctext(kb?'PRESS SPACE':'PRESS A',VH-56,4,'#ffd94d')}ctext('Built for an Xbox controller. Keyboard works too.  No sound? Click the page once.',VH-22,1,'#c8c0e0');ctext('NORTH COAST STUDIOS',VH-12,1,'#806878');return}
 if(S.k==='menu'){const it=['PLAY','HOW TO PLAY','THE CAST','SOUND: '+(SET.sfx?'ON':'OFF')];panel(VW/2-80,138,160,it.length*20+12,'#1d1530','#ffd94d');it.forEach((s,i)=>{if(i===S.sel)r('rgba(255,217,77,.18)',VW/2-76,143+i*20,152,18);ctext(s,146+i*20,3,i===S.sel?'#fff':'#c8c0e0')});hints([['a','CHOOSE'],['b','BACK']],VH-14);return}
 if(S.k==='how'){howDraw(S.p);return}
 if(S.k==='cast'){const ids=Object.keys(HEROES),H=HEROES[ids[S.i]],x=VW/2+30,w=Math.min(250,VW-x-10);panel(x,40,w,214,'#1d1530',H.col);text(H.n,x+8,46,4,'#fff');text(H.cls,x+8,68,2,'#ffd94d');wrapPx(H.tag,w-16,1).forEach((l,i)=>text(l,x+8,82+i*9,1,'#c8c0e0'));
  text('ROW',x+8,104,1,'#c8c0e0');H.row.forEach((t,i)=>sproutIcon(t,x+34+i*13,109,5));let y=122;for(const id of H.moves){const m=M[id];if(y>240)break;r(TYPES[m.t][0],x+8,y+1,3,8);text(m.n+(m.sup?'  (SUPER)':''),x+14,y,1,'#fff');y+=9;for(const l of wrapPx(m.d,w-24,1).slice(0,2)){text(l,x+14,y,1,'#a8a0c0',null);y+=8}y+=2}
  ctext((S.i+1)+' / '+ids.length,262,1,'#c8c0e0',undefined,x+w/2);hints([['lb','/'],['rb','NEXT'],['b','BACK']],VH-14);return}
 if(S.k==='lobby')lobbyDraw()}
function howDraw(p){const H=HOWTO[p],w=Math.min(420,VW-20),x=VW/2-w/2;panel(x,36,w,230,'#1d1530','#ffd94d');ctext(H[0],46,4,'#ffd94d');let y=78;for(let i=1;i<H.length;i++){for(const l of wrapPx(H[i],w-28,2)){text(l,x+14,y,2,'#f8f0d8');y+=13}y+=7}ctext((p+1)+' / '+HOWTO.length,248,1,'#c8c0e0');hints([['a','NEXT'],['b','BACK']],VH-14)}
function lobbyDraw(){const S=SCR,P=profLoad(),host=S.slots.find(s=>s.dev),cw=Math.min(118,(VW-20)/4),x0=VW/2-cw*2;
 r('rgba(7,5,14,.72)',0,0,VW,VH);ctext('WHO IS PLAYING?',10,4,'#fff');ctext('Press A to join. Pick your account. The first to join hosts the story.',36,1,'#c8c0e0');
 S.slots.forEach((s,i)=>{const x=x0+i*cw+3,w=cw-6,y=52,cx=x+w/2;panel(x,y,w,206,s.dev?'#1d1530':'#140e22',SEATCOL[i]);ctext('P'+(i+1),y+5,3,SEATCOL[i],undefined,cx);
  if(!s.dev){if((TIME*2)%2<1.4)ctext('PRESS A',y+90,2,'#fff',undefined,cx);ctext('TO JOIN',y+104,1,'#c8c0e0',undefined,cx);return}
  ctext(DEVNAME[s.dev],y+24,1,'#806878',undefined,cx);
  if(s.stage==='acct'){ctext('WHO ARE YOU?',y+38,1,'#ffd94d',undefined,cx);P.forEach((q,a)=>{const yy=y+52+a*34,sel=a===s.acct,gone=S.slots.some(o=>o!==s&&o.dev&&o.stage!=='acct'&&o.stage!=='name'&&o.acct===a);
    r(sel?SEATCOL[i]:'#0c0814',x+5,yy-1,w-10,30);r(gone?'#2a2434':sel?'#3a3058':'#241c38',x+6,yy,w-12,28);ctext(q.name,yy+3,2,gone?'#806878':'#fff',undefined,cx);
    ctext(gone?'TAKEN':q.save?HEROES[q.save.hero].n+' · LV '+q.save.roster[q.save.hero].lv:'NO STORY YET',yy+16,1,'#a8a0c0',null,cx)});
   ctext('▲▼ · A CHOOSE',y+188,1,'#c8c0e0',undefined,cx);ctext('Y RENAME · B LEAVE',y+197,1,'#c8c0e0',undefined,cx);return}
  if(s.stage==='name'){ctext('RENAME',y+38,1,'#ffd94d',undefined,cx);kbDraw(s.kb,cx,y+54);ctext('A TYPE · B DELETE',y+180,1,'#c8c0e0',undefined,cx);ctext('START DONE',y+189,1,'#c8c0e0',undefined,cx);return}
  const q=P[s.acct];ctext(q.name,y+36,2,'#fff',undefined,cx);
  if(s===host){ctext('HOST',y+50,1,'#ffd94d',undefined,cx);(s.items||[]).forEach((it,k)=>{const yy=y+66+k*20,sel=k===s.sel;r(sel?(s.ready?'#58d078':'#ffd94d'):'#0c0814',x+5,yy-1,w-10,18);r('#2c2440',x+6,yy,w-12,16);ctext(it,yy+4,1,sel?'#fff':'#a8a0c0',null,cx)});
   if(q.save){const L=wrapPx(HEROES[q.save.hero].n+', LV '+q.save.roster[q.save.hero].lv+', '+(AREACACHE[q.save.area]?AREACACHE[q.save.area].name:q.save.area.toUpperCase()),w-12,1);L.forEach((l,k)=>ctext(l,y+132+k*9,1,'#a8a0c0',null,cx))}
   if(s.warn&&!s.ready)wrapPx('THIS REPLACES THE SAVED STORY. A AGAIN TO CONFIRM.',w-12,1).forEach((l,k)=>ctext(l,y+156+k*9,1,'#e23b5e',undefined,cx));
   for(const h of['will','erin'])if(q.done[h])ctext('★ '+HEROES[h].n+' FINISHED',y+122-(h==='will'?0:-0)+(h==='erin'?-9:0)-4,1,'#ffd94d',null,cx)}
  else{const n=S.slots.filter(o=>o.dev).indexOf(s);wrapPx(n===1?'YOU ARE THE OTHER KEEPER: WILL OR ERIN, WHICHEVER THE HOST IS NOT.':'YOU TAKE PARTY SLOT '+(n+1)+'. YOUR OWN TURNS IN EVERY FIGHT.',w-12,1).forEach((l,k)=>ctext(l,y+62+k*9,1,'#c8c0e0',null,cx));
   ctext(q.stats.fights+' FIGHTS',y+110,1,'#a8a0c0',null,cx);ctext(q.stats.blooms+' BLOOMS',y+120,1,'#ffc8e8',null,cx);ctext(q.stats.shown+' SHOWN THE LIGHT',y+130,1,'#fff6b8',null,cx)}
  if(s.ready)ctext('READY!',y+178,3,'#7dff8a',undefined,cx);else ctext('A CHOOSE · B BACK',y+192,1,'#c8c0e0',undefined,cx)});
 const joined=S.slots.filter(s=>s.dev);if(joined.length&&joined.every(s=>s.ready)&&(TIME*2)%2<1.4)ctext('HOST: PRESS START (OR A) TO BEGIN',VH-22,3,'#ffd94d');
 if(!STORE_OK)ctext('This browser is not letting the game save. Progress lasts until the tab closes.',VH-10,1,'#e23b5e')}

/* ---------- pause ---------- */
let PAUSE=null;
function openPause(){PAUSE={k:'top',sel:0,from:MODE};MODE='pause';SFX.sel()}
function pauseUpdate(dt){const S=PAUSE;let i=NOIN;for(const s of SEATS){const q=IN[s.dev];if(q.u||q.dn||q.l||q.r||q.ap||q.bp||q.xp||q.yp||q.startp||q.lbp||q.rbp)i=q}
 const close=()=>{MODE=S.from;PAUSE=null;if(MODE==='explore')syncParty()};
 if(S.k==='top'){const n=8;if(i.u){S.sel=(S.sel+n-1)%n;SFX.sel()}if(i.dn){S.sel=(S.sel+1)%n;SFX.sel()}if(i.bp||i.startp){close();return}
  if(i.ap||((S.sel===5||S.sel===6)&&(i.l||i.r))){SFX.ok();const d=i.l?-1:1;
   if(S.sel===0)close();else if(S.sel===1)PAUSE={k:'party',sel:0,from:S.from};else if(S.sel===2)PAUSE={k:'bag',sel:0,from:S.from};else if(S.sel===3)PAUSE={k:'journal',from:S.from};else if(S.sel===4)PAUSE={k:'how',p:0,from:S.from};
   else if(S.sel===5)SET.sfx=(SET.sfx+d+11)%11;else if(S.sel===6)SET.mus=(SET.mus+d+11)%11;else if(S.sel===7){if(S.from==='explore')saveRun();PAUSE=null;goTitle()}}return}
 const back=()=>{PAUSE={k:'top',sel:S.k==='party'?1:S.k==='bag'?2:S.k==='journal'?3:4,from:S.from}};
 if(S.k==='party'){const ids=Object.keys(G.roster);if(i.u){S.sel=(S.sel+ids.length-1)%ids.length;SFX.sel()}if(i.dn){S.sel=(S.sel+1)%ids.length;SFX.sel()}if(i.bp){back();return}const id=ids[S.sel];
  if(i.ap){if(S.from!=='explore'){toast('NOT IN THE MIDDLE OF A FIGHT.',1.4);SFX.no()}else if(G.party.includes(id)){if(id===G.hero||G.party.length<2){toast(id===G.hero?'THIS IS '+HEROES[id].n+"'S STORY.":'SOMEBODY HAS TO GO.',1.4);SFX.no()}else{G.party.splice(G.party.indexOf(id),1);SFX.sel()}}else if(G.party.length>=4){toast('FOUR AT A TIME. SEND SOMEBODY HOME FIRST.',1.6);SFX.no()}else{G.party.push(id);SFX.ok()}}
  if(i.xp){if(S.from!=='explore'){SFX.no();return}const free=G.keeps.filter(k=>!Object.keys(G.roster).some(o=>o!==id&&G.roster[o].keep===k)),cur=free.indexOf(G.roster[id].keep),nx=cur+1>=free.length?null:free[cur+1];G.roster[id].keep=nx;const h=heroStats(id);G.roster[id].hp=Math.min(G.roster[id].hp,h.mhp);G.roster[id].light=Math.min(G.roster[id].light,h.mlight);SFX.sel()}return}
 if(S.k==='bag'){const ids=Object.keys(G.bag).filter(k=>G.bag[k]>0);if(i.u&&ids.length){S.sel=(S.sel+ids.length-1)%ids.length;SFX.sel()}if(i.dn&&ids.length){S.sel=(S.sel+1)%ids.length;SFX.sel()}if(i.bp){back();return}
  if(i.ap&&ids.length){const id=ids[S.sel],I=ITEMS[id];if(S.from!=='explore'||!I.heal){toast(I.heal?'IN A FIGHT, USE IT FROM THE MOVE BAR.':'THAT ONE IS FOR FIGHTS.',1.6);SFX.no()}else{const t=G.party.map(p=>[p,G.roster[p].hp/heroStats(p).mhp]).sort((a,b)=>a[1]-b[1])[0];if(t[1]>=1){toast('NOBODY IS HURT.',1.2);SFX.no()}else{G.bag[id]--;G.roster[t[0]].hp=Math.min(heroStats(t[0]).mhp,G.roster[t[0]].hp+I.heal);toast(HEROES[t[0]].n+' FEELS BETTER.',1.4);SFX.heal();S.sel=0}}}return}
 if(S.k==='how'){if(i.r||i.ap){S.p=Math.min(HOWTO.length-1,S.p+1);SFX.sel()}if(i.l){S.p=Math.max(0,S.p-1);SFX.sel()}if(i.bp)back();return}
 if(i.bp||i.ap)back()}
function pauseDraw(){const S=PAUSE;r('rgba(7,5,14,.78)',0,0,VW,VH);
 if(S.k==='top'){const it=['RESUME','PARTY','BAG','JOURNAL','HOW TO PLAY','SOUND  ◀ '+SET.sfx+' ▶','MUSIC  ◀ '+SET.mus+' ▶','SAVE AND QUIT TO TITLE'];ctext('PAUSED',26,4,'#ffd94d');panel(VW/2-100,60,200,it.length*20+12,'#1d1530','#ffd94d');
  it.forEach((s,i)=>{if(i===S.sel)r('rgba(255,217,77,.18)',VW/2-96,65+i*20,192,18);ctext(s,68+i*20,3,i===S.sel?'#fff':'#c8c0e0')});ctext(G.shek+' SHEKELS  ·  '+G.shown+' SHOWN THE LIGHT',240,1,'#c8c0e0');hints([['a','CHOOSE'],['b','BACK'],['back','CAMERA STYLE (IN PLAY)']],VH-14);return}
 if(S.k==='how'){howDraw(S.p);return}
 if(S.k==='party'){const ids=Object.keys(G.roster),id=ids[S.sel],H=HEROES[id],st=heroStats(id),R0=G.roster[id],lw=118;ctext('PARTY',8,3,'#ffd94d');panel(8,28,lw,VH-52,'#1d1530');
  const first=clamp(S.sel-8,0,Math.max(0,ids.length-13));ids.slice(first,first+13).forEach((p,k)=>{const i=k+first,y=32+k*18,inP=G.party.indexOf(p);if(i===S.sel)r('rgba(255,217,77,.2)',10,y,lw-4,17);r(HEROES[p].col,12,y+2,3,13);text(HEROES[p].n,19,y+2,2,inP>=0?'#fff':'#806878');text('LV '+G.roster[p].lv,19,y+11,1,'#a8a0c0',null);if(inP>=0)rtext(''+(inP+1),lw+2,y+3,2,'#7dff8a')});
  const x=lw+16,w=VW-x-8;panel(x,28,w,VH-52,'#1d1530',H.col);text(H.n,x+8,32,4,'#fff');text(H.cls+'  ·  LV '+R0.lv+(R0.lv<7?'  ·  '+(XPLV[R0.lv]-R0.xp)+' XP TO NEXT':''),x+8,54,1,'#ffd94d');
  text('HEALTH '+R0.hp+'/'+st.mhp+'   LIGHT '+R0.light+'/'+st.mlight+'   GROUND '+st.mv,x+8,65,1,'#c8c0e0');text('ROW',x+8,79,1,'#c8c0e0');const live=liveRow(id);st.row.forEach((t,i)=>sproutIcon(t,x+34+i*13,84,5,i>=live.length));if(R0.wilt.length)text(R0.wilt.length+' SENT (REST TO GET THEM BACK)',x+34+st.row.length*13+4,80,1,'#b048e0');
  text('WEARS: '+(R0.keep?KEEPS[R0.keep].n+'  ('+KEEPS[R0.keep].d+')':'NOTHING'+(G.keeps.length?'':'  (NO KEEPSAKES FOUND YET)')),x+8,95,1,'#f0c95a');
  let y=108;for(const mid of H.moves){const m=M[mid],have=m.lv<=R0.lv;if(y>VH-44)break;r(TYPES[m.t][0],x+8,y+1,3,8);text(m.n+(m.sup?'  · SUPER':m.k==='b'?'  · BONUS':'')+(m.l?'  · '+m.l+' LIGHT':'')+(have?'':'   (LEVEL '+m.lv+')'),x+14,y,1,have?'#fff':'#806878');y+=9;const L=wrapPx(m.d+(m.bd?'  BLOOM: '+m.bd+'.':''),w-24,1).slice(0,2);for(const l of L){text(l,x+14,y,1,have?'#a8a0c0':'#5a5068',null);y+=8}y+=2}
  hints(S.from==='explore'?[['a',G.party.includes(id)?'SEND HOME':'BRING ALONG'],['x','CHANGE KEEPSAKE'],['b','BACK']]:[['b','BACK']],VH-14);return}
 if(S.k==='bag'){const ids=Object.keys(G.bag).filter(k=>G.bag[k]>0);ctext('BAG',8,3,'#ffd94d');panel(VW/2-150,30,300,VH-60,'#1d1530');if(!ids.length)ctext('Empty. The Nursery in town sells lunch now.',60,2,'#c8c0e0');
  ids.forEach((id,i)=>{const y=36+i*24;if(i===S.sel)r('rgba(255,217,77,.2)',VW/2-146,y,292,22);text(ITEMS[id].n+'  ×'+G.bag[id],VW/2-140,y+2,2,'#fff');text(ITEMS[id].d,VW/2-140,y+13,1,'#a8a0c0',null)});
  ctext('KEEPSAKES: '+(G.keeps.map(k=>KEEPS[k].n).join(', ')||'none yet'),VH-42,1,'#f0c95a');hints([['a','USE ON WHOEVER IS MOST HURT'],['b','BACK']],VH-14);return}
 if(S.k==='journal'){ctext('JOURNAL',8,3,'#ffd94d');const w=Math.min(440,VW-16),x=VW/2-w/2;panel(x,28,w,VH-52,'#1d1530');let y=34;for(const q of QUESTS){if(!q.show())continue;text(q.n,x+8,y,2,'#ffd94d');y+=13;let shown=0;for(const s of q.steps){const d=s.done();if(!q.side&&!d&&shown)break;if(!d)shown++;for(const l of wrapPx((d?'✓ ':'• ')+pickLine(s.t),w-24,1)){if(y<VH-34)text(l,x+14,y,1,d?'#7dff8a':'#f8f0d8',null);y+=9}}y+=5}hints([['b','BACK']],VH-14)}}

/* ---------- HUD while walking ---------- */
function exploreHUD(){const c=curStep();
 if(c){const L=wrapPx(pickLine(c.s.t),Math.min(250,VW*.5),1);r('rgba(7,5,14,.6)',6,6,Math.min(258,VW*.5+8),13+L.length*9);text(c.q.n,10,8,1,'#ffd94d');L.forEach((l,i)=>text(l,10,18+i*9,1,'#f8f0d8',null))}
 rtext(G.shek+' ₪',VW-8,8,2,'#f0c95a');
 PA.forEach((a,i)=>{const s=G.roster[a.hero],st=heroStats(a.hero),y=VH-14-(PA.length-1-i)*15;r('rgba(7,5,14,.6)',6,y-2,96,13);r(HEROES[a.hero].col,6,y-2,3,13);text((i===LEAD?'▶ ':'')+a.name,12,y-1,1,i===LEAD?'#fff':'#c8c0e0',null);bar(60,y+6,38,3,s.hp/st.mhp,'#58d078');for(let k=0;k<st.mlight;k++)r(k<s.light?'#ffd94d':'#3a3350',60+k*5,y,4,3)});
 for(const l of AREA.labels||[]){if(Math.hypot(l[1]-CAM.tx,l[3]-CAM.tz)>240)continue;const q=project(l[1],l[2],l[3]);if(q)ctext(l[0],q.y,1,'#fff6b8',undefined,q.x)}
 const mk=markerPos();if(mk){const q=project(mk.x,30+Math.sin(TIME*3)*3,mk.z);if(q&&q.x>0&&q.x<VW&&q.y>0&&q.y<VH){ctext('▼',q.y,3,'#ffd94d',undefined,q.x)}else if(q||true){const L=PA[LEAD],a=Math.atan2(mk.x-L.x,mk.z-L.z)-CAM.yaw,ex=VW/2+Math.sin(a)*(VW/2-26),ey=VH/2-Math.cos(a)*(VH/2-40);ctext('◆',clamp(ey,30,VH-40),3,'#ffd94d',undefined,clamp(ex,16,VW-16))}}
 if(NEAR){const q=project(NEAR.x,NEAR.h+10,NEAR.z);if(q){const w=tw(NEAR.label,2)+18;let x=clamp(q.x-w/2,4,VW-w-4);if(NEAR.name)ctext(NEAR.name,q.y-12,1,'#fff',undefined,x+w/2);r('rgba(7,5,14,.75)',x-3,q.y-2,w+6,13);const gw=glyph('a',x,q.y);text(NEAR.label,x+gw,q.y-.5,2,'#fff')}}
 if(SEATS.length<2)hints([['lb','/'],['rb','LEADER'],['back','VIEW'],['start','MENU']],VH-12,VW-(LASTDEV==='kb'?196:150))}
function overlays(dt){if(BANNER){BANNER.t-=dt;if(BANNER.t>0&&MODE!=='pause'&&MODE!=='combat'){hx.globalAlpha=Math.min(1,BANNER.t);logoText(BANNER.s,VW/2,52,22);hx.globalAlpha=1}else BANNER=null}
 if(TOAST){TOAST.t-=dt;if(TOAST.t>0){const w=tw(TOAST.s,2)+20,y=MODE==='combat'?66:MODE==='pause'?VH-30:VH-104;r('rgba(10,6,16,.86)',VW/2-w/2,y,w,16);ctext(TOAST.s,y+3,2,'#a8f080',null)}else TOAST=null}}
function endingDraw(dt){const E=ENDING;E.t+=dt;r('rgba(7,5,14,'+Math.min(.9,E.t*.5)+')',0,0,VW,VH);const top=VH-E.t*16;E.L.forEach((l,i)=>{const y=top+i*22;if(y<-20||y>VH)return;const big=/^[A-Z0-9 .,·]+$/.test(l)&&l.length<34;const L=wrapPx(l,VW-60,big?3:2);L.forEach((ll,k)=>ctext(ll,y+k*13,big?3:2,big?'#ffd94d':'#f8f0d8'))});
 const done=top+E.L.length*22<VH*.45;if(done){hints([['a','BACK TO THE TITLE']],VH-14);if(seatIn(0).ap){goTitle()}}else if(seatIn(0).ap)E.t+=1.2}

/* ---------- touch: a plain on-screen pad, only once a finger shows up ---------- */
function touchInit(){const pad=document.getElementById('pad');if(!pad)return;const zone=document.getElementById('stickzone'),nub=document.getElementById('nub');let sid=null,ox=0,oy=0;
 const on=()=>{if(!TOUCHUI){TOUCHUI=true;document.body.classList.add('touch')}audioWake()};window.addEventListener('touchstart',on,{passive:true});
 zone.addEventListener('touchstart',e=>{const t=e.changedTouches[0];sid=t.identifier;ox=t.clientX;oy=t.clientY;e.preventDefault()},{passive:false});
 zone.addEventListener('touchmove',e=>{for(const t of e.changedTouches)if(t.identifier===sid){const dx=(t.clientX-ox)/44,dy=(t.clientY-oy)/44,m=Math.hypot(dx,dy)||1,k=m>1?1/m:1;TOUCH.x=dx*k;TOUCH.y=dy*k;nub.style.transform='translate('+TOUCH.x*26+'px,'+TOUCH.y*26+'px)'}e.preventDefault()},{passive:false});
 const up=e=>{for(const t of e.changedTouches)if(t.identifier===sid){sid=null;TOUCH.x=TOUCH.y=0;nub.style.transform=''}};zone.addEventListener('touchend',up);zone.addEventListener('touchcancel',up);
 pad.querySelectorAll('.tb').forEach(b=>{const k=b.dataset.b;b.addEventListener('touchstart',e=>{TOUCH.b[k]=true;TTAP.add(k);b.classList.add('on');e.preventDefault()},{passive:false});const off=e=>{TOUCH.b[k]=false;b.classList.remove('on')};b.addEventListener('touchend',off);b.addEventListener('touchcancel',off)})}

/* ---------- main loop ---------- */
let lastT=0;
function frame(now){const dt=Math.min(.05,(now-lastT)/1000||0);lastT=now;TIME+=dt;pollInput(dt);noteDev();
 try{
  for(let n=window.__speed||1;n>0;n--){
  if(MODE==='title')titleUpdate(dt);else if(MODE==='explore'){G.t+=dt;exploreUpdate(dt)}else if(MODE==='dialog')dlgUpdate(dt);else if(MODE==='combat')combatUpdate(dt);else if(MODE==='pause')pauseUpdate(dt);
  else if(MODE==='ending'){for(const a of PA)animActor(a,dt)}
  fxUpdate(dt);if(n>1){for(const d of DEVICES)for(const b of BTNS)IN[d][b+'p']=false}}
  if(AREA){drawWorld(TIME);if(CB&&MODE!=='title')combatDraw3D(TIME);
   if(MODE==='explore'||MODE==='dialog'){const mk=markerPos();if(mk&&!CB){sprite(mk.x,22+Math.sin(TIME*3)*3,mk.z,9,hex('#ffd94d'),.9,true);drawRing(mk.x,mk.z,9+Math.sin(TIME*3)*1.5,'#ffd94d',.7)}
    if(SEATS.length>1)PA.forEach((a,i)=>{if(i<SEATS.length)drawRing(a.x,a.z,a.r+2,SEATCOL[i],.8)});else if(PA[LEAD])drawRing(PA[LEAD].x,PA[LEAD].z,PA[LEAD].r+2,'#ffd94d',.5)}
   frameEnd()}
  hx.setTransform(hudS,0,0,hudS,0,0);hx.clearRect(0,0,VW,VH);
  if(MODE==='title')titleDraw();
  else{if(CB)combatHUD(TIME);else if(MODE==='explore')exploreHUD();floatsDraw();if(MODE==='dialog'&&DLG)dlgDraw();if(MODE==='pause')pauseDraw();if(MODE==='ending')endingDraw(dt)}
  overlays(dt);
 }catch(e){console.error(e);window.__err=String(e&&e.stack||e)}
 requestAnimationFrame(frame)}
function boot(){if(!gl){document.getElementById('nogl').hidden=false;return}layout();glInit();buildMeshes();buildStoryMeshes();touchInit();profLoad();goTitle();requestAnimationFrame(t=>{lastT=t;requestAnimationFrame(frame)})}
window.SEEP={get G(){return G},get CB(){return CB},get MODE(){return MODE},get PA(){return PA},get DLG(){return DLG},get SCR(){return SCR},get AREA(){return AREA},IN,startFight,enterArea,runTalk,setF,recruit,restAll};
boot();
