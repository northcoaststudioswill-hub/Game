const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:844,height:390}});const errs=[];
p.on('pageerror',e=>errs.push('PE '+e.message+'\n'+(e.stack||'').split('\n').slice(0,5).join('\n')));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});
await p.goto(GAME+'');await p.waitForTimeout(600);
await p.evaluate(()=>{__fh.pick('will');__fh.start({mode:'s3',tier:1,mates:['erin','june'],bet:0,boost:-1})});await p.waitForTimeout(4500);
await p.evaluate(()=>{const G=__fh.GM;G.fq={a:0,b:3,t:0}});await p.waitForTimeout(1500);await p.screenshot({path:'f1.png'});
for(let i=0;i<14;i++){await p.keyboard.press(i%4===3?'KeyK':'KeyJ');await p.waitForTimeout(260);if(i===3)await p.screenshot({path:'f2.png'})}
await p.screenshot({path:'f3.png'});
console.log(await p.evaluate(()=>JSON.stringify({ph:__fh.GM.phase,f:__fh.GM.fight&&{hp:__fh.GM.fight.hp,end:__fh.GM.fight.end,win:__fh.GM.fight.win},st:__fh.GM.P.map(p=>p.st+':'+Math.round(p.box))})));
await p.waitForTimeout(3000);console.log(await p.evaluate(()=>JSON.stringify({ph:__fh.GM.phase,st:__fh.GM.P.map(p=>p.st+':'+Math.round(p.box)),fw:__fh.GM.P[0].stats.fw})));
// soak with natural fights
const r=await p.evaluate(()=>{const out=[];for(let g=0;g<6;g++){__fh.start({mode:g%2?'r3':'s3',tier:g%4,mates:['erin','june'],bet:0,boost:-1});__fh.auto();let n=0,fights=0,was=false,ft=0;while(__fh.SCR==='match'&&n<60*900){__fh.step(1);n++;const f=__fh.GM.phase==='fight';if(f)ft++;if(f&&!was)fights++;was=f}
  out.push([Math.round(n/60),__fh.GM.score.join('-'),fights,Math.round(ft/60),__fh.GM.P.map(p=>p.stats.fw|0).join('')]);while(__fh.MENUS.length)__fh.MENUS.pop()}return JSON.stringify(out)});console.log(r);
// cup
await p.evaluate(()=>{__fh.hub();cupMenu()});await p.waitForTimeout(300);await p.screenshot({path:'cup.png'});
const c=await p.evaluate(()=>{const o=[];for(let r=0;r<3;r++){const S=__fh.S;if(!S.cup){S.hc-=150;S.cup={r:0}}S.cup.live=1;__fh.start({mode:'s3',tier:S.cup.r+1,cup:S.cup.r,mates:['erin','june'],bet:0,boost:-1});const G=__fh.GM;G.score=[5,0];G.phase='goal';G.pt=2.8;let n=0;while(__fh.SCR==='match'&&n<2000){__fh.step(1);n++}
  o.push(__fh.MENUS[0].rows.filter(r=>!r.sep).map(r=>r.t+' '+(r.r||'')).join(' | ')+' cup='+JSON.stringify(__fh.S.cup));while(__fh.MENUS.length)__fh.MENUS.pop()}return o.join('\n')});console.log(c);
await p.evaluate(()=>{__fh.hub();boardMenu()});await p.waitForTimeout(300);await p.screenshot({path:'board.png'});
console.log(errs.slice(0,8).join('\n'));await b.close()})();
