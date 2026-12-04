/* =====================================================================
   POCKET LANTERN VS MISTAKE BAY — screens and HUD
   Drawn crisp on a 2D canvas over the soft 3D picture (VH = 300).
   ===================================================================== */
'use strict';
const FSZ=[0,9,12,16,22,34];
const FONT=s=>'900 '+s+'px "Arial Black","Avenir Next","Futura","Trebuchet MS","Helvetica Neue",Arial,sans-serif';
/* button glyphs: a prompt carries one private character per button, and text() draws it as the Xbox button */
const GK={a:'',b:'',x:'',y:'',lb:'',rb:'',lt:'',rt:'',start:''};
const GLY={'':['A','#34a044','#fff'],'':['B','#d63a2e','#fff'],'':['X','#2a78dc','#fff'],'':['Y','#e8b41c','#201400'],'':['LB'],'':['RB'],'':['LT'],'':['RT'],'':['START']};
const GRE=/[-]/,GSP=/([-])/;
function glyW(c,px){if(GLY[c][1])return px*1.14;hx.font=FONT(px*.7);return hx.measureText(GLY[c][0]).width+px*.6}
function tw(s,sz){const px=FSZ[sz];if(typeof s==='string'&&s.indexOf('{')>=0)s=gp(s);if(!GRE.test(s)){hx.font=FONT(px);return hx.measureText(s).width}let w=0;for(const p of String(s).split(GSP)){if(!p)continue;if(GLY[p])w+=glyW(p,px);else{hx.font=FONT(px);w+=hx.measureText(p).width}}return w}
function glyText(s,x,y,sz,col,ol,al){const px=FSZ[sz];let cx=al==='center'?x-tw(s,sz)/2:al==='right'?x-tw(s,sz):x;
 for(const p of String(s).split(GSP)){if(!p)continue;if(!GLY[p]){text(p,cx,y,sz,col,ol,'left');cx+=tw(p,sz);continue}
  const g=GLY[p],gw=glyW(p,px),my=y+px*.5;hx.lineWidth=Math.max(1,px*.13);hx.strokeStyle='#120a18';hx.beginPath();
  if(g[1]){hx.arc(cx+gw/2,my,px*.5,0,7);hx.fillStyle=g[1]}else{const h=px*.94;if(hx.roundRect)hx.roundRect(cx+1,my-h/2,gw-2,h,px*.24);else hx.rect(cx+1,my-h/2,gw-2,h);hx.fillStyle='#d8d4e6'}
  hx.fill();hx.stroke();hx.font=FONT(px*.7);hx.textAlign='center';hx.textBaseline='middle';hx.fillStyle=g[1]?g[2]:'#1a1226';hx.fillText(g[0],cx+gw/2,my+px*.05);cx+=gw}}
function text(s,x,y,sz,col,ol,al){if(typeof s==='string'&&s.indexOf('{')>=0)s=gp(s);if(GRE.test(s)){glyText(s,x,y,sz,col,ol,al);return}hx.font=FONT(FSZ[sz]);hx.textBaseline='top';hx.textAlign=al||'left';
 if(ol!==null){hx.lineWidth=Math.max(2,FSZ[sz]*.3);hx.strokeStyle=ol||'#120a18';hx.lineJoin='round';hx.strokeText(s,x,y)}
 hx.fillStyle=col;hx.fillText(s,x,y)}
function ctext(s,y,sz,col,ol,cx){text(s,cx===undefined?VW/2:cx,y,sz,col,ol,'center')}
function rtext(s,x,y,sz,col,ol){text(s,x,y,sz,col,ol,'right')}
function r(c,x,y,w,h){hx.fillStyle=c;hx.fillRect(x,y,w,h)}
function wrapPx(s,maxW,sz){const out=[];let l='';for(const w of String(s).split(' ')){const t=l?l+' '+w:w;if(l&&tw(t,sz)>maxW){out.push(l);l=w}else l=t}if(l)out.push(l);return out}
function panel(x,y,w,h,c,edge){r('rgba(6,4,12,.55)',x+2,y+3,w,h);r(edge||'#0c0814',x-1,y-1,w+2,h+2);r(c||'#1d1530',x,y,w,h);r('rgba(255,255,255,.07)',x,y,w,1)}
function logoText(s,cx,y,px,g0,g1){hx.font=FONT(px);hx.textAlign='center';hx.textBaseline='top';hx.lineJoin='round';
 hx.lineWidth=px*.3;hx.strokeStyle='#1a0e06';hx.strokeText(s,cx,y+px*.07);hx.lineWidth=px*.16;hx.strokeStyle='#3a2208';hx.strokeText(s,cx,y);
 const g=hx.createLinearGradient(0,y,0,y+px);g.addColorStop(0,'#ffffff');g.addColorStop(.45,g0||'#ffd94d');g.addColorStop(1,g1||'#c86010');hx.fillStyle=g;hx.fillText(s,cx,y)}
/* fit one line into a width by dropping the size */
/* text squeezed sideways to fit a width, for the smallest size where there is no smaller font to drop to */
function sqText(s,x,y,sz,maxW,col){const w=tw(s,sz);if(w<=maxW){text(s,x,y,sz,col);return}hx.save();hx.translate(x,0);hx.scale(maxW/w,1);text(s,0,y,sz,col);hx.restore()}
function fitText(s,x,y,sz,maxW,col,al){while(sz>1&&tw(s,sz)>maxW)sz--;text(s,x,y,sz,col,undefined,al);return sz}
const PCOL=['#58a8f8','#f85870'],SIDEC={PL:'#40c8b0',MB:'#f0a030',GC:'#d8a838'},SIDEN={PL:'POCKET LANTERN',MB:'MISTAKE BAY',GC:'GUTTERCROWN'};
/* what a device calls its buttons */
const BL={pad:{a:'A',b:'B',x:'X',y:'Y',lb:'LB',rb:'RB',lt:'LT',rt:'RT',start:'START'},kb1:{a:'K',b:'L',x:'J',y:'I',lb:'U',rb:'O',lt:'N',rt:'M',start:'ENTER'},kb2:{a:'5',b:'6',x:'4',y:'8',lb:'7',rb:'9',lt:'1',rt:'3',start:'ENTER'}};
/* Xbox glyphs unless BUTTON PROMPTS is set to match the device and the device is a keyboard */
const bl=(dv,b)=>SET.prompts&&dv&&BL[dv.id]?BL[dv.id][b]:GK[b];
const gp=(s,d)=>s.replace(/\{(\w+)\}/g,(m,k)=>bl(d===undefined?G.lastDev:d,k)||m);

const sgc=()=>VW<470?8:11;
const G={scr:'title',t:0,sel:0,mode:'',p:[{dev:null,ch:null,cur:0},{dev:null,ch:null,cur:10}],stage:'garden',stCur:0,pause:null,res:0,arc:null,bg:null,lastDev:null,
 matchEnd(w){if(G.mode==='team'&&teamEnd(w))return;if(G.mode==='party'){partyEnd(w);return}if(G.mode==='gc'){gcEnd(w);return}if(G.mode==='surv'||G.mode==='ta')modeEnd(w);G.scr='result';G.t=0;G.res=0;G.win=w;if(G.mode==='arcade'&&w===0){G.arc.i++}}};
function go(s){glFilter('');G.scr=s;G.t=0;G.sel=0;if(s!=='fight'&&s!=='result'&&s!=='vs'){FT.on=false;music('menu')}}
/* ---- portraits: every fighter photographed once at boot, off the 3D canvas ---- */
const PORT={};
function makePortraits(){setLight([.4,.8,.6],[1,.96,.9],[.6,.58,.62]);ADT=0;
 for(const c of CH.concat(BOSS)){const M=FM[c.id],k=c.look.k||'h',s=M.s,ty=(k==='h'||k==='robot'?15.5:k==='neck'?17:k==='dog'?8:9)*s,d=(k==='h'||k==='robot'?27:34)*s;
  setFog(shade(c.col,.5),900,2000);setCam([d*.45,ty+2,d],[0,ty,0],.5);frameBegin();drawFighter({id:'PT'+c.id,ch:c,x:0,y:0,z:0,yaw:.25,st:'idle',t:0,nowpn:1},{noshadow:true,frozen:true});frameEnd();
  const p=document.createElement('canvas');p.width=p.height=64;const sz=Math.min(cv.width,cv.height);p.getContext('2d').drawImage(cv,(cv.width-sz)/2,(cv.height-sz)/2,sz,sz,0,0,64,64);PORT[c.id]=p;ANIM.delete('PT'+c.id)}}
/* ---- the character grid: Pocket Lantern rows, each opposite directly below ---- */
const GCOLS=Math.ceil(PLS.length/2);
const VXC=()=>4*GCOLS-1;
function cellCh(i){if(i===VXC()&&SET.gcCrowns)return CHX.vexa;const row=(i/GCOLS)|0,col=i%GCOLS,k=row<2?col:GCOLS+col,L=row%2?MBS:PLS;return k<L.length?L[k]:null}
function cellOf(c){if(c.id==='vexa')return VXC();const mb=c.side==='MB',k=(mb?MBS:PLS).indexOf(c);return k<GCOLS?k+(mb?GCOLS:0):2*GCOLS+(k-GCOLS)+(mb?GCOLS:0)}
const flipCell=i=>((i/GCOLS)|0)%2?i-GCOLS:i+GCOLS;
function rndCh(side){const L=side?CH.filter(c=>c.side===side):CH;return L[(Math.random()*L.length)|0]}
function menuBg(){const a=rndCh('PL'),SP=STG.filter(x=>!x.ppl);G.bg={a,b:CHX[a.opp],stage:SP[(Math.random()*SP.length)|0].id};ANIM.delete('BG0');ANIM.delete('BG1')}
const ARCM=[['CLASSIC ARCADE','Six fights. The last one is your opposite.','arcade'],['SURVIVAL','One health bar. How many can you beat?','surv'],['TIME ATTACK','Six fights. One round each. Against the clock.','ta'],['PAY-PER-LIMB','Random fighters, one round each, first to five. Limbs come off.','ppl'],['NO PARTS RETURNED','Pick a fighter. Locked in the Rib Cage. Hits bust limbs off.','cage']];
const SOLO={arcade:1,gc:1,tour:1,surv:1,ta:1};
const MENU=[['VERSUS','Two players. One couch.','vs'],['VS CPU','You against the machine.','cpu'],['PARTY','Random fighters, random games, first to five.','party'],['ARCADE','Classic, Survival, Time Attack, Pay-Per-Limb, the cage.','arcade'],['GAME NIGHT','Eight new party games. Same couch.','night'],['GUTTERCROWN','Nine gates. A debt. The crown at the top is brass.','gc'],['TEAM BATTLE','Three each. One round a fight. The winner stays on.','team'],['TOURNAMENT','Eight fighters, one bracket. One to eight people.','tour'],['TRAINING','A dummy, no clock, a full meter.','train'],['HOW TO PLAY','','how'],['RECORDS','Who you play, and how it has gone.','rec'],['OPTIONS','','opt']];
const OPTS=[['SOUND','sfx',0,10],['MUSIC','music',0,10],['ANNOUNCER VOICE','voice',0,1],['RUMBLE','rumble',0,1],['SCREEN SHAKE','shake',0,1],['ROUNDS TO WIN','rounds',1,3],['ROUND TIMER','timer',[0,30,45,60,99]],['CPU LEVEL','cpu',1,5],['STAGE HAZARDS','hazard',0,1],['BLOOD','blood',[2,1,0]],['LIMBS COME OFF','limbs',0,1],['KO REPLAY','replay',0,1],['BUTTON PROMPTS','prompts',0,1],['PLAYER 1 HEALTH','hc1',[50,75,100,125,150]],['PLAYER 2 / CPU HEALTH','hc2',[50,75,100,125,150]],['COLOUR-BLIND HUD','cb',0,1],['KEYBOARD KEYS','keys','go']];
const CPUN=['','ASLEEP','EASY','FAIR','MEAN','NO MERCY'];
function devsHuman(){return G.p.map(p=>p.dev).filter(Boolean)}
function startMatch(){const a=G.p[0],b=G.p[1],m=G.mode;FT.f=[];
 const pty=m==='party'?G.pty.game:null,gc=m==='gc'?G.gc:null,c2=(m==='vs'||(m==='cage'&&b.dev)||((pty||gc||m==='tour'||m==='team')&&b.dev))?{type:'dev',dev:b.dev}:m==='train'?{type:'dummy',mode:0,lvl:SET.cpu}:{type:'cpu',lvl:m==='arcade'||m==='surv'||m==='ta'?G.arc.lvl:gc?gc.lvl:SET.cpu};
 startFight({ch:[a.ch,b.ch],ctl:[{type:'dev',dev:a.dev},c2],stage:G.stage,rounds:pty||gc||m==='team'||m==='surv'||m==='ta'?1:m==='train'?99:SET.rounds,timer:pty?pty.timer:gc?30+gc.gate*6:m==='train'?0:SET.timer,mode:m,party:pty,gc:!!gc,team:m==='team'});G.scr='fight';G.t=0;G.pause=null}
function arcadeNext(){const A=G.arc;if(A.i>=A.list.length){SET.arcWins=(SET.arcWins||0)+1;saveSet();go('ending');menuBg();return}const last=A.i===A.list.length-1;G.p[1].ch=CHX[A.list[A.i]];G.stage=G.p[1].ch.home;A.lvl=clamp(last?SET.cpu+1:SET.cpu-1+((A.i+1)/2|0),1,5);toVs()}
function toVs(){G.scr='vs';G.t=0;FT.on=false;buildStage(G.stage);ANIM.delete('V0');ANIM.delete('V1');music(STX[G.stage].side);sfx('sup');
 const a=G.p[0].ch,b=G.p[1].ch;let la=a.q[0],lb=b.q[0];if(a.opp===b.id){const M=MIRROR[a.side==='PL'?a.id:b.id];if(M){la=a.side==='PL'?M[0]:M[1];lb=a.side==='PL'?M[1]:M[0]}}G.vsL=[la,lb];say(a.n+' versus '+b.n)}

function uiUpdate(dt){G.t+=dt;const any=mIn(),S=G.scr;if(any.dev)G.lastDev=any.dev;
 if(S==='title'){if(!G.bg)menuBg();if(any.ok||any.start){sfx('ok');whoOpen(any.dev)}}
 else if(S==='who')whoUpdate(dt);
 else if(S==='menu'){if(any.up){G.sel=(G.sel+MENU.length-1)%MENU.length;sfx('move')}if(any.down){G.sel=(G.sel+1)%MENU.length;sfx('move')}
  if(any.back){sfx('back');whoOpen(null);return}
  if(any.ok||any.start){sfx('ok');const m=MENU[G.sel][2];if(m==='arcade'){go('arcmenu');return}menuGo(m,any)}}
 else if(S==='arcmenu'){const n=ARCM.length;if(any.up){G.sel=(G.sel+n-1)%n;sfx('move')}if(any.down){G.sel=(G.sel+1)%n;sfx('move')}if(any.back){sfx('back');go('menu');G.sel=MENU.findIndex(m=>m[2]==='arcade');return}if(any.ok||any.start){sfx('ok');menuGo(ARCM[G.sel][2],any)}}
 else if(S==='how'){if(any.left||any.right){G.howP=((G.howP||0)+(any.right?1:3))%4;sfx('move')}if(any.ok||any.back||any.start){sfx('back');go('menu');G.sel=MENU.findIndex(m=>m[2]==='how')}}
 else if(S==='opt'){if(any.up){G.sel=(G.sel+OPTS.length-1)%OPTS.length;sfx('move')}if(any.down){G.sel=(G.sel+1)%OPTS.length;sfx('move')}
  const o=OPTS[G.sel],d=(any.right||any.ok?1:0)-(any.left?1:0);
  if(d&&o[2]==='go'){sfx('ok');go('keys');G.kret=G.sel;return}
  if(d){if(Array.isArray(o[2])){const L=o[2];SET[o[1]]=L[(L.indexOf(SET[o[1]])+d+L.length)%L.length]}else{const n=o[3]-o[2]+1;SET[o[1]]=o[2]+((SET[o[1]]-o[2]+d)%n+n)%n}saveSet();sfx('move');if(o[1]==='voice'&&SET.voice)say('fight')}
  if(any.back||any.start){sfx('back');go('menu');G.sel=MENU.findIndex(m=>m[2]==='opt')}}
 else if(S==='rec')recUpdate(any);
 else if(S==='keys')keysUpdate(any);
 else if(S==='select')selUpdate();
 else if(S==='party'||S==='pwheel'||S==='pscore')partyUpdate(any,dt);
 else if(S==='gcgate'||S==='gcres'||S==='gcend')gcUpdate(any,dt);
 else if(S==='tlobby'||S==='tbr')tourUpdate(any);
 else if(S==='stage'){const n=STG.length,c=G.stCur;let k=c;const SGC=sgc();if(any.left)k=c%SGC===0?c+SGC-1:c-1;if(any.right)k=c%SGC===SGC-1?c-SGC+1:c+1;if(any.down)k=(c+SGC)%n;if(any.up)k=(c-SGC+n)%n;if(any.x)k=(Math.random()*n)|0;
  if(k!==c){G.stCur=k;sfx('move');buildStage(STG[k].id)}
  if(any.back){sfx('back');G.p[1].ch=null;if(G.mode==='team'){G.p[0].ch=null;G.p.forEach(p=>p.team=[])}if(G.mode==='vs')G.p[0].ch=null;G.scr='select';G.t=0}
  else if(any.ok||any.start){sfx('ok');G.stage=STG[G.stCur].id;toVs()}}
 else if(S==='vs'){if(G.t>3.4||(G.t>.5&&(any.ok||any.start)))startMatch()}
 else if(S==='fight'){
  if(G.pause){const P=G.pause,I=mIn(P.dev),L=pauseItems();if(P.list){if(I.x){P.fd=!P.fd;sfx('move')}if(I.ok||I.back||I.start)P.list=false;return}
   if(I.up){P.sel=(P.sel+L.length-1)%L.length;sfx('move')}if(I.down){P.sel=(P.sel+1)%L.length;sfx('move')}
   if(I.back||I.start){G.pause=null;sfx('back');return}
   if(I.ok||I.left||I.right){const k=L[P.sel][1];if(k==='dummy'){const c=FT.f[1].ctl,n=c.tape&&c.tape.length?5:4,d=I.left?n-1:1;c.mode=((c.mode||0)%n+d)%n;c.type=c.mode===3?'cpu':'dummy';if(c.mode!==0)FT.trial=null;sfx('move');return}
    if(k==='gild'){gildSet(FT.f[0],FT.f[0].ch.id!=='kaelg');sfx('move');return}
    if(k==='trial'){const n=trialsOf(FT.f[0].ch).length,cur=FT.trial?FT.trial.i:-1;let nx=cur+(I.left?-1:1);if(nx>=n)nx=-1;if(nx<-1)nx=n-1;trialSet(nx);sfx('move');return}if(!I.ok)return;sfx('ok');
    if(k==='res')G.pause=null;else if(k==='tape'){G.pause=null;tapeStart()}else if(k==='list')P.list=true;else if(k==='again'){if(G.mode==='team')teamRe();startMatch()}else if(k==='pskip'){partyNext()}else if(k==='sel'){backToSelect()}else if(k==='menu'){go('menu')}}
   return}
  for(const f of FT.f)if(f.ctl.type==='dev'&&f.ctl.dev&&f.ctl.dev.pr.start&&FT.phase!=='done'){G.pause={dev:f.ctl.dev,ix:f.ix,sel:0,list:false};sfx('ok');return}
  if(any.start&&!devsHuman().includes(any.dev)&&FT.phase!=='done'){G.pause={dev:null,ix:0,sel:0,list:false};return}
  if(!window.__hold)fightUpdate(dt)}
 else if(S==='result'){fightUpdate(dt);if(G.t<1)return;const L=resItems();if(any.up){G.res=(G.res+L.length-1)%L.length;sfx('move')}if(any.down){G.res=(G.res+1)%L.length;sfx('move')}
  if(any.ok||any.start){sfx('ok');const k=L[G.res][1];if(k==='again'){if(G.mode==='team'){teamRe();toVs()}else startMatch()}else if(k==='next')arcadeNext();else if(k==='svnext')svNext();else if(k==='svagain')svStart();else if(k==='tanext')taNext();else if(k==='taagain')taStart();else if(k==='tbr')tourAfter();else if(k==='sel')backToSelect();else go('menu')}}
 else if(S==='ending'){if(G.t>1.5&&(any.ok||any.start)){if(G.t<9){G.t=99;sfx('move')}else{sfx('ok');go('menu')}}}}
function menuGo(m,any){if(m==='how'||m==='opt'||m==='rec'){const k=G.sel;G.howP=0;go(m);G.ret=k}else if(m==='tour'){tourLobby(seatDev(0)||any.dev)}else if(m==='party'||m==='night'||m==='ppl'){G.mode='party';G.p[0]={dev:seatDev(0)||any.dev,ch:null,cur:0};G.p[1]={dev:seatDev(1,'party'),ch:null,cur:10};kb2On=seatKb2();G.pty={score:[0,0],goal:5,n:0,last:[],list:m==='night'?GNG:m==='ppl'?PPLG:null,night:m==='night',skin:m==='night'?SKIN_GN:m==='ppl'?SKIN_PPL:null};go('party')}else{G.mode=m;G.p[0]={dev:seatDev(0)||any.dev,ch:null,cur:seatCur(0),team:[]};G.p[1]={dev:seatDev(1,m),ch:null,cur:seatCur(1),team:[]};kb2On=seatKb2();go('select')}}
function backToSelect(){G.p.forEach(p=>p.team=[]);G.p[0].ch=null;G.p[1].ch=null;go('select')}
function pauseItems(){const L=[['RESUME','res'],['MOVE LIST','list']];if(G.mode==='train'){L.push(['DUMMY: '+['STANDS THERE','GUARDS','CROUCH GUARDS','FIGHTS BACK','PLAYS YOUR RECORDING','RECORDING'][FT.f[1].ctl.mode||0],'dummy'],['RECORD THE DUMMY ('+TR_REC+' SECONDS)','tape']);const k0=FT.f[0].ch;if(k0.id==='kael'||k0.id==='kaelg')L.push(['KAEL: '+(k0.id==='kaelg'?'GILDED':'VALVE TECH'),'gild']);const n=trialsOf(FT.f[0].ch).length;if(n)L.push(['COMBO TRIAL: '+(FT.trial?(FT.trial.i+1)+' OF '+n:'OFF'),'trial'])}if(G.mode==='party'){L.push(['SKIP THIS GAME','pskip'],['MAIN MENU','menu']);return L}if(G.mode==='gc'){L.push(['WALK OUT (THE DEBT STAYS)','menu']);return L}if(G.mode==='tour'){L.push(['QUIT THE TOURNAMENT','menu']);return L}L.push(['RESTART','again'],['CHARACTER SELECT','sel'],['MAIN MENU','menu']);return L}
function resItems(){if(G.mode==='surv'||G.mode==='ta')return modeRes();if(G.mode==='tour')return G.win<0?[['PLAY IT AGAIN','tbr']]:[['BACK TO THE BRACKET','tbr']];if(G.mode==='arcade')return G.win===0?[[G.arc.i>=G.arc.list.length?'THE END':'NEXT FIGHT','next'],['MAIN MENU','menu']]:[['CONTINUE','again'],['MAIN MENU','menu']];return[['REMATCH','again'],['CHARACTER SELECT','sel'],['MAIN MENU','menu']]}
/* who is choosing right now: [slot, device] */
function selTurns(){const[a,b]=G.p,m=G.mode;if(m==='cage'){if(!a.ch)return[[0,a.dev]];if(!b.ch)return[[1,b.dev||a.dev]];return[]}if(m==='vs'||m==='team'){const T=[];if(!a.ch)T.push([0,a.dev]);if(b.dev&&!b.ch)T.push([1,b.dev]);return T}
 if(!a.ch)return[[0,a.dev]];if(!SOLO[m]&&!b.ch)return[[1,a.dev]];return[]}
function selUpdate(){const[a,b]=G.p,m=G.mode;
 if((m==='vs'||m==='team'||m==='cage')&&!b.dev){for(const id in DEV){const d=DEV[id];if(d!==a.dev&&d.live&&(d.pr.a||d.pr.start)){b.dev=d;if(d===DEV.kb2)kb2On=true;sfx('ok');d.pr.a=false;return}}
  /* one keyboard, no pad: the numpad side joins with numpad 5 */ }
 for(const[i,dev]of selTurns()){const p=G.p[i],I=mIn(dev);let c=p.cur;
  if(I.left)c=c%GCOLS===0?c+GCOLS-1:c-1;if(I.right)c=c%GCOLS===GCOLS-1?c-GCOLS+1:c+1;if(I.up)c=(c+3*GCOLS)%(4*GCOLS);if(I.down)c=(c+GCOLS)%(4*GCOLS);if(I.y)c=flipCell(c);
  if(I.x){c=cellOf(rndCh())}
  if(c!==p.cur){p.cur=c;sfx('move')}
  if(I.ok){const ch=cellCh(p.cur)||rndCh(((p.cur/GCOLS)|0)%2?'MB':'PL');p.ch=ch;p.cur=cellOf(ch);sfx('ok');callSel(ch);ANIM.delete('S'+i);
   if(m==='team'){p.team.push(ch);if(p.team.length<3){p.ch=null;return}}
   if(i===0&&ch.opp&&m!=='vs'&&m!=='team'&&!SOLO[m]){b.cur=cellOf(CHX[ch.opp])}return}
  if(I.back&&m==='team'&&p.team.length){p.team.pop();sfx('back');return}
  if(I.back){sfx('back');if(i===1&&m!=='vs'&&m!=='team'&&a.ch){a.ch=null;return}if((m==='vs'||m==='team')&&i===1){b.dev=null;if(!a.ch)return;return}if(m==='cage'){go('arcmenu');G.sel=ARCM.findIndex(x=>x[2]==='cage');return}go('menu');return}}
 if(m==='vs'||m==='team'){for(let i=0;i<2;i++){const p=G.p[i];if(p.ch&&p.dev&&mIn(p.dev).back){p.ch=null;if(m==='team')p.team.pop();sfx('back')}}}
 else if(a.ch&&!selTurns().length===false){}
 const done=SOLO[m]||(m==='team'&&!b.dev)?!!a.ch:!!(a.ch&&b.ch);
 if(done){if(!G.selT)G.selT=G.t;if(G.t-G.selT>.7){G.selT=0;if(m==='team')teamBegin();if(m==='gc'){gcStart()}else if(m==='tour'){tourPicked()}else if(m==='surv'){svStart()}else if(m==='ta'){taStart()}else if(m==='cage'){G.stage='ribcage';toVs()}else if(m==='arcade'){const pool=CH.filter(c=>c!==a.ch&&c.id!==a.ch.opp).sort(()=>Math.random()-.5).slice(0,5).map(c=>c.id);pool.push(a.ch.opp||'kael');G.arc={list:pool,i:0,lvl:1};G.p[1].ch=null;arcadeNext()}
   else{G.scr='stage';G.t=0;G.stCur=STX[(Math.random()<.5?a.ch:b.ch).home].ix;buildStage(STG[G.stCur].id)}}}else G.selT=0}
function callSel(ch){say(ch.n)}

/* ---------- the 3D picture behind every screen ---------- */
const SF=[{id:'S0'},{id:'S1'}];
function uiScene(dt){const S=G.scr,t=G.t;ADT=dt;
 if(S==='gcgate'||S==='gcend'){gcScene(dt);return}
 if(S==='fight'||S==='result'||S==='pscore'||S==='gcres'){if(G.pause)ADT=0;fightDraw(G.pause?0:dt);return}
 if(S==='select'){setLight([.3,.8,.6],[1,.95,.88],[.5,.48,.56]);setFog('#141026',300,900);const wide=RN.asp>1.5,sp=wide?47:24;setCam([0,wide?13:24,wide?112:186],[0,wide?13:-9,0],.6);frameBegin();
  mPush();mT(0,-.2,0);mS(260,1,90);draw(MESH.disc,{c:[.16,.13,.26]});mPop();
  for(let i=0;i<2;i++){const p=G.p[i],turn=selTurns().some(x=>x[0]===i),ch=p.ch||(turn?cellCh(p.cur):null);if(!ch)continue;const f=SF[i];if(f.ch!==ch){f.ch=ch;ANIM.delete(f.id)}
   Object.assign(f,{x:i?sp:-sp,y:0,z:0,yaw:i?-.5:.5,st:p.ch?'win':'idle',t:t});mPush();mT(f.x,.1,0);mS(15);drawT(MESH.ring,{c:hex(PCOL[i]),a:.8,unlit:true});mPop();drawFighter(f,{})}
  frameEnd();return}
 if(S==='stage'){const id=STG[G.stCur].id,s=STX[id],R0=s.orb||(s.r||Math.max(s.hx,s.hz))*1.9+40;stageLight(id);setCam([Math.sin(t*.3)*R0,R0*.42,Math.cos(t*.3)*R0],[0,4,0],.7);frameBegin();drawStage(id,t*.3);frameEnd();return}
 if(S==='vs'||S==='pwheel'){stageLight(G.stage);const u=ss(0,.6,t),a=.5-t*.08;setCam([Math.sin(a)*74,15,Math.cos(a)*74],[0,11,0],.62);frameBegin();drawStage(G.stage,a);
  for(let i=0;i<2;i++)drawFighter({id:'V'+i,ch:G.p[i].ch,x:(i?1:-1)*lerp(60,17,u),y:0,z:0,yaw:i?-1.5708:1.5708,st:'intro',t:Math.max(0,t-1.2)},{});frameEnd();return}
 if(S==='lineup'){const U=G.lu,n=U.ids.length;stageLight(U.st);setCam(U.eye||[0,24,34+n*9],U.tgt||[0,9,0],.62);frameBegin();drawStage(U.st);
  U.ids.forEach((id,i)=>{const m=U.mv?CHX[id].MV[U.mv]:null;drawFighter(Object.assign({id:'L'+i,_spin:m&&m.spin?-U.t*4*m.spin:0,ch:CHX[id],x:(i-(n-1)/2)*15,y:0,z:0,yaw:U.yaw||0,st:U.s||'idle',t:U.t!==undefined?U.t:m?m.su+m.ac*.6:0},m?{mv:m,su:m.su,ac:m.ac,rc:m.rc}:{},U.f||{}),{})});frameEnd();return}
 /* title, menu, options, how to play, ending */
 const B=G.bg||(menuBg(),G.bg),end=S==='ending',st=end?CHX[G.p[0].ch.opp||'kael'].home:B.stage;stageLight(st);const a=t*.16+.6,D=end?52:96;setCam([Math.sin(a)*D,end?17:26,Math.cos(a)*D],[0,end?12:10,0],.66);frameBegin();drawStage(st,a);
 if(end){drawFighter({id:'BG0',ch:G.p[0].ch,x:-6,y:0,z:0,yaw:a,st:'win',t},{});drawFighter({id:'BG1',ch:CHX[G.p[0].ch.opp||'kael'],x:14,y:0,z:6,yaw:a+2,st:'ko',t:1.5},{})}
 else{drawFighter({id:'BG0',ch:B.a,x:-15,y:0,z:0,yaw:1.5708,st:'idle',t},{});drawFighter({id:'BG1',ch:B.b,x:15,y:0,z:0,yaw:-1.5708,st:'idle',t},{})}
 frameEnd()}

/* ---------- HUD ---------- */
function drawHud(){hx.setTransform(hudS,0,0,hudS,0,0);hx.clearRect(0,0,VW,VH);const S=G.scr,t=G.t,cx=VW/2;if(FT.on&&FT.flash>0&&SET.shake){hx.fillStyle='rgba(255,255,255,'+Math.min(.55,FT.flash*3.2)+')';hx.fillRect(0,0,VW,VH)}
 if(S==='title'){r('rgba(8,4,16,.35)',0,0,VW,VH);const k=Math.min(1,VW/480);logoText('POCKET LANTERN',cx,52,40*k,'#7ff0d8','#1a8a78');logoText('VS',cx,104,34*k,'#ffffff','#b0b0c8');logoText('MISTAKE BAY',cx,146,40*k,'#ffd94d','#e05a10');
  ctext('EVERYONE. AND THEIR OPPOSITE. WITH WEAPONS.',200,2,'#e8e4f5');if((t*2|0)%2)ctext(gp('PRESS  {a}',null),232,4,'#ffffff');ctext('XBOX CONTROLLER · OR K ON THE KEYBOARD',270,1,'#a8a0c0');ctext('BUILT ON THE ROOTDEEP 64 ENGINE',284,1,'#6a6488')}
 else if(S==='arcmenu'){r('rgba(8,4,16,.55)',0,0,VW,VH);logoText('ARCADE',cx,10,34,'#ffd94d','#e05a10');ARCM.forEach((m,i)=>{const on=i===G.sel,y=70+i*30;if(on)panel(cx-130,y-4,260,24,'#3a2a68','#ffd94d');ctext(m[0],y,3,on?'#ffffff':'#a8a0c0')});ctext(ARCM[G.sel][1],232,2,'#ffd94d');ctext(gp('{a} CHOOSE · {b} BACK'),282,1,'#a8a0c0')}
 else if(S==='menu'){r('rgba(8,4,16,.45)',0,0,VW,VH);logoText('POCKET LANTERN VS MISTAKE BAY',cx,18,Math.min(22,VW/24),'#ffd94d','#e05a10');
  const MS=Math.min(19.5,210/MENU.length),MZ=MS<17?2:3;MENU.forEach((m,i)=>{const on=i===G.sel,y=44+i*MS;if(on){panel(cx-110,y-2,220,MS-1.5,'#3a2a68','#ffd94d')}ctext(m[0],y,MZ,on?'#ffffff':'#a8a0c0')});ctext(MENU[G.sel][1],262,2,'#ffd94d');ctext(gp('{a} CHOOSE · {b} PLAYERS AND PROFILES'),282,1,'#a8a0c0');for(let i=0;i<2;i++){const s=G.seat[i];if(s.dev)text((i?'P2  ':'P1  ')+pfName(s.pf)+'  ·  '+s.dev.label,i?VW-6:6,4,1,PCOL[i],undefined,i?'right':'left')}}
 else if(S==='who')drawWho();
 else if(S==='how')drawHow();
 else if(S==='opt'){r('rgba(8,4,16,.6)',0,0,VW,VH);ctext('OPTIONS',10,5,'#ffd94d');const OS=Math.min(16.6,234/OPTS.length);OPTS.forEach((o,i)=>{const on=i===G.sel,y=42+i*OS,v=SET[o[1]];if(on)panel(cx-170,y-2,340,OS-.6,'#3a2a68','#ffd94d');text(o[0],cx-160,y,2,on?'#fff':'#a8a0c0');
   const s=o[2]==='go'?'CHANGE  >':o[1]==='cpu'?v+'  '+CPUN[v]:o[1]==='timer'?(v?v+' SECONDS':'OFF'):o[1]==='hc1'||o[1]==='hc2'?v+'%':o[1]==='prompts'?(v?'MATCH THE DEVICE':'XBOX'):o[1]==='blood'?['OFF','SOME','LOTS'][v]:o[3]===1?(v?'ON':'OFF'):o[3]===10?(v?'|'.repeat(v):'OFF'):String(v);rtext(s,cx+160,y,2,on?'#ffd94d':'#e8e4f5')});ctext(gp('LEFT / RIGHT CHANGE · {b} BACK'),284,1,'#a8a0c0')}
 else if(S==='rec')drawRec();
 else if(S==='keys')keysDraw();
 else if(S==='select')drawSelect();
 else if(S==='party'||S==='pwheel'||S==='pscore')drawParty();
 else if(S==='gcgate'||S==='gcres'||S==='gcend')drawGc();
 else if(S==='tlobby'||S==='tbr')drawTour();
 else if(S==='stage'){const s=STG[G.stCur];r('rgba(8,4,16,.5)',0,0,VW,44);ctext('WHERE',6,2,'#a8a0c0');logoText(s.n,cx,18,Math.min(24,VW/(s.n.length*.72)),s.side==='PL'?'#7ff0d8':'#ffd94d',s.side==='PL'?'#1a8a78':'#e05a10');
  const SGC=sgc(),cw=Math.min(84,(VW-12)/SGC),x0=cx-cw*SGC/2,y0=VH-26-Math.ceil(STG.length/SGC)*26;r('rgba(8,4,16,.6)',0,y0-26,VW,VH);ctext(s.sub,y0-21,2,'#e8e4f5');
  STG.forEach((g,i)=>{const x=x0+(i%SGC)*cw,y=y0+((i/SGC)|0)*26,on=i===G.stCur;r(on?'#ffd94d':'#0c0814',x+1,y+1,cw-2,23);r(on?'#3a2a68':g.side==='PL'?'#143a38':'#3a2410',x+2,y+2,cw-4,21);fitText(g.t,x+cw/2,y+8,1,cw-4,on?'#fff':SIDEC[g.side],'center')});
  const e=s.edge,open=e.filter(v=>!v).length;ctext((open===0?'WALLS ALL ROUND. NO RING OUTS.':open===4?'NO WALLS. RING OUTS EVERYWHERE.':'SOME WALLS. SOME EDGES.')+gp('   ·   {a} FIGHT HERE · {x} RANDOM · {b} BACK'),VH-14,1,'#a8a0c0')}
 else if(S==='vs'){const[a,b]=[G.p[0].ch,G.p[1].ch],u=ss(0,.5,t),w=cx-24;r('rgba(8,4,16,.7)',0,0,VW,62);r('rgba(8,4,16,.7)',0,VH-78,VW,78);
  fitText(a.n,12-(1-u)*200,8,5,w,SIDEC[a.side]);fitText(b.n,VW-12+(1-u)*200,8,5,w,SIDEC[b.side],'right');fitText(a.tag,12,46,1,w,'#e8e4f5');fitText(b.tag,VW-12,46,1,w,'#e8e4f5','right');
  if(t>.4)logoText('VS',cx,10,40);
  if(a.opp===b.id&&t>.6)ctext('· OPPOSITES ·',VH-98,2,'#ffd94d');
  if(t>.9)wrapPx('"'+G.vsL[0]+'"',w-8,2).slice(0,4).forEach((l,i)=>text(l,12,VH-70+i*14,2,'#ffffff'));
  if(t>1.7)wrapPx('"'+G.vsL[1]+'"',w-8,2).slice(0,4).forEach((l,i)=>rtext(l,VW-12,VH-70+i*14,2,'#ffffff'));
  ctext(STX[G.stage].n+(G.mode==='arcade'||G.mode==='ta'?'   ·   FIGHT '+(G.arc.i+1)+' OF '+G.arc.list.length:G.mode==='surv'?'   ·   SURVIVAL  ·  FIGHT '+(G.sv.n+1)+'  ·  YOUR HEALTH '+Math.round(G.sv.hp*100)+'%'+(G.sv.champ?'  ·  CHAMPION':''):''),VH-13,1,'#a8a0c0')}
 else if(S==='fight'||S==='result'){drawFightHud();if(G.pause)drawPause();if(S==='result'&&t>1)drawResult()}
 else if(S==='ending'){const c=G.p[0].ch,o=CHX[c.opp||'kael'],E=END[c.id]||['',pickStable(c.q,1)],L=wrapPx(E[1],VW-56,2),h=L.length*13+46,y=VH-h-6;r('rgba(8,4,16,.35)',0,0,VW,50);logoText(c.n+' WINS IT ALL',cx,10,Math.min(30,VW/(c.n.length+13)*1.5));
  panel(18,y,VW-36,h,'#1d1530',SIDEC[c.side]);ctext(E[0],y+6,3,SIDEC[c.side]);const n=Math.max(0,Math.floor((t-.6)*46));let k=0;L.forEach((l,i)=>{const s=l.slice(0,Math.max(0,n-k));k+=l.length+1;if(s)ctext(s,y+27+i*13,2,'#ffffff')});
  ctext(c.n+' BEAT '+o.n+(c.opp?', THEIR OPPOSITE,':'')+' AT '+STX[o.home].n+'.',y+h-13,1,'#ffd94d');if(t>1.5&&(t*2|0)%2)rtext(gp('{a}'),VW-26,y+h-13,1,'#fff')}}
function pickStable(a,from){if(G._ps!==G.scr+a[0]){G._ps=G.scr+a[0];G._pv=a[from+((Math.random()*(a.length-from))|0)]||a[0]}return G._pv}
const HOWMODES=[['VERSUS / VS CPU','One couch, or you against the machine. Pick, pick a stage, best of the Options rounds.'],
 ['ARCADE','Classic: six fights, the last your opposite, then your ending. Survival: one health bar. Time Attack: six, against a clock.'],
 ['PARTY','Random fighters, one round, one rule bent. First to five. Game Night is eight more games.'],
 ['PAY-PER-LIMB','Party on the Chopping Block. Limbs come off at 70, 45 and 20 percent. Saws take one each.'],
 ['NO PARTS RETURNED','The Rib Cage. Triple health. Hits wear a limb down until it comes off; throws tear one off.'],
 ['THE KILL','Nobody dies with a limb on. Take all four, then one hit kills. Then NO REFUNDS: X TEAR, Y SPIN, B STOMP, A SIGNATURE.'],
 ['NO LEGS','You crawl. Pick a limb off the floor with THROW when nobody is close, and throw it at them.'],
 ['GUTTERCROWN','Nine gates, one fighter, a debt. Bet on yourself between gates. The Pale Queen waits at the top.'],
 ['TEAM / TOURNAMENT','Three each, the winner stays on. Or eight fighters in a bracket, one to eight people.'],
 ['TRAINING','A dummy that can guard, fight back or play a recording. 150 combo trials. Frame data in the pause.'],
 ['OPTIONS','BLOOD, LIMBS COME OFF everywhere, hazards, the KO replay, the CPU level, rounds and the clock.']];
function drawHow(){r('rgba(8,4,16,.78)',0,0,VW,VH);const cx=VW/2,pg=G.howP||0,L=b=>pg===1||pg===2?BL[pg===1?'kb1':'kb2'][b]:GK[b];text('HOW TO PLAY',Math.max(8,cx-250),8,3,'#ffd94d');
 /* the Xbox controller is the page you land on; the two keyboard layouts are a press away */
 ['PAD','KEYBOARD','NUMPAD','THE MODES'].forEach((n,i)=>{const w=Math.min(80,(VW-170)/4-4),x=Math.min(VW-8,cx+250)-(4-i)*(w+4)+4,on=i===pg;panel(x,7,w,15,on?'#3a2a68':'#1d1530',on?'#ffd94d':'#0c0814');fitText(n,x+w/2,10,1,w-6,on?'#ffffff':'#a8a0c0','center')});
 const rows=pg===3?HOWMODES:[[pg===1?['up','left','down','right'].map(k=>keyName(kc(k))).join(' '):pg===2?'ARROW KEYS':'STICK / D-PAD','8-WAY RUN. Toward, away, and into or out of the screen. Tap sideways to step.'],[L('x')+'  HORIZONTAL','Wide swings. They catch people who step.'],[L('y')+'  VERTICAL','Heavier. Launchers live here. A sidestep makes them miss.'],[L('b')+'  KICK','Fast. Low kicks hit people who are standing and guarding.'],
  [L('a')+'  GUARD','Hold it. Standing stops highs and mids. Hold DOWN too and it stops lows.'],['TOWARD + '+L('a'),'GUARD IMPACT. Time it and their weapon bounces off. They are yours.'],[L('rb')+'  THROW','Beats guard. Hold AWAY for the back throw. Press '+L('rb')+' fast to break one.'],
  [L('lb')+' / '+L('lt')+'  SPECIALS','Two each. Every one is theirs from the games or the show. They recharge.'],[L('rt')+'  SUPER','When the meter is full.'],['RING OUT','Open edges are open. Hit them off and the round is yours. Walls hurt instead.'],
  ['STRINGS',L('x')+' '+L('x')+' '+L('x')+' · '+L('y')+' '+L('y')+' · '+L('b')+' '+L('b')+'. Add a direction to any button for a different move. '+L('start')+' shows the list.'],
  ['TWO BUTTONS',L('x')+'+'+L('y')+', '+L('y')+'+'+L('b')+' and '+L('x')+'+'+L('b')+' are three more moves. Run in and press '+L('x')+'. Hold '+L('a')+' and press '+L('y')+' to taunt.']];
 const lx=Math.max(8,cx-250),w=Math.min(VW-16,500),lw=pg===3?Math.min(150,w*.3):150;rows.forEach((o,i)=>{const y=36+i*20.5;if(pg===3)fitText(o[0],lx,y+(tw(o[0],2)>lw-6?2:0),2,lw-6,'#7ff0d8');else text(o[0],lx,y,2,'#7ff0d8');wrapPx(o[1],w-lw,1).slice(0,2).forEach((l,j)=>text(l,lx+lw,y+j*10,1,'#e8e4f5'))});ctext('LEFT / RIGHT: '+(pg===3?'THE CONTROLS':pg?'XBOX CONTROLLER OR THE OTHER KEYS':'KEYBOARD LAYOUTS, THE MODES')+'  ·  {a} / {b} BACK',VH-13,1,'#a8a0c0')}
function drawSelect(){const cx=VW/2,m=G.mode,cs=Math.min(29,(VW-12)/GCOLS),x0=cx-cs*GCOLS/2,y0=VH-cs*4-17,T=selTurns();
 r('rgba(8,4,16,.72)',0,y0-6,VW,VH);r('rgba(8,4,16,.55)',0,0,VW,20);ctext(m==='cage'?'NO PARTS RETURNED  ·  '+(G.p[1].dev?'TWO PLAYERS':'P2 PRESS A TO JOIN'):m==='vs'?'VERSUS':m==='cpu'?'VS CPU':m==='arcade'?'ARCADE':m==='surv'?'SURVIVAL':m==='ta'?'TIME ATTACK':m==='team'?'TEAM BATTLE  ·  PICK THREE EACH':m==='gc'?'GUTTERCROWN':m==='tour'?'TOURNAMENT  ·  PLAYER '+(G.tr.pick+1)+' OF '+G.tr.n+' PICKS':'TRAINING',3,2,'#ffd94d');
 for(let row=0;row<4;row++){const mb=row%2;r(mb?'rgba(240,160,48,.16)':'rgba(64,200,176,.16)',x0-3,y0+row*cs,cs*10+6,cs);
}
 for(let i=0;i<4*GCOLS;i++){const c=cellCh(i),x=x0+(i%GCOLS)*cs,y=y0+((i/GCOLS)|0)*cs;r('#0c0814',x+1,y+1,cs-2,cs-2);
  if(c){hx.drawImage(PORT[c.id],x+2,y+2,cs-4,cs-4)}else{r('#2a2240',x+2,y+2,cs-4,cs-4);text('?',x+cs/2,y+cs/2-11,4,'#ffd94d',undefined,'center')}
  for(let k=0;k<2;k++)if(G.p[k].ch===c&&c){hx.strokeStyle=PCOL[k];hx.lineWidth=3;hx.strokeRect(x+2.5,y+2.5,cs-5,cs-5)}}
 for(const[i]of T){const p=G.p[i],x=x0+(p.cur%GCOLS)*cs,y=y0+((p.cur/GCOLS)|0)*cs,pu=1+Math.sin(G.t*10)*1;hx.strokeStyle=PCOL[i];hx.lineWidth=2.5;hx.strokeRect(x-pu+1,y-pu+1,cs+pu*2-2,cs+pu*2-2);
  const lab=i===0?'1P':m==='vs'||m==='team'||(m==='cage'&&G.p[1].dev)?'2P':m==='train'?'DUMMY':'CPU';r(PCOL[i],x+(i?cs-tw(lab,1)-4:0),y-9,tw(lab,1)+4,10);text(lab,x+(i?cs-tw(lab,1)-2:2),y-9,1,'#fff',null)}
 /* who they are */
 const w=Math.min(cx-10,RN.asp>1.5?cx-70:cx-10);
 for(let i=0;i<2;i++){const p=G.p[i],turn=T.some(x=>x[0]===i),ch=p.ch||(turn?cellCh(p.cur):null),al=i?'right':'left',x=i?VW-8:8;let y=24;
  if(!ch){if(turn){text('RANDOM',x,y,4,'#ffd94d',undefined,al)}else if((m==='vs'||m==='team')&&i===1&&!p.dev){if((G.t*2|0)%2)text(gp('PLAYER 2: PRESS {a}',null),x,y+8,2,'#f85870',undefined,al);text('(SECOND PAD, OR NUMPAD 5)',x,y+24,1,'#a8a0c0',undefined,al);if(m==='team')text('OTHERWISE THE CPU BRINGS THREE AT RANDOM',x,y+36,1,'#a8a0c0',undefined,al)}
   else if(i===1&&m==='tour'){text(G.tr.ent.length?'IN SO FAR: '+G.tr.ent.map(e=>e.ch.n).join(', '):'EIGHT GO IN.',x,y+8,1,'#a8a0c0',undefined,al)}else if(i===1&&m==='gc'){text('NINE GATES. THE PALE QUEEN HOLDS THE LAST.',x,y+8,1,'#a8a0c0',undefined,al)}else if(i===1&&m!=='arcade'&&m!=='vs'){text(m==='train'?'THEN PICK A DUMMY':'THEN PICK WHO YOU FIGHT',x,y+8,1,'#a8a0c0',undefined,al)}else if(i===1&&m==='arcade')text('SIX FIGHTS. YOUR OPPOSITE IS LAST.',x,y+8,1,'#a8a0c0',undefined,al);continue}
  if(m==='team'&&p.team)fitText((p.ch?'':'PICK '+(p.team.length+1)+' OF 3   ')+p.team.map(c=>c.n).join(' · '),x,y0-24,1,cx-12,PCOL[i],al);
  fitText(ch.n,x,y,4,w,p.ch?'#ffffff':SIDEC[ch.side],al);y+=25;fitText(ch.tag,x,y,1,w,'#e8e4f5',al);y+=12;
  fitText(WPN[ch.wpn][1],x,y,1,w,'#ffd94d',al);y+=12;
  if(RN.asp>1.25){fitText(ch.sp[0].n+' · '+ch.sp[1].n,x,y,1,w,'#a8f0ff',al);y+=11;fitText('SUPER: '+ch.su.n,x,y,1,w,'#ff9a6b',al);y+=11;fitText(ch.opp?'OPPOSITE: '+CHX[ch.opp].n:'NOBODY\'S OPPOSITE. YOU TOOK HER CROWN.',x,y,1,w,'#a8a0c0',al)}
  if(p.ch){if(RN.asp>1.5)text('READY',cx+(i?.76:-.76)*cx,214,3,PCOL[i],undefined,'center');else text('READY',x,y0-38,2,PCOL[i],undefined,al)}}
 ctext(gp('{a} PICK · {b} BACK · {x} RANDOM · {y} FLIP TO THEIR OPPOSITE'),VH-13,1,'#a8a0c0');ctext('EVERY MISTAKE BAY OPPOSITE SITS RIGHT BELOW THEIR POCKET LANTERN ONE',y0-12,1,'#ffd94d')}
function bar(x,y,w,h,v,red,col,flip){r('#0c0814',x-1,y-1,w+2,h+2);r('#3a1420',x,y,w,h);const rw=w*clamp(red,0,1),vw=w*clamp(v,0,1);r('#ffffff',flip?x+w-rw:x,y,rw,h);r(col,flip?x+w-vw:x,y,vw,h);r('rgba(255,255,255,.3)',flip?x+w-vw:x,y,vw,2)}
function drawFightHudCore(){if(!FT.f.length)return;const cx=VW/2,bw=cx-30,train=FT.cfg.mode==='train';
 for(const f of FT.f){const i=f.ix,x=i?cx+20:10,hp=f.hp/f.max,c=f.ch,al=i?'left':'right',ex=i?x:x+bw,ox=i?x+bw:x,oal=i?'right':'left';
  bar(x,10,bw,10,hp,f.red/f.max,hp>.5?'#ffd94d':hp>.22?'#ff9a3c':'#ff4a4a',!i);
  r('#0c0814',x-1,22,bw+2,4);const gw=bw*f.gg/100;r(f.gg<35?((time*10|0)%2?'#ff4a4a':'#ffb0a0'):'#58a8f8',i?x:x+bw-gw,23,gw,2);
  hx.drawImage(PORT[c.id],i?VW-30:8,28,22,22);hx.strokeStyle=PCOL[i];hx.lineWidth=1.5;hx.strokeRect(i?VW-30:8,28,22,22);
  fitText(c.n,i?VW-34:34,28,2,bw-80,'#ffffff',oal);const lab=f.ctl.type==='dev'?seatLab(i,f.ctl.dev):f.ctl.type==='cpu'?'CPU':'DUMMY';text(lab,i?VW-34:34,41,1,PCOL[i],undefined,oal);
  if(!train)for(let k=0;k<Math.min(5,FT.cfg.rounds);k++){const px=i?cx+22+k*9:cx-29-k*9;r('#0c0814',px,28,7,7);r(k<f.wins?'#ffd94d':'#3a3350',px+1,29,5,5)}
  /* meter and specials */
  const mw=Math.min(120,cx-60),mx=i?VW-10-mw:10,my=VH-14,full=f.meter>=100;r('#0c0814',mx-1,my-1,mw+2,8);r('#201838',mx,my,mw,6);const fw=mw*f.meter/100;r(full?((time*8|0)%2?'#ffffff':'#ffd94d'):'#b060f0',i?mx+mw-fw:mx,my,fw,6);
  const dv=f.ctl.dev,hum=f.ctl.type==='dev';if(full)fitText((hum?bl(dv,'rt')+'  ':'')+c.su.n,i?VW-10:10,my-13,2,cx-20,(time*8|0)%2?'#ffd94d':'#ffffff',oal);
  for(let k=0;k<2;k++){const sy=my-(full?37:25)+k*11,rdy=f.cd[k]<=0,s=(hum?bl(dv,k?'lt':'lb')+' ':'')+c.sp[k].n;fitText(s,i?VW-10:10,sy,1,cx-20,rdy?'#a8f0ff':'#5a5478',oal)}
  if(progd(f)&&(time*6|0)%2)text('PROGRAMMED',i?VW-34:34,49,1,'#40ff90',undefined,oal);
  if(f.chain>1){const o=FT.f[1-i],hx2=i?VW-14:14;text(f.chain+' HITS',hx2,84,4,'#ffd94d',undefined,oal)}
  const C=FT.call[i];if(C&&!C.big){const a=Math.min(1,C.t*3);hx.globalAlpha=a;wrapPx(C.txt,cx-24,2).slice(0,3).forEach((l,j)=>text(l,i?VW-12:12,56+j*13,2,SIDEC[c.side],undefined,oal));hx.globalAlpha=1}}
 if(!train){const tm=FT.cfg.timer?String(Math.ceil(FT.timer)):'∞';ctext(tm,4,5,FT.timer<10&&FT.cfg.timer?'#ff4a4a':'#ffffff')}else ctext('TRAINING',8,2,'#ffd94d');
 const PB=[],LH=FSZ[2]*1.15;for(const p of FT.pop){const q=project(p.x,p.y+Math.min(11,(p.t0-p.t)*14),p.z);if(q){const lg=p.txt.length>20;let X=lg?clamp(q.x,VW*.36,VW*.64):q.x,Y=lg?Math.max(52,q.y):q.y;const W=Math.min(VW*.68,tw(p.txt,2))/2+4;
  for(let k=0;k<6;k++){const hit=PB.find(b=>Math.abs(b[0]-X)<b[1]+W&&Math.abs(b[2]-Y)<LH);if(!hit)break;Y=hit[2]-LH}PB.push([X,W,Y]);
  hx.globalAlpha=Math.min(1,p.t*4);if(lg)fitText(p.txt,X,Y,2,VW*.68,p.c,'center');else text(p.txt,X,Y,2,p.c,undefined,'center');hx.globalAlpha=1}}
 for(let i=0;i<2;i++){const C=FT.call[i];if(C&&C.big){const u=Math.min(1,(2.2-C.t)*6),px=Math.min(34,VW/(C.txt.length*.7));r('rgba(8,4,16,.6)',0,VH*.62-6,VW,px+14);logoText(C.txt,VW/2+(1-u)*(i?300:-300),VH*.62,px,'#ffffff',FT.f[i].ch.col);if(FT.freeze>0){const ps=58,pxx=i?VW-ps-14:14,py=VH*.62-ps-12;r(PCOL[i],pxx-2,py-2,ps+4,ps+4);hx.drawImage(PORT[FT.f[i].ch.id],pxx,py,ps,ps);text('SUPER',i?pxx-6:pxx+ps+6,py+ps-14,2,'#ffd94d',undefined,i?'right':'left')}}}
 if(FT.ann){const A=FT.ann,u=Math.min(1,(A.t0-A.t)*8),px=Math.min(44,VW/(A.txt.length*.68))*(1.6-.6*u);hx.globalAlpha=Math.min(1,A.t*5);logoText(A.txt,cx,112-px/2,px);hx.globalAlpha=1}
 if(FT.phase==='win'&&FT.quote&&FT.pt>.5){const f=FT.f[FT.quote.ix],L=wrapPx('"'+FT.quote.txt+'"',VW-80,2).slice(0,4),h=L.length*14+22,y=VH-h-52;panel(30,y,VW-60,h,'#1d1530',SIDEC[f.ch.side]);text(f.ch.n,38,y+4,1,SIDEC[f.ch.side]);L.forEach((l,j)=>ctext(l,y+16+j*14,2,'#ffffff'))}
 if(train&&!G.pause){{const hs='{start}: MOVE LIST, COMBO TRIALS, DUMMY SETTINGS';ctext(VW<480?'{start}: TRAINING MENU':hs,VH-28,1,'#a8a0c0')};trialHud();tapeHud()}
 if(FT.cfg.party&&FT.phase!=='intro'&&!FT.cine)partyHud();if(FT.hzL&&!FT.cine){hx.globalAlpha=Math.min(1,FT.hzL.t*2);ctext(FT.hzL.txt,62,2,(time*6|0)%2?'#ff7a6b':'#ffd94d');hx.globalAlpha=1}if(FT.phase==='replay'&&(time*2|0)%2)text('REPLAY',14,62,3,'#ff4a4a');
 if(FT.cfg.gc&&!FT.cine)gcHud();if(FT.cfg.team)teamHud();if(FT.cfg.mode==='tour'&&!FT.cine)tourHud();
 if(!FT.cine)drawOv();narrHud();if(FT.cine)drawCine()}

/* HASBARA's screens, after Knockout's: the command desk, then the mind. The words on the screens are Knockout's
   (IDF HASBARA DESK, TARGET, THREAD, TALKING PTS, POSTING..., SHIFTING, SENT!, WAIT..., WHO IS THE BAD GUY?,
   MIND: RECALIBRATED). INSTALLING NARRATIVE and the talking points under it are new; the points are Zeke's. */
function drawCine(){const C=FT.cine,t=C.t,v=C.o,f=C.f,cx=VW/2,D=1.75;if(C.k==='gild'){drawGild(C);return}if(C.k==='pod'){drawPod(C);return}
 if(t<D){const k=t/D;r('#070a10',0,0,VW,VH);r('#0c1622',16,24,VW-32,58);for(let i=0;i*19<VW-32;i++)r('#12304a',16+i*19,24,1,58);for(let j=0;j<4;j++)r('#12304a',16,24+j*15,VW-32,1);
  for(let i=0;i<16;i++)if(((t*5+i)|0)%2)r('#40ff90',26+(i*37)%(VW-56),28+(i*17)%48,2,2);ctext('COMMAND',10,1,'#4a8a7a');
  const mw=Math.min(118,(VW-40)/3),mh=94,my=96,gap=(VW-3*mw)/4;
  for(let i=0;i<3;i++){const x=gap+i*(mw+gap);r('#202834',x-3,my-3,mw+6,mh+6);r('#060a0e',x,my,mw,mh);r('#202834',x+mw/2-4,my+mh+3,8,12);hx.globalAlpha=.8+.2*Math.sin(t*30+i*2);
   if(i===0){text('IDF',x+6,my+6,2,'#40ff90');text('HASBARA',x+6,my+22,2,'#40ff90');text('DESK',x+6,my+38,2,'#40ff90');for(let j=0;j<2;j++)r('#2a8a5a',x+6,my+62+j*10,12+((t*90+j*27)%(mw-30)),4)}
   if(i===1){hx.drawImage(PORT[v.ch.id],x+mw/2-30,my+6,60,60);const rr=31+Math.sin(t*10)*3;hx.strokeStyle='#ff4040';hx.lineWidth=2;hx.beginPath();hx.arc(x+mw/2,my+36,rr,0,6.2832);hx.stroke();r('#ff4040',x+3,my+36,14,1);r('#ff4040',x+mw-17,my+36,14,1);r('#ff4040',x+mw/2,my+2,1,10);fitText('TARGET: '+v.ch.n,x+6,my+mh-16,1,mw-12,'#ff6060')}
   if(i===2){const L=['THREAD','TALKING PTS','POSTING...','SHIFTING'],n=Math.min(L.length,1+Math.floor(k*5));for(let j=0;j<n;j++)fitText(L[j],x+6,my+6+j*15,2,mw-12,j===n-1&&k<.86?'#ffffff':'#40c0ff');r('#163040',x+6,my+mh-12,mw-12,6);r('#40c0ff',x+6,my+mh-12,(mw-12)*Math.min(1,k*1.15),6);
    if(k>.84){r('#062010',x+mw/2-30,my+26,60,26);r('#40ff90',x+mw/2-28,my+28,56,22);text('SENT!',x+mw/2,my+30,3,'#062010',undefined,'center')}}
   hx.globalAlpha=1}
  r('#3a3a48',0,VH-70,VW,1);r('#2a2a34',0,VH-69,VW,6);r('#16161e',0,VH-63,VW,63);const typ=((t*16)|0)%2;
  hx.drawImage(PORT[f.ch.id],36,VH-108+typ,52,52);r('#0a0a0e',96,VH-74,70,5);for(let i=0;i<12;i++)if(((t*24+i*3)|0)%4===0)r('#40ff90',99+i*5.5,VH-73,3,2);
  fitText(f.ch.n+' IS PLOTTING THE HASBARA',cx,VH-40,2,VW-40,'#40ff90','center');if(t<.08)r('#ffffff',0,0,VW,VH);return}
 const tt=t-D,cy=VH/2;r('#1a0a2a',0,0,VW,VH);
 for(let i=0;i<20;i++){hx.save();hx.translate(cx,cy);hx.rotate(i/20*6.2832+tt*1.5);hx.fillStyle=i%2?'#2a1240':'#3a1a58';hx.fillRect(0,-5,VW,10);hx.restore()}
 const ps=128,px=cx-ps/2+(tt<.25?R(-3,3):0),py=cy-ps/2-10;r('#ffffff',px-4,py-4,ps+8,ps+8);hx.drawImage(PORT[v.ch.id],px,py,ps,ps);
 for(const ex of[px+ps*.37,px+ps*.63]){const ey=py+ps*.47;hx.fillStyle='#ffffff';hx.beginPath();hx.arc(ex,ey,13,0,6.2832);hx.fill();for(let i=0;i<34;i++){const a=i*.42+tt*14,rr=i*.36;r(i%2?'#7a2ab0':'#141018',ex+Math.cos(a)*rr-1.5,ey+Math.sin(a)*rr-1.5,3,3)}}
 ctext(tt<.3?'WAIT...':'WHO IS THE BAD GUY?',py-30,3,'#ffffff');
 if(tt>.35){const n=Math.min(3,Math.floor((tt-.35)*4.5)),u=Math.min(1,(tt-.35)/.85),bw=Math.min(240,VW-60);text('INSTALLING NARRATIVE',cx-bw/2,py+ps+8,1,'#40ff90');r('#163040',cx-bw/2,py+ps+19,bw,5);r('#40ff90',cx-bw/2,py+ps+19,bw*u,5);
  for(let j=0;j<n;j++)fitText('> '+HBTP[(v.ch.ix+j*3)%HBTP.length],cx-bw/2,py+ps+28+j*10,1,bw,'#8affc0')}
 if(tt>1.15&&(tt*10|0)%2)ctext('MIND: RECALIBRATED',py+ps+62,3,'#f8e060')}
function drawPause(){const P=G.pause,cx=VW/2;r(P.list?'rgba(8,4,16,.94)':'rgba(8,4,16,.72)',0,0,VW,VH);
 if(P.list){const f=FT.f[P.ix],c=f.ch,d=f.ctl.dev,B={X:bl(d,'x'),Y:bl(d,'y'),B:bl(d,'b')};ctext(c.n+' · '+WPN[c.wpn][1],8,3,SIDEC[c.side]);const cwd=Math.min(262,(VW-20)/2),lx=cx-cwd-2,rx=cx+6,kw=cwd*.36,nw=cwd-kw-32;
  CMD.forEach((m,i)=>{const mv=c.MV[m[1]],col=i<10?lx:rx,y=32+(i%10)*14,k=m[0].replace(/[XYB]/g,s=>B[s]).replace(/>/g,'TOWARD +').replace(/</g,'AWAY +').replace(/v/g,'DOWN +').replace(/r/,'RUNNING +');sqText(k,col,y,1,kw-4,'#ffd94d');if(P.fd){const F=frameData(c,mv);sqText(mv.nm,col+kw,y,1,nw-52,'#fff');rtext(F.su+' · '+F.ac+' · '+F.rc+'   '+F.d,col+cwd-30,y,1,'#a8f0ff')}else sqText(mv.nm,col+kw,y,1,nw,'#fff');text(mv.lv==='H'?'HIGH':mv.lv==='L'?'LOW':'MID',col+cwd-28,y,1,mv.lv==='H'?'#ff9a6b':mv.lv==='L'?'#7fd0e8':'#a8f080')});
  if(P.fd)ctext('FRAMES AT 60 A SECOND:  STARTUP · ACTIVE · RECOVERY   DAMAGE',VH-26,1,'#a8f0ff');
  const y=178;text(bl(d,'lb'),lx,y,2,'#a8f0ff');text(c.sp[0].n,lx+50,y,2,'#fff');text(bl(d,'lt'),lx,y+16,2,'#a8f0ff');text(c.sp[1].n,lx+50,y+16,2,'#fff');text(bl(d,'rt'),lx,y+32,2,'#ff9a6b');text(c.su.n+'  (FULL METER)',lx+50,y+32,2,'#fff');
  text(bl(d,'rb'),lx,y+48,2,'#ffd94d');text('THROW · AWAY + '+bl(d,'rb')+' BACK THROW',lx+50,y+48,2,'#fff');text('TOWARD + '+bl(d,'a'),lx,y+64,1,'#ffd94d');text('GUARD IMPACT',lx+kw,y+64,1,'#fff');text('HOLD '+bl(d,'a')+' + '+bl(d,'y'),rx,y+64,1,'#ffd94d');sqText('TAUNT (BUILDS METER)',rx+kw,y+64,1,cwd-kw-4,'#fff');text('DOWN + '+bl(d,'a'),lx,y+76,1,'#ffd94d');text('CROUCH GUARD (STOPS LOWS, HIGHS MISS)',lx+kw,y+76,1,'#fff');
  ctext('{a} / {b} BACK  ·  '+bl(d,'x')+' FRAME DATA '+(P.fd?'OFF':'ON'),VH-13,1,'#a8a0c0');return}
 const L=pauseItems();ctext('PAUSED',40,5,'#ffd94d');L.forEach((m,i)=>{const on=i===P.sel,y=96+i*26;if(on)panel(cx-130,y-4,260,23,'#3a2a68','#ffd94d');ctext(m[0],y,3,on?'#fff':'#a8a0c0')})}
function drawResultCore(){const cx=VW/2,L=resItems(),w=G.win,y0=VH-40-L.length*24;r('rgba(8,4,16,.55)',0,y0-40,VW,VH);
 ctext(G.mode==='vs'||(G.mode==='cage'&&G.p[1].dev)?'PLAYER '+(w+1)+' WINS':w===0?'YOU WIN':'YOU LOSE',y0-34,4,PCOL[w]);
 L.forEach((m,i)=>{const on=i===G.res,y=y0+i*24;if(on)panel(cx-110,y-4,220,22,'#3a2a68','#ffd94d');ctext(m[0],y,3,on?'#fff':'#a8a0c0')})}

/* ---------- TEAM BATTLE: three each, one round a fight, the winner stays on with what they have left plus a quarter of their bar ---------- */
function teamBegin(){const[a,b]=G.p;if(!b.dev){b.team=[];while(b.team.length<3){const c=rndCh();if(!b.team.includes(c))b.team.push(c)}}G.tm={team:[a.team.slice(),b.team.slice()]};teamRe()}
function teamRe(){const T=G.tm;T.ix=[0,0];T.hp=[1,1];G.p[0].ch=T.team[0][0];G.p[1].ch=T.team[1][0]}
function teamReset(){const T=G.tm;for(const f of FT.f){f.hp=f.red=Math.max(1,Math.round(f.max*T.hp[f.ix]))}FT.ann.txt='FIGHT '+(T.ix[0]+T.ix[1]+1)}
/* true when the team battle goes on; false when a team is out and the ordinary result screen should take over */
function teamEnd(w){const T=G.tm;if(w<0){startMatch();return true}const l=1-w;T.ix[l]++;T.hp[w]=Math.min(1,FT.f[w].hp/FT.f[w].max+.25);T.hp[l]=1;if(FT.f[w].ch.id==='kaelg')G.p[w].ch=CHX.kaelg;if(T.ix[l]>=3){T.ix[l]=3;return false}G.p[l].ch=T.team[l][T.ix[l]];toVs();return true}
function teamHud(){const T=G.tm,cx=VW/2;for(let i=0;i<2;i++)for(let k=0;k<3;k++){const x=i?cx+38+k*15:cx-51-k*15,y=27,out=k<T.ix[i],cur=k===T.ix[i];r(cur?PCOL[i]:'#0c0814',x-1,y-1,14,14);hx.globalAlpha=out?.25:1;hx.drawImage(PORT[T.team[i][k].id],x,y,12,12);hx.globalAlpha=1;if(out){r('#ff4a4a',x,y+5,12,2)}}}
