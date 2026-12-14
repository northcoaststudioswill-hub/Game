/* the longer Keeper's Trail. node trail.js <outdir> */
const {chromium}=require('playwright');const OUT=process.argv[2]||__dirname;
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const errs=[],fails=[];
const ok=(c,m)=>{if(!c)fails.push(m);console.log((c?'ok   ':'FAIL ')+m)};
const ctx=await b.newContext({viewport:{width:430,height:932}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
const url='file://'+require('path').resolve(__dirname,'../index.html');await p.goto(url);await p.waitForTimeout(900);
const open=()=>p.evaluate(()=>({k:HERO.filter(heroOpen).map(h=>h.id),p:PLACES.filter(placeOpen).map(q=>q.id)}));
let o=await open();ok(o.k.join()==='will','fresh save: only Will ('+o.k.join()+')');ok(o.p.sort().join()==='block,hollow,wastes','fresh save: Hollow, Block, Wastes ('+o.p.join()+')');
await p.evaluate(()=>{const s=__ls.SV();s.stat.winsAt={block:1};s.stat.wins=1;s.stat.runs=1;checkGoals();store()});o=await open();
ok(o.p.includes('gloom')&&o.p.includes('alley')&&!o.p.includes('pit'),'lighting the Block opens Gloom Hollow and Halloran Alley only ('+o.p.join()+')');
await p.evaluate(()=>{const s=__ls.SV();s.stat.runs=5;checkGoals()});o=await open();ok(o.k.includes('kael')&&o.k.includes('david')&&!o.k.includes('fenty'),'5 expeditions: Kael and David join, Fenty not yet');
await p.evaluate(()=>{const s=__ls.SV();s.stat.winsAt={block:1,hollow:1,wastes:1,gloom:1,alley:1,woods:1};checkGoals()});o=await open();ok(o.k.includes('fenty')&&o.k.includes('gvir'),'6 places lit: the city scene joins');
/* the trail screen and the map with some places still shut */
await p.evaluate(()=>{store();__ls.SV().seen=1;__ls.G.s='trail';__ls.G.gi=GOALS.findIndex(q=>q.id==='op_pit')});await p.waitForTimeout(400);await p.screenshot({path:OUT+'/t-trail.png'});
await p.evaluate(()=>{__ls.G.gi=GOALS.findIndex(q=>q.id==='lit8')});await p.waitForTimeout(300);await p.screenshot({path:OUT+'/t-trail2.png'});
await p.evaluate(()=>{__ls.G.s='place';__ls.G.li=0;__ls.G.mcx=undefined});await p.waitForTimeout(600);await p.screenshot({path:OUT+'/t-map.png'});
/* an older save keeps everything */
await p.evaluate(()=>{localStorage.clear();localStorage.setItem('lightswarm-v1',JSON.stringify({seeds:40,seen:1,done:{first:1},stat:{runs:3,calm:200,wins:0,winsAt:{}}}))});
await p.reload();await p.waitForTimeout(900);o=await open();ok(o.k.includes('fenty')&&o.k.includes('keeperbefore')&&o.p.includes('mall'),'a save from before keeps every keeper and place ('+o.k.length+' keepers, '+o.p.length+' places)');
ok(!o.k.includes('ranger'),'...but cartridge keepers still need their own steps');
await p.reload();await p.waitForTimeout(700);o=await open();ok(o.k.includes('fenty'),'still kept after another reload');
/* a brand new profile made after that starts fresh */
await p.evaluate(()=>{const id=newProfile('NEWBIE');signIn(id)});o=await open();ok(o.k.join()==='will'&&o.p.length===3,'a new profile starts at the start ('+o.k.join()+' / '+o.p.length+')');
console.log('ERRORS',errs.length,errs.slice(0,4));console.log('FAILS',fails.length);await b.close()})();
