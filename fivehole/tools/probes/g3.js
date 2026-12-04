const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
// dump positions: every 0.5 s of live play, team 0 attacking with the puck
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await (await b.newContext({viewport:{width:844,height:390}})).newPage();
await p.goto(GAME+'');await p.waitForTimeout(600);await p.keyboard.press('Enter');await p.waitForTimeout(300);
const r=await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');const out={RX,RZ,GX,BLX,snaps:[]};
 for(let k=0;k<2;k++){__fh.start({mode:'s3',tier:2,mates:['erin','june'],bet:0,boost:-1});__fh.auto();const G=__fh.GM;
  for(let i=0;i<60*300&&__fh.SCR==='match'&&G.phase!=='over';i++){__fh.step(1);if(G.phase==='replay')rpEnd();if(G.phase!=='live'||i%30)continue;const o=G.puck.own;
   out.snaps.push({pk:[G.puck.x,G.puck.z],own:o?o.i:-1,P:G.P.filter(q=>!q.goalie).map(q=>[q.i,q.team,q.slot,Math.round(q.x),Math.round(q.z),tdir(q.team)])})}}
 return JSON.stringify(out)});require('fs').writeFileSync(OUT+'/pos.json',r);await b.close()})();
