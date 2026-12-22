// The Quiet Between: one chapter runs into the next, with no menu between.   node tests/handover.cjs [port]
const {chromium}=require('playwright');const P=process.argv[2]||'8765';let bad=0;const ok=(t,v,d='')=>{if(!v)bad++;console.log(`${v?'PASS':'FAIL'}  ${t}${d?'  · '+d:''}`);};
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const one=async(from,name,go,to,want='play')=>{const c=await b.newContext({viewport:{width:480,height:270}}),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
  // watches every frame of the new page for the menu
  await c.addInitScript(()=>{window.__menu=0;const f=()=>{const t=document.getElementById('title');if(t&&!t.hidden&&getComputedStyle(t).visibility!=='hidden'&&getComputedStyle(t).display!=='none')window.__menu++;requestAnimationFrame(f)};requestAnimationFrame(f);});
  await p.goto(`http://localhost:${P}/index.html?nocine&gfx=low#${from}`);await p.waitForFunction(()=>window.QB&&!document.getElementById('start').disabled&&QB.player.ready,null,{timeout:60000});
  if(name!=='menu link'){await p.evaluate(()=>QB.begin());await p.waitForFunction(()=>QB.G.phase==='play',null,{timeout:30000});}
  await Promise.all([p.waitForNavigation({timeout:20000,waitUntil:'load'}).catch(()=>{}),p.evaluate(go)]);
  let card='';await p.waitForFunction(()=>window.QB&&QB.player.ready,null,{timeout:60000});card=await p.evaluate(()=>{const e=document.getElementById('carryT');return e?e.textContent:''});
  if(want==='play'){await p.waitForFunction(()=>QB.G.phase==='play'&&!document.getElementById('carry'),null,{timeout:60000}).catch(()=>{});}else await p.waitForTimeout(3500);
  const r=await p.evaluate(()=>({ph:QB.G.phase,m:QB.MISSION,menu:__menu,left:!!document.getElementById('carry')&&getComputedStyle(document.getElementById('carry')).display!=='none'}));
  ok(`${name}: ${from} to ${to}`,r.m===to&&r.ph===want&&(want==='play'?r.menu===0&&!r.left:r.menu>0)&&!errs.length,`${card} · ${JSON.stringify(r)} ${errs.join('|')}`);await c.close();};
const jobs=[['coldopen','cold open ends',()=>{location.hash='ox'},'ox'],['ox','Next',()=>{QB.endMission('q','s');document.getElementById('next').click()},'berth'],['berth','Play again',()=>{QB.endMission('q','s');document.getElementById('again').click()},'berth'],
 ['struck','Next',()=>{QB.endMission('q','s');document.getElementById('next').click()},'tug'],['tug','a drop',()=>{location.hash='harbor'},'harbor'],['ox','menu link',()=>{location.hash='midwatch'},'midwatch','title']];
await Promise.all([0,1].map(async()=>{while(jobs.length)await one(...jobs.shift());}));await b.close();process.exit(bad?1:0);})();
