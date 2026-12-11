/* v0.67 skating that looks lived in: out of legs (tired), bracing for the boards, and a game still runs clean */
const {chromium}=require('playwright');const P=require('path');const GAME=process.env.GAME||'file://'+P.resolve(__dirname,'../../index.html');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:480,height:300}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.clock.install();await p.goto(GAME);await p.clock.runFor(1200);let ok=1;const chk=(n,c,x)=>{console.log((c?'OK  ':'BAD ')+n+(x!==undefined?' '+JSON.stringify(x):''));if(!c)ok=0};
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');closeAll();startGame({mode:'s3',tier:0,mates:['erin','june'],bet:0,boost:-1})});
for(let i=0;i<60&&!(await p.evaluate(()=>GM.phase==='live'));i++)await p.clock.runFor(250);await p.clock.runFor(2500);
const r=await p.evaluate(()=>{const y=GM.P[GM.you];y.st='skate';y.stam=100;const a=skF(y).tired;y.stam=5;const b=skF(y).tired;y.stam=100;
 y.x=0;y.z=RZ-10;y.vx=0;y.vz=70;y.yaw=0;const w1=wallK(y);y.vz=-70;const w2=wallK(y);y.z=0;y.vz=70;const w3=wallK(y);y.z=RZ-10;y.vz=70;y.yaw=1.5708;const w4=wallK(y);y.yaw=-1.5708;const w5=wallK(y);return{a,b,w1,w2,w3,w4,w5}});
chk('fresh is not tired, spent is',r.a===0&&r.b>.8,[r.a,r.b]);chk('braces going into the boards',Math.abs(r.w1)>.5,r.w1);chk('not skating away from them',r.w2===0);chk('not in open ice',r.w3===0);chk('the wall-side shoulder flips with which way he faces',r.w4*r.w5<0,[r.w4,r.w5]);
await p.evaluate(()=>__fh.auto());for(let i=0;i<120;i++)await p.clock.runFor(100);chk('game runs',await p.evaluate(()=>!!GM&&GM.P.length===6));
console.log(errs.join('\n')||'no errors');console.log(ok&&!errs.length?'PASS':'FAIL');await b.close()})();
