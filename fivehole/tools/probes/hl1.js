const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
// v0.46 hub: the hill (pictures, a straight run, steered runs) and the crossbar challenge (five shots at set charges, the HUD)
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];const p=await (await b.newContext({viewport:{width:900,height:560}})).newPage();p.on('pageerror',e=>errs.push(e.message));
await p.clock.install();await p.goto(GAME);await p.clock.runFor(1500);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');closeAll();S.hc=500;enterHub()});await p.clock.runFor(2000);
const out={};const cam=async(n,c)=>{await p.evaluate(c=>{window.__mc=window.__mc||matchCam;window.matchCam=function(){setCam([c[0],c[1],c[2]],[c[3],c[4],c[5]],.9)}},c);await p.clock.runFor(300);await p.screenshot({path:OUT+'/hl_'+n+'.png'})};
const free=async()=>p.evaluate(()=>{if(window.__mc)window.matchCam=window.__mc});
await cam('hill',[140,45,150,218,18,240]);await cam('side',[150,30,250,220,20,240]);
// walk to the spot and check it is the one you get
out.spot=await p.evaluate(()=>{const y=GM.P[0];y.land=1;y.x=218;y.z=176;y.vx=y.vz=0;hubStep(1/60);return HUBN&&HUBN.id});
await free();
const run=async(sx,tag)=>{await p.evaluate(sx=>{window.stickWorld=()=>[0,0];sledStart();window.__path=[];window.__sx=sx},sx);let shot=0;
 for(let i=0;i<120;i++){await p.clock.runFor(150);const r=await p.evaluate(()=>{const y=GM.P[0];if(SLED.on&&y.z<260)window.stickWorld=()=>[window.__sx,0];__path.push([Math.round(y.x),Math.round(y.z),+(y.y||0).toFixed(1),Math.round(hyp(y.vx,y.vz))]);return{on:SLED.on,z:y.z}});
  if(tag&&!shot&&r.on&&r.z<270){shot=1;await p.screenshot({path:OUT+'/hl_ride_'+tag+'.png'})}if(tag&&shot===1&&r.on&&r.z<200){shot=2;await p.screenshot({path:OUT+'/hl_foot_'+tag+'.png'})}if(!r.on)break}
 await p.clock.runFor(300);return p.evaluate(()=>({dist:SLED.dist,maxAir:+SLED.maxAir.toFixed(2),big:SLED.big,hit:SLED.hit,t:+SLED.t.toFixed(1),st:GM.P[0].st,end:[Math.round(GM.P[0].x),Math.round(GM.P[0].z)],vmax:Math.max(...__path.map(q=>q[3])),best:S.sled.best,hc:S.hc,path:__path.filter((q,i)=>i%6==0).map(q=>q.join(',')).join(' ')}))};
out.straight=await run(0,'a');
await p.evaluate(()=>{window.stickWorld=()=>[0,0];const y=GM.P[0];y.st='skate'});await p.clock.runFor(1500);
out.right=await run(1,'');await p.evaluate(()=>{GM.P[0].st='skate'});await p.clock.runFor(1500);
out.left=await run(-1,'');
// the crossbar challenge
await p.evaluate(()=>{window.stickWorld=()=>[0,0];const y=GM.P[0];y.st='skate';y.land=0;y.x=120;y.z=-20;y.vx=y.vz=0;hubStep(1/60);window.__st=HUBN&&HUBN.id;xbStart()});await p.clock.runFor(500);
out.xbStation=await p.evaluate(()=>window.__st);
await p.evaluate(()=>{const y=GM.P[0];y.st='wind';y.chg=.72});await p.clock.runFor(100);await p.screenshot({path:OUT+'/hl_xb_wind.png'});
out.shots=[];for(const c of[.72,.74,.4,1,.7]){const r=await p.evaluate(c=>{const y=GM.P[0];y.st='skate';y.chg=0;const pk=GM.puck;if(pk.own!==y)return'noown '+XB.ph;y.aimZ=0;shoot(y,c);return{H:+XB.H.toFixed(1),vy:Math.round(pk.vy)}},c);
 await p.clock.runFor(700);if(c===.72)await p.screenshot({path:OUT+'/hl_xb_fly.png'});await p.clock.runFor(1200);out.shots.push([c,r,XBres=await p.evaluate(()=>XB.res.slice(-1)[0])])}
await p.clock.runFor(1500);out.xb=await p.evaluate(()=>({on:XB.on,pts:XB.pts,res:XB.res,save:S.xb,hc:S.hc}));
console.log(JSON.stringify(out,null,1));console.log(errs.join('\n')||'no errors');await b.close()})();
