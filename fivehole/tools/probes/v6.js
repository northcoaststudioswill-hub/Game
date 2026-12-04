const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const p=await (await b.newContext({viewport:{width:844,height:390}})).newPage();p.on('pageerror',e=>errs.push('PE '+e.message));
await p.goto(GAME+'');await p.waitForTimeout(600);await p.keyboard.press('Enter');await p.waitForTimeout(300);
console.log(await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');const out={};
 for(const lv of [0,4]){__fh.S.bd={silk:lv,pick:lv};__fh.start({mode:'s3',tier:2,mates:['erin','june'],bet:0,boost:-1});const G=__fh.GM;__fh.step(240);G.phase='live';const y=G.P[G.you];y.x=0;y.z=0;y.vx=40;y.st='skate';y.cdM=0;G.puck.own=y;startMove(y,'btl',1);out['silk'+lv]=y.cdM.toFixed(2);
  const c=G.P.find(q=>q.team!==y.team);let w=0;const N=300;for(let k=0;k<N;k++){G.puck.own=c;c.x=10;c.z=0;c.st='skate';c.vx=c.vz=0;c.yaw=-1.5708;y.x=4;y.z=0;y.yaw=1.5708;y.st='skate';y.cdP=0;y.in.sp=false;G.puck.x=c.x-6;G.puck.z=0;doPoke(y);if(G.puck.own!==c)w++}out['pick'+lv]=(w/N).toFixed(2)}
 return JSON.stringify(out)}));
console.log(errs.join('\n')||'no errors');await b.close()})();
