/* The Crow's market and the difficulty modes.  usage: node test/market.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage({viewport:{width:960,height:540}});const errs=[];let fails=0;pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForFunction(()=>window.__oc);
 const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};const ev=(f,a)=>pg.evaluate(f,a);
 await ev(()=>{window.__hold=true;localStorage.clear();__oc.OCF.reset();__oc.SV().cat={name:'MOCHI',coat:0,collar:0,girl:false};__oc.SV().stats.trips=5;SV.tutDone=1;
  window.KB=__oc.KEYS;window.tap=(k,n)=>{KB[k]=true;__oc.step(1/60,1);KB[k]=false;__oc.step(1/60,n||1)};
  window.put=(x,y)=>{const C=__oc.C;C.x=x;C.y=y;C.up=null;C.z=0;C.down=false;C.inv=0;CAM.init=false}});
 /* the stall */
 const a=await ev(()=>{__oc.OCF.home();Object.assign(SV.stash,{cap:7,feather:4,string:5,wing:2,watch:1});const C=__oc.C;C.x=MKTPT.x;C.y=MKTPT.y+6;__oc.step(1/60,3);const pr=PROMPT&&PROMPT.k;tap('KeyZ');return{pr,st:state,want:mktWant().length}});
 ok(a.pr==='market'&&a.st==='market'&&a.want===3,'the Crow keeps a stall in the yard; he WANTS three things this week');
 await pg.waitForTimeout(300);await pg.screenshot({path:path.join(__dirname,'shots','market.png')});
 const s=await ev(()=>{const W=mktWant()[0];SV.stash[W]=(SV.stash[W]||0)+1;const vw=mktValue(W),base=ITEMS[W].v;mktCol=0;const L=mktStash();mktSel=L.indexOf('watch');const s0=mktS().shinies;tap('KeyZ');const got=mktS().shinies-s0;
  const n0=Object.values(SV.stash).reduce((a,b)=>a+b,0);tap('KeyC');const n1=Object.values(SV.stash).reduce((a,b)=>a+b,0);return{vw,base,got,watch:ITEMS.watch.v,junk:n0-n1,kept:SV.stash.cap,sh:mktS().shinies}});
 ok(s.got===s.watch,'sell from the stash for shinies (a wristwatch: '+s.got+')');
 ok(s.vw>=Math.round(s.base*2.5)-1,'what he wants is worth two and a half times as much ('+s.base+' to '+s.vw+')');
 ok(s.junk>=10&&s.kept===1,'CLEAR OUT JUNK sells the cheap duplicates and keeps one of each ('+s.junk+' sold, '+s.sh+' shinies)');
 const b=await ev(()=>{mktS().shinies=2000;const buy=id=>{mktCol=1;mktSel=MKT.findIndex(g=>g.id===id);tap('KeyZ')};const p0=catStats().pack,c0=COLLARS.length,l0=SV.lvl;
  buy('col_bell');buy('birdbath');buy('satchel');buy('pouch');buy('seed');buy('seed');const p1=catStats().pack;const again=(()=>{const s0=mktS().shinies;buy('pouch');return mktS().shinies===s0})();
  return{col:COLLARS.length===c0+1&&COLLARS[COLLARS.length-1][0]==='GOLD BELL',deco:!!SV.deco.owned.birdbath,next:!!mktS().next.satchel,p0,p1,lvl:SV.lvl-l0,again,seedP:mktPrice(MKT.find(g=>g.id==='seed'))}});
 ok(b.col&&b.deco,'buy a GOLD BELL collar (on the cat screen now) and a bird bath (in the toy box)');
 ok(b.p1===b.p0+1&&b.again,'a sewn pouch: one more to carry, for good (and only once)');
 ok(b.lvl===2&&b.seedP===550,'seeds of knowing: a skill point each, dearer every time (now '+b.seedP+')');
 const t=await ev(()=>{const base=catStats().pack;state='home';__oc.OCF.go();const inTrip=catStats().pack;__oc.OCF.home();const after=catStats().pack;return[base,inTrip,after]});
 ok(t[1]===t[0]+2&&t[2]===t[0],'a bigger satchel: two more things, next trip only ('+t.join(' / ')+')');
 const m=await ev(()=>{mktS().next.map=1;__oc.OCF.go();const n=RUN.digs.filter(d=>d.found).length;__oc.OCF.home();return n});
 ok(m>=3,'a map scrap: the best buried things marked ('+m+')');
 /* difficulty */
 const d=await ev(()=>{const r={};const L=setItems();r.has=L.some(x=>x[0]==='mode');
  for(const mode of['outdoor','cozy','feral']){SV.mode=mode;__oc.OCF.go();__oc.OCF.clear();const C=__oc.C;C.hp=60;C.inv=0;hurtCat(10);r[mode]=60-C.hp;RUN.heat=0;heatAdd(1,'');r[mode+'h']=+RUN.heat.toFixed(2);__oc.OCF.home()}
  SV.mode='cozy';__oc.OCF.go();__oc.OCF.clear();const C=__oc.C;C.hp=60;C.inv=0;const v=vSpawn('car',{min:0,max:1e9});v.x=C.x+5;v.y=C.y;runOver(v);r.cozyCar={down:!!C.down,hp:C.hp};
  C.down=false;C.inv=0;RUN.heat=4;caught();r.cozyCaught=RUN.inside&&RUN.inside.id;__oc.OCF.clear();__oc.OCF.home();SV.mode='outdoor';return r});
 ok(d.has,'Settings: DIFFICULTY');
 ok(d.cozy<d.outdoor&&d.feral>d.outdoor&&d.cozyh<d.outdoorh&&d.feralh>d.outdoorh,'COZY softer, FERAL harder (a 10 bite: '+d.cozy+' / '+d.outdoor+' / '+d.feral+'; heat '+d.cozyh+' / '+d.outdoorh+' / '+d.feralh+')');
 ok(!d.cozyCar.down&&d.cozyCar.hp>0,'COZY: a car knocks you down instead of running you over (hp '+d.cozyCar.hp+')');
 ok(d.cozyCaught==='vet','COZY: animal control only ever takes you to the vet');
 console.log(errs.length?'  ERRORS: '+errs.join(' | '):'  no page errors');if(errs.length)fails++;
 console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails?1:0)})();
