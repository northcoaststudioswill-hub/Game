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

/* ---------- options, controls, map: shared by the title and the pause menu ---------- */
function toggleFull(){try{const d=document;if(d.fullscreenElement||d.webkitFullscreenElement)(d.exitFullscreen||d.webkitExitFullscreen).call(d);else{const e=d.documentElement;(e.requestFullscreen||e.webkitRequestFullscreen).call(e)}}catch(e){toast('THIS BROWSER WILL NOT GO FULL SCREEN FROM HERE.',2)}}
const OPTROWS=[{k:'sfx',n:'SOUND',min:0,max:10},{k:'mus',n:'MUSIC',min:0,max:10},
 {k:'diff',n:'DIFFICULTY',v:['PORCH (GENTLE)','KEEPER (NORMAL)','SLOPCORE (HARD)'],d:'How much the slop can take and how hard it hits. Applies from the next fight.'},
 {k:'cam',n:'CAMERA',v:['ISOMETRIC','THIRD PERSON'],d:'VIEW or R3 swaps this any time.'},{k:'camSpd',n:'CAMERA SPEED',min:1,max:10},{k:'invX',n:'CAMERA TURN',v:['NORMAL','INVERTED']},{k:'invY',n:'CAMERA ZOOM',v:['NORMAL','INVERTED']},
 {k:'txt',n:'TEXT SPEED',v:['SLOW','NORMAL','FAST','INSTANT']},{k:'bspd',n:'BATTLE SPEED',v:['1×','1.5×','2×']},
 {k:'endTurn',n:'END TURN (Y)',v:['ASK IF ACTION UNUSED','HOLD Y','ONE PRESS']},{k:'autoEnd',n:'AUTO END TURN',v:['OFF','WHEN ACTION AND BONUS ARE SPENT']},
 {k:'hl',n:'NAME TAGS',v:['ONLY WHEN RT IS HELD','NEARBY, ALWAYS'],d:'Names over people and things you can use.'},
 {k:'ui',n:'TEXT AND HUD SIZE',v:['100%','112%','125%']},{k:'rumble',n:'RUMBLE',v:['OFF','ON']},{k:'shake',n:'SCREEN SHAKE',v:['OFF','ON']},
 {k:'swapAB',n:'FACE BUTTONS',v:['XBOX (A CONFIRMS)','SWAPPED (B SPOT CONFIRMS)']},
 {k:'tSize',n:'TOUCH BUTTON SIZE',v:['SMALL','MEDIUM','LARGE']},{k:'tAlpha',n:'TOUCH BUTTON OPACITY',min:1,max:10},
 {n:'FULL SCREEN',go:toggleFull},{n:'VIEW CONTROLS',go:'ctl'}];
function optApply(){CAM.style=OPT.cam?'tp':'iso';layout();optSave()}
function optUpdate(S,i){const n=OPTROWS.length,R0=OPTROWS[S.sel];if(i.u){S.sel=(S.sel+n-1)%n;SFX.sel()}if(i.dn){S.sel=(S.sel+1)%n;SFX.sel()}
 if(R0.go){if(i.ap){SFX.ok();if(typeof R0.go==='string')return R0.go;R0.go()}}
 else{const d=i.l?-1:(i.r||i.ap)?1:0;if(d){const lo=R0.v?0:R0.min,hi=R0.v?R0.v.length-1:R0.max;let v=OPT[R0.k]+d;if(R0.v||i.ap){if(v>hi)v=lo;if(v<lo)v=hi}OPT[R0.k]=clamp(v,lo,hi);SFX.sel();optApply()}}
 if(i.bp)return'back';return null}
function optDraw(S){ctext('OPTIONS',8,3,'#ffd94d');const w=Math.min(400,VW-16),x=VW/2-w/2,rows=Math.floor((VH-78)/15),first=clamp(S.sel-(rows>>1),0,Math.max(0,OPTROWS.length-rows));panel(x,28,w,rows*15+8,'#1d1530','#ffd94d');
 OPTROWS.slice(first,first+rows).forEach((R0,k)=>{const i=k+first,y=33+k*15,sel=i===S.sel;if(sel)r('rgba(255,217,77,.18)',x+3,y-1,w-6,14);text(R0.n,x+10,y+1,2,sel?'#fff':'#c8c0e0');
  if(R0.go)return;const v=OPT[R0.k];if(R0.v)rtext((sel?'◀ ':'')+R0.v[v]+(sel?' ▶':''),x+w-10,y+2,1,sel?'#ffd94d':'#a8a0c0');else{const bw=80,bx=x+w-10-bw-(sel?10:0);bar(bx,y+4,bw,5,(v-R0.min)/(R0.max-R0.min),'#ffd94d');rtext(''+v,bx-6,y+2,1,'#a8a0c0');if(sel){text('◀',bx-22-tw(''+v,1),y+2,1,'#ffd94d');text('▶',bx+bw+3,y+2,1,'#ffd94d')}}});
 if(first>0)ctext('▲',22,1,'#ffd94d');if(first+rows<OPTROWS.length)ctext('▼',rows*15+35,1,'#ffd94d');
 const d=OPTROWS[S.sel].d;if(d)ctext(d,VH-27,1,'#c8c0e0');hints([['a','CHANGE'],['b','BACK']],VH-14)}
const CTL=[['ANYWHERE',[['LEFT STICK','Walk. Point the wheels.'],['RIGHT STICK','Turn the camera. Up and down zooms.'],['VIEW or R3','Isometric ⇄ third person.'],['L3','Put the camera back.'],['START','Pause: party, bag, journal, map, options.']]],
 ['ON THE STREET',[['A','Talk, use, enter.'],['LB / RB','Change who leads (D-pad ◀ ▶ too).'],['LT','QUICK WHEEL: party, bag, pate, camera, journal, map.'],['RT (hold)','Name tags on everyone and everything.'],['D-PAD ▲','Feed a pate to whoever is most hurt.'],['D-PAD ▼','Open the journal.']]],
 ['IN A FIGHT',[['LEFT STICK','Spend GROUND to walk. Aim.'],['A','Aim the move, then send it.'],['B','Back out.'],['X','REPLANT the front sprout (once a turn).'],['Y','End the turn (see OPTIONS).'],['LB / RB','Pick a move. Next target while aiming.'],['RT','MOVE WHEEL: hold, point, let go. Or tap, then A.'],['LT','LOOK: read any keeper or slop thing.'],['D-PAD ▲ ▼','Zoom.']]],
 ['KEYBOARD',[['WASD / ARROWS','Walk / camera.'],['SPACE · ESC','A · B'],['F · R','X · Y'],['Q · E','LB · RB'],['Z · C','LT · RT'],['V · G · X','VIEW · R3 · L3'],['I J K L','D-pad'],['P','START']]]];
function ctlDraw(S){ctext('CONTROLS  '+(S.p+1)+' / 2',8,3,'#ffd94d');const w=Math.min(480,VW-16),x=VW/2-w/2,cw=w/2;panel(x,28,w,VH-52,'#1d1530','#ffd94d');
 CTL.slice(S.p*2,S.p*2+2).forEach((c,ci)=>{const cx=x+ci*cw+10;text(c[0],cx,34,2,'#ffd94d');let y=50;for(const[k,d]of c[1]){text(k,cx,y,1,'#fff');y+=9;for(const l of wrapPx(d,cw-24,1)){text(l,cx+6,y,1,'#a8a0c0',null);y+=8}y+=4}});
 hints([['a','NEXT PAGE'],['b','BACK']],VH-14)}
function mapDraw(){ctext('MAP',8,3,'#ffd94d');const w=Math.min(460,VW-16),x=VW/2-w/2,h=VH-52;panel(x,28,w,h,'#0f1a18','#58d078');const P=id=>{const n=MAPN[id];return[x+w*n[0],28+h*n[1]]};
 const seen=G.seen||{};for(const[a,b]of MAPL){if(!seen[a]&&!seen[b])continue;const p=P(a),q=P(b);hx.strokeStyle=seen[a]&&seen[b]?'#c8b088':'#4a4438';hx.lineWidth=2;hx.setLineDash(seen[a]&&seen[b]?[]:[3,3]);hx.beginPath();hx.moveTo(p[0],p[1]);hx.lineTo(q[0],q[1]);hx.stroke()}hx.setLineDash([]);
 const c=curStep(),goal=c&&c.s.at&&c.s.at[0];
 for(const id in MAPN){const n=MAPN[id],p=P(id),know=seen[id],adj=MAPL.some(l=>(l[0]===id&&seen[l[1]])||(l[1]===id&&seen[l[0]]));if(!know&&!adj)continue;const here=id===G.area;
  r('#0c0814',p[0]-7,p[1]-7,14,14);r(know?n[3]:'#3a3350',p[0]-6,p[1]-6,12,12);if(here&&(TIME*2)%2<1.3){hx.strokeStyle='#fff';hx.lineWidth=1.5;hx.strokeRect(p[0]-9,p[1]-9,18,18)}
  if(id===goal)ctext('◆',p[1]-22,2,'#ffd94d',undefined,p[0]);ctext(know?n[2]:'? ? ?',p[1]+8,1,here?'#fff':know?'#c8c0e0':'#806878',undefined,p[0])}
 ctext('◆ NEXT STEP      □ YOU ARE HERE      - - - NOT WALKED YET',VH-34,1,'#a8a0c0');hints([['b','BACK']],VH-14)}

/* ---------- title and main menu ---------- */
function goTitle(){CB=null;DLG=null;ENDING=null;SEATS=[];G=newRun('will');G.flags.won_bed=1;enterArea('hearth',0,0,true);PA=[heroActor('will',-14,104),heroActor('erin',2,108),heroActor('louie',16,100)];PA[0].face=.4;PA[1].face=-.3;PA[2].face=0;MODE='title';SCR={k:'title',sel:0,t:0};musKey='title'}
const HOWTO=[['SEE ONE, SEND ONE','Nothing in this game is rolled. Everyone carries a ROW of sprouts and you can always SEE the one at the front.','Whatever you do next SENDS that sprout. Same type as the move, or a LUCKY: it BLOOMS (half again as strong, plus the move\'s bloom line).','A SLOP sprout FLOPS (half strength, nothing extra) and is gone. Anything else is a clean hit. The number you see while aiming is the number that happens.','X replants the front sprout to the back, once a turn. Three blooms fill your GLOW for a SUPER.'],
 ['A FIGHT','On your turn you get GROUND to walk (left stick), one ACTION, one BONUS, and LIGHT for the bigger moves.','LB/RB pick a move, or hold RT for the MOVE WHEEL. A aims it: single targets, circles, lines and cones. A again sends it. B backs out. Y ends the turn. LT lets you LOOK at anything.','Things stay on the ground: FIRE burns, WATER soaks (soaked things take half again from ZIP), SLOP stuffs slop sprouts into your row, GARDEN heals.','Hit a thing in the back for a quarter more. Shove things into each other. A slop thing at a third of its health can be SHOWN THE LIGHT by Erin.'],
 ['A HAND IN A FIGHT','OPTIONS > AUTO TEAMMATES lets the game play your fights for you. MY TEAMMATES: you play the one you lead and the game plays the rest. EVERYONE: sit back and watch.','Any turn, open the MOVE WHEEL and pick AUTO THIS TURN to hand just that turn over.','On a turn the game is playing, B takes it back.','On the couch, each of you keeps the one you lead.'],
 ['THE STREET','LEFT STICK walks. A talks and uses. RIGHT STICK turns and zooms the camera. VIEW or R3 swaps ISOMETRIC and THIRD PERSON, any time.','LB/RB change who leads. LT opens the QUICK WHEEL. Hold RT to see every name. START is the pause menu: PARTY, BAG, JOURNAL, MAP, OPTIONS.','In talk, some choices ask you to SEND sprouts. You see the price first. Sent sprouts are out of your rows until you REST at the Great Lantern.','Resting heals everyone. The gold marker is always the next step of the story.'],
 ['THE COUCH','Up to four can play. Each presses A to join, picks account 1 to 4, and readies up. The first to join hosts the story.','Everyone walks their own party member, talks to who they like and starts what they like. Wander apart and the screen SPLITS; meet up and it joins. LB/RB swap to a free party member. VIEW changes your own camera.','A talk belongs to whoever started it: it plays on their part of the screen and the rest of you carry on, or press Y to LISTEN IN. Story scenes are for everyone.'],
 ['THE COUCH, TWO','START opens your own menu in your own half of the screen; the others keep playing. A door asks the others first: A to go together, B for not yet. In a fight each of you plays your own people.','Y drops a PING everyone can see. Hold X to CATCH UP: you and your own people walk straight over to the nearest other player. Arrows at the edge of your half point to the others.','PAUSE > WHO PLAYS WHOM splits the party between you. A new controller can HOLD START to join at any time; hold VIEW to leave. Progress saves in the host\'s account at every door, fight and rest.','On a phone the whole pad is on the glass: drag the picture to turn the camera, pinch to zoom. Keyboard keys are on the CONTROLS page.'],
 ['THE COUCH, APART','You do not have to wait for each other. Two of you can talk to two different people at the same time, each in your own half.','A fight takes only the players near it. Anyone too far away keeps exploring in a small window and can walk over and press A to JOIN THE FIGHT.','At a door, B means GO IN ALONE: you go inside on your own while the others stay out. Walk back out, or let them follow you in, and you are together again.','If a talk needs everybody, whoever is off alone is brought back for it.']];
function titleUpdate(dt){const S=SCR;S.t+=dt;const d=anyDev('ap')||anyDev('startp'),inp=d?IN[d]:null;let any=NOIN;for(const k of DEVICES){const s=IN[k];if(s.u||s.dn||s.l||s.r||s.ap||s.bp)any=s}
 CAM.yaw+=dt*.07;CAM.zoom=1.05;camUpdate(dt,{x:0,z:84},null);for(const a of PA.concat(NPCS))animActor(a,dt);
 if(S.k==='title'){if(S.t>.4&&d){SFX.ok();SCR={k:'menu',sel:0,t:0}}return}
 if(S.k==='opt'){const q=optUpdate(S,any);if(q==='back')SCR={k:'menu',sel:3,t:0};else if(q==='ctl')SCR={k:'ctl',p:0,t:0};return}
 if(S.k==='ctl'){if(any.ap||any.r||any.l){S.p=1-S.p;SFX.sel()}if(any.bp)SCR={k:'menu',sel:4,t:0};return}
 if(S.k==='menu'){const items=5;if(any.u){S.sel=(S.sel+items-1)%items;SFX.sel()}if(any.dn){S.sel=(S.sel+1)%items;SFX.sel()}
  if(any.ap&&S.t>.2){SFX.ok();if(S.sel===0)SCR={k:'lobby',t:0,slots:[0,1,2,3].map(()=>({dev:null}))};else if(S.sel===1)SCR={k:'how',p:0,t:0,back:'menu'};else if(S.sel===2)SCR={k:'cast',i:0,t:0};else if(S.sel===3)SCR={k:'opt',sel:0,t:0};else SCR={k:'ctl',p:0,t:0}}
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
 if(host.pick==='CONTINUE'&&P.save){G=JSON.parse(JSON.stringify(P.save));MODE='explore';if(G.flags.ended){delete G.flags.ended;delete G.flags.t_third;delete G.flags.won_third;G.area='hearth';G.px=0;G.pz=110}enterArea(G.area,G.px,G.pz)}
 else{newRun(host.pick==='NEW STORY: ERIN'?'erin':'will');MODE='explore';enterArea('home')}}
function titleDraw(){const S=SCR;
 if(S.k==='title'||S.k==='menu'){logoText('THE SEEP',VW/2,34,54);ctext('A POCKET LANTERN STORY',92,3,'#f8f0d8');ctext('Day 101 on Hearthside Street. The slop is coming back through the wall.',110,2,'#c8c0e0')}
 if(S.k==='title'){if((TIME*2)%2<1.4){const kb=LASTDEV==='kb';ctext(TOUCHUI&&LASTDEV==='touch'?'TAP TO START':kb?'PRESS SPACE':'PRESS A',VH-56,4,'#ffd94d')}ctext(TOUCHUI?'Tap A. A controller or keyboard works too.':'Built for an Xbox controller. Keyboard works too.  No sound? Click the page once.',VH-22,1,'#c8c0e0');ctext('NORTH COAST STUDIOS',VH-12,1,'#806878');return}
 if(S.k==='menu'){const it=['PLAY','HOW TO PLAY','THE CAST','OPTIONS','CONTROLS'];panel(VW/2-80,132,160,it.length*20+12,'#1d1530','#ffd94d');it.forEach((s,i)=>{if(i===S.sel)r('rgba(255,217,77,.18)',VW/2-76,137+i*20,152,18);ctext(s,140+i*20,3,i===S.sel?'#fff':'#c8c0e0')});hints([['a','CHOOSE'],['b','BACK']],VH-14);return}
 if(S.k==='how'){howDraw(S.p);return}
 if(S.k==='opt'){r('rgba(7,5,14,.72)',0,0,VW,VH);optDraw(S);return}if(S.k==='ctl'){r('rgba(7,5,14,.72)',0,0,VW,VH);ctlDraw(S);return}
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
let PAUSE=null;const PTOP=[['RESUME','resume'],['PARTY','party'],['BAG','bag'],['JOURNAL','journal'],['MAP','map'],['OPTIONS','opt'],['CONTROLS','ctl'],['HOW TO PLAY','how'],['SAVE AND QUIT TO TITLE','quit']];
function openPause(){PAUSE={k:'top',sel:0,from:MODE};MODE='pause';SFX.sel()}
function pauseUpdate(dt){const S=PAUSE;let i=NOIN;for(const s of SEATS){const q=IN[s.dev];if(q.u||q.dn||q.l||q.r||q.ap||q.bp||q.xp||q.yp||q.startp||q.lbp||q.rbp)i=q}
 const close=()=>{MODE=S.from;PAUSE=null;if(MODE==='explore')syncParty()};
 if(S.k==='top'){const n=PTOP.length;if(i.u){S.sel=(S.sel+n-1)%n;SFX.sel()}if(i.dn){S.sel=(S.sel+1)%n;SFX.sel()}if(i.bp||i.startp){close();return}
  if(i.ap){SFX.ok();const k=PTOP[S.sel][1];if(k==='resume')close();else if(k==='quit'){if(S.from==='explore')saveRun();PAUSE=null;goTitle()}else PAUSE={k,sel:0,p:0,from:S.from}}return}
 if(S.k==='opt'){const q=optUpdate(S,i);if(q==='back')PAUSE={k:'top',sel:5,from:S.from};else if(q==='ctl')PAUSE={k:'ctl',p:0,from:S.from};return}
 if(S.k==='ctl'){if(i.ap||i.r||i.l){S.p=1-S.p;SFX.sel()}if(i.bp)PAUSE={k:'top',sel:6,from:S.from};return}
 const back=()=>{PAUSE={k:'top',sel:Math.max(0,PTOP.findIndex(p=>p[1]===S.k)),from:S.from}};
 if(S.k==='party'){const ids=castIds();if(i.u){S.sel=(S.sel+ids.length-1)%ids.length;SFX.sel()}if(i.dn){S.sel=(S.sel+1)%ids.length;SFX.sel()}if(i.bp){back();return}const id=ids[S.sel];
  if(i.ap){if(CUT[id]){toast(HEROES[id].n+' HAS A JOB: '+CUT[id].role+'. SHOWS UP FOR: '+CUT[id].fights.map(f=>FIGHTS[f]?FIGHTS[f].name:f).filter((v,k,r)=>r.indexOf(v)===k).join(', ')+'.',4);SFX.no()}else if(S.from!=='explore'){toast('NOT IN THE MIDDLE OF A FIGHT.',1.4);SFX.no()}else if(G.party.includes(id)){if(id===G.hero||G.party.length<2){toast(id===G.hero?'THIS IS '+HEROES[id].n+"'S STORY.":'SOMEBODY HAS TO GO.',1.4);SFX.no()}else{G.party.splice(G.party.indexOf(id),1);SFX.sel()}}else if(G.party.length>=4){toast('FOUR AT A TIME. SEND SOMEBODY HOME FIRST.',1.6);SFX.no()}else{G.party.push(id);SFX.ok()}}
  if(i.xp){if(S.from!=='explore'||CUT[id]){SFX.no();return}const free=G.keeps.filter(k=>!Object.keys(G.roster).some(o=>o!==id&&G.roster[o].keep===k)),cur=free.indexOf(G.roster[id].keep),nx=cur+1>=free.length?null:free[cur+1];G.roster[id].keep=nx;const h=heroStats(id);G.roster[id].hp=Math.min(G.roster[id].hp,h.mhp);G.roster[id].light=Math.min(G.roster[id].light,h.mlight);SFX.sel()}return}
 if(S.k==='bag'){const ids=Object.keys(G.bag).filter(k=>G.bag[k]>0);if(i.u&&ids.length){S.sel=(S.sel+ids.length-1)%ids.length;SFX.sel()}if(i.dn&&ids.length){S.sel=(S.sel+1)%ids.length;SFX.sel()}if(i.bp){back();return}
  if(i.ap&&ids.length){const id=ids[S.sel],I=ITEMS[id];if(S.from!=='explore'||!I.heal){toast(I.heal?'IN A FIGHT, USE IT FROM THE MOVE BAR.':'THAT ONE IS FOR FIGHTS.',1.6);SFX.no()}else{const t=G.party.map(p=>[p,G.roster[p].hp/heroStats(p).mhp]).sort((a,b)=>a[1]-b[1])[0];if(t[1]>=1){toast('NOBODY IS HURT.',1.2);SFX.no()}else{G.bag[id]--;G.roster[t[0]].hp=Math.min(heroStats(t[0]).mhp,G.roster[t[0]].hp+I.heal);toast(HEROES[t[0]].n+' FEELS BETTER.',1.4);SFX.heal();S.sel=0}}}return}
 if(S.k==='how'){if(i.r||i.ap){S.p=Math.min(HOWTO.length-1,S.p+1);SFX.sel()}if(i.l){S.p=Math.max(0,S.p-1);SFX.sel()}if(i.bp)back();return}
 if(i.bp||i.ap)back()}
function pauseDraw(){const S=PAUSE;r('rgba(7,5,14,.78)',0,0,VW,VH);
 if(S.k==='top'){const it=PTOP.map(p=>p[0]),rh=Math.min(20,(VH-110)/it.length);ctext(S.mine?'MENU':'PAUSED',20,4,'#ffd94d');panel(VW/2-100,50,200,it.length*rh+10,'#1d1530','#ffd94d');
  it.forEach((s,i)=>{if(i===S.sel)r('rgba(255,217,77,.18)',VW/2-96,54+i*rh,192,rh-2);ctext(s,56+i*rh+(rh-18)/2,rh<17?2:3,i===S.sel?'#fff':'#c8c0e0')});ctext(G.shek+' SHEKELS  ·  '+G.shown+' SHOWN THE LIGHT',VH-40,1,'#c8c0e0');hints([['a','CHOOSE'],['b','BACK']],VH-14);return}
 if(S.k==='opt'){optDraw(S);return}if(S.k==='ctl'){ctlDraw(S);return}if(S.k==='map'){mapDraw();return}
 if(S.k==='how'){howDraw(S.p);return}
 if(S.k==='party'){const ids=castIds(),id=ids[S.sel],H=HEROES[id],st=heroStats(id),R0=G.roster[id],lw=VW<360?92:118,fit=(t,w)=>{if(tw(t,1)<=w)return t;while(t.length>1&&tw(t+'…',1)>w)t=t.slice(0,-1);return t+'…'};ctext('PARTY',8,3,'#ffd94d');panel(8,28,lw,VH-52,'#1d1530');
  const first=clamp(S.sel-8,0,Math.max(0,ids.length-13));ids.slice(first,first+13).forEach((p,k)=>{const i=k+first,y=32+k*18,inP=G.party.indexOf(p);if(i===S.sel)r('rgba(255,217,77,.2)',10,y,lw-4,17);r(HEROES[p].col,12,y+2,3,13);text(HEROES[p].n,19,y+2,2,inP>=0?'#fff':CUT[p]?'#6a5a48':'#806878');text(CUT[p]?CUT[p].job:'LV '+G.roster[p].lv,19,y+11,1,CUT[p]?'#b89a58':'#a8a0c0',null);if(inP>=0)rtext(''+(inP+1),lw+2,y+3,2,'#7dff8a')});
  const x=lw+16,w=VW-x-8;panel(x,28,w,VH-52,'#1d1530',H.col);text(H.n,x+8,32,4,'#fff');text(fit((CUT[id]?'ON THE STREET: '+CUT[id].role:H.cls)+'  ·  LV '+R0.lv+(R0.lv<10&&!portrait?'  ·  '+(XPLV[R0.lv]-R0.xp)+' XP TO NEXT':''),w-14),x+8,54,1,'#ffd94d');
  text(fit('HEALTH '+R0.hp+'/'+st.mhp+'   LIGHT '+R0.light+'/'+st.mlight+'   GROUND '+st.mv,w-14),x+8,65,1,'#c8c0e0');text('ROW',x+8,79,1,'#c8c0e0');const live=liveRow(id);st.row.forEach((t,i)=>sproutIcon(t,x+34+i*13,84,5,i>=live.length));if(R0.wilt.length)text(R0.wilt.length+' SENT (REST TO GET THEM BACK)',x+34+st.row.length*13+4,80,1,'#b048e0');
  text(fit('WEARS: '+(R0.keep?KEEPS[R0.keep].n+'  ('+KEEPS[R0.keep].d+')':'NOTHING'+(G.keeps.length?'':'  (NO KEEPSAKES FOUND YET)')),w-14),x+8,95,1,'#f0c95a');
  let y=108;for(const mid of H.moves){const m=M[mid],have=m.lv<=R0.lv;if(y>VH-44)break;r(TYPES[m.t][0],x+8,y+1,3,8);text(fit(m.n+(m.sup?'  · SUPER':m.k==='b'?'  · BONUS':'')+(m.l?'  · '+m.l+' LIGHT':'')+(have?'':'   (LEVEL '+m.lv+')'),w-22),x+14,y,1,have?'#fff':'#806878');y+=9;const L=wrapPx(m.d+(m.bd?'  BLOOM: '+m.bd+'.':''),w-24,1).slice(0,2);for(const l of L){text(l,x+14,y,1,have?'#a8a0c0':'#5a5068',null);y+=8}y+=2}
  hints(S.from==='explore'?[['a',G.party.includes(id)?'SEND HOME':'BRING ALONG'],['x','CHANGE KEEPSAKE'],['b','BACK']]:[['b','BACK']],VH-14);return}
 if(S.k==='bag'){const ids=Object.keys(G.bag).filter(k=>G.bag[k]>0);const bw=Math.min(300,VW-12);ctext('BAG',8,3,'#ffd94d');panel(VW/2-bw/2,30,bw,VH-60,'#1d1530');if(!ids.length)ctext('Empty. The Nursery in town sells lunch now.',60,2,'#c8c0e0');
  ids.forEach((id,i)=>{const y=36+i*24;if(i===S.sel)r('rgba(255,217,77,.2)',VW/2-bw/2+4,y,bw-8,22);text(ITEMS[id].n+'  ×'+G.bag[id],VW/2-bw/2+10,y+2,2,'#fff');text(wrapPx(ITEMS[id].d,bw-20,1)[0],VW/2-bw/2+10,y+13,1,'#a8a0c0',null)});
  ctext('KEEPSAKES: '+(G.keeps.map(k=>KEEPS[k].n).join(', ')||'none yet'),VH-42,1,'#f0c95a');hints([['a','USE ON WHOEVER IS MOST HURT'],['b','BACK']],VH-14);return}
 if(S.k==='journal'){ctext('JOURNAL',8,3,'#ffd94d');const w=Math.min(440,VW-16),x=VW/2-w/2;panel(x,28,w,VH-52,'#1d1530');let y=34;for(const q of QUESTS){if(!q.show())continue;text(q.n,x+8,y,2,'#ffd94d');y+=13;let shown=0;for(const s of q.steps){const d=s.done();if(!q.side&&!d&&shown)break;if(!d)shown++;for(const l of wrapPx((d?'✓ ':'• ')+pickLine(s.t),w-24,1)){if(y<VH-34)text(l,x+14,y,1,d?'#7dff8a':'#f8f0d8',null);y+=9}}y+=5}hints([['b','BACK']],VH-14)}}

/* ---------- HUD while walking ---------- */
function exploreHUD(){const c=curStep(),SP=splitOn();
 if(c&&!SP){const L=wrapPx(pickLine(c.s.t),Math.min(250,VW*.5),1);r('rgba(7,5,14,.6)',6,6,Math.min(258,VW*.5+8),13+L.length*9);text(c.q.n,10,8,1,'#ffd94d');L.forEach((l,i)=>text(l,10,18+i*9,1,'#f8f0d8',null))}
 if(!SP)rtext(G.shek+' ₪',VW-8-HT,8,2,'#f0c95a');const T=HL>0;
 if(!SP)PA.forEach((a,i)=>{const s=G.roster[a.hero],st=heroStats(a.hero),y=T?50+i*15:VH-14-(PA.length-1-i)*15;r('rgba(7,5,14,.6)',6,y-2,96,13);r(HEROES[a.hero].col,6,y-2,3,13);if(coopN()>1){const st=CH.slice(0,coopN()).indexOf(i);r(st>=0?SEATCOL[st]:SEATCOL[seatFor(i)],6,y-2,3,13);text((st>=0?'P'+(st+1)+' ':'')+a.name,12,y-1,1,st>=0?'#fff':'#c8c0e0',null)}else text((i===LEAD?'▶ ':'')+a.name,12,y-1,1,i===LEAD?'#fff':'#c8c0e0',null);bar(60,y+6,38,3,s.hp/st.mhp,'#58d078');for(let k=0;k<st.mlight;k++)r(k<s.light?'#ffd94d':'#3a3350',60+k*5,y,4,3)});
 if(splitOn())coopHUD(exploreHUDView);else exploreHUDView(-1);
 if(WHEEL){wheelDraw();return}
 if(SEATS.length<2&&!T)hints([['lt','WHEEL'],['rb','LEADER'],['back','VIEW'],['start','MENU']],VH-12,VW-(LASTDEV==='kb'?190:170))}
/* in split screen every player gets the whole HUD in their own picture: the quest, the money, the places found, and their own people */
function viewChrome(sv){const X0=PV.x,Y0=PV.y,W0=PV.w,H0=PV.h,c=curStep(),cw=Math.min(250,W0*.6);
 if(c){const L=wrapPx(pickLine(c.s.t),cw,1);r('rgba(7,5,14,.6)',X0+6,Y0+6,cw+8,13+L.length*9);text(c.q.n,X0+10,Y0+8,1,'#ffd94d');L.forEach((l,i)=>text(l,X0+10,Y0+18+i*9,1,'#f8f0d8',null))}
 rtext(G.shek+' ₪',X0+W0-8,Y0+8,2,'#f0c95a');const b=seatBody(sv);
 if(typeof POI!=='undefined'&&b){const rg=AREA.id==='world'?regionAt(b.x,b.z):AREA.id,P=POI[rg];if(P)rtext('◈ '+poiCount(rg)+'/'+P.length,X0+W0-8,Y0+22,1,poiCount(rg)===P.length?'#58d078':'#f0c95a')}
 const mine=PA.map((a,i)=>i).filter(i=>ownerOf(i)===sv);mine.forEach((i,k)=>{const a=PA[i],s=G.roster[a.hero],st=heroStats(a.hero),y=Y0+H0-30-(mine.length-1-k)*15,me=CH[sv]===i;
  r('rgba(7,5,14,.6)',X0+6,y-2,96,13);r(SEATCOL[sv],X0+6,y-2,3,13);text((me?'▶ ':'')+a.name,X0+12,y-1,1,me?'#fff':'#c8c0e0',null);bar(X0+60,y+6,38,3,s.hp/st.mhp,'#58d078');for(let q=0;q<st.mlight;q++)r(q<s.light?'#ffd94d':'#3a3350',X0+60+q*5,y,4,3)})}
function exploreHUDView(sv){if(sv>=0&&PV)viewChrome(sv);const Lv=sv<0?PA[LEAD]:seatBody(sv),Nv=sv<0?NEAR:MODE==='dialog'&&(sv===COOPTALK||COOPTALK<0)?null:NEARS[sv],iv=sv<0?seatIn(0):IN[SEATS[sv].dev],X0=PV?PV.x:0,Y0=PV?PV.y:0,W0=PV?PV.w:VW,H0=PV?PV.h:VH;
 for(const l of AREA.labels||[]){if(Math.hypot(l[1]-CAM.tx,l[3]-CAM.tz)>240)continue;const q=project(l[1],l[2],l[3]);if(q&&(PV||!(q.x<150&&q.y>VH-78)&&!(q.x<215&&q.y<34)&&!(q.x>VW-70&&q.y<26)))ctext(l[0],q.y,1,'#fff6b8',undefined,q.x)}
 const mk=markerPos();if(mk){const q=project(mk.x,30+Math.sin(TIME*3)*3,mk.z);if(q&&q.x>X0&&q.x<X0+W0&&q.y>Y0&&q.y<Y0+H0){ctext('▼',q.y,3,'#ffd94d',undefined,q.x)}else if(q||true){const L=Lv,a=Math.atan2(mk.x-L.x,mk.z-L.z)-CAM.yaw,ex=X0+W0/2+Math.sin(a)*(W0/2-26),ey=Y0+H0/2-Math.cos(a)*(H0/2-40);ctext('◆',clamp(ey,Y0+30,Y0+H0-40),3,'#ffd94d',undefined,clamp(ex,X0+16,X0+W0-16))}}
 if(Nv){const q=project(Nv.x,Nv.h+10,Nv.z);if(q){const w=tw(Nv.label,2)+18;let x=clamp(q.x-w/2,X0+4,X0+W0-w-4);if(Nv.name)ctext(Nv.name,q.y-12,1,'#fff',undefined,x+w/2);r('rgba(7,5,14,.75)',x-3,q.y-2,w+6,13);const gw=glyph('a',x,q.y);text(Nv.label,x+gw,q.y-.5,2,'#fff')}}
 const tags=OPT.hl||iv.rt;if(tags&&!Nv||iv.rt){const L=Lv,lim=iv.rt?260:70;for(const n of NPCS){if(!n.talk||dist(n,L)>lim||(Nv&&Nv.x===n.x&&Nv.z===n.z))continue;const q=project(n.x,26*(n.sc||1)+6,n.z);if(q)ctext(n.name,q.y,1,'#fff',undefined,q.x)}
  for(const t of AREA.things||[]){if(t.if&&!t.if())continue;if(Math.hypot(t.x-L.x,t.z-L.z)>lim||(NEAR&&NEAR.x===t.x&&NEAR.z===t.z))continue;const q=project(t.x,(t.h||14)+8,t.z);if(q)ctext(t.name,q.y,1,'#fff6b8',undefined,q.x)}}
 if(typeof GATHER!=='undefined'&&GATHER&&coopN()>1)gatherDraw(sv)}
function overlays(dt){if(SEATS.length>1&&MODE==='dialog'&&DLG&&!CB&&!coopListen()){const l='P'+(CTRL+1)+' IS TALKING',w=tw(l,1)+10;r(SEATCOL[CTRL]||'#444',6,VH-16,w,10);text(l,11,VH-14.5,1,'#fff',null)}
if(BANNER){BANNER.t-=dt;if(BANNER.t>0&&MODE!=='pause'&&MODE!=='combat'){hx.globalAlpha=Math.min(1,BANNER.t);logoText(BANNER.s,VW/2,52,22);hx.globalAlpha=1}else BANNER=null}
 if(TOAST){TOAST.t-=dt;if(TOAST.t>0){const w=tw(TOAST.s,2)+20,y=MODE==='combat'?(CB&&(CB.phase==='won'||CB.phase==='lost')?VH-40:66):MODE==='pause'?VH-30:MODE==='dialog'?(DLG&&DLG.cine?VH*(portrait?.035:.1)+6:8):36;r('rgba(10,6,16,.86)',VW/2-w/2,y,w,16);ctext(TOAST.s,y+3,2,'#a8f080',null)}else TOAST=null}}
function endingDraw(dt){const E=ENDING;E.t+=dt;r('rgba(7,5,14,'+Math.min(.9,E.t*.5)+')',0,0,VW,VH);let y=VH-E.t*16;E.L.forEach((l,i)=>{const big=/^[A-Z0-9 .,·]+$/.test(l)&&l.length<34;const L=wrapPx(l,VW-60,big?3:2),h=Math.max(22,L.length*13+9);if(y>-h-20&&y<VH)L.forEach((ll,k)=>ctext(ll,y+k*13,big?3:2,big?'#ffd94d':'#f8f0d8'));y+=h});E.bot=y;
 const done=E.bot<VH*.45;if(done){hints([['a','BACK TO THE TITLE']],VH-14);if(seatIn(0).ap){goTitle()}}else if(seatIn(0).ap)E.t+=1.2}

/* ---------- touch: a whole Xbox pad on the glass. The stick floats to wherever the thumb lands;
   dragging on the picture turns the camera, pinching zooms, and a tap on the picture is A wherever A just means "go on". ---------- */
function touchInit(){const pad=document.getElementById('pad');if(!pad)return;const zone=document.getElementById('stickzone'),nub=document.getElementById('nub'),base=document.getElementById('stickbase');let sid=-1,ox=0,oy=0;
 const wake=()=>{if(!TOUCHUI){TOUCHUI=true;document.body.classList.add('touch');layout()}audioWake()};
 const mv=t=>{let dx=t.clientX-ox,dy=t.clientY-oy;const l=Math.hypot(dx,dy),mx=46;if(l>mx){dx=dx/l*mx;dy=dy/l*mx}TOUCH.x=dx/mx;TOUCH.y=dy/mx;nub.style.transform='translate('+dx+'px,'+dy+'px)'};
 zone.addEventListener('touchstart',e=>{wake();for(const t of e.changedTouches)if(sid<0){sid=t.identifier;ox=t.clientX;oy=t.clientY;const rc=zone.getBoundingClientRect();base.style.left=(t.clientX-rc.left)+'px';base.style.top=(t.clientY-rc.top)+'px';base.classList.add('on');mv(t)}e.preventDefault()},{passive:false});
 zone.addEventListener('touchmove',e=>{for(const t of e.changedTouches)if(t.identifier===sid)mv(t);e.preventDefault()},{passive:false});
 const up=e=>{for(const t of e.changedTouches)if(t.identifier===sid){sid=-1;TOUCH.x=TOUCH.y=0;nub.style.transform='';base.classList.remove('on');base.style.left='';base.style.top=''}};zone.addEventListener('touchend',up);zone.addEventListener('touchcancel',up);
 pad.querySelectorAll('.tb').forEach(b=>{const k=b.dataset.b;b.addEventListener('touchstart',e=>{wake();TOUCH.b[k]=true;TTAP.add(k);b.classList.add('on');e.preventDefault()},{passive:false});const off=()=>{TOUCH.b[k]=false;b.classList.remove('on')};b.addEventListener('touchend',off);b.addEventListener('touchcancel',off)});
 /* the picture: drag = right stick, pinch = zoom, tap = A on screens that only want "next" */
 const cam={};let pinch=0;const tapA=()=>MODE==='dialog'&&DLG&&!DLG.q||MODE==='ending'||MODE==='title'&&SCR&&(SCR.k==='title'||SCR.k==='how')||CB&&(CB.phase==='won'||CB.phase==='lost');
 stage.addEventListener('touchstart',e=>{wake();for(const t of e.changedTouches)cam[t.identifier]={x:t.clientX,y:t.clientY,sx:t.clientX,sy:t.clientY,t0:performance.now()};pinch=0;e.preventDefault()},{passive:false});
 stage.addEventListener('touchmove',e=>{const ids=Object.keys(cam);if(ids.length>=2){const a=[...e.touches].filter(t=>cam[t.identifier]);if(a.length>=2){const d=Math.hypot(a[0].clientX-a[1].clientX,a[0].clientY-a[1].clientY);if(pinch)TOUCH.cz+=(pinch-d)*.6;pinch=d}}
  else for(const t of e.changedTouches){const c=cam[t.identifier];if(c){TOUCH.cx+=t.clientX-c.x;c.x=t.clientX;c.y=t.clientY}}e.preventDefault()},{passive:false});
 const cup=e=>{for(const t of e.changedTouches){const c=cam[t.identifier];if(c){if(performance.now()-c.t0<320&&Math.hypot(t.clientX-c.sx,t.clientY-c.sy)<12&&tapA())TTAP.add('a');delete cam[t.identifier]}}pinch=0};stage.addEventListener('touchend',cup);stage.addEventListener('touchcancel',cup);
 if(('ontouchstart' in window||navigator.maxTouchPoints>0)&&window.matchMedia&&matchMedia('(pointer:coarse)').matches){TOUCHUI=true;document.body.classList.add('touch');LASTDEV='touch'}}

/* ---------- main loop ---------- */
let lastT=0;
function frame(now){const dt=Math.min(.05,(now-lastT)/1000||0);lastT=now;TIME+=dt;pollInput(dt);noteDev();
 try{
  for(let n=window.__speed||1;n>0;n--){
  const _sh=soloPre();if(MODE==='title')titleUpdate(dt);else if(MODE==='explore'){G.t+=dt;exploreUpdate(dt)}else if(MODE==='dialog'){dlgUpdate(dt);coopRoam(dt)}else if(MODE==='combat')combatUpdate(dt);else if(MODE==='pause')pauseUpdate(dt);
  else if(MODE==='ending'){for(const a of PA)animActor(a,dt)}
  soloPost(dt,_sh);fxUpdate(dt);if(n>1){for(const d of DEVICES)for(const b of BTNS)IN[d][b+'p']=false}}
  if(AREA)coopDraw(()=>{drawWorld(TIME);if(CB&&MODE!=='title')combatDraw3D(TIME);
   if(MODE==='explore'||MODE==='dialog'){const mk=markerPos();if(mk&&!CB){sprite(mk.x,22+Math.sin(TIME*3)*3,mk.z,9,hex('#ffd94d'),.9,true);drawRing(mk.x,mk.z,9+Math.sin(TIME*3)*1.5,'#ffd94d',.7)}
    if(coopN()>1){for(let i=0;i<coopN();i++){const q=seatBody(i);if(q&&!(q.y<-100))drawRing(q.x,q.z,q.r+2,SEATCOL[i],.8)}}else if(PA[LEAD])drawRing(PA[LEAD].x,PA[LEAD].z,PA[LEAD].r+2,'#ffd94d',.5)}});
  hx.setTransform(hudS,0,0,hudS,0,0);hx.clearRect(0,0,VW,VH);
  if(MODE==='title')titleDraw();
  else{if(CB)combatHUD(TIME);else if(MODE==='explore')exploreHUD();if(!splitOn()&&!coopListen())floatsDraw();if(MODE==='dialog'&&DLG){if(coopListen())coopDlgDraw();else dlgDraw()}if(MODE==='pause')pauseDraw();if(MODE==='ending')endingDraw(dt)}
  overlays(dt);if(TOUCHUI)document.body.classList.toggle('menu',MODE==='pause'||MODE==='title'&&SCR&&SCR.k!=='title');
 }catch(e){console.error(e);window.__err=String(e&&e.stack||e)}
 requestAnimationFrame(frame)}
function boot(){if(!gl){document.getElementById('nogl').hidden=false;return}optLoad();glInit();buildMeshes();buildStoryMeshes();buildStory2Meshes();touchInit();optApply();profLoad();goTitle();requestAnimationFrame(t=>{lastT=t;requestAnimationFrame(frame)})}
