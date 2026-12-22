const{open}=require('/tmp/claude-0/s/082809106407/scratchpad/blv/engine/hdr.js');const D='/tmp/claude-0/s/082809106407/scratchpad/blv2/final/r33/';
(async()=>{const{b,pg,errs}=await open('file:///tmp/claude-0/s/082809106407/scratchpad/bots/game33.html?noopen');
const E=(f,a)=>pg.evaluate(f,a),W=ms=>pg.waitForTimeout(ms);
await E(()=>{localStorage.clear();__bww.startGame()});await W(4000);await E(()=>{window.__fast=3});
for(const k of ['hall','mort','gas','spin','lanes','dome']){
 const m0=await E(()=>__bww.money);
 await E(k=>__bww.BLV.warp(k,'start'),k);await W(6000);
 const i1=await E(()=>__bww.BLV.info());await pg.screenshot({path:D+'shots/'+k+'_start.jpg',type:'jpeg',quality:80});
 await E(k=>__bww.BLV.warp(k,2),k);await W(4000);await pg.screenshot({path:D+'shots/'+k+'_cp2.jpg',type:'jpeg',quality:80});
 const i2=await E(()=>__bww.BLV.info());
 await E(k=>__bww.BLV.warp(k,'end'),k);await W(3000);
 await E(()=>__bww.BLV.finishNow());
 let ok=false;for(let t=0;t<120;t++){await W(1000);const s=await E(()=>({blv:!!(__bww.INDOOR&&__bww.INDOOR.blv),cel:__bww.BLV.info().cel}));if(t==8)await pg.screenshot({path:D+'shots/'+k+'_cel.jpg',type:'jpeg',quality:80});if(!s.blv&&t>5){ok=true;break}}
 const m1=await E(()=>__bww.money);const done=await E(k=>{const id={hall:'glenn',gas:'vern',dome:'casino'}[k]||k;const J=__bww.JOBS.find(j=>j.id===id);return J&&J.done},k);
 console.log(k,'calls',i1.calls,i2.calls,'cols',i1.cols,'build',i1.buildMs,'coins',JSON.stringify(i1.coins),'out',ok,'paid',m1-m0,'done',done,'errs',errs.length);
}
console.log('ERRS',JSON.stringify(errs.slice(0,5)));await b.close()})();
