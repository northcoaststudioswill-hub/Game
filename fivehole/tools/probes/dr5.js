const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
// v0.49 try-on at the corner store on a phone: the first tap on a row only looks (you see yourself in it), the second buys
const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const p=await (await b.newContext({...devices['iPhone 13 landscape']})).newPage();p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await p.clock.install();await p.goto(GAME);await p.clock.runFor(1500);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');closeAll();enterHub();S.hc=2000;S.rep=99999;IN.touch=true;storeMenu()});await p.clock.runFor(400);
// tap a row: find the visible row's hit box by order (rows are the full-width hits, top to bottom)
const tap=async n=>{await p.evaluate(n=>{const m=__fh.MENUS[__fh.MENUS.length-1],R=m.rows(),i=R.findIndex(r=>r.t===n);if(i<m.top||i>=m.top+6){m.sel=i}},n);await p.clock.runFor(100);
 return p.evaluate(n=>{const m=__fh.MENUS[__fh.MENUS.length-1],R=m.rows(),i=R.findIndex(r=>r.t===n),W=Math.max(...HIT.map(h=>h.w)),rows=HIT.filter(h=>h.w===W).sort((a,c)=>a.y-c.y);
  const hb=rows[i-m.top];if(!hb)return'nohit';const hc=S.hc;if(m.sel===i)m.sel=Math.max(0,i-1);hb.fn();return{sel:m.sel===i,bought:S.hc<hc,hc:S.hc,try:tryRow()&&tryRow().n}},n)};
const out={};out.first=await tap('LANTERN TOQUE');await p.clock.runFor(800);await p.screenshot({path:OUT+'/dr5_try.png'});
out.second=await p.evaluate(()=>{const m=__fh.MENUS[__fh.MENUS.length-1],R=m.rows(),i=m.sel,W=Math.max(...HIT.map(h=>h.w)),rows=HIT.filter(h=>h.w===W).sort((a,c)=>a.y-c.y),hc=S.hc;rows[i-m.top].fn();return{bought:S.hc<hc,on:S.drip.hat}});
out.crib1=await tap('THE RUG');out.after=await p.evaluate(()=>({show:!!tryRow(),own:cribHas('cr_rug')}));
await p.evaluate(()=>closeAll());await p.clock.runFor(300);out.closed=await p.evaluate(()=>({show:SHOW,menus:__fh.MENUS.length,scr:SCR}));
await p.screenshot({path:OUT+'/dr5_closed.png'});
console.log(JSON.stringify(out));console.log(errs.length?errs:'no errors');await b.close()})();
