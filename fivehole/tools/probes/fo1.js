/* v0.55 faceoffs: a film strip of the draw (OUT/fo_<tag>.png), and N draws where the human pulls back at the drop: how many won */
const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');const TAG=process.env.TAG||'now';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const p=await (await b.newContext({viewport:{width:480,height:300}})).newPage();p.on('pageerror',e=>errs.push('PE '+e.message));
await p.clock.install();await p.goto(GAME);await p.clock.runFor(1500);
await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');closeAll();startGame({mode:'s3',tier:0,mates:['erin','june'],bet:0,boost:-1})});
for(let i=0;i<80&&!(await p.evaluate(()=>GM.phase==='faceoff'));i++)await p.clock.runFor(100);
await p.evaluate(()=>{window.matchCam=function(){setCam([0,34,62],[0,6,0],.6)}});
const shots=[];for(let i=0;i<12;i++){await p.clock.runFor(i<6?260:120);const f=OUT+'/fo_'+TAG+'_'+i+'.png';await p.screenshot({path:f});shots.push(f);
 if(i===6)console.log('after drop',await p.evaluate(()=>JSON.stringify({ph:GM.phase,pt:+GM.pt.toFixed(2),own:GM.puck.own&&GM.puck.own.name,y:+GM.puck.y.toFixed(1)})))}
require('fs').writeFileSync(OUT+'/fo_'+TAG+'.json',JSON.stringify(shots));
/* win rate: pull back (ArrowDown) right at the drop, many times */
let won=0,n=+(process.env.N||12);for(let k=0;k<n;k++){await p.evaluate(()=>{GM.phase='faceoff';GM.pt=0;faceoffSpots();CALLS.length=0});
 await p.clock.runFor(1450);await p.keyboard.down('ArrowDown');await p.clock.runFor(150);await p.keyboard.up('ArrowDown');await p.clock.runFor(700);
 const r=await p.evaluate(()=>{const pk=GM.puck,o=pk.own||pk.to||pk.last;return o?o.team:-1});if(r===0)won++;if(process.env.V)console.log(k,r,await p.evaluate(()=>JSON.stringify({slot:GM.P[GM.you].slot,calls:CALLS.map(c=>c.a+' '+c.b)})))}
console.log('won',won,'of',n);console.log(errs.length?'FAIL '+errs.join('\n'):'no errors');await b.close()})();
