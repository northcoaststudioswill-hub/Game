// Bug hunt in the page itself: opens the built game and presses things at random for a while (menus, franchise, a game in progress),
// collecting every page error and console error. usage: node test/monkey.js [presses] [seed]
const {chromium}=require('playwright');const path=require('path');
(async()=>{const N=+process.argv[2]||400,seed=+process.argv[3]||1;let sd=seed;const r=()=>{sd=(sd*1664525+1013904223)%4294967296;return sd/4294967296};
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true});const errs={};const add=(m,w)=>{const k=m.slice(0,300);if(!errs[k])errs[k]={n:0,where:w};errs[k].n++};let where='boot';
 p.on('pageerror',e=>add('PAGEERR '+e.message+' @ '+((e.stack||'').split('\n')[1]||'').trim(),where));p.on('console',m=>{if(m.type()==='error')add('CONSOLE '+m.text(),where)});
 await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForSelector('[data-act=setup]',{timeout:90000});
 let games=0,ing=0;const seen={};
 /* 'game' as the third argument starts a game first, so the pressing happens during play; 'fr' opens the franchise */
 if(process.argv[4]==='game'){await p.click('[data-act=setup]');await p.waitForTimeout(200);await p.click('[data-act=next]');await p.waitForTimeout(200);await p.click('[data-act=play]');await p.waitForTimeout(500)}
 for(let i=0;i<N;i++){
  const st=await p.evaluate(()=>({inGame:!!LBA.inGame,ph:LBA.G?LBA.G.phase:'',over:LBA.G?LBA.G.over:false,paused:!!LBA.paused}));
  // every visible, enabled thing that can be pressed
  const els=await p.$$eval('button,[data-act],[data-set],[data-ch],[data-p]',a=>a.map((e,i)=>{const q=e.getBoundingClientRect(),s=getComputedStyle(e);return{i,ok:q.width>4&&q.height>4&&s.visibility!=='hidden'&&s.display!=='none'&&!e.disabled&&q.top>=0&&q.top<innerHeight,act:e.dataset.act||e.dataset.set||e.dataset.ch||e.dataset.p||e.id||e.textContent.slice(0,12),x:q.left+q.width/2,y:q.top+q.height/2}}).filter(e=>e.ok));
  if(st.inGame&&!st.paused&&r()<.88){ // play a bit: run the game forward with random input rather than wait for real time
   where='in game '+st.ph;await p.evaluate(n=>{const G=LBA.G,raf=window.requestAnimationFrame;/* frame() asks for another frame every time it runs: while it is driven by hand here that has to be switched off, or every call starts another loop */window.requestAnimationFrame=()=>0;try{for(let k=0;k<n&&!G.over;k++){const P=G.phase;if(G.off.human&&P==='flight'&&G.u>.9&&Math.random()<.3)LBA.buntBtn(['soft','aim','power'][k%3]);if(G.def.human&&P==='select'&&Math.random()<.05)LBA.throwBtn();if(G.def.human&&P==='windup'&&Math.random()<.04)LBA.throwBtn();if(G.def.human&&P==='live'&&Math.random()<.05)LBA.fieldBtn(String(1+k%4));LBA.frame(window.__t=(window.__t||performance.now())+16)}}finally{window.requestAnimationFrame=raf}},100+Math.floor(r()*500)).catch(e=>add('EVAL '+e.message,where));
   ing++;if(st.over)games++;continue}
  if(!els.length){await p.waitForTimeout(100);continue}
  const e=els[Math.floor(r()*els.length)];seen[e.act]=1;where=(st.inGame?'in game '+st.ph:'menu')+' pressing '+e.act;
  await p.mouse.click(e.x,e.y).catch(()=>{});await p.waitForTimeout(40)}
 const ks=Object.keys(errs);console.log(N+' presses, seed '+seed+'. '+ing+' stretches of play, '+Object.keys(seen).length+' different things pressed.');if(!ks.length)console.log('no errors');else{for(const k of ks)console.log(' x'+errs[k].n+' '+k+'\n     while: '+errs[k].where);process.exitCode=1}await b.close()})();
