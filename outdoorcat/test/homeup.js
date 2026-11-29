/* Home upgrades you can see: inside the den, the trophy shelf, souvenirs.  usage: node test/homeup.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage({viewport:{width:960,height:540}});const errs=[];let fails=0;pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForFunction(()=>window.__oc);
 const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};const ev=(f,a)=>pg.evaluate(f,a);const shot=n=>pg.screenshot({path:path.join(__dirname,'shots',n+'.png')});
 await ev(()=>{window.__hold=true;localStorage.clear();__oc.OCF.reset();__oc.SV().cat={name:'MOCHI',coat:0,collar:0,girl:false};__oc.SV().stats.trips=5;SV.tutDone=1;
  window.KB=__oc.KEYS;window.tap=(k,n)=>{KB[k]=true;__oc.step(1/60,1);KB[k]=false;__oc.step(1/60,n||1)};
  window.put=(x,y)=>{const C=__oc.C;C.x=x;C.y=y;C.up=null;C.z=0;C.down=false;C.inv=0;CAM.init=false}});
 const a=await ev(()=>{__oc.OCF.home();put(DENPT.x,DENPT.y+22);__oc.step(1/60,3);const n=PROMPT&&PROMPT.n;tap('KeyZ');return{n,st:state}});
 ok(a.n==='INTO THE DEN'&&a.st==='denin','walk into the den through the cardboard door');
 await ev(()=>{put(120,140);__oc.step(1/60,20)});await pg.waitForTimeout(300);await shot('den-inside-empty');
 const b=await ev(()=>{const r={};put(DIN.pantry.x,DIN.pantry.y+22);__oc.step(1/60,3);r.p=PROMPT&&PROMPT.n;tap('KeyZ');r.st=state;r.sel=DROOMS[denSel].id;r.tab=denTab;tap('KeyX');r.back=state;
  put(DIN.bench.x,DIN.bench.y+22);__oc.step(1/60,3);tap('KeyZ');r.tab2=denTab;r.st2=state;tap('KeyX');return r});
 ok(b.p==='BUILD THE PANTRY'&&b.st==='den'&&b.sel==='pantry'&&b.tab===0&&b.back==='denin','walk up to a corner to build its room, and back inside after');
 ok(b.tab2===1&&b.st2==='den','the workbench opens the workshop');
 const c=await ev(()=>{SV.den={pantry:3,nest:2,bench:1,toys:3,shiny:2,curio:1};SV.buff=null;const r={};put(DIN.pantry.x,DIN.pantry.y+22);__oc.step(1/60,3);r.p=PROMPT&&PROMPT.n;tap('KeyZ');r.fed=!!(SV.buff&&SV.buff.fed);r.st=state;
  put(DIN.nest.x,DIN.nest.y+22);__oc.step(1/60,3);r.n=PROMPT&&PROMPT.n;tap('KeyZ');r.rest=!!(SV.buff&&SV.buff.rested);__oc.step(1/60,3);put(DIN.nest.x,DIN.nest.y+22);__oc.step(1/60,3);r.n2=PROMPT&&PROMPT.n;return r});
 ok(c.p==='A SNACK FROM THE PANTRY'&&c.fed&&c.st==='denin','built, the pantry gives a snack: well fed next trip');
 ok(c.rest&&c.n2==='BUILD UP THE NEST','and the nest a nap: well rested (once a day)');
 await ev(()=>{put(120,150);__oc.step(1/60,20)});await pg.waitForTimeout(300);await shot('den-inside-built');
 const d=await ev(()=>{put(DIN.door.x,DIN.door.y);__oc.step(1/60,3);tap('KeyZ');return state});
 ok(d==='home','and back out to the yard');
 /* the trophy shelf */
 const t=await ev(()=>{SV.stats.found=SV.stats.found||{};for(const id of['ring','medal','geode','meteorite','fossil','watch'])SV.stats.found[id]=1;state='house';put(TROPHY.x,TROPHY.y+22);__oc.step(1/60,3);const p=PROMPT&&PROMPT.k;const said=[];const sy=say;say=function(m){said.push(m);return sy.apply(this,arguments)};tap('KeyZ');say=sy;return{p,said:said.join('|')}});
 ok(t.p==='shelf'&&/TROPHY SHELF: 6\/\d+ RARE FINDS/.test(t.said),'the trophy shelf in the house shows your rare finds ('+t.said+')');
 await ev(()=>{put(TROPHY.x-30,TROPHY.y+40);__oc.step(1/60,20)});await pg.waitForTimeout(300);await shot('trophy-shelf');
 /* souvenirs */
 const s=await ev(()=>{SV.wild={};for(const id in SOUV)SV.wild[id]=1;__oc.OCF.home();put(270,200);__oc.step(1/60,20);return Object.keys(SOUV).length});
 ok(s===12,'every wild place found leaves a souvenir by the yard fence');
 await pg.waitForTimeout(300);await shot('souvenirs');
 console.log(errs.length?'  ERRORS: '+errs.join(' | '):'  no page errors');if(errs.length)fails++;
 console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails?1:0)})();
