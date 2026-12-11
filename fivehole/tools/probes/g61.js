/* v0.61 pictures and checks: the post seal, the butterfly slide, the one-knee recovery, the crease bump, the push check */
const {chromium}=require('playwright');const P=require('path');const GAME='file://'+P.resolve(__dirname,'../../index.html'),OUT=process.env.OUT||P.resolve(__dirname,'out');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:640,height:420}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.clock.install();await p.goto(GAME);await p.clock.runFor(900);let ok=1;const chk=(n,c,x)=>{console.log((c?'OK  ':'BAD ')+n+(x!==undefined?' '+JSON.stringify(x):''));if(!c)ok=0};
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');closeAll();startGame({mode:'s3',tier:0,mates:['erin','june'],bet:0,boost:-1})});
for(let i=0;i<60&&!(await p.evaluate(()=>GM.phase==='live'));i++)await p.clock.runFor(250);
await p.evaluate(()=>{const G=GM;window.__g=G.G[1];window.__tg=null;const g=__g,d=-tdir(g.team);
 window.matchCam=function(){const f=window.__tg||g;setCam([f.x+d*-(window.__cd||105),34,f.z+(window.__cz||30)],[f.x,10,f.z],.42)};
 window.__park=()=>{for(const q of G.P){q.x=-d*120+q.i*5;q.z=-95;q.vx=q.vz=0;q.st='skate'}};
 aiStep=function(){};localInput=function(q){q.in.mx=q.in.mz=0};G.clock=999;
 window.__pk=(x,z,vx,vz)=>{Object.assign(G.puck,{own:null,gown:null,x:g.x+x*-d,z,y:0,vx:(vx||0)*-d,vz:vz||0,vy:0,to:null,tested:false})}});
const hold=async(ms,f)=>{for(let t=0;t<ms;t+=50){if(f)await p.evaluate(f);await p.clock.runFor(50)}};
const shot=n=>p.screenshot({path:OUT+'/g61_'+n+'.png'});
/* post seal */
await hold(900,()=>{__park();__pk(1,GW+9)});await shot('vh');
chk('post seal on',await p.evaluate(()=>gkF(__g).vh!==0));
await hold(700,()=>{__park();__pk(40,0)});chk('seal off out front',await p.evaluate(()=>gkF(__g).vh===0));
/* slide: puck jumps post to post in close */
await hold(700,()=>{__park();__pk(22,-GW)});await hold(150,()=>{__park();__pk(22,GW)});await shot('slide');
chk('sliding',await p.evaluate(()=>Math.abs(gkF(__g).gv)>20),await p.evaluate(()=>gkF(__g).gv|0));
/* a low save, then getting up */
await hold(600,()=>{__park();__pk(40,0)});await p.evaluate(()=>{__g.st='gsave';__g.t=0;__g.sv='fly';__g.sd=1;__g.miss=0});
await hold(300,()=>{__park();__pk(40,0)});await shot('save');await hold(280,()=>{__park();__pk(40,0)});await shot('getup');
/* crease bump */
await p.evaluate(()=>{__park();const q=GM.P[GM.you],g=__g,d=-tdir(g.team);q.x=g.x-d*40;q.z=g.z;q.vx=d*85;q.vz=0;q.yaw=Math.atan2(d,0);window.__q=q;__pk(90,0)});
await hold(450,()=>{const q=__q;if(q.st==='skate'){const d=-tdir(__g.team);q.vx=d*85;q.vz=(__g.z-q.z)*4}__pk(90,0);(window.__log=window.__log||[]).push([q.x-__g.x|0,q.z-__g.z|0,q.vx|0,q.st,GM.phase])});console.log(JSON.stringify(await p.evaluate(()=>__log)));await shot('bump');
chk('bounced off the keeper',await p.evaluate(()=>__g.rx==='bump'&&(__q.st==='stag'||__q.st==='down')),await p.evaluate(()=>[__g.rx,__q.st]));
/* push check */
await p.evaluate(()=>{__park();const q=__q,t=GM.P.find(o=>o.team!==q.team);q.st='skate';q.x=0;q.z=0;q.vx=q.vz=0;q.yaw=1.5708;t.x=9;t.z=0;GM.puck.own=t;window.__tg=q;window.__cz=30;q.cdC=0;q.stam=100;
 localInput=function(o){o.in.mx=o.in.mz=0;o.in.sp=o===q&&!window.__done;if(o===q)window.__done=1}});
await hold(150);await shot('shove');chk('push check',await p.evaluate(()=>__q.shv===1),await p.evaluate(()=>[__q.st,__q.shv]));
console.log(errs.join('\n')||'no errors');console.log(ok&&!errs.length?'PASS':'FAIL');await b.close()})();
