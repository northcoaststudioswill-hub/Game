/* =====================================================================
   FIVE HOLE — boot and the frame
   ===================================================================== */
let lastT=0,stepAcc=0;const PEND={};
function step(dt){scrT+=dt;const top=MENUS[MENUS.length-1];
 if(top){top.t+=dt;menuInput(top)}
 if(SCR==='title'){if(!top)homeInput()}
 else if(SCR==='hub'){if(!top)hubStep(dt);else netHub(dt)}
 else if(SCR==='match'&&GM){
  if(GM.net==='guest')netGuestStep(dt);else if(!top||GM.net)matchStep(dt);
  if(GM&&GM.net==='host'&&SCR==='match')netHostTick(dt);
  if(SCR==='match'&&!MENUS.length&&!top&&(IN.pr.start||IN.pr.back)&&GM.phase!=='over')pauseMenu()}
 for(let i=TOAST.length-1;i>=0;i--){TOAST[i].t-=dt;if(TOAST[i].t<=0)TOAST.splice(i,1)}
 netSaveTick(dt)}
function render(dt){const top=MENUS[MENUS.length-1],paused=SCR==='match'&&top&&GM&&!GM.net;ADT=paused||(GM&&GM.hs>0)?0:dt;fxBegin();
 if(SCR==='title')drawTitle3D();else if(SHOW||SCR==='who'||(SCR==='hub'&&tryRow()))drawShow3D();else if(SCR==='hub'){if(VEN!==VENUE.pond)useVenue('pond');drawHub()}else if(GM)drawMatch();fxEnd();
 hx.setTransform(hudS,0,0,hudS,0,0);hx.clearRect(0,0,VW,VH);HIT.length=0;hx.globalAlpha=1;vignette();
 if(SCR==='title')drawTitle();else if(SHOW||SCR==='who'||(SCR==='hub'&&tryRow())){}else if(SCR==='hub')drawHubHud();else if(GM)drawMatchHud(paused?0:dt);
 if(top)drawMenu(top,true);
 TOAST.forEach((t,i)=>{const a=Math.min(1,t.t*2),w=Math.min(VW-12,tw(t.s,2)+18);hx.globalAlpha=a;const ty=(top&&top.kind==='pick'?VH*.56:40)+i*19;panel((VW-w)/2,ty,w,16,'rgba(12,8,20,.9)',t.c);fitText(t.s,VW/2,ty+3,2,w-10,t.c,'center');hx.globalAlpha=1});
 padLabels();{const fs=SCR==='title'&&!MENUS.length;if(fs!==render.fs){render.fs=fs;layout()}}{const pl=inPlay()&&!(SCR==='match'&&GM&&GM.phase==='replay');document.body.classList.toggle('play',pl);if(!pl&&(TS.id>=0||TS.rid>=0))touchDrop(3)}}
function frame(ts){const dt=Math.min(.1,Math.max(0,(ts-lastT)/1000)||0);lastT=ts;time+=dt;if(S.set.gfx!==1&&!document.hidden)rsTick(dt);
 pollInput(dt);couchPoll(dt);keysSeen();for(const b of BTN)if(IN.pr[b])PEND[b]=true;
 if(tapXY){const t=tapXY;tapXY=null;for(let i=HIT.length-1;i>=0;i--){const h=HIT[i];if(t.x>=h.x&&t.x<=h.x+h.w&&t.y>=h.y&&t.y<=h.y+h.h){try{h.fn()}catch(e){console.error(e)}break}}}
 stepAcc=Math.min(stepAcc+dt,DT*4);let n=0;
 requestAnimationFrame(frame); /* first, so one bad frame can never stop the loop (that was the freeze) */
 try{while(stepAcc>=DT-1e-6){stepAcc-=DT;for(const b of BTN){IN.pr[b]=n===0&&!!PEND[b];PEND[b]=false}if(n>0)for(const b of BTN)IN.rl[b]=false;step(DT);n++}}catch(e){stepAcc=0;hiccup(e,'step')}
 if(GLLOST){drawLost();return}
 try{RN.stack.length=0;render(dt)}catch(e){hiccup(e,'draw');try{gl.bindFramebuffer(gl.FRAMEBUFFER,null)}catch(e2){}}}
/* v0.51: when something throws, keep going. Log it (the last 6, kept in the save so they survive a reload; OPTIONS shows
   them), toast once, and if it keeps throwing in a game for two seconds, get out of the game and back to the Pond */
let HICC=[],GLLOST=0;
function hiccup(e,where){const m=String(e&&e.message||e).slice(0,140),at=String(e&&e.stack||'').split('\n').slice(1,3).map(l=>l.trim().replace(/^at /,'').replace(/\(?file:.*?index\.html:/,'(').replace(/https?:\/\/\S*?:/,'')).join(' < ').slice(0,160),now=performance.now();
 try{console.error(e)}catch(e2){}HICC.push(now);HICC=HICC.filter(t=>now-t<2000);
 const L=S.errs||(S.errs=[]),last=L[L.length-1];if(last&&last.m===m)last.n=(last.n||1)+1;else{L.push({m,at,w:where,v:VERSION,s:SCR,t:Date.now(),n:1});if(L.length>6)L.shift();try{toast('HICCUP · '+m.slice(0,40),'#e84a5f')}catch(e2){}}
 if(HICC.length>40){HICC=[];try{save()}catch(e2){}try{closeAll();if(SCR==='match'||GM){GM=null;enterHub();toast('SOMETHING BROKE · BACK TO THE POND','#e84a5f')}else{SCR='title'}}catch(e2){SCR='title'}}
 if(L.length&&!hiccup.sv){hiccup.sv=1;setTimeout(()=>{hiccup.sv=0;try{save()}catch(e2){}},1500)}}
addEventListener('error',e=>{try{if(e&&e.error)hiccup(e.error,'event')}catch(e2){}});
addEventListener('unhandledrejection',e=>{try{hiccup(e.reason,'promise')}catch(e2){}});
/* phones throw the 3D context away (backgrounded, short on memory). Save, show a card, reload when it can come back */
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();GLLOST=1;try{save()}catch(e2){}},false);
cv.addEventListener('webglcontextrestored',()=>{location.reload()},false);
document.addEventListener('visibilitychange',()=>{try{if(!document.hidden&&gl&&gl.isContextLost&&gl.isContextLost()){GLLOST=1;try{save()}catch(e){}setTimeout(()=>location.reload(),300)}}catch(e){}});
function drawLost(){try{hx.setTransform(1,0,0,1,0,0);hx.fillStyle='#0b0814';hx.fillRect(0,0,hudCv.width,hudCv.height);hx.fillStyle='#ffd94d';hx.font='bold 22px sans-serif';hx.textAlign='center';hx.fillText('THE PHONE DROPPED THE ICE. GETTING IT BACK...',hudCv.width/2,hudCv.height/2)}catch(e){}}
function boot(){layout();if(!RN.ok){document.getElementById('nogl').hidden=false;return}
 glInit();buildBase();for(const id of['bibi','gvir'])if(CHX[id])CHX[id].cut=1;buildSticks();buildRink();touchInit();loadSave();try{if(/[?&#]playtest/.test(location.search+location.hash))S.set.pt=1}catch(e){}layout();useVenue('dome');netInit();requestAnimationFrame(frame)}
/* test hooks: only when a robot is driving */
if(navigator.webdriver)window.__fh={CAMT,get S(){return S},get GM(){return GM},get SCR(){return SCR},MENUS,NET,KEYS,IN,CHX,HIT,TOAST,
 step(n,dt){for(let i=0;i<(n||1);i++){time+=dt||DT;step(dt||DT)}},render(){render(DT)},
 start(o){startGame(o)},hub(){enterHub()},pick(id){S.ch=id;S.side=CHX[id].side;S.name=CHX[id].n.slice(0,10)},
 auto(){for(const p of GM.P)if(p.human==='local'){p.human=null;p.wasYou=1}},
 state(){return{scr:SCR,menu:MENUS.length?MENUS[MENUS.length-1].title:null,phase:GM&&GM.phase,score:GM&&GM.score,t:GM&&Math.round(GM.t),hc:S.hc,rep:S.rep,toast:TOAST.map(t=>t.s)}}};
boot();
