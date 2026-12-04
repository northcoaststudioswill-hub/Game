/* The front end and PLAY TOGETHER: splash, menu, lobby, split screen, revives, going home.  usage: node test/party.js */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const pg=await br.newPage({viewport:{width:1100,height:620}});const errs=[];let fails=0;pg.on('pageerror',e=>errs.push(e.message));
 await pg.goto('file://'+path.join(__dirname,'..','index.html'));await pg.waitForFunction(()=>window.__oc);
 const ok=(c,m)=>{console.log((c?'  ok  ':'  FAIL ')+m);if(!c)fails++};const ev=(f,a)=>pg.evaluate(f,a);const S=n=>pg.screenshot({path:path.join(__dirname,'shots',n+'.png')});
 await ev(()=>{window.__hold=true;localStorage.clear();__oc.OCF.reset();window.KB=__oc.KEYS;window.tap=(k,n)=>{KB[k]=true;__oc.step(1/60,1);KB[k]=false;__oc.step(1/60,n||1)}});
 const sp=await ev(()=>{const a=state;__oc.step(1/60,200);return[a,state]});ok(sp[0]==='splash'&&sp[1]==='title','North Coast Studios splash, then the title');
 await ev(()=>{state='splash';splashT=1.2});await pg.waitForTimeout(150);await S('menu-splash');await ev(()=>{state='title'});
 const mn=await ev(()=>{tap('KeyZ',2);return{state,items:menuItems().map(i=>MENUN[i])}});ok(mn.state==='menu'&&mn.items.includes('PLAY TOGETHER'),'the main menu: '+mn.items.join(', ')+' ['+mn.state+']');
 await pg.waitForTimeout(150);await S('menu-main');
 const sc=await ev(()=>{menuSel=menuItems().indexOf('set');tap('KeyZ');const a=state;tap('KeyX');menuSel=menuItems().indexOf('cred');tap('KeyZ');const b=state;__oc.step(1/60,120);tap('KeyX');return[a,b,state]});
 ok(sc[0]==='settings'&&sc[1]==='credits'&&sc[2]==='menu','settings and credits open and close');
 /* the lobby: keyboard 1 and keyboard 2 join */
 const lb=await ev(()=>{menuSel=menuItems().indexOf('party');tap('KeyZ');const st=state;tap('KeyZ');tap('Comma');const n=LOBBY.length,two=kb2On;
  /* P2: down to LIVES AT, change it twice */
  for(let i=0;i<4;i++)tap('ArrowDown');tap('ArrowRight');tap('ArrowRight');const h2=LOBBY[1].house;
  return{st,n,two,h1:LOBBY[0].house,h2,names:LOBBY.map(s=>s.look.name)}});
 ok(lb.st==='lobby'&&lb.n===2&&lb.two,'PLAY TOGETHER: keys 1 (Z) and keys 2 (,) took seats ('+lb.names.join(', ')+')');
 ok(lb.h2!==lb.h1,'player 2 picked a different house: '+lb.h1+' / '+lb.h2);
 await pg.waitForTimeout(200);await S('lobby');
 const go=await ev(()=>{for(let i=0;i<5;i++)tap('KeyS');tap('KeyZ');tap('ArrowDown');tap('Comma');const rd=LOBBY.map(s=>s.ready);tap('KeyZ',2);
  return{rd,state,n:PARTY.length,pos:PARTY.map(p=>[Math.round(p.c.x),Math.round(p.c.y)]),doors:PARTY.map(p=>p.house)}});
 ok(go.rd.every(x=>x)&&go.state==='raid'&&go.n===2,'both ready, A: out the door, two cats');
 ok(Math.hypot(go.pos[0][0]-go.pos[1][0],go.pos[0][1]-go.pos[1][1])>100,'each cat starts at its own house ('+go.doors.join(' / ')+')');
 /* each controller moves its own cat */
 const mv=await ev(()=>{__oc.OCF.clear();{/* cat 2 out on open ground first (a porch can face any way) */const c=PARTY[1].c,q=nbWalkable(CITY,CITY.home.x+260,CITY.home.y+40);c.x=q[0];c.y=q[1]}const a=PARTY.map(p=>[p.c.x,p.c.y]);KB.KeyD=true;__oc.step(1/60,40);KB.KeyD=false;const b=PARTY.map(p=>[p.c.x,p.c.y]);KB.ArrowDown=true;__oc.step(1/60,40);KB.ArrowDown=false;const c=PARTY.map(p=>[p.c.x,p.c.y]);
  return{p1x:Math.round(b[0][0]-a[0][0]),p2x:Math.round(b[1][0]-a[1][0]),p1y:Math.round(c[0][1]-b[0][1]),p2y:Math.round(c[1][1]-b[1][1])}});
 ok(mv.p1x>20&&Math.abs(mv.p2x)<3&&mv.p2y>20&&Math.abs(mv.p1y)<3,'keys 1 moves cat 1 only ('+mv.p1x+'), keys 2 moves cat 2 only ('+mv.p2y+')');
 await ev(()=>{for(const p of PARTY)p.cam.init=false;__oc.step(1/60,30)});await pg.waitForTimeout(250);await S('party-2p');
 /* knocked out: a friend helps you up */
 const rv=await ev(()=>{const[a,b]=PARTY;useP(b);C.inv=0;hurtCat(999);useP(a);const down=b.c.down;a.c.x=b.c.x+10;a.c.y=b.c.y;for(let i=0;i<60*3;i++){__oc.step(1/60,1);a.c.x=b.c.x+10;a.c.y=b.c.y}return{down,up:!b.c.down,out:b.out,hp:Math.round(b.c.hp)}});
 ok(rv.down&&rv.up&&!rv.out,'cat 2 knocked out, cat 1 stood by: helped up ('+rv.hp+' hp)');
 /* home on your own porch; the last one out ends the trip */
 const hm=await ev(()=>{const[a,b]=PARTY;useP(b);RUN.pack.push('tuna','cap');RUN.leftHome=true;const e=b.c.exts[0];let f=0;for(;f<60*6&&!b.out;f++){b.c.x=e.x;b.c.y=e.y;__oc.step(1/60,1)}const st=b.out;useP(a);C.inv=0;RUN.heat=99;caught();__oc.step(1/60,2);return{st,secs:+(f/60).toFixed(1),aout:a.out,state,stash:SV.stash.tuna||0}});
 ok(hm.st==='home'&&hm.stash>=1,'cat 2 went home on its own porch ('+hm.secs+'s), its loot banked');
 ok(hm.aout==='caught'&&hm.state==='pend','cat 1 caught by animal control: everyone is done, the trip ends');
 await pg.waitForTimeout(200);await S('party-end');
 const back=await ev(()=>{__oc.step(1/60,60);tap('KeyZ');const r={state,sofa:SOFA.length,C0:C===C0,two:!!(SOFA[0]&&SOFA[0].c)};
  /* back to the lobby from the menu, same players */soClear();kb2On=true;state='lobby';return Object.assign(r,{lob:LOBBY.length,ready:LOBBY.some(s=>s.ready)})});
 ok(back.state==='home'&&back.sofa===1&&back.two&&back.C0,'A: home together, both cats in the yard');
 ok(back.lob===2&&!back.ready,'the lobby keeps the same players, ready again to go');
 /* four players: two pads join too */
 const four=await ev(()=>{for(const id of['tp0','tp1']){DEV[id]=mkDev(id,'PAD '+(+id[2]+1));}const pr=(id,b)=>{DEV[id].cur[b]=true;__oc.step(1/60,1);DEV[id].cur[b]=false;__oc.step(1/60,1)};
  const st0=state;pr('tp0','a');pr('tp1','a');const nl=LOBBY.length;for(const s of LOBBY){s.ready=true}pr('tp0','start');return{state,st0,nl,n:PARTY.length,houses:PARTY.map(p=>p.house)}});
 ok(four.state==='raid'&&four.n===4,'four players: two pads joined, four cats out ('+four.houses.join(', ')+') '+JSON.stringify(four));
 await ev(()=>{__oc.OCF.clear();for(const p of PARTY)p.cam.init=false;__oc.step(1/60,30)});await pg.waitForTimeout(250);await S('party-4p');
 const three=await ev(()=>{partyQuit();__oc.step(1/60,60);tap('KeyZ');soClear();kb2On=true;state='lobby';LOBBY.pop();for(const s of LOBBY)s.ready=true;tap('Enter');return{state,n:PARTY.length}});
 ok(three.state==='raid'&&three.n===3,'three players: the fourth square shows the street');
 await ev(()=>{__oc.OCF.clear();for(const p of PARTY)p.cam.init=false;__oc.step(1/60,30)});await pg.waitForTimeout(250);await S('party-3p');
 /* single player still works from the menu */
 const solo=await ev(()=>{partyQuit();__oc.step(1/60,60);tap('KeyZ');soClear();state='lobby';LOBBY.length=0;tap('KeyX');__oc.SV().cat={name:'MOCHI',coat:0,collar:0,girl:false};menuSel=0;tap('KeyZ');return{state,C0:C===C0}});
 ok(solo.state==='home'&&solo.C0,'back out to the menu, CONTINUE: single player as before');
 console.log(errs.length?'  ERRORS: '+errs.join(' | '):'  no page errors');if(errs.length)fails++;
 console.log(fails?fails+' FAILED':'ALL PASSED');await br.close();process.exit(fails?1:0)})();
