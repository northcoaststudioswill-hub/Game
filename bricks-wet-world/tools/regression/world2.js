const {chromium}=require('playwright');const NM='/tmp/claude-0/s/082809106407/scratchpad/node_modules/three/';const D='/tmp/claude-0/s/082809106407/scratchpad/';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:1280,height:720}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await pg.route('**/unpkg.com/three@0.160.0/**',r=>{const u=new URL(r.request().url());r.fulfill({path:NM+u.pathname.replace('/three@0.160.0/',''),contentType:'application/javascript'})});
await pg.route('**/fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
await pg.goto(process.env.PAGE||'file:///home/user/bricks-wet-world/index.html');await pg.waitForFunction(()=>window.__bww&&__bww.state==='title',null,{timeout:90000});await pg.waitForTimeout(1500);
await pg.evaluate(()=>{localStorage.clear();__bww.startGame()});await pg.waitForFunction(()=>__bww.state==='play');await pg.waitForTimeout(2000);
const R=await pg.evaluate(()=>{const W=__bww,L=W.LIFE;W.P.x=0;W.P.z=-30;W.P.y=W.supportAt(0,-30)[0];const out=[],err=[];
 const snap=()=>{const on=W.WGLOW.on?W.WGLOW.on.reduce((a,b)=>a+b,0):0;return W.clockStr()+' lit '+on+'/'+W.WINREC.length+' open:'+W.WGLOW.boards.filter(b=>b.open).map(b=>b.p.k).join(',')+' closed:'+W.WGLOW.boards.filter(b=>!b.open).map(b=>b.p.k).join(',')};
 for(let i=0;i<600*5;i++){try{W.updLife(.1);W.updTraffic?.(.1);W.updAI(.1)}catch(e){err.push(e.message+e.stack.split('\n')[1]);break}if(i%1200===0)out.push(snap())}
 out.push(snap());return{out,err,poles:window.__POLES,woods:window.__WOODS,boards:W.WGLOW.boards.length,grp:W.WGLOW.grp.length}});
console.log(R.out.join('\n'));console.log(R.err,'poles',R.poles,'woods',R.woods,'boards',R.boards,'bldgs',R.grp);
for(const[n,v]of[['w2-town',[10,40,60,-10,0,-40]],['w2-bay',[0,40,-160,0,0,-260]],['w2-south',[0,40,-320,0,0,-420]]]){await pg.evaluate(v=>{window.__free=v},v);await pg.waitForTimeout(2500);await pg.screenshot({path:D+n+'.png',timeout:120000})}
console.log(errs.slice(0,5));await b.close()})();
