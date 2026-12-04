/* the arcade menu, NO PARTS RETURNED and THE RIB CAGE: node test/cage.js [outdir] */
const {chromium}=require('playwright');const path=require('path');
const out=process.argv[2]||'/tmp/lb-cage';require('fs').mkdirSync(out,{recursive:true});
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:960,height:540}});
const errs=[];p.on('pageerror',e=>errs.push(e.message+'\n'+(e.stack||'').split('\n').slice(0,3).join('\n')));
await p.goto('file://'+path.resolve(__dirname,'../index.html'));await p.waitForTimeout(1200);
const key=async(k,w)=>{await p.keyboard.down(k);await p.waitForTimeout(90);await p.keyboard.up(k);await p.waitForTimeout(w||200)};
const shot=async n=>{await p.evaluate(()=>{window.__hold=0});await p.waitForTimeout(220);await p.evaluate(()=>{window.__hold=1});await p.waitForTimeout(150);await p.screenshot({path:out+'/'+n+'.png'})};
/* the menus */
await p.evaluate(()=>{__lb.go('menu');__lb.G.sel=MENU.findIndex(m=>m[2]==='arcade')});await shot('main_menu');
ok(await p.evaluate(()=>!MENU.some(m=>['surv','ta','ppl','cage'].includes(m[2]))&&MENU.some(m=>m[2]==='night')),'the main menu folds the arcade modes away and keeps Game Night');
await key('KeyK');ok(await p.evaluate(()=>__lb.G.scr==='arcmenu'),'ARCADE opens the arcade menu');await shot('arcmenu');
ok(await p.evaluate(()=>ARCM.map(m=>m[2]).join()==='arcade,surv,ta,ppl,cage'),'it holds Classic, Survival, Time Attack, Pay-Per-Limb and the cage');
await key('KeyL');ok(await p.evaluate(()=>__lb.G.scr==='menu'&&MENU[__lb.G.sel][2]==='arcade'),'back returns to ARCADE on the main menu');
await p.evaluate(()=>{__lb.go('arcmenu');__lb.G.sel=ARCM.findIndex(m=>m[2]==='cage')});await shot('arcmenu_cage');await key('KeyK');await shot('lobby');
ok(await p.evaluate(()=>__lb.G.scr==='party'&&__lb.G.pty.list===CAGEG&&__lb.G.pty.skin===SKIN_CAGE),'NO PARTS RETURNED opens its own lobby');
await key('KeyL',300);ok(await p.evaluate(()=>__lb.G.scr==='arcmenu'&&ARCM[__lb.G.sel][2]==='cage'),'backing out of the lobby lands on the cage in the arcade menu');await key('KeyK',300);
await key('KeyK',300);await p.waitForTimeout(1500);await shot('wheel');
ok(await p.evaluate(()=>CAGEG.includes(__lb.G.pty.game)&&__lb.G.stage==='ribcage'),'it deals a cage bout, in THE RIB CAGE');
/* set up a cage bout by hand */
const setup=`(id,a,c)=>{window.__hold=1;const L=__lb,G=L.G,g=CAGEG.find(x=>x.id===id);G.mode='party';G.pty={score:[0,0],goal:5,n:1,last:[],list:CAGEG,skin:SKIN_CAGE,game:g,limbs:[0,0]};
 G.p[0]={dev:L.DEV.kb1,ch:L.CHX[a],cur:0};G.p[1]={dev:null,ch:L.CHX[c],cur:0};G.stage='ribcage';startMatch();L.FT.pt=9;L.step(1/60,2);return L}`;
/* a throw that lands tears a limb off; health thresholds do not */
const t=await p.evaluate(`(()=>{const L=(${setup})('cage_main','brick','vern'),[a,o]=L.FT.f;o.ctl={type:'dummy',mode:0};let n=0;
 a.ctl={type:'script',fn:()=>{const I=NOIN();n++;if(n%20===0)I.th=true;return I}};a.x=-5;o.x=5;a.z=o.z=0;a.yaw=Math.PI/2;
 const out=[];for(let k=0;k<30*6&&out.length<2;k++){const l0=o.lost,h0=o.hp;L.step(1/30,1);if(o.lost!==l0)out.push({hp:Math.round(o.hp),h0:Math.round(h0),lost:o.lost,st:a.st});if(o.st==='idle'||o.st==='hit'){if(Math.hypot(a.x-o.x,a.z-o.z)>9){o.x=a.x+Math.sin(a.yaw)*7;o.z=a.z+Math.cos(a.yaw)*7}}}
 /* hits that cross 70/45/20 do not take limbs in the cage */
 const L2=(${setup})('cage_main','marcus','louie'),[b,c]=L2.FT.f;b.ctl=c.ctl={type:'dummy',mode:0};c.hp=c.red=c.max*.22;limbHit(b,c,{},5);c.hp=c.max*.18;limbHit(b,c,{},5);
 return{rips:out,thresh:c.lost,flying:L2.FT.lim.length}})()`);
console.log('  throw',JSON.stringify(t));ok(t.rips.length>=1&&t.rips[0].hp>0,'a landed throw tears a limb off while they are still standing');ok(t.thresh===0,'in the cage, health alone does not take limbs');
await shot('ripped');
/* a limb on the floor: pick it up, throw it, it lands */
const k=await p.evaluate(`(()=>{const L=(${setup})('cage_main','june','ruby'),[a,o]=L.FT.f;o.ctl={type:'dummy',mode:0};let n=0,pk=0;a.ctl={type:'script',fn:()=>{const I=NOIN();n++;if(n===3)I.th=true;return I}};
 a.x=-30;o.x=20;a.z=o.z=0;L.FT.lim.push({bit:1,ch:o.ch,sc:o.sc,x:a.x+4,y:1.6*o.sc,z:0,vx:0,vy:0,vz:0,rx:1.5708,ry:0,sx:0,sy:0,rest:1,spl:1});const h0=o.hp;let held=0,thrown=0;
 for(let i=0;i<60;i++){L.step(1/30,1);if(a.holdL)held=1;if(L.FT.lim[0].thrown)thrown=1;if(o.hp<h0)break}return{held,thrown,dmg:Math.round(h0-o.hp),st:o.st,limb:[Math.round(L.FT.lim[0].x),Math.round(L.FT.lim[0].y)]}})()`);
console.log('  pickup',JSON.stringify(k));ok(k.held&&k.thrown,'the throw button picks a floor limb up and throws it');ok(k.dmg>=6,'the thrown limb hurts ('+k.dmg+')');
await shot('limb_thrown');
/* nothing to pick up when they are in reach: it is a throw */
const r=await p.evaluate(`(()=>{const L=(${setup})('cage_main','june','ruby'),[a,o]=L.FT.f;o.ctl={type:'dummy',mode:0};let n=0;a.ctl={type:'script',fn:()=>{const I=NOIN();n++;if(n===3)I.th=true;return I}};
 a.x=-4;o.x=4;a.z=o.z=0;L.FT.lim.push({bit:1,ch:o.ch,sc:o.sc,x:a.x-3,y:1.6*o.sc,z:0,vx:0,vy:0,vz:0,rx:1.5708,ry:0,sx:0,sy:0,rest:1,spl:1});L.step(1/30,5);return{held:!!a.holdL||!!L.FT.lim[0].held,st:a.st}})()`);
ok(!r.held&&(r.st==='throw'||r.st==='atk'||r.st==='whiff'||r.st!=='idle'),'up close, the button still throws ('+r.st+')');
/* THREE PARTS: the third limb wins it */
const th=await p.evaluate(`(()=>{const L=(${setup})('cage_three','will','zeke'),[a,o]=L.FT.f;a.ctl=o.ctl={type:'dummy',mode:0};o.lost=1|2;limbThrow(a,o);L.step(1/30,40);return{lost:o.lost,ph:L.FT.phase,txt:L.FT.koText,win:L.FT.winner}})()`);
console.log('  three',JSON.stringify(th));ok(th.txt==='THREE PARTS'&&th.win===0,'THREE PARTS ends when the third limb comes off');
/* the bars: CAGE SLAM */
const sl=await p.evaluate(`(()=>{const L=(${setup})('cage_main','will','zeke'),[a,o]=L.FT.f;a.ctl=o.ctl={type:'dummy',mode:0};const S=L.FT.stage;o.x=S.hx-2;o.st='air';o.kx=300;o.kz=0;o.y=4;o.vy=0;const h0=o.hp;L.step(1/60,6);return{dmg:Math.round(h0-o.hp),x:Math.round(o.x),hx:S.hx,st:o.st}})()`);
console.log('  slam',JSON.stringify(sl));ok(sl.dmg>=5&&sl.x<=sl.hx+1,'a hard landing against the bars is a CAGE SLAM and they stay in');
/* every bout, CPU against CPU, to the end */
for(const g of ['cage_main','cage_grudge','cage_three']){const q=await p.evaluate(`(()=>{const L=(${setup})('${g}','marcus','brick'),[a,o]=L.FT.f;a.ctl={type:'cpu',lvl:5};o.ctl.lvl=5;let n=0,pk=0;
 while(L.FT.phase==='fight'&&n<30*95){L.step(1/30,1);n++;if(L.FT.f.some(f=>f.holdL))pk=1}return{ph:L.FT.phase,txt:L.FT.koText,t:Math.round(n/30),lost:L.FT.f.map(f=>f.lost),flying:L.FT.lim.length,pk}})()`);
 console.log('  '+g.padEnd(12),JSON.stringify(q));ok(q.ph!=='fight','CPU vs CPU '+g+' finishes ('+q.txt+', '+q.t+'s, '+q.flying+' limbs off'+(q.pk?', a limb was picked up':'')+')');
 await p.evaluate(()=>__lb.step(1/30,30));await shot('end_'+g)}
/* not in the cage: throws take nothing */
const v=await p.evaluate(()=>{window.__hold=1;const L=__lb;L.SET.limbs=1;L.fight('will','zeke','hall',{mode:'cpu',skip:1});const[a,o]=L.FT.f;a.ctl=o.ctl={type:'dummy',mode:0};limbThrow(a,o);const r={lost:o.lost};L.SET.limbs=0;return r});
ok(v.lost===0,'outside the cage a throw tears nothing off');
/* the arena in the picker, and as a VS stage */
await p.evaluate(()=>{const L=__lb;L.go('stage');L.G.stCur=STX.ribcage.ix;buildStage('ribcage')});await shot('picker');
const vs=await p.evaluate(()=>{window.__hold=1;const L=__lb;L.fight('vexa','glenn','ribcage',{mode:'cpu',cpu0:5,lvl:3,skip:1});let n=0;while(L.FT.phase==='fight'&&n<30*95){L.step(1/30,1);n++}return{ph:L.FT.phase,txt:L.FT.koText,limbs:L.FT.limbs}});
console.log('  vs',JSON.stringify(vs));ok(vs.ph!=='fight'&&!vs.limbs,'THE RIB CAGE works as a plain VS stage, no limbs unless the option is on');
await p.evaluate(()=>{const L=__lb;L.fight('marcus','louie','ribcage',{mode:'cpu',skip:1});L.FT.f[0].ctl=L.FT.f[1].ctl={type:'dummy',mode:0};L.FT.f[0].x=-12;L.FT.f[1].x=12;L.step(1/60,4)});await shot('arena');
ok(!errs.length,'no page errors'+(errs.length?'\n'+errs.slice(0,3).join('\n---\n'):''));
await b.close();process.exit(fails?1:0)})();
