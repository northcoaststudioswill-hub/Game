const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const p=await (await b.newContext({viewport:{width:844,height:390}})).newPage();p.on('pageerror',e=>errs.push('PE '+e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto(GAME+'');await p.waitForTimeout(600);await p.keyboard.press('Enter');await p.waitForTimeout(300);
console.log(await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.life.games=3;
 const C={},GL={lax:0,off:0,all:0,saves:0,sog:0};const o=startMove;startMove=function(p,k,s){const r=o(p,k,s);if(r)C[k]=(C[k]||0)+1;return r};
 const og=goal;goal=function(t){const pk=__fh.GM.puck;if(__fh.GM.phase==='live'){GL.all++;if(pk.laxS)GL.lax++;else if(pk.offMv)GL.off++}return og(t)};
 const out=[];let secs=0;
 for(let g=0;g<8;g++){__fh.start({mode:g%3===2?'r3':'s3',tier:g%4,mates:['erin','june'],bet:0,boost:-1});__fh.auto();let n=0;while(__fh.SCR==='match'&&n<60*600){__fh.step(1);n++}secs+=n/60;
  const G=__fh.GM;out.push(G.score.join('-')+' '+Math.round(n/60)+'s');GL.sog+=G.P.reduce((a,q)=>a+q.stats.sog,0);GL.saves+=G.G.reduce((a,q)=>a+(q?q.saves:0),0);while(__fh.MENUS.length)__fh.MENUS.pop()}
 return out.join(' | ')+'\nmoves '+JSON.stringify(C)+' per min '+(Object.values(C).reduce((a,b)=>a+b,0)/(secs/60)).toFixed(1)+'\ngoals '+JSON.stringify(GL)+' sv% '+(GL.saves/(GL.saves+GL.all)).toFixed(3)}));
console.log(errs.join('\n')||'no errors');await b.close()})();
