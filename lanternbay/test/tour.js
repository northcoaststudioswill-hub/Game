/* TOURNAMENT: menu, lobby (two people, second keyboard joins), both pick, then the whole bracket stepped to a champion with the CPU on every pad. */
const {chromium}=require('playwright');const path=require('path');
const out='/tmp/lanternbay-shots';require('fs').mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:960,height:540}});
const errs=[];p.on('pageerror',e=>errs.push(e.message+'\n'+(e.stack||'').split('\n').slice(0,4).join('\n')));
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(800);
const K=async(k,w)=>{await p.keyboard.down(k);await p.waitForTimeout(90);await p.keyboard.up(k);await p.waitForTimeout(w||300)};
const shot=n=>p.screenshot({path:out+'/tour_'+n+'.png'});
await K('k');await K('k',800);await p.evaluate(()=>{G.sel=MENU.findIndex(m=>m[2]==='tour')});await shot('menu');await K('k',500);console.log('scr',await p.evaluate(()=>G.scr+' n='+G.tr.n));
await K('k',400);console.log('start with no second pad ->',await p.evaluate(()=>G.scr));await K('Numpad5',400);await K('d');await shot('lobby');console.log('people',await p.evaluate(()=>G.tr.n+' dev2 '+(G.p[1].dev&&G.p[1].dev.id)));
await K('k',500);await shot('pick1');await K('k',1300);await K('d');await shot('pick2');await K('k',1300);await K('d');await K('d');await K('k',1500);
console.log('after picks',await p.evaluate(()=>G.scr+' '+G.tr.ent.map(tourName).join(' | ')));await shot('bracket0');
const log=[];for(let n=0;n<12;n++){const s=await p.evaluate(()=>{const L=__lb,T=G.tr;if(G.scr!=='tbr')return'not on bracket: '+G.scr;if(T.champ!==null)return'CHAMP '+tourName(T.ent[T.champ]);
  const[i,j]=tourPair(),nm=TRN[T.r]+' '+tourName(T.ent[i])+' v '+tourName(T.ent[j]);G.t=1;tourUpdate({ok:1});if(G.scr==='tbr')return nm+' -> off screen, '+tourName(T.ent[T.br[T.r+1]?T.br[T.r===0&&T.m===0?1:T.r+(T.m===0?0:1)].slice(-1)[0]:T.champ])+' through';
  startMatch();const d2=FT.f[1].ctl.type==='dev'?FT.f[1].ctl.dev.id:'cpu';for(const f of FT.f){f.ctl={type:'cpu',lvl:3};FT.cfg.ctl[f.ix]=f.ctl}FT.pt=9;window.__hold=1;let k=0;while(G.scr==='fight'&&k<60*400){L.step(1/60,1);k++}
  const r=nm+' -> left '+FT.f[0].ch.id+' right '+FT.f[1].ch.id+' ('+d2+') win='+G.win+' scr='+G.scr+(G.scr==='fight'?' STUCK':'');window.__hold=0;return r});
 log.push(s);if(s.startsWith('CHAMP'))break;if(s.includes('scr=result')){await p.waitForTimeout(1300);if(n<3)await shot('result');await K('k',700)}else await p.waitForTimeout(600);if(n===5)await shot('bracket1')}
console.log(log.join('\n'));await p.waitForTimeout(500);await shot('champ');await K('k',500);console.log('end scr',await p.evaluate(()=>G.scr));
console.log('ERR',errs.join('\n---\n'));await b.close()})();
