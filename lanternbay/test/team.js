/* TEAM BATTLE: menu, pick three (CPU gets three at random), stage, then the whole thing stepped with the CPU on both sides until a team is out. Also Vexa's cell on the grid. */
const {chromium}=require('playwright');const path=require('path');
const out='/tmp/lanternbay-shots';require('fs').mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:960,height:540}});
const errs=[];p.on('pageerror',e=>errs.push(e.message+'\n'+(e.stack||'').split('\n').slice(0,4).join('\n')));
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(800);
const K=async(k,w)=>{await p.keyboard.down(k);await p.waitForTimeout(90);await p.keyboard.up(k);await p.waitForTimeout(w||300)};
const shot=n=>p.screenshot({path:out+'/team_'+n+'.png'});
await K('k');await K('k',800);await p.evaluate(()=>{G.sel=MENU.findIndex(m=>m[2]==='team')});await shot('menu');await K('k',500);
await K('k',400);await K('d');await K('k',400);await K('l',400);console.log('after B:',await p.evaluate(()=>G.scr+' team '+G.p[0].team.map(c=>c.id)));
await K('d');await K('k',400);await shot('pick');await K('d');await K('k',1500);
console.log('after picks:',await p.evaluate(()=>G.scr+' '+G.tm.team.map(t=>t.map(c=>c.id).join(',')).join(' v ')));await K('k',900);await shot('vs');
const log=[];for(let n=0;n<8;n++){const s=await p.evaluate(()=>{const L=__lb;if(G.scr!=='vs')return'not on vs: '+G.scr;startMatch();const hp0=FT.f.map(f=>Math.round(f.hp)+'/'+f.max);for(const f of FT.f){f.ctl={type:'cpu',lvl:3};FT.cfg.ctl[f.ix]=f.ctl}FT.pt=9;window.__hold=1;let k=0;
  const nm=FT.f.map(f=>f.ch.id).join(' v ');while(G.scr==='fight'&&k<60*300){L.step(1/60,1);k++}window.__hold=0;return nm+' start '+hp0.join(' ')+' -> ix '+G.tm.ix+' carry '+G.tm.hp.map(x=>x.toFixed(2))+' scr='+G.scr+(G.scr==='fight'?' STUCK':'')});
 log.push(s);if(n===1){await p.evaluate(()=>{startMatch();FT.pt=9});await p.waitForTimeout(900);await shot('hud');await p.evaluate(()=>{G.scr='vs'})}if(!s.includes('scr=vs'))break;await p.waitForTimeout(300)}
console.log(log.join('\n'));await p.waitForTimeout(1500);await shot('result');await K('k',900);console.log('rematch ->',await p.evaluate(()=>G.scr+' ix '+G.tm.ix+' '+G.p.map(p=>p.ch.id)));
console.log(await p.evaluate(()=>{const L=__lb;L.SET.gcCrowns=1;go('menu');G.mode='cpu';G.p[0]={dev:L.DEV.kb1,ch:null,cur:VXC(),team:[]};G.p[1]={dev:null,ch:null,cur:10,team:[]};go('select');return'vexa cell '+cellCh(VXC()).id+' cellOf '+(cellOf(CHX.vexa)===VXC())}));
await p.waitForTimeout(500);await shot('vexa');await K('k',900);await K('k',1500);console.log('vexa picked ->',await p.evaluate(()=>G.scr+' '+G.p.map(p=>p.ch&&p.ch.id)));
await p.evaluate(()=>{__lb.SET.gcCrowns=0;saveSet()});console.log('ERR',errs.join('\n---\n'));await b.close()})();
