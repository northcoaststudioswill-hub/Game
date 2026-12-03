const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:430,height:932},deviceScaleFactor:1});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(1000);
// open everything: every trail goal done, every place lit
await p.evaluate(()=>{const S=__ls.SV();S.seen=1;for(const q of GOALS)S.done[q.id]=1;S.stat.winsAt={hollow:1,woods:1,yard:1,badlands:1};S.mast={};});
await p.keyboard.press('Enter');await p.waitForTimeout(300);
await p.evaluate(()=>{__ls.G.si=__ls.HERO.findIndex(h=>h.id==='astra')});await p.waitForTimeout(500);await p.screenshot({path:__dirname+'/r-pick.png'});
await p.keyboard.press('Enter');await p.waitForTimeout(500);console.log('after pick',await p.evaluate(()=>__ls.G.s));await p.screenshot({path:__dirname+'/r-place.png'});
const plan=[['woods','king'],['woods','pip'],['yard','elder'],['yard','points'],['badlands','grok'],['badlands','fable'],['hollow','astra'],['hollow','louie']];
for(const [pl,h] of plan){
 await p.evaluate(([pl,h])=>{__ls.newRun(h,pl);__ls.G.s='play'},[pl,h]);
 await p.keyboard.down('KeyD');await p.waitForTimeout(900);await p.keyboard.up('KeyD');
 await p.evaluate(()=>__ls.jump(100));await p.waitForTimeout(500);
 for(let i=0;i<3;i++){await p.keyboard.press('KeyZ');await p.waitForTimeout(500)}
 await p.screenshot({path:__dirname+`/r-${pl}-${h}-play.png`});
 for(let k=0;k<2;k++){await p.evaluate(k=>{const N=__ls.RN();N.sk=k;N.sm=N.smNeed;if(__ls.G.s==='cards')__ls.G.s='play'},k);await p.waitForTimeout(100);await p.keyboard.press('KeyC');await p.waitForTimeout(1300);
  await p.screenshot({path:__dirname+`/r-${pl}-${h}-sup${k}a.png`});await p.waitForTimeout(1500);
  for(let i=0;i<4;i++){if(await p.evaluate(()=>__ls.G.s)==='cards'){await p.keyboard.press('KeyZ');await p.waitForTimeout(500)}}
  await p.screenshot({path:__dirname+`/r-${pl}-${h}-sup${k}b.png`});}
 if(h==='king'||h==='elder'||h==='grok'||h==='astra'){await p.evaluate(()=>{__ls.G.s='play';__ls.jump(299.5)});await p.waitForTimeout(3000);await p.screenshot({path:__dirname+`/r-${pl}-boss.png`});
  await p.evaluate(()=>{const N=__ls.RN();if(N.boss)N.boss.hp=1});await p.waitForTimeout(2500);}
 console.log(pl,h,JSON.stringify(await p.evaluate(()=>({s:__ls.G.s,t:__ls.RN().t|0,en:__ls.RN().en.length,boss:!!__ls.RN().boss,won:__ls.RN().won,hp:__ls.RN().hp|0,ids:[...new Set(__ls.RN().en.map(e=>e.id))].join(',')}))));
}
console.log('ERRORS',JSON.stringify(errs));await b.close()})();
