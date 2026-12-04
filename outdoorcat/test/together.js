/* Playing together is the same game: the second cat gets what a cat alone gets; living together; playing Louie.  usage: node test/together.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage({viewport:{width:1100,height:620}});const errs=[];let fails=0;pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForFunction(()=>window.__oc);
 const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};const ev=(f,a)=>pg.evaluate(f,a);
 await ev(()=>{window.__hold=true;localStorage.clear();__oc.OCF.reset();SV.cat={name:'MOCHI',coat:0,collar:0};SV.tutDone=1;SV.stats.trips=5;SV.introSeen=1;window.KB=__oc.KEYS;window.tap=(k,n)=>{KB[k]=true;__oc.step(1/60,1);KB[k]=false;__oc.step(1/60,n||1)}});
 /* the lobby: player two lives with you, and can be Louie */
 const lb=await ev(()=>{state='lobby';LOBBY=[];tap('KeyZ');tap('Comma');const h=LOBBY.map(s=>s.house);
  for(let i=0;i<3;i++)tap('ArrowDown');tap('ArrowRight');tap('ArrowRight');const s=LOBBY[1];return{h,louie:!!s.look.louie,name:s.look.name,house:s.house}});
 ok(lb.h[0]==='HOME'&&lb.h[1]==='HOME','a second player lives at the same house by default ('+lb.h.join(' / ')+')');
 ok(lb.louie&&lb.name==='LOUIE'&&lb.house==='HOME','player two can be LOUIE (the dog), who lives at home ('+lb.name+')');
 const one=await ev(()=>{for(let i=0;i<3;i++)tap('KeyS');tap('KeyD');tap('KeyD');tap('KeyD');return[!!LOBBY[0].look.louie,!!LOBBY[1].look.louie]});
 ok(!one[0]&&one[1],'only one player can be Louie (player one cycles girl and boy cat only)');
 /* out together */
 const go=await ev(()=>{state='lobby';for(const s of LOBBY){s.row=5;s.ready=true;s.justJoined=false}tap('KeyZ',2);
  return{state,n:PARTY.length,louie:PARTY.map(p=>!!(p.c.look&&p.c.look.louie)),d:Math.hypot(PARTY[0].c.x-PARTY[1].c.x,PARTY[0].c.y-PARTY[1].c.y)}});
 ok(go.state==='raid'&&go.n===2&&go.louie[1],'two out the same gate, player two as Louie ('+Math.round(go.d)+' apart)');
 /* the same rules, for the second one: car warning, knocked down (not the vet) by a car, unstuck, crafted gear, a wild place's rest */
 const r=await ev(()=>{const sb=slamBrakes;slamBrakes=()=>{};RUN.noTraffic=false;RUN.spawnTT=99;RUN.vehs=[];const P2=PARTY[1],c=P2.c;
  const E=NETW.edges.filter(e=>!e.fast&&e.len>300)[0],q=laneAt({e:E.i,dir:1,s:200,kind:'car'});c.x=q.x;c.y=q.y;c.hp=60;c.inv=0;
  const v=vSpawn('car',{min:0,max:1e9});v.e=E.i;v.dir=1;v.s=150;v.spd=30;v.vmax=30;v.att=false;place(v,true);   /* a driver on the phone: does not see the cat */ RUN.vehs=[v];let warned=false,hit=false;
  for(let f=0;f<80;f++){v.att=false;__oc.step(1/60,1);RUN.vehs=[v];RUN.peds=[];RUN.foes=[];if(P2.s.warn||CUR===P2&&RUN.warn)warned=true;if(c.daze>0||c.hp<60)hit=true;if(P2.out)break}
  slamBrakes=sb;return{warned,hit,out:P2.out||null,down:!!c.down}});
 ok(r.warned,'the car warning comes up for the second cat too');
 ok(r.hit&&r.out!=='vet','a car knocks the second cat down instead of sending it straight to the vet ('+(r.out||'still out on the street')+')');
 const h=await ev(()=>{const calls={};const names=['hudWarn','hudHomeArrow','hudPackKinds','hudLF','hudSmell','hudCam','hudShedArrow'];const keep=HUDX.slice();HUDX.length=0;keep.forEach((f,i)=>HUDX.push(function(){calls[names[i]]=(calls[names[i]]||0)+1;return f.apply(this,arguments)}));
  for(const p of PARTY){p.c.down=false;p.out=null}drawHud();HUDX.length=0;keep.forEach(f=>HUDX.push(f));return calls});
 ok(Object.keys(h).length===7&&Object.values(h).every(n=>n===2),'each player\'s screen draws the solo extras (warning, way home, pack, smell, notes, camera, the shed key): '+JSON.stringify(h));
 const w=await ev(()=>{const P2=PARTY[1],c=P2.c,col=CITY.wilds.find(p=>p.id==='colony');if(!col)return null;c.x=col.x;c.y=col.y;c.hp=10;c.down=false;P2.out=null;useP(PARTY[0]);C.x=CITY.home.x;C.y=CITY.home.y;__oc.step(1/60,3);return c.hp});
 ok(w===null||w>=50,'a wild place does for the second cat what it does for one alone (the colony: rest, full health '+w+')');
 const lou=await ev(()=>{const P2=PARTY[1];useP(P2);const t={x:C.x+5,y:C.y,s:1};let climbed=true;climbUp(t);climbed=!!C.up;C.up=null;C.hissCd=0;SV.skills=SV.skills||{};const had=has('hiss');
  const before=RUN.texts?RUN.texts.length:0;hiss();useP(PARTY[0]);return{climbed}});
 ok(!lou.climbed,'Louie cannot climb trees (dogs don\'t)');
 const vet=await ev(()=>{const P1=PARTY[0];useP(P1);P1.out=null;C.down=false;C.inv=0;RUN.heat=0;caught();const r={sp:C.space,out:P1.out||null};return r});
 ok(vet.sp==='vet'&&!vet.out,'caught with the heat low: the vet, as alone (not the shelter, and the trip goes on): '+vet.sp);
 const cine=await ev(()=>{window.__cineTest=true;return cineOK()});
 ok(cine,'the cutscenes play when playing together too');
 await ev(()=>{__oc.step(1/60,30)});await pg.screenshot({path:path.join(__dirname,'shots','together-louie.png')});
 console.log(errs.length?'  ERRORS: '+errs.join(' | '):'  no page errors');if(errs.length)fails++;
 console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails?1:0)})();
