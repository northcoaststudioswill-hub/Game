// Bug hunt: plays games with random "human" input on either or both sides, calls things at the wrong time on purpose, runs at uneven frame times,
// and checks the state of the game every frame. usage: node test/fuzz.js [games] [seed]
const fs=require('fs'),vm=require('vm'),path=require('path');
const src=['roster.js','core.js'].map(f=>fs.readFileSync(path.join(__dirname,'../src',f),'utf8').replace("'use strict';",'')).join('\n');
const m={exports:{}};vm.runInNewContext(src,{module:m,console,Math});
const {Game,ROSTER,ARENAS,mulberry,setRnd,PALL}=m.exports;
const N=+process.argv[2]||60,seed0=+process.argv[3]||1;const bugs={};let frames=0,games=0;
const note=(k,ctx)=>{if(!bugs[k])bugs[k]={n:0,first:ctx};bugs[k].n++};
for(let g=0;g<N;g++){const seed=seed0*1000+g,r=mulberry(seed);setRnd(mulberry(seed+7));const R=(a,b)=>a+(b-a)*r(),pick=a=>a[Math.floor(r()*a.length)];
 const pool=ROSTER.slice().sort(()=>r()-.5),hum=[r()<.7,r()<.7],opt={arena:ARENAS[g%3],teams:[{name:'A',roster:pool.slice(0,5),human:hum[0]},{name:'B',roster:pool.slice(5,10),human:hum[1]}],innings:pick([2,3,7]),diff:pick([0,1,2]),assist:r()<.5,fielders:r()<.4?'solo':'full',noTie:r()<.3};
 let G;const ctx=()=>`seed ${seed} t=${G?G.time.toFixed(2):0} ph=${G?G.phase:''} inn=${G?G.inning+'/'+G.half:''} outs=${G?G.outs:''} ${opt.fielders} human=${hum}`;
 try{G=new Game(opt);G.breakT=1;let ph='',pht=0,steps=0,lastRuns=[0,0];const pa={open:false,ended:null,last:[],side:false,outsAt:0,log:[]};const wild=r()<.5;
  while(!G.over&&steps++<4e5){
   const P=G.phase,dH=G.def.human,oH=G.off.human;
   // what a person might do, and now and then what they should not be able to
   if(dH&&(P==='select'||P==='intro')){if(r()<.05)G.setPitch(pick(PALL.concat(wild?['bogus']:[])));if(r()<.1)G.setAim(R(-1.5,1.5),R(-.5,2.5));if(P==='select'&&r()<.04)G.startWindup()}
   if(dH&&P==='windup'&&r()<.03)G.release();
   if(oH&&P!=='live'){if(r()<.05)G.batAim=pick([-2,-1,0,1,2]);if(r()<.01)G.useSuper()}
   if(oH&&P==='flight'&&r()<.06)G.bunt(pick(['soft','aim','power']));
   if(dH&&P==='live'){if(r()<.03)G.cmdThrow(pick([1,2,3,4]));if(r()<.02)G.cmdTag()}
   if(oH&&P==='live'&&r()<.02)G.stretch();
   if(P==='switch'&&r()<.02)G.skipBreak();
   if(dH&&(P==='select'||P==='intro')&&r()<.002)G.changePitcher(G.t.indexOf(G.def),pick(G.def.roster).id);if(wild&&r()<.001)G.changePitcher(pick([0,1]),pick(ROSTER).id);
   if(wild&&r()<.004){const f=pick([()=>G.bunt('power'),()=>G.release(),()=>G.startWindup(),()=>G.cmdThrow(pick([0,1,2,3,4,5])),()=>G.cmdTag(),()=>G.stretch(),()=>G.useSuper(),()=>G.skipBreak(),()=>G.setPitch('sig')]);f()}
   G.update(r()<.05?R(.001,.05):1/60);frames++;
   // the state of things
   const B=G.ball,fin=Number.isFinite;{const P=G.phase;/* judge it by where the game is now, not where it was before the step */
if(!fin(B.x)||!fin(B.y)||!fin(B.z))note('ball position is not a number',ctx());
   for(const f of G.fld)if(!fin(f.x)||!fin(f.z))note('fielder position is not a number',ctx());
   for(const q of G.runners)if(!fin(q.f)||q.f<-1e-6||q.f>1+1e-6)note('runner between bases out of range: '+q.f,ctx());
   if(G.outs<0||G.outs>3)note('outs '+G.outs,ctx());
   if(P!=='dead'&&P!=='final'&&P!=='switch'){if(G.balls<0||G.balls>2)note('balls '+G.balls+' in '+P,ctx());/* a hitter who called his super has a third strike to give */if(G.strikes<0||G.strikes>G.smax()-1)note('strikes '+G.strikes+' in '+P,ctx());if(G.xs&&!(G.xs===1))note('extra strikes '+G.xs,ctx());if(G.outs>2)note('three out and still playing in '+P,ctx())}
   if(P==='select'||P==='windup'||P==='flight'||P==='intro'){const nb=G.runners.filter(q=>q.isBatter).length;if(nb!==1)note(nb+' hitters in '+P,ctx());
    const on=G.runners.filter(q=>!q.isBatter).map(q=>q.from);if(new Set(on).size!==on.length)note('two runners on one base',ctx());
    for(let b=1;b<=3;b++){const c=G.onBase[b],rr=G.runners.find(q=>!q.isBatter&&q.from===b);if(!!c!==!!rr)note('base '+b+' and the runners disagree',ctx())}}
   const ob=G.onBase.filter(Boolean).map(c=>c.id+(c.ghost?'g':''));if(new Set(ob).size!==ob.length)note('same man on two bases',ctx());
   G.t.forEach((t,i)=>{const s=t.line.reduce((a,b)=>a+(b||0),0);if(s!==t.runs)note('line score does not add up to the runs',ctx());if(t.runs<lastRuns[i])note('runs went down',ctx());lastRuns[i]=t.runs;if(t.hype<0||t.hype>100||!fin(t.hype))note('hype '+t.hype,ctx());
    for(const id in t.box){const x=t.box[id];if(x.h>x.ab)note('more hits than at-bats',ctx());for(const k in x)if(!fin(x[k])||x[k]<0)note('box score '+k+' is '+x[k],ctx())}});
   if(P!==ph){ph=P;pht=G.time}else if(G.time-pht>60)note('stuck in '+P+' for a minute',ctx()),pht=G.time;
   }
   G.t.forEach(t=>{if(t.pit!==t.pits[t.roster[0].id])note('the man on the hill and his line disagree',ctx());if(new Set(t.roster).size!==5)note('roster is not five different people',ctx())});if(G.phase!=='switch'&&G.phase!=='final'&&G.fld[0].ch!==G.def.roster[0])note('the pitcher on the field is not the pitcher on the card',ctx());
   G.t.forEach(t=>{let h=0;for(const id in t.box)h+=t.box[id].h;if(h!==t.hits)note('team hits and the box score disagree',ctx())});
   if(G.phase==='live'&&G.time-pht>30)note('a play lasted 30 seconds',ctx()),pht=G.time;
   for(const e of G.ev){
    /* every trip to the plate ends in something before the next one starts, the order is kept, and a half is three outs */
    pa.log.push(e.e);
    if(['k','walk','hbp','hr','grd','flyout','playend'].indexOf(e.e)>=0)pa.ended=e.e;
    if(e.e==='newpa'){const ti=G.t.indexOf(G.off);if(pa.open&&!pa.ended&&!pa.side)note('new hitter before the last trip ended',ctx()+' after: '+pa.log.slice(-14).join(' '));pa.log=[];if(pa.last[ti]!==undefined&&!pa.side){const want=(pa.last[ti]+1)%G.off.order.length,got=G.off.order.indexOf(e.ch);if(got!==want)note('batting order skipped: wanted '+want+' got '+got,ctx())}
     pa.last[ti]=G.off.order.indexOf(e.ch);pa.open=true;pa.ended=null;pa.side=false}
    if(e.e==='switch'){if(pa.outsAt!==3&&!G.over)note('side retired on '+pa.outsAt+' outs',ctx());pa.side=true}
    if(e.e==='out')pa.outsAt=e.outs;if(e.e==='side')pa.side=true;
    if(e.e==='resume'&&(e.ch!==G.batter||G.phase!=='select'))note('resume is wrong',ctx());
    if(e.e==='strike'&&(e.strikes<1||e.strikes>3))note('strike event says '+e.strikes,ctx());if(e.e==='ball'&&(e.balls<1||e.balls>3))note('ball event says '+e.balls,ctx())}
   G.ev.length=0}
  if(!G.over)note('game never ended',ctx());else{games++;const a=G.t[0].runs,b=G.t[1].runs;if(G.winner!==(a===b?-1:a>b?0:1))note('wrong winner',ctx());if(a===b&&opt.noTie&&G.inning<opt.innings+40)note('tie in a no-tie game',ctx());
   if(G.inning<opt.innings)note('ended before the last inning',ctx())}
 }catch(e){note('CRASH '+e.message+' @ '+(e.stack||'').split('\n')[1].trim().slice(0,90),ctx())}}
console.log(`${games}/${N} games finished, ${frames} frames.`);const ks=Object.keys(bugs);
if(!ks.length){console.log('nothing found');}else{for(const k of ks)console.log(` x${bugs[k].n}  ${k}\n      first: ${bugs[k].first}`);process.exit(1)}
