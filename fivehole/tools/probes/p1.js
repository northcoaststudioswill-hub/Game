const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const p=await (await b.newContext({viewport:{width:844,height:390}})).newPage();p.on('pageerror',e=>errs.push('PE '+e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto(GAME+'');await p.waitForTimeout(600);await p.keyboard.press('Enter');await p.waitForTimeout(300);
const N=+process.argv[2]||6;
const r=await p.evaluate((N)=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');const out=[];const o=drillFeeder;const oc=call,os=sayP;window.call=function(a,b){if(window.__log)__log.push(a+(b?' ('+b+')':''));return oc.apply(this,arguments)};window.sayP=function(q,t){if(window.__log)__log.push('  > '+q.name+': '+t);return os.apply(this,arguments)};
 window.drillFeeder=function(q,I){if(q.feeder!==3)return o(q,I);const k=GM.dr.pk;I.mx=I.mz=0;I.turbo=false;if(!k||k.st!=='ready'||k.sh!==0||GM.puck.own!==q){I.bHeld=false;q.rt=0;return}q.rt=(q.rt||0)+DT;
  const kd=k.ph==='match'?k.req.k:q.pick||(q.pick=['SNAP','WRIST','SLAP'][Math.random()*3|0]);if(q.rt<.5)return;
  if(kd==='SNAP'){I.wrist=true;q.pick=null}else{const h=kd==='SLAP'?.72:.34;if(q.rt<.5+h)I.bHeld=true;else{I.bHeld=false;if(kd==='SLAP')I.slap=true;else I.roll=true;q.pick=null}}};
 for(let g=0;g<N;g++){__fh.startGame?0:0;closeAll();startGame({mode:'dr',drill:'puck',tier:2});__fh.auto();const G=__fh.GM;const y=G.P.find(q=>q.wasYou);y.feeder=3;const log=[];window.__log=log;
  for(let i=0;i<60*600&&__fh.SCR==='match'&&G.phase!=='over';i++){__fh.step(1);}
  out.push({L:G.dr.pk.L,pts:G.dr.pts,medal:G.dr.medal,t:G.t.toFixed(0),log:log.filter(x=>!x.startsWith(' ')).reduce((a,x)=>{const k=x.split(' (')[0].replace(/^[PUCK]( FOR MERV)?!?$/,'LETTER');a[k]=(a[k]||0)+1;return a},{})})}
 return JSON.stringify(out,null,1)},N);console.log(r);
console.log(errs.join('\n')||'no errors');await b.close()})();
