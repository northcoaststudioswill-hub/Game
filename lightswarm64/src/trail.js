/* =====================================================================
   LIGHTSWARM 64 - the longer Keeper's Trail
   The newer places and keepers are earned instead of open from the start.
   - Places: Crooked Hollow, the Block and the Ember Wastes are open from the
     start. The Woods, the Yard and the Badlands keep their own steps. Every
     other place opens when you light a place joined to it on the map.
   - Keepers: the newer keepers join two or three at a time, for places lit,
     expeditions, buddies calmed, big ones and supers. The Keeper Before is
     last, for lighting every place.
   - A profile that had already played when this came in keeps everything:
     the new steps are marked done for it.
   ===================================================================== */
'use strict';
const litN=s=>Object.keys(s.winsAt||{}).length;
const START_OPEN=new Set(['hollow','block','wastes']);
const TRAIL2=[];
/* places: the road to each one */
for(const p of PLACES){if(p.goal||START_OPEN.has(p.id))continue;
 const nb=MAPEDGE.filter(e=>e.includes(p.id)).map(e=>e[0]===p.id?e[1]:e[0]);if(!nb.length)continue;
 const id='op_'+p.id,names=nb.map(n=>(PLACES.find(q=>q.id===n)||{}).n).filter(Boolean);
 p.goal=id;TRAIL2.push({id,n:'THE ROAD TO '+p.n,d:names.length>1?'Light a place next to it on the map':'Light '+names[0],
  p:s=>[nb.some(n=>s.winsAt&&s.winsAt[n])?1:0,1],rw:p.n+' opens on the map',place:1})}
/* keepers: a ladder of milestones */
const KL=[
 ['runs5','REGULAR','Come home from 5 expeditions',s=>[s.runs,5],['kael','david']],
 ['lit2','TWO LIGHTS','Light 2 different places',s=>[litN(s),2],['hero','carl']],
 ['c1500','FIFTEEN HUNDRED','Calm 1500 buddies in all',s=>[s.calm,1500],['grindset','deb']],
 ['lit3','THREE LIGHTS','Light 3 different places',s=>[litN(s),3],['marc','bobby']],
 ['runs10','STILL GOING','Come home from 10 expeditions',s=>[s.runs,10],['bigeth','brad']],
 ['big10','BIGGER FRIENDS','Calm 10 big buddies in all',s=>[s.bigs,10],['triston','slopez']],
 ['lit4','FOUR LIGHTS','Light 4 different places',s=>[litN(s),4],['ribbert','byron']],
 ['su25','CURTAIN CALL','Use a SUPER 25 times',s=>[s.supers,25],['chromewell','bessielive']],
 ['lit5','FIVE LIGHTS','Light 5 different places',s=>[litN(s),5],['kiss','domeguard']],
 ['runs20','PART OF THE FURNITURE','Come home from 20 expeditions',s=>[s.runs,20],['gasguy','crow']],
 ['c3500','THREE AND A HALF THOUSAND','Calm 3500 buddies in all',s=>[s.calm,3500],['ruby','bean']],
 ['lit6','SIX LIGHTS','Light 6 different places',s=>[litN(s),6],['gvir','trump','fenty']],
 ['win5','FIVE GUARDIANS','Light Guardians 5 times',s=>[s.wins,5],['opie']],
 ['lit8','EIGHT LIGHTS','Light 8 different places',s=>[litN(s),8],['trench']],
 ['lit10','TEN LIGHTS','Light 10 different places',s=>[litN(s),10],['nickland']],
 ['litall','EVERY LIGHT ON','Light every place on the map',s=>[litN(s),PLACES.length],['keeperbefore']]];
for(const [id,n,d,p,ks] of KL){const hs=ks.map(k=>HERO.find(h=>h.id===k)).filter(h=>h&&!h.goal);if(!hs.length)continue;
 for(const h of hs)h.goal=id;
 const nm=hs.map(h=>h.n),rw=(nm.length>1?nm.slice(0,-1).join(', ')+' and '+nm[nm.length-1]+' join':nm[0]+' joins');TRAIL2.push({id,n,d,p,rw})}
/* on the trail, before the last step (the 5000-calm seeds) */
GOALS.splice(GOALS.length-1,0,...TRAIL2);
/* a save from before this keeps everything it had */
function trail2(){if(SV.trail2)return;const st=SV.stat||{};SV.trail2=1;
 /* only write when an old save is upgraded: writing a brand-new save here would hide the first-launch welcome */
 if((st.runs||0)>0||Object.keys(SV.done||{}).length){for(const q of TRAIL2)SV.done[q.id]=1;store()}}
{const _l=loadSV;loadSV=function(){_l();trail2()}}
trail2();
