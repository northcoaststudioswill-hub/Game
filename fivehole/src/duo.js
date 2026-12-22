/* ---------------- v0.80 two players, one screen ----------------
   The couch (couch.js) does the hard part: a second set of everything read from the second pad. This is the front door: press A on the other
   pad and you're in, pick a game, and go. 1 ON 1 on half the ice, 2 ON 2 and 3 ON 3 against each other or on the same side. Run it back keeps the score. */
Object.assign(MODES,{d1:{n:'1 ON 1 · HALF ICE',size:1,to:3,ruckus:0,half:1,pay:.5,sub:'Just the two of you, one net. First to 3, win by 2. Win it and you have to take it back past the blue line.'},
 d2:{n:'2 ON 2',size:2,to:5,ruckus:0,pay:.8,sub:'More ice each. First to 5, win by 2.'}});
const DUO={on:0,dev:-1,ch:null,tier:0,fair:1,prev:{},p1:-2};
const DGAMES=[['d1',1,'1 ON 1 · HALF ICE','You against them, and a goalie. First to 3.'],['d2',1,'2 ON 2 · AGAINST EACH OTHER','You each get one computer mate. First to 5.'],['d2',0,'2 ON 2 · SAME SIDE','The two of you against two of theirs. First to 5.'],
 ['s3',0,'3 ON 3 · SAME SIDE','The two of you and one mate against a full line. First to 5.'],['s3',1,'3 ON 3 · AGAINST EACH OTHER','You each skate with two mates. First to 5.']];
function duoS(){if(!S.duo||typeof S.duo!=='object')S.duo={};return S.duo}
const duoRec=ch=>{const r=duoS()[ch];return Array.isArray(r)?r:[0,0]};
const duoChs=()=>Object.values(CHX).filter(c=>c.side&&!c.cut&&!c.goalieOnly&&c.id!=='me'&&c.id!==myCh().id);
/* who's holding what. The first pad pressed is P1's; the next one to press A is P2's. No second pad: P2 has the keyboard */
function duoPoll(){const ps=navigator.getGamepads?navigator.getGamepads():[];const hit=(g,n)=>!!(g.buttons[n]&&(g.buttons[n].pressed||g.buttons[n].value>.5));
 for(let i=0;i<4;i++){const g=ps[i];if(!g||!g.connected){if(DUO.dev===i)DUO.dev=-1;if(DUO.p1===i)DUO.p1=-2;continue}const o=DUO.prev[i]||{},n={a:hit(g,0)||hit(g,9),b:hit(g,1),l:hit(g,14)||(g.axes[0]||0)<-.6,r:hit(g,15)||(g.axes[0]||0)>.6,any:g.buttons.some(b=>b&&b.pressed)};DUO.prev[i]=n;if(DUO.prev[i]&&!('a'in o))continue;
  if(DUO.p1===-2&&n.any&&DUO.dev!==i)DUO.p1=i;
  if(i===DUO.dev){const L=duoChs(),k=L.findIndex(c=>c.id===DUO.ch);if(n.r&&!o.r){DUO.ch=L[(k+1)%L.length].id;sfx('move')}else if(n.l&&!o.l){DUO.ch=L[(k-1+L.length)%L.length].id;sfx('move')}else if(n.b&&!o.b){DUO.dev=-1;sfx('back')}}
  else if(DUO.dev===-1&&i!==DUO.p1&&n.a&&!o.a){duoJoin(i)}}}
function duoJoin(d){DUO.dev=d;if(!DUO.ch||!CHX[DUO.ch]||DUO.ch===myCh().id){const L=duoChs();DUO.ch=L[(Math.random()*L.length)|0].id}sfx('rank');toast('P2 IS IN · '+devName(d),'#58d8ff')}
/* the menu takes P1's devices only, so the two of you don't fight over it */
const duoDev=()=>({kb:DUO.dev!=='kb',touch:true,pad:i=>i!==DUO.dev&&!(DUO.dev===-1&&DUO.p1>=0&&i!==DUO.p1)});
function duoMenu(){DUO.on=1;DUO.prev={};DUO.p1=IN.dev==='pad'&&!IN.touch?-2:-1;const L=padsNow();if(L.length===1&&DUO.p1!==-1)DUO.p1=L[0];const me=myCh(),unl=()=>TIERS.filter((t,i)=>i===0||rankOf(S.rep)>=(t.rank||0)).length;DUO.tier=Math.min(DUO.tier,unl()-1);
 const rows=()=>{const j=DUO.dev!==-1,c=j&&CHX[DUO.ch],R=[{sep:1,t:'P1 · '+(S.name||me.n)+' · '+(DUO.p1>=0?devName(DUO.p1):DUO.dev==='kb'?'ANY PAD':'KEYBOARD OR PAD')}];
  if(!j)R.push({t:'P2',r:padsNow().length>(DUO.p1>=0?1:0)?'PRESS A ON THE OTHER PAD':'PLUG IN A PAD, OR:',rc:'#58d8ff',dis:1,why:'PRESS A ON THE OTHER PAD'},{t:'P2 TAKES THE KEYBOARD',dis:DUO.p1===-1&&!padsNow().length,why:'P1 HAS IT. PLUG IN A PAD',d:'W A S D skates, arrows are the stick, K passes, L dekes, SHIFT hustles.',on:()=>duoJoin('kb')});
  else R.push({t:'P2 SKATES AS',r:c.n,rc:'#58d8ff',adj:1,d:c.tag+' P2 can change it with ◀ ▶ on their own pad, or B to leave.',on:d=>{const L=duoChs(),k=L.findIndex(x=>x.id===DUO.ch);DUO.ch=L[(k+(d||1)+L.length)%L.length].id}});
  R.push({sep:1,t:'PICK A GAME'});for(const g of DGAMES)R.push({t:g[2],col:j?'#58d078':undefined,dis:!j,why:'P2 FIRST',d:g[3],on:()=>duoGo(g[0],g[1])});
  if(j){const r=duoRec(DUO.ch);R.push({t:'YOU AND '+c.n,r:r[0]+' - '+r[1],rc:'#ffd94d',d:'Games against each other, all time.'})}
  R.push({sep:1,t:'THE RULES'},{t:'RINK',r:TIERS[DUO.tier].n,adj:1,on:d=>{const n=unl();DUO.tier=(DUO.tier+(d||1)+n)%n},d:'Any you have opened.'},
   {t:'EVEN SKATERS',r:DUO.fair?'ON':'OFF',adj:1,on:()=>{DUO.fair=1-DUO.fair},d:DUO.fair?'P2\'s skater is brought level with yours, upgrades and all.':'P2 gets the skater as they come. Your upgrades count.'},
   {t:'THREE OR FOUR OF YOU',d:'The full couch: up to four, any sides.',on:couchMenu});return R};
 openMenu({title:'TWO PLAYERS',sub:()=>{duoPoll();return DUO.dev===-1?'ONE SCREEN. PRESS A ON THE OTHER PAD TO JOIN':'BOTH IN. PICK A GAME'},rows,sel:1,onClose:()=>{DUO.on=0}})}
function duoGo(mode,vs){const md=MODES[mode],T=TIERS[DUO.tier],me=myCh(),c=CHX[DUO.ch];if(!c||DUO.dev===-1)return;const os=S.side==='PL'?'MB':'PL',A=[mySpec({})],B=[],used=[me.id,c.id],av=a=>ATTR.reduce((s,k)=>s+a[k],0)/ATTR.length;
 let at=tAttr(c,0);if(DUO.fair){for(let i=0;i<4;i++){const d=av(A[0].attr)-av(at);if(Math.abs(d)<.6)break;at=Object.assign({},at);for(const k of ATTR)at[k]=clamp(Math.round(at[k]+d),30,99)}}
 const p2={ch:c,attr:at,stick:aiStick(c),human:'local',lp:1,celly:hashS(c.id+'c')%CELLYS.length};(vs?B:A).push(p2);
 /* the rest: against each other the mates are even, on the same side the others are the rink's own */
 const fill=(L,side,add)=>{const P=shuffle(pool(side,used));while(L.length<md.size&&P.length){const ch=P.pop();used.push(ch.id);L.push({ch,attr:tAttr(ch,add),stick:aiStick(ch),celly:hashS(ch.id+'c')%CELLYS.length})}};
 fill(A,S.side,T.ovr*.5);fill(B,os,vs?T.ovr*.5:T.ovr);
 const ids=A.concat(B).map(s=>s.ch.id),g1=goalieFor(S.side,ids),gl=[g1,goalieFor(os,ids.concat([g1]))];
 closeAll();SCR='match';scrT=0;CALLS.length=0;BOOTHQ=null;LASTCFG=null;startMatch({mode,tier:DUO.tier,teams:[A,B],goalies:gl,bet:0,couch:1,duo:{mode,vs}});
 GM.couch=GM.P.filter(p=>p.lp).map(p=>({i:p.i,dev:DUO.dev,col:COUCHC[1],lp:1}));GM.p1dev=DUO.p1>=0?DUO.p1:'kb';
 if(vs){GM.names=['P1','P2'];if(mode==='d1'){GM.gkq=[.8,.8]}else GM.gkq=[GM.gkq[1],GM.gkq[1]];GM.cfg.vs=1}save()}
/* after: who won, and the score between you */
function duoLine(G,win,L){if(!G.cfg.duo||!G.cfg.duo.vs)return;const p2=G.P.find(p=>p.lp);if(!p2)return;const r=duoRec(p2.ch.id).slice();r[win?0:1]++;duoS()[p2.ch.id]=r;L.unshift([(win?'P1':'P2')+' TAKES IT',G.score[0]+' - '+G.score[1],win?'#ffd94d':'#58d8ff'],['ALL TIME · P1 '+r[0]+' - '+r[1]+' P2','','#e8e4f5'])}
function duoAgain(){const d=GM&&GM.cfg.duo;return d&&DUO.dev!==-1?[{t:'RUN IT BACK',col:'#58d078',on:()=>duoGo(d.mode,d.vs)},{t:'ANOTHER GAME',on:()=>{closeAll();enterHub();duoMenu()}}]:[]}
/* the camera: the two of you and the puck, as near as it can get with all of you in it */
function duoCam(sh){const G=GM,C=G.cam,pk=G.puck,H=G.P.filter(p=>p.human==='local'&&p.box<=0),P=H.concat([pk]),d=myDir();let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of P){x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);z0=Math.min(z0,p.z);z1=Math.max(z1,p.z)}
 const lo=G.half?.6:.72,want=clamp(Math.max((x1-x0+84)/250,(z1-z0+70)/165),lo,1.22)*(RN.asp<1.5?1.25:1),tx=clamp((x0+x1)/2,G.half?70:-RX+90,G.half?RX-66:RX-90),tz=clamp((z0+z1)/2,-60,60),k=ADT>0?1-Math.exp(-ADT*(want>(C.dk||0)?4.5:1.8)):0,k2=ADT>0?1-Math.exp(-ADT*3.6):0;
 if(C.dk===undefined||G.phase==='intro'){C.dk=want;C.dx=tx;C.dz=tz}C.dk+=(want-C.dk)*k;C.dx+=(tx-C.dx)*k2;C.dz+=(tz-C.dz)*k2;const q=clamp((1.05-C.dk)/.45,0,1);
 foCam([C.dx+sh,122*C.dk,d*(168*C.dk+C.dz*d*q*.8)],[C.dx,0,C.dz*q*.8+d*8*C.dk],.62)}
/* a hit on P2 shakes P2's pad, not P1's */
function padBuzz(p,a,b,ms){if(!p||!p.lp||!GM.couch||S.set.feel===0)return;const c=GM.couch.find(q=>q.i===p.i);if(!c||c.dev==='kb')return;const g=navigator.getGamepads&&navigator.getGamepads()[c.dev];if(g&&g.vibrationActuator)try{g.vibrationActuator.playEffect('dual-rumble',{duration:ms,strongMagnitude:a,weakMagnitude:b})}catch(e){}}
/* P2's legs and super, under P1's (and P3's and P4's) */
function duoHud(bx,y){const G=GM;G.couch.forEach((c,i)=>{const p=G.P[c.i];if(!p)return;const Y=y+i*21,col=COUCHC[p.lp]||'#58d8ff';text('P'+(p.lp+1),bx,Y,1,col);text('LEGS',bx+14,Y,1,'#d8d4e6');bar(bx+42,Y+2,44,5,p.stam/100,p.lock?'#e84a5f':col);bar(bx+42,Y+10,44,4,p.juice/100,p.juice>=100?'#ffd94d':'#e88020')})}
