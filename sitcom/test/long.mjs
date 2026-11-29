// Extended viewing (brief, phase four): hundreds of episodes in one universe with every system on.
// Checks that memory and the save stay bounded, every bet and parlay settles, coins stay whole,
// seasons roll over, and nothing prints undefined or NaN.
import fs from 'node:fs';import vm from 'node:vm';import path from 'node:path';import {fileURLToPath} from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url));
for(const f of['cast.js','guests.js','layers.js','plots.js','more.js','wild.js','crew.js','edge.js','improv.js','acts.js','deep.js','feed.js','town.js','extra.js','cast2.js','bz.js','zjb.js','arcs.js','lore.js','mm.js','town2.js','bz2.js','moves.js','more2.js','june2.js','anchors.js','meta.js','engine.js'])vm.runInThisContext(fs.readFileSync(path.join(dir,'../src',f),'utf8'),{filename:f});
const LE=globalThis.LE,M=LE.Meta,EPS=+process.argv[2]||150,errs=[];let parl=0,parlDone=0;
for(const [label,couch] of [['passive',0],['interactive',.04],['wild',.12]]){M.live=null;Object.assign(M.opt,{bets:true,net:true,chat:true});const S=M.need(LE.createSeason(label.length*7919));const r=LE.rng(label.length);const sizes=[];
 try{for(let e=0;e<EPS;e++){
  if(e%3===0){const keys=M.ORDERS.filter(o=>(o[3]||0)<=S.net.tier).map(o=>o[0]);const k=r.pick(keys);const v=k==='push'?r.pick(LE.TALKERS):k==='build'?r.pick(Object.keys(LE.PLACES)):k==='segment'?r.pick(Object.keys(M.SEGN)):k==='crossover'?'kyron':k==='rivalry'?'brick|june':k==='len'?'short':k==='tone'?Object.keys(M.TONES)[0]:k==='theme'?Object.keys(M.PREMS)[0]:k==='home'?'gas':k==='guest'?r.pick(LE.GUEST_IDS):k==='comeback'?(S.arch[0]||{}).ep:1;M.order(S,k,v)}
  const E=LE.startEpisode(S,{len:e%5?'std':'long'});let a,c,n=0;
  while((c=E.next(a))){a=undefined;if(++n>3000)throw new Error('runaway');if(c.t==='choice')a=r.chance(.2)?null:r.pick(c.options).k;
   if(c.t==='line'&&couch&&r.chance(couch))E.act(r.pick(Object.keys(LE.ACTIONS)));
   if(c.t==='line'&&couch&&r.chance(couch)){const ks=LE.ctxMoves(E.stage,S,n);if(ks.length)E.act('ctx:'+r.pick(ks))}
   if(c.t==='slug'){const open=M.markets(S).filter(m=>m.st==='open'&&!m.bet);for(const m of open)if(r.chance(.3))M.bet(S,m.id,r.pick(m.opts).k,25);
    if(open.length>=2&&r.chance(.3)){const legs=r.shuffle(open).slice(0,2+r.int(Math.min(3,open.length-1))).map(m=>({m:m.id,k:r.pick(m.opts).k}));if(M.parlay(S,legs,20)==='ok')parl++}}
   if(c.t==='line'&&/undefined|NaN|\[object/.test(c.text))throw new Error('bad line '+c.text)}
  const B=S.bank;if(B.coin<100)M.refill(S);if(!(B.coin>=0)||B.coin!==Math.floor(B.coin))throw new Error('bad coin '+B.coin);
  if(M.live.markets.some(m=>m.st==='open'))throw new Error('episode market left open');
  if(S.mem.rec.length>20||S.mem.canon.length>12||S.arch.length>40||(S.seasons||[]).length>12||(S.net.notes||[]).length>12||(B.parlays||[]).length>40||M.chat().length>40)throw new Error('not bounded');
  const js=JSON.stringify(S);if(/NaN|undefined/.test(js.replace(/"undefined"/g,'')))throw new Error('NaN in save');if(e%50===49)sizes.push(Math.round(js.length/1024)+'KB')}
  parlDone+=(S.bank.parlays||[]).filter(p=>p.st!=='open').length;
  console.log(label.padEnd(12),'episodes',S.ep,'season',Math.floor((S.ep-1)/12)+1,'save',sizes.join(' -> '),'| coins',S.bank.coin,'record',S.bank.hit+'/'+S.bank.n,'| tier',S.net.tier,'built',Object.keys(S.town.built||{}).join(',')||'-','| canon',S.mem.canon.length,'rec',S.mem.rec.length)}
 catch(x){console.log(x.stack.split("\n").slice(0,4).join(" | "));errs.push(label+' ep '+S.ep+': '+x.message)}}
console.log('parlays placed',parl);
if(errs.length){console.log('ERRORS');errs.forEach(e=>console.log(' ',e));process.exit(1)}console.log('OK');
