// picture: the spare at the gate, and a skater changing on the fly
const {chromium}=require('playwright');const P=require('path');const GAME='file://'+P.resolve(__dirname,'../../index.html'),OUT=P.resolve(__dirname,'out');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:960,height:540}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(GAME);await p.waitForTimeout(900);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.set.gfx=1;closeAll();startGame({mode:'s3',tier:2,mates:['erin','june'],bet:0,boost:-1})});
for(let i=0;i<60&&!(await p.evaluate(()=>GM.phase==='live'));i++)await p.waitForTimeout(250);
const r=await p.evaluate(()=>{const G=GM,y=G.P[G.you],m=G.P.find(q=>q.team===0&&q!==y),d=tdir(0),bs=benchSpot(0);G.puck.own=null;G.puck.x=d*120;G.puck.z=0;
 y.x=bs[0]+d*10;y.z=RZ-30;m.x=bs[0]-d*20;m.z=RZ-25;m.fat=.9;m.ai.chg=0;G.chgT[0]=-99;return{mate:m.name,bench:G.bench[0].name}});
await p.waitForTimeout(400);await p.screenshot({path:OUT+'/ln2_a.png'});
let sw=null;for(let i=0;i<30&&!sw;i++){await p.waitForTimeout(150);sw=await p.evaluate(n=>GM.P.some(q=>q.name===GM.bench[0].name)?null:(GM.bench[0].name===n?GM.P.find(q=>q.team===0&&q!==GM.P[GM.you]&&q.ai.chg===0&&q.played)?.name||'?':null),r.mate)}
await p.waitForTimeout(300);await p.screenshot({path:OUT+'/ln2_b.png'});
console.log(JSON.stringify({before:r,on:sw,benchNow:await p.evaluate(()=>GM.bench[0].name)}));console.log(errs.join('\n')||'no errors');await b.close()})();
