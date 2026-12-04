const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const p=await (await b.newContext({viewport:{width:844,height:390}})).newPage();p.on('pageerror',e=>errs.push('PE '+e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto(GAME+'');await p.waitForTimeout(600);await p.keyboard.press('Enter');await p.waitForTimeout(300);
// 1) replay: play AI until a goal, check replay phase, frames, restore
const r=await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.start({mode:'s3',tier:2,mates:['erin','june'],bet:0,boost:-1});__fh.auto();const G=__fh.GM;
 let seen={goal:0,replay:0,after:null,len:0,steps:0};for(let i=0;i<60*240;i++){__fh.step(1);if(G.phase==='goal')seen.goal=1;if(G.phase==='replay'){if(!seen.replay){seen.replay=1;seen.len=G.rp.f.length;seen.startI=Math.round(G.rp.i)}seen.steps++}
  if(seen.replay&&G.phase!=='replay'){seen.after=G.phase;break}}
 seen.score=G.score.join('-');seen.rec=G.rec&&G.rec.length;return seen});
console.log('replay',JSON.stringify(r));
// screenshot mid replay
await p.evaluate(()=>{const G=__fh.GM;for(let i=0;i<60*240;i++){__fh.step(1);if(G.phase==='replay'&&G.rp.i>G.rp.f.length*.75)break}});await p.evaluate(()=>__fh.render());await p.screenshot({path:'v_replay.png'});
console.log('phase now',await p.evaluate(()=>__fh.GM.phase));
// skip via tap
console.log('skip',await p.evaluate(()=>{const G=__fh.GM;if(G.phase!=='replay')return 'not in replay';__fh.IN.pr.a=true;__fh.step(1);__fh.IN.pr.a=false;return G.phase}));
// off option
console.log('off',await p.evaluate(()=>{__fh.S.set.rp=0;__fh.start({mode:'s3',tier:2,mates:['erin','june'],bet:0,boost:-1});__fh.auto();const G=__fh.GM;let rp=0,g=0;for(let i=0;i<60*200;i++){__fh.step(1);if(G.phase==='replay')rp++;if(G.phase==='goal')g=1}__fh.S.set.rp=1;return 'goal '+g+' replay steps '+rp+' rec '+G.rec}));
// shootout + drill: no rec
console.log('so/dr rec',await p.evaluate(()=>{__fh.start({mode:'so',tier:2});const a=__fh.GM.rec;return String(a)}));
console.log(errs.join('\n')||'no errors');await b.close()})();
