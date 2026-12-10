const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
// v0.49 Edric's deal: 30% off one thing a day, the same thing all day, SOLD once bought, a new one the next day; survives a reload
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];const ctx=await b.newContext({viewport:{width:900,height:560}});
let p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));await p.clock.install();await p.goto(GAME);await p.clock.runFor(1500);
const out={};
out.a=await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');closeAll();enterHub();S.hc=3000;S.rep=99999;storeMenu();const m=__fh.MENUS[__fh.MENUS.length-1],R=m.rows(),i=R.findIndex(r=>/^DEAL/.test(r.t)),r=R[i];
 const id=S.deal.id,it=CRIB.find(c=>c.id===id)||DRIPX[id],full=R.find(q=>q.t===it.n);const o={deal:r.t,r:r.r,full:full.r,want:Math.round(price(it)*.7)};const hc=S.hc;r.on();o.paid=hc-S.hc;
 const R2=m.rows(),r2=R2.find(q=>/^DEAL/.test(q.t));o.after={r:r2.r,dis:r2.dis};closeAll();storeMenu();o.again=__fh.MENUS[__fh.MENUS.length-1].rows().find(q=>/^DEAL/.test(q.t)).r;closeAll();save();return o});
p=await ctx.newPage();await p.clock.install();await p.goto(GAME);await p.clock.runFor(1500);
out.b=await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();const o={kept:S.deal&&S.deal.id};S.deal.k=1;closeAll();enterHub();storeMenu();const r=__fh.MENUS[__fh.MENUS.length-1].rows().find(q=>/^DEAL/.test(q.t));o.next=S.deal.id;o.row=r.t+' '+r.r;
 const it=CRIB.find(c=>c.id===S.deal.id),own=it?cribHas(S.deal.id):dripOwned(S.deal.id);o.nextOwned=own;return o});
await p.clock.runFor(600);await p.screenshot({path:OUT+'/dr6.png'});
console.log(JSON.stringify(out));console.log(errs.length?errs:'no errors');await b.close()})();
