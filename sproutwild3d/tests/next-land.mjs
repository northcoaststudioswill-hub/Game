/* The land answers, and the picture stays steady. node tests/next-land.mjs [folder for pictures]
   1 the governor, in plain node, with made-up frame times   2 shadows   3 lighting each Guardian   4 loading a save   5 every step of the governor drawn once */
import {open} from '../tools/lab.mjs';import {makeSteady,STEPS} from '../src/world/sky-steady.js';
const shots=process.argv[2];let bad=0;const ok=(c,t)=>{console.log((c?'ok    ':'FAIL  ')+t);if(!c)bad++};
/* ---- 1 ---- */
{let seed=5;const r=()=>(seed=(seed*16807)%2147483647)/2147483647;const run=(g,secs,ms,fps,calm=true)=>{let t=0;while(t<secs*1000){const d=typeof ms==='function'?ms():ms;t+=d;g.feed(d,fps,calm)}return g};
 const noisy=()=>[16.7,33.3,50,50][r()*4|0],trace=g=>g.log.map(l=>l.t+'s '+l.what).join(', ');
 ok(run(makeSteady(),60,16.7).step===0,'an even 16.7 ms changes nothing');ok(run(makeSteady(),120,33.3).step===0,'a flat 33 ms (Low Power Mode) changes nothing');ok(run(makeSteady(),60,()=>32.6+r()*1.6).step===0,'nor does a nearly flat 33 ms');
 ok(run(makeSteady(),60,33.3,30).step===0,'33 ms is on time when 30 pictures a second were asked for');
 let g=run(makeSteady(),12,25);ok(g.step>0,'25 ms steps down: '+trace(g));g=run(makeSteady(),12,noisy);ok(g.step>0,'a noisy 38 ms steps down: '+trace(g));
 g=run(makeSteady(),60,50);ok(g.step===STEPS.length-1&&g.log.every((l,i)=>l.step===i+1),'50 ms goes all the way, one step at a time: '+trace(g));
 const n=g.log.length;run(g,480,16.7);const up=g.log.slice(n);ok(g.step===0&&up.every((l,i)=>i===0||l.t-up[i-1].t>=59.9),'and climbs back to full, never more than one step a minute: '+trace({log:up}));ok(up[0].t-g.log[n-1].t>=20,'the first climb waits for 20 good seconds');
 g=run(makeSteady(),30,38.5,60,false);ok(g.step===0&&g.want===-1,'in a fight the picture keeps its size');run(g,1,38.5,60,true);ok(g.step===1,'and changes when the fight is over')}
/* ---- in the game ---- */
const L=await open('next-land-'+process.pid,{w:300,h:200,touch:true});
try{await L.ev(`window.stand=(x,z,yaw,hour,d=9,up=4)=>{const P=G.player,V=G.THREE.Vector3;P.pos.set(x,G.world.groundAt(x,z,900),z);P.yaw=yaw;G.sky.setHour(hour);const cx=x-Math.sin(yaw)*d,cz=z-Math.cos(yaw)*d;P.shot({pos:new V(cx,Math.max(P.pos.y,G.world.heightAt(cx,cz))+up,cz),look:new V(x+Math.sin(yaw)*20,P.pos.y+2,z+Math.cos(yaw)*20),t:0});for(let i=0;i<4;i++)G.step(1/30)};0`);
 await L.ev('stand(0,90,.1,12)');
 let r=await L.ev(`G.draw();const s=G.sky,a=s.shadows,b=s.frames;for(let i=0;i<20;i++){G.step(1/30);G.draw()}return[s.shadows-a,s.frames-b,G.phone]`);ok(r[2]&&r[0]===10&&r[1]===20,`phone shadows: ${r[0]} passes in ${r[1]} frames`);
 ok(await L.ev(`G.sky.lit.columns.visible===false&&G.sky.lit.lights.visible===false`),'no Sigil: no columns, no lights over the grass');
 for(const[i,x,z,yaw]of[[0,25,352,3.1],[1,205,182,3.3],[2,352,-75,3.6],[3,195,-318,.3]]){r=await L.ev(`stand(${x},${z},${yaw},15);const g=G.DATA.GUARDIANS[${i}],s=G.sky,ts=[];const pt=[];const R0=s.lit.lands.find(l=>l.id===g.region).R;let sp=0;const b0=G.fx.burst;G.fx.burst=function(k){if(k==='petal')sp++;return b0.apply(G.fx,arguments)};G.save.d.sigils.push(g.sigil);let T=performance.now();G.emit('guardianLit',{g,sp:g.sp,sigil:g.sigil});const em=performance.now()-T;let n=0,front=0,worst=0;while(s.lit.wave&&n<400){T=performance.now();s.update(1/60);G.flora.update(1/60);worst=Math.max(worst,performance.now()-T);if(n%60===0)G.draw();front=Math.max(front,s.lit.front);n++}G.fx.burst=b0;return{id:g.region,secs:n/60,front,R0,k:s.litK(g.region),sp,em,worst,cols:s.lit.columns.geometry.instanceCount}`);
  ok(r.secs>=4&&r.secs<=6&&r.front>=r.R0-3&&r.k===1&&r.cols===i+1,`${r.id}: wave ${r.secs.toFixed(1)} s to ${r.front.toFixed(0)} m, ${r.sp} petal puffs, ${r.cols} column(s), start ${r.em.toFixed(1)} ms, slowest step ${r.worst.toFixed(1)} ms`)}
 r=await L.ev(`G.emit('guardianLit',{g:G.DATA.BOTTIE,sp:'BOTTIE'});return G.sky.lit.wave`);ok(!r,'Bottie starts no wave');
 r=await L.ev(`G.save.d.sigils=['STONE SIGIL','GOLD SIGIL'];G.emit('loaded');stand(20,-104,.6,23,12,10);G.draw();return ['SQUIRE','HOLLOW','WASTES','GLOOM','MEADOW'].map(k=>G.sky.litK(k)).concat(G.sky.lit.columns.geometry.instanceCount)`);ok(r.join()==='1,0,0,1,0,2','an old save shows its own two lands: '+r.join());
 r=await L.ev(`const a=[];stand(14,262,.2,23);for(let i=0;i<60;i++)G.step(1/30);a.push(G.sky.lit.lights.visible,G.sky.lit.lights.geometry.instanceCount);G.sky.setHour(12);for(let i=0;i<30;i++)G.step(1/30);a.push(G.sky.lit.lights.visible);return a`);ok(r[0]&&r[1]>5&&!r[2],`lights over tall grass at night (${r[1]}), none by day`);if(shots){await L.ev('stand(14,262,.2,23)');await L.shot(shots+'/land-night.png')}
 r=await L.ev(`const s=G.sky,o=[];for(let k=0;k<7;k++){s.steady.step=k;s.apply();for(let i=0;i<120;i++)G.step(1/30);G.draw();G.draw();o.push([k,+(+G.q.auto).toFixed(2),G.q.reach,s.shadowEvery,s.fallback,s.tris])}s.steady.step=0;s.apply();for(let i=0;i<60;i++)G.step(1/30);G.draw();o.push([0,G.q.auto,G.q.reach,s.shadowEvery,s.fallback,s.tris]);return o`);
 ok(r[3][1]<=.8&&r[4][2]<1&&r[5][3]===3&&r[6][4]===true&&r[7][4]===false&&r[7][1]===1,'every step draws, and full comes back: '+r.map(q=>q.join('/')).join('  '));
 await L.ev(`G.save.d.sigils=[];G.emit('newgame',{});0`);ok(await L.ev(`G.sky.litK('SQUIRE')===0&&!G.sky.lit.columns.visible`),'a new game starts with every land unlit');
 const mine=L.errs.filter(e=>!/ERR_|favicon/.test(e));ok(!mine.length,'no errors '+mine.slice(0,3).join(' | '))}finally{await L.close();try{(await import('fs')).unlinkSync(new URL('../.tmp/next-land-'+process.pid+'.html',import.meta.url))}catch(e){}}
console.log(bad?bad+' FAILED':'all good');process.exit(bad?1:0);
