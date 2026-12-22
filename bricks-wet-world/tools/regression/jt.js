const {chromium}=require('playwright');const NM='/tmp/claude-0/s/082809106407/scratchpad/node_modules/three/';const D='/tmp/claude-0/s/082809106407/scratchpad/';
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:1280,height:720}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await pg.route('**/unpkg.com/three@0.160.0/**',r=>{const u=new URL(r.request().url());r.fulfill({path:NM+u.pathname.replace('/three@0.160.0/',''),contentType:'application/javascript'})});
await pg.route('**/fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
await pg.goto(process.env.PAGE);await pg.waitForFunction(()=>window.__bww&&__bww.state==='title',null,{timeout:90000});await pg.waitForTimeout(1500);
await pg.evaluate(()=>{localStorage.clear();__bww.startGame()});await pg.waitForFunction(()=>__bww.state==='play');await pg.waitForTimeout(2000);
const r=await pg.evaluate(()=>{const W=__bww;return W.JT.list.map(j=>[j.id,j.x.toFixed(0),j.y.toFixed(1),j.z.toFixed(0),(j.y-W.supportAt(j.x,j.z)[0]).toFixed(1)])});console.log(r.length,JSON.stringify(r));
// collect set 1 (town square)
for(let k=0;k<3;k++){await pg.evaluate(k=>{const W=__bww,j=W.JT.list.find(q=>q.id==='j1_'+k);W.P.x=j.x;W.P.y=j.y-1.1;W.P.z=j.z},k);await pg.waitForTimeout(900)}
await pg.waitForTimeout(4000);console.log('quiz',await pg.evaluate(()=>[__bww.QZ.on,__bww.JT.bank,document.getElementById('wtjQ').textContent,!document.getElementById('wtj').hidden]));
await pg.screenshot({path:D+'v-quiz.png'});
for(let k=0;k<3;k++){const a=await pg.evaluate(()=>{const W=__bww;return 0});await pg.keyboard.press('Digit2');await pg.waitForTimeout(2600)}
console.log('after quiz',await pg.evaluate(()=>[__bww.QZ.on,__bww.QZ.right,[...__bww.JT.quiz],document.getElementById('cash').textContent]));
// market: give 10 J
await pg.evaluate(()=>{__bww.JT.bank=10;__bww.openMarket()});await pg.waitForTimeout(600);await pg.screenshot({path:D+'v-market.png'});
await pg.evaluate(()=>__bww.buyMarket(0));await pg.evaluate(()=>{__bww.openMarket()});await pg.evaluate(()=>__bww.buyMarket(1));
console.log('market',await pg.evaluate(()=>[__bww.JT.bank,__bww.JT.tab,__bww.MK.cans,__bww.MK.minute,document.getElementById('jcnt').textContent]));
// pay off tab with a J
await pg.evaluate(()=>{const W=__bww,j=W.JT.list.find(q=>q.id==='j0_0');W.P.x=j.x;W.P.y=j.y-1.1;W.P.z=j.z});await pg.waitForTimeout(1200);
console.log('tab',await pg.evaluate(()=>[__bww.JT.bank,__bww.JT.tab]));
// minute: fall
await pg.evaluate(()=>{const W=__bww;W.P.x=10;W.P.z=10;W.P.y=W.supportAt(10,10)[0]});await pg.waitForTimeout(2500);
await pg.evaluate(()=>{__bww.P.y=-40});await pg.waitForTimeout(1000);console.log('minute',await pg.evaluate(()=>[__bww.MK.minute,__bww.P.x.toFixed(1),__bww.P.y.toFixed(1),__bww.P.z.toFixed(1)]));
await pg.evaluate(()=>__bww.saveGame());console.log('save',await pg.evaluate(()=>{const s=JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>k.includes('brick'))||Object.keys(localStorage)[0]));return [s.jt,s.jb,s.jtab,s.jq,s.mk]}));
// a token view
await pg.evaluate(()=>{const j=__bww.JT.list.find(q=>q.id==='j2_0');window.__free=[j.x+4,j.y+2,j.z+4,j.x,j.y,j.z]});await pg.waitForTimeout(1500);await pg.screenshot({path:D+'v-jtok.png'});
console.log(errs.slice(0,5));await b.close()})();
