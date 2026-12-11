/* v0.65 contact: the hitter stops on the hit, a fallen skater keeps people off his legs and stays inside the boards, and you can trip over him again */
const {chromium}=require('playwright');const P=require('path');const GAME='file://'+P.resolve(__dirname,'../../index.html');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:480,height:300}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.clock.install();await p.goto(GAME);await p.clock.runFor(1200);let ok=1;const chk=(n,c,x)=>{console.log((c?'OK  ':'BAD ')+n+(x!==undefined?' '+JSON.stringify(x):''));if(!c)ok=0};
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');closeAll();startGame({mode:'s3',tier:0,mates:['erin','june'],bet:0,boost:-1})});
for(let i=0;i<60&&!(await p.evaluate(()=>GM.phase==='live'));i++)await p.clock.runFor(250);await p.clock.runFor(2500);
await p.evaluate(()=>{const G=GM,y=G.P[G.you],t=G.P.find(q=>q.team!==y.team);G.clock=999;window.__y=y;window.__t=t;for(const q of G.P)if(q!==y&&q!==t&&!q.goalie){q.box=999;q.x=0;q.z=-300}aiStep=function(q){q.in.mx=q.in.mz=0};localInput=function(q){q.in.mx=q.in.mz=0};
 window.__set=(ax,az,avx,tx,tz)=>{y.x=ax;y.z=az;y.vx=avx;y.vz=0;y.yaw=1.5708;y.st='skate';y.t=0;y.tripT=-9;t.x=tx;t.z=tz;t.vx=t.vz=0;t.st='skate';t.t=0;t.hitBy=null;G.puck.own=null;G.puck.gown=null;G.puck.x=-150;G.puck.z=80;G.puck.vx=G.puck.vz=0}});
/* the hitter gives his speed to the hit */
/* a hit can be dodged at random, so give it a few goes */
const h=await p.evaluate(()=>{let r;for(let i=0;i<8;i++){__set(-20,0,70,-10.2,0);__y.attr.chk=95;__t.attr.chk=40;GM.puck.own=__t;const v0=Math.hypot(__y.vx,__y.vz);__y.st='check';__y.t=.1;__y.hitDone=false;doCheck(__y);r=[v0,Math.hypot(__y.vx,__y.vz),__t.st];if(__t.st==='down')break}return r});
chk('hit lands and the hitter slows',h[2]==='down'&&h[1]<h[0]*.6,h);
/* nobody stands on a fallen skater */
await p.evaluate(()=>{__set(0,0,0,6,0);__t.st='down';__t.t=0;__t.dur=1.6;__t.fall=1;__t.vx=__t.vz=0});await p.clock.runFor(600);
const d=await p.evaluate(()=>Math.hypot(__y.x-__t.x,__y.z-__t.z));chk('pushed off the fallen skater',d>12.5,+d.toFixed(1));
/* a fallen skater stays inside the boards */
await p.evaluate(()=>{__set(-100,0,0,0,RZ-5.5);__t.st='down';__t.t=0;__t.dur=1.6;__t.fall=1});await p.clock.runFor(500);
const z=await p.evaluate(()=>[RZ-Math.abs(__t.z),__t.st]);chk('lying body off the boards',z[0]>10.5,z);
await p.clock.runFor(2500);const z2=await p.evaluate(()=>[RZ-Math.abs(__t.z),__t.st]);chk('up again',z2[1]==='skate',z2);
/* tripping over one */
let trips=0;for(let i=0;i<10&&!trips;i++){await p.evaluate(()=>{__set(-60,0,75,-20,0);__t.st='down';__t.t=0;__t.dur=1.8;__t.fall=1;localInput=function(q){q.in.mx=q===__y?1:0;q.in.mz=0;q.in.turbo=true}});
 for(let k=0;k<14&&!trips;k++){await p.clock.runFor(60);if(await p.evaluate(()=>__y.st==='down'))trips++}}
chk('you can trip over a fallen skater',trips>0);
console.log(errs.join('\n')||'no errors');console.log(ok&&!errs.length?'PASS':'FAIL');await b.close()})();
