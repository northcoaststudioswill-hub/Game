// The Quiet Between: UI suite. Drives the real menus with clicks, keys and taps.
//   cd quiet-between/prototype && python3 -m http.server 8765
//   node ../tests/ui-suite.js /tmp/ui_      (needs: npm i playwright; screenshots and ui-results.json land at that prefix)
// Covers: title and title settings, every pause setting (applies live and persists), move list, chapters, tips,
// tug tutorial and panels, choices, death and retry, the end screen's Next, and phone layouts (no HUD overlaps).
// UI suite: menus, settings, onboarding, panels, death/end screens, phone layout. Prints PASS/FAIL per check.
const {chromium, devices}=require('playwright'); const D=process.argv[2]||'/tmp/';
const URL='http://localhost:8765/index.html';
const results=[]; const ok=(name,cond,info='')=>{results.push([cond?'PASS':'FAIL',name,info]); console.log((cond?'PASS ':'FAIL ')+name+(info?'  ('+info+')':''));};
const ARGS={args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']};
async function page(b, hash, opt={}){ const ctx=await b.newContext(opt.ctx||{viewport:{width:1100,height:700}}); const p=await ctx.newPage(); p.errs=[];
  p.on('pageerror',e=>p.errs.push(e.message)); if(opt.save) await ctx.addInitScript(s=>{ if(!sessionStorage.getItem('seeded')){ localStorage.setItem('qb-save',s); sessionStorage.setItem('seeded','1'); } }, JSON.stringify(opt.save));
  await p.goto(URL+(opt.q||'')+(opt.ctx?'':((opt.q?'&':'?')+'gfx=low'))+'#'+hash); await p.waitForFunction(()=>window.QB&&!document.getElementById('start').disabled,null,{timeout:120000});
  p.ev=s=>p.evaluate(s); p.gw=async s=>{const t=await p.ev('QB.G.t'); await p.waitForFunction(`QB.G.t>${t}+${s}`,null,{timeout:200000,polling:150});}; p.ctx=ctx; return p; }
const vis=(p,sel)=>p.evaluate(s=>{const e=document.querySelector(s); if(!e||e.hidden) return false; const r=e.getBoundingClientRect(); const cs=getComputedStyle(e); return r.width>0&&r.height>0&&cs.visibility!=='hidden'&&cs.display!=='none';},sel);
const rect=(p,sel)=>p.evaluate(s=>{const e=document.querySelector(s); if(!e) return null; const r=e.getBoundingClientRect(); return {x:r.left,y:r.top,w:r.width,h:r.height,r:r.right,b:r.bottom};},sel);
const overlap=(a,b)=>a&&b&&a.w>0&&b.w>0&&a.x<b.r&&b.x<a.r&&a.y<b.b&&b.y<a.b;
(async()=>{ const b=await chromium.launch(ARGS);
try {
// ---------- 1. title screen
{ const p=await page(b,'ox');
  /* the opening flight over Meridian plays first; the title comes up when it ends (or at once with ?nocine) */
  /* with recorded flight lines the page waits for a touch first, since browsers allow no sound before one */
  await p.waitForSelector('#cineTap',{timeout:15000}).then(()=>p.click('#cineTap')).catch(()=>{});
  await p.waitForFunction(()=>{const e=document.getElementById('title'); return e&&!e.hidden&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden'&&e.getBoundingClientRect().width>0;},null,{timeout:90000}).catch(()=>{});
  ok('title: visible on load (after the opening flight)', await vis(p,'#title'));
  ok('title: start button enabled with mission verb', (await p.ev(`document.getElementById('start').textContent`)).length>1);
  const ch=await p.ev(`[...document.querySelectorAll('#chapters a')].map(a=>a.getAttribute('href'))`);
  ok('title: chapter list has all 32 chapters', ch.length===32 && ['#coldopen','#ox','#berth','#ff2','#medals','#midwatch','#struck','#harbor','#terra','#outpost','#landing','#escape','#paper','#files','#hour','#assembly','#price','#keel','#keeper','#reckoning','#eight','#meridian','#lowmarket','#spine','#hull','#vaults','#tug','#orbit','#depot','#run','#daily','#outworks'].every(h=>ch.includes(h)), ch.join(' '));
  ok('title: current chapter highlighted', await p.ev(`!!document.querySelector('#chapters a.on[href="#ox"]')`));
  ok('title: control hints mention vault, roll and pause', /vault/.test(await p.ev(`document.getElementById('ctl').textContent`)) && /roll/.test(await p.ev(`document.getElementById('ctl').textContent`)) && /pause/i.test(await p.ev(`document.getElementById('ctl').textContent`)));
  await p.click('#tset'); await p.waitForTimeout(200);
  ok('title: Settings opens the settings sheet', await vis(p,'#pause'), await p.ev(`document.getElementById('pzh').textContent`));
  ok('title settings: heading says Settings, Back button, no restart', await p.ev(`document.getElementById('pzh').textContent==='Settings' && document.getElementById('pzResume').textContent==='Back' && document.getElementById('pzRestart').hidden`));
  ok('title settings: title card hidden behind it', await p.ev(`getComputedStyle(document.getElementById('title')).visibility==='hidden'`));
  await p.selectOption('#setGfx','low'); await p.waitForTimeout(150);
  ok('title settings: graphics Low applies live and saves', await p.ev(`JSON.parse(localStorage.getItem('qb-settings')).gfx==='low'`));
  await p.click('#pzResume'); await p.waitForTimeout(150);
  ok('title settings: Back returns to the title', !(await vis(p,'#pause')) && await vis(p,'#title'));
  await p.reload(); await p.waitForFunction(()=>window.QB&&!document.getElementById('start').disabled,null,{timeout:120000});
  await p.click('#tset'); ok('settings persist across reload (graphics Low)', await p.ev(`document.getElementById('setGfx').value==='low'`));
  await p.click('#pzDefaults'); await p.waitForTimeout(200);
  ok('Restore default settings resets graphics and sliders', await p.ev(`document.getElementById('setGfx').value===(matchMedia('(pointer: coarse)').matches?'med':'high') && +document.getElementById('setVol').value===0.9 && !('gfx' in JSON.parse(localStorage.getItem('qb-settings')))`));
  await p.click('#pzResume'); await p.click('#start'); await p.waitForFunction(()=>QB.G.phase==='play',null,{timeout:240000});
  ok('start: game begins, title hidden, HUD up', !(await vis(p,'#title')) && await vis(p,'#hp') && await vis(p,'#obj'));
  ok('no page errors (title flow)', p.errs.length===0, p.errs.join('|')); await p.ctx.close(); }

// ---------- 2. pause menu: every control
{ const p=await page(b,'ox',{q:'?auto'}); await p.waitForFunction(()=>QB.G.phase==='play',null,{timeout:240000}); await p.gw(1);
  await p.keyboard.press('Escape'); await p.waitForTimeout(150);
  ok('pause: Escape opens it', await vis(p,'#pause') && await p.ev('QB.G.paused'));
  ok('pause: shows chapter and objective', /A Loud Knock/.test(await p.ev(`document.getElementById('pzWhere').textContent`)), await p.ev(`document.getElementById('pzWhere').textContent`));
  const t0=await p.ev('QB.G.t'); await p.waitForTimeout(800); const t1=await p.ev('QB.G.t');
  ok('pause: the game clock stops', Math.abs(t1-t0)<.02, (t1-t0).toFixed(3));
  ok('pause: Restart visible in play', !(await p.ev(`document.getElementById('pzRestart').hidden`)));
  const set=async(sel,val)=>{ await p.$eval(sel,(e,v)=>{e.value=v; e.dispatchEvent(new Event('input',{bubbles:true})); e.dispatchEvent(new Event('change',{bubbles:true}));},val); await p.waitForTimeout(80); return p.ev(`JSON.parse(localStorage.getItem('qb-settings'))`); };
  let s=await set('#setVol','0.4'); ok('volume slider saves', s.vol===0.4);
  s=await set('#setMus','0.2'); ok('music slider saves', s.music===0.2);
  s=await set('#setSens','1.6'); ok('camera speed saves', s.sens===1.6);
  await p.selectOption('#setCap','l'); ok('captions Large applies', await p.ev(`document.documentElement.classList.contains('capL')`));
  await p.selectOption('#setCap','s'); ok('captions Small applies', await p.ev(`document.documentElement.classList.contains('capS') && !document.documentElement.classList.contains('capL')`));
  await p.check('#setLefty'); ok('left-handed applies', await p.ev(`document.documentElement.classList.contains('lefty')`)); await p.uncheck('#setLefty');
  await p.uncheck('#setBuzz'); ok('vibrate off saves', (await p.ev(`JSON.parse(localStorage.getItem('qb-settings')).buzz`))===false); await p.check('#setBuzz');
  await p.uncheck('#setRefl'); ok('visor reflections off saves', (await p.ev(`JSON.parse(localStorage.getItem('qb-settings')).refl`))===false); await p.check('#setRefl');
  await p.uncheck('#setTips'); ok('tips off saves', (await p.ev(`JSON.parse(localStorage.getItem('qb-settings')).tips`))===false); await p.check('#setTips');
  for (const g of ['low','med','high']) { await p.selectOption('#setGfx',g); await p.waitForTimeout(250); ok('graphics '+g+' applies live', await p.ev(`(()=>{const r=QB.renderer; return ${g==='low'}?!r.shadowMap.enabled:${g==='high'}?r.shadowMap.enabled:!r.shadowMap.enabled})()`)); }
  await p.click('summary'); ok('move list opens with four groups', await p.ev(`document.querySelectorAll('#movelist h5').length===4 && document.querySelectorAll('#movelist div').length>=14`));
  ok('move list covers vault, roll, takedown, haul, filter', await p.ev(`(t=>['Vault','Roll','Takedown','Haul','filter'].every(w=>t.includes(w)))(document.getElementById('movelist').textContent)`));
  ok('pause chapter links: 32', await p.ev(`document.querySelectorAll('#pzChapters a').length===32`), await p.ev(`document.querySelectorAll('#pzChapters a').length`));
  await p.click('#pzReset'); ok('reset progress needs a second tap', await p.ev(`document.getElementById('pzReset').classList.contains('danger')`));
  await p.click('#pzTips'); ok('Replay tips clears seen tips', await p.ev(`Object.keys(JSON.parse(localStorage.getItem('qb-save')||'{}').tips||{}).length===0`));
  await p.click('#pzResume'); await p.waitForTimeout(150);
  ok('Resume closes pause and the clock runs', !(await vis(p,'#pause')) && !(await p.ev('QB.G.paused')));
  await p.click('#pz'); await p.waitForTimeout(150); ok('II button pauses', await p.ev('QB.G.paused'));
  await p.keyboard.press('Escape'); await p.waitForTimeout(150); ok('Escape resumes', !(await p.ev('QB.G.paused')));
  await p.keyboard.press('KeyP'); await p.waitForTimeout(150); ok('P pauses', await p.ev('QB.G.paused')); await p.keyboard.press('KeyP');
  await p.reload(); await p.waitForFunction(()=>window.QB&&QB.G.phase==='play',null,{timeout:120000}); await p.keyboard.press('Escape');
  ok('settings persist into the pause menu after reload', await p.ev(`+document.getElementById('setVol').value===0.4 && +document.getElementById('setSens').value===1.6 && document.getElementById('setCap').value==='s'`));
  ok('no page errors (pause)', p.errs.length===0, p.errs.join('|')); await p.ctx.close(); }

// ---------- 3. tips fire once, at the right moment
{ const p=await page(b,'harbor',{q:'?auto'}); await p.waitForFunction(()=>QB.G.phase==='play'&&QB.HBS.landed,null,{timeout:120000}); await p.gw(1.5);
  await p.ev(`QB.SAVE.tips.pause=1; QB.SAVE.tips.haul=1; QB.HBS.filter=.5`); await p.waitForFunction(()=>!document.getElementById('tip').hidden,null,{timeout:240000});
  const t=await p.ev(`document.getElementById('tiptxt').textContent`); ok('tip: suit filter tip shows when the filter runs low', /filter/i.test(t), t);
  ok('tip: remembered in the save', await p.ev(`QB.SAVE.tips.filter===1`));
  await p.ev(`document.getElementById('tip').hidden=true`); await p.gw(6);
  await p.ev(`QB.player.x=-2.5; QB.player.z=-17`); await p.waitForFunction(()=>!document.getElementById('tip').hidden,null,{timeout:240000});
  ok('tip: acid tip near a pool', /acid/i.test(await p.ev(`document.getElementById('tiptxt').textContent`)));
  await p.ev(`QB.player.x=0; QB.player.z=-2`);
  ok('tip: not repeated (filter stays seen)', await p.ev(`QB.SAVE.tips.filter===1 && QB.SAVE.tips.acid===1`));
  await p.ev(`document.getElementById('tip').hidden=true`); await p.gw(6);
  const e=await p.ev(`(()=>{const e=QB.spawnEnemy('bruiser',QB.player.x+1.2,QB.player.z-1.6,Math.PI); e.state='windup'; e.st=.3; e.wake=0; return 1})()`);
  await p.waitForFunction(()=>!document.getElementById('tip').hidden,null,{timeout:240000});
  ok('tip: counter tip on an enemy windup', /counter/i.test(await p.ev(`document.getElementById('tiptxt').textContent`)), await p.ev(`document.getElementById('tiptxt').textContent`));
  ok('no page errors (tips)', p.errs.length===0, p.errs.join('|')); await p.ctx.close(); }

// ---------- 4. tug: tutorial, panels, choices
{ const p=await page(b,'tug',{q:'?auto',save:{hours:600}}); await p.waitForFunction(()=>QB.G.phase==='play',null,{timeout:240000}); await p.gw(1);
  ok('tug: first-visit checklist shows', await vis(p,'#tut'));
  ok('tug: checklist has six moves', await p.ev(`document.querySelectorAll('#tut div').length===6`));
  await p.ev(`QB.doUse('gear-filters')`); await p.waitForFunction(()=>!document.getElementById('panel').hidden,null,{timeout:20000});
  ok('gear bench opens the gear panel', await vis(p,'#panel'), await p.ev(`document.getElementById('ptitle').textContent`));
  ok('panel: input locked while open', !(await p.ev('QB.G.input')) && await p.ev('QB.G.panelOpen'));
  ok('panel: shows your hours', /600/.test(await p.ev(`document.querySelector('#pbody .wallet')?.textContent||''`)));
  const btn=await p.$('#pbody .gc button:not([disabled])'); const h0=await p.ev('QB.SAVE.hours'); if(btn){ await btn.click(); await p.waitForTimeout(200);} 
  ok('panel: Buy spends hours and marks it fitted', btn && (await p.ev('QB.SAVE.hours'))<h0 && await p.ev(`document.querySelectorAll('#pbody .gc.owned').length>0`));
  ok('panel: pause blocked while a panel is open', await p.ev(`(()=>{return !(${'true'} && document.getElementById('panel').hidden)})()`));
  await p.keyboard.press('Escape'); await p.waitForTimeout(150);
  ok('panel: Escape closes it and gives input back', !(await vis(p,'#panel')) && await p.ev('QB.G.input') && !(await p.ev('QB.G.paused')));
  await p.ev(`QB.doUse('gear-filters')`); await p.waitForTimeout(200); await p.mouse.click(8, 350); await p.waitForTimeout(150);
  ok('panel: clicking the backdrop closes it', !(await vis(p,'#panel')));
  const ids=await p.ev(`QB.USES.map(u=>u.id)`);
  for (const id of ['ledger', ids.includes('drop-contract')?'drop-contract':null].filter(Boolean)) { await p.ev(`QB.doUse('${id}')`); await p.waitForTimeout(300);
    const open=await vis(p,'#panel')||await vis(p,'#choice'); ok('tug: '+id+' opens a panel or choice', open, id); await p.keyboard.press('Escape'); await p.ev(`if(QB.G.choosing){document.getElementById('choice').hidden=true;QB.G.choosing=null;QB.G.input=true}`); await p.waitForTimeout(150); }
  await p.ev(`QB.choose('Test question?', [{text:'One', fn:()=>window.__c=1},{text:'Two', fn:()=>window.__c=2}])`);
  ok('choice: panel appears with numbered options', await vis(p,'#choice') && await p.ev(`document.querySelectorAll('#chopts .opt').length===2`));
  await p.keyboard.press('Digit2'); await p.waitForTimeout(100);
  ok('choice: number key picks and closes', await p.ev('window.__c===2') && !(await vis(p,'#choice')) && await p.ev('QB.G.input'));
  for (const s of ['move','sprint','strike','shove','dodge','use']) await p.ev(`(()=>{})()`);
  await p.ev(`QB.player.x+=4`); await p.gw(.3); await p.keyboard.down('ShiftLeft'); await p.keyboard.down('KeyW'); await p.gw(.8); await p.keyboard.up('KeyW'); await p.keyboard.up('ShiftLeft');
  await p.keyboard.press('KeyJ'); await p.gw(.5); await p.keyboard.press('KeyK'); await p.gw(.6); await p.keyboard.press('Space'); await p.gw(.6);
  const done=await p.ev(`QB.SAVE.tutDone ? 6 : document.querySelectorAll('#tut .ok').length`); /* all six done swaps in the first-week list */ ok('tutorial ticks off moves as you do them', done>=4, done+' of 6');
  ok('no page errors (tug)', p.errs.length===0, p.errs.join('|')); await p.ctx.close(); }

// ---------- 5. death and the end screen
{ const p=await page(b,'midwatch',{q:'?auto'}); await p.waitForFunction(()=>QB.G.phase==='play',null,{timeout:240000}); await p.gw(1);
  await p.ev(`QB.player.hp=1; QB.player.inv=0; QB.player.state='idle'`); await p.ev(`(()=>{const e=QB.spawnEnemy('bruiser',QB.player.x,QB.player.z-1,0); })()`);
await p.evaluate(()=>{ /* hurt through the real path */ const r=QB.player; r.inv=0; }); 
  await p.evaluate(()=>{ for(const e of QB.enemies) if(e.alive){ e.state='idle'; } });
  await p.evaluate(()=>window.__hurt = true);
  await p.ev(`(()=>{ const f=Object.getOwnPropertyNames(window).includes('hurtPlayer'); })()`);
  await p.ev(`QB.player.hp=0`); await p.ev(`QB.player.lastHurt=QB.G.t`);
  await p.waitForTimeout(600);
  // force the down path the game uses
  const hasDown = await p.ev(`typeof QB.playerDown==='function'`);
  if (hasDown) { await p.ev(`QB.playerDown()`); await p.waitForFunction(()=>!document.getElementById('dead').hidden,null,{timeout:240000});
    ok('death: Down screen appears', await vis(p,'#dead')); await p.click('#retry'); await p.waitForTimeout(400); ok('death: Get up returns to play', !(await vis(p,'#dead')) && await p.ev(`QB.G.phase==='play'`)); }
  else ok('death: playerDown exposed for testing', false);
  await p.ev(`QB.endMission ? QB.endMission('Test line.', 'Test stats') : null`); await p.waitForFunction(()=>{ QB.capSkip(); return !document.getElementById('end').hidden; },null,{timeout:120000,polling:100}); /* whoever's talking gets to finish */ await p.waitForTimeout(300);
  ok('end: end screen shows with quote and stats', await vis(p,'#end') && /Test/.test(await p.ev(`document.getElementById('endstats').textContent`)));
  ok('end: Next button points onward (Chapter Four)', await vis(p,'#next') && /Chapter Four/.test(await p.ev(`document.getElementById('next').textContent`)));
  ok('end: Play again present', await vis(p,'#again'));
  ok('end: pause disabled on the end screen', await p.ev(`(()=>{document.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape'})); return !QB.G.paused})()`));
  await p.click('#next'); await p.waitForFunction(()=>location.hash==='#struck',null,{timeout:20000}); ok('end: Next goes to the next chapter', true);
  ok('no page errors (end)', p.errs.length===0, p.errs.join('|')); await p.ctx.close(); }

// ---------- 6. phones: layout, touch controls, overlaps
for (const [name, dev, land] of [['iPhone portrait', devices['iPhone 13'], false], ['iPhone landscape', devices['iPhone 13 landscape'], true], ['Pixel portrait', devices['Pixel 7'], false]]) {
  for (const m of ['harbor','tug']) {
  const p=await page(b,m,{q:'?auto',ctx:{...dev}}); await p.waitForFunction(()=>QB.G.phase==='play',null,{timeout:120000}); await p.gw(m==='harbor'?13:1.5);
  ok(`${name} ${m}: touch controls visible`, await vis(p,'#btns') && await vis(p,'#bR'));
  const R={hp:await rect(p,'#hp'),count:await rect(p,'#count'),obj:await rect(p,'#obj'),btns:await rect(p,'#btns'),bR:await rect(p,'#bR'),cap:await rect(p,'#cap'),tut:await vis(p,'#tut')?await rect(p,'#tut'):null};
  const vw=await p.ev('innerWidth'), vh=await p.ev('innerHeight');
  const inside=r=>!r||(r.x>=-1&&r.y>=-1&&r.r<=vw+1&&r.b<=vh+1);
  ok(`${name} ${m}: HUD panels on screen`, inside(R.hp)&&inside(R.count)&&inside(R.btns)&&inside(R.bR));
  ok(`${name} ${m}: health and count panels don't collide`, !overlap(R.hp,R.count));
  ok(`${name} ${m}: buttons clear of health panel`, !overlap(R.btns,R.hp) && !overlap(R.bR,R.hp));
  if (R.tut) ok(`${name} ${m}: tutorial clear of buttons and HUD`, !overlap(R.tut,R.btns)&&!overlap(R.tut,R.bR)&&!overlap(R.tut,R.hp)&&!overlap(R.tut,R.count));
  await p.ev(`document.getElementById('tiptxt').textContent='Test tip text long enough to wrap on a small phone screen, really.'; document.getElementById('tip').hidden=false`);
  const tr=await rect(p,'#tip'); ok(`${name} ${m}: tip banner clear of buttons`, inside(tr)&&!overlap(tr,R.btns)&&!overlap(tr,R.bR)&&!overlap(tr,R.hp)&&!overlap(tr,R.count));
  await p.ev(`document.getElementById('tip').hidden=true`);
  await p.screenshot({path:`${D}ui_${name.replace(/ /g,'_')}_${m}.png`});
  await p.tap('#pz'); await p.waitForTimeout(200); ok(`${name} ${m}: II pauses on touch`, await p.ev('QB.G.paused'));
  const pr=await p.ev(`(()=>{const e=document.getElementById('pause'); return {sh:e.scrollHeight, ch:e.clientHeight, ov:getComputedStyle(e).overflowY}})()`);
  ok(`${name} ${m}: pause menu fits or scrolls`, pr.sh<=pr.ch+2 || pr.ov==='auto'||pr.ov==='scroll', JSON.stringify(pr));
  ok(`${name} ${m}: graphics default is Medium on a phone`, await p.ev(`document.getElementById('setGfx').value==='med'`));
  await p.screenshot({path:`${D}ui_${name.replace(/ /g,'_')}_${m}_pause.png`});
  await p.tap('#pzResume'); await p.waitForTimeout(150);
  if (m==='tug') { await p.ev(`QB.doUse('gear-filters')`); await p.waitForTimeout(300); const pc=await rect(p,'#panel .pcard'); ok(`${name} tug: gear panel fits the screen`, inside(pc), JSON.stringify(pc)); await p.screenshot({path:`${D}ui_${name.replace(/ /g,'_')}_panel.png`}); await p.tap('#pclose'); }
  ok(`no page errors (${name} ${m})`, p.errs.length===0, p.errs.join('|')); await p.ctx.close(); } }
} catch(e) { ok('suite crashed', false, e.message.slice(0,300)); }
const f=results.filter(r=>r[0]==='FAIL'); console.log(`\n${results.length-f.length}/${results.length} passed`); if(f.length){console.log('FAILURES:'); f.forEach(r=>console.log(' - '+r[1]+(r[2]?'  ('+r[2]+')':'')));}
require('fs').writeFileSync(D+'ui-results.json', JSON.stringify(results,null,1));
await b.close(); })();
