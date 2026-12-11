// Headless league soak: CPU vs CPU games, checks the rules never jam and prints the outcome rates.
const fs=require('fs'),vm=require('vm'),path=require('path');
const src=['roster.js','core.js'].map(f=>fs.readFileSync(path.join(__dirname,'../src',f),'utf8').replace("'use strict';",'')).join('\n');
const m={exports:{}};vm.runInNewContext(src,{module:m,console,Math});
const {Game,ROSTER,ARENAS,mulberry,setRnd,TUNE}=m.exports;Object.assign(TUNE,JSON.parse(process.env.TUNE||'{}'));
const N=+process.argv[2]||150;const r=mulberry(7);setRnd(r);
const tot={g:0,runs:0,hits:0,ab:0,hr:0,grd:0,k:0,bb:0,pa:0,fly:0,foul:0,hold:0,force:0,tagman:0,stretch:0,dp:0,pitches:0,time:0,ties:0,inn:0,whiff:0,look:0,ball:0,bobble:0,baseout:0,safe:0,loose:0,types:{},by:{}};
const kinds={};let curK=null;
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
for(let g=0;g<N;g++){
 const pool=shuffle(ROSTER.slice());const ar=ARENAS[g%3];
 const G=new Game({arena:ar,teams:[{name:'A',roster:pool.slice(0,5)},{name:'B',roster:pool.slice(5,10)}],innings:7,fielders:process.env.SOLO?'solo':'full'});
 G.breakT=1;let steps=0,by=tot.by[ar.id]=tot.by[ar.id]||{runs:0,hr:0,grd:0,g:0,hits:0,ab:0};let outsInPlay=0;
 while(!G.over&&steps<2e6){G.update(1/60);steps++;
  for(const e of G.ev){
   if(e.e==='hr'){tot.hr++;by.hr++} if(e.e==='grd'){tot.grd++;by.grd++} if(e.e==='k')tot.k++; if(e.e==='walk')tot.bb++; if(e.e==='newpa'){tot.pa++;outsInPlay=0}
   if(e.e==='flyout')tot.fly++; if(e.e==='foul')tot.foul++; if(e.e==='hold')tot.hold++; if(e.e==='tagman')tot.tagman++; if(e.e==='stretch')tot.stretch++;
   if(e.e==='out'){if(e.how==='force')tot.force++;if(e.how==='base')tot.baseout++;if(e.how!=='k'){outsInPlay++;if(outsInPlay===2)tot.dp++}}
   if(e.e==='strike'){if(e.how==='whiff')tot.whiff++;if(e.how==='look')tot.look++} if(e.e==='ball')tot.ball++; if(e.e==='bobble')tot.bobble++; if(e.e==='loose')tot.loose++;
   if(e.e==='playend'&&e.safe)tot.safe++;
   if(['hbp','wild','recount','house','rally','foulfree'].indexOf(e.e)>=0){tot.x=tot.x||{};tot.x[e.e]=(tot.x[e.e]||0)+1}
   if(e.e==='bunt'&&!e.whiff)tot.types[e.type]=(tot.types[e.type]||0)+1;
   if(e.e==='bunt'&&!e.whiff){curK=e.kind;const q=kinds[curK]=kinds[curK]||{n:0,hit:0,out:0,fly:0,foul:0,xb:0};q.n++}
   if(curK){const q=kinds[curK];if(e.e==='playend'){q[e.safe?'hit':'out']++;curK=null}else if(e.e==='flyout'){q.fly++;curK=null}else if(e.e==='foul'){q.foul++;curK=null}else if(e.e==='hr'||e.e==='grd'){q.xb++;curK=null}}
   if(e.e==='muff')tot.muff=(tot.muff||0)+1;
  }
  G.ev.length=0;
  // sanity: never two men on one base
  const ob=G.onBase.filter(Boolean);if(new Set(ob).size!==ob.length)throw new Error('two on a base');
 }
 if(!G.over)throw new Error('game '+g+' never ended, phase '+G.phase+' inning '+G.inning);
 tot.g++;tot.runs+=G.t[0].runs+G.t[1].runs;tot.hits+=G.t[0].hits+G.t[1].hits;tot.pitches+=G.pitches;tot.time+=G.time;tot.inn+=G.inning;if(G.winner<0)tot.ties++;
 by.g++;by.runs+=G.t[0].runs+G.t[1].runs;by.hits+=G.t[0].hits+G.t[1].hits;
 for(const t of G.t)for(const k in t.box)tot.ab+=t.box[k].ab;
}
const f=(x,d=2)=>x.toFixed(d);
console.log(`${tot.g} games, no jams. runs/team/game ${f(tot.runs/tot.g/2)}  avg ${f(tot.hits/tot.ab,3)}  game ${f(tot.time/tot.g/60,1)} min sim, ${f(tot.pitches/tot.g,0)} pitches, ${f(tot.inn/tot.g,1)} inn, ties ${tot.ties}`);
console.log(`per game: HR ${f(tot.hr/tot.g)} GRD ${f(tot.grd/tot.g)} K ${f(tot.k/tot.g)} BB ${f(tot.bb/tot.g)} flyouts ${f(tot.fly/tot.g)} fouls ${f(tot.foul/tot.g)} holds ${f(tot.hold/tot.g)} forces ${f(tot.force/tot.g)} base-outs ${f(tot.baseout/tot.g)} tags ${f(tot.tagman/tot.g)} stretches ${f(tot.stretch/tot.g)} DP ${f(tot.dp/tot.g)} bobbles ${f(tot.bobble/tot.g)} loose ${f(tot.loose/tot.g)}`);
console.log(`pitches: whiff ${f(tot.whiff/tot.pitches,3)} look ${f(tot.look/tot.pitches,3)} ball ${f(tot.ball/tot.pitches,3)}; PA ${f(tot.pa/tot.g,1)}/game; bunts in play by type`,JSON.stringify(tot.types));
console.log('extras per game',Object.keys(tot.x||{}).map(k=>k+' '+(tot.x[k]/tot.g).toFixed(2)).join(', '));
console.log('contact (n: hit / out / caught / foul / extra bases), muffs '+(tot.muff||0)+':');for(const k in kinds){const q=kinds[k];console.log('  '+k.padEnd(6)+String(q.n).padStart(5)+': '+[q.hit,q.out,q.fly,q.foul,q.xb].map(v=>(v/q.n*100).toFixed(0)+'%').join(' / '))}
for(const k in tot.by){const b=tot.by[k];console.log(` ${k}: runs/team ${f(b.runs/b.g/2)} HR/g ${f(b.hr/b.g)} GRD/g ${f(b.grd/b.g)} hits/g ${f(b.hits/b.g)}`)}
