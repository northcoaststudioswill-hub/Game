/* Weapon bench: each keeper's auto weapon on its own (no sprouts, no move, no super), a dodging bot, no rendering.
   node weapons.js [keepers|all] [runs]    prints damage per second at four points of a run and against one Guardian,
   and a score: 1.00 is the middle weapon. */
const {chromium}=require('playwright');
const KS=(process.argv[2]||'all').split(','),RUNS=+(process.argv[3]||2);
const errs=[],out=[],PTS=[[2,30],[8,120],[15,210],[24,285]];
const work=async part=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:430,height:932}});
p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(process.env.HTML||__dirname+'/../index.html'));await p.waitForTimeout(1000);
await p.evaluate(()=>{window.__hold=1;snd=()=>{};noise=()=>{};window.__dm=0;const _h=hit;hit=function(e,d,x,y,q){const h0=e.hp;_h(e,d,x,y,q);window.__dm+=Math.max(0,h0-Math.max(0,e.hp))}});
const ids=await p.evaluate(ks=>__ls.HERO.map(h=>h.id).filter(i=>ks[0]==='all'||ks.includes(i)),KS);
for(const [i,k] of ids.entries()){if(i%4!==part)continue;const row={k,kind:await p.evaluate(k=>SIGW[k].k,k)};
 const v=await p.evaluate(([k,PTS,RUNS])=>{const dt=1/30,res=[];
  const run=(lv,t,secs,boss)=>{__ls.newRun(k,'hollow');const N=__ls.RN();__ls.G.s='play';for(let i=0;i<6;i++)N.w[i]=0;N.sw.length=0;__ls.jump(t);N.lv=lv;N.need=1e12;N.smNeed=1e12;const P=N.P;let dm0=0;
   if(boss){N.ev={};director=function(){};const e=spawn('BLOOMBOAR',P.x+70,P.y);N.en=[e];e.D=Object.assign({},e.D,{boss:1,elite:0,ai:'none',r:22});e.hp=e.max=1e9;e.spd=0}
   const warm=6*30,n=(secs*30)|0;for(let i=0;i<warm+n;i++){if(i===warm)dm0=window.__dm;N.hp=N.max;N.need=1e12;N.xp=0;N.queue=0;N.rq=0;N.t=t+i*dt;N.lv=lv;if(__ls.G.s!=='play')__ls.G.s='play';N.freeze=0;N.slo=0;
    pollInput(dt);let vx=0,vy=0;
    if(boss){const e=N.en[0];const a=i*dt*.8;const tx=e.x+Math.cos(a)*62,ty=e.y+Math.sin(a)*62;vx=tx-P.x;vy=ty-P.y}
    else{for(const e of N.en){if(e.gone)continue;const dx=P.x-e.x,dy=P.y-e.y,dd=Math.hypot(dx,dy)||1,rr=dd-e.D.r;if(dd<170){const w=(e.D.dmg||8)/Math.max(12,rr)**2;vx+=dx/dd*w;vy+=dy/dd*w}}const ox=vx;vx-=vy*.35;vy+=ox*.35}
    const l=Math.hypot(vx,vy);MOVE.x=l>1e-6?vx/l:0;MOVE.y=l>1e-6?vy/l:0;update(dt)}
   return(window.__dm-dm0)/secs};
  const _d=director;for(const [lv,t] of PTS){let s=0;for(let r=0;r<RUNS;r++)s+=run(lv,t,18,0);res.push(s/RUNS)}
  let s=0;for(let r=0;r<RUNS;r++){s+=run(15,210,14,1);director=_d}res.push(s/RUNS);return res},[k,PTS,RUNS]);
 row.v=v;out.push(row)}
await b.close()};
(async()=>{await Promise.all([0,1,2,3].map(work));
const med=a=>{const s=[...a].sort((x,y)=>x-y);return s[s.length>>1]};const M=[0,1,2,3,4].map(i=>med(out.map(o=>o.v[i]))||1);
for(const o of out){o.r=o.v.map((x,i)=>x/M[i]);o.s=Math.pow(o.r.slice(0,4).reduce((a,x)=>a*Math.max(.02,x),1),.25)}
out.sort((a,b)=>b.s-a.s);console.log('keeper         kind     score | lv2  lv8  lv15 lv24 | guardian   (x the middle weapon)');
for(const o of out)console.log(o.k.padEnd(14),o.kind.padEnd(8),o.s.toFixed(2),'|',o.r.slice(0,4).map(x=>x.toFixed(2)).join(' '),'|',o.r[4].toFixed(2));
console.log('middle dps',M.map(x=>Math.round(x)).join(' '),' spread',(out[0].s/out[out.length-1].s).toFixed(1)+'x');
if(process.env.JSON)require('fs').writeFileSync(process.env.JSON,JSON.stringify(out));
console.log('ERRORS',errs.length,errs.slice(0,4))})();
