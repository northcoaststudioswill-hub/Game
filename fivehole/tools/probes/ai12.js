// set scenes: an AI carrier in its own half with a forechecker coming head-on (vision then open up); an AI toe drag with the man still in front (double)
const {chromium}=require('playwright');const P=require('path');const GAME='file://'+P.resolve(__dirname,'../../index.html');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:960,height:540}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.clock.install();await p.goto(GAME);await p.clock.runFor(900);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.set.gfx=1;RS=1;closeAll();startGame({mode:'s3',tier:2,mates:['erin','june'],bet:0,boost:-1})});
for(let i=0;i<40&&!(await p.evaluate(()=>GM.phase==='live'));i++)await p.clock.runFor(250);
const scene=k=>p.evaluate(k=>{const G=GM,c=G.P.find(q=>q.team===1&&!q.goalie),d=tdir(1),fc=G.P.find(q=>q.team===0&&!q.goalie);
 for(const q of G.P){if(q.goalie)continue;q.st='skate';q.vx=q.vz=0;q.human=null;if(q!==c&&q!==fc){q.x=d*150;q.z=(q.i%2?1:-1)*40}}
 c.attr.hnd=90;c.stam=100;c.cdM=0;c.dbl=false;c.ai.visT=0;c.ai.t=0;c.yaw=d*1.5708;G.puck.own=c;
 if(k==='vis'){c.x=-d*60;c.z=0;c.vx=d*12;fc.x=c.x+d*26;fc.z=4;fc.vx=-d*30}
 else{c.x=d*20;c.z=0;c.vx=d*40;fc.x=c.x+d*14;fc.z=0;c.ai.t=9;fc.ai.t=9;startMove(c,'toe',1)}
 window.__r={vis:0,open:0,dbl:0,lost:0,sts:[]};const pv=c.pivT;let wasV=0;
 const f=()=>{const v=c.in.vision&&G.puck.own===c;if(v)__r.vis++;if(wasV&&!v&&c.pivT!==pv)__r.open=1;if(c.dbl&&c.st==='toe')__r.dbl=1;if(G.puck.own!==c)__r.lost=1;wasV=wasV||v;if(__r.sts.at(-1)!==c.st)__r.sts.push(c.st);if(__r.sts.length<10)requestAnimationFrame(f)};f()},k);
const R={vis:[],dbl:[]};
for(let n=0;n<10;n++){await scene('vis');await p.clock.runFor(2200);R.vis.push(await p.evaluate(()=>(__r.vis>0?'V':'-')+(__r.open?'O':'-')+(__r.lost?'L':'-')))}
for(let n=0;n<10;n++){await scene('toe');await p.clock.runFor(1200);R.dbl.push(await p.evaluate(()=>__r.dbl?'D':'-'))}
console.log(JSON.stringify(R));console.log(errs.join('\n')||'no errors');await b.close()})();
