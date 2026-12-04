const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const p=await (await b.newContext({viewport:{width:844,height:390}})).newPage();p.on('pageerror',e=>errs.push('PE '+e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto(GAME+'');await p.waitForTimeout(600);await p.keyboard.press('Enter');await p.waitForTimeout(300);
const out=await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.life.games=3;
 const B=[],C=[];const oB=window.callB,oC=window.call;window.callB=(k,o)=>{B.push(k);return oB(k,o)};window.call=(a,b2,c,g)=>{C.push(a);return oC(a,b2,c,g)};
 const R={};const fresh=()=>{__fh.start({mode:'s3',tier:1,mates:['erin','june']});__fh.step(200);const G=__fh.GM;G.phase='live';return G};
 // 1 tips: teammate in the slot, a point shot going by him
 let G=fresh(),tips=0,tipG=0,shots=0;
 for(let k=0;k<40;k++){G=__fh.GM;if(G.phase==='over')G=fresh();G.phase='live';const d=tdir(0),y=G.P[G.you],m=G.P.find(q=>q.team===0&&q!==y),pk=G.puck;
  for(const q of G.P){if(q.team===1){q.x=-d*100;q.z=60}q.st='skate';q.box=0;q.vx=q.vz=0}
  y.x=d*60;y.z=-30;m.x=d*(GX-28);m.z=0;m.yaw=d>0?1.57:-1.57;pk.own=null;pk.gown=null;pk.to=null;pk.x=m.x-d*12;pk.z=m.z+2;pk.y=0;pk.vy=0;const a=Math.atan2(d*GX-pk.x,0-pk.z);pk.vx=d*330;pk.vz=-4;
  pk.hot=true;pk.tip=0;pk.shooter=y;pk.last=y;pk.lastTeam=0;pk.tested=false;pk.noPick=null;pk.rebT=-9;y.from=null;shots++;const t0=m.stats.tip,g0=G.score[0];
  for(let i=0;i<60&&G.phase==='live';i++)__fh.step(1);if(m.stats.tip>t0)tips++;if(G.score[0]>g0&&m.stats.tip>t0)tipG++;for(let i=0;i<400&&G.phase!=='live'&&G.phase!=='over';i++)__fh.step(1)}
 R.tip={shots,tips,tipG,booth:B.filter(x=>x==='tip').length};
 // 2 blocks: an opponent in the lane
 G=fresh();let blk=0,blkSt=0;
 for(let k=0;k<20;k++){G=__fh.GM;G.phase='live';const d=tdir(0),y=G.P[G.you],o=G.P.find(q=>q.team===1),pk=G.puck;for(const q of G.P){q.box=0;q.st='skate';q.vx=q.vz=0;if(q.team===1&&q!==o){q.x=-d*100;q.z=60}}
  y.x=d*40;y.z=0;o.x=d*70;o.z=0;pk.own=null;pk.gown=null;pk.x=d*52;pk.z=0;pk.y=0;pk.vx=d*320;pk.vz=0;pk.hot=true;pk.shooter=y;pk.last=y;pk.lastTeam=0;pk.tested=false;pk.noPick=null;pk.to=null;
  const b0=o.stats.blk;let sawB=false;for(let i=0;i<20;i++){__fh.step(1);if(o.st==='block')sawB=true}if(o.stats.blk>b0)blk++;if(sawB)blkSt++;for(let i=0;i<60;i++)__fh.step(1)}
 R.blk={tries:20,blk,blkSt,booth:B.filter(x=>x==='blk').length};
 // 3 power play: box an opponent, score, he comes out
 G=fresh();{const y=G.P[G.you],o=G.P.find(q=>q.team===1);o.box=15;o.st='box';ppStart(o);R.pp={pp:JSON.stringify(ppOf(0)),pp1:ppOf(1),call:C.includes('POWER PLAY')};
  const d=tdir(0),pk=G.puck;pk.own=null;pk.gown=null;pk.x=d*(GX-3);pk.z=0;pk.vx=d*200;pk.vz=0;pk.hot=true;pk.shooter=y;pk.last=y;pk.lastTeam=0;pk.tested=true;pk.tip=0;pk.rebT=-9;G.brk=null;
  const s0=G.score[0];for(let i=0;i<30;i++)__fh.step(1);R.pp.scored=G.score[0]>s0;R.pp.ppg=y.stats.ppg;R.pp.boxAfter=+o.box.toFixed(2);for(let i=0;i<30;i++)__fh.step(1);R.pp.stAfter=o.st;R.pp.booth=B.includes('ppg')}
 // 4 breakaway: carrier alone past centre
 G=fresh();{const d=tdir(0),y=G.P[G.you],pk=G.puck,g=G.G[1];for(const q of G.P){q.box=0;q.st='skate';if(q!==y){q.x=-d*60;q.z=q.team?50:-50;q.vx=q.vz=0}}
  y.x=d*20;y.z=0;y.vx=d*30;y.vz=0;pk.own=y;pk.gown=null;const IN=__fh.IN;IN.mx=d;IN.my=0;
  let maxOut=0;for(let i=0;i<40;i++){__fh.step(1);for(const q of G.P)if(q!==y){q.x=-d*60;q.vx=q.vz=0}maxOut=Math.max(maxOut,g.out||0)}
  R.brk={brk:!!G.brk,call:C.includes('BREAKAWAY!'),gOut:+maxOut.toFixed(1),gx:+g.x.toFixed(1),home:+(-tdir(1)*(GX-5)).toFixed(1)};IN.mx=0;
  // bury it
  y.x=d*(GX-30);y.z=0;pk.own=null;pk.x=d*(GX-6);pk.z=0;pk.vx=d*260;pk.vz=0;pk.hot=true;pk.shooter=y;pk.lastTeam=0;pk.tested=true;pk.tip=0;pk.rebT=-9;const s0=G.score[0];for(let i=0;i<20;i++)__fh.step(1);R.brk.goal=G.score[0]>s0;R.brk.brkg=y.stats.brkg;R.brk.cleared=G.brk===null;
  for(let i=0;i<400&&G.phase!=='live';i++)__fh.step(1);for(let i=0;i<80;i++)__fh.step(1);R.brk.gBack=+(g.out||0).toFixed(2)}
 // 5 rebound kind
 G=fresh();{const d=tdir(0),y=G.P[G.you],pk=G.puck;pk.own=null;pk.gown=null;pk.x=d*(GX-3);pk.z=0;pk.vx=d*200;pk.vz=0;pk.hot=true;pk.shooter=y;pk.lastTeam=0;pk.tested=true;pk.tip=0;pk.rebT=G.t-.5;G.brk=null;const r0=y.stats.rebg;for(let i=0;i<20;i++)__fh.step(1);R.reb={rebg:y.stats.rebg-r0,booth:B.includes('reb')}}
 // 6 game point / next goal wins
 G=fresh();C.length=0;B.length=0;G.score=[G.to-1,0];afterGoal();R.gp={call:C.includes('GAME POINT'),to:G.to};G.score=[G.to-1,G.to-1];afterGoal();R.ngw={ngw:B.includes('ngw')||'(50% roll, booth may be busy)',winner:winner()};
 return JSON.stringify(R,null,1)});
console.log(out);
// HUD with a power play on, screenshot
await p.evaluate(()=>{__fh.start({mode:'s3',tier:1,mates:['erin','june']});__fh.step(200);const G=__fh.GM;G.phase='live';const o=G.P.find(q=>q.team===1);o.box=12.4;o.st='box';__fh.step(2)});
await p.waitForTimeout(300);await p.screenshot({path:OUT+'/pp_hud.png'});
await p.evaluate(()=>{const G=__fh.GM;const o=G.P.find(q=>q.team===1),y=G.P[G.you],d=tdir(0);o.box=0;o.st='skate';o.x=y.x+d*16;o.z=y.z;y.yaw=d>0?1.57:-1.57;o.st='block';o.t=.25});await p.waitForTimeout(250);await p.screenshot({path:OUT+'/block.png'});
console.log(errs.join('\n')||'no errors');await b.close()})();
