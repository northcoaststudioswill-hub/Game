const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
// v0.48 crib: buy the snowmobile and the poster at the corner store, look inside, look at the snowmobile from the bank, walk into it
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];const p=await (await b.newContext({viewport:{width:900,height:560}})).newPage();p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await p.clock.install();await p.goto(GAME);await p.clock.runFor(1500);
const out=await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');closeAll();enterHub();S.hc=3000;S.rep=99999;const sta0=myAttr().sta;
 storeMenu();const M=__fh.MENUS[__fh.MENUS.length-1],buy=n=>{const r=M.rows().find(r=>r.t===n);if(!r)return'missing';if(r.dis)return'dis:'+r.why;r.on();return S.hc};
 const o={stove:buy('SNOWMOBILE'),poster:buy('POND CLASSIC POSTER'),again:buy('SNOWMOBILE')};closeAll();o.sta=[sta0,myAttr().sta];goHome();return o});
await p.clock.runFor(1500);
// inside, looking south at the door (poster) and the stove
await p.evaluate(()=>{const y=GM.P[0];y.x=-128;y.z=205;y.yaw=Math.PI*.8;GM.cam.yaw=Math.PI*.8;GM.cam.init=0});await p.clock.runFor(1200);await p.screenshot({path:OUT+'/dr3_in.png'});
// walk into the snowmobile from the east
out.walk=await p.evaluate(async()=>{const y=GM.P[0];y.land=1;SHORE.inCrib=false;y.x=-135;y.z=151;y.vx=y.vz=0;window._sw=stickWorld;window.stickWorld=()=>[-1,0];return 1});await p.clock.runFor(2500);
out.after=await p.evaluate(()=>{const y=GM.P[0];window.stickWorld=window._sw;return{x:Math.round(y.x*10)/10,z:Math.round(y.z)}});
// out on the ice, look back at the crib roof
await p.evaluate(()=>{const y=GM.P[0];y.land=0;SHORE.inCrib=false;SHORE.ic=0;y.x=-150;y.z=118;y.yaw=0;GM.cam.yaw=0;GM.cam.init=0});await p.clock.runFor(2500);await p.screenshot({path:OUT+'/dr3_roof.png'});
console.log(JSON.stringify(out));console.log(errs.length?errs:'no errors');await b.close()})();
