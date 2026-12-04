const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
// the skill stick and the touch UI, driven with real multi-touch on an emulated iPhone 13, tall and wide
const {chromium,devices}=require('playwright');
const ORI=process.argv[2]||'portrait';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const dev=ORI==='portrait'?devices['iPhone 13']:devices['iPhone 13 landscape'];
const ctx=await b.newContext({...dev});const p=await ctx.newPage();p.on('pageerror',e=>errs.push('PE '+e.message));
await p.goto(GAME+'');await p.waitForTimeout(900);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.set.ctl=0;__fh.S.set.line=0;closeAll();startGame({mode:'s3',tier:0,mates:['erin','june'],bet:0,boost:-1});layout()});
await p.waitForFunction(()=>GM.phase==='live',null,{timeout:20000});
const cdp=await ctx.newCDPSession(p);const T=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts});const W=p.viewportSize().width,H=p.viewportSize().height;
const rect=sel=>p.evaluate(s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height,vis:r.width>0&&getComputedStyle(e).display!=='none'}},sel);
const zr=await rect('#rzone'),zl=await rect('#stickzone');
const R0={x:zr.x+zr.w*.1,y:zr.y+zr.h*.15},L0={x:zl.x-zl.w*.1,y:zl.y+zl.h*.15};
const btn={};for(const k of ['a','b','sp','sup','dash'])btn[k]=await rect('[data-b="'+k+'"]');
const sleep=ms=>p.waitForTimeout(ms);
// a right-stick path: list of [dx,dy] offsets in px, each held for ms
async function rpath(pts,ms=40,id=7){await T('touchStart',[{x:R0.x,y:R0.y,id}]);await sleep(30);for(const [dx,dy] of pts){await T('touchMove',[{x:R0.x+dx,y:R0.y+dy,id}]);await sleep(ms)}await T('touchEnd',[]);await sleep(60)}
async function tapB(k,hold=60){const r=btn[k];await T('touchStart',[{x:r.x,y:r.y,id:3}]);await sleep(hold);await T('touchEnd',[]);await sleep(40)}
const setup=(o)=>p.evaluate((o)=>{const G=GM;G.fight=null;G.fq=null;G.goalT=-9;G.rpBuf=null;G.replay=null;for(const g of G.G||[]){g.st='skate';g.x=-tdir(g.team)*(GX-5);g.z=0;g.out=0}for(const q of G.P){q.st='skate';q.t=0;q.box=0}G.score=[0,0];const y=G.P[G.you],pk=G.puck,d=tdir(y.team);G.phase='live';y.st='skate';y.chg=0;y.lax=0;y.cdD=0;y.cdM=0;y.cdC=0;y.cdP=0;y.stam=100;y.cutT=-9;y.x=o.x!==undefined?d*o.x:0;y.z=o.z||0;y.vx=d*(o.v||0);y.vz=0;y.yaw=d>0?1.5708:-1.5708;
 if(o.puck!==false){pk.own=y;pk.gown=null;pk.x=y.x;pk.z=y.z}else{pk.own=null}pk.to=null;for(const q of G.P)if(q!==y){q.x=-d*120;q.z=q.team?70:-70;q.vx=q.vz=0;q.st='skate'}
 window.__log=[];window.__mv=[];GM.P[GM.you].mvShowT=0;window.__pops=[];if(!window.__pw){window.__pw=1;const o=window.pop;window.pop=function(s,...a){__pops.push(s);return o(s,...a)}}const f=()=>{const Y=GM.P[GM.you];if(Y.mvShowT>0&&__mv[__mv.length-1]!==Y.mvName)__mv.push(Y.mvName);if(__log[__log.length-1]!==Y.st)__log.push(Y.st);if(window.__on)requestAnimationFrame(f)};window.__on=1;requestAnimationFrame(f)},o);
const read=()=>p.evaluate(()=>{window.__on=0;const G=GM,y=G.P[G.you],pk=G.puck;return{sts:__log.join('>'),mv:__mv.join(','),sk:pk.sk||y.lastSk,hot:!!pk.hot,own:pk.own?pk.own.name:null,to:pk.to?pk.to.name:null,sh:+(y.sh||0).toFixed(2),sog:y.stats.sog,yaw:+y.yaw.toFixed(2),you:y.name}});
const res={};const ONLY=process.argv[3];const cam=async()=>{await sleep(500)};
await p.evaluate(()=>{GM.P[GM.you].stats.sog=0});
// 1 snap: flick up
await setup({x:40,v:0});await cam();await rpath([[0,-12],[0,-26],[0,-40]],18);await sleep(250);res.snap=await read();
// 2 slap: pull down, hold, push up
await setup({x:40});await cam();await rpath([[0,20],[0,38],[0,38],[0,38],[0,38],[0,38],[0,38],[0,0],[0,0],[0,-20],[0,-38]],40);await sleep(250);res.slap=await read();
// 3 wrist: down, round the side, up
await setup({x:40});await cam();await rpath([[0,30],[0,38],[25,25],[36,0],[25,-25],[0,-38]],45);await sleep(250);res.wrist=await read();
// 4 fake: down, then let go
await setup({x:40});await cam();await rpath([[0,30],[0,38],[0,38],[0,38]],70);await sleep(300);res.fake=await read();
// 5 stickhandle: hold right
await setup({x:0});await cam();await T('touchStart',[{x:R0.x,y:R0.y,id:7}]);await T('touchMove',[{x:R0.x+38,y:R0.y,id:7}]);await sleep(450);res.handleR=await read();await T('touchEnd',[]);await sleep(100);
// 6 toe drag: tap DEKE, right stick side then down
await setup({x:0,v:30});await cam();await tapB('sp');await rpath([[-38,0],[-38,0],[0,38],[0,38]],50);await sleep(400);res.toeDrag=await read();
// 7 one-touch cut: tap DEKE, then flick the move stick sideways (thumb already on it pushing up)
await setup({x:-40,v:50});await cam();const LU={x:L0.x,y:L0.y-40,id:1},DK={x:btn.sp.x,y:btn.sp.y,id:3};
await T('touchStart',[{x:L0.x,y:L0.y,id:1}]);await T('touchMove',[LU]);await sleep(250);
await T('touchStart',[LU,DK]);await sleep(60);await T('touchMove',[LU]);await sleep(120);
await p.evaluate(()=>{window.__dm=[];const f=()=>{__dm.push(+!!dekeMod());if(__dm.length<30)requestAnimationFrame(f)};f()});
await T('touchMove',[{x:L0.x-30,y:L0.y-25,id:1}]);await sleep(16);await T('touchMove',[{x:L0.x-42,y:L0.y-4,id:1}]);await sleep(250);await T('touchEnd',[]);await sleep(200);
const dm=await p.evaluate(()=>__dm.join(''));res.cut=Object.assign(await read(),{dm});
// 8 move: left stick up for 0.6 s
await setup({x:-60,v:0,puck:false});await cam();const x0=await p.evaluate(()=>GM.P[GM.you].x);await T('touchStart',[{x:L0.x,y:L0.y,id:1}]);await T('touchMove',[{x:L0.x,y:L0.y-40,id:1}]);await sleep(600);await T('touchEnd',[]);
res.move={dx:Math.round(await p.evaluate(()=>GM.P[GM.you].x)-x0)};
// 9 PASS button
await setup({x:0});await p.evaluate(()=>{const y=GM.P[GM.you],m=GM.P.find(q=>q.team===y.team&&q!==y);m.x=y.x+tdir(y.team)*40;m.z=20});await cam();await tapB('a',80);await sleep(150);res.pass=await read();
// 10 check: no puck, opponent in front, flick the right stick at him
await setup({x:0,puck:false});await p.evaluate(()=>{const y=GM.P[GM.you],o=GM.P.find(q=>q.team!==y.team);o.x=y.x+tdir(y.team)*14;o.z=y.z;GM.puck.own=o});await cam();await rpath([[0,-20],[0,-40]],20);await sleep(150);res.check=Object.assign(await read(),{ph:await p.evaluate(()=>GM.phase+' '+(GM.celebT||'')),ck:await p.evaluate(()=>GM.P[GM.you].stats.hits)});
// 11 strafe: hold DEKE without the puck
await setup({x:0,puck:false});await p.evaluate(()=>{const o=GM.P.find(q=>q.team!==GM.P[GM.you].team);o.x=60;o.z=0;GM.puck.own=o});await T('touchStart',[{x:btn.sp.x,y:btn.sp.y,id:3}]);await sleep(400);res.strafe={on:await p.evaluate(()=>GM.P[GM.you].in.strafe)};await T('touchEnd',[]);
// 12 tap a teammate to pass
await setup({x:0});const tp=await p.evaluate(()=>{const G=GM,y=G.P[G.you],m=G.P.find(q=>q.team===y.team&&q!==y);m.x=y.x+tdir(y.team)*45;m.z=y.z-18;render(0);const h=26*SKS*(FM[m.ch.id]?FM[m.ch.id].s:1),q=project(m.x,h*.5,m.z),st=document.getElementById('stage').getBoundingClientRect();return{x:st.left+q.x/VW*st.width,y:st.top+q.y/VH*st.height,m:m.name}});
await T('touchStart',[{x:tp.x,y:tp.y,id:9}]);await sleep(50);await T('touchEnd',[]);await sleep(150);res.tapPass=Object.assign(await read(),{target:tp.m,at:[Math.round(tp.x),Math.round(tp.y)],el:await p.evaluate(t=>{const e=document.elementFromPoint(t.x,t.y);return e.id||e.className||e.tagName},tp),ph:await p.evaluate(()=>GM.phase)});
// 13 one-timer: a pass comes, hold the right stick down as it arrives
await setup({x:70,z:-14,puck:false});await p.evaluate(()=>{const G=GM,y=G.P[G.you],m=G.P.find(q=>q.team===y.team&&q!==y);m.x=y.x-tdir(y.team)*30;m.z=60;G.puck.own=m;window.__pm=m});await sleep(200);
await T('touchStart',[{x:R0.x,y:R0.y,id:7}]);await T('touchMove',[{x:R0.x,y:R0.y+38,id:7}]);await sleep(150);await p.evaluate(()=>{window.__bh=[];const f=()=>{__bh.push(+GM.P[GM.you].in.bHeld);if(GM.puck.own!==GM.P[GM.you]&&__bh.length<200)requestAnimationFrame(f)};f();pass(__pm,GM.P[GM.you])});await p.waitForFunction(()=>GM.puck.own===GM.P[GM.you]||!GM.puck.to,null,{timeout:3000}).catch(()=>{});await T('touchMove',[{x:R0.x,y:R0.y-40,id:7}]);await sleep(60);await T('touchEnd',[]);await sleep(300);res.oneTimer=Object.assign(await read(),{pops:await p.evaluate(()=>__pops.join(',')),bh:await p.evaluate(()=>__bh.join(''))});
await p.screenshot({path:'phone/'+ORI+'_match.png'});
console.log(JSON.stringify({ori:ORI,W,H,zones:{r:zr,l:zl},buttons:Object.fromEntries(Object.entries(btn).map(([k,v])=>[k,v&&v.vis?[Math.round(v.x),Math.round(v.y),Math.round(v.w)]:'hidden']))}));
for(const k in res)console.log(k.padEnd(9),JSON.stringify(res[k]));
console.log(errs.join('\n')||'no errors');await b.close()})();
