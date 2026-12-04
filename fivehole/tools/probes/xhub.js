const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const p=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();p.on('pageerror',e=>errs.push('PE '+e.message));
await p.addInitScript(()=>{const gp={connected:true,id:'Xbox Wireless Controller',index:0,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[gp];
 window.__BT={A:0,B:1,X:2,Y:3,LB:4,RB:5,LT:6,RT:7,BACK:8,START:9,LS:10,RS:11,UP:12,DOWN:13,LEFT:14,RIGHT:15};
 window.press=(k,on)=>{const b=gp.buttons[__BT[k]];b.pressed=on;b.value=on?1:0};window.axes=(a)=>{gp.axes=a};
 window.__tx=new Set();const ft=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(t,...r){if(window.__rec)__tx.add(String(t));return ft.call(this,t,...r)}});
await p.goto(GAME+'');await p.waitForTimeout(1000);
const sl=ms=>p.waitForTimeout(ms),P=(k,on)=>p.evaluate(([k,on])=>press(k,on),[k,on]);
const tap=async(k)=>{await P(k,true);await sl(110);await P(k,false);await sl(160)};
const grab=async(ms=500)=>{await p.evaluate(()=>{__tx.clear();window.__rec=1});await sl(ms);return p.evaluate(()=>{window.__rec=0;return[...__tx]})};
const st=()=>p.evaluate(()=>({scr:SCR,menus:MENUS.map(m=>m.title||m.kind),sel:MENUS.length?MENUS[MENUS.length-1].sel:-1,dev:IN.dev}));
const bad=t=>t.filter(s=>/ARROW|WASD|SHIFT|ENTER OR|PRESS [JKLIE]\b|\bK PASSES|J POKES|L CHECKS| KEYS$|\bE TO\b|\bE:|SPACE/.test(s));
const R=[];const log=(k,v)=>R.push(k.padEnd(28)+' '+(typeof v==='string'?v:JSON.stringify(v)));
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.set.ctl=0;enterHub()});await sl(1500);await tap('DOWN');
log('hub',await st());let t=await grab(800);log('hub texts',t.filter(s=>s.length>1&&!/^\d+$/.test(s)).slice(0,14));log('  kbd',bad(t));
await tap('START');log('START',await st());await tap('DOWN');await tap('DOWN');log('Dpad sel',(await st()).sel);t=await grab();log('  menu kbd',bad(t));await tap('B');log('B',await st());
await tap('BACK');log('BACK btn',await st());await tap('B');
// station on the ice: stand near first STN
const stn=await p.evaluate(()=>{const s=STN[0],y=GM.P[0];y.land=0;y.x=s.x+2;y.z=s.z;y.vx=y.vz=0;return s.n||s.id});await sl(400);t=await grab();log('at station '+stn,t.filter(s=>/\bA\b|PRESS|K\b/.test(s)));log('  kbd',bad(t));
await tap('A');log('A at station',await st());t=await grab();log('  kbd',bad(t));await tap('B');await sl(200);log('B',await st());
// walk onto shore at fish spot
await p.evaluate(()=>{const y=GM.P[0];y.land=1;y.x=-212;y.z=206;y.vx=y.vz=0});await sl(500);t=await grab();log('fish spot',t.filter(s=>/FISH|\bA\b|PRESS/.test(s)));log('  kbd',bad(t));
await tap('A');log('A fish spot',await st());t=await grab();log('  bucket kbd',bad(t));
const fr=await p.evaluate(()=>{const R=rowsOf(MENUS[MENUS.length-1]);return R.map(r=>r.t)});log('  bucket rows',fr);
await p.evaluate(()=>{const m=MENUS[MENUS.length-1];m.sel=rowsOf(m).findIndex(r=>/FISH|DROP|SIT/.test(r.t||''))});await tap('A');await sl(300);log('fishing?',await p.evaluate(()=>({on:FSH.on,ph:FSH.ph,m:MENUS.length})));
t=await grab();log('fishing texts',t.filter(s=>/REEL|STICK|PRESS|\bA\b|GET UP/.test(s)));log('  kbd',bad(t));
await p.waitForFunction(()=>FSH.ph==='bite',null,{timeout:12000}).catch(()=>{});await tap('A');log('A on bite',await p.evaluate(()=>FSH.ph));
t=await grab();log('reel texts',t.filter(s=>/REEL|PRESS|\bA\b/.test(s)));
await p.evaluate(()=>axes([0,1,0,0]));await sl(400);await p.evaluate(()=>axes([0,0,0,0]));await sl(300);log('LS stands up',await p.evaluate(()=>({on:FSH.on})));
// snowball with X, and talk to an NPC
await p.evaluate(()=>{const y=GM.P[0];y.x=-150;y.z=RZ+40;y.yaw=0;BJ.cd=0});await sl(300);await tap('X');log('X throws',await p.evaluate(()=>BJ.sb.length+' balls, life '+((S.life||{}).snowballs||0)));
t=await grab();log('shore hints',t.filter(s=>/THROW|TALK|\bA\b|\bX\b/.test(s)));log('  kbd',bad(t));
const np=await p.evaluate(()=>{const B=BANK[0];const q=bankPos(B);const y=GM.P[0];y.x=q.x+6;y.z=q.z;y.vx=y.vz=0;return B.n||B.id});await sl(500);t=await grab();log('near '+np,t.filter(s=>/\bA\b|TALK|PRESS/.test(s)));
await tap('A');await sl(300);log('A talk',await p.evaluate(()=>({m:MENUS.map(m=>m.title),talk:!!(typeof TALK!=='undefined'&&TALK)})));t=await grab();log('  talk kbd',bad(t));log('  talk txt',t.filter(s=>/· A|PRESS/.test(s)));
await tap('B');await tap('B');
// emotes via Y? and the crib
await p.screenshot({path:OUT+'/xhub.png'});
for(const r of R)console.log(r);console.log(errs.join('\n')||'no errors');await b.close()})();
