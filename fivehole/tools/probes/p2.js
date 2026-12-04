const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const p=await (await b.newContext({viewport:{width:844,height:390}})).newPage();p.on('pageerror',e=>errs.push('PE '+e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto(GAME+'');await p.waitForTimeout(600);await p.keyboard.press('Enter');await p.waitForTimeout(300);
const r=await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');const R={};const o=drillFeeder,od=puckDone;
 window.puckDone=function(made,force){const k=GM.dr.pk,pk=GM.puck;if(k&&!(k.st==='wait'&&!force)){const who=(k.sh?'merv ':'you ')+k.ph+' '+(k.sk||pk.sk||'?');const why=made?'IN':pk.gown?'save':Math.abs(pk.x)>GX+3?'wide/behind':pk.own?'picked':k.st==='ready'?'noshot':'slow pz='+pk.z.toFixed(0)+' px='+pk.x.toFixed(0);R[who]=R[who]||{};R[who][why]=(R[who][why]||0)+1}return od.apply(this,arguments)};
 window.drillFeeder=function(q,I){if(q.feeder!==3)return o(q,I);const k=GM.dr.pk;I.mx=I.mz=0;I.turbo=false;if(!k||k.st!=='ready'||k.sh!==0||GM.puck.own!==q){I.bHeld=false;q.rt=0;return}q.rt=(q.rt||0)+DT;
  const kd=k.ph==='match'?k.req.k:q.pick||(q.pick=['SNAP','WRIST','SLAP'][Math.random()*3|0]);if(q.rt<.5)return;
  if(kd==='SNAP'){I.wrist=true;q.pick=null}else{const h=kd==='SLAP'?.72:.34;if(q.rt<.5+h)I.bHeld=true;else{I.bHeld=false;if(kd==='SLAP')I.slap=true;else I.roll=true;q.pick=null}}};
 for(let g=0;g<5;g++){closeAll();startGame({mode:'dr',drill:'puck',tier:2});__fh.auto();const G=__fh.GM;const y=G.P.find(q=>q.wasYou);y.feeder=3;
  for(let i=0;i<60*600&&__fh.SCR==='match'&&G.phase!=='over';i++)__fh.step(1)}
 return JSON.stringify(R,null,0)});console.log(r.replace(/\},/g,'},\n'));
console.log(errs.join('\n')||'no errors');await b.close()})();
