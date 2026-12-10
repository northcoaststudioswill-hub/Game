const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
// v0.47 half-ice 1 on 1: both sides on the computer for a few minutes. One net, the wall, take it back, the goalie switching sides
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];const p=await (await b.newContext({viewport:{width:900,height:560}})).newPage();p.on('pageerror',e=>errs.push(e.message));
await p.clock.install();await p.goto(GAME);await p.clock.runFor(1500);
const mode=process.argv[2]||'p1';
await p.evaluate(mode=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');closeAll();if(mode==='l1')startGame({mode:'l1',tier:0,lad:0,bet:0,boost:-1});else startGame({mode:'p1',tier:0,cap:'erin',bet:0,boost:-1,pond:'erin',diff:1})},mode);
await p.clock.runFor(4500);await p.screenshot({path:OUT+'/hf_start_'+mode+'.png'});
const st=await p.evaluate(()=>({half:GM.half,hoff:GM.hoff,G:GM.G.map(g=>g?{team:g.team,x:Math.round(g.x)}:null),P:GM.P.map(q=>[q.team,Math.round(q.x),Math.round(q.z)]),own:GM.puck.own&&GM.puck.own.team}));
await p.evaluate(()=>{GM.P[GM.you].human=null;GM.to=99;window.__s={flips:0,minX:999,pminX:999,goals:0,nog:0,goalX:[],tibT:[],wrongG:0};let lh=GM.hoff,tibS=-1;const f=halfStep;window.halfStep=function(){const a=GM.hoff,tb=GM.tib;f();if(GM.hoff!==a){__s.flips++;if(tibS>=0)__s.tibT.push(+(GM.t-tibS).toFixed(1));tibS=-1}if(GM.tib===1&&tb!==1)tibS=GM.t;for(const q of GM.P)__s.minX=Math.min(__s.minX,q.x);__s.pminX=Math.min(__s.pminX,GM.puck.x);const g=GM.G.find(x=>x);if(g&&(g.x<0||g.team===GM.hoff))__s.wrongG++};
 const g0=goal;window.goal=function(t){const sh=GM.puck.shooter;__s.goalX.push(sh?Math.round(sh.x)+':'+(sh.team===GM.hoff?'ok':'no'):'?');return g0(t)};const n0=halfNoGoal;window.halfNoGoal=function(){__s.nog++;return n0()}});
await p.clock.runFor(6000);await p.screenshot({path:OUT+'/hf_mid_'+mode+'.png'});
await p.evaluate(()=>{for(let i=0;i<60*300;i++){matchStep(1/60);if(GM.phase==='over')break}});
const r=await p.evaluate(()=>Object.assign(__s,{score:GM.score,tibT:__s.tibT.slice(0,12).join(' '),goalX:__s.goalX.join(' ')}));
console.log(JSON.stringify({st,r},null,1));console.log(errs.join('\n')||'no errors');await b.close()})();
