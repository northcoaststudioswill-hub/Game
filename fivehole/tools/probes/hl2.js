const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
// v0.46.1 hub life: Marcus rides the hill on a loop; Mort floods the pond and wipes the cuts
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];const p=await (await b.newContext({viewport:{width:900,height:560}})).newPage();p.on('pageerror',e=>errs.push(e.message));
await p.clock.install();await p.goto(GAME);await p.clock.runFor(1500);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');closeAll();enterHub();window.stickWorld=()=>[0,0]});await p.clock.runFor(1000);
const out={};
// Marcus: step the bank logic without drawing, log the phases he goes through
out.mrc=await p.evaluate(()=>{const seen=[];let last='',air=0,zmin=999;for(let i=0;i<60*40;i++){mrcStep(1/60);if(MRC.ph!==last){seen.push(MRC.ph+'@'+Math.round(MRC.x)+','+Math.round(MRC.z));last=MRC.ph}air=Math.max(air,MRC.air);zmin=Math.min(zmin,MRC.z)}return{seen:seen.join(' '),air:+air.toFixed(2),zmin:Math.round(zmin)}});
// picture of him mid-ride
await p.evaluate(()=>{MRC.ph='wait';MRC.x=HILL.x;MRC.z=HILL.z1-3;MRC.t=0;window.matchCam=function(){setCam([MRC.x-45,MRC.y+22,MRC.z+10],[MRC.x,MRC.y+4,MRC.z],.9)}});await p.clock.runFor(1000);await p.screenshot({path:OUT+'/hl2_mrc0.png'});await p.clock.runFor(2600);await p.screenshot({path:OUT+'/hl2_mrc.png'});
// Mort: cut some ice, start the flood, count live cuts as he goes
out.mort=await p.evaluate(()=>{const live=()=>{let n=0;for(let i=0;i<ICECUT.cnt;i++)if(ICECUT.a[i*66+10]>0)n++;return n};for(let i=0;i<400;i++){const x=-150+i*.75,z=Math.sin(i*.1)*60;decalAdd(ICECUT,x,z,x+.7,z+.3,.6,.6,[.5,.6,.78],1)}
 const a=live();MORT.next=0;mortStep(1/60);const on=MORT.on;let t=0;for(;t<60*120&&MORT.on;t++)mortStep(1/60);return{before:a,on,after:live(),secs:Math.round(t/60),off:!MORT.on,next:MORT.next}});
await p.evaluate(()=>{MORT.next=0;mortStep(1/60);for(let i=0;i<60*18;i++)mortStep(1/60);window.matchCam=function(){setCam([MORT.x-40,30,MORT.z-50],[MORT.x,4,MORT.z],.9)}});await p.clock.runFor(400);await p.screenshot({path:OUT+'/hl2_mort.png'});
console.log(JSON.stringify(out,null,1));console.log(errs.join('\n')||'no errors');await b.close()})();
