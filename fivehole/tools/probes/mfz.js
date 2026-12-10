const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');
// v0.52 menu fuzz: open every station and every bank spot, then press rows at random (left/right on adjusters, into submenus,
// back out), with a rich save and a poor one. Every exception is collected with where it came from.
// node mfz.js [presses-per-station=120]
const N=+process.argv[2]||120;
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await (await b.newContext({viewport:{width:640,height:360}})).newPage();const pe=[];p.on('pageerror',e=>pe.push(e.message));
await p.clock.install();await p.goto(GAME);await p.clock.runFor(1500);
for(const rich of[1,0]){
const r=await p.evaluate(([N,rich])=>{const E={},add=(e,w)=>{const k=String(e&&e.message||e);const at=String(e&&e.stack||'').split('\n').slice(1,4).map(s=>s.trim().replace(/\(file.*index\.html:/,'(').replace(/^at /,'')).join(' < ');E[k]=E[k]||{n:0,w,at};E[k].n++};
 let seed=rich?7:99;const rnd=()=>{seed=Math.imul(seed^(seed>>>15),2246822519)+1013904223>>>0;return seed/4294967296};
 while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');if(rich){S.hc=99999;S.rep=999999}else{S.hc=0;S.rep=0}
 const ids=STN.map(s=>s.id).concat(BANKSPOT.map(s=>s.id)),log=[];let games=0;
 const realStart=window.startGame;
 for(const id of ids){try{closeAll();if(__fh.SCR!=='hub'||!__fh.GM)enterHub();openStation(id)}catch(e){add(e,'open '+id);continue}
  for(let k=0;k<N;k++){const m=__fh.MENUS[__fh.MENUS.length-1];if(!m){break}
   try{const R=typeof m.rows==='function'?m.rows():(m.rows||[]);if(m.kind==='pick'){IN.pr={};IN.pr[['left','right','a','b'][(rnd()*4)|0]]=true;menuInput(m);IN.pr={};continue}
    const sel=R.map((r,i)=>i).filter(i=>!R[i].sep);if(!sel.length){closeMenu();continue}const i=sel[(rnd()*sel.length)|0],row=R[i];m.sel=i;
    const x=rnd();if(x<.12){closeMenu();continue}
    if(row.adj&&x<.5){row.on(rnd()<.5?-1:1)}else if(!row.dis&&row.on){const scr=__fh.SCR;row.on(row.adj?1:0);if(__fh.SCR==='match'){games++;for(let s=0;s<90;s++)__fh.step(1);closeAll();enterHub();break}}
    __fh.step(1);if(k%15===0){RN.stack.length=0;render(1/60)}}catch(e){add(e,id+' row '+(m.title||'?'));try{closeMenu()}catch(e2){}}}
  try{closeAll()}catch(e){add(e,'closeAll')}}
 return{E,games,ids:ids.length,errs:(S.errs||[]).map(e=>e.m)}},[N,rich]);
console.log(rich?'RICH':'POOR',JSON.stringify({games:r.games,stations:r.ids,hiccups:r.errs}));for(const[k,v] of Object.entries(r.E))console.log('   ',v.n+'x',v.w,'|',k,'@',v.at)}
console.log(pe.length?pe.slice(0,5):'no page errors');await b.close()})();
