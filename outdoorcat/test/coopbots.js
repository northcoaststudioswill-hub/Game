/* Blind bots, two at a time: two players on one keyboard in PLAY TOGETHER. Like test/bots.js they know the genre and
   not the town; on top of that they play like two friends on a couch: they see each other's name and pointer, run to
   a friend who is down, and (TEAM=1) read the team job off the minimap the way a person would. What it measures is
   what makes a couch session good or bad: how long one player sits waiting for the other, how far apart the cats
   drift, how often a downed cat gets helped up in time, whether the team job gets done, and errors.
   usage: node test/coopbots.js [trips] [seed]   env PAIRS=pair+roam,roam+roam  TEAM=1 (read the job off the map) */
const {chromium}=require('playwright');const path=require('path');
const TRIPS=+process.argv[2]||3,SEED=+process.argv[3]||1;
const PAIRS=(process.env.PAIRS||'pair+roam,roam+roam').split(',');const TEAM=process.env.TEAM!=='0';
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const all=[];
 await Promise.all(PAIRS.map(async(pair,si)=>{
  const pg=await br.newPage({viewport:{width:960,height:540}});const errs=[];
  pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await pg.goto('file://'+path.join(__dirname,'..','index.html'),{timeout:180000});await pg.waitForFunction(()=>window.__oc,null,{timeout:180000});
  await pg.evaluate(([pair,seed,TEAM])=>{window.__hold=true;localStorage.clear();__oc.OCF.reset();SV.cat={name:'MOCHI',coat:0,collar:0};SV.tutDone=1;SV.introSeen=1;SV.stats.trips=3;
   let s=seed*7919+pair.length*97;const rnd=()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff};
   const K=__oc.KEYS,styles=pair.split('+'),F=[],fx=new Set();
   const find=(kind,msg)=>{const key=kind+'|'+msg;if(fx.has(key)){F.find(q=>q.key===key).n++;return}fx.add(key);F.push({key,kind,msg,n:1,trip:B.trip})};
   const B=window.BOT={pair,trip:0,trips:[],t:0,F,frames:0,cur:null,me:[{},{}]};
   /* each player's controller is the bot's hands: readDev hands back what the bot is pressing */
   const BIN={};const rd=readDev;readDev=function(d){const b=BIN[d.id];if(!b)return rd.apply(this,arguments);const o={mx:b.mx||0,my:b.my||0};for(const k of BTN){o[k]=!!b[k];o['p'+k]=!!b[k]&&!b['_'+k]}return o};
   const tapK=k=>{K[k]=true;__oc.step(1/60,1);K[k]=false;__oc.step(1/60,2)};
   const lobbyGo=()=>{state='lobby';LOBBY=[];tapK('KeyZ');tapK('Comma');for(const s of LOBBY){s.row=5;s.ready=true;s.justJoined=false}tapK('KeyZ')};
   /* one player's view of things */
   const mine=(p,k)=>p===CUR?RUN[k]:p.s[k];
   const onScr=(p,x,y)=>Math.abs(x-p.c.x)<150&&Math.abs(y-p.c.y)<100;   /* about what one half of the screen shows */
   const brain=(p,i,dt)=>{const M=B.me[i],c=p.c,o={},st=styles[i],fr=PARTY[1-i];BIN[p.dev.id]=o;for(const k of BTN)o['_'+k]=M.prev&&M.prev[k];
    const go=a=>{if(a==null)return;o.mx=Math.cos(a);o.my=Math.sin(a)};const to=(x,y)=>go(Math.atan2(y-c.y,x-c.x));
    const steer=(a)=>{if(M.sideT>0){M.sideT-=dt;go(a+M.side*Math.PI/2);if(M.sideT<.3)o.dash=true}else go(a)};
    const toS=(x,y)=>steer(Math.atan2(y-c.y,x-c.x));
    const done=()=>{M.prev={};for(const k of BTN)M.prev[k]=!!o[k]};
    /* done for now: press A when it says BACK OUT; down: crawl to the friend and call */
    if(p.out){if(styles[i]!=='stay'&&B.frames%20<2)o.a=true;done();return}
    if(c.down){if(fr&&!fr.out)to(fr.c.x,fr.c.y);if(B.frames%90===0)o.a=true;done();return}
    M.t=(M.t||0)+dt;const pack=mine(p,'pack')||[],warn=mine(p,'warn'),search=mine(p,'search'),pr=p===CUR?PROMPT:p.prompt,T=RUN.team;
    const lowT=RUN.t>RAID.dusk+20,full=pack.length>=catStats().pack,hurt=c.hp<catStats().hp*.4;
    const leave=M.leave=lowT||full&&st!=='roam'||hurt||M.leaveNow;
    /* a car */
    if(warn){const v=warn,cr=(c.x-v.x)*v.ty-(c.y-v.y)*v.tx,sd=cr>=0?1:-1;go(Math.atan2(-v.tx*sd,v.ty*sd));if(Math.hypot(c.x-v.x,c.y-v.y)<70&&B.frames%20===0)o.dash=true;done();return}
    if(search){o.a=true;done();return}
    /* a friend who is down: run to them (their name says HELP!, or the pointer at the edge) */
    if(fr&&fr.c.down&&!fr.out&&spOf(fr)===spOf(p)){const d=Math.hypot(fr.c.x-c.x,fr.c.y-c.y);if(st==='pair'||d<450){if(d>12)toS(fr.c.x,fr.c.y);M.helping=1;done();return}}
    M.helping=0;
    if(pr&&!leave&&pr.k!=='door'){const pk=pr.k+':'+pr.n+':'+Math.round(c.x/40)+','+Math.round(c.y/40);if(!M.tried)M.tried={};if(!M.tried[pk]){M.tried[pk]=1;M.holdA=pr.k==='cont'||pr.k==='bowl'?40:3}}
    if(M.holdA>0){M.holdA--;o.a=M.holdA>1;done();return}
    if(leave){/* the way home: the nearest of your own ways out */let b=null,bd=1e9;for(const x of(RUN.inside?RUN.inside.exitList:(c.exts||RUN.M.ext))){const d=Math.hypot(x.x-c.x,x.y-c.y);if(d<bd){bd=d;b=x}}
     if(RUN.inside&&pr&&pr.k==='door'){if(B.frames%20===0)o.a=true;done();return}
     if(b){if(mine(p,'ext')&&mine(p,'leftHome')){done();return}toS(b.x,b.y)}done();return}
    /* the team job, read off the minimap */
    if(TEAM&&T&&!T.done&&!RUN.inside&&p.c.space==='city'){const J=T.J.id;let tx=null,ty=null;
     if(J==='haul'){/* get behind the sack (go round it if you are in front), then lean on it toward the shelter */const S=T.sack,dx=T.to[0]-S.x,dy=T.to[1]-S.y,l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l,bx=S.x-ux*13-uy*(i?4:-4),by=S.y-uy*13+ux*(i?4:-4),ahead=(c.x-S.x)*ux+(c.y-S.y)*uy;
      if(ahead>-8){const sd=(c.x-S.x)*-uy+(c.y-S.y)*ux>=0?1:-1;tx=bx-uy*sd*20;ty=by+ux*sd*20}else if(Math.hypot(bx-c.x,by-c.y)>5){tx=bx;ty=by}else if(T.pushers>=1||Math.hypot(S.x-c.x,S.y-c.y)<16){tx=c.x+ux*40;ty=c.y+uy*40}else{done();return}}
     if(J==='rat'&&T.rat&&!T.rat.dead){tx=T.rat.x;ty=T.rat.y}
     if(J==='grab'){const bun=RUN.drops.find(d=>d.it==='q_bunny');const hold=pack.includes('q_bunny')||(c.mouth&&c.mouth.it==='q_bunny');
      if(hold){tx=T.to[0];ty=T.to[1]}else if(bun){const g=guarded(bun);if(g&&i===0&&T.dog){tx=T.dog.x;ty=T.dog.y;if(Math.hypot(tx-c.x,ty-c.y)<50&&B.frames%60===0)o.b=true}else{tx=bun.x;ty=bun.y;if(g&&Math.hypot(tx-c.x,ty-c.y)<60){done();return}}}}
     if(tx!=null&&(st==='pair'||M.t>30)){toS(tx,ty);if(Math.hypot(tx-c.x,ty-c.y)<14&&J==='grab')o.a=B.frames%10<3;done();return}}
    /* a pair player stays close; a roamer goes its own way */
    if(st==='pair'&&fr&&!fr.out&&spOf(fr)===spOf(p)&&Math.hypot(fr.c.x-c.x,fr.c.y-c.y)>140){toS(fr.c.x,fr.c.y);done();return}
    const foes=RUN.foes.filter(e=>!e.dead&&onScr(p,e.x,e.y)).map(e=>({e,d:Math.hypot(e.x-c.x,e.y-c.y)})).sort((a,b)=>a.d-b.d);
    if(foes[0]&&foes[0].e.al&&foes[0].d<50){if(B.frames%8===0)o.a=true;if(foes[0].d<30&&B.frames%120===0)o.b=true}
    if(!full&&!RUN.inside){let bb=null,bd=1e9;for(const k of RUN.M.cont)if(!RUN.looted[k.id]&&onScr(p,k.x,k.y)){const d=Math.hypot(k.x-c.x,k.y-c.y);if(d<bd){bd=d;bb=k}}if(bb){toS(bb.x,bb.y);done();return}}
    M.headT=(M.headT||0)-dt;if(M.headT<=0){M.head=(M.head||rnd()*6.28)+(rnd()-.5)*1.6;M.headT=1.5+rnd()*3}steer(M.head);done()};
   const unstick=(p,i)=>{const M=B.me[i],c=p.c,o=BIN[p.dev.id]||{};const mv=Math.hypot(o.mx||0,o.my||0)>.3;
    if(B.frames%30===0){if(M.win&&M.winMv>20&&Math.hypot(c.x-M.win[0],c.y-M.win[1])<8)M.stuckT=(M.stuckT||0)+.5;else M.stuckT=Math.max(0,(M.stuckT||0)-1);M.win=[c.x,c.y];M.winMv=0}if(mv)M.winMv=(M.winMv||0)+1;
    if(M.stuckT>.6&&!(M.sideT>0)){M.side=rnd()<.5?-1:1;M.sideT=.8+rnd()*1.2;M.head=(M.head||0)+Math.PI*(.5+rnd())}};
   const step=()=>{const dt=1/60;B.frames++;B.t+=dt;
    if(state==='raid'&&coop()){
     if(!B.cur){B.trip++;B.cur={n:B.trip,t0:B.t,wait:[0,0],down:[0,0],downs:[0,0],revs:0,kos:0,apart:0,far:0,diffSp:0,samples:0,dsum:0,teamNear:1e9,backs:0,calls:0,was:[false,false],team:RUN.team&&RUN.team.J.id,helpT:0}}
     PARTY.forEach((p,i)=>{try{brain(p,i,dt);unstick(p,i)}catch(e){find('error','bot: '+e.message)}});
     const U=B.cur;PARTY.forEach((p,i)=>{if(p.c.down&&!p.out){U.down[i]+=dt;if(!U.was[i])U.downs[i]++}if(U.was[i]&&!p.c.down&&!p.out)U.revs++;U.was[i]=!!p.c.down&&!p.out;
      if(p.out&&PARTY.some(q=>!q.out))U.wait[i]+=dt});U.backs=PARTY.reduce((a,p)=>a+(p.backs||0),0);
     if(B.frames%30===0){const[a,b]=PARTY;U.samples++;if(!a.out&&!b.out){if(spOf(a)!==spOf(b))U.diffSp++;else{const d=Math.hypot(a.c.x-b.c.x,a.c.y-b.c.y);U.dsum+=d;U.far=Math.max(U.far,d);if(d>300)U.apart++}}
      const T=RUN.team;if(T&&!T.done){const at=T.sack?[T.sack.x,T.sack.y]:T.rat?[T.rat.x,T.rat.y]:T.at;for(const p of PARTY)if(!p.out)U.teamNear=Math.min(U.teamNear,Math.hypot(p.c.x-at[0],p.c.y-at[1]))}}
     if(RUN.nbTalk&&B.frames%20===0)tapK('KeyZ')}
    else if(state==='raid'&&!coop()){find('solo','a party trip turned into a one-cat trip')}
    if(state!=='raid'&&B.cur){const U=B.cur;U.secs=Math.round(B.t-U.t0);U.out=(RUN.pres||[]).map(p=>p.out+(p.n?':'+p.n:''));U.teamDone=!!(RUN.team&&RUN.team.done);U.score=RUN.teamScore;U.raidT=Math.round(RUN.t);B.trips.push(U);B.cur=null}
    if(state==='pend'){if(B.frames%30===0){K.KeyZ=true}else K.KeyZ=false}
    else if(state==='lobby'){K.KeyZ=false;lobbyGo()}
    else if(state==='home'||state==='deploy'){/* home together after a trip: back out the gate */K.KeyZ=false;B.homeT=(B.homeT||0)+dt;if(state==='deploy'&&B.frames%20===0)tapK('KeyZ');else if(B.homeT>3&&B.frames%20===0){if(PROMPT&&PROMPT.k==='gate')tapK('KeyZ');else{C.x=HOMEPT.gate.x;C.y=HOMEPT.gate.y-6}}}
    if(state==='raid')B.homeT=0;
    else if(state!=='raid'&&state!=='pend'){/* a screen the bots did not expect (talk, cutscene...): press A */if(B.frames%20===0)K.KeyZ=!K.KeyZ;B.odd=B.odd||{};B.odd[state]=(B.odd[state]||0)+dt}
    try{pollInput(dt);gameUpdate(dt)}catch(e){find('error',(e&&e.message)+' @ '+(e&&e.stack||'').split('\n')[1])}
    if(B.frames%30===0)try{drawHud()}catch(e){find('error','HUD: '+e.message)}
    if(B.frames%240===0)try{if(RN.ok)drawScene(dt*8)}catch(e){find('error','scene: '+e.message)}};
   lobbyGo();
   window.BOTSTEP=n=>{for(let i=0;i<n;i++)step();return{trip:B.trip,state,t:Math.round(B.t),done:B.trips.length}}},[pair,SEED+si,TEAM]);
  let r;const t0=Date.now();
  for(;;){r=await pg.evaluate(()=>BOTSTEP(600));if(r.done>=TRIPS||r.t>2400)break}
  const B=await pg.evaluate(()=>({pair:BOT.pair,t:Math.round(BOT.t),trips:BOT.trips,F:BOT.F,odd:BOT.odd,team:SV.team}));
  B.pageErrors=[...new Set(errs)].slice(0,10);B.real=Math.round((Date.now()-t0)/1000);all.push(B);
  console.log('\n== '+B.pair.toUpperCase()+' == '+B.t+'s played ('+B.real+'s real)'+(B.odd?' other screens: '+JSON.stringify(B.odd):''));
  for(const t of B.trips)console.log('   trip '+t.n+': '+t.secs+'s, '+t.out.join(' / ')+' · waited '+t.wait.map(Math.round).join('/')+'s · down '+t.downs.join('/')+'x for '+t.down.map(Math.round).join('/')+'s, '+t.revs+' helped up, '+t.backs+' back out · apart: mean '+Math.round(t.dsum/Math.max(1,t.samples-t.diffSp))+' max '+Math.round(t.far)+', >300 '+Math.round(100*t.apart/Math.max(1,t.samples))+'%, different rooms '+Math.round(100*t.diffSp/Math.max(1,t.samples))+'% · team '+t.team+(t.teamDone?' DONE':' not done (closest '+Math.round(t.teamNear)+')')+' score '+t.score);
  for(const f of B.F)console.log('   ['+f.kind+'] '+f.msg+(f.n>1?' x'+f.n:''));
  if(B.pageErrors.length)console.log('   PAGE ERRORS: '+B.pageErrors.join(' | '));
  await pg.close()}));
 await br.close();console.log('\nJSON '+JSON.stringify(all));process.exit(all.some(b=>b.pageErrors.length||b.F.some(f=>f.kind==='error'))?1:0)})();
