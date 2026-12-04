const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
// gameplay meter: all-AI 3-on-3, how the bigger sheet plays
const {chromium}=require('playwright');const N=+(process.argv[2]||4);
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const p=await (await b.newContext({viewport:{width:844,height:390}})).newPage();p.on('pageerror',e=>errs.push('PE '+e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto(GAME+'');await p.waitForTimeout(600);await p.keyboard.press('Enter');await p.waitForTimeout(300);
await p.goto(process.argv[3]||GAME+'');await p.waitForTimeout(600);await p.keyboard.press('Enter');await p.waitForTimeout(300);
const r=await p.evaluate(N=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');const C={games:0,min:0,shots:0,goals:0,passes:0,recv:0,turn:0,poss:0,possT:0,crowd:0,crowdN:0,spread:0,zoneO:0,zoneN:0,zoneD:0,hits:0,dekes:0,frames:0,goalsByKind:{}};
 const w=(n,f)=>{const o=window[n];window[n]=function(){f.apply(this,arguments);return o.apply(this,arguments)}};
 w('shoot',function(q){C.shots++;C.sd=(C.sd||0)+hyp(tdir(q.team)*GX-q.x,q.z);if(hyp(tdir(q.team)*GX-q.x,q.z)<55)C.slot=(C.slot||0)+1});w('pass',()=>C.passes++);w('doCheck',()=>{});w('knock',()=>C.hits++);
 for(let k=0;k<N;k++){__fh.start({mode:'s3',tier:2,mates:['erin','june'],bet:0,boost:-1});__fh.auto();const G=__fh.GM;let last=null,lastT=0;C.games++;
  for(let i=0;i<60*360&&__fh.SCR==='match'&&G.phase!=='over';i++){__fh.step(1);if(G.phase==='replay')rpEnd();if(G.phase!=='live')continue;C.frames++;const pk=G.puck,o=pk.own;
   if(o&&o!==last){if(last&&o.team!==last.team){C.turn++;C.poss++;C.possT+=G.t-lastT;lastT=G.t}if(last&&o.team===last.team&&!o.goalie&&!last.goalie)C.recv++;if(!last)lastT=G.t;last=o}
   if(o&&o.st==='deke')C.dekes+=1/30;
   const sk=G.P.filter(q=>!q.goalie&&q.box<=0);C.crowd+=sk.filter(q=>hyp(q.x-pk.x,q.z-pk.z)<30).length;C.crowdN++;
   for(const t of[0,1]){const m=sk.filter(q=>q.team===t);let s=0,n=0;for(let a=0;a<m.length;a++)for(let b2=a+1;b2<m.length;b2++){s+=dist(m[a],m[b2]);n++}if(n)C.spread+=s/n/2}
   const ax=Math.abs(pk.x);if(ax<(typeof BLX!=='undefined'?BLX:46))C.zoneN++;else C.zoneO++}
  C.goals+=G.score[0]+G.score[1];C.min+=C.frames/3600;while(__fh.MENUS.length)__fh.MENUS.pop()}
 const m=C.min||1,f=C.frames||1;return JSON.stringify({games:C.games,minutes:+C.min.toFixed(1),goalsPerMin:+(C.goals/m).toFixed(2),shotsPerMin:+(C.shots/m).toFixed(2),shootPct:+(C.goals/C.shots*100).toFixed(1),passesPerMin:+(C.passes/m).toFixed(2),
  completed:+(C.recv/Math.max(1,C.passes)*100).toFixed(0),turnoversPerMin:+(C.turn/m).toFixed(2),avgPoss:+(C.possT/Math.max(1,C.poss)).toFixed(2),crowd30:+(C.crowd/C.crowdN).toFixed(2),teamSpread:+(C.spread/f).toFixed(1),neutralPct:+(C.zoneN/(C.zoneN+C.zoneO)*100).toFixed(0),hitsPerMin:+(C.hits/m).toFixed(2),shotDist:+(C.sd/C.shots).toFixed(0),slotPct:+((C.slot||0)/C.shots*100).toFixed(0)})},N);
console.log((process.argv[3]?'OLD ':'NEW ')+r);console.log(errs.join('\n')||'no errors');await b.close()})();
