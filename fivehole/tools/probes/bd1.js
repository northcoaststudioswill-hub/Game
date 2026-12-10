/* v0.55 body shape: the skater from the side and in the real game camera, skating. OUT/bd_<tag>_side.png, bd_<tag>_game.png
   TAG=before|after env picks the file name. Also prints the skater's height on screen at the default camera. */
const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');const TAG=process.env.TAG||'now';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const p=await (await b.newContext({viewport:{width:960,height:540}})).newPage();p.on('pageerror',e=>errs.push('PE '+e.message));
await p.clock.install();await p.goto(GAME);await p.clock.runFor(1500);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');closeAll();startGame({mode:'s3',tier:0,mates:['erin','june'],bet:0,boost:-1})});
for(let i=0;i<80&&!(await p.evaluate(()=>GM.phase==='live'));i++)await p.clock.runFor(250);
await p.keyboard.down('KeyD');await p.clock.runFor(1500);await p.screenshot({path:OUT+'/bd_'+TAG+'_game.png'});
await p.evaluate(()=>{const G=GM,y=G.P[G.you];for(const q of G.P)if(q!==y){q.x=-150;q.z=-80+q.i*8}y.x=-90;y.z=0;G.puck.own=null;G.puck.x=170;G.puck.z=80});
await p.evaluate(()=>{window.__mc=matchCam;window.matchCam=function(){const f=GM.P[GM.you];setCam([f.x+6,12,f.z+60],[f.x,10,f.z],.6)}});
for(let i=0;i<3;i++){await p.clock.runFor(300);await p.screenshot({path:OUT+'/bd_'+TAG+'_side'+i+'.png'})};await p.keyboard.up('KeyD');
console.log(errs.length?'FAIL '+errs.join('\n'):'no errors');await b.close()})();
