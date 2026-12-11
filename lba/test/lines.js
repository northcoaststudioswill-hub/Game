// Every kind of line resolves for everybody, banter finds an exchange in real rooms, and nothing throws. usage: node test/lines.js
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+' @ '+((e.stack||'').split('\n')[1]||'').trim()));
 await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForSelector('[data-act=setup]',{timeout:90000});
 const r=await p.evaluate(()=>{const out={empty:[],kinds:{},samples:[],rooms:0,none:0,types:{}};const kinds=['up','hit','hr','out','k','pk','pg','bench'];
  for(const c of ROSTER)for(const k of kinds){for(let i=0;i<6;i++){const s=LBA.lineFor(c,k,ROSTER[(c.ix+7)%42]);if(!s||/\{T\}|undefined/.test(s))out.empty.push(c.id+'.'+k+': '+s)}}
  // random rooms of ten
  let seed=5;const rnd=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
  for(let n=0;n<300;n++){const pool=ROSTER.slice().sort(()=>rnd()-.5),G={t:[{roster:pool.slice(0,5)},{roster:pool.slice(5,10)}],tix:{}};G.t.forEach((t,i)=>t.roster.forEach(c=>G.tix[c.id]=i));out.rooms++;const x=LBA.banter(G);if(!x){out.none++;continue}
   if(x.length!==2||!x[0][1]||!x[1][1]||/\{T\}|undefined/.test(x[0][1]+x[1][1]))out.empty.push('banter: '+JSON.stringify(x.map(q=>[q[0].id,q[1]])));
   const a=x[0][0],b2=x[1][0],ty=a.opp===b2.id?'opposites':a.id==='bobbys'||b2.id==='bobbys'?'podcast':a.id==='brick'||b2.id==='brick'?'J':(a.id==='kyron'||a.id==='byron')&&['june','trish','mama','erin'].indexOf(b2.id)>=0?'manosphere':'burn';out.types[ty]=(out.types[ty]||0)+1;if(out.samples.length<10&&n%29===0)out.samples.push(a.n+': '+x[0][1]+'  //  '+b2.n+': '+x[1][1])}
  return out});
 console.log('rooms',r.rooms,'with no banter',r.none,'kinds',JSON.stringify(r.types));r.samples.forEach(s=>console.log('  '+s.slice(0,230)));
 if(r.empty.length){console.log('BAD LINES',r.empty.slice(0,8));errs.push('bad lines')}
 console.log(errs.length?'ERRORS:\n'+[...new Set(errs)].join('\n'):'no page errors');await b.close();if(errs.length)process.exit(1)})();
