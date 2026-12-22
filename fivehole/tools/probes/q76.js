/* v0.76: the puck never jumps across a body, a move carries the whole man, it stays where it finished, and a puck on its edge falls down in the end */
const {chromium}=require('playwright');const P=require('path');const GAME=process.env.GAME||'file://'+P.resolve(__dirname,'../../index.html');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:320,height:200}});const errs=[];p.on('pageerror',e=>errs.push(e.message));let ok=1;const chk=(n,c,x)=>{console.log((c?'OK  ':'BAD ')+n+(x!==undefined?' '+JSON.stringify(x):''));if(!c)ok=0};
await p.goto(GAME);await p.waitForFunction(()=>window.__fh&&__fh.pick);await p.waitForTimeout(400);
const r=await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');closeAll();S.life={games:1};requestAnimationFrame=()=>0;sfx=function(){};startGame({mode:'s3',tier:0,mates:['erin','marcus'],bet:0,boost:-1});let g=0;while(GM.phase!=='live'&&g++<900)matchStep(DT);const G=GM,y=G.P[G.you],pk=G.puck,ai=aiStep,li=localInput;aiStep=function(q){q.in.mx=q.in.mz=0};localInput=function(q){q.in.mx=tdir(q.team);q.in.mz=0};
 const o={mv:{}},d=tdir(y.team);const set=()=>{G.phase='live';G.clock=999;for(const q of G.P)if(q!==y){q.box=999;q.x=0;q.z=-300}Object.assign(y,{x:-d*110,z:0,vx:d*60,vz:0,yaw:d*Math.PI/2,st:'skate',t:0,sh:0,cs:0,cdM:0,cdD:0,stam:100});Object.assign(pk,{own:y,gown:null,x:y.x+d*8,z:4,y:0,vx:0,vz:0,vy:0});for(let i=0;i<40;i++)matchStep(DT)};
 const loc=()=>{const f=[Math.sin(y.yaw),Math.cos(y.yaw)],dx=pk.x-y.x,dz=pk.z-y.z;return[dx*f[0]+dz*f[1],dx*f[1]-dz*f[0]]};
 for(const k of['deke','toe','btl','spin'])for(const sd of[1,-1]){set();const z0=y.z,f=fwd(y);if(k==='deke'){y.st='deke';y.t=0;y.dk=sd;y.mvFree=0}else startMove(y,k,sd);let mx=0,a=loc(),own=1,vm=0;const n=Math.ceil((MV[k].dur+.5)/DT);let end=0;for(let i=0;i<n;i++){matchStep(DT);const c=loc();mx=Math.max(mx,Math.hypot(c[0]-a[0],c[1]-a[1])/DT);a=c;if(pk.own!==y)own=0;if(y.st==='skate'&&!end)end=c[1]}
  o.mv[k+(sd>0?'+':'-')]=[Math.round(mx),+(-(y.z-z0)*f[0]*sd).toFixed(1),+end.toFixed(1),+a[1].toFixed(1),own,y.st]}
 /* on edge: thrown hard at the boards, over and over; how often, how long, and always flat again */
 let up=0,worst=0,flat=1;for(let i=0;i<60;i++){for(const q of G.P){q.box=999;q.z=-300}Object.assign(pk,{own:null,gown:null,x:-60+i*2,z:60,y:0,vx:20,vz:170,vy:0,ed:0,to:null,noT:G.t+99});let t=0,was=0;for(let j=0;j<300;j++){G.phase='live';for(const g of G.G)if(g)g.x=999*sgn(g.x);stepPuck(DT);G.t+=DT;if(pk.ed>0){was=1;t+=DT}}if(was)up++;worst=Math.max(worst,t);if(pk.ed>0)flat=0;if(!isFinite(pk.x+pk.z))flat=0}
 pk.ed=1;pk.own=null;loose(0,0,y,y);o.pk={up,worst:+worst.toFixed(2),flat,rel:pk.ed};
 /* a whole game of it, everybody dekeing, nothing breaks */
 aiStep=ai;localInput=li;startGame({mode:'s3',tier:2,mates:['erin','marcus'],bet:0,boost:-1});for(const q of GM.P)q.human=null;let jm=0,n=0,mvs=0,pc=null,po=null;for(let i=0;i<60*70&&GM.phase!=='over';i++){matchStep(DT);GM.ev.length=0;const w=GM.puck.own;if(w&&w===po&&GM.phase==='live'){if(MSH[w.st])mvs++;const c=[GM.puck.x-w.x,GM.puck.z-w.z],v=Math.hypot(c[0]-pc[0],c[1]-pc[1]);if(v>5)jm++;n++;pc=c}else if(w)pc=[GM.puck.x-w.x,GM.puck.z-w.z];po=w}
 o.game={jumps:jm,held:n,moveFrames:mvs,errs:(S.errs||[]).length,ok:GM.P.every(q=>isFinite(q.x+q.z))};return o});
const M=r.mv,V=Object.entries(M);chk('the puck never moves faster than hands across a body',V.every(([k,v])=>v[0]<(k.startsWith('spin')?190:175)),V.map(([k,v])=>k+' '+v[0]));
chk('each move carries the man 6 to 16 sideways',V.every(([,v])=>Math.abs(v[1])>=5&&Math.abs(v[1])<=16),V.map(([k,v])=>k+' '+v[1]));
chk('a toe drag goes one way with the puck and the man',M['toe+'][1]<0&&M['toe-'][1]<0&&M['deke+'][1]>0&&M['deke-'][1]>0);
chk('and the puck is still on that side half a second on',M['toe+'][2]<0&&M['toe+'][3]<2.5&&M['btl+'][2]<0,[M['toe+'],M['toe-'],M['btl+']]);
chk('he keeps it, and he is skating again',V.every(([,v])=>v[4]&&v[5]==='skate'));
chk('hard off the boards some stand on edge, not all, and they all fall flat',r.pk.up>8&&r.pk.up<52&&r.pk.flat&&r.pk.worst<3&&r.pk.rel===0,r.pk);
chk('a game of it',r.game.ok&&!r.game.errs&&r.game.moveFrames>20&&r.game.jumps<=r.game.held*.004,r.game);
console.log(errs.join('\n')||'no errors');console.log(ok&&!errs.length?'PASS':'FAIL');await b.close()})();
