// v0.42 the Pond Classic: enter, the bracket, the real game vs the right team, results through to the title; a loss; walking out; pictures
const {chromium}=require('playwright');const P=require('path');const GAME='file://'+P.resolve(__dirname,'../../index.html'),OUT=P.resolve(__dirname,'out');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:960,height:540}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(GAME);await p.waitForTimeout(900);const R={};
R.enter=await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.set.gfx=1;S.hc=1000;S.pc=null;enterHub();
 const hc0=S.hc;classicMenu();const rows=MENUS[MENUS.length-1].rows();rows[0].on();const pm=MENUS[MENUS.length-1];pm.on(['erin','june']);
 const P=S.pc;return{paid:hc0-S.hc,teams:P.T.map(t=>t.s+'['+t.ids.join(',')+']'),dupes:new Set(P.T.flatMap(t=>t.ids)).size!==P.T.length*3,bracket:P.R[0].join(',')}});
await p.waitForTimeout(500);await p.screenshot({path:OUT+'/pc1_menu.png'});
// the real game
R.game=await p.evaluate(()=>{pcPlay();const G=GM,o=pcOpp(S.pc);return{mode:G.cfg.mode,pc:G.cfg.pc,tier:G.tier.n,names:G.names,them:G.P.filter(q=>q.team===1).map(q=>q.ch.id),want:S.pc.T[o].ids,live:S.pc.live}});
await p.waitForTimeout(2500);await p.screenshot({path:OUT+'/pc1_game.png'});
// results: fake the score and finish through pcResult, three wins
R.run=await p.evaluate(()=>{const out=[];for(let r=0;r<3;r++){const L=[];S.pc.live=1;const hc=pcResult({pc:r},true,{score:[5,2]},L);out.push({r,hc,line:L[0]&&L[0][0],next:S.pc.r,done:S.pc.done,left:S.pc.R[S.pc.r]&&S.pc.R[S.pc.r].length})}
 return{out,res:S.pc.res.map(x=>x.length),life:S.life.classics}});
R.menuDone=await p.evaluate(()=>{closeAll();classicMenu();return MENUS[MENUS.length-1].rows()[0].t});
// a loss in the quarters: the rest play out
R.loss=await p.evaluate(()=>{S.pc=pcNew(['erin','june']);S.pc.live=1;const L=[];pcResult({pc:0},false,{score:[3,5]},L);const P=S.pc;return{out:P.out,done:P.done,rounds:P.res.map(x=>x.length),champ:P.T[P.res[2][0].w].s,line:L[0][0]}});
// walking out
R.walk=await p.evaluate(()=>{S.pc=pcNew(['erin','june']);pcPlay();enterHub();const P=S.pc;return{out:P.out,done:P.done,live:P.live}});
// the board on the bank
await p.evaluate(()=>{S.pc=null;closeAll();goSpot('classic');GM.cam.yaw=0});await p.waitForTimeout(1500);await p.screenshot({path:OUT+'/pc1_board.png'});
R.spot=await p.evaluate(()=>{const s=spotNear(GM.P[0]);return s&&s.id});
console.log(JSON.stringify(R,null,1));console.log(errs.join('\n')||'no errors');await b.close()})();
