/* Animals that make sense: they keep away unless provoked, birds never come for you; animal control keeps a record.
   usage: node test/realism.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage({viewport:{width:960,height:540}});const errs=[];let fails=0;pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForFunction(()=>window.__oc);
 const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};const ev=(f,a)=>pg.evaluate(f,a);
 await ev(()=>{window.__hold=true;localStorage.clear();__oc.OCF.reset();__oc.SV().cat={name:'MOCHI',coat:0,collar:0,girl:false};__oc.OCF.home();__oc.OCF.go();
  window.fresh=()=>{__oc.OCF.clear();const C=__oc.C;C.hp=60;C.inv=0;C.down=false;C.up=null;C.kx=C.ky=0;C.daze=0;C.held=0;C.stink=0;C.sneak=false;state='raid';RUN.overT=0;RUN.result=null;RUN.clouds=[];RUN.npcs=[];RUN.t=20};
  /* an open stretch of grass to stand on */
  window.open=()=>{for(let r=200;r<2000;r+=40)for(let a=0;a<12;a++){const x=CITY.home.x+Math.cos(a)*r,y=CITY.home.y+Math.sin(a)*r;let good=true;for(let dx=-80;dx<=80&&good;dx+=20)for(let dy=-80;dy<=80&&good;dy+=20)if(mapBlocked(CITY,x+dx,y+dy,6))good=false;if(good)return[x,y]}return[CITY.home.x,CITY.home.y]}});
 /* walking past: shy animals keep away and nobody attacks */
 const past=await ev(()=>{const out={};for(const k of['squirrel','raccoon','deer','dog','alleycat']){fresh();const[x,y]=open();__oc.OCF.tp(x,y);const C=__oc.C;
   /* alley cat and dog: spawned with their patch somewhere else, so you are only passing by */
   const e=__oc.OCF.foe(k,x+50,y);if(k==='alleycat'||k==='dog'){e.hx=x+400;e.hy=y}let close=1e9;for(let f=0;f<60*6;f++){C.x=x+Math.sin(f/60)*30;C.y=y;__oc.step(1/60,1);close=Math.min(close,Math.hypot(e.x-C.x,e.y-C.y))}out[k]={hp:C.hp,close:Math.round(close)}}return out});
 ok(Object.values(past).every(v=>v.hp===60),'walking past a squirrel, raccoon, deer, loose dog and an alley cat off its patch: nobody attacks ('+Object.entries(past).map(([k,v])=>k+' kept '+v.close).join(', ')+')');
 ok(past.squirrel.close>20&&past.raccoon.close>20,'the squirrel and the raccoon kept their distance');
 /* on its patch: the alley cat warns first, then fights if you stay */
 const terr=await ev(()=>{fresh();const[x,y]=open();__oc.OCF.tp(x,y);const C=__oc.C;const e=__oc.OCF.foe('alleycat',x+40,y);let warnAt=-1,hitAt=-1;
  for(let f=0;f<60*10;f++){C.x=x;C.y=y;__oc.step(1/60,1);if(warnAt<0&&e.prov>0)warnAt=f;if(hitAt<0&&C.hp<60)hitAt=f}return{warn:+(warnAt/60).toFixed(1),hit:+(hitAt/60).toFixed(1)}});
 ok(terr.warn>=0&&terr.hit>terr.warn+2,'an alley cat on its patch hisses first ('+terr.warn+'s), and only goes for you after you stay ('+terr.hit+'s)');
 const walkon=await ev(()=>{fresh();const[x,y]=open();__oc.OCF.tp(x,y);const C=__oc.C;const e=__oc.OCF.foe('alleycat',x+40,y);for(let f=0;f<60*8;f++){if(f>60*1.4){C.x=Math.min(x+800,C.x+1.6)}__oc.step(1/60,1)}return{hp:C.hp}});
 ok(walkon.hp===60,'hissed at, you walk on: it lets you go');
 /* hit something and it fights back, then runs for it when it is losing */
 const back=await ev(()=>{fresh();const[x,y]=open();__oc.OCF.tp(x,y);const C=__oc.C;C.hp=9999;const e=__oc.OCF.foe('raccoon',x+20,y);C.ax=1;C.ay=0;hurtFoe(e,8,'claw');let hit=false,ran=false;
  for(let f=0;f<60*12;f++){__oc.step(1/60,1);if(C.hp<9999)hit=true;if(f%70===0&&!e.dead&&Math.hypot(e.x-C.x,e.y-C.y)<30)hurtFoe(e,6,'claw');if(e.flee>0&&!e.dead)ran=true;C.hp=Math.max(C.hp,9000)}return{hit,ran}});
 ok(back.hit&&back.ran,'clawed a raccoon: it fought back, then ran for it when it was losing '+JSON.stringify(back));
 /* birds never come for you */
 const birds=await ev(()=>{const out={};for(const k of['hawk','owl','crow']){fresh();const[x,y]=open();__oc.OCF.tp(x,y);const C=__oc.C;const e=__oc.OCF.foe(k,x+70,y,{al:true,aw:1});let flew=false;
   for(let f=0;f<60*12;f++){C.x=x+Math.sin(f/40)*40;C.y=y;__oc.step(1/60,1);if(e.st==='fly')flew=true}out[k]={hp:C.hp,flew}}return out});
 ok(Object.values(birds).every(v=>v.hp===60),'a hawk, an owl and a crow around the cat for 12s: none of them came for it');
 ok(Object.values(birds).every(v=>v.flew),'walking up on them, they take off');
 const stalk=await ev(()=>{fresh();const[x,y]=open();__oc.OCF.tp(x,y);const C=__oc.C;const e=__oc.OCF.foe('hawk',x+120,y);e.st='perch';e.t=99;e.z=0;__oc.KEYS.KeyV=true;
  let f=0;for(;f<60*10&&e.st!=='fly'&&Math.hypot(e.x-C.x,e.y-C.y)>26;f++){C.x+=.6;__oc.step(1/60,1)}C.ax=1;C.ay=0;const d=Math.hypot(e.x-C.x,e.y-C.y);__oc.KEYS.KeyV=false;if(e.st!=='fly'){C.combo=0;clawHit()}return{d:Math.round(d),gone:!!e.dead,flew:e.st==='fly'}});
 ok(stalk.gone,'sneaking up on a hawk on the ground: close enough ('+stalk.d+') to swipe, and it is chased off (counts for Erin)');
 /* the coyote hunts after dark, but not near people */
 const coy=await ev(()=>{fresh();RUN.t=RAID.night+10;const[x,y]=open();__oc.OCF.tp(x,y);const C=__oc.C;const e=__oc.OCF.foe('coyote',x+120,y);let hit=false;for(let f=0;f<60*8;f++){C.x=x;C.y=y;__oc.step(1/60,1);if(C.hp<60)hit=true;C.hp=60;C.inv=0}
  fresh();RUN.t=RAID.night+10;__oc.OCF.tp(x,y);RUN.noTraffic=false;RUN.spawnTT=99;const p=pedSpawnAt('walker',x-30,y);p.free=true;const e2=__oc.OCF.foe('coyote',x+120,y);let hit2=false,cl=1e9;for(let f=0;f<60*8;f++){C.x=x;C.y=y;__oc.step(1/60,1);RUN.vehs=[];RUN.peds=[p];if(C.hp<60)hit2=true;C.hp=60;cl=Math.min(cl,Math.hypot(e2.x-C.x,e2.y-C.y))}
  return{hit,hit2,cl:Math.round(cl)}});
 ok(coy.hit&&!coy.hit2,'after dark a coyote hunts a cat alone in the open, but backs off with a person standing there (closest '+coy.cl+')');
 /* night raccoons are after the bins, not you */
 const rac=await ev(()=>{fresh();RUN.t=RAID.night+10;let c=null,sx=0,sy=0;for(const k of CITY.cont){if(k.kind!=='can'||RUN.looted[k.id])continue;for(let a=0;a<8&&!c;a++){const x=k.x+Math.cos(a)*60,y=k.y+Math.sin(a)*60;if(!mapBlocked(CITY,x,y,8)&&mapLOS(CITY,x,y,k.x,k.y)){c=k;sx=x;sy=y}}if(c)break}const C=__oc.C;__oc.OCF.tp(c.x+300,c.y);const e=__oc.OCF.foe('raccoon',sx,sy,{night:1});
  const n0=Object.keys(RUN.looted).length;for(let f=0;f<60*14&&Object.keys(RUN.looted).length===n0;f++){C.x=c.x+300;C.y=c.y;__oc.step(1/60,1)}return{got:Object.keys(RUN.looted).length>n0,hp:C.hp}});
 ok(rac.got&&rac.hp===60,'after dark a raccoon walked to a bin and emptied it before you got there, and left you alone '+JSON.stringify(rac));
 /* the record: three strikes */
 const rec=await ev(()=>{const res=[];const C=__oc.C;SV.stash={tuna:6,cap:10};SV.lvl=4;SV.deco.owned.bed=1;SV.nb=SV.nb||{};SV.nb.PIP={rel:3,q:1,given:false,prog:0,met:true,mk:0,has:0,fav:null};
  for(let k=0;k<3;k++){fresh();heatStart();RUN.heat=3.2;caught();res.push({s:RUN.result.strike,fine:RUN.result.fine,pd:RUN.result.putdown})}
  const stashAfter2=Object.values(SV.stash).reduce((a,b)=>a+b,0);newCat();return{res,stashAfter2,lvl:SV.lvl,stash:Object.keys(SV.stash).length,bed:!!SV.deco.owned.bed,stone:!!SV.deco.owned.stone,pip:SV.nb.PIP.rel,state,lost:SV.lost}});
 ok(rec.res[0].s===1&&rec.res[1].s===2&&rec.res[1].fine>0&&rec.res[2].pd,'caught with 3 paws: strike 1; strike 2 and Will pays a fine ('+rec.res[1].fine+' things from the stash); strike 3 and they keep the cat');
 ok(rec.lvl===1&&rec.stash===0&&rec.bed&&rec.stone&&rec.pip===3&&rec.state==='cat','a new cat starts over; the yard, the neighbors and a stone for '+rec.lost+' stay');
 const low=await ev(()=>{__oc.SV().cat={name:'MOCHI',coat:0,collar:0,girl:false};state='home';__oc.OCF.go();fresh();heatStart();RUN.heat=1.4;caught();return{s:RUN.result?RUN.result.strike:0,vet:!!(RUN.inside&&RUN.inside.id==='vet'),rec:SV.strikes||0}});
 ok(low.vet&&low.rec===0,'caught with only 1 paw: no strike, dropped at the vet to sneak out');
 const clean=await ev(()=>{SV.strikes=1;SV.clean=0;for(let k=0;k<3;k++){state='home';__oc.OCF.go();fresh();heatStart();extractNow()}return{rec:SV.strikes}});
 ok(clean.rec===0,'three clean trips home take a strike off the record');
 console.log(errs.length?'  ERRORS: '+errs.join(' | '):'  no page errors');if(errs.length)fails++;
 console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails?1:0)})();
