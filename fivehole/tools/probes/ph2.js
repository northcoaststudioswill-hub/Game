const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
// the phone UI: each screen on three iPhone sizes, tall and wide; flags anything off-screen, overlapping or too small to tap
const {chromium,devices}=require('playwright');
const DEV=['iPhone SE','iPhone 13','iPhone 14 Pro Max'];
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[],issues=[];
for(const dn of DEV)for(const ori of ['','landscape']){const d=devices[dn+(ori?' landscape':'')];const ctx=await b.newContext({...d});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(dn+' PE '+e.message));
 await p.goto(GAME+'');await p.waitForTimeout(900);const tag=(dn.replace(/ /g,'')+(ori?'_L':'_P'));
 const shot=async n=>{await p.waitForTimeout(350);await p.screenshot({path:`phone/${tag}_${n}.png`})};
 // checks: every visible button inside the viewport, at least 34 px, and no two buttons overlapping
 const audit=async n=>{const r=await p.evaluate(()=>{const W=innerWidth,H=innerHeight,out=[];const els=[...document.querySelectorAll('button,[data-b],.mrow,.row')].filter(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return s.display!=='none'&&s.visibility!=='hidden'&&r.width>0&&r.height>0&&e.offsetParent!==null});
  const R=els.map(e=>({e,r:e.getBoundingClientRect(),t:(e.textContent||e.id||e.className).trim().slice(0,16)}));
  for(const a of R){if(a.r.left<-1||a.r.top<-1||a.r.right>W+1||a.r.bottom>H+1){const sc=a.e.closest('[class*=menu],[id*=menu],.list,.scroll');if(!sc||getComputedStyle(sc).overflowY==='visible')out.push('OFF '+a.t+' '+[a.r.left,a.r.top,a.r.right,a.r.bottom].map(Math.round))}
   if(a.e.matches('[data-b]')&&Math.min(a.r.width,a.r.height)<34)out.push('SMALL '+a.t+' '+Math.round(a.r.width)+'x'+Math.round(a.r.height))}
  const B=R.filter(a=>a.e.matches('[data-b]'));for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const x=B[i].r,y=B[j].r,ox=Math.min(x.right,y.right)-Math.max(x.left,y.left),oy=Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top);if(ox>2&&oy>2)out.push('OVERLAP '+B[i].t+'/'+B[j].t)}
  const st=document.getElementById('stage').getBoundingClientRect();return{out,stage:[Math.round(st.left),Math.round(st.top),Math.round(st.width),Math.round(st.height)],W,H}});
  for(const o of r.out)issues.push(`${tag} ${n}: ${o}`);return r};
 await shot('0title');await audit('title');
 await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');enterHub()});await p.waitForTimeout(800);await shot('1hub');await audit('hub');
 await p.evaluate(()=>optionsMenu());await shot('2options');await audit('options');
 await p.evaluate(()=>{closeAll();movesMenu()});await shot('3moves');await audit('moves');
 await p.evaluate(()=>{closeAll();__fh.S.set.ctl=0;startGame({mode:'s3',tier:0,mates:['erin','june'],bet:0,boost:-1});layout()});await p.waitForFunction(()=>GM.phase==='live',null,{timeout:20000});await p.waitForTimeout(1500);
 const m=await audit('match');await shot('4match');
 await p.evaluate(()=>{const G=GM;const a=G.P.find(q=>q.team===0),c=G.P.find(q=>q.team===1);a.x=c.x-10;a.z=c.z;G.fq={a:a.i,b:c.i,t:G.t};startFight()});await p.waitForTimeout(900);await shot('5fight');await audit('fight');
 await p.evaluate(()=>{GM.fight=null;for(const q of GM.P)q.st='skate';GM.score=[5,3];GM.P[GM.you].stats.g=2;afterGoal()});await p.waitForFunction(()=>MENUS.length>0,null,{timeout:20000}).catch(()=>{});await p.waitForTimeout(800);await shot('6results');await audit('results');
 console.log(tag.padEnd(22),'viewport',m.W+'x'+m.H,'stage',m.stage.join(','));await ctx.close()}
console.log(issues.join('\n')||'no layout issues');console.log(errs.join('\n')||'no errors');await b.close()})();
