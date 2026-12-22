// node job.js game.html "dome3:3,lanes2:2,..."  plays jobs by keys
const{vopen}=require('../v.js'),B=require('../bots.js');const G=process.argv[2],P=(process.argv[3]||'').split(',').map(s=>s.split(':'));
const BOT={dome3:B.dome3,lanes2:B.lanes,lanes3:B.lanes,mort2:B.mort2,mort3:B.mort3,mort4:B.mort4},SEC={mort2:260,mort4:130};
(async()=>{const k=await vopen(G);await k.E('('+B.lib+')()');await k.E(B.lib2);for(const[j,n]of P)for(let i=0;i<+(n||1);i++){const key=j.slice(0,-1),jn=+j.slice(-1);
 await k.E(([a,b])=>{__bww.BLV.job(a,b);if(!__bww.BLV.cur.JB)__bww.BLV.job(a,b)},[key,jn]);await k.adv(.4);const r=await k.bot(BOT[j],{wait:.1+(i%4)*.9,i},{sec:SEC[j]||125});
 console.log('RESULT',j,'run',i+1,JSON.stringify(r.ret||(await k.E(()=>{const j=K.J();return{unfinished:1,st:j&&j.st,at:K.at(),t:j&&j.t,hud:K.st()}}))),r.err||'','real',r.real.toFixed(0),'heap MB',await k.E(()=>Math.round(performance.memory.usedJSHeapSize/1e6)));
 if(await k.E(()=>__bww.BLV.cel.on)){const z=async()=>k.E(()=>({ph:__bww.BLV.cel.ph,line:(document.getElementById('blvJob')||{style:{}}).style.display,card:((document.getElementById('blvPay')||{}).textContent||'').replace(/\s+/g,' ').slice(0,330)}));if(i===0){console.log('  ending',JSON.stringify(await z()));await k.adv(3);console.log('  ending',JSON.stringify(await z()))}
  await k.E(()=>__bww.BLV.skip());}await k.adv(2.5)}
console.log(k.errs.slice(0,4));await k.b.close()})()
