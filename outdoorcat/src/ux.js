/* =====================================================================
   OUTDOOR CAT — LEARNING AS YOU GO, AND A CLEARER SCREEN
   JUST-IN-TIME TIPS  One line from Erin or the Crow the first time a
     thing comes up, then never again: a never-seen find in your mouth,
     a full pack, your first wild place, the six kinds of find, enough to
     build a den room, enough to make something, your first time in the
     den. Never during the first-trip tips, never in Play Together.
   WHILE OUT  Each thing you carry shows its kind (a coloured line under
     it) and a dot if it is new to you. Searching with a full pack warns
     you that what you find will land on the ground.
   THE YARD  A small sign over every station: the stash, the scratching
     post, the toy box, the Crow's market, the den, the gate, the door.
   ===================================================================== */
'use strict';
const JQ=[];
function jit(id,who,msg){const J=SV.jit||(SV.jit={});if(J[id]||(typeof tutOn==='function'&&tutOn()))return;J[id]=1;svSave();JQ.push([who,msg])}
function jitTick(){if(!JQ.length||banT>.4)return;const[who,msg]=JQ.shift();say(who+': '+msg,5,who==='ERIN'?'#c0a8f0':'#8ad0ff')}
/* out on a trip */
function jitRaid(){if(!RUN)return;const s=catStats();
 if(RUN.pack.some(it=>fListed(it)&&!fHave(it)))jit('newfind','THE CROW','Never seen one of those. Get it home and it goes in your finds book. A dot on it means new.');
 if(RUN.pack.length>=s.pack)jit('packfull','ERIN','Your mouth and collar are full. Head home to keep it all.');
 if(SV.wild&&Object.keys(SV.wild).length)jit('wild','THE CROW','That place is on your map now. Every wild place has its own things to find.');
 jitTick()}
(()=>{const lu=lootUpdate;lootUpdate=function(dt){lu(dt);jitRaid()}})();
/* in the yard */
function jitHome(){if(state!=='home')return;const FD=SV.stats.found||{};
 if(Object.keys(FD).some(id=>fListed(id)&&FD[id]))jit('kinds','ERIN','Everything you bring home is FOOD, SOFT, BUILD, TOY, SHINY or CURIO. The stash counts them. The FINDS page says where things turn up.');
 if(!DROOMS.some(R=>denLv(R.id))&&DROOMS.some(R=>denFree(R.k)>=DCOST[0]))jit('den','ERIN','You have enough to build something. Your den is the box fort in the corner of the yard.');
 if(!(SV.craft&&(Object.keys(SV.craft.own||{}).length||Object.keys(SV.craft.next||{}).length))&&RECIPES.some(crCan))jit('craft','ERIN','The workbench in your den could make something out of what you brought home.');
 jitTick()}
(()=>{const hu=homeUpdate;homeUpdate=function(dt){const r0=hu.apply(this,arguments);jitHome();return r0}})();
(()=>{const du=denInUpdate;denInUpdate=function(dt){jit('denin','ERIN','Each corner is a room. Walk up to one to build it. The workbench makes things, and the chest by the door is for decorating.');jitTick();return du.apply(this,arguments)}})();
/* the pack: kind and new */
(()=>{const dh=drawHud;drawHud=function(){dh();if(state!=='raid'||!RUN||coop())return;hx.setTransform(hudS,0,0,hudS,0,0);hudPackKinds()}})();
function hudPackKinds(){if(state!=='raid'||!RUN)return;const s=catStats();
 for(let i=0;i<s.pack;i++){const it=RUN.pack[i];if(!it||!ITEMS[it])continue;const x=12+i*(s.pack>9?10.5:12.6),K=FKINDS.find(f=>f[0]===fCat(it));if(fListed(it))r(K?K[2]:'#888',x+1,34,8,2);
  if(fListed(it)&&!fHave(it)){r('#0c0814',x+6,22,5,5);r('#ffffff',x+7,23,3,3)}}
 if(PROMPT&&PROMPT.k==='cont'&&!C.down&&RUN.pack.length>=s.pack)ctext('YOUR PACK IS FULL: WHAT YOU FIND WILL LAND ON THE GROUND',VH-52,1,'#ff8a7a','#120a18')}
/* signs over the yard stations */
const YSIGN={tree:'SKILLS',stash:'STASH',decor:'TOY BOX',market:'MARKET',den:'DEN',gate:'GATE',house:'HOUSE'};
(()=>{const dh=drawHud;drawHud=function(){dh();if(state!=='home')return;hx.setTransform(hudS,0,0,hudS,0,0);
 for(const t of homeTargets()){const n=YSIGN[t.k];if(!n||(PROMPT&&PROMPT.k===t.k))continue;const p=project(t.x,t.k==='gate'?14:t.k==='house'?40:30,t.y);if(!p||p.x<0||p.x>VW||p.y<0||p.y>VH)continue;
  const w=tw(n,1)+8;r('rgba(12,8,20,.72)',p.x-w/2,p.y-6,w,12);text(n,p.x,p.y-5,1,'#e8e4f5',null,'center')}}})();
