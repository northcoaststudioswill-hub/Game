const {chromium}=require('playwright');const path=require('path');
(async()=>{const out=process.argv[2]||'.',W=+process.argv[3]||1280,H=+process.argv[4]||720,tag=process.argv[5]||'L';
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:1});const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+e.stack));
 await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForSelector('[data-act=setup]',{timeout:90000});
 await p.evaluate((process_field)=>{LBA.opt.arena='sidelot';LBA.opt.you='last';LBA.opt.field=process_field;LBA.opt.team='MB';LBA.play();LBA.paused=true;const G=LBA.G;
  // put two men on, then pitch until the ball is in play and has been picked up
  let n=0;const step=()=>{G.update(1/60);for(const e of G.ev){LBA.V.on(e);LBA.on(e)}G.ev.length=0};
  while(n++<100000){if(G.phase==='select'){G.setAim(0,.8);G.startWindup()}else if(G.phase==='windup'&&G.meter>.86)G.release();step();if(G.phase==='live'&&G.ball.st==='held'&&(G.onBase[1]||G.onBase[2]))break; if(G.phase==='live'&&G.def.human&&G.ball.st==='held'&&!G.live.cmd&&G.live.t>3){G.cmdThrow(1)}}
  LBA.hud();LBA.V.syncGame(.1,G)},process.argv[6]||'solo');
 await p.evaluate(()=>{LBA.paused=false;LBA.slow=99});await p.waitForTimeout(2500);await p.screenshot({path:out+'/field-'+tag+'.png'});
 console.log(await p.evaluate(()=>JSON.stringify({ph:LBA.G.phase,ball:LBA.G.ball.st,run:LBA.G.runners.map(r=>r.ch.id+':'+r.st+':'+r.from+'>'+r.target)})));
 console.log(errs.length?'ERRORS:\n'+errs.join('\n'):'no page errors');await b.close()})();
