const {chromium}=require('playwright');const NM='/tmp/claude-0/s/082809106407/scratchpad/node_modules/three/';const D='/tmp/claude-0/s/082809106407/scratchpad/blv/engine/';
async function open(page){const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const ctx=await b.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n').slice(0,3).join(' | ')));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await pg.route('**/unpkg.com/three@0.160.0/**',r=>{const u=new URL(r.request().url());r.fulfill({path:NM+u.pathname.replace('/three@0.160.0/',''),contentType:'application/javascript'})});
 await pg.route('**/fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
 await pg.goto(page||('file://'+D+'g36.html?noopen'));await pg.waitForFunction(()=>window.__bww&&window.__bww.startGame,null,{timeout:120000});await pg.waitForTimeout(3000);
 return{b,pg,errs}}
const shot=async(pg,n)=>{await pg.screenshot({path:D+'shots/'+n+'.jpg',type:'jpeg',quality:80});console.log('shot',n)};
module.exports={open,shot,D};
