/* Stage hazards on every arena, the KO replay, handicap, the options and records screens. Pictures to /tmp/lanternbay-shots. */
const {chromium}=require('playwright');const path=require('path');
const out='/tmp/lanternbay-shots';require('fs').mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:960,height:540}});
const errs=[];p.on('pageerror',e=>errs.push(e.message+'\n'+(e.stack||'').split('\n').slice(0,4).join('\n')));
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(800);
const shot=n=>p.screenshot({path:out+'/x_'+n+'.png'});
const ids=await p.evaluate(()=>__lb.STG.map(s=>s.id));const res=[];
for(const id of ids){res.push(await p.evaluate(id=>{const L=__lb;window.__hold=1;L.fight('will','zeke',id,{skip:1});for(const f of FT.f)f.ctl={type:'dummy',mode:0};FT.hzT=0;L.step(1/60,2);const n=FT.haz.length,lab=FT.hzL&&FT.hzL.txt;
  const hp=FT.f.map(f=>f.hp);L.step(1/60,80);window.__mid=1;return{id,n,lab,hp}},id));
 await p.waitForTimeout(250);if(['garden','gas','prison','pit','hall','dogpark'].includes(id))await shot('haz_'+id);
 Object.assign(res[res.length-1],await p.evaluate(()=>{const L=__lb;const h0=FT.f.map(f=>f.hp);L.step(1/60,300);return{dmg:FT.f.map((f,i)=>Math.round(f.max-f.hp)),left:FT.haz.length,ph:FT.phase}}))}
console.log(res.map(r=>r.id.padEnd(9)+' '+String(r.n).padStart(2)+' spawned, dmg to standing dummies '+r.dmg+' left '+r.left+' "'+r.lab+'" '+r.ph).join('\n'));
/* replay */
console.log('replay:',await p.evaluate(()=>{const L=__lb;L.SET.rounds=1;L.fight('erin','june','garden',{skip:1,cpu0:4});FT.f[1].hp=6;FT.hzT=99;let n=0,seen=0,fr=0;while(G.scr==='fight'&&FT.phase!=='replay'&&n<60*60){L.step(1/60,1);n++}
  const at=n,ph=FT.phase,len=FT.rec.length;L.step(1/60,40);return'phase '+ph+' after '+(at/60).toFixed(1)+'s, frames kept '+len+', winner '+FT.winner}));
await p.evaluate(()=>{window.__hold=0});await p.waitForTimeout(500);await shot('replay');
console.log('after replay:',await p.evaluate(()=>{const L=__lb;window.__hold=1;let n=0;while(G.scr==='fight'&&n<60*20){L.step(1/60,1);n++}window.__hold=0;return G.scr+' '+FT.phase+' games '+L.SET.games+' st '+JSON.stringify(L.SET.st)}));
console.log('handicap:',await p.evaluate(()=>{const L=__lb;L.SET.hc1=50;L.SET.hc2=150;L.fight('will','zeke','hearth',{skip:1});const r=FT.f.map(f=>f.hp+'/'+f.max).join(' v ');L.SET.hc1=100;L.SET.hc2=100;L.fight('will','zeke','hearth',{skip:1,mode:'arcade'});return r+' | arcade '+FT.f.map(f=>f.max)}));
await p.evaluate(()=>{const L=__lb;L.SET.st={will:[12,8],erin:[9,6],louie:[4,1],vexa:[2,2],brick:[7,3]};L.SET.gcCrowns=1;L.SET.gcBest=420;go('rec')});await p.waitForTimeout(500);await shot('records');
await p.evaluate(()=>{go('opt');G.sel=9});await p.waitForTimeout(400);await shot('options');await p.evaluate(()=>{go('menu');G.sel=9});await p.waitForTimeout(400);await shot('menu');
console.log('ERR',errs.join('\n---\n'));await b.close()})();
