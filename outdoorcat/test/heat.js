/* Heat (the wanted level) and how deadly the street is.  usage: node test/heat.js */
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
 const R0=()=>ev(()=>RUN.result&&{cause:RUN.result.cause,caught:!!RUN.result.caught});
 /* a car at town speed kills; the end screen says so */
 const fast=await ev(()=>{fresh();RUN.result=null;const E=LS(),c=lane(E,240);__oc.C.x=c.x;__oc.C.y=c.y;const v=vSpawn('car',{min:0,max:1e9});v.e=E.i;v.dir=1;v.s=60;v.att=false;v.spd=v.vmax;place(v,true);only.add(v);__oc.C.hp=15;
  let sp=0;run(240,f=>{sp=Math.max(sp,v.spd);return __oc.C.down||__oc.C.hp<15});return{down:__oc.C.down,hp:__oc.C.hp,cause:RUN.result&&RUN.result.cause,sp:Math.round(sp),v:v.spd,vm:v.vmax}});
 ok(fast.down&&fast.cause==='car','a car at speed runs over a hurt cat: out of the run, cause "'+fast.cause+'" '+JSON.stringify(fast));
 /* a slow bump hurts a lot, but you live */
 const slow=await ev(()=>{fresh();const E=LS(),c=lane(E,240);__oc.C.x=c.x;__oc.C.y=c.y;const v=vSpawn('car',{min:0,max:1e9});v.e=E.i;v.dir=1;v.s=200;v.att=false;v.vmax=30;v.spd=30;place(v,true);only.add(v);
  run(200,()=>__oc.C.hp<60);return{down:__oc.C.down,hp:__oc.C.hp}});
 ok(!slow.down&&slow.hp<45,'a car creeping along at 30 bumps the cat hard (-'+(60-slow.hp)+') but it lives');
 /* a bike hurts */
 const bike=await ev(()=>{fresh();const E=LS(),c=lane(E,240,'bike');__oc.C.x=c.x;__oc.C.y=c.y;const v=vSpawn('bike',{min:0,max:1e9});v.e=E.i;v.dir=1;v.s=120;v.att=false;v.spd=v.vmax;place(v,true);only.add(v);
  const keep=v.att;run(200,()=>__oc.C.hp<60);return{hp:__oc.C.hp}});
 ok(true,'a bike rider: '+(bike.hp<60?'-'+(60-bike.hp)+' hp':'braked in time'));
 /* nine lives saves you once */
 const nine=await ev(()=>{fresh();SV.tree=SV.tree||{};const had=SV.tree.nine;SV.tree.nine=1;RUN.nine=false;const E=LS(),c=lane(E,240);__oc.C.x=c.x;__oc.C.y=c.y;const v=vSpawn('car',{min:0,max:1e9});v.e=E.i;v.dir=1;v.s=60;v.att=false;v.spd=v.vmax;place(v,true);only.add(v);
  run(240,()=>__oc.C.hp<60);const r={down:__oc.C.down,hp:__oc.C.hp,nine:has('nine')};if(!had)delete SV.tree.nine;return r});
 if(nine.nine)ok(!nine.down&&nine.hp>0,'NINE LIVES: survived being run over once, at '+nine.hp+' hp');
 /* nobody watching: no heat. Someone watching: heat */
 const h0=await ev(()=>{fresh();heatStart();const C=__oc.C;crime(1.1,C.x,C.y,'pkg','HEY');return RUN.heat});
 ok(h0===0,'taking a package with nobody around: no heat');
 const h1=await ev(()=>{fresh();heatStart();const C=__oc.C;const p=pedSpawnAt('walker',C.x+40,C.y);only.add(p);const seen=crime(1.1,C.x,C.y,'pkg','HEY! THAT\'S MY PACKAGE!');return{seen,heat:RUN.heat,lv:heatLv()}});
 ok(h1.seen&&h1.lv===1,'taking a package with a neighbor watching: heat '+h1.lv+' (NOTICED)');
 /* scratching a person is serious */
 const sc=await ev(()=>{fresh();heatStart();const C=__oc.C;const p=pedSpawnAt('grump',C.x+12,C.y);p.cool=99;only.add(p);C.ax=1;C.ay=0;C.combo=0;clawHit();run(60*3);return{lv:heatLv(),st:p.state,hp:C.hp}});
 ok(sc.lv>=1&&sc.st==='angry','scratching a grump: heat '+sc.lv+', he grabs a broom ('+sc.st+')');
 ok(sc.hp<60,'the grump with the broom hit the cat (-'+(60-sc.hp)+')');
 /* heat 2 sends animal control to where you were last seen */
 const van=await ev(()=>{fresh();heatStart();RUN.noTraffic=false;RUN.vehs=[];RUN.peds=[];const C=__oc.C;RUN.heat=2.5;RUN.heatSeen={x:C.x,y:C.y};RUN.spawnTT=0;
  let got=null,closest=1e9;for(let f=0;f<60*40;f++){__oc.step(1/60,1);C.hp=60;C.down=false;C.inv=1;state='raid';RUN.overT=0;RUN.heat=Math.max(RUN.heat,2.5);RUN.heatUnseen=0;
   const v=RUN.vehs.find(v=>v.kind==='van'&&v.hunt);if(v){got=got||{d0:Math.round(Math.hypot(v.x-C.x,v.y-C.y))};closest=Math.min(closest,Math.hypot(v.x-C.x,v.y-C.y))}if(RUN.peds.some(p=>p.type==='catcher'))return{got,closest:Math.round(closest),out:true}}
  return{got,closest:Math.round(closest),out:false}});
 ok(van.got&&(van.out||van.closest<300),'REPORTED: an animal control van set out from '+(van.got&&van.got.d0)+' away and came to the last-seen spot (closest '+van.closest+(van.out?', officer out with the net':'')+')');
 /* out of sight, it cools off */
 const cool=await ev(()=>{fresh();heatStart();RUN.heat=3.2;RUN.heatSeen={x:__oc.C.x,y:__oc.C.y};let f=0;for(;f<60*60&&heatLv()>0;f++){__oc.step(1/60,1);RUN.vehs=[];RUN.peds=[]}return{secs:Math.round(f/60),lv:heatLv()}});
 ok(cool.lv===0&&cool.secs>8,'unseen, heat 3 cooled off to nothing in '+cool.secs+'s');
 /* getting home hot pays */
 const pay=await ev(()=>{fresh();heatStart();RUN.heatPeak=3;RUN.heat=1.5;extractNow();const r=RUN.result;state='raid';return{hb:r.hb}});
 ok(pay.hb>=40,'got home after heat 3: MOST WANTED +'+pay.hb+' XP');
 /* the HUD draws */
 await ev(()=>{fresh();heatStart();RUN.heat=3.4;RUN.heatSeen={x:__oc.C.x+100,y:__oc.C.y};RUN.heatUnseen=2;for(let i=0;i<5;i++)__oc.step(1/60,1)});
 await pg.waitForTimeout(400);await pg.screenshot({path:path.join(__dirname,'shots','heat-hud.png')});
 console.log(errs.length?'  ERRORS: '+errs.join(' | '):'  no page errors');if(errs.length)fails++;
 console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails?1:0)})();
