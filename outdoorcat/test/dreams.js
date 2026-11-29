/* Smell vision, cat's-eye dreams, the UI polish.  usage: node test/dreams.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage({viewport:{width:960,height:540}});const errs=[];let fails=0;pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForFunction(()=>window.__oc);
 const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};const ev=(f,a)=>pg.evaluate(f,a);
 await ev(()=>{window.__hold=true;localStorage.clear();__oc.OCF.reset();__oc.SV().cat={name:'MOCHI',coat:0,collar:0,girl:false};__oc.SV().stats.trips=5;SV.tutDone=1;
  window.KB=__oc.KEYS;window.hold=(k,n)=>{KB[k]=true;__oc.step(1/60,n);KB[k]=false;__oc.step(1/60,1)};
  window.put=(x,y)=>{const C=__oc.C;C.x=x;C.y=y;C.up=null;C.z=0;C.down=false;C.inv=0;CAM.init=false};
  window.go=day=>{__oc.OCF.home();TODAY=day||'quiet';__oc.OCF.go();__oc.OCF.clear();RUN.spawnTT=99}});
 /* smell */
 const s=await ev(()=>{go();const C=__oc.C;put(CITY.home.x,CITY.home.y+60);const sky0=JSON.stringify(skyNow()[1]);KB.KeyC=true;__oc.step(1/60,30);const on=!!C.sniff,sky1=JSON.stringify(skyNow()[1]);
  const d=RUN.digs.find(d=>!d.found);let rev=false;if(d){put(d.x+120,d.y);__oc.step(1/60,2);rev=!!d.found}
  const x0=C.x;KB.KeyD=true;__oc.step(1/60,30);const slow=C.x-x0;KB.KeyD=false;KB.KeyC=false;__oc.step(1/60,2);const off=!C.sniff;const x1=C.x;KB.KeyD=true;__oc.step(1/60,30);KB.KeyD=false;const fast=C.x-x1;
  SV.skills.trap=1;RUN.pack.push('rope');const t0=RUN.traps.length;hold('KeyC',3);return{on,dim:sky0!==sky1,rev,slow:Math.round(slow),fast:Math.round(fast),off,trap:RUN.traps.length>t0}});
 ok(s.on&&s.dim,'hold SNIFF: the world goes dim and violet, the scents glow');
 ok(s.rev,'sniffing near something buried brings the mound up');
 ok(s.slow>0&&s.fast>s.slow*1.6,'half speed while the nose is down ('+s.slow+' against '+s.fast+')');
 ok(s.off&&s.trap,'let go and it stops; a quick tap still lays a snare');
 const tr=await ev(()=>{const C=__oc.C;RUN.foes=[];const m=__oc.OCF.foe('squirrel',C.x+100,C.y);for(let i=0;i<60;i++){m.x+=2;__oc.step(1/60,1)}return(m.trail||[]).length});
 ok(tr>=3,'prey leaves a scent trail behind it ('+tr+' puffs)');
 await ev(()=>{const C=__oc.C;KB.KeyC=true;__oc.step(1/60,30);window.__hold=false});await pg.waitForTimeout(500);await pg.screenshot({path:path.join(__dirname,'shots','sniff.png')});await ev(()=>{window.__hold=true;KB.KeyC=false;__oc.step(1/60,2)});
 /* dreams */
 const n=await ev(()=>new Promise(res=>{__oc.OCF.home();state='house';SV.dreamN=0;const C=__oc.C;C.x=HPT.window.x;C.y=HPT.window.y+20;__oc.step(1/60,2);hold('KeyZ',2);setTimeout(()=>res({st:state,kind:DR&&DR.D.id}),2000)}));
 ok(n.st==='dream'&&n.kind==='yarn','nap in the window and you dream: THE YARN CANYON');
 const y=await ev(()=>{const C=__oc.C;if(DR)DR.objs=[];for(const p of DR.pick.slice(0,8)){C.x=p.x;C.y=p.y;__oc.step(1/60,1)}if(!DR)return{err:'no DR',st:state};const won=DR.won,end=DR.end>0,sc=DR.score,kind=DR.D.id;__oc.step(1/60,200);return{won,end,st:state,buff:SV.buff&&SV.buff.dream,sc,kind}});
 ok(y.won&&y.end&&y.st==='house'&&y.buff==='yarn','gather the crackers: you wake up in the window with a dream perk'+(y.won?'':' '+JSON.stringify(y)));
 const p=await ev(()=>{const p0=(()=>{const b=SV.buff.dream;delete SV.buff.dream;const v=catStats().pack;SV.buff.dream=b;return v})();__oc.OCF.home();__oc.OCF.go();const p1=catStats().pack;__oc.OCF.home();const p2=catStats().pack;return[p0,p1,p2]});
 ok(p[1]===p[0]+1&&p[2]===p[0],'next trip you carry one more thing (then it is gone): '+p.join(' / '));
 const yb=await ev(()=>{state='house';SV.dreamN=0;dreamStart();const C=__oc.C,o=DR.objs[0];C.x=o.x;C.y=o.y;__oc.step(1/60,1);const d=Math.hypot(C.x-o.x,C.y-o.y);DR=null;state='house';return d});
 ok(yb>15,'the yarn bounces you, it never hurts');
 const m=await ev(()=>{SV.dreamN=1;dreamStart();const C=__oc.C,hi=DR.pick.find(p=>p.h),lo=DR.pick.find(p=>!p.h);C.x=hi.x;C.y=hi.y;__oc.step(1/60,2);const groundGot=!!hi.got;KB.ShiftLeft=true;__oc.step(1/60,1);KB.ShiftLeft=false;for(let i=0;i<40;i++){C.x=hi.x;C.y=hi.y;__oc.step(1/60,1)}return{kind:DR.D.id,groundGot,air:!!hi.got}});
 ok(m.kind==='moon'&&!m.groundGot&&m.air,'THE TUNA MOON: a high star only comes down to a cat in the air (POUNCE is a huge leap)');
 const l=await ev(()=>{DR=null;SV.dreamN=2;dreamStart();const C=__oc.C;for(let k=0;k<5;k++){const o=DR.dot;C.x=o.x;C.y=o.y;__oc.step(1/60,1)}const r={kind:DR.D.id,score:DR.score,won:DR.won};__oc.step(1/60,200);return Object.assign(r,{buff:SV.buff.dream,badge:(achTick(),!!(SV.badges&&SV.badges.dream))})});
 ok(l.kind==='laser'&&l.score===5&&l.won&&l.buff==='laser','THE RED DOT: catch it five times, one more pounce next trip');
 ok(l.badge,'SWEET DREAMS');
 /* UI */
 const u=await ev(()=>{go();pauseFrom='raid';state='pause';uiSel=0;HIT=[];drawHud();const mw=CITY.w*178/CITY.h,PXv=PX,btn=HIT.filter(h=>h.w<200&&h.h===18);return{right:btn.length>=3&&btn.every(h=>h.x>PXv+mw),fade:(state='menu',drawHud(),uiFade>0)}});
 ok(u.right,'pause: the buttons sit in their own column, clear of the map');
 ok(u.fade,'a short fade between screens');
 await ev(()=>{__oc.OCF.home();state='deploy';uiSel=0;SV.buff={dream:'moon',fed:1}});await pg.waitForTimeout(400);await pg.screenshot({path:path.join(__dirname,'shots','gate.png')});
 console.log(errs.length?'  ERRORS: '+errs.join(' | '):'  no page errors');if(errs.length)fails++;
 console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails?1:0)})();
