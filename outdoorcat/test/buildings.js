/* Every building whole: walk the town and look; nothing missing, nothing half there.  usage: node test/buildings.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage({viewport:{width:800,height:450}});const errs=[];let fails=0;pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForFunction(()=>window.__oc);
 const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};const ev=(f,a)=>pg.evaluate(f,a);
 const a=await ev(()=>{const D=CITY.shapeDbg||[];return{n:D.length,bad:D.filter(d=>Math.abs(d[1]-d[0])>d[0]*.02).length,miss:(CITY.shapeMiss||[]).length,
  past:CITY.limY?CITY.blds.filter(b=>b.y+b.h*.6<CITY.limY(b.x+b.w/2)).length:0}});
 ok(a.miss===0,'every big building is built ('+a.n+' shapes)');
 ok(a.bad===0,'every roof covers its building exactly once, no gaps or overlaps ('+a.bad+' off)');
 ok(a.past===0,'nothing is built past the town limit');
 await ev(()=>{__oc.OCF.reset();SV.cat={name:'MOCHI',coat:0,collar:0};SV.tutDone=1;SV.stats.trips=5;SV.introSeen=1;__oc.OCF.home();TODAY='quiet';state='home';__oc.OCF.go();__oc.OCF.clear();__oc.OCF.time(60)});
 const pts=await ev(()=>{const r=seeded(5),P=[];for(const B of CITY.blds)if(r()<.02)P.push([B.x+B.w/2,B.y+B.h+30]);return P.slice(0,24)});
 let worst=1,where='';for(const[x,y]of pts){await ev(([x,y])=>{C.hp=999;__oc.OCF.tp(x,y)},[x,y]);await pg.waitForTimeout(250);
  const r=await ev(()=>{const V=viewBox();let n=0,b=0;for(const B of CITY.blds){if(B.x>V[1]||B.x+B.w<V[0]||B.y>V[3]||B.y+B.h<V[2])continue;n++;if(B.mesh)b++}return[n,b]});
  if(r[0]&&r[1]/r[0]<worst){worst=r[1]/r[0];where=r.join('/')}}
 ok(worst===1,'walking the town ('+pts.length+' stops), every building in view is there within a moment'+(where?' (worst '+where+')':''));
 const g=await ev(()=>{let glass=0;const o=drawT;drawT=function(m){if(CITY.blds.some(B=>B.mesh===m))glass++;return o.apply(this,arguments)};
  const h=CITY.H.find(h=>h.kind==='house'&&Math.hypot(h.x-CITY.home.x,h.y-CITY.home.y)>300&&!mapBlocked(CITY,h.x+h.w/2,h.y-10,6));__oc.OCF.tp(h.x+h.w/2,h.y-10);return new Promise(res=>setTimeout(()=>{drawT=o;res(glass)},600))});
 ok(g===0,'a cat behind a house: the house stays solid (the cat shows through as a silhouette)');
 console.log(errs.length?'  ERRORS: '+errs.join(' | '):'  no page errors');if(errs.length)fails++;
 console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails?1:0)})();
