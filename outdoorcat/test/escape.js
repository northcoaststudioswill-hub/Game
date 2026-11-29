/* Louie got out; moving day; the save backup.  usage: node test/escape.js */
const {chromium}=require('playwright');const path=require('path'),fs=require('fs');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage({viewport:{width:960,height:540},acceptDownloads:true});const errs=[];let fails=0;pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForFunction(()=>window.__oc);
 const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};const ev=(f,a)=>pg.evaluate(f,a);
 await ev(()=>{window.__hold=true;localStorage.clear();__oc.OCF.reset();__oc.SV().cat={name:'MOCHI',coat:0,collar:0,girl:false};__oc.SV().stats.trips=5;SV.tutDone=1;
  window.KB=__oc.KEYS;window.tap=(k,n)=>{KB[k]=true;__oc.step(1/60,1);KB[k]=false;__oc.step(1/60,n||1)};
  window.put=(x,y)=>{const C=__oc.C;C.x=x;C.y=y;C.up=null;C.z=0;C.down=false;C.inv=0;CAM.init=false};
  window.go=day=>{__oc.OCF.home();TODAY=day;__oc.OCF.go();__oc.OCF.clear();RUN.spawnTT=99}});
 /* Louie */
 const l0=await ev(()=>{go('louie');const L=RUN.lou,d=Math.hypot(L.x-CITY.home.x,L.y-CITY.home.y);return{ok:!!L,d:Math.round(d),day:DAYS.louie.n}});
 ok(l0.ok&&l0.d>=600,'LOUIE GOT OUT: he is somewhere in town ('+l0.d+' units from home)');
 const l1=await ev(()=>{const L=RUN.lou;L.barkT=0;__oc.step(1/60,1);const heard=!!L.heard;let pr=L.prints.length;L.st='wander';for(let i=0;i<300;i++){__oc.step(1/60,1);RUN.foes=[]}return{heard,prints:L.prints.length>pr}});
 ok(l1.heard&&l1.prints,'he barks (the map marks where) and leaves paw prints');
 const l2=await ev(()=>{const L=RUN.lou,C=__oc.C;RUN.foes=[];put(...nbWalkable(CITY,L.x+20,L.y));__oc.step(1/60,2);const st=L.st;
  /* lead him home: walk the cat toward the gate in small steps */const H=CITY.ext.find(e=>e.n==='HOME');let n=0;const lg=[];/* a route over the walkable grid (the reach map), home to here, then followed back */const M=CITY,G=M.wG,cw=M.wcw,ch=M.wch,D=new Int32Array(cw*ch).fill(-1),q=[],h0=((H.y/G)|0)*cw+((H.x/G)|0);D[h0]=0;q.push(h0);for(let qi=0;qi<q.length;qi++){const i=q[qi],x=i%cw,y=(i/cw)|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=cw||Y>=ch)continue;const j=Y*cw+X;if(D[j]>=0||!M.walk[j])continue;D[j]=D[i]+1;q.push(j)}}
  const path=[];{let i=((C.y/G)|0)*cw+((C.x/G)|0);if(D[i]<0){let b=-1;for(let r=1;r<6&&b<0;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const j=i+dy*cw+dx;if(D[j]>=0){b=j}}i=b}for(let k=0;k<5000&&i>=0&&D[i]>0;k++){const x=i%cw,y=(i/cw)|0;let nb=-1;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const j=(y+dy)*cw+x+dx;if(D[j]===D[i]-1){nb=j;break}}if(nb<0)break;i=nb;if(k%3===0)path.push([(i%cw)*G+G/2,((i/cw)|0)*G+G/2])}}path.push([H.x,H.y]);let pi=0;
  for(let f=0;f<60*150&&L.st!=='home';f++){while(pi<path.length-1&&Math.hypot(path[pi][0]-C.x,path[pi][1]-C.y)<4)pi++;/* a path point inside a fence: skip it */if(Math.hypot(C.x-(window.__lx||0),C.y-(window.__ly||0))<.05){window.__stk=(window.__stk||0)+1;if(window.__stk>40&&pi<path.length-1){pi++;window.__stk=0}}else window.__stk=0;window.__lx=C.x;window.__ly=C.y;const dx=path[pi][0]-C.x,dy=path[pi][1]-C.y,d=Math.hypot(dx,dy);if(Math.hypot(L.x-C.x,L.y-C.y)<35&&d>2){const s=Math.min(d,1.2);C.x+=dx/d*s;C.y+=dy/d*s;C.ax=dx/d;C.ay=dy/d}else if(Math.hypot(L.x-C.x,L.y-C.y)>60){C.x+=(L.x-C.x)*.05;C.y+=(L.y-C.y)*.05}
   RUN.foes=[];RUN.vehs=[];L.t=Math.min(L.t,100);L.barkT=9;__oc.step(1/60,1);n++;if(n%600===0)lg.push(L.st+':'+Math.round(Math.hypot(L.x-C.x,L.y-C.y))+':'+pi+'/'+path.length+':'+Math.round(Math.hypot(C.x-H.x,C.y-H.y))+':'+state+(C.down?'DOWN':'')+(RUN.inside?'IN':''))}return{st,home:L.st,louie:SV.stats.louie||0,secs:Math.round(n/60),lg:lg.join(' ')}});
 ok(l2.st==='follow','walk up to him: he follows you');
 ok(l2.home==='home'&&l2.louie===1,'lead him home to the gate ('+l2.secs+'s): GOOD BOY'+(l2.home==='home'?'':' '+l2.lg));
 const l3=await ev(()=>{go('louie');const L=RUN.lou,C=__oc.C;put(...nbWalkable(CITY,L.x+20,L.y));__oc.step(1/60,2);C.hissA=.4;__oc.step(1/60,1);const p=L.st;C.hissA=0;
  L.st='wander';const s=__oc.OCF.foe('squirrel',L.x+60,L.y);let ch=false;for(let i=0;i<900&&!ch;i++){s.x=L.x+60;s.y=L.y;s.flee=0;__oc.step(1/60,1);if(L.st==='chase')ch=true}
  L.st='wander';L.t=215;__oc.step(1/60,1);return{panic:p==='panic',chase:ch,gone:L.st==='gone'}});
 ok(l3.panic&&l3.chase,'a hiss and he bolts; a squirrel and he is gone after it');
 ok(l3.gone,'too long and animal control picks him up');
 /* moving day */
 const m=await ev(()=>{go('moving');RUN.noTraffic=false;const T=RUN.mov;return{ok:!!T,boxes:T&&T.boxes.length,movers:T&&T.movers.length,d:T?Math.round(Math.hypot(T.truck.x-T.door[0],T.truck.y-T.door[1])):0}});
 ok(m.ok&&m.boxes===6&&m.movers===2&&m.d<160,'MOVING DAY: a truck at the curb, six boxes on the lawn, two movers');
 const m2=await ev(()=>{const T=RUN.mov,C=__oc.C,c=T.boxes[0];RUN.heat=0;for(const p of T.movers){p.cool=99}put(c.x,c.y-8);RUN.search={c,t:0};for(let f=0;f<200&&RUN.search;f++){KB.KeyZ=true;for(const p of T.movers){p.x=C.x+14;p.y=C.y}__oc.step(1/60,1)}KB.KeyZ=false;
  return{looted:!!RUN.looted[c.id],heat:RUN.heat||0}});
 ok(m2.looted&&m2.heat>0,'raid a box with a mover watching: stealing (heat '+m2.heat.toFixed(1)+(m2.looted?'':', not looted')+')');
 const m3=await ev(()=>{const T=RUN.mov,C=__oc.C,b=T.truck.back;put(b[0],b[1]);const x0=C.x,y0=C.y;RUN.t=RAID.dusk;__oc.step(1/60,2);return{moved:Math.round(Math.hypot(C.x-x0,C.y-y0)),ride:!!SV.stats.truckRide,curb:RUN.cont.some(c=>c.kind==='curb'),movers:T.movers.every(p=>p.gone)}});
 ok(m3.moved>1000&&m3.ride,'in the back of the truck at dusk: the door slams and you go for a ride ('+m3.moved+' units)');
 ok(m3.curb&&m3.movers,'the movers are gone; what they left is out on the curb');
 /* save backup */
 const dl=pg.waitForEvent('download');await ev(()=>{state='settings';const L=setItems();setSel=L.findIndex(x=>x[0]==='export');tap('KeyZ')});const d=await dl;const fp=path.join(__dirname,'shots','save-'+process.pid+'.json');await d.saveAs(fp);
 const saved=JSON.parse(fs.readFileSync(fp,'utf8'));ok(saved.v===1&&saved.cat.name==='MOCHI'&&saved.stats.louie===1,'SAVE BACKUP: EXPORT downloads the whole save ('+d.suggestedFilename()+')');
 const im=await ev(()=>{localStorage.clear();__oc.OCF.reset();return SV.stats.trips});
 const fc=pg.waitForEvent('filechooser');await ev(()=>{state='settings';const L=setItems();setSel=L.findIndex(x=>x[0]==='import');tap('KeyZ')});const ch=await fc;await ch.setFiles(fp);await pg.waitForTimeout(300);
 const im2=await ev(()=>({name:SV.cat&&SV.cat.name,trips:SV.stats.trips,louie:SV.stats.louie,ls:!!localStorage.getItem('outdoorcat-v1'),msg:setMsg}));
 ok(im===0&&im2.name==='MOCHI'&&im2.louie===1&&im2.ls,'IMPORT reads it back after a wipe ('+im2.msg+')');
 const bad=await ev(()=>saveImportText('{"hello":1}')===false&&SV.cat.name==='MOCHI');
 ok(bad,'a file that is not a save is turned away, nothing lost');
 fs.unlinkSync(fp);
 console.log(errs.length?'  ERRORS: '+errs.join(' | '):'  no page errors');if(errs.length)fails++;
 console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails?1:0)})();
