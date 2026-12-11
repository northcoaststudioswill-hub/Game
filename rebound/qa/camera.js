// Camera bot: Kip stands at sampled floor spots, camera settles at 8 headings; flag
// cameras inside solids (clipping into geometry) or below the floor surface.
const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const p=await b.newPage({viewport:{width:640,height:360}}); await require('./cdn.js')(p);
 p.on('pageerror',e=>console.log('PAGEERROR:',e.message));
 await p.goto((process.env.REBOUND_URL || 'http://localhost:8123/index.html')); await p.waitForTimeout(3500);
 const r = await p.evaluate((STEP)=>{
   const g=window.game, W=g.world, P=g.player, R=g.camRig; g.renderer.setAnimationLoop(null);
   const V=P.pos.constructor, gi={y:0,col:null,normal:new V()};
   const inp={look:{x:0,y:0},pressed:()=>false,consume(){}};
   const solidAt=(q)=>W.colliders.find(c=>c.enabled && !c.tags.ghost && !c.tags.noCam && q.y>c.y0+0.02 && (()=>{const h=c.heightAt(q.x,q.z); return h!==null && q.y<h-0.02;})());
   const bad=[]; let n=0;
   for (let x=-128;x<=128;x+=STEP) for (let z=-128;z<=128;z+=STEP) {
     W.ground(x,z,40,gi); const fy=gi.y;
     const q=new V(x,fy,z); if (solidAt(new V(x,fy+1,z))) continue; // spot is inside something
     for (let k=0;k<8;k++) {
       P.pos.set(x,fy,z); P.vel.set(0,0,0); P.state='ground'; P.indoor=false;
       R.yaw=k*Math.PI/4; R.pitch=0.32; R.snap(P); R.yaw=k*Math.PI/4;
       for (let i=0;i<40;i++) R.update(1/30,P,inp,0);
       n++; const c=R.cam.position; const s=solidAt(c);
       if (s) bad.push({at:[x,+fy.toFixed(1),z], yaw:k, cam:[c.x,c.y,c.z].map(v=>+v.toFixed(1)), in:s.type+(s.profile==='quarter'?'Q':'')+' '+[s.x,s.z,s.y0,s.y1].map(v=>+v.toFixed(1)).join(',')});
     }
   }
   return {n,bad};
 }, +(process.env.STEP||8));
 console.log('samples',r.n,'camera-in-solid',r.bad.length, (100*r.bad.length/r.n).toFixed(1)+'%');
 const byType={}; for (const x of r.bad) { const t=x.in.split(' ')[0]; byType[t]=(byType[t]||0)+1; } console.log(byType);
 for (const x of r.bad.slice(0,25)) console.log(JSON.stringify(x));
 await b.close();
})();
