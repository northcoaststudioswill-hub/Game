const __P=require('path'),GAME='file://'+__P.resolve(process.env.GAME||__P.resolve(__dirname,'../../index.html')),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
// arms and body, controlled: you with the puck, skating, stickhandling, winding up, and without it; same camera each
// build, so old and new compare frame for frame. Counts where the gloves sit relative to the body.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const p=await (await b.newContext({viewport:{width:360,height:360}})).newPage();p.on('pageerror',e=>errs.push('PE '+e.message));
await p.clock.install();await p.goto(GAME);await p.clock.runFor(1500);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');closeAll();startGame({mode:'s3',tier:0,mates:['erin','june'],bet:0,boost:-1})});
for(let i=0;i<80&&!(await p.evaluate(()=>GM.phase==='live'));i++)await p.clock.runFor(250);
await p.evaluate(()=>{if(typeof CLIP!=='undefined')CLIP={n:0,ik:0,fk:0,fixed:0,deep0:0,deep1:0,log:[]};window.stickWorld=()=>[IN.mx,IN.my];
 window.pin=(o)=>{const G=GM,y=G.P[G.you],pk=G.puck;for(const q of G.P)if(q!==y){q.x=-300;q.z=q.i*20;q.vx=q.vz=0;q.st='skate'}G.phase='live';y.x=0;y.z=0;y.yaw=1.5708;y.vx=o.v;y.vz=0;
  if(o.puck){pk.own=y}else{pk.own=null;pk.x=200;pk.z=0;pk.vx=pk.vz=0}y.sh=o.sh||0;if(o.wind){y.st='wind';y.chg=.7}else if(y.st==='wind')y.st='skate'}});
const scenes=[['glide',{v:30,puck:1}],['skate',{v:60,puck:1}],['dangleL',{v:30,puck:1,sh:-1}],['dangleR',{v:30,puck:1,sh:1}],['wind',{v:20,puck:1,wind:1}],['nopuck',{v:50}]];
const views=[['side',0],['front',1.5708],['q',.75]];
for(const [sn,o] of scenes){for(let i=0;i<30;i++){await p.evaluate(o=>pin(o),o);await p.clock.runFor(1000/60)}
 for(const [vn,a] of views){await p.evaluate(a=>{window.matchCam=function(){const f=GM.P[GM.you];setCam([f.x+Math.sin(a)*95,24,f.z+Math.cos(a)*95],[f.x,13,f.z],.42)}},a);await p.evaluate(o=>pin(o),o);await p.clock.runFor(1000/60);await p.screenshot({path:OUT+'/a2_'+(process.env.TAG||'new')+'_'+sn+'_'+vn+'.png'})}}
const r=await p.evaluate(()=>typeof CLIP!=='undefined'&&CLIP?CLIP:null);if(r){console.log(JSON.stringify({n:r.n,deep0:r.deep0,deep1:r.deep1,hand:r.hand,handT:r.handT}));console.log(JSON.stringify(r.log.slice(0,12)))}
console.log(errs.join('\n')||'no errors');await b.close()})();
