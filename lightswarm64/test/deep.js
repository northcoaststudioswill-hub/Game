/* deeper runs: every evolution, find, task and Guardian attack. node deep.js <outdir> (stepped by hand, so it is quick) */
const {chromium}=require('playwright');const OUT=process.argv[2]||require('os').tmpdir();
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[],fails=[];
const ok=(c,m)=>{if(!c)fails.push(m);console.log((c?'ok   ':'FAIL ')+m)};
const mk=async()=>{const p=await b.newPage({viewport:{width:430,height:700}});p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(900);
 await p.evaluate(()=>{window.__hold=1;drawScene_=drawScene;drawHud_=drawHud;for(const q of GOALS)__ls.SV().done[q.id]=1;__ls.SV().seen=1;
  /* run n frames; an unbreakable keeper unless hurtOk */
  window.runN=(n,o)=>{o=o||{};const N=__ls.RN();for(let i=0;i<n;i++){if(!o.hurtOk){N.hp=N.max;N.P.inv=Math.max(N.P.inv,.2)}if(!o.lv){N.xp=0;N.queue=0;N.rq=0}pollInput(1/60);MOVE.x=o.mx||0;MOVE.y=o.my||0;if(!o.lv&&__ls.G.s!=='play')__ls.G.s='play';update(1/60);if(o.each)o.each(N,i)}if(o.draw!==0){drawScene_(1/60);drawHud_()}return N};
  window.fresh=(k,pl,t)=>{__ls.newRun(k||'will',pl||'hollow');__ls.G.s='play';__ls.jump(t||30);const N=__ls.RN();chaosInit(N);N.t=t||30;N.obQ=OBK.slice();N.obD={0:1,1:1,2:1};N.evT=1e9;return N}});return p};
const shot=async(p,n)=>{await p.evaluate(()=>{const N=__ls.RN();if(N){N.dn=[];N.rad=null;N.bark=null;N.say=null}drawScene_(0);drawHud_()});await p.screenshot({path:`${OUT}/d-${n}.png`})};
const evo=async()=>{const p=await mk();
 const c=await p.evaluate(()=>{const N=fresh();N.w[0]=5;N.p.wrench=1;N.queue=1;deal();const f=G.cards[0],n=G.cards.length;const h0=cardName(f);G.ct=2;G.lock=0;drawScene_(0);drawHud_();return{k:f.k,n,h0}});ok(c.k==='e'&&c.n===3&&c.h0==='BONFIRE','a level 5 Ember with the Wrench is offered BONFIRE, three cards');await shot(p,'card');
 const h=await p.evaluate(()=>{const N=fresh();N.w[0]=4;N.queue=1;const a=cardDesc({k:'w',t:0,lv:4}),b=cardDesc({k:'p',p:psOf('wrench'),lv:0});N.w=[0,0,0,0,0,0];return[a,b,cardDesc({k:'p',p:psOf('wrench'),lv:0})]});ok(/WRENCH/.test(h[0])&&/EMBER TOSS/.test(h[1])&&!/Pairs/.test(h[2]),'cards say what pairs with what');
 for(let t=0;t<6;t++){const r=await p.evaluate(t=>{const run=ev=>{const N=fresh('will','hollow',120);N.w=[0,0,0,0,0,0];N.w[t]=5;N.p[EVO[t].w]=1;syncSwarm();if(ev){N.queue=1;deal();take(G.cards[0])}let d=0;const _h=hit;hit=function(e,x,a,b,q){const h0=e.hp;_h(e,x,a,b,q);d+=Math.max(0,h0-Math.max(0,e.hp))};runN(60*9,{draw:0});hit=_h;return[Math.round(d/9),!!(N.evo&&N.evo[t]),G.s]};const a=run(0),b=run(1);drawScene_(1/60);drawHud_();return{n:EVO[t].n,a:a[0],b:b[0],on:b[1]}},t);ok(r.on&&r.b>r.a,`${r.n}: ${r.a} -> ${r.b} damage a second`);await shot(p,'evo'+t)}await p.close()};
const finds=async()=>{const p=await mk();
 const r=await p.evaluate(()=>{const o={};let N=fresh();N.r.bramble=1;for(let i=0;i<8;i++)spawn('CINDERCAP',N.P.x+20,N.P.y+i);let c0=N.calm;N.P.inv=0;hurt(5);o.bramble=N.calm>c0||N.en.some(e=>e.hp<e.max);
  N=fresh();N.r.clock=1;const e=spawn('PEBBLIT',N.P.x+40,N.P.y);N.queue=1;deal();take(G.cards[0]);o.clock=e.stun>1.5;
  N=fresh();N.r.shoe=1;N.shoeT=.05;N.mo=[];mote(N.P.x+150,N.P.y,1);runN(6,{draw:0});o.shoe=!N.mo.length||N.mo[0].pull>0;
  N=fresh();N.r.blanket=1;N.hp=50;const reg=()=>{for(let i=0;i<180;i++){N.P.inv=1;pollInput(1/60);MOVE.x=MOVE.y=0;N.xp=0;update(1/60)}};reg();o.blanket=N.hp>55;
  N=fresh();N.r.jam=1;N.hp=20;N.it.push({k:'berry',x:N.P.x,y:N.P.y,t:0});runN(2,{hurtOk:1,draw:0});o.jam=N.hp>=55;
  N=fresh();N.w[0]=1;const s0=N.w.reduce((a,b)=>a+b)+Object.values(N.p).reduce((a,b)=>a+b);N.rq=1;take({k:'r',r:RL.find(q=>q.id==='toolbox')});o.toolbox=N.w.reduce((a,b)=>a+b)+Object.values(N.p).reduce((a,b)=>a+b)===s0+2;return o});
 for(const k in r)ok(r[k],'find '+k+' works');await p.close()};
const tasks=async()=>{const p=await mk();
 for(const k of['circle','gold','stones','dare']){const r=await p.evaluate(k=>{const N=fresh('will','hollow',80);N.w=[3,0,0,0,0,0];obStart(k);const o=N.ob;runN(30);window.__o=1;return{x:!!o}},k);await shot(p,'task-'+k);
  const w=await p.evaluate(k=>{const N=__ls.RN(),s0=N.seeds,it0=N.it.length;let got=0;for(let i=0;i<60*34&&(N.ob||N.dareT>0);i++){const o=N.ob;if(o){N.P.x+=Math.max(-2,Math.min(2,o.x-N.P.x));N.P.y+=Math.max(-2,Math.min(2,o.y-N.P.y));if(k==='gold')hit(o.e,3)}runN(1,{draw:0});if(N.it.some(q=>q.k==='chest')||N.queue)got=1}return{s:N.seeds-s0,n:N.obN||0,left:!!N.ob}},k);ok(w.n===1&&w.s===4&&!w.left,`task ${k}: won, paid`);
  const f=await p.evaluate(k=>{const N=fresh('will','hollow',80);N.w=[0,0,0,0,0,0];N.sg=null;const _s=sigTick;obStart(k);if(k==='gold')N.ob.e.hp=N.ob.e.max=1e9;const o=N.ob;if(o.x!==undefined&&k!=='gold'){o.x+=900}if(o.pts)o.pts.forEach(q=>q.x+=900);runN(60*30,{draw:0});return{ob:!!N.ob,n:N.obN||0,gold:N.en.some(e=>e.gold)}},k);ok(!f.ob&&!f.n&&!f.gold,`task ${k}: runs out cleanly`)}
 const s=await p.evaluate(()=>{const N=fresh('will','hollow',30);N.obD={};N.obQ=null;let seen=[];let last=null;for(let i=0;i<60*215;i++){runN(1,{draw:0,mx:Math.cos(i*.01),my:Math.sin(i*.01)});if(N.ob&&N.ob!==last){last=N.ob;seen.push(N.ob.k+'@'+Math.round(N.t))}}return seen});ok(s.length===3&&new Set(s.map(x=>x.split('@')[0])).size===3,'a run gets three different tasks: '+s.join(' '));await p.close()};
const guards=async part=>{const p=await mk();const ids=await p.evaluate(()=>PLACES.map(q=>[q.id,q.g]));
 for(const [i,[pl,g]] of ids.entries()){if(i%3!==part)continue;const r=await p.evaluate(([pl,g])=>{const N=fresh('will',pl,299.9);const used={},hzk={};let early=0;const S=GSET[g]||[];
  runN(60*70,{draw:0,mx:0,each:(N,i)=>{const e=N.boss;if(!e)return;for(const q of N.en)if(q!==e)q.gone=1;e.hp=i<60*35?e.max:e.max*.4;if(e.atk&&e.ph===5)used[e.atk.k]=1;if(e.ph===2)used.charge=1;if(e.ph===3)used.ring=1;if(e.ph===4)used.call=1;for(const h of N.hz||[])hzk[h.k]=1;N.P.x+=Math.cos(i*.012)*.9;N.P.y+=Math.sin(i*.012)*.9}});
  const miss=S.filter(k=>!used[k]);
  /* one of its own attacks, mid-warning, for the picture */
  const own=S.find(k=>ATK[k]);if(own){const e=N.boss;e.hp=e.max*.4;N.hz=[];N.ep=[];e.x=N.P.x+60;e.y=N.P.y-55;e.ph=5;e.atk={k:own,t:0,n:0};runN(own==='wheel'?95:own==='pools'?120:48)}
  return{miss,p2:!!(N.boss&&N.boss.p2),own,hzk:Object.keys(hzk).join('')}},[pl,g]);ok(!r.miss.length&&r.p2,`${g}: every attack seen, second half reached (${r.own||'the cartridge fight'}) ${r.miss}`);await shot(p,'g-'+pl)}
 if(part===0){const h=await p.evaluate(()=>{const N=fresh('will','woods',299.9);runN(20,{draw:0});N.boss.cd=1e9;N.boss.x=N.P.x+500;const t=(o,mv)=>{N.hz=[];N.hp=N.max;N.P.inv=0;for(const e of N.en)if(e!==N.boss)e.gone=1;hz(Object.assign({x:N.P.x,y:N.P.y},o));let warn=N.hp;for(let i=0;i<50;i++){hzTick(1/60);if(i===40)warn=N.hp}hzTick(.3);return[warn===N.max,N.hp<N.max]};return{c:t({k:'c',rad:30}),l:t({k:'l',x:N.P.x-50,dx:1,dy:0,len:100,wd:10}),p:t({k:'p',rad:30,dur:3}),far:t({k:'c',x:N.P.x+80,rad:30})}});ok(h.c[0]&&h.c[1]&&h.l[0]&&h.l[1]&&h.p[0]&&h.p[1]&&h.far[0]&&!h.far[1],'ground attacks warn first, hit inside, miss outside')}
 await p.close()};
await Promise.all([evo(),finds().then(tasks),guards(0).then(()=>guards(1)),guards(2)]);
console.log('ERRORS',errs.length);[...new Set(errs)].slice(0,8).forEach(e=>console.log(e));console.log('FAILS',fails.length);await b.close()})();
