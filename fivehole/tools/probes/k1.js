const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const p=await (await b.newContext({viewport:{width:844,height:390}})).newPage();p.on('pageerror',e=>errs.push('PE '+e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto(GAME+'');await p.waitForTimeout(600);await p.keyboard.press('Enter');await p.waitForTimeout(300);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.life.games=3;__fh.start({mode:'fs',tier:2});__fh.step(240);
 window.T=(seq,opt)=>{opt=opt||{};const G=__fh.GM,y=G.P[G.you],pk=G.puck,IN=__fh.IN;G.phase='live';y.x=0;y.z=0;y.vx=40;y.vz=0;y.yaw=1.5708;y.st='skate';y.cdM=0;y.cdD=0;y.lax=0;y.mvT=-9;y.stam=100;y.sh=0;y.dgT=0;pk.own=y;pk.gown=null;pk.y=0;
  IN.rx=0;IN.ry=0;IN.cur.sp=!!opt.mod;IN.touch=!!opt.touch;__fh.step(12);if(opt.tap){IN.pr.sp=true;__fh.step(1);IN.pr.sp=false;__fh.step(opt.tap)}
  const sts=[];const sog0=y.stats.sog;let shMax=-9,shMin=9,dg=0,lax=0,chgMax=0,acc=0,vmax=0;
  for(const [rx,ry,n] of seq){for(let i=0;i<n;i++){IN.rx=rx;IN.ry=ry;__fh.step(1);if(sts[sts.length-1]!==y.st)sts.push(y.st);shMax=Math.max(shMax,y.sh||0);shMin=Math.min(shMin,y.sh||0);if(y.dgT>0)dg=1;lax=Math.max(lax,y.lax);chgMax=Math.max(chgMax,y.chg||0);if(pk.hot)vmax=Math.max(vmax,Math.hypot(pk.vx,pk.vz))}}
  IN.rx=0;IN.ry=0;IN.cur.sp=false;for(let i=0;i<20;i++){__fh.step(1);if(sts[sts.length-1]!==y.st)sts.push(y.st)}
  const lat=(()=>{return 0})();
  return JSON.stringify({sts:sts.join('>'),own:pk.own===y,sog:y.stats.sog-sog0,sh:[+shMin.toFixed(2),+shMax.toFixed(2)],dangle:dg,lax:+lax.toFixed(1),chg:+chgMax.toFixed(2),v:Math.round(vmax)})}});
const run=async(n,seq,o)=>console.log(n.padEnd(14),await p.evaluate(([s,o])=>T(s,o),[seq,o||{}]));
await run('hold L',[[-1,0,30]]);
await run('hold R',[[1,0,30]]);
await run('slow swing',[[-1,0,20],[1,0,20]]);
await run('fast dangle',[[-1,0,4],[1,0,4],[-1,0,4],[1,0,4]]);
await run('snap U',[[0,-1,6]]);
await run('snap from L',[[-1,0,10],[0,-1,6]]);
await run('wrist D,R,U',[[0,1,10],[1,0,5],[0,-1,6]]);
await run('wrist D,L,U',[[0,1,10],[-.8,.3,5],[-.3,-.9,3],[0,-1,6]]);
await run('slap D,U short',[[0,1,10],[0,-1,6]]);
await run('slap D,U long',[[0,1,40],[0,-1,6]]);
await run('slap via ctr',[[0,1,30],[0,0,1],[0,-1,6]]);
await run('fake D,let go',[[0,1,12],[0,0,20]]);
await run('mod deke L',[[-1,0,8]],{mod:1});
await run('mod toe',[[-1,0,5],[0,1,10]],{mod:1});
await run('mod btl',[[-1,0,5],[0,0,2],[1,0,8]],{mod:1});
await run('mod spin',[[-1,0,5],[0,1,5],[1,0,8]],{mod:1});
await run('mod lax',[[-1,0,5],[0,-1,5],[1,0,8]],{mod:1});
await run('tap+toe',[[-1,0,5],[0,1,10]],{touch:1,tap:20});
await run('tap late',[[-1,0,5],[0,1,10]],{touch:1,tap:80});
await run('no mod L,D',[[-1,0,5],[0,1,10]]);
console.log(errs.join('\n')||'no errors');await b.close()})();
