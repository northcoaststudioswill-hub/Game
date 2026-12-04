const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1200,height:630}});await p.goto(GAME+'');await p.waitForTimeout(2600);
await p.screenshot({path:__P.resolve(__dirname,OUT+'/../thumb.png')});await b.close()})();
