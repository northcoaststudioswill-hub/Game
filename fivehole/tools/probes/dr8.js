const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
// v0.51 saved looks: save an outfit into LOOK 1, change everything, wear LOOK 1 again; and the hiccup log (a thrown error no longer stops the game)
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];const p=await (await b.newContext({viewport:{width:900,height:560}})).newPage();p.on('pageerror',e=>errs.push(e.message));
await p.clock.install();await p.goto(GAME);await p.clock.runFor(1500);
const out=await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');closeAll();enterHub();S.drip={own:['dw3','dh8','db1','ds8','dw2'],sweater:'dw3',hat:'dh8',boot:'db1',scarf:'ds8'};S.num=77;kitClear();
 closetMenu();const top=()=>__fh.MENUS[__fh.MENUS.length-1],row=n=>(typeof top().rows==='function'?top().rows():top().rows).find(r=>r.t===n);row('LOOKS').on();row('LOOK 1').on();const saved=JSON.stringify(S.looks[0]);
 S.drip.sweater='dw2';S.drip.hat=undefined;S.drip.boot=undefined;S.drip.scarf=undefined;S.num=9;row('LOOK 1').on();const sub=top().title;row('WEAR IT').on();
 return{saved,sub,now:[S.drip.sweater,S.drip.hat,S.drip.boot,S.drip.scarf,S.num].join(','),name:lookName(S.looks[0]),menus:__fh.MENUS.map(m=>m.title).join('>')}});
await p.clock.runFor(600);await p.screenshot({path:OUT+'/dr8.png'});
// the loop survives a throw: break a draw function for one second, then put it back
out.hic=await p.evaluate(async()=>{closeAll();const t0=time;const orig=window.drawHub;window.drawHub=()=>{throw new Error('probe: broken draw')};return t0});
await p.clock.runFor(1000);out.hic2=await p.evaluate(()=>({errs:S.errs.map(e=>e.m+' x'+e.n),scr:SCR}));await p.evaluate(()=>{location.reload()});
console.log(JSON.stringify(out));console.log(errs.length?errs:'no errors');await b.close()})();
