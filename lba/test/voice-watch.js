// Watches a whole game and logs every booth line and speech card, with screenshots of a few. usage: node test/voice-watch.js <outdir> [arena] [innings] [W] [H]
const {chromium}=require('playwright');const path=require('path');
(async()=>{const out=process.argv[2]||'.',ar=process.argv[3]||'living',inn=+process.argv[4]||7,W=+process.argv[5]||390,H=+process.argv[6]||844;
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:W,height:H},hasTouch:true});const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+' @ '+((e.stack||'').split('\n')[1]||'').trim()));
 await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForSelector('[data-act=setup]',{timeout:90000});
 await p.evaluate(([ar,inn])=>{Object.assign(LBA.opt,{team:'PL',you:'watch',arena:ar,field:'solo',replay:'off',innings:inn});LBA.setup(true)},[ar,inn]);
 await p.click('[data-act=next]');await p.waitForTimeout(200);await p.click('[data-act=play]');await p.waitForTimeout(500);
 await p.evaluate(()=>{window.requestAnimationFrame=()=>0;window.__r=LBA.V.r.render;LBA.V.r.render=()=>{};window.__log=[];const ob=LBA.booth.bind(LBA);LBA.booth=(a,b2)=>{ob(a,b2);const e=document.querySelector('#booth');__log.push(['BOOTH',LBA.G.inning+(LBA.G.half?'b':'t'),e.querySelector('b').innerText,(e.querySelector('span')||{}).innerText||''])};window.__t=performance.now();window.__last='';});
 let shots=0,bshots=0;
 for(let step=0;step<900;step++){
  const r=await p.evaluate(()=>{for(let i=0;i<120;i++){__t+=16.7;LBA.frame(__t);const s=document.querySelector('#say');if(s.classList.contains('go')){const t=s.querySelector('b').textContent+': '+s.querySelector('span').textContent;if(t!==__last){__last=t;__log.push(['SAY',LBA.G.inning+(LBA.G.half?'b':'t'),t])}}const bk=document.querySelector('#brk.go'),hk=LBA.G.inning*2+LBA.G.half;if(bk&&window.__bk!==hk){window.__bk=hk;__log.push(['BREAK',LBA.G.inning+(LBA.G.half?'b':'t'),bk.querySelector('.spn').innerText,[...bk.querySelectorAll('.bq span')].map(x=>x.innerText).join(' / ')]);return 'brk'}if(LBA.G.over)return 'over'}
   return document.querySelector('#booth').classList.contains('go')?'booth':''});
  if(r==='booth'&&shots<6&&step%9===0){await p.evaluate(()=>{LBA.V.r.render=__r;LBA.V.r.render(LBA.V.scene,LBA.V.cam)});await p.screenshot({path:out+'/booth'+(shots++)+'.png'});await p.evaluate(()=>{LBA.V.r.render=()=>{}})}
  if(r==='brk'&&bshots<3){await p.waitForTimeout(1800);await p.evaluate(()=>{LBA.V.r.render=__r;LBA.V.r.render(LBA.V.scene,LBA.V.cam)});await p.screenshot({path:out+'/break'+(bshots++)+'.png'});await p.evaluate(()=>{LBA.V.r.render=()=>{}})}
  if(r==='over')break}
 const log=await p.evaluate(()=>__log);for(const l of log)console.log(l.join(' | '));
 const bl=log.filter(l=>l[0]==='BOOTH').map(l=>l[2]+' '+l[3]),u=new Set(bl);console.log('booth lines',bl.length,'distinct',u.size,'· speech cards',log.filter(l=>l[0]==='SAY').length);
 console.log(errs.length?'ERRORS:\n'+[...new Set(errs)].join('\n'):'no page errors');await b.close()})();
