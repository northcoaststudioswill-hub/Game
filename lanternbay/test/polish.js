/* polish on the new modes: node test/polish.js [outdir] */
const {chromium}=require('playwright');const path=require('path');
const out=process.argv[2]||'/tmp/lb-polish';require('fs').mkdirSync(out,{recursive:true});
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:960,height:540}});
const errs=[];p.on('pageerror',e=>errs.push(e.message+'\n'+(e.stack||'').split('\n').slice(0,3).join('\n')));
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(1200);
const shot=async n=>{await p.evaluate(()=>{window.__hold=0});await p.waitForTimeout(250);await p.evaluate(()=>{window.__hold=1});await p.waitForTimeout(150);await p.screenshot({path:out+'/'+n+'.png'})};
/* time attack twice: splits, then deltas against the first */
const ta=async()=>p.evaluate(()=>{window.__hold=1;const L=__lb,G=L.G;G.mode='ta';G.p[0]={dev:L.DEV.kb1,ch:L.CHX.erin,cur:0};G.p[1]={dev:null,ch:null,cur:0};taStart();let tries=0;
 while(!G.ta.done&&tries<12){tries++;startMatch();const[a,b]=L.FT.f;a.ctl={type:'cpu',lvl:5};b.ctl.lvl=1;b.hp=b.red=5;L.FT.pt=9;L.step(1/60,2);let n=0;while(G.scr!=='result'&&n<60*120){L.step(1/30,1);n++}if(G.win===0&&!G.ta.done)taNext()}
 G.t=2;G.res=0;return{cum:G.ta.cum.map(x=>+x.toFixed(2)),prev:G.ta.prevSplit,saved:L.SET.taSplit&&L.SET.taSplit.erin,best:G.ta.best}});
const t1=await ta();console.log('  ta1',JSON.stringify(t1));ok(t1.cum.length===6&&t1.saved&&t1.saved.length===6,'Time Attack keeps six splits, saved with the best run');
const t2=await ta();console.log('  ta2',JSON.stringify(t2));ok(t2.prev&&t2.prev.length===6,'the next run compares against the saved splits');await shot('ta_splits');
/* survival: three wins, then a loss: the beaten row */
const s=await p.evaluate(()=>{window.__hold=1;const L=__lb,G=L.G;G.mode='surv';G.p[0]={dev:L.DEV.kb1,ch:L.CHX.marcus,cur:0};G.p[1]={dev:null,ch:null,cur:0};svStart();
 for(let k=0;k<4;k++){startMatch();const[a,b]=L.FT.f;if(k<3){a.ctl={type:'cpu',lvl:5};b.ctl.lvl=1;b.hp=b.red=5}else{a.ctl={type:'dummy',mode:0};a.hp=a.red=1}L.FT.pt=9;L.step(1/60,2);let n=0;while(G.scr!=='result'&&n<60*120){L.step(1/30,1);n++}if(G.win===0)svNext();else break}
 G.t=2;G.res=0;return{beat:G.sv.beat,lost:G.sv.lost}});console.log('  surv',JSON.stringify(s));ok(s.lost&&s.beat&&s.beat.length===3,'Survival lists the three it beat');await shot('surv_beaten');
/* the vs screen in survival */
await p.evaluate(()=>{const G=__lb.G;svStart()});await shot('surv_vs');
/* pay-per-limb: the desk calls it, the tally counts, the belt is recorded */
const q=await p.evaluate(()=>{window.__hold=1;const L=__lb,G=L.G;G.mode='party';G.pty={score:[0,0],goal:5,n:0,last:[],list:PPLG,skin:SKIN_PPL};partyStart();const g=PPLG[0];G.pty.game=g;
 G.p[0]={dev:L.DEV.kb1,ch:L.CHX.brick,cur:0};G.p[1]={dev:null,ch:L.CHX.vern,cur:0};G.stage='chop';startMatch();L.FT.f[0].ctl={type:'cpu',lvl:5};L.FT.f[1].ctl.lvl=2;L.FT.pt=9;L.step(1/60,2);
 let n=0,comm=null;while(L.FT.phase==='fight'&&n<30*90){L.step(1/30,1);n++;if(L.FT.comm&&!comm){comm=L.FT.comm.d.join(': ');break}}return{comm,limbs:G.pty.limbs}});
console.log('  ppl',JSON.stringify(q));ok(q.comm&&q.limbs[0]+q.limbs[1]>0,'a limb comes off on the block: the desk calls it and the tally counts it');
await p.evaluate(()=>{__lb.step(1/60,4)});await shot('ppl_desk');
const e=await p.evaluate(()=>{const L=__lb,G=L.G;let n=0;while(L.FT.phase!=='done'&&n<30*90){L.step(1/30,1);n++}G.pty.score=[4,0];const w=L.FT.winner;G.matchEnd(0);G.t=2;return{scr:G.scr,done:G.pty.done,belts:L.SET.pplBelts,tally:G.pty.limbs}});
console.log('  belt',JSON.stringify(e));ok(e.done&&e.belts===1,'winning the card counts a Cleaver Belt');await shot('ppl_score');
await p.evaluate(()=>{__lb.go('rec')});await shot('records');
/* the KO replay keeps the limbs moving */
const r=await p.evaluate(()=>{window.__hold=1;const L=__lb;L.SET.limbs=1;L.SET.replay=1;L.fight('marcus','brick','chop',{mode:'cpu',cpu0:5,lvl:1,skip:1});let n=0;while(L.FT.phase!=='replay'&&L.FT.phase!=='done'&&n<30*120){L.step(1/30,1);n++}
 const fr=L.FT.rec||[],withL=fr.filter(f=>f.lim&&f.lim.length).length;let k=0;while(L.FT.phase==='replay'&&L.FT.rp<fr.length*.6&&k<400){L.step(1/30,1);k++}return{phase:L.FT.phase,frames:fr.length,withL,flying:L.FT.lim.length}});
console.log('  replay',JSON.stringify(r));ok(r.phase==='replay'&&r.withL>0,'the replay frames carry where the limbs were');await shot('replay');
await p.evaluate(()=>{__lb.SET.limbs=0});
ok(!errs.length,'no page errors'+(errs.length?'\n'+errs.slice(0,3).join('\n---\n'):''));
await b.close();process.exit(fails?1:0)})();
