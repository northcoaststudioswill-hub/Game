const {chromium}=require('playwright');const path=require('path');
const out=process.argv[2]||'/tmp/lanternbay-shots';require('fs').mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:960,height:540}});
const errs=[];p.on('pageerror',e=>errs.push(e.message+'\n'+(e.stack||'').split('\n').slice(0,4).join('\n')));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(1200);
const key=async(k,w)=>{await p.keyboard.down(k);await p.waitForTimeout(70);await p.keyboard.up(k);await p.waitForTimeout(w||150)};
const shot=n=>p.screenshot({path:out+'/'+n+'.png'});
await key('KeyK');await shot('menu');
await key('KeyS');await key('KeyK',500);await shot('select1');           // VS CPU
await key('KeyD');await key('KeyD');await key('KeyK',300);await shot('select2');
await key('KeyK',1200);await shot('stage');await key('KeyD',500);await shot('stage2');
await key('KeyK',1500);await shot('vs');await p.waitForTimeout(2600);await shot('intro');
await p.waitForTimeout(1500);await shot('fight0');
for(let i=0;i<6;i++){await key('KeyJ',120)}await shot('fight1');
await key('Enter',300);await shot('pause');await key('KeyS');await key('KeyK',300);await shot('movelist');await key('KeyK');await key('KeyK',200);
await p.evaluate(()=>{__lb.go('how')});await p.waitForTimeout(200);await shot('how');
await p.evaluate(()=>{__lb.go('opt')});await p.waitForTimeout(200);await shot('opt');
console.log('ERR',errs.slice(0,6).join('\n---\n'));console.log(await p.evaluate(()=>JSON.stringify(__lb.state())));await b.close()})();
