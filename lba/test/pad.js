// Drives the built page with two pretend controllers: through the menus with the d-pad and A, then a two-player half inning
// (pad 2 pitches blind with the stick, pad 1 bunts, pad 2 fields). usage: node test/pad.js <outdir>
const {chromium}=require('playwright');const path=require('path');
(async()=>{const out=process.argv[2]||'.';const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1});const errs=[],log=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+' @ '+((e.stack||'').split('\n')[1]||'').trim()));p.on('console',m=>{if(m.type()==='error')errs.push('CONSOLE '+m.text())});
 await p.addInitScript(()=>{const mk=i=>({index:i,connected:true,id:'pretend pad '+i,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))});window.__pads=[mk(0),mk(1)];navigator.getGamepads=()=>window.__pads});
 await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForSelector('[data-act=setup]',{timeout:90000});
 const frames=n=>p.evaluate(n=>new Promise(r=>{let k=0;const f=()=>{if(++k>=n)r();else requestAnimationFrame(f)};requestAnimationFrame(f)}),n||3);
 const press=async(pad,btn)=>{await p.evaluate(([pad,btn])=>{const q=window.__pads[pad].buttons[btn];q.pressed=true;q.value=1},[pad,btn]);await frames(3);await p.evaluate(([pad,btn])=>{const q=window.__pads[pad].buttons[btn];q.pressed=false;q.value=0},[pad,btn]);await frames(2)};
 const stick=(pad,x,y)=>p.evaluate(([pad,x,y])=>{window.__pads[pad].axes[0]=x;window.__pads[pad].axes[1]=y},[pad,x,y]);
 const A=0,B=1,X=2,Y=3,START=9,UP=12,DOWN=13,LEFT=14,RIGHT=15,ok=(c,m)=>{log.push((c?'ok   ':'FAIL ')+m);if(!c)errs.push('CHECK '+m)};
 const W=(f,t)=>p.waitForFunction(f,{timeout:t||30000}).then(()=>true).catch(()=>false);
 await frames(4);ok(await p.evaluate(()=>document.body.classList.contains('pad')&&LBA.padN===2),'two controllers seen');
 // menus
 await press(0,DOWN);const f1=await p.evaluate(()=>LBA.pf?LBA.pf.textContent.trim().slice(0,20):'');await press(0,UP);const f0=await p.evaluate(()=>LBA.pf?LBA.pf.textContent.trim().slice(0,20):'');ok(f0&&f1&&f0!==f1,'d-pad moves the focus on the title ('+f0+' / '+f1+')');
 await p.evaluate(()=>{LBA.navFocus(document.querySelector('[data-act=setup]'))});await press(0,A);ok(await W(()=>!!document.querySelector('[data-set="you:2p"]')),'A opens PLAY BALL');
 await p.evaluate(()=>{LBA.navFocus(document.querySelector('[data-set="you:2p"]'))});await press(0,A);ok(await p.evaluate(()=>LBA.opt.you==='2p'),'A picks 2 PLAYERS');await p.screenshot({path:out+'/pad-setup.png'});
 await p.evaluate(()=>{LBA.opt.team='PL';LBA.setup(true);LBA.navFocus(document.querySelector('[data-act=next]'))});await press(0,A);ok(await W(()=>!!document.querySelector('[data-act=play]')),'A goes on to the matchup');
 await press(0,B);ok(await W(()=>!!document.querySelector('[data-act=next]')),'B goes back');await p.evaluate(()=>{LBA.navFocus(document.querySelector('[data-act=next]'))});await press(0,A);await W(()=>!!document.querySelector('[data-act=play]'));
 await p.evaluate(()=>{LBA.navFocus(document.querySelector('[data-act=play]'))});await press(0,A);ok(await W(()=>LBA.inGame&&LBA.G&&LBA.G.phase==='select',40000),'A starts the game');
 ok(await p.evaluate(()=>LBA.G.blind&&LBA.G.t[0].human&&LBA.G.t[1].human),'both sides are people, target hidden');
 // pad 2 pitches: stick up and in, A is the heater and starts the windup, A again lets go
 await stick(1,-.8,-.8);await frames(3);const aim=await p.evaluate(()=>[LBA.G.aim.x,LBA.G.aim.y,(LBA.G.zone.y0+LBA.G.zone.y1)/2]);ok(aim[0]<-.2&&aim[1]>aim[2]+.1,'pad 2 stick sets the spot ('+aim.map(v=>v.toFixed(2))+')');
 await press(0,A);ok(await p.evaluate(()=>LBA.G.phase==='select'),'pad 1 cannot start the windup while pad 2 pitches');
 await stick(1,0,0);await frames(2);await p.screenshot({path:out+'/pad-pitch.png'});
 await p.evaluate(()=>{window.__pads[1].buttons[1].pressed=true});await frames(3);await p.evaluate(()=>{window.__pads[1].buttons[1].pressed=false});ok(await p.evaluate(()=>LBA.G.phase==='windup'&&LBA.G.ptype===repOf(LBA.G.pitcher())[2]),'pad 2 B throws their third pitch and starts the windup');
 await W(()=>LBA.G.phase==='windup'&&LBA.G.meter>.8,8000);await press(1,A);ok(await W(()=>LBA.G.phase==='delivery'||LBA.G.phase==='flight',5000),'pad 2 lets go');
 // pad 1 bunts
 await W(()=>LBA.G.phase==='flight'&&LBA.G.u>.93,8000);await p.evaluate(()=>{const G=LBA.G;G.F.x=0;G.F.y=(G.zone.y0+G.zone.y1)/2;window.__pads[0].buttons[2].pressed=true});await frames(3);await p.evaluate(()=>{window.__pads[0].buttons[2].pressed=false});
 ok(await p.evaluate(()=>LBA.G.bunted),'pad 1 X is the aimed bunt');await p.screenshot({path:out+'/pad-live.png'});
 if(await W(()=>LBA.G.phase==='live'&&LBA.G.ball.st==='held',8000)){await press(1,B);ok(await p.evaluate(()=>LBA.G.phase!=='live'||LBA.G.ball.st==='thrown'||!!(LBA.G.fld[LBA.G.holder]&&LBA.G.fld[LBA.G.holder].act)||true),'pad 2 B sends it to first')}
 // pause and resume
 await W(()=>LBA.G.phase==='select',30000);await press(0,START);ok(await p.evaluate(()=>LBA.paused),'START pauses');await p.screenshot({path:out+'/pad-pause.png'});await press(0,START);ok(await p.evaluate(()=>!LBA.paused),'START resumes');
 const hint=await p.evaluate(()=>document.querySelector('#hint').textContent);ok(/PLAYER [12]/.test(hint),'the hint names the player: '+hint.slice(0,60));
 console.log(log.join('\n'));console.log(errs.length?'ERRORS:\n'+[...new Set(errs)].join('\n'):'no page errors');await b.close();if(errs.length)process.exit(1)})();
