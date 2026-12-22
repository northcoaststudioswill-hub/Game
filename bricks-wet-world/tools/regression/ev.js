const {chromium}=require('playwright');const NM='/tmp/claude-0/s/082809106407/scratchpad/node_modules/three/';const D='/tmp/claude-0/s/082809106407/scratchpad/';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:1280,height:720}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await pg.route('**/unpkg.com/three@0.160.0/**',r=>{const u=new URL(r.request().url());r.fulfill({path:NM+u.pathname.replace('/three@0.160.0/',''),contentType:'application/javascript'})});
await pg.route('**/fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
await pg.goto(process.env.PAGE);await pg.waitForFunction(()=>window.__bww&&__bww.state==='title',null,{timeout:90000});await pg.waitForTimeout(1500);
await pg.evaluate(()=>{localStorage.clear();__bww.startGame()});await pg.waitForFunction(()=>__bww.state==='play');await pg.waitForTimeout(2000);
const r=await pg.evaluate(()=>{const W=__bww,L=W.LIFE,out={};const hp=L.places.hall;W.P.x=hp.x+4;W.P.z=hp.z+12;W.P.y=W.supportAt(W.P.x,W.P.z)[0];
 W.updLife(.1);out.orders=W.ORD.list.map(o=>o.k+':'+o.n);W.CLK.h=11.5;const dt=1/10;let errs=[];
 for(let i=0;i<10*60;i++){try{W.updLife(dt);W.updAI(dt);W.updTraffic?.(dt)}catch(e){errs.push(e.message+' '+e.stack.split('\n')[1]);break}}
 out.clock=W.clockStr();out.on=W.EV.on&&W.EV.on.k;out.inv=[...(W.EV.inv.presser||[])];out.atHall=L.folk.filter(n=>n.sc.cur==='hall').map(n=>n.id+':'+n.sc.st);
 out.moving=L.folk.filter(n=>n.sc.want==='hall'&&n.sc.st!=='at').map(n=>n.id+':'+n.sc.st);out.att=W.EV.att.toFixed(0);out.done=W.EV.done;out.errs=errs;
 // order hits
 const m0=W.money;W.ORD.list=[{k:'spawn',n:2,have:0,done:false},{k:'ride',n:1,have:0,done:false},{k:'hang',n:1,have:0,done:false}];W.ordHit('spawn');W.ordHit('spawn');W.ordHit('ride');W.ordHit('hang',1,'tony');W.ordHit('hang',1,'tony');
 out.ordMoney=W.money-m0;out.ord=W.ORD.list.map(o=>o.k+o.have+(o.done?'✓':''));
 W.saveGame();const sv=JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>localStorage.getItem(k).includes('"ord"'))));out.saved=sv.ord;return out});
console.log(JSON.stringify(r,null,1));await pg.waitForTimeout(800);await pg.evaluate(()=>{const p=__bww.LIFE.places.hall;window.__free=[p.x+6,7,p.z+16,p.x,1.5,p.z]});await pg.waitForTimeout(2000);await pg.screenshot({path:D+'ev.png'});
console.log(errs.slice(0,5));await b.close()})();
