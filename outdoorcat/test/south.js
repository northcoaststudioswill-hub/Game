/* Down south: Points and Old Thornback, recess, the underpass, the river and gas station asks, and the cat's new moves.  usage: node test/south.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage({viewport:{width:960,height:540}});const errs=[];let fails=0;pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForFunction(()=>window.__oc);
 const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};const ev=(f,a)=>pg.evaluate(f,a);
 await ev(()=>{window.__hold=true;localStorage.clear();__oc.OCF.reset();__oc.SV().cat={name:'MOCHI',coat:0,collar:0,girl:false};__oc.OCF.home();__oc.OCF.go();__oc.OCF.clear();
  window.N=id=>RUN.npcs.find(n=>n.id===id);window.safe=()=>{const C=__oc.C;C.hp=catStats().hp;C.down=false;C.inv=0;state='raid';RUN.overT=0;RUN.foes=[];RUN.vehs=[];RUN.peds=[];RUN.noTraffic=true;RUN.spawnTT=99};
  window.put=(x,y)=>{const C=__oc.C;C.x=x;C.y=y;C.up=null;C.z=0;CAM.init=false};window.talkAll=n=>{nbTalk(n);for(let i=0;i<20&&RUN.nbTalk;i++)nbTalk(n)}});
 /* where they live */
 const w=await ev(()=>{const P=nbPlaces(CITY),H=nbHomes(CITY),y0=MAPEXT.y0*MU,d=(a,b)=>Math.round(Math.hypot(a[0]-b[0],a[1]-b[1]));
  return{have:['gas','school','river','downriver','underpass'].filter(k=>P[k]&&P[k][1]>y0),pts:H.POINTS&&H.POINTS.cy>y0?d([H.POINTS.cx,H.POINTS.cy],P.gas):-1,th:H.THORNBACK?d(H.THORNBACK.door,P.river):-1,
   houses:houseList().map(h=>h.id),down:d(P.river,P.downriver),litter:(P.litter||[]).length,npcs:RUN.npcs.filter(n=>n.id==='POINTS'||n.id==='THORNBACK').length}});
 ok(w.have.length===5,'down south: '+w.have.join(', ')+', all past the highway');
 ok(w.pts>=0&&w.pts<900&&w.th===0&&w.npcs===2,'POINTS lives '+w.pts+' units from the gas station; OLD THORNBACK in his hollow on the riverbank');
 ok(w.houses.includes('POINTS')&&!w.houses.includes('THORNBACK'),'Play Together can pick Points\'s house, not the turtle\'s riverbank');
 ok(w.litter===4&&w.down>900,'4 bits of litter on the bank; the shard is '+w.down+' units downstream');
 /* the underpass */
 const u=await ev(()=>{safe();const B=CITY.bridges,P=nbPlaces(CITY),b=B[0],E=NETW.edges.find(e=>e.fast&&Math.hypot(edgeAt(e,0)[0]-b.x,edgeAt(e,0)[1]-b.y)>0&&e.p.some(p=>Math.hypot(p[0]-b.x,p[1]-b.y)<1500));
  const C=__oc.C;put(b.x,b.y);const hp=C.hp;RUN.noTraffic=false;
  /* a highway car driving down the cut right under the cat up on the bridge */
  let best=null;for(const e of NETW.edges.filter(e=>e.fast))for(let s=0;s<e.len;s+=10){const q=edgeAt(e,s);const dd=Math.hypot(q[0]-b.x,q[1]-b.y);if(!best||dd<best.d)best={e,s,d:dd}}
  const v=vSpawn('car',{min:0,max:1e9});v.e=best.e.i;v.dir=1;v.s=Math.max(0,best.s-160);v.vmax=90;v.spd=90;v.att=false;place(v,true);RUN.vehs=[v];let maxZ=0,passed=false;
  for(let f=0;f<240;f++){__oc.step(1/60,1);RUN.vehs=RUN.vehs.includes(v)?RUN.vehs:[v];RUN.peds=[];C.x=b.x;C.y=b.y;maxZ=Math.min(maxZ,deckZ(v));if(Math.hypot(v.x-b.x,v.y-b.y)<20)passed=true}
  const nm=areaName(CITY,P.underC[0],P.underC[1]);RUN.heatUnseen=0;southUpdate(.5);
  return{n:B.length,maxZ:Math.round(maxZ),passed,hp:C.hp===hp&&!C.down,nm,cool:RUN.heatUnseen,under:!!underDeck(b.x,b.y)}});
 ok(u.n>=2&&u.nm==='THE OVERPASS','the highway runs in a cut; '+u.n/2+' streets cross over it on bridges: "'+u.nm+'"');
 ok(u.passed&&u.maxZ<=-12&&u.hp,'a highway car drives right under the cat on the bridge (down '+(-u.maxZ)+' units) and cannot hit it');
 ok(u.under&&u.cool>=1,'up on the overpass heat cools fast');
 /* recess */
 const rc=await ev(()=>{safe();RUN.noTraffic=false;const P=nbPlaces(CITY),C=__oc.C;put(P.school[0],P.school[1]);RUN.t=41;RUN.recessW={};RUN.recess=null;__oc.step(1/60,2);const R0=RUN.recess,kids=R0?R0.kids.filter(k=>!k.gone).length:0;
  const s=nbS('POINTS');s.q=1;s.given=true;s.prog=0;let pets=0;
  for(let n=0;n<3;n++){const k=R0.kids[n];k.x=C.x+20;k.y=C.y;k.state='chase';k.t3=0;k.cool=0;C.inv=0;C.held=0;for(let f=0;f<90&&!(C.held>0);f++){__oc.step(1/60,1);RUN.t=Math.min(RUN.t,95);C.x=P.school[0];C.y=P.school[1]}if(C.held>0)pets++;C.held=0;__oc.step(1/60,1)}
  /* bat the ball */
  const b=RUN.ball,bx=b.x;C.x=b.x-6;C.y=b.y;C.ax=1;C.ay=0;C.swing=.2;C.swingD=.25;b.kick=0;ballUpdate(1/60);const mv=Math.hypot(b.vx,b.vy);
  RUN.t=101;for(let f=0;f<60*8;f++)__oc.step(1/60,1);
  return{kids,pets,prog:s.prog,ready:nbReady('POINTS'),mv:Math.round(mv),after:!!RUN.recess,left:R0.kids.every(k=>k.gone)}});
 ok(rc.kids===9,'the bell rings at the school: '+rc.kids+' kids out for recess, and a kickball');
 ok(rc.pets===3&&rc.prog===3&&rc.ready,'three kids run over and pet you: Points\'s RECESS ask is done ('+rc.prog+'/3)');
 ok(rc.mv>100,'a cat can bat the kickball ('+rc.mv+' speed)');
 ok(!rc.after&&rc.left,'the bell again: everyone goes back in');
 /* the gas station rats, only at the gas station */
 const gs=await ev(()=>{safe();const P=nbPlaces(CITY),s=nbS('POINTS');s.q=0;s.given=true;s.prog=0;southStart();const rats=RUN.foes.filter(e=>e.kind==='rat'&&Math.hypot(e.x-P.gasBack[0],e.y-P.gasBack[1])<200);
  killFoe(rats[0]);const a=s.prog;const far=mkFoe('rat',CITY.home.x,CITY.home.y);RUN.foes.push(far);killFoe(far);return{n:rats.length,a,b:s.prog}});
 ok(gs.n>=3&&gs.a===1&&gs.b===1,gs.n+' rats behind the gas station; one chased off there counts, one at home does not');
 /* Thornback: wake him, the litter, the nests, the shard */
 const th=await ev(()=>{safe();const n=N('THORNBACK'),C=__oc.C;put(n.x+10,n.y);talkAll(n);const intro=nbS('THORNBACK').met;talkAll(n);const s=nbS('THORNBACK'),mk=RUN.nbMk.filter(k=>k.litter).length;
  for(const k of RUN.nbMk.slice()){C.x=k.x;C.y=k.y;nbQuestTick(1/60)}const ready=nbReady('THORNBACK');put(n.x+10,n.y);talkAll(n);const q1=s.q;
  talkAll(n);southStart();const P=nbPlaces(CITY),rac=RUN.foes.filter(e=>e.kind==='raccoon'&&Math.hypot(e.x-P.river[0],e.y-P.river[1])<300).length;
  s.q=2;s.given=false;talkAll(n);const sh=RUN.drops.find(d=>d.it==='q_shard');return{intro,mk,ready,q1,rac,sh:sh?Math.round(Math.hypot(sh.x-P.downriver[0],sh.y-P.downriver[1])):-1}});
 ok(th.intro&&th.mk===4,'Old Thornback wakes up (slowly) and asks: 4 bits of litter on the bank');
 ok(th.ready&&th.q1===1,'push the litter out: THE LITTER done, on to THE NESTS');
 ok(th.rac>=2,th.rac+' raccoons digging in the nests on his bank');
 ok(th.sh>=0&&th.sh<20,'THE SUN SHARD lies downstream past the bend');
 /* friends: timeout */
 const pk=await ev(()=>{safe();const n=N('POINTS'),C=__oc.C;nbS('POINTS').rel=4.2;n.pk=0;n.path=null;n.act='score';put(n.x+20,n.y);RUN.noTraffic=false;const v=vSpawn('car',{min:0,max:1e9});v.x=C.x+60;v.y=C.y;v.rx=v.x;v.ry=v.y;v.spd=60;RUN.vehs=[v];
  southPerks(n,1/60,20,4);return v.stopT>0});
 ok(pk,'close friends with Points: TIMEOUT, the car near you stops');
 /* the cat's new moves */
 const an=await ev(()=>{const S=aState('tcat',0,0,0),o={cat:1,loafOK:true,stretch:-1,jump:-1,atk:-1,cast:-1,charge:-1,hurt:-1,heavy:-1,sup:-1};S.still=9;let P;for(let i=0;i<600;i++){S.t+=1/60;P=louiePose(S,o);catPose(S,P,o,1/60)}const loaf=P.ry;
  let flick=0;for(let i=0;i<400;i++){S.t+=1/60;P=louiePose(S,o);catPose(S,P,o,1/60);flick=Math.max(flick,Math.abs(P.tz-1.3))}
  const S2=aState('tcat2',0,0,0);S2.still=0;const o2=Object.assign({},o,{stretch:.4});P=louiePose(S2,o2);catPose(S2,P,o2,1/60);const st=P.rp;
  const C=__oc.C;safe();const car=CITY.cars[0];put(car.x+car.w/2,car.y-8);C.ax=0;C.ay=1;const p=perchNear(CITY,C);if(p)jumpUp(p);const J0=C.jA;ADT=.17;const mid=jumpArc(C);ADT=1/60;
  return{loaf:+loaf.toFixed(2),flick:+flick.toFixed(2),st:+st.toFixed(2),ears:!!catModel(0,0).headB,jump:!!J0,mid:mid?+mid.z.toFixed(1):-1,top:p?p.h:-1}});
 ok(an.loaf<-3,'left alone a while the cat settles into a loaf (body down '+an.loaf+')');
 ok(an.flick>.3,'the tail flicks now and then ('+an.flick+')');
 ok(an.st>.3,'after a nap: the big stretch, front end down ('+an.st+')');
 ok(an.ears,'a second head with the ears flat back, for heat and fights');
 ok(an.jump&&an.mid>an.top*.5,'jumping onto a car goes in an arc (halfway: '+an.mid+' up, the roof is at '+an.top+')');
 await ev(()=>{safe();const P=nbPlaces(CITY);put(P.underC[0]+30,P.underC[1]+40);RUN.t=60;__oc.step(1/60,20)});await pg.waitForTimeout(400);await pg.screenshot({path:path.join(__dirname,'shots','underpass.png')});
 await ev(()=>{safe();const P=nbPlaces(CITY);put(P.school[0],P.school[1]+30);RUN.t=191;RUN.recessW={};RUN.recess=null;__oc.step(1/60,40)});await pg.waitForTimeout(400);await pg.screenshot({path:path.join(__dirname,'shots','recess.png')});
 await ev(()=>{safe();const n=N('THORNBACK');put(n.x+24,n.y+14);__oc.step(1/60,20)});await pg.waitForTimeout(400);await pg.screenshot({path:path.join(__dirname,'shots','thornback.png')});
 console.log(errs.length?'  ERRORS: '+errs.join(' | '):'  no page errors');if(errs.length)fails++;
 console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails?1:0)})();
