// Plays whole CPU-vs-CPU games inside the real page (view and booth included) to catch anything the headless soak cannot.
const {chromium}=require('playwright');const path=require('path');
(async()=>{const out=process.argv[2]||'.',W=+process.argv[3]||1280,H=+process.argv[4]||720;
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:1});const errs=[];p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,5).join('\n')));
 await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForSelector('[data-act=setup]',{timeout:90000});
 for(const ar of ['basement','sidelot','living']){
  const r=await p.evaluate((ar)=>{LBA.opt.arena=ar;LBA.opt.you='watch';LBA.opt.field=ar==='sidelot'?'full':'solo';LBA.opt.team='PL';LBA.opt.innings=7;LBA.D=null;
   if(ar==='living'){LBA.opt.team='DRAFT';LBA.D={n:10,mine:['thorn','algo','ruby','cache','elder'],theirs:['merv','feed','saphhy','bottie','pappy']}}
   LBA.play();LBA.paused=true;const G=LBA.G;let n=0,want={hr:0,grd:0,hold:0,ghost:0,flyout:0};const seen={};
   while(!G.over&&n++<400000){G.update(1/60);for(const e of G.ev){seen[e.e]=(seen[e.e]||0)+1;LBA.V.on(e);LBA.on(e)}G.ev.length=0;if(n%7===0){LBA.hud();LBA.V.syncGame(7/60,G)}}
   LBA.hud();return{over:G.over,score:G.t[0].runs+'-'+G.t[1].runs,inn:G.inning,seen}},ar);
  console.log(ar,JSON.stringify(r));
  await p.evaluate(()=>{LBA.paused=false});await p.waitForTimeout(3500);await p.screenshot({path:out+'/f-'+ar+'.png'});
  await p.evaluate(()=>{LBA.title()});await p.waitForTimeout(200)}
 console.log(errs.length?'ERRORS:\n'+[...new Set(errs)].join('\n'):'no page errors');await b.close()})();
