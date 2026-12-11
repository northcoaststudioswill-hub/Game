// Environment bot: poles Kip rides through. Every thin upright part (a lamp post, a sign post, a utility
// pole, a light mast) that stands on ground Kip can reach should have a collider round it. Lists those
// that don't, grouped by the line of code that built them.
//   node qa/env-poles.js            (REBOUND_URL as for the other bots)
const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const p=await b.newPage({viewport:{width:640,height:360}}); await require('./cdn.js')(p);
 p.on('pageerror',e=>console.log('PAGEERROR:',e.message));
 await p.addInitScript(()=>{ globalThis.__qaParts=[]; });
 await p.goto((process.env.REBOUND_URL || 'http://localhost:8123/index.html')); await p.waitForTimeout(3500);
 const r = await p.evaluate((all)=>{
   const g = window.game, W = g.world, V = g.player.pos.constructor, f = (v)=>+v.toFixed(1);
   const parts = globalThis.__qaParts.map(q=>({ box:q.box, src:q.stack.split(' < ')[0] }));
   // loose meshes too (built straight into the scene, not merged by a Builder)
   g.scene.updateMatrixWorld(true);
   g.scene.traverse(o=>{ if(!o.isMesh || o.isInstancedMesh || !o.geometry?.parameters || !o.visible) return; const t=o.geometry.type; if(!/Cylinder|Box/.test(t)) return;
     o.geometry.computeBoundingBox(); const bx=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld); parts.push({ box:bx, src:'mesh '+(o.name||t)+(o.parent?.name?' in '+o.parent.name:'') }); });
   const gi = { y:0, col:null, normal:new V() };
   const bad = [];
   for (const {box:a, src} of parts) {
     const h = a.max.y-a.min.y, w = a.max.x-a.min.x, d = a.max.z-a.min.z;
     if (h < 1.3 || w > 0.7 || d > 0.7 || w < 0.03 || d < 0.03) continue;           // not a pole
     const cx=(a.min.x+a.max.x)/2, cz=(a.min.z+a.max.z)/2;
     W.ground(cx, cz, a.min.y + 0.5, gi);
     if (Math.abs(gi.y - a.min.y) > 0.6) continue;                                 // not standing on a floor (hung, or on a roof edge)
     // a body-height slice of it must be inside some collider (or the collider's radius)
     const y0 = a.min.y + 0.3, y1 = Math.min(a.max.y, a.min.y + 1.5);
     const covered = W.colliders.some(c => {
       if (!c.enabled || c.tags.ghost) return false;
       if (c.y1 < y0 || c.y0 > y1) return false;
       const [lx,lz] = c.toLocal(cx, cz);
       if (c.type==='cyl') return Math.hypot(lx,lz) <= c.r + Math.max(w,d)/2 + 0.05;
       return Math.abs(lx) <= c.hx + 0.1 && Math.abs(lz) <= c.hz + 0.1;
     });
     if (covered) continue;
     // can Kip get to it? (skip ones walled in: something solid all round at body height a metre out)
     const solidAt=(x,z)=>W.colliders.some(c=>c.enabled&&!c.tags.ghost&&c.y1>gi.y+0.4&&c.y0<gi.y+1.5&&(()=>{const [lx,lz]=c.toLocal(x,z);return c.inside(lx,lz);})());
     if ([[1,0],[-1,0],[0,1],[0,-1]].every(([ox,oz])=>solidAt(cx+ox,cz+oz))) continue;
     bad.push({ at:[f(cx),f(a.min.y),f(cz)], h:f(h), w:+Math.max(w,d).toFixed(2), src });
   }
   const by = {}; for (const q of bad) (by[q.src] ||= []).push(q);
   return { total: bad.length, groups: Object.entries(by).sort((x,y)=>y[1].length-x[1].length).map(([src,l])=>({ src, n:l.length, sample:l.slice(0,all?99:4).map(q=>`${q.at.join(',')} h${q.h} w${q.w}`) })) };
 }, !!process.env.ALL);
 console.log(`poles with no collider: ${r.total}`);
 for (const gq of r.groups) console.log(`${String(gq.n).padStart(4)}  ${gq.src}\n        ${gq.sample.join(' | ')}`);
 await b.close();
})();
