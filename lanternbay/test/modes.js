/* SURVIVAL, TIME ATTACK and GAME NIGHT: node test/modes.js [outdir] [night|surv|ta|menu ...] */
const {chromium}=require('playwright');const path=require('path');
const out=process.argv[2]||'/tmp/lb-modes';require('fs').mkdirSync(out,{recursive:true});const ONLY=process.argv[3]?process.argv[3].split(','):null,want=k=>!ONLY||ONLY.includes(k);
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:960,height:540}});
const errs=[];p.on('pageerror',e=>errs.push(e.message+'\n'+(e.stack||'').split('\n').slice(0,3).join('\n')));
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(1200);
const key=async(k,w)=>{await p.keyboard.down(k);await p.waitForTimeout(90);await p.keyboard.up(k);await p.waitForTimeout(w||200)};
const shot=async n=>{await p.waitForTimeout(250);await p.screenshot({path:out+'/'+n+'.png'})};
await p.evaluate(()=>{localStorage.clear()});
if(want('menu')){await p.evaluate(()=>{__lb.go('arcmenu');__lb.G.sel=ARCM.findIndex(m=>m[2]==='surv')});await shot('menu');
 await p.evaluate(()=>{__lb.go('menu');__lb.G.sel=MENU.findIndex(m=>m[2]==='night')});await key('KeyK');await shot('night_lobby');
 ok(await p.evaluate(()=>__lb.G.scr==='party'&&__lb.G.pty.night&&__lb.G.pty.list===GNG),'GAME NIGHT opens the party lobby with its own list');
 await key('KeyK');await p.waitForTimeout(300);await shot('night_wheel');await p.waitForTimeout(1200);await shot('night_wheel2');
 ok(await p.evaluate(()=>GNG.some(g=>g===__lb.G.pty.game)),'it deals a Game Night game, not a Party one');
 await p.evaluate(()=>{__lb.go('menu');__lb.G.sel=MENU.findIndex(m=>m[2]==='party')});await key('KeyK');
 ok(await p.evaluate(()=>__lb.G.scr==='party'&&!__lb.G.pty.night&&!__lb.G.pty.list),'PARTY still opens with its own fourteen');
 await key('KeyK');await p.waitForTimeout(1500);ok(await p.evaluate(()=>PGAMES.includes(__lb.G.pty.game)),'and deals one of them')}
if(want('night'))for(const id of await p.evaluate(()=>GNG.map(g=>g.id))){
 const r=await p.evaluate(id=>{window.__hold=1;const L=__lb,G=L.G,g=GNG.find(x=>x.id===id);G.mode='party';G.pty={score:[0,0],goal:5,n:1,last:[],list:GNG,night:true,game:g};
  const a=L.CH[(Math.random()*L.CH.length)|0],c=g.same?a:L.CHX[a.opp]||L.CH[0];G.p[0]={dev:L.DEV.kb1,ch:a,cur:0};G.p[1]={dev:null,ch:c,cur:0};G.stage=g.st?g.st[(Math.random()*g.st.length)|0]:'hall';
  startMatch();L.FT.f[0].ctl={type:'cpu',lvl:4};L.FT.f[1].ctl.lvl=4;L.FT.pt=9;L.step(1/60,2);L.step(1/30,180);
  return{ch:[a.id,c.id],st:G.stage,ph:L.FT.phase}},id);
 await p.evaluate(()=>{window.__hold=1});await shot('night_'+id);
 const e=await p.evaluate(()=>{const L=__lb;let n=0;while(L.FT.phase==='fight'&&n<30*90){L.step(1/30,1);n++}const s=GNS;
  return{ph:L.FT.phase,win:L.FT.winner,txt:L.FT.koText,t:Math.round(n/30)+6,hp:L.FT.f.map(f=>Math.round(f.hp)),ct:s.ct.map(x=>+x.toFixed(1)),hits:s.hits,rad:Math.round(s.rad),filt:document.querySelector('canvas').style.filter}},id);
 console.log('  '+id.padEnd(7),JSON.stringify(r),JSON.stringify(e));
 ok(e.ph!=='fight','GAME NIGHT '+id+': the round ends ('+e.txt+' after about '+e.t+'s)');
 if(id==='five')ok(e.win<0||e.hits[e.win]>=5||e.txt==='TIME UP'||e.txt===e.out,'five: the winner landed five, the clock ran out, or a ring out');
 if(id==='crown')ok(e.win<0||e.txt!=='LONG LIVE THE KING'||e.ct[e.win]>=10,'crown: ten seconds wearing it');
 await p.evaluate(()=>{const L=__lb;L.step(1/30,120)});ok(await p.evaluate(()=>{const c=document.querySelector('canvas');return !c.style.filter||c.style.filter==='none'}),id+': no dark filter left after the round')}
if(want('surv')){
 const s=await p.evaluate(()=>{window.__hold=1;const L=__lb,G=L.G;G.mode='surv';G.p[0]={dev:L.DEV.kb1,ch:L.CHX.will,cur:0};G.p[1]={dev:null,ch:null,cur:0};svStart();const o=[];
  for(let k=0;k<3;k++){startMatch();const[a,b]=L.FT.f;const hp0=a.hp;a.ctl={type:'cpu',lvl:5};b.ctl.lvl=1;b.hp=b.red=5;L.FT.pt=9;L.step(1/60,2);a.hp=a.red=Math.round(a.max*.4);let n=0;while(G.scr!=='result'&&n<60*120){L.step(1/30,1);n++}
   o.push({k,hp0:Math.round(hp0),max:a.max,scr:G.scr,win:G.win,n:G.sv.n,carry:+G.sv.hp.toFixed(2)});if(G.win===0)svNext();else break}
  return o});console.log('  surv',JSON.stringify(s));
 ok(s.length===3&&s.every(x=>x.win===0),'SURVIVAL: three wins in a row against a five-health CPU');
 ok(s[1].hp0===Math.max(1,Math.round(s[1].max*s[0].carry)),'the health left (plus a quarter) is what the next fight starts with');
 const c=await p.evaluate(()=>{const L=__lb,G=L.G;G.sv.n=4;svNext();startMatch();const b=L.FT.f[1];return{champ:G.sv.champ,max:b.max,base:b.ch.hp,lvl:b.ctl.lvl,opp:b.ch.id}});
 ok(c.champ&&c.max>c.base*1.2,'every fifth fight is a CHAMPION with more health ('+JSON.stringify(c)+')');
 const l=await p.evaluate(()=>{const L=__lb,G=L.G;const a=L.FT.f[0];a.ctl={type:'dummy',mode:0};a.hp=a.red=1;L.FT.pt=9;L.step(1/60,2);let n=0;while(G.scr!=='result'&&n<60*90){L.step(1/30,1);n++}return{scr:G.scr,win:G.win,best:L.SET.svBest,top:L.SET.svTop,items:resItems().map(x=>x[0])}});
 console.log('  surv loss',JSON.stringify(l));ok(l.win===1&&l.best&&l.best.will===4&&l.top===4,'losing ends the run and keeps the best (4 for Will)');
 await p.evaluate(()=>{window.__hold=0;__lb.G.t=2});await shot('surv_result');await p.evaluate(()=>{__lb.go('menu')})}
if(want('ta')){
 const t=await p.evaluate(()=>{window.__hold=1;const L=__lb,G=L.G;G.mode='ta';G.p[0]={dev:L.DEV.kb1,ch:L.CHX.erin,cur:0};G.p[1]={dev:null,ch:null,cur:0};taStart();const o=[];let tries=0;
  while(!G.ta.done&&tries<10){tries++;startMatch();const[a,b]=L.FT.f;a.ctl={type:'cpu',lvl:5};b.ctl.lvl=1;b.hp=b.red=5;L.FT.pt=9;L.step(1/60,2);let n=0;while(G.scr!=='result'&&n<60*120){L.step(1/30,1);n++}
   o.push([G.arc.i,G.win,+G.ta.t.toFixed(1)]);if(G.win===0&&!G.ta.done)taNext()}
  return{o,done:G.ta.done,t:G.ta.t,best:L.SET.taBest,list:G.arc.list,last:G.arc.list[5],opp:L.CHX.erin.opp,items:resItems().map(x=>x[0])}});
 console.log('  ta',JSON.stringify(t));
 ok(t.done&&t.o.length>=6&&t.list.length===6&&t.last===t.opp,'TIME ATTACK: six fights, the last is the opposite, and it finishes');
 ok(t.best&&Math.abs(t.best.erin-t.t)<.01&&t.t>0,'the clock ran ('+t.t.toFixed(1)+'s of fighting) and is kept as the best');
 const t2=await p.evaluate(()=>{const L=__lb,G=L.G;taStart();const t0=G.ta.t;L.go('fight');G.scr='vs';const v0=G.ta.t;startMatch();L.FT.pt=0;L.step(1/60,30);const intro=G.ta.t;return{t0,v0,intro}});
 ok(t2.t0===0&&t2.intro===0,'the clock does not run on the versus screen or the round intro');
 await p.evaluate(()=>{window.__hold=1;const L=__lb,G=L.G;G.mode='ta';G.ta.done=true;G.ta.t=154.32;G.ta.best=true;G.ta.prev=171.1;L.SET.taTop=154.32;L.SET.taTopBy='ERIN';G.scr='result';G.win=0;G.res=0;G.t=2;window.__hold=0});await shot('ta_result')}
ok(!errs.length,'no page errors'+(errs.length?'\n'+errs.slice(0,3).join('\n---\n'):''));
await b.close();process.exit(fails?1:0)})();
