const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:430,height:932},deviceScaleFactor:1});const errs=[];p.on('pageerror',e=>errs.push(e.message+' @ '+(e.stack||'').split('\n').slice(1,3).join(' | ')));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(1000);
await p.evaluate(()=>{const S=__ls.SV();S.seen=1;for(const q of GOALS)S.done[q.id]=1;});
await p.keyboard.press('Enter');await p.waitForTimeout(300);
await p.evaluate(()=>{__ls.G.si=__ls.HERO.findIndex(h=>h.id==='gvir')});await p.waitForTimeout(400);await p.screenshot({path:__dirname+'/c-pick.png'});
await p.keyboard.press('Enter');await p.waitForTimeout(400);await p.screenshot({path:__dirname+'/c-place.png'});
const ids=await p.evaluate(()=>__ls.HERO.slice(18).map(h=>h.id));const places=['block','wastes','gloom','thornback','tower','peak'];
const shots=new Set(['trump','gvir','fenty','opie','nickland','gasguy','ribbert','bessielive']);
for(let i=0;i<ids.length;i++){const h=ids[i],pl=places[i%places.length];
 await p.evaluate(([pl,h])=>{__ls.newRun(h,pl);__ls.G.s='play'},[pl,h]);
 await p.keyboard.down('KeyD');await p.waitForTimeout(500);await p.keyboard.up('KeyD');
 await p.evaluate(()=>__ls.jump(60));await p.waitForTimeout(300);
 for(let k=0;k<2;k++){await p.evaluate(()=>{if(__ls.G.s==='cards')__ls.G.s='play';__ls.RN().aCd=0});await p.keyboard.press('KeyZ');await p.waitForTimeout(350)}
 if(shots.has(h))await p.screenshot({path:__dirname+`/c-${h}-a.png`});
 for(let k=0;k<2;k++){await p.evaluate(k=>{const N=__ls.RN();N.sk=k;N.sm=N.smNeed;if(__ls.G.s==='cards')__ls.G.s='play'},k);await p.waitForTimeout(60);await p.keyboard.press('KeyC');await p.waitForTimeout(1900);
  if(shots.has(h))await p.screenshot({path:__dirname+`/c-${h}-s${k}.png`});
  await p.evaluate(()=>{if(__ls.G.s==='cards')__ls.G.s='play'});await p.waitForTimeout(400)}
 const st=await p.evaluate(()=>{const N=__ls.RN();return{s:__ls.G.s,en:N.en.length,calm:N.calm,cb:N.cb&&N.cb.best,dn:N.dn&&N.dn.length,gb:N.gb&&N.gb.length}});console.log(h,pl,JSON.stringify(st));}
for(const pl of places){await p.evaluate(pl=>{__ls.newRun('will',pl);__ls.G.s='play';__ls.jump(299.5)},pl);await p.waitForTimeout(3200);await p.screenshot({path:__dirname+`/c-boss-${pl}.png`});
 await p.evaluate(()=>{const N=__ls.RN();if(N.boss){N.boss.hp=1;__ls.G.s='play'}});await p.waitForTimeout(1500);console.log('boss',pl,await p.evaluate(()=>JSON.stringify({boss:!!__ls.RN().boss,won:__ls.RN().won})))}
console.log('ERRORS',JSON.stringify(errs.slice(0,12)),errs.length);await b.close()})();
