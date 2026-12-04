/* =====================================================================
   extras.js - stage hazards, the KO replay, and the records.
   All of it is new for this game. The hazard banners that quote a game
   or the show are that stage's own words; the rest are ours.
   ===================================================================== */
/* ---------------- stage hazards ----------------
   Every so often the arena joins in. A hazard belongs to nobody: it is spawned once for each fighter so it can hit
   either of them, it can be guarded, and it gives no meter and no combo to the other side. Options turns them off. */
const HZ_M={super:0,neutral:1,dmgK:1};
function hzPair(mk){for(const f of FT.f)mk(f)}
function hzDrops(fx,n,m,o){const P=[];for(let i=0;i<n;i++){const p=i<2?[FT.f[i].x+R(-6,6),FT.f[i].z+R(-6,6)]:rndFloor();P.push([p[0],p[1],1+i*.22])}
 hzPair(f=>P.forEach(p=>sDrop(f,p[0],p[1],p[2],Object.assign({r:11,fall:{fx,sc:(o&&o.sc)||1.3,t:.22},rest:{t:.7},boom:'soft',m:Object.assign({d:7,eff:'kd',push:40,chip:.2},m)},HZ_M,o))))}
function hzRun(what,n,spd,m,o){const S=FT.stage,along=S.r?Math.random()<.5:S.hx>=S.hz,dir=Math.random()<.5?1:-1,ext=(S.r||(along?S.hx:S.hz))+34,wid=(S.r||(along?S.hz:S.hx))-8,L=[];
 for(let i=0;i<n;i++)L.push([R(-wid,wid),i*R(16,30)]);const chrs=o&&Array.isArray(o.chr)?o.chr:null;
 hzPair(f=>L.forEach((l,i)=>{const x=along?-dir*(ext+l[1]):l[0],z=along?l[0]:-dir*(ext+l[1]);sRun(f,x,z,along?dir*1.5708:(dir>0?0:3.14159),spd,Object.assign({r:7,life:(ext*2+l[1]+20)/spd,m:Object.assign({d:7,push:110,eff:'kd',chip:.2},m)},what,HZ_M,o,chrs?{chr:chrs[i%chrs.length]}:null))}))}
const SHZ={
 garden:['THE SPROUTS ARE LOOSE',()=>hzRun({obj:'sprout',hopy:1},6,150,{d:5})],
 hearth:['THE ROOF IS COMING IN',()=>hzDrops('rock',5)],
 vault:['THE VAULT IS LEAKING',()=>hzDrops('water',6,{d:5,push:90},{boom:'water'})],
 core:['THE CORE SPITS',()=>hzDrops('rock',6,{d:8},{col:[1,.5,.2]})],
 sunkeep:['ARCHERS ON THE WALL',()=>hzDrops('arrow',7,{d:5,eff:null,stun:.35},{r:8})],
 lantern:['THE LANTERN FLICKERS',()=>hzDrops('light',5,{d:6},{sc:2})],
 prison:['WE ARE IN CHARGE HERE',()=>hzRun({},4,140,{d:6},{chr:['inmate1','inmate2','inmate3','guard']})],
 slop:['RECOMMENDED FOR YOU',()=>hzDrops('ad',6,{d:5})],
 cinder:['A VALVE LETS GO',()=>hzDrops('bar',5,{d:8})],
 debate:['THE BLEACHERS ARE THROWING CHAIRS',()=>hzDrops('chairo',6,{d:6})],
 stand:['TOMATOES 2 FOR $5',()=>hzDrops('box',6,{d:5})],
 gas:['SOMEBODY DID NOT STOP',()=>hzRun({obj:'car'},1,210,{d:10,push:170,eff:'launch'},{r:11})],
 hall:['RECOUNT',()=>hzDrops('page',8,{d:4,eff:null,stun:.4},{r:9})],
 data:['SOMEBODY PRESSED IT',()=>hzDrops('glitch',5,{d:8})],
 pier:['GEESE',()=>hzRun({obj:'goose',hopy:1},5,160,{d:4})],
 lanes:['GUTTER BALL',()=>hzRun({obj:'rock',roll:1},3,190,{d:6,push:150})],
 studio:['A WORD FROM OUR SPONSORS',()=>hzDrops('ad',6,{d:5})],
 cellar:['THE HOUSE PAYS OUT',()=>hzDrops('coin',9,{d:3,eff:null,stun:.3},{r:7,sc:2})],
 dogpark:['ZOOMIES',()=>hzRun({},3,230,{d:6},{chr:['louie','beef','louie']})],
 tribunal:['DENIED',()=>hzDrops('stampo',5,{d:7})],
 pit:['THE CROWD IS THROWING THINGS',()=>hzDrops('bottle',8,{d:4,eff:null,stun:.35},{r:8})]};
function hzTick(dt){FT.hzT-=dt;if(FT.hzT>0)return;FT.hzT=R(12,17);const H=SHZ[FT.stage.id];if(!H)return;H[1]();
 FT.hzL={txt:H[0],t:2.4};sfx('sup')}

/* ---------------- the KO replay ----------------
   The last few seconds of a deciding round are kept, frame by frame, and shown again from the other side. */
const RPN=190;
function rpRecord(){const R0=FT.rec||(FT.rec=[]);R0.push(FT.f.map(f=>Object.assign({},f,{id:'R'+f.ix})));if(R0.length>RPN)R0.shift()}
function rpWanted(w){if(!SET.replay||w<0||!FT.rec||FT.rec.length<60)return false;const m=FT.cfg.mode,last=FT.f[w].wins+1>=FT.cfg.rounds;if(!last)return false;
 if(m==='vs'||m==='cpu'||m==='arcade'||m==='tour')return true;if(m==='team')return G.tm.ix[1-w]>=2;if(m==='gc')return G.gc.gate>=GCN&&w===0;return false}
function rpStart(){FT.phase='replay';FT.pt=0;FT.rp=0;ANIM.delete('R0');ANIM.delete('R1');FT.ann=null}
function rpTick(dt){FT.rp+=dt*60*1.25;const skip=FT.pt>.4&&FT.f.some(f=>f.ctl.type==='dev'&&f.ctl.dev&&(f.ctl.dev.pr.a||f.ctl.dev.pr.start));return skip||FT.rp>=FT.rec.length-1}
function rpFrame(){return FT.rec[Math.min(FT.rec.length-1,FT.rp|0)]}
function rpCam(){const F=rpFrame(),L=F[1-FT.winner],W=F[FT.winner],u=FT.rp/FT.rec.length,A=CAMF.a+2.3+u*1.1,mx=lerp(W.x,L.x,.65),mz=lerp(W.z,L.z,.65),D=lerp(100,72,u);CAMF.aa=A;
 setCam([mx+Math.sin(A)*D,13+D*.17+L.y*.3,mz+Math.cos(A)*D],[mx,9+L.y*.4,mz],.62)}

/* ---------------- records ---------------- */
function recOf(id){const S=SET.st||(SET.st={});return S[id]||(S[id]=[0,0])}
function recMatch(w){if(FT.cfg.mode==='train'||FT.cfg.mode==='party')return;let any=false;/* player 1's side goes to the profile in seat 1 (SET mirrors it); player 2's goes to seat 2's profile, or nowhere for a guest */
 const f0=FT.f[0],f1=FT.f[1],p2=G.seat[1].pf;if(f0.ctl.type==='dev'){const s=recOf(f0.ch.form||f0.ch.id);s[0]++;if(w===0)s[1]++;SET.games=(SET.games||0)+1;any=true}
 if(f1.ctl.type==='dev'&&p2&&p2!==PFA&&f1.ctl.dev===G.seat[1].dev){const S=p2.st||(p2.st={}),s=S[f1.ch.form||f1.ch.id]||(S[f1.ch.form||f1.ch.id]=[0,0]);s[0]++;if(w===1)s[1]++;p2.games=(p2.games||0)+1;any=true}
 if(any){seatLast();saveSet()}}
function recUpdate(any){if(any.y){if(G.wipe&&G.t-G.wipe<2){for(const k of['st','games','arcWins','tourWins','gcCrowns','gcBest','tr','svBest','svTop','svTopBy','taBest','taTop','taTopBy','gnWins','pplBelts','cageKills','taSplit'])delete SET[k];saveSet();G.wipe=0;sfx('boom')}else{G.wipe=G.t;sfx('move')}}
 if(any.back||any.start||any.ok){sfx('back');go('menu');G.sel=MENU.findIndex(m=>m[2]==='rec')}}
function drawRec(){const cx=VW/2,S=SET.st||{};r('rgba(8,4,16,.7)',0,0,VW,VH);ctext('RECORDS',10,5,'#ffd94d');
 const L=Object.keys(S).filter(k=>CHX[k]&&S[k][0]).map(k=>[CHX[k],S[k][0],S[k][1]]).sort((a,b)=>b[1]-a[1]||b[2]-a[2]).slice(0,10),w=Math.min(250,cx-14),x=cx-w-6;
 text('WHO YOU PLAY',x,52,1,'#a8a0c0');rtext('PLAYED   WON   RATE',x+w,52,1,'#a8a0c0');
 if(!L.length){fitText('NOBODY YET.',x,70,2,w,'#e8e4f5');fitText('GO AND HIT SOMEONE.',x,88,2,w,'#e8e4f5')}
 L.forEach((e,i)=>{const y=64+i*19;r(i%2?'rgba(255,255,255,.04)':'rgba(255,255,255,.08)',x,y,w,18);hx.drawImage(PORT[e[0].id],x+1,y+1,16,16);fitText(e[0].n,x+21,y+3,2,w-140,'#ffffff');rtext(String(e[1]),x+w-88,y+3,2,'#e8e4f5');rtext(String(e[2]),x+w-48,y+3,2,'#7ff0d8');rtext(Math.round(e[2]/e[1]*100)+'%',x+w-4,y+3,2,'#ffd94d')});
 const T=SET.tr||{},done=Object.keys(T).reduce((n,k)=>n+T[k].filter(Boolean).length,0),all=typeof trialCount==='function'?trialCount():0,rx=cx+6,rows=[['MATCHES PLAYED',SET.games||0],['ARCADE CLEARED',SET.arcWins||0],['BEST SURVIVAL RUN',SET.svTop?SET.svTop+' ('+SET.svTopBy+')':'-'],['FASTEST TIME ATTACK',SET.taTop?fmtT(SET.taTop)+' ('+SET.taTopBy+')':'-'],['GAME NIGHTS WON',SET.gnWins||0],['CLEAVER BELTS',SET.pplBelts||0],['CAGE KILLS',SET.cageKills||0],['TOURNAMENTS WON',SET.tourWins||0],['BRASS CROWNS TAKEN',SET.gcCrowns||0],
  ['BEST GUTTERCROWN LEDGER',SET.gcBest===undefined?'-':(SET.gcBest<0?'-':'+')+Math.abs(SET.gcBest)],['COMBO TRIALS CLEARED',done+' OF '+all],['FIGHTERS PLAYED',Object.keys(S).filter(k=>S[k][0]).length+' OF '+(CH.length+(SET.gcCrowns?1:0))]];
 text('ON THIS MACHINE',rx,52,1,'#a8a0c0');rows.forEach((e,i)=>{const y=64+i*Math.min(19,210/rows.length);r(i%2?'rgba(255,255,255,.04)':'rgba(255,255,255,.08)',rx,y,w,Math.min(18,210/rows.length-1));const v=String(e[1]),vs=tw(v,2)>w*.42?1:2;fitText(e[0],rx+5,y+3,2,w-tw(v,vs)-16,'#e8e4f5');text(v,rx+w-5,y+3+(vs===1?2:0),vs,'#ffd94d',undefined,'right')});
 const arm=G.wipe&&G.t-G.wipe<2;ctext(arm?'PRESS {y} AGAIN TO WIPE EVERYTHING':'{b} BACK · {y} WIPE THE RECORDS',VH-13,1,arm?'#ff7a6b':'#a8a0c0')}
