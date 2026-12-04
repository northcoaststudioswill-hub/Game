/* One fighter against everyone else, CPU against CPU, both sides of the hearth and the stage rotation. Quick check after tuning one fighter.
   node test/one.js <id>[,<id>...] [passes=2] [level=4] */
const {chromium}=require('playwright');const path=require('path');
const IDS=process.argv[2].split(','),P=+process.argv[3]||2,LV=+process.argv[4]||4;
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:320,height:180}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(800);
for(const id of IDS){const r=await p.evaluate(([id,P,LV])=>{const L=__lb;window.__hold=1;L.SET.rounds=2;L.SET.timer=60;L.SET.hazard=0;L.SET.replay=0;let w=0,l=0,d=0,k=0,dealt=0,taken=0;
 for(let pass=0;pass<P;pass++)for(const c of L.CH){if(c.id===id)continue;k++;const me=k%2,a=me?c.id:id,bb=me?id:c.id,st=k%2?'hearth':L.STG[k%L.STG.length].id;L.fight(a,bb,st,{cpu0:LV,lvl:LV,skip:1});
  const hp=[L.FT.f[0].hp,L.FT.f[1].hp];let n=0;while(L.G.scr==='fight'&&n<60*300){L.step(1/60,1);n++;const F=L.FT.f;for(let j=0;j<2;j++){const dd=hp[j]-F[j].hp;if(dd>0){if(j===me)taken+=dd;else dealt+=dd}hp[j]=F[j].hp}}
  const W=L.FT.f.map(f=>f.wins),mine=W[me],th=W[1-me];if(mine>th)w++;else if(th>mine)l++;else d++}
 return{id,w,l,d,win:Math.round(w/(w+l+d)*100),dealt:Math.round(dealt),taken:Math.round(taken)}},[id,P,LV]);console.log(JSON.stringify(r))}
console.log('ERR',errs.join('\n'));await b.close()})();
