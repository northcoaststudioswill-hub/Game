/* Indoors: the thrift store, the kitchen, Will and Erin's house.  usage: node test/indoors.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage({viewport:{width:960,height:540}});const errs=[];let fails=0;pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForFunction(()=>window.__oc);
 const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};const ev=(f,a)=>pg.evaluate(f,a);const S=n=>pg.screenshot({path:path.join(__dirname,'shots',n+'.png')});
 await ev(()=>{window.__hold=true;localStorage.clear();__oc.OCF.reset();__oc.SV().cat={name:'MOCHI',coat:0,collar:0,girl:false};__oc.OCF.home();
  window.go=()=>{state='home';TODAY='quiet';__oc.OCF.go();RUN.foes=RUN.foes.filter(e=>false);RUN.vehs=[];const C=__oc.C;C.hp=60;C.inv=0;C.down=false;heatStart()};
  window.press=k=>{__oc.KEYS[k]=true;__oc.step(1/60,1);__oc.KEYS[k]=false;__oc.step(1/60,1)};
  window.search=c=>{const C=__oc.C;C.x=c.x;C.y=c.y+10;RUN.search={c,t:0};__oc.KEYS.KeyZ=true;for(let i=0;i<220&&RUN.search;i++)__oc.step(1/60,1);__oc.KEYS.KeyZ=false;__oc.step(1/60,40)}});
 /* the thrift store door: open only when someone goes through, shut at night */
 const dr=await ev(()=>{go();const d=CITY.doors.find(d=>d.id==='thrift');const C=__oc.C;C.x=d.x;C.y=d.y;RUN.t=5;const shut=nearThing();RUN.t=15;const open=nearThing();RUN.t=RAID.night+1;const nt=nearThing();RUN.t=15;return{shut:shut&&shut.n,open:open&&open.n,nt:nt&&nt.n}});
 ok(/WAIT/.test(dr.shut)&&/SLIP IN/.test(dr.open)&&/SHUT/.test(dr.nt),'the thrift store door: "'+dr.shut+'", then "'+dr.open+'", and at night "'+dr.nt+'"');
 const inn=await ev(()=>{const cityFoes=RUN.foes.length,cityCont=RUN.cont.length;press('KeyZ');return{inside:RUN.inside&&RUN.inside.id,room:RUN.M.n,staff:RUN.peds.filter(p=>p.staff).length,duchess:RUN.foes.some(e=>e.name==='DUCHESS'),cityCont}});
 ok(inn.inside==='thrift'&&inn.staff===3&&inn.duchess,'slipped in: '+inn.room+', a clerk and two shoppers, and Duchess the store cat');
 await ev(()=>{CAM.init=false;__oc.step(1/60,20)});await pg.waitForTimeout(300);await S('in-thrift');
 /* shoplifting in front of the clerk: heat, then put out */
 const sh=await ev(()=>{const clerk=RUN.peds.find(p=>p.staff==='clerk');const c=RUN.M.cont.find(c=>c.kind==='bargain');clerk.x=c.x+120;clerk.y=c.y;clerk.st='idle';RUN.pack=[];const C=__oc.C;
  search(c);const got=RUN.pack.length,heat=+(RUN.heat||0).toFixed(2);let f=0;for(;f<60*8&&RUN.inside;f++){__oc.step(1/60,1);C.inv=0}return{got,heat,out:!RUN.inside,kept:RUN.pack.length,secs:+(f/60).toFixed(1),near:Math.round(Math.hypot(C.x-CITY.doors[0].x,C.y-CITY.doors[0].y))}});
 ok(sh.got>0&&sh.heat>0,'took '+sh.got+' from the bargain bin with the clerk watching: heat '+sh.heat);
 ok(sh.out&&sh.kept===sh.got-1&&sh.near<40,'the clerk caught the cat ('+sh.secs+'s) and carried it out the door, keeping the last thing it grabbed');
 /* the kitchen: fryers, mice, the walk-in */
 const kt=await ev(()=>{go();const d=CITY.doors.find(d=>d.id==='kitchen');const C=__oc.C;C.x=d.x;C.y=d.y;RUN.t=30;press('KeyZ');const inside=RUN.inside&&RUN.inside.id;for(const p of RUN.peds)p.see=0;
  const M=RUN.M;C.x=M.hot.x+40;C.y=M.hot.y+10;C.inv=0;for(let i=0;i<60;i++){__oc.step(1/60,1);C.x=M.hot.x+40;C.y=M.hot.y+10}const burnt=60-C.hp;C.hp=60;
  const cook=RUN.peds.find(p=>p.staff==='cook');const m=RUN.foes.find(e=>e.kind==='mouse');SV.rep=0;C.x=m.x-10;C.y=m.y;/* the cook right there, nothing between */cook.x=m.x-10;cook.y=m.y+22;C.ax=1;C.ay=0;C.combo=0;clawHit();const rep=SV.rep;
  for(const p of RUN.peds)p.see=0;const f=M.cont.find(c=>c.kind==='fridge');RUN.pack=[];C.mouth=null;search(f);return{inside,burnt,rep,fridge:RUN.pack.slice().concat(C.mouth?[C.mouth]:[]),mouse:!!m.dead}});
 ok(kt.inside==='kitchen'&&kt.burnt>0,'in the back door of the kitchen; standing at the fryers you get spattered (-'+kt.burnt+')');
 ok(kt.mouse&&kt.rep>=2,'caught a kitchen mouse in front of the cook: +'+kt.rep+' good cat');
 ok(kt.fridge.length>=2,'the walk-in fridge: '+kt.fridge.join(', '));
 await ev(()=>{CAM.init=false;__oc.step(1/60,20)});await pg.waitForTimeout(300);await S('in-kitchen');
 const out=await ev(()=>{const M=RUN.M,C=__oc.C;C.x=14;C.y=M.exit.y;__oc.step(1/60,2);const n=nearThing();press('KeyZ');return{n:n&&n.n,city:RUN.M===CITY,inside:!!RUN.inside,cont:RUN.cont.length}});
 ok(out.n==='GO BACK OUT'&&out.city&&!out.inside&&out.cont>0,'back out the door: the street is just as you left it');
 /* Will and Erin's house */
 const hs=await ev(()=>{state='home';__oc.OCF.home();const C=__oc.C;C.x=160;C.y=50;__oc.step(1/60,2);press('KeyZ');const st=state;const s0=Object.values(SV.stash).reduce((a,b)=>a+(b||0),0);
  const T=k=>{const t=houseTargets().find(t=>t.k===k);C.x=t.x;C.y=t.y;__oc.step(1/60,2);press('KeyZ')};T('under');T('counter');T('bowl');T('nap');const s1=Object.values(SV.stash).reduce((a,b)=>a+(b||0),0);
  const left=houseTargets().map(t=>t.k).filter(k=>!/^gift/.test(k)).join(',');const buff=Object.assign({},SV.buff);T('door');const back=state;return{st,gained:s1-s0,left,buff,back}});
 ok(hs.st==='house'&&hs.gained===2&&hs.left==='door,couch,louie,shelf'&&hs.buff.fed&&hs.buff.rested&&hs.back==='home',"through the cat door: under the couch and off the counter (+2 for the stash), ate, napped; once a day each; back out to the yard");
 await ev(()=>{state='house';const C=__oc.C;C.x=150;C.y=150;CAM.init=false;__oc.step(1/60,20);state='house'});await pg.waitForTimeout(300);await S('in-house');
 const bf=await ev(()=>{state='home';__oc.OCF.home();SV.buff={fed:1,rested:1};const s=catStats();__oc.OCF.go();return{hp:__oc.C.hp,max:s.hp,ch:__oc.C.charges,base:s.charges,left:SV.buff}});
 ok(bf.hp===bf.max+15&&bf.ch===bf.base+1&&!bf.left,'out the gate well fed and well rested: '+bf.hp+' health, '+bf.ch+' pounces');
 /* the new rooms */
 const into=async id=>ev(id=>{go();const d=CITY.doors.find(d=>d.id===id);const C=__oc.C;C.x=d.x;C.y=d.y;RUN.t=15;const n=nearThing();press('KeyZ');return{n:n&&n.n,inside:RUN.inside&&RUN.inside.id}},id);
 const ga=await into('garage');ok(ga.inside==='garage','"'+ga.n+'": in Marcus\'s garage');
 const gm=await ev(()=>{const m=RUN.peds.find(p=>p.staff==='marcus');const j=RUN.M.cont.find(c=>c.kind==='betjar');m.x=j.x+30;m.y=j.y+20;RUN.pack=[];search(j);let f=0;for(;f<60*4&&RUN.inside;f++)__oc.step(1/60,1);return{got:RUN.pack.slice(),still:!!RUN.inside}});
 ok(gm.got.includes('coin')&&gm.still,'his betting jar: '+gm.got.join(', ')+'; Marcus complains but never throws you out');
 await ev(()=>{CAM.init=false;__oc.step(1/60,20)});await pg.waitForTimeout(300);await S('in-garage');
 const el=await into('elder');const ep=await ev(()=>{const M=RUN.M,C=__oc.C;const sp=k=>M.specials.find(s=>s.k===k);const ph=sp('photos');C.x=ph.x;C.y=ph.y+8;__oc.step(1/60,2);const n=nearThing();press('KeyZ');const msg=banMsg;
  C.hp=10;const bk=sp('basket');C.x=bk.x;C.y=bk.y+8;__oc.step(1/60,2);press('KeyZ');return{n:n&&n.n,msg,hp:C.hp}});
 ok(el.inside==='elder'&&/FAIRLOOK GROVE/.test(ep.msg)&&ep.hp===60,"the Elder's sitting room: the photos (\""+ep.msg.slice(0,60)+'..."), and a nap in her yarn basket: full health');
 await ev(()=>{CAM.init=false;__oc.step(1/60,20)});await pg.waitForTimeout(300);await S('in-elder');
 const tr=await into('tree');const tb=await ev(()=>{const M=RUN.M,C=__oc.C;const b=M.specials.find(s=>s.k==='binoc');C.x=b.x;C.y=b.y+8;__oc.step(1/60,2);press('KeyZ');return{msg:banMsg,tip:(SP.city.tip||[]).some(c=>c.kind==='tdig')}});
 ok(tr.inside==='tree'&&tb.tip,"up Pip's treehouse: through the binoculars, a treasure marked on the map");
 await ev(()=>{CAM.init=false;__oc.step(1/60,20)});await pg.waitForTimeout(300);await S('in-tree');
 /* the vet: caught with little heat */
 const vt=await ev(()=>{go();RUN.pack=['tuna','cap','marble'];heatStart();RUN.heat=1.2;caught();const at=RUN.inside&&RUN.inside.id,st=state,pack=RUN.pack.length;
  for(const p of RUN.peds)p.see=0;const bag=RUN.cont.find(c=>c.kind==='mybag');search(bag);const back=RUN.pack.length;const M=RUN.M,C=__oc.C;C.x=14;C.y=M.exit.y;__oc.step(1/60,2);press('KeyZ');return{at,st,pack,back,out:RUN.M===CITY,state}});
 ok(vt.at==='vet'&&vt.st==='raid'&&vt.pack===0,'caught by animal control with a paw of heat: dropped at the vet, not the end (your things at the desk)');
 ok(vt.back===3&&vt.out&&vt.state==='raid','got your things back from the desk and slipped out the back door: still on the trip');
 const vt2=await ev(()=>{go();heatStart();RUN.heat=1.2;caught();const tech=RUN.peds.find(p=>p.staff==='tech');const C=__oc.C;tech.x=C.x+30;tech.y=C.y;tech.st='idle';let f=0;for(;f<60*6&&state==='raid'&&!RUN.result;f++){__oc.step(1/60,1);C.inv=0}return{res:RUN.result&&RUN.result.caught}});
 ok(vt2.res,'caught again by a vet tech: Will has to come and get you');
 /* Play Together: each cat goes in on its own */
 const pt=await ev(()=>{state='home';const d1=mkDev('tq1','A'),d2=mkDev('tq2','B');partyStart([{seat:0,dev:d1,look:{name:'A',coat:0,collar:0},house:'HOME'},{seat:1,dev:d2,look:{name:'B',coat:2,collar:1},house:'HOME'}]);RUN.vehs=[];
  const[a,b]=PARTY,th=CITY.doors.find(d=>d.id==='thrift'),kt=CITY.doors.find(d=>d.id==='kitchen');RUN.t=15;useP(a);C.x=th.x;C.y=th.y;goInside(th);useP(b);spaceUse('city');C.x=kt.x;C.y=kt.y;goInside(kt);
  const sp=[a.c.space,b.c.space];__oc.step(1/60,30);const peds={a:SP.thrift.peds.length,b:SP.kitchen.peds.length};useP(a);spaceUse('thrift');goOutside();__oc.step(1/60,30);const sp2=[a.c.space,b.c.space];
  for(const p of PARTY)p.cam.init=false;__oc.step(1/60,5);const r={sp,sp2,peds,city:SP.city.cont.length>0};return r});
 ok(pt.sp.join()==='thrift,kitchen'&&pt.peds.a===3&&pt.peds.b===2,'Play Together: cat 1 in the thrift store and cat 2 in the kitchen at the same time, each place running');
 ok(pt.sp2.join()==='city,kitchen'&&pt.city,'cat 1 comes back out to the street while cat 2 is still in the kitchen');
 await pg.waitForTimeout(300);await S('in-party');await ev(()=>{partyQuit();partyLeave()});
 console.log(errs.length?'  ERRORS: '+errs.join(' | '):'  no page errors');if(errs.length)fails++;
 console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails?1:0)})();
