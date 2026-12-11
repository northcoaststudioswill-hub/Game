// usage: node test/shot.js <url-path-with-query> <out.png> [w] [h]
const {chromium}=require('playwright');const path=require('path');
(async()=>{const [,, url,out,w,h]=process.argv;const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:+w||1600,height:+h||1000},deviceScaleFactor:1});const errs=[];p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});p.on('pageerror',e=>errs.push('PAGEERR '+e.message));
 await p.goto('file://'+path.resolve(__dirname,'..',url.split('?')[0])+(url.includes('?')?'?'+url.split('?')[1]:''));
 await p.waitForFunction('window.done===true',{timeout:20000}).catch(e=>errs.push('timeout'));await p.waitForTimeout(300);
 await p.screenshot({path:out});if(errs.length)console.log('ERRORS:\n'+errs.join('\n'));else console.log('ok',out);await b.close()})();
