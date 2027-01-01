/* Test helper. Each script builds its OWN private copy, so agents never step on each other.
   import {open} from './lab.mjs'; const L=await open('myname',{w:480,h:300});
   await L.ev('G.player.pos.x')            run code in the page, G in scope (async allowed: 'await ...' inside an async fn)
   await L.step(60)                        advance the sim 60 frames of 1/30 s with NO drawing (fast)
   await L.shot('/abs/path.png')           draw one frame and save it
   L.errs                                  page errors and console errors
   open(name,{levels:true})                the same game with G.levels.play(world,species) on top (src/levels, a prototype)
   await L.close()                         ALWAYS close */
import {createRequire} from 'module';import path from 'path';import {fileURLToPath,pathToFileURL} from 'url';import {make} from './build.mjs';
const require=createRequire(import.meta.url);let pw;try{pw=require('playwright')}catch(e){pw=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright')}
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export async function open(name,{w=480,h=300,touch=false,start=true,query='dev',levels=false,entry=levels?'src/levels/dev.js':undefined}={}){
 const {out}=await make(path.join(root,'.tmp',name+'.html'),false,entry);
 const browser=await pw.chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch});const page=await ctx.newPage();const errs=[];
 page.on('pageerror',e=>errs.push(String(e.stack||e.message).slice(0,600)));page.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text().slice(0,400))});
 await page.goto(pathToFileURL(out).href+'?'+query);await page.waitForFunction(()=>window.G&&window.G.ready,null,{timeout:90000});
 const ev=code=>page.evaluate(c=>{const f=new Function('G','return (async()=>{'+(/^\s*(const|let|for|if|return|\{|await [^;]*;)|;/.test(c)?c:'return ('+c+')')+'})()');return f(window.G)},code);
 const L={browser,page,errs,ev,step:(n=1,dt=1/30)=>page.evaluate(([n,dt])=>{for(let i=0;i<n;i++)window.G.step(dt)},[n,dt]),
  shot:async f=>{await page.evaluate(()=>window.G.draw());await page.screenshot({path:f,timeout:90000})},close:()=>browser.close()};
 if(start)await ev('G.startNew({skipIntro:true})');return L}
