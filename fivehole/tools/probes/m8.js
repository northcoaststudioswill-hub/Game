const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const p=await (await b.newContext({viewport:{width:844,height:390}})).newPage();p.on('pageerror',e=>errs.push('PE '+e.message));
await p.goto(GAME+'');await p.waitForTimeout(600);await p.keyboard.press('Enter');await p.waitForTimeout(300);
console.log(await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.start({mode:'s3',tier:2,mates:['erin','june'],bet:0,boost:-1});const G=__fh.GM;__fh.step(120);G.phase='live';
 const q=G.P[3];q.human='net';q.st='skate';q.cdM=0;G.puck.own=q;q.x=0;q.z=0;q.yaw=-1.5708;for(const o of G.P)if(o!==q){o.box=99;o.x=300}
 const N=__fh.NET;N.gin=[0,0,0,0,0,0,0,0,0,0,0,0,0,1,-2];N.ginAt=performance.now();N.last=[0,0,0,0,0,0,0,0];
 __fh.step(1);const a=q.st;N.gin=[0,0,0,0,0,0,0,0,0,0,0,0,0,2,4];__fh.step(30);const r={first:a,laxAfter:+q.lax.toFixed(2)};
 const snap=netSnap();r.flags=snap.P[3][10];return JSON.stringify(r)}));
console.log(errs.join('\n')||'no errors');await b.close()})();
