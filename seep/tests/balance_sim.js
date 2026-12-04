/* THE SEEP: balance by auto-play. Walks the story like the sweep does and, at every fight, plays that exact fight
   RUNS times with the fight brain (81_auto.js) on every hero, from the same party, place and level. Then it puts
   everything back and lets the story go on. At three fights it also benches every hero it can get in the fourth slot.
   Run:  cd seep && python3 build.py && node tests/balance_sim.js will 8 > /tmp/balance_will.txt
   Needs Playwright with Chromium. Takes a while. Numbers are from auto-play, not from people. */
const {chromium}=require('playwright'),path=require('path');const HERO=process.argv[2]||'will',RUNS=+(process.argv[3]||8);
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:960,height:540}});
const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message));
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(1000);
await p.evaluate(({hero,RUNS})=>{SEATS=[{dev:'kb',prof:0}];SCR=null;newRun(hero);MODE='explore';enterArea('home');
 window.__L=[];window.SIM={fights:[],bench:[]};
 /* ---- the simulator ---- */
 const sf=startFight;let busy=false;window.__simBusy=()=>busy;
 const tally={dmg:{},heal:{},turns:{},wilts:0};
 const wrapH=hurt;hurt=function(t,n,src,col){if(busy&&CB){const a=src||CB.cur;if(a&&a.hero&&t.team!==a.team){const k=a.hero;tally.dmg[k]=(tally.dmg[k]||0)+Math.min(n,Math.max(0,t.hp))}if(t.hero&&t.hp-n<=0&&!t.downed)tally.wilts++}return wrapH.apply(this,arguments)};
 const wrapHe=heal;heal=function(t,n){if(busy&&CB&&CB.cur&&CB.cur.hero&&t.hero){const k=CB.cur.hero;tally.heal[k]=(tally.heal[k]||0)+Math.max(0,Math.min(n,t.mhp-t.hp))}return wrapHe.apply(this,arguments)};
 const wrapBT=beginTurn;beginTurn=function(u){if(busy&&u&&u.hero)tally.turns[u.hero]=(tally.turns[u.hero]||0)+1;return wrapBT.apply(this,arguments)};
 const snapG=()=>JSON.stringify(G),putG=s=>{const o=JSON.parse(s);for(const k of Object.keys(G))delete G[k];Object.assign(G,o)};
 const once=enc=>{tally.dmg={};tally.heal={};tally.turns={};tally.wilts=0;sf(enc);const C=CB;let n=0;
  while(CB===C&&C.phase!=='won'&&C.phase!=='lost'&&n<12000){combatUpdate(1/20);n++;if(n%60===0){FXS.length=0;FLOATS.length=0}for(const u of C.units)if(u.dead)u.gone=true}
  const heroes=C.units.filter(u=>u.hero);return{res:C.phase==='won'||C.phase==='lost'?C.phase:'stuck',rounds:C.round,wilts:tally.wilts,hp:heroes.reduce((a,u)=>a+Math.max(0,u.hp)/u.mhp,0)/heroes.length,
   party:heroes.map(u=>u.hero),dmg:Object.assign({},tally.dmg),heal:Object.assign({},tally.heal),turns:Object.assign({},tally.turns)}};
 const runSet=(enc,party)=>{const g=snapG(),pos=PA.map(a=>({h:a.hero,x:a.x,z:a.z,f:a.face})),mode=MODE,dlg=DLG,near=NEAR,mk=musKey,au=OPT.auto,bs=OPT.bspd;const out=[];
  busy=true;OPT.auto=2;OPT.bspd=0;
  try{for(let i=0;i<RUNS;i++){putG(g);if(party){G.party=party.slice();syncParty()}
    for(const a of PA){const q=pos.find(q=>q.h===a.hero)||pos[0];a.x=q.x+(q.h===a.hero?0:8);a.z=q.z;a.face=q.f;pushOut(a,a.r)}
    out.push(once(enc));CB=null}}
  finally{busy=false;OPT.auto=au;OPT.bspd=bs;putG(g);syncParty();for(const a of PA){const q=pos.find(q=>q.h===a.hero);if(q){a.x=q.x;a.z=q.z;a.face=q.f}}MODE=mode;DLG=dlg;NEAR=near;musKey=mk;CB=null;FXS.length=0;FLOATS.length=0}
  return out};
 const BENCH={bottie:1,grubmom:1,shades:1},TRADES=['baker','roofer','post','bees'];
 startFight=function(enc){const id=typeof enc==='string'?enc:enc.id;const E=typeof enc==='string'?Object.assign({id},FIGHTS[id]):enc;
  if(!busy&&id){try{const lv=Math.round(G.party.reduce((a,h)=>a+G.roster[h].lv,0)/G.party.length);
    SIM.fights.push({id,tier:E.tier,lv,party:G.party.slice(),runs:runSet(enc,null)});
    if(BENCH[id]){const base=[G.hero,'louie','marcus'].filter(h=>G.roster[h]),pool=Object.keys(HEROES).filter(h=>h!=='nb'&&!base.includes(h));
     for(const h of pool.concat(TRADES.map(t=>'nb:'+t))){const g=snapG();
      try{let hid=h;if(h.startsWith('nb:')){hid='nb';G.nb=Object.assign({},G.nb||{},{trade:h.slice(3)});if(!G.roster.nb)joinRoster('nb',lv);frame&&0}
       else{if(!HEROES[h].moves||!HEROES[h].moves.length)continue;if(!G.roster[h])joinRoster(h,lv)}
       if(hid==='nb'&&window.__nbApply)window.__nbApply();
       G.roster[hid].lv=lv;const s=heroStats(hid);G.roster[hid].hp=s.mhp;G.roster[hid].light=s.mlight;
       SIM.bench.push({at:id,lv,hero:h,cls:HEROES[hid].cls||'',party:base.concat([hid]),runs:runSet(enc,base.concat([hid]))})}catch(e){SIM.bench.push({at:id,hero:h,err:String(e).slice(0,160)})}
      finally{putG(g)}}}}
   catch(e){window.__err='SIM '+e.stack}}
  return sf.apply(this,arguments)};
 /* ---- the story's own fights are played by the fight brain too ---- */
 window.__auto=setInterval(()=>{try{
  if(CB&&(CB.phase==='lost'||CB.phase==='won')&&!CB._c){CB._c=1;window.__L.push(CB.enc.name+':'+CB.phase+':r'+CB.round)}
  if(MODE==='dialog'&&DLG){IN.kb.a=false;if(DLG.q&&DLG.q[DLG.sel]&&!DLG.q[DLG.sel].ok)DLG.sel=(DLG.sel+1)%DLG.q.length}
  if(!busy)OPT.auto=MODE==='combat'?2:0;
 }catch(e){window.__err='AUTO '+e.stack}},60)},{hero:HERO,RUNS});
const mash=async(ms)=>{const t0=Date.now();while(Date.now()-t0<ms){const ph=await p.evaluate(()=>MODE==='combat'&&CB?CB.phase:'');if(ph&&ph!=='won'&&ph!=='lost'){await p.waitForTimeout(80);const e=await p.evaluate(()=>window.__err||'');if(e){console.log('ERR',e);return false}continue}
  await p.keyboard.down('Space');await p.waitForTimeout(30);await p.keyboard.up('Space');await p.waitForTimeout(40);
  const st=await p.evaluate(()=>({m:MODE,e:window.__err||''}));if(st.e){console.log('ERR',st.e);return false}if(st.m==='ending')return true;if(st.m==='explore'){await p.waitForTimeout(150);const m2=await p.evaluate(()=>MODE);if(m2==='explore')return true}}
  console.log('TIMEOUT in',await p.evaluate(()=>MODE+' '+(CB?CB.phase+' cur '+(CB.cur&&CB.cur.name):'')));return false};
const steps=[['intro',()=>{}],['bed',()=>{enterArea('hearth',0,70)}],['hatch0',()=>runTalk(hatchTalk('hearth'))],['thorn',()=>runTalk('thornback')],['rest1',()=>runTalk('rest')],['marcus',()=>runTalk('marcus_home')],['sav',()=>runTalk('sav_home')],['derek',()=>runTalk('derek_home')],
 ['thorn2',()=>runTalk('thornback')],['rest2',()=>runTalk('rest')],['meadow',()=>enterArea('meadow')],['grok',()=>runTalk('grok')],['fable',()=>runTalk('fable')],['astra',()=>{runTalk('astra');DLG&&(window.__astra=1)}],
 ['woods',()=>enterArea('woods')],['ranger',()=>runTalk('ranger')],['david',()=>{G.shek+=50;runTalk('david')}],['kael',()=>runTalk('kael')],['unrend',()=>runTalk('unrend_pre')],
 ['town',()=>enterArea('town')],['mama',()=>runTalk('mama')],['ruby',()=>runTalk('ruby')],['gas',()=>runTalk('gasguy')],['corbin',()=>runTalk('corbin')],['bottie',()=>runTalk('bottie_pre')],['bibi',()=>runTalk('bibi')],
 ['hearth',()=>enterArea('hearth')],['thorn3',()=>runTalk('thornback')],['rest3',()=>runTalk('rest')],['portal',()=>runTalk('portal')],['feed',()=>runTalk('feed_pre')],['self',()=>runTalk(G.hero==='will'?'hollow_pre':'bedboss_pre')],['algo',()=>runTalk('algo_pre')],['thorn4',()=>runTalk('thornback')],['rest4',()=>runTalk('rest')],
 ['coast',()=>{enterArea('coast');runTalk('bessling_pre')}],['nl1',()=>runTalk('northlight')],['job',()=>runTalk('jobsite')],
 ['deep',()=>{enterArea('deep');runTalk('burrows_pre')}],['grubmom',()=>runTalk('grubmom_pre')],['dking',()=>runTalk('dking_pre')],['core',()=>runTalk('core')],
 ['roof',()=>{enterArea('roof');runTalk('arcade')}],['ko2',()=>runTalk('arcade')],['ko3',()=>runTalk('arcade')],
 ['peak',()=>{enterArea('peak');runTalk('alphas_pre')}],['first',()=>runTalk('first_pre')],['pip',()=>runTalk('pip')],['dc',()=>runTalk('datacenter')],
 ['drawer',()=>{enterArea('drawer');runTalk('hand_pre')}],['beds',()=>{enterArea('hearth');runTalk('rest')}],['beds2',()=>runTalk('beds_pre')],['caps',()=>{G.shek+=100;runTalk(capsTalk())}],
 ['tent',()=>{enterArea('meadow');runTalk('tent4')}],['nl2',()=>{enterArea('coast');runTalk('northlight')}],['bessie',()=>runTalk('bessie')],
 ['tun',()=>{enterArea('tunnels');runTalk('tunnels_in')}],['hatch',()=>runTalk(hatchTalk('coast'))],['eye',()=>runTalk('eye')],['collect',()=>{enterArea('tunnels');runTalk('collect_pre')}],['road',()=>runTalk('road_marcus')],['door',()=>runTalk('clockdoor')],['cellar',()=>runTalk('cellar_in')],['shades',()=>runTalk('shades_pre')],['oracle',()=>runTalk('oracle_pre')]];
await p.evaluate(()=>{OPT.bspd=2});
for(const [n,f] of steps){await p.evaluate(f);const ok=await mash(300000);process.stderr.write(n+(ok?' ':' FAIL ')+'\n');if(!ok)break}
const S=await p.evaluate(()=>window.SIM),story=await p.evaluate(()=>window.__L);
/* ---- the report ---- */
const pct=x=>Math.round(x*100)+'%',avg=(a,f)=>a.length?a.reduce((s,x)=>s+f(x),0)/a.length:0;
console.log('THE SEEP balance by auto-play  ·  '+HERO+'  ·  '+RUNS+' runs per fight  ·  difficulty KEEPER\n');
console.log('FIGHT        TIER LV  WIN   ROUNDS WILTS HP-LEFT  PARTY');
for(const F of S.fights){const R=F.runs;console.log(F.id.padEnd(12),String(F.tier).padStart(3),String(F.lv).padStart(3),pct(avg(R,r=>r.res==='won'?1:0)).padStart(5),avg(R,r=>r.rounds).toFixed(1).padStart(7),avg(R,r=>r.wilts).toFixed(1).padStart(5),pct(avg(R,r=>r.hp)).padStart(8),' '+F.party.join(','),R.some(r=>r.res==='stuck')?' (some stuck)':'')}
const per={};for(const F of S.fights)for(const r of F.runs)for(const h of r.party){const q=per[h]=per[h]||{d:0,he:0,t:0};q.d+=r.dmg[h]||0;q.he+=r.heal[h]||0;q.t+=r.turns[h]||0}
console.log('\nPER HERO, STORY FIGHTS (per turn)\nHERO      TURNS  DMG/T  HEAL/T');for(const[h,q]of Object.entries(per).sort((a,b)=>b[1].d/b[1].t-a[1].d/a[1].t))console.log(h.padEnd(9),String(q.t).padStart(6),(q.d/Math.max(1,q.t)).toFixed(1).padStart(6),(q.he/Math.max(1,q.t)).toFixed(1).padStart(7));
for(const at of [...new Set(S.bench.map(x=>x.at))]){const B=S.bench.filter(x=>x.at===at);console.log('\nBENCH AT '+at+' (lv '+(B[0]&&B[0].lv)+', party '+(B.find(x=>x.party)||{party:[]}).party.slice(0,3).join(',')+' + the hero below)\nHERO           WIN   ROUNDS WILTS HP-LEFT  DMG/T  HEAL/T  CLASS');
 for(const x of B.filter(x=>x.runs).sort((a,b)=>avg(b.runs,r=>r.res==='won')-avg(a.runs,r=>r.res==='won')||avg(b.runs,r=>r.hp)-avg(a.runs,r=>r.hp))){const R=x.runs,h=x.hero.startsWith('nb:')?'nb':x.hero,t=avg(R,r=>r.turns[h]||0);
  console.log(x.hero.padEnd(14),pct(avg(R,r=>r.res==='won'?1:0)).padStart(5),avg(R,r=>r.rounds).toFixed(1).padStart(7),avg(R,r=>r.wilts).toFixed(1).padStart(5),pct(avg(R,r=>r.hp)).padStart(8),(avg(R,r=>r.dmg[h]||0)/Math.max(1,t)).toFixed(1).padStart(6),(avg(R,r=>r.heal[h]||0)/Math.max(1,t)).toFixed(1).padStart(7),'  '+x.cls)}
 for(const x of B.filter(x=>x.err))console.log(x.hero.padEnd(14),'could not bench: '+x.err)}
console.log('\nSTORY FIGHTS AS PLAYED: '+story.join('  '));
console.log('\nERRORS',[...new Set(errs)].slice(0,8).join(' | ')||'none');await b.close()})();
