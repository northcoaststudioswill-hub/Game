// The Quiet Between: chapter sweep. In every chapter the autopilot (tests/bot.js) plays ~25 s of game time; reports page and
// console errors, "undefined"/"NaN"/"[object" in visible text, and non-finite positions. One line per chapter, then the problems.
//   cd quiet-between/prototype && python3 -m http.server 8765
//   node ../tests/chapter-sweep.cjs 8765                     (all 25 chapters, ~20 min under software GL)
//   node ../tests/chapter-sweep.cjs 8765 ox midwatch tug     (just these)
const {chromium}=require('playwright');const fs=require('fs');const PORT=process.argv[2]||'8765';const ALL='coldopen ox berth ff2 medals midwatch struck harbor terra outpost landing escape paper files hour assembly price keel keeper reckoning eight meridian lowmarket spine hull vaults tug orbit depot run daily outworks'.split(' '),hs=process.argv.length>3?process.argv.slice(3):ALL;const bot=fs.readFileSync(__dirname+'/bot.js','utf8');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for(const h of hs){const ctx=await b.newContext({viewport:{width:1100,height:640}});const p=await ctx.newPage();const errs=[],warns=new Set();
p.on('pageerror',e=>errs.push(e.message+' @'+((e.stack||'').split('\n')[1]||'').trim().slice(0,90)));p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text().slice(0,160));else if(m.type()==='warning')warns.add(m.text().slice(0,120));});
await p.goto(`http://localhost:${PORT}/index.html?nocine`);await p.evaluate(()=>localStorage.setItem('qb-save',JSON.stringify({coldOpen:1,onboarded:1,tutDone:1,weekDone:1,hours:300})));
await p.goto(`http://localhost:${PORT}/index.html?nocine#`+h);const bad=new Set();let res='';
try{await p.waitForFunction(()=>window.QB&&!document.getElementById('start').disabled,null,{timeout:240000});await p.click('#start');await p.waitForFunction(()=>QB.G.phase==='play',null,{timeout:240000});
await p.evaluate(bot);const t0=await p.evaluate('QB.G.t');
for(let i=0;i<200;i++){const s=await p.evaluate(()=>{const txt=[...document.querySelectorAll('#hud *, #cap, #obj, #hint, #tip, #choice, #panel')].filter(e=>e.offsetParent&&e.children.length===0).map(e=>e.textContent).join(' ¦ ');const P=QB.player;return {t:QB.G.t,ph:QB.G.phase,txt,pos:[P.x,P.y||0,P.z,P.hp]};});
  for(const m of (s.txt.match(/[^¦]{0,40}(undefined|NaN|\[object|null\b)[^¦]{0,30}/g)||[]))bad.add('text: '+m.trim());
  if(s.pos.some(v=>!isFinite(v)))bad.add('position not finite '+JSON.stringify(s.pos));
  if(s.t>t0+25||s.ph==='end')break;await p.waitForTimeout(400);}
res=await p.evaluate(()=>`${QB.G.phase} t=${QB.G.t.toFixed(0)} hp=${QB.player.hp.toFixed(0)} deaths=${BOT.deaths()} obj="${(document.getElementById('obj')||{}).textContent||''}"`);}catch(e){errs.push('TIMEOUT '+e.message.split('\n')[0]);}
console.log(`${h}: ${res}\n   errors: ${errs.join(' | ')||'none'}${bad.size?'\n   BAD: '+[...bad].join(' | '):''}${warns.size?'\n   warnings: '+[...warns].slice(0,4).join(' | '):''}`);await ctx.close();}
await b.close();})();
