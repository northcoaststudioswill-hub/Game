// How does a person do? Team A is driven like a human hitter with a given timing error (ms) and plate eye; the CPU pitches and fields.
const fs=require('fs'),vm=require('vm'),path=require('path');
const src=['roster.js','core.js'].map(f=>fs.readFileSync(path.join(__dirname,'../src',f),'utf8').replace("'use strict';",'')).join('\n');
const m={exports:{}};vm.runInNewContext(src,{module:m,console,Math});
const {Game,ROSTER,ARENAS,mulberry,setRnd,TUNE}=m.exports;Object.assign(TUNE,JSON.parse(process.env.TUNE||'{}'));const r=mulberry(11);setRnd(r);
const gauss=()=>{let u=0;while(!u)u=r();return Math.sqrt(-2*Math.log(u))*Math.cos(6.2832*r())};
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function run(sd,mix,diff,N,label){const tot={runs:0,opp:0,hits:0,ab:0,hr:0,grd:0,k:0,w:0,perfect:0,bunts:0,byA:{}};
 for(let g=0;g<N;g++){const pool=shuffle(ROSTER.slice()),ar=ARENAS[g%3];
  const G=new Game({arena:ar,diff,fielders:process.env.SOLO?'solo':'full',teams:[{name:'A',roster:pool.slice(0,5),human:true},{name:'B',roster:pool.slice(5,10)}]});G.breakT=1;let plan=null,n=0;const A=tot.byA[ar.id]=tot.byA[ar.id]||{hr:0,runs:0,g:0};A.g++;
  while(!G.over&&n++<1e6){
   if(G.off.human){ // hitting like a person
    if(G.phase==='flight'){if(!plan){const F=G.F,see=G.inZone(F.x+gauss()*.06,F.y+gauss()*.06,.02);const t=r();plan={go:see,u:1+gauss()*sd/1000/G.T,type:t<mix[0]?'soft':t<mix[0]+mix[1]?'aim':'power'};G.batAim=process.env.SOLO&&plan.type!=='power'?[-2,-2,-1][Math.floor(r()*3)]:plan.type==='aim'?(r()<.5?-1:1):plan.type==='soft'?[-2,-1,1,2][Math.floor(r()*4)]:Math.floor(r()*5)-2}
     if(plan.go&&!G.bunted&&G.u>=plan.u){G.bunt(plan.type)}}else plan=null;
    if(G.phase==='live'&&G.live.t>1.2&&!G.live.asked){G.live.asked=1}}
   else{ // fielding like a person: half a second to pick, then the sensible throw
    if(G.phase==='select'){G.cpuPitch();G.startWindup()}else if(G.phase==='windup'&&G.meter>=G.cpuRel)G.release();
    if(G.phase==='live'&&G.ball.st==='held'&&G.live.t-G.live.pickT>DELAY&&!G.fld[G.holder].act&&!G.live.cmd){const c=G.cpuField(G.fld[G.holder]);if(c)G.live.cmd=c}}
   G.update(1/60);
   for(const e of G.ev){if(G.off.human||e.e==='hr'||e.e==='grd'){if(e.e==='hr'&&G.off.human){tot.hr++;A.hr++}if(e.e==='grd'&&G.off.human)tot.grd++;if(e.e==='k'&&G.off.human)tot.k++;if(e.e==='bunt'&&G.off.human&&!e.whiff){tot.bunts++;if(e.perfect)tot.perfect++}}}G.ev.length=0}
  tot.runs+=G.t[0].runs;tot.opp+=G.t[1].runs;tot.hits+=G.t[0].hits;A.runs+=G.t[0].runs;for(const k in G.t[0].box)tot.ab+=G.t[0].box[k].ab;if(G.winner===0)tot.w++}
 console.log(`${label}: you ${ (tot.runs/N).toFixed(1)} them ${(tot.opp/N).toFixed(1)} runs/game, win ${(100*tot.w/N).toFixed(0)}%, avg ${(tot.hits/tot.ab).toFixed(3)}, HR/g ${(tot.hr/N).toFixed(2)}, GRD/g ${(tot.grd/N).toFixed(2)}, K/g ${(tot.k/N).toFixed(1)}, perfect ${(100*tot.perfect/tot.bunts).toFixed(0)}%  | HR/g by arena `+Object.keys(tot.byA).map(k=>k+' '+(tot.byA[k].hr/tot.byA[k].g).toFixed(2)).join(', '))}
const N=+process.argv[2]||90,DELAY=+process.argv[3]||.15;
run(110,[.4,.35,.25],0,N,'new player (110ms), rookie CPU ');
run(70,[.35,.35,.3],1,N,'decent (70ms), veteran CPU     ');
run(40,[.3,.3,.4],1,N,'sharp (40ms), veteran CPU      ');
run(40,[0,0,1],1,N,'sharp, POWER ONLY, veteran     ');
run(40,[1,0,0],1,N,'sharp, SOFT ONLY, veteran      ');
run(40,[0,1,0],1,N,'sharp, AIMED ONLY, veteran     ');
run(30,[.3,.3,.4],2,N,'expert (30ms), legend CPU      ');
