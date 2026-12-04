const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const p=await (await b.newContext({viewport:{width:844,height:390}})).newPage();p.on('pageerror',e=>errs.push('PE '+e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto(GAME+'');await p.waitForTimeout(600);await p.keyboard.press('Enter');await p.waitForTimeout(300);
for(const bd of [{},{snipe:4,quick:4,onet:4,garbage:4,silk:4,velcro:4,flash:4,tape:4,vision:4,pick:4,wall:4,chin:4,motor:4}]){
 const r=await p.evaluate(bd=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.bd=bd;let gf=0,ga=0,n=0,rps=0;for(let k=0;k<6;k++){__fh.start({mode:'s3',tier:3,mates:['erin','june'],bet:0,boost:-1});__fh.auto();const G=__fh.GM;
  for(let i=0;i<60*400&&__fh.SCR==='match'&&G.phase!=='over';i++){__fh.step(1);if(G.phase==='replay'){rpEnd();rps++}}gf+=G.score[0];ga+=G.score[1];n++;while(__fh.MENUS.length)__fh.MENUS.pop()}return JSON.stringify({bd:Object.keys(bd).length,gf,ga,n,rps})},bd);console.log(r)}
console.log(errs.join('\n')||'no errors');await b.close()})();
