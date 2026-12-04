/* =====================================================================
   FIVE HOLE — Merv's drills (GOT NEXT's drills board: bronze / silver / gold,
   pay = base + per point, medal bonus the first time you earn it),
   homies (play with the same linemate and they get better beside you),
   and play calls for your line (1 / 2 / 3, or tap the PLAY chip).
   ===================================================================== */
const DRILLS=[
 {id:'tgt',n:'TOP SHELF',time:45,medals:[10,16,22],pay:[20,4],unit:'PTS',d:'Empty net, pucks all over the zone, 45 seconds. Skate to one and shoot. A goal is 1, the lit side of the net is 2. From the hash marks or further out, or it does not count.',tip:'Aim with the left stick as you let it go. The light moves every puck.'},
 {id:'one',n:'ONE-TIMERS',time:60,medals:[3,6,9],pay:[20,12],unit:'GOALS',mate:1,goalie:1,d:'June feeds you from the corner. Beat the goalie as often as you can in a minute.',tip:'Call for it with PASS, then hold the right stick up (or SHOOT) before it gets there.'},
 {id:'gate',n:'THE WEAVE',low:1,medals:[11.5,9,7.6],pay:[30,0],unit:'SEC',d:'Carry the puck through six gates, then bury it. Fastest time.',tip:'TURBO on the straights, let go of it in the turns.'},
 {id:'keep',n:'KEEP-AWAY',time:45,medals:[12,20,30],pay:[20,3],unit:'SEC',foes:2,d:'Two of them, one of you, no nets worth mentioning. Every second the puck is on your stick is a point.',tip:'Deke when they lunge. Use the whole sheet.'}];
const MEDN=['','BRONZE','SILVER','GOLD'],MEDC=['#a8a0c0','#d08a50','#d8dce8','#ffd94d'],MEDB=[0,30,75,150];
const drillOf=id=>DRILLS.find(d=>d.id===id);
function medalOf(D,v){const m=D.medals;return D.low?(v<=m[2]?3:v<=m[1]?2:v<=m[0]?1:0):(v>=m[2]?3:v>=m[1]?2:v>=m[0]?1:0)}
function drillNew(cfg){const D=drillOf(cfg.drill);return{D,t:D.low?0:D.time,pts:0,set:0,loose:0,gate:0,done:false,msg:0,gates:D.id==='gate'?[[-62,-30],[-34,30],[-6,-30],[22,30],[50,-30],[80,18]]:null}}
function drillDrop(){const G=GM,pk=G.puck,y=G.P[G.you];let x,z,n=0;do{x=rnd(22,84);z=rnd(-46,46)}while(hyp(x-y.x,z-y.z)<34&&n++<9);Object.assign(pk,{x,z,y:0,vx:0,vz:0,vy:0,own:null,gown:null,to:null,hot:false,sup:false});G.dr.wait=1;G.dr.loose=0;G.dr.lit=Math.random()<.5?-1:1}
function drillGive(q){const G=GM,pk=G.puck;Object.assign(pk,{x:q.x,z:q.z,y:0,vx:0,vz:0,vy:0,own:q,gown:null,to:null,hot:false,sup:false,onet:false});G.dr.loose=0}
function drillSetup(){const G=GM,dr=G.dr,y=G.P[G.you],id=dr.D.id;dr.set=1;for(const p of G.P){p.vx=p.vz=0;p.st='skate';p.chg=0}
 if(id==='tgt'){y.x=40;y.z=0;drillDrop()}
 else if(id==='one'){y.x=70;y.z=12;const m=G.P.find(p=>p!==y&&p.team===y.team);if(m){m.feeder=1;m.x=108;m.z=-52;drillGive(m)}G.gkq=[.62,.5]}
 else if(id==='gate'){y.x=-104;y.z=0;y.yaw=1.5708;drillGive(y)}
 else{y.x=0;y.z=0;drillGive(y);let i=0;for(const p of G.P)if(p.team!==y.team){p.x=70;p.z=i++?30:-30}}
 call(dr.D.n,dr.D.low?'GO':'GO · '+dr.D.time+' SECONDS','#ffd94d',1);fxs('whistle')}
/* runs at the top of matchStep; the ordinary sim does the skating and the puck */
function drillStep(dt){const G=GM,dr=G.dr,D=dr.D,pk=G.puck,y=G.P[G.you];
 if(G.phase==='intro'||G.phase==='faceoff'){if(G.pt>1.2||dr.set){G.phase='live';G.pt=0;if(!dr.set)drillSetup()}return}
 if(G.phase!=='live'||dr.done)return;
 if(D.low)dr.t+=dt;else{dr.t-=dt;if(dr.t<=0){dr.t=0;drillEnd();return}}
 if(D.id==='keep'){if(pk.own===y)dr.pts+=dt}
 else if(D.id==='gate'){const g=dr.gates[dr.gate];if(g&&pk.own===y&&hyp(y.x-g[0],y.z-g[1])<11){dr.gate++;fxs('pass');if(dr.gate>=dr.gates.length)call('NOW BURY IT','','#58d078')}if(dr.t>60){drillEnd();return}}
 /* a puck nobody has comes back: to you, or to June in the corner */
 const to=D.id==='one'?G.P.find(p=>p.feeder):y;
 if(D.id==='tgt'){if(pk.own===y)dr.wait=0;else if(!dr.wait){dr.loose+=dt;if(dr.loose>1.3||Math.abs(pk.x)>GX+2)drillDrop()}}
 else if(D.id!=='keep'){if(pk.gown||(!pk.own&&!pk.to))dr.loose+=dt;else if(pk.own&&pk.own!==y&&pk.own!==to)dr.loose+=dt;else dr.loose=0;
  if(to&&(dr.loose>(pk.gown?.6:D.id==='one'?1.3:1.5)||Math.abs(pk.x)>GX+2))drillGive(to)}}
function drillGoal(team){const G=GM,dr=G.dr,D=dr.D,pk=G.puck,y=G.P[G.you];G.cheer=1.2;
 if(D.id==='tgt'){const far=hyp(GX-y.x,y.z)>=36,two=pk.z*dr.lit>GW*.12;if(team!==0){}else if(!far)call('TOO CLOSE','BACK TO THE HASH MARKS','#e84a5f');else{dr.pts+=two?2:1;fxs('horn');call(two?'LIT SIDE! +2':'+1','','#58d078')}drillDrop()}
 else if(D.id==='one'){if(team===0){dr.pts++;fxs('horn');call(pk.onet?'ONE-TIMER!':'GOAL','','#58d078');G.shake=.3}const m=G.P.find(p=>p.feeder);drillGive(m||y)}
 else if(D.id==='gate'){if(team===0&&dr.gate>=dr.gates.length){fxs('horn');dr.pts=Math.round(dr.t*10)/10;drillEnd()}else{if(team===0)call('GATES FIRST','','#e84a5f');drillGive(y)}}
 else{if(team!==0){dr.pts=Math.max(0,dr.pts-3);call('THEY SCORED','-3','#e84a5f')}y.x=0;y.z=0;drillGive(y)}}
function drillEnd(){const G=GM,dr=G.dr,D=dr.D;if(dr.done)return;dr.done=true;const v=D.low?(dr.gate>=dr.gates.length&&dr.pts?dr.pts:99):Math.floor(dr.pts);dr.score=v;dr.medal=medalOf(D,v);
 G.phase='over';G.pt=0;G.over={win:dr.medal?0:1};fxs('horn');call(dr.medal?MEDN[dr.medal]+' MEDAL':'NO MEDAL',D.low?(v>=99?'DID NOT FINISH':v.toFixed(1)+' SEC'):v+' '+D.unit,MEDC[dr.medal],1);for(const p of G.P){p.st=dr.medal?'celeb':'sad';p.t=0}}
function drillFeeder(p,I){const pk=GM.puck,y=GM.P[GM.you],dx=108-p.x,dz=-52-p.z,l=hyp(dx,dz);I.mx=l>5?dx/l:0;I.mz=l>5?dz/l:0;I.turbo=false;I.bHeld=false;p.ai.fd=(p.ai.fd||0)+DT;
 if(pk.own===p){if(y&&(GM.t-y.callT<.9||p.ai.fd>1.7)&&hyp(y.x-p.x,y.z-p.z)>24){p.passTo=y;I.a=true;p.ai.fd=0}}else p.ai.fd=0}
function drillResult(G,L){const dr=G.dr,D=dr.D,v=dr.score,m=dr.medal,B=S.dr[D.id]||(S.dr[D.id]={b:D.low?99:0,m:0});let hc=D.pay[0]+(D.low?0:Math.round(v*D.pay[1]));
 L.push([D.n,D.low?(v>=99?'DNF':v.toFixed(1)+' SEC'):v+' '+D.unit],['THE WORK','+'+hc+' HC']);
 if(m>B.m){hc+=MEDB[m]-MEDB[B.m];L.push(['NEW MEDAL: '+MEDN[m],'+'+(MEDB[m]-MEDB[B.m]),MEDC[m]]);B.m=m}else if(m)L.push([MEDN[m]+' AGAIN','',MEDC[m]]);
 if(D.low?v<B.b:v>B.b){B.b=v;L.push(['YOUR BEST','','#7de3ff'])}
 if(!m){const n=D.medals[0];L.push(['BRONZE IS '+(D.low?n+' SEC':n+' '+D.unit),'','#a8a0c0'])}
 life('drills');lifeMax('drillMedals',DRILLS.reduce((a,d)=>a+((S.dr[d.id]||{}).m||0),0));
 return{hc,rep:3+m*5,title:D.n+(m?' · '+MEDN[m]:'')}}
function drillHud(){const G=GM,dr=G.dr,D=dr.D;if(!dr.set)return;const w=150,x=(VW-w)/2;panel(x,5,w,20,'rgba(29,21,48,.9)');
 const v=D.low?dr.t.toFixed(1):D.id==='keep'?Math.floor(dr.pts):dr.pts,nx=D.medals[medalOf(D,D.low?dr.t:dr.pts)]; 
 text(D.n,x+6,8,1,'#a8a0c0');text(D.low?'GATE '+Math.min(dr.gate+1,dr.gates.length)+' OF '+dr.gates.length:(nx!==undefined?'NEXT MEDAL '+nx:'GOLD PACE'),x+6,16,1,'#7de3ff');
 rtext(String(v),x+w-44,7,3,'#fff');if(!D.low)rtext(Math.ceil(dr.t)+'s',x+w-6,9,2,dr.t<10?'#e84a5f':'#ffd94d');else rtext('SEC',x+w-6,11,1,'#ffd94d')}
function drillDraw(){const G=GM,dr=G.dr,D=dr.D;
 if(dr.gates)dr.gates.forEach((g,i)=>{const nx=i===dr.gate,dn=i<dr.gate,r=nx?10+Math.sin(time*8):8;mPush();mT(g[0],.32,g[1]);mS(r,1,r);draw(MESH.ring,{c:dn?[.2,.6,.3]:nx?[1,.85,.2]:[.75,.78,.9],unlit:true});mPop();
  if(!dn)for(const s of[-1,1]){mPush();mT(g[0],0,g[1]+s*9);mS(.5,.6,.5);draw(RK.crate,{c:nx?[1,.6,.1]:[.9,.5,.2]});mPop()}if(nx)sprite(g[0],7,g[1],16,[1,.85,.3],.5,true)});
 if(D.id==='tgt'&&dr.lit){sprite(GX+1,5,dr.lit*GW*.6,11+2*Math.sin(time*6),[1,.6,.1],.8,true);mPush();mT(GX-1,.32,dr.lit*GW*.56);mS(GW*.42,1,GW*.42);draw(MESH.disc,{c:[1,.7,.2],unlit:true});mPop();const pk=G.puck;if(dr.wait)sprite(pk.x,6,pk.z,12,[1,.85,.3],.45,true)}}
function drillsMenu(){openMenu({title:"MERV'S DRILLS",sub:'Medals pay once each. The work pays every time.',rows:()=>[{t:'THE MOVES',col:'#7de3ff',d:'Every deke and pass, and how to do it.',on:movesMenu},{t:'SHOOTOUT',r:S.soBest?'BEST '+S.soBest+' FOR 5':'',d:'Five breakaways. 20 HC a goal, a medal for three or more.',on:()=>{closeAll();startGame({mode:'so',tier:Math.min(S.tier,3)})}}].concat(
  DRILLS.map(D=>{const B=S.dr[D.id]||{b:0,m:0};return{t:D.n,r:B.m?MEDN[B.m]+' · '+(D.low?B.b.toFixed(1)+'s':B.b):(B.b&&B.b<99?String(B.b):'NO MEDAL'),rc:MEDC[B.m],d:D.d+' '+D.tip+' Medals: '+D.medals.join(' / ')+(D.low?' sec.':'.'),on:()=>{closeAll();startGame({mode:'dr',drill:D.id,tier:Math.min(S.tier,3)})}}}))})}
/* ---- homies ---- */
const HMN=['','LINEMATE','HOMIE','DAY ONE'],HMT=[3,8,20];
const hmLv=id=>{const n=(S.hm&&S.hm[id])|0;return n>=HMT[2]?3:n>=HMT[1]?2:n>=HMT[0]?1:0};
function homieUp(cfg,win,L){let chem=0;for(const id of cfg.mates||[]){if(!CHX[id])continue;const a=hmLv(id);S.hm[id]=(S.hm[id]|0)+1;const b=hmLv(id);chem+=a;if(b>a)L.push([CHX[id].n+': '+HMN[b],'+'+b*2+' ON YOUR LINE','#f078a8'])}
 lifeMax('homies',Object.keys(S.hm).filter(i=>hmLv(i)>=2).length);if(chem&&win){L.push(['CHEMISTRY','+'+chem*12,'#f078a8']);return chem*12}return 0}
function homiesMenu(){const R=Object.keys(S.hm).filter(i=>CHX[i]).sort((a,b)=>S.hm[b]-S.hm[a]).slice(0,14).map(i=>{const l=hmLv(i),n=S.hm[i];return[CHX[i].n,(l?HMN[l]+' +'+l*2:'')+' · '+n+(l<3?' / '+HMT[l]:'')+' GAMES',l?'#f078a8':'#a8a0c0']});
 infoMenu('YOUR LINE',R.length?R:[['NOBODY YET','','#a8a0c0','Draft somebody, play a game. Three games together and they are a linemate: +2 to everything when they skate with you. Eight: +4. Twenty: +6. A win with them pays extra.']])}
/* ---- play calls ---- */
const PLAYS=[['SPREAD','Your line plays it straight.'],['CRASH','Both of them go to the net when you have it.'],['HOME','They stay back and keep it safe.']];
function playSet(n){const G=GM;if(!G||G.playc===n)return;G.playc=n;sfx('ok');call('PLAY: '+PLAYS[n][0],PLAYS[n][1],'#7de3ff')}
function playInput(){const G=GM;if(!G||G.dr||G.so||G.md.size<2||G.net==='guest')return;if(KEYS.Digit1)playSet(0);else if(KEYS.Digit2)playSet(1);else if(KEYS.Digit3)playSet(2)}
function playAI(p,A,c,d){const k=GM.playc;if(!k||GM.you<0||p.team!==GM.P[GM.you].team)return;const s=p.slot===1?-1:1;
 if(k===1){A.tx=d*(GX-20);A.tz=s*11;A.turbo=p.stam>30}else{A.tx=clamp(c.x-d*52,-GX+30,GX-30);A.tz=s*24;A.turbo=false}}
function playChip(){const G=GM;if(G.dr||G.so||G.md.size<2||G.cfg.mode==='hub'||G.net==='guest'||G.phase==='over')return;const k=G.playc|0,w=Math.max(58,tw('PLAY',1)+tw('SPREAD',1)+16),x=VW-w-6,y=portrait?52:30;
 panel(x,y,w,13,'rgba(29,21,48,.85)',k?'#7de3ff':undefined);text('PLAY',x+4,y+3,1,'#a8a0c0');rtext(PLAYS[k][0],x+w-4,y+3,1,k?'#7de3ff':'#fff');HIT.push({x:x-4,y:y-4,w:w+8,h:21,fn:()=>playSet((k+1)%3)})}
