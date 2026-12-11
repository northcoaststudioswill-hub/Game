// Headless check of the count: a foul is a strike, the same hitter stays up with the count kept, and nobody gets a fresh trip to the plate out of it.
const fs=require('fs'),vm=require('vm'),path=require('path');
const src=['roster.js','core.js'].map(f=>fs.readFileSync(path.join(__dirname,'../src',f),'utf8').replace("'use strict';",'')).join('\n');
const m={exports:{}};vm.runInNewContext(src,{module:m,console,Math});
const {Game,ROSTER,ARENAS,mulberry,setRnd}=m.exports;setRnd(mulberry(11));
let fouls=0,kept=0,bad=[],fk=0,pa=0,resumes=0;
for(let g=0;g<40;g++){const pool=ROSTER.slice().sort(()=>.5-Math.random());const G=new Game({arena:ARENAS[g%3],teams:[{name:'A',roster:pool.slice(0,5)},{name:'B',roster:pool.slice(5,10)}],innings:7});G.breakT=1;
 let pend=null,steps=0;
 while(!G.over&&steps++<2e6){G.update(1/60);
  for(const e of G.ev){
   if(e.e==='newpa'){pa++;if(pend&&pend.out===false)bad.push('new trip to the plate after a foul that was not strike two: '+pend.b);pend=null}
   if(e.e==='strike'&&e.how==='foul'){fouls++;pend={b:G.batter.id,s:e.strikes,balls:G.balls,out:e.strikes>=2};if(pend.out)fk++}
   if(e.e==='foulfree'||(e.e==='recount'&&G.lastStrike==='foul')){pend={b:G.batter.id,s:G.strikes,balls:G.balls,out:false}}
   if(e.e==='resume'){resumes++;if(!pend)bad.push('resume with no foul');else{if(e.ch.id!==pend.b)bad.push('a different hitter came back');if(G.strikes!==pend.s||G.balls!==pend.balls)bad.push('count changed: '+pend.balls+'-'+pend.s+' became '+G.balls+'-'+G.strikes);else kept++;if(G.phase!=='select')bad.push('phase '+G.phase)}pend=null}
  }G.ev.length=0}
 if(!G.over)bad.push('game never ended')}
console.log(`fouls ${fouls}: ${fk} were strike two (out), ${resumes} sent the hitter back to the box, count kept in ${kept}. trips to the plate ${pa}.`);
if(bad.length){console.log('FAILED',bad.slice(0,8));process.exit(1)}console.log('OK');
