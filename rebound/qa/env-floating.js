// Environment bot: geometry parts floating in mid-air (touching nothing).
// Environment inspection bot: no input at all, reads the built world.
const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const p=await b.newPage({viewport:{width:640,height:360}}); await require('./cdn.js')(p);
 p.on('pageerror',e=>console.log('PAGEERROR:',e.message));
 await p.addInitScript(()=>{ globalThis.__qaParts=[]; });
 await p.goto((process.env.REBOUND_URL || 'http://localhost:8123/index.html')); await p.waitForTimeout(3500);
 const r = await p.evaluate(()=>{
   const parts = globalThis.__qaParts, g = window.game, cw = g.world.cw || g.cw || g.world.collision;
   const out = { parts: parts.length, floating: [], buried: [] };
   const E = 0.08;
   for (let i=0;i<parts.length;i++){
     const a=parts[i].box; if (a.min.y < 0.12) continue; // on/near the ground
     const sz = a.max.clone().sub(a.min); if (Math.max(sz.x,sz.y,sz.z) < 0.15) continue; // tiny detail
     let touch=false;
     for (let j=0;j<parts.length && !touch;j++){ if(i===j) continue; const c=parts[j].box;
       if (c.min.x<=a.max.x+E && c.max.x>=a.min.x-E && c.min.y<=a.max.y+E && c.max.y>=a.min.y-E && c.min.z<=a.max.z+E && c.max.z>=a.min.z-E) touch=true; }
     if (!touch) out.floating.push({ at:[a.min.x,a.min.y,a.min.z,a.max.x,a.max.y,a.max.z].map(v=>+v.toFixed(1)), src: parts[i].stack });
   }
   return out;
 });
 console.log('parts', r.parts, 'floating', r.floating.length);
 for (const f of r.floating) console.log(JSON.stringify(f));
 await b.close();
})();
