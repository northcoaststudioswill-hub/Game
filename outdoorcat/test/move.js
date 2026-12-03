/* How a cat gets about: a run-up and a slide, hopping fences by walking into them, walking along a fence top and round
   its corners, hopping down either side, a car roof to stroll on, Louie staying on the ground, and new things to
   climb added through TRAV.  usage: node test/move.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage();const errs=[];let fails=0;pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForFunction(()=>window.__oc);
 const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};const ev=(f,a)=>pg.evaluate(f,a);
 await ev(()=>{window.__hold=true;localStorage.clear();__oc.OCF.reset();SV.cat={name:'MOCHI',coat:0,collar:0};SV.tutDone=1;SV.stats.trips=5;SV.introSeen=1;__oc.OCF.home();TODAY='quiet';state='home';__oc.OCF.go();__oc.OCF.clear();RUN.noTraffic=true;
  window.K=__oc.KEYS;window.tKeys=(dx,dy)=>{const k=__oc.KEYS;k.KeyA=dx<0;k.KeyD=dx>0;k.KeyW=dy<0;k.KeyS=dy>0};window.tPut=(x,y)=>{const C=__oc.C;C.x=x;C.y=y;C.vx=C.vy=0;C.up=null;C.z=0;C.jA=null;C.down=false;C.hp=999;C.inv=0;C.mouth=null};
  window.tSt=n=>{for(let i=0;i<n;i++){RUN.foes=[];RUN.peds=[];RUN.vehs=[];__oc.step(1/60,1)}}});
 /* 1. feel: a run-up, and a short slide to a stop */
 const f=await ev(()=>{const C=__oc.C,q=nbWalkable(CITY,CITY.home.x,CITY.home.y+30);tPut(q[0],q[1]);tKeys(1,0);tSt(1);const v1=C.vx;tSt(20);const v2=C.vx;tKeys(0,0);let n=0;while(Math.hypot(C.vx,C.vy)>0&&n<60){tSt(1);n++}return{v1,v2,stopF:n,full:catStats().spd}});
 ok(f.v1>0&&f.v1<f.full*.5&&f.v2>f.full*.9,'a short run-up: '+Math.round(f.v1)+' after one frame, '+Math.round(f.v2)+' of '+f.full+' after a third of a second');
 ok(f.stopF>2&&f.stopF<20,'and a short slide to a stop ('+f.stopF+' frames)');
 /* 2. walk into a back-yard fence: over it */
 const v=await ev(()=>{const C=__oc.C,F=CITY.fences.filter(f=>f.yard&&f.y0===f.y1&&Math.abs(f.x1-f.x0)>60);for(const fe of F){const mx=(fe.x0+fe.x1)/2,y=fe.y0;
   if(mapBlocked(CITY,mx,y-16,6)||mapBlocked(CITY,mx,y+16,6)||mapBlocked(CITY,mx,y-30,6)||mapBlocked(CITY,mx,y+30,6))continue;tPut(mx,y-14);tKeys(0,1);tSt(50);tKeys(0,0);tSt(20);return{from:y-14,to:C.y,fence:y,air:!!C.jA}}return null});
 ok(v&&v.to>v.fence+4,'walk into a fence and the cat hops over it ('+(v&&Math.round(v.from))+' to '+(v&&Math.round(v.to))+', fence at '+(v&&v.fence)+')');
 const lou=await ev(()=>{const C=__oc.C,F=CITY.fences.filter(f=>f.yard&&f.y0===f.y1&&Math.abs(f.x1-f.x0)>60);for(const fe of F){const mx=(fe.x0+fe.x1)/2,y=fe.y0;if(mapBlocked(CITY,mx,y-16,6)||mapBlocked(CITY,mx,y+16,6))continue;
   C.look={louie:true,name:'LOUIE'};tPut(mx,y-14);tKeys(0,1);tSt(50);tKeys(0,0);const r=C.y<y;delete C.look;return r}return null});
 ok(lou,'Louie stays on his side (dogs do not hop fences)');
 /* 3. up on a fence: walk along it, round the corner, hop down either side */
 const w=await ev(()=>{const C=__oc.C,F=CITY.fences.filter(f=>f.yard&&f.x0===f.x1&&Math.abs(f.y1-f.y0)>80);for(const fe of F){const x=fe.x0,y=(fe.y0+fe.y1)/2;if(mapBlocked(CITY,x-14,y,6)||mapBlocked(CITY,x+14,y,6))continue;
   tPut(x-9,y);C.ax=1;C.ay=0;const p=perchNear(CITY,C);if(!p||p.perch!=='fence')continue;jumpUp(p);tSt(30);const y0=C.y;tKeys(0,-1);tSt(40);tKeys(0,0);const along=y0-C.y,stillUp=!!C.up;tKeys(1,0);tSt(30);tKeys(0,0);tSt(20);
   return{along,stillUp,down:!C.up,side:C.x>x+3}}return null});
 ok(w&&w.stillUp&&w.along>20,'up on a fence the stick walks the cat along the top ('+(w&&Math.round(w.along))+' units)');
 ok(w&&w.down&&w.side,'push off to one side and it hops down that side');
 const cn=await ev(()=>{const C=__oc.C;for(const fe of CITY.fences.filter(f=>f.yard&&f.x0===f.x1&&Math.abs(f.y1-f.y0)>60)){const top=[fe.x0,Math.min(fe.y0,fe.y1)],nxt=CITY.fences.find(g=>g!==fe&&g.y0===g.y1&&(Math.hypot(g.x0-top[0],g.y0-top[1])<2||Math.hypot(g.x1-top[0],g.y1-top[1])<2));if(!nxt)continue;
   const x=fe.x0,y=(fe.y0+fe.y1)/2;if(mapBlocked(CITY,x-14,y,6))continue;tPut(x-9,y);C.ax=1;C.ay=0;const p=perchNear(CITY,C);if(!p||p.perch!=='fence'||p.surf.f!==fe)continue;jumpUp(p);tSt(30);tKeys(0,-1);tSt(120);
   const dir=Math.hypot(nxt.x0-top[0],nxt.y0-top[1])<2?Math.sign(nxt.x1-nxt.x0):Math.sign(nxt.x0-nxt.x1);tKeys(dir,0);tSt(40);tKeys(0,0);return{up:!!C.up,onNext:Math.abs(C.y-nxt.y0)<2&&Math.abs(C.x-top[0])>8}}return null});
 ok(cn&&cn.up&&cn.onNext,'and round a corner onto the next run of fence');
 /* 4. a car roof to walk about on */
 const car=await ev(()=>{const C=__oc.C;for(const r of CITY.cars){const cx=r.x+r.w/2,cy=r.y+r.h/2,sx=r.w>r.h?cx:r.x-10,sy=r.w>r.h?r.y-10:cy;if(mapBlocked(CITY,sx,sy,6))continue;tPut(sx,sy);C.ax=r.w>r.h?0:1;C.ay=r.w>r.h?1:0;const p=perchNear(CITY,C);if(!p||p.perch!=='car')continue;
   jumpUp(p);tSt(30);const x0=C.x,y0=C.y;tKeys(r.w>r.h?1:0,r.w>r.h?0:1);tSt(15);tKeys(0,0);return{moved:Math.hypot(C.x-x0,C.y-y0),up:!!C.up}}return null});
 ok(car&&car.up&&car.moved>4,'a car roof is somewhere to stroll about on ('+(car&&Math.round(car.moved))+' units)');
 /* 5. something new to climb, added in one line */
 const nw=await ev(()=>{const C=__oc.C,q=nbWalkable(CITY,CITY.home.x+200,CITY.home.y+40);tPut(q[0],q[1]);C.ax=1;C.ay=0;
  TRAV.perches.push((M,c)=>[{x:q[0]+8,y:q[1],h:30,perch:'test-crate',surf:{rect:[q[0]+4,q[1]-6,q[0]+20,q[1]+6]},reach:14}]);const p=perchNear(CITY,C);TRAV.perches.pop();return p&&p.perch});
 ok(nw==='test-crate','a new thing to climb is one entry in TRAV.perches');
 console.log(errs.length?'  ERRORS: '+errs.join(' | '):'  no page errors');if(errs.length)fails++;
 console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails?1:0)})();
