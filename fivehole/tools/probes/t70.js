/* v0.70 three-on-three tactics: man to man off the puck, and the game stays alive under offside (shots, time in the attacking ends) */
const {chromium}=require('playwright');const P=require('path');const GAME=process.env.GAME||'file://'+P.resolve(__dirname,'../../index.html');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:320,height:200}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.clock.install();await p.goto(GAME);await p.clock.runFor(1200);let ok=1;const chk=(n,c,x)=>{console.log((c?'OK  ':'BAD ')+n+(x!==undefined?' '+JSON.stringify(x):''));if(!c)ok=0};
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');closeAll();S.life.games=1;/* (offside is off in your first game) */startGame({mode:'s3',tier:2,mates:['erin','june'],bet:0,boost:-1})});
for(let i=0;i<60&&!(await p.evaluate(()=>GM.phase==='live'));i++)await p.clock.runFor(250);
/* man to man: with their carrier out high, our two off the puck each take one of their other two, goal-side */
const r=await p.evaluate(()=>{const G=GM,T=G.P.filter(q=>q.team===0),O=G.P.filter(q=>q.team===1),d=tdir(0),gxo=-d*GX;
 O[0].x=gxo+d*90;O[0].z=0;O[1].x=gxo+d*40;O[1].z=30;O[2].x=gxo+d*60;O[2].z=-35;T[0].x=gxo+d*80;T[0].z=0;T[1].x=gxo+d*30;T[1].z=10;T[2].x=gxo+d*55;T[2].z=-10;
 const mine=T.slice().sort((a,b)=>dist(a,O[0])-dist(b,O[0])),out=[];for(const t of mine.slice(1)){const A={};const okk=manMark(t,A,d,O[0],mine,O);const m=G.P[A.mk];out.push({ok:okk,man:m?O.indexOf(m):-1,goalSide:m?Math.hypot(A.tx-gxo,A.tz)<Math.hypot(m.x-gxo,m.z):false,near:m?Math.hypot(A.tx-m.x,A.tz-m.z):99})}return out});
chk('two markers, two different men',r.length===2&&r[0].ok&&r[1].ok&&r[0].man!==r[1].man&&r[0].man>0&&r[1].man>0,r.map(x=>x.man));chk('goal-side and close',r.every(x=>x.goalSide&&x.near<22),r.map(x=>+x.near.toFixed(1)));
/* a game between computer teams still has hockey in it */
/* shots come in bunches: a minute of play says nothing (2.5 to 9). Fifteen minutes of live play, stepped by hand, without drawing it */
const c=await p.evaluate(()=>{requestAnimationFrame=()=>0;sfx=function(){};const c={n:0,zone:0,g:0,sog:0},t0=performance.now();while(c.n<15*3600&&performance.now()-t0<70000){startGame({mode:'s3',tier:2,mates:['erin','june'],bet:0,boost:-1});for(const q of GM.P)q.human=null;let k=0;while(GM.phase!=='over'&&k++<36000&&c.n<15*3600){matchStep(DT);GM.ev.length=0;if(GM.phase!=='live')continue;c.n++;if(Math.abs(GM.puck.x)>BLX)c.zone++}c.sog+=GM.P.reduce((s,q)=>s+q.stats.sog,0);c.g+=GM.score[0]+GM.score[1]}return c}),m=c.n/3600;chk('long enough to judge',m>5,+m.toFixed(1));
chk('shots keep coming',c.sog/m>4,[+(c.sog/m).toFixed(1),'per min']);chk('the puck lives in the attacking ends',100*c.zone/c.n>40,+(100*c.zone/c.n).toFixed(0));
chk('no caught frame errors',await p.evaluate(()=>(S.errs||[]).length===0));
console.log(errs.join('\n')||'no errors');console.log(ok&&!errs.length?'PASS':'FAIL');await b.close()})();
