/* =====================================================================
   POCKET LANTERN VS MISTAKE BAY — profiles, seats, WHO IS PLAYING
   A profile is a name and its own records, unlocks and trial clears.
   They live in this browser's storage. When the page is opened inside
   claude.ai, the signed-in person's profile carries their name.
   Seats: each controller sits down as player 1 or player 2 and picks
   a profile (or GUEST, which keeps nothing).
   ===================================================================== */
'use strict';
const PKEYS=['st','games','arcWins','tourWins','gcCrowns','gcBest','tr','svBest','svTop','svTopBy','taBest','taTop','taTopBy','gnWins','pplBelts','taSplit','cageKills'],ALPHA='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
let PFA=null,UID=null,UNAME='';
G.seat=[{dev:null,pf:null},{dev:null,pf:null}];
function pfLoad(p){PFA=p||null;for(const k of PKEYS){if(p&&p[k]!==undefined)SET[k]=p[k];else delete SET[k]}}
function pfStore(){if(PFA)for(const k of PKEYS){if(SET[k]!==undefined)PFA[k]=SET[k];else delete PFA[k]}}
(function(){if(!Array.isArray(SET.pf)||!SET.pf.length){const p={n:'PLAYER 1',auto:1};for(const k of PKEYS)if(SET[k]!==undefined)p[k]=SET[k];SET.pf=[p];SET.cur=[0,-1]}
 if(!Array.isArray(SET.cur))SET.cur=[0,-1];pfLoad(SET.pf[SET.cur[0]]||null)})();
const pfName=p=>!p?'GUEST':p.uid&&p.uid===UID&&UNAME?UNAME:p.n;
const pfStat=p=>!p?'NOTHING IS KEPT':(p.games||0)+' MATCHES'+(p.gcCrowns?'  ·  '+p.gcCrowns+' CROWN'+(p.gcCrowns>1?'S':''):'')+(p.arcWins?'  ·  ARCADE x'+p.arcWins:'');
/* the signed-in person, when claude.ai tells us (ids are stored, names never are) */
(async()=>{try{const u=window.claude&&window.claude.use&&await window.claude.use('user');if(!u)return;const me=await u.me();if(!me||!me.id)return;UID=me.id;UNAME=String(me.name||'').trim().split(/\s+/)[0].toUpperCase().slice(0,10);
  if(!SET.pf.some(p=>p.uid===UID)){const p=SET.pf.find(p=>!p.uid&&p.auto);if(p){p.uid=UID;delete p.auto}else SET.pf.push({n:'PLAYER',uid:UID});saveSet()}}catch(e){}})();
/* seats */
const seatKb2=()=>G.seat.some(s=>s.dev===DEV.kb2);
function seatDev(i,m){const s=G.seat[i];if(!s.dev||!s.dev.live)return null;if(i===0)return s.dev;return m==='vs'||m==='team'||m==='party'||m==='tour'||m==='cage'?s.dev:null}
function seatLab(i,dev){const s=G.seat[i];return(i?'2P':'1P')+(s.pf&&s.dev===dev?' '+pfName(s.pf):'')}
function seatCur(i){const s=G.seat[i],id=s.pf&&s.pf.last;if(id)for(let k=0;k<4*GCOLS;k++){const c=cellCh(k);if(c&&c.id===id)return k}return i?10:0}
function seatLast(){for(let i=0;i<2;i++){const s=G.seat[i],f=FT.f[i];if(s.pf&&f&&f.ctl.type==='dev'&&f.ctl.dev===s.dev)s.pf.last=f.ch.form||f.ch.id}}
/* ---------- WHO IS PLAYING ---------- */
const whoAt=s=>Object.values(G.who.m).find(e=>e.side===s);
function whoFree(e,want){const P=SET.pf,tk=i=>i>=0&&i<P.length&&Object.values(G.who.m).some(o=>o!==e&&o.side>=0&&o.pi===i);if(want>=0&&want<P.length&&!tk(want))return want;return-1}
function whoCycle(e,d){const P=SET.pf,L=[];for(let i=0;i<P.length;i++)L.push(i);L.push(-1,P.length);let k=L.indexOf(e.pi);for(let n=0;n<L.length;n++){k=(k+d+L.length)%L.length;const i=L[k];if(i<0||i>=P.length||whoFree(e,i)===i){e.pi=i;return}}}
function whoOpen(dev){const W=G.who={m:{},go:0};for(let i=0;i<2;i++){const s=G.seat[i];if(s.dev&&s.dev.live)W.m[s.dev.id]={id:s.dev.id,side:i,pi:s.pf?SET.pf.indexOf(s.pf):-1,ready:false}}
 if(dev&&!W.m[dev.id]){const s=!whoAt(0)?0:!whoAt(1)?1:-1,e=W.m[dev.id]={id:dev.id,side:s,pi:-1,ready:false};e.pi=whoFree(e,SET.cur[s<0?0:s])}go('who')}
function whoDone(){const W=G.who,P=SET.pf;pfStore();for(let i=0;i<2;i++){const e=whoAt(i);G.seat[i]=e?{dev:DEV[e.id],pf:e.pi>=0?P[e.pi]:null}:{dev:null,pf:null};if(e)SET.cur[i]=e.pi}
 pfLoad(G.seat[0].pf);kb2On=seatKb2();G.p[0].dev=G.seat[0].dev;saveSet();go('menu')}
function whoUpdate(dt){const W=G.who,P=SET.pf;let editing=false;
 for(const id in DEV){const d=DEV[id];let e=W.m[id];if(!d.live){if(e)delete W.m[id];continue}
  if(!e){if(d.pr.a||d.pr.start){if(id==='kb2')kb2On=true;const s=!whoAt(0)?0:!whoAt(1)?1:-1;e=W.m[id]={id,side:s,pi:-1,ready:false};e.pi=whoFree(e,SET.cur[s<0?0:s]);sfx('ok');W.go=0}continue}
  const I=mIn(d);
  if(e.edit){editing=true;const E=e.edit,n=ALPHA.length;if(I.up){E.k=(E.k+n-1)%n;sfx('move')}if(I.down){E.k=(E.k+1)%n;sfx('move')}
   if(I.start&&E.s){P.push({n:E.s});e.pi=P.length-1;e.edit=null;saveSet();sfx('ok')}
   else if((I.ok||I.right)&&E.s.length<8){E.s+=ALPHA[E.k];sfx('move');if(E.s.length>=8){P.push({n:E.s});e.pi=P.length-1;e.edit=null;saveSet();sfx('ok')}}
   else if(I.back||I.left){if(E.s){E.s=E.s.slice(0,-1);sfx('back')}else if(I.back){e.edit=null;e.pi=-1;sfx('back')}}
   continue}
  if(e.side<0){if(I.left&&!whoAt(0)){e.side=0;e.pi=whoFree(e,SET.cur[0]);sfx('move')}else if(I.right&&!whoAt(1)){e.side=1;e.pi=whoFree(e,SET.cur[1]);sfx('move')}else if(I.back){delete W.m[id];sfx('back')}continue}
  if(e.ready){if(I.back){e.ready=false;W.go=0;sfx('back')}continue}
  if(I.up){whoCycle(e,-1);sfx('move')}if(I.down){whoCycle(e,1);sfx('move')}
  if((e.side===0&&I.right)||(e.side===1&&I.left)){e.side=-1;sfx('move');continue}
  if(I.back){sfx('back');if(Object.keys(W.m).length<=1){go('title');return}delete W.m[id];continue}
  if(I.ok||I.start){sfx('ok');if(e.pi===P.length)e.edit={s:'',k:0};else e.ready=true}
  if(d.cur.y&&e.pi>=0&&e.pi<P.length&&P.length>1&&P[e.pi].uid!==UID){e.del=(e.del||0)+dt;if(e.del>1.2){const k=e.pi,p=P[k];if(PFA===p){pfLoad(null)}P.splice(k,1);
    for(const o of Object.values(W.m)){if(o.pi===k)o.pi=-1;else if(o.pi>k)o.pi--}SET.cur=SET.cur.map(c=>c===k?-1:c>k?c-1:c);G.seat.forEach(s=>{if(s.pf===p)s.pf=null});e.del=0;saveSet();sfx('boom')}}else e.del=0}
 const all=Object.values(W.m).filter(e=>e.side>=0);
 if(whoAt(0)&&!editing&&all.every(e=>e.ready)){W.go+=dt;if(W.go>.45)whoDone()}else W.go=0}
const devKind=d=>d.id==='kb1'?'W A S D  +  J I L K':d.id==='kb2'?'ARROWS  +  NUMPAD':d.id==='touch'?'TOUCH SCREEN':'XBOX CONTROLLER';
function tri(x,y,s,up,col){hx.fillStyle=col;hx.beginPath();hx.moveTo(x-s,y+(up?s:-s)*.6);hx.lineTo(x+s,y+(up?s:-s)*.6);hx.lineTo(x,y-(up?s:-s)*.6);hx.fill()}
function drawWho(){const W=G.who,P=SET.pf,cx=VW/2,t=G.t;r('rgba(8,4,16,.66)',0,0,VW,VH);ctext('WHO IS PLAYING',8,5,'#ffd94d');
 const pw=Math.min(196,cx-46),py=50,ph=186;
 for(let i=0;i<2;i++){const x=i?VW-10-pw:10,e=whoAt(i),mx=x+pw/2;panel(x,py,pw,ph,i?'#3a1622':'#16243e',e?PCOL[i]:'#0c0814');ctext('PLAYER '+(i+1),py+7,3,PCOL[i],undefined,mx);
  if(!e){if(i){if((t*2|0)%2)ctext(gp('PRESS {a} TO SIT HERE',null),py+62,2,'#ffffff',undefined,mx);ctext('SECOND CONTROLLER',py+84,1,'#a8a0c0',undefined,mx);ctext('OR NUMPAD 5 ON A KEYBOARD',py+96,1,'#a8a0c0',undefined,mx);ctext('NOBODY? THE CPU WILL DO.',py+130,1,'#a8a0c0',undefined,mx)}
   else{if((t*2|0)%2)ctext(gp('PRESS {a}',null),py+62,2,'#ffffff',undefined,mx);ctext('SOMEONE HAS TO BE PLAYER 1',py+84,1,'#ff7a6b',undefined,mx)}continue}
  const d=DEV[e.id];ctext(d.label,py+30,2,'#ffffff',undefined,mx);ctext(devKind(d),py+45,1,'#a8a0c0',undefined,mx);r('rgba(255,255,255,.12)',x+10,py+60,pw-20,1);
  if(e.edit){const E=e.edit,s=E.s+((t*3|0)%2?ALPHA[E.k]:'_');ctext('NEW PROFILE',py+68,1,'#ffd94d',undefined,mx);fitText(s,mx,py+84,4,pw-16,'#ffffff','center');
   ctext('UP / DOWN: LETTER',py+122,1,'#a8a0c0',undefined,mx);ctext(gp('{a} ADD IT  ·  {b} ERASE',d),py+136,1,'#a8a0c0',undefined,mx);ctext(gp('{start} DONE',d),py+150,1,E.s?'#ffffff':'#6a6488',undefined,mx);continue}
  const nw=e.pi===P.length,p=nw?null:P[e.pi]||null,nm=nw?'NEW PROFILE':pfName(p);ctext('PROFILE',py+68,1,'#ffd94d',undefined,mx);
  if(!e.ready){tri(mx,py+82,4,true,'#ffd94d');tri(mx,py+114,4,false,'#ffd94d')}
  fitText(nm,mx,py+88,4,pw-16,nw?'#7ff0d8':'#ffffff','center');
  ctext(nw?'MAKE A NAME FOR YOURSELF':p&&p.uid&&p.uid===UID?'SIGNED IN  ·  '+pfStat(p):pfStat(p),py+124,1,'#e8e4f5',undefined,mx);
  if(e.ready){ctext('READY',py+140,4,PCOL[i],undefined,mx);ctext(gp('{b} NOT YET',d),py+168,1,'#a8a0c0',undefined,mx)}
  else{ctext(gp(nw?'{a} MAKE IT':'{a} READY',d),py+142,2,'#ffffff',undefined,mx);ctext(gp('{b} LEAVE  ·  '+(i?'LEFT':'RIGHT')+' SWAP SEAT',d),py+160,1,'#a8a0c0',undefined,mx);
   if(e.del>0){r('#0c0814',x+12,py+173,pw-24,6);r('#ff4a4a',x+13,py+174,(pw-26)*Math.min(1,e.del/1.2),4)}else if(p&&P.length>1&&p.uid!==UID)ctext(gp('HOLD {y}: DELETE THIS PROFILE',d),py+172,1,'#6a6488',undefined,mx)}}
 const mid=Object.values(W.m).filter(e=>e.side<0);mid.forEach((e,k)=>{const y=py+40+k*30;panel(cx-34,y,68,24,'#2a2240','#a8a0c0');ctext(DEV[e.id].label,y+3,1,'#ffffff');ctext('< PICK A SIDE >',y+13,1,'#ffd94d')});
 if(!mid.length)logoText('VS',cx,py+66,Math.min(30,(VW-2*pw-30)*.5));
 const fw=VW-16,ln=(t,y,c)=>{const w=tw(t,1);if(w<=fw)ctext(t,y,1,c);else sqText(t,8,y,1,fw,c)};
 ln(gp('ANYONE ELSE: PRESS {a} ON YOUR CONTROLLER  ·  KEYBOARD: K  ·  NUMPAD: 5',null),VH-34,'#e8e4f5');
 ln('PROFILES KEEP THEIR OWN RECORDS, UNLOCKS AND TRIALS ON THIS DEVICE. GUEST KEEPS NOTHING.',VH-20,'#a8a0c0')}
