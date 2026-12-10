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
 {id:'puck',n:'P-U-C-K',time:900,medals:[1,3,4],pay:[25,15],unit:'LETTERS TO SPARE',merv:1,goalie:1,d:'Big Merv\'s shooting game. Make one and he has to match it, same spot, same shot. Miss a match and you take a letter. Four letters spells PUCK and you are done.',tip:'Buttons: a tap is a SNAP, a short wind is a WRIST, a full wind is a SLAP (the word shows as you wind). Two sticks: flick up, roll round, pull and push. Stand on the ring when you match.'},
 /* v0.56 skills night at the Pond: the regulars' marks are the medals (June, Brick, then Merv) */
 {id:'hard',n:'HARDEST SHOT',time:30,medals:[130,145,156],pay:[20,0],unit:'KM/H',skills:1,d:'Skills night. Thirty seconds, an empty net, all the pucks you want. Your hardest one that goes in counts, from the hash marks or further.',tip:'Hold SHOOT all the way, and skate into it with TURBO: your speed goes on the reading.'},
 {id:'corn',n:'FOUR CORNERS',time:45,medals:[3,5,7],pay:[20,6],unit:'CORNERS',skills:1,d:'Skills night. Hit the lit corner. The top two need it lifted, the bottom two flat along the ice. Hit it and the next one lights.',tip:'Aim with the left stick. Right stick held up lifts it, a quick snap keeps it low.'},
 {id:'lap',n:'FASTEST LAP',low:1,medals:[11.5,10,9],pay:[30,0],unit:'SEC',skills:1,d:'Skills night. One lap of the sheet through the nine gates, behind both nets. No puck, just legs.',tip:'TURBO on the straights, carve wide behind the nets.'},
 {id:'keep',n:'KEEP-AWAY',time:45,medals:[12,20,30],pay:[20,3],unit:'SEC',foes:2,d:'Two of them, one of you, no nets worth mentioning. Every second the puck is on your stick is a point.',tip:'Deke when they lunge. Use the whole sheet.'}];
const MEDN=['','BRONZE','SILVER','GOLD'],MEDC=['#a8a0c0','#d08a50','#d8dce8','#ffd94d'],MEDB=[0,30,75,150];
const drillOf=id=>DRILLS.find(d=>d.id===id)||(id==='school'?SCHOOL:null);
function medalOf(D,v){const m=D.medals;return D.low?(v<=m[2]?3:v<=m[1]?2:v<=m[0]?1:0):(v>=m[2]?3:v>=m[1]?2:v>=m[0]?1:0)}
const SKW=['JUNE','BRICK','MERV'],LAPG=[[90,-66],[RX-10,-38],[RX-10,38],[90,66],[0,72],[-90,66],[-RX+10,38],[-RX+10,-38],[-90,-66]];
function drillNew(cfg){const D=drillOf(cfg.drill);return{D,t:D.low?0:D.time,pts:0,set:0,loose:0,gate:0,done:false,msg:0,gates:D.id==='gate'?[[-62,-30],[-34,30],[-6,-30],[22,30],[50,-30],[80,18]]:D.id==='lap'?LAPG.map(g=>g.slice()):null}}
function drillDrop(){const G=GM,pk=G.puck,y=G.P[G.you];let x,z,n=0;do{x=rnd(22,84);z=rnd(-46,46)}while(hyp(x-y.x,z-y.z)<34&&n++<9);Object.assign(pk,{x,z,y:0,vx:0,vz:0,vy:0,own:null,gown:null,to:null,hot:false,sup:false});G.dr.wait=1;G.dr.loose=0;G.dr.lit=Math.random()<.5?-1:1}
function drillGive(q){const G=GM,pk=G.puck;Object.assign(pk,{x:q.x,z:q.z,y:0,vx:0,vz:0,vy:0,own:q,gown:null,to:null,hot:false,sup:false,onet:false});G.dr.loose=0}
function drillSetup(){const G=GM,dr=G.dr,y=G.P[G.you],id=dr.D.id;dr.set=1;for(const p of G.P){p.vx=p.vz=0;p.st='skate';p.chg=0}
 if(id==='school'){schoolSetup(G,dr,y);call('STICK SCHOOL','LESSON 1 OF '+dr.L.length,'#7de3ff',1);fxs('whistle');return}
 if(id==='tgt'){y.x=40;y.z=0;drillDrop()}
 else if(id==='one'){y.x=70;y.z=12;const m=G.P.find(p=>p!==y&&p.team===y.team);if(m){m.feeder=1;m.x=108;m.z=-52;drillGive(m)}G.gkq=[.62,.5]}
 else if(id==='puck')puckSetup(G,dr,y);
 else if(id==='gate'){y.x=-104;y.z=0;y.yaw=1.5708;drillGive(y)}
 else if(id==='hard'||id==='corn'){y.x=GX-70;y.z=0;y.yaw=1.5708;drillGive(y);dr.cn=Math.floor(Math.random()*4)}
 else if(id==='lap'){y.x=0;y.z=-66;y.yaw=1.5708;Object.assign(G.puck,{x:0,z:0,y:0,vx:0,vz:0,vy:0,own:null,gown:null,to:null,hot:false})}
 else{y.x=0;y.z=0;drillGive(y);let i=0;for(const p of G.P)if(p.team!==y.team){p.x=70;p.z=i++?30:-30}}
 call(dr.D.n,dr.D.low?'GO':dr.D.id==='puck'?'SPELL IT AND YOU LOSE':'GO · '+dr.D.time+' SECONDS','#ffd94d',1);fxs('whistle')}
/* runs at the top of matchStep; the ordinary sim does the skating and the puck */
function drillStep(dt){const G=GM,dr=G.dr,D=dr.D,pk=G.puck,y=G.P[G.you];
 if(G.phase==='intro'||G.phase==='faceoff'){if(G.pt>1.2||dr.set){G.phase='live';G.pt=0;if(!dr.set)drillSetup()}return}
 if(G.phase!=='live'||dr.done)return;
 if(D.id==='school'){schoolStep(dt);return}
 if(D.low)dr.t+=dt;else{dr.t-=dt;if(dr.t<=0){dr.t=0;drillEnd();return}}
 if(D.id==='puck'){puckStep(dt);return}
 if(D.id==='keep'){if(pk.own===y)dr.pts+=dt}
 else if(D.id==='lap'){const g=dr.gates[dr.gate];if(g&&hyp(y.x-g[0],y.z-g[1])<12){dr.gate++;fxs('pass');if(dr.gate>=dr.gates.length){fxs('horn');dr.pts=Math.round(dr.t*10)/10;drillEnd()}}if(dr.t>60&&!dr.done)drillEnd();return}
 else if(D.id==='hard'||D.id==='corn'){if(pk.rel!==dr.rel){dr.rel=pk.rel;if(pk.relK==='shot'&&pk.last===y){{const f=fwd(y),fv=Math.max(0,y.vx*f[0]+y.vz*f[1]);dr.cur=Math.round(hyp(pk.vx,pk.vz)*.5+(D.id==='hard'?fv*.14:0))}dr.far=hyp(GX-y.x,y.z)>=36;if(D.id==='hard'&&dr.far)pop(dr.cur+' KM/H',y.x,16,y.z,'#ffd94d')}}}
 else if(D.id==='gate'){const g=dr.gates[dr.gate];if(g&&pk.own===y&&hyp(y.x-g[0],y.z-g[1])<11){dr.gate++;fxs('pass');if(dr.gate>=dr.gates.length)call('NOW BURY IT','','#58d078')}if(dr.t>60){drillEnd();return}}
 /* a puck nobody has comes back: to you, or to June in the corner */
 const to=D.id==='one'?G.P.find(p=>p.feeder):y;
 if(D.id==='tgt'){if(pk.own===y)dr.wait=0;else if(!dr.wait){dr.loose+=dt;if(dr.loose>1.3||Math.abs(pk.x)>GX+2)drillDrop()}}
 else if(D.id!=='keep'){if(pk.gown||(!pk.own&&!pk.to))dr.loose+=dt;else if(pk.own&&pk.own!==y&&pk.own!==to)dr.loose+=dt;else dr.loose=0;
  if(to&&(dr.loose>(pk.gown?.6:D.id==='one'?1.3:1.5)||Math.abs(pk.x)>GX+2))drillGive(to)}}
function drillGoal(team){const G=GM,dr=G.dr,D=dr.D,pk=G.puck,y=G.P[G.you];if(D.id==='school'){schoolGoal(team);return}G.cheer=1.2;if(D.id==='puck'){puckDone(true);return}
 if(D.id==='tgt'){const far=hyp(GX-y.x,y.z)>=36,two=pk.z*dr.lit>GW*.12;if(team!==0){}else if(!far)call('TOO CLOSE','BACK TO THE HASH MARKS','#e84a5f');else{dr.pts+=two?2:1;fxs('horn');call(two?'LIT SIDE! +2':'+1','','#58d078')}drillDrop()}
 else if(D.id==='one'){if(team===0){dr.pts++;fxs('horn');call(pk.onet?'ONE-TIMER!':'GOAL','','#58d078');G.shake=.3}const m=G.P.find(p=>p.feeder);drillGive(m||y)}
 else if(D.id==='hard'){if(team===0){if(!dr.far)call('TOO CLOSE','BACK TO THE HASH MARKS','#e84a5f');else{const v=dr.cur||0;fxs('horn');if(v>dr.pts){dr.pts=v;call(v+' KM/H','NEW BEST','#58d078')}else call(v+' KM/H','BEST '+dr.pts,'#a8a0c0')}}y.x=GX-70;y.z=0;drillGive(y)}
 else if(D.id==='corn'){if(team===0){const c=[[-1,1],[1,1],[-1,0],[1,0]][dr.cn],side=sgn(pk.z)===c[0]&&Math.abs(pk.z)>GW*.3,ht=c[1]?pk.y>4.6:pk.y<3;if(!dr.far)call('TOO CLOSE','BACK TO THE HASH MARKS','#e84a5f');else if(side&&ht){dr.pts++;fxs('horn');call('CORNER!','+1','#58d078');let n;do n=Math.floor(Math.random()*4);while(n===dr.cn);dr.cn=n}else call(!side?'WRONG SIDE':c[1]?'LIFT IT':'KEEP IT DOWN','','#e84a5f')}y.x=GX-70;y.z=rnd(-20,20);drillGive(y)}
 else if(D.id==='gate'){if(team===0&&dr.gate>=dr.gates.length){fxs('horn');dr.pts=Math.round(dr.t*10)/10;drillEnd()}else{if(team===0)call('GATES FIRST','','#e84a5f');drillGive(y)}}
 else{if(team!==0){dr.pts=Math.max(0,dr.pts-3);call('THEY SCORED','-3','#e84a5f')}y.x=0;y.z=0;drillGive(y)}}
function drillEnd(){const G=GM,dr=G.dr,D=dr.D;if(dr.done)return;dr.done=true;const v=D.low?(dr.gate>=dr.gates.length&&dr.pts?dr.pts:99):Math.floor(dr.pts);dr.score=v;dr.medal=medalOf(D,v);
 G.phase='over';G.pt=0;G.over={win:dr.medal?0:1};fxs('horn');call(dr.medal?MEDN[dr.medal]+' MEDAL':'NO MEDAL',D.low?(v>=99?'DID NOT FINISH':v.toFixed(1)+' SEC'):v+' '+D.unit,MEDC[dr.medal],1);for(const p of G.P){p.st=dr.medal?'celeb':'sad';p.t=0}}
function drillFeeder(p,I){if(p.feeder>=3){schoolAI(p,I);return}if(p.feeder===2){puckFoe(p,I);return}const pk=GM.puck,y=GM.P[GM.you],dx=108-p.x,dz=-52-p.z,l=hyp(dx,dz);I.mx=l>5?dx/l:0;I.mz=l>5?dz/l:0;I.turbo=false;I.bHeld=false;p.ai.fd=(p.ai.fd||0)+DT;
 if(pk.own===p){if(y&&(GM.t-y.callT<.9||p.ai.fd>1.7)&&hyp(y.x-p.x,y.z-p.z)>24){p.passTo=y;I.a=true;p.ai.fd=0}}else p.ai.fd=0}
function drillResult(G,L){if(G.dr.D.id==='school')return schoolResult(G,L);const dr=G.dr,D=dr.D,v=dr.score,m=dr.medal,B=S.dr[D.id]||(S.dr[D.id]={b:D.low?99:0,m:0});let hc=D.pay[0]+(D.low?0:Math.round(v*D.pay[1]));
 L.push([D.n,D.id==='puck'?(dr.pk.L[1]>=4?(dr.pk.L[0]?'YOU WIN · YOU HAD '+'PUCK'.slice(0,dr.pk.L[0]):'YOU WIN · CLEAN'):'YOU SPELLED IT'):D.low?(v>=99?'DNF':v.toFixed(1)+' SEC'):v+' '+D.unit],['THE WORK','+'+hc+' HC']);
 if(m>B.m){hc+=MEDB[m]-MEDB[B.m];L.push(['NEW MEDAL: '+MEDN[m],'+'+(MEDB[m]-MEDB[B.m]),MEDC[m]]);B.m=m}else if(m)L.push([MEDN[m]+' AGAIN','',MEDC[m]]);
 if(D.low?v<B.b:v>B.b){B.b=v;L.push(['YOUR BEST','','#7de3ff'])}
 if(!m){const n=D.medals[0];L.push(['BRONZE IS '+(D.low?n+' SEC':n+' '+D.unit),'','#a8a0c0'])}
 if(D.skills){if(m)L.push(['YOU BEAT '+SKW[m-1]+'\'S MARK','',MEDC[m]]);if(m<3)L.push([SKW[m]+'\'S MARK IS '+D.medals[m]+' '+D.unit,'','#a8a0c0'])}
 life('drills');lifeMax('drillMedals',DRILLS.reduce((a,d)=>a+(d.skills?0:((S.dr[d.id]||{}).m||0)),0));lifeMax('skillsGold',DRILLS.filter(d=>d.skills&&((S.dr[d.id]||{}).m||0)>=3).length);
 return{hc,rep:3+m*5,title:D.n+(m?' · '+MEDN[m]:'')}}
function drillHud(){const G=GM,dr=G.dr,D=dr.D;if(!dr.set)return;if(D.id==='school'){schoolHud();return}if(D.id==='puck'){puckHud(dr);return}const w=150,x=(VW-w)/2;panel(x,5,w,20,'rgba(29,21,48,.9)');
 const v=D.low?dr.t.toFixed(1):D.id==='keep'?Math.floor(dr.pts):dr.pts,nx=D.medals[medalOf(D,D.low?dr.t:dr.pts)]; 
 text(D.n,x+6,8,1,'#a8a0c0');text(D.low?'GATE '+Math.min(dr.gate+1,dr.gates.length)+' OF '+dr.gates.length:(nx!==undefined?(D.skills?'BEAT '+SKW[medalOf(D,D.low?dr.t:dr.pts)]+' '+nx:'NEXT MEDAL '+nx):D.skills?'MERV IS BEAT':'GOLD PACE'),x+6,16,1,'#7de3ff');
 rtext(String(v),x+w-44,7,3,'#fff');if(!D.low)rtext(Math.ceil(dr.t)+'s',x+w-6,9,2,dr.t<10?'#e84a5f':'#ffd94d');else rtext('SEC',x+w-6,11,1,'#ffd94d')}
function drillDraw(){const G=GM,dr=G.dr,D=dr.D;if(D.id==='school')schoolDraw();if(dr.pk)puckDraw(dr);
 if(dr.gates)dr.gates.forEach((g,i)=>{const nx=i===dr.gate,dn=i<dr.gate,r=nx?10+Math.sin(time*8):8;mPush();mT(g[0],.32,g[1]);mS(r,1,r);draw(MESH.ring,{c:dn?[.2,.6,.3]:nx?[1,.85,.2]:[.75,.78,.9],unlit:true});mPop();
  if(!dn)for(const s of[-1,1]){mPush();mT(g[0],0,g[1]+s*9);mS(.5,.6,.5);draw(RK.crate,{c:nx?[1,.6,.1]:[.9,.5,.2]});mPop()}if(nx)sprite(g[0],7,g[1],16,[1,.85,.3],.5,true)});
 if(D.id==='corn'&&dr.cn!==undefined){const c=[[-1,1],[1,1],[-1,0],[1,0]][dr.cn],z=c[0]*GW*.68,yy=c[1]?7.6:1.6;sprite(GX+1,yy,z,9+2*Math.sin(time*7),[1,.6,.1],.85,true)}
 if(D.id==='tgt'&&dr.lit){sprite(GX+1,5,dr.lit*GW*.6,11+2*Math.sin(time*6),[1,.6,.1],.8,true);mPush();mT(GX-1,.32,dr.lit*GW*.56);mS(GW*.42,1,GW*.42);draw(MESH.disc,{c:[1,.7,.2],unlit:true});mPop();const pk=G.puck;if(dr.wait)sprite(pk.x,6,pk.z,12,[1,.85,.3],.45,true)}}
function drillsMenu(){openMenu({title:"MERV'S DRILLS",sub:'Medals pay once each. The work pays every time.',rows:()=>[{t:'STICK SCHOOL',col:'#58d078',r:S.school?'GRADUATED':'START HERE',rc:S.school?'#58d078':'#ffd94d',d:'Big Merv shows you the sticks, one thing at a time: skate, stickhandle, every shot, deke, pass, check, score. About three minutes.',on:startSchool},{t:'THE MOVES',col:'#7de3ff',d:'Every deke and pass, and how to do it.',on:movesMenu},{t:'SHOOTOUT',r:S.soBest?'BEST '+S.soBest+' FOR 5':'',d:'Five breakaways. 20 HC a goal, a medal for three or more.',on:()=>{closeAll();startGame({mode:'so',tier:Math.min(S.tier,3)})}}].concat(
  DRILLS.map(D=>{const B=S.dr[D.id]||{b:0,m:0};return{t:D.n,r:B.m?MEDN[B.m]+' · '+(D.low?B.b.toFixed(1)+'s':B.b):(B.b&&B.b<99?String(B.b):'NO MEDAL'),rc:MEDC[B.m],d:D.d+' '+D.tip+(D.skills?' Marks: '+SKW.map((w,i)=>w+' '+D.medals[i]).join(' / '):' Medals: '+D.medals.join(' / '))+(D.low?' sec.':'.'),on:()=>{closeAll();startGame({mode:'dr',drill:D.id,tier:D.skills?0:Math.min(S.tier,3)})}}}))})}
/* ---- P-U-C-K: Big Merv's shooting game (a playground shooting game, on ice).
   The setter shoots from anywhere. Make it and the other one must match it: same spot, same shot.
   Miss the match and that's a letter. The setter keeps setting until they miss. Four letters: P, U, C, K. ---- */
const PKS=[['THE SLOT',GX-36,0,0],['THE HIGH SLOT',GX-62,8,1],['THE POINT',GX-88,0,1],['THE LEFT DOT',GX-46,-30,0],['THE RIGHT DOT',GX-46,30,0],['THE LEFT PIPE',GX-16,-24,0],['THE RIGHT PIPE',GX-16,24,0],['THE LEFT HASH',GX-60,-40,1],['THE RIGHT HASH',GX-60,40,1]];
const PKSAY={set:['{S}. {K}. ...THEN I NAP.','FROM {S}, SMALL ONE. {K} SHOT.','{S}. {K}. LIKE IN THE OLD DAYS.'],make:['...WARM.','THE NET IS COZY.','I DID NOT EVEN WAKE UP FOR THAT.'],
 miss:['I WAS RESTING MY EYES.','THE ICE MOVED.','HM. THE NET IS SMALLER THAN IT USED TO BE.'],you:['THAT IS A {L}, SMALL ONE.','{L}. I WILL WRITE IT IN THE SNOW.','A {L}. DO NOT CRY. IT MAKES THE ICE BUMPY.'],
 me:['HM. A {L}. I HAVE BEEN CALLED WORSE.','{L}. FINE. I WAS GETTING COMFORTABLE.'],mich:['I AM TOO OLD TO GO OVER THE TOP. GIVE ME THE LETTER.'],win:['GOOD GAME, SMALL ONE. NOW, NAPS.'],lose:['P. U. C. K. ...THAT SPELLS NAP TIME.']};
const pkFoe=G=>G.P.find(p=>p.feeder===2),pkN=()=>{const f=pkFoe(GM);return f&&f.ch.id!=='merv'?f.ch.n.split(' ').pop():'MERV'};
function pkSay(k,v){const f=pkFoe(GM);if(f)sayP(f,pick(PKSAY[k]).replace('{S}',v&&v.s||'').replace('{K}',v&&v.k||'').replace('{L}',v&&v.l||''))}
function puckSetup(G,dr,y){const f=G.P.find(p=>p!==y&&p.team===y.team);if(f)f.feeder=2;G.gkq=[.6,.22];dr.pk={L:[0,0],who:0,ph:'set',req:null,st:'wait',t:1.6,sT:-1};y.x=40;y.z=0;
 if(f){f.x=GX-96;f.z=-56}}
function pkPlace(p,x,z){const pk=GM.puck;p.x=x;p.z=z;p.vx=p.vz=0;p.st='skate';p.chg=0;p.yaw=Math.atan2(GX-x,-z);Object.assign(pk,{x:x+Math.sin(p.yaw)*6,z:z+Math.cos(p.yaw)*6,y:0,vx:0,vz:0,vy:0,own:p,gown:null,to:null,hot:false,sup:false,onet:false,sk:null,sT:-1});p.hadT=GM.t}
/* the next shot: who takes it and from where */
function puckNext(){const G=GM,dr=G.dr,k=dr.pk,y=G.P[G.you],f=pkFoe(G);if(!f||!y)return;k.st='ready';k.t=0;k.mt=0;const sh=k.ph==='set'?k.who:1-k.who;k.sh=sh;dr.hold=sh===1;
 {const g=G.G[1];if(g){g.x=GX-5;g.z=0;g.hold=0}}
 if(sh===0){f.x=GX-100;f.z=-58;f.vx=f.vz=0;if(k.ph==='set'){pkPlace(y,GX-74,rnd(-20,20));call('YOUR SHOT','SET IT. ANYWHERE. MAKE IT.','#ffd94d')}else{pkPlace(y,k.req.x,k.req.z);call('MATCH IT',k.req.k+' FROM '+k.req.n,'#7de3ff')}}
 else{y.x=GX-100;y.z=56;y.vx=y.vz=0;y.yaw=1.5708;
  if(k.ph==='set'){const far=Math.random()<.5,L=PKS.filter(s=>far?s[3]:!s[3]),s=pick(L),kd=far&&Math.random()<.6?'SLAP':pick(['SNAP','WRIST']);k.req={x:s[1]+rnd(-2,2),z:s[2],k:kd,n:s[0]};pkSay('set',{s:s[0],k:kd})}
  pkPlace(f,k.req.x,k.req.z);if(k.ph==='match'&&k.req.k==='MICHIGAN'||k.req.k==='ONE-TIMER'&&k.ph==='match'){pkSay('mich');k.st='wait';k.t=1.4;k.auto=1}}}
function puckStep(dt){const G=GM,dr=G.dr,k=dr.pk,pk=G.puck,y=G.P[G.you];if(!k)return;y.juice=0;
 if(k.st==='wait'){k.t-=dt;if(k.t<=0){if(k.auto){k.auto=0;puckDone(false,1);return}if(dr.done)return;puckNext()}return}
 const sh=k.sh===0?y:pkFoe(G);if(!sh)return;k.t+=dt;
 if(k.st==='ready'){if(pk.sT>0&&pk.shooter===sh&&!pk.own){k.st='shot';k.sT=GM.t;k.sk=pk.sk;k.sx=pk.sx;k.sz=pk.sz}
  else if(k.t>(k.ph==='set'&&k.sh===0?14:8)){call('SHOT CLOCK','','#e84a5f');puckDone(false)}
  else if(k.sh===0&&k.ph==='match'&&pk.own===y&&hyp(y.x-k.req.x,y.z-k.req.z)>16&&y.st!=='wind'){call('OFF THE SPOT','','#e84a5f');puckDone(false)}}
 else if(k.st==='shot'){const sp=hyp(pk.vx,pk.vz);if(pk.gown||pk.own||Math.abs(pk.x)>GX+3||GM.t-k.sT>2.6||(sp<14&&GM.t-k.sT>.5))puckDone(false)}}
function puckLetter(w){const G=GM,dr=G.dr,k=dr.pk,l='PUCK'[k.L[w]];k.L[w]++;fxs('hit');G.shake=.2;
 if(w===0){call(l+'!','YOU HAVE '+'PUCK'.slice(0,k.L[0]),'#e84a5f',1);pkSay('you',{l})}else{call(l+' FOR '+pkN(),pkN()+' HAS '+'PUCK'.slice(0,k.L[1]),'#58d078',1);pkSay('me',{l})}
 if(k.L[w]>=4){dr.pts=w===1?4-k.L[0]:0;pkSay(w===1?'win':'lose');k.st='wait';k.t=99;drillEnd()}}
/* a shot is over: in, or not */
function puckDone(made,force){const G=GM,dr=G.dr,k=dr.pk;if(!k||dr.done||k.st==='wait'&&!force)return;const sh=k.sh,mine=sh===0,y=G.P[G.you];
 if(made&&mine&&k.ph==='match'){const kd=k.sk||(G.puck.sk);if(kd!==k.req.k){call('WRONG SHOT',pkN()+' CALLED '+k.req.k+'. THAT WAS '+(kd||'A PRAYER'),'#e84a5f');made=false}
  else if(hyp((k.sx||y.x)-k.req.x,(k.sz||y.z)-k.req.z)>16){call('OFF THE SPOT','','#e84a5f');made=false}}
 if(made&&mine&&k.ph==='set'&&hyp(GX-(k.sx!==undefined?k.sx:y.x),k.sz!==undefined?k.sz:y.z)<20){call('TOO CLOSE',pkN()+' DOES NOT DO TAP-INS','#e84a5f');made=false}
 fxs(made?'horn':'post');
 if(k.ph==='set'){if(made){const kd=k.sk||G.puck.sk||'WRIST';if(mine){k.req={x:k.sx!==undefined?k.sx:y.x,z:k.sz!==undefined?k.sz:y.z,k:kd,n:'YOUR SPOT'};call('MADE IT',pkN()+' HAS TO MATCH: '+kd,'#58d078',1)}else{call(pkN()+' MAKES IT','MATCH: '+k.req.k+' FROM '+k.req.n,'#7de3ff',1);pkSay('make')}k.ph='match'}
  else{if(mine)call('NO GOOD',pkN()+' SETS','#a8a0c0');else{call(pkN()+' MISSES','YOUR SHOT','#58d078');pkSay('miss')}k.who=1-k.who}}
 else{if(made){call(mine?'MATCHED':pkN()+' MATCHES','',mine?'#58d078':'#a8a0c0');if(!mine)pkSay('make')}else puckLetter(sh);k.ph='set'}
 k.sk=null;k.sx=k.sz=undefined;if(!dr.done){k.st='wait';k.t=1.8}}
function puckFoe(p,I){const k=GM.dr.pk;I.mx=I.mz=0;I.turbo=false;I.a=false;if(!k||k.st!=='ready'||k.sh!==1||GM.puck.own!==p){I.bHeld=false;return}k.mt+=DT;const t=k.mt,kd=k.req.k;
 if(t<.8){I.bHeld=false;return}if(!k.aim){k.aim=1;p.aimZ=pick([-1,1])*(GW-3.2)}
 if(kd==='SNAP'){I.wrist=true;k.aim=0}else{const hold=kd==='SLAP'?.72:.34;if(t<.8+hold)I.bHeld=true;else{I.bHeld=false;if(kd==='SLAP')I.slap=true;else I.roll=true;k.aim=0}}}
function puckHud(dr){const k=dr.pk,w=170,x=(VW-w)/2;panel(x,5,w,26,'rgba(29,21,48,.9)');
 const row=(nm,n,yy,c)=>{text(nm,x+6,yy,1,c);for(let i=0;i<4;i++)text('PUCK'[i],x+48+i*12,yy-1,2,i<n?'#e84a5f':'#3a3150')};row('YOU',k.L[0],9,'#ffd94d');row(pkN(),k.L[1],19,'#a8a0c0');
 const st=k.st==='ready'?(k.sh===0?(k.ph==='set'?'YOU SET':'MATCH: '+k.req.k):pkN()+(k.ph==='set'?' SETS':' MATCHES')):'';rtext(st,x+w-6,9,1,'#7de3ff');
 if(k.st==='ready'&&k.sh===0){rtext(Math.max(0,Math.ceil((k.ph==='set'?14:8)-k.t))+'s',x+w-6,18,2,'#ffd94d');const y=GM.P[GM.you];
  if(y&&y.st==='wind'&&!twoStick()){const kd=windKind(y.chg),ok=k.ph!=='match'||kd===k.req.k;ctext(kd,VH*.62,3,ok?'#58d078':'#e84a5f')}}}
function puckDraw(dr){const k=dr.pk;if(!k||!k.req||k.ph!=='match'&&!(k.sh===1&&k.ph==='set'))return;const r=12+Math.sin(time*6)*.8;
 mPush();mT(k.req.x,.32,k.req.z);mS(r,1,r);draw(MESH.ring,{c:k.sh===0?[1,.85,.2]:[.5,.8,1],unlit:true});mPop();if(k.sh===0&&k.st==='ready')sprite(k.req.x,9,k.req.z,12,[1,.85,.3],.45,true)}
/* ---- homies ---- */
const HMN=['','LINEMATE','HOMIE','DAY ONE'],HMT=[3,8,20];
const hmLv=id=>{const n=(S.hm&&S.hm[id])|0;return n>=HMT[2]?3:n>=HMT[1]?2:n>=HMT[0]?1:0};
function homieUp(cfg,win,L){let chem=0;for(const id of cfg.mates||[]){if(!CHX[id])continue;const a=hmLv(id);S.hm[id]=(S.hm[id]|0)+1;const b=hmLv(id);chem+=a;if(b>a)L.push([CHX[id].n+': '+HMN[b],'+'+b*2+' ON YOUR LINE','#f078a8'])}
 lifeMax('homies',Object.keys(S.hm).filter(i=>hmLv(i)>=2).length);if(chem&&win){L.push(['CHEMISTRY','+'+chem*12,'#f078a8']);return chem*12}return 0}
function homiesMenu(){const R=Object.keys(S.hm).filter(i=>CHX[i]).sort((a,b)=>S.hm[b]-S.hm[a]).slice(0,14).map(i=>{const l=hmLv(i),n=S.hm[i];return[CHX[i].n,(l?HMN[l]+' +'+l*2:'')+' · '+n+(l<3?' / '+HMT[l]:'')+' GAMES',l?'#f078a8':'#a8a0c0']});
 infoMenu('YOUR LINE',R.length?R:[['NOBODY YET','','#a8a0c0','Draft somebody, play a game. Three games together and they are a linemate: +2 to everything when they skate with you. Eight: +4. Twenty: +6. A win with them pays extra.']])}
/* ---- play calls ---- */
const PLAYS=[['SPREAD','Your line plays it straight.'],['CRASH','They go to the net, and crash the crease on every shot.'],['HOME','They stay back and keep it safe.']];
function playSet(n){const G=GM;if(!G||G.playc===n)return;G.playc=n;sfx('ok');call('PLAY: '+PLAYS[n][0],PLAYS[n][1],'#7de3ff')}
function playInput(){const G=GM;if(!G||G.dr||G.so||G.md.size<2||G.net==='guest')return;if(KEYS.Digit1)playSet(0);else if(KEYS.Digit2)playSet(1);else if(KEYS.Digit3)playSet(2)}
function playAI(p,A,c,d){const k=GM.playc;if(!k||GM.you<0||p.team!==GM.P[GM.you].team)return;const s=p.slot===1?-1:1;
 if(k===1){A.tx=d*(GX-20);A.tz=s*11;A.turbo=p.stam>30}else{A.tx=clamp(c.x-d*52,-GX+30,GX-30);A.tz=s*24;A.turbo=false}}
function playChip(){const G=GM;if(G.dr||G.so||G.md.size<2||G.cfg.mode==='hub'||G.net==='guest'||G.phase==='over')return;const k=G.playc|0,w=Math.max(58,tw('PLAY',1)+tw('SPREAD',1)+16),x=VW-w-6,y=portrait?52:30;
 panel(x,y,w,13,'rgba(29,21,48,.85)',k?'#7de3ff':undefined);text('PLAY',x+4,y+3,1,'#a8a0c0');rtext(PLAYS[k][0],x+w-4,y+3,1,k?'#7de3ff':'#fff');HIT.push({x:x-4,y:y-4,w:w+8,h:21,fn:()=>playSet((k+1)%3)})}
