const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
// v0.52 team sweaters: in a 3 on 3 your line wears your sweater and the other side theirs; off in OPTIONS; nobody changes if you wear none
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];const p=await (await b.newContext({viewport:{width:960,height:540}})).newPage();p.on('pageerror',e=>errs.push(e.message));
await p.clock.install();await p.goto(GAME);await p.clock.runFor(1500);const out={};
for(const [nm,sw,tsw] of [['gas','dw4',1],['bay','dw3',1],['none',null,1],['off','dw4',0]]){
 out[nm]=await p.evaluate(([sw,tsw])=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');closeAll();S.drip={own:['dw4','dw3'],sweater:sw||undefined};S.set.tsw=tsw;kitClear();
  __fh.start({mode:'s3',tier:1,mates:['erin','june'],bet:0,boost:-1});__fh.step(200);GM.cam.init=0;const G=__fh.GM;return G.P.filter(q=>!q.goalie).map(q=>q.ch.id+':'+q.team+':'+((teamSw(q)||{}).id||'-')).join(' ')},[sw,tsw]);
 await p.clock.runFor(1200);await p.screenshot({path:OUT+'/dr9_'+nm+'.png'})}
console.log(JSON.stringify(out,null,1));console.log(errs.length?errs:'no errors');await b.close()})();
