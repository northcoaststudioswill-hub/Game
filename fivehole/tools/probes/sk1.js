const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
// skating through the real pad controls, stepped frame by frame on a fake clock: film strips of forward, V-start, backward,
// sideways, the pivots both ways, stops and turning on the spot. Prints what the legs did, writes out/sk_<scene>.png strips
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const p=await (await b.newContext({viewport:{width:360,height:300}})).newPage();p.on('pageerror',e=>errs.push('PE '+e.message));
await p.addInitScript(()=>{const gp={connected:true,id:'Xbox Wireless Controller',index:0,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[gp];window.__gp=gp});
await p.clock.install();await p.goto(GAME);await p.clock.runFor(1500);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.set.ctl=0;__fh.S.set.line=0;closeAll();startGame({mode:'s3',tier:0,mates:['erin','june'],bet:0,boost:-1})});
for(let i=0;i<80&&!(await p.evaluate(()=>GM.phase==='live'));i++)await p.clock.runFor(250);
await p.evaluate((V)=>{const TOP=V==='top',RR=V==='rear';window.__cam={a:0,d:TOP?26:RR?34:70,h:TOP?62:RR?7:9,top:TOP,rear:RR};window.matchCam=function(){const G=GM,f=G.P[G.you],c=__cam,A=c.rear?f.yaw+3.1416:c.a;setCam([f.x+Math.sin(A)*c.d,c.h,f.z+Math.cos(A)*c.d],[f.x,c.top?1:c.rear?3:5,f.z],c.top?.5:.42)};
 window.stickWorld=()=>[IN.mx,IN.my];window.pin=()=>{const G=GM,y=G.P[G.you],pk=G.puck;pk.own=null;pk.x=y.x+(window.__po||200);pk.z=0;pk.vx=pk.vz=0;for(const q of G.P)if(q!==y){q.x=-300;q.z=q.i*20;q.vx=q.vz=0;q.st='skate'}G.phase='live';for(const g of G.G)if(g){g.x=g.x}}},process.env.VIEW||'side');
const pad=(o)=>p.evaluate(o=>{const g=__gp;g.axes=[o.lx||0,o.ly||0,o.rx||0,o.ry||0];for(const [k,i] of[['lt',6],['ls',10],['a',0]]){const on=!!o[k];g.buttons[i].pressed=on;g.buttons[i].value=on?1:0}},o);
const frame=async(n=1)=>{for(let i=0;i<n;i++){await p.evaluate(()=>pin());await p.clock.runFor(1000/60)}};
const place=(o)=>p.evaluate(o=>{const y=GM.P[GM.you];y.x=o.x||0;y.z=o.z||0;y.vx=o.vx||0;y.vz=o.vz||0;y.yaw=o.yaw===undefined?1.5708:o.yaw;y.st='skate';y.t=0;y.stam=100;window.__po=o.px===undefined?200:o.px;pin()},o);
const read=()=>p.evaluate(()=>{const y=GM.P[GM.you],S=ANIM.get(y.id),c=S.cur;const r=v=>+v.toFixed(2);return{v:[r(y.vx),r(y.vz)],yaw:r(y.yaw),lhy:r(c.lhy),rhy:r(c.rhy),lhz:r(c.lhz),rhz:r(c.rhz),lk:r(c.lk),rk:r(c.rk),rp:r(c.rp),pv:S.pvT!==undefined&&S.t-S.pvT<.38?(S.pvK<0?'MOHAWK':'OPEN'):'',stop:S.stopT>0?1:0}});
const strip=async(name,n,every,camA)=>{await p.evaluate(a=>{__cam.a=a},camA===undefined?0:camA);const imgs=[],log=[];for(let i=0;i<n;i++){await frame(every);await p.screenshot({path:__P.join(OUT,'sk_'+(process.env.VIEW||'side')+'_'+name+'_'+i+'.png')});log.push(await read())}
 return log};
const S={};
// which way does the left stick drive? find it
await place({});await pad({lx:1});await frame(20);const t=await read();const right=t.v[0]>0?1:-1;await pad({});console.log('stick right drives vx sign',right);
const X=right; // +lx moves +x
await place({x:-150,vx:0});await pad({lx:X,ls:1});S.vstart=await strip('vstart',8,4);
await pad({lx:X});await frame(30);S.forward=await strip('forward',8,4);
await pad({});await place({x:-100,vx:80,yaw:1.5708});await pad({lx:-X});await frame(2);S.hstop=await strip('hockeystop',6,3);
// backwards: the puck ahead (+x), LT held, stick pulls back (-x): face it, skate away
await pad({});await place({x:0,vx:0,yaw:1.5708,px:200});await pad({lx:-X,lt:1});await frame(25);S.backward=await strip('backward',8,4);
await pad({lt:1});S.bstop=await strip('backstop',6,3);
// sideways: LT held, stick across (z)
await pad({});await place({x:0,vx:0,yaw:1.5708,px:200});await pad({ly:X,lt:1});await frame(25);S.side=await strip('sideways',8,4,1.5708);
// forward -> backward: skating hard at +x, the puck now behind: hold LT and keep going = mohawk
await pad({});await place({x:-150,vx:70,yaw:1.5708,px:-400});await pad({lx:X});await frame(6);await pad({lx:X,lt:1});S.mohawk=await strip('mohawk',8,2);
// backward -> forward: skating backwards then let go of LT
await pad({lx:X,lt:1});await frame(30);await pad({lx:X});S.openup=await strip('openup',8,2);
// turning on the spot
await pad({});await place({x:0,vx:0,yaw:1.5708});await frame(10);await pad({lx:-X*.4});S.spot=await strip('spot',8,2);
await pad({});
for(const k in S){console.log('== '+k);for(const r of S[k])console.log(' '+JSON.stringify(r))}
console.log(errs.join('\n')||'no errors');await b.close()})();
