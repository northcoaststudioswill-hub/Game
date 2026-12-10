const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
// v0.37: the skill stick back on the phone, driven by real multi-touch on an emulated iPhone 13 (both thumbs on the glass):
// snap, toe drag and the double, DEKE tap + between the legs, DEKE held + pull back = skating backwards with it and opening up,
// STANCE held without the puck, a flick check. Pictures of the layout, wide and tall.
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
for(const dev of['iPhone 13 landscape','iPhone 13']){
const ctx=await b.newContext({...devices[dev]});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto(GAME+'');await p.waitForTimeout(900);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.set.gfx=1;RS=1;closeAll();startGame({mode:'s3',tier:0,mates:['erin','june'],bet:0,boost:-1})});
for(let i=0;i<60&&!(await p.evaluate(()=>GM.phase==='live'));i++)await p.waitForTimeout(250);
const tall=dev==='iPhone 13';const cdp=await ctx.newCDPSession(p);const sl=ms=>p.waitForTimeout(ms);
const pts={};const send=t=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:Object.values(pts)});
const down=async(id,x,y)=>{pts[id]={x,y,id};await send('touchStart')},mv=async(id,x,y)=>{pts[id]={x,y,id};await send('touchMove')},up=async id=>{const q=pts[id];delete pts[id];await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:q?[q]:[]})};
const box=sel=>p.evaluate(s=>{const r=document.querySelector(s).getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height,shown:getComputedStyle(document.querySelector(s)).display!=='none'}},sel);
const rz=await box('#rzone'),lz=await box('#stickzone');const R0={x:rz.x+rz.w*.15,y:rz.y+rz.h*.2},L0={x:lz.x-lz.w*.1,y:lz.y+lz.h*.2};
// keep it controlled: nobody else near, you have the puck, facing their net
const setup=o=>p.evaluate(o=>{const G=GM,y=G.P[G.you],pk=G.puck,d=tdir(y.team);for(const q of G.P)if(q!==y&&!(o.carrier&&q===G.P.find(z=>z.team!==y.team))){q.x=-d*200;q.z=q.i*20;q.vx=q.vz=0;q.st='skate'}
 G.phase='live';y.x=-d*40;y.z=0;y.yaw=d*1.5708;y.vx=d*(o.v||0);y.vz=0;y.st='skate';y.cdM=0;y.cdD=0;y.stam=100;y.mvShowT=0;y.mvName='';
 if(o.puck){pk.own=y}else{pk.own=null;pk.x=d*150;pk.z=40}
 if(o.carrier){const c=G.P.find(z=>z.team!==y.team);c.x=y.x+d*28;c.z=0;c.vx=-d*12;c.vz=0;c.st='skate';pk.own=c}},o);
const last=()=>p.evaluate(()=>{const y=GM.P[GM.you];return{st:y.st,mv:y.mvShowT>0?y.mvName:'',has:GM.puck.own===y,vis:!!y.in.vision,strafe:!!y.in.strafe,sp:Math.round(Math.hypot(y.vx,y.vz))}});
const flick=async(path,step=45)=>{await down(2,R0.x,R0.y);for(const [dx,dy] of path){await mv(2,R0.x+dx*38,R0.y+dy*38);await sl(step)}await up(2)};
const R={dev,layout:{deke:(await box('.tb[data-b=sp]')).shown,rstick:rz.shown,shootBtn:(await box('.tb[data-b=b]')).shown}};
await setup({puck:1,v:30});await sl(300);await p.screenshot({path:OUT+'/tc1_'+(tall?'tall':'wide')+'.png'});
// snap: flick up
await setup({puck:1,v:30});await sl(200);await flick([[0,-.5],[0,-1]]);await sl(250);{const q=await last();R.snap=q.has?q.st:'SHOT AWAY'}
// toe drag, then again straight away
await setup({puck:1,v:30});await sl(200);await flick([[-1,0],[-1,.6],[0,1]],40);await sl(60);const t1=await last();await flick([[1,0],[1,.6],[0,1]],40);await sl(80);const t2=await last();R.toe=[t1.mv||t1.st,t2.mv||t2.st];
// DEKE tapped, then side to side: between the legs
await setup({puck:1,v:30});await sl(300);const dk=await box('.tb[data-b=sp]');await down(3,dk.x,dk.y);await sl(80);await up(3);await sl(60);await flick([[-1,0],[1,0]],45);await sl(80);const bt=await last();R.dekeTap=bt.mv||bt.st;
// DEKE held, move stick pulled back from their net: skate it backwards facing up ice. Then let go of DEKE: open up
await setup({puck:1,v:0});await sl(300);const d=await p.evaluate(()=>tdir(GM.P[GM.you].team)),pull=await p.evaluate(dd=>{const w=camFwd();return w},d);
// which way on the screen is "away from their net": camDir maps screen to world; find the screen push that gives world x = -d
const scr=await p.evaluate(dd=>{let best=null,bd=-9;for(let a=0;a<6.283;a+=.2){const w=camDir(Math.cos(a),Math.sin(a));const v=-w[0]*dd;if(v>bd){bd=v;best=[Math.cos(a),Math.sin(a)]}}return best},d);
await down(1,L0.x,L0.y);await mv(1,L0.x+scr[0]*44,L0.y+scr[1]*44);await down(3,dk.x,dk.y);await sl(1400);const vb=await last();const yawOk=await p.evaluate(()=>{const y=GM.P[GM.you],d=tdir(y.team);return Math.cos(y.yaw-d*1.5708)>.6&&y.vx*d<-10});
R.vision={vis:vb.vis,facingUpIceGoingBack:yawOk,sp:vb.sp};const pv0=await p.evaluate(()=>GM.P[GM.you].pivT||-9);await up(3);await sl(150);const op=await last();R.openUp=op.mv;R.pivDbg=await p.evaluate(pv0=>{const y=GM.P[GM.you];return{piv:(y.pivT||-9)>pv0,sf0:y.sf0,st:y.st,vis:y.vis,strafe:y.in.strafe,show:y.mvShowT,nm:y.mvName,sp:Math.round(Math.hypot(y.vx,y.vz))}},pv0);await up(1);
// no puck: STANCE held = the strafe; label check
await setup({puck:0,v:0});await sl(300);R.noPuckLabel=await p.evaluate(()=>document.querySelector('.tb[data-b=sp]').textContent);await down(3,dk.x,dk.y);await sl(300);R.stance=(await last()).strafe;await up(3);
await setup({puck:1,v:20});await sl(200);await down(1,L0.x,L0.y);await mv(1,L0.x+40,L0.y-10);await down(3,dk.x,dk.y);let pr=0;for(let i=0;i<8;i++){await sl(100);if(await p.evaluate(()=>GM.P[GM.you].in.protect&&GM.puck.own===GM.P[GM.you]))pr++}const pm=await p.evaluate(()=>{const y=GM.P[GM.you];return{sp:Math.round(Math.hypot(y.vx,y.vz)),poke:pokeMod(y,y,1).toFixed(2)}});await up(3);await sl(150);R.protect={frames:pr+'/8',held:pm,after:await p.evaluate(()=>!!GM.P[GM.you].in.protect)};await up(1);
// a carrier coming at you: flick the right stick at him
await setup({puck:0,v:10,carrier:1});await sl(60);const cs=await p.evaluate(()=>{const y=GM.P[GM.you],c=GM.puck.own;if(!c)return[0,-1];let best=null,bd=-9;for(let a=0;a<6.283;a+=.2){const w=camDir(Math.cos(a),Math.sin(a)),dx=c.x-y.x,dz=c.z-y.z,l=Math.hypot(dx,dz);const v=(w[0]*dx+w[1]*dz)/l;if(v>bd){bd=v;best=[Math.cos(a),Math.sin(a)]}}return best});
await p.evaluate(()=>{window.__sts=[];const f=()=>{const y=GM.P[GM.you];if(__sts.at(-1)!==y.st)__sts.push(y.st);if(__sts.length<12)requestAnimationFrame(f)};f()});await flick([[cs[0]*.6,cs[1]*.6],[cs[0],cs[1]]],40);await sl(400);R.check=await p.evaluate(()=>__sts.join('>'));
console.log(JSON.stringify(R));await ctx.close()}
console.log(errs.join('\n')||'no errors');await b.close()})();
