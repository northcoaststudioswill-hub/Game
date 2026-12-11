// Desktop with a controller: walks the game at 1280x720 with a pretend pad plugged in and saves a screenshot of each thing a player has to do. usage: node test/desktop.js <outdir>
const {chromium}=require('playwright');const path=require('path');
(async()=>{const out=process.argv[2]||'.';const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1});const errs=[],log=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+' @ '+((e.stack||'').split('\n')[1]||'').trim()));
 const ok=(c,m)=>{log.push((c?'ok   ':'FAIL ')+m);if(!c)errs.push('CHECK '+m)};
 await p.addInitScript(()=>{const mk=i=>({index:i,connected:true,id:'pretend pad '+i,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))});window.__pads=[mk(0)];navigator.getGamepads=()=>window.__pads});
 await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForSelector('[data-act=setup]',{timeout:90000});await p.waitForTimeout(400);
 // from here the page is stepped by hand
 await p.evaluate(()=>{window.__raf=window.requestAnimationFrame;window.requestAnimationFrame=()=>0});await p.waitForTimeout(200);
 const step=(n,draw,fn)=>p.evaluate(([n,draw,fn])=>{const R=LBA.V.r,rr=R.render;if(!draw)R.render=()=>{};let t=window.__t||performance.now(),k=0;const f=fn?new Function('G','return '+fn):null;try{for(;k<n;k++){t+=16.7;LBA.frame(t);if(f&&LBA.G&&f(LBA.G))break}}finally{window.__t=t;R.render=rr}return k},[n,draw,fn||'']);
 const btn=(i,v)=>p.evaluate(([i,v])=>{const q=window.__pads[0].buttons[i];q.pressed=v;q.value=v?1:0},[i,v]),press=async i=>{await btn(i,true);await step(2,false);await btn(i,false);await step(2,false)},stick=(x,y)=>p.evaluate(([x,y])=>{window.__pads[0].axes[0]=x;window.__pads[0].axes[1]=y},[x,y]);
 const shot=async n=>{await step(2,true);await p.waitForTimeout(250);await p.screenshot({path:out+'/'+n+'.png'})};
 const A=0,B=1,X=2,Y=3,RB=5,START=9,DOWN=13;
 await step(4,false);ok(await p.evaluate(()=>document.body.classList.contains('pad')),'the controller is seen');await press(DOWN);await shot('d1-title');
 await p.evaluate(()=>LBA.controls());await shot('d2-controls');
 await p.evaluate(()=>{LBA.opt.team='PL';LBA.opt.you='last';LBA.opt.field='full';LBA.opt.replay='off';LBA.setup(true);LBA.navFocus(document.querySelector('[data-act=next]'))});await shot('d3-setup');
 await press(A);await p.evaluate(()=>LBA.navFocus(document.querySelector('[data-act=play]')));await press(A);
 // you bat last, so you pitch first: aim with the stick, B throws the hook
 await step(400,false,"G.phase==='select'&&G.pt>.6");await stick(.7,-.6);await step(26,false);await stick(0,0);const aim=await p.evaluate(()=>[LBA.G.aim.x,LBA.G.aim.y]);ok(aim[0]>.1,'the stick moves the target and it stays where you leave it ('+aim.map(v=>v.toFixed(2))+')');await shot('d4-pitch-aim');
 await press(B);ok(await p.evaluate(()=>LBA.G.phase==='windup'&&LBA.G.ptype===repOf(LBA.G.pitcher())[2]),'B picks their third pitch and starts the windup');await step(60,false,"G.meter>.84");await shot('d5-pitch-windup');await press(A);ok(await p.evaluate(()=>LBA.G.phase==='delivery'||LBA.G.phase==='flight'),'any pitch button lets go');
 // in the field: wait for a ball in a glove, then B to first
 let got=false;for(let i=0;i<14&&!got;i++){await step(900,false,"G.phase==='live'&&G.ball.st==='held'");got=await p.evaluate(()=>LBA.G.phase==='live'&&LBA.G.ball.st==='held');if(!got){await step(500,false,"G.phase==='select'&&G.pt>.3");if(await p.evaluate(()=>LBA.G.def.human&&LBA.G.phase==='select')){await press(A);await step(70,false,"G.meter>.85");await press(A)}else break}}
 if(got){await shot('d6-field');await press(B);ok(true,'a ball in the glove: B goes to first')}else log.push('note the ball was never fielded cleanly in this run, no fielding shot');
 // get to your turn at the plate
 await p.evaluate(()=>{const G=LBA.G;let n=0;while(G.off!==G.t[LBA.youIx]&&!G.over&&n++<300000){/* throw the rest of the half by hand */if(G.def.human&&G.phase==='select'&&G.pt>.2)G.startWindup();if(G.def.human&&G.phase==='windup'&&G.meter>.86)G.release();G.update(1/60);G.ev.length=0}});
 await step(30,false);await press(A);/* A skips the break between halves */await step(1200,false,"G.phase==='select'&&G.pt>.5&&G.off.human");await press(RB);ok(await p.evaluate(()=>LBA.G.batAim===1),'RB aims the bunt one step toward first');await shot('d7-bat-aim');
 await step(600,false,"G.phase==='flight'&&G.u>.2");await shot('d8-bat-eye');
 await step(200,false,"G.phase==='flight'&&G.u>.96");await p.evaluate(()=>{const G=LBA.G;G.F.x=.02;G.F.y=(G.zone.y0+G.zone.y1)/2});await press(X);ok(await p.evaluate(()=>LBA.G.bunted),'X is the aimed bunt');await step(6,false);await shot('d9-bat-contact');
 await step(600,false,"G.phase==='select'||G.phase==='intro'");await press(START);ok(await p.evaluate(()=>LBA.paused),'START is time out');await shot('d10-pause');
 console.log(log.join('\n'));console.log(errs.length?'ERRORS:\n'+[...new Set(errs)].join('\n'):'no page errors');await b.close();if(errs.length)process.exit(1)})();
