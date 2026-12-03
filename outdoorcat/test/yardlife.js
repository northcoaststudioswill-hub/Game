/* Life in the yards: things to do and find, dogs on chains, yard work, deliveries, someone kind who takes you home,
   and someone who tries to take you.  usage: node test/yardlife.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage();const errs=[];let fails=0;pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForFunction(()=>window.__oc);
 const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};const ev=(f,a)=>pg.evaluate(f,a);
 const start=()=>ev(()=>{window.__hold=true;localStorage.clear();__oc.OCF.reset();SV.cat={name:'MOCHI',coat:0,collar:0};SV.tutDone=1;SV.stats.trips=6;SV.introSeen=1;__oc.OCF.home();TODAY='quiet';state='home';__oc.OCF.go();__oc.OCF.clear();RUN.noTraffic=true;
  window.yPut=(x,y)=>{const C=__oc.C;C.x=x;C.y=y;C.vx=C.vy=0;C.up=null;C.z=0;C.jA=null;C.down=false;C.hp=catStats().hp;C.inv=0;C.held=0;C.kx=C.ky=0;C.daze=0};
  window.ySt=(n,keep)=>{for(let i=0;i<n;i++){if(!keep)RUN.foes=RUN.foes.filter(e=>e.tether||e.yardDog||e.kind==='mouse');RUN.peds=[];RUN.vehs=[];__oc.step(1/60,1)}};
  __oc.step(1/60,2)});
 await start();
 /* 1. things to do and find in the yards */
 const s=await ev(()=>{const K={};for(const c of CITY.cont)K[c.kind]=(K[c.kind]||0)+1;return K});
 const kinds=['sunspot','catnipplant','mousehole','patiotable','grill','yardtoys','waterbowl'];
 ok(kinds.every(k=>s[k]>5),'things to do and find in the back yards: '+kinds.map(k=>k+' '+s[k]).join(', '));
 const act=await ev(()=>{const C=__oc.C,out={};const doIt=k=>{const c=CITY.cont.find(c=>c.kind===k&&!RUN.looted[c.id]);yPut(c.x,c.y+8);__oc.KEYS.KeyZ=true;ySt(200);__oc.KEYS.KeyZ=false;ySt(3);return c};
  C.hp=10;doIt('sunspot');out.nap=C.hp;const base=catStats().spd;doIt('catnipplant');out.zoom=catStats().spd/base;C.hp=10;doIt('waterbowl');out.drink=C.hp;
  const n0=RUN.foes.filter(e=>e.kind==='mouse').length;doIt('mousehole');out.mice=RUN.foes.filter(e=>e.kind==='mouse').length-n0;return out});
 ok(act.nap>30,'a nap in the sun puts health back ('+Math.round(act.nap)+')');
 ok(act.zoom>1.2,'rolling in catnip gives the zoomies (speed x'+act.zoom.toFixed(2)+')');
 ok(act.drink>=20,'a long drink: a little health back ('+Math.round(act.drink)+')');
 /* 2. a dog on a chain comes only as far as its chain */
 const dg=await ev(()=>{const C=__oc.C,d=RUN.foes.find(e=>e.tether);if(!d)return null;const T=d.tether;yPut(T.x+90,T.y);d.al=true;d.aw=1;d.mad=5;let mx=0;for(let i=0;i<240;i++){ySt(1,true);C.x=T.x+90;C.y=T.y;mx=Math.max(mx,Math.hypot(d.x-T.x,d.y-T.y))}
  return{mx,r:T.r,n:RUN.foes.filter(e=>e.tether).length,yard:RUN.foes.filter(e=>e.yardDog).length}});
 ok(dg&&dg.n>=8&&dg.mx<=dg.r+1,'dogs on chains in front yards ('+(dg&&dg.n)+'): one comes for you and stops at '+(dg&&Math.round(dg.mx))+' (chain '+(dg&&dg.r)+')');
 ok(dg&&dg.yard>=5,'dogs loose behind back-yard fences ('+(dg&&dg.yard)+')');
 /* 3. yard work */
 const yw=await ev(()=>{const C=__oc.C,h=CITY.H.find(h=>h.kind==='house'&&Math.hypot(h.x-CITY.home.x,h.y-CITY.home.y)>400&&CITY.cell(...frontAt(h,0,30).slice(0,2))===0);const out={};
  const mk=t=>{const[x,y]=frontAt(h,0,30);yPut(x+120,y);const a={type:t,h,x,y,yaw:0,t:0,st:'work',mesh:'P1',id:Math.random(),dir:1,lane:0};RUN.yl.actors=[a];return a};
  let a=mk('mower');ySt(2);yPut(a.mx+Math.sin(a.yaw)*4,a.my+Math.cos(a.yaw)*4);const hp=C.hp;ySt(30);out.mower=hp-C.hp;
  a=mk('gardener');ySt(2);yPut(a.x+20,a.y);C.wet=0;ySt(5);out.wet=C.wet>0;
  a=mk('blower');ySt(2);a.t=0;const fx=Math.sin(a.yaw),fy=Math.cos(a.yaw);yPut(a.x+fx*30,a.y+fy*30);ySt(1);out.blown=Math.hypot(C.kx,C.ky);
  a=mk('raker');yPut(a.x+300,a.y);ySt(60*8);const p=a.pile;out.pile=!!p;if(p){yPut(p.x,p.y);C.sneak=true;out.hide=hideSpot(CITY,C.x,C.y)}return out});
 ok(yw.mower>0,'keep clear of the mower: it hurts (-'+yw.mower+')');
 ok(yw.wet,'the gardener hoses you out of the tulips');
 ok(yw.blown>50,'the leaf blower blows you off your feet');
 ok(yw.pile&&yw.hide,'the raker makes a leaf pile, and the leaf pile is a place to hide');
 /* 4. a delivery */
 const dv=await ev(()=>{const C=__oc.C;RUN.yl.actors=[];{const q=nbWalkable(CITY,CITY.home.x+220,CITY.home.y+20);yPut(q[0],q[1])}const n0=RUN.cont.filter(c=>c.kind==='pkg').length;let tries=0;while(!RUN.yl.actors.some(a=>a.type==='delivery')&&tries<200){RUN.yl.actors=RUN.yl.actors.filter(a=>a.type==='delivery');RUN.yl.t=0;ySt(1);tries++}
  const a=RUN.yl.actors.find(a=>a.type==='delivery');if(!a)return null;let drove=false;for(let i=0;i<60*40&&!a.gone;i++){ySt(1);if(a.st==='drive')drove=true}return{pkg:RUN.cont.filter(c=>c.kind==='pkg').length-n0,drove}});
 ok(dv&&dv.pkg>=1&&dv.drove,'a delivery truck pulls up, a package goes on the porch, and the truck drives off');
 /* 5. someone kind: sit by them and they take you home */
 const kd=await ev(()=>new Promise(res=>{const C=__oc.C;RUN.yl.actors=[];RUN.pack.push('tuna');const a={type:'kind',x:C.x+40,y:C.y,yaw:0,t:0,st:'come',mesh:'P2',id:1};RUN.yl.actors.push(a);ySt(60*3);const st=a.st;ySt(60*3);setTimeout(()=>{res({st,after:a.st,state,tuna:SV.stash.tuna||0})},2000)}));
 ok((kd.st==='wait'||kd.st==='done')&&kd.after==='done'&&kd.state!=='raid'&&kd.tuna>=1,'someone kind comes up and waits; sit by them and they read your tag and carry you home, with what you carried ('+kd.state+')');
 /* 6. someone not: eat the treat, get grabbed, wriggle free; or don't, and the trip is over */
 await start();
 const np=await ev(()=>{const C=__oc.C;RUN.yl.actors=[];const a={type:'napper',x:C.x+60,y:C.y,yaw:0,t:0,st:'come',mesh:'P3',id:2};RUN.yl.actors.push(a);ySt(60*2);const treat=a.treat;if(!treat)return{err:'no treat',st:a.st};
  yPut(treat.x,treat.y);ySt(30);const grabbed=a.st==='grab';for(let i=0;i<30;i++){__oc.KEYS.KeyZ=!__oc.KEYS.KeyZ;ySt(2)}__oc.KEYS.KeyZ=false;return{grabbed,free:a.st==='leave'&&!C.held&&state==='raid'}});
 ok(np.grabbed,'eat the stranger\'s treat and you are grabbed');
 ok(np.free,'mash CLAW and you wriggle free');
 await start();
 const nc=await ev(()=>{const C=__oc.C;RUN.yl.actors=[];RUN.pack.push('tuna','cap');const a={type:'napper',x:C.x+20,y:C.y,yaw:0,t:0,st:'lunge',mesh:'P3',id:3};RUN.yl.actors.push(a);ySt(60*7);return{st:a.st,down:C.down,state,napped:SV.stats.catnapped||0}});
 ok(nc.napped===1&&(nc.down||nc.state!=='raid'),'do nothing and you are carried off: catnapped, the trip is over');
 console.log(errs.length?'  ERRORS: '+errs.join(' | '):'  no page errors');if(errs.length)fails++;
 console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails?1:0)})();
