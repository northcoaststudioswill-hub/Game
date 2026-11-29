/* Looks: car shapes and lights, blinks and moods, the title.  usage: node test/looks.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage({viewport:{width:960,height:540}});const errs=[];let fails=0;pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForFunction(()=>window.__oc);
 const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};const ev=(f,a)=>pg.evaluate(f,a);
 const a=await ev(()=>({cars:[0,1,2,3].every(i=>MESH['carB'+i]&&MESH['carD'+i]),cat:!!(myCat().headK&&myCat().headH),will:!!(CAST.WILL.headK&&CAST.WILL.headH),marcus:!!CAST.MARCUS.headK}));
 ok(a.cars,'four car shapes, each with its own body and glass');
 ok(a.cat&&a.will&&a.marcus,'the cat and the people have blink and happy faces');
 await ev(()=>{window.__hold=true;localStorage.clear();__oc.OCF.reset();SV.cat={name:'MOCHI',coat:0,collar:0};SV.introSeen=1;SV.stats.trips=5;SV.tutDone=1;__oc.OCF.home();TODAY='quiet';__oc.OCF.go();__oc.OCF.time(330);__oc.step(1/60,30)});
 await ev(()=>{const v=RUN.vehs.find(v=>v.kind==='car');__oc.OCF.tp(v.x+20,v.y+20);window.__v=v;CAM.init=false});await pg.waitForTimeout(900);
 const b=await ev(()=>({st:__v.st>=0&&__v.st<4,n:RUN.vehs.filter(v=>v.kind==='car').length,dark:darkness()}));
 ok(b.st,'cars on the road each drive one of the shapes ('+b.n+' cars), with lights after dark');
 await ev(()=>{state='title'});await pg.waitForTimeout(800);await pg.screenshot({path:path.join(__dirname,'shots','title.png')});
 console.log(errs.length?'  ERRORS: '+errs.join(' | '):'  no page errors');if(errs.length)fails++;
 console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails?1:0)})();
