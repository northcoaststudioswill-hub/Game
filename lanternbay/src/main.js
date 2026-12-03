/* =====================================================================
   POCKET LANTERN VS MISTAKE BAY — boot, loop, test hooks
   ===================================================================== */
'use strict';
let lastT=0;
function frame(ts){const dt=Math.min(.05,Math.max(0,(ts-lastT)/1000)||0);lastT=ts;time+=dt;
 pollInput(dt);uiUpdate(dt);uiScene(dt);drawHud();requestAnimationFrame(frame)}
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
