// A forced home run, then: does the replay start, play, end on its own, and does the game carry on. Also checks a tap skips it. usage: node test/replay.js <outdir>
const {chromium}=require('playwright');const path=require('path');
(async()=>{const out=process.argv[2]||'.';const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:960,height:540},deviceScaleFactor:1});const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+' @ '+((e.stack||'').split('\n')[1]||'').trim()));
 await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForSelector('[data-act=setup]',{timeout:90000});
 await p.evaluate(()=>{LBA.opt.team='PL';LBA.opt.you='watch';LBA.setup(true)});await p.click('[data-act=next]');await p.waitForTimeout(200);await p.click('[data-act=play]');await p.waitForTimeout(300);
 // frames by hand, so this does not wait on the software renderer
 const run=(n,why)=>p.evaluate(([n,why])=>{const G=LBA.G,raf=window.requestAnimationFrame,R=LBA.V.r,rr=R.render;window.requestAnimationFrame=()=>0;/* drawing is the slow part and nothing here needs to see it */R.render=()=>{};let k=0,t=window.__t||performance.now();try{for(;k<n;k++){t+=16.7;
    /* any ball in play for most of a second is called a home run by hand */if(why==='hr'&&G.phase==='live'&&G.live.t>.9&&G.ball.st==='loose')G.homer('back');
    LBA.frame(t);/* other things get replays too (a close play, a dropped ball): only a home run's counts here */if(why==='hr'&&LBA.rp){if(G.result&&G.result.k==='hr')break;LBA.rpEnd()}if(why==='end'&&!LBA.rp)break;if(why==='next'&&(G.phase==='select'||G.phase==='intro'))break}}finally{window.__t=t;window.requestAnimationFrame=raf;R.render=rr}return{k,rp:!!LBA.rp,i:LBA.rp?LBA.rp.i:0,n:LBA.rp?LBA.rp.f.length:0,ph:G.phase,mode:LBA.V.mode}},[n,why]);
 const log=[],ok=(c,m)=>{log.push((c?'ok   ':'FAIL ')+m);if(!c)errs.push('CHECK '+m)};
 let r=await run(6000,'hr');ok(r.rp,'a home run starts a replay ('+r.n+' frames kept, after '+r.k+' frames of play)');
 r=await run(60,'');ok(r.rp&&r.mode==='replay'&&r.i>10,'it plays from the replay camera');await p.waitForTimeout(300);await p.screenshot({path:out+'/replay.png'});
 r=await run(3000,'end');ok(!r.rp,'it ends on its own');r=await run(900,'next');ok(r.ph==='select'||r.ph==='intro','the game carries on ('+r.ph+')');
 r=await run(6000,'hr');if(r.rp){await run(10,'');await p.mouse.click(480,270);r=await run(2,'');ok(!r.rp,'a tap skips it')}else ok(false,'second home run did not replay');r=await run(70,'');await p.waitForTimeout(200);await p.screenshot({path:out+'/trot.png'});ok(r.mode==='trot','the trot camera follows the hitter round ('+r.mode+')');
 console.log(log.join('\n'));console.log(errs.length?'ERRORS:\n'+[...new Set(errs)].join('\n'):'no page errors');await b.close();if(errs.length)process.exit(1)})();
