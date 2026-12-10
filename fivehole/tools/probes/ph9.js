const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
// phone big buttons: SHOOT tap/hold/swipes, no-puck CHECK and POKE, layout, both orientations
const {chromium,devices}=require('playwright');
const ORI=process.argv[2]||'portrait';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const ctx=await b.newContext({...devices[ORI==='portrait'?'iPhone 13':'iPhone 13 landscape']});const p=await ctx.newPage();p.on('pageerror',e=>errs.push('PE '+e.message));
await p.goto(GAME+'');await p.waitForTimeout(900);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.set.ctl=0;__fh.S.set.tctl=1;__fh.S.set.line=0;__fh.S.set.gfx=1;RS=1;closeAll();startGame({mode:'s3',tier:0,mates:['erin','june'],bet:0,boost:-1});layout()});
await p.waitForFunction(()=>GM.phase==='live',null,{timeout:20000});
const cdp=await ctx.newCDPSession(p);const T=(t,pts)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:pts});const sl=ms=>p.waitForTimeout(ms);
const rect=s=>p.evaluate(s=>{const e=document.querySelector(s);if(!e||getComputedStyle(e).display==='none')return null;const r=e.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,l:r.left,r:r.right,t:r.top,b:r.bottom,w:r.width}},s);
const clean=o=>p.evaluate(o=>{const G=GM,y=G.P[G.you],d=tdir(y.team);G.phase='live';G.fight=null;G.fq=null;G.score=[0,0];for(const q of G.P){q.st='skate';q.t=0;q.box=0;q.vx=q.vz=0;q.cdD=q.cdM=q.cdC=q.cdP=0;q.lax=0;q.stam=100;q.cutT=-9;q.chg=0}
 y.x=o.x*d;y.z=0;y.yaw=d>0?1.5708:-1.5708;y.vx=d*(o.v||0);y.lastSk='';y.mvShowT=0;for(const q of G.P)if(q!==y){q.x=-d*130;q.z=q.team?70:-70;if(!q.goalie){q.st='down';q.t=0;q.dur=60}}const pk=G.puck;pk.to=null;pk.own=y;pk.sk='';
 if(o.opp){const e=G.P.find(q=>q.team!==y.team&&!q.goalie);e.st='skate';e.x=y.x+d*12;e.z=0;e.yaw=-y.yaw;pk.own=e}
 window.__s=[];window.__x0=project(y.x,0,y.z);const f=()=>{const s=GM.P[GM.you].st;if(__s[__s.length-1]!==s)__s.push(s);if(window.__on)requestAnimationFrame(f)};window.__on=1;f()},o);
const sts=()=>p.evaluate(()=>{window.__on=0;const y=GM.P[GM.you];return __s.join('>')+(y.mvShowT>0?' ['+y.mvName+']':'')+(GM.puck.sk?' shot:'+GM.puck.sk:'')+(GM.puck.own===y?' HAS':'')});
const R={};
R.vis={shoot:!!await rect('[data-b="b"]'),pass:!!await rect('[data-b="a"]'),turbo:!!await rect('[data-b="dash"]'),sup:!!await rect('[data-b="sup"]'),deke:!!await rect('[data-b="sp"]'),rzone:!!await rect('#rzone')};
const B=await rect('[data-b="b"]');R.shootW=B.w;R.hint=await p.evaluate(()=>document.querySelector('[data-b="b"]').dataset.h);
// overlaps
R.overlap=await p.evaluate(()=>{const a=[...document.querySelectorAll('.tb')].filter(e=>getComputedStyle(e).display!=='none').map(e=>[e.dataset.b,e.getBoundingClientRect()]);const o=[];for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){const r=a[i][1],s=a[j][1];if(r.left<s.right&&s.left<r.right&&r.top<s.bottom&&s.top<r.bottom)o.push(a[i][0]+'/'+a[j][0])}const off=a.filter(x=>x[1].right>innerWidth||x[1].bottom>innerHeight||x[1].left<0).map(x=>x[0]);return o.join(',')+(off.length?' OFF:'+off:'')});
const tapB=async(ms)=>{await T('touchStart',[{x:B.x,y:B.y,id:3}]);await sl(ms);await T('touchEnd',[]);await sl(500)};
const swipe=async(dx,dy,hold=0)=>{await T('touchStart',[{x:B.x,y:B.y,id:3}]);await sl(hold||30);await T('touchMove',[{x:B.x+dx*.5,y:B.y+dy*.5,id:3}]);await sl(20);await T('touchMove',[{x:B.x+dx,y:B.y+dy,id:3}]);await sl(60);await T('touchEnd',[]);await sl(400)};
await clean({x:0});await sl(150);await tapB(40);R.tap=await sts();
await clean({x:-60});await sl(150);await tapB(1100);R.hold=await sts();
await clean({x:0,v:10});await sl(150);await swipe(-50,0);R.swipeL=await sts()+' dx'+(await p.evaluate(()=>{const y=GM.P[GM.you];const q=project(y.x,0,y.z);return Math.round(q.x-__x0.x)}));
await clean({x:0,v:10});await sl(150);await swipe(50,0);R.swipeR=await sts()+' dx'+(await p.evaluate(()=>{const y=GM.P[GM.you];const q=project(y.x,0,y.z);return Math.round(q.x-__x0.x)}));
await clean({x:0,v:20});await sl(150);await swipe(0,50);R.swipeD=await sts();
await clean({x:-40});await sl(150);await swipe(0,50,900);R.windSwipeD=await sts();
await clean({x:-40});await sl(150);await swipe(0,-50,700);R.windSwipeU=await sts();
await clean({x:0,opp:1});await sl(300);R.labels=await p.evaluate(()=>['b','sup','a'].map(k=>document.querySelector('[data-b='+k+']').textContent).join('/'));
await tapB(40);R.check=await sts();
await clean({x:0,opp:1});await sl(200);{const S=await rect('[data-b="sup"]');await T('touchStart',[{x:S.x,y:S.y,id:4}]);await sl(40);await T('touchEnd',[]);await sl(400)}R.poke=await sts();
await p.screenshot({path:OUT+'/ph9_'+ORI+'.png'});
console.log(ORI,JSON.stringify(R,null,0));console.log(errs.length?errs.join('\n'):'no errors');await b.close()})();
