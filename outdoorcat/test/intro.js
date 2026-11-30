/* The intro film, and two regressions: houses on screen, and no camera fly between scenes.  usage: node test/intro.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage({viewport:{width:960,height:540}});const errs=[];let fails=0;pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForFunction(()=>window.__oc);
 const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};const ev=(f,a)=>pg.evaluate(f,a);
 await ev(()=>{window.__hold=true;localStorage.clear();__oc.OCF.reset();__oc.SV().cat={name:'MOCHI',coat:0,collar:0,girl:false};SV.stats.trips=3;SV.tutDone=1;
  window.KB=__oc.KEYS;window.tap=(k,n)=>{KB[k]=true;__oc.step(1/60,1);KB[k]=false;__oc.step(1/60,n||1)}});
 /* houses: the buildings by the camera are found and drawn */
 const h=await ev(()=>new Promise(res=>{__oc.OCF.home();__oc.OCF.go();window.__hold=false;let n=0;const o=gl.drawArrays.bind(gl);const bufs=new Set();
  requestAnimationFrame(()=>requestAnimationFrame(()=>{window.__hold=true;const V=viewBox(),near=CITY.blds.filter(B=>!(B.x>V[1]||B.x+B.w<V[0]||B.y>V[3]||B.y+B.h<V[2]));res({near:near.length,meshes:near.filter(b=>b.mesh).length})}))}));
 ok(h.near>=3&&h.meshes===h.near,'out on the street every house in view is there at once ('+h.meshes+' of '+h.near+' built)');
 /* the camera: no flying across town when the scene changes */
 const c=await ev(()=>new Promise(res=>{__oc.OCF.home();window.__hold=false;const L=[];const f=()=>{L.push([state,CAM.x,CAM.z]);if(L.length<90)requestAnimationFrame(f);else{window.__hold=true;let mx=0;for(let i=1;i<L.length;i++)if(L[i][0]===L[i-1][0])mx=Math.max(mx,Math.hypot(L[i][1]-L[i-1][1],L[i][2]-L[i-1][2]));res({mx:Math.round(mx),seen:[...new Set(L.map(x=>x[0]))].join('>')})}};
  requestAnimationFrame(f);setTimeout(()=>{state='deploy';uiSel=0;KB.KeyZ=true;setTimeout(()=>KB.KeyZ=false,80)},300)}));
 ok(c.seen.includes('raid')&&c.mx<60,'out the gate the camera cuts to the street instead of flying there ('+c.seen+', biggest step '+c.mx+')');
 /* the intro */
 const i0=await ev(()=>{__oc.OCF.home();state='menu';menuSel=menuItems().indexOf('intro');const has=menuSel>=0;tap('KeyZ');return{has,st:state,n:ISHOTS.length,len:Math.round(ISHOTS.reduce((a,s)=>a+s.d,0))}});
 ok(i0.has&&i0.st==='intro','the menu has WATCH THE INTRO, and it plays');
 ok(i0.n===11&&i0.len>=80&&i0.len<=110,'eleven shots, about '+i0.len+' seconds');
 const run=await ev(()=>new Promise(res=>{window.__hold=false;const seen=new Set();const t0=performance.now();const f=()=>{if(state!=='intro'){window.__hold=true;res({seen:[...seen].sort().join(','),st:state,secs:Math.round((performance.now()-t0)/1000)});return}seen.add(INT.shot);
  /* hurry it along: each shot gets a moment on screen */INT.st+=ISHOTS[INT.shot].d*.06;requestAnimationFrame(f)};requestAnimationFrame(f)}));
 ok(run.seen==='0,1,10,2,3,4,5,6,7,8,9'&&run.st==='menu','it plays every shot through to the title, then back to the menu');
 const tp=await ev(()=>{introStart('title');INT.ready=true;INT.shot=4;INT.st=.1;INT.t=2;tap('KeyZ');const a=[INT.shot,Math.floor(INT.st/ISHOTS[4].d*4)];tap('KeyZ');tap('KeyZ');tap('KeyZ');return{a,b:INT.shot}});
 ok(tp.a[0]===4&&tp.a[1]===1&&tp.b===5,'a tap moves on to the next caption card, and past the last card to the next shot');
 const sk=await ev(()=>{KB.KeyZ=true;__oc.step(1/60,60);KB.KeyZ=false;__oc.step(1/60,2);return{st:state,seen:!!SV.introSeen}});
 ok(sk.st==='title'&&sk.seen,'hold a button and it skips the whole intro');
 console.log(errs.length?'  ERRORS: '+errs.join(' | '):'  no page errors');if(errs.length)fails++;
 console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails?1:0)})();
