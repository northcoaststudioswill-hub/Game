const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const p=await (await b.newContext({viewport:{width:600,height:340}})).newPage();p.on('pageerror',e=>errs.push('PE '+e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto(GAME+'');await p.waitForTimeout(600);await p.keyboard.press('Enter');await p.waitForTimeout(300);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.life.games=3;__fh.start({mode:'fs',tier:3});__fh.step(240);__fh.GM.phase='live'});
const shots=[['deke',[[-1,0,10]]],['toe',[[-1,0,5],[0,1,10]]],['btl',[[-1,0,5],[0,0,2],[1,0,10]]],['spin',[[-1,0,5],[0,1,5],[1,0,12]]],['lax',[[-1,0,5],[0,-1,5],[1,0,8],[0,0,30]]],['reach',[[-1,0,40]]]];
for(const [n,seq] of shots){await p.evaluate(([seq])=>{const G=__fh.GM,y=G.P[G.you],pk=G.puck,IN=__fh.IN;G.phase='live';y.x=0;y.z=0;y.vx=30;y.vz=0;y.yaw=1.5708;y.st='skate';y.cdM=0;y.cdD=0;y.lax=0;pk.own=y;IN.rx=IN.ry=0;__fh.step(15);
 for(const [rx,ry,k] of seq)for(let i=0;i<k;i++){IN.rx=rx;IN.ry=ry;__fh.step(1)}y.vx=y.vz=0;y.x=0;y.z=0},[seq]);
 for(const cam of [1,0]){await p.evaluate((c)=>{__fh.S.set.cam=c;const C=__fh.GM.cam;C.init=0},cam);await p.evaluate(()=>{__fh.render()});await p.screenshot({path:`mv_${n}_${cam}.png`})}
 await p.evaluate(()=>{__fh.IN.rx=__fh.IN.ry=0;__fh.S.set.cam=0})}
console.log(errs.join('\n')||'no errors');await b.close()})();
