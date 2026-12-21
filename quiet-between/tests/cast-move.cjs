// The Quiet Between: how everyone but Tender moves (engine/08d-cast-move.js, the group code in engine/38).
//  1. feet: figures are walked, run, strafed and backed off on a fixed 60 fps loop, and the speed of the planted foot over the floor
//     is measured against walking speed (0 = planted, 1 = skating along with the body; the old shared gait measured 1.2 to 1.9)
//  2. every state a figure can be posed in gives finite numbers, for every enemy type and a few people
//  3. a real fight, four on one: nobody stands in anybody, nobody shivers on the spot, no more than two swing at once
//  4. what it costs: microseconds a figure a frame (printed, not judged: this machine isn't a phone)
//   cd quiet-between/prototype && python3 -m http.server 8765
//   node ../tests/cast-move.cjs [port]      (needs: npm i playwright) · prints PASS/FAIL per check, about a minute
const PORT=process.argv[2]||'8765';const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const p=await (await b.newContext({viewport:{width:480,height:270}})).newPage();p.on('pageerror',e=>errs.push(e.message));
const ok=(n,c,d='')=>console.log(`${c?'PASS':'FAIL'}  ${n}${d?'  · '+d:''}`);
await p.goto(`http://localhost:${PORT}/index.html?nocine`);await p.evaluate(()=>localStorage.setItem('qb-save',JSON.stringify({coldOpen:1,onboarded:1,tutDone:1,weekDone:1})));
await p.goto(`http://localhost:${PORT}/index.html?nocine#harbor`);await p.waitForFunction(()=>window.QB&&!document.getElementById('start').disabled,null,{timeout:300000});await p.click('#start');await p.waitForFunction(()=>QB.G.phase==='play'&&QB.G.input,null,{timeout:300000});
// 1. feet
const slide=await p.evaluate(()=>{const V=QB.scene.position.constructor,out={},ball=(h,s)=>h.parts[s+'Toe'].localToWorld(new V(0,-.02,0));
 const walk=(h,v,dir=0,guard=false,k=12)=>{const dt=1/60;let x=0,z=0,sum=0,n=0,last={};for(let i=0;i<300;i++){QB.G.t+=dt;x+=Math.sin(dir)*v*dt;z+=Math.cos(dir)*v*dt;h.root.position.set(x,0,z);h.root.rotation.y=0;
   h.pose(QB.poseFor({state:'idle',t:QB.G.t,phase:0,speed:v,guard,k:0,h}),k,dt);h.root.updateMatrixWorld(true);const F={l:ball(h,'l'),r:ball(h,'r')};
   if(i>90){const s=F.l.y<=F.r.y?'l':'r';if(last[s]&&F[s].y<.05*h.scale){sum+=Math.hypot(F[s].x-last[s].x,F[s].z-last[s].z)/dt;n++;}}last=F;}h.root.visible=false;return +(sum/Math.max(1,n)/v).toFixed(2);};
 QB.camera.position.set(0,2,4);const mk=t=>{const e=QB.spawnEnemy(t,0,0);QB.enemies.length=0;return e.h;},civ=(o={})=>QB.humanoid({kind:'civ',suit:0x446688,trim:0x222222,visor:0xffffff,...o});
 out['rival walks']=walk(mk('rival'),1.3);out['rival runs in']=walk(mk('rival'),3,0,true);out['bruiser runs']=walk(mk('bruiser'),3.1);out['heavy']=walk(mk('heavy'),2.2,0,true);out['convict runs']=walk(mk('convict'),3.2);out['backs off']=walk(mk('rival'),1.2,Math.PI,true);out['strafes']=walk(mk('gunner'),1,Math.PI/2,true);out['cuts across']=walk(mk('rival'),2.5,.7,true);
 out['civilian']=walk(civ(),1.1,0,false,8);out['berthed']=walk(civ({cls:'berthed'}),1,0,false,8);out['child runs']=walk(civ({scale:.65}),2.4,0,false,8);out['fleeing']=walk(civ(),3.6,0,false,8);return out;});
ok('planted feet stay put (slide under 0.25 of walking speed)',Object.values(slide).every(v=>v<.25),JSON.stringify(slide));
// 2. every state, everybody
const bad=await p.evaluate(()=>{const bad=[],st='idle run windup strike aim rushup rush talk use lantern hit float down getup cower brace jab'.split(' '),fin=o=>Object.values(o).every(v=>typeof v==='number'?isFinite(v):v.every(isFinite));
 const fig=Object.keys(QB.ENEMY_TYPES).map(t=>{const e=QB.spawnEnemy(t,0,0);return [t,e.h];});QB.enemies.length=0;for(const n of ['LEDGER','QUILL','RUSLAN','MIRIAM','NOOR','SEALER','DERYA'])fig.push([n,QB.humanoid({name:n,suit:0x446688,trim:0x222222,visor:0xffffff})]);fig.push(['civ',QB.humanoid({kind:'civ',suit:0x446688,trim:0x222222,visor:0xffffff})]);
 for(const [n,h] of fig){for(const s of st)for(const v of [0,3])for(const k of [0,.5,1]){QB.G.t+=1/60;h.root.position.z+=v/60;const q=QB.poseFor({state:s,t:QB.G.t,phase:1,speed:v,guard:v>0,k,since:k,h});h.pose(q,12,1/60);if(!fin(q)||!fin(h.cur))bad.push(n+' '+s);}h.root.visible=false;}
 const q=QB.poseFor({state:'idle',t:1,phase:1,speed:2});if(!fin(q))bad.push('no figure');return {n:fig.length,bad:[...new Set(bad)]};});
ok('every state poses cleanly for every kind of figure',!bad.bad.length,`${bad.n} figures${bad.bad.length?': '+bad.bad.slice(0,6).join(', '):''}`);
// 4. cost (before the fight, while it's quiet)
const cost=await p.evaluate(()=>{const N=24,hs=[];for(let i=0;i<N;i++)hs.push(QB.spawnEnemy(['rival','bruiser','gunner','heavy'][i%4],0,0).h);QB.enemies.length=0;const c=QB.camera.position,o={};
 const run=(far,st,v,fr)=>{const t0=performance.now();for(let f=0;f<fr;f++){QB.G.t+=1/60;for(let i=0;i<N;i++){const h=hs[i];h.root.position.set(c.x+(far?60:3)+i,0,c.z+(f*v/60)%50);h.pose(QB.poseFor({state:st,t:QB.G.t+i,phase:0,speed:v,guard:i%2===0,k:(f%40)/40,since:9,h}),12,1/60);}}return (performance.now()-t0)/fr/N*1000;};
 const A=[['walking',0,'idle',2],['walking, far off',1,'idle',2],['winding up',0,'windup',0]];for(let w=0;w<3;w++)for(const a of A)run(a[1],a[2],a[3],300);for(const a of A){const r=[];for(let i=0;i<7;i++)r.push(run(a[1],a[2],a[3],150));r.sort((x,y)=>x-y);o[a[0]]=+r[1].toFixed(1);}for(const h of hs)h.root.visible=false;return o;});
console.log('INFO  microseconds per figure per frame, pose and rig together:',JSON.stringify(cost));
// 3. a fight, four on one; drawing is switched off so the game runs at full rate
await p.evaluate(()=>{QB.renderer.render=()=>{};const P=QB.player;for(const e of QB.enemies)e.alive=false;QB.enemies.length=0;QB.G.enc={id:'test',done:false,started:true};P.x=0;P.z=-8;
 for(let i=0;i<4;i++){const a=P.yaw+(i-1.5)*.45,e=QB.spawnEnemy('rival',P.x+Math.sin(a)*6,P.z+Math.cos(a)*6);e.wake=.2;}
 const S=window.__S={pairs:0,over:0,jumps:0,idle:0,most:0,swings:0,end:QB.G.t+12};let lt=QB.G.t;const last=new Map();const f=()=>{const dt=QB.G.t-lt;if(QB.G.t>S.end){S.done=true;return;}if(dt>.001){lt=QB.G.t;P.hp=1e9;const L=QB.enemies.filter(e=>e.alive);
   S.most=Math.max(S.most,L.filter(e=>['windup','strike','aim'].includes(e.state)).length);for(let i=0;i<4;i++)for(let j=i+1;j<L.length;j++){S.pairs++;if(Math.hypot(L[i].x-L[j].x,L[i].z-L[j].z)<.6)S.over++;}
   for(const e of L){const q=last.get(e),vx=q?(e.x-q.x)/dt:0,vz=q?(e.z-q.z)/dt:0;if(q&&q.st!=='strike'&&e.state==='strike')S.swings++;if(q&&q.vx!==undefined&&q.st==='idle'&&e.state==='idle'){S.idle+=dt;if(Math.hypot(vx-q.vx,vz-q.vz)>1.2)S.jumps++;}last.set(e,{x:e.x,z:e.z,vx,vz,st:e.state});}}requestAnimationFrame(f);};f();});
await p.waitForFunction(()=>__S.done,null,{timeout:300000,polling:200});const S=await p.evaluate('__S');
ok('four in a fight: nobody stands inside anybody',S.over/S.pairs<.01,`${(100*S.over/S.pairs).toFixed(1)}% of pairs closer than 0.6 m`);
ok('nobody shivers on the spot',S.jumps/S.idle<1,`${(S.jumps/S.idle).toFixed(2)} sudden changes of speed a second (was 7)`);
ok('they take turns: two at most, and they do swing',S.most<=2&&S.swings>4,`${S.most} at once, ${S.swings} swings in 12 s`);
console.log('errors',errs.join(' / ')||'none');await b.close();})();
