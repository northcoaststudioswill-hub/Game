/* Balance data: every fighter plays N matches against random opponents, CPU against CPU at the same level,
   on The Hearth (walls all round, so no ring outs) and then on a spread of arenas. Prints a table. Fixes nothing.
   node test/balance.js [matchesPerFighter=40] [level=4] */
const {chromium}=require('playwright');const path=require('path');const fs=require('fs');
const N=+process.argv[2]||40,LV=+process.argv[3]||4;
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:320,height:180}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(800);
const ids=await p.evaluate(()=>__lb.CH.map(c=>c.id));
const S={};for(const id of ids)S[id]={w:0,l:0,d:0,rw:0,rl:0,dealt:0,taken:0,t:0,ro:0,rod:0,sup:0,walled:[0,0],open:[0,0],vs:{}};
/* a schedule where everyone plays N matches: N/2 rounds of a shuffled pairing, sides alternated */
const sched=[];let seed=12345;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
for(let r=0;r<N;r++){const L=ids.slice();for(let i=L.length-1;i>0;i--){const j=(rnd()*(i+1))|0;[L[i],L[j]]=[L[j],L[i]]}for(let i=0;i<L.length;i+=2)sched.push([L[i],L[i+1],r%2?'hearth':null])}
for(let k=0;k<sched.length;k+=30){const chunk=sched.slice(k,k+30);
 const out=await p.evaluate(([chunk,LV,k])=>{const L=__lb,res=[];window.__hold=1;L.SET.rounds=2;L.SET.timer=60;L.SET.hazard=0;L.SET.replay=0;
  chunk.forEach((m,i)=>{const st=m[2]||L.STG[(k+i)%L.STG.length].id;L.fight(m[0],m[1],st,{cpu0:LV,lvl:LV,skip:1});let n=0,last='',ro=[0,0],sup=[0,0],dm=[0,0],hp=[L.FT.f[0].hp,L.FT.f[1].hp],ps=['',''];
   while(L.G.scr==='fight'&&n<60*300){L.step(1/60,1);n++;const F=L.FT.f;for(let j=0;j<2;j++){const d=hp[j]-F[j].hp;if(d>0)dm[1-j]+=d;hp[j]=F[j].hp;if(F[j].st==='super'&&ps[j]!=='super')sup[j]++;ps[j]=F[j].st}
    const ph=L.FT.phase;if(ph==='ko'&&last!=='ko'){const w=L.FT.winner;if(w>=0&&F[1-w].st==='out')ro[w]++}last=ph}
   res.push({a:m[0],b:m[1],st,wins:L.FT.f.map(f=>f.wins),t:n/60,ro,sup,dm,stuck:L.G.scr==='fight'})});return res},[chunk,LV,k]);
 for(const r of out){const A=S[r.a],B=S[r.b],walled=r.st==='hearth'||r.st==='garden'||r.st==='prison'||r.st==='data'||r.st==='studio'||r.st==='dogpark';
  const aw=r.wins[0]>r.wins[1],bw=r.wins[1]>r.wins[0];
  for(const[X,Y,me,xw,yw]of[[A,B,0,aw,bw],[B,A,1,bw,aw]]){X.rw+=r.wins[me];X.rl+=r.wins[1-me];X.dealt+=r.dm[me];X.taken+=r.dm[1-me];X.t+=r.t;X.ro+=r.ro[me];X.rod+=r.ro[1-me];X.sup+=r.sup[me];
   if(xw)X.w++;else if(yw)X.l++;else X.d++;const W=walled?X.walled:X.open;W[1]++;if(xw)W[0]++}
  if(r.stuck)errs.push('STUCK '+r.a+' v '+r.b+' @'+r.st)}
 process.stderr.write('.')}
const info=await p.evaluate(()=>__lb.CH.map(c=>({id:c.id,n:c.n,pow:c.pow,spd:c.spd,hp:c.hp,cls:Object.keys(WCLS).find(k=>WCLS[k]===c.W),sc:FM[c.id].s})));
const rows=info.map(c=>{const s=S[c.id],g=s.w+s.l+s.d,rg=s.rw+s.rl;return Object.assign(c,{g,win:s.w/g,rwin:s.rw/rg,dealt:s.dealt/rg,taken:s.taken/rg,len:s.t/g,ro:s.ro/rg,rod:s.rod/rg,sup:s.sup/g,wwin:s.walled[1]?s.walled[0]/s.walled[1]:0,owin:s.open[1]?s.open[0]/s.open[1]:0,wn:s.walled[1],on:s.open[1]})}).sort((a,b)=>b.win-a.win);
const pc=v=>(v*100).toFixed(0).padStart(3)+'%',f1=v=>v.toFixed(1).padStart(5);
let md='| # | Fighter | Win | Rounds | Walled | Open | Dmg dealt / round | Dmg taken / round | Ring outs for / against (per round) | Supers / match | Match length | pow | spd | hp | weapon | size |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|\n';
rows.forEach((r,i)=>{md+=`| ${i+1} | ${r.n} | ${pc(r.win)} | ${pc(r.rwin)} | ${pc(r.wwin)} | ${pc(r.owin)} | ${f1(r.dealt)} | ${f1(r.taken)} | ${r.ro.toFixed(2)} / ${r.rod.toFixed(2)} | ${r.sup.toFixed(1)} | ${r.len.toFixed(0)}s | ${r.pow} | ${r.spd} | ${r.hp} | ${r.cls} | ${r.sc} |\n`});
fs.writeFileSync(path.resolve(__dirname,'../balance.json'),JSON.stringify({N,LV,matches:sched.length,rows},null,1));
console.log('\n'+md);console.log('matches',sched.length,'ERR',errs.join('\n'));await b.close()})();
