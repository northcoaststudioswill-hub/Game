const{open}=require('/tmp/claude-0/s/082809106407/scratchpad/blv/engine/hdr.js');const D='/tmp/claude-0/s/082809106407/scratchpad/blv2/final/r33/';
const KEYS={hall:'glenn',mort:'mort',gas:'vern',spin:'spin',lanes:'lanes',dome:'casino'};
(async()=>{const{b,pg,errs}=await open('file:///tmp/claude-0/s/082809106407/scratchpad/bots/game33.html?noopen');const E=(f,a)=>pg.evaluate(f,a),W=ms=>pg.waitForTimeout(ms);
await E(()=>{localStorage.clear();__bww.startGame()});await W(4000);await E(()=>{window.__fast=3});
for(const k of Object.keys(KEYS)){
 await E(k=>__bww.BLV.warp(k,'start'),k);await W(3000);
 const list=await E(k=>{const m=__bww.BLV.jobs&&__bww.BLV.jobs(k);return m&&m.map(q=>q.n+':'+q.name+':'+q.pay)},k);
 console.log(k,'jobs',JSON.stringify(list));
 for(const n of [2,3,4]){const e0=errs.length;const m0=await E(()=>__bww.money);
  try{await E(([k,n])=>__bww.BLV.job(k,n),[k,n]);await W(4500);
  const j=await E(()=>__bww.BLV.info().job);await pg.screenshot({path:D+'shots/'+k+'_j'+n+'.jpg',type:'jpeg',quality:75});
  await E(()=>__bww.BLV.jobNow());let out=false;for(let t=0;t<90;t++){await W(1000);try{await E(()=>__bww.BLV.skip&&__bww.BLV.skip())}catch(e){}const s=await E(()=>!!(__bww.INDOOR&&__bww.INDOOR.blv));if(!s&&t>3){out=true;break}}
  const m1=await E(()=>__bww.money);console.log(' ',k,n,JSON.stringify(j&&{n:j.n,name:j.name}),'out',out,'paid',m1-m0,'newerrs',errs.slice(e0).join(' || ').slice(0,300));
  }catch(e){console.log(' ',k,n,'EXC',e.message.slice(0,200))}}
}
console.log('ERRS',JSON.stringify(errs.slice(0,10)));await b.close()})();
