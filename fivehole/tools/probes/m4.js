const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const p=await (await b.newContext({viewport:{width:844,height:390}})).newPage();p.on('pageerror',e=>errs.push('PE '+e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto(GAME+'');await p.waitForTimeout(600);await p.keyboard.press('Enter');await p.waitForTimeout(300);
console.log(await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.life.games=3;
 __fh.start({mode:'s3',tier:2,mates:['erin','june'],bet:0,boost:-1});const G=__fh.GM;__fh.step(300);const out=[G.phase,G.pt.toFixed(2)];G.phase='live';const y=G.P[G.you],IN=__fh.IN;
 for(const q of G.P)if(q.team!==y.team){q.box=99;q.x=300}
 y.x=0;y.z=0;y.vx=60;y.vz=0;y.yaw=1.5708;G.puck.own=y;IN.my=1;IN.pr.a=true;
 for(let i=0;i<6;i++){__fh.step(1);IN.pr.a=false;out.push(i+':'+G.phase+' '+y.st+' own='+(G.puck.own&&G.puck.own.name)+' to='+(G.puck.to&&G.puck.to.name)+' v='+Math.round(y.vx)+' in='+y.in.mx.toFixed(1)+','+y.in.mz.toFixed(1))}
 return out.join('\n')}));
console.log(errs.join('\n')||'no errors');await b.close()})();
