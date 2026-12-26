import { createRequire } from 'module'; import { spawn } from 'child_process'; const { chromium } = createRequire(import.meta.url)('playwright');
const s=spawn('node',['/home/user/Game/fourth/tools/serve.mjs','8461'],{stdio:'ignore',env:{...process.env,PORT:'8461'}}); await new Promise(r=>setTimeout(r,800));
const b=await chromium.launch(); const p=await b.newPage({viewport:{width:960,height:540}}); const err=[]; p.on('pageerror',e=>err.push(e.message)); p.on('console',m=>m.type()==='error'&&err.push(m.text()));
await p.goto(process.env.URL||'http://localhost:8461/?q=low'); let n=0; const shot=()=>p.screenshot({path:`/tmp/f/${String(n++).padStart(2,'0')}.png`});
await p.waitForFunction(()=>window.G?.game?.state==='title',null,{timeout:60000}); await p.waitForTimeout(1500); await shot();
await p.keyboard.press('Space'); await p.waitForTimeout(700); await shot(); await p.keyboard.press('Enter'); await p.waitForTimeout(900); await shot();
await p.keyboard.down('Space'); await p.keyboard.down('Enter'); await p.waitForFunction(()=>/LET GO/.test(document.querySelector('.mid')?.textContent||''),null,{timeout:20000}); await shot(); await p.keyboard.up('Space'); await p.keyboard.up('Enter'); await p.waitForTimeout(2500); await shot();
for(let i=0;i<7;i++){ await p.keyboard.down('Space'); await p.keyboard.down(i%2?'ArrowRight':'ArrowUp'); await p.waitForTimeout(1500); await p.keyboard.up('Space'); await p.waitForTimeout(500); await shot(); await p.keyboard.up(i%2?'ArrowRight':'ArrowUp'); await p.waitForTimeout(700);}
console.log(await p.evaluate(()=>JSON.stringify({st:G.game.state,wear:G.loot.wear.map(w=>w.map(x=>x.kind)),t:G.game.stats})),err.slice(0,5)); await b.close(); s.kill();
