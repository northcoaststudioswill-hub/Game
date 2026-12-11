// Fake Xbox pad UI driver at W x H (env). Usage: W=1920 H=1080 PFX=out node pad-ui.js flow-pad.js
const { chromium } = require('playwright');
const W=+process.env.W||1920, H=+process.env.H||1080;
(async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const p=await b.newPage({viewport:{width:W,height:H}}); await require('./cdn.js')(p);
 p.on('pageerror',e=>console.log('PAGEERROR:',e.message, (e.stack||'').split('\n').slice(1,3).join(' | ')));
 p.on('console',m=>{ if(m.type()==='error') console.log('console:',m.type(),m.text().slice(0,200)); });
 await p.addInitScript(()=>{
   const pad={id:'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e)',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0,touched:false})), vibrationActuator:{playEffect:(t,o)=>{window.__rumble.push([o.weakMagnitude.toFixed(2),o.strongMagnitude.toFixed(2),o.duration]); return Promise.resolve('complete');}}};
   window.__rumble=[]; window.__pad=pad;
   navigator.getGamepads=()=>[pad,null,null,null];
 });
 await p.goto((process.env.REBOUND_URL || 'http://localhost:8123/index.html')); await p.waitForTimeout(2500);
 const tap=async(i,hold=120)=>{ try { await p.evaluate(i=>{__pad.buttons[i].pressed=true;__pad.buttons[i].value=1;},i); await p.waitForTimeout(hold); await p.evaluate(i=>{__pad.buttons[i].pressed=false;__pad.buttons[i].value=0;},i); } catch(e) { console.log("(nav during tap)"); } await p.waitForTimeout(150); };
 const stick=async(ax,v,ms)=>{ await p.evaluate(([a,v])=>{__pad.axes[a]=v;},[ax,v]); await p.waitForTimeout(ms); await p.evaluate(a=>{__pad.axes[a]=0;},ax); await p.waitForTimeout(100); };
 const st=async(l)=>console.log(l, await p.evaluate(()=>JSON.stringify({state:game.state, focus:document.querySelector('.nav-focus')?.id||document.querySelector('.nav-focus')?.textContent?.slice(0,20), dev:game.input.device, tv:document.body.classList.contains('tv'), uiz:getComputedStyle(document.documentElement).getPropertyValue('--uiz'), sub:[...document.querySelectorAll('.sub.on')].map(e=>e.id)})));

 const steps = require(require("path").resolve(process.argv[2]));
 await steps({p,tap,stick,st});
 await b.close();
})();
