/* THE SEEP: plays a whole campaign headless with a random fight player. Run: node tests/campaign_sweep.js will|erin  (last line starts END and should show m:'ending'). Takes several minutes. */
const {chromium}=require('playwright');const HERO=process.argv[2]||'will';const S=require('os').tmpdir()+'/';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1280,height:720}});
const errs=[];p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errs.push(m.text())});p.on('pageerror',e=>errs.push('PE '+e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(1000);
await p.evaluate((hero)=>{SEATS=[{dev:'kb',prof:0}];SCR=null;newRun(hero);MODE='explore';enterArea('home');window.__speed=6;window.__log=[];
 window.__L=[];window.__auto=setInterval(()=>{try{
  if(CB&&(CB.phase==='lost'||CB.phase==='won')&&!CB._c){CB._c=1;window.__L.push(CB.enc.name+':'+CB.phase+':r'+CB.round)}
  if(MODE==='dialog'&&DLG){IN.kb.a=false;if(DLG.q&&DLG.q[DLG.sel]&&!DLG.q[DLG.sel].ok)DLG.sel=(DLG.sel+1)%DLG.q.length}
  if(MODE==='combat'&&CB&&CB.phase==='move'&&CB.q.length===0){const u=CB.cur,foes=CB.units.filter(t=>alive(t)&&t.team===1);if(!foes.length)return;
   const hurtAlly=CB.units.find(t=>t.team===0&&(t.downed||t.hp<t.mhp*.5));const A=acts(u).filter(m=>!usable(u,m));
   let m=A[(Math.random()*A.length)|0];if(!m){endTurn(u);return}
   let t=m.who==='ally'?(hurtAlly||u):foes.sort((a,b)=>dist(a,u)-dist(b,u))[0];
   if(m.who!=='ally'&&m.sh==='one'&&!reach(u,t,m)){const a=angTo(t,u);u.x=t.x+Math.sin(a)*(t.r+u.r+Math.min(m.rng,10));u.z=t.z+Math.cos(a)*(t.r+u.r+Math.min(m.rng,10))}
   if(m.who==='ally'&&m.sh==='one'&&!reach(u,t,m))t=u;
   window.__log.push(u.name+':'+m.n+':'+outcome(u,m));exec(u,m,{m,x:t.x,z:t.z,dir:angTo(u,t),unit:t===u&&m.who!=='ally'?null:t})}
 }catch(e){window.__err='AUTO '+e.stack}},60)},HERO);
const mash=async(ms)=>{const t0=Date.now();while(Date.now()-t0<ms){const ph=await p.evaluate(()=>MODE==='combat'&&CB?CB.phase:'');if(ph==='move'||ph==='aim'||ph==='anim'){if(ph==='aim')await p.evaluate(()=>{CB.phase='move';CB.aim=null});await p.waitForTimeout(60);const e=await p.evaluate(()=>window.__err||'');if(e){console.log('ERR',e);return false}continue}await p.keyboard.down('Space');await p.waitForTimeout(30);await p.keyboard.up('Space');await p.waitForTimeout(40);
  const st=await p.evaluate(()=>({m:MODE,e:window.__err||''}));if(st.e){console.log('ERR',st.e);return false}if(st.m==='ending')return true;if(st.m==='explore'){await p.waitForTimeout(150);const m2=await p.evaluate(()=>MODE);if(m2==='explore')return true}}console.log('TIMEOUT in',await p.evaluate(()=>MODE+' '+(CB?CB.phase+' cur '+(CB.cur&&CB.cur.name)+' q'+CB.q.length:'')+(DLG?' dlg i'+DLG.i:'')));return false};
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
for(const [n,f] of steps){await p.evaluate(f);const t0=Date.now();const ok=await mash(240000);
 const st=await p.evaluate(()=>JSON.stringify({m:MODE,party:G.party,ro:Object.keys(G.roster).length,lv:G.roster[G.hero].lv,sh:G.shek,shown:G.shown,keeps:G.keeps.length,q:(curStep()||{s:{t:'-'}}).s.t,astra:!!G.roster.astra}));
 console.log(n,ok?'ok':'FAIL',((Date.now()-t0)/1000).toFixed(0)+'s',st);if(!ok){await p.screenshot({path:S+'fail.png'});break}
 if(n==='astra'){ /* first option is wrong on purpose; pick the third */ await p.evaluate(()=>{if(!G.roster.astra){runTalk('astra')}});for(let i=0;i<3;i++){await p.keyboard.press('Space');await p.waitForTimeout(120)}
   await p.evaluate(()=>{if(DLG&&DLG.q)DLG.sel=2});await mash(20000);console.log(' astra2',await p.evaluate(()=>!!G.roster.astra))}
 if(n==='bed'||n==='unrend'||n==='bottie')await p.screenshot({path:S+'after_'+n+'.png'})}
await p.waitForTimeout(500);console.log('END',await p.evaluate(()=>JSON.stringify({m:MODE,e:window.__err,end:ENDING&&ENDING.kind,fl:Object.keys(G.flags).length})));
await p.screenshot({path:S+'end.png'});console.log(await p.evaluate(()=>window.__L.join('  ')));console.log(await p.evaluate(()=>window.__log.length+' moves; sample '+window.__log.slice(0,6).join(' | ')));
console.log([...new Set(errs)].slice(0,10).join('\n'));await b.close()})();
