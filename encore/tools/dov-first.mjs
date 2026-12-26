// first minute from the empty page. mode: pad | ls | up
import fs from 'fs';
import { openGame } from './lib.mjs';
const mode=process.argv[2]; const D={pad:[1280,720,0],ls:[844,390,1],up:[390,844,1]}[mode];
const NEW=process.argv[3]==='new', R=f=>fs.readFileSync(f,'utf8');
const g=await openGame({q:'low',...(NEW?{stub:{'player/camera.js':R('cam.js')}}:{}),w:D[0],h:D[1],touch:!!D[2]}),p=g.page; let n=0; if(NEW){await g.eval(()=>{document.querySelector('link[href*="ui.css"]').remove()}); await p.addStyleTag({content:R('ui.css')});}
const snap=async t=>{const f=await g.shot(`Dov-${NEW?'n':''}${mode}-m${n++}`);console.log(n-1,t,await g.eval(()=>[G.ui.screen,G.game.state,G.input.device,document.querySelector('.screen.on .f')?.textContent.trim().slice(0,40)].join('|')));};
if(mode==='pad') await g.eval(()=>{const P=window.PAD={connected:true,id:'Xbox',mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};Object.defineProperty(navigator,'getGamepads',{value:()=>[P]});});
const btn=async i=>{await g.eval(i=>{PAD.buttons[i]={pressed:true,value:1};},i);await g.run(.08);await g.eval(i=>{PAD.buttons[i]={pressed:false,value:0};},i);await g.run(.08);await p.waitForTimeout(40);};
const swipe=async()=>{const c=await p.context().newCDPSession(p);await c.send('Input.synthesizeScrollGesture',{x:D[0]*.4,y:D[1]*.7,yDistance:-160,gestureSourceType:'touch'});await p.waitForTimeout(100);console.log('  swiped');};
const tap=async s=>{const b=await p.locator(s).first().boundingBox();if(!b)return console.log('no box',s);await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);await p.waitForTimeout(60);await g.run(.1);};
const T=async re=>{const h=await p.$$('.screen.on .btn');for(const b of h){if(re.test(await b.textContent())){let x=await b.boundingBox(); for(let i=0;i<4&&x.y+x.height>D[1]-4;i++){await swipe();x=await b.boundingBox();}console.log(' btn',JSON.stringify(x));await p.touchscreen.tap(x.x+x.width/2,x.y+x.height/2);await p.waitForTimeout(80);await g.run(.1);return}}console.log('no btn',String(re))};
await g.run(.3); await snap('title');
if(mode==='pad'){
 await btn(13); await snap('down'); await btn(0); await snap('settings'); for(let i=0;i<6;i++)await btn(13); await btn(0); await snap('controls'); await btn(1); await btn(1); await snap('back'); if(NEW) await btn(12);
 await btn(0); await g.run(2); await snap('farm'); await g.run(6); await snap('farm8'); await btn(0); await g.run(1); await snap('A pressed'); 
} else { await T(/^Settings/); await snap('settings'); await T(/^Controls/); await snap('controls'); await T(/^Back/); await T(/^Assists/); await snap('assists'); await T(/^Back/); await T(/^Back/); await T(/^Enter/); await g.run(2); await snap('farm'); await g.run(6); await snap('farm8'); await p.touchscreen.tap(D[0]/2,D[1]/2); await g.run(1); await snap('tapped'); }
let k=0; for(;k<80&&await g.eval(()=>G.game.state!=='playing');k++){await g.run(.5);await p.waitForTimeout(10);} console.log('farm lasted',k*.5); await g.run(1); await snap('shop');
if(mode==='pad'){ await g.eval(()=>{PAD.axes[1]=-1}); await g.run(1.2); await snap('walk'); await g.eval(()=>{PAD.buttons[7]={pressed:true,value:1}}); await g.run(1.5); await snap('charge'); await g.eval(()=>{PAD.axes[0]=.6});await g.run(1); await snap('charge2'); await g.eval(()=>{PAD.buttons[7]={pressed:false,value:0};PAD.axes[0]=PAD.axes[1]=0}); await btn(9); await g.run(.1); await snap('pause'); await btn(1); await g.run(.2); await snap('resume'); 
 await g.eval(()=>{G.player.hurt({damage:9,from:G.player.pos})}); await g.run(1.2); await snap('dead'); await g.run(3); await snap('dead3');
 await g.eval(()=>{G.game.stats.items={cup:40,vase:12};G.game.finish()}); await g.run(1); await p.waitForTimeout(500); await snap('receipt'); }
else { const c=await p.context().newCDPSession(p), send=(type,pts)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([id,x,y])=>({id,x,y}))}).then(()=>p.waitForTimeout(60)); const x=D[0]*.18,y=D[1]*.72; await send('touchStart',[[1,x,y]]); await send('touchMove',[[1,x,y-45]]); await g.run(1); await snap('walk'); await send('touchMove',[[1,x,y-80]]); await g.run(1.5); await snap('charge'); await send('touchMove',[[1,x+50,y-65]]); await g.run(1); await snap('charge2'); await send('touchEnd',[]); await tap('.tpause'); await g.run(.2); await snap('pause');
 await g.eval(()=>{G.game.setState('playing');G.game.stats.items={cup:40,vase:12};G.game.finish()}); await g.run(1); await p.waitForTimeout(500); await snap('receipt'); }
console.log((await g.eval(()=>G.errors.slice(0,4))).join('\n')); await g.close();
