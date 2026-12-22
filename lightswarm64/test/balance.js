/* Balance pass: a simple bot plays full expeditions with no rendering.
   node balance.js [keepers] [places] [diffs] [runs]   e.g. node balance.js will,fenty hollow,woods 0,1,2 2
   It dodges buddies and shots, picks up motes when safe, uses its move and super when ready,
   and takes a random level-up card. Prints one line per run and a summary. */
const {chromium}=require('playwright');
const arg=(i,d)=>(process.argv[i]||d).split(',');
const KS=arg(2,'will,erin,marcus,fenty'),PS=arg(3,'hollow'),DS=arg(4,'1').map(Number),RUNS=+(process.argv[5]||2);
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:430,height:932}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(1200);
await p.evaluate(()=>{window.__hold=1;
 /* who did the damage: the nearest buddy, or a shot if one is touching */
 window.__by={};const _h=hurt;hurt=function(d){const N=RN,P=N.P,hp0=N.hp;_h(d);const lost=hp0-N.hp;if(lost<=0)return;let who='?',bd=1e9;
  for(const q of N.ep){const dd=Math.hypot(q.x-P.x,q.y-P.y);if(dd<bd&&dd<24){bd=dd;who='shot'}}
  if(who==='?')for(const e of N.en){if(e.gone)continue;const dd=Math.hypot(e.x-P.x,e.y-P.y)-(e.D.r||8);if(dd<bd){bd=dd;who=e.id}}
  const k=N.pl;(__by[k]=__by[k]||{})[who]=((__by[k]||{})[who]||0)+lost}});/* stop the real loop; the bot drives update() itself */
const out=[];
for(const pl of PS)for(const d of DS)for(const k of KS)for(let r=0;r<RUNS;r++){
 const res=await p.evaluate(([k,pl,d,NEAR,BUILD])=>{setOpt('diff',d);const S=__ls.SV();S.seen=1;__ls.newRun(k,pl);__ls.G.s='play';
  /* BUILD=1: picks like someone who knows about evolutions; otherwise a random card */
  const val=c=>c.k==='w'?(c.lv?4+c.lv:1)+Math.random():c.k==='p'?((t=>t>=0&&RN.w[t]>=2&&!c.lv?7:2)(pairOf(c.p.id)))+Math.random()*2:Math.random();
  const dt=1/30;let n=0,minHp=1e9,bt=0,bmax=0,bhp=0,lvAt5=0;
  while(n++<30*420){const N=__ls.RN();if(!N)break;const s=__ls.G.s;
   if(s==='report'||s==='title')break;
   if(s==='cards'){__ls.G.lock=0;const C=__ls.G.cards;if(C[0].k==='e')window.__evo=(window.__evo||0)+1;take(C[0].k==='e'?C[0]:BUILD?C.slice().sort((a,b)=>val(b)-val(a))[0]:C[(Math.random()*C.length)|0]);continue}
   pollInput(dt);
   if(s==='play'&&!N.dead){const P=N.P;let vx=0,vy=0,near=1e9;
    for(const e of N.en){if(e.gone||e===N.boss)continue;const dx=P.x-e.x,dy=P.y-e.y,dd=Math.hypot(dx,dy)||1,rr=dd-(e.D.r||8);if(rr<near)near=rr;if(dd<170){const w=(e.D.dmg||8)*(e.D.boss?4:e.D.elite?2:1)/Math.max(12,rr)**2;vx+=dx/dd*w;vy+=dy/dd*w}}
    for(const q of N.ep){const dx=P.x-q.x,dy=P.y-q.y,dd=Math.hypot(dx,dy)||1;if(dd<90){const w=30/Math.max(8,dd)**2;vx+=dx/dd*w;vy+=dy/dd*w}}
    /* the Guardian: stay inside the swarm's 125 reach but out of its bite */
    const B=N.boss;if(B&&!B.gone){const dx=P.x-B.x,dy=P.y-B.y,dd=Math.hypot(dx,dy)||1,lo=(B.D.r||20)+45;const w=dd<lo?.05*(lo-dd)/lo+.02:dd>105?-.02:0;vx+=dx/dd*w;vy+=dy/dd*w}
    /* get out of what is marked on the ground, and go and do the task */
    for(const h of N.hz||[]){let dx,dy,ds,rr;if(h.k==='c'||h.k==='p'){dx=P.x-h.x;dy=P.y-h.y;ds=Math.hypot(dx,dy)||1;rr=h.rad+12}else{const an=h.k==='w'?[...Array(h.n)].map((_,i)=>h.a+Math.max(0,h.t-h.T+.25)*h.spin+i*6.283/h.n):[Math.atan2(h.dy,h.dx)];let b=null;for(const q of an){const ux=Math.cos(q),uy=Math.sin(q),px=P.x-h.x,py=P.y-h.y,u=px*ux+py*uy;if(u<-10||u>h.len)continue;const v=px*uy-py*ux,av=Math.abs(v)||1;if(!b||av<b[2])b=[uy*Math.sign(v||1),-ux*Math.sign(v||1),av]}if(!b)continue;dx=b[0]*b[2];dy=b[1]*b[2];ds=b[2];rr=h.wd+14}if(ds<rr){const w=.12;vx+=dx/ds*w;vy+=dy/ds*w}}
    const O=N.ob;if(O&&O.x!==undefined&&N.hp>N.max*.4){const dx=O.x-P.x,dy=O.y-P.y,dd=Math.hypot(dx,dy)||1;if(dd>(O.k==='circle'?20:8)){const w=Math.hypot(vx,vy)*.9+.004;vx+=dx/dd*w;vy+=dy/dd*w}}
    const tv=Math.hypot(vx,vy);
    if(near>NEAR){let best=null,bd=1e9;for(const m of N.mo){const dd=Math.hypot(m.x-P.x,m.y-P.y);if(dd<bd){bd=dd;best=m}}if(best&&bd<260){const ax=(best.x-P.x)/bd,ay=(best.y-P.y)/bd;vx+=ax*tv*.6+ax*.002;vy+=ay*tv*.6+ay*.002}}
    /* sidestep so it circles a crowd instead of backing into a wall of them */
    vx+=-vy*.35;vy+=vx*.35;
    const l=Math.hypot(vx,vy);if(l>1e-5){MOVE.x=vx/l;MOVE.y=vy/l}else{MOVE.x=0;MOVE.y=0}
    if(N.aCd<=0&&!N.won)doA();
    if(N.sm>=N.smNeed&&!N.won){startSuper()}}
   update(dt);const R_=__ls.RN();if(R_){if(R_.hp<minHp)minHp=R_.hp;if(R_.boss&&!bt){bt=R_.t;bmax=R_.boss.max}if(R_.boss)bhp=R_.boss.hp;if(!lvAt5&&R_.t>=300)lvAt5=R_.lv}}
  const N=__ls.RN();return{won:__ls.G.s==='report'?!!(N&&N.won):!!(N&&N.won),t:Math.round(N?N.t:0),lv:N?N.lv:0,calm:N?N.calm:0,hp:Math.round(N?N.hp:0),max:N?N.max:0,minHp:Math.round(minHp),dmg:Math.round(N?N.dmgTaken||0:0),end:__ls.G.s,bossAt:Math.round(bt),bossMax:Math.round(bmax),bossLeft:bmax?Math.round(100*bhp/bmax)+'%':'-',lv5:lvAt5,evo:N&&N.evo?Object.keys(N.evo).length:0,obs:N&&N.obN||0}},[k,pl,d,+(process.env.NEAR||35),+(process.env.BUILD||0)]);
 out.push(Object.assign({k,pl,d},res));console.log(pl,'diff'+d,k,JSON.stringify(res))}
console.log('--- summary (wins / runs, average time survived)');
const g={};for(const o of out){const key=o.pl+' diff'+o.d;g[key]=g[key]||{w:0,n:0,t:0};g[key].n++;g[key].t+=o.t;if(o.won)g[key].w++}
for(const k in g)console.log(k,g[k].w+'/'+g[k].n,'avg',Math.round(g[k].t/g[k].n)+'s');
const by=await p.evaluate(()=>__by);for(const k in by){const t=Object.entries(by[k]).sort((a,b)=>b[1]-a[1]).slice(0,8);const T=t.reduce((a,x)=>a+x[1],0);console.log('DMG',k,t.map(([a,b])=>a+' '+Math.round(100*b/T)+'%').join(', '))}
console.log('ERRORS',errs.length,errs.slice(0,4));await b.close()})();
