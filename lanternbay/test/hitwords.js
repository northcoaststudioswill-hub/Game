/* Big hits pop the attacker's weapon's own words (HITX in fight.js). A few CPU matches; counts which words came up. */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:320,height:180}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(800);
const r=await p.evaluate(()=>{const L=__lb,seen={};window.__hold=1;L.SET.hazard=0;L.SET.replay=0;
 for(const[a,bb]of[['june','marcus'],['erin','ranger'],['mama','zeke']]){L.fight(a,bb,'hearth',{cpu0:4,lvl:4,skip:1});let n=0;while(L.G.scr==='fight'&&n<60*120){L.step(1/60,1);n++;for(const q of L.FT.pop)seen[q.txt]=(seen[q.txt]||0)+1}}
 const own=Object.values(HITX).flat();return{own:Object.keys(seen).filter(k=>own.includes(k)),generic:Object.keys(seen).filter(k=>HITW.includes(k))}});
console.log(JSON.stringify(r));console.log('ERR',errs.join('\n'));await b.close()})();
