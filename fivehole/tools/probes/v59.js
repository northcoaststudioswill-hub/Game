/* v0.59 gear, personalities, ice instincts: menus build, buying works, the bonuses switch on and off, the cast plays to theirs */
const GAME='file://'+require('path').resolve(__dirname,'../../index.html');const {chromium}=require('playwright');const O=__dirname+'/out/';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await (await b.newContext({viewport:{width:800,height:500}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.clock.install();await p.goto(GAME);await p.clock.runFor(1500);const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);console.log((c?'ok   ':'FAIL ')+m)};
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');closeAll();enterHub();S.hc=99999;S.rep=2500;save()});await p.clock.runFor(1500);
const m=await p.evaluate(()=>{const r={};for(const [k,f] of [['locker',lockerMenu],['pers',persMenu],['ins',insMenu],['shop',shopMenu],['store',storeMenu]]){closeAll();f();const M=MENUS[MENUS.length-1];r[k]=M?(typeof M.rows==='function'?M.rows():M.rows).length:0}closeAll();return r});
console.log(JSON.stringify(m));ok(m.locker>10&&m.pers>=8&&m.ins>=36&&m.shop>30&&m.store>40,'menus build');
/* buy through the rows, the way a player does */
const bought=await p.evaluate(()=>{const hc0=S.hc;closeAll();shopMenu();let M=MENUS[MENUS.length-1],R=M.rows();
 const tap=n=>{const r=M.rows().find(x=>x.t===n);if(!r)return'missing '+n;if(r.dis)return'dis '+n;r.on(1);return''};
 const out=[tap('HAZARD TAPE'),tap("MORT'S ICE PUCK"),tap('GOLD STEEL')];const g=gearS();g.edge=40;out.push(tap('SHARPEN'));
 M.rows().find(x=>x.t==='FLEX').on(1);M.rows().find(x=>x.t==='HOLLOW').on(1);closeAll();
 insMenu();M=MENUS[MENUS.length-1];for(const n of['ZOOMIES','PIPE WORK','SHIP IT'])out.push(tap(n));closeAll();persMenu();M=MENUS[MENUS.length-1];out.push(tap('BIG GAME'));closeAll();
 return{out:out.filter(Boolean),spent:hc0-S.hc,g:JSON.stringify(gearS()),ins:S.ins.eq.join(','),pers:S.pers}});
console.log(JSON.stringify(bought));ok(!bought.out.length&&bought.spent>0,'bought tape, puck, steel, sharpen, instincts, personality');
ok(bought.ins==='zoom,pipe,ship'&&bought.pers==='big','three instincts on at CERTIFIED, personality set');
const gb=await p.evaluate(()=>{const g=gearS(),a=myAttr();g.edge=30;const b2=myAttr();g.edge=100;return{flex:g.flex,hol:g.hol,dull:b2.spd-a.spd}});ok(gb.flex===2&&gb.hol===2&&gb.dull<0,'stiff flex, flat hollow; dull edges cost speed '+gb.dull);
await p.clock.runFor(800);await p.screenshot({path:O+'v59_hub.png'});
await p.evaluate(()=>{closeAll();startGame({mode:'s3',tier:2,mates:['marcus','louie'],bet:0,boost:-1})});for(let i=0;i<80&&!(await p.evaluate(()=>GM.phase==='live'));i++)await p.clock.runFor(100);
await p.clock.runFor(1500);
const s=await p.evaluate(()=>{const G=GM,y=G.P[G.you];return{ins:y.ins.join(','),pers:y.pers,ai:G.P.filter(q=>q!==y).map(q=>q.ch.id+':'+q.ins.join('+')).join(' '),stick:!!WM['hs_'+stickKey(y.stick)],puck:myPuck()!==RK.puck}});
console.log(JSON.stringify(s));ok(s.ins==='zoom,pipe,ship'&&s.pers==='big','you skate with yours');ok(/marcus:pipe/.test(s.ai)&&/louie:zoom/.test(s.ai),'the cast plays to theirs');ok(s.stick&&s.puck,'taped stick and your puck in the game');
/* ship it is always on; zoomies only after a takeaway */
const z=await p.evaluate(()=>{const G=GM,y=G.P[G.you];const a0=y.attr.spd,b0=y.insB.sht||0;y.stats.stl++;insStep(y,.016);const a1=y.attr.spd;const r={ship:b0,zoom:a1-a0};G.t+=3.5;insStep(y,.016);r.after=y.attr.spd-a0;G.t-=3.5;return r});
console.log(JSON.stringify(z));ok(z.ship>=7&&z.zoom>=14&&Math.abs(z.after)<1,'SHIP IT always on, ZOOMIES on after a takeaway and gone 3 s later');
const gp=await p.evaluate(()=>{const G=GM,y=G.P[G.you],s0=y.attr.sht;G.score[0]=G.to-1;insStep(y,.016);const s1=y.attr.sht;G.score[0]=0;insStep(y,.016);return[s1-s0,y.attr.sht-s0]});ok(gp[0]>=6&&gp[1]===0,'BIG GAME on game point, off after '+gp);
await p.clock.runFor(12000);const sc=await p.evaluate(()=>GM.score.join('-')+' '+GM.phase);console.log('12 s of play',sc);
await p.screenshot({path:O+'v59_match.png'});
const ew=await p.evaluate(()=>{const g=gearS();g.edge=100;const r=edgeWear();return r});ok(ew[1]<100&&ew[1]>70,'a game takes some edge '+ew);
console.log(errs.join('\n')||'no errors');console.log(fails.length?'FAIL '+fails.length:'PASS');await b.close()})();
