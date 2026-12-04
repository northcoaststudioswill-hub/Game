/* Solid set dressing: on every stage that has some, two CPUs fight for 40 seconds and nobody may end a frame inside a prop.
   Then a fighter is walked straight at City Hall's planter and must never overlap it (it slides round). */
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:320,height:180}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(800);
const res=await p.evaluate(()=>{const L=__lb,out=[];window.__hold=1;L.SET.hazard=0;L.SET.replay=0;
 for(const s of L.STG){const P=buildStage(s.id).props;if(!P.length)continue;L.fight('marcus','brick',s.id,{cpu0:4,lvl:4,skip:1});let bad=0,n=0;
  for(;n<60*40&&L.G.scr==='fight';n++){L.step(1/60,1);for(const f of L.FT.f){if(f.st==='out'||f.st==='thrown'||f.y>1)continue;const r=RAD*f.sc*.85;
    for(const q of P)if(f.y<q[4]&&Math.abs(f.x-q[0])<q[2]+r-1.5&&Math.abs(f.z-q[1])<q[3]+r-1.5)bad++}}
  out.push(s.id+': '+P.length+' props, '+n+' frames, frames inside a prop: '+bad)}
 L.fight('marcus','brick','hall',{cpu0:0,skip:1});const f=L.FT.f[0],o=L.FT.f[1];f.ctl={type:'script',fn:()=>Object.assign(NOIN(),{wx:0,wz:1})};o.ctl={type:'script',fn:()=>NOIN()};f.x=-54;f.z=20;o.x=-54;o.z=-56;
 const q=buildStage('hall').props.find(q=>Math.abs(q[0]+54)<2&&Math.abs(q[1]-54)<2);let ins=0;
 for(let i=0;i<240;i++){L.step(1/60,1);if(Math.abs(f.x-q[0])<q[2]+2&&Math.abs(f.z-q[1])<q[3]+2)ins++}out.push('walked at the planter (x -54, z 54): frames overlapping it '+ins+', ended at x '+f.x.toFixed(1)+' z '+f.z.toFixed(1)+' (slid round it)');return out});
console.log(res.join('\n'));console.log('ERR',errs.join('\n'));await b.close()})();
