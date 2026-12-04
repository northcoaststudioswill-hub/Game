const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
// new hockey animations, held at a moment and shot up close; one contact sheet out
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const p=await (await b.newContext({viewport:{width:420,height:420}})).newPage();p.on('pageerror',e=>errs.push('PE '+e.message));
await p.addInitScript(()=>{const gp={connected:true,id:'Xbox Wireless Controller',index:0,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[gp];window.__gp=gp});
await p.goto(GAME+'');await p.waitForTimeout(900);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.set.ctl=0;__fh.S.set.line=0;__fh.S.set.gfx=1;RS=1;closeAll();startGame({mode:'s3',tier:0,mates:['erin','june'],bet:0,boost:-1});layout()});
await p.waitForFunction(()=>GM.phase==='live',null,{timeout:20000});
await p.evaluate(()=>{window.__cam={who:'you',a:0.9,d:34,h:13};window.matchCam=function(){const G=GM,c=__cam,f=c.who==='gk'?G.G[0]:G.P[G.you];const a=f.yaw+c.a;setCam([f.x+Math.sin(a)*c.d,c.h,f.z+Math.cos(a)*c.d],[f.x,7,f.z],.7)};
 window.__hold=null;const loop=()=>{const H=window.__hold,G=GM,y=G.P[G.you];if(H){G.phase=H.phase||'live';for(const k in H.y)y[k]=typeof H.y[k]==='function'?H.y[k]():H.y[k];y.vx=y.vz=0;y.x=0;y.z=0;y.yaw=1.5708;const d=tdir(y.team);for(const q of G.P)if(q!==y){q.x=-d*140+q.i*9;q.z=q.team?80:-80;q.vx=q.vz=0}if(H.f)H.f()}requestAnimationFrame(loop)};loop();
 const G=GM,y=G.P[G.you],d=tdir(y.team);for(const q of G.P)if(q!==y){q.x=-d*140;q.z=q.team?80:-80}y.x=0;y.z=0;y.yaw=1.5708});
const sl=ms=>p.waitForTimeout(ms);const shots=[];
const shot=async(name,hold,ms=700,cam)=>{await p.evaluate(([h,c])=>{const H={y:{}};for(const k in h.y){const v=h.y[k];H.y[k]=typeof v==='string'&&v.startsWith('fn:')?new Function('return '+v.slice(3)):v}if(h.f)H.f=new Function(h.f);H.phase=h.phase;window.__hold=H;Object.assign(__cam,{who:'you',a:1.57,d:52,h:14},c||{})},[hold,cam]);
 await sl(ms);console.log(name,await p.evaluate(()=>skF(GM.P[GM.you]).prot));const f=OUT+'/an_'+shots.length+'.png';await p.screenshot({path:f});shots.push([name,f])};
const pk="const G=GM,y=G.P[G.you];G.puck.own=y;";const nopk="GM.puck.own=null;GM.puck.x=300;";
await shot('protect (pad A held)',{y:{st:'skate'},f:pk+"__gp.buttons[0].pressed=true;__gp.buttons[0].value=1"});
console.log('prot',await p.evaluate(()=>{const y=GM.P[GM.you];return JSON.stringify({in:y.in&&y.in.protect,f:skF(y).prot,has:GM.puck.own===y,px:IN.px&&IN.px.on,two:twoStick()})}));await p.evaluate(()=>{__gp.buttons[0].pressed=false;__gp.buttons[0].value=0});
await shot('skating, no protect',{y:{st:'skate'},f:pk+"__gp.buttons[0].pressed=false;__gp.buttons[0].value=0"});
await shot('body check: load',{y:{st:'check',t:.03,hip:0},f:nopk});
await shot('body check: drive',{y:{st:'check',t:.15,hip:0},f:nopk});
await shot('hip check: drive',{y:{st:'check',t:.15,hip:1},f:nopk});
await shot('calling for it (tap)',{y:{st:'skate',callT:'fn:GM.t-.06'},f:nopk});
await shot('after a save: stick up',{y:{st:'skate',frT:'fn:GM.t-.38'},f:nopk});
await shot('after a save: slam, head down',{y:{st:'skate',frT:'fn:GM.t-.7'},f:nopk});
for(const v of[0,1,2]){await p.evaluate(v=>{ANIM.get(GM.P[GM.you].id).seed=v/100},v);await shot('scored on, way '+v,{y:{st:'sad',t:v===0?.25:1.2},f:nopk,phase:'goal'},800,{a:.6})}
for(const [c,t,n] of[[5,.8,'salute'],[5,2,'salute: point up'],[6,.9,'bow: drawn'],[6,1.6,'bow: released'],[7,1,'air guitar']])await shot('celly '+n,{y:{st:'celeb',t,celly:c,hug:0},f:nopk,phase:'goal'},800,{a:.45});
await p.evaluate(()=>{window.__hold={y:{},f:()=>{GM.puck.own=null;GM.puck.x=-Math.sign(GM.G[0].x)*160;GM.puck.z=0}}});
await p.evaluate(()=>{__cam.who='gk';__cam.a=.6;__cam.d=75;__cam.h=22});
for(let i=0;i<3;i++){await sl(i?1400:700);const f=OUT+'/an_'+shots.length+'.png';await p.screenshot({path:f});shots.push(['goalie, puck far '+i,f])}
console.log(JSON.stringify(shots));console.log(errs.join('\n')||'no errors');await b.close()})();
