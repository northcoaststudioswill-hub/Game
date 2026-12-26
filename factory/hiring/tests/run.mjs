import fs from 'fs';import path from 'path';
const H=path.resolve(import.meta.dirname,'..');const ros=JSON.parse(fs.readFileSync(H+'/roster.json'));
const T={
async combat(m){const c=[];const mk=()=>m.createFighter();const near=(a,b,e=.6)=>Math.abs(a-b)<=e;
 let f=mk();c.push(['starts 100 idle',f.stamina===100&&f.state==='idle']);
 f.press('attack');f.tick(0);f.tick(.01);c.push(['attack costs 25',near(f.stamina,75)&&f.state==='attack']);
 f=mk();f.press('roll');f.tick(.02);let a=f.isInvulnerable();f.tick(.1);let b=f.isInvulnerable();f.tick(.3);let d=f.isInvulnerable();c.push(['iframe window',!a&&b&&!d]);
 f=mk();f.press('attack');f.tick(.4);f.press('roll');f.tick(.15);c.push(['buffer fires',f.state==='roll']);
 f=mk();f.press('attack');f.tick(.1);f.press('roll');f.tick(.45);c.push(['stale buffer dropped',f.state==='idle']);
 f=mk();f.press('attack');f.tick(.3);f.press('attack');f.press('roll');f.tick(.25);c.push(['latest press wins',f.state==='roll']);
 f=mk();for(let i=0;i<4;i++){f.press('attack');f.tick(.5)}f.tick(0);const s0=f.stamina;f.press('attack');f.tick(.05);c.push(['no action at 0',near(s0,0,3.1)&&(s0>0||f.state==='idle')]);
 f=mk();f.press('attack');f.tick(3);c.push(['regen',near(f.stamina,100)]);
 f=mk();f.press('attack');f.tick(1.1);c.push(['regen delay (75+15)',near(f.stamina,90,1)]);
 const run=n=>{const f=mk();f.press('attack');f.tick(.01);f.tick(.39);f.press('roll');for(let i=0;i<n;i++)f.tick(1.3/n);return f.stamina};
 c.push(['tick-size independent',near(run(1),run(130),.2)&&near(run(1),run(7),.2)]);return c},
async net(m){const c=[];const g=m.mergeWorld;const K=v=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,K(v[k])])):Array.isArray(v)?v.map(K):v;const J=x=>{const e=x?.entities||{};return JSON.stringify(Object.keys(e).sort().map(k=>[k,K(e[k])]))};
 let r=1;const R=()=>(r=(r*16807)%2147483647)/2147483647;const W=()=>{const e={};for(let i=0;i<12;i++)if(R()<.7){const o={v:R()*4|0,by:'abc'[R()*3|0]};if(R()<.25)o.deleted=true;else o.data={n:R()*3|0,l:[R()*2|0]};e['e'+i]=o}return{entities:e}};
 let co=1,as=1,id=1;for(let i=0;i<400;i++){const a=W(),b=W(),d=W();const s=JSON.stringify([a,b,d]);if(J(g(a,b))!==J(g(b,a)))co=0;if(J(g(g(a,b),d))!==J(g(a,g(b,d))))as=0;if(J(g(a,a))!==J(a))id=0;if(s!==JSON.stringify([a,b,d]))id=0}
 c.push(['commutative',!!co],['associative',!!as],['idempotent, no mutation',!!id]);
 let z=g({entities:{x:{v:2,by:'a',deleted:true}}},{entities:{x:{v:1,by:'b',data:1}}});c.push(['tombstone wins',z.entities.x?.deleted===true]);
 let ok=1;for(const bad of [null,undefined,{},{entities:null},{entities:{q:null}},{entities:{q:5}}])try{const o=g(bad,{entities:{k:{v:1,by:'a',data:1}}});if(!o.entities.k)ok=0}catch{ok=0}c.push(['malformed input',!!ok]);
 g(JSON.parse('{"entities":{"__proto__":{"v":9,"by":"z","data":{"polluted":1}}}}'),{entities:{}});c.push(['no proto pollution',({}).polluted===undefined&&({}).v===undefined]);
 const big=k=>{const e={};for(let i=0;i<20000;i++)e['i'+i]={v:(i*k)%7,by:'ab'[i%2],data:{i}};return{entities:e}};const A=big(3),B=big(5);g(A,B);const t=performance.now();g(A,B);const ms=performance.now()-t;c.push([`20k <100ms (${ms.toFixed(0)}ms)`,ms<100]);return c},
async world(m){const c=[];const g=m.generate;let det=1,reach=1,far=1,walk=1,bio=1,shr=1,loops=0,wk=[];
 const seeds=[1,2,3,42,999,123456,7,88];const seen=new Set();for(const s of seeds){const N=64;const a=g(s,N);if(JSON.stringify(a)!==JSON.stringify(g(s,N)))det=0;seen.add(Array.from(a.tiles).join(''));
 const t=a.tiles,q=[a.spawn.y*N+a.spawn.x],D=new Int32Array(N*N).fill(-1);if(!(t[q[0]]>0))reach=0;D[q[0]]=0;for(let i=0;i<q.length;i++){const p=q[i],x=p%N,y=p/N|0;for(const[u,v]of[[x+1,y],[x-1,y],[x,y+1],[x,y-1]])if(u>=0&&v>=0&&u<N&&v<N&&t[v*N+u]>0&&D[v*N+u]<0){D[v*N+u]=D[p]+1;q.push(v*N+u)}}
 const at=o=>D[o.y*N+o.x];if(at(a.boss)<0)reach=0;if(at(a.boss)<N/2)far=0;if(!(a.shrines?.length>=3)||a.shrines.some(o=>at(o)<0))shr=0;const w=Array.from(t).filter(v=>v>0).length/t.length;wk.push(w);if(w<.35||w>.85)walk=0;if(new Set(Array.from(t).filter(v=>v>0)).size<3)bio=0}
 const t0=performance.now();g(5,128);const ms=performance.now()-t0;c.push(['deterministic',!!det],['varies by seed',seen.size===seeds.length],['boss reachable',!!reach],['boss far',!!far],['3+ shrines reachable',!!shr],[`walkable 35-85% (${Math.min(...wk).toFixed(2)}-${Math.max(...wk).toFixed(2)})`,!!walk],['3+ biomes',!!bio],[`<300ms (${ms.toFixed(0)}ms)`,ms<300]);return c},
async ai(m){const c=[];const run=(seed,hp,d,dt,T,heal)=>{const b=m.createBoss(seed);b.hp=hp;const o=[];for(let t=0;t<T;t+=dt){const r=b.tick(dt,{dist:typeof d==='function'?d(t):d,playerHealing:!!heal});o.push([r.state,r.attack,b.phase])}return o};
 const seg=(o,dt)=>{const s=[];for(const[st,a]of o){const l=s[s.length-1];if(l&&l.st===st&&l.a===a)l.t+=dt;else s.push({st,a,t:dt})}return s};
 const chk=(o,dt,rec)=>{const s=seg(o,dt);let tele=1,re=1,rep=1,hist=[];for(let i=0;i<s.length-1;i++){if(s[i].st==='active'&&s[i-1]?.st!=='active'){let j=i-1,t=0;while(j>=0&&s[j].st==='telegraph'){t+=s[j].t;j--}if(t<.4-dt*1.01)tele=0;hist.push(s[i].a)}if(s[i].st==='recover'&&s[i-1]?.st!=='recover'&&s[i].t<rec-dt*1.01)re=0;if(s[i].st==='active'&&!['active','recover'].includes(s[i+1].st))re=0}
 for(let i=2;i<hist.length;i++)if(hist[i]===hist[i-1]&&hist[i]===hist[i-2])rep=0;return{tele,re,rep,hist}};
 const p1=run(4,1000,3,1/60,120),r1=chk(p1,1/60,.8),p2=run(4,400,t=>t%6<3?3:12,1/60,120),r2=chk(p2,1/60,.5);const p1f=chk(run(9,1000,t=>t%8<4?3:14,1/60,120),1/60,.8);
 c.push(['attacks happen',r1.hist.length>10&&r2.hist.length>10],['telegraph >=0.4s',!!(r1.tele&&r2.tele&&p1f.tele)],['punish window',!!(r1.re&&r2.re&&p1f.re)],['never 3 in a row',!!(r1.rep&&r2.rep&&p1f.rep)]);
 const s1=new Set([...r1.hist,...p1f.hist]),s2=new Set(r2.hist);c.push([`3+ attacks p1 (${s1.size})`,s1.size>=3],['2+ new in p2',[...s2].filter(x=>!s1.has(x)).length>=2],['phase flips at 500',p2[5][2]===2&&p1[50][2]===1]);
 const near=new Set(chk(run(2,1000,2,1/60,90),1/60,.8).hist),fa=chk(run(2,1000,14,1/60,90),1/60,.8).hist;c.push(['far behaviour differs',fa.length>0&&fa.filter(x=>!near.has(x)).length>0]);
 c.push(['deterministic, seeds differ',JSON.stringify(run(5,1000,3,.05,40))===JSON.stringify(run(5,1000,3,.05,40))&&JSON.stringify(run(5,1000,3,.05,60))!==JSON.stringify(run(6,1000,3,.05,60))]);return c},
async survival(m){const c=[];const s=m.simulateOffline;const B=()=>({stock:10,upkeepPerHour:3,structures:[{id:'f',hp:20,decayPerHour:4,supportedBy:[]},{id:'w',hp:100,decayPerHour:1,supportedBy:['f']},{id:'r',hp:100,decayPerHour:1,supportedBy:['w','p']},{id:'p',hp:60,decayPerHour:5,supportedBy:[]},{id:'x',hp:50,decayPerHour:2,supportedBy:['y']},{id:'y',hp:50,decayPerHour:3,supportedBy:['x']}]});
 const N=b=>JSON.stringify({s:+b.stock.toFixed(6),q:b.structures.map(x=>[x.id,+x.hp.toFixed(6)]).sort()});const b=B(),k=JSON.stringify(b);let r=s(b,2);c.push(['pure',JSON.stringify(b)===k],['stock drains, no decay',Math.abs(r.stock-4)<1e-9&&r.structures.length===6&&r.structures[0].hp===20]);
 r=s(B(),5);const f=r.structures.find(x=>x.id==='f');c.push(['decay begins exactly',Math.abs(f.hp-(20-4*(5-10/3)))<1e-6]);
 r=s(B(),9);c.push(['collapse chain',!r.structures.some(x=>x.id==='f'||x.id==='w')&&r.structures.some(x=>x.id==='r')&&r.log.some(l=>l.id==='w'&&l.cause==='collapse'&&Math.abs(l.t-(10/3+5))<1e-6)]);
 let ok=1;for(const[p,q]of[[4,6],[1.37,20],[8.2,.5],[3.3333,30],[12,3]])if(N(s(s(B(),p),q))!==N(s(B(),p+q)))ok=0;c.push(['4h+6h == 10h exactly',!!ok]);
 r=s(B(),500);c.push(['everything ends',r.structures.length===0],['zero hours is identity',N(s(B(),0))===N({...B()})]);r=s({stock:5,upkeepPerHour:0,structures:B().structures},100);c.push(['no upkeep, no decay',r.stock===5&&r.structures.length===6]);return c},
async audio(m){const c=[];const sr=22050,L={hit:[.1,.6],rest:[1,4],death:[2,6],ambient:[4,10]};let len=1,nan=1,pk=1,end=1,dc=1,det=1,loop=1;const Z=[];for(const n in L){const b=m.renderCue(n,sr);const s=b.length/sr;if(s<L[n][0]-.01||s>L[n][1]+.01)len=0;let p=0,sum=0,zc=0;for(let i=0;i<b.length;i++){if(!Number.isFinite(b[i]))nan=0;p=Math.max(p,Math.abs(b[i]));sum+=b[i];if(i&&(b[i]>=0)!==(b[i-1]>=0))zc++}if(p<.2||p>1)pk=0;if(Math.abs(sum/b.length)>.02)dc=0;if(n!=='ambient'){let e=0;for(let i=b.length-200;i<b.length;i++)e=Math.max(e,Math.abs(b[i]));if(e>.03)end=0}else{let md=0;for(let i=1;i<b.length;i++)md=Math.max(md,Math.abs(b[i]-b[i-1]));if(Math.abs(b[0]-b[b.length-1])>md*1.2+.005)loop=0}const b2=m.renderCue(n,sr);for(let i=0;i<b.length;i+=97)if(b[i]!==b2[i])det=0;Z.push(zc/s)}
 Z.sort((a,b)=>a-b);c.push(['lengths',!!len],['no NaN',!!nan],['peak in range',!!pk],['silent ending',!!end],['no DC',!!dc],['deterministic',!!det],['loop seam',!!loop],['cues distinct',Z.every((z,i)=>!i||z>Z[i-1]*1.08)]);return c}};
const out=[];for(const r of ros){const f=`${H}/samples/${r.slug}.mjs`;if(!T[r.discipline])continue;let res;try{res=await Promise.race([import(f).then(m=>T[r.discipline](m)),new Promise((_,j)=>setTimeout(()=>j(Error('timeout')),20000))])}catch(e){res=[['ran without crashing: '+String(e.message).slice(0,80),false]]}
const p=res.filter(x=>x[1]).length;out.push({...r,pass:p,total:res.length,checks:res,lines:fs.existsSync(f)?fs.readFileSync(f,'utf8').split('\n').length:0});console.log(`${r.no} ${r.name.padEnd(18)} ${r.discipline.padEnd(9)} ${p}/${res.length} ${res.filter(x=>!x[1]).map(x=>x[0]).join(' | ')}`)}
fs.writeFileSync(H+'/tests/results.json',JSON.stringify(out,null,1));process.exit(0)
