// The Quiet Between: the phone. Interruptions (locked, switched away, turned, graphics taken away, sound cut by a call), touch
// (two and three fingers at once, thumbs that slide or land between buttons) and what the HUD covers, on an emulated iPhone.
//   cd quiet-between/prototype && python3 -m http.server 8765      (or serve web/dist)
//   node ../tests/phone-suite.cjs [port] [chapter]      (needs: npm i playwright) · prints PASS/FAIL per check
const PORT=process.argv[2]||'8765',CH=process.argv[3]||'ox';const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});const errs=[];let bad=0,n=0;
const c=await b.newContext({viewport:{width:844,height:390},deviceScaleFactor:1,hasTouch:true,isMobile:true});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
const ok=(t,v,d='')=>{n++;if(!v)bad++;console.log(`${v?'PASS':'FAIL'}  ${t}${d!==''?'  · '+d:''}`);};
await c.addInitScript(()=>{if(!localStorage.getItem('qb-save'))localStorage.setItem('qb-save',JSON.stringify({coldOpen:1,onboarded:1,tutDone:1,hours:77,tips:{pause:1}}));
  // the page can be told it's out of sight; nothing else about it changes
  let hid=false;Object.defineProperty(document,'hidden',{get:()=>hid,configurable:true});Object.defineProperty(document,'visibilityState',{get:()=>hid?'hidden':'visible',configurable:true});window.__hide=v=>{hid=v;document.dispatchEvent(new Event('visibilitychange',{bubbles:true}));};});
await p.goto(`http://localhost:${PORT}/index.html?nocine&auto&pr=1#${CH}`);
await p.waitForFunction(()=>window.QB&&QB.G.phase==='play'&&QB.G.input&&!QB.G.cut,null,{timeout:300000,polling:200});
const gt=async s=>{const t0=await p.evaluate('QB.G.t');await p.waitForFunction(t=>QB.G.t>t,t0+s,{timeout:300000,polling:30});};
const cdp=await c.newCDPSession(p),F=new Map();const send=type=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:[...F].map(([id,[x,y]])=>({x,y,id}))});
const down=(id,x,y)=>{F.set(id,[x,y]);return send('touchStart');},move=(id,x,y)=>{F.set(id,[x,y]);return send('touchMove');},up=id=>{F.delete(id);return send(F.size?'touchMove':'touchEnd');}; // a point missing from the list is a finger lifted
const mid=id=>p.evaluate(id=>{const r=document.getElementById(id).getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,r.width/2];},id);
const clear=()=>p.evaluate(()=>{for(const e of QB.enemies){e.alive=false;e.h.root.visible=false;}QB.enemies.length=0;QB.player.state='idle';QB.player.hp=100;QB.player.shoveCd=0;});
await gt(1);await clear();const A=await mid('bA'),S=await mid('bS'),D=await mid('bD'),K=await mid('stick');
// ---- touch
await down(1,A[0],A[1]);await gt(.7);
const ch=await p.evaluate(()=>({s:QB.player.state,on:document.getElementById('bA').classList.contains('ready'),t:document.getElementById('bA').innerText.trim(),ring:getComputedStyle(document.getElementById('bA'),'::before').opacity}));
ok('holding STRIKE charges, and the button says when it is ready',ch.s==='charging'&&ch.on&&+ch.ring>.5,ch.s+' · '+ch.t);
await move(1,A[0]-120,A[1]-60);await gt(.2);ok('a thumb that slides off STRIKE keeps holding it',await p.evaluate(()=>QB.G.atkHeld));
await up(1);await gt(.15);ok('letting go lands the heavy',await p.evaluate(()=>!QB.G.atkHeld&&['heavy','idle','run'].includes(QB.player.state)),await p.evaluate('QB.player.state'));await gt(.9);await clear();
// three fingers: move, look, strike
const y0=await p.evaluate('QB.camYaw');await down(1,K[0],K[1]);await move(1,K[0],K[1]-45);await down(2,430,150);await move(2,470,150);await move(2,520,150);await down(3,A[0],A[1]);await gt(.12);
const m3=await p.evaluate(y=>({st:QB.stick.y,yaw:Math.abs(QB.camYaw-y),atk:QB.G.atkHeld}),y0);ok('move, look and strike at once',m3.st>.7&&m3.yaw>.2&&m3.atk,JSON.stringify(m3));
await up(2);ok('lifting one finger leaves the others alone',await p.evaluate(()=>QB.stick.y>.7&&QB.G.atkHeld));await up(3);await up(1);ok('all up: everything lets go',await p.evaluate(()=>QB.stick.y===0&&!QB.G.atkHeld));await gt(1);await clear();
// two thumbs only: the one on STRIKE also turns the camera
const y1=await p.evaluate('QB.camYaw');await down(1,A[0],A[1]);await move(1,A[0]-6,A[1]);await gt(.1);const y2=await p.evaluate('QB.camYaw');await move(1,A[0]-40,A[1]);await move(1,A[0]-100,A[1]);await gt(.1);
ok('dragging from STRIKE turns the camera, a small wobble doesn\'t',Math.abs(y2-y1)<.001&&await p.evaluate(y=>Math.abs(QB.camYaw-y)>.2&&QB.G.atkHeld,y1));await up(1);await gt(1);await clear();
// between buttons
const tap=async(x,y)=>{await down(1,x,y);const r=await p.evaluate(()=>['bA','bS','bD','bU'].filter(i=>document.getElementById(i).classList.contains('down')).join());await up(1);await gt(.9);await clear();return r;};
const dx=S[0]-A[0],dy=S[1]-A[1],dl=Math.hypot(dx,dy),gapS=dl-A[2]-S[2];
ok('a touch just off STRIKE, toward SHOVE, is STRIKE',await tap(A[0]+dx/dl*(A[2]+gapS*.3),A[1]+dy/dl*(A[2]+gapS*.3))==='bA','gap '+gapS.toFixed(1)+' px');
ok('a touch just off SHOVE, toward STRIKE, is SHOVE',await tap(S[0]-dx/dl*(S[2]+gapS*.3),S[1]-dy/dl*(S[2]+gapS*.3))==='bS');
ok('a touch 10 px left of DODGE is DODGE',await tap(D[0]-D[2]-10,D[1])==='bD');ok('a touch well clear of them turns the camera',await tap(D[0]-D[2]-40,D[1])==='');
// the page itself stays put
const page=await p.evaluate(()=>{const cs=getComputedStyle(document.body),t=new Event('touchmove',{bubbles:true,cancelable:true});document.getElementById('c').dispatchEvent(t);const g=new Event('gesturestart',{bubbles:true,cancelable:true});document.getElementById('c').dispatchEvent(g);const s=new Event('selectstart',{bubbles:true,cancelable:true});document.getElementById('bA').dispatchEvent(s);return {ta:cs.touchAction,us:cs.userSelect,m:t.defaultPrevented,g:g.defaultPrevented,s:s.defaultPrevented};});
ok('no page scroll, pinch or text selection under the thumbs',page.ta==='none'&&page.us==='none'&&page.m&&page.g&&page.s,JSON.stringify(page));
const size=await p.evaluate(()=>['bA','bS','bD','bU'].map(i=>Math.round(document.getElementById(i).getBoundingClientRect().width)));ok('every thumb button is at least 44 px',Math.min(...size)>=44,size.join());
const pz=await p.evaluate(()=>{const r=document.getElementById('pz').getBoundingClientRect();const hit=(x,y)=>{const e=document.elementFromPoint(x,y);return e&&e.id;};return {w:Math.round(r.width),h:Math.round(r.height),above:hit(r.left+r.width/2,r.top-9),below:hit(r.left+r.width/2,r.bottom+9)};});ok('the pause button can be hit 9 px above and below its edge',pz.above==='pz'&&pz.below==='pz',JSON.stringify(pz));
// ---- her body, while phones draw it as one piece: code that measures her parts must still see where they are
const body=await p.evaluate(async()=>{const P=QB.player,H=P.h,V=QB.camera.position.constructor,v=new V(),fr=()=>new Promise(r=>requestAnimationFrame(r)),r={merged:false,lo:9,hi:-9,seen:[]};
  const watch=async(s)=>{const t=QB.G.t;while(QB.G.t<t+s){await fr();H.parts.hips.getWorldPosition(v);const y=v.y-(P.visY||0);r.lo=Math.min(r.lo,y);r.hi=Math.max(r.hi,y);if(!r.seen.includes(P.state))r.seen.push(P.state);}};
  const t=QB.G.t;while(QB.G.t<t+8&&!r.merged){await fr();H.root.traverse(o=>{if(o.userData.qbBatch)r.merged=true;});}
  for(const k of ['dodge','atk','shove','dodge']){QB.stick.y=.9;QB.press(k);await watch(.9);}QB.stick.y=0;return r;});await clear();
ok('rolling and striking, she stays on the ground',body.merged&&body.seen.includes('dodge')&&body.lo>.05&&body.hi<1.3,`hips between ${body.lo.toFixed(2)} and ${body.hi.toFixed(2)} m · ${body.seen.join()}`);
// ---- interruptions
await down(1,K[0],K[1]);await move(1,K[0],K[1]-45);await down(2,A[0],A[1]);await gt(.1);await p.evaluate(()=>__hide(true));await p.waitForTimeout(400);
const h=await p.evaluate(()=>({paused:QB.G.paused,held:QB.G.atkHeld,sy:QB.stick.y,ac:QB.AC()?QB.AC().state:'none',boot:sessionStorage.getItem('qb-boot')}));
ok('locked mid-fight: paused, silent, every finger let go',h.paused&&!h.held&&h.sy===0&&h.ac!=='running',JSON.stringify(h));ok('being thrown away in the background isn\'t taken for a crash',h.boot===null);
F.clear();await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]}).catch(()=>0);
const t0=await p.evaluate('QB.G.t');await p.waitForTimeout(800);await p.evaluate(()=>__hide(false));await p.waitForTimeout(400);
ok('back again: still paused, no time has passed',await p.evaluate(t=>QB.G.paused&&QB.G.t===t&&!document.getElementById('pause').hidden,t0));
await p.tap('#pzResume');await gt(.3);const r=await p.evaluate(()=>({p:QB.G.paused,ac:QB.AC().state}));ok('one tap on Resume: playing, with sound',!r.p&&r.ac==='running',JSON.stringify(r));
// a call: iOS stops the sound without hiding the page. The next lifted finger asks for it back
await p.evaluate(()=>QB.AC().suspend());await p.waitForTimeout(150);const was=await p.evaluate(()=>QB.AC().state);await down(1,430,200);await up(1);await p.waitForTimeout(300);ok('sound cut from outside comes back at the next touch',was!=='running'&&await p.evaluate(()=>QB.AC().state==='running'));
// a conversation can't be paused; it has to wait in silence
await p.evaluate(()=>{QB.G.choosing=true;__hide(true);});await p.waitForTimeout(300);const q=await p.evaluate(()=>QB.AC().state);await p.evaluate(()=>{__hide(false);});await p.waitForTimeout(300);ok('hidden during a choice: silent, then sound again',q!=='running'&&await p.evaluate(()=>!QB.G.paused&&QB.AC().state==='running'));await p.evaluate(()=>{QB.G.choosing=false;});
// turned
await p.setViewportSize({width:390,height:844});await p.waitForTimeout(500);const po=await p.evaluate(()=>({paused:QB.G.paused,a:+QB.camera.aspect.toFixed(3),w:QB.renderer.domElement.width}));ok('turned upright: paused, and drawn at the new shape',po.paused&&Math.abs(po.a-390/844)<.01,JSON.stringify(po));
await p.setViewportSize({width:844,height:390});await p.waitForTimeout(500);await p.evaluate(()=>document.getElementById('pzResume').click());await gt(.3);ok('turned back and resumed',await p.evaluate(()=>!QB.G.paused&&Math.abs(QB.camera.aspect-844/390)<.01));
// the graphics chip taken away and given back
const lum=()=>p.evaluate(async()=>{await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const c=document.createElement('canvas');c.width=64;c.height=30;return await new Promise(res=>requestAnimationFrame(()=>{const g=c.getContext('2d');g.drawImage(QB.renderer.domElement,0,0,64,30);const d=g.getImageData(0,0,64,30).data;let s=0,v=new Set();for(let i=0;i<d.length;i+=4){s+=d[i]+d[i+1]+d[i+2];v.add((d[i]>>3)+','+(d[i+1]>>3));}res({mean:+(s/(d.length*.75)).toFixed(1),kinds:v.size});}));});
await p.evaluate(()=>document.getElementById('pz').click());await p.waitForTimeout(200);const l0=await lum();await p.evaluate(()=>document.getElementById('pzResume').click());await p.evaluate(()=>{window.__x=QB.renderer.getContext().getExtension('WEBGL_lose_context');__x.loseContext();});await p.waitForTimeout(500);
ok('graphics lost: paused, and it says so',await p.evaluate(()=>QB.G.paused&&!!document.getElementById('qbGl')));await p.waitForTimeout(4200);ok('still gone after four seconds: a way to reload',await p.evaluate(()=>!document.querySelector('#qbGl button').hidden));
await p.evaluate(()=>__x.restoreContext());await p.waitForTimeout(1200);const l1=await lum();await p.evaluate(()=>document.getElementById('pzResume').click());await gt(1.2);const l2=await lum();
ok('graphics back: the same picture as before, then playing on',await p.evaluate(()=>!document.getElementById('qbGl')&&!QB.G.paused)&&l1.kinds>l0.kinds*.7&&Math.abs(l1.mean-l0.mean)<Math.max(5,l0.mean*.15)&&l2.kinds>20,JSON.stringify([l0,l1,l2]));
ok('the save came through it all',await p.evaluate(()=>JSON.parse(localStorage.getItem('qb-save')).hours===77));
await p.reload();await p.waitForFunction(()=>window.QB&&!document.getElementById('start').disabled||window.QB&&QB.G.phase==='play',null,{timeout:300000,polling:200});ok('loaded again: same hours, same chapter, not in safe mode',await p.evaluate(c=>QB.SAVE.hours===77&&QB.MISSION===c&&!document.getElementById('qbSafe'),CH));
ok('no script errors',errs.length===0,errs.slice(0,3).join(' | '));console.log(`${n-bad}/${n}`);await b.close();process.exit(bad?1:0);})().catch(e=>{console.error('CRASH',e.message);process.exit(2);});
