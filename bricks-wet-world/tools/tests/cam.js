const{open}=require('../blv/engine/hdr.js');const D='/tmp/claude-0/s/082809106407/scratchpad/cam/';
(async()=>{const tag=process.env.TAG;const{b,pg,errs}=await open('file:///tmp/claude-0/s/082809106407/scratchpad/bots/game'+process.env.N+'.html?noopen');
const E=(f,a)=>pg.evaluate(f,a),W=ms=>pg.waitForTimeout(ms);
await E(()=>{localStorage.clear();__bww.startGame()});await W(4000);
const lv=process.env.LV||'hall';const n=await E(k=>{__bww.BLV.warp(k,'start');return 0},lv);await W(5000);
for(const cp of ['start',1,2,3,4,5,6]){try{await E(([k,c])=>__bww.BLV.warp(k,c),[lv,cp])}catch(e){continue}await W(3500);
 const d=await E(()=>{const c=__bww.camera.position,C=__bww.CAM;return [Math.hypot(c.x-C.tx,c.y-C.ty,c.z-C.tz).toFixed(2),C.pitch.toFixed(2)]});
 await pg.screenshot({path:D+tag+'_'+lv+'_'+cp+'.jpg',type:'jpeg',quality:75});console.log(cp,d)}
console.log('errs',errs.length);await b.close()})();
