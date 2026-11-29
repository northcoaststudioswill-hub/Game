// Generates many episodes with random couch answers and checks nothing breaks.
import fs from 'node:fs';import vm from 'node:vm';import path from 'node:path';import {fileURLToPath} from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url));
for(const f of['cast.js','guests.js','layers.js','plots.js','more.js','wild.js','crew.js','edge.js','improv.js','acts.js','deep.js','feed.js','town.js','extra.js','cast2.js','bz.js','zjb.js','arcs.js','lore.js','mm.js','town2.js','bz2.js','moves.js','more2.js','june2.js','anchors.js','meta.js','engine.js'])vm.runInThisContext(fs.readFileSync(path.join(dir,'../src',f),'utf8'),{filename:f});
const LE=globalThis.LE,N=+process.argv[2]||400,show=process.argv[3];
let lines=0,eps=0,minL=1e9,maxL=0;const prem={},guests={},speakers={},titles=new Set(),errs=[];
for(let s=1;s<=N/8;s++){const S=LE.createSeason(s*7919);
 for(let e=0;e<8;e++){let E;try{E=LE.startEpisode(S);let ans,c,n=0,r=LE.rng(s*31+e);
   while((c=E.next(ans))){ans=undefined;n++;if(n>2000)throw new Error('runaway');
    if(c.t==='choice'){if(!c.options.length)throw new Error('empty choice');ans=r.chance(.15)?null:r.pick(c.options).k}
    if((c.t==='line'||c.t==='slug')&&r.chance(.08))E.act(r.pick(Object.keys(LE.ACTIONS)));
    if(c.t==='line'){if(/[{}]|undefined|\[object/.test(c.text))throw new Error('bad text: '+c.text);speakers[c.who]=(speakers[c.who]||0)+1;if(r.chance(.03))E.audience(r.chance(.5)?'laugh':'boo')}
    if(c.t==='do'&&(!LE.CAST[c.who]||!c.kind))throw new Error('bad do');
    if(c.t==='conf'&&/[{}]|undefined/.test(c.text))throw new Error('bad conf');if(c.t==='news')for(const l of c.lines)if(/[{}]|undefined|NaN/.test(l))throw new Error('bad news: '+l);
    if(c.t==='action'&&/[{}]|undefined/.test(c.text))throw new Error('bad action: '+c.text);
    if(c.t==='booth')for(const l of c.lines)if(/[{}]|undefined|NaN/.test(l.text))throw new Error('bad booth: '+l.text);
    if(c.t==='credits'&&/undefined|NaN/.test(JSON.stringify(c)))throw new Error('bad credits')}
   eps++;lines+=E.total;minL=Math.min(minL,E.total);maxL=Math.max(maxL,E.total);prem[E.prem]=(prem[E.prem]||0)+1;guests[E.guest]=(guests[E.guest]||0)+1;titles.add(E.title);
   if(show&&s===1&&e<+show)console.log(E.scriptText(),'\n=========================\n');
  }catch(x){errs.push('season '+s+' ep '+(e+1)+': '+x.message);if(errs.length>12)break}}
 if(errs.length>12)break}
// endless mode: run a long stretch and count how often a spoken line repeats
{const S=LE.createSeason(4242);S.ep=0;const E=LE.startEpisode(S,{endless:true});let ans,c,n=0,r=LE.rng(9);const seen=new Map();let tot=0;
 try{while(n<12000&&(c=E.next(ans))){ans=undefined;n++;if(c.t==='choice')ans=r.pick(c.options).k;if(c.t==='line'){if(/[{}]|undefined|\[object/.test(c.text))throw new Error('bad endless text: '+c.text);tot++;seen.set(c.text,(seen.get(c.text)||0)+1)}if(c.t==='action'&&/[{}]|undefined/.test(c.text))throw new Error('bad endless action: '+c.text)}}catch(x){errs.push('endless: '+x.message)}
 const rep=[...seen.values()].filter(v=>v>1).length;console.log('endless cues',n,'lines',tot,'distinct',seen.size,'('+(100*seen.size/tot).toFixed(1)+'% unique)','facts',S.facts.length,'size',JSON.stringify(LE.Improv.size()))}
console.log('episodes',eps,'avg lines',(lines/eps).toFixed(1),'min',minL,'max',maxL,'titles',titles.size);
console.log('premises',prem);console.log('guests used',Object.keys(guests).length,'of',LE.GUEST_IDS.length);
console.log('speakers',Object.keys(speakers).length,'of',Object.keys(LE.CAST).length,'least:',Object.entries(speakers).sort((a,b)=>a[1]-b[1]).slice(0,5));
if(errs.length){console.log('ERRORS');errs.forEach(e=>console.log(' ',e));process.exit(1)}console.log('OK');
