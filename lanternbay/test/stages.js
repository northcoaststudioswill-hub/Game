const {chromium}=require('playwright');const path=require('path');
const out='/tmp/lanternbay-shots';require('fs').mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:640,height:360}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(800);
const L=await p.evaluate(()=>__lb.STG.map(s=>s.id));const pl=await p.evaluate(()=>__lb.CH.filter(c=>c.side==='PL').map(c=>[c.id,c.opp]));
for(let i=0;i<L.length;i++){await p.evaluate(a=>{__lb.fight(a[0],a[1],a[2],{cpu0:4,lvl:4,skip:1})},[pl[i+5][0],pl[i+5][1],L[i]]);await p.waitForTimeout(3800);await p.screenshot({path:out+'/st'+i+'.png'})}
console.log('ERR',errs.join('\n'));await b.close()})();
