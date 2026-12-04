/* GUTTERCROWN: reach it from the menu, then two whole runs stepped to their end.
   Run 1: the player is a strong CPU and should climb. Run 2: the player stands still and dies three times at gate one (the contract).
   Pictures to /tmp/lanternbay-shots. */
const {chromium}=require('playwright');const path=require('path');
const out='/tmp/lanternbay-shots';require('fs').mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:960,height:540}});
const errs=[];p.on('pageerror',e=>errs.push(e.message+'\n'+(e.stack||'').split('\n').slice(0,4).join('\n')));
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(800);
const K=async(k,w)=>{await p.keyboard.down(k);await p.waitForTimeout(90);await p.keyboard.up(k);await p.waitForTimeout(w||300)};
const shot=n=>p.screenshot({path:out+'/gc_'+n+'.png'});
await K('k');await K('k',800);await p.evaluate(()=>{G.sel=MENU.findIndex(m=>m[2]==='gc')});await shot('menu');await K('k',500);await shot('select');await K('k',1500);
console.log('after select:',await p.evaluate(()=>G.scr+' gate '+G.gc.gate+' vs '+G.p[1].ch.id+' list '+G.gc.list.join(',')));await shot('gate1');
await K('d');await K('d');await shot('bet');await K('k',1200);await shot('vs');
const run=async(lvl,tag)=>{const log=[];for(let n=0;n<40;n++){
  const s=await p.evaluate(lvl=>{const L=__lb;if(G.scr==='gcgate'){G.gc.sel=1;G.t=1;const C=G.gc,B=gcBets();C.bet=B[Math.min(1,B.length-1)][0];C.coin-=C.bet;toVs()}
   if(G.scr==='vs')startMatch();if(lvl){FT.f[0].ctl={type:'cpu',lvl};FT.cfg.ctl[0]=FT.f[0].ctl}else FT.f[0].ctl={type:'dummy',mode:0};FT.pt=9;window.__hold=1;let k=0;
   while(G.scr==='fight'&&k<60*150){L.step(1/60,1);k++;for(const f of FT.f)if(!isFinite(f.x+f.y+f.z+f.hp))throw new Error('NaN '+f.ch.id)}
   const C=G.gc,R=C.res||{};return{line:'gate '+R.g+' v '+FT.f[1].ch.id+' lvl'+FT.f[1].ctl.lvl+' hp '+Math.round(FT.f[0].hp)+'/'+FT.f[0].max+' v '+Math.round(FT.f[1].hp)+'/'+FT.f[1].max+' '+(k/60|0)+'s w='+R.w+' coin '+C.coin+' debt '+C.debt+' here '+C.here+' carry '+C.hp.toFixed(2)+' done='+C.done+' scr='+G.scr+(G.scr==='fight'?' STUCK':''),scr:G.scr,done:C.done,w:R.w,g:R.g}},lvl);
  log.push(s.line);await p.evaluate(()=>{window.__hold=0});await p.waitForTimeout(1500);if(n===0||s.done||s.g===8||s.g===9)await shot(tag+'_res'+n);
  await K('k',700);if(s.done){await p.waitForTimeout(1800);await shot(tag+'_end');await K('k',500);break}if(s.g===8&&s.w===0)await shot(tag+'_gate9')}
 console.log(tag+'\n'+log.join('\n'));console.log(tag,'ended on',await p.evaluate(()=>G.scr))};
await p.evaluate(()=>{G.scr='gcgate'});await run(0,'contract');
await p.evaluate(()=>{const L=__lb;L.SET.cpu=1;L.G.mode='gc';L.G.p[0]={dev:L.DEV.kb1,ch:L.CHX.thorn,cur:0};gcStart()});await p.waitForTimeout(300);await run(5,'crown');
console.log('ERR',errs.join('\n---\n'));await b.close()})();
