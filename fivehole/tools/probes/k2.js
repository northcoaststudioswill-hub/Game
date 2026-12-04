const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const p=await (await b.newContext({viewport:{width:844,height:390}})).newPage();p.on('pageerror',e=>errs.push('PE '+e.message));
await p.goto(GAME+'');await p.waitForTimeout(600);await p.keyboard.press('Enter');await p.waitForTimeout(300);
console.log('pokes',await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.start({mode:'s3',tier:2,mates:['erin','june'],bet:0,boost:-1});const G=__fh.GM;__fh.step(240);G.phase='live';const y=G.P[G.you],c=G.P.find(q=>q.team!==y.team);
 const run=(set)=>{let w=0;const N=400;for(let k=0;k<N;k++){G.puck.own=c;c.x=10;c.z=0;c.st='skate';c.vx=c.vz=0;c.yaw=-1.5708;c.sh=0;c.dgT=0;c.reach=0;set(c);y.x=4;y.z=c.z>0?-2:0;y.yaw=1.5708;y.st='skate';y.cdP=0;G.puck.x=c.x-6;G.puck.z=0;doPoke(y);if(G.puck.own!==c)w++}return (w/N).toFixed(2)};
 return JSON.stringify({plain:run(()=>{}),dangle:run(c=>{c.dgT=.3})})}));
console.log('spread',await p.evaluate(()=>{const S=__fh.S;S.bd={};const res={};for(const mode of ['snap','wrist']){const zs=[];for(let k=0;k<60;k++){__fh.start({mode:'fs',tier:2});const G=__fh.GM;__fh.step(240);G.phase='live';const y=G.P[G.you];G.G.forEach(g=>{if(g)g.x=999});
 const d=tdir(y.team);y.x=60*d;y.z=0;y.vx=y.vz=0;y.yaw=d*1.5708;y.st='skate';G.puck.own=y;if(mode==='wrist'){y.st='wind';y.chg=0;y.in.roll=true;y.in.bHeld=false;__fh.step(1)}else{y.in.wrist=true;__fh.step(1)}
 let z=null;for(let i=0;i<60;i++){__fh.step(1);if(Math.abs(G.puck.x)>=114&&z===null)z=G.puck.z}if(z!==null)zs.push(z)}
 const m=zs.reduce((a,b)=>a+b,0)/zs.length;res[mode]=Math.sqrt(zs.reduce((a,b)=>a+(b-m)**2,0)/zs.length).toFixed(2)+' n'+zs.length}return JSON.stringify(res)}));
console.log(errs.join('\n')||'no errors');await b.close()})();
