const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
// v0.48 closet: buy toques and skates at the corner store through the menu rows, wear them from the closet, look at them
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];const p=await (await b.newContext({viewport:{width:900,height:560}})).newPage();p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await p.clock.install();await p.goto(GAME);await p.clock.runFor(1500);
const ch=process.argv[2]||'will';
const out=await p.evaluate((ch)=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick(ch);closeAll();enterHub();S.hc=5000;S.rep=99999;
 const o={hat:!!(myCh().look||{}).hat};storeMenu();const M=__fh.MENUS[__fh.MENUS.length-1],rows=()=>typeof M.rows==='function'?M.rows():M.rows;
 o.rows=rows().length;const buy=n=>{const r=rows().find(r=>r.t===n);if(!r)return'missing';if(r.dis)return'dis:'+r.why;r.on();return S.hc};
 o.pom=buy('RED POM TOQUE');o.pom2=buy('RED POM TOQUE');o.gold=buy('GOLD SKATES');o.pole=buy('BARBER POLE TOQUE');closeAll();o.drip=JSON.stringify(S.drip);return o},ch);
await p.clock.runFor(800);
for(const id of['dh2','dh5','dh3']){await p.evaluate(id=>{closeAll();S.drip.hat=id;kitClear();closetMenu()},id);await p.clock.runFor(900);await p.screenshot({path:OUT+'/dr1_'+ch+'_'+id+'.png'})}
// closet cycling through hats with left/right
out.cyc=await p.evaluate(()=>{const M=__fh.MENUS[__fh.MENUS.length-1];const seen=[];for(let i=0;i<4;i++){M.rows().find(r=>r.t==='TOQUE').on(1);seen.push(dripOn('hat').n)}return seen});
// on the ice in a game: the toque stays on
await p.evaluate(()=>{closeAll();S.drip.hat='dh2';kitClear();__fh.start({mode:'s3',tier:0});__fh.step(240)});await p.clock.runFor(1500);await p.screenshot({path:OUT+'/dr1_'+ch+'_game.png'});
console.log(JSON.stringify(out,null,1));console.log(errs.length?errs:'no errors');await b.close()})();
