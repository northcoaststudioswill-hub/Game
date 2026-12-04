const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const ctx=await b.newContext({viewport:{width:844,height:390}});const p=await ctx.newPage();
p.on('pageerror',e=>errs.push('PE '+e.message+' '+(e.stack||'').split('\n')[1]));p.on('console',m=>{if(m.type()==='error')errs.push('CE '+m.text())});
await p.goto(GAME+'');await p.waitForTimeout(600);await p.keyboard.press('Enter');await p.waitForTimeout(400);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.life.games=3});
const run=(id,bot)=>p.evaluate(([id,bot])=>{__fh.start({mode:'dr',drill:id,tier:3});const F=new Function('G','y','IN','i',bot);let i=0;
  while(__fh.SCR==='match'&&i<60*80){const G=__fh.GM,y=G.P[G.you];F(G,y,__fh.IN,i);__fh.step(1);__fh.IN.pr.b=false;__fh.IN.pr.a=false;i++}
  const m=__fh.MENUS[__fh.MENUS.length-1];return{id,secs:Math.round(i/60),scr:__fh.SCR,title:m&&m.title,rows:m&&m.rows.filter(r=>r.t).map(r=>r.t+' '+(r.r||'')).slice(0,7),hc:__fh.S.hc,dr:JSON.stringify(__fh.S.dr)}},[id,bot]);
// bots: tgt = stand at x=60 and shoot (tap b) whenever we have it
console.log(JSON.stringify(await run('tgt',`IN.mx=0;IN.my=0;IN.cur.b=false;if(G.puck.own===y&&i%40===0){IN.pr.b=true}`)));
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop()});
console.log(JSON.stringify(await run('one',`IN.mx=0;IN.my=0;IN.cur.b=G.puck.own!==y;if(i%70===0)IN.pr.a=true;if(G.puck.own===y&&i%30===0)IN.pr.b=true`)));
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop()});
// gate bot: steer to next gate with turbo, then to the net and shoot
console.log(JSON.stringify(await run('gate',`const dr=G.dr,g=dr.gates[dr.gate]||[118,0],dx=g[0]-y.x,dz=g[1]-y.z,l=Math.hypot(dx,dz)||1;IN.mx=dz/l;IN.my=-dx/l;IN.cur.dash=true;IN.cur.b=false;if(dr.gate>=6&&y.x>78&&i%20===0)IN.pr.b=true`)));
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop()});
console.log(JSON.stringify(await run('keep',`IN.cur.dash=false;const a=i/90;IN.mx=Math.cos(a);IN.my=Math.sin(a)`)));
console.log(errs.slice(0,6).join('\n')||'no errors');await b.close()})();
