/* =====================================================================
   LIGHTSWARM 64 - boot, loop, test hooks
   ===================================================================== */
'use strict';
let lastT=0;
function frame(ts){const dt=Math.min(.05,Math.max(0,(ts-lastT)/1000)||0);lastT=ts;
 pollInput(dt);time+=dt;
 if(!window.__hold)update(dt);
 gfxWatch(dt);drawScene(dt);drawHud();
 requestAnimationFrame(frame)}
function boot(){layout();
 if(!GL3.ok){document.getElementById('nogl').hidden=false;return}
 glInit();buildMeshes();touchInit();hudSpace();requestAnimationFrame(frame)}
/* put the phone down: the expedition pauses */
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G.s==='play'&&RN&&!RN.dead&&!RN.won){G.s='pause';G.pi=0}});
/* test hooks (only under automation) */
if(navigator.webdriver)window.__ls={G,RN:()=>RN,SV:()=>SV,setSV:v=>{SV=v},HERO,newRun,spawn,deal,finish,startSuper,mul,KEYS,MOVE,
 step:(dt,n)=>{for(let i=0;i<(n||1);i++){pollInput(dt);update(dt)}},
 jump:t=>{if(RN){RN.t=t;for(const [at] of EVENTS)if(at<t)RN.ev[at]=1}}};
boot();
