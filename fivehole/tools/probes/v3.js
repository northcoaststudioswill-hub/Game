const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await (await b.newContext({viewport:{width:844,height:390}})).newPage();p.on('pageerror',e=>console.log('PE',e.message));
await p.goto(GAME+'');await p.waitForTimeout(600);await p.keyboard.press('Enter');await p.waitForTimeout(300);
console.log(await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.start({mode:'fs',tier:2});const G=__fh.GM;__fh.step(240);G.phase='live';const y=G.P[G.you];const d=tdir(y.team);y.x=60*d;y.z=0;y.vx=y.vz=0;y.yaw=d*1.5708;y.st='skate';G.puck.own=y;shoot(y,1);
 const tr=[];for(let i=0;i<30;i++){__fh.step(1);if(i%3==0)tr.push([Math.round(G.puck.x),Math.round(G.puck.z),G.puck.own&&'own',G.phase].join(','))}return d+' '+tr.join(' | ')}));
await b.close()})();
