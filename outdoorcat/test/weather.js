/* Weather and seasons, the Crow's tip, grooming in Play Together.  usage: node test/weather.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage({viewport:{width:960,height:540}});const errs=[];let fails=0;pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForFunction(()=>window.__oc);
 const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};const ev=(f,a)=>pg.evaluate(f,a);const S=n=>pg.screenshot({path:path.join(__dirname,'shots',n+'.png')});
 await ev(()=>{window.__hold=true;localStorage.clear();__oc.OCF.reset();__oc.SV().cat={name:'MOCHI',coat:0,collar:0,girl:false};__oc.OCF.home();
  window.day=d=>{state='home';TODAY=d;SV.stats.trips=Math.max(3,SV.stats.trips);__oc.OCF.go();__oc.OCF.clear();RUN.npcs=[];const C=__oc.C;C.hp=60;C.inv=0;C.down=false};
  window.grass=()=>{for(let r=120;r<1500;r+=30)for(let a=0;a<16;a++){const x=CITY.home.x+Math.cos(a)*r,y=CITY.home.y+Math.sin(a)*r;let ok=true;for(let d=0;d<=90&&ok;d+=10)if(mapBlocked(CITY,x+d,y,6)||CITY.cell(x+d,y)!==0)ok=false;if(ok)return[x,y]}}});
 /* the calendar: it is late November, so snow can come */
 const cal=await ev(()=>{const n={};const t=SV.stats.trips;SV.stats.trips=5;const nowM=new Date().getMonth();for(let i=0;i<600;i++){rollDay();n[TODAY]=(n[TODAY]||0)+1}SV.stats.trips=t;return{n,m:nowM}});
 const winter=cal.m>=10||cal.m<=2;ok(winter?cal.n.snow>60:!cal.n.snow,'the calendar (month '+(cal.m+1)+'): '+JSON.stringify(cal.n));
 /* snow: tracks, slow in the yards, cars cannot stop */
 const sn=await ev(()=>{day('snow');const C=__oc.C,[x,y]=grass();__oc.OCF.tp(x,y);const x0=C.x;__oc.KEYS.KeyD=true;__oc.step(1/60,60);__oc.KEYS.KeyD=false;const dxSnow=C.x-x0,prints=RUN.prints.length;
  return{dxSnow:Math.round(dxSnow),prints,mesh:CITY.snowT?CITY.snowT.length:0,fog:wxFog()}});
 const nm=await ev(()=>{day('quiet');const C=__oc.C,[x,y]=grass();__oc.OCF.tp(x,y);const x0=C.x;__oc.KEYS.KeyD=true;__oc.step(1/60,60);__oc.KEYS.KeyD=false;return{dx:Math.round(C.x-x0)}});
 ok(sn.prints>4&&sn.dxSnow<nm.dx*.9,'snow: paw prints behind you ('+sn.prints+'), slower in a snowy yard ('+sn.dxSnow+' vs '+nm.dx+' on a dry one)');
 await ev(()=>{day('snow');const[x,y]=grass();__oc.OCF.tp(x,y);CAM.init=false;__oc.KEYS.KeyD=true;__oc.step(1/60,50);__oc.KEYS.KeyD=false;__oc.step(1/60,10)});await pg.waitForTimeout(300);await S('wx-snow');
 const brake=await ev(()=>{const sb=slamBrakes;slamBrakes=()=>{};const out={};for(const d of['quiet','snow']){day(d);const E=NETW.edges.filter(E=>E.len>420&&!E.fast).sort((a,b)=>b.len-a.len)[0],c=laneAt({e:E.i,dir:1,s:260,kind:'car'});const C=__oc.C;C.x=c.x;C.y=c.y;RUN.noTraffic=false;RUN.spawnTT=99;
   const v=vSpawn('car',{min:0,max:1e9});v.e=E.i;v.dir=1;v.s=150;v.att=true;v.vmax=95;v.spd=95;place(v,true);let hit=false;for(let f=0;f<180;f++){__oc.step(1/60,1);RUN.vehs=[v];RUN.peds=[];if(C.down||C.hp<60)hit=true}out[d]={hit,gap:Math.round(Math.hypot(v.x-C.x,v.y-C.y))}}slamBrakes=sb;return out});
 ok(!brake.quiet.hit&&brake.snow.hit,'a driver who sees you stops in time on a dry street ('+brake.quiet.gap+' away), slides into you on snow');
 /* fog */
 const fg=await ev(()=>{day('fog');const fogR=wxFog();const C=__oc.C,[x,y]=grass();__oc.OCF.tp(x,y);const e=__oc.OCF.foe('alleycat',x+90,y);e.hx=x+400;__oc.step(1/60,60);const a=e.aw;day('quiet');__oc.OCF.tp(x,y);const f=__oc.OCF.foe('alleycat',x+90,y);f.hx=x+400;__oc.step(1/60,60);return{fogR,a:+a.toFixed(2),b:+f.aw.toFixed(2)}});
 ok(fg.fogR[1]<400&&fg.a<fg.b,'fog: you see '+fg.fogR[1]+' instead of 900, and an alley cat 90 away notices you less ('+fg.a+' vs '+fg.b+')');
 await ev(()=>{day('fog');CAM.init=false;RUN.noTraffic=false;__oc.step(1/60,30)});await pg.waitForTimeout(300);await S('wx-fog');
 /* Halloween */
 const hw=await ev(()=>{day('halloween');const t=RUN.t,pk=RUN.pumpkins.length,tr=RUN.cont.filter(c=>c.kind==='treats');const C=__oc.C,b=tr[0];__oc.OCF.tp(b.x,b.y+10);RUN.search={c:b,t:0};__oc.KEYS.KeyZ=true;__oc.step(1/60,80);__oc.KEYS.KeyZ=false;__oc.step(1/60,30);
  return{t:Math.round(t),pk,tr:tr.length,got:!!RUN.looted[b.id],heat:RUN.heat||0}});
 ok(hw.t>=140&&hw.pk>20&&hw.tr>5&&hw.got&&hw.heat===0,'Halloween: out at dusk ('+hw.t+'s), '+hw.pk+' pumpkins, '+hw.tr+' treat bowls, emptied one with no heat');
 const kids=await ev(()=>{const was=RUN.today;RUN.today='halloween';/* count on the home street, not out by whatever bowl was picked */__oc.OCF.tp(CITY.home.x,CITY.home.y+40);window.__wasDay=was;RUN.noTraffic=false;RUN.spawnTT=0;const seen=new Set();let n=0,k=0;for(let f=0;f<60*45;f++){__oc.step(1/60,1);__oc.C.hp=60;__oc.C.down=false;state='raid';for(const p of RUN.peds){if(seen.has(p))continue;seen.add(p);if(p.free||p.watch)continue;n++;if(p.type==='kid')k++}if(f%60===0)for(const p of RUN.peds)if(!p.free)p.gone=true}return{n,k,was:window.__wasDay}});
 ok(kids.n>=20&&kids.k>=kids.n*.28,'trick-or-treaters: '+kids.k+' of '+kids.n+' people out are kids ['+kids.was+']');
 await ev(()=>{const p=RUN.peds.find(p=>p.type==='kid')||{x:__oc.C.x,y:__oc.C.y};__oc.OCF.tp(p.x+20,p.y+30);CAM.init=false;__oc.step(1/60,20)});await pg.waitForTimeout(300);await S('wx-halloween');
 /* the Crow's tip */
 const tip=await ev(()=>{SV.m.CROW.ix=1;SV.stash.key=1;SV.tipToday=false;state='deploy';TODAY='quiet';__oc.KEYS.KeyC=true;__oc.step(1/60,1);__oc.KEYS.KeyC=false;__oc.step(1/60,1);const paid=SV.stash.key===0&&SV.tipToday;
  __oc.KEYS.KeyZ=true;__oc.step(1/60,1);__oc.KEYS.KeyZ=false;const spots=(RUN.tip||[]).filter(c=>c.kind!=='tdig');return{paid,state,tip:spots.length,tr:(RUN.tip||[]).some(c=>c.kind==='tdig'),lost:!!(RUN.lost&&RUN.lost.tipped),far:spots.length?+Math.min(...spots.map(c=>farness(c.x,c.y))).toFixed(2):0}});
 ok(tip.paid&&tip.state==='raid'&&tip.tip===4&&tip.tr&&tip.lost,'the Crow\'s tip: paid a key at the gate, out there: 4 good spots marked (all at least '+tip.far+' of the way out), a treasure, and a lost cat pointed out');
 /* grooming */
 const gr=await ev(()=>{state='home';const d1=mkDev('tq1','A'),d2=mkDev('tq2','B');partyStart([{seat:0,dev:d1,look:{name:'A',coat:0,collar:0},house:'HOME'},{seat:1,dev:d2,look:{name:'B',coat:2,collar:1},house:'HOME'}]);__oc.OCF.clear();RUN.npcs=[];
  const[a,b]=PARTY;a.c.hp=20;b.c.hp=20;b.c.x=a.c.x+10;b.c.y=a.c.y;for(let f=0;f<60*5;f++)__oc.step(1/60,1);const r={a:Math.round(a.c.hp),b:Math.round(b.c.hp)};partyQuit();partyLeave();return r});
 ok(gr.a>30&&gr.b>30,'Play Together: two cats sitting together groom each other ('+gr.a+', '+gr.b+' hp from 20)');
 console.log(errs.length?'  ERRORS: '+errs.join(' | '):'  no page errors');if(errs.length)fails++;
 console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails?1:0)})();
