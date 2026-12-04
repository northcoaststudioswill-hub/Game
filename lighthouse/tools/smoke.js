const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
for(const id of process.argv.slice(2)){const p=await b.newPage({viewport:{width:1280,height:720}});const errs=[];
p.on('pageerror',e=>errs.push('PE '+e.message.slice(0,150)));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text().slice(0,150))});p.on('requestfailed',r=>errs.push('RF '+r.url().slice(-80)));p.on('response',r=>{if(r.status()>=400)errs.push('HTTP'+r.status()+' '+r.url().slice(-80))});
try{await p.goto('http://localhost:8790/games/'+id+'/index.html',{timeout:60000});}catch(e){errs.push('GOTO '+e.message.slice(0,100))}
await p.waitForTimeout(9000);await p.screenshot({path:process.env.SH+'/'+id+'.png'});
console.log(id, errs.length?'\n  '+[...new Set(errs)].slice(0,6).join('\n  '):'OK');await p.close();}
await b.close();})();
