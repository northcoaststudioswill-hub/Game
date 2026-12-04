const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const ctx=await b.newContext({...devices['iPhone 13']});const p=await ctx.newPage();const errs=[];
p.on('pageerror',e=>errs.push('PE '+e.message+'\n'+(e.stack||'').split('\n').slice(0,5).join('\n')));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});
await p.goto(GAME+'');await p.waitForTimeout(600);
await p.evaluate(()=>{__fh.pick('will');__fh.start({mode:'s3',tier:1,mates:['erin','june'],bet:0,boost:-1})});await p.waitForTimeout(4500);
await p.evaluate(()=>{__fh.GM.fq={a:0,b:3,t:0}});await p.waitForTimeout(1400);
const tapB=async n=>{const bx=await p.locator('.tb[data-b='+n+']').boundingBox();await p.touchscreen.tap(bx.x+bx.width/2,bx.y+bx.height/2)};
await p.evaluate(()=>{__fh.S.set.ctl=1});await p.waitForTimeout(200);await p.touchscreen.tap(100,100);
for(let i=0;i<22;i++){await tapB(i%5===4?'a':'b');await p.waitForTimeout(240);if(i===2)await p.screenshot({path:'pf.png'});const e=await p.evaluate(()=>!__fh.GM.fight||__fh.GM.fight.end>0);if(e)break}
console.log(await p.evaluate(()=>JSON.stringify({ph:__fh.GM.phase,f:__fh.GM.fight&&{hp:__fh.GM.fight.hp,win:__fh.GM.fight.win},fw:__fh.GM.P[0].stats.fw})));
const r=await p.evaluate(()=>{const out=[];for(let g=0;g<6;g++){__fh.start({mode:g%2?'r3':'s3',tier:g%4,mates:['erin','june'],bet:0,boost:-1});__fh.auto();let n=0,fights=0,was=false;while(__fh.SCR==='match'&&n<60*900){__fh.step(1);n++;const f=__fh.GM.phase==='fight';if(f&&!was)fights++;was=f}
  out.push([Math.round(n/60),__fh.GM.score.join('-'),fights]);while(__fh.MENUS.length)__fh.MENUS.pop()}return JSON.stringify(out)});console.log(r);
console.log(errs.slice(0,8).join('\n'));await b.close()})();
