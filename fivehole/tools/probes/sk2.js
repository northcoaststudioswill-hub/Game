const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
// an auto-played game, rendered frame by frame on a fake clock: how often each new skating move shows up, and that no pose value goes bad
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const p=await (await b.newContext({viewport:{width:480,height:270}})).newPage();p.on('pageerror',e=>errs.push('PE '+e.message));
await p.clock.install();await p.goto(GAME);await p.clock.runFor(1500);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');closeAll();startGame({mode:'s3',tier:0,mates:['erin','june'],bet:0,boost:-1})});
for(let i=0;i<80&&!(await p.evaluate(()=>GM.phase==='live'));i++)await p.clock.runFor(250);
await p.evaluate(()=>{__fh.auto();window.__k={mohawk:0,open:0,hstop:0,bstop:0,backF:0,latF:0,spotF:0,frames:0,bad:0};window.__seen={}});
const SECS=+(process.argv[2]||90);
for(let s=0;s<SECS*4;s++){await p.clock.runFor(250);await p.evaluate(()=>{const K=__k;K.frames++;for(const q of GM.P){const S=ANIM.get(q.id);if(!S)continue;const z=__seen[q.id]||(__seen[q.id]={});
  if(S.pvT!==undefined&&S.pvT!==z.pv){z.pv=S.pvT;S.pvK<0?K.mohawk++:K.open++}
  if(S.stopT>0&&!z.st){S.stopB?K.bstop++:K.hstop++}z.st=S.stopT>0;
  const c=S.cur,y=S.yaw||0,vf=(q.vx||0)*Math.sin(y)+(q.vz||0)*Math.cos(y),vs=(q.vx||0)*Math.cos(y)-(q.vz||0)*Math.sin(y),sp=Math.hypot(q.vx||0,q.vz||0);
  if(vf<-10&&sp>10)K.backF++;if(sp>10&&Math.abs(vs)>Math.abs(vf)*1.4)K.latF++;if(Math.abs(S.yr||0)>2.2&&sp<9)K.spotF++;
  for(const k in c)if(!isFinite(c[k]))K.bad++}})}
console.log(JSON.stringify(await p.evaluate(()=>({k:__k,score:GM.score,phase:GM.phase}))));console.log(errs.join('\n')||'no errors');await b.close()})();
