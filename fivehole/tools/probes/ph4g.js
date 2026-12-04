const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
// check and tap-to-pass, five clean tries each, tall and wide, real touch
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
for(const dn of ['iPhone 13 landscape']){const ctx=await b.newContext({...devices[dn]});const p=await ctx.newPage();p.on('pageerror',e=>errs.push('PE '+e.message));
await p.goto(GAME+'');await p.waitForTimeout(900);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.set.ctl=0;__fh.S.set.line=0;__fh.S.set.gfx=1;RS=1;closeAll();startGame({mode:'s3',tier:0,mates:['erin','june'],bet:0,boost:-1});layout()});
await p.waitForFunction(()=>GM.phase==='live',null,{timeout:20000});
const cdp=await ctx.newCDPSession(p);const T=(t,pts)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:pts});
const zr=await p.evaluate(()=>{const r=document.getElementById('rzone').getBoundingClientRect();return{x:r.left+r.width*.6,y:r.top+r.height*.65}});
const clean=(o)=>p.evaluate(o=>{const G=GM,y=G.P[G.you],d=tdir(y.team);G.phase='live';G.fight=null;G.fq=null;G.score=[0,0];for(const q of G.P){q.st='skate';q.t=0;q.box=0;q.vx=q.vz=0;q.cdD=q.cdM=q.cdC=q.cdP=0;q.lax=0;q.stam=100}
 y.x=0;y.z=0;y.yaw=d>0?1.5708:-1.5708;for(const q of G.P)if(q!==y){q.x=-d*120;q.z=q.team?70:-70}const pk=G.puck;pk.to=null;
 if(o.k==='check'){const c=G.P.find(q=>q.team!==y.team);c.x=d*14;c.z=0;c.yaw=-y.yaw;pk.own=c;window.__c=c}else{pk.own=y;const m=G.P.find(q=>q.team===y.team&&q!==y);m.x=d*45;m.z=-18;window.__m=m}
 window.__s=[];const f=()=>{if(__s[__s.length-1]!==GM.P[GM.you].st)__s.push(GM.P[GM.you].st);if(__s.length<20&&window.__on)requestAnimationFrame(f)};window.__on=1;f();window.__sog=y.stats.sog},o);
const R={check:[],tap:[]};
for(let i=0;i<0;i++){await clean({k:'check'});await p.waitForTimeout(250);await T('touchStart',[{x:zr.x,y:zr.y,id:7}]);await T('touchMove',[{x:zr.x,y:zr.y-20,id:7}]);await p.waitForTimeout(20);await T('touchMove',[{x:zr.x,y:zr.y-40,id:7}]);await p.waitForTimeout(250);await T('touchEnd',[]);await p.waitForTimeout(400);
 R.check.push(await p.evaluate(()=>{window.__on=0;const y=GM.P[GM.you];return __s.join('>')+(y.stats.sog>__sog?' SHOT':'')+' own:'+(GM.puck.own?GM.puck.own.name:'-')}))}
for(let i=0;i<5;i++){await clean({k:'tap'});await p.waitForTimeout(250);const tp=await p.evaluate(()=>{const m=__m;render(0);const h=26*SKS*(FM[m.ch.id]?FM[m.ch.id].s:1),q=project(m.x,h*.5,m.z),st=document.getElementById('stage').getBoundingClientRect();return{x:st.left+q.x/VW*st.width,y:st.top+q.y/VH*st.height}});
 const el=await p.evaluate(t=>{const st=document.getElementById('stage').getBoundingClientRect(),vx=(t.x-st.left)/st.width*VW,vy=(t.y-st.top)/st.height*VH;let k=-1;for(let i=HIT.length-1;i>=0;i--){const h=HIT[i];if(vx>=h.x&&vx<=h.x+h.w&&vy>=h.y&&vy<=h.y+h.h){k=i;break}}return 'hits'+HIT.length+' k'+k+' '+(k>=0?[HIT[k].x,HIT[k].y,HIT[k].w,HIT[k].h].map(Math.round).join(','):'')+' fn:'+(k>=0?HIT[k].fn.toString().slice(0,40):'')+' v'+Math.round(vx)+','+Math.round(vy)},tp);
 await p.evaluate(()=>{window.__hx=[];if(!window.__zl){window.__zl=1;const z=document.getElementById('stickzone');for(const k of ['touchstart','touchend','touchcancel'])z.addEventListener(k,e=>__hx.push(k[5]+Math.round(e.timeStamp)+':'+[...e.changedTouches].map(t=>t.identifier).join('/')+' TS'+TS.id+' mvd'+Math.round(TS.mvd||0)),{capture:true})}const y=GM.P[GM.you];window.__pt=[];const f=()=>{__pt.push((y.passTo?'P':'.')+(tapXY?'T':''));if(__pt.length<30)requestAnimationFrame(f)};f()});await T('touchStart',[{x:tp.x,y:tp.y,id:9}]);await p.waitForTimeout(50);const mid=await p.evaluate(()=>JSON.stringify({ts:TS.id,tx:tapXY}));await T('touchEnd',[]);const aft=await p.evaluate(()=>JSON.stringify({ts:TS.id,tx:tapXY,mvd:TS.mvd}));console.log('   ',await p.evaluate(()=>__hx.join(' | ')));await p.waitForTimeout(250);
 R.tap.push(await p.evaluate(()=>{window.__on=0;const pk=GM.puck;return __s.join('>')+' to:'+(pk.to?pk.to.name:pk.own?pk.own.name:'-')})+' pt:'+(await p.evaluate(()=>__pt.join('')))+' @'+el+' '+Math.round(tp.x)+','+Math.round(tp.y))}
console.log(dn);for(const k in R)R[k].forEach(r=>console.log(' ',k.padEnd(6),r));await ctx.close()}
console.log(errs.join('\n')||'no errors');await b.close()})();
