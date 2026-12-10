const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
// the closet and the creator on a phone and a desktop: can you see yourself next to the menu?
const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
for(const [nm,ctx] of [['desk',{viewport:{width:1280,height:720}}],['phone',{...devices['iPhone 13 landscape']}],['tall',{...devices['iPhone 13']}]]){
 const p=await (await b.newContext(ctx)).newPage();p.on('pageerror',e=>errs.push(e.message));await p.clock.install();await p.goto(GAME);await p.clock.runFor(1500);
 await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');closeAll();enterHub();S.drip={own:['dh3','db1','ds6','dg7'],hat:'dh3',boot:'db1',scarf:'ds6',glove:'dg7'};kitClear();closetMenu()});
 await p.clock.runFor(1200);await p.screenshot({path:OUT+'/dr2_'+nm+'.png'});await p.close()}
console.log(errs.length?errs:'no errors');await b.close()})();
