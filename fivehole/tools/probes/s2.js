const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
// STICK SCHOOL played by hand on the keyboard (two sticks): every lesson is done with real inputs, start to GRADUATED
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const p=await b.newPage({viewport:{width:844,height:390}});p.on('pageerror',e=>errs.push('PE '+e.message+' '+(e.stack||'').split('\n')[1]));
await p.addInitScript(()=>{window.requestAnimationFrame=()=>0;let x=5;Math.random=()=>{x=(x*9301+49297)%233280;return x/233280}});
await p.goto(GAME+'');await p.waitForTimeout(600);
const out=await p.evaluate(async()=>{const K=__fh.KEYS,log=[];__fh.pick('will');S.set.ctl=1;startSchool();
 const run=(sec,keys)=>{for(const k in K)K[k]=false;for(const k of keys||[])K[k]=true;const n=Math.round(sec*60);for(let i=0;i<n;i++){pollInput(DT);__fh.step(1)}for(const k in K)K[k]=false};
 const dr=()=>GM.dr,L=()=>dr().L[dr().li],y=()=>GM.P[GM.you];
 run(2);log.push('start '+(L()&&L().k)+' n='+dr().L.length);
 const arrowAt=(tx,tz)=>{const A=[['ArrowUp',0,-1],['ArrowDown',0,1],['ArrowLeft',-1,0],['ArrowRight',1,0]];let best=null,bd=-9;const Y=y(),dx=tx-Y.x,dz=tz-Y.z,l=Math.hypot(dx,dz)||1;
  for(const a of A){const w=camDir(a[1],a[2]),wl=Math.hypot(w[0],w[1])||1,d=(w[0]*dx+w[1]*dz)/wl/l;if(d>bd){bd=d;best=a[0]}}return best};
 const moveAt=(tx,tz)=>{const A=[['KeyW',0,-1],['KeyS',0,1],['KeyA',-1,0],['KeyD',1,0]];let best=null,bd=-9;const Y=y(),dx=tx-Y.x,dz=tz-Y.z,l=Math.hypot(dx,dz)||1;
  for(const a of A){const w=camDir(a[1],a[2]),wl=Math.hypot(w[0],w[1])||1,d=(w[0]*dx+w[1]*dz)/wl/l;if(d>bd){bd=d;best=a[0]}}return best};
 let guard=0;
 while(!dr().done&&guard++<60){const l=L(),k=l.k,li=dr().li;
  if(k==='skate'){for(let i=0;i<400&&dr().li===li;i++){const r=RINGS[dr().cnt%RINGS.length];run(.05,[moveAt(r[0],r[1])])}}
  else if(k==='turbo'){run(2.2,['ShiftLeft',moveAt(0,0)===moveAt(80,0)?'KeyD':moveAt(80,0)]);run(.3)}
  else if(k==='hands'){for(let i=0;i<4;i++){run(.35,['ArrowLeft']);run(.35,['ArrowRight'])}run(.3)}
  else if(k==='SNAP'){run(.12,['ArrowUp']);run(1.5)}
  else if(k==='SLAP'){run(.6,['ArrowDown']);run(.15,['ArrowUp']);run(1.5)}
  else if(k==='WRIST'){run(.15,['ArrowDown']);run(.1,['ArrowDown','ArrowRight']);run(.1,['ArrowRight']);run(.12,['ArrowUp']);run(1.5)}
  else if(k==='deke'){run(.15,['KeyL']);run(.8)}
  else if(k==='shot'){run(.4,['KeyJ']);run(1.5)}
  else if(k==='pass'){run(.1,['KeyK']);run(2.5)}
  else if(k==='check'){const d=GM.P.find(q=>q.feeder===3);for(let i=0;i<200&&dr().li===li;i++){const D=Math.hypot(d.x-y().x,d.z-y().z);if(D>22)run(.05,[moveAt(d.x,d.z)]);else{run(.08,['KeyL',moveAt(d.x,d.z)]);run(.3,[moveAt(d.x,d.z)])}}}
  else if(k==='score'){const Y=y();Y.x=GX-50;Y.z=4;Y.vx=Y.vz=0;if(GM.puck.own!==Y)drillGive(Y);run(.2);run(.3,['KeyJ']);run(2)}
  log.push(k+(dr().li>li||dr().done?' ok':' x')+' t='+dr().t.toFixed(1)+(dr().say?' say='+dr().say.slice(0,24):''))}
 run(4);const r={scr:__fh.SCR,menu:__fh.MENUS.length?__fh.MENUS[0].title:null,rows:__fh.MENUS.length?__fh.MENUS[0].rows.filter(r=>!r.sep).map(r=>r.t+' '+(r.r||'')).join(' | '):'',school:S.school,hc:S.hc};
 return log.join('\n')+'\n'+JSON.stringify(r)});
console.log(out);console.log(errs.join('\n')||'no errors');await b.close()})();
