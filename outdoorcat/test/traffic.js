/* Traffic, people and deer, one at a time.  usage: node test/traffic.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage({viewport:{width:960,height:540}});const errs=[];let fails=0;pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForFunction(()=>window.__oc);
 const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};const ev=(f,a)=>pg.evaluate(f,a);
 await ev(()=>{window.__hold=true;localStorage.clear();__oc.OCF.reset();__oc.SV().cat={name:'MOCHI',coat:0,collar:0,girl:false};__oc.OCF.home();__oc.OCF.go();
  /* a long straight street away from home, and where on it to put things */
  window.LS=()=>{const E=NETW.edges.filter(E=>!E.fast&&E.y0Ok!==false&&E.len>420&&E.p[0][1]<MAPEXT.y0*MU&&Math.hypot(E.p[0][0]-CITY.home.x,E.p[0][1]-CITY.home.y)>500).sort((a,b)=>b.len-a.len)[0];return E};
  window.lane=(E,s,kind)=>laneAt({e:E.i,dir:1,s,kind:kind||'car'});
  window.only=new Set();window.run=(n,each)=>{for(let f=0;f<n;f++){__oc.step(1/60,1);RUN.noTraffic=false;RUN.spawnTT=99;RUN.vehs=RUN.vehs.filter(v=>only.has(v));RUN.peds=RUN.peds.filter(p=>only.has(p)||p.type==='catcher'||p.type==='cop');if(each&&each(f))return f}return n};
  window.fresh=()=>{only.clear();__oc.OCF.clear();RUN.noTraffic=true;const C=__oc.C;C.hp=60;C.inv=0;C.down=false;C.up=null;C.kx=C.ky=0;C.daze=0;C.held=0;state='raid';RUN.overT=0}});
 /* the network */
 const net=await ev(()=>{const N=NETW.nodes.length,seen=new Uint8Array(N);let best=0;for(let s=0;s<N;s++){if(seen[s])continue;let n=0;const q=[s];seen[s]=1;while(q.length){const u=q.pop();n++;for(const ei of NETW.nodes[u].e){const o=otherEnd(NETW.edges[ei],u);if(!seen[o]){seen[o]=1;q.push(o)}}}best=Math.max(best,n)}
  return{nodes:N,edges:NETW.edges.length,main:best/N,bins:NETW.edges.reduce((a,E)=>a+E.bins.length,0)}});
 ok(net.edges>80&&net.main>.85,'road network: '+net.nodes+' crossings, '+net.edges+' streets, '+Math.round(net.main*100)+'% joined up, '+net.bins+' bins along the streets');
 /* cars drive on the streets */
 const drive=await ev(()=>{fresh();RUN.noTraffic=false;RUN.policeN=1;let on=0,all=0,moved=0;const start=new Map();for(let k=0;k<8;k++)vSpawn('car',{min:150,max:700});RUN.vehs.forEach(v=>start.set(v,[v.x,v.y]));
  for(let f=0;f<60*20;f++){__oc.step(1/60,1);__oc.C.x=CITY.home.x;__oc.C.y=CITY.home.y-30;if(f%30===0)for(const v of RUN.vehs){if(v.kind==='bike')continue;all++;const c=CITY.cell(v.x,v.y);if(c===1||c===2)on++}}
  for(const[v,p]of start)if(Math.hypot(v.x-p[0],v.y-p[1])>200||v.gone)moved++;return{frac:on/all,moved,n:start.size}});
 ok(drive.frac>.9&&drive.moved>=drive.n*.6,'cars stay on the street ('+Math.round(drive.frac*100)+'% of samples) and get somewhere ('+drive.moved+'/'+drive.n+' went far)');
 /* a driver who is not looking hits the cat; one who is brakes and honks */
 const hit=await ev(()=>{fresh();const E=LS(),c=lane(E,240);__oc.C.x=c.x;__oc.C.y=c.y;const v=vSpawn('car',{min:0,max:1e9});v.e=E.i;v.dir=1;v.s=60;v.att=false;v.spd=v.vmax;place(v,true);
  for(let f=0;f<240&&__oc.C.hp>=60;f++){__oc.step(1/60,1);RUN.noTraffic=false;RUN.vehs=[v];RUN.peds=[];RUN.spawnTT=99}return{hp:__oc.C.hp,kx:Math.round(Math.hypot(__oc.C.kx,__oc.C.ky))}});
 ok(hit.hp<60,'a driver who was not looking hits the cat: '+(60-hit.hp)+' damage, knocked flying');
 const brake=await ev(()=>{fresh();const E=LS(),c=lane(E,300);__oc.C.x=c.x;__oc.C.y=c.y;const v=vSpawn('car',{min:0,max:1e9});v.e=E.i;v.dir=1;v.s=120;v.att=true;v.spd=v.vmax;place(v,true);
  for(let f=0;f<180;f++){__oc.step(1/60,1);RUN.noTraffic=false;RUN.vehs=[v];RUN.peds=[];RUN.spawnTT=99}return{hp:__oc.C.hp,spd:Math.round(v.spd),gap:Math.round(Math.hypot(v.x-__oc.C.x,v.y-__oc.C.y))}});
 ok(brake.hp===60&&brake.spd<5,'a driver who sees the cat stops '+brake.gap+' away and honks');
 /* the garbage truck empties the bins it passes */
 const gt=await ev(()=>{fresh();const E=NETW.edges.filter(E=>E.bins.length>=2).sort((a,b)=>b.bins.length-a.bins.length)[0];const st=E.bins.map(c=>!!RUN.looted[c.id]);
  const v=vSpawn('garbage',{min:0,max:1e9});v.e=E.i;v.dir=1;v.s=0;v.hw2=E.hw+170;place(v,true);const p=E.p[0];__oc.C.x=p[0]+200;__oc.C.y=p[1]+200;
  for(let f=0;f<60*40&&v.s<E.len-5&&v.e===E.i;f++){__oc.step(1/60,1);RUN.noTraffic=false;RUN.vehs=[v];RUN.peds=[];RUN.spawnTT=99}return{bins:E.bins.length,emptied:E.bins.filter(c=>RUN.looted[c.id]).length,was:st.filter(x=>x).length}});
 ok(gt.emptied>gt.was,'the garbage truck emptied '+(gt.emptied-gt.was)+' of '+gt.bins+' bins along its street');
 /* an accident: a wreck, groceries, the police come */
 const acc=await ev(()=>{fresh();RUN.noTraffic=false;RUN.spawnTT=99;const E=LS(),c=lane(E,200);__oc.C.x=c.x+80;__oc.C.y=c.y+80;const v=vSpawn('car',{min:0,max:1e9});v.e=E.i;v.dir=1;v.s=200;place(v,true);const d0=RUN.drops.length;
  crash(v,'skid');const a=RUN.accs[0];let f=0;for(;f<60*70;f++){__oc.step(1/60,1);RUN.spawnTT=99;const p=RUN.vehs.find(w=>w.kind==='police');if(p&&Math.hypot(p.x-a.x,p.y-a.y)<90)break}
  return{wreck:v.wreck,drops:RUN.drops.length-d0,police:f<60*70,secs:Math.round(f/60),cop:!!a.cop}});
 ok(acc.wreck&&acc.police,'a crash: a wreck, '+acc.drops+' groceries spilled, the police arrived in '+acc.secs+'s'+(acc.cop?' and an officer got out':''));
 /* animal control */
 const ac=await ev(()=>{fresh();const E=LS(),c=lane(E,260);const v=vSpawn('van',{min:0,max:1e9});v.e=E.i;v.dir=1;v.s=150;place(v,true);const q=lane(E,262);__oc.C.x=q.x-q.ty*30;__oc.C.y=q.y+q.tx*30;
  let f=0;for(;f<60*20&&state==='raid'&&!RUN.inside;f++){__oc.step(1/60,1);RUN.noTraffic=false;RUN.spawnTT=99;RUN.vehs=RUN.vehs.filter(w=>w===v);RUN.peds=RUN.peds.filter(p=>p.type==='catcher')}
  return{state,caught:!!(RUN.result&&RUN.result.caught)||!!(RUN.inside&&RUN.inside.id==='vet'),out:v.out,secs:Math.round(f/60)}});
 ok(ac.caught,'animal control: the van stopped, the officer got out and caught a cat that stood still ('+ac.secs+'s; off to the vet)');
 /* people */
 const kid=await ev(()=>{fresh();state='raid';RUN.overT=0;const C=__oc.C;C.hp=40;{/* out front, on open ground (back yards have fences now) */const q=nbWalkable(CITY,CITY.home.x,CITY.home.y+24);C.x=q[0];C.y=q[1]}const p=pedSpawnAt('kid',C.x+40,C.y);only.add(p);let held=false;run(60*6,()=>{if(C.held>0)held=true});return{held,hp:C.hp}});
 ok(kid.held&&kid.hp>40,'a kid ran up and picked the cat up to pet it (+'+(kid.hp-40)+' hp, held in place)');
 const dog=await ev(()=>{fresh();const C=__oc.C;const p=pedSpawnAt('dogwalker',C.x+50,C.y);p.dog.x=p.x;p.dog.y=p.y;p.free=true;only.add(p);run(60*4);return{hp:C.hp}});
 ok(dog.hp<60,'a dog on a leash lunged at the cat and bit ('+(60-dog.hp)+')');
 const gr=await ev(()=>{fresh();const C=__oc.C;const e=__oc.OCF.foe('alleycat',C.x+120,C.y);e.wt=99;e.rest=true;const p=pedSpawnAt('grump',C.x+30,C.y);p.cool=0;p.free=true;only.add(p);const x0=e.x,y0=e.y,d0=Math.hypot(e.x-C.x,e.y-C.y);run(60);return{ran:Math.hypot(e.x-C.x,e.y-C.y)>d0+20}});
 ok(gr.ran,'a grump yelled SHOO and the alley cat down the street ran off');
 const deer=await ev(()=>{fresh();const C=__oc.C;const e=__oc.OCF.foe('deer',C.x+50,C.y);__oc.step(1/60,10);return{bolt:e.bolt>0,al:e.al}});
 ok(deer.bolt&&!deer.al,'a deer bolted when the cat came close');
 const mail=await ev(()=>{fresh();const C=__oc.C;const n0=RUN.cont.length;const E=LS();const p=pedMk('mail',{e:E.i,s:100});const L=laneAt(p);p.x=L.x;p.y=L.y;p.dropT=.1;RUN.peds.push(p);only.add(p);C.x=p.x+300;C.y=p.y+300;run(60*12);return{n:RUN.cont.length-n0}});
 ok(mail.n>0,'the mail carrier left '+mail.n+' package(s) on porches to search');
 /* hiding under a parked car */
 const uc=await ev(()=>{fresh();const C=__oc.C,K=__oc.KEYS;const c=CITY.cars.find(c=>Math.hypot(c.x-CITY.home.x,c.y-CITY.home.y)>300&&!mapBlocked(CITY,c.x+c.w/2,c.y+c.h+14,6));__oc.OCF.tp(c.x+c.w/2,c.y+c.h+12);
  K.KeyV=true;K.KeyW=true;for(let f=0;f<40;f++)__oc.step(1/60,1);K.KeyW=false;const under=underCar(CITY,C.x,C.y);const e=__oc.OCF.foe('alleycat',C.x+60,C.y);e.wt=99;e.rest=true;for(let f=0;f<120;f++)__oc.step(1/60,1);K.KeyV=false;return{under,seen:e.al}});
 ok(uc.under&&!uc.seen,'sneaking, the cat slid under a parked car, and an alley cat 60 away did not see it');
 /* a sprinkler */
 const wet=await ev(()=>{fresh();RUN.t=10;const s=RUN.spr[0];__oc.OCF.tp(s.x+20,s.y);let f=0;for(;f<60*6&&!(__oc.C.wet>0);f++){__oc.step(1/60,1);__oc.C.x=s.x+20;__oc.C.y=s.y}return{wet:__oc.C.wet>0,n:RUN.spr.length,secs:+(f/60).toFixed(1)}});
 ok(wet.wet,'a morning sprinkler soaked the cat ('+wet.n+' sprinklers on this morning; wet in '+wet.secs+'s)');
 /* the ice cream truck */
 const ice=await ev(()=>{fresh();const C=__oc.C;C.hp=30;const E=LS(),q=lane(E,200);__oc.OCF.tp(q.x-q.ty*30,q.y+q.tx*30);const v=vSpawn('icecream',{min:0,max:1e9});v.e=E.i;v.dir=1;v.s=200;place(v,true);v.stopT=6;v.selling=6;only.add(v);
  run(60*6);const n=RUN.treats.length;const t=RUN.treats[0];if(t){C.x=t.x;C.y=t.y}run(10);return{n,hp:C.hp}});
 ok(ice.n>0&&ice.hp>30,'the ice cream truck pulled over, cones got dropped ('+ice.n+'), and one healed the cat to '+ice.hp);
 /* night: coyotes in the parks, owls in the trees; a coyote cannot reach a cat up a tree */
 const nt=await ev(()=>{fresh();RUN.t=RAID.night+1;RUN.nightOut=0;__oc.step(1/60,2);const co=RUN.foes.filter(e=>e.kind==='coyote').length,ow=RUN.foes.filter(e=>e.kind==='owl').length;
  RUN.foes=RUN.foes.filter(e=>e.kind==='coyote').slice(0,1);const e=RUN.foes[0],C=__oc.C,t=CITY.trees.find(t=>!mapBlocked(CITY,t.x+14,t.y,6)&&Math.hypot(t.x-CITY.home.x,t.y-CITY.home.y)>400);__oc.OCF.tp(t.x+14,t.y);climbUp(t);
  e.x=t.x+40;e.y=t.y;e.al=true;e.aw=1;C.hp=60;for(let f=0;f<60*5;f++)__oc.step(1/60,1);return{co,ow,hp:C.hp}});
 ok(nt.co>=2&&nt.ow>=1&&nt.hp===60,'after dark: '+nt.co+' coyotes in the parks, '+nt.ow+' owls; a coyote could not reach the cat up a tree');
 /* a hawk circles, and never comes for a cat */
 const hk=await ev(()=>{fresh();const C=__oc.C;C.up=null;const e=__oc.OCF.foe('hawk',C.x+80,C.y,{al:true,aw:1});let f=0;for(;f<60*8&&C.hp>=60;f++)__oc.step(1/60,1);return{hp:C.hp,secs:+(f/60).toFixed(1),flew:e.st==='fly'||e.z>5}});
 ok(hk.hp===60,'a hawk over the cat for 8s: it never came for it');
 /* a whole trip with everything switched on, for errors */
 const soak=await ev(()=>{state='home';TODAY='trash';__oc.OCF.go();const C=__oc.C;let mx=0,acc=0;for(let f=0;f<60*120;f++){__oc.step(1/60,1);C.hp=60;C.down=false;if(state!=='raid'){state='raid';RUN.overT=0}mx=Math.max(mx,RUN.vehs.length+RUN.peds.length);acc+=RUN.accs.length?1:0}
  return{mx,trucks:RUN.vehs.filter(v=>v.kind==='garbage').length}});
 ok(soak.mx>0,'two minutes of bin day with everything on: up to '+soak.mx+' vehicles and people at once, '+soak.trucks+' garbage trucks out');
 console.log(errs.length?'ERRORS '+[...new Set(errs)].join('\n'):'no errors');console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails||errs.length?1:0)})();
