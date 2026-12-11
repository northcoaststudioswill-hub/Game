// Touch-only UI driver on an emulated device (DEV env, Playwright device name). Usage: DEV="iPhone 13 landscape" PFX=m node touch-ui.js flow-touch.js
// Touch-only test driver: real touch events via Playwright's touchscreen + CDP.
const { chromium, devices } = require('playwright');
(async()=>{
 const dev = devices[process.env.DEV || 'iPhone 13 landscape'];
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const c=await b.newContext({...dev, deviceScaleFactor:1}); const p=await c.newPage(); await require('./cdn.js')(p);
 p.on('pageerror',e=>console.log('PAGEERROR',e.message,(e.stack||'').split('\n')[1]));
 const cdp = await c.newCDPSession(p);
 const touch = async (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x,y],i)=>({x,y,id:i})) });
 const tapSel = async (sel) => { const r = await p.locator(sel).first().boundingBox(); if (!r) { console.log('no box', sel); return; } await p.touchscreen.tap(r.x + r.width/2, r.y + r.height/2); await p.waitForTimeout(250); };
 const hold = async (sel, ms=150) => { const r = await p.locator(sel).first().boundingBox(); const x=r.x+r.width/2,y=r.y+r.height/2; await touch('touchStart',[[x,y]]); await p.waitForTimeout(ms); await touch('touchEnd',[]); await p.waitForTimeout(150); };
 const drag = async (x0,y0,x1,y1,ms=600) => { await touch('touchStart',[[x0,y0]]); const n=10; for(let i=1;i<=n;i++){ await touch('touchMove',[[x0+(x1-x0)*i/n,y0+(y1-y0)*i/n]]); await p.waitForTimeout(ms/n);} await touch('touchEnd',[]); };
 const shot = async (n) => p.screenshot({path:n});
 const st = async (l) => console.log(l, await p.evaluate(()=>JSON.stringify({state:game.state, dev:game.input.device, sub:[...document.querySelectorAll('.sub.on')].map(e=>e.id)})));
 await p.goto((process.env.REBOUND_URL || 'http://localhost:8123/index.html')); await p.waitForTimeout(3000);
 const steps = require(require('path').resolve(process.argv[2]));
 await steps({p,tapSel,hold,drag,touch,shot,st,vp:dev.viewport});
 await b.close();
})();
