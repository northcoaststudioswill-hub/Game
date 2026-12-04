const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();p.on('pageerror',e=>console.log('PE',e.message));
await p.goto(GAME+'');await p.waitForTimeout(600);await p.keyboard.press('Enter');await p.waitForTimeout(300);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.hub()});await p.waitForTimeout(800);await p.screenshot({path:'v_hubp.png'});
await p.evaluate(()=>{__fh.start({mode:'s3',tier:2,mates:['erin','june'],bet:0,boost:-1});__fh.auto();const G=__fh.GM;for(let i=0;i<60*240;i++){__fh.step(1);if(G.phase==='replay'&&G.rp.i>G.rp.f.length*.5)break}});await p.waitForTimeout(300);await p.screenshot({path:'v_replayp.png'});
await b.close()})();
