const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html');
// v0.51 freeze hunt: every mode and the hub, mashed with random sticks and buttons for a long while, step and draw each in
// a try so every exception (any of which froze the game before 0.51) is collected with where it came from.
// node soak.js [seconds-per-scenario=60] [only-scenario]
const SEC=+process.argv[2]||60,ONLY=process.argv[3];
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await (await b.newContext({viewport:{width:640,height:360}})).newPage();const pe=[];p.on('pageerror',e=>pe.push(e.message));
await p.clock.install();await p.goto(GAME);await p.clock.runFor(1500);
const SC=[['s3',{mode:'s3',tier:1,mates:['erin','june'],bet:0,boost:-1}],['r3',{mode:'r3',tier:2,bet:0,boost:-1}],['p1',{mode:'p1',tier:0,cap:'erin',bet:0,boost:-1,pond:'erin',diff:1}],['l1',{mode:'l1',tier:1,lad:2}],
 ['so',{mode:'so',tier:1}],['fs',{mode:'fs',tier:0}],['dr_tgt',{mode:'dr',drill:'tgt',tier:0}],['dr_one',{mode:'dr',drill:'one',tier:0}],['dr_gate',{mode:'dr',drill:'gate',tier:0}],['dr_puck',{mode:'dr',drill:'puck',tier:0}],['dr_keep',{mode:'dr',drill:'keep',tier:0}],
 ['school',{mode:'dr',drill:'school',tier:0}],['cup',{mode:'s3',tier:2,cup:1,mates:['erin','june'],bet:0,boost:-1}],['hub',null]];
const all={};
for(const [nm,o] of SC){if(ONLY&&nm!==ONLY)continue;
 const r=await p.evaluate(([nm,o,SEC])=>{const E={},add=(e,w)=>{const k=String(e&&e.message||e);const at=String(e&&e.stack||'').split('\n').slice(1,4).map(s=>s.trim().replace(/\(file.*index\.html:/,'(').replace(/^at /,'')).join(' < ');E[k]=E[k]||{n:0,w,at};E[k].n++};
  const BT=['a','b','sp','sup','dash','up','down','left','right'];let seed=nm.length*977+13;const rnd=()=>{seed=Math.imul(seed^(seed>>>15),2246822519)+1013904223>>>0;return seed/4294967296};
  const start=()=>{try{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');S.hc=9999;S.rep=99999;if(o)__fh.start(o);else enterHub()}catch(e){add(e,'start')}};
  start();let restarts=0,frames=SEC*60,draws=0;
  for(let f=0;f<frames;f++){
   if(f%12===0){IN.mx=rnd()*2-1;IN.my=rnd()*2-1;IN.rx=rnd()<.5?0:rnd()*2-1;IN.ry=rnd()<.5?0:rnd()*2-1;IN.cur={};for(const k of BT)if(rnd()<.12)IN.cur[k]=true}
   IN.pr={};IN.rl={};if(rnd()<.05){const k=BT[(rnd()*BT.length)|0];IN.pr[k]=true}
   if(__fh.MENUS.length&&rnd()<.04){const m=__fh.MENUS[__fh.MENUS.length-1];try{if(rnd()<.6)IN.pr.a=true;else IN.pr.b=true}catch(e){add(e,'menu')}}
   if(__fh.MENUS.length>3||(f%(60*25)===0&&f)){try{closeAll()}catch(e){add(e,'closeAll')}}
   try{__fh.step(1)}catch(e){add(e,'step')}
   if(f%20===0){try{RN.stack.length=0;render(1/60)}catch(e){add(e,'draw')}draws++}
   const G=__fh.GM;if(o&&(__fh.SCR!=='match'||!G||G.phase==='over')&&f%120===0){restarts++;start()}
   if(Object.values(E).reduce((a,e)=>a+e.n,0)>400)break}
  return{E,restarts,draws,scr:__fh.SCR,errs:(S.errs||[]).length}},[nm,o,SEC]);
 all[nm]=r;console.log(nm,JSON.stringify({restarts:r.restarts,draws:r.draws,n:Object.keys(r.E).length}));for(const[k,v] of Object.entries(r.E))console.log('   ',v.n+'x',v.w,k,'@',v.at)}
console.log(pe.length?pe.slice(0,5):'no page errors');await b.close()})();
