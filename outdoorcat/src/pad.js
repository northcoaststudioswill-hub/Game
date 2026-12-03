/* =====================================================================
   OUTDOOR CAT — THE CONTROLLER, OUT IN THE WORLD
   Menus keep the pad as every menu has it: A OK, B BACK, d-pad or stick to
   move. Out walking (the trip, the yard, the house, the den, a dream) an
   Xbox-style pad takes the layout an action game has, so your thumb never
   leaves the face buttons for the thing you do most:
     left stick   walk                 L3  sneak on / off
     right stick  look ahead           R3  camera distance
     A            pounce, jump up, climb (the jump button)
     X  / RT      claw, use; hold to search
     B            hiss; hold to yowl
     Y            snare; hold to sniff
     LT (hold)    sneak                LB / RB  pounce too
     d-pad up     collar cam           d-pad down / VIEW  town map
     MENU         pause
   While a neighbour is talking or the collar cam is up, A does what the box
   says (next line, take the photo) instead of jumping.
   The engine still reads the pad; this rewrites the pad's buttons after it
   does, so every reader (one cat, a couch of them, the menus) sees the same.
   ===================================================================== */
'use strict';
const PLAYST=new Set(['raid','home','house','denin','dream']);
/* the label a pad button wears out in the world */
const PADPLAY={a:'X',b:'B',sp:'Y',sup:'LT',dash:'A',start:'MENU',sel:'D-PAD UP'};
const PEEK={x:0,y:0};
function padPlay(){return PLAYST.has(state)}
/* a button the A button answers instead of jumping */
function padAsks(){return state==='raid'&&!!(C&&C.camOn||RUN&&RUN.nbTalk)}
(()=>{const pi=pollInput;pollInput=function(dt){pi(dt);
 const pads=navigator.getGamepads?navigator.getGamepads():[],play=padPlay();let lx=0,ly=0;
 for(let i=0;i<pads.length&&i<8;i++){const p=pads[i],dv=DEV['gp'+i];if(!p||!p.connected||!dv||!dv.live)continue;
  const B=n=>!!(p.buttons[n]&&(p.buttons[n].pressed||p.buttons[n].value>.5)),raw={};for(let n=0;n<16;n++)raw[n]=B(n);
  const was=dv.padRaw||{},hit=n=>raw[n]&&!was[n];dv.padRaw=raw;
  /* switching between menu and world: no button counts as freshly pressed on the frame it changes meaning */
  const mode=play?'play':'menu',flip=dv.padMode&&dv.padMode!==mode;dv.padMode=mode;
  if(!play){dv.padCur=null;if(state!=='pause'&&state!=='map')dv.sneakL=false;if(flip)for(const b of BTN){dv.pr[b]=false;dv.prev[b]=dv.cur[b]}continue}
  if(hit(10))dv.sneakL=!dv.sneakL;
  const asks=padAsks(),cur={a:raw[2]||raw[7]||(asks&&raw[0]),b:raw[1],sp:raw[3],sup:raw[6]||!!dv.sneakL,dash:!asks&&(raw[0]||raw[4]||raw[5]),start:raw[9],sel:raw[12],
   left:false,right:false,up:false,down:false};
  /* the stick alone walks; the d-pad is for shortcuts now */
  const mx=axis(p.axes[0]||0),my=axis(p.axes[1]||0);dv.mx=mx;dv.my=my;dv.dpad=false;cur.left=mx<-.5;cur.right=mx>.5;cur.up=my<-.5;cur.down=my>.5;
  const was2=dv.padCur||{};for(const b of BTN){dv.pr[b]=flip?false:cur[b]&&!was2[b];dv.prev[b]=cur[b]}dv.cur=cur;dv.padCur=cur;
  if(flip)continue;
  /* the right stick: look ahead */
  const rx=axis(p.axes[2]||0),ry=axis(p.axes[3]||0);if(Math.hypot(rx,ry)>Math.hypot(lx,ly)){lx=rx;ly=ry}
  if(hit(11)&&typeof CAMD!=='undefined'){SV.camd=((SV.camd||0)+1)%CAMD.length;svSave();say('CAMERA: '+CAMD[SV.camd][0],1.4,'#c8d0e0');snd(660,.04,0,'triangle',.03)}
  if((hit(13)||hit(8))&&state==='raid'&&!coop()&&!C.down&&!RUN.nbTalk&&typeof mapOpen==='function'){MAPBACK='raid';mapOpen();holdRepeat()}}
 const k=clamp(dt*6,0,1),on=play&&!coop();PEEK.x=lerp(PEEK.x,on?lx*70:0,k);PEEK.y=lerp(PEEK.y,on?ly*56:0,k)}})();
/* looking ahead moves the camera, not the cat */
(()=>{const cs=camSet;camSet=function(tx,tz,dt,D,pitch,snap){return cs(tx+PEEK.x,tz+PEEK.y,dt,D,pitch,snap)}})();
/* the town map, opened from the walk, closes back to the walk */
let MAPBACK=null;
(()=>{const mu=mapUpdate;mapUpdate=function(dt){mu(dt);if(state==='pause'&&MAPBACK){state=MAPBACK;MAPBACK=null;holdRepeat()}}})();
(()=>{const po=pauseUpdate;pauseUpdate=function(){MAPBACK=null;return po.apply(this,arguments)}})();
/* what to call a button: out in the world, the play layout */
(()=>{const b0=bn;bn=function(b){if(!padPlay())return b0(b);let pad=false;
 if(HUDDEV)pad=HUDDEV.id.startsWith('gp');else if(!touchSeen)for(const id in DEV)if(id.startsWith('gp')&&DEV[id].live)pad=true;
 if(!pad)return b0(b);if(b==='a'&&padAsks())return 'A';return PADPLAY[b]||b0(b)}})();
/* a touch screen, once touched, goes back to the HUD sized for a thumb */
/* and the HUD's size follows what is on screen: out walking, the small desktop HUD; a menu, the usual one */
const HUDPLAY=new Set(['raid','home','place','house','denin','dream','talk']);
function hudPlay(){return HUDPLAY.has(state)}
function hudFit(){VH=HUDV();VW=VH*RN.asp;if(VW<300){VW=300;VH=VW/RN.asp}hudS=hudCv.height/VH}
(()=>{let ts=touchSeen,hp=null;const dh=drawHud;drawHud=function(){if(ts!==touchSeen){ts=touchSeen;layout();hp=hudPlay()}
 else if(!touchSeen&&hp!==hudPlay()){hp=hudPlay();hudFit()}return dh.apply(this,arguments)}})();
