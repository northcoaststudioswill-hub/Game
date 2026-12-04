/* Blind bots: players who know this kind of game (walk, loot, fight, sneak, get out before dark) but nothing about this
   town or its story. Each sees only what is on the screen: the button prompt, its health, how full its pack is, animals
   and bins in view, the arrow to the nearest way home, the tutorial marker when it is in view. No map, no coordinates
   of anything it has not seen. They start from a fresh save at the title screen, mash through menus the way a new
   player does, and play a few trips each. Everything odd they run into is written down.
   usage: node test/bots.js [trips per bot] [seed]     writes the findings as JSON to stdout's last line too */
const {chromium}=require('playwright');const path=require('path');
const TRIPS=+process.argv[2]||3,SEED=+process.argv[3]||1;
const STYLES=(process.env.BOTS||'explorer,looter,fighter,sneaker,masher').split(',');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const all=[];
 await Promise.all(STYLES.map(async(style,si)=>{
  const pg=await br.newPage({viewport:{width:960,height:540}});const errs=[];
  pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await pg.goto('file://'+path.join(__dirname,'..','index.html'),{timeout:180000});await pg.waitForFunction(()=>window.__oc,null,{timeout:180000});
  await pg.evaluate(([style,seed,jump])=>{window.__hold=true;localStorage.clear();__oc.OCF.reset();state='title';
   /* a small seeded random, so a run can be played again */
   let s=seed*9973+style.length*131;const rnd=()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff};
   const K=__oc.KEYS,F=[],fx=new Set();
   const find=(kind,msg,o)=>{const key=kind+'|'+msg;if(fx.has(key)){const f=F.find(q=>q.key===key);f.n++;return}fx.add(key);
    F.push(Object.assign({key,kind,msg,n:1,state,area:RUN&&RUN.M&&typeof areaName==='function'?areaName(RUN.M,C.x,C.y):'',at:C?[Math.round(C.x),Math.round(C.y)]:null,trip:B.trip},o||{}))};
   const B=window.BOT={style,trip:0,trips:[],t:0,F,frames:0,stTime:{},stuckT:0,last:null,head:rnd()*6.283,headT:0,side:0,sideT:0,
    menuT:0,menuState:null,trace:[],promptT:0,promptKey:null,tried:{},seen:{states:{}},hold:{},firstTripT:null,cur:null};
   const keysOff=()=>{for(const k of['KeyW','KeyA','KeyS','KeyD','KeyZ','KeyX','KeyC','KeyV','ShiftLeft','Enter','KeyQ'])K[k]=false};
   const go=a=>{if(a==null){K.KeyW=K.KeyA=K.KeyS=K.KeyD=false;return}const dx=Math.cos(a),dy=Math.sin(a);K.KeyA=dx<-.38;K.KeyD=dx>.38;K.KeyW=dy<-.38;K.KeyS=dy>.38};
   const tap=(k,n)=>{B.hold[k]=n||2};
   const PLAY=new Set(['raid','home','house','denin','dream']);
   /* what is on the screen */
   const onScreen=(x,y)=>{try{const p=project(x,4,y);return p&&p.x>0&&p.x<VW&&p.y>0&&p.y<VH}catch(e){return Math.hypot(x-C.x,y-C.y)<160}};
   const look=()=>{const o={hp:C.hp,max:catStats().hp,prompt:PROMPT?{k:PROMPT.k,n:PROMPT.n}:null,foes:[],bins:[],arrow:null,tut:null};
    if(state==='raid'&&RUN){o.pack=RUN.pack.length;o.packMax=catStats().pack;o.t=RUN.t;
     for(const e of RUN.foes)if(!e.dead&&onScreen(e.x,e.y))o.foes.push({x:e.x,y:e.y,d:Math.hypot(e.x-C.x,e.y-C.y),al:!!e.al});
     if(!RUN.inside)for(const c of RUN.M.cont)if(!RUN.looted[c.id]&&onScreen(c.x,c.y))o.bins.push({x:c.x,y:c.y,d:Math.hypot(c.x-C.x,c.y-C.y),id:c.id});
     /* the arrow the HUD draws to the nearest way home */
     let b=null,bd=1e9;for(const x of(RUN.inside?RUN.inside.exitList:(C.exts||RUN.M.ext))){const d=Math.hypot(x.x-C.x,x.y-C.y);if(d<bd){bd=d;b=x}}
     if(b)o.arrow={a:Math.atan2(b.y-C.y,b.x-C.x),near:onScreen(b.x,b.y)?b:null};
     const tt=typeof tutTarget==='function'?tutTarget():null;if(tt&&onScreen(tt[0],tt[1]))o.tut=tt}
    return o};
   /* walking somewhere it can see, going round what is in the way */
   const steer=(a,dt)=>{if(B.sideT>0){B.sideT-=dt;go(a+B.side*Math.PI/2);if(B.sideT<.3)K.ShiftLeft=true;return}go(a)};
   const wander=dt=>{B.headT-=dt;if(B.headT<=0){B.head+=(rnd()-.5)*1.6;B.headT=1.5+rnd()*3}steer(B.head,dt)};
   const menu=dt=>{/* a new player in a menu: mostly A, sometimes down, now and then back */
    if(B.frames%9)return;const r=rnd();
    if(state==='cat'&&B.menuT>2){const el=document.getElementById('catname');if(el&&!el.value){el.value='BOT';el.dispatchEvent(new Event('input'));el.blur()}}
    if(style==='masher'){const k=['KeyZ','KeyX','KeyW','KeyS','KeyA','KeyD','Enter','KeyQ','KeyC','ShiftLeft'][(r*10)|0];tap(k,2);return}
    if(B.menuT>25){tap(r<.5?'KeyX':'Enter',2);return}
    if(r<.55)tap('KeyZ',2);else if(r<.8)tap('KeyS',2);else if(r<.9)tap('KeyD',2);else tap('KeyX',2)};
   const raid=(dt,L)=>{const lowT=L.t>RAID.dusk+(style==='explorer'?60:20),full=L.pack>=L.packMax,hurt=L.hp<L.max*(style==='fighter'?.25:.4);
    const leave=B.leave=lowT||full&&style!=='explorer'||hurt||(style==='masher'&&L.t>100);
    K.KeyV=style==='sneaker'&&!leave;
    /* the red ! and its arrow: a car is coming. Step off its line, the near way, and pounce if it is close */
    if(RUN.warn){if(!B.warnAt)B.warnAt=B.t;B.warnLast=B.t}
    if(RUN.warn&&style!=='masher'){const v=RUN.warn,cr=(C.x-v.x)*v.ty-(C.y-v.y)*v.tx,sd=cr>=0?1:-1;if(!B.warnAt)B.warnAt=B.t;B.warnLast=B.t;go(Math.atan2(-v.tx*sd,v.ty*sd));if(Math.hypot(C.x-v.x,C.y-v.y)<70&&B.frames%20===0)tap('ShiftLeft',2);return}else if(B.t-(B.warnLast||0)>1.5)B.warnAt=0;
    /* searching: hold A until it is done */
    if(RUN.search){go(null);K.KeyZ=true;return}
    if(L.prompt&&!leave){const pk=L.prompt.k+':'+L.prompt.n;if(!B.tried[pk+Math.round(C.x/40)+','+Math.round(C.y/40)]){B.tried[pk+Math.round(C.x/40)+','+Math.round(C.y/40)]=1;go(null);tap('KeyZ',L.prompt.k==='cont'||L.prompt.k==='bowl'?40:3);return}}
    if(leave&&L.prompt&&L.prompt.k==='door'&&RUN.inside){go(null);if(B.frames%20===0)tap('KeyZ',3);return}
    if(leave&&L.arrow){if(RUN.ext&&RUN.leftHome){go(null);return}const t=L.arrow.near;steer(t?Math.atan2(t.y-C.y,t.x-C.x):L.arrow.a,dt);return}
    const close=L.foes.filter(f=>f.d<90).sort((a,b)=>a.d-b.d)[0];
    if(style==='fighter'&&L.foes.length){const f=L.foes.sort((a,b)=>a.d-b.d)[0];steer(Math.atan2(f.y-C.y,f.x-C.x),dt);if(f.d<28&&B.frames%8===0)tap('KeyZ',2);if(f.d<60&&B.frames%90===0)tap('KeyX',3);return}
    if(close&&close.al){if(style==='sneaker'||style==='looter'&&L.hp<L.max*.6){steer(Math.atan2(C.y-close.y,C.x-close.x),dt);if(close.d<30&&B.frames%40===0)tap('ShiftLeft',2);return}
     if(close.d<28&&B.frames%8===0)tap('KeyZ',2);if(close.d<50&&B.frames%120===0)tap('KeyX',3)}
    if(L.tut&&!leave){steer(Math.atan2(L.tut[1]-C.y,L.tut[0]-C.x),dt);return}
    if((style==='looter'||style==='sneaker')&&L.bins.length&&!full){const b=L.bins.sort((a,b)=>a.d-b.d)[0];steer(Math.atan2(b.y-C.y,b.x-C.x),dt);return}
    if(style==='masher'&&B.frames%20===0)tap(['KeyZ','KeyX','KeyC','ShiftLeft','KeyQ','KeyV'][(rnd()*6)|0],3);
    wander(dt)};
   const yard=(dt,L)=>{/* at home: try every prompt once, otherwise look around; after a while, anything that says out/go */
    if(L.prompt){const pk=state+':'+L.prompt.k+':'+L.prompt.n;const n=B.tried[pk]||0;const out=/OUT|GATE|LEAVE|TRIP|GO/.test(L.prompt.n);
     if(n<1||out&&B.stT>20){B.tried[pk]=n+1;go(null);tap('KeyZ',3);return}}
    /* the way-out pointer, once it shows: after a good look round, follow it */
    const w=typeof wayOn==='function'?wayOn():null;if(w&&B.stT>25){steer(Math.atan2(w.y-C.y,w.x-C.x),dt);return}
    wander(dt)};
   const step=()=>{const dt=1/60;B.frames++;B.t+=dt;
    /* JUMP=1: a friend on the second keyboard keys who jumps in and out whenever they like, and plays (blind) in between */
    if(jump){const J=B.jf||(B.jf={wait:20+rnd()*40,t:0,hd:0,hT:0,leaveAt:0,ins:0,outs:0,holdF:0,where:{}});const on=SOFA.length>0;
     for(const k of['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Comma','Period','Backspace'])K[k]=false;
     if(J.holdF>0){J.holdF--;K.Backspace=true}
     else if(!on){J.wait-=dt;if(J.wait<=0&&(/^(home|house|denin|shedin|raid)$/.test(state))&&B.frames%7===0){K.Comma=true;J.joinTry=(J.joinTry||0)+1;if(J.joinTry>3){J.wait=15+rnd()*40;J.joinTry=0}}
      if(J.wasOn){J.outs++;J.wasOn=false;J.wait=10+rnd()*50}}
     else{if(!J.wasOn){J.wasOn=true;J.ins++;J.where[state]=(J.where[state]||0)+1;J.leaveAt=B.t+20+rnd()*120;J.joinTry=0}
      if(B.t>J.leaveAt&&B.frames%11===0){J.holdF=75}
      else if(B.frames%7!==0){J.hT-=dt;if(J.hT<=0){J.hd=(rnd()*4)|0;J.hT=.6+rnd()*2.5}const d=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'][J.hd];if(rnd()<.9)K[d]=true;if(rnd()<.04)K.Comma=true;if(rnd()<.01)K.Period=true}}
     B.jumpStat=J}
    if(typeof coop==='function'&&coop()&&PARTY[0]){if(CUR!==PARTY[0])useP(PARTY[0]);spaceUse(spOf(PARTY[0]))}
    const waiting=typeof coop==="function"&&coop()&&PARTY[0]&&(!!PARTY[0].out||!!PARTY[0].c.down);   /* home already, watching the friend: nothing to move */
    for(const k in B.hold){B.hold[k]--;if(B.hold[k]<0)delete B.hold[k]}
    K.KeyZ=K.ShiftLeft=K.KeyX=K.KeyC=K.KeyV=K.KeyQ=K.Enter=false;for(const k in B.hold)K[k]=B.hold[k]>=0;
    let L=null;try{L=look()}catch(e){find('error','look() threw: '+e.message)}
    if(state!==B.menuState){B.menuState=state;B.menuT=0;B.stT=0;B.seen.states[state]=1}B.menuT+=dt;B.stT=(B.stT||0)+dt;
    B.stTime[state]=(B.stTime[state]||0)+dt;
    if(B.frames%300===0&&B.trace)B.trace.push([Math.round(B.t),state,Math.round(C.x),Math.round(C.y),B.leave?1:0,RUN&&RUN.inside?'in:'+(RUN.inside.n||''):RUN&&RUN.M?(RUN.M===CITY?'city':'map:'+(RUN.M.name||RUN.M.id||RUN.M.w+'x'+RUN.M.h)):'',RUN?Math.round(RUN.t):0,RUN&&RUN.M&&typeof areaName==='function'?areaName(RUN.M,C.x,C.y):'']);
    if(PLAY.has(state)&&L){
     if(typeof SHREAD!=='undefined'&&SHREAD){go(null);if(B.frames%20===0)tap('KeyZ',2)}else
     if(state==='raid'&&RUN&&!RUN.nbTalk)raid(dt,L);else if(RUN&&RUN.nbTalk){go(null);if(B.frames%20===0)tap('KeyZ',2)}else yard(dt,L);
     /* stuck: trying to move, not getting anywhere */
     const mv=K.KeyW||K.KeyA||K.KeyS||K.KeyD;
     /* stuck: over the last half second, trying to move and covering under 8 units (jitter in place counts) */
     if(B.frames%30===0){if(B.win&&B.winMv>20&&!(RUN&&RUN.search)&&Math.hypot(C.x-B.win[0],C.y-B.win[1])<8)B.stuckT+=.5;else B.stuckT=Math.max(0,B.stuckT-1);B.win=[C.x,C.y];B.winMv=0}if(mv)B.winMv++;
     if(B.stuckT>.6&&B.sideT<=0){B.side=rnd()<.5?-1:1;B.sideT=.8+rnd()*1.2;B.head+=Math.PI*(.5+rnd())}
     if(waiting)B.stuckT=0;if(B.stuckT>12){find('stuck','could not get anywhere for 12s, whatever it tried',{at:[Math.round(C.x),Math.round(C.y)]});B.stuckT=0}
     B.last=[C.x,C.y];
     if(state==='raid'&&RUN&&RUN.t>RAID.night+90&&B.frames%1800===0)find('long','still out well after dark, heading for the arrow and not getting home',{where:RUN.inside?'in:'+RUN.inside.n:RUN.M===CITY?'city':'other map',why:{Cs:Object.fromEntries(Object.entries(C).filter(([k,v])=>v&&typeof v!=='object'&&typeof v!=='function'&&!['x','y','hp','ax','ay','yaw'].includes(k)).map(([k,v])=>[k,typeof v==='number'?+v.toFixed(2):v])),Rs:Object.keys(RUN).filter(k=>RUN[k]&&typeof RUN[k]!=='function'&&!Array.isArray(RUN[k])&&typeof RUN[k]!=='object'?false:RUN[k]&&typeof RUN[k]==='object'&&!Array.isArray(RUN[k])).join(','),st0:typeof STATEX!=='undefined'?STATEX:null,nbTalk:!!RUN.nbTalk,napping:!!RUN.napping,keys:['KeyW','KeyA','KeyS','KeyD'].filter(k=>K[k]).join(''),ext:!!RUN.ext,leftHome:RUN.leftHome,up:C.up,z:C.z,dashT:C.dashT,extT:RUN.extT,catcher:typeof catcherNear==='function'&&!!catcherNear(),foes:RUN.foes.filter(e=>!e.dead&&Math.hypot(e.x-C.x,e.y-C.y)<90).map(e=>[e.k||e.kind,Math.round(Math.hypot(e.x-C.x,e.y-C.y)),e.al?1:0,e.st])}});
     if(!isFinite(C.x)||!isFinite(C.y)||!isFinite(C.hp))find('nan','the cat\'s position or health is not a number');
     if(!waiting&&RUN&&RUN.M&&(C.x<-20||C.y<-20||C.x>RUN.M.w+20||C.y>RUN.M.h+20))find('oob','the cat is off the edge of the map');
     /* a prompt that never goes away: A does nothing */
     if(L.prompt){const pk=L.prompt.k+':'+L.prompt.n;if(pk===B.promptKey&&K.KeyZ)B.promptT+=dt;else if(pk!==B.promptKey){B.promptKey=pk;B.promptT=0}
      if(B.promptT>8){find('prompt','pressing A at "'+L.prompt.n+'" did nothing for 8s',{why:{search:!!RUN.search,mouth:C.mouth,pack:RUN.pack&&RUN.pack.length,up:C.up,threat:RUN.foes.filter(e=>!e.dead&&e.al&&Math.hypot(e.x-C.x,e.y-C.y)<60).length,id:PROMPT.id||(PROMPT.c&&PROMPT.c.id),kind:PROMPT.c&&PROMPT.c.kind,looted:PROMPT.c&&RUN.looted[PROMPT.c.id]}});B.promptT=0}}else B.promptKey=null}
    else{keysOff();for(const k in B.hold)K[k]=B.hold[k]>0;menu(dt);
     if(B.menuT>60&&B.menuT-dt<=60)find('trapped','stuck in the '+state+' screen for a minute of pressing buttons')}
    try{pollInput(dt);gameUpdate(dt)}catch(e){find('error',(e&&e.message)+' @ '+(e&&e.stack||'').split('\n')[1])}
    if(B.frames%30===0)try{drawHud()}catch(e){find('error','HUD: '+e.message)}
    if(B.frames%120===0)try{if(RN.ok)drawScene(dt*4)}catch(e){find('error','scene: '+e.message)}
    /* trips: count them as they start and end */
    if(state==='raid'&&!B.cur){B.cur={n:B.trip+1,t0:B.t,hp0:C.hp,start:[Math.round(C.x),Math.round(C.y)],far:0,bins:new Set()};B.trip++;if(B.firstTripT===null)B.firstTripT=B.t}
    if(B.cur&&state==='raid'){B.cur.far=Math.max(B.cur.far,Math.hypot(C.x-B.cur.start[0],C.y-B.cur.start[1]));B.cur.pack=RUN.pack.length;B.cur.kills=RUN.kills;B.cur.rt=RUN.t}
    if(B.cur&&state!=='raid'&&state!=='pause'&&state!=='map'&&state!=='talk'&&state!=='photo'){const R0=RUN&&RUN.result||{};
     B.trips.push({n:B.cur.n,end:state,won:!!(R0.n!==undefined&&!R0.caught&&state!=='over'),result:Object.fromEntries(Object.entries(R0).filter(([k,v])=>typeof v!=='object')),secs:Math.round(B.t-B.cur.t0),raidT:Math.round(B.cur.rt||0),far:Math.round(B.cur.far),pack:B.cur.pack,kills:B.cur.kills});
     if(R0.cause&&typeof VNAME!=='undefined'&&VNAME[R0.cause])find('car','run over by a '+R0.cause+(B.warnAt&&B.t-B.warnLast<3?', warned '+(B.warnLast-B.warnAt+.02).toFixed(1)+'s before':' with no warning showing'));
     if(C.down||R0.caught)find('down','trip ended '+(R0.caught?'caught':'knocked out')+(R0.cause?' by '+R0.cause:''),{at:[Math.round(C.x),Math.round(C.y)]});
     B.cur=null}};
   window.BOTSTEP=n=>{for(let i=0;i<n;i++)step();return{trip:B.trip,state,t:Math.round(B.t),done:B.trips.length}}},[style,SEED+si,!!process.env.JUMP]);
  if(process.env.BOTAT){const [x,y]=process.env.BOTAT.split(',').map(Number);await pg.evaluate(([x,y])=>{SV.cat={name:'BOT',coat:0,collar:0};SV.introSeen=1;__oc.OCF.home();__oc.OCF.go();__oc.OCF.clear();RUN.t=RAID.night+5;__oc.OCF.tp(x,y);
   window.DBG=[];const s0=BOTSTEP;window.BOTSTEP=n=>{let r;for(let i=0;i<n;i++){r=s0(1);if(BOT.frames%15===0)DBG.push([Math.round(C.x),Math.round(C.y),+BOT.stuckT.toFixed(2),+BOT.sideT.toFixed(2),BOT.side,['KeyW','KeyA','KeyS','KeyD','ShiftLeft'].filter(k=>__oc.KEYS[k]).join('')])}return r}},[x,y]);
   await pg.evaluate(()=>BOTSTEP(900));console.log(JSON.stringify(await pg.evaluate(()=>DBG)));await pg.close();return}
  /* play until the trips are done, or 25 minutes of game time */
  let r;const t0=Date.now();
  for(;;){r=await pg.evaluate(()=>BOTSTEP(600));if(r.done>=TRIPS||r.t>1500)break}
  const B=await pg.evaluate(()=>{const B=BOT;return{style:B.style,t:Math.round(B.t),firstTripT:B.firstTripT&&Math.round(B.firstTripT),trips:B.trips,F:B.F,states:Object.fromEntries(Object.entries(B.stTime).map(([k,v])=>[k,Math.round(v)])),lvl:SV.lvl,tut:SV.tut&&SV.tut.i,trace:B.trace,jump:B.jumpStat&&{ins:B.jumpStat.ins,outs:B.jumpStat.outs,where:B.jumpStat.where}}});
  B.pageErrors=[...new Set(errs)].slice(0,10);B.real=Math.round((Date.now()-t0)/1000);all.push(B);
  console.log('\n== '+style.toUpperCase()+' == '+B.t+'s played ('+B.real+'s real), first trip out at '+(B.firstTripT==null?'NEVER':B.firstTripT+'s')+', level '+B.lvl+', tutorial step '+B.tut);
  console.log('   time in each screen: '+JSON.stringify(B.states));if(B.jump)console.log('   the friend jumped in '+B.jump.ins+'x (where: '+JSON.stringify(B.jump.where)+'), dropped out '+B.jump.outs+'x');
  for(const t of B.trips)console.log('   trip '+t.n+': '+t.end+(t.won?' (home)':'')+' after '+t.raidT+'s out, got '+t.far+' from the gate, '+t.pack+' carried, '+t.kills+' beaten '+JSON.stringify(t.result));
  for(const f of B.F)console.log('   ['+f.kind+'] '+f.msg+(f.n>1?' x'+f.n:'')+' — '+f.state+' '+(f.area||'')+' '+JSON.stringify(f.at)+(f.why?' '+JSON.stringify(f.why):''));
  if(process.env.TRACE)for(const t of B.trace)console.log('     '+JSON.stringify(t));
  if(B.pageErrors.length)console.log('   PAGE ERRORS: '+B.pageErrors.join(' | '));
  await pg.close()}));
 await br.close();console.log('\nJSON '+JSON.stringify(all));process.exit(all.some(b=>b.pageErrors.length||b.F.some(f=>f.kind==='error'||f.kind==='nan'))?1:0)})();
