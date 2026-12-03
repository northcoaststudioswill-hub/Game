/* every stage: the picker's orbit view from two sides, then a fight on it. Pictures go to /tmp/lanternbay-shots. */
const {chromium}=require('playwright');const path=require('path');
const out='/tmp/lanternbay-shots';require('fs').mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:640,height:360}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(800);
const L=await p.evaluate(()=>__lb.STG.map(s=>s.id));const only=process.argv[2]?process.argv[2].split(','):L;
for(let i=0;i<L.length;i++){if(!only.includes(L[i]))continue;
 for(const k of[0,1]){await p.evaluate(a=>{const G=__lb.G;__lb.FT.on=false;G.scr='stage';G.stCur=a[0];G.t=a[1]},[i,k?10.5:.2]);await p.waitForTimeout(500);await p.screenshot({path:out+'/'+L[i]+'_o'+k+'.png'})}
 const home=await p.evaluate(id=>{const c=__lb.CH.filter(c=>c.home===id);return c.length?[c[0].id,c[0].opp]:['will','zeke']},L[i]);
 await p.evaluate(a=>{__lb.fight(a[0],a[1],a[2],{cpu0:4,lvl:4,skip:1})},[home[0],home[1],L[i]]);await p.waitForTimeout(3600);await p.screenshot({path:out+'/'+L[i]+'_f.png'})}
console.log('ERR',errs.slice(0,6).join('\n'));await b.close()})();
