const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
// player-level: walk out a gate through the real physics, look at the shack from the front, buy a snack, check the pocket is eaten at the next game
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];const p=await (await b.newContext({viewport:{width:900,height:560}})).newPage();p.on('pageerror',e=>errs.push(e.message));
await p.clock.install();await p.goto(GAME);await p.clock.runFor(1500);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');closeAll();enterHub();S.hc=500});await p.clock.runFor(2500);
const out={};
// skate at the boards 13 off the gate's centre line, straight at them: does the funnel take you through?
for(const off of[0,13,22,30]){const r=await p.evaluate(async(off)=>{const y=GM.P[0];y.land=0;y.x=GATES[1]+off;y.z=40;y.vx=0;y.vz=40;y.yaw=0;y.st='skate';window.stickWorld=()=>[0,1];return 1},off);
 await p.clock.runFor(2500);out['off'+off]=await p.evaluate(()=>{const y=GM.P[0];return{land:y.land,x:Math.round(y.x),z:Math.round(y.z)}})}
// back onto the ice from the bank, 12 off line
await p.evaluate(()=>{const y=GM.P[0];y.land=1;y.x=GATES[0]-12;y.z=150;y.vx=y.vz=0;window.stickWorld=()=>[0,-1]});await p.clock.runFor(3000);out.back=await p.evaluate(()=>{const y=GM.P[0];return{land:y.land,x:Math.round(y.x),z:Math.round(y.z)}});
await p.evaluate(()=>{window.stickWorld=()=>[0,0]});
// arch from the ice at player height
await p.evaluate(()=>{window.matchCam=function(){setCam([38,22,30],[38,14,110],.8)};window.camStep=function(){}});await p.clock.runFor(300);await p.screenshot({path:OUT+'/hub_w_arch.png'});
await p.evaluate(()=>{window.matchCam=function(){setCam([55,16,150],[55,8,205],.8)}});await p.clock.runFor(300);await p.screenshot({path:OUT+'/hub_w_shack.png'});
// the hub menu jump and the shack menu
out.jump=await p.evaluate(()=>{goSpot('shack');hubStep(1/60);return{x:GM.P[0].x,z:GM.P[0].z,near:HUBN&&HUBN.id}});
out.buy=await p.evaluate(()=>{openSpot('shack');const m=MENUS[MENUS.length-1];const rows=typeof m.rows==='function'?m.rows():m.rows;rows[1].on();const hc=S.hc;closeAll();return{pocket:S.pocket,hc}});
out.game=await p.evaluate(()=>{const before=myAttr().hnd;startGame({mode:'s3',tier:0,mates:['erin','june'],bet:0,boost:-1});return{before,inGame:GM.P[GM.you].attr.hnd,pocketAfter:S.pocket}});
console.log(JSON.stringify(out,null,1));console.log(errs.join('\n')||'no errors');await b.close()})();
