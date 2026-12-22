// the scripted players. Each is a generator that only presses keys (K.key) and turns the camera (K.aim / K.steer)
const B={};
B.lib=()=>{/* shared: start a job fresh, watch it */
 K.job=function*(key,n){const B=K.B;B.BLV.job(key,n);yield*K.wait(.4)};
 K.st=()=>{const j=K.J();if(!j)return'';const t=j.cons.find(c=>c.kind==='timer');return j.st+(t?' left '+t.left.toFixed(1):' t '+j.t.toFixed(1))+' '+j.goals.map(g=>g.hud&&g.hud()).join('/')};
 K.won=()=>K.J().st==='won';K.lost=()=>K.J().st!=='run'&&K.J().st!=='won';
 K.result=()=>{const j=K.J(),t=j.cons.find(c=>c.kind==='timer');return{st:j.st,t:+j.t.toFixed(1),left:t?+t.left.toFixed(1):null,falls:K.B.BLV.cur.fallN||0,at:K.at()}}};
B.dome3=function*(seed){const L=K.B.BLV.cur,D=__dome;let falls=0;L.stat&&0;
 const out=[];for(let i=0;i<40&&K.J().st!=='run';i++)yield;
 const cross=function*(){yield*K.go(8.6,7.7,{through:1,r:.5});
  for(const x of[12,17,22,27,32,37,42,47,52.6]){const r=yield*K.jump(x,7.7,{hold:.16,run:1,y:0});if(L.falling||K.P.y-L.oy<-1){K.log('fell at plank',x,K.st());return false}if(!r.ok){K.log('off plank',x,r.p.join(','));return false}}return true};
 for(;;){if(yield*cross())break;if(++falls>4||K.lost())return{...K.result(),falls};while(L.falling||K.P.busy)yield;yield*K.wait(.2)}
 K.log('across the moat',K.st());
 for(const[x,z]of[[55,13],[55,17.5],[40,19.5],[23.5,20.5],[21.6,26]]){yield*K.go(x,z,{through:1,r:.9});}
 K.log('at the die',K.st(),'die',D.D1.i,D.D1.j,D.D1.top());let t=0;
 while(D.D1.i<8&&t<30*20){const cx=8+4*D.D1.i+2,cz=16+4*D.D1.j+2;if(D.D1.j!==2){K.log('die knocked off row',D.D1.i,D.D1.j);break}const[px,,pz]=K.L();if(Math.abs(pz-cz)>1)yield*K.go(cx-3.4,cz,{r:.5});K.aim(cx+3,cz);K.key('KeyW',1);t++;yield}
 K.key('KeyW',0);yield*K.wait(.45);K.log('die at',D.D1.i,D.D1.j,'top',D.D1.top(),'socket',D.SOCK.a,K.st());
 for(const[x,z]of[[38.5,21.5],[50,20.5],[54,21.5]])yield*K.go(x,z,{through:1,r:.9});
 const lift=L.movers[L.movers.length-1];const mv=L.movers.find(m=>Math.abs(m.path[0].x-54)<.1&&Math.abs(m.path[0].z-26)<.1);
 yield*K.go(54,22.3,{});t=0;while((mv.p.y>.35)&&t++<600)yield;yield*K.go(54,26,{r:.5});K.log('on the lift',K.st());t=0;while(K.L()[1]<11.7&&t++<600)yield;
 yield*K.go(55.2,29.3,{through:1,r:.7});yield*K.go(55.5,33.2,{through:1,r:.9,stop:()=>K.won()});yield*K.wait(.2);return{...K.result(),falls}};


/* run to a spot; hop over (or onto) anything on foot that is in the way; tuck past nothing */
const TRAV=`K.trav=function*(x,z,o={}){const L=K.B.BLV.cur,t0=__V.t;let last=0;for(;;){const[px,py,pz]=K.L(),dx=x-px,dz=z-pz,d=Math.hypot(dx,dz);if(d<(o.r||.7))return true;if(o.stop&&o.stop())return true;if(K.lost()||L.falling)return false;
  if(__V.t-t0>(o.t||12)*1000){K.log('trav timeout',x,z,'at',K.at());return false}
  K.aim(x,z);K.key('KeyW',1);let j=false;for(const e of L.enemies){if(!e.alive||e.dormant||e.rise>0||e.boss)continue;const ex=e.x-px,ez=e.z-pz,ed=Math.hypot(ex,ez),al=(ex*dx+ez*dz)/(d||1),la=Math.abs(ex*dz-ez*dx)/(d||1);if(Math.abs(e.y-py)<1.6&&al>0&&al<3.4&&la<1.6)j=true}
  if(j&&K.P.ground&&__V.t-last>200){K.key('Space',1);last=__V.t}else if(__V.t-last>330)K.key('Space',0);yield}};
 K.jump2=function*(tgt){/* jump, then a second jump in the air: a careful player's way over a moving gap */const j0=__V.t;let[x,z]=tgt();K.aim(x,z);K.key('KeyW',1);K.key('Space',1);let air=false;for(;;){yield;const t=(__V.t-j0)/1000;if(!K.P.ground)air=true;K.key('Space',t<.12||t>.34&&t<.5);[x,z]=tgt();K.steer(x,z,28);if(air&&t>.2&&K.P.ground)break;if(t>4||K.B.BLV.cur.falling)break}K.key('KeyW',0);K.key('Space',0);return K.P.ground&&!K.B.BLV.cur.falling};
 K.jumpT=function*(tgt,o={}){/* jump to a moving spot */const j0=__V.t;let[x,z]=tgt();K.aim(x,z);K.key('KeyW',1);K.key('Space',1);let air=false;for(;;){yield;const t=(__V.t-j0)/1000;if(!K.P.ground)air=true;if(t>(o.hold||.2))K.key('Space',0);[x,z]=tgt();K.steer(x,z,28);if(air&&K.P.ground)break;if(t>4||K.B.BLV.cur.falling)break}K.key('KeyW',0);K.key('Space',0);return K.P.ground&&!K.B.BLV.cur.falling};
 K.ball=function*(x,z){/* face it, crouch (hold C), tap X: Brick tucks and rolls that way */K.aim(x,z);K.key('KeyW',1);yield;yield;yield;K.key('KeyW',0);for(let i=0;i<8;i++)yield;K.key('KeyC',1);for(let i=0;i<4;i++)yield;K.key('KeyX',1);yield;yield;K.key('KeyX',0);K.key('KeyC',0);yield;return!!K.P.blBall};
 K.roll=function*(x,z,o={}){const t0=__V.t;for(;;){const[px,py,pz]=K.L();if(Math.hypot(x-px,z-pz)<(o.r||1)||(o.stop&&o.stop(px,py,pz)))return true;if(__V.t-t0>(o.t||9)*1000||!K.P.blBall){K.log('roll ended',x,z,'at',K.at(),K.P.blBall?'timeout':'stood up');return false}
  K.aim(px+(x-px)*3,z);K.key('KeyW',1);yield}};
 K.stand=function*(){if(K.P.blBall){K.key('KeyW',0);for(let i=0;i<12;i++)yield;K.key('KeyX',1);yield;yield;K.key('KeyX',0);for(let i=0;i<6;i++)yield}return!K.P.blBall};
 /* stomp something: jump at it (twice for a flyer), steer onto its top on the way down */
 K.stomp=function*(e,o={}){const L=K.B.BLV.cur;const air=e.fly;K.aim(e.x,e.z);K.key('Space',1);let dj=false,t=0,up=false;for(;;){yield;t++;const[px,py,pz]=K.L();if(!K.P.ground)up=true;K.steer(e.x,e.z,28);
   if(t===8&&!air)K.key('Space',0);if(air&&!dj&&up&&K.P.vy<2){K.key('Space',0);yield;K.key('Space',1);dj=true}if(!e.alive||K.lost()||L.falling||(up&&K.P.ground&&t>4)||t>90)break}K.key('Space',0);
  let q=0;while(!K.P.ground&&q++<60&&!K.lost()){const[px,,pz]=K.L();K.steer(o.x??Math.max(1.2,Math.min(2.6,px)),o.z??pz,28);yield}K.key('KeyW',0);return!e.alive};
 /* a kite: stand at the edge of its reach, let it dive, hop over the dive, then stomp it while it gets its breath back */
 K.kite=function*(e){let t=0;while(e.alive&&t++<900&&!K.lost()){const[px,py,pz]=K.L(),d=Math.hypot(e.x-px,e.z-pz);
   if(e.st==='swoop'){K.key('KeyW',0);if(d<5&&e.sw<.62&&K.P.ground){K.key('Space',1);let q=0;while(q++<26&&!K.lost()){yield;if(q>10)K.key('Space',0)}}yield;continue}
   if(e.st==='idle'&&e.t>1.2&&d<7.5&&K.P.ground){if(yield*K.stomp(e))break;continue}
   if(d>7.6){K.aim(e.x,e.z);K.key('KeyW',1)}else K.key('KeyW',0);yield}K.key('KeyW',0);return!e.alive};
 K.x=()=>K.L()[0];K.y=()=>K.L()[1];K.z=()=>K.L()[2];`;
B.lib2=TRAV;
B.lanesUp=function*(){/* pit shelf -> belt -> hood -> tube -> catwalk */};
B.lanes=function*(o){const L=K.B.BLV.cur,D=L.dbg,job=L.jobN;for(let i=0;i<40&&K.J().st!=='run';i++)yield;yield*K.wait(o.wait||.1);
 const lane=job===2?4.5:18.5;if(job===3){for(const[x,z]of[[13.2,11],[16.1,10.95],[17.6,12.6]])yield*K.go(x,z,{r:.35,t:4})}yield*K.go(lane,15.2,{r:.5});if(!(yield*K.ball(lane,40))){K.log('no ball at',K.at());return K.result()}
 K.log('rolling',K.st());yield*K.roll(lane,72.4,{stop:(x,y,z)=>z>72.3});K.log('end of the lane',K.at(),K.st());
 /* through the curtain: it stops him, he drops to the shelf */
 yield*K.stand();let t=0;while(K.y()>-5.8&&t++<150){K.aim(K.x(),76);K.key('KeyW',1);yield}K.key('KeyW',0);if(K.lost())return K.result();K.log('on the pit shelf',K.at(),K.st());
 yield*K.trav(10,77.3);yield*K.trav(10,87.2,{r:.8});if(K.lost()||L.falling)return K.result();K.log('over the trench',K.at(),K.st());
 yield*K.trav(6.9,90.5);yield*K.trav(7.1,93.4,{r:.5});yield*K.go(6.9,93.5,{r:.25,t:3});for(let i=0;i<4&&!K.lost();i++){if(yield*K.ball(2.5,93.5))break;K.log('no ball at the hood',K.at());yield*K.go(6.8,93.5,{r:.3,t:3})}
 t=0;while(!D.ST.lift&&t++<120&&K.P.blBall){K.aim(2.5,93.5);K.key('KeyW',1);yield}if(!D.ST.lift)K.log('missed the hood',K.at());K.key('KeyW',0);t=0;while((D.ST.lift||K.y()<9)&&t++<150)yield;
 yield*K.stand();if(K.lost())return K.result();if(K.y()<9){K.log('never got up the tube',K.at());return K.result()}K.log('on the catwalk',K.at(),K.st());
 if(job===2){yield*K.trav(2,80);yield*K.trav(2,46.5,{r:.7})}else{/* careful: one thing at a time, from the far end of its reach */
  const pc=L.enemies.filter(e=>e.kind==='piccolo'&&e.y>9),kt=L.enemies.filter(e=>e.kind==='kite'&&e.y0>9);const near=function*(e,z){/* stand, face it, swing the plunger (X) when it is in reach */t=0;let hold=0;while(e.alive&&t++<700&&!K.lost()){const d=Math.hypot(e.x-K.x(),e.z-K.z());K.aim(e.x,e.z);
    if(e.kind==='kite'?d>7.7:d>9){K.key('KeyW',1);yield;continue}/* a tap toward it turns him to face it */K.key('KeyW',t%5===0);if(hold>0)hold--;const ky=e.y-K.y();if(d<(e.kind==='kite'&&e.st==='swoop'?4.2:2.9)&&ky<1.9&&hold<=0){K.key('KeyW',1);K.key('KeyX',1);yield;yield;K.key('KeyX',0);K.key('KeyW',0);hold=7}yield}K.key('KeyW',0);return!e.alive};
  const byZ=a=>a.sort((p,q)=>q.hz-p.hz);byZ(pc);byZ(kt);
  /* a kite: let it swoop, step out of its line, then hop and swing at it while it hangs there for its three seconds */
  const kite=function*(e){let t=0,side=null;while(e.alive&&t++<900&&!K.lost()){const d=Math.hypot(e.x-K.x(),e.z-K.z());
    if(e.st==='swoop'){/* step to the roomier rail and stay there until it has gone by */if(side===null)side=K.x()>1.9?.45:3.4;K.aim(side,K.z());K.key('KeyW',Math.abs(side-K.x())>.25);yield;continue}side=null;
    K.aim(e.x,e.z);if(e.t>.5||d<3.4){if(d>2.6){K.key('KeyW',1);yield;continue}/* stop, hop and swing */K.key('KeyW',0);yield;K.aim(e.x,e.z);K.key('Space',1);yield;yield;yield;K.aim(e.x,e.z);K.key('KeyX',1);yield;yield;K.key('KeyX',0);K.key('Space',0);K.key('KeyW',0);for(let i=0;i<14&&!K.lost();i++)yield;continue}
    if(d>7.8){K.key('KeyW',1);yield}else{K.key('KeyW',0);yield}}K.key('KeyW',0);return!e.alive};
  yield*K.go(2.6,83.5,{r:.5});yield*near(pc[0]);if(K.lost()){const e=pc[0];K.log('hit by',L.enemies.filter(e=>e.alive&&!e.dormant&&Math.hypot(e.x-K.x(),e.z-K.z())<5&&Math.abs(e.y-K.y())<4).map(e=>e.kind+' '+e.x.toFixed(1)+','+e.y.toFixed(1)+','+e.z.toFixed(1)+' '+e.st).join(' | '),'he is at',K.at());return K.result()}K.log('first piccolo',pc[0].alive?'still up':'down',K.at(),K.st());yield*kite(kt[0]);if(K.lost()){K.log('hit by',L.enemies.filter(e=>e.alive&&!e.dormant&&Math.hypot(e.x-K.x(),e.z-K.z())<5&&Math.abs(e.y-K.y())<4).map(e=>e.kind+' '+e.x.toFixed(1)+','+e.y.toFixed(1)+','+e.z.toFixed(1)+' '+e.st).join(' | '),'he is at',K.at());return K.result()}K.log('first kite',kt[0].alive?'still up':'down',K.at(),K.st());
  yield*K.go(2,64.5,{r:.6});yield*near(pc[1]);if(K.lost()){K.log('hit by',L.enemies.filter(e=>e.alive&&!e.dormant&&Math.hypot(e.x-K.x(),e.z-K.z())<5&&Math.abs(e.y-K.y())<4).map(e=>e.kind+' '+e.x.toFixed(1)+','+e.y.toFixed(1)+','+e.z.toFixed(1)+' '+e.st).join(' | '),'he is at',K.at());return K.result()}K.log('second piccolo',pc[1].alive?'still up':'down',K.at(),K.st());if(kt[1])yield*kite(kt[1]);if(K.lost()){K.log('hit by',L.enemies.filter(e=>e.alive&&!e.dormant&&Math.hypot(e.x-K.x(),e.z-K.z())<5&&Math.abs(e.y-K.y())<4).map(e=>e.kind+' '+e.x.toFixed(1)+','+e.y.toFixed(1)+','+e.z.toFixed(1)+' '+e.st).join(' | '),'he is at',K.at());return K.result()}K.log('second kite',kt[1]&&kt[1].alive?'still up':'down',K.at(),K.st());yield*K.go(2,46.5,{r:.6})}if(K.lost()||L.falling)return K.result();yield*K.trav(2.6,44,{r:.4});K.log('at the monitors',K.at(),K.st());
 for(let i=0;i<5;i++){const m=D.MONS[i];if(!(yield*(job===3?K.jump2(()=>[m.p.x,m.p.z]):K.jumpT(()=>[m.p.x,m.p.z],{hold:.12})))){K.log('fell at monitor',i+1,K.st());while(L.falling)yield;return K.result()}if(K.y()<8){K.log('fell at monitor',i+1,K.at());return K.result()}yield*K.wait(.05)}
 yield*(job===3?K.jump2(()=>[27.6,43.4]):K.jumpT(()=>[28.2,44],{hold:.12}));K.log('far platform',K.at(),K.st());if(K.y()<8){K.log('fell off the monitors');return K.result()}
 if(job===3){/* two spawns live on this platform: stand at the edge and swing at each as it comes */for(const e of L.enemies.filter(e=>e.kind==='spawn'&&e.y>8&&e.alive&&!e.dormant)){let t=0,h=0;while(e.alive&&t++<300&&!K.lost()){K.aim(e.x,e.z);const d=Math.hypot(e.x-K.x(),e.z-K.z());K.key('KeyW',t%6===0);if(h>0)h--;if(d<2.9&&h<=0){K.key('KeyW',1);K.key('KeyX',1);yield;yield;K.key('KeyX',0);K.key('KeyW',0);h=7}yield}}K.key('KeyW',0);if(K.lost()){K.log('hit on the platform',K.at());return K.result()}K.log('platform clear',K.at(),K.st())}
 if(job===2){yield*K.trav(31.8,42.2,{r:.4});t=0;while(D.door.position.z>39.6&&t++<300)yield;yield*K.trav(37,41.6,{r:1.2,stop:()=>K.won(),t:4})}
 else{yield*K.trav(31.1,39);yield*K.trav(31.1,25,{r:.8});yield*K.trav(28.9,24,{r:.5,stop:()=>K.won()})}
 yield*K.wait(1);return K.result()};
B.mort3=function*(o){const L=K.B.BLV.cur;for(let i=0;i<40&&K.J().st!=='run';i++)yield;yield*K.wait(o.wait||.1);yield*K.go(37.8,26,{r:.6});let t=0;while(K.y()<27.9&&t++<300)yield;while(!K.P.ground&&t++<400){K.aim(37.8,17);K.key('KeyW',1);yield}K.log('up the hourglass',K.at(),K.st());
 const DZ=[12.3,4.3,-3.7,-11.7,-19.7];for(const z of DZ){const c=L.cols.filter(c=>Math.abs(c.x-L.ox-37.8)<.3&&Math.abs(c.z-L.oz-z)<.3&&c.hx>1&&c.hx<2.2);const lift=()=>Math.max(...c.map(q=>q.y0-L.oy));
  yield*K.go(37.8,z+2.3,{r:.45,t:6,jump:1});if(K.lost()||L.falling)return K.result();t=0;while(lift()<30.2&&t++<400){if(K.lost())return K.result();yield}
  K.aim(37.8,z-3);K.key('KeyW',1);while(K.z()>z-1.2&&t++<600){if(K.lost())return K.result();yield}K.log('door',z,K.st());
  if(z===12.3){/* sludge gap z 9.6..7 */while(K.z()>10.2)yield;yield*K.jump(37.8,6.2,{hold:.2,run:1,y:28})}}
 yield*K.go(37.8,-22.7,{r:.4,stop:()=>K.won()});yield*K.wait(.3);return K.result()};
B.mort2=function*(o){const L=K.B.BLV.cur,J=K.J();for(let i=0;i<40&&K.J().st!=='run';i++)yield;const G=J.goals[0],home=G.items.map(it=>[it.x,it.y,it.z]);let tries=0;const S=[17.5,20];
 const inb=(x,z)=>x>1.3&&x<28.7&&z>12.6&&z<33.8;
 while(!K.won()&&tries<90){/* nearest full minute */const[px,,pz]=K.L();let best=-1,bs=1e9;G.items.forEach((it,i)=>{if(it.got)return;const d=Math.hypot(it.x-px,it.z-pz);const sc=d+(d<6.5?12:0)+(it.tr||0)*9;if(sc<bs){bs=sc;best=i}});if(best<0)break;const it=G.items[best];it.tr=(it.tr||0)+1;tries++;
  const gal=it.z>31&&it.y>8;if(gal){/* the one off the gallery: up the ladder, along, off the edge */yield*K.go(13,30.2,{t:7,r:.5});K.aim(13,34);K.key('KeyW',1);let t=0;while(K.y()<9&&t++<400)yield;yield*K.go(12.8,34.3,{t:4,r:.5});yield*K.go(6,34.4,{t:4,r:.5});yield*K.jump(6,31.4,{run:1,hold:.05});if(it.got)K.log('gallery minute',G.got,K.st());continue}
  /* back off until it is whole again, on the side with room */
  let bx=px-it.x,bz=pz-it.z,bd=Math.hypot(bx,bz)||1;if(bd<6.6||it.tr>1){let a0=Math.atan2(bx,bz),ok=null;for(const da of[0,.5,-.5,1,-1,1.6,-1.6,2.3,-2.3,3.1]){const a=a0+da+(it.tr>1?it.tr*.7:0),x=it.x+Math.sin(a)*7.6,z=it.z+Math.cos(a)*7.6;if(inb(x,z)){ok=[x,z];break}}if(ok){yield*K.go(ok[0],ok[1],{t:4,r:.6});yield*K.wait(o.grow||1)}}
  /* run in, jump, grab */const hi=it.y;let j=0,dj=0,t=0;for(;;){if(it.got||K.won())break;const[x,y,z]=K.L(),d=Math.hypot(it.x-x,it.z-z);if(t++>150)break;K.aim(it.x,it.z);K.key('KeyW',d>.3);
   const iy=it.g.position.y;const want=iy>1.9;if(want&&!j&&K.P.ground&&d<(iy>4.6?6.2:4.2)){K.key('Space',1);j=1}else if(j===1&&K.P.vy<.8&&!K.P.ground){K.key('Space',0);yield;if(iy>4.4&&!dj){K.key('Space',1);dj=1}j=2}
   if(j&&K.P.ground&&t>20&&d>1.5){j=0;dj=0;K.key('Space',0)}if(!it.g.visible&&d<2.5)break;yield}K.key('Space',0);K.key('KeyW',0);
  if(it.got)K.log('minute',G.got,'try',it.tr,'t',+K.J().t.toFixed(0));}
 yield*K.wait(.3);return{...K.result(),got:G.got,left:G.items.map((it,i)=>it.got?'':home[i].join('/')+' tried '+(it.tr||0)).filter(Boolean),tries}};
B.mort4=function*(o){const L=K.B.BLV.cur,D=L.dbgM,B4=D.B,MX=37.8,MZ=-78;for(let i=0;i<60&&K.J().st!=='run';i++)yield;let t=0,lastH=0;
 const ang=()=>Math.atan2(K.x()-MX,K.z()-MZ),R=()=>Math.hypot(K.x()-MX,K.z()-MZ);
 while(!K.won()&&!K.lost()&&t++<30*110){if(B4.st==='dead')break;if(B4.hits!==lastH){lastH=B4.hits;K.log('stomp',lastH,K.st())}
  if(B4.st==='off'){K.aim(MX,-68);K.key('KeyW',1);yield;continue}
  if(B4.st==='wind'){const a=B4.c+B4.rel,fx=MX+Math.sin(a)*11.6,fz=MZ+Math.cos(a)*11.6;/* to the ramp's foot, then up it */
   if(!D.climb){D.climb=1;let q=0;while(B4.st==='wind'&&Math.hypot(K.x()-fx,K.z()-fz)>1.1&&q++<90&&!K.lost()){/* go round the outside */const ca=ang(),da=K.angD(a,ca),rr=Math.max(11.8,R()-.2);const ta=ca+Math.sign(da)*Math.min(Math.abs(da),.35);K.aim(MX+Math.sin(ta)*12,MZ+Math.cos(ta)*12);K.key('KeyW',1);yield}
    q=0;while(B4.st==='wind'&&q++<90&&!K.lost()){K.aim(MX+Math.sin(a)*1,MZ+Math.cos(a)*1);K.key('KeyW',1);yield}K.key('KeyW',0)}else yield;continue}
  D.climb=0;
  /* the count: outside the arm's reach (11), keep clear of its two striders, and drift toward where the ramp will be */
  const[px,py,pz]=K.L();let tx=null;let near=null,nd=1e9;for(const e of L.enemies)if(e.alive&&!e.dormant&&!e.boss&&e.kind!=='piccolo'){const d=Math.hypot(e.x-px,e.z-pz);if(d<nd){nd=d;near=e}}
  if(near&&nd<4.6&&near.rise<=0&&K.P.ground){/* hop on it: two boots */K.aim(near.x,near.z);K.key('KeyW',1);if(nd<3.4){K.key('Space',1);let q=0;while(q++<40&&!K.lost()){yield;K.aim(near.x,near.z);K.key('KeyW',Math.hypot(near.x-K.x(),near.z-K.z())>.4);if(q>5)K.key('Space',0);if(K.P.ground&&q>8)break;if(!near.alive)break}
     /* land outside the reach */q=0;while(!K.P.ground&&q++<40){K.aim(MX+Math.sin(ang())*13,MZ+Math.cos(ang())*13);K.key('KeyW',R()<12.6);yield}}else yield;continue}
  const r=R(),a=ang();if(r<12.2){/* walk out, but hop the arm if it is on the way */K.aim(MX+Math.sin(a)*14,Math.min(-64.6,MZ+Math.cos(a)*14));K.key('KeyW',1);const u=B4.t/B4.bd%1;K.key('Space',B4.st==='count'&&u>.12&&u<.4&&r<11.8)}else{K.key('KeyW',0);K.key('Space',0)}yield}
 K.key('KeyW',0);K.key('Space',0);K.log('fight over',B4.st,B4.hits,K.st());t=0;if(!K.lost()){while(!K.J().ready()&&t++<200)yield;yield*K.go(MX,MZ+.2,{r:.6,t:8});K.key('Space',1);yield*K.wait(.25);K.key('Space',0);K.key('KeyC',1);yield*K.wait(.1);K.key('KeyC',0);yield*K.wait(1.2)}
 return{...K.result(),hits:B4.hits,cel:K.B.BLV.cel.on}};
module.exports=B;
