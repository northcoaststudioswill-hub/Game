// Runs seasons with the optional systems on: random bets, random couch actions, random network orders.
// Checks every market settles, money adds up, nothing is NaN, the save stays bounded, and the odds are honest.
import fs from 'node:fs';import vm from 'node:vm';import path from 'node:path';import {fileURLToPath} from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url));
for(const f of['cast.js','guests.js','layers.js','plots.js','more.js','wild.js','crew.js','edge.js','improv.js','acts.js','deep.js','feed.js','town.js','extra.js','cast2.js','bz.js','zjb.js','arcs.js','lore.js','mm.js','town2.js','bz2.js','moves.js','more2.js','june2.js','anchors.js','meta.js','engine.js'])vm.runInThisContext(fs.readFileSync(path.join(dir,'../src',f),'utf8'),{filename:f});
const LE=globalThis.LE,M=LE.Meta,SEASONS=+process.argv[2]||40,EPS=+process.argv[3]||30,errs=[];
const cal={},byType={},lowT={},midT={};let maxSave=0,cb=0,eps=0,cancels=0,voids=0,settled=0,chalWon=0,chal=0;
function run(bets,net,couch){for(let s=1;s<=SEASONS;s++){const S=LE.createSeason(s*104729+(bets?1:0)+(net?2:0));M.live=null;M.opt.bets=bets;M.opt.net=net;M.opt.chat=bets&&net;const r=LE.rng(s*17+3);let staked=0;
 for(let e=0;e<EPS;e++){try{
   if(net){M.need(S);for(const o of M.ORDERS)if(r.chance(.12)){const k=o[0],v=k==='theme'?r.pick(Object.keys(M.PREMS)):k==='push'?r.pick(LE.TALKERS):k==='guest'?r.pick(LE.GUEST_IDS):k==='tone'?r.pick(Object.keys(M.TONES)):k==='len'?r.pick(['short','long']):k==='home'?r.pick(Object.keys(LE.SETS)):k==='rivalry'?r.shuffle(LE.TALKERS).slice(0,2).join('|'):k==='comeback'?(S.arch.length?r.pick(S.arch).ep:1):1;M.order(S,k,v)}}
   const E=LE.startEpisode(S);let ans,c,n=0;const seen=new Set();
   while((c=E.next(ans))){ans=undefined;if(++n>3000)throw new Error('runaway');
    if(c.t==='choice')ans=r.pick(c.options).k;
    if(couch&&(c.t==='line'||c.t==='slug')&&r.chance(.06))E.act(r.pick(Object.keys(LE.ACTIONS)));
    if(c.t==='line'&&/[{}]|undefined|\[object|NaN/.test(c.text))throw new Error('bad text: '+c.text);
    if(c.t==='action'&&/[{}]|undefined|NaN/.test(c.text))throw new Error('bad action: '+c.text);
    if(c.t==='booth')for(const l of c.lines)if(/[{}]|undefined|NaN/.test(l.text))throw new Error('bad booth: '+l.text);
    if(bets)for(const m of M.markets(S)){if(!seen.has(m.id)){seen.add(m.id);for(const o of m.opts){if(!(o.p>0&&o.p<1&&o.odds>=1.05))throw new Error('bad odds '+m.q)}
       if(m.st==='open'&&!m.bet&&r.chance(.5)){const o=r.pick(m.opts),st=Math.min(S.bank.coin,r.pick([10,50,200]));if(st>=1&&M.bet(S,m.id,o.k,st)!=='ok')throw new Error('bet refused')}}}}
   eps++;
   if(bets){const L=M.live;for(const m of L.markets){if(m.st==='open')throw new Error('market left open: '+m.q);settled++;if(m.st==='void')voids++;
      if(!couch&&m.res&&m.res[0]!=='_'){byType[m.type]=byType[m.type]||[0,0];for(const o of m.opts){const b=Math.min(9,Math.floor(o.p*10));cal[b]=cal[b]||[0,0,0];cal[b][0]++;cal[b][1]+=o.p;if(o.k===m.res)cal[b][2]++;if(b>=2&&b<=3){const z=midT[m.type]=midT[m.type]||[0,0,0];z[0]++;z[1]+=o.p;if(o.k===m.res)z[2]++}if(b===0){lowT[m.type]=lowT[m.type]||[0,0];lowT[m.type][0]++;if(o.k===m.res)lowT[m.type][1]++}byType[m.type][0]+=Math.pow((o.k===m.res?1:0)-o.p,2);byType[m.type][1]++}}}
    if(L.chal){chal++;if(L.chal.st==='won')chalWon++;if(L.chal.st==='open')throw new Error('challenge left open')}
    if(!(S.bank.coin>=0)||S.bank.coin!==Math.floor(S.bank.coin))throw new Error('bad coin '+S.bank.coin);if(S.bank.coin<50)M.refill(S)}
   if(net){const N=S.net;for(const k of['budget','viewers','rating','ret','cult','contro','approval'])if(!(N[k]>=0)||N[k]!==N[k])throw new Error('bad net '+k+' '+N[k]);cancels+=0}
   const a=S.arch[S.arch.length-1];if(!a||a.ep!==S.ep||!a.title)throw new Error('no archive entry');if(/undefined|NaN|\[object/.test(JSON.stringify(a)))throw new Error('bad archive '+JSON.stringify(a).slice(0,200));
   if(M.opt.chat){const ch=M.chat();if(ch.length>40||ch.some(p=>/undefined|NaN|\[object/.test(p.t)))throw new Error('bad chat')}if(S.mem.rec.length>20||S.mem.canon.length>12||S.arch.length>40)throw new Error('memory not bounded');
   if(E.ev.some(v=>v.t==='callback'))cb++;
   const sz=JSON.stringify(S).length;if(sz>maxSave)maxSave=sz;
  }catch(x){errs.push((bets?'B':'')+(net?'N':'')+' season '+s+' ep '+(e+1)+': '+x.message);if(errs.length>8)return}}
  if(net)cancels+=S.net.cancels}}
run(false,false,true);const base={eps,cb};run(true,false,false);run(true,true,true);run(false,true,false);
console.log('episodes',eps,'callbacks in',(100*cb/eps).toFixed(0)+'%','max save',maxSave,'bytes','cancellations',cancels);
console.log('markets settled',settled,'voided',voids,'challenges',chalWon+'/'+chal);
console.log('calibration (no couch): predicted -> actual');for(const b of Object.keys(cal).sort())console.log('  ',(cal[b][1]/cal[b][0]).toFixed(2),'->',(cal[b][2]/cal[b][0]).toFixed(2),'n='+cal[b][0]);
console.log('0.2-0.4 bucket by type (predicted -> actual)',Object.entries(midT).filter(e=>e[1][0]>200).map(e=>e[0]+' '+(e[1][1]/e[1][0]).toFixed(2)+'->'+(e[1][2]/e[1][0]).toFixed(2)+' n='+e[1][0]).join(', '));console.log('low bucket by type',JSON.stringify(lowT));console.log('brier by type',Object.fromEntries(Object.entries(byType).map(e=>[e[0],(e[1][0]/e[1][1]).toFixed(3)])));
if(errs.length){console.log('ERRORS');errs.forEach(e=>console.log(' ',e));process.exit(1)}console.log('OK');
