const {chromium}=require('playwright');const path=require('path');
const out='/tmp/lanternbay-shots';require('fs').mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1280,height:720}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(800);
const ids=await p.evaluate(()=>{const P=__lb.CH.filter(c=>c.side==='PL');return P.map(c=>[c.id,c.opp])});
for(let g=0;g<4;g++){const pairs=ids.slice(g*5,g*5+5);if(!pairs.length)break;
 await p.evaluate(a=>__lb.lineup(a,'hall',{yaw:.3}),pairs.map(x=>x[0]));await p.waitForTimeout(700);await p.screenshot({path:out+'/ros'+g+'a.png',clip:{x:0,y:120,width:1280,height:480}});
 await p.evaluate(a=>__lb.lineup(a,'hall',{yaw:.3}),pairs.map(x=>x[1]));await p.waitForTimeout(700);await p.screenshot({path:out+'/ros'+g+'b.png',clip:{x:0,y:120,width:1280,height:480}})}
console.log('ERR',errs.join('\n'));await b.close()})();
