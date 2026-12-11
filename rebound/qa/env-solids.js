// Environment bot: invisible colliders, z-fighting tops, collectibles buried in solids or out of reach.
const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const p=await b.newPage({viewport:{width:640,height:360}}); await require('./cdn.js')(p);
 p.on('pageerror',e=>console.log('PAGEERROR:',e.message));
 await p.addInitScript(()=>{ globalThis.__qaParts=[]; });
 await p.goto((process.env.REBOUND_URL || 'http://localhost:8123/index.html')); await p.waitForTimeout(3500);
 const r = await p.evaluate(()=>{
   const parts = globalThis.__qaParts, g = window.game, W = g.world;
   const cols = W.colliders, out = { invisible: [], zfight: [], buried: [], high: [] };
   const f = (v)=>+v.toFixed(1);
   // colliders with no visual part overlapping their footprint+height
   for (const c of cols) {
     if (c.tags.ghost || c.tags.invisible || c.ref || g.entities.platforms.some(p=>p.col===c)) continue;
     const hit = parts.some(({box:a}) => a.max.y >= c.y0 - 0.05 && a.min.y <= c.y1 + 0.05 && Math.abs((a.min.x+a.max.x)/2 - c.x) <= (a.max.x-a.min.x)/2 + c.br + 0.05 && Math.abs((a.min.z+a.max.z)/2 - c.z) <= (a.max.z-a.min.z)/2 + c.br + 0.05);
     if (!hit) out.invisible.push({ type:c.type, x:f(c.x), z:f(c.z), y0:f(c.y0), y1:f(c.y1), tags:Object.keys(c.tags).join(',') });
   }
   // coplanar tops of different materials overlapping (z-fighting)
   for (let i=0;i<parts.length;i++) for (let j=i+1;j<parts.length;j++) {
     const a=parts[i], c=parts[j]; if (a.mat===c.mat) continue;
     for (const [ya,yc,face] of [[a.box.max.y,c.box.max.y,'top'],[a.box.min.y,c.box.min.y,'bottom']]) {
       if (Math.abs(ya-yc) > 0.004 || ya < 0.01) continue;
       const ox = Math.min(a.box.max.x,c.box.max.x)-Math.max(a.box.min.x,c.box.min.x), oz = Math.min(a.box.max.z,c.box.max.z)-Math.max(a.box.min.z,c.box.min.z);
       if (ox > 0.1 && oz > 0.1) out.zfight.push({ face, y:+ya.toFixed(2), area:+(ox*oz).toFixed(1), a:a.stack.split(' < ')[0], b:c.stack.split(' < ')[0], at:[f((Math.max(a.box.min.x,c.box.min.x)+Math.min(a.box.max.x,c.box.max.x))/2), f((Math.max(a.box.min.z,c.box.min.z)+Math.min(a.box.max.z,c.box.max.z))/2)] });
     }
   }
   // collectibles inside solids or far above any floor
   const gi = { y:0, col:null, normal:new (g.player.pos.constructor)() };
   const items = [...g.entities.bolts.map(b=>({id:b.id,p:b.p})), ...g.entities.tapes.map(t=>({id:t.id,p:t.p}))];
   for (const it of items) {
     const {x,y,z} = it.p;
     const inside = cols.find(c => c.enabled && !c.tags.ghost && c.type!=='ramp' && y > c.y0 + 0.05 && y < c.y1 - 0.05 && c.heightAt(x,z) !== null);
     if (inside) out.buried.push({ id: it.id, at:[f(x),f(y),f(z)], in:[f(c=inside.x),f(inside.z),f(inside.y0),f(inside.y1)] });
     W.ground(x, z, y + 0.2, gi);
     const nearRail = W.rails.some(r => { const o={point:it.p.clone(),s:0,seg:null,dist:0,dy:0}; r.nearest(it.p,o); return o.dist < 1.5 && Math.abs(o.dy) < 3; });
     // a standable top within a short hop beside the bolt (scaffold edges) also counts as reachable
     const nearTop = cols.some(c => c.enabled && !c.tags.ghost && c.y1 < y + 0.2 && y - c.y1 < 4.5 && (() => { for (const [ox,oz] of [[0,0],[1.5,0],[-1.5,0],[0,1.5],[0,-1.5]]) { const h = c.heightAt(x+ox, z+oz); if (h !== null && Math.abs(h - c.y1) < 0.01) return true; } return false; })());
     if (y - gi.y > 4.5 && !nearRail && !nearTop) out.high.push({ id: it.id, at:[f(x),f(y),f(z)], floor:f(gi.y) });
   }
   return out;
 });
 for (const k in r) { console.log('== '+k, r[k].length); for (const x of r[k].slice(0,40)) console.log(JSON.stringify(x)); }
 await b.close();
})();
