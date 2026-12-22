const {chromium}=require('playwright');const NM='/tmp/claude-0/s/082809106407/scratchpad/node_modules/three/';const D='/tmp/claude-0/s/082809106407/scratchpad/';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:1280,height:720}});const errs=[];pg.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await pg.addInitScript({path:D+'padinit.js'});
await pg.route('**/unpkg.com/three@0.160.0/**',r=>{const u=new URL(r.request().url());r.fulfill({path:NM+u.pathname.replace('/three@0.160.0/',''),contentType:'application/javascript'})});
await pg.route('**/fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
await pg.goto(process.env.PAGE);await pg.waitForFunction(()=>window.__bww&&__bww.state==='title',null,{timeout:90000});await pg.waitForTimeout(1500);
await pg.evaluate(()=>localStorage.clear());
const press=async(i,ms=250)=>{await pg.evaluate(i=>{__pad.b[i]=true},i);await pg.waitForTimeout(ms);await pg.evaluate(i=>{__pad.b[i]=false},i);await pg.waitForTimeout(ms)};
await press(0,400); // A on the title starts
await pg.waitForTimeout(1500);console.log('opening',await pg.evaluate(()=>[__bww.state,__bww.OPN.on,document.getElementById('opnSkip').innerHTML.slice(0,80)]));
await press(9,400); // Menu skips
await pg.waitForTimeout(800);console.log('after skip',await pg.evaluate(()=>[__bww.OPN.on,document.getElementById('cardH').textContent,document.getElementById('pause').hidden]));
await press(0,300);await pg.waitForTimeout(500);await press(0,300);await pg.waitForTimeout(1500);
const st=()=>pg.evaluate(()=>JSON.stringify([__bww.TUT.stage,__bww.TUT.step,document.querySelector('#tut .th').textContent,!document.getElementById('padMap').hidden]));
console.log('tut',await st());
await pg.screenshot({path:D+'tp-map.png',timeout:120000});
await press(1,300); // B closes the controller map
console.log('map closed',await st());
// move
await pg.evaluate(()=>{__pad.axes[1]=-1});await pg.waitForTimeout(2000);await pg.evaluate(()=>{__pad.axes[1]=0;__bww.P.x+=6});await pg.waitForTimeout(400);await pg.evaluate(()=>{__bww.P.x+=6});await pg.waitForTimeout(600);console.log('move',await st());
await pg.evaluate(()=>{__pad.axes[2]=1});await pg.waitForTimeout(3000);await pg.evaluate(()=>{__pad.axes[2]=0;__bww.CAM.yaw+=1});await pg.waitForTimeout(400);await pg.evaluate(()=>{__bww.CAM.yaw+=1});await pg.waitForTimeout(600);console.log('look',await st());
await pg.screenshot({path:D+'tp-jump.png',timeout:120000});
await press(0,200);await press(0,200);await pg.waitForTimeout(400);console.log('jump',await st());
await pg.evaluate(()=>{const P=__bww.P;P.vy=12;P.ground=false;P.y+=3});await press(1,200);await pg.waitForTimeout(800);console.log('pound',await st());
await pg.waitForTimeout(1500);for(let k=0;k<6;k++)await press(2,450);await pg.waitForTimeout(800);console.log('plunger',await st());
// talk: stand by gary
await pg.evaluate(()=>{const W=__bww,g=W.CHARS.find(c=>c.id==='gary');W.P.x=g.x+1.3;W.P.z=g.z;W.P.y=W.supportAt(W.P.x,W.P.z)[0];W.P.vx=W.P.vz=0});await pg.waitForTimeout(1200);
console.log('prompt',await pg.evaluate(()=>document.getElementById('prompt').innerHTML.slice(0,200)));
await pg.screenshot({path:D+'tp-talk.png',timeout:120000});
await press(3,200);await pg.waitForTimeout(600);console.log('talk',await st());
await pg.evaluate(()=>{const W=__bww,g=W.CHARS.find(c=>c.id==='zeke');W.P.x=g.x+1.3;W.P.z=g.z;W.P.y=W.supportAt(W.P.x,W.P.z)[0]});await pg.waitForTimeout(1200);await press(5,200);await pg.waitForTimeout(600);console.log('j',await st());
await pg.evaluate(()=>{for(const c of __bww.CASH.filter(c=>!c.got).slice(0,3))c.got=true});await pg.waitForTimeout(800);console.log('cash',await st());
await press(12,250);await pg.waitForTimeout(600);console.log('phone open',await pg.evaluate(()=>__bww.PHN.open),await st());
await press(5,250);console.log('tab',await pg.evaluate(()=>__bww.PHN.tab));await pg.screenshot({path:D+'tp-phone.png',timeout:120000});
await press(1,250);await pg.waitForTimeout(400);console.log('phone closed',await pg.evaluate(()=>__bww.PHN.open));
// van: open with View
await press(8,300);await pg.waitForTimeout(1500);console.log('van menu',await pg.evaluate(()=>[__bww.RIDE.on,__bww.RIDE.st,document.getElementById('vanMenu').hidden,document.getElementById('vmHint').innerHTML.slice(0,160)]));
await pg.screenshot({path:D+'tp-van.png',timeout:120000});
await pg.evaluate(()=>{const W=__bww;W.RIDE.on=true;W.RIDE.st='van';W.updTut(.2);W.VAN.g.position.x+=45;W.TUT.t=0;W.updTut(.2);W.RIDE.on=false;W.RIDE.st=''});
console.log('van',await st());
// missions
const ms=()=>pg.evaluate(()=>JSON.stringify([__bww.TUT.stage,__bww.TUT.done.join(','),__bww.TUT.track,__bww.PHN.ping&&(__bww.PHN.ping.label||__bww.PHN.ping.name)]));
console.log('missions',await ms(),await pg.evaluate(()=>[__bww.MJ.list.length,!!__bww.CALL.on]));
await pg.screenshot({path:D+'tp-miss.png',timeout:120000});
await press(15,200);console.log('track',await ms());
await pg.evaluate(()=>{const W=__bww;if(W.MJ.list[0])W.mjDone(W.MJ.list[0],'done');W.TUT.t=0;W.updTut(.2)});console.log('mini',await ms());
await pg.evaluate(()=>{const W=__bww;if(W.CALL.on)W.capCall();W.TUT.t=0;W.updTut(.2)});console.log('call',await ms());
await pg.evaluate(()=>{const W=__bww;W.fileSpawn(W.SPB().find(s=>!s.filed));W.TUT.t=0;W.updTut(.2)});console.log('spawn',await ms());
await pg.evaluate(()=>{const W=__bww;W.SIGNS[0].down=true;W.JT.list[0].got=true;W.PARTS[0].got=true;W.SESHLOG.add('vern');W.repAdd(1,'ride');W.TUT.t=0;W.updTut(.2)});console.log('more',await ms());
await pg.evaluate(()=>{const W=__bww;W.setJobDone&&W.setJobDone(W.JOBS[0],true);W.JOBS[0].done=true;W.setRunDone(W.RUNS[0],true);W.RSTG[0]=1;W.TUT.t=0;W.updTut(.2)});console.log('all',await ms(),await pg.evaluate(()=>document.getElementById('tut').hidden));
// pause with pad: Menu then navigate
await press(9,300);await pg.waitForTimeout(500);await press(13,200);await press(13,200);console.log('pause focus',await pg.evaluate(()=>[!document.getElementById('pause').hidden,__bww.PADUI.el&&(__bww.PADUI.el.id||__bww.PADUI.el.type)]));
await pg.screenshot({path:D+'tp-pause.png',timeout:120000});
await press(1,300);console.log('resumed',await pg.evaluate(()=>document.getElementById('pause').hidden),'rumbles',await pg.evaluate(()=>window.__rum||0));
console.log('ERRS',errs.slice(0,6));await b.close()})();
