const __P=require('path'),GAME='file://'+__P.resolve(process.env.GAME||__P.resolve(__dirname,'../../index.html')),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
// v0.36: arms in the body. Auto-plays a rendered game on a fake clock with the clip counter on: how many arm draws
// would have gone through the torso (IK stick arms, angle-posed arms) and how many the fix cleared. Close-up stills too.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const p=await (await b.newContext({viewport:{width:480,height:360}})).newPage();p.on('pageerror',e=>errs.push('PE '+e.message));
await p.clock.install();await p.goto(GAME);await p.clock.runFor(1500);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');closeAll();startGame({mode:'s3',tier:0,mates:['erin','june'],bet:0,boost:-1})});
for(let i=0;i<80&&!(await p.evaluate(()=>GM.phase==='live'));i++)await p.clock.runFor(250);
await p.evaluate(()=>{GM.P[GM.you].human=null;GM.P[GM.you].ai=GM.P[GM.you].ai||{};if(typeof CLIP!=='undefined')CLIP={n:0,ik:0,fk:0,fixed:0,deep0:0,deep1:0}});
for(let i=0;i<40;i++)await p.clock.runFor(1000);
const r=await p.evaluate(()=>typeof CLIP!=='undefined'&&CLIP?CLIP:null);
if(r)console.log(JSON.stringify(Object.assign(r,{deepBefore:(r.deep0/r.n*100).toFixed(1)+'%',deepAfter:(r.deep1/r.n*100).toFixed(1)+'%',touchBefore:((r.ik+r.fk)/r.n*100).toFixed(1)+'%',leftAfter:((r.ik+r.fk-r.fixed)/r.n*100).toFixed(1)+'%'})));
// close-ups of whoever has the puck, from the side and the front
for(const [n,a] of[['side',1.57],['front',0],['back',3.14],['q',.8]]){await p.evaluate(a=>{window.matchCam=function(){const G=GM,f=G.puck.own||G.P[G.you];setCam([f.x+Math.sin(a)*58,16,f.z+Math.cos(a)*58],[f.x,9,f.z],.42)}},a);await p.clock.runFor(700);await p.screenshot({path:OUT+'/arm_'+(process.env.TAG||'new')+'_'+n+'.png'})}
console.log(errs.join('\n')||'no errors');await b.close()})();
