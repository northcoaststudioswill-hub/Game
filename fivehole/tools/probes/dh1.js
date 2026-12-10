const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
// phone skill stick, right thumb: a quick tap to the side vs holding it there and letting go. What happens, frame by frame
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const ctx=await b.newContext({...devices['iPhone 13 landscape']});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto(GAME);await p.waitForTimeout(900);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.set.gfx=1;RS=1;closeAll();startGame({mode:'s3',tier:0,mates:['erin','june'],bet:0,boost:-1})});
for(let i=0;i<60&&!(await p.evaluate(()=>GM.phase==='live'));i++)await p.waitForTimeout(250);
const cdp=await ctx.newCDPSession(p);const sl=ms=>p.waitForTimeout(ms);const pts={};const send=t=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:Object.values(pts)});
const down=async(id,x,y)=>{pts[id]={x,y,id};await send('touchStart')},mv=async(id,x,y)=>{pts[id]={x,y,id};await send('touchMove')},up=async id=>{const q=pts[id];delete pts[id];await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:q?[q]:[]})};
const box=sel=>p.evaluate(s=>{const r=document.querySelector(s).getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height}},sel);
const rz=await box('#rzone');const R0={x:rz.x+rz.w*.15,y:rz.y+rz.h*.2};
const setup=()=>p.evaluate(()=>{const G=GM,y=G.P[G.you],pk=G.puck,d=tdir(y.team);for(const q of G.P)if(q!==y){q.x=-d*200;q.z=q.i*20;q.vx=q.vz=0}G.phase='live';y.x=-d*60;y.z=0;y.yaw=d*1.5708;y.vx=d*30;y.vz=0;y.st='skate';y.cdM=0;y.cdD=0;y.stam=100;y.mvShowT=0;y.mvName='';pk.own=y;window.__log=[]});
const watch=()=>p.evaluate(()=>{const y=GM.P[GM.you];__log.push([RSG.path.join('')+':'+(RSG.pk||0).toFixed(1)+':'+RSG.fired+':'+(IN.rx||0).toFixed(1)+':'+Math.round(RSG.nz*100),y.st,y.mvShowT>0?y.mvName:'',(y.sh||0).toFixed(2),y.in.reach||0].join('/'))});
const out={};
for(const [name,hold] of [['tap',90],['hold',900]]){await setup();await sl(250);await down(2,R0.x,R0.y);await mv(2,R0.x-20,R0.y);await sl(20);await mv(2,R0.x-40,R0.y);
 for(let t=0;t<hold;t+=90){await sl(90);await watch()}await up(2);for(let i=0;i<8;i++){await sl(70);await watch()}
 out[name+'Rel']=await p.evaluate(()=>window.__rel);out[name]=await p.evaluate(()=>{const L=__log,c=[];for(const s of L)if(c[c.length-1]!==s)c.push(s);return c.join(' > ')})}
console.log(JSON.stringify(out,null,1));console.log(errs.join('\n')||'no errors');await b.close()})();
