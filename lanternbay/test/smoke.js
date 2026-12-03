const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:960,height:540}});
const errs=[];p.on('pageerror',e=>errs.push(e.message+'\n'+(e.stack||'').split('\n').slice(0,4).join('\n')));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(1500);
const out=process.argv[2]||'/tmp/lanternbay-shots';require('fs').mkdirSync(out,{recursive:true});
await p.screenshot({path:out+'/title.png'});
console.log('ERR',errs.slice(0,5).join('\n---\n'));console.log(await p.evaluate(()=>window.__lb?JSON.stringify(__lb.state()):'no hook'));await b.close()})();
