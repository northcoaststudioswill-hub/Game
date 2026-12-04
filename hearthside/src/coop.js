/* =====================================================================
   SPLIT SCREEN: Will and Erin on one screen.
   The connector is lifted from Drawerbound (drawer/src/core.js): every
   device has its own input (two halves of the keyboard and up to four
   Xbox controllers), and you press A on a device to take a seat.

   MULTIPLAYER RULE for every future feature: player code reads the
   global P (and camPos, camYaw...). In split screen the game swaps the
   active player in and out (swapTo), so anything written against P works
   for both players automatically. World code (clock, dogs, NPCs) runs
   once per frame; player code runs once per player.
   ===================================================================== */
const DEVICES=['kb1','kb2','pad0','pad1','pad2','pad3'];
const DEVNAME={kb1:'KEYBOARD (WASD)',kb2:'KEYBOARD (ARROWS)',pad0:'CONTROLLER 1',pad1:'CONTROLLER 2',pad2:'CONTROLLER 3',pad3:'CONTROLLER 4'};
const KM1={left:['KeyA'],right:['KeyD'],up:['KeyW'],down:['KeyS'],a:['KeyF','Space','KeyZ'],b:['KeyG','ShiftLeft','KeyX'],x:['KeyC','KeyR'],y:['KeyV','KeyT'],menu:['Escape'],pocket:['Tab'],lb:['KeyQ'],rb:['KeyE']};
const KM2={left:['ArrowLeft'],right:['ArrowRight'],up:['ArrowUp'],down:['ArrowDown'],a:['Enter','KeyL','Numpad0'],b:['ShiftRight','KeyK'],x:['KeyJ','Numpad1'],y:['KeyU','Numpad2'],menu:['Backspace','KeyP'],pocket:['KeyO'],lb:['Comma'],rb:['Period']};
const KBH={},KBT=new Set();
addEventListener('keydown',e=>{KBH[e.code]=true;if(!e.repeat)KBT.add(e.code)});addEventListener('keyup',e=>{KBH[e.code]=false});addEventListener('blur',()=>{for(const k in KBH)KBH[k]=false});
let coop=null,PLAYERS=null,act=0;
function padOf(i){let gps=[];try{gps=navigator.getGamepads?navigator.getGamepads():[]}catch(e){}return gps[i]||null;}
function devHeld(d,a){if(d==='kb1'||d==='kb2'){const M=d==='kb1'?KM1:KM2;return(M[a]||[]).some(c=>KBH[c]||KBT.has(c))}
 if(d==='touch')return !!src.touch[a];const gp=padOf(+d.slice(3));if(!gp)return false;const b=i=>gp.buttons[i]&&gp.buttons[i].pressed,ax=gp.axes[0]||0,ay=gp.axes[1]||0;
 return{left:b(14)||ax<-.5,right:b(15)||ax>.5,up:b(12)||ay<-.55,down:b(13)||ay>.55,a:b(0),b:b(1),x:b(2),y:b(3),menu:b(9),pocket:b(8),lb:b(4),rb:b(5)}[a]||false;}
function devStick(d){if(d==='touch')return{x:stick.x,y:stick.y};if(d.startsWith('pad')){const gp=padOf(+d.slice(3));if(gp&&Math.hypot(gp.axes[0]||0,gp.axes[1]||0)>.22)return{x:gp.axes[0],y:gp.axes[1]};}
 const x=(devHeld(d,'right')?1:0)-(devHeld(d,'left')?1:0),y=(devHeld(d,'down')?1:0)-(devHeld(d,'up')?1:0);return{x,y};}
/* an input view: the held/prev/move of one player (or of everybody, for menus) */
function mkView(){return{held:{},prev:{},mv:{x:0,y:0,l:0}}}
const VIEWS={p1:mkView(),p2:mkView(),all:mkView()};let moveOverride=null;
function fillView(v,devs){for(const k of ACT){v.prev[k]=v.held[k];v.held[k]=devs.some(d=>devHeld(d,k))}let x=0,y=0;for(const d of devs){const s=devStick(d);if(Math.abs(s.x)+Math.abs(s.y)>Math.abs(x)+Math.abs(y)){x=s.x;y=s.y}}const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}v.mv={x,y,l:Math.min(1,l)};}
function useView(v){for(const k of ACT){held[k]=v.held[k];prev[k]=v.prev[k]}moveOverride=v.mv;}
function coopPoll(){fillView(VIEWS.p1,[coop.d1,'touch']);fillView(VIEWS.p2,[coop.d2]);fillView(VIEWS.all,[coop.d1,coop.d2,'touch']);if(tapA){VIEWS.p1.held.a=true;VIEWS.p1.prev.a=false;VIEWS.all.held.a=true;VIEWS.all.prev.a=false;tapA=false}
 KBT.clear();useView(modalOn()?VIEWS.all:VIEWS.p1);}
const modalOn=()=>!!(cut||menu||talk||ko||job||ft||fadeTo);

/* ---------- the players ---------- */
/* everything that belongs to one player: their camera, their menus, their conversation, their door fade, their pop-ups */
function getCam(){return{camPos,camYaw,lastYard,moveYaw,doorGrace,placeT,placeName,menu,talk,fadeTo,fade,toasts,pocketSel}}
function setCam(c){camPos=c.camPos;camYaw=c.camYaw;lastYard=c.lastYard;moveYaw=c.moveYaw;doorGrace=c.doorGrace;placeT=c.placeT;placeName=c.placeName;menu=c.menu;talk=c.talk;fadeTo=c.fadeTo;fade=c.fade;toasts=c.toasts;pocketSel=c.pocketSel}
function swapTo(i){if(!PLAYERS||i===act)return;PLAYERS[act].P=P;PLAYERS[act].cam=getCam();act=i;P=PLAYERS[i].P;setCam(PLAYERS[i].cam);}
function startCoop(d1,d2){coop={d1,d2};P.who='WILL';const P2=Object.assign({who:'ERIN',scene:P.scene,x:P.x+1.1,z:P.z+.4,ang:P.ang,walk:0,mv:0,sit:null,run:false},S.p2&&S.p2.scene===P.scene?S.p2:{});
 PLAYERS=[{P,cam:getCam()},{P:P2,cam:{camPos:null,camYaw:0,lastYard:null,moveYaw:0,doorGrace:.8,placeT:2.5,placeName:'ERIN JOINED',menu:null,talk:null,fadeTo:null,fade:1,toasts:[],pocketSel:0}}];act=0;toast('ERIN JOINED ON '+DEVNAME[d2]);SFX.ok();}
function endCoop(){if(!PLAYERS)return;swapTo(0);S.p2=null;coop=null;PLAYERS=null;toast('ERIN LEFT. SINGLE PLAYER.');}
const otherPlayers=()=>PLAYERS?PLAYERS.map(p=>p===PLAYERS[act]?P:p.P).filter(p=>p!==P):[];
function saveP2(){if(PLAYERS){const e=act===1?P:PLAYERS[1].P;S.p2={scene:e.scene,x:+e.x.toFixed(2),z:+e.z.toFixed(2),ang:e.ang}}}

/* ---------- the join screen ---------- */
let joinS=null;const devPrevA={},devPrevB={};
function openJoin(from){joinS={from,slots:[null,null],t:0};if(from==='pause'&&!coop){joinS.slots[0]=lastDev();}else if(from==='pause'&&coop){joinS.slots=[coop.d1,coop.d2]}state='join';menu=null;SFX.ok();}
function lastDev(){/* whoever is playing now keeps seat 1 */for(const d of['pad0','pad1','pad2','pad3'])if(padOf(+d.slice(3)))if(device==='pad')return d;return 'kb1';}
function updateJoin(dt){const J=joinS;J.t+=dt;
 for(const d of DEVICES){const a=devHeld(d,'a'),b=devHeld(d,'b'),aP=a&&!devPrevA[d],bP=b&&!devPrevB[d];devPrevA[d]=a;devPrevB[d]=b;if(J.t<.3)continue;
  const seat=J.slots.indexOf(d);
  if(aP){if(seat<0){const free=J.slots.indexOf(null);if(free>=0){J.slots[free]=d;SFX.ok()}}else if(J.slots[0]&&J.slots[1]){joinGo();return}}
  if(bP){if(seat>=0){J.slots[seat]=null;SFX.back()}else if(!J.slots[0]&&!J.slots[1]){joinBack();return}}}
 KBT.clear();
 if(J.slots[0]&&!J.slots[1]&&J.t>.3&&devHeld(J.slots[0],'menu')){joinGo(true)}}
function joinBack(){const f=joinS.from;joinS=null;state=f==='pause'?'play':'title';SFX.back();}
function joinGo(solo){const J=joinS,f=J.from;joinS=null;state=f==='pause'?'play':'title';
 if(f==='title'){if(hasSave()){load();startPlay()}else startNew()}
 if(solo){if(coop)endCoop();return}
 if(coop)endCoop();startCoop(J.slots[0],J.slots[1]);}
function drawJoin(){const J=joinS;drawTitleBack();r('rgba(6,5,12,.55)',0,0,W,H);ctext('SPLIT SCREEN',10,3,'#f8e060','#181020');
 ctext('PRESS A ON A CONTROLLER OR KEYBOARD TO JOIN',30,1,'#fff8e0','#181020');
 [['WILL','#78e0c8'],['ERIN','#c8a8f8']].forEach(([n,c],i)=>{const w=130,h=82,x=W/2-w-6+i*(w+12),y=46;r('rgba(6,5,12,.85)',x,y,w,h);r(c,x,y,w,2);text('PLAYER '+(i+1),x+8,y+6,1,'#d8d4e8',null);text(n,x+8,y+18,3,c,null);
  const d=J.slots[i];if(d){text(DEVNAME[d],x+8,y+42,1,'#fff8e0',null);text('READY',x+8,y+56,2,'#58d878',null)}else if(((time*2)|0)%2)text('PRESS A',x+8,y+48,2,'#f8e060',null)});
 const both=J.slots[0]&&J.slots[1];ctext(both?'PLAYER 1 OR 2: PRESS A TO START':J.slots[0]?'WAITING FOR ERIN... (P1 MENU: PLAY SOLO)':'',H-46,1,'#fff8e0','#181020');
 ctext('KEYBOARD 1: WASD + F/G/R/T    KEYBOARD 2: ARROWS + L/K/J/U',H-30,1,'#a098b0','#181020');ctext('B: LEAVE YOUR SEAT',H-18,1,'#a098b0','#181020');}
function drawTitleBack(){const t=titleT,hh=19.2+Math.sin(t*.05-1.2)*2.2,a=.9+t*.06;if(!S){S=freshSave();S.min=hh*60;S._title=1}
 render3D({sc:'out',cam:[LANTERN[0]+Math.cos(a)*12.5,3.6,LANTERN[1]+Math.sin(a)*12.5,LANTERN[0],2.4,LANTERN[1],56],hour:hh,stage:TITLE_CREW,t,o:{}});blit3D();}

/* ---------- the split-screen frame: world once, then each player with their own controller ----------
   Shared moments (cutscenes, Knockout, a job, a FaceTime) take over both halves and either controller drives them. */
function coopUpdate(dt){
 if(ko||job||cut||ft){swapTo(0);useView(VIEWS.all);if(ko)return koUpdate(dt);if(job)return updateJob(dt);if(cut)return updateCut(dt);return updateFT(dt)}
 swapTo(0);useView(VIEWS.p1);
 S.min+=dt/DAYSECS[opts.day];if(S.min>=26*60){cut=mkCut(CUTS.passout(),()=>newDay());return}
 if(chill>0)chill=Math.max(0,chill-dt);chatTick();callTick();if(ring){const ri=ringIdx();if(ri){swapTo(1);useView(VIEWS.p2)}const ok=!menu&&!talk&&updateRing(dt);if(ri){swapTo(0);useView(VIEWS.p1)}if(ok)return}louieTick(dt);mamaTick(dt);
 for(let i=0;i<2;i++){if(!coop||!PLAYERS)return;swapTo(i);useView(i?VIEWS.p2:VIEWS.p1);
  if(i){if(!menu)toasts.forEach(t=>t.t-=dt);toasts=toasts.filter(t=>t.t>0).slice(-3)}
  if(fadeTo){fade+=dt*6;if(fade>=1)doGo()}else{if(fade>0)fade=Math.max(0,fade-dt*3);if(menu)updateMenu(dt);else if(talk)updateTalk(dt);else playerTick(dt)}
  if(!coop||!PLAYERS||state!=='play')return;if(ko||job||cut||ft)break}
 swapTo(0);useView(VIEWS.p1);tickClips(dt);achTick(dt);zoomTick(dt);hook('tick',dt);if(cut||ft||ko||job)return;louieAway=louieLeadWho()==='ERIN';if(!louieAway){const L=dogs[0];if(L.scene!==P.scene&&!L.stay){L.scene=P.scene;L.x=P.x-1;L.z=P.z+.6}}updateDogs(dt);if(louieAway){louieAway=false;swapTo(1);useView(VIEWS.p2);{const L=dogs[0];if(L.scene!==P.scene&&!L.stay){L.scene=P.scene;L.x=P.x-1;L.z=P.z+.6}}updateDogs(dt,dogs[0]);swapTo(0);useView(VIEWS.p1)}updateBuds(dt);updateNPCs(dt);if(PLAYERS[1].P.scene!==P.scene){swapTo(1);updateNPCs(dt);swapTo(0)}if(ball)updateBall(dt);}

/* ---------- drawing the split: each half is a whole small screen for that player ---------- */
function drawSplit(dt){const BW=W,BH=H,vert=BH>=240;rq.half=0;
 for(let i=0;i<2;i++){swapTo(i);g.save();g.beginPath();if(vert)g.rect(0,i*BH/2,BW,BH/2);else g.rect(i*BW/2,0,BW/2,BH);g.clip();
  r('#06050c',vert?0:i*BW/2,vert?i*BH/2:0,vert?BW:BW/2,vert?BH/2:BH);
  if(vert){const hh=BH/2;if(hh<180){const k=hh/180;g.translate((BW-320*k)/2,i*hh);g.scale(k,k);W=320;H=180}else{g.translate(0,i*hh);W=BW;H=Math.round(hh)}}else{g.translate(i*BW/2,0);g.scale(.5,.5);W=BW;H=BH*2}
  r('#06050c',0,0,W,H);
  if(menu&&menu.town)drawTownFrame();else{drawWorldFrame(dt);drawOverlays();drawHUD();if(i===ringIdx()&&ring&&!menu&&!talk)drawRing();if(talk)caption(talk.who,talk.lines[talk.i]||'',talk.t);if(menu)drawMenu()}
  if(!talk&&!menu){const lw=tw(P.who,2)+10;r(WHO[P.who],0,H-16,lw,16);text(P.who,5,H-15,2,'#181020',null)}
  if(fade>0)r('rgba(6,5,12,'+Math.min(1,fade).toFixed(2)+')',0,0,W,H);
  g.restore();W=BW;H=BH}
 swapTo(0);r('#f8e060',vert?0:W/2-1,vert?H/2-1:0,vert?W:2,vert?2:H);}
