// The Quiet Between: fight feel. Checks on how strikes land (lunge, target choice, input buffer, running knee, counter bonus) and how
// they feel (the lunge stops where it should, the chain lands, a landed blow can be followed sooner than a miss, a dodge is never
// lost to a hit, a heavy let go early still swings, the ring marks who she'll hit, the camera keeps a windup in view),
// and how she moves around an opponent (backs off facing him, strikes whoever the stick points at, leaps back when told to, turns to run).
//   cd quiet-between/prototype && python3 -m http.server 8765      (or serve web/dist)
//   node ../tests/fight-feel.cjs [port] [from-to]      (the second runs only those checks, so the lot can be split and run side by side; needs: npm i playwright) · prints PASS/FAIL per check
const PORT=process.argv[2]||'8765',[LO,HI]=(process.argv[3]||'1-99').split('-').map(Number),on=n=>n>=LO&&n<=(HI||LO);const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const p=await (await b.newContext({viewport:{width:800,height:450}})).newPage();p.on('pageerror',e=>errs.push(e.message));
const ok=(n,c,d='')=>console.log(`${c?'PASS':'FAIL'}  ${n}${d?'  · '+d:''}`);
await p.goto(`http://localhost:${PORT}/index.html?nocine`);await p.evaluate(()=>localStorage.setItem('qb-save',JSON.stringify({coldOpen:1,onboarded:1,tutDone:1})));
await p.goto(`http://localhost:${PORT}/index.html?nocine#ox`);await p.waitForFunction(()=>!document.getElementById('start').disabled,null,{timeout:300000});await p.click('#start');await p.waitForFunction(()=>QB.G.phase==='play',null,{timeout:300000});
const gt=async s=>{const t0=await p.evaluate('QB.G.t');await p.waitForFunction(t=>QB.G.t>t,t0+s,{timeout:300000,polling:50});};
await gt(.5);
// a clean arena: hold one, two dummies that don't fight back
const setup=async(list)=>{await p.evaluate(list=>{for(const a of QB.allies){a.static=true;a.state='idle';} /* Quill helps: her punch used to be counted as one of Tender's */for(const e of QB.enemies){e.alive=false;e.h.root.visible=false;}QB.enemies.length=0;QB.player.x=0;QB.player.z=-18;QB.player.vx=QB.player.vz=0;QB.player.state='idle';QB.player.string=null;QB.player.buffer=false;QB.player.comboT=-9;/* the first string of a fight always opens with a jab */QB.player.yaw=Math.PI;QB.camSet(0,.3);QB.stick.x=QB.stick.y=0;QB.G.sprintHeld=false;QB.G.input=true;QB.G.enc={id:'test',done:false,started:true};
  for(const [x,z] of list){const e=QB.spawnEnemy('bruiser',x,z);e.wake=999;e.hp=400;e.T={...e.T,hp:400};}},list);await gt(.2);};
const face=()=>p.evaluate(()=>{const P=QB.player,E=QB.enemies[0];let a=Math.atan2(E.x-P.x,E.z-P.z)-P.yaw;return Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));});
const watch=(s,act)=>p.evaluate(([s,act])=>new Promise(res=>{const P=QB.player,E=QB.enemies[0],t0=QB.G.t,g0=Math.hypot(E.x-P.x,E.z-P.z);let worst=0,seen=P.state;if(act)QB.press(act);const f=()=>{let a=Math.atan2(E.x-P.x,E.z-P.z)-P.yaw;a=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));worst=Math.max(worst,a);if(P.state!=='idle'&&P.state!=='run')seen=P.state;if(QB.G.t-t0>s)return res({worst,seen,rolled:!!P.rolling,moved:Math.hypot(E.x-P.x,E.z-P.z)-g0});requestAnimationFrame(f)};f()}),[s,act]);
// 1. the lunge: an enemy 2.9 m away is reached by a single jab
if(on(1)){
await setup([[0,-20.9]]);const hp0=await p.evaluate('QB.enemies[0].hp');await p.evaluate(()=>QB.press('atk'));await gt(.45);
ok('a jab from 2.9 m closes the gap and lands',await p.evaluate(h=>QB.enemies[0].hp<h,hp0),'she ended '+await p.evaluate(()=>Math.hypot(QB.enemies[0].x-QB.player.x,QB.enemies[0].z-QB.player.z).toFixed(2))+' m away');
}
// 2. the stick picks the target: nearer one on the left, further one on the right; push right, strike
if(on(2)){
await setup([[-1.6,-18],[2.6,-18]]);await p.evaluate(()=>{QB.stick.x=1;QB.stick.y=0;});await gt(.08);const hs=await p.evaluate(()=>QB.enemies.map(e=>e.hp));await p.evaluate(()=>QB.press('atk'));await gt(.45);await p.evaluate(()=>{QB.stick.x=0});
const h2=await p.evaluate(()=>QB.enemies.map(e=>e.hp));ok('the stick chooses who she hits (the further one, on the side pushed)',h2[1]<hs[1]&&h2[0]===hs[0],JSON.stringify(h2));
}
// 3. no stick: the nearest
if(on(3)){
await setup([[-1.6,-18],[2.6,-18]]);await gt(.3);await p.evaluate(()=>QB.press('atk'));await gt(.45);const h3=await p.evaluate(()=>QB.enemies.map(e=>e.hp));ok('with no stick, the nearest',h3[0]<400&&h3[1]===400,JSON.stringify(h3));
}
// 4. the buffer: press strike mid-knee; it comes out when she's free
if(on(4)){
await setup([[0,-19.4]]);const r4=await p.evaluate(()=>new Promise(res=>{const P=QB.player;P.state='knee';P.st=0;P.dur=.5;P.hitDone=true;let pressed=false,seen=[];const f=()=>{if(!pressed&&P.state==='knee'&&P.st>.36){pressed=true;QB.press('atk');seen.push('pressed at '+P.st.toFixed(2));}else if(pressed&&P.state!=='knee'){seen.push(P.state);if(P.state!=='idle'||seen.length>6)return res(seen);}if(seen.length>40)return res(seen);requestAnimationFrame(f)};f()}));
const st1='knee',st2=r4[r4.length-1];ok('a strike pressed just before she is free is not lost',st1==='knee'&&['jab','cross','lowkick','knee'].includes(st2),st1+' → '+st2);
}
// 5. the running knee
if(on(5)){
await setup([[0,-23]]);await p.evaluate(()=>{QB.player.z=-13.5;QB.stick.y=1;QB.G.sprintHeld=true;});await gt(1.1);await p.evaluate(()=>QB.press('atk'));await gt(.1);
ok('a strike from a sprint is a running knee',await p.evaluate(()=>QB.player.state==='knee'&&QB.player.runHit===true),await p.evaluate(()=>QB.player.state));await p.evaluate(()=>{QB.stick.y=0;QB.G.sprintHeld=false;});await gt(.6);
}
// 6. the opening after a counter
if(on(6)){
await setup([[0,-19.4]]);await p.evaluate(()=>{QB.player.openT=QB.G.t+2;});const a0=await p.evaluate('QB.enemies[0].hp');await p.evaluate(()=>QB.press('atk'));await gt(.45);const dOpen=a0-await p.evaluate('QB.enemies[0].hp');
await setup([[0,-19.4]]);await p.evaluate(()=>{QB.player.openT=0;QB.player.combo=0;QB.player.comboT=-9;});await p.evaluate(()=>QB.press('atk'));await gt(.45);const dPlain=400-await p.evaluate('QB.enemies[0].hp');
ok('the strike after a counter hits half again as hard',dOpen>dPlain*1.3,`${dOpen} vs ${dPlain}`);
}
// 7. the lunge stops at striking distance: from 3.6 m she covers about 2.4 m, not more (it used to slide on past by a frame or two)
if(on(7)){
await setup([[0,-21.6]]);const r7=await p.evaluate(()=>new Promise(res=>{const P=QB.player,E=QB.enemies[0],z0=P.z,h0=E.hp;QB.press('atk');const f=()=>{if(E.hp<h0)return res({moved:z0-P.z,gap:Math.hypot(E.x-P.x,E.z-P.z)});if(P.state!=='jab'&&P.st>.05)return res({moved:z0-P.z,miss:true});requestAnimationFrame(f)};requestAnimationFrame(f)}));
ok('the lunge lands her at striking distance, not past it',!r7.miss&&r7.moved<2.6&&r7.gap>.95,`moved ${r7.moved.toFixed(2)} m, ${r7.miss?'missed':'struck from '+r7.gap.toFixed(2)+' m'}`);
}
// 8. the strings: mash strike and all four blows of the first one land, in order; then every other string, all four blows, each one landing
if(on(8)){
const mash=S=>p.evaluate(S=>new Promise(res=>{const P=QB.player,E=QB.enemies[0],t0=QB.G.t;let hp=E.hp,lp=-1,hits=[];if(S){P.string=['idle',...S];P.link=0;P.comboT=QB.G.t;}const f=()=>{const t=QB.G.t-t0;if(t-lp>.12&&hits.length<4){QB.press('atk');lp=t;}if(E.hp<hp){hits.push(P.state);hp=E.hp;}if(hits.length>=4||t>2.6)return res({hits,t});requestAnimationFrame(f)};f()}),S);
await setup([[0,-19.4]]);const r8=await mash();ok('mash strike: jab, cross, hook and knee all land',r8.hits.join()==='jab,cross,hook,knee',r8.hits.join(' ')+' in '+r8.t.toFixed(2)+' s');
const all=await p.evaluate(()=>STRINGS);for(const S of all.slice(1)){await setup([[0,-19.4]]);await gt(.7);/* the last round's mashing runs out first */await setup([[0,-19.4]]);const r=await mash(S);ok('all four land: '+S.join(', '),r.hits.join()===S.join(),r.hits.join(' ')+' in '+r.t.toFixed(2)+' s');}
}
// 9. a landed jab can be followed sooner than a missed one
if(on(9)){
const follow=async list=>{await setup(list);await gt(.7);/* 8's mashing runs out first */await setup(list);return p.evaluate(()=>new Promise(res=>{const P=QB.player;P.combo=0;P.comboT=-9;QB.press('atk');let pr=false,n=0;const f=()=>{if(!pr&&P.state==='jab'&&P.st>.05){pr=true;QB.press('atk');}if(P.state==='cross')return res(P.lastJabSt);if(P.state==='jab')P.lastJabSt=P.st;if((pr&&P.state==='idle')||++n>400)return res(9);requestAnimationFrame(f)};f()}));};
const fHit=await follow([[0,-19.3]]),fMiss=await follow([[0,-30]]);
ok('a jab that lands is followed sooner than one that misses',fHit<fMiss-.05,`cross after ${fHit.toFixed(2)} s (hit) vs ${fMiss.toFixed(2)} s (miss)`);
}
// 10. a dodge pressed while she reels from a hit is not lost
if(on(10)){
await setup([[0,-21]]);const r10=await p.evaluate(()=>new Promise(res=>{const P=QB.player;P.state='hit';P.st=0;P.dur=.3;let pr=false,seen=['hit'];const f=()=>{if(!pr&&P.st>.05){pr=true;QB.press('dodge');}if(seen[seen.length-1]!==P.state)seen.push(P.state);if(seen.includes('dodge')||P.st>1)return res(seen);requestAnimationFrame(f)};f()}));
ok('a dodge pressed while she reels from a hit comes out',r10.includes('dodge'),r10.join(' → '));
}
// 11. a heavy let go before it's ready still throws a blow
if(on(11)){
await setup([[0,-19.4]]);const r11=await p.evaluate(()=>new Promise(res=>{const P=QB.player;P.state='charging';P.st=0;QB.G.atkHeld=true;const f=()=>{if(P.state==='charging'&&P.st>.06)QB.G.atkHeld=false;if(P.state!=='charging')return res(P.state);requestAnimationFrame(f)};f()}));
ok('a heavy let go early still swings',['cross','heavy'].includes(r11),r11);
}
// 12. the ring marks the one she'll hit, out to the edge of her lunge
if(on(12)){
await setup([[0,-21.5]]);const r12=await p.evaluate(()=>{const r=QB.scene.children.find(o=>o.geometry&&o.geometry.type==='RingGeometry'&&o.geometry.parameters.innerRadius===.5&&o.geometry.parameters.outerRadius===.6);return r&&r.visible?Math.hypot(r.position.x-QB.enemies[0].x,r.position.z-QB.enemies[0].z):-1;});
await p.evaluate(()=>QB.press('atk'));await gt(.45);
ok('the ring marks the one she will hit (3.5 m out)',r12>=0&&r12<.3&&await p.evaluate(()=>QB.enemies[0].hp<400),r12<0?'no ring':'ring on him');
}
// 13. the camera keeps the one winding up in view: one close in front, one behind winding up
if(on(13)){
await setup([[0,-19.5],[0,-13]]);await p.evaluate(()=>{const B=QB.enemies[1];B.state='windup';B.st=0;QB.camSet(0,.3);});await gt(1.3);
const off=await p.evaluate(()=>{const P=QB.player,B=QB.enemies[1];let a=Math.atan2(-(B.x-P.x),-(B.z-P.z))-QB.camYaw;a=Math.atan2(Math.sin(a),Math.cos(a));return Math.abs(a);});
ok('the camera turns to keep a windup behind her in view',off<1.05,`${off.toFixed(2)} rad off the camera's line`);
}
// 14. backing off, she keeps facing him (it used to turn her back on him)
if(on(14)){
await setup([[0,-20]]);await gt(.3);await p.evaluate(()=>{QB.stick.y=-1;});const r14=await watch(.7);await p.evaluate(()=>{QB.stick.y=0;});
ok('backing off, she keeps facing him',r14.moved>1&&r14.worst<.35,`backed off ${r14.moved.toFixed(2)} m, never more than ${r14.worst.toFixed(2)} rad off him`);
}
// 15. squared up to one, the stick pushed at another: that other one is struck
if(on(15)){
await setup([[0,-20],[2.6,-18]]);await gt(.4);const sq=await face();await p.evaluate(()=>{QB.stick.x=1;});await gt(.08);await p.evaluate(()=>QB.press('atk'));await gt(.45);await p.evaluate(()=>{QB.stick.x=0;});const h15=await p.evaluate(()=>QB.enemies.map(e=>e.hp));
ok('squared up to one, pushing the stick at another strikes that other',sq<.35&&h15[0]>391&&h15[1]<=391/* her jab is 9; a crewmate standing by may land a 4 on either */,`${sq.toFixed(2)} rad off the first, then ${JSON.stringify(h15)}`);
}
// 16. a dodge straight back goes back, with her eyes still on him
if(on(16)){
await setup([[0,-20]]);await gt(.3);await p.evaluate(()=>{QB.stick.y=-1;});await gt(.1);const r16=await watch(.4,'dodge');await p.evaluate(()=>{QB.stick.y=0;});
ok('a dodge back goes back and keeps him in front of her',r16.seen==='dodge'&&r16.moved>1.5&&r16.worst<.35,`${r16.moved.toFixed(2)} m back, ${r16.worst.toFixed(2)} rad off him at most`);
}
// 17. sprinting, she turns and runs
if(on(17)){
await setup([[0,-20]]);await gt(.3);await p.evaluate(()=>{QB.stick.y=-1;QB.G.sprintHeld=true;});await gt(.6);const f17=await face();await p.evaluate(()=>{QB.stick.y=0;QB.G.sprintHeld=false;});
ok('sprinting away, she turns and runs',f17>2.6,`${f17.toFixed(2)} rad off him`);
}
console.log('errors',errs.join(' / ')||'none');await b.close();})();
