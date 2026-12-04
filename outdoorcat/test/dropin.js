/* Drop in, drop out: a friend jumps in at home or mid-trip, the whole yard and every room for two, out the gate together,
   home together, dropping out on a trip and at home.  usage: node test/dropin.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage({viewport:{width:1100,height:620}});const errs=[];let fails=0;pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.join(__dirname,'..','index.html'),{timeout:180000});await pg.waitForFunction(()=>window.__oc,null,{timeout:180000});
 const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};const ev=(f,a)=>pg.evaluate(f,a);
 const fresh=()=>ev(()=>{window.__hold=true;localStorage.clear();__oc.OCF.reset();SV.cat={name:'MOCHI',coat:0,collar:0};SV.tutDone=1;SV.introSeen=1;SV.stats.trips=3;SH().quest=1;
  window.KB=__oc.KEYS;for(const k in KB)KB[k]=false;window.tap=(k,n)=>{KB[k]=true;__oc.step(1/60,1);KB[k]=false;__oc.step(1/60,n||2)};
  window.hold=(k,f)=>{KB[k]=true;__oc.step(1/60,f);KB[k]=false;__oc.step(1/60,2)};state='title';__oc.step(1/60,2);__oc.OCF.home();P1DEV=DEV.kb1;__oc.step(1/60,2)});
 await fresh();
 /* jumping in at home */
 const j=await ev(()=>{const before=SOFA.length;tap('Comma',3);const q=SOFA[0];const c=q&&q.c;const d=c?Math.hypot(c.x-C0.x,c.y-C0.y):99;
  return{before,n:SOFA.length,dev:q&&q.dev.id,kb2On,d,name:q&&q.look.name,state}});
 ok(j.before===0&&j.n===1&&j.dev==='kb2'&&j.kb2On,'the second keyboard player presses , at home and jumps in');
 ok(j.d<30&&j.state==='home','their cat appears right beside player one ('+j.d.toFixed(0)+' away)');
 /* each moves on their own */
 const m=await ev(()=>{const q=SOFA[0],a0=[C0.x,C0.y],b0=[q.c.x,q.c.y];hold('ArrowRight',40);__oc.step(1/60,40);const a1=[C0.x,C0.y],b1=[q.c.x,q.c.y];hold('KeyS',40);const a2=[C0.x,C0.y],b2=[q.c.x,q.c.y];
  return{p2moved:b1[0]-b0[0],p1still:Math.hypot(a1[0]-a0[0],a1[1]-a0[1]),p1moved:a2[1]-a1[1],p2still:Math.hypot(b2[0]-b1[0],b2[1]-b1[1])}});
 ok(m.p2moved>20&&m.p1still<1,'the arrows walk the friend, not player one ('+m.p2moved.toFixed(0)+')');
 ok(m.p1moved>20&&m.p2still<1,'WASD walks player one, not the friend ('+m.p1moved.toFixed(0)+')');
 /* a split screen, everyone drawn in each view */
 const v=await ev(()=>{const draw=()=>{drawScene(1/60);drawHud()};let views=[],cats=0;const sh=sceneHome;sceneHome=function(dt){views.push(RN.view&&RN.view.slice());return sh.apply(this,arguments)};const dc=drawCat;drawCat=function(r){cats++;return dc.apply(this,arguments)};
  draw();sceneHome=sh;drawCat=dc;return{views,cats}});
 ok(v.views.length===2&&v.views[0]&&v.views[1]&&v.views[0][0]!==v.views[1][0],'the yard is drawn twice, side by side');
 ok(v.cats>=4,'both cats are in both views ('+v.cats+' cats drawn)');
 /* their own prompts: the friend talks to the scratching post while player one is elsewhere */
 const p=await ev(()=>{const q=SOFA[0];C0.x=250;C0.y=200;q.c.x=HOMEPT.tree.x;q.c.y=HOMEPT.tree.y+10;__oc.step(1/60,3);const pr=[PROMPT&&PROMPT.k,q.prompt&&q.prompt.k];
  let seen=[];const ct=ctext;ctext=function(s){if(/SCRATCH|POST|SKILL/i.test(s))seen.push(s);return ct.apply(this,arguments)};__oc.step(1/60,1);ctext=ct;
  tap('Comma',3);const st=state,lead=LEADQ===q;tap('Period',3);return{pr,st,lead,seen:seen.length,back:state}});
 ok(p.pr[1]==='tree'&&p.pr[0]!=='tree','each cat has its own prompt ('+p.pr.join(' / ')+')');
 ok(p.st==='tree'&&p.lead,'the friend\'s A opens the skills, as theirs');
 ok(p.back==='home','and B closes it');
 /* through the cat door: everybody comes along */
 const h=await ev(()=>{const q=SOFA[0];q.c.x=160;q.c.y=56;C0.x=280;C0.y=220;__oc.step(1/60,2);tap('Comma',4);const st=state,d=Math.hypot(C0.x-q.c.x,C0.y-q.c.y);
  let views=0;const sh=sceneHouse;sceneHouse=function(){views++;return sh.apply(this,arguments)};drawScene(1/60);drawHud();sceneHouse=sh;
  /* gifts in the house are theirs too */
  const sh1=Object.keys(ITEMS).find(id=>fListed(id)&&fCat(id)==='shiny');SV.stash[sh1]=(SV.stash[sh1]||0)+3;q.c.x=40;q.c.y=128;__oc.step(1/60,3);const gp=q.prompt&&q.prompt.k;const w0=FAM().will;tap('Comma',3);return{st,d,views,gp,gift:FAM().will-w0}});
 ok(h.st==='house'&&h.d<40,'the friend goes in through the cat door and player one comes along ('+h.d.toFixed(0)+')');
 ok(h.views===2,'the house is split too');
 ok(h.gp==='giftW'&&h.gift>0,'the friend can give Will a present');
 const o=await ev(()=>{C0.x=HPT.door.x;C0.y=HPT.door.y;__oc.step(1/60,3);tap('KeyZ',4);return{st:state,d:Math.hypot(C0.x-SOFA[0].c.x,C0.y-SOFA[0].c.y)}});
 ok(o.st==='home'&&o.d<40,'player one goes back out and the friend comes too');
 /* the Den and the shed for two */
 const dn=await ev(()=>{const t=homeTargets().find(t=>t.k==='den');if(!t)return{skip:1};const q=SOFA[0];q.c.x=t.x;q.c.y=t.y;__oc.step(1/60,3);tap('Comma',4);const st=state;
  let views=0;const sd=sceneDenIn;sceneDenIn=function(){views++;return sd.apply(this,arguments)};drawScene(1/60);drawHud();sceneDenIn=sd;C0.x=DIN.door.x;C0.y=DIN.door.y;__oc.step(1/60,3);tap('KeyZ',4);return{st,views,out:state}});
 ok(dn.skip||dn.st==='denin'&&dn.views===2&&dn.out==='home','the Den: in together, split, out together');
 const sd=await ev(()=>{const S=SH();S.key=1;S.open=1;S.seen=1;const q=SOFA[0];q.c.x=SHEDPT.door.x;q.c.y=SHEDPT.door.y;__oc.step(1/60,3);tap('Comma',4);const st=state;
  const t0=S.trust;q.c.x=SHD.bowl.x;q.c.y=SHD.bowl.y;C0.x=60;C0.y=120;SV.stash.apple=3;__oc.step(1/60,3);const pk=q.prompt&&q.prompt.k;tap('Comma',3);if(typeof SHREAD!=='undefined')SHREAD=null;
  return{st,pk,fed:S.trust>t0}});
 ok(sd.st==='shedin','the friend opens the shed and both go in');
 ok(sd.pk==='feed'&&sd.fed,'the friend can feed Sprout');
 /* the friend's own cat, from the pause menu they open */
 const yc=await ev(()=>{const q=SOFA[0];C0.x=SHD.door.x;C0.y=SHD.door.y-4;__oc.step(1/60,3);tap('KeyZ',4);const back=state;
  tap('Backspace',3);const pz=state,items=pauseItems();const coat=q.look.coat;uiSel=items.indexOf('cat');tap('Comma',3);const cs=state;tap('ArrowDown',2);tap('ArrowRight',2);
  uiSel=4;tap('Comma',3);return{back,pz,items,cs,changed:q.look.coat!==coat,mine:SV.cat.coat===0,st:state}});
 ok(yc.back==='home','out of the shed together');
 ok(yc.pz==='pause'&&yc.items.includes('leave')&&!yc.items.includes('quit'),'the friend\'s pause menu has LEAVE THE COUCH, not QUIT');
 ok(yc.cs==='cat'&&yc.changed&&yc.mine&&yc.st==='home','YOUR CAT from their pause menu changes their cat, not player one\'s');
 /* out the gate together */
 const g=await ev(()=>{C0.x=HOMEPT.gate.x;C0.y=HOMEPT.gate.y;__oc.step(1/60,3);tap('KeyZ',3);const dep=state;tap('KeyZ',4);return{dep,st:state,n:PARTY.length,co:coop(),names:PARTY.map(p=>p.look.name),p1:PARTY[0].c===C0,p2dev:PARTY[1]&&PARTY[1].dev.id}});
 ok(g.dep==='deploy'&&g.st==='raid'&&g.n===2&&g.co&&g.p1&&g.p2dev==='kb2','from the gate, everybody heads out together ('+g.names.join(', ')+')');
 /* dropping out on a trip: home with what they carry, back to one screen */
 const dr=await ev(()=>{const P2=PARTY[1];useP(P2);RUN.pack=['cap','cap'];useP(PARTY[0]);const n0=(SV.stash.cap||0);KB.Backspace=true;__oc.step(1/60,75);KB.Backspace=false;__oc.step(1/60,3);
  return{solo:!coop(),party:PARTY.length,st:state,sofa:SOFA.length,banked:(SV.stash.cap||0)-n0,kb2On,cv:cv.height}});
 ok(dr.st==='raid'&&dr.solo&&dr.sofa===0,'holding START, the friend drops out and the trip carries on for one');
 ok(dr.banked===2,'what they carried is banked at home ('+dr.banked+')');
 ok(!dr.kb2On,'the arrows go back to player one');
 /* and jumps back in, mid-trip, right beside */
 const mj=await ev(()=>{RUN.pack=['cap'];const x=C0.x,y=C0.y;tap('Comma',3);const P2=PARTY[1];return{co:coop(),n:PARTY.length,d:P2?Math.hypot(P2.c.x-x,P2.c.y-y):99,pack:PARTY[0].s.pack.length+(CUR===PARTY[0]?RUN.pack.length:0),team:!!RUN.team,st:state}});
 ok(mj.co&&mj.n===2&&mj.d<40&&mj.st==='raid','mid-trip, the friend jumps in right beside player one ('+mj.d.toFixed(0)+')');
 ok(mj.pack>=1,'player one keeps what they carry');
 ok(mj.team,'a team job turns up');
 /* jumping in at the porch is not going home: they have to leave the yard first */
 const pj=await ev(()=>{const P2=PARTY[1];useP(PARTY[0]);KB.Backspace=false;const q=SOFA[0];KB.Backspace=true;__oc.step(1/60,75);KB.Backspace=false;__oc.step(1/60,3);
  C0.x=CITY.home.x;C0.y=CITY.home.y+20;__oc.step(1/60,2);tap('Comma',3);__oc.step(1/60,200);const p=PARTY[1];return{co:coop(),out:p&&p.out}});
 ok(pj.co&&!pj.out,'a friend who jumps in at the porch does not go straight home');
 /* the trip together ends at home, together */
 const e=await ev(()=>{for(const p of PARTY){useP(p);RUN.pack=[];partyHome()}useP(PARTY[0]);__oc.step(1/60,3);const pend=state;__oc.step(1/60,60);tap('KeyZ',4);
  return{pend,st:state,sofa:SOFA.length,cat:!!(SOFA[0]&&SOFA[0].c),d:SOFA[0]&&SOFA[0].c?Math.hypot(SOFA[0].c.x-C0.x,SOFA[0].c.y-C0.y):99,party:PARTY.length}});
 ok(e.pend==='pend'&&e.st==='home'&&e.sofa===1&&e.cat&&e.d<40&&e.party===0,'after the trip, both cats are home in the yard, not in the lobby');
 /* dropping out at home */
 const lv=await ev(()=>{KB.Backspace=true;__oc.step(1/60,70);KB.Backspace=false;__oc.step(1/60,3);return{sofa:SOFA.length,st:state,kb2On}});
 ok(lv.sofa===0&&lv.st==='home'&&!lv.kb2On,'holding START at home drops the friend out');
 /* a menu in your own half: the other player plays on */
 const hm=await ev(()=>{if(!SOFA.length)tap('Comma',3);const q=SOFA[0];homeEnter(true);__oc.step(1/60,3);q.c.x=HOMEPT.stash.x;q.c.y=HOMEPT.stash.y+10;__oc.step(1/60,3);tap('Comma',3);const st=state;
  const y0=C0.y;KB.KeyS=true;__oc.step(1/60,40);KB.KeyS=false;const walked=C0.y-y0;tap('KeyZ',3);const p1A=state;
  let lead=null,other=null;const sh=sceneHome;sceneHome=function(){(C===q.c?(lead=state):(other=state));return sh.apply(this,arguments)};drawScene(1/60);drawHud();sceneHome=sh;
  tap('Period',3);return{st,walked,p1A,lead,other,back:state,md:menuDev}});
 ok(hm.st==='stash'&&hm.walked>20,'the friend opens the stash, and player one keeps walking ('+Math.round(hm.walked)+')');
 ok(hm.p1A==='stash','player one\'s buttons do not drive the friend\'s menu');
 ok(hm.lead==='stash'&&hm.other==='home','the stash is in the friend\'s half; player one\'s half is the yard');
 ok(hm.back==='home'&&!hm.md,'the friend closes it with their own B');
 /* curling up together */
 const cu=await ev(()=>{const q=SOFA[0];q.c.x=C0.x+8;q.c.y=C0.y;C0.vx=C0.vy=q.c.vx=q.c.vy=0;SOCUD.block=0;const x0=SV.xp,l0=SV.lvl;__oc.step(1/60,200);return{on:SOCUD.on,xp:SV.xp!==x0||SV.lvl!==l0}});
 ok(cu.on&&cu.xp,'two cats sitting together curl up (and it is worth a little XP, once a day)');

 const pd=await ev(()=>{const mk=(id)=>{const d=DEV[id]||(DEV[id]=mkDev(id,'PAD'));d.live=true;return d};const g0=mk('gp0'),g1=mk('gp1');
  /* player one puts the keyboard down and plays on pad 0 (the keyboard idle a while) */
  SOUSE.kb1=time-10;g0.cur=Object.assign({},g0.cur,{a:true});g0.pr=Object.assign({},g0.pr,{a:true});soTrack();g0.cur.a=false;g0.pr.a=false;const p1=P1DEV.id;
  /* a friend picks up pad 1 and presses A first, while player one is playing: it stays a free pad, with a hint */
  SOUSE.gp0=time;g1.pr=Object.assign({},g1.pr,{a:true});banT=0;soTrack();g1.pr.a=false;const kept=P1DEV.id,hint=banT>0&&/START TO JUMP IN/.test(banMsg);
  g0.pr=Object.assign({},g0.pr,{start:true});const a=soJoinDev();g0.pr.start=false;g1.pr=Object.assign({},g1.pr,{start:true});const b=soJoinDev();g1.pr.start=false;g0.live=false;g1.live=false;P1DEV=DEV.kb1;return{a:a&&a.id,b:b&&b.id,p1,kept,hint}});
 ok(pd.p1==='gp0','player one switching to a pad: the pad is theirs once the keyboard sits idle');
 ok(pd.kept==='gp0'&&pd.hint,'a friend pressing A on a free pad does not take over player one; it says PRESS START TO JUMP IN');
 ok(!pd.a&&pd.b==='gp1','player one\'s own pad START pauses; another pad\'s START jumps in');
 /* lobby trips come home together too, and Sprout comes along on a trip for two */
 const lb=await ev(()=>{SH().trust=100;SH().stay=0;state='lobby';LOBBY=[];tap('KeyZ');tap('Comma');for(const s of LOBBY){s.row=5;s.ready=true;s.justJoined=false}tap('KeyZ',3);
  const st=state,kit=!!(RUN&&RUN.kit);RUN.noTraffic=true;__oc.step(1/60,120);const K=RUN.kit,kd=K?Math.hypot(K.x-C0.x,K.y-C0.y):999;
  for(const p of PARTY){useP(p);RUN.pack=[];partyHome()}useP(PARTY[0]);__oc.step(1/60,60);tap('KeyZ',4);return{st,kit,kd,home:state,sofa:SOFA.length}});
 ok(lb.st==='raid'&&lb.kit&&lb.kd<80,'Sprout comes on a trip together, with player one ('+Math.round(lb.kd)+' away)');
 ok(lb.home==='home'&&lb.sofa===1,'a trip from the PLAY TOGETHER lobby comes home together too');
 /* a picture */
 await ev(()=>{homeEnter(true);__oc.step(1/60,30)});await pg.screenshot({path:path.join(__dirname,'shots','dropin-yard.png')});
 console.log(errs.length?'  ERRORS: '+errs.join(' | '):'  no page errors');if(errs.length)fails++;
 await br.close();console.log(fails?fails+' FAILED':'all passed');process.exit(fails?1:0)})();
