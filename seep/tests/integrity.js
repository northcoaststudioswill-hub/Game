/* THE SEEP: content integrity. Every name the game refers to should exist: moves, foes, statuses, surfaces, types,
   items, fights, talks, areas and exits. The balance simulator found 39 moves with no side set; this looks for that
   kind of hole everywhere. Run:  cd seep && python3 build.py && node tests/integrity.js   (prints ALL INTEGRITY CHECKS PASS) */
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
(async()=>{const src=fs.readdirSync(path.join(__dirname,'../src')).filter(f=>f.endsWith('.js')).map(f=>fs.readFileSync(path.join(__dirname,'../src',f),'utf8')).join('\n');
const lits=re=>[...new Set([...src.matchAll(re)].map(m=>m[1]))];
const refs={talk:lits(/runTalk\('([a-z0-9_]+)'/g),fight:lits(/startFight\('([a-z0-9_]+)'/g),area:lits(/enterArea\('([a-z0-9_]+)'/g),item:lits(/give\('([a-z0-9_]+)'/g),hero:lits(/(?:recruit|joinRoster)\('([a-z0-9_]+)'/g)};
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:960,height:540}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(1000);
const out=await p.evaluate(refs=>{const bad=[],add=(k,s)=>bad.push(k+': '+s);
 SEATS=[{dev:'kb',prof:0}];SCR=null;newRun('will');MODE='explore';
 const T=k=>!k||TYPES[k]||k==='SLOP'||k==='LUCKY';const SH=['one','circle','line','cone','self','allies'];
 const st=(where,s)=>{if(s&&!STATUS[s[0]])add('status',where+' uses '+s[0])};
 /* moves */
 for(const id in M){const m=M[id];if(!m||typeof m!=='object'){add('move',id+' is empty');continue}
  if(!m.n)add('move',id+' has no name');if(!m.who)add('move',id+' has no side (who)');if(!SH.includes(m.sh))add('move',id+' has shape '+m.sh);
  if(!['a','b'].includes(m.k))add('move',id+' is neither action nor bonus');if(!T(m.t))add('move',id+' has type '+m.t);
  st('move '+id,m.st);st('move '+id+' self',m.self);if(m.bl)st('move '+id+' bloom',m.bl.st);
  if(m.surf&&!SURF[m.surf])add('move',id+' leaves surface '+m.surf);if(m.bl&&m.bl.surf&&!SURF[m.bl.surf])add('move',id+' bloom surface '+m.bl.surf);
  for(const f of['dmg','rng','len','wid','rad','heal','l'])if(m[f]!=null&&!(typeof m[f]==='number'&&isFinite(m[f])))add('move',id+'.'+f+' is '+m[f]);
  if(m.sh==='one'&&m.rng==null)add('move',id+' targets one but has no range');if((m.sh==='line'||m.sh==='cone')&&!m.len)add('move',id+' has no length');if(m.sh==='circle'&&!m.rad)add('move',id+' has no radius')}
 /* heroes */
 for(const id in HEROES){const H=HEROES[id];for(const mv of H.moves||[])if(!M[mv])add('hero',id+' knows missing move '+mv);for(const t of H.row||[])if(!T(t))add('hero',id+' row has '+t);if(H.moves&&H.moves.length&&!H.n)add('hero',id+' has no name')}
 /* foes */
 for(const id in FOES){const F=FOES[id];for(const mv of F.moves||[])if(!M[mv])add('foe',id+' knows missing move '+mv);if(!(F.hp>0))add('foe',id+' has hp '+F.hp)}
 /* fights */
 for(const id in FIGHTS){const E=FIGHTS[id];for(const f of(E.foes||[]).concat(E.allies||[]).concat(...(E.waves||[])))if(!FOES[f[0]])add('fight',id+' has missing foe '+f[0]);if(!(E.foes||[]).length)add('fight',id+' has no foes')}
 /* items */
 for(const id in ITEMS){try{const m=itemMove(id);if(!m.n)add('item',id+' has no name')}catch(e){add('item',id+' cannot be used: '+e.message)}}
 /* keeps */
 for(const id in KEEPS){const K=KEEPS[id];if(K.move&&!M[K.move])add('keep',id+' gives missing move '+K.move)}
 /* references in the code */
 for(const k of refs.talk)if(!k.endsWith('_')&&!TALK[k])add('talk','runTalk("'+k+'") has no script');
 for(const k of refs.fight)if(!FIGHTS[k])add('fight','startFight("'+k+'") has no fight');
 for(const k of refs.item)if(!ITEMS[k])add('item','give("'+k+'") has no item');
 for(const k of refs.hero)if(!HEROES[k])add('hero','recruit/joinRoster("'+k+'") has no hero');
 const areaOk=k=>!!(AREAS[k]||(typeof O!=='undefined'&&O[k]));
 for(const k of refs.area)if(!areaOk(k))add('area','enterArea("'+k+'") has no area');
 /* every area builds, and every exit goes somewhere that exists */
 const ids=Object.keys(AREAS);for(const id of ids){try{enterArea(id,undefined,undefined,true);const A=AREA;if(!A)throw new Error('no area');
   for(const x of A.exits||[]){if(!areaOk(x.to))add('exit',id+' has a way to missing '+x.to)}}catch(e){add('area',id+' does not build: '+e.message)}}
 return{bad,counts:{moves:Object.keys(M).length,heroes:Object.keys(HEROES).length,foes:Object.keys(FOES).length,fights:Object.keys(FIGHTS).length,items:Object.keys(ITEMS).length,areas:ids.length,talks:refs.talk.length}}},refs);
console.log('checked',JSON.stringify(out.counts));for(const l of out.bad)console.log('FAIL',l);
if(errs.length)console.log('FAIL script errors: '+[...new Set(errs)].slice(0,5).join(' | '));
const n=out.bad.length+(errs.length?1:0);console.log(n?n+' FAILED':'ALL INTEGRITY CHECKS PASS');await b.close();process.exit(n?1:0)})();
