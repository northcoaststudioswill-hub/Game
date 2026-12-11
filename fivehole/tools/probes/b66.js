/* v0.66 brushing by: skaters know who is close on which side, lean off them, and two just skating ease apart to shoulder room */
const {chromium}=require('playwright');const P=require('path');const GAME=process.env.GAME||'file://'+P.resolve(__dirname,'../../index.html');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:480,height:300}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.clock.install();await p.goto(GAME);await p.clock.runFor(1200);let ok=1;const chk=(n,c,x)=>{console.log((c?'OK  ':'BAD ')+n+(x!==undefined?' '+JSON.stringify(x):''));if(!c)ok=0};
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');closeAll();startGame({mode:'s3',tier:0,mates:['erin','june'],bet:0,boost:-1})});
for(let i=0;i<60&&!(await p.evaluate(()=>GM.phase==='live'));i++)await p.clock.runFor(250);await p.clock.runFor(2500);
await p.evaluate(()=>{const G=GM,y=G.P[G.you],t=G.P.find(q=>q.team!==y.team);G.clock=999;window.__y=y;window.__t=t;for(const q of G.P)if(q!==y&&q!==t&&!q.goalie){q.box=999;q.x=0;q.z=-300}aiStep=function(q){q.in.mx=q.in.mz=0};localInput=function(q){q.in.mx=q.in.mz=0};
 G.puck.own=null;G.puck.x=-150;G.puck.z=80;G.puck.vx=G.puck.vz=0;y.x=0;y.z=0;y.yaw=1.5708;y.vx=y.vz=0;y.st='skate';t.x=0;t.z=10.2;t.yaw=1.5708;t.vx=t.vz=0;t.st='skate'});
await p.clock.runFor(100);
const a=await p.evaluate(()=>[skF(__y).br,skF(__t).br]);chk('each feels the other, on opposite sides',Math.abs(a[0])>.5&&Math.abs(a[1])>.5&&a[0]*a[1]<0,a);
await p.clock.runFor(1500);const d=await p.evaluate(()=>Math.hypot(__y.x-__t.x,__y.z-__t.z));chk('standing skaters ease apart to shoulder room',d>11.6&&d<12.6,+d.toFixed(2));
await p.evaluate(()=>{__t.z=40});await p.clock.runFor(100);chk('nothing when nobody is near',await p.evaluate(()=>skF(__y).br===0));
/* still close enough to hit: a check from 10 lands */
const h=await p.evaluate(()=>{for(let i=0;i<8;i++){__t.st='skate';__t.x=10;__t.z=0;__y.x=0;__y.z=0;__y.attr.chk=95;__t.attr.chk=40;GM.puck.own=__t;__y.st='check';__y.t=.1;__y.hitDone=false;doCheck(__y);if(__t.st!=='skate')break}return __t.st});chk('checks still reach',h==='down'||h==='stag',h);
console.log(errs.join('\n')||'no errors');console.log(ok&&!errs.length?'PASS':'FAIL');await b.close()})();
