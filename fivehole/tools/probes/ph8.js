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
 for(const q of G.P)if(q!==y){q.x=-d*130;q.z=q.team?70:-70}if(opt.check){const c=G.P.find(q=>q.team!==y.team);c.x=y.x+d*14;c.z=0;G.puck.own=c}else G.puck.own=y;G.puck.to=null;const sog=y.stats.sog;y.mvName='';y.mvShowT=0;y.cdD=0;
 await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
 const z=document.getElementById('rzone'),rc=z.getBoundingClientRect(),x0=rc.left+rc.width*.6,y0=rc.top+rc.height*.6;
 const fire=(type,dx,dy,all)=>{const t=new Touch({identifier:77,target:z,clientX:x0+dx,clientY:y0+dy});z.dispatchEvent(new TouchEvent(type,{touches:all?[t]:[],changedTouches:[t],cancelable:true,bubbles:true}))};
 const S=[];const f=()=>{if(S[S.length-1]!==y.st)S.push(y.st);if(S.length<12&&!f.stop)requestAnimationFrame(f)};f();
 // the whole gesture inside one frame (or split into frame-sized chunks with opt.chunks)
 const steps=[['touchstart',0,0,1],...path.map(([dx,dy])=>['touchmove',dx,dy,1]),['touchend',path[path.length-1][0],path[path.length-1][1],0]];
 const per=opt.chunks?Math.ceil(steps.length/opt.chunks):steps.length;
 for(let i=0;i<steps.length;i+=per){const ch=steps.slice(i,i+per);for(const s of ch){if(s[0]==='touchend'&&opt.hold)await new Promise(r=>setTimeout(r,opt.hold));fire(...s)}await new Promise(r=>requestAnimationFrame(r))}
 await new Promise(r=>setTimeout(r,600));f.stop=1;return S.join('>')+(y.stats.sog>sog?' SHOT':'')+' ['+(y.mvName||'')+']'},[path,opt]);
R.dekeQuick=await one('d',[[-25,0],[-42,0],[-10,0],[0,0]],{chunks:4,v:40});
R.dekeOneFrame=await one('d',[[-42,0],[0,0]],{v:40});
R.dekeRight=await one('d',[[25,0],[42,0],[0,0]],{chunks:3,v:40});
R.holdSide=await one('h',[[-42,0]],{hold:700,v:40});
R.dangle=await one('dg',[[-42,0],[42,0],[-42,0],[42,0]],{chunks:4,v:40});
R.toe=await one('toe',[[-25,0],[-40,0],[-20,30],[0,40]],{chunks:2,v:40});
R.snap=await one('snap',[[0,-14],[0,-30],[0,-42]],{});
for(const k in R)console.log(k.padEnd(14),R[k]);console.log(errs.join('\n')||'no errors');await b.close()})();
