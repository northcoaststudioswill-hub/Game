/* the arcade menu, NO PARTS RETURNED and THE RIB CAGE: node test/cage.js [outdir] */
const {chromium}=require('playwright');const path=require('path');
const out=process.argv[2]||'/tmp/lb-cage';require('fs').mkdirSync(out,{recursive:true});
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:960,height:540}});
const errs=[];p.on('pageerror',e=>errs.push(e.message+'\n'+(e.stack||'').split('\n').slice(0,3).join('\n')));
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(1200);
const key=async(k,w)=>{await p.keyboard.down(k);await p.waitForTimeout(90);await p.keyboard.up(k);await p.waitForTimeout(w||200)};
const shot=async n=>{await p.evaluate(()=>{window.__hold=0});await p.waitForTimeout(220);await p.evaluate(()=>{window.__hold=1});await p.waitForTimeout(150);await p.screenshot({path:out+'/'+n+'.png'})};
/* the menus, and the character select */
await p.evaluate(()=>{__lb.go('menu');__lb.G.sel=MENU.findIndex(m=>m[2]==='arcade')});
ok(await p.evaluate(()=>!MENU.some(m=>['surv','ta','ppl','cage'].includes(m[2]))&&MENU.some(m=>m[2]==='night')),'the main menu folds the arcade modes away and keeps Game Night');
await key('KeyK');ok(await p.evaluate(()=>__lb.G.scr==='arcmenu'),'ARCADE opens the arcade menu');
ok(await p.evaluate(()=>ARCM.map(m=>m[2]).join()==='arcade,surv,ta,ppl,cage'),'it holds Classic, Survival, Time Attack, Pay-Per-Limb and the cage');
await key('KeyL');ok(await p.evaluate(()=>__lb.G.scr==='menu'&&MENU[__lb.G.sel][2]==='arcade'),'back returns to ARCADE on the main menu');
await p.evaluate(()=>{__lb.go('arcmenu');__lb.G.sel=ARCM.findIndex(m=>m[2]==='cage')});await shot('arcmenu');await key('KeyK',400);await shot('select');
ok(await p.evaluate(()=>__lb.G.scr==='select'&&__lb.G.mode==='cage'),'NO PARTS RETURNED opens the character select');
await key('KeyL',300);ok(await p.evaluate(()=>__lb.G.scr==='arcmenu'&&ARCM[__lb.G.sel][2]==='cage'),'back from the select lands on the cage in the arcade menu');
await key('KeyK',400);await key('KeyK',400);await key('KeyD',150);await key('KeyK',300);await p.waitForTimeout(1200);
const sel=await p.evaluate(()=>({scr:__lb.G.scr,st:__lb.G.stage,a:__lb.G.p[0].ch&&__lb.G.p[0].ch.id,b:__lb.G.p[1].ch&&__lb.G.p[1].ch.id}));console.log('  select',JSON.stringify(sel));
ok((sel.scr==='vs'||sel.scr==='fight')&&sel.st==='ribcage'&&sel.a&&sel.b,'pick two fighters and it goes straight to THE RIB CAGE');await shot('vs');
await p.waitForTimeout(3500);const live=await p.evaluate(()=>({scr:__lb.G.scr,mode:__lb.FT.cfg.mode,limbs:__lb.FT.limbs,c2:__lb.FT.f[1].ctl.type}));
ok(live.scr==='fight'&&live.mode==='cage'&&live.limbs&&live.c2==='cpu','it is a cage match against the CPU, limbs on');
const setup=`(a,c,o)=>{window.__hold=1;const L=__lb;L.fight(a,c,'ribcage',Object.assign({mode:'cage',skip:1},o||{}));return L}`;
/* hits wear a limb down until it comes off: low hits the legs */
const h=await p.evaluate(`(()=>{const L=(${setup})('brick','vern'),[a,o]=L.FT.f;a.ctl=o.ctl={type:'dummy',mode:0};o.max=o.hp=o.red=999;let n=0;
 const low=MV.find?null:null;for(let i=0;i<30&&!(o.lost&12);i++){FT.curM={lv:'L'};limbHit(a,o,{},6);n++}const legs=o.lost;
 for(let i=0;i<30&&!(o.lost&3);i++){FT.curM={lv:'H'};limbHit(a,o,{},6)}return{n,legs,after:o.lost,ld:o.ld.map(Math.round)}})()`);
console.log('  hits',JSON.stringify(h));ok(h.legs&12&&!(h.legs&3)&&h.n>=3,'low hits bust a leg off after a few ('+h.n+')');ok(h.after&3,'high hits go for the arms');
/* both legs gone: they crawl, slowly */
const c=await p.evaluate(`(()=>{const R=[];__lb.SET.hz0=__lb.SET.hazard;__lb.SET.hazard=0;for(const legs of [12,0]){const L=(${setup})('marcus','louie'),L0=L,[a,o]=L.FT.f;a.ctl={type:'dummy',mode:0};L.step(1/30,30);if(legs){severBit(o,a,4);severBit(o,a,8)}L.step(1/30,20);
 a.x=-40;o.x=30;a.z=o.z=0;o.st='idle';o.ctl={type:'script',fn:()=>{const I=NOIN();I.wx=-1;return I}};const x0=o.x;L.step(1/30,20);R.push(x0-o.x)}__lb.SET.hazard=__lb.SET.hz0;return{crawl:R[0],walk:R[1]}})()`);
console.log('  crawl',JSON.stringify(c));ok(c.crawl>2&&c.crawl<c.walk*.6,'with no legs they still move, at under half speed');
await p.evaluate(`(()=>{const L=(${setup})('marcus','louie'),[a,o]=L.FT.f;a.ctl=o.ctl={type:'dummy',mode:0};a.x=-12;o.x=12;a.z=o.z=0;o.ld=[18,8,14,10];o.hp=o.max*.25;severBit(o,a,4);severBit(o,a,8);L.step(1/30,30)})()`);await shot('crawl');
/* a landed throw tears a limb off; health alone does not */
const t=await p.evaluate(`(()=>{const L=(${setup})('brick','vern'),[a,o]=L.FT.f;o.ctl={type:'dummy',mode:0};let n=0;
 a.ctl={type:'script',fn:()=>{const I=NOIN();n++;if(n%20===0)I.th=true;return I}};a.x=-5;o.x=5;a.z=o.z=0;a.yaw=Math.PI/2;
 const out=[];for(let k=0;k<30*6&&out.length<1;k++){const l0=o.lost;L.step(1/30,1);if(o.lost!==l0)out.push({hp:Math.round(o.hp),lost:o.lost,st:a.st});if(o.st==='idle'||o.st==='hit'){if(Math.hypot(a.x-o.x,a.z-o.z)>9){o.x=a.x+Math.sin(a.yaw)*7;o.z=a.z+Math.cos(a.yaw)*7}}}
 const L2=(${setup})('marcus','louie'),[b,c]=L2.FT.f;b.ctl=c.ctl={type:'dummy',mode:0};c.hp=c.red=c.max*.15;FT.curM={lv:'M'};limbHit(b,c,{},2);return{rips:out,thresh:c.lost}})()`);
console.log('  throw',JSON.stringify(t));ok(t.rips.length&&t.rips[0].hp>0,'a landed throw tears a limb off while they are still standing');ok(t.thresh===0,'low health alone takes nothing');
/* a limb on the floor: pick it up, throw it */
const k=await p.evaluate(`(()=>{const L=(${setup})('june','ruby'),[a,o]=L.FT.f;o.ctl={type:'dummy',mode:0};let n=0;a.ctl={type:'script',fn:()=>{const I=NOIN();n++;if(n===3)I.th=true;return I}};
 a.x=-30;o.x=20;a.z=o.z=0;L.FT.lim.push({bit:1,ch:o.ch,sc:o.sc,x:a.x+4,y:1.6*o.sc,z:0,vx:0,vy:0,vz:0,rx:1.5708,ry:0,sx:0,sy:0,rest:1,spl:1});const h0=o.hp;let held=0,thrown=0;
 for(let i=0;i<60;i++){L.step(1/30,1);if(a.holdL)held=1;if(L.FT.lim[0].thrown)thrown=1;if(o.hp<h0)break}return{held,thrown,dmg:Math.round(h0-o.hp)}})()`);
console.log('  pickup',JSON.stringify(k));ok(k.held&&k.thrown&&k.dmg>=6,'the throw button picks a floor limb up and throws it ('+k.dmg+')');
/* CAGE SLAM */
const sl=await p.evaluate(`(()=>{const L=(${setup})('will','zeke'),[a,o]=L.FT.f;a.ctl=o.ctl={type:'dummy',mode:0};const S=L.FT.stage;o.x=S.hx-2;o.st='air';o.kx=300;o.kz=0;o.y=4;o.vy=0;const h0=o.hp;L.step(1/60,6);return{dmg:Math.round(h0-o.hp),x:Math.round(o.x),hx:S.hx}})()`);
ok(sl.dmg>=5&&sl.x<=sl.hx+1,'a hard landing against the bars is a CAGE SLAM and they stay in');
/* health: three times; nobody dies with a limb on; no limbs: helpless, one hit kills, or they bleed out */
const hp=await p.evaluate(`(()=>{const L=(${setup})('brick','vern'),[a,o]=L.FT.f;a.ctl=o.ctl={type:'dummy',mode:0};L.step(1/60,2);const r={max:o.max,base:o.ch.hp,hp:Math.round(o.hp)};
 o.hp=0;L.step(1/60,2);r.floor=[L.FT.phase,Math.round(o.hp),o.lost];o.lost=15;const I=readCtl(o,a,1/60);r.idle=!(I.x||I.y||I.b||I.th);
 a.x=-4;o.x=4;a.z=o.z=0;a.yaw=Math.PI/2;o.st='idle';resolveHit(a,o,a.ch.MV.x1||Object.values(a.ch.MV)[0],{x:a.x,z:a.z,melee:true,rem:0,dmgK:1});L.step(1/60,20);r.kill=[L.FT.phase,L.FT.koText];
 const L2=(${setup})('brick','vern'),[a2,o2]=L2.FT.f;a2.ctl=o2.ctl={type:'dummy',mode:0};L2.step(1/60,2);const hz=L2.SET.hazard;L2.SET.hazard=0;a2.x=-40;o2.x=40;o2.lost=15;let n=0;while(L2.FT.phase==='fight'&&n<30*40){L2.step(1/30,1);n++}L2.SET.hazard=hz;r.bleed=[L2.FT.koText,Math.round(n/30)];return r})()`);
console.log('  health',JSON.stringify(hp));ok(hp.max===hp.base*3&&hp.hp===hp.max,'cage health is three times the usual ('+hp.max+')');
ok(hp.floor[0]==='fight'&&hp.floor[1]>=1&&hp.floor[2]>0,'at zero health with limbs on they live, and a limb comes off instead');
ok(hp.idle,'with no limbs left they cannot attack');ok(hp.kill[1]==='KILLED','with no limbs left one hit kills');ok(hp.bleed[0]==='BLED OUT'&&hp.bleed[1]<30,'left alone with no limbs they bleed out ('+hp.bleed[1]+'s)');
/* NO REFUNDS: each finisher */
for(const f of['tear','spin','stomp']){const q=await p.evaluate(`(()=>{const L=(${setup})('brick','zeke'),[a,o]=L.FT.f;L.FT.cfg.rounds=1;a.ctl={type:'cpu',lvl:5,pick:'${f}'};o.ctl={type:'dummy',mode:0};a.x=-10;o.x=10;L.step(1/60,2);o.lost=15;o.hp=0;
 let n=0,fin=0,crawl=0,k=null;while(L.FT.phase!=='done'&&n<30*30){L.step(1/30,1);n++;if(L.FT.fin){fin=1;k=L.FT.fin.k||k;if(o.finCrawl)crawl=1}if(n===Math.round(30*${f==='tear'?3.3:2.6})){window.__snap=1}}
 return{fin,k,crawl,lost:o.lost,ph:L.FT.phase,done:L.FT.finDone,t:Math.round(n/30)}})()`);
 console.log('  '+f.padEnd(6),JSON.stringify(q));ok(q.fin&&q.k===f&&q.lost===31&&q.ph==='done','NO REFUNDS: '+f.toUpperCase()+' takes the head and the match ends');if(f==='tear')ok(q.crawl,'  TEAR makes them crawl before the arms go')}
/* shots mid-finisher */
for(const [f,s] of [['tear',3.1],['spin',1.9],['stomp',1.3]]){await p.evaluate(`(()=>{const L=(${setup})('marcus','glenn'),[a,o]=L.FT.f;L.FT.cfg.rounds=1;a.ctl={type:'cpu',lvl:5,pick:'${f}'};o.ctl={type:'dummy',mode:0};a.x=-10;o.x=10;L.step(1/60,2);o.lost=15;o.hp=0;
 let n=0;while(!L.FT.fin&&n<200){L.step(1/30,1);n++}n=0;while(L.FT.fin&&n<30*${s}){L.step(1/30,1);n++}})()`);await shot('fin_'+f)}
/* a person picks: the prompt, then X */
const pr=await p.evaluate(`(()=>{const L=(${setup})('will','zeke');const[a,o]=L.FT.f;L.FT.cfg.rounds=1;a.ctl={type:'dev',dev:L.DEV.kb1};o.ctl={type:'dummy',mode:0};a.x=-10;o.x=10;L.step(1/60,2);o.lost=15;o.hp=0;let n=0;while(!L.FT.fin&&n<200){L.step(1/30,1);n++}L.step(1/30,10);return !!(L.FT.fin&&L.FT.fin.st==='wait')})()`);
ok(pr,'at match point a person gets the NO REFUNDS prompt');await shot('prompt');
await p.evaluate(()=>{__lb.FT.finK=null;__lb.FT.fin.t=0;window.__hold=0});await p.keyboard.down('KeyJ');await p.waitForTimeout(500);await p.keyboard.up('KeyJ');await p.evaluate(()=>{window.__hold=1});
const px=await p.evaluate(()=>__lb.FT.finK);ok(px==='tear','pressing X picks TEAR ('+px+')');
/* not the deciding round: no finisher */
const nf=await p.evaluate(`(()=>{const L=(${setup})('will','zeke');const[a,o]=L.FT.f;L.FT.cfg.rounds=2;a.ctl={type:'cpu',lvl:5};o.ctl={type:'dummy',mode:0};L.step(1/60,2);o.lost=15;o.hp=0;let n=0,fin=0;while(L.FT.round===1&&n<30*20){L.step(1/30,1);n++;if(L.FT.fin)fin=1}return{fin,round:L.FT.round}})()`);
ok(nf.fin&&nf.round===2,'every round that ends in a kill gets a finisher, not just the last');
/* CPU against CPU, whole matches */
for(const [x,y] of [['marcus','brick'],['june','vexa']]){const q=await p.evaluate(`(()=>{const L=(${setup})('${x}','${y}',{cpu0:5,lvl:5});let n=0,mx=0;while(L.FT.phase!=='done'&&n<30*240){L.step(1/30,1);n++;mx=Math.max(mx,...L.FT.f.map(f=>nLost(f.lost)))}
 return{ph:L.FT.phase,t:Math.round(n/30),win:L.FT.matchWin,fd:L.FT.finDone,mx,lim:L.FT.lim.length}})()`);
 console.log('  '+x+' v '+y,JSON.stringify(q));ok(q.ph==='done'&&q.fd,'CPU v CPU '+x+' v '+y+' finishes by kills, with finishers ('+q.t+'s, up to '+q.mx+' limbs off in a round)')}
await p.evaluate(()=>{__lb.step(1/30,10)});await shot('end');
/* outside the cage nothing changes */
const v=await p.evaluate(()=>{window.__hold=1;const L=__lb;L.SET.limbs=1;L.fight('will','zeke','hall',{mode:'cpu',skip:1});const[a,o]=L.FT.f;a.ctl=o.ctl={type:'dummy',mode:0};limbThrow(a,o);const r={lost:o.lost,ld:o.ld};L.SET.limbs=0;return r});
ok(v.lost===0,'outside the cage a throw tears nothing off');
const vs=await p.evaluate(()=>{window.__hold=1;const L=__lb;L.fight('vexa','glenn','ribcage',{mode:'cpu',cpu0:5,lvl:3,skip:1});let n=0;while(L.FT.phase==='fight'&&n<30*95){L.step(1/30,1);n++}return{ph:L.FT.phase,limbs:L.FT.limbs}});
ok(vs.ph!=='fight'&&!vs.limbs,'THE RIB CAGE works as a plain VS stage, no limbs unless the option is on');
await p.evaluate(()=>{const L=__lb;L.go('stage');L.G.stCur=STX.ribcage.ix;buildStage('ribcage')});await shot('picker');
ok(!errs.length,'no page errors'+(errs.length?'\n'+errs.slice(0,3).join('\n---\n'):''));
await b.close();process.exit(fails?1:0)})();
