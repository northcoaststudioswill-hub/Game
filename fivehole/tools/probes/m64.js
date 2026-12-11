/* v0.64: the carry sits a bit further out and the puck stays on through a weave; a loose puck nearby pulls the blade to it; the drawn stick ends at the top hand */
const {chromium}=require('playwright');const P=require('path');const GAME='file://'+P.resolve(__dirname,'../../index.html');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:480,height:300}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.clock.install();await p.goto(GAME);await p.clock.runFor(1200);let ok=1;const chk=(n,c,x)=>{console.log((c?'OK  ':'BAD ')+n+(x!==undefined?' '+JSON.stringify(x):''));if(!c)ok=0};
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');closeAll();startGame({mode:'s3',tier:0,mates:['erin','june'],bet:0,boost:-1})});
for(let i=0;i<60&&!(await p.evaluate(()=>GM.phase==='live'));i++)await p.clock.runFor(250);await p.clock.runFor(2500);
await p.evaluate(()=>{const y=GM.P[GM.you],pk=GM.puck;GM.clock=999;for(const q of GM.P)if(q!==y&&!q.goalie){q.box=999;q.x=0;q.z=-300}y.x=-120;y.z=0;y.yaw=1.5708;y.vx=y.vz=0;y.st='skate';Object.assign(pk,{own:y,gown:null,x:y.x+8,z:0,y:0,vx:0,vz:0});
 window.__k=0;localInput=function(q){__k++;q.in.mx=.9;q.in.mz=Math.sin(__k*.06)*.7;q.in.turbo=true}});
let far=0,lost=0;for(let i=0;i<40;i++){await p.clock.runFor(50);const r=await p.evaluate(()=>{const y=GM.P[GM.you],pk=GM.puck;return[pk.own===y,Math.hypot(pk.x-y.x,pk.z-y.z)]});if(!r[0])lost++;far=Math.max(far,r[1])}
chk('puck stays on through a weave at speed',lost===0,lost);chk('and never drifts off the stick',far<17,+far.toFixed(1));
chk('carry sits further out',await p.evaluate(()=>carryOff({st:'skate',t:0})[0]>8));
const r=await p.evaluate(()=>{const y=GM.P[GM.you],pk=GM.puck;y.st='skate';Object.assign(pk,{own:null,gown:null,to:null,x:y.x+10,z:y.z+6,y:0,vx:0,vz:0});const a=skF(y).rcv;pk.x=y.x+60;const c=skF(y).rcv;return[a,c]});
chk('blade reaches for a loose puck close by',r[0]===1&&!r[1],r);
console.log(errs.join('\n')||'no errors');console.log(ok&&!errs.length?'PASS':'FAIL');await b.close()})();
