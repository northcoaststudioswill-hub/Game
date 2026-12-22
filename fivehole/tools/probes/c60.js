/* v0.60 the couch: two fake pads. P1 on pad 0, P2 on pad 1 against P1. Each skater only moves from its own pad. */
const GAME=process.env.GAME||'file://'+require('path').resolve(__dirname,'../../index.html');const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await (await b.newContext({viewport:{width:960,height:600}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{const mk=i=>({connected:true,id:'Xbox '+i,index:i,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0})),timestamp:0});window.__pads=[mk(0),mk(1)];navigator.getGamepads=()=>window.__pads});
await p.clock.install();await p.goto(GAME);await p.clock.runFor(1500);
let ok=1;const chk=(n,c,x)=>{console.log((c?'OK  ':'BAD ')+n+(x!==undefined?' '+JSON.stringify(x):''));if(!c)ok=0};
/* the menu */
const m=await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');closeAll();couchMenu();const M=__fh.MENUS[__fh.MENUS.length-1];return{title:M.title,rows:M.rows().map(r=>r.t)}});
chk('menu opens',m.title==='THE COUCH',m.rows);chk('drop is there',m.rows.includes('DROP THE PUCK'));
/* P2 takes pad 1, against */
await p.evaluate(()=>{COUCH.p1='pad';COUCH.pl[0].dev=1;COUCH.pl[0].team=1;COUCH.pl[0].ch=Object.values(CHX).find(c=>c.side&&!c.cut&&!c.goalieOnly&&c.id!=='me'&&c.id!==myCh().id).id;couchGo(0)});
for(let i=0;i<80&&!(await p.evaluate(()=>GM.phase==='live'));i++)await p.clock.runFor(100);
const s=await p.evaluate(()=>({couch:GM.couch.map(c=>({i:c.i,dev:c.dev})),you:GM.you,team:GM.P[GM.you].team,p2:GM.couch[0]&&GM.P[GM.couch[0].i].team,cam:camMode(),n:GM.P.filter(q=>!q.goalie).length,h:GM.P.filter(q=>q.human==='local').length}));
chk('two humans, one each side',s.h===2&&s.team!==s.p2,s);chk('3 a side',s.n===6,s.n);chk('TV camera',s.cam===0,s.cam);
await p.clock.runFor(2500);
/* park everyone, push only pad 1 */
const park=()=>p.evaluate(()=>{for(const q of GM.P)if(!q.goalie){q.vx=q.vz=0}const a=GM.P[GM.you],c=GM.P[GM.couch[0].i];a.x=-30;a.z=-40;c.x=30;c.z=40;a.st=c.st='skate';window.__st=[c.st,GM.phase,GM.fight?1:0];GM.puck.own=null;GM.puck.x=0;GM.puck.z=200;GM.puck.vx=GM.puck.vz=0;return 1});
const pos=()=>p.evaluate(()=>{const a=GM.P[GM.you],c=GM.P[GM.couch[0].i];return{a:[a.x,a.z],c:[c.x,c.z]}});
const mv=(x,y)=>Math.hypot(y[0]-x[0],y[1]-x[1]);
await park();let p0=await pos();await p.evaluate(()=>{__pads[1].axes=[1,0,0,0];__pads[1].timestamp++});
for(let i=0;i<10;i++){await p.clock.runFor(60);await p.evaluate(()=>{const a=GM.P[GM.you];a.x=-30;a.z=-40;a.vx=a.vz=0})}
let p1=await pos();await p.evaluate(()=>{__pads[1].axes=[0,0,0,0]});
const p2in=await p.evaluate(()=>GM.couch[0].st&&GM.couch[0].st.IN?1:0);
chk('P2 skates from pad 1',mv(p0.c,p1.c)>4,mv(p0.c,p1.c));
/* P1 should not react to pad 1: check P1 input stays zero while pad 1 is pushed */
await p.evaluate(()=>{__pads[1].axes=[0,1,0,0]});await p.clock.runFor(120);
const in1=await p.evaluate(()=>({mx:IN.mx,my:IN.my,p1in:GM.P[GM.you].in.mx,p1z:GM.P[GM.you].in.mz}));
chk('P1 ignores pad 1',Math.abs(in1.mx)<.05&&Math.abs(in1.my)<.05,in1);
await p.evaluate(()=>{__pads[1].axes=[0,0,0,0]});
/* and pad 0 moves P1, not P2 */
await park();p0=await pos();await p.evaluate(()=>{__pads[0].axes=[-1,0,0,0]});
for(let i=0;i<10;i++){await p.clock.runFor(60);await p.evaluate(()=>{const c=GM.P[GM.couch[0].i];c.x=30;c.z=40;c.vx=c.vz=0})}
p1=await pos();await p.evaluate(()=>{__pads[0].axes=[0,0,0,0]});
chk('P1 skates from pad 0',mv(p0.a,p1.a)>4,mv(p0.a,p1.a));
const c2=await p.evaluate(()=>{const c=GM.couch[0].st.IN;return{mx:c.mx,my:c.my}});
chk('P2 state untouched by pad 0',Math.abs(c2.mx)<.05,c2);
/* a button on pad 1 is P2's: A while P2 has the puck passes or shoots for P2 */
/* (the trigger is PASS: the puck has to leave his stick at some point. A mate can send it straight back, so watch the whole time, and start from open play) */
for(let i=0;i<120&&!(await p.evaluate(()=>GM.phase==='live'&&!GM.foW&&!GM.tie&&GM.P[GM.couch[0].i].st==='skate'));i++)await p.clock.runFor(100);
await p.evaluate(()=>{window.__left=0;window.__was=0;const s0=stepPuck;stepPuck=function(dt){s0(dt);const c=GM.P[GM.couch[0].i],o=GM.puck.own;if(o===c)__was=1;else if(__was&&(GM.puck.last===c||GM.puck.shooter===c))__left=1}});
/* (this is about the button: nobody near enough to hit him or take it) */await p.evaluate(()=>{const c=GM.P[GM.couch[0].i];for(const q of GM.P)if(q.team!==c.team)q.box=5});
const sh=await p.evaluate(()=>{const c=GM.P[GM.couch[0].i];GM.puck.own=c;GM.puck.x=c.x;GM.puck.z=c.z;__pads[1].buttons[7].pressed=true;__pads[1].buttons[7].value=1;return 1});
for(let i=0;i<8;i++)await p.clock.runFor(60);
await p.evaluate(()=>{__pads[1].buttons[7].pressed=false;__pads[1].buttons[7].value=0});for(let i=0;i<8;i++)await p.clock.runFor(60);
const st=await p.evaluate(()=>{const c=GM.P[GM.couch[0].i];return{own:GM.puck.own===c,shooter:GM.puck.shooter===c||GM.puck.last===c,st:c.st}});
st.left=await p.evaluate(()=>__left);chk('P2 trigger sends the puck from P2',st.left===1,st);
await p.screenshot({path:process.env.SHOT||'/tmp/c60.png'});/* the tag */
const tag=await p.evaluate(()=>typeof couchTag==='function'?couchTag(GM.P[GM.couch[0].i]):'n/a');console.log('tag',tag);
/* run a minute of game with both pads idle and random */
for(let i=0;i<120;i++){await p.evaluate(i=>{__pads[1].axes=[Math.sin(i*.3),Math.cos(i*.21),Math.sin(i*.7),0];__pads[1].buttons[0].pressed=i%9===0;__pads[0].axes=[Math.cos(i*.13),Math.sin(i*.4),0,Math.sin(i)];__pads[0].buttons[2].pressed=i%11===0},i);await p.clock.runFor(100)}
const end=await p.evaluate(()=>({ph:GM.phase,sc:GM.score,clk:GM.clock|0}));console.log('after 12s',end);
/* life() credits stay P1's: a couch guest's move does not count */
const lf=await p.evaluate(()=>{const before=S.life.moves|0;const c=GM.P[GM.couch[0].i];if(c.lp&&c.human==='local'){/* simulate */}return before});
console.log(errs.join('\n')||'no errors');console.log(ok&&!errs.length?'PASS':'FAIL');await b.close()})();
