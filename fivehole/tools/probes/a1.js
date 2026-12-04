const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');const url=process.argv[2]||GAME+'';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const p=await (await b.newContext({viewport:{width:844,height:390}})).newPage();p.on('pageerror',e=>errs.push('PE '+e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto(url);await p.waitForTimeout(600);await p.keyboard.press('Enter');await p.waitForTimeout(300);
const r=await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');const K={snap:0,wrist:0,slap:0,wind:0},st={gf:0,ga:0,sog:0,dg:0,shS:0,shN:0,poke:0,steal:0};
 const o=shoot;window.shoot=function(q,pw){if(q.human===null&&GM.puck.own===q){const I=q.in;K[I.wrist?'snap':I.roll?'wrist':I.slap?'slap':'wind']++}return o.apply(this,arguments)};
 for(let k=0;k<6;k++){__fh.start({mode:'s3',tier:3,mates:['erin','june'],bet:0,boost:-1});__fh.auto();const G=__fh.GM;const was={};
  for(let i=0;i<60*400&&__fh.SCR==='match'&&G.phase!=='over';i++){__fh.step(1);if(G.phase==='replay')rpEnd();
   for(const q of G.P){if(q.dgT>0&&!was[q.id])st.dg++;was[q.id]=q.dgT>0;if(G.puck.own===q){st.shS+=Math.abs(q.sh||0);st.shN++}}}
  st.gf+=G.score[0];st.ga+=G.score[1];while(__fh.MENUS.length)__fh.MENUS.pop()}
 st.shAvg=(st.shS/Math.max(1,st.shN)).toFixed(2);delete st.shS;return JSON.stringify({K,st})});console.log(r);
console.log(errs.join('\n')||'no errors');await b.close()})();
