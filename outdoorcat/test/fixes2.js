/* Cars backing out, animals that keep off the road, dogs with a nature, birds.  usage: node test/fixes2.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage({viewport:{width:960,height:540}});const errs=[];let fails=0;pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForFunction(()=>window.__oc);
 const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};const ev=(f,a)=>pg.evaluate(f,a);const shot=n=>pg.screenshot({path:path.join(__dirname,'shots',n+'.png')});
 await ev(()=>{window.__hold=true;localStorage.clear();__oc.OCF.reset();__oc.SV().cat={name:'MOCHI',coat:0,collar:0,girl:false};__oc.SV().stats.trips=5;SV.tutDone=1;
  window.KB=__oc.KEYS;window.put=(x,y)=>{const C=__oc.C;C.x=x;C.y=y;C.up=null;C.z=0;C.down=false;C.inv=0;CAM.init=false};
  window.go=()=>{__oc.OCF.home();TODAY='quiet';__oc.OCF.go();__oc.OCF.clear();__oc.OCF.time(40);RUN.noTraffic=false}});
 /* a car backs out */
 const b=await ev(()=>{go();const d=CITY.drives.find(d=>!d.parked&&Math.hypot(d.a[0]-CITY.home.x,d.a[1]-CITY.home.y)<900);put(d.a[0]+d.dir[0]*90+d.dir[1]*70,d.a[1]+d.dir[1]*90-d.dir[0]*70);RUN.backT=0;RUN.drivUsed=new Set(CITY.drives.filter(x=>x!==d));
  __oc.step(1/60,3);const v=RUN.backers[0];if(!v)return'none';const a0=[v.x,v.y];__oc.step(1/60,150);return{ph:v.ph,moved:Math.round(Math.hypot(v.x-a0[0],v.y-a0[1])),out:(v.x-a0[0])*d.dir[0]+(v.y-a0[1])*d.dir[1]>0}});
 ok(b.moved>10&&b.out,'a car backs out of a driveway toward the street ('+JSON.stringify(b)+')');
 await pg.waitForTimeout(400);await shot('backing-out');
 const h=await ev(()=>{const v=RUN.backers[0];v.ph='back';v.spd=16;const mx=catStats().hp;C.hp=Math.round(mx*.2);C.inv=0;put(v.x+v.tx*14,v.y+v.ty*14);__oc.step(1/60,2);return C.down});
 ok(h,'its back end can run over a hurt cat');
 /* animals stop at the curb */
 const r=await ev(()=>{go();const M=RUN.M;let p=null;for(let i=0;i<4000&&!p;i++){const x=CITY.home.x+R(-900,900),y=CITY.home.y+R(-900,900);if(M.cell(x,y)===2&&M.cell(x,y+14)===1&&!mapBlocked(M,x,y,10))p=[x,y]}
  const e=mkFoe('dog',p[0],p[1]-4);e.pers='guard';e.al=true;e.aw=1;e.mad=5;RUN.foes.push(e);put(p[0],p[1]+60);for(let i=0;i<180;i++)__oc.step(1/60,1);return{cell:M.cell(e.x,e.y)}});
 ok(r.cell!==1,'a dog chasing you stops at the curb, it does not run into the road (cell '+r.cell+')');
 /* scared dogs */
 const s=await ev(()=>{go();let n=0,tot=0;for(let i=0;i<40;i++){const e=mkFoe('dog',C.x+80,C.y);RUN.foes.push(e);foeUpdate(e,1/60);tot++;if(e.pers==='scared')n++;RUN.foes.pop()}
  const e=mkFoe('dog',C.x+60,C.y);e.pers='scared';RUN.foes.push(e);const d0=Math.hypot(e.x-C.x,e.y-C.y);for(let i=0;i<60;i++)__oc.step(1/60,1);return{n,tot,away:Math.hypot(e.x-C.x,e.y-C.y)>d0,al:e.al}});
 ok(s.n>4&&s.n<36,'some dogs are scared of cats ('+s.n+' of '+s.tot+')');
 ok(s.away&&!s.al,'a scared dog backs away yapping instead of coming at you');
 /* birds */
 const c=await ev(()=>{go();let calm=0;for(let i=0;i<40;i++){const e=mkFoe('crow',C.x+300,C.y);foeUpdate(e,1/60);if(e.calm)calm++}
  const e=mkFoe('crow',C.x+8,C.y);e.z=0;e.st='idle';e.calm=true;RUN.foes.push(e);RUN.drops.length=0;C.dashT=.2;foeUpdate(e,1/60);return{calm,st:e.st,drops:RUN.drops.map(d=>d.it).join(',')}});
 ok(c.calm>4&&c.calm<36,'birds are calm or skittish ('+c.calm+' of 40 calm)');
 ok(c.st==='fly'&&/feather/.test(c.drops),'pounce on a bird on the ground: it gets away, you get feathers ('+c.drops+')');
 console.log(errs.length?'  ERRORS: '+errs.join(' | '):'  no page errors');if(errs.length)fails++;
 console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails?1:0)})();
