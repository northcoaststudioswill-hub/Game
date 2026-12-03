/* the world map and the eight places from the studio's other games: map, a run in each, every big one, the Guardian */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:430,height:932},deviceScaleFactor:1});const errs=[];p.on('pageerror',e=>errs.push(e.message+' @ '+(e.stack||'').split('\n').slice(1,3).join(' | ')));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(1000);
await p.evaluate(()=>{const S=__ls.SV();S.seen=1;S.stat.winsAt.block=1;S.stat.winsAt.hollow=1;S.stat.winsAt.pit=1});
await p.keyboard.press('Enter');await p.waitForTimeout(300);await p.keyboard.press('KeyZ');await p.waitForTimeout(500);
console.log('screen',await p.evaluate(()=>__ls.G.s));await p.screenshot({path:__dirname+'/w-map.png'});
const path=[];for(const k of ['ArrowLeft','ArrowLeft','ArrowUp','ArrowRight','ArrowDown','ArrowDown']){await p.keyboard.press(k);await p.waitForTimeout(250);path.push(await p.evaluate(()=>PLACES.filter(placeOpen)[__ls.G.li].id))}
console.log('map moves',path.join(' > '));await p.screenshot({path:__dirname+'/w-map2.png'});
const pls=['pit','alley','winter','cinderwell','harbor','drawer','cages','mall'];const shots=new Set(process.argv.slice(2));
for(const pl of pls){await p.evaluate(pl=>{__ls.newRun('will',pl);__ls.G.s='play';__ls.jump(150)},pl);
 await p.keyboard.down('KeyD');await p.waitForTimeout(1500);await p.keyboard.up('KeyD');
 const L=await p.evaluate(pl=>PLACES.find(q=>q.id===pl).el,pl);
 for(const id of L){await p.evaluate(id=>{const N=__ls.RN();if(__ls.G.s==='cards')__ls.G.s='play';const e=spawn(id,N.P.x+40,N.P.y+20)},id);await p.waitForTimeout(250)}
 await p.waitForTimeout(800);if(shots.has(pl))await p.screenshot({path:__dirname+`/w-${pl}.png`});
 await p.evaluate(()=>{if(__ls.G.s==='cards')__ls.G.s='play';__ls.jump(299.5)});await p.waitForTimeout(3500);await p.evaluate(()=>{if(__ls.G.s==='cards')__ls.G.s='play'});await p.waitForTimeout(1200);
 if(shots.has(pl))await p.screenshot({path:__dirname+`/w-${pl}-boss.png`});
 const st=await p.evaluate(()=>{const N=__ls.RN();return{s:__ls.G.s,boss:N.boss&&N.boss.id,en:N.en.length,calm:N.calm,ids:[...new Set(N.en.map(e=>e.id))].length}});console.log(pl,JSON.stringify(st))}
console.log('ERRORS',errs.length);errs.slice(0,8).forEach(e=>console.log(e));await b.close()})();
