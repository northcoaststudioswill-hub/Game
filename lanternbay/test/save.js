/* saves survive a reload: node test/save.js */
const {chromium}=require('playwright');const path=require('path');
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const ctx=await b.newContext({viewport:{width:960,height:540}});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
const url='file://'+path.resolve(__dirname,'../index.html');await p.goto(url);await p.waitForTimeout(1200);
const key=async(k,w)=>{await p.keyboard.down(k);await p.waitForTimeout(80);await p.keyboard.up(k);await p.waitForTimeout(w||250)};
await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1200);
/* seat player 1 the way a person does, then write a full set of records and options */
await key('KeyK',500);await key('KeyK',900);
const want=await p.evaluate(()=>{const S=__lb.SET;
 const rec={games:17,arcWins:3,tourWins:2,gcCrowns:1,gcBest:420,st:{marcus:[9,6],brick:[8,2]},tr:{marcus:[1,1,0,1,0]},svBest:{marcus:7},svTop:7,svTopBy:'MARCUS',taBest:{june:201.5},taTop:201.5,taTopBy:'JUNE',gnWins:2,pplBelts:4,taSplit:{june:[30,61,95,130,166,201.5]},cageKills:5};
 const opt={blood:1,limbs:1,rounds:3,timer:99,cpu:4,hazard:0,replay:0,shake:0};
 Object.assign(S,rec,opt);saveSet();return{rec,opt}});
/* a new page load, as if the browser was closed and opened again */
await p.reload();await p.waitForTimeout(1200);
const opt=await p.evaluate(k=>{const o={};for(const n of k)o[n]=__lb.SET[n];return o},Object.keys(want.opt));
ok(JSON.stringify(opt)===JSON.stringify(want.opt),'options come back after a reload '+JSON.stringify(opt));
await key('KeyK',500);await key('KeyK',900);
const rec=await p.evaluate(k=>{const o={};for(const n of k)o[n]=__lb.SET[n];return o},Object.keys(want.rec));
const bad=Object.keys(want.rec).filter(k=>JSON.stringify(rec[k])!==JSON.stringify(want.rec[k]));
ok(!bad.length,'every record comes back once player 1 sits down'+(bad.length?' (missing: '+bad.join(', ')+')':''));
await p.evaluate(()=>__lb.go('rec'));await p.waitForTimeout(400);
/* the cage kill counter writes itself */
const ck=await p.evaluate(()=>{window.__hold=1;const L=__lb;L.SET.rounds=1;L.fight('marcus','louie','ribcage',{mode:'cage',skip:1});const[a,o]=L.FT.f;a.ctl={type:'dev',dev:L.DEV.kb1};o.ctl={type:'dummy',mode:0};L.step(1/60,2);o.lost=15;o.hp=0;let n=0;while(!L.FT.fin&&n<200){L.step(1/30,1);n++}return L.SET.cageKills});
await p.reload();await p.waitForTimeout(1200);await key('KeyK',500);await key('KeyK',900);
ok(ck===6&&await p.evaluate(()=>__lb.SET.cageKills)===6,'a cage kill is counted and still there after a reload');
/* a second profile keeps its own records */
const two=await p.evaluate(()=>{const S=__lb.SET;return{n:S.pf&&S.pf.length,names:S.pf&&S.pf.map(x=>x.n)}});console.log('  profiles',JSON.stringify(two));
ok(two.n>=1,'the profile list is saved');
/* a broken save does not stop the game */
await p.evaluate(()=>localStorage.setItem('lanternbay-v1','{not json'));await p.reload();await p.waitForTimeout(1200);
ok(await p.evaluate(()=>__lb.G.scr==='title'),'a corrupt save still boots to the title');
ok(!errs.length,'no page errors'+(errs.length?'\n'+errs.slice(0,3).join('\n'):''));
await b.close();process.exit(fails?1:0)})();
