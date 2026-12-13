// Split-screen bot playtest: two scripted players (kb1 + kb2) start a fresh co-op game and play the first ~20 minutes
// with real stick and button input (tools/coop-botbrain.js hooks Input.poll), following the Welcome Walk and the story.
// Logs every step time, objective, toast, banner, stuck spot and runtime error, with periodic split-screen screenshots.
// NODE_PATH=$(npm root -g) node tools/coop-bots.mjs <outDir> [wallSeconds]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)), root=path.join(here,'..'), OUT=path.resolve(process.argv[2]||'coop-bots-out'), WALL=+(process.argv[3]||1950);
fs.mkdirSync(OUT,{recursive:true});
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
const server=http.createServer((q,r)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]));const f=fs.existsSync(p)&&fs.statSync(p).isDirectory()?path.join(p,'index.html'):p;if(!fs.existsSync(f)){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);}).listen(0);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await b.newPage({viewport:{width:1280,height:720}});
const errs=[]; page.on('pageerror',e=>{errs.push(e.stack);console.log('ERR',e.stack.split('\n').slice(0,4).join(' | '));});
page.on('console',m=>{if(m.type()==='error'||m.type()==='warning'){const t=m.text();if(!/GPU stall|swiftshader|WebGL|ReadPixels/i.test(t))console.log('CONSOLE',m.type(),t.slice(0,200));}});
await page.goto(`http://localhost:${server.address().port}/`); await page.waitForFunction(()=>window.WB&&WB.title,null,{timeout:60000});await page.waitForTimeout(1000);
await page.keyboard.press('Space'); await page.waitForTimeout(500); await page.keyboard.press('KeyN'); await page.waitForTimeout(600);
console.log('joined', await page.evaluate(()=>WB.title.joined&&WB.title.joined.map(String)));
await page.screenshot({path:`${OUT}/00-title.png`});
await page.evaluate(()=>WB.title.choose('new:0')); await page.waitForFunction(()=>WB.players&&WB.players[0]&&WB.started,null,{timeout:90000}); await page.waitForTimeout(1500);
console.log('players', await page.evaluate(()=>WB.players.filter(Boolean).map(p=>p.source)));
await page.addScriptTag({path:path.join(here,'coop-botbrain.js')});
const t0=Date.now(); let n=0, li=0;
while((Date.now()-t0)/1000<WALL){
  await page.waitForTimeout(15000); n++;
  const st=await page.evaluate(()=>{const g=WB;const f=BOTFPS,nw=performance.now(),fps=+(f.n/((nw-f.t)/1000)).toFixed(1);f.n=0;f.t=nw;return {fps,day:g.state.day,hr:+g.state.hour.toFixed(2),story:g.state.story,funds:g.state.funds,ps:g.players.filter(Boolean).map(p=>({s:p.slot,loc:p.loc,mode:p.mode,pos:[+p.pos.x.toFixed(1),+p.pos.z.toFixed(1)],step:g.tutorial.current(p)&&g.tutorial.current(p)[0],goal:BOTS[p.source].goal&&(BOTS[p.source].goal.it?BOTS[p.source].goal.it.id:BOTS[p.source].goal.menu?'menu':BOTS[p.source].goal.emote?'emote':'xy'),dlg:p.dialog&&p.dialog.title,menu:!!p.menuOpen})),split:g.views&&g.views.split, log:BOTLOG.length};}).catch(e=>({err:e.message}));
  console.log(`[${Math.round((Date.now()-t0)/1000)}s]`, JSON.stringify(st));
  const L=await page.evaluate((i)=>BOTLOG.slice(i),li).catch(()=>[]); li+=L.length; for(const e of L) console.log('  ',e.t,e.gt,e.who,e.kind,e.msg);
  if(n%4===0){ await page.evaluate(()=>window.BOTFULL=true); await page.waitForTimeout(1200); await page.screenshot({path:`${OUT}/${String(n).padStart(3,'0')}.png`}); await page.evaluate(()=>window.BOTFULL=false);}
}
const fin=await page.evaluate(()=>{const g=WB;return {tut:g.players.filter(Boolean).map(p=>p.rec.tut),report:g.playtest&&g.playtest.report?g.playtest.report().slice(0,3000):null,ptime:g.playtest&&g.playtest.P.time};});
fs.writeFileSync(`${OUT}/final.json`,JSON.stringify(fin,null,1)); fs.writeFileSync(`${OUT}/botlog.json`,JSON.stringify(await page.evaluate(()=>BOTLOG),null,0));
console.log('FINAL',JSON.stringify(fin.tut),'errors',errs.length);
await page.screenshot({path:`${OUT}/zz-final.png`});
await b.close(); server.close();
