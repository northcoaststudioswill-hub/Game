// The Quiet Between: a real fight through the game camera. The autopilot (tests/bot.js) fights a bruiser and an outworker
// (spawned 3-4 m ahead, made tough) and a frame is saved whenever Tender is mid-strike. Pick an open place (harbor) so they
// don't spawn inside a wall. Add "phone" to run it on an iPhone 13 in landscape (touch controls, phone camera).
//   cd quiet-between/prototype && python3 -m http.server 8765
//   node ../tests/fight-shots.cjs <outdir> [harbor] [port] [phone]
const {chromium}=require('playwright');const fs=require('fs');const dir=process.argv[2]||'fs1',hash=process.argv[3]||'harbor',PORT=process.argv[4]||'8765',PHONE=process.argv[5]==='phone';fs.mkdirSync(dir,{recursive:true});
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await (await b.newContext(PHONE?require('playwright').devices['iPhone 13 landscape']:{viewport:{width:1100,height:640}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+((e.stack||'').split('\n')[1]||'')));
await p.goto(`http://localhost:${PORT}/index.html?nocine`);await p.evaluate(()=>localStorage.setItem('qb-save',JSON.stringify({coldOpen:1,onboarded:1,tutDone:1,weekDone:1})));
await p.goto(`http://localhost:${PORT}/index.html?nocine#`+hash);await p.waitForFunction(()=>window.QB&&!document.getElementById('start').disabled,null,{timeout:300000});await p.click('#start');await p.waitForFunction(()=>QB.G.phase==='play'&&QB.G.input,null,{timeout:300000});
const gt=async s=>{const t0=await p.evaluate('QB.G.t');await p.waitForFunction(t=>QB.G.t>t,t0+s,{timeout:300000,polling:20});};
await gt(1);
await p.evaluate(()=>{const P=QB.player;P.hp=1e9;const f=[Math.sin(P.yaw),Math.cos(P.yaw)],r=[f[1],-f[0]];for(const [t,d,s] of [['bruiser',3,-.6],['outworker',4,1]]){const e=QB.spawnEnemy(t,P.x+f[0]*d+r[0]*s,P.z+f[1]*d+r[1]*s);e.wake=.05;e.cd=1.5;e.hp*=3;}
  for(const id of ['hint','tip','tut','cap'])if(document.getElementById(id))document.getElementById(id).style.visibility='hidden';});
await p.evaluate(fs.readFileSync(require('path').join(__dirname,'bot.js'),'utf8'));
const seen={};let n=0;const end=Date.now()+240000;
while(Date.now()<end&&n<36){const s=await p.evaluate(()=>({st:QB.player.state,k:QB.player.dur?QB.player.st/QB.player.dur:0,al:QB.enemies.filter(e=>e.alive).length}));
  if(!s.al)break;const key=s.st+Math.round(s.k*4);if(['jab','cross','knee','heavy','charging','shove','throw','counter','takedown','idle'].includes(s.st)&&(seen[key]||0)<2){seen[key]=(seen[key]||0)+1;await p.screenshot({path:`${dir}/${String(++n).padStart(2,'0')}-${s.st}-${s.k.toFixed(2)}.png`});}
  await p.waitForTimeout(30);}
console.log('shots',n,'errors',errs.join(' | ')||'none');await b.close();})();
