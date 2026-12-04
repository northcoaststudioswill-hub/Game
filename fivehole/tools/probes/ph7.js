const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
// a real-phone flick: the thumb lands, moves and lifts between two frames. Does the game see it?
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const ctx=await b.newContext({...devices['iPhone 13']});const p=await ctx.newPage();p.on('pageerror',e=>errs.push('PE '+e.message));
await p.goto(GAME+'');await p.waitForTimeout(900);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.set.ctl=0;__fh.S.set.line=0;closeAll();startGame({mode:'s3',tier:0,mates:['erin','june'],bet:0,boost:-1});layout()});
await p.waitForFunction(()=>GM.phase==='live',null,{timeout:20000});
const R={};
const one=(name,path,opt)=>p.evaluate(async([path,opt])=>{const G=GM,y=G.P[G.you],d=tdir(y.team);G.phase='live';for(const q of G.P){q.st='skate';q.cdD=q.cdM=0;q.box=0}y.x=d*30;y.z=0;y.vx=d*(opt.v||10);y.yaw=d>0?1.5708:-1.5708;
 for(const q of G.P)if(q!==y){q.x=-d*130;q.z=q.team?70:-70}if(opt.check){const c=G.P.find(q=>q.team!==y.team);c.x=y.x+d*14;c.z=0;G.puck.own=c}else G.puck.own=y;G.puck.to=null;const sog=y.stats.sog;
 await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
 const z=document.getElementById('rzone'),rc=z.getBoundingClientRect(),x0=rc.left+rc.width*.6,y0=rc.top+rc.height*.6;
 const fire=(type,dx,dy,all)=>{const t=new Touch({identifier:77,target:z,clientX:x0+dx,clientY:y0+dy});z.dispatchEvent(new TouchEvent(type,{touches:all?[t]:[],changedTouches:[t],cancelable:true,bubbles:true}))};
 const S=[];const f=()=>{if(S[S.length-1]!==y.st)S.push(y.st);if(S.length<12&&!f.stop)requestAnimationFrame(f)};f();
 // the whole gesture inside one frame (or split into frame-sized chunks with opt.chunks)
 const steps=[['touchstart',0,0,1],...path.map(([dx,dy])=>['touchmove',dx,dy,1]),['touchend',path[path.length-1][0],path[path.length-1][1],0]];
 const per=opt.chunks?Math.ceil(steps.length/opt.chunks):steps.length;
 for(let i=0;i<steps.length;i+=per){for(const s of steps.slice(i,i+per))fire(...s);await new Promise(r=>requestAnimationFrame(r))}
 await new Promise(r=>setTimeout(r,600));f.stop=1;return S.join('>')+(y.stats.sog>sog?' SHOT':'')+(y.mvShowT>0?' ['+y.mvName+']':'')},[path,opt]);
R.snapOneFrame=await one('snap',[[0,-14],[0,-30],[0,-42]],{});
R.snapTwoFrames=await one('snap',[[0,-14],[0,-30],[0,-42]],{chunks:2});
R.slapFast=await one('slap',[[0,20],[0,40],[0,10],[0,-20],[0,-42]],{chunks:2});
R.wristFast=await one('wrist',[[0,25],[0,40],[28,28],[40,0],[28,-28],[0,-42]],{chunks:3});
R.toeFast=await one('toe',[[-25,0],[-40,0],[-20,30],[0,40]],{chunks:2});
R.checkFast=await one('check',[[0,-20],[0,-42]],{check:1});
for(const k in R)console.log(k.padEnd(14),R[k]);console.log(errs.join('\n')||'no errors');await b.close()})();
