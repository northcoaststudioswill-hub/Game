const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
// phone controls with no DEKE button: the stick alone, the move stick at speed, auto stance, and touches that lose their lift
const {chromium,devices}=require('playwright');
const ORI=process.argv[2]||'portrait';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const ctx=await b.newContext({...devices[ORI==='portrait'?'iPhone 13':'iPhone 13 landscape']});const p=await ctx.newPage();p.on('pageerror',e=>errs.push('PE '+e.message));
await p.goto(GAME+'');await p.waitForTimeout(900);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.set.ctl=0;__fh.S.set.line=0;__fh.S.set.gfx=1;RS=1;closeAll();startGame({mode:'s3',tier:0,mates:['erin','june'],bet:0,boost:-1});layout()});
await p.waitForFunction(()=>GM.phase==='live',null,{timeout:20000});
const cdp=await ctx.newCDPSession(p);const T=(t,pts)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:pts});const sl=ms=>p.waitForTimeout(ms);
const vis=s=>p.evaluate(s=>{const e=document.querySelector(s);return !!e&&getComputedStyle(e).display!=='none'&&e.getBoundingClientRect().width>0},s);
const zr=await p.evaluate(()=>{const r=document.getElementById('rzone').getBoundingClientRect();return{x:r.left+r.width*.6,y:r.top+r.height*.6}});
const zl=await p.evaluate(()=>{const r=document.getElementById('stickzone').getBoundingClientRect();return{x:r.left+r.width*.4,y:r.top+r.height*.6}});
const clean=o=>p.evaluate(o=>{const G=GM,y=G.P[G.you],d=tdir(y.team);G.phase='live';G.fight=null;G.fq=null;G.score=[0,0];for(const q of G.P){q.st='skate';q.t=0;q.box=0;q.vx=q.vz=0;q.cdD=q.cdM=q.cdC=q.cdP=0;q.lax=0;q.stam=100;q.cutT=-9}
 y.x=o.x*d;y.z=0;y.yaw=d>0?1.5708:-1.5708;y.vx=d*(o.v||0);for(const q of G.P)if(q!==y){q.x=-d*130;q.z=q.team?70:-70}const pk=G.puck;pk.to=null;pk.own=o.puck===false?null:y;
 window.__s=[];const f=()=>{const s=GM.P[GM.you].st;if(__s[__s.length-1]!==s)__s.push(s);if(window.__on)requestAnimationFrame(f)};window.__on=1;f()},o);
const sts=()=>p.evaluate(()=>{window.__on=0;const y=GM.P[GM.you];return __s.join('>')+(y.mvShowT>0?' ['+y.mvName+']':'')});
async function rpath(pts,ms=45){await T('touchStart',[{x:zr.x,y:zr.y,id:7}]);await sl(20);for(const [dx,dy] of pts){await T('touchMove',[{x:zr.x+dx,y:zr.y+dy,id:7}]);await sl(ms)}await T('touchEnd',[]);await sl(300)}
const R={};
R.dekeButtonInPlay=await vis('[data-b="sp"]');R.passBtn=await vis('[data-b="a"]');R.turbo=await vis('[data-b="dash"]');
await clean({x:0,v:20});await sl(200);await rpath([[-38,0],[-38,0],[-10,38],[0,38]]);R.toeDrag=await sts();
await clean({x:0,v:40});await sl(200);await rpath([[-38,0],[-30,25],[0,38],[25,25],[38,0]],40);R.spin=await sts();
await clean({x:0,v:20});await sl(200);await rpath([[-38,0],[-10,38],[0,38],[0,0],[0,-20],[0,-40]],40);R.toeThenSnap=await sts();
await clean({x:0,v:0});await sl(200);await T('touchStart',[{x:zr.x,y:zr.y,id:7}]);await T('touchMove',[{x:zr.x+38,y:zr.y,id:7}]);await sl(600);await T('touchEnd',[]);await sl(200);R.holdSide=await sts();
await clean({x:0,v:0});await sl(200);await rpath([[0,-20],[0,-40]],20);R.snap=await sts();
// the move stick at speed
const skate=async()=>{await T('touchStart',[{x:zl.x,y:zl.y,id:1}]);await T('touchMove',[{x:zl.x,y:zl.y-44,id:1}]);await sl(700)};
await clean({x:-80,v:60});await sl(100);await skate();const v1=await p.evaluate(()=>Math.round(hyp(GM.P[GM.you].vx,GM.P[GM.you].vz)));await T('touchMove',[{x:zl.x-30,y:zl.y-30,id:1}]);await sl(16);await T('touchMove',[{x:zl.x-44,y:zl.y-4,id:1}]);await sl(300);await T('touchEnd',[]);await sl(200);R.flickCut=(await sts())+' v'+v1;
await clean({x:-80,v:60});await sl(100);await skate();for(let i=1;i<=8;i++){const a=i/8*Math.PI/2;await T('touchMove',[{x:zl.x-44*Math.sin(a),y:zl.y-44*Math.cos(a),id:1}]);await sl(90)}await sl(200);await T('touchEnd',[]);await sl(200);R.slowSteer=await sts();
await clean({x:-80,v:60});await sl(100);await skate();await T('touchMove',[{x:zl.x,y:zl.y,id:1}]);await sl(16);await T('touchMove',[{x:zl.x,y:zl.y+44,id:1}]);await sl(300);await T('touchEnd',[]);await sl(200);R.flickPull=await sts();
// defense: a carrier coming at you, you between him and your net
await clean({x:-40,v:0,puck:false});R.stance=await p.evaluate(()=>{const G=GM,y=G.P[G.you],d=tdir(y.team),c=G.P.find(q=>q.team!==y.team);c.x=y.x+d*40;c.z=0;c.vx=-d*50;c.yaw=-y.yaw;G.puck.own=c;return 1});await sl(200);
R.stance=await p.evaluate(()=>GM.P[GM.you].in.strafe);
const tb=await p.evaluate(()=>{const r=document.querySelector('[data-b="dash"]').getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}});
await p.evaluate(()=>{const G=GM,y=G.P[G.you],d=tdir(y.team),c=G.P.find(q=>q.team!==y.team);G.puck.own=c;c.st='skate';c.x=y.x+d*40;c.z=0;c.vx=-d*50});await T('touchStart',[{x:tb.x,y:tb.y,id:4}]);await sl(150);R.stanceTurbo=await p.evaluate(()=>GM.P[GM.you].in.strafe);await T('touchEnd',[]);
// a lost lift: TURBO down, the lift never arrives; then one tap anywhere
await sl(200);R.lost=await p.evaluate(async()=>{const fire=(el,type,x,y,id,all)=>{const t=new Touch({identifier:id,target:el,clientX:x,clientY:y});el.dispatchEvent(new TouchEvent(type,{touches:all,changedTouches:[t],cancelable:true,bubbles:true}))};
 const tb=document.querySelector('[data-b="dash"]'),z=document.getElementById('stickzone'),st=document.getElementById('stage');const tt=new Touch({identifier:40,target:tb,clientX:1,clientY:1});
 fire(tb,'touchstart',1,1,40,[tt]);const held=TS.btn.dash;
 const zt=new Touch({identifier:41,target:z,clientX:50,clientY:500});fire(z,'touchstart',50,500,41,[tt,zt]);const zid=TS.id;   // left stick down, no lift either
 const s2=new Touch({identifier:42,target:z,clientX:60,clientY:510});fire(z,'touchstart',60,510,42,[s2]);const newId=TS.id;     // the OS says only finger 42 is down now
 fire(st,'touchend',100,100,42,[]);return{held,turboAfterAllUp:TS.btn.dash,stickWas:zid,stickTakesNewFinger:newId,stickAfter:TS.id}});
// a scrap: BLOCK comes back
await p.evaluate(()=>{const G=GM;const a=G.P[G.you],c=G.P.find(q=>q.team!==a.team);a.x=0;a.z=0;c.x=10;c.z=0;G.puck.own=null;G.fq={a:a.i,b:c.i,t:G.t};startFight()});await sl(700);
R.blockInScrap=(await vis('[data-b="sp"]'))+' '+await p.evaluate(()=>document.querySelector('[data-b="sp"]').textContent);
await p.evaluate(()=>{closeAll();movesMenu()});await sl(300);await p.screenshot({path:'phone/moves_'+ORI+'.png'});
for(const k in R)console.log(k.padEnd(18),JSON.stringify(R[k]));console.log(errs.join('\n')||'no errors');await b.close()})();
