const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await (await b.newContext({viewport:{width:420,height:420}})).newPage();p.on('pageerror',e=>console.log('PE '+e.message));
await p.goto(GAME+'');await p.waitForTimeout(900);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');closeAll();startGame({mode:'s3',tier:0,mates:['erin','june'],bet:0,boost:-1})});
await p.waitForFunction(()=>GM.phase==='live',null,{timeout:20000});
console.log(await p.evaluate(()=>{const g=GM.G[0],Sx=ANIM.get(g.id),f=gkF(g);f.st='skate';const out=[];for(const [gd,t] of[[80,1],[300,10],[300,10.9],[300,12.9],[300,18.9]]){f.gd=gd;Sx.seed=0;Sx.t=t;const P=hockeyPose(f,Sx);out.push(gd+'@'+t+' lk '+P.lk.toFixed(2)+' rk '+P.rk.toFixed(2)+' lhz '+P.lhz.toFixed(2)+' rhz '+P.rhz.toFixed(2)+' hy '+P.hy.toFixed(2))}return out.join('\n')}));await b.close()})();
