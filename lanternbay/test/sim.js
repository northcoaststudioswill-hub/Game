/* CPU vs CPU: every fighter fights their opposite on every stage in turn, stepped headless. */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:640,height:360}});
const errs=[];p.on('pageerror',e=>errs.push(e.message+'\n'+(e.stack||'').split('\n').slice(0,5).join('\n')));
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(800);
const res=await p.evaluate(()=>{const L=__lb,out=[];window.__hold=1;const PL=L.CH.filter(c=>c.side==='PL');let k=0;const tally={};
 for(let rep=0;rep<3;rep++)for(const c of PL){const st=L.STG[(k++)%L.STG.length].id,o=rep===1?L.CH[(c.ix*7+3)%L.CH.length].id:c.opp;L.SET.rounds=2;L.SET.timer=60;L.fight(c.id,o,st,{cpu0:3+rep%3,lvl:3+(rep+1)%3});let n=0,ends=[];let lastPhase='';
  while(L.G.scr==='fight'&&n<60*400){L.step(1/60,1);n++;const ph=L.FT.phase;if(ph==='ko'&&lastPhase!=='ko')ends.push(L.FT.koText);lastPhase=ph;
   for(const f of L.FT.f){if(!isFinite(f.x+f.y+f.z+f.hp))throw new Error('NaN '+f.ch.id+' '+f.st)}}
  for(const e of ends)tally[e]=(tally[e]||0)+1;out.push(c.id+' v '+o+' @'+st+' '+(n/60|0)+'s '+ends.join(',')+' w='+L.FT.f.map(f=>f.wins).join('-')+(L.G.scr==='fight'?' STUCK '+JSON.stringify(L.state()):''))}
 return{out,tally}});
console.log(res.out.join('\n'));console.log(res.tally);console.log('ERR',errs.join('\n---\n'));await b.close()})();
