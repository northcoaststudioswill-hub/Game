const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const ctx=await b.newContext({...devices['iPhone 13']});const p=await ctx.newPage();const errs=[];
p.on('pageerror',e=>errs.push('PE '+e.message+'\n'+(e.stack||'').split('\n').slice(0,5).join('\n')));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});
await p.goto(GAME+'');await p.waitForTimeout(600);
const cdp=await ctx.newCDPSession(p);
const T=async(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map((q,i)=>({x:q[0],y:q[1],id:q[2]||1}))});
await p.touchscreen.tap(100,100);
await p.evaluate(()=>{__fh.pick('will');__fh.S.life.games=1;__fh.start({mode:'s3',tier:0,mates:['erin','june'],bet:0,boost:-1,diff:0})});
await p.waitForTimeout(3300);
const rc=await p.evaluate(()=>{const r=document.getElementById('rbase').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,getComputedStyle(document.getElementById('rzone')).display]});console.log('rbase',rc);
const cx=rc[0],cy=rc[1];
const drag=async(path,ms)=>{await T('touchStart',[[cx,cy,7]]);for(const q of path){await T('touchMove',[[cx+q[0],cy+q[1],7]]);await p.waitForTimeout(q[2]||30)}await T('touchEnd',[]);await p.waitForTimeout(ms||60)};
const me=()=>p.evaluate(()=>{const G=__fh.GM,y=G.P[G.you];return JSON.stringify({ph:G.phase,pt:+G.pt.toFixed(2),st:y.st,own:G.puck.own===y,sog:y.stats.sog,h:y.stats.h,chg:+y.chg.toFixed(2),hint:document.getElementById('rhint').textContent,sup:document.querySelector('.tb[data-b=sup]').textContent,calls:(typeof CALLS!=='undefined'?CALLS.map(c=>c.a):[]),draws:__fh.S.life.draws||0})});
// faceoff: wait for DROP window then pull back
for(let i=0;i<60;i++){const s=JSON.parse(await me());if(s.ph==='faceoff'&&s.pt>1.15)break;await p.waitForTimeout(40)}
await p.screenshot({path:'s_face.png'});
await drag([[0,40,120]]);await p.waitForTimeout(500);console.log('after draw',await me());
// give me the puck and test wrist
await p.evaluate(()=>{const G=__fh.GM,y=G.P[G.you];for(const q of G.P)if(q!==y){q.x=-120;q.z=q.i*8-20}y.x=40;y.z=0;y.yaw=1.57;G.puck.own=y;G.puck.x=48;G.puck.z=0});await p.waitForTimeout(150);
console.log('has',await me());await p.screenshot({path:'s_puck.png'});
await drag([[0,-40,60]]);await p.waitForTimeout(200);console.log('wrist',await me());
await p.evaluate(()=>{const G=__fh.GM,y=G.P[G.you];G.phase='live';y.x=40;y.z=0;y.st='skate';G.puck.own=y;G.puck.gown=null});await p.waitForTimeout(150);
await T('touchStart',[[cx,cy,7]]);await T('touchMove',[[cx,cy+40,7]]);await p.waitForTimeout(450);console.log('wind',await me());await T('touchMove',[[cx,cy,7]]);await p.waitForTimeout(30);await T('touchMove',[[cx,cy-40,7]]);await p.waitForTimeout(120);await T('touchEnd',[]);console.log('slap',await me());
await p.evaluate(()=>{const G=__fh.GM,y=G.P[G.you];G.phase='live';y.x=40;y.z=0;y.st='skate';y.cdD=0;G.puck.own=y;G.puck.gown=null});await p.waitForTimeout(150);
await T('touchStart',[[cx,cy,7]]);await T('touchMove',[[cx,cy+40,7]]);await p.waitForTimeout(300);await T('touchEnd',[]);await p.waitForTimeout(300);console.log('fake',await me());
const z0=await p.evaluate(()=>__fh.GM.P[__fh.GM.you].z);await drag([[-40,0,60]]);await p.waitForTimeout(120);console.log('deke',await me(),'dz',await p.evaluate(z=>__fh.GM.P[__fh.GM.you].z-z,z0),await p.evaluate(()=>__fh.GM.P[__fh.GM.you].dk));
// defense: put opponent next to me with puck, flick at them
await p.evaluate(()=>{const G=__fh.GM,y=G.P[G.you],o=G.P[3];G.phase='live';y.x=0;y.z=0;y.st='skate';y.cdC=0;y.stam=100;o.x=0;o.z=-9;o.st='skate';G.puck.own=o;G.puck.gown=null});await p.waitForTimeout(100);
console.log('def',await me());await drag([[-40,0,50]]);await p.waitForTimeout(250);console.log('check',await me());
console.log(errs.slice(0,8).join('\n'));await b.close()})();
