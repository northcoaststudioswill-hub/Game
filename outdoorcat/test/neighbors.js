/* The neighbors: houses, days on the sidewalks, talking, asks, friendship.  usage: node test/neighbors.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage({viewport:{width:960,height:540}});const errs=[];let fails=0;pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForFunction(()=>window.__oc);
 const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};const ev=(f,a)=>pg.evaluate(f,a);
 await ev(()=>{window.__hold=true;localStorage.clear();__oc.OCF.reset();__oc.SV().cat={name:'MOCHI',coat:0,collar:0,girl:false};__oc.OCF.home();__oc.OCF.go();
  window.N=id=>RUN.npcs.find(n=>n.id===id);window.safe=()=>{const C=__oc.C;C.hp=60;C.down=false;C.inv=0;state='raid';RUN.overT=0;RUN.foes=[];RUN.vehs=[];RUN.peds=[];RUN.noTraffic=true};
  window.talkAll=n=>{nbTalk(n);for(let i=0;i<20&&RUN.nbTalk;i++)nbTalk(n);}});
 const homes=await ev(()=>{const H=nbHomes(CITY),ids=Object.keys(H);const M=CITY,G=M.wG;let reach=0;for(const id of ids){const d=H[id].door,c=((d[1]/G)|0)*M.wcw+((d[0]/G)|0);if(M.walk[c])reach++}
  return{n:ids.length,distinct:new Set(ids.map(i=>H[i].h)).size,reach,spawned:RUN.npcs.length,far:ids.map(i=>i+':'+Math.round(Math.hypot(H[i].cx-M.home.x,H[i].cy-M.home.y)))}});
 const NN=await ev(()=>Object.keys(NBS).length);ok(homes.n===NN&&homes.distinct===NN&&homes.reach===NN&&homes.spawned===NN,NN+' neighbors, '+NN+' different homes, every front door reachable ('+homes.far.join(' ')+')');
 /* a whole day: everyone gets where they are going */
 const day=await ev(()=>{safe();const C=__oc.C;const moved={},arrived={},st={};for(const n of RUN.npcs){st[n.id]=[n.x,n.y];arrived[n.id]=0}
  for(let f=0;f<60*300;f++){__oc.step(1/60,1);safe();C.x=CITY.home.x;C.y=CITY.home.y;for(const n of RUN.npcs){if(n.wasPath&&!n.path)arrived[n.id]++;n.wasPath=!!n.path;moved[n.id]=Math.max(moved[n.id]||0,Math.hypot(n.x-st[n.id][0],n.y-st[n.id][1]))}}
  return{moved:Object.keys(moved).map(k=>k+':'+Math.round(moved[k])),arrived,stuck:RUN.npcs.filter(n=>n.path&&n.stuck>1).length,inside:N('ELDER').hidden}});
 const goers=Object.keys(day.arrived).filter(k=>k!=='ELDER'&&day.arrived[k]>0).length;
 ok(goers>=6,'through a whole day '+goers+'/7 walked the sidewalks to where they were going ('+JSON.stringify(day.arrived)+')');console.log('       '+day.moved.join(' '));
 ok(day.inside,'after dark the Elder has gone inside');
 /* meeting, an ask, handing it over from your mouth */
 const gas=await ev(()=>{__oc.OCF.go();safe();const C=__oc.C,n=N('GASGUY');C.x=n.x+10;C.y=n.y;talkAll(n);const met=nbS('GASGUY').met;talkAll(n);const given=nbS('GASGUY').given;
  RUN.pack=['cap','cap','cap','cap','wing'];const ready=nbReady('GASGUY');talkAll(n);const s=nbS('GASGUY');return{met,given,ready,q:s.q,rel:+s.rel.toFixed(2),pack:RUN.pack.join(',')}});
 ok(gas.met&&gas.given&&gas.ready&&gas.q===1&&gas.pack==='wing','GAS GUY: met, asked for 4 caps, took them out of your mouth, ask done (now '+gas.q+'/3, rel '+gas.rel+')');
 /* a find ask: the binky waits at the playground */
 const mama=await ev(()=>{safe();const C=__oc.C,s=nbS('MAMA');s.met=true;s.q=1;s.given=false;const n=N('MAMA');C.x=n.x+8;C.y=n.y;talkAll(n);const d=RUN.drops.find(d=>d.it==='q_binky');if(!d)return{drop:false};
  const p=nbPlaces(CITY).playW;C.x=d.x;C.y=d.y;for(let i=0;i<30;i++){__oc.step(1/60,1);safe()}const got=RUN.pack.includes('q_binky');n.x=C.x+8;n.y=C.y;n.path=null;talkAll(n);return{drop:true,dist:Math.round(Math.hypot(d.x-p[0],d.y-p[1])),got,q:s.q,deco:SV.deco.owned.mobile}});
 ok(mama.drop&&mama.got&&mama.q===2,'MAMA: the binky was waiting at the playground ('+mama.dist+' from it), picked up, handed over');
 /* kills where Scout can see count as field data */
 const sc=await ev(()=>{safe();const C=__oc.C,s=nbS('SCOUT');s.met=true;s.q=0;s.given=true;s.prog=0;const n=N('SCOUT');n.path=null;
  for(let k=0;k<3;k++){const e=__oc.OCF.foe('squirrel',n.x+30,n.y);killFoe(e)}const e2=__oc.OCF.foe('squirrel',n.x+900,n.y);killFoe(e2);return{prog:s.prog,ready:nbReady('SCOUT')}});
 ok(sc.prog===3&&sc.ready,'SCOUT: three squirrels chased off where she could see counted, one far away did not');
 /* Mama's nap: quiet by the stroller */
 const nap=await ev(()=>{safe();const s=nbS('MAMA');s.q=0;s.given=true;s.prog=0;const n=N('MAMA');n.act='stroll';n.path=null;const C=__oc.C;
  for(let f=0;f<60*17;f++){C.x=n.x+20;C.y=n.y;__oc.step(1/60,1);safe()}return{prog:+s.prog.toFixed(1)}});
 ok(nap.prog>=15,'MAMA: 15 quiet seconds by the stroller and Bean is asleep');
 /* friends do not report you */
 const wit=await ev(()=>{safe();const C=__oc.C,n=N('CORBIN');n.path=null;C.x=n.x+30;C.y=n.y;nbS('CORBIN').rel=0;heatStart();const a=!!witness(C.x,C.y,160);nbS('CORBIN').rel=2.2;const b=!!witness(C.x,C.y,160);return{a,b}});
 ok(wit.a&&!wit.b,'a stranger next door is a witness; a friend is not');
 /* good friends feed you once a trip */
 const feed=await ev(()=>{safe();const C=__oc.C,n=N('ELDER');n.hidden=false;n.act='porch';n.path=null;nbS('ELDER').met=true;nbS('ELDER').rel=3.2;n.fed=false;C.x=n.x+8;C.y=n.y;C.hp=20;talkAll(n);const h1=C.hp;talkAll(n);return{h1,h2:C.hp}});
 ok(feed.h1>=45&&feed.h2===feed.h1,'THE ELDER (good friend): a bowl on the porch, +25, once a trip');
 /* scratching a neighbor costs */
 const scr=await ev(()=>{safe();const C=__oc.C,n=N('PIP');n.path=null;nbS('PIP').rel=2.5;C.x=n.x-8;C.y=n.y;C.ax=1;C.ay=0;clawHit();return{rel:+nbS('PIP').rel.toFixed(2)}});
 ok(scr.rel<2,'scratching Pip: he likes you less ('+scr.rel+')');
 /* the Elder's last ask gives the OLD COLLAR */
 const col=await ev(()=>{safe();const s=nbS('ELDER');s.q=2;s.given=true;s.has=1;const n=N('ELDER');const C=__oc.C;C.x=n.x+8;C.y=n.y;n.fed=true;talkAll(n);return{q:s.q,collar:COLLARS.some(c=>c[0]==='OLD COLLAR'),deco:!!SV.deco.owned.rocker}});
 ok(col.q===3&&col.collar&&col.deco,'THE ELDER: Lantern\'s collar returned. OLD COLLAR on the cat screen, her rocker for the yard');
 /* chores: Ranger at the grill shares; the hose gets you wet */
 const ch=await ev(()=>{safe();const C=__oc.C,n=N('RANGER');n.hidden=false;n.act='chore';n.path=null;n.choreGift=false;n.fed=true;n.tripHi=true;C.x=n.x+8;C.y=n.y;const d0=RUN.drops.filter(d=>d.it==='wing').length;talkAll(n);
  const g=N('GASGUY');g.act='chore';g.path=null;g.at=[g.x,g.y];C.wet=0;C.x=g.x+20;C.y=g.y;for(let i=0;i<10;i++){__oc.step(1/60,1);safe();C.x=g.x+20;C.y=g.y}return{wing:RUN.drops.filter(d=>d.it==='wing').length>d0,wet:C.wet>0}});
 ok(ch.wing&&ch.wet,'chores: Ranger at the grill shares a wing; walk behind Gas Guy washing his car and you get hosed');
 /* the neighbor you live with knows you */
 const own=await ev(()=>{safe();const C=__oc.C,n=N('PIP');n.hidden=false;n.path=null;n.fed=false;n.ownHi=false;C.house='PIP';C.look={name:'MAX',coat:1,collar:1};C.hp=10;C.x=n.x+8;C.y=n.y;nbTalk(n);const first=RUN.nbTalk&&RUN.nbTalk.lines[0];talkAll(n);const hp=C.hp;delete C.house;delete C.look;return{first,hp}});
 ok(/MAX/.test(own.first||'')&&own.hp===60,'living at Pip\'s: "'+own.first+'" and a full meal');
 /* pause list carries their asks */
 const pl=await ev(()=>misList().filter(m=>NBS[m.who]).map(m=>m.who+':'+m.n));ok(pl.length>=1,'the pause screen lists neighbor asks: '+pl.join(', '));
 /* shots */
 const S=path.join(__dirname,'shots');
 for(const id of['GASGUY','CORBIN','MAMA','BOTTIE','RANGER','SCOUT','PIP','ELDER']){await ev(id=>{safe();const n=N(id);n.hidden=false;n.path=null;if(id==='MAMA')n.act='stroll';if(id==='ELDER')n.act='porch';__oc.C.x=n.x+24;__oc.C.y=n.y+30;nbS(id).met=true;n.talkT=0;CAM.init=false;
   for(let i=0;i<20;i++){__oc.step(1/60,1);safe()}nbTalk(n)},id);await pg.waitForTimeout(250);await pg.screenshot({path:path.join(S,'nb-'+id.toLowerCase()+'.png')})}
 console.log(errs.length?'  ERRORS: '+errs.join(' | '):'  no page errors');if(errs.length)fails++;
 console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails?1:0)})();
