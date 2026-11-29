/* Being a good cat: mice and rats, reputation, lost pets.  usage: node test/goodcat.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage({viewport:{width:960,height:540}});const errs=[];let fails=0;pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForFunction(()=>window.__oc);
 const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};const ev=(f,a)=>pg.evaluate(f,a);
 await ev(()=>{window.__hold=true;localStorage.clear();__oc.OCF.reset();__oc.SV().cat={name:'MOCHI',coat:0,collar:0,girl:false};__oc.OCF.home();__oc.OCF.go();
  window.fresh=()=>{__oc.OCF.clear();const C=__oc.C;C.hp=60;C.inv=0;C.down=false;C.up=null;C.kx=C.ky=0;C.daze=0;C.held=0;C.stink=0;C.hurt=0;state='raid';RUN.overT=0;RUN.result=null;RUN.npcs=[];RUN.t=20;RUN.lost=null;heatStart()};
  window.open=()=>{for(let r=200;r<2000;r+=40)for(let a=0;a<12;a++){const x=CITY.home.x+Math.cos(a)*r,y=CITY.home.y+Math.sin(a)*r;let good=true;for(let dx=-80;dx<=80&&good;dx+=20)for(let dy=-80;dy<=80&&good;dy+=20)if(mapBlocked(CITY,x+dx,y+dy,6))good=false;if(good)return[x,y]}}});
 const sp=await ev(()=>({mice:RUN.foes.filter(e=>e.kind==='mouse').length,rats:RUN.foes.filter(e=>e.kind==='rat').length}));
 ok(sp.mice>=15&&sp.rats>=3,'out the gate: '+sp.mice+' mice by the garages, sheds and bins, '+sp.rats+' rats behind the dumpsters');
 /* walk up on a mouse: it bolts. Stalk it: you get it */
 const ms=await ev(()=>{fresh();const[x,y]=open();__oc.OCF.tp(x,y);const C=__oc.C;let e=__oc.OCF.foe('mouse',x+80,y);let close=1e9;for(let f=0;f<60*3;f++){C.x+=1.4;__oc.step(1/60,1);close=Math.min(close,Math.hypot(e.x-C.x,e.y-C.y))}
  fresh();__oc.OCF.tp(x,y);e=__oc.OCF.foe('mouse',x+80,y);e.wt=99;e.rest=true;SV.rep=0;__oc.KEYS.KeyV=true;let f=0;for(;f<60*8&&Math.hypot(e.x-C.x,e.y-C.y)>14;f++){C.x+=.5;__oc.step(1/60,1)}__oc.KEYS.KeyV=false;C.ax=1;C.ay=0;C.combo=0;clawHit();__oc.step(1/60,40);
  return{close:Math.round(close),caught:!!e.dead,pack:RUN.pack.includes('mouse'),rep:+SV.rep.toFixed(1),heat:+(RUN.heat||0).toFixed(2)}});
 ok(ms.close>20,'walking straight at a mouse: it bolts (never closer than '+ms.close+')');
 ok(ms.caught&&ms.pack&&ms.rep>0&&ms.heat===0,'stalking one and swiping: caught, a MOUSE in your mouth, +'+ms.rep+' good cat, no heat');
 const wit=await ev(()=>{fresh();const[x,y]=open();__oc.OCF.tp(x,y);const C=__oc.C;SV.rep=0;RUN.noTraffic=false;RUN.spawnTT=99;RUN.vehs=[];RUN.peds=[];const p=pedSpawnAt('walker',x-40,y);p.free=true;const e=__oc.OCF.foe('rat',x+12,y);e.wt=99;e.rest=true;C.ax=1;C.ay=0;C.combo=0;clawHit();return{rep:SV.rep,dead:!!e.dead,heat:RUN.heat||0}});
 ok(wit.dead&&wit.rep>=4&&wit.heat===0,'a rat caught in front of a neighbor: +'+wit.rep+' good cat (they cheer, nobody reports it)');
 /* what a good name buys */
 const gain=await ev(()=>{fresh();heatStart();SV.rep=0;heatAdd(1,'');const a=RUN.heat;heatStart();SV.rep=100;heatAdd(1,'');return{a:+a.toFixed(2),b:+RUN.heat.toFixed(2),rep:SV.rep}});
 ok(gain.b<gain.a*.6&&gain.rep<100,'the same scene: '+gain.a+' heat for a stranger, '+gain.b+' for everybody\'s cat (and it costs reputation: now '+gain.rep+')');
 const shoe=await ev(()=>{fresh();const[x,y]=open();__oc.OCF.tp(x,y);const C=__oc.C;heatStart();RUN.heat=1.5;SV.rep=50;RUN.noTraffic=false;RUN.spawnTT=99;RUN.vehs=[];RUN.peds=[];const p=pedSpawnAt('grump',x+60,y);p.free=true;p.cool=99;
  for(let f=0;f<60*5;f++){C.x=x;C.y=y;__oc.step(1/60,1);RUN.vehs=[];RUN.peds=[p];RUN.heat=1.5}return{hp:C.hp}});
 ok(shoe.hp===60,'a good cat with a paw of heat: the grump does not throw a shoe');
 const st=await ev(()=>{fresh();heatStart();RUN.heat=3.3;SV.rep=80;SV.strikes=0;caught();return{strikes:SV.strikes||0,standing:RUN.result.standing,rep:SV.rep}});
 ok(st.strikes===0&&st.standing&&st.rep===40,"caught with 3 paws as EVERYBODY'S CAT: the street vouches for you, no strike (reputation 80 to "+st.rep+")");
 /* a lost pet */
 const lp=await ev(()=>{fresh();SV.stats.trips=5;const r=Math.random;Math.random=()=>.1;lostStart();Math.random=r;const L=RUN.lost;if(!L)return{none:true};const C=__oc.C;
  for(let i=0;i<10;i++){C.x=L.x+8;C.y=L.y;__oc.step(1/60,1)}const fol=L.st==='follow';
  /* walk it home: put the cat a little way along, step, repeat */
  let f=0;for(;f<60*60&&L.st==='follow';f++){const dx=L.door[0]-C.x,dy=L.door[1]-C.y,d=Math.hypot(dx,dy);if(d>4){C.x+=dx/d*1.3;C.y+=dy/d*1.3}__oc.step(1/60,1);C.hp=60;C.hurt=0}
  return{name:L.name,fol,home:L.st==='home',secs:Math.round(f/60),rep:SV.rep,ret:SV.stats.returned}});
 ok(!lp.none&&lp.fol,'a lost cat ('+lp.name+') hiding out there: found it, and it follows');
 ok(lp.home&&lp.ret===1,'walked it home in '+lp.secs+'s: '+lp.name+' is home, +15 good cat, a reward on the porch');
 const scare=await ev(()=>{fresh();SV.stats.trips=5;const r=Math.random;Math.random=()=>.1;lostStart();Math.random=r;const L=RUN.lost,C=__oc.C;for(let i=0;i<10;i++){C.x=L.x+8;C.y=L.y;__oc.step(1/60,1)}const was=L.st;C.inv=0;hurtCat(5);__oc.step(1/60,2);return{was,st:L.st}});
 ok(scare.was==='follow'&&scare.st==='lost','get hurt while it follows you: it panics and hides again');
 /* shots */
 await ev(()=>{fresh();const[x,y]=open();__oc.OCF.tp(x,y);CAM.init=false;for(let k=0;k<4;k++){const e=__oc.OCF.foe(k<3?'mouse':'rat',x+30+k*14,y+10);e.wt=99;e.rest=true}SV.stats.trips=5;const r=Math.random;Math.random=()=>.1;lostStart();Math.random=r;RUN.lost.x=x-30;RUN.lost.y=y;RUN.lost.st='follow';for(let i=0;i<20;i++)__oc.step(1/60,1)});
 await pg.waitForTimeout(300);await pg.screenshot({path:path.join(__dirname,'shots','goodcat.png')});
 console.log(errs.length?'  ERRORS: '+errs.join(' | '):'  no page errors');if(errs.length)fails++;
 console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails?1:0)})();
