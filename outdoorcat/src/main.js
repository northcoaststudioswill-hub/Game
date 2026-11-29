/* =====================================================================
   OUTDOOR CAT — boot, loop, test hooks
   ===================================================================== */
'use strict';
let lastT=0;
function frame(ts){const dt=Math.min(.05,Math.max(0,(ts-lastT)/1000)||0);lastT=ts;
 pollInput(dt);if(!window.__hold)gameUpdate(dt);
 if(RN.ok){drawScene(dt);if(PHOTOQ)photoGrab()}drawHud();if(RN.ok&&RUN&&RUN.M&&!RUN.inside)mapPrefetch(RUN.M,4);requestAnimationFrame(frame)}
function boot(){layout();svLoad();
 if(!RN.ok){document.getElementById('nogl').hidden=false;return}
 glInit();buildMeshes();touchInit();requestAnimationFrame(frame)}
/* test hooks, same spirit as Rootdeep's RDF */
const OCF={
 home:()=>homeEnter(false),go:()=>raidStart(),talk:w=>talkStart(w),open:s=>{uiSel=0;state=s},
 tp:(x,y)=>{C.x=x;C.y=y;CAM.init=false},time:t=>{if(RUN)RUN.t=t},
 give:(it,n)=>{SV.stash[it]=(SV.stash[it]||0)+(n||1)},lvl:n=>{SV.lvl=n},learn:id=>{SV.skills[id]=1},
 pack:it=>{if(RUN)RUN.pack.push(it)},foe:(k,x,y,o)=>{const e=mkFoe(k,x,y,o);RUN.foes.push(e);return e},
 clear:()=>{if(RUN&&RUN.inside)goOutside();if(RUN){RUN.foes=[];RUN.vehs=[];RUN.peds=[];RUN.accs=[];RUN.noTraffic=true}},traffic:on=>{if(RUN)RUN.noTraffic=!on},reset:()=>{SV=freshSave()},
 state:()=>({state,cat:{x:Math.round(C.x),y:Math.round(C.y),hp:Math.round(C.hp),down:C.down},lvl:SV.lvl,xp:SV.xp,pts:ptsLeft(),stash:SV.stash,skills:Object.keys(SV.skills),
  run:RUN?{t:Math.round(RUN.t),pack:RUN.pack.slice(),foes:RUN.foes.length,alert:RUN.foes.filter(e=>e.al).length,kills:RUN.kills,drops:RUN.drops.length,ext:RUN.extT}:null,
  m:Object.fromEntries(Object.keys(MISSIONS).map(w=>[w,SV.m[w].ix+(SV.m[w].given?'g':'')+':'+SV.m[w].prog]))})};
if(navigator.webdriver)window.__oc={OCF,C,SV:()=>SV,RUN:()=>RUN,KEYS,step:(dt,n)=>{for(let i=0;i<(n||1);i++){pollInput(dt);gameUpdate(dt)}}};
boot();
