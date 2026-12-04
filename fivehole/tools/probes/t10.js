const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:844,height:390}});const errs=[];
p.on('pageerror',e=>errs.push('PE '+e.message+'\n'+(e.stack||'').split('\n').slice(0,5).join('\n')));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});
await p.goto(GAME+'');await p.waitForTimeout(600);
const key=async(k,ms)=>{await p.keyboard.down(k);await p.waitForTimeout(ms||60);await p.keyboard.up(k);await p.waitForTimeout(140)};
const st=async l=>console.log(l,await p.evaluate(()=>JSON.stringify(__fh.state())));
await key('Enter');await key('Enter');await key('Enter');await st('first');await p.screenshot({path:'l_first.png'});
await key('KeyK');await st('run one');await p.waitForTimeout(5200);await p.screenshot({path:'l_hint.png'});
// finish quickly
await p.evaluate(()=>{__fh.auto();const G=__fh.GM;G.P[0].stats.g=3;G.P[0].stats.a=1;G.score=[5,0];G.phase='goal';G.pt=2.8});await p.waitForTimeout(5000);await st('res');await p.screenshot({path:'l_res.png'});
console.log(await p.evaluate(()=>__fh.MENUS[0].rows.filter(r=>!r.sep).map(r=>r.t+' | '+(r.r||'')).join('\n')));
// back to pond, walk-through setup+draft
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();HUBD='s3';__fh.hub();setupMenu('s3')});await p.waitForTimeout(300);await p.screenshot({path:'l_setup.png'});
await key('KeyD');await key('KeyS');await key('KeyS');await key('KeyD');await key('KeyD');await key('KeyS');await key('KeyS');await key('KeyK');await st('draft1');await p.waitForTimeout(250);await p.screenshot({path:'l_draft.png'});
await key('KeyK');await st('draft2');await p.waitForTimeout(200);await p.screenshot({path:'l_draft2.png'});await key('KeyL');await st('game');
console.log(await p.evaluate(()=>JSON.stringify({ai:__fh.GM.ai,pay:__fh.GM.pay,names:__fh.GM.names,bet:__fh.GM.cfg.bet,teams:__fh.GM.P.map(p=>p.team+':'+p.name)})));
await p.evaluate(()=>{__fh.auto();let n=0;while(__fh.SCR==='match'&&n<60*900){__fh.step(1);n++}});await st('res2');
console.log(await p.evaluate(()=>__fh.MENUS[0].rows.filter(r=>!r.sep).map(r=>r.t+' | '+(r.r||'')).join('\n')));
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.hub()});await p.waitForTimeout(400);await p.screenshot({path:'l_hub.png'});
console.log(await p.evaluate(()=>JSON.stringify([__fh.GM.P[0].x|0,__fh.GM.P[0].z|0,dayEv().n])));
// title w/ save
await p.reload();await p.waitForTimeout(700);await key('Enter');await st('title');await p.screenshot({path:'l_title.png'});
console.log(errs.slice(0,8).join('\n'));await b.close()})();
