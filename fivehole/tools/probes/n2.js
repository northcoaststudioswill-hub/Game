const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
// the goalie's save kind survives the trip to a guest: snapshot on a host state, apply onto a fresh match
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message));
await p.goto(GAME+'');await p.waitForTimeout(600);
console.log(await p.evaluate(()=>{__fh.pick('will');startGame({mode:'s3',tier:0,mates:['erin','june'],bet:0,boost:-1});const g=GM.G[1];g.sv='stack';g.sd=-1;g.miss=1;g.st='gsave';
 const s=JSON.parse(JSON.stringify(netSnap()));startGame({mode:'s3',tier:0,mates:['erin','june'],bet:0,boost:-1});const h=GM.G[1];const before=h.sv;netApply(s);return JSON.stringify({before:before||null,after:h.sv,sd:h.sd,miss:h.miss,st:h.st})}));
console.log(errs.join('\n')||'no errors');await b.close()})();
