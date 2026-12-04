/* limbs and PAY-PER-LIMB: node test/limbs.js [outdir] [ppl,opt,shots] */
const {chromium}=require('playwright');const path=require('path');
const out=process.argv[2]||'/tmp/lb-limbs';require('fs').mkdirSync(out,{recursive:true});const ONLY=process.argv[3]?process.argv[3].split(','):null,want=k=>!ONLY||ONLY.includes(k);
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:960,height:540}});
const errs=[];p.on('pageerror',e=>errs.push(e.message+'\n'+(e.stack||'').split('\n').slice(0,3).join('\n')));
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(1200);
const key=async(k,w)=>{await p.keyboard.down(k);await p.waitForTimeout(90);await p.keyboard.up(k);await p.waitForTimeout(w||200)};
const shot=async n=>{await p.evaluate(()=>{window.__hold=0});await p.waitForTimeout(200);await p.evaluate(()=>{window.__hold=1});await p.waitForTimeout(200);await p.screenshot({path:out+'/'+n+'.png'})};
if(want('ppl')){
 await p.evaluate(()=>{__lb.go('arcmenu');__lb.G.sel=ARCM.findIndex(m=>m[2]==='ppl')});await shot('menu');await key('KeyK');await shot('lobby');
 ok(await p.evaluate(()=>__lb.G.scr==='party'&&__lb.G.pty.list===PPLG),'PAY-PER-LIMB opens its lobby');await key('KeyK',300);await p.waitForTimeout(1500);await shot('wheel');
 ok(await p.evaluate(()=>PPLG.includes(__lb.G.pty.game)&&__lb.G.stage==='chop'),'it deals one of its own bouts, on the Chopping Block');
 for(const g of await p.evaluate(()=>PPLG.map(x=>x.id))){
  const r=await p.evaluate(id=>{window.__hold=1;const L=__lb,G=L.G,g=PPLG.find(x=>x.id===id);G.mode='party';G.pty={score:[0,0],goal:5,n:1,last:[],list:PPLG,skin:SKIN_PPL,game:g};
   const a=L.CH[(Math.random()*L.CH.length)|0],c=g.pair?L.CHX[a.opp]||L.CH[1]:L.CH.filter(x=>x!==a)[(Math.random()*(L.CH.length-1))|0];G.p[0]={dev:L.DEV.kb1,ch:a,cur:0};G.p[1]={dev:null,ch:c,cur:0};G.stage='chop';
   startMatch();L.FT.f[0].ctl={type:'cpu',lvl:4};L.FT.f[1].ctl.lvl=4;L.FT.pt=9;L.step(1/60,2);const st=L.FT.f.map(f=>f.lost);let n=0,first=-1;
   while(L.FT.phase==='fight'&&n<30*80){L.step(1/30,1);n++;if(first<0&&L.FT.lim.length)first=n}
   return{ch:[a.id,c.id],start:st,ph:L.FT.phase,txt:L.FT.koText,win:L.FT.winner,t:Math.round(n/30),first:Math.round(first/30),lost:L.FT.f.map(f=>f.lost),flying:L.FT.lim.length,hp:L.FT.f.map(f=>Math.round(f.hp)),limbs:L.FT.limbs}},g);
  console.log('  '+g.padEnd(11),JSON.stringify(r));
  ok(r.limbs&&r.ph!=='fight','PAY-PER-LIMB '+g+': limbs on and the round ends ('+r.txt+', '+r.t+'s)');
  ok(r.flying>0||r.start[0]>0||r.txt==='TIME UP','  '+g+': limbs came off ('+r.flying+')');
  if(g==='ppl_arm')ok(r.start.every(x=>x===1),'  ONE ARM TIED starts both a left arm short');
  if(g==='ppl_hop')ok(r.start.every(x=>x===4),'  HOP TO IT starts both a leg short');
  if(g==='ppl_first')ok(r.txt==='FIRST LIMB'&&r.flying===1,'  FIRST LIMB LOSES ends on the first limb');
  await p.evaluate(()=>__lb.step(1/30,40));await shot('end_'+g)}}
if(want('opt')){
 const o=await p.evaluate(()=>{window.__hold=1;const L=__lb,res={};
  for(const lim of[0,1]){L.SET.limbs=lim;L.fight('marcus','brick','hall',{mode:'cpu',cpu0:5,skip:1});let n=0;while(L.FT.phase==='fight'&&n<30*90){L.step(1/30,1);n++}res['vs'+lim]={limbs:L.FT.limbs,flying:L.FT.lim.length,lost:L.FT.f.map(f=>f.lost),txt:L.FT.koText}}
  L.SET.limbs=1;L.fight('will','zeke','pit',{mode:'train',skip:1});res.train=L.FT.limbs;
  /* a super across the thresholds */
  L.fight('june','ruby','hall',{mode:'cpu',skip:1});const[a,c]=L.FT.f;c.ctl={type:'dummy',mode:0};a.ctl={type:'dummy',mode:0};a.x=-22;c.x=14;c.hp=c.red=c.max*.72;for(const q of[a,c]){q.st='idle';q.mv=null}L.step(1/60,5);startSuper(a,c);let n=0;while(n<60*6){L.step(1/60,1);n++}
  res.sup={lost:c.lost,hp:Math.round(c.hp),flying:L.FT.lim.length};
  /* guttercrown */
  const G=L.G;G.mode='gc';G.p[0]={dev:L.DEV.kb1,ch:L.CHX.will,cur:0};G.p[1]={dev:null,ch:null,cur:0};gcStart();startMatch();res.gc={mode:L.FT.cfg.mode,limbs:L.FT.limbs};L.SET.limbs=0;return res});
 console.log('  opt',JSON.stringify(o));
 ok(!o.vs0.limbs&&o.vs0.flying===0,'LIMBS COME OFF off: nothing comes off in VS CPU');
 ok(o.vs1.limbs&&o.vs1.flying>0,'LIMBS COME OFF on: limbs come off in VS CPU ('+o.vs1.flying+')');
 ok(!o.train,'never in Training');ok(o.sup.lost>0,'a super can take a limb ('+JSON.stringify(o.sup)+')');ok(o.gc.limbs,'Guttercrown takes the option');}
if(want('shots')){
 await p.evaluate(()=>{window.__hold=1;const L=__lb;L.SET.limbs=1;L.fight('marcus','louie','chop',{mode:'cpu',skip:1});const[a,c]=L.FT.f;a.ctl=c.ctl={type:'dummy',mode:0};a.x=-14;c.x=14;
  a.lost=2|4;c.lost=1;for(const[f,b]of[[a,2],[a,4],[c,1]]){L.FT.lim.push({bit:b,ch:f.ch,sc:f.sc,x:f.x+R(-8,8),y:1.6*f.sc,z:f.z+12,vx:0,vy:0,vz:0,rx:1.5708,ry:R(0,6),sx:0,sy:0,rest:1,spl:1,wpn:b===2?f.ch.wpn:null})}L.step(1/60,4)});
 await shot('closeup');
 await p.evaluate(()=>{const L=__lb;L.go('stage');L.G.stCur=STX.chop.ix;buildStage('chop')});await shot('picker')}
ok(!errs.length,'no page errors'+(errs.length?'\n'+errs.slice(0,3).join('\n---\n'):''));
await b.close();process.exit(fails?1:0)})();
