/* PARTY: the lobby, the wheel, then every party game stepped to its end, CPU against CPU. Pictures to /tmp/lanternbay-shots. */
const {chromium}=require('playwright');const path=require('path');
const out='/tmp/lanternbay-shots';require('fs').mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:960,height:540}});
const errs=[];p.on('pageerror',e=>errs.push(e.message+'\n'+(e.stack||'').split('\n').slice(0,4).join('\n')));
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(800);
const K=async(k,w)=>{await p.keyboard.down(k);await p.waitForTimeout(90);await p.keyboard.up(k);await p.waitForTimeout(w||300)};
await K('k');await K('k',800);await K('s');await K('s');await p.screenshot({path:out+'/party_menu.png'});await K('k',500);await p.screenshot({path:out+'/party_lobby.png'});
await K('k',1800);await p.screenshot({path:out+'/party_wheel.png'});
const ids=await p.evaluate(()=>PGAMES.map(g=>g.id));const res=[];
for(const id of ids){await p.evaluate(id=>{const L=__lb;window.__hold=0;L.G.mode='party';L.G.pty.last=PGAMES.map(g=>g.id).filter(x=>x!==id);partyNext();startMatch();FT.f[0].ctl={type:'cpu',lvl:4};FT.cfg.ctl[0]=FT.f[0].ctl;FT.pt=9;window.__hold=1;L.step(1/60,60*6)},id);
 await p.waitForTimeout(350);await p.screenshot({path:out+'/party_'+id+'.png'});
 res.push(await p.evaluate(()=>{const L=__lb;let n=0;while(L.G.scr==='fight'&&n<60*200){L.step(1/60,1);n++;for(const f of FT.f)if(!isFinite(f.x+f.y+f.z+f.hp))throw new Error('NaN '+f.ch.id)}
  return G.pty.game.id+' '+FT.f.map(f=>f.ch.id).join(' v ')+' @'+FT.stage.id+' '+(n/60|0)+'s "'+FT.koText+'" winner='+FT.winner+' score='+G.pty.score.join('-')+(L.G.scr==='fight'?' STUCK':'')+' scr='+L.G.scr}))}
await p.evaluate(()=>{window.__hold=0});await p.waitForTimeout(1600);await p.screenshot({path:out+'/party_score.png'});
console.log(res.join('\n'));console.log('ERR',errs.join('\n---\n'));await b.close()})();
