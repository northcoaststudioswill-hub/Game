// Usage: node playtest.mjs <gameDir> <outDir> [--script steps.mjs] [--phone] [--two] [--nomock] [--secs N]
// Serves gameDir, opens index.html, records console errors + frame rate, takes shots. steps.mjs: export default async ({page,page2,shot,sleep})=>{}
import {createRequire} from 'module';import http from 'http';import fs from 'fs';import path from 'path';
const require=createRequire(import.meta.url);const {chromium,devices}=require('playwright');
const a=process.argv.slice(2),flag=n=>a.includes('--'+n),opt=(n,d)=>{const i=a.indexOf('--'+n);return i<0?d:a[i+1]};const dir=path.resolve(a[0]),out=path.resolve(a[1]);fs.mkdirSync(out,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.mp3':'audio/mpeg','.wav':'audio/wav','.glb':'model/gltf-binary'};
const CSP="default-src 'none'; script-src 'self' 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval' blob:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob:; media-src 'self' data: blob:; connect-src 'self' data: blob:; worker-src 'self' blob:";
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(dir,p);if(!f.startsWith(dir)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream','content-security-policy':CSP,'cache-control':'no-store'});fs.createReadStream(f).pipe(r)});
await new Promise(r=>srv.listen(0,r));const url=`http://127.0.0.1:${srv.address().port}/`;
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
const ctx=await b.newContext(flag('phone')?{...devices['iPhone 13'],defaultBrowserType:undefined,deviceScaleFactor:1}:{viewport:{width:1280,height:720}});
if(!flag('nomock'))await ctx.addInitScript({path:path.join(import.meta.dirname,'mock-claude.js')});
const errs=[];const mk=async(n,uid)=>{const p=await ctx.newPage();p.on('console',m=>{if((m.type()==='error'||m.type()==='warning')&&!/GL Driver Message|fonts.g/.test(m.text()+(m.location()?.url||''))&&!/ERR_(TUNNEL|FAILED|CONNECTION|NAME|INTERNET)/.test(m.text()))errs.push(`[${n}] ${m.type()}: ${m.text().slice(0,400)}`)});p.on('pageerror',e=>errs.push(`[${n}] PAGEERROR: ${String(e.stack||e).slice(0,700)}`));await p.goto(url+'?uid='+uid);return p};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));const page=await mk('p1','alice');const page2=flag('two')?await mk('p2','bob'):null;
const shot=async(n,p=page)=>{await p.screenshot({path:path.join(out,n+'.png')});console.log('shot',path.join(out,n+'.png'))};
await sleep(1500);await shot('00-load');let fail=null;
try{if(opt('script'))await (await import(path.resolve(opt('script')))).default({page,page2,shot,sleep,ctx,mk});else{await sleep(1000*+opt('secs',4));await shot('01-idle')}}catch(e){fail=e.stack||String(e)}
const fps=await page.evaluate(()=>new Promise(r=>{let n=0,t=performance.now();const f=()=>{n++;performance.now()-t<2000?requestAnimationFrame(f):r(Math.round(n/2))};requestAnimationFrame(f)})).catch(()=>-1);
console.log('fps (software GPU, expect roughly 1/5 or less of real hardware):',fps);console.log(errs.length?`${errs.length} console problems:\n`+[...new Set(errs)].slice(0,20).join('\n'):'no console problems');if(fail)console.log('SCRIPT FAILED:\n'+fail);
await b.close();srv.close();process.exit(fail||errs.some(e=>e.includes('PAGEERROR'))?1:0);
