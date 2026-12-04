const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
// desktop + virtual Xbox pad: every screen's text and menu navigation
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const p=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();p.on('pageerror',e=>errs.push('PE '+e.message));
await p.addInitScript(()=>{localStorage.clear();const gp={connected:true,id:'Xbox Wireless Controller',index:0,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[gp];
 window.__BT={A:0,B:1,X:2,Y:3,LB:4,RB:5,LT:6,RT:7,BACK:8,START:9,LS:10,RS:11,UP:12,DOWN:13,LEFT:14,RIGHT:15};
 window.press=(k,on)=>{const b=gp.buttons[__BT[k]];b.pressed=on;b.value=on?1:0};window.axes=(a)=>{gp.axes=a};
 window.__tx=new Set();const ft=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(t,...r){if(window.__rec)__tx.add(String(t));return ft.call(this,t,...r)}});
await p.goto(GAME+'');await p.waitForTimeout(1200);
const sl=ms=>p.waitForTimeout(ms),P=(k,on)=>p.evaluate(([k,on])=>press(k,on),[k,on]);
const tap=async(k)=>{await P(k,true);await sl(110);await P(k,false);await sl(160)};
const grab=async(ms=400)=>{await p.evaluate(()=>{__tx.clear();window.__rec=1});await sl(ms);return p.evaluate(()=>{window.__rec=0;return[...__tx]})};
const st=()=>p.evaluate(()=>({scr:SCR,menus:MENUS.map(m=>m.title||m.kind),sel:MENUS.length?MENUS[MENUS.length-1].sel:-1,dev:IN.dev}));
const bad=t=>t.filter(s=>/ARROW|WASD|SHIFT|ENTER OR|PRESS [JKLIE]\b|\bK PASSES|J POKES|L CHECKS| KEYS$/.test(s));
const R=[];const log=(k,v)=>R.push(k.padEnd(30)+' '+(typeof v==='string'?v:JSON.stringify(v)));
await tap('DOWN');let t=await grab();log('title after pad touch',st().then?await st():'');log('  title texts w/ PRESS',t.filter(s=>/PRESS|TAP/.test(s)));log('  keyboard words',bad(t));
await tap('A');await sl(600);log('A on title',await st());
// walk through whatever menus/picks come up by A until hub, up to 12 presses
for(let i=0;i<14;i++){const s=await st();if(s.scr==='hub'&&!s.menus.length)break;const tx=await grab(200);if(bad(tx).length)log('  kbd text @'+s.menus.join('/'),bad(tx));await tap('A');await sl(500)}
log('reached',await st());
// hub: menu with START, navigate, B back
await tap('START');await sl(300);let s0=await st();log('START in hub',s0);
await tap('DOWN');await tap('DOWN');log('D-pad down x2',(await st()).sel);
await p.evaluate(()=>axes([0,1,0,0]));await sl(200);await p.evaluate(()=>axes([0,0,0,0]));await sl(150);log('LS down',(await st()).sel);
t=await grab();log('  hub menu kbd words',bad(t));
await tap('B');await sl(250);log('B backs out',await st());
t=await grab(600);log('hub HUD pad texts',t.filter(s=>/\bA\b|PAD|STICK|PRESS/.test(s)).slice(0,8));log('  hub kbd words',bad(t));
// walk on the hub with left stick
const pos=()=>p.evaluate(()=>{const y=GM.P[0];return[y.x|0,y.z|0]});const p0=await pos();await p.evaluate(()=>axes([1,0,0,0]));await sl(700);await p.evaluate(()=>axes([0,0,0,0]));log('LS walks',[p0,await pos()]);
// shore: put me on land near an NPC
await p.evaluate(()=>{const y=GM.P[0];const n=(typeof SHORE!=='undefined'&&SHORE.npc&&SHORE.npc[0])||null;y.land=1;y.x=-120;y.z=RZ+30});await sl(400);
t=await grab(700);log('shore texts',t.filter(s=>/THROW|TALK|\bA\b|PRESS|X /.test(s)).slice(0,8));log('  shore kbd words',bad(t));
const sb=await p.evaluate(()=>typeof SBF!=='undefined'?JSON.stringify(Object.keys(SBF)):'-');await tap('X');await sl(300);log('X throw (balls in air)',await p.evaluate(()=>{try{return (SBF.balls||SBF.b||[]).length}catch(e){return 'n/a'}}));
// fishing
await p.evaluate(()=>{const y=GM.P[0];y.land=1;y.x=-212;y.z=203});await sl(300);t=await grab(500);log('fish spot texts',t.filter(s=>/FISH|PRESS|\bA\b/.test(s)).slice(0,6));
await tap('A');await sl(500);log('A at fish spot',await p.evaluate(()=>({ph:FSH.ph||FSH.phase,menus:MENUS.map(m=>m.title)})));
await p.evaluate(()=>{while(MENUS.length)MENUS.pop()});await tap('A');await sl(400);log('after A',await p.evaluate(()=>({ph:FSH.ph||FSH.phase,menus:MENUS.map(m=>m.title)})));
t=await grab(500);log('fishing texts',t.filter(s=>/REEL|STICK|PRESS|\bA\b/.test(s)).slice(0,6));log('  fishing kbd',bad(t));
await p.evaluate(()=>axes([0,1,0,0]));await sl(400);await p.evaluate(()=>axes([0,0,0,0]));await sl(300);log('LS gets up',await p.evaluate(()=>FSH.ph||FSH.phase));
// match
await p.evaluate(()=>{while(MENUS.length)MENUS.pop();__fh.S.set.ctl=0;startGame({mode:'s3',tier:0,mates:['erin','june'],bet:0,boost:-1});layout()});
await p.waitForFunction(()=>SCR==='match'&&GM.phase,null,{timeout:20000});await sl(300);
t=await grab(1500);log('faceoff texts',t.filter(s=>/DROP|STICK|PRESS/.test(s)).slice(0,6));log('  faceoff kbd',bad(t));
await p.waitForFunction(()=>GM.phase==='live',null,{timeout:20000});t=await grab(3000);log('live texts kbd',bad(t));log('  hint-ish',t.filter(s=>/STICK|RT|RB|LT|LB|PRESS/.test(s)).slice(0,6));
const ch=await p.evaluate(()=>typeof coachHint==='function'?coachHint.toString().length:0);
await tap('START');await sl(300);log('START pauses',await st());await tap('DOWN');log('pause D-pad',(await st()).sel);t=await grab();log('  pause kbd',bad(t));
// HOW TO PLAY from pause if present
const how=await p.evaluate(()=>{const m=MENUS[MENUS.length-1];const R=rowsOf(m);return R.findIndex(r=>/HOW|MOVES|CONTROLS/.test(r.t||''))});
if(how>=0){await p.evaluate(i=>{MENUS[MENUS.length-1].sel=i},how);await tap('A');await sl(300);log('controls menu',await st());t=await grab();log('  controls kbd',bad(t));log('  sample',t.filter(s=>/RT|RB|LT|LB|RS|LS/.test(s)).slice(0,5));await tap('B');await sl(200)}
await tap('B');await sl(300);log('B resumes',await st());
await p.screenshot({path:OUT+'/xui.png'});
// stick school text in pad mode
log('school lessons',await p.evaluate(()=>schoolLessons().filter(Boolean).map(l=>l.d).filter(d=>/ARROW|WASD|SHIFT|PRESS [JKL]\b/.test(d))));
log('coach hint sample',await p.evaluate(()=>{try{return coachHint()}catch(e){return 'n/a '+e.message}}));
for(const r of R)console.log(r);console.log(errs.join('\n')||'no errors');await b.close()})();
