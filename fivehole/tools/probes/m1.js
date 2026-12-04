const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const p=await (await b.newContext({viewport:{width:844,height:390}})).newPage();p.on('pageerror',e=>errs.push('PE '+e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto(GAME+'');await p.waitForTimeout(600);await p.keyboard.press('Enter');await p.waitForTimeout(300);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.life.games=3;__fh.start({mode:'fs',tier:2});__fh.step(240);
 window.T=(seq,opt)=>{opt=opt||{};const G=__fh.GM,y=G.P[G.you],pk=G.puck,IN=__fh.IN;G.phase='live';y.x=opt.x||0;y.z=opt.z||0;y.vx=opt.vx||40;y.vz=0;y.yaw=1.5708;y.st='skate';y.cdM=0;y.cdD=0;y.lax=0;y.mvT=-9;y.stam=100;pk.own=y;pk.gown=null;pk.y=0;
  IN.rx=0;IN.ry=0;__fh.step(12);const sts=[];const sog0=y.stats.sog;let laxMax=0,reach=0,pkyMax=0;
  for(const [rx,ry,n] of seq){for(let i=0;i<n;i++){IN.rx=rx;IN.ry=ry;IN.mx=opt.mx||0;IN.my=0;__fh.step(1);if(sts[sts.length-1]!==y.st)sts.push(y.st);laxMax=Math.max(laxMax,y.lax);if(y.reach)reach=y.reach;pkyMax=Math.max(pkyMax,pk.y)}}
  IN.rx=0;IN.ry=0;for(let i=0;i<20;i++){__fh.step(1);if(sts[sts.length-1]!==y.st)sts.push(y.st)}
  return JSON.stringify({sts:sts.join('>'),own:pk.own===y,sog:y.stats.sog-sog0,lax:+laxMax.toFixed(2),reach,pky:+pkyMax.toFixed(1),laxS:!!pk.laxS,offMv:!!pk.offMv})}});
const run=async(n,seq,o)=>console.log(n.padEnd(12),await p.evaluate(([s,o])=>T(s,o),[seq,o||{}]));
await run('deke L',[[-1,0,8]]);
await run('toe L,D',[[-1,0,5],[0,1,10]]);
await run('btl L,R',[[-1,0,5],[0,0,2],[1,0,8]]);
await run('spin L,D,R',[[-1,0,5],[0,1,5],[1,0,8]]);
await run('lax L,U,R',[[-1,0,5],[0,-1,5],[1,0,8]]);
await run('lax+throw',[[-1,0,5],[0,-1,5],[1,0,8],[0,0,12],[0,-1,6]],{x:110,z:30});
await run('reach hold',[[-1,0,40]]);
await run('deke+shot',[[1,0,5],[0,-1,16]],{x:60});
await run('toe+shot',[[1,0,5],[0,1,6],[0,0,8],[0,-1,6]],{x:60});
await run('wrist U',[[0,-1,6]],{x:60});
await run('slap D,U',[[0,1,30],[0,-1,6]],{x:60});
await run('fake D',[[0,1,30]],{x:60});
console.log(errs.join('\n')||'no errors');await b.close()})();
