/* Storm night, the raccoon crew's night jobs, and the voices.  usage: node test/storm.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage({viewport:{width:960,height:540}});const errs=[];let fails=0;pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForFunction(()=>window.__oc);
 const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};const ev=(f,a)=>pg.evaluate(f,a);
 await ev(()=>{window.__hold=true;localStorage.clear();__oc.OCF.reset();__oc.SV().cat={name:'MOCHI',coat:0,collar:0,girl:false};__oc.SV().stats.trips=3;
  window.put=(x,y)=>{const C=__oc.C;C.x=x;C.y=y;C.up=null;C.z=0;CAM.init=false};window.N=id=>RUN.npcs.find(n=>n.id===id);
  window.storm=()=>{__oc.OCF.home();TODAY='storm';__oc.OCF.go()};
  audioWake();/* count sounds */window.SN={n:0};const s0=snd;snd=function(){SN.n++;return s0.apply(this,arguments)}});
 /* the storm */
 const st=await ev(()=>{storm();const C=__oc.C,M=RUN.M;const shelter=RUN.foes.filter(e=>e.shelter).length,plan=RUN.npcs.filter(n=>!n.B.turtle).every(n=>n.plan.length===1&&n.plan[0][1]==='home');
  const t0=RUN.t;RUN.boltT=0;__oc.step(1/60,1);const fl=RUN.flash;return{today:RUN.today,t0,night:RAID.night,puddles:RUN.puddles.length,drains:RUN.drains.length,shelter,plan,fl,name:DAYS.storm.n}});
 ok(st.today==='storm'&&st.t0<st.night,'STORM NIGHT: out late (t '+st.t0+', dark at '+st.night+')');
 ok(st.fl>.4,'lightning: the sky goes white ('+st.fl.toFixed(2)+'), the thunder follows');
 ok(st.puddles>200&&st.drains>=1,st.puddles+' puddles along the curbs, '+st.drains+' roaring storm drain(s)');
 ok(st.shelter>=5&&st.plan,st.shelter+' animals holed up on porches and under cars; the neighbors stay home');
 const pw=await ev(()=>{const was=RUN.powerOut;RUN.t=RAID.night-24;__oc.step(1/60,2);return[was,RUN.powerOut]});
 ok(!pw[0]&&pw[1],'a bang from the transformer: the power goes out (lamps and windows dark, candles here and there)');
 const fx=await ev(()=>{const C=__oc.C;__oc.OCF.clear();RUN.noTraffic=false;RUN.spawnTT=99;RUN.t=RAID.night+20;C.inv=0;C.hp=catStats().hp;
  /* the drain pulls */const d=RUN.drains[0];put(d.x+50,d.y);C.kx=0;C.ky=0;for(let f=0;f<30;f++){__oc.step(1/60,1);RUN.vehs=[];RUN.peds=[];RUN.foes=[]}const pulled=Math.hypot(C.x-d.x,C.y-d.y);
  /* a puddle and a car */const p=RUN.puddles.find(p=>!p.drain);put(p.x,p.y);C.wet=0;C.inv=0;__oc.step(1/60,1);const wet=C.wet>0;const v=vSpawn('car',{min:0,max:1e9});v.x=C.x+10;v.y=C.y;v.rx=v.x;v.ry=v.y;v.spd=60;v.wreck=false;RUN.vehs=[v];C.wet=0;
  v.splashT=0;stormUpdate(1/60);const splash=C.wet>=14;
  /* a branch on a parked car, with the cat underneath */const car=RUN.M.cars[0];put(car.x+car.w/2,car.y+car.h/2);C.inv=0;C.hp=catStats().hp;const hp=C.hp;RUN.branches=[{x:C.x,y:C.y,car,yaw:0,t:.05,alarm:0}];RUN.brT=99;stormUpdate(.1);
  return{pulled:Math.round(pulled),wet,splash,hit:hp-C.hp,alarm:RUN.branches[0].alarm>0}});
 ok(fx.pulled<50,'the storm drain pulls a cat in (50 to '+fx.pulled+' units)');
 ok(fx.wet&&fx.splash,'puddles soak you; a car through one throws a wave over you');
 ok(fx.hit>=20&&fx.alarm,'a branch comes down on a parked car: -'+fx.hit+' to a cat underneath, and the car alarm goes');
 const sh=await ev(()=>{const C=__oc.C;C.down=false;C.hp=10;C.wet=12;RUN.heat=2;const n=N('ELDER');nbS('ELDER').rel=2;n.sheltered=false;put(n.x+8,n.y);nbTalk(n);for(let i=0;i<30&&RUN.nbTalk;i++)nbTalk(n);
  return{hp:C.hp===catStats().hp,dry:!(C.wet>0),heat:RUN.heat}});
 ok(sh.hp&&sh.dry&&sh.heat===0,'a neighbor who likes you takes you in: a towel, a meal, and nobody looking for you');
 /* heists */
 const h1=await ev(()=>{__oc.OCF.home();__oc.OCF.go();__oc.OCF.clear();RUN.spawnTT=99;const C=__oc.C,P=nbPlaces(CITY);put(P.drive[0]+100,P.drive[1]);RUN.t=RAID.night-30;RUN.heistT=0;heistUpdate(1/60);const J=RUN.heist;
  return{ok:!!J,n:J&&J.H.id,ph:J&&J.ph,crew:J&&J.crew.length}});
 ok(h1.ok&&h1.ph==='meet'&&h1.crew===3,'after dark a raccoon crew plans a job: '+h1.n+' (3 of them, waiting round the corner)');
 /* lookout: warn them and the job goes through */
 const h2=await ev(()=>{const J=RUN.heist,C=__oc.C;put(J.meet[0],J.meet[1]);__oc.step(1/60,2);const go=J.ph;put(J.look[0],J.look[1]);
  let warned=false,bust=false,frames=0;for(let f=0;f<60*60&&J.ph!=='done'&&J.ph!=='bust';f++){frames++;C.x=J.look[0];C.y=J.look[1];RUN.foes=[];RUN.vehs=[];
   if(J.g&&J.g.st==='in'&&!J.warned&&J.guard&&Math.hypot(J.guard.x-J.at[0],J.guard.y-J.at[1])<230){C.hissA=.5;warned=true}else C.hissA=0;__oc.step(1/60,1)}
  const drops=RUN.drops.filter(d=>Math.hypot(d.x-J.at[0],d.y-J.at[1])<40).length;return{go,ph:J.ph,warned,secs:Math.round(frames/60),drops}});
 ok(h2.go==='go','walk up to the crew: they are in, follow them');
 ok(h2.ph==='done'&&h2.drops>=3,'on lookout, a hiss freezes the crew while the clerk looks round ('+(h2.warned?'warned':'clerk never came')+'); the job is done in '+h2.secs+'s and the take is at your feet');
 /* leading, and getting seen */
 const h3=await ev(()=>{RUN.heist=null;RUN.heistDone=false;RUN.heistT=0;RUN.heat=0;const C=__oc.C,P=nbPlaces(CITY);put(P.drive[0]+60,P.drive[1]);heistUpdate(1/60);const J=RUN.heist;put(J.meet[0],J.meet[1]);__oc.step(1/60,2);
  let lid=0;for(let f=0;f<60*40&&J.ph!=='done'&&J.ph!=='bust';f++){C.x=J.at[0];C.y=J.at[1];C.sneak=false;RUN.foes=[];RUN.vehs=[];if(J.ph==='work'&&!lid&&J.prog>0)lid=J.prog;if(J.g&&J.ph==='work'){if(J.g.st==='wait')J.g.t=Math.min(J.g.t,.1);J.freeze=0}__oc.step(1/60,1)}
  return{ph:J.ph,heat:RUN.heat||0}});
 ok(h3.ph==='bust'&&h3.heat>0,'in the lid and not hiding when the clerk comes: BUSTED, the crew scatters, and you are in trouble (heat '+h3.heat.toFixed(1)+')');
 /* voices and animals */
 const vo=await ev(()=>{SN.n=0;const C=__oc.C;const n=RUN.npcs.find(n=>!n.hidden);put(n.x+20,n.y);nbSay(n,'Hello there little cat');const a=SN.n;
  SN.n=0;const e=__oc.OCF.foe('goose',C.x+60,C.y);e.al=false;animalVoices(1/60);e.al=true;RUN.aVT=0;animalVoices(1/60);const b=SN.n;
  SN.n=0;const f=__oc.OCF.foe('crow',C.x+2000,C.y);f.al=true;f._al=false;RUN.aVT=0;animalVoices(1/60);return{a,b,far:SN.n,same:(()=>{const L=[];const s0=snd;snd=(fq)=>L.push(Math.round(fq));vLast=0;voiceBlip('Two stars',100,'square',C.x,C.y);const x=L.join();L.length=0;vLast=0;voiceBlip('Two stars',100,'square',C.x,C.y);snd=s0;return x===L.join()})()}});
 await pg.waitForTimeout(1200);const vo2=await ev(()=>SN.n);
 ok(vo.a===0&&vo2>0,'neighbors talk in little chiptune voices');
 ok(vo.same,'the same line always sounds the same');
 ok(vo.b>=1&&vo.far===0,'a goose honks when it notices you; a crow two thousand units off is too far to hear');
 await ev(()=>{storm();__oc.OCF.clear();RUN.t=RAID.night+10;RUN.powerOut=true;RUN.flash=0;const p=RUN.puddles.find(p=>!p.drain);put(p.x+20,p.y+10);__oc.step(1/60,20)});await pg.waitForTimeout(400);await pg.screenshot({path:path.join(__dirname,'shots','storm.png')});
 await ev(()=>{RUN.flash=1});await pg.waitForTimeout(60);await pg.screenshot({path:path.join(__dirname,'shots','storm-flash.png')});
 console.log(errs.length?'  ERRORS: '+errs.join(' | '):'  no page errors');if(errs.length)fails++;
 console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails?1:0)})();
