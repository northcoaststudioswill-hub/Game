/* More to find: new spots, buried things, the treasures and their sets.  usage: node test/loot.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage({viewport:{width:960,height:540}});const errs=[];let fails=0;pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForFunction(()=>window.__oc);
 const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};const ev=(f,a)=>pg.evaluate(f,a);const S=n=>pg.screenshot({path:path.join(__dirname,'shots',n+'.png')});
 await ev(()=>{window.__hold=true;localStorage.clear();__oc.OCF.reset();__oc.SV().cat={name:'MOCHI',coat:0,collar:0,girl:false};__oc.OCF.home();
  window.go=(d,keep)=>{state='home';TODAY=d||'quiet';SV.stats.trips=Math.max(3,SV.stats.trips);__oc.OCF.go();if(keep){RUN.foes=[];RUN.vehs=[]}else __oc.OCF.clear();RUN.npcs=[];const C=__oc.C;C.hp=60;C.inv=0;C.down=false;heatStart()};
  window.search=c=>{const C=__oc.C;__oc.OCF.tp(c.x,c.y+10);RUN.search={c,t:0};__oc.KEYS.KeyZ=true;__oc.step(1/60,240);__oc.KEYS.KeyZ=false;__oc.step(1/60,40)}});
 const sp=await ev(()=>{const n={};for(const c of CITY.cont)n[c.kind]=(n[c.kind]||0)+1;return{flib:n.flib||0,drain:n.drain||0,compost:n.compost||0,sandbox:n.sandbox||0,tr:CITY.tdig.length}});
 ok(sp.flib>=15&&sp.drain>=30&&sp.compost>=25&&sp.sandbox>=2&&sp.tr===15,'new spots in town: '+JSON.stringify(sp));
 const rc=await ev(()=>{const M=CITY,G=M.wG;let bad=0;for(const t of M.tdig){const c=((t.y/G)|0)*M.wcw+((t.x/G)|0);if(!M.walk[c])bad++}return bad});ok(rc===0,'every treasure can be walked to');
 /* new finds from the new spots */
 const fd=await ev(()=>{go();const got=new Set();for(const k of['flib','drain','compost','sandbox']){const c=CITY.cont.find(c=>c.kind===k&&!RUN.looted[c.id]);RUN.pack=[];search(c);for(const it of RUN.pack)got.add(it)}return[...got]});
 ok(fd.length>=3,'searched a little free library, a storm drain, a compost bin and a sandbox: '+fd.join(', '));
 /* buried: invisible until you are right on it, or sneaking near */
 const bu=await ev(()=>{go();const d=RUN.digs.find(d=>d.kind==='dig');const C=__oc.C;__oc.OCF.tp(d.x+150,d.y);__oc.step(1/60,5);const hidden=!d.found&&!nearThing();
  __oc.KEYS.KeyV=true;__oc.OCF.tp(d.x+60,d.y);__oc.step(1/60,5);__oc.KEYS.KeyV=false;const sniffed=d.found;RUN.pack=[];search(d);return{hidden,sniffed,got:RUN.pack.slice(),dug:!!RUN.looted[d.id]}});
 ok(bu.hidden&&bu.sniffed&&bu.dug&&bu.got.length,'something buried: nothing shows from afar, sneaking near you smell it, hold A to dig: '+bu.got.join(', '));
 /* a treasure: dig it up, bring it home, it is on the shelf; lose it and it goes back */
 const tr=await ev(()=>{go();const d=RUN.digs.find(d=>d.treasure==='t_bell');d.found=true;RUN.pack=[];search(d);const inPack=RUN.pack.includes('t_bell');extractNow();return{inPack,shelf:!!(SV.treasure&&SV.treasure.t_bell),line:(RUN.result.trNew||[]).join(),stash:SV.stash.t_bell||0}});
 ok(tr.inPack&&tr.shelf&&tr.line==='t_bell'&&!tr.stash,"THE ELDER'S DINNER BELL dug up in the Elder's roses, brought home: on the treasure shelf");
 const back=await ev(()=>{go();const n1=RUN.digs.filter(d=>d.kind==='tdig').length;const d=RUN.digs.find(d=>d.treasure==='t_dice');d.found=true;RUN.pack=[];search(d);__oc.C.inv=0;hurtCat(999);go();return{n1,again:RUN.digs.some(d=>d.treasure==='t_dice'),bell:RUN.digs.some(d=>d.treasure==='t_bell')}});
 ok(back.n1===14&&back.again&&!back.bell,'next trip: 14 treasures still out there; knocked out carrying the dice, they are back under the fence next time');
 /* a set: the family set gives a carrying slot */
 const st=await ev(()=>{const p0=catStats().pack;go();for(const id of['t_gring','t_ptag','t_dice','t_phone0']){const d=RUN.digs.find(d=>d.treasure===id);d.found=true;RUN.pack=[];search(d);extractNow();go()}return{p0,p1:catStats().pack,set:!!(SV.trSets&&SV.trSets[0])}});
 ok(st.set&&st.p1===st.p0+1,'THE FAMILY SET complete: carry one more thing ('+st.p0+' to '+st.p1+')');
 /* yard sale: rich tables, sellers watching */
 const ys=await ev(()=>{go('yardsale',true);const t=RUN.cont.filter(c=>c.kind==='sale'),sellers=RUN.peds.filter(p=>p.seller).length;RUN.noTraffic=false;/* a table its seller can see */const sees=(p,c)=>p.seller&&Math.hypot(p.x-c.x,p.y-c.y)<80&&mapLOS(RUN.M,p.x,p.y,c.x,c.y);const c=t.find(c=>RUN.peds.some(p=>sees(p,c)))||t[0];const near=RUN.peds.find(p=>sees(p,c));RUN.pack=[];search(c);return{tables:t.length,sellers,heat:+(RUN.heat||0).toFixed(2),got:RUN.pack.length,near:!!near}});
 ok(ys.tables>=8&&ys.sellers>=4&&ys.got>0&&(!ys.near||ys.heat>0),'YARD SALE: '+ys.tables+' tables, '+ys.sellers+' sellers; took '+ys.got+' from one'+(ys.near?' with the seller watching: heat '+ys.heat:''));
 /* the crow points at a treasure too */
 const cw=await ev(()=>{SV.m.CROW.ix=1;SV.tipToday=true;go();return{tip:(RUN.tip||[]).some(c=>c.kind==='tdig')}});ok(cw.tip,"the Crow's tip now marks one of the treasures as well");
 /* shots: the shelf page, a mound */
 await ev(()=>{state='stash';stashPage=2});await pg.waitForTimeout(250);await S('loot-shelf');
 await ev(()=>{state='stash';stashPage=0});await pg.waitForTimeout(250);await S('loot-stash');
 await ev(()=>{go();const d=RUN.digs.find(d=>d.kind==='tdig');d.found=true;__oc.OCF.tp(d.x+30,d.y+30);CAM.init=false;__oc.step(1/60,20);state='raid'});await pg.waitForTimeout(300);await S('loot-mound');
 console.log(errs.length?'  ERRORS: '+errs.join(' | '):'  no page errors');if(errs.length)fails++;
 console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails?1:0)})();
