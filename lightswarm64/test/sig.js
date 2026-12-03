/* every keeper's signature auto-weapon: run each for a few seconds at level 1 and level 13, no script errors */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:430,height:932},deviceScaleFactor:1});const errs=[];p.on('pageerror',e=>errs.push(e.message+' @ '+(e.stack||'').split('\n').slice(1,3).join(' | ')));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(1000);
const ids=await p.evaluate(()=>__ls.HERO.map(h=>h.id));const pls=await p.evaluate(()=>PLACES.map(q=>q.id));
const shots=new Set(process.argv.slice(2));const miss=await p.evaluate(()=>__ls.HERO.filter(h=>!SIGW[h.id]).map(h=>h.id));console.log('no signature:',miss.join(',')||'none');
for(let i=0;i<ids.length;i++){const h=ids[i],pl=pls[i%pls.length];
 for(const lv of [1,13]){await p.evaluate(([pl,h,lv])=>{__ls.newRun(h,pl);__ls.G.s='play';__ls.RN().lv=lv;__ls.jump(40)},[pl,h,lv]);
  await p.keyboard.down('KeyD');await p.waitForTimeout(900);await p.keyboard.up('KeyD');await p.keyboard.down('KeyS');await p.evaluate(()=>{if(__ls.G.s==='cards')__ls.G.s='play'});await p.waitForTimeout(900);await p.keyboard.up('KeyS');
  await p.evaluate(()=>{if(__ls.G.s==='cards')__ls.G.s='play'});await p.waitForTimeout(300);
  if(shots.has(h)&&lv===13)await p.screenshot({path:__dirname+`/sig-${h}.png`})}
 const st=await p.evaluate(()=>{const N=__ls.RN(),S=N.sg||{};return{s:__ls.G.s,calm:N.calm,q:(S.q||[]).length,w:(S.w||SIGW[N.h.id]||{}).n}});console.log(h,pl,JSON.stringify(st))}
console.log('ERRORS',errs.length);errs.slice(0,8).forEach(e=>console.log(e));await b.close()})();
