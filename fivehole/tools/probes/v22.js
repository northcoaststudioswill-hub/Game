const __P=require('path'),GAME='file://'+__P.resolve(__dirname,'../../index.html'),OUT=__P.resolve(__dirname,'out');require('fs').mkdirSync(OUT,{recursive:true});
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
const p=await (await b.newContext({viewport:{width:844,height:390}})).newPage();p.on('pageerror',e=>errs.push('PE '+e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto(GAME+'');await p.waitForTimeout(600);await p.keyboard.press('Enter');await p.waitForTimeout(300);
const out=await p.evaluate(()=>{while(__fh.MENUS.length)__fh.MENUS.pop();__fh.pick('will');__fh.S.life.games=3;const K=__fh.KEYS,R={};
 const S1=n=>{for(let i=0;i<(n||1);i++){pollInput(1/60);__fh.step(1)}};
 __fh.start({mode:'s3',tier:1,mates:['erin','june']});__fh.step(200);
 // A: one-timer grades by when you start holding SHOOT (J) relative to the pass landing
 R.ot=[];for(const k of [-50,-25,-8,0,3,20]){const G=__fh.GM;G.phase='live';const d=tdir(0),y=G.P[G.you],m=G.P.find(q=>q.team===0&&q!==y),pk=G.puck;
  for(const q of G.P){q.st='skate';q.box=0;q.vx=q.vz=0;if(q.team===1){q.x=-d*100;q.z=70}}
  y.x=d*(GX-40);y.z=-14;m.x=d*(GX-60);m.z=40;y.st='skate';pk.own=m;pk.gown=null;K.KeyJ=false;S1(2);y.bh0=false;y.otG=null;G.ev.length=0;
  // k<0: start holding |k| frames before the pass lands (pass flight is ~12 frames, so hold before passing for big leads)
  let pre=k<0?Math.max(0,-k-12):0;if(k<0&&pre>0){K.KeyJ=true;S1(pre)}pass(m,y);const pf=k<0?Math.max(0,12+k):-1;let arr=-1,shot=0;
  for(let f=0;f<60;f++){if(k<0&&f===pf)K.KeyJ=true;if(k>=0&&arr>=0&&f===arr+k)K.KeyJ=true;if(k>=0&&arr>=0&&f===arr+k+3)K.KeyJ=false;S1(1);if(arr<0&&(pk.own===y||pk.shooter===y))arr=f;if(pk.hot&&pk.shooter===y){shot=Math.round(hyp(pk.vx,pk.vz));break}}
  K.KeyJ=false;const pops=(G.ev||[]).filter(e=>e.k==='w').map(e=>e.s).filter(s=>/PERFECT|GOOD|EARLY|LATE/.test(s));R.ot.push({press:k,arr,grade:pops.join(',')||'-',shot});S1(240)}
 {const G=__fh.GM,d=tdir(0),y=G.P[G.you],g=G.G[1],pk=G.puck;G.phase='live';g.fat=0;g.gassed=0;const fs=[];for(const q of G.P){q.x=-d*80;q.z=60}
  for(let i=0;i<5;i++){G.phase='live';pk.own=null;pk.gown=null;g.hold=0;g.st='skate';pk.to=null;pk.vy=0;pk.x=d*(GX-40);pk.z=g.z;pk.y=0;pk.vx=d*170;pk.vz=0;pk.hot=true;pk.shooter=y;pk.lastTeam=0;pk.tested=false;pk.tip=0;pk.perf=0;S1(30);fs.push(+(g.fat||0).toFixed(2)+(G.phase!=='live'?'g':''));if(G.phase!=='live')S1(300)}
  R.fat={after:fs,gassed:!!g.gassed};}
 return JSON.stringify(R)});
console.log(out);
// B: tap a teammate on screen to pass to him
const tb=await p.evaluate(()=>{const G=__fh.GM;G.phase='live';const y=G.P[G.you],m=G.P.find(q=>q.team===y.team&&q!==y),pk=G.puck;pk.own=y;pk.gown=null;y.st='skate';
 m.x=y.x+tdir(y.team)*40;m.z=y.z+30;const h=26*SKS*(FM[m.ch.id]?FM[m.ch.id].s:1);__fh.render();const q=project(m.x,h*.5,m.z),st=document.getElementById('stage').getBoundingClientRect();
 return {x:st.left+q.x/VW*st.width,y:st.top+q.y/VH*st.height,mate:m.name,pick:passPick(y)&&passPick(y).name}});
await p.mouse.click(tb.x,tb.y);await p.waitForTimeout(150);
tb.after=await p.evaluate(()=>{const pk=__fh.GM.puck;return (pk.to&&pk.to.name)||(pk.own&&pk.own.name)});console.log('tap',JSON.stringify(tb));
await p.evaluate(()=>{const G=__fh.GM;G.phase='live';const y=G.P[G.you],pk=G.puck;pk.own=y;pk.gown=null});await p.waitForTimeout(300);await p.screenshot({path:OUT+'/passmark.png'});
console.log(errs.join('\n')||'no errors');await b.close()})();
