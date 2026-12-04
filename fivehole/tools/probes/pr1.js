const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
// the Pond regulars: skate up, they stop, A challenges, a 1 on 1 runs to the end, the record is kept
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:844,height:390}});const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto(GAME+'');await p.waitForTimeout(600);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');closeAll();enterHub()});
const r=await p.evaluate(()=>{const y=GM.P[0];regTick();const q=lapsOf(2);y.x=q.x+6;y.z=q.z;y.vx=y.vz=0;
 for(let i=0;i<30;i++){__fh.step(1);time+=1/60;render(1/60)}const a=HUBR&&HUBR.R.id,q2=lapsOf(2),held=LAPS[2].hold;
 const t0=LAPS[0].th;for(let i=0;i<30;i++){__fh.step(1);time+=1/60;render(1/60)}const moved=LAPS[0].th!==t0,still=LAPS[2].th===LAPS[2].th;
 return JSON.stringify({near:a,held,moved,hit:HIT.some(h=>String(h.fn).includes('regChallenge'))})});
console.log('hub',r);await p.screenshot({path:OUT+'/pr_hub.png'});
const r2=await p.evaluate(()=>{regChallenge(HUBR.i);const G=GM;__fh.auto();let n=0;while(__fh.SCR==='match'&&n<60*600){__fh.step(1);n++}
 return JSON.stringify({mode:G.cfg.mode,pond:G.cfg.pond,md:G.md.n,score:G.score,secs:Math.round(n/60),rows:__fh.MENUS.length?__fh.MENUS[0].rows.filter(r=>!r.sep).map(r=>r.t+' '+(r.r||'')).join(' | '):0,pr:JSON.stringify(S.pr)})});
console.log('game',r2);
// playing as Zeke: Zeke is swapped out for a spare
const r3=await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('zeke');closeAll();enterHub();return [0,1,2,3].map(i=>regOf(i).id).join(',')});
console.log('as zeke',r3);
console.log(errs.join('\n')||'no errors');await b.close()})();
