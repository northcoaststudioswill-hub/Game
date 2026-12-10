/* v0.57 hub third-person camera: settles behind the skater, backs off when you skate at it, right stick orbits */
const GAME='file://'+require('path').resolve(__dirname,'../../index.html');const {chromium}=require('playwright');const O=__dirname+'/out/';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await (await b.newContext({viewport:{width:640,height:400}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.clock.install();await p.goto(GAME);await p.clock.runFor(1500);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');closeAll();enterHub()});await p.clock.runFor(2500);
const st=()=>p.evaluate(()=>{const y=GM.P[0],sp=Math.hypot(y.vx,y.vz);let d=Math.atan2(y.vx,y.vz)-GM.cam.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));return{cy:+GM.cam.yaw.toFixed(2),off:+d.toFixed(2),sp:+sp.toFixed(0)}});
const fails=[];const y0=(await st()).cy;
await p.keyboard.down('KeyW');await p.keyboard.down('KeyD');await p.clock.runFor(2500);await p.keyboard.up('KeyD');await p.clock.runFor(1800);
let a=await st();console.log('after turn+straight',JSON.stringify(a),'start',y0);if(a.sp>40&&Math.abs(a.off)>.55)fails.push('camera not behind: '+a.off);
await p.screenshot({path:O+'hc1_behind.png'});await p.keyboard.up('KeyW');await p.clock.runFor(1500);
const c0=(await st()).cy;await p.keyboard.down('ArrowRight');await p.clock.runFor(800);await p.keyboard.up('ArrowRight');const c1=(await st()).cy;console.log('orbit',c0,'->',c1);
if(Math.abs(c1-c0)<.8)fails.push('orbit too small '+(c1-c0));await p.screenshot({path:O+'hc1_orbit.png'});
/* skate straight at the camera: it must not whip round */
await p.keyboard.down('KeyS');let mx=0,pv=(await st()).cy;for(let i=0;i<15;i++){await p.clock.runFor(100);const q=(await st()).cy;mx=Math.max(mx,Math.abs(q-pv));pv=q}await p.keyboard.up('KeyS');
console.log('toward cam max step',mx.toFixed(3));if(mx>.12)fails.push('whips round toward camera');
console.log(errs.join('\n')||'no errors');console.log(fails.length?'FAIL '+fails.join('; '):'PASS');await b.close()})();
