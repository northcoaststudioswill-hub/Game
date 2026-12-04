/* =====================================================================
   POCKET LANTERN VS MISTAKE BAY — boot, loop, test hooks
   ===================================================================== */
'use strict';
let lastT=0;
/* the performance overlay: F2 shows it, F3 (with it showing) starts a CPU fight in the cage to stress it.
   Also on with ?fps in the address. Numbers are for the machine it runs on. */
const PERF={on:/[?&]fps/.test(location.search),fr:[],wk:[],t0:0};
addEventListener('keydown',e=>{if(e.code==='F2'){PERF.on=!PERF.on;e.preventDefault()}
 if(e.code==='F3'&&PERF.on){e.preventDefault();SET.rounds=2;G.mode='cage';G.p[0]={dev:DEV.kb1,ch:CH[(Math.random()*CH.length)|0],cur:0};G.p[1]={dev:null,ch:CH[(Math.random()*CH.length)|0],cur:0};G.stage='ribcage';startMatch();FT.f[0].ctl={type:'cpu',lvl:5}}});
function perfDraw(){const F=PERF.fr,W=PERF.wk;if(!F.length)return;const avg=F.reduce((a,b)=>a+b,0)/F.length,wa=W.reduce((a,b)=>a+b,0)/W.length,worst=Math.max(...F),slow=F.filter(x=>x>20).length;
 const L=['FPS '+(1000/avg).toFixed(1)+'   FRAME '+avg.toFixed(1)+' MS   WORST '+worst.toFixed(0)+' MS','WORK '+wa.toFixed(1)+' MS   SLOW FRAMES '+slow+' OF '+F.length,FT.on?'PARTICLES '+FT.fx.length+'   BLOOD '+(FT.dec?FT.dec.length:0)+'   LIMBS '+(FT.lim?FT.lim.length:0)+'   POPS '+FT.pop.length:'NOT IN A FIGHT','F2 HIDE   F3 STRESS FIGHT IN THE CAGE'];
 r('rgba(0,0,0,.72)',4,VH-8-L.length*10,226,L.length*10+4);L.forEach((l,i)=>text(l,8,VH-6-(L.length-i)*10,1,i===0?(avg>18?'#ff7a6b':'#60e080'):'#e8e4f5'))}
function frame(ts){const dt=Math.min(.05,Math.max(0,(ts-lastT)/1000)||0),gap=ts-lastT;lastT=ts;time+=dt;const w0=performance.now();
 pollInput(dt);uiUpdate(dt);uiScene(dt);drawHud();if(PERF.on){PERF.fr.push(gap);PERF.wk.push(performance.now()-w0);if(PERF.fr.length>120){PERF.fr.shift();PERF.wk.shift()}perfDraw()}requestAnimationFrame(frame)}
function boot(){layout();
 if(!RN.ok){document.getElementById('nogl').hidden=false;return}
 glInit();buildBase();makePortraits();touchInit();music('menu');requestAnimationFrame(frame)}
/* test hooks: only when a robot is driving */
if(navigator.webdriver)window.__lb={G,FT,DEV,SET,CH,CHX,STG,KEYS,CAMF,ANIM,
 fight(a,b,stage,o){o=o||{};G.mode=o.mode||'cpu';G.p[0]={dev:DEV.kb1,ch:CHX[a],cur:0};G.p[1]={dev:o.dev2||null,ch:CHX[b],cur:0};G.stage=stage||CHX[b].home;if(G.mode==='arcade')G.arc={list:[b],i:0,lvl:3};startMatch();
  if(o.cpu0)FT.f[0].ctl={type:'cpu',lvl:o.cpu0};if(o.lvl)FT.f[1].ctl.lvl=o.lvl;if(o.skip){FT.pt=9;fightUpdate(.016)}},
 lineup(ids,st,o){G.lu=Object.assign({ids,st:st||'hearth'},o||{});G.scr='lineup'},
 step(dt,n){for(let i=0;i<(n||1);i++){time+=dt;fightUpdate(dt)}},go,
 state(){return{scr:G.scr,phase:FT.phase,round:FT.round,timer:FT.timer,f:FT.f.map(f=>({ch:f.ch.id,st:f.st,hp:Math.round(f.hp),x:Math.round(f.x),y:Math.round(f.y),z:Math.round(f.z),meter:Math.round(f.meter),wins:f.wins,mv:f.mvk}))}}};
boot();
