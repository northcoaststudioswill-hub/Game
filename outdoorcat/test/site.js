/* The build site and the badges.  usage: node test/site.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage({viewport:{width:960,height:540}});const errs=[];let fails=0;pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForFunction(()=>window.__oc);
 const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};const ev=(f,a)=>pg.evaluate(f,a);
 await ev(()=>{window.__hold=true;localStorage.clear();__oc.OCF.reset();__oc.SV().cat={name:'MOCHI',coat:0,collar:0,girl:false};
  window.KB=__oc.KEYS;window.tap=(k,n)=>{KB[k]=true;__oc.step(1/60,1);KB[k]=false;__oc.step(1/60,n||1)};
  window.put=(x,y)=>{const C=__oc.C;C.x=x;C.y=y;C.up=null;C.z=0;C.down=false;C.inv=0;CAM.init=false};
  window.go=(trips,day)=>{__oc.SV().stats.trips=trips;__oc.OCF.home();TODAY=day||'quiet';__oc.OCF.go();__oc.OCF.clear();RUN.noTraffic=false;RUN.spawnTT=99;RUN.vehs=[];RUN.peds=[]}});
 const a=await ev(()=>{const S=CITY.site,P=nbPlaces(CITY),d=Math.round(Math.hypot(S.x-CITY.home.x,S.y-CITY.home.y));const gate=CITY.walk[((S.gate[1]/10)|0)*CITY.wcw+((S.gate[0]/10)|0)];
  const inside=CITY.walk[(((S.y+S.h-14)/10)|0)*CITY.wcw+(((S.x+S.w/2)/10)|0)];return{d,gate:!!gate,inside:!!inside,name:areaName(CITY,S.x+S.w/2,S.y+S.h/2),conts:CITY.cont.filter(c=>c.site).map(c=>c.kind).join(',')}});
 ok(a.d>=500&&a.d<=1800&&a.name==='THE BUILD SITE','a new house going up on an empty lot, '+a.d+' units from home: "'+a.name+'"');
 ok(a.gate&&a.inside,'a chain-link fence with a gate you can walk through');
 ok(a.conts==='lunchbox,toolbox,scrap','a lunchbox, a toolbox and the scrap pile');
 /* by day: the crew, the skid steer */
 const d=await ev(()=>{go(2);const S=CITY.site,C=__oc.C;put(S.gate[0],S.gate[1]);RUN.t=40;__oc.step(1/60,5);const crew=RUN.site.crew.length,K=RUN.site.skid;
  put(K.x,K.y);C.hp=catStats().hp;const hp=C.hp;RUN.site.skid.i=(RUN.site.skid.i+1)%4;__oc.step(1/60,1);const hit=hp-C.hp;
  return{crew,skid:!!K,hit,stage:siteStage()}});
 ok(d.crew===3,'by day: three in hard hats on site');
 ok(d.skid&&d.hit>=30,'the skid steer does not stop for cats (-'+d.hit+')');
 const dg=await ev(()=>{const C=__oc.C,K=RUN.site.skid;C.inv=0;C.hp=catStats().hp;const p=CITY.site.path[(K.i)%4];put(K.x+(p[0]-K.x)*.0+14,K.y+14);let hit=false;const h0=C.hp;for(let f=0;f<180;f++){C.x=C.x;__oc.step(1/60,1);RUN.foes=[];if(C.hp<h0)hit=true;C.inv=0}
  return{dodge:!!SV.stats.skidDodge,hit}});
 ok(dg.dodge||dg.hit,'stand close and let it go by: a near miss counts ('+(dg.dodge?'dodged':'clipped')+')');
 const sc=await ev(()=>{const S=CITY.site,C=__oc.C;C.down=false;C.hp=catStats().hp;const P=S.scaff;put(P.x+P.w/2,P.y+P.h+8);C.ax=0;C.ay=-1;const p=perchNear(CITY,C);if(p)jumpUp(p);return{p:p&&p.perch,h:p&&p.h,flag:!!SV.stats.scaffold}});
 ok(sc.p==='scaffold'&&sc.h>=20&&sc.flag,'the scaffolding along the frame is a high perch ('+sc.h+' up)');
 const lb=await ev(()=>{const S=CITY.site,C=__oc.C;C.up=null;const c=CITY.cont.find(c=>c.kind==='lunchbox');RUN.heat=0;/* one of the crew right there (busy: he only sees it) */const w=RUN.site.crew[0];w.x=c.x+30;w.y=c.y;w.gone=false;for(const p of RUN.site.crew)p.cool=99;put(c.x,c.y-8);RUN.search={c,t:0};for(let f=0;f<240&&RUN.search;f++){KB.KeyZ=true;w.x=c.x+30;w.y=c.y;__oc.step(1/60,1)}KB.KeyZ=false;
  return{looted:!!RUN.looted[c.id],heat:RUN.heat||0,lunch:SV.stats.lunch||0}});
 ok(lb.looted&&lb.heat>0&&lb.lunch===1,'raid the lunchbox with the crew right there: that is stealing (heat '+lb.heat.toFixed(1)+')');
 /* by night */
 const n=await ev(()=>{go(2);const S=CITY.site,C=__oc.C;put(S.gate[0],S.gate[1]+40);RUN.t=RAID.night+10;__oc.step(1/60,3);const w=RUN.site.watch;return{crew:RUN.site.crew.length,watch:!!w,dog:!!(w&&w.dog)}});
 ok(n.crew===0&&n.watch&&n.dog,'by night: the crew is gone, the watchman walks the fence with his dog');
 /* stages */
 const st=await ev(()=>{const r=[];for(const t of[0,2,4,7]){SV.stats.trips=t;r.push(siteStage())}return r.join(',')});
 ok(st==='0,1,2,3','it goes up over the trips: slab, frame, walls, roof ('+st+')');
 await ev(()=>{go(3);const S=CITY.site;put(S.gate[0],S.gate[1]+30);RUN.t=50;__oc.step(1/60,30)});await pg.waitForTimeout(500);await pg.screenshot({path:path.join(__dirname,'shots','site.png')});
 /* badges */
 const b=await ev(()=>{SV.badges={};achTick();const B=Object.keys(SV.badges);return{n:B.length,has:['gate','perch','site','lunch'].every(k=>SV.badges[k]),msg:banMsg}});
 ok(b.has&&/BADGE/.test(b.msg),'badges: '+b.n+' earned so far (out the gate, up on top, site inspector, free lunch...), with a banner');
 const bw=await ev(()=>{state='pause';pauseFrom='raid';SV.cam=1;tap('KeyQ');const n=Object.keys(SV.album||{}).length,pages=Math.max(1,Math.ceil(n/8))+1;for(let i=0;i<pages-1;i++)tap('ArrowRight');return{st:state,pg:albumPg,pages}});
 await pg.waitForTimeout(300);await pg.screenshot({path:path.join(__dirname,'shots','badges.png')});
 ok(bw.st==='album'&&bw.pg===bw.pages-1,'the badge wall is the last page of the scrapbook');
 console.log(errs.length?'  ERRORS: '+errs.join(' | '):'  no page errors');if(errs.length)fails++;
 console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails?1:0)})();
