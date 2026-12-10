const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
// the whole NHL 14 right stick on a phone, real touches: snap, wrist (quarter circle, quick and loaded), slap (short and long wind), fake, toe drag, deke, hold + let go
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const ctx=await b.newContext({...devices['iPhone 13 landscape']});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto(GAME);await p.waitForTimeout(900);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.set.gfx=1;RS=1;closeAll();startGame({mode:'s3',tier:0,mates:['erin','june'],bet:0,boost:-1})});
for(let i=0;i<60&&!(await p.evaluate(()=>GM.phase==='live'));i++)await p.waitForTimeout(250);
const cdp=await ctx.newCDPSession(p);const sl=ms=>p.waitForTimeout(ms);const pts={};const send=t=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:Object.values(pts)});
const down=async(id,x,y)=>{pts[id]={x,y,id};await send('touchStart')},mv=async(id,x,y)=>{pts[id]={x,y,id};await send('touchMove')},up=async id=>{const q=pts[id];delete pts[id];await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:q?[q]:[]})};
const rz=await p.evaluate(()=>{const r=document.querySelector('#rzone').getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height}});const R0={x:rz.x+rz.w*.15,y:rz.y+rz.h*.2};
const setup=()=>p.evaluate(()=>{const G=GM,y=G.P[G.you],pk=G.puck,d=tdir(y.team);for(const q of G.P)if(q!==y&&!q.goalie){q.x=-d*200;q.z=q.i*20;q.vx=q.vz=0}G.phase='live';y.x=d*40;y.z=0;y.yaw=d*1.5708;y.vx=d*20;y.vz=0;y.st='skate';y.cdM=0;y.cdD=0;y.stam=100;y.mvShowT=0;y.mvName='';y.lastSk='';pk.own=y;pk.sT=-1;window.__log=[];window.__sp=0});
const watch=()=>p.evaluate(()=>{const y=GM.P[GM.you],pk=GM.puck;if(pk.shooter===y&&pk.sT>0&&!__sp)__sp=Math.round(hyp(pk.vx,pk.vz));__log.push(y.st+(y.mvShowT>0&&y.mvName?'['+y.mvName+']':''))});
// a stroke: list of [dx,dy,ms] thumb positions (in stick radii) held for ms each, then lift
const stroke=async(path)=>{await down(2,R0.x,R0.y);for(const [dx,dy,ms] of path){await mv(2,R0.x+dx*40,R0.y+dy*40);for(let t=0;t<ms;t+=60){await sl(60);await watch()}}await up(2);for(let i=0;i<9;i++){await sl(60);await watch()}};
const T={snap:[[0,-.5,20],[0,-1,60]],wristQuick:[[-1,0,60],[-.7,-.7,30],[0,-1,60]],wristLoaded:[[-1,0,600],[-.7,-.7,30],[0,-1,60]],slapShort:[[0,1,200],[0,-1,60]],slapLong:[[0,1,900],[0,-1,60]],
 fake:[[0,1,300]],toe:[[-1,0,60],[-1,.6,40],[0,1,60]],dekeTap:[[-1,0,60]],holdGo:[[-1,0,700]],across:[[-1,0,80],[1,0,80],[-1,0,80],[1,0,80]]};
const out={};for(const k in T){await setup();await sl(250);await stroke(T[k]);out[k]=await p.evaluate(()=>{const c=[];for(const s of __log)if(c[c.length-1]!==s)c.push(s);const y=GM.P[GM.you];return{shot:GM.puck.shooter===y&&GM.puck.sT>0?y.lastSk:'',speed:__sp,seq:c.join('>')}})}
for(const k in out)console.log(k.padEnd(12),JSON.stringify(out[k]));console.log(errs.join('\n')||'no errors');await b.close()})();
