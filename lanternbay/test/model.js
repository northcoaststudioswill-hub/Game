/* close-up of any fighters: node test/model.js oracle mort ... -> /tmp/lanternbay-shots/model_<n>.png */
const {chromium}=require('playwright');const path=require('path');
const out='/tmp/lanternbay-shots';require('fs').mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1280,height:720}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(800);
let ids=process.argv.slice(2);if(!ids.length)ids=await p.evaluate(()=>__lb.CH.map(c=>c.id));
for(let g=0;g*3<ids.length;g++){const a=ids.slice(g*3,g*3+3);
 await p.evaluate(a=>__lb.lineup(a,'hall',{yaw:.25,eye:[0,16,58],tgt:[0,10,0]}),a);await p.waitForTimeout(600);await p.screenshot({path:out+'/model_'+g+'.png'})}
console.log('ERR',errs.join('\n'));await b.close()})();
