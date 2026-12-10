const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
// v0.50 lore sweaters: try them on in the store, the trophy-locked ones say what to win, wear one into a real game (arms on the stick IK);
// and the a25-a29 / b25-b29 trophy split on an old save
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];const ctx=await b.newContext({viewport:{width:900,height:560}});
let p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));await p.clock.install();await p.goto(GAME);await p.clock.runFor(1500);
const out={};
out.store=await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');closeAll();enterHub();S.hc=5000;S.rep=99999;storeMenu();const m=__fh.MENUS[__fh.MENUS.length-1],R=m.rows();
 const cup=R.find(r=>r.t==='NORTH COAST CUP'),perch=R.find(r=>r.t==='GOLDEN PERCH');const o={cup:[cup.r,cup.dis,cup.why],perch:perch.r};const hc=S.hc;cup.on&&!cup.dis&&cup.on();o.cupBought=S.hc<hc;
 m.sel=R.indexOf(cup);o.tryCup=tryRow()&&tryRow().n;return o});
await p.clock.runFor(700);await p.screenshot({path:OUT+'/dr7_trycup.png'});
for(const id of['dw2','dw3','dw9']){await p.evaluate(id=>{closeAll();S.drip.sweater=id;S.drip.hat=id==='dw3'?'dh8':'dh0';kitClear();closetMenu()},id);await p.clock.runFor(700);await p.screenshot({path:OUT+'/dr7_'+id+'.png'})}
await p.evaluate(()=>{closeAll();S.drip.sweater='dw4';kitClear();__fh.start({mode:'s3',tier:0});__fh.step(300)});await p.clock.runFor(1500);await p.screenshot({path:OUT+'/dr7_game.png'});
// the old save: a25 set by the bank (jobs 12), drills 3; a27 set by drills (sfwins 0)
out.fix=await p.evaluate(()=>{S.achv=0;S.ach={a25:1,a27:1};S.life={jobs:12,drills:3,sfwins:0,drills2:0};Object.assign(S.life,{});const rr=ACH.find(a=>a.id==='a27');S.life[rr.k]=rr.t;const hc=S.hc;const got=checkAch().map(a=>a.id);
 return{ach:Object.keys(S.ach).sort().join(','),got:got.join(','),paid:S.hc-hc}});
console.log(JSON.stringify(out));console.log(errs.length?errs:'no errors');await b.close()})();
