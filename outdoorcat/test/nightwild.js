/* The wild places after dark.  usage: node test/nightwild.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage({viewport:{width:960,height:540}});const errs=[];let fails=0;pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForFunction(()=>window.__oc);
 const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};const ev=(f,a)=>pg.evaluate(f,a);
 await ev(()=>{window.__hold=true;localStorage.clear();__oc.OCF.reset();__oc.SV().cat={name:'MOCHI',coat:0,collar:0,girl:false};__oc.SV().stats.trips=5;SV.tutDone=1;
  window.KB=__oc.KEYS;window.put=(x,y)=>{const C=__oc.C;C.x=x;C.y=y;C.up=null;C.z=0;C.down=false;C.inv=0;CAM.init=false}});
 const d=await ev(()=>{__oc.OCF.home();TODAY='quiet';__oc.OCF.go();__oc.OCF.clear();__oc.OCF.time(30);const P=CITY.wilds.find(p=>p.id==='meadow');put(P.x,P.y);__oc.step(1/60,3);return{day:!RUN.nw,n:RUN.cont.filter(c=>c.nw).length}});
 ok(d.day&&d.n===0,'by day the night spots are not there');
 const n=await ev(()=>{const said=[];const sy=say;say=function(m){said.push(m);return sy.apply(this,arguments)};__oc.OCF.time(300);__oc.step(1/60,6);say=sy;
  return{n:RUN.cont.filter(c=>c.nw).length,kinds:RUN.cont.filter(c=>c.nw).map(c=>c.kind).join(' '),seen:!!(SV.wildNight&&SV.wildNight.meadow),said:said.join('|'),open:RUN.cont.filter(c=>c.nw).every(c=>!mapBlocked(CITY,c.x,c.y,3))}});
 ok(n.n===6&&n.open,'night falls: six night-only things to search ('+n.kinds+')');
 ok(n.seen&&/AFTER DARK: FIREFLIES AT THE MEADOW/.test(n.said),'standing in the meadow at night: FIREFLIES, in the book');
 await pg.waitForTimeout(500);await pg.screenshot({path:path.join(__dirname,'shots','night-meadow.png')});
 const shots=['junk','birdtree','pond','camp','rockpile'];
 for(const id of shots){await ev(id=>{const c=RUN.cont.find(c=>c.nw===id);put(c.x,c.y+30)},id);await pg.waitForTimeout(900);await pg.screenshot({path:path.join(__dirname,'shots','night-'+id+'.png')})}
 const s=await ev(()=>{const c=RUN.cont.find(c=>c.nw==='rockpile');put(c.x,c.y+8);RUN.pack.length=0;RUN.drops.length=0;RUN.search={c,t:0};KB.KeyZ=true;__oc.step(1/60,240);KB.KeyZ=false;__oc.step(1/60,40);
  return{looted:!!RUN.looted[c.id],got:RUN.pack.concat(RUN.drops.map(d=>d.it))}});
 ok(s.looted&&s.got.some(i=>i==='meteorite'||i==='geode'),'search the glowing rock: '+s.got.join(', '));
 const b=await ev(()=>{SV.wildNight={meadow:1,junk:1,birdtree:1,pond:1,camp:1};const P=CITY.wilds.find(p=>p.id==='rockpile');put(P.x,P.y);__oc.step(1/60,3);return BADGES.find(b=>b[0]==='nightwild')[3]()});
 ok(b,'all six after dark: a badge');
 const m=await ev(()=>{state='pause';mapOpen();__oc.step(1/60,2);return mapLegend().some(e=>e[0]==='moon')});
 ok(m,'the town map marks the night spots with a moon');
 await pg.waitForTimeout(300);await pg.screenshot({path:path.join(__dirname,'shots','night-map.png')});
 console.log(errs.length?'  ERRORS: '+errs.join(' | '):'  no page errors');if(errs.length)fails++;
 console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails?1:0)})();
