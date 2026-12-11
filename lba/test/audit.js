// Runs test/audit.html and prints the worst offenders: grips that miss, items through heads and trunks, hands through bodies, feet through the floor.
// usage: node test/audit.js [threshold_cm]
const {chromium}=require('playwright');const path=require('path');
(async()=>{const th=+process.argv[2]||2.5,b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage();p.on('pageerror',e=>console.log('PAGEERR',e.message,(e.stack||'').split('\n').slice(0,4).join('\n')));
 await p.goto('file://'+path.resolve(__dirname,'audit.html'));await p.waitForFunction(()=>window.done);const R=await p.evaluate(()=>runAudit());
 const rows=[];for(const r of R)for(const m in r){if(m==='id')continue;for(const k in r[m])if(r[m][k]>th)rows.push([k,m,r.id,r[m][k]])}
 const by={};rows.forEach(x=>{(by[x[0]]=by[x[0]]||[]).push(x)});
 for(const k of Object.keys(by).sort()){const L=by[k].sort((a,b)=>b[3]-a[3]);const per={};L.forEach(x=>{per[x[1]]=(per[x[1]]||0)+1});console.log('\n'+k.toUpperCase()+': '+L.length+' cases over '+th+' cm');console.log('  by motion: '+Object.keys(per).sort((a,b)=>per[b]-per[a]).map(m=>m+' '+per[m]).join(', '));console.log('  worst: '+L.slice(0,14).map(x=>x[2]+'/'+x[1]+' '+x[3]).join(', '))}
 console.log('\ntotal over threshold:',rows.length);await b.close()})();
