/* UI pass: every screen at desktop and phone sizes. node ui.js <outdir> */
const {chromium}=require('playwright');const OUT=process.argv[2]||__dirname;
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
for(const [nm,w,h] of [['desk1440',1440,900],['desk1920',1920,1080],['phone',430,932],['land',932,430]]){
 const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:1});p.on('pageerror',e=>errs.push(nm+': '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(nm+': '+m.text())});
 await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(1200);
 const shot=async s=>{await p.waitForTimeout(450);await p.screenshot({path:`${OUT}/${nm}-${s}.png`})};
 await shot('title');
 await p.evaluate(()=>{const S=__ls.SV();S.seen=1;for(const q of GOALS)S.done[q.id]=1});await p.keyboard.press('Enter');await shot('pick');
 await p.evaluate(()=>{__ls.G.si=__ls.HERO.findIndex(h=>h.id==='fenty')});await shot('pick2');
 await p.keyboard.press('KeyZ');await shot('map');
 await p.keyboard.press('ArrowLeft');await p.keyboard.press('ArrowLeft');await shot('map2');
 await p.keyboard.press('KeyZ');await p.waitForTimeout(2500);await p.keyboard.down('KeyD');await p.waitForTimeout(1200);await p.keyboard.up('KeyD');await shot('play');
 await p.evaluate(()=>{__ls.jump(90)});await p.waitForTimeout(1500);await p.evaluate(()=>{const N=__ls.RN();N.xp=N.need});await p.waitForTimeout(700);await shot('cards');await p.keyboard.press('KeyZ');await p.waitForTimeout(300);await p.evaluate(()=>{const N=__ls.RN();N.need=1e9;N.queue=0;N.rq=0;if(__ls.G.s==='cards')__ls.G.s='play'});
 await p.evaluate(()=>{if(__ls.G.s==='cards')__ls.G.s='play';const N=__ls.RN();N.sm=N.smNeed});await p.keyboard.press('KeyC');await p.waitForTimeout(1100);await shot('supercut');
 await p.waitForTimeout(2600);await shot('superfield');
 await p.evaluate(()=>{if(__ls.G.s==='cards')__ls.G.s='play'});await p.keyboard.press('Escape');await shot('pause');await p.keyboard.press('Escape');
 await p.evaluate(()=>{if(__ls.G.s==='cards')__ls.G.s='play';const N=__ls.RN();N.P.inv=0;N.lampUsed=1;N.domeCd=99;N.hp=1;hurt(9999)});await p.waitForTimeout(3500);await shot('report');
 console.log(nm,await p.evaluate(()=>__ls.G.s));await p.close()}
console.log('ERRORS',errs.length);errs.slice(0,8).forEach(e=>console.log(e));await b.close()})();
