/* The drawn map and exploring.  usage: node test/mapart.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage({viewport:{width:960,height:540}});const errs=[];let fails=0;pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForFunction(()=>window.__oc);
 const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};const ev=(f,a)=>pg.evaluate(f,a);
 await ev(()=>{window.__hold=true;localStorage.clear();__oc.OCF.reset();__oc.SV().cat={name:'MOCHI',coat:0,collar:0,girl:false};__oc.SV().stats.trips=5;SV.tutDone=1});
 const a=await ev(()=>{miniBuild();const w=MINI.width;__oc.OCF.home();TODAY='quiet';__oc.OCF.go();__oc.OCF.clear();__oc.OCF.time(40);const p0=fogPct();const H=CITY.home;
  for(let i=0;i<60;i++){C.x=H.x+i*40;C.y=H.y;__oc.step(1/60,1)}const p1=fogPct();svSave();const saved=!!SV.fog;svLoad();const p2=fogPct();return{w,p0,p1,p2,saved,leg:mapLegend()[0][1]}});
 ok(a.w>=1000,'the town map is drawn five times sharper ('+a.w+' px wide)');
 ok(a.p1>a.p0,'walking clears the parchment: explored '+a.p0+'% to '+a.p1+'%');
 ok(a.saved&&a.p2===a.p1,'what you have explored is kept ('+a.p2+'% after a reload)');
 ok(/EXPLORED: \d+% OF FAIRLOOK GROVE/.test(a.leg),'the legend says how much: '+a.leg);
 const b=await ev(()=>{__oc.OCF.reset();SV.cat={name:'X',coat:0,collar:0};return fogPct()});
 ok(b===0,'a new cat starts with the whole town to explore');
 console.log(errs.length?'  ERRORS: '+errs.join(' | '):'  no page errors');if(errs.length)fails++;
 console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails?1:0)})();
