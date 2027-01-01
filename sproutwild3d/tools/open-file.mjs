/* Opens a BUILT file the way a player does: title screen, NEW GAME, the first seconds. The tests skip the title, so always run this before a release.
   node tools/open-file.mjs [file.html] [picture.png]     nothing named: games/sproutwild3d.html. Exit 1 if it throws, or if the game does not start */
import {createRequire} from 'module';import {execSync} from 'child_process';import path from 'path';import {fileURLToPath,pathToFileURL} from 'url';
const r=createRequire(import.meta.url),root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');let pw;try{pw=r('playwright')}catch(e){pw=r(execSync('npm root -g').toString().trim()+'/playwright')}
const file=path.resolve(process.argv[2]||path.join(root,'games/sproutwild3d.html')),pic=process.argv[3],E=[];
const b=await pw.chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});let ok=false;
try{const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true}),p=await c.newPage();p.on('pageerror',e=>E.push(String(e)));p.on('console',m=>m.type()==='error'&&E.push(m.text()));
 await p.goto(pathToFileURL(file).href,{waitUntil:'commit',timeout:100000});await p.waitForFunction(()=>window.G&&G.ready,null,{timeout:100000});console.log('title is up');
 await p.locator('button',{hasText:'NEW GAME'}).first().tap({timeout:60000});for(let i=0;i<6&&!ok;i++){await p.waitForTimeout(2500);const s=await p.evaluate(()=>[G.mode,G.save.d.quest,+G.time.toFixed(1)]);console.log(s.join(' '));ok=s[0]!=='title'&&s[2]>1}
 if(pic)await p.screenshot({path:path.resolve(pic),timeout:60000})}catch(e){E.push(e.message.slice(0,300))}finally{await b.close()}
console.log(E.length?'ERRORS '+JSON.stringify(E.slice(0,4)):'no errors',ok?'the game starts':'THE GAME DID NOT START');process.exit(E.length||!ok?1:0);
