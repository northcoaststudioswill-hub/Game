const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const p=await (await b.newContext({viewport:{width:844,height:390}})).newPage();p.on('pageerror',e=>errs.push('PE '+e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto(GAME+'');await p.waitForTimeout(600);await p.keyboard.press('Enter');await p.waitForTimeout(300);
const r=await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');const C={bump:0,stag:0,knock:0,boards:0,hs:0,check:0,fights:0,gf:0,ga:0,t:0};
 const SK={};const _sk=saveKind;window.saveKind=function(){const k=_sk.apply(this,arguments);SK[k]=(SK[k]||0)+1;(window.YS=window.YS||[]).push(+(arguments[1].y||0).toFixed(1));return k};C.SK=SK;const w=(n,k)=>{const o=window[n];window[n]=function(){C[k]++;return o.apply(this,arguments)}};w('stagger','stag');w('knock','knock');w('boardsHit','boards');w('bump','bump');w('doCheck','check');w('startFight','fights');
 for(let k=0;k<1;k++){__fh.start({mode:'s3',tier:3,mates:['erin','june'],bet:0,boost:-1});__fh.auto();const G=__fh.GM;
  for(let i=0;i<60*300&&__fh.SCR==='match'&&G.phase!=='over';i++){__fh.step(1);if(G.phase==='replay')rpEnd();if(G.hs>0)C.hs++;C.t++}
  C.gf+=G.score[0];C.ga+=G.score[1];while(__fh.MENUS.length)__fh.MENUS.pop()}
 C.min=(C.t/3600).toFixed(1);YS.sort((a,b)=>a-b);C.y=[0,.25,.5,.75,.9,.97].map(q=>YS[Math.floor(q*YS.length)]);return JSON.stringify(C)});console.log(r);
console.log(errs.join('\n')||'no errors');await b.close()})();
