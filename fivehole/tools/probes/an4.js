const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
// an auto-played match: do the new reactions fire on their own?
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const p=await (await b.newContext({viewport:{width:640,height:360}})).newPage();p.on('pageerror',e=>errs.push('PE '+e.message));
await p.goto(GAME+'');await p.waitForTimeout(900);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');closeAll();startGame({mode:'s3',tier:0,mates:['erin','june'],bet:0,boost:-1});__fh.auto()});
await p.waitForFunction(()=>GM.phase==='live',null,{timeout:20000});
await p.evaluate(()=>{window.__c={hip:0,body:0,fr:0,call:0,cellys:{},sadv:{}};const seen=new Set();const L=()=>{for(const q of GM.P){if(q.st==='check'&&q.t<.03){if(!seen.has(q.i+'c'+q.cdC)){seen.add(q.i+'c'+q.cdC);q.hip?__c.hip++:__c.body++}}
 if(q.frT&&!seen.has('f'+q.frT)){seen.add('f'+q.frT);__c.fr++}if(q.callT&&!seen.has('k'+q.callT)){seen.add('k'+q.callT);__c.call++}if(q.st==='celeb'&&q.t<.05)__c.cellys[q.celly]=1}requestAnimationFrame(L)};L()});
for(let i=0;i<50;i++){await p.evaluate(()=>{for(let k=0;k<600;k++){if(GM.phase==='over')break;__fh.step(1,1/60);for(const q of GM.P){if(q.st==='check'&&q.t<=1/60+1e-6){q.hip?__c.hip++:__c.body++}if(q.st==='celeb'&&q.t<=1/60+1e-6)__c.cellys[q.name+':'+q.celly]=1;if(q.st==='sad'&&q.t<=1/60+1e-6)__c.sadv[q.name]=1}}});await p.waitForTimeout(200)}
console.log(await p.evaluate(()=>JSON.stringify({c:__c,score:GM.score,phase:GM.phase,cellysAI:GM.P.map(q=>q.name+':'+q.celly)})));console.log(errs.join('\n')||'no errors');await b.close()})();
