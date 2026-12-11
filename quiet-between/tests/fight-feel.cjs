// The Quiet Between: fight feel. Six checks on how strikes land (lunge, target choice, input buffer, running knee, counter bonus).
//   cd quiet-between/prototype && python3 -m http.server 8765      (or serve web/dist)
//   node ../tests/fight-feel.cjs [port]      (needs: npm i playwright) · prints PASS/FAIL per check
const PORT=process.argv[2]||'8765';const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const p=await (await b.newContext({viewport:{width:800,height:450}})).newPage();p.on('pageerror',e=>errs.push(e.message));
const ok=(n,c,d='')=>console.log(`${c?'PASS':'FAIL'}  ${n}${d?'  · '+d:''}`);
await p.goto(`http://localhost:${PORT}/index.html?nocine`);await p.evaluate(()=>localStorage.setItem('qb-save',JSON.stringify({coldOpen:1,onboarded:1,tutDone:1})));
await p.goto(`http://localhost:${PORT}/index.html?nocine#ox`);await p.waitForFunction(()=>!document.getElementById('start').disabled,null,{timeout:300000});await p.click('#start');await p.waitForFunction(()=>QB.G.phase==='play',null,{timeout:300000});
const gt=async s=>{const t0=await p.evaluate('QB.G.t');await p.waitForFunction(t=>QB.G.t>t,t0+s,{timeout:300000,polling:50});};
await gt(.5);
// a clean arena: hold one, two dummies that don't fight back
const setup=async(list)=>{await p.evaluate(list=>{for(const e of QB.enemies){e.alive=false;e.h.root.visible=false;}QB.enemies.length=0;QB.player.x=0;QB.player.z=-18;QB.player.vx=QB.player.vz=0;QB.player.state='idle';QB.player.yaw=Math.PI;QB.camSet(0,.3);QB.stick.x=QB.stick.y=0;QB.G.sprintHeld=false;QB.G.input=true;QB.G.enc={id:'test',done:false,started:true};
  for(const [x,z] of list){const e=QB.spawnEnemy('bruiser',x,z);e.wake=999;e.hp=400;e.T={...e.T,hp:400};}},list);await gt(.2);};
// 1. the lunge: an enemy 2.9 m away is reached by a single jab
await setup([[0,-20.9]]);const hp0=await p.evaluate('QB.enemies[0].hp');await p.evaluate(()=>QB.press('atk'));await gt(.45);
ok('a jab from 2.9 m closes the gap and lands',await p.evaluate(h=>QB.enemies[0].hp<h,hp0),'she ended '+await p.evaluate(()=>Math.hypot(QB.enemies[0].x-QB.player.x,QB.enemies[0].z-QB.player.z).toFixed(2))+' m away');
// 2. the stick picks the target: nearer one on the left, further one on the right; push right, strike
await setup([[-1.6,-18],[2.6,-18]]);await p.evaluate(()=>{QB.stick.x=1;QB.stick.y=0;});await gt(.08);const hs=await p.evaluate(()=>QB.enemies.map(e=>e.hp));await p.evaluate(()=>QB.press('atk'));await gt(.45);await p.evaluate(()=>{QB.stick.x=0});
const h2=await p.evaluate(()=>QB.enemies.map(e=>e.hp));ok('the stick chooses who she hits (the further one, on the side pushed)',h2[1]<hs[1]&&h2[0]===hs[0],JSON.stringify(h2));
// 3. no stick: the nearest
await setup([[-1.6,-18],[2.6,-18]]);await gt(.3);await p.evaluate(()=>QB.press('atk'));await gt(.45);const h3=await p.evaluate(()=>QB.enemies.map(e=>e.hp));ok('with no stick, the nearest',h3[0]<400&&h3[1]===400,JSON.stringify(h3));
// 4. the buffer: press strike mid-knee; it comes out when she's free
await setup([[0,-19.4]]);const r4=await p.evaluate(()=>new Promise(res=>{const P=QB.player;P.state='knee';P.st=0;P.dur=.5;P.hitDone=true;let pressed=false,seen=[];const f=()=>{if(!pressed&&P.state==='knee'&&P.st>.36){pressed=true;QB.press('atk');seen.push('pressed at '+P.st.toFixed(2));}else if(pressed&&P.state!=='knee'){seen.push(P.state);if(P.state!=='idle'||seen.length>6)return res(seen);}if(seen.length>40)return res(seen);requestAnimationFrame(f)};f()}));
const st1='knee',st2=r4[r4.length-1];ok('a strike pressed just before she is free is not lost',st1==='knee'&&['jab','cross','knee'].includes(st2),st1+' → '+st2);
// 5. the running knee
await setup([[0,-23]]);await p.evaluate(()=>{QB.player.z=-13.5;QB.stick.y=1;QB.G.sprintHeld=true;});await gt(1.1);await p.evaluate(()=>QB.press('atk'));await gt(.1);
ok('a strike from a sprint is a running knee',await p.evaluate(()=>QB.player.state==='knee'&&QB.player.runHit===true),await p.evaluate(()=>QB.player.state));await p.evaluate(()=>{QB.stick.y=0;QB.G.sprintHeld=false;});await gt(.6);
// 6. the opening after a counter
await setup([[0,-19.4]]);await p.evaluate(()=>{QB.player.openT=QB.G.t+2;});const a0=await p.evaluate('QB.enemies[0].hp');await p.evaluate(()=>QB.press('atk'));await gt(.45);const dOpen=a0-await p.evaluate('QB.enemies[0].hp');
await setup([[0,-19.4]]);await p.evaluate(()=>{QB.player.openT=0;QB.player.combo=0;QB.player.comboT=-9;});await p.evaluate(()=>QB.press('atk'));await gt(.45);const dPlain=400-await p.evaluate('QB.enemies[0].hp');
ok('the strike after a counter hits half again as hard',dOpen>dPlain*1.3,`${dOpen} vs ${dPlain}`);
console.log('errors',errs.join(' / ')||'none');await b.close();})();
