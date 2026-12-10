const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
// hub survey: wide pictures of the pond and the bank from set cameras (args: name:ex,ey,ez,tx,ty,tz ...)
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];const p=await (await b.newContext({viewport:{width:900,height:560}})).newPage();p.on('pageerror',e=>errs.push(e.message));
await p.clock.install();await p.goto(GAME);await p.clock.runFor(1500);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');closeAll();S.hc=500;enterHub();window.__pre&&__pre()});await p.clock.runFor(2500);
const V=(process.argv.slice(2).length?process.argv.slice(2):['top:0,260,-120,0,0,120','bank:0,60,60,0,10,190','west:-60,40,120,-180,8,200','east:60,40,120,200,8,190','ice:0,14,-60,0,6,60','walk:0,22,110,0,10,200']);
for(const v of V){const[n,s]=v.split(':'),c=s.split(',').map(Number);await p.evaluate(c=>{window.matchCam=function(){setCam([c[0],c[1],c[2]],[c[3],c[4],c[5]],.9)};window.camStep=function(){}},c);await p.clock.runFor(400);await p.screenshot({path:OUT+'/hv_'+n+'.png'})}
console.log(errs.join('\n')||'no errors');await b.close()})();
