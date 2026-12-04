const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await (await b.newContext({viewport:{width:844,height:390}})).newPage();
await p.goto(GAME+'');await p.waitForTimeout(600);await p.keyboard.press('Enter');await p.waitForTimeout(300);
console.log(await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.life.games=3;
 __fh.start({mode:'s3',tier:2,mates:['erin','june'],bet:0,boost:-1});const G=__fh.GM;__fh.step(120);G.phase='live';const y=G.P[G.you],IN=__fh.IN,m=G.P[1],q2=G.P[2];
 for(const q of G.P)if(q.team!==y.team){q.box=99;q.x=300}q2.box=99;
 y.x=0;y.z=0;y.vx=60;y.vz=0;y.yaw=1.5708;y.st='skate';m.x=-40;m.z=5;m.st='skate';G.puck.own=y;IN.my=1;IN.pr.a=true;const out=[];
 for(let i=0;i<150;i++){__fh.step(1);IN.pr.a=false;IN.my=0;if(i%15===0)out.push(i+': pk '+Math.round(G.puck.x)+','+Math.round(G.puck.z)+' own='+(G.puck.own&&G.puck.own.name)+' to='+(G.puck.to&&G.puck.to.name)+' erin '+Math.round(m.x)+','+Math.round(m.z)+' '+m.st+' will '+Math.round(y.x))}
 return out.join('\n')}));await b.close()})();
